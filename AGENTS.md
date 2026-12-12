<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Code structure: no god files

- **One file, one job.** Never put several features in one file or one function. If a file serves more than one feature, or grows past about 200 lines, split it before adding more.
- **Route handlers stay thin.** A `route.ts` reads the request, calls one function in `src/lib/`, and shapes the response. Prompts, merging, checking and model calls live in their own modules.
- **Data apart from logic.** Per-document-kind knowledge (checklists, patterns) sits in one small file per kind, not inside the code that uses it.
- **One component per file** in `src/components/`. A component that needs a second component's state is a sign to split or lift, not to merge.
- **Pure logic is testable logic.** Keep text, window, merge and verification code free of network calls so `npm test` covers it.
- Before you add to an existing file, ask whether the new code is a new responsibility. If yes, make a new file.
- **Interface words live in the dictionaries.** Never write user-facing text in a component. Add the key to `src/lib/i18n/en.ts`, then to `hi.ts`, `gu.ts` and `id.ts` (TypeScript fails if one is missing) and use `t("key")` from `useT()`.
