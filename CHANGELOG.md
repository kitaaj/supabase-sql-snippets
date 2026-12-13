# Changelog

## 1.1.0 — 2026-12-13

- One Command Z now undoes a whole expansion and brings the prefix back (the prefix is replaced in the same edit as the insert).
- No expansion inside a `'...'` string, after a `--` comment, after a dot (`public.at`) or after `$`, or with a selection or several cursors. `$$` function bodies still expand.
- Removed the clipboard fallback: if the editor API isn't reachable, Tab just behaves normally (a console warning explains why).
- Removed `hdr` (migration header labels).
- New generic snippets: `rls`, `pol`, `cidx`, `cte`, `ret`, `ocn`.

## 1.0.0 — 2026-12-13

- First version: 33 lowercase Postgres snippets with tab stops for the Supabase SQL editor.
- `ct` expands to `create table if not exists`; `cti` expands to plain `create table`.
- Clipboard fallback when the Monaco editor API isn't reachable.
