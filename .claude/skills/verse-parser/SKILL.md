# Verse Reference Parser

## What we need to parse

Standard Bible references written naturally in notes:
```
John 3:16
John 3:16-18        (verse range)
John 3              (whole chapter)
Jn 3:16             (abbreviation)
1 Cor 13:1-3        (book with number)
Genesis 1:1         (full book name)
Ps 23               (abbreviation, no verse)
Rev 22:20-21        (last chapter)
```

## What we do NOT need to parse (out of scope for v1)

```
John 3:16, 18       (non-contiguous verses — too ambiguous)
John 3:16; Rom 5:8  (multiple refs in one string — detect separately)
"the beloved disciple" (allusions — too hard, skip)
```

## The tricky cases

**Ambiguous books:**
- `John` vs `1 John` vs `2 John` vs `3 John` — match longest first
- `Mark` could be a person's name — require chapter number to match
- `Jude` has only 1 chapter — `Jude 3` means verse 3, not chapter 3

**Books with numbers:**
- `1 Cor`, `1Cor`, `1st Corinthians`, `First Corinthians` — all the same
- Normalize: strip `1st/2nd/3rd`, `First/Second/Third`, collapse space

**Verse ranges:**
- `John 3:16-18` — verses 16 through 18 of chapter 3
- `John 3:16-4:2` — cross-chapter range (skip in v1, too complex)

## Book abbreviation map (implement as a lookup table)

```typescript
// Normalized book name → OSIS code
// Key: lowercase, no spaces, no punctuation
const BOOK_LOOKUP: Record<string, string> = {
  // Genesis
  'genesis': 'GEN', 'gen': 'GEN', 'ge': 'GEN',
  // Exodus
  'exodus': 'EXO', 'exo': 'EXO', 'ex': 'EXO',
  // Psalms
  'psalms': 'PSA', 'psalm': 'PSA', 'ps': 'PSA', 'psa': 'PSA',
  // Proverbs
  'proverbs': 'PRO', 'prov': 'PRO', 'pro': 'PRO', 'pr': 'PRO',
  // Matthew
  'matthew': 'MAT', 'matt': 'MAT', 'mat': 'MAT', 'mt': 'MAT',
  // Mark
  'mark': 'MRK', 'mrk': 'MRK', 'mk': 'MRK', 'mar': 'MRK',
  // Luke
  'luke': 'LUK', 'luk': 'LUK', 'lk': 'LUK',
  // John (careful — also 1/2/3 John)
  'john': 'JHN', 'jhn': 'JHN', 'jn': 'JHN', 'joh': 'JHN',
  '1john': '1JN', '1jn': '1JN', '1jo': '1JN', 'firstjohn': '1JN',
  '2john': '2JN', '2jn': '2JN', 'secondjohn': '2JN',
  '3john': '3JN', '3jn': '3JN', 'thirdjohn': '3JN',
  // Acts
  'acts': 'ACT', 'act': 'ACT',
  // Romans
  'romans': 'ROM', 'rom': 'ROM', 'ro': 'ROM',
  // 1 Corinthians
  '1corinthians': '1CO', '1cor': '1CO', '1co': '1CO',
  // ... (full list in src/parser/book-lookup.ts)
};

function normalizeBookName(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/\s+/g, '')
    .replace(/[.\-]/g, '')
    .replace(/^(1st|2nd|3rd|first|second|third)/, (m) => {
      return { '1st': '1', '2nd': '2', '3rd': '3', 'first': '1', 'second': '2', 'third': '3' }[m]!;
    });
}
```

## The regex

```typescript
// Matches: [optional number][book name][space][chapter][:verse[-endverse]]
const VERSE_REF_REGEX = /\b((?:[123]\s*)?[A-Za-z]+(?:\s+[A-Za-z]+)?)\s+(\d+)(?::(\d+)(?:-(\d+))?)?\b/g;

// Capture groups:
// 1: book name (may include leading number like "1 Cor")
// 2: chapter number
// 3: verse number (optional)
// 4: end verse for ranges (optional)
```

## ParsedRef type

```typescript
export interface ParsedRef {
  raw: string;          // original matched text: "John 3:16"
  osisId: string;       // "JHN.3.16"
  book: string;         // "John"
  chapter: number;      // 3
  verse: number | null; // 16 (null if chapter-only ref)
  endVerse: number | null; // 18 for ranges, null otherwise
  startIndex: number;   // position in source string
  endIndex: number;
}
```

## Validation after parsing

After regex match, always validate:
1. Book name resolves to a known OSIS code (use lookup table)
2. Chapter number is within valid range for that book (e.g. John has 21 chapters)
3. Verse number (if present) is within valid range for that chapter

Silently discard invalid refs — don't throw. Text like "John 99:99" should just not match.

```typescript
// Chapter/verse counts needed for validation
// Store as a small lookup: OSIS_CODE → [max_chapter, max_verses_per_chapter[]]
// This is ~5KB of data — just hardcode it in a const
```

## False positive avoidance

Common false positives to filter:
- `Chapter 3` — "chapter" is not a book name
- `Mark 1:1` when "Mark" is likely a person's name mid-sentence — require it to be at start of token or preceded by known ref context
- Numbers in dates: `January 3:16` — "January" not a book
- All caps acronyms: `ROM 8:28` — fine, but `ROM` without chapter should not match

## Implementation location

`src/parser/verse-ref.ts` — exports:
- `parseVerseRefs(text: string): ParsedRef[]`
- `parseVerseRef(text: string): ParsedRef | null` (single ref, for command palette input)
- `verseIdToDisplay(osisId: string): string` — "JHN.3.16" → "John 3:16"
- `verseIdToFilename(osisId: string): string` — "JHN.3.16" → "John 3.16" (no colon)
