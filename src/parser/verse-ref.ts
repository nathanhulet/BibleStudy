import type { ParsedRef } from "../types";
import {
	BOOK_LOOKUP,
	OSIS_TO_DISPLAY,
	SINGLE_CHAPTER_BOOKS,
	normalizeBookName,
} from "./book-data";
import { CHAPTER_VERSE_COUNTS } from "./verse-counts";

/**
 * Matches verse references like "John 3:16", "1 Cor 13:1-3", "Ps 23".
 *
 * Capture groups:
 *   1: book name (may include leading number like "1 Cor")
 *   2: chapter number
 *   3: verse number (optional)
 *   4: end verse for ranges (optional)
 *
 * No lookbehind — iOS compatibility.
 */
const VERSE_REF_REGEX =
	/\b((?:[123]\s*)?[A-Za-z]+(?:\s+[A-Za-z]+)?)\s+(\d+)(?::(\d+)(?:-(\d+))?)?\b/g;

/** Find all verse references in a block of text. */
export function parseVerseRefs(text: string): ParsedRef[] {
	const results: ParsedRef[] = [];
	VERSE_REF_REGEX.lastIndex = 0;

	let match: RegExpExecArray | null;
	while ((match = VERSE_REF_REGEX.exec(text)) !== null) {
		const ref = buildRef(match);
		if (ref) results.push(ref);
	}

	return results;
}

/** Parse a single verse reference string (e.g. from command palette input). */
export function parseVerseRef(text: string): ParsedRef | null {
	const refs = parseVerseRefs(text.trim());
	return refs[0] ?? null;
}

/** Convert OSIS ID to display string: "JHN.3.16" → "John 3:16" */
export function verseIdToDisplay(osisId: string): string {
	const [bookCode, chapter, verse] = osisId.split(".");
	if (!bookCode || !chapter) return osisId;

	const bookName = OSIS_TO_DISPLAY[bookCode] ?? bookCode;

	if (verse) return `${bookName} ${chapter}:${verse}`;
	return `${bookName} ${chapter}`;
}

/** Convert OSIS ID to filename: "JHN.3.16" → "John 3.16" (period, not colon) */
export function verseIdToFilename(osisId: string): string {
	const [bookCode, chapter, verse] = osisId.split(".");
	if (!bookCode || !chapter) return osisId;

	const bookName = OSIS_TO_DISPLAY[bookCode] ?? bookCode;

	if (verse) return `${bookName} ${chapter}.${verse}`;
	return `${bookName} ${chapter}`;
}

function buildRef(match: RegExpExecArray): ParsedRef | null {
	const rawBook = match[1];
	const rawChapter = match[2];
	if (!rawBook || !rawChapter) return null;

	const normalized = normalizeBookName(rawBook);
	const osisCode = BOOK_LOOKUP[normalized];
	if (!osisCode) return null;

	const counts = CHAPTER_VERSE_COUNTS[osisCode];
	if (!counts) return null;

	let chapter = parseInt(rawChapter, 10);
	let verse: number | null = match[3] ? parseInt(match[3], 10) : null;
	const endVerse: number | null = match[4] ? parseInt(match[4], 10) : null;

	// Single-chapter books: "Jude 3" means verse 3, not chapter 3
	if (SINGLE_CHAPTER_BOOKS.has(osisCode) && verse === null) {
		verse = chapter;
		chapter = 1;
	}

	// Validate chapter
	if (chapter < 1 || chapter > counts.length) return null;

	const maxVerse = counts[chapter - 1] ?? 0;

	// Validate verse
	if (verse !== null && (verse < 1 || verse > maxVerse)) return null;

	// Validate end verse
	if (endVerse !== null) {
		if (endVerse < (verse ?? 1) || endVerse > maxVerse) return null;
	}

	const osisId = verse !== null
		? `${osisCode}.${chapter}.${verse}`
		: `${osisCode}.${chapter}`;

	const displayBook = OSIS_TO_DISPLAY[osisCode] ?? rawBook;

	return {
		raw: match[0],
		osisId,
		book: displayBook,
		chapter,
		verse,
		endVerse,
		startIndex: match.index,
		endIndex: match.index + match[0].length,
	};
}
