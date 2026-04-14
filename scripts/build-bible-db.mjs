/**
 * Build bible.db from WEB/WEBU JSON data.
 *
 * Usage: node scripts/build-bible-db.mjs
 *
 * Reads:  scripts/data/complete-bible.json
 * Writes: bible.db (in project root, ready to copy to plugin dir)
 */

import { readFileSync, writeFileSync, existsSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";
import initSqlJs from "sql.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_DIR = join(__dirname, "data");
const OUTPUT_PATH = join(__dirname, "..", "bible.db");

// Book name → OSIS code mapping (must match src/parser/book-data.ts)
const BOOK_TO_OSIS = {
	"Genesis": "GEN", "Exodus": "EXO", "Leviticus": "LEV", "Numbers": "NUM",
	"Deuteronomy": "DEU", "Joshua": "JOS", "Judges": "JDG", "Ruth": "RUT",
	"1 Samuel": "1SA", "2 Samuel": "2SA", "1 Kings": "1KI", "2 Kings": "2KI",
	"1 Chronicles": "1CH", "2 Chronicles": "2CH", "Ezra": "EZR", "Nehemiah": "NEH",
	"Esther": "EST", "Job": "JOB", "Psalms": "PSA", "Proverbs": "PRO",
	"Ecclesiastes": "ECC", "Song of Solomon": "SNG", "Isaiah": "ISA", "Jeremiah": "JER",
	"Lamentations": "LAM", "Ezekiel": "EZK", "Daniel": "DAN", "Hosea": "HOS",
	"Joel": "JOL", "Amos": "AMO", "Obadiah": "OBA", "Jonah": "JON",
	"Micah": "MIC", "Nahum": "NAM", "Habakkuk": "HAB", "Zephaniah": "ZEP",
	"Haggai": "HAG", "Zechariah": "ZEC", "Malachi": "MAL",
	"Matthew": "MAT", "Mark": "MRK", "Luke": "LUK", "John": "JHN",
	"Acts": "ACT", "Romans": "ROM", "1 Corinthians": "1CO", "2 Corinthians": "2CO",
	"Galatians": "GAL", "Ephesians": "EPH", "Philippians": "PHP", "Colossians": "COL",
	"1 Thessalonians": "1TH", "2 Thessalonians": "2TH",
	"1 Timothy": "1TI", "2 Timothy": "2TI", "Titus": "TIT", "Philemon": "PHM",
	"Hebrews": "HEB", "James": "JAS", "1 Peter": "1PE", "2 Peter": "2PE",
	"1 John": "1JN", "2 John": "2JN", "3 John": "3JN",
	"Jude": "JUD", "Revelation": "REV",
};

// Abbreviations for each OSIS code
const OSIS_TO_ABBR = {
	GEN: "Gen", EXO: "Exo", LEV: "Lev", NUM: "Num", DEU: "Deu",
	JOS: "Jos", JDG: "Jdg", RUT: "Rut", "1SA": "1Sa", "2SA": "2Sa",
	"1KI": "1Ki", "2KI": "2Ki", "1CH": "1Ch", "2CH": "2Ch",
	EZR: "Ezr", NEH: "Neh", EST: "Est", JOB: "Job", PSA: "Psa", PRO: "Pro",
	ECC: "Ecc", SNG: "Sng", ISA: "Isa", JER: "Jer", LAM: "Lam",
	EZK: "Ezk", DAN: "Dan", HOS: "Hos", JOL: "Jol", AMO: "Amo",
	OBA: "Oba", JON: "Jon", MIC: "Mic", NAM: "Nam", HAB: "Hab",
	ZEP: "Zep", HAG: "Hag", ZEC: "Zec", MAL: "Mal",
	MAT: "Mat", MRK: "Mrk", LUK: "Luk", JHN: "Jhn", ACT: "Act",
	ROM: "Rom", "1CO": "1Co", "2CO": "2Co", GAL: "Gal", EPH: "Eph",
	PHP: "Php", COL: "Col", "1TH": "1Th", "2TH": "2Th",
	"1TI": "1Ti", "2TI": "2Ti", TIT: "Tit", PHM: "Phm",
	HEB: "Heb", JAS: "Jas", "1PE": "1Pe", "2PE": "2Pe",
	"1JN": "1Jn", "2JN": "2Jn", "3JN": "3Jn", JUD: "Jud", REV: "Rev",
};

// Canonical book ordering (1-66)
const CANONICAL_ORDER = [
	"Genesis", "Exodus", "Leviticus", "Numbers", "Deuteronomy",
	"Joshua", "Judges", "Ruth", "1 Samuel", "2 Samuel",
	"1 Kings", "2 Kings", "1 Chronicles", "2 Chronicles", "Ezra",
	"Nehemiah", "Esther", "Job", "Psalms", "Proverbs",
	"Ecclesiastes", "Song of Solomon", "Isaiah", "Jeremiah", "Lamentations",
	"Ezekiel", "Daniel", "Hosea", "Joel", "Amos",
	"Obadiah", "Jonah", "Micah", "Nahum", "Habakkuk",
	"Zephaniah", "Haggai", "Zechariah", "Malachi",
	"Matthew", "Mark", "Luke", "John", "Acts",
	"Romans", "1 Corinthians", "2 Corinthians", "Galatians", "Ephesians",
	"Philippians", "Colossians", "1 Thessalonians", "2 Thessalonians",
	"1 Timothy", "2 Timothy", "Titus", "Philemon", "Hebrews",
	"James", "1 Peter", "2 Peter", "1 John", "2 John",
	"3 John", "Jude", "Revelation",
];

async function main() {
	const dataPath = join(DATA_DIR, "complete-bible.json");
	if (!existsSync(dataPath)) {
		console.error("Missing data file: scripts/data/complete-bible.json");
		console.error("Download from: https://raw.githubusercontent.com/ringletech/webu-open-bible/main/json/complete-bible.json");
		process.exit(1);
	}

	console.log("Loading verse data...");
	const raw = readFileSync(dataPath, "utf-8");
	const verses = JSON.parse(raw);
	console.log(`  ${verses.length} verses loaded`);

	console.log("Initializing SQLite...");
	const SQL = await initSqlJs();
	const db = new SQL.Database();

	console.log("Creating schema...");
	db.run(`
		CREATE TABLE verses (
			id          TEXT NOT NULL,
			book        TEXT NOT NULL,
			book_abbr   TEXT NOT NULL,
			book_num    INTEGER NOT NULL,
			chapter     INTEGER NOT NULL,
			verse       INTEGER NOT NULL,
			translation TEXT NOT NULL,
			text        TEXT NOT NULL,
			PRIMARY KEY (id, translation)
		);
		CREATE INDEX idx_verses_book_chapter ON verses(book_num, chapter, verse);
	`);

	db.run(`
		CREATE TABLE cross_refs (
			from_verse  TEXT NOT NULL,
			to_verse    TEXT NOT NULL,
			source      TEXT NOT NULL,
			weight      REAL DEFAULT 1.0
		);
		CREATE INDEX idx_cross_refs_from ON cross_refs(from_verse);
	`);

	db.run(`
		CREATE TABLE commentaries (
			id          INTEGER PRIMARY KEY AUTOINCREMENT,
			source      TEXT NOT NULL,
			source_slug TEXT NOT NULL,
			verse_id    TEXT NOT NULL,
			excerpt     TEXT NOT NULL,
			citation    TEXT
		);
		CREATE INDEX idx_commentaries_verse ON commentaries(verse_id);
		CREATE INDEX idx_commentaries_source ON commentaries(source_slug);
	`);

	db.run(`
		CREATE TABLE similar_verses (
			verse_id   TEXT NOT NULL,
			similar_id TEXT NOT NULL,
			score      REAL NOT NULL,
			rank       INTEGER NOT NULL,
			PRIMARY KEY (verse_id, rank)
		);
		CREATE INDEX idx_similar_verses ON similar_verses(verse_id);
	`);

	// Build book number lookup
	const bookNumMap = {};
	CANONICAL_ORDER.forEach((name, i) => { bookNumMap[name] = i + 1; });

	console.log("Inserting verses...");
	const insertStmt = db.prepare(
		"INSERT INTO verses (id, book, book_abbr, book_num, chapter, verse, translation, text) VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
	);

	let count = 0;
	db.run("BEGIN TRANSACTION");

	for (const v of verses) {
		const osis = BOOK_TO_OSIS[v.book];
		if (!osis) {
			console.warn(`  Unknown book: ${v.book}`);
			continue;
		}

		const verseId = `${osis}.${v.chapter}.${v.verse}`;
		const abbr = OSIS_TO_ABBR[osis] || osis;
		const bookNum = bookNumMap[v.book] || 0;

		// Store as "WEB" translation (the WEBU is our WEB source)
		insertStmt.run([verseId, v.book, abbr, bookNum, v.chapter, v.verse, "WEB", v.text]);
		count++;
	}

	insertStmt.free();
	db.run("COMMIT");
	console.log(`  ${count} verses inserted`);

	// Write database to file
	console.log("Writing bible.db...");
	const data = db.export();
	const buffer = Buffer.from(data);
	writeFileSync(OUTPUT_PATH, buffer);
	console.log(`  ${(buffer.length / 1024 / 1024).toFixed(1)} MB written to bible.db`);

	db.close();
	console.log("Done!");
}

main().catch((err) => {
	console.error(err);
	process.exit(1);
});
