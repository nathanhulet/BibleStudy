/**
 * Normalized book name/abbreviation → OSIS code.
 * Keys are lowercase with no spaces or punctuation.
 */
export const BOOK_LOOKUP: Record<string, string> = {
	// Genesis
	genesis: "GEN", gen: "GEN", ge: "GEN",
	// Exodus
	exodus: "EXO", exod: "EXO", exo: "EXO", ex: "EXO",
	// Leviticus
	leviticus: "LEV", lev: "LEV", le: "LEV",
	// Numbers
	numbers: "NUM", num: "NUM", nu: "NUM", nm: "NUM",
	// Deuteronomy
	deuteronomy: "DEU", deut: "DEU", deu: "DEU", dt: "DEU",
	// Joshua
	joshua: "JOS", josh: "JOS", jos: "JOS",
	// Judges
	judges: "JDG", judg: "JDG", jdg: "JDG", jg: "JDG",
	// Ruth
	ruth: "RUT", rut: "RUT", ru: "RUT",
	// 1 Samuel
	"1samuel": "1SA", "1sam": "1SA", "1sa": "1SA", "1sm": "1SA",
	// 2 Samuel
	"2samuel": "2SA", "2sam": "2SA", "2sa": "2SA", "2sm": "2SA",
	// 1 Kings
	"1kings": "1KI", "1kgs": "1KI", "1ki": "1KI", "1kg": "1KI",
	// 2 Kings
	"2kings": "2KI", "2kgs": "2KI", "2ki": "2KI", "2kg": "2KI",
	// 1 Chronicles
	"1chronicles": "1CH", "1chron": "1CH", "1chr": "1CH", "1ch": "1CH",
	// 2 Chronicles
	"2chronicles": "2CH", "2chron": "2CH", "2chr": "2CH", "2ch": "2CH",
	// Ezra
	ezra: "EZR", ezr: "EZR",
	// Nehemiah
	nehemiah: "NEH", neh: "NEH", ne: "NEH",
	// Esther
	esther: "EST", esth: "EST", est: "EST",
	// Job
	job: "JOB",
	// Psalms
	psalms: "PSA", psalm: "PSA", pss: "PSA", psa: "PSA", ps: "PSA",
	// Proverbs
	proverbs: "PRO", prov: "PRO", pro: "PRO", pr: "PRO",
	// Ecclesiastes
	ecclesiastes: "ECC", eccles: "ECC", eccl: "ECC", ecc: "ECC", ec: "ECC",
	// Song of Solomon
	songofsolomon: "SNG", songofsongs: "SNG", song: "SNG", sos: "SNG", sng: "SNG", ss: "SNG",
	// Isaiah
	isaiah: "ISA", isa: "ISA", is: "ISA",
	// Jeremiah
	jeremiah: "JER", jer: "JER", je: "JER",
	// Lamentations
	lamentations: "LAM", lam: "LAM", la: "LAM",
	// Ezekiel
	ezekiel: "EZK", ezek: "EZK", ezk: "EZK", eze: "EZK",
	// Daniel
	daniel: "DAN", dan: "DAN", da: "DAN",
	// Hosea
	hosea: "HOS", hos: "HOS", ho: "HOS",
	// Joel
	joel: "JOL", jol: "JOL", joe: "JOL",
	// Amos
	amos: "AMO", amo: "AMO", am: "AMO",
	// Obadiah
	obadiah: "OBA", obad: "OBA", oba: "OBA", ob: "OBA",
	// Jonah
	jonah: "JON", jon: "JON",
	// Micah
	micah: "MIC", mic: "MIC", mi: "MIC",
	// Nahum
	nahum: "NAM", nah: "NAM", nam: "NAM", na: "NAM",
	// Habakkuk
	habakkuk: "HAB", hab: "HAB",
	// Zephaniah
	zephaniah: "ZEP", zeph: "ZEP", zep: "ZEP",
	// Haggai
	haggai: "HAG", hag: "HAG",
	// Zechariah
	zechariah: "ZEC", zech: "ZEC", zec: "ZEC",
	// Malachi
	malachi: "MAL", mal: "MAL",
	// Matthew
	matthew: "MAT", matt: "MAT", mat: "MAT", mt: "MAT",
	// Mark
	mark: "MRK", mrk: "MRK", mk: "MRK", mar: "MRK",
	// Luke
	luke: "LUK", luk: "LUK", lk: "LUK",
	// John
	john: "JHN", jhn: "JHN", jn: "JHN", joh: "JHN",
	// Acts
	acts: "ACT", act: "ACT",
	// Romans
	romans: "ROM", rom: "ROM", ro: "ROM",
	// 1 Corinthians
	"1corinthians": "1CO", "1cor": "1CO", "1co": "1CO",
	// 2 Corinthians
	"2corinthians": "2CO", "2cor": "2CO", "2co": "2CO",
	// Galatians
	galatians: "GAL", gal: "GAL", ga: "GAL",
	// Ephesians
	ephesians: "EPH", eph: "EPH",
	// Philippians
	philippians: "PHP", phil: "PHP", php: "PHP",
	// Colossians
	colossians: "COL", col: "COL",
	// 1 Thessalonians
	"1thessalonians": "1TH", "1thess": "1TH", "1thes": "1TH", "1th": "1TH",
	// 2 Thessalonians
	"2thessalonians": "2TH", "2thess": "2TH", "2thes": "2TH", "2th": "2TH",
	// 1 Timothy
	"1timothy": "1TI", "1tim": "1TI", "1ti": "1TI",
	// 2 Timothy
	"2timothy": "2TI", "2tim": "2TI", "2ti": "2TI",
	// Titus
	titus: "TIT", tit: "TIT",
	// Philemon
	philemon: "PHM", phlm: "PHM", phm: "PHM", philem: "PHM",
	// Hebrews
	hebrews: "HEB", heb: "HEB",
	// James
	james: "JAS", jas: "JAS", jm: "JAS",
	// 1 Peter
	"1peter": "1PE", "1pet": "1PE", "1pe": "1PE", "1pt": "1PE",
	// 2 Peter
	"2peter": "2PE", "2pet": "2PE", "2pe": "2PE", "2pt": "2PE",
	// 1 John
	"1john": "1JN", "1jhn": "1JN", "1jn": "1JN", "1jo": "1JN",
	// 2 John
	"2john": "2JN", "2jhn": "2JN", "2jn": "2JN", "2jo": "2JN",
	// 3 John
	"3john": "3JN", "3jhn": "3JN", "3jn": "3JN", "3jo": "3JN",
	// Jude
	jude: "JUD", jud: "JUD",
	// Revelation
	revelation: "REV", revelations: "REV", rev: "REV", re: "REV",
};

