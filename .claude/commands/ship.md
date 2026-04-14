# Ship the current feature

1. Run `npm run build` — if it fails, fix all errors before continuing
2. Run `npm run lint` — fix any errors (warnings are ok)
3. Run a quick self-review: check against the review criteria in `.claude/commands/review.md`
4. Copy build artifacts to the test vault (use TEST_VAULT_PATH from CLAUDE.local.md)
5. Summarize what was built in one short paragraph
6. Update tasks/todo.md — mark completed items, note what's next
7. If Claude made any mistakes during this session that required correction,
   add a rule to tasks/lessons.md so it doesn't happen again

Do not commit. Do not bump the version. Just build, copy, summarize, and update tasks.
