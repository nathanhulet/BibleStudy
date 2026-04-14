# Database Schema

bible.db is bundled with the plugin as a read-only asset.
It is never written to at runtime — it is a static data file.
User data lives in plugin loadData/saveData JSON, not here.

---

## Table: verses

```sql
CREATE TABLE verses (
  id          TEXT PRIMARY KEY,  -- e.g. "JHN.3.16"  (OSIS format)
  book        TEXT NOT NULL,     -- e.g. "John"
  book_abbr   TEXT NOT NULL,     -- e.g. "Jhn"
  book_num    INTEGER NOT NULL,  -- 1-66 for canonical ordering
  chapter     INTEGER NOT NULL,
  verse       INTEGER NOT NULL,
  translation TEXT NOT NULL,     -- e.g. "WEB", "KJV", "NET"
  text        TEXT NOT NULL,
  UNIQUE(id, translation)
);
```

**Verse ID format:** `BOOK.CHAPTER.VERSE` using OSIS book codes.
Example: `JHN.3.16`, `ROM.8.28`, `1CO.13.1`

Multiple translations are stored as separate rows with the same id, different translation.

---

## Table: cross_refs

```sql
CREATE TABLE cross_refs (
  from_verse  TEXT NOT NULL,  -- OSIS verse id
  to_verse    TEXT NOT NULL,  -- OSIS verse id
  source      TEXT NOT NULL,  -- e.g. "TSK" (Treasury of Scripture Knowledge)
  weight      REAL DEFAULT 1.0,
  FOREIGN KEY (from_verse) REFERENCES verses(id),
  FOREIGN KEY (to_verse)   REFERENCES verses(id)
);
CREATE INDEX idx_cross_refs_from ON cross_refs(from_verse);
```

---

## Table: embeddings

```sql
CREATE TABLE embeddings (
  verse_id    TEXT PRIMARY KEY,
  model       TEXT NOT NULL,   -- e.g. "all-MiniLM-L6-v2"
  vector      BLOB NOT NULL,   -- float32[] stored as binary
  FOREIGN KEY (verse_id) REFERENCES verses(id)
);
```

Similarity search: load vectors for candidate set, compute cosine similarity in JS.
For MVP: pre-compute top-20 similar verses per verse and store as a lookup table
instead of doing runtime vector math.

```sql
-- MVP alternative to runtime vector search
CREATE TABLE similar_verses (
  verse_id   TEXT NOT NULL,
  similar_id TEXT NOT NULL,
  score      REAL NOT NULL,
  rank       INTEGER NOT NULL,  -- 1 = most similar
  PRIMARY KEY (verse_id, rank)
);
CREATE INDEX idx_similar_verses ON similar_verses(verse_id);
```

---

## Table: commentaries

```sql
CREATE TABLE commentaries (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  source      TEXT NOT NULL,   -- e.g. "Matthew Henry", "Treasury of David"
  source_slug TEXT NOT NULL,   -- e.g. "matthew-henry", "treasury-of-david"
  verse_id    TEXT NOT NULL,   -- OSIS verse id (primary verse this excerpt is about)
  excerpt     TEXT NOT NULL,   -- The commentary text
  citation    TEXT,            -- e.g. "Vol. 5, p. 123"
  FOREIGN KEY (verse_id) REFERENCES verses(id)
);
CREATE INDEX idx_commentaries_verse ON commentaries(verse_id);
CREATE INDEX idx_commentaries_source ON commentaries(source_slug);
```

---

## User data (NOT in SQLite — stored via loadData/saveData)

```typescript
interface UserData {
  // Maps OSIS verse ID to vault file path
  notePaths: Record<string, string>
  // e.g. { "JHN.3.16": "Bible/John 3.16.md" }

  // Bookmarked verses
  bookmarks: string[]
  // e.g. ["JHN.3.16", "ROM.8.28"]

  // Highlights: color-coded verse highlights
  highlights: Record<string, { color: string; note?: string }>
  // e.g. { "JHN.3.16": { color: "yellow", note: "Key verse" } }

  // Active translation preference
  translation: string
  // e.g. "WEB"

  // Which commentaries are enabled
  enabledCommentaries: string[]
  // e.g. ["matthew-henry", "treasury-of-david"]

  // Reading plan progress
  readingProgress: Record<string, { currentDay: number; lastOpenedISO: string }>

  // Folder where verse .md files are created
  verseNotesFolder: string
  // default: "Bible"
}
```

---

## Common queries

### Get verse text
```sql
SELECT text FROM verses
WHERE id = ? AND translation = ?
```

### Get cross-references for a verse
```sql
SELECT v.book, v.chapter, v.verse, v.text, cr.source
FROM cross_refs cr
JOIN verses v ON v.id = cr.to_verse AND v.translation = ?
WHERE cr.from_verse = ?
ORDER BY cr.weight DESC
LIMIT 20
```

### Get commentary excerpts for a verse
```sql
SELECT source, excerpt, citation
FROM commentaries
WHERE verse_id = ? AND source_slug IN (/* enabled commentaries */)
ORDER BY source_slug
```

### Get similar verses (MVP lookup table approach)
```sql
SELECT sv.similar_id, v.book, v.chapter, v.verse, v.text, sv.score
FROM similar_verses sv
JOIN verses v ON v.id = sv.similar_id AND v.translation = ?
WHERE sv.verse_id = ?
ORDER BY sv.rank
LIMIT 5
```
