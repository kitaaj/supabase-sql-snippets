# Supabase SQL Snippets

A small personal Chrome extension that adds tab-stop snippets to the **Supabase web SQL editor**.
Type a prefix, press **Tab**, and it expands into lowercase Postgres SQL, with placeholders you
Tab through.

- Runs only on `https://supabase.com/dashboard/*`
- Requests **no** extension permissions, makes no network requests, stores nothing
- Snippets live in one plain file (`snippets.js`) that you edit yourself

Why it exists: macOS text replacements and desktop-editor snippets (Zed, VS Code) don't reach the
browser-based Supabase editor, and the editor itself has no user-defined snippets.

## Install

1. Clone or download this repository.
2. Open `chrome://extensions` and turn on **Developer mode** (top right).
3. Click **Load unpacked** and choose the repository folder.
4. Reload any open Supabase tab.

Works in Chromium browsers (Chrome, Edge, Brave, Arc). Requires Chrome 111+ (for `"world": "MAIN"`
content scripts).

## Use

| Key | Action |
|---|---|
| prefix + **Tab** | Expand the snippet |
| **Tab** / **Shift+Tab** | Next / previous placeholder (even while the suggestion list is open) |
| type | Replace the selected placeholder |
| **Esc** | Leave the snippet |

If the word before the cursor isn't a snippet prefix, Tab behaves normally (indent, accept
autocomplete). Prefixes don't expand inside a `'...'` string, after `--`, after a dot or `$`, or with
a selection or several cursors. One **Command Z** undoes an expansion and brings the prefix back. Placeholders that share a number (for example the loop variable in `doloop`) are
edited together.

## Snippet reference

### Transactions and functions
| Prefix | Expands to |
|---|---|
| `tx` | `begin;` … `commit;` |
| `cof` | `create or replace function public.name(args)` / `returns void language plpgsql` / `security invoker set search_path = ''` / `as $$ begin … end $$;` |
| `cofd` | like `cof`, plus a `declare` block; the cursor ends in the declare block |
| `cofs` | `create or replace function public.name(args)` / `returns void language sql …` / `security invoker set search_path = ''` / `as $$ select $$;` |
| `sdef` | `security definer set search_path = ''` |
| `sinv` | `security invoker set search_path = ''` |
| `afv` | `alter function public.name(args) stable;` (change volatility) |
| `afsp` | `alter function public.name(args) set search_path = public, extensions, pg_temp;` |

### PL/pgSQL blocks
| Prefix | Expands to |
|---|---|
| `doloop` | `do $$ declare f text; begin foreach f in array array[…] loop … end loop; end $$;` |
| `dofor` | `do $$ declare r record; begin for r in select … loop … end loop; end $$;` (loop over a query) |
| `exf` | `execute format('%I', …);` |
| `iff` | `if found then … end if;` (one line) |
| `ifex` | `if exists (select 1 from …) then … end if;` |

### Grants and schemas
| Prefix | Expands to |
|---|---|
| `revx` | `revoke execute on function name(args) from public;` |
| `reva` | `revoke all on table from public, anon, authenticated;` |
| `grx` | `grant execute on function name(args) to anon, authenticated, service_role;` |
| `gru` | `grant usage on schema private to anon, authenticated, service_role;` |
| `csn` | `create schema if not exists private;` |

### Extensions
| Prefix | Expands to |
|---|---|
| `aes` | `alter extension name set schema extensions;` |
| `dei` | `drop extension if exists name;` |

### Data
| Prefix | Expands to |
|---|---|
| `ups` | `insert into table as s (cols) values (…) on conflict (cols) do update set …;` |
| `upss` | `insert into table as s (cols) select … on conflict (cols) do update set …;` |

### Security and indexes
| Prefix | Expands to |
|---|---|
| `rls` | `alter table public.table enable row level security;` |
| `pol` | `create policy "name" on public.table for select to anon, authenticated using (true);` |
| `cidx` | `create index if not exists name on table (col);` |
| `dix` | `drop index if exists public.name;` |
| `apk` | `alter table table drop constraint if exists name, add constraint name primary key (col);` (re-runnable primary key) |

### Tables and keywords
| Prefix | Expands to |
|---|---|
| `ct` | `create table if not exists public.name ( id bigint generated always as identity primary key, … );` |
| `ctn` | `create table if not exists public.name ( … );` (one line, no id column) |
| `cti` | `create table public.name ( id bigint generated always as identity primary key, … );` |
| `at` | `alter table table add column col type;` |
| `pk` | `primary key` |
| `fk` | `foreign key (col) references table (id)` |
| `nn` | `not null` |
| `ref` | `references table (id)` |
| `df` | `default …` |
| `uq` | `unique` |

### Queries
| Prefix | Expands to |
|---|---|
| `sf` | `select * from table;` |
| `sfw` | `select * from table where …;` |
| `dfw` | `delete from table where …;` |
| `upw` | `update table set … where …;` |
| `ii` | `insert into table (cols) values (…);` |
| `iv` | `insert into table values (…)` |
| `inx` | `insert into table select … where not exists (select from table);` (insert once, safe to re-run) |
| `ij` | `inner join table on …` |
| `lj` | `left join table on …` |
| `gb` | `group by …` |
| `ob` | `order by …` |
| `cte` | `with x as ( … )` |
| `ret` | `returning *` |
| `ocn` | `on conflict do nothing` |
| `nex` | `not exists (select from table where …)` |
| `refc` | `references table on delete cascade` |
| `dtn` | `date_trunc('…', now())` |
| `ago` | `now() - interval '…'` |
| `dfn` | `drop function if exists name();` |

## Adding or changing snippets

Edit `snippets.js`. Each entry is a prefix mapped to a list of lines:

```js
rls: ["alter table ${1:public.table} enable row level security;"],
```

Body syntax (Monaco / VS Code snippet format):

| Syntax | Meaning |
|---|---|
| `${1:text}` | Tab stop 1 with placeholder `text` |
| `${1}` or `$1` | Empty tab stop |
| `$0` | Final cursor position |
| `\\$` | A literal `$` — so Postgres `$$` is written `\\$\\$` |

Prefixes must be word characters (`a-z`, `0-9`, `_`) and are case-sensitive.

Then click the reload icon on the extension's card in `chrome://extensions` and refresh the
Supabase tab.

## How it works

`content.js` runs in the page's own JavaScript context (`"world": "MAIN"`) so it can reach the
Monaco editor that Supabase uses (`window.monaco`). It listens for Tab in the capture phase, before
Monaco handles it. When the word before the cursor matches a prefix, it removes the word and
inserts the snippet through Monaco's snippet controller, which provides the tab stops.

It does nothing when text is selected or a snippet is already active, so Tab still moves between
placeholders. If `window.monaco` is ever unreachable (for example after a Supabase change), Tab
behaves normally and the console explains why. There is deliberately no clipboard fallback.

## Troubleshooting

- **Nothing happens:** open DevTools → Console on the Supabase page and look for
  `[SQL Snippets] loaded N snippets`. If it's missing, check the extension is enabled and the URL
  is under `supabase.com/dashboard/`.
- **Prefix stays as typed:** check the console for `snippet controller not found`; Supabase may no
  longer expose `window.monaco`.
- **A snippet inserts literal `${1:…}` text:** the snippet controller wasn't available; check the
  console for errors.

## Files

| File | Purpose |
|---|---|
| `manifest.json` | Extension manifest (MV3), limited to the Supabase dashboard |
| `snippets.js` | The snippet definitions |
| `content.js` | Tab handling and expansion |
| `CHANGELOG.md` | Version history |
