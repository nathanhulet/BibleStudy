# Review this code as a senior Obsidian plugin developer

Review the changes in the current working tree (or the files I've mentioned).

Check for:
- Architecture violations: is anything writing to bible.db? creating verse .md files eagerly?
  using vault.getFiles() to scan for Bible content? storing user data in SQLite?
- Obsidian API misuse: deprecated patterns, missing register* cleanup, vault.adapter abuse
- Mobile safety: any Node.js APIs, any desktop-only calls without isDesktopOnly guard?
- TypeScript quality: any `any` types? unhandled promise rejections? missing error handling?
- Performance: any N+1 queries? expensive operations on every keystroke?
- main.ts bloat: is it still under 60 lines? is feature logic leaking into the lifecycle file?
- File size: any files over 250 lines that should be split?
- Memory leaks: all event listeners registered with this.registerEvent/registerDomEvent?

Be direct. If something is wrong, say what it is and how to fix it.
Flag anything that would cause problems on mobile or at scale (large vault, 3+ years of notes).
