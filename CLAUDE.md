# BibleStudy Obsidian Plugin — CLAUDE.md

## What this is
An Obsidian plugin that turns Obsidian into a Bible study environment.
SQLite is the canonical data layer. Markdown files are a sparse user overlay.
See ARCHITECTURE.md for the full design. See DATABASE.md for the schema.

## Build & dev
```bash
npm install          # first time only
npm run dev          # watch mode — auto-recompiles on save
npm run build        # production build (runs tsc check first)
npm run lint         # eslint check
```

After building, copy to the test vault:
```bash
cp main.js manifest.json styles.css ~/path/to/TestVault/.obsidian/plugins/bible-study/
```
Then in Obsidian: Settings → Community plugins → reload → enable Bible Study.
Set TEST_VAULT_PATH in CLAUDE.local.md so copy commands work automatically.

## Architecture rules — read before touching any code
- SQLite is source of truth for all Bible data (text, cross-refs, embeddings, commentary)
- .md files are created ONLY when a user adds a note to a verse — never eagerly
- Never scan vault files to find Bible content — query SQLite instead
- bible.db ships with the plugin (bundled asset, never modified at runtime)
- User data (note paths, highlights, bookmarks, reading progress) goes in plugin loadData/saveData as JSON — NOT a second SQLite db
- See ARCHITECTURE.md for the full data flow

## File structure
```
src/
  main.ts           # Plugin lifecycle only — onload, onunload, register*
  settings.ts       # Settings interface + tab
  db/               # All SQLite access
    bible-db.ts     # Read-only bible.db queries
    user-store.ts   # User data persistence (loadData/saveData)
  parser/
    verse-ref.ts    # Verse reference detection & parsing
  ui/
    verse-panel.ts  # Right sidebar — shows verse + notes + cross-refs
    bible-nav.ts    # Left sidebar — book/chapter navigator
    chapter-view.ts # Full chapter reading view
  commands/
    index.ts        # Registers all commands
  types.ts          # Shared TypeScript types
```

## Code conventions
- TypeScript strict mode — no `any` types
- async/await only, no promise chains
- main.ts stays under 60 lines — delegate everything
- Use `this.registerEvent`, `this.registerDomEvent`, `this.registerInterval` for all listeners
- Mobile compatibility: no Node.js APIs, no desktop-only Obsidian APIs unless behind isDesktopOnly guard
- Keep files under 250 lines — split if larger

## What Claude gets wrong on this project
- DO NOT create .md files for each verse. Only create a verse .md when the user explicitly adds a note.
- DO NOT use `app.vault.getFiles()` or scan the vault to find Bible verses — use SQLite
- DO NOT put user data in a SQLite db — use `this.loadData()` / `this.saveData()`
- DO NOT add Co-Authored-By to git commits
- DO NOT use `vault.adapter` directly — use the Vault API
- Verse file naming: `John 3.16.md` NOT `John 3:16.md` (colons break Windows)

## References
- @.claude/skills/obsidian-plugin/SKILL.md
- Full Obsidian plugin conventions: @AGENTS.md
- Architecture & data flow: @docs/ARCHITECTURE.md
- Database schema: @docs/DATABASE.md
- Current work: @tasks/todo.md
- Past mistakes: @tasks/lessons.md
