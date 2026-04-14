# Architecture

## Core principle
**SQLite is the backbone. Markdown files are a sparse user overlay.**

The vault starts empty. Bible data lives in a bundled SQLite file. A verse `.md` file
is created only the moment a user writes their first note on that verse. After years of
study the vault might have 500–2,000 verse files — all meaningful, none gratuitous.

---

## Two-layer data model

```
LAYER 1: SQLite (plugin asset — never modified at runtime)
──────────────────────────────────────────────────────────
bible.db (bundled with plugin)
  verses           — all 31,102 verses, multiple translations
  cross_refs       — TR/TSK cross-reference chain
  embeddings       — pre-computed per-verse vectors (similarity search)
  commentaries     — indexed Puritan/public-domain works, each ref linked to a verse

LAYER 2: Vault markdown (sparse user overlay)
──────────────────────────────────────────────────────────
John 3.16.md       — created only when user adds a note
Romans 8.28.md     — created only when user adds a note
...

User state (stored via plugin loadData/saveData as JSON — syncs via Obsidian Sync)
  note_paths       — { verseId: "John 3.16.md" }  (verse → vault file mapping)
  bookmarks        — [verseId, ...]
  highlights       — { verseId: { color, note } }
  reading_progress — { planId: { day, lastOpened } }
```

---

## Verse node lifecycle

```
User references "John 3:16" in any note
        │
        ▼
Parser detects reference
        │
        ▼
Does John 3.16.md exist?
    NO  ──► Create it with frontmatter, register in user store
    YES ──► Skip creation
        │
        ▼
Backlink established in Obsidian graph
```

The verse panel shows data from BOTH layers:
- Verse text, cross-refs, commentary, similar verses ← SQLite
- User notes, highlights ← vault .md files + user store JSON

---

## Verse panel data flow

```
User clicks/hovers verse reference
        │
        ▼
Resolve verseId from reference string
        │
        ├──► SQLite query: verse text (chosen translation)
        ├──► SQLite query: cross references
        ├──► SQLite query: commentary excerpts mentioning this verse
        ├──► SQLite query: top-5 similar verses (embedding cosine similarity)
        └──► Vault read: user's .md file if it exists
        │
        ▼
Render verse panel (ItemView in right sidebar)
```

All of this should complete in <50ms. SQLite is fast. Don't over-engineer caching.

---

## Sync strategy

Obsidian Sync handles `.md` files automatically.
User state JSON (loadData/saveData) lives in `.obsidian/plugins/bible-study/data.json`
— Obsidian Sync picks this up too.

bible.db is a plugin asset — it's the same for everyone, no sync needed.

**Do not create a second runtime SQLite database for user data.**
JSON via loadData/saveData is simpler, syncs automatically, and is human-readable.

---

## File naming conventions

Verse files:
```
John 3.16.md          ✓  (period separator — works everywhere)
Romans 8.28-30.md     ✓  (verse ranges use dash)
1 Corinthians 13.1.md ✓  (books with numbers fine)
John 3:16.md          ✗  (colon breaks Windows)
```

All verse files go in a configurable folder (default: `Bible/`).

---

## Commentary indexing

Imported works (Matthew Henry, Treasury of David, John Owen, etc.) are parsed
offline and stored in SQLite at build time — not at runtime.

Each commentary paragraph is stored with:
- Source attribution
- Array of verse IDs it references
- Full text (for display)
- Embedding vector (for similarity, pre-computed)

Users can toggle which commentaries are active in settings.

---

## Performance targets

| Operation | Target |
|---|---|
| Verse panel open | < 50ms |
| Reference detection in note | < 10ms per note |
| Similar verses query | < 100ms |
| Vault startup impact | < 200ms added |
| Graph view nodes (verse files) | < 5,000 (sparse by design) |
