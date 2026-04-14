import { Notice } from "obsidian";
import type { Plugin } from "obsidian";
import initSqlJs, { type Database } from "sql.js";
import type { VerseData, CrossRef, Commentary, SimilarVerse } from "../types";
import {
	getStubVerse,
	getStubCrossRefs,
	getStubCommentary,
	getStubSimilarVerses,
	getStubChapterVerses,
} from "./stub-data";

let db: Database | null = null;
let usingStub = false;

export async function initBibleDb(plugin: Plugin): Promise<void> {
	const pluginDir = `${plugin.app.vault.configDir}/plugins/${plugin.manifest.id}`;

	try {
		// Read WASM binary from plugin directory
		// vault.adapter is required here — Vault API only works with TFile objects
		// inside the vault, not files in .obsidian/plugins/
		const wasmBinary = await plugin.app.vault.adapter.readBinary(
			`${pluginDir}/sql-wasm.wasm`,
		);

		const SQL = await initSqlJs({ wasmBinary });

		// Read bible.db
		const dbBinary = await plugin.app.vault.adapter.readBinary(
			`${pluginDir}/bible.db`,
		);

		db = new SQL.Database(new Uint8Array(dbBinary));
		usingStub = false;
	} catch {
		usingStub = true;
		db = null;
		new Notice("Bible study: using sample data (bible.db not found)");
	}
}

export function closeBibleDb(): void {
	if (db) {
		db.close();
		db = null;
	}
}

export function getVerseText(
	verseId: string,
	translation: string,
): VerseData | null {
	if (usingStub) return getStubVerse(verseId);
	if (!db) return null;

	const stmt = db.prepare(
		"SELECT id, book, book_abbr, book_num, chapter, verse, translation, text FROM verses WHERE id = :id AND translation = :tr",
	);
	stmt.bind({ ":id": verseId, ":tr": translation });

	if (!stmt.step()) {
		stmt.free();
		return null;
	}

	const row = stmt.getAsObject();
	stmt.free();

	return {
		id: row["id"] as string,
		book: row["book"] as string,
		bookAbbr: row["book_abbr"] as string,
		bookNum: row["book_num"] as number,
		chapter: row["chapter"] as number,
		verse: row["verse"] as number,
		translation: row["translation"] as string,
		text: row["text"] as string,
	};
}

export function getCrossRefs(
	verseId: string,
	translation: string,
): CrossRef[] {
	if (usingStub) return getStubCrossRefs(verseId);
	if (!db) return [];

	const results: CrossRef[] = [];
	const stmt = db.prepare(
		`SELECT v.id, v.book, v.chapter, v.verse, v.text, cr.source
		 FROM cross_refs cr
		 JOIN verses v ON v.id = cr.to_verse AND v.translation = :tr
		 WHERE cr.from_verse = :id
		 ORDER BY cr.weight DESC LIMIT 20`,
	);
	stmt.bind({ ":id": verseId, ":tr": translation });

	while (stmt.step()) {
		const row = stmt.getAsObject();
		results.push({
			id: row["id"] as string,
			book: row["book"] as string,
			chapter: row["chapter"] as number,
			verse: row["verse"] as number,
			text: row["text"] as string,
			source: row["source"] as string,
		});
	}

	stmt.free();
	return results;
}

export function getCommentary(
	verseId: string,
	enabledSources: string[],
): Commentary[] {
	if (usingStub) return getStubCommentary(verseId);
	if (!db || enabledSources.length === 0) return [];

	const placeholders = enabledSources.map(() => "?").join(",");
	const results: Commentary[] = [];
	const stmt = db.prepare(
		`SELECT source, excerpt, citation FROM commentaries
		 WHERE verse_id = ? AND source_slug IN (${placeholders})
		 ORDER BY source_slug`,
	);
	stmt.bind([verseId, ...enabledSources]);

	while (stmt.step()) {
		const row = stmt.getAsObject();
		results.push({
			source: row["source"] as string,
			excerpt: row["excerpt"] as string,
			citation: (row["citation"] as string) ?? null,
		});
	}

	stmt.free();
	return results;
}

export function getSimilarVerses(
	verseId: string,
	translation: string,
): SimilarVerse[] {
	if (usingStub) return getStubSimilarVerses();
	if (!db) return [];

	const results: SimilarVerse[] = [];
	const stmt = db.prepare(
		`SELECT sv.similar_id, v.book, v.chapter, v.verse, v.text, sv.score
		 FROM similar_verses sv
		 JOIN verses v ON v.id = sv.similar_id AND v.translation = :tr
		 WHERE sv.verse_id = :id
		 ORDER BY sv.rank LIMIT 5`,
	);
	stmt.bind({ ":id": verseId, ":tr": translation });

	while (stmt.step()) {
		const row = stmt.getAsObject();
		results.push({
			similarId: row["similar_id"] as string,
			book: row["book"] as string,
			chapter: row["chapter"] as number,
			verse: row["verse"] as number,
			text: row["text"] as string,
			score: row["score"] as number,
		});
	}

	stmt.free();
	return results;
}

export function getChapterVerses(
	bookOsis: string,
	chapter: number,
	translation: string,
): VerseData[] {
	if (usingStub) return getStubChapterVerses(bookOsis, chapter);
	if (!db) return [];

	const results: VerseData[] = [];
	const idPrefix = `${bookOsis}.${chapter}.%`;
	const stmt = db.prepare(
		`SELECT id, book, book_abbr, book_num, chapter, verse, translation, text
		 FROM verses
		 WHERE id LIKE :prefix AND translation = :tr
		 ORDER BY verse`,
	);
	stmt.bind({ ":prefix": idPrefix, ":tr": translation });

	while (stmt.step()) {
		const row = stmt.getAsObject();
		results.push({
			id: row["id"] as string,
			book: row["book"] as string,
			bookAbbr: row["book_abbr"] as string,
			bookNum: row["book_num"] as number,
			chapter: row["chapter"] as number,
			verse: row["verse"] as number,
			translation: row["translation"] as string,
			text: row["text"] as string,
		});
	}

	stmt.free();
	return results;
}

/** Get list of all books with chapter counts. */
export function getBooks(
	translation: string,
): { book: string; bookNum: number; chapters: number }[] {
	if (usingStub) return [];
	if (!db) return [];

	const results: { book: string; bookNum: number; chapters: number }[] = [];
	const stmt = db.prepare(
		`SELECT book, book_num, MAX(chapter) as chapters
		 FROM verses
		 WHERE translation = :tr
		 GROUP BY book, book_num
		 ORDER BY book_num`,
	);
	stmt.bind({ ":tr": translation });

	while (stmt.step()) {
		const row = stmt.getAsObject();
		results.push({
			book: row["book"] as string,
			bookNum: row["book_num"] as number,
			chapters: row["chapters"] as number,
		});
	}

	stmt.free();
	return results;
}
