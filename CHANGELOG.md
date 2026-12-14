# Changelog

## 1.6.0 — 2026-12-14

- New generic snippets: `dofor` (DO block looping over a query), `afv` (alter function volatility), `dix` (drop index if exists), `apk` (re-runnable primary key: drop constraint if exists, then add it).

## 1.5.0 — 2026-12-13

- New generic snippets: `cofd` (plpgsql function with a declare block; the cursor ends in the declare block), `upss` (upsert from a select), `reva` (revoke all on a table from the API roles).
- `cofs` has a new blank after `language sql` for a volatility keyword (`immutable`, `stable`); Tab skips it.

## 1.4.0 — 2026-12-13

- New generic snippets: `upw` (update ... set ... where), `iv` (insert ... values), `nex` (not exists subquery), `refc` (references ... on delete cascade), `dtn` (date_trunc of now), `ago` (now() minus an interval), `dfn` (drop function if exists).

## 1.3.0 — 2026-12-13

- New generic snippet: `inx` (insert ... select ... where not exists: inserts a row only if the table has none yet, so a migration can re-run).

## 1.2.0 — 2026-12-13

- Inside a snippet, Tab / Shift+Tab always move to the next / previous blank, even when the suggestion list is open (before, Tab accepted the suggestion and the cursor stayed in the first blank).
- New generic snippets: `ctn` (one-line create table, no id column), `iff` (one-line if ... then ... end if), `dfw` (delete ... where).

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
