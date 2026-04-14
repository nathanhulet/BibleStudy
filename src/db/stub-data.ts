import type { VerseData, CrossRef, Commentary, SimilarVerse } from "../types";

const STUB_VERSES: VerseData[] = [
	{
		id: "JHN.3.16", book: "John", bookAbbr: "Jhn", bookNum: 43,
		chapter: 3, verse: 16, translation: "WEB",
		text: "For God so loved the world, that he gave his only born Son, that whoever believes in him should not perish, but have eternal life.",
	},
	{
		id: "ROM.8.28", book: "Romans", bookAbbr: "Rom", bookNum: 45,
		chapter: 8, verse: 28, translation: "WEB",
		text: "We know that all things work together for good for those who love God, for those who are called according to his purpose.",
	},
	{
		id: "GEN.1.1", book: "Genesis", bookAbbr: "Gen", bookNum: 1,
		chapter: 1, verse: 1, translation: "WEB",
		text: "In the beginning, God created the heavens and the earth.",
	},
	{
		id: "PSA.23.1", book: "Psalms", bookAbbr: "Psa", bookNum: 19,
		chapter: 23, verse: 1, translation: "WEB",
		text: "Yahweh is my shepherd; I shall lack nothing.",
	},
	{
		id: "PRO.3.5", book: "Proverbs", bookAbbr: "Pro", bookNum: 20,
		chapter: 3, verse: 5, translation: "WEB",
		text: "Trust in Yahweh with all your heart, and don\u2019t lean on your own understanding.",
	},
	{
		id: "ISA.40.31", book: "Isaiah", bookAbbr: "Isa", bookNum: 23,
		chapter: 40, verse: 31, translation: "WEB",
		text: "But those who wait for Yahweh will renew their strength. They will mount up with wings like eagles. They will run, and not be weary. They will walk, and not faint.",
	},
	{
		id: "ROM.5.8", book: "Romans", bookAbbr: "Rom", bookNum: 45,
		chapter: 5, verse: 8, translation: "WEB",
		text: "But God commends his own love toward us, in that while we were yet sinners, Christ died for us.",
	},
	{
		id: "PHP.4.13", book: "Philippians", bookAbbr: "Php", bookNum: 50,
		chapter: 4, verse: 13, translation: "WEB",
		text: "I can do all things through Christ who strengthens me.",
	},
	{
		id: "JER.29.11", book: "Jeremiah", bookAbbr: "Jer", bookNum: 24,
		chapter: 29, verse: 11, translation: "WEB",
		text: "For I know the thoughts that I think toward you,\u201d says Yahweh, \u201cthoughts of peace, and not of evil, to give you hope and a future.",
	},
	{
		id: "MAT.28.19", book: "Matthew", bookAbbr: "Mat", bookNum: 40,
		chapter: 28, verse: 19, translation: "WEB",
		text: "Go and make disciples of all nations, baptizing them in the name of the Father and of the Son and of the Holy Spirit.",
	},
	{
		id: "ROM.12.2", book: "Romans", bookAbbr: "Rom", bookNum: 45,
		chapter: 12, verse: 2, translation: "WEB",
		text: "Don\u2019t be conformed to this world, but be transformed by the renewing of your mind, so that you may prove what is the good, well-pleasing, and perfect will of God.",
	},
	{
		id: "2TI.3.16", book: "2 Timothy", bookAbbr: "2Ti", bookNum: 55,
		chapter: 3, verse: 16, translation: "WEB",
		text: "Every Scripture is God-breathed and profitable for teaching, for reproof, for correction, and for instruction in righteousness.",
	},
	{
		id: "1JN.4.9", book: "1 John", bookAbbr: "1Jn", bookNum: 62,
		chapter: 4, verse: 9, translation: "WEB",
		text: "By this God\u2019s love was revealed in us, that God has sent his only born Son into the world that we might live through him.",
	},
	{
		id: "PSA.119.105", book: "Psalms", bookAbbr: "Psa", bookNum: 19,
		chapter: 119, verse: 105, translation: "WEB",
		text: "Your word is a lamp to my feet, and a light for my path.",
	},
];

const STUB_CROSS_REFS: Record<string, CrossRef[]> = {
	"JHN.3.16": [
		{ id: "ROM.5.8", book: "Romans", chapter: 5, verse: 8, text: "But God commends his own love toward us, in that while we were yet sinners, Christ died for us.", source: "TSK" },
		{ id: "1JN.4.9", book: "1 John", chapter: 4, verse: 9, text: "By this God\u2019s love was revealed in us, that God has sent his only born Son into the world that we might live through him.", source: "TSK" },
		{ id: "ROM.8.28", book: "Romans", chapter: 8, verse: 28, text: "We know that all things work together for good for those who love God, for those who are called according to his purpose.", source: "TSK" },
	],
	"ROM.8.28": [
		{ id: "JER.29.11", book: "Jeremiah", chapter: 29, verse: 11, text: "For I know the thoughts that I think toward you,\u201d says Yahweh, \u201cthoughts of peace, and not of evil, to give you hope and a future.", source: "TSK" },
		{ id: "ROM.5.8", book: "Romans", chapter: 5, verse: 8, text: "But God commends his own love toward us, in that while we were yet sinners, Christ died for us.", source: "TSK" },
	],
	"PSA.23.1": [
		{ id: "ISA.40.31", book: "Isaiah", chapter: 40, verse: 31, text: "But those who wait for Yahweh will renew their strength. They will mount up with wings like eagles.", source: "TSK" },
	],
};

const STUB_COMMENTARY: Record<string, Commentary[]> = {
	"JHN.3.16": [
		{ source: "Matthew Henry", excerpt: "Here is the gospel of the gospel, the very quintessence of the good news. God so loved the world \u2014 this wretched, fallen world \u2014 that he gave his one and only Son.", citation: "Commentary on John 3" },
	],
};

export function getStubVerse(verseId: string): VerseData | null {
	return STUB_VERSES.find((v) => v.id === verseId) ?? null;
}

export function getStubCrossRefs(verseId: string): CrossRef[] {
	return STUB_CROSS_REFS[verseId] ?? [];
}

export function getStubCommentary(verseId: string): Commentary[] {
	return STUB_COMMENTARY[verseId] ?? [];
}

export function getStubSimilarVerses(): SimilarVerse[] {
	return [];
}

export function getStubChapterVerses(
	bookOsis: string,
	chapter: number,
): VerseData[] {
	return STUB_VERSES.filter(
		(v) => v.id.startsWith(`${bookOsis}.${chapter}.`),
	);
}
