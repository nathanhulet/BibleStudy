# SQLite in this plugin

## Setup

We use `@sqlite.org/sqlite-wasm` — the official SQLite WASM build.
It works in Obsidian (both desktop and mobile) without Node.js.

```typescript
// src/db/bible-db.ts
import sqlite3InitModule from '@sqlite.org/sqlite-wasm';

let db: any = null;

export async function initBibleDb(pluginDir: string): Promise<void> {
  const sqlite3 = await sqlite3InitModule({ print: console.log, printErr: console.error });
  // bible.db is bundled in the plugin folder
  const dbPath = `${pluginDir}/bible.db`;
  db = new sqlite3.oo1.DB(dbPath, 'r');  // read-only
}

export function getBibleDb() {
  if (!db) throw new Error('Bible DB not initialized');
  return db;
}
```

## Query patterns

Always use prepared statements with parameters — never string interpolation:

```typescript
// GOOD
const rows = db.exec({
  sql: 'SELECT text FROM verses WHERE id = ? AND translation = ?',
  bind: [verseId, translation],
  returnValue: 'resultRows',
  rowMode: 'object',
});

// BAD — SQL injection risk, also slower
const rows = db.exec(`SELECT text FROM verses WHERE id = '${verseId}'`);
```

## Standard query functions (put in src/db/bible-db.ts)

```typescript
export function getVerseText(verseId: string, translation: string): string | null {
  const rows = db.exec({
    sql: 'SELECT text FROM verses WHERE id = ? AND translation = ?',
    bind: [verseId, translation],
    returnValue: 'resultRows',
    rowMode: 'object',
  });
  return rows[0]?.text ?? null;
}

export function getCrossRefs(verseId: string, translation: string): CrossRef[] {
  return db.exec({
    sql: `SELECT v.id, v.book, v.chapter, v.verse, v.text, cr.source
          FROM cross_refs cr
          JOIN verses v ON v.id = cr.to_verse AND v.translation = ?
          WHERE cr.from_verse = ?
          ORDER BY cr.weight DESC LIMIT 20`,
    bind: [translation, verseId],
    returnValue: 'resultRows',
    rowMode: 'object',
  });
}

export function getCommentary(verseId: string, enabledSources: string[]): Commentary[] {
  if (enabledSources.length === 0) return [];
  const placeholders = enabledSources.map(() => '?').join(',');
  return db.exec({
    sql: `SELECT source, excerpt, citation FROM commentaries
          WHERE verse_id = ? AND source_slug IN (${placeholders})
          ORDER BY source_slug`,
    bind: [verseId, ...enabledSources],
    returnValue: 'resultRows',
    rowMode: 'object',
  });
}

export function getSimilarVerses(verseId: string, translation: string): SimilarVerse[] {
  return db.exec({
    sql: `SELECT sv.similar_id, v.book, v.chapter, v.verse, v.text, sv.score
          FROM similar_verses sv
          JOIN verses v ON v.id = sv.similar_id AND v.translation = ?
          WHERE sv.verse_id = ?
          ORDER BY sv.rank LIMIT 5`,
    bind: [translation, verseId],
    returnValue: 'resultRows',
    rowMode: 'object',
  });
}
```

## User data — NOT in SQLite

User notes, bookmarks, highlights, reading progress all live in plugin
loadData/saveData JSON. Do not create a user.db. Do not write to bible.db.

```typescript
// src/db/user-store.ts
import { Plugin } from 'obsidian';
import { UserData, DEFAULT_USER_DATA } from '../types';

export class UserStore {
  private data: UserData;
  private plugin: Plugin;

  constructor(plugin: Plugin) {
    this.plugin = plugin;
  }

  async load(): Promise<void> {
    this.data = Object.assign({}, DEFAULT_USER_DATA, await this.plugin.loadData());
  }

  async save(): Promise<void> {
    await this.plugin.saveData(this.data);
  }

  getNotePathForVerse(verseId: string): string | null {
    return this.data.notePaths[verseId] ?? null;
  }

  async registerNoteForVerse(verseId: string, path: string): Promise<void> {
    this.data.notePaths[verseId] = path;
    await this.save();
  }

  // ... bookmarks, highlights, etc.
}
```

## Verse ID format

Always use OSIS format: `BOOK.CHAPTER.VERSE`

```typescript
// OSIS book codes (selected)
const OSIS_BOOKS: Record<string, string> = {
  'Genesis': 'GEN', 'Exodus': 'EXO', 'Leviticus': 'LEV',
  // ...
  'Matthew': 'MAT', 'Mark': 'MRK', 'Luke': 'LUK', 'John': 'JHN',
  'Romans': 'ROM', '1 Corinthians': '1CO', '2 Corinthians': '2CO',
  // ...
  'Revelation': 'REV',
};

export function toVerseId(book: string, chapter: number, verse: number): string {
  const code = OSIS_BOOKS[book];
  if (!code) throw new Error(`Unknown book: ${book}`);
  return `${code}.${chapter}.${verse}`;
}
```

## Performance notes

- bible.db is ~50MB — it loads fast, don't worry about it
- All queries should complete in < 5ms — SQLite WASM is fast
- Don't cache query results in memory unless you have a measured perf problem
- Do close the DB in plugin onunload: `db.close()`
