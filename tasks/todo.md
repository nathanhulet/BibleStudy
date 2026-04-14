# Todo

## Done
- [x] Rename plugin from sample → bible-study
- [x] Implement verse reference parser (`src/parser/verse-ref.ts`)
- [x] Stub out `src/db/bible-db.ts` with init + basic query functions
- [x] Stub out `src/db/user-store.ts` with load/save/notePaths
- [x] Verse panel view (right sidebar — text + cross-refs + commentary)
- [x] Auto-detection of verse refs in active note (reading mode post-processor)
- [x] Verse note creation flow (create .md → open for editing)
- [x] Build bible.db (31,098 WEB verses from WEBU dataset)
- [x] Wire up sql.js in `src/db/bible-db.ts` (real SQLite, stub fallback)
- [x] Bible navigator (left sidebar — book/chapter grid with note counts)
- [x] Chapter reading view (full chapter text with clickable verse numbers)
- [x] Live preview verse detection (CM6 ViewPlugin for edit mode)

## Now
- [ ] Reading plans
- [ ] Translation switching (multiple translations in bible.db)
- [ ] Commentary import pipeline (Matthew Henry first)

## Next
- [ ] Home dashboard (today's reading, recent study, one year ago)
- [ ] Settings UI (enabled commentaries list)

## Later
- [ ] Mobile-optimized touch UI
- [ ] Export personal commentary (all notes on a book → markdown/PDF)
- [ ] Anniversary reminders
- [ ] Graph view modes (canon view, topic view, journey view)
