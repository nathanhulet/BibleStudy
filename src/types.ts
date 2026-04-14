export interface ParsedRef {
	raw: string;
	osisId: string;
	book: string;
	chapter: number;
	verse: number | null;
	endVerse: number | null;
	startIndex: number;
	endIndex: number;
}

export interface VerseData {
	id: string;
	book: string;
	bookAbbr: string;
	bookNum: number;
	chapter: number;
	verse: number;
	translation: string;
	text: string;
}

export interface CrossRef {
	id: string;
	book: string;
	chapter: number;
	verse: number;
	text: string;
	source: string;
}

export interface Commentary {
	source: string;
	excerpt: string;
	citation: string | null;
}

export interface SimilarVerse {
	similarId: string;
	book: string;
	chapter: number;
	verse: number;
	text: string;
	score: number;
}

export interface UserData {
	notePaths: Record<string, string>;
	bookmarks: string[];
	highlights: Record<string, { color: string; note?: string }>;
	translation: string;
	enabledCommentaries: string[];
	readingProgress: Record<string, { currentDay: number; lastOpenedISO: string }>;
	verseNotesFolder: string;
}

export const DEFAULT_USER_DATA: UserData = {
	notePaths: {},
	bookmarks: [],
	highlights: {},
	translation: "WEB",
	enabledCommentaries: [],
	readingProgress: {},
	verseNotesFolder: "Bible",
};
