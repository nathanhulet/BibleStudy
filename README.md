# Bible Study — Obsidian Plugin

Turn Obsidian into a Bible study environment. SQLite powers the data layer.
Your notes live as sparse markdown files — only created when you have something to say.

## Features (planned)

- **Verse panel** — click any verse reference to see its text, cross-references, commentary, and similar verses
- **Auto-detection** — type `John 3:16` anywhere in a note and it becomes a link
- **Your notes** — verse notes created on demand, linked into the graph
- **Commentary** — Matthew Henry, Treasury of David, and more — auto-linked to their verse references
- **Similar verses** — embedding-based discovery of thematically related passages
- **Bible navigator** — browse the canon, see where you've studied most

## Philosophy

Most Bible software is built for consumption. This is built for thinking.
The graph shows your actual engagement with the text over time.

## Development setup

```bash
npm install
npm run dev
```

Copy `main.js`, `manifest.json`, `styles.css` to your test vault:
```
<Vault>/.obsidian/plugins/bible-study/
```

See `docs/ARCHITECTURE.md` for the data model.
See `docs/DATABASE.md` for the SQLite schema.
See `tasks/todo.md` for current work.

## Contributing

Open source, free forever. PRs welcome.