/** OSIS code → display name */
export const OSIS_TO_DISPLAY: Record<string, string> = {
	GEN: "Genesis", EXO: "Exodus", LEV: "Leviticus", NUM: "Numbers",
	DEU: "Deuteronomy", JOS: "Joshua", JDG: "Judges", RUT: "Ruth",
	"1SA": "1 Samuel", "2SA": "2 Samuel", "1KI": "1 Kings", "2KI": "2 Kings",
	"1CH": "1 Chronicles", "2CH": "2 Chronicles", EZR: "Ezra", NEH: "Nehemiah",
	EST: "Esther", JOB: "Job", PSA: "Psalms", PRO: "Proverbs",
	ECC: "Ecclesiastes", SNG: "Song of Solomon", ISA: "Isaiah", JER: "Jeremiah",
	LAM: "Lamentations", EZK: "Ezekiel", DAN: "Daniel", HOS: "Hosea",
	JOL: "Joel", AMO: "Amos", OBA: "Obadiah", JON: "Jonah",
	MIC: "Micah", NAM: "Nahum", HAB: "Habakkuk", ZEP: "Zephaniah",
	HAG: "Haggai", ZEC: "Zechariah", MAL: "Malachi",
	MAT: "Matthew", MRK: "Mark", LUK: "Luke", JHN: "John",
	ACT: "Acts", ROM: "Romans", "1CO": "1 Corinthians", "2CO": "2 Corinthians",
	GAL: "Galatians", EPH: "Ephesians", PHP: "Philippians", COL: "Colossians",
	"1TH": "1 Thessalonians", "2TH": "2 Thessalonians",
	"1TI": "1 Timothy", "2TI": "2 Timothy", TIT: "Titus", PHM: "Philemon",
	HEB: "Hebrews", JAS: "James", "1PE": "1 Peter", "2PE": "2 Peter",
	"1JN": "1 John", "2JN": "2 John", "3JN": "3 John",
	JUD: "Jude", REV: "Revelation",
};

/** Books with only one chapter. "Jude 3" means verse 3, not chapter 3. */
export const SINGLE_CHAPTER_BOOKS = new Set(["OBA", "PHM", "2JN", "3JN", "JUD"]);

/**
 * Normalize a raw book name for lookup.
 * Lowercases, strips spaces/punctuation, converts ordinals.
 */
export function normalizeBookName(raw: string): string {
	return raw
		.toLowerCase()
		.replace(/\s+/g, "")
		.replace(/[.\x2D]/g, "")
		.replace(
			/^(1st|2nd|3rd|first|second|third)/,
			(m) =>
				({
					"1st": "1",
					"2nd": "2",
					"3rd": "3",
					first: "1",
					second: "2",
					third: "3",
				})[m] as string,
		);
}
