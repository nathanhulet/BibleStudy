# Plan a new feature

Interview me in detail about the feature I want to build using the AskUserQuestion tool.

Ask about:
- What the user sees and does (the UX flow, step by step)
- Where data comes from (SQLite query? Vault file? User store JSON?)
- Mobile considerations — does this need to work on iOS/Android?
- Edge cases: what if no verse is found? what if the file already exists?
- Performance — will this run on every keystroke, or on demand?
- How it fits the existing architecture (SQLite canonical, .md sparse overlay)

Don't ask obvious questions. Push on the hard parts. Keep going until we've fully
mapped out the feature. Then write a complete spec to tasks/SPEC.md.

Once the spec is written, tell me to start a fresh Claude Code session to implement it.
