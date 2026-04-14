# New Feature Checklist

Use this skill when implementing any new feature to ensure nothing gets missed.

## Before writing code

- [ ] Does this touch SQLite? → use `src/db/bible-db.ts`, query patterns in sqlite skill
- [ ] Does this create .md files? → ONLY if user explicitly adds a note. Never eagerly.
- [ ] Does this need to detect verse refs? → use `src/parser/verse-ref.ts`
- [ ] Does this add a new UI panel? → use ItemView, register with `this.registerView`
- [ ] Does this add a command? → stable ID (no rename after release), sentence case name

## Implementation checklist

- [ ] Feature logic goes in `src/`, not in `main.ts`
- [ ] All event listeners use `this.registerEvent` / `this.registerDomEvent`
- [ ] Null checks on all vault file lookups (`getFileByPath` returns null)
- [ ] Error handling: user-facing errors use `new Notice()`, don't just `console.error`
- [ ] No Node.js APIs (no `require('fs')`, `require('path')`)
- [ ] No `vault.adapter` direct calls
- [ ] If the file exceeds 250 lines, split it

## Mobile checklist

- [ ] Touch targets ≥ 44×44px for all interactive elements
- [ ] No `Platform.isDesktop`-only code without a guard
- [ ] Test mental model: "would this work on an iPhone with a small screen?"

## After implementing

- [ ] `npm run build` passes with no errors
- [ ] `npm run lint` passes (no errors; warnings ok)
- [ ] Run `/review` to check for architecture violations
- [ ] Copy to test vault and manually verify in Obsidian
- [ ] Update `tasks/todo.md`
- [ ] If anything surprising came up, add to `tasks/lessons.md`
