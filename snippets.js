// Your SQL snippets. Type the prefix in the Supabase SQL editor, then press Tab.
//
// Body syntax (Monaco/VS Code snippet format):
//   ${1:text}  tab stop 1 with placeholder text (Tab jumps to the next stop)
//   $0         where the cursor ends up last
//   \\$        a literal $  (so  $$  is written  \\$\\$ )
// Each body is a list of lines. Reload the extension after editing this file.

window.__supabaseSqlSnippets = {
  // --- transactions & functions -------------------------------------------
  tx: ["begin;", "", "$0", "", "commit;"],

  cof: [
    "create or replace function ${1:public}.${2:name}(${3:args})",
    "returns ${4:void} language ${5:plpgsql}",
    "security ${6:invoker} set search_path = ''",
    "as \\$\\$",
    "begin",
    "  $0",
    "end \\$\\$;",
  ],

  cofd: [
    "create or replace function ${1:public}.${2:name}(${3:args})",
    "returns ${4:void} language plpgsql",
    "security ${5:invoker} set search_path = ''",
    "as \\$\\$",
    "declare",
    "  $0",
    "begin",
    "end \\$\\$;",
  ],

  cofs: [
    "create or replace function ${1:public}.${2:name}(${3:args})",
    "returns ${4:void} language sql${5}",
    "security invoker set search_path = ''",
    "as \\$\\$ ${0:select} \\$\\$;",
  ],

  sdef: ["security definer set search_path = ''"],
  sinv: ["security invoker set search_path = ''"],

  afv: ["alter function ${1:public.name(args)} ${0:stable};"],

  afsp: ["alter function ${1:public.name(args)} set search_path = ${2:public, extensions, pg_temp};"],

  // --- plpgsql blocks ------------------------------------------------------
  doloop: [
    "do \\$\\$ declare ${1:f} ${2:text}; begin",
    "  foreach ${1:f} in array array[${3}] loop",
    "    $0",
    "  end loop;",
    "end \\$\\$;",
  ],

  dofor: [
    "do \\$\\$ declare ${1:r} ${2:record}; begin",
    "  for ${1:r} in ${3:select} loop",
    "    $0",
    "  end loop;",
    "end \\$\\$;",
  ],

  exf: ["execute format('${1:%I}', ${2});"],

  iff: ["if ${1:found} then ${0} end if;"],

  ifex: ["if exists (select 1 from ${1}) then", "  $0", "end if;"],

  // --- grants & schemas ----------------------------------------------------
  reva: ["revoke all on ${1:table} from ${2:public, anon, authenticated};"],
  revx: ["revoke execute on function ${1:name(args)} from public;"],
  grx: ["grant execute on function ${1:name(args)} to ${2:anon, authenticated, service_role};"],
  gru: ["grant usage on schema ${1:private} to ${2:anon, authenticated, service_role};"],
  csn: ["create schema if not exists ${1:private};"],

  // --- extensions ----------------------------------------------------------
  aes: ["alter extension ${1:name} set schema ${2:extensions};"],
  dei: ["drop extension if exists ${1:name};"],
  dfn: ["drop function if exists ${1:name}();"],

  // --- data ----------------------------------------------------------------
  ups: [
    "insert into ${1:table} as s (${2:cols})",
    "values (${3})",
    "on conflict (${4:cols})",
    "do update set ${0};",
  ],

  upss: [
    "insert into ${1:table} as s (${2:cols})",
    "select ${3}",
    "on conflict (${4:cols})",
    "do update set ${0};",
  ],

  // --- tables & keywords ---------------------------------------------------
  ct: [
    "create table if not exists ${1:public}.${2:name} (",
    "  id ${3:bigint generated always as identity} primary key,",
    "  $0",
    ");",
  ],
  ctn: ["create table if not exists ${1:public}.${2:name} (${0});"],
  cti: [
    "create table ${1:public}.${2:name} (",
    "  id ${3:bigint generated always as identity} primary key,",
    "  $0",
    ");",
  ],
  at: ["alter table ${1:table} add column ${2:col} ${0:type};"],
  pk: ["primary key"],
  fk: ["foreign key (${1:col}) references ${2:table} (${3:id})"],
  nn: ["not null"],
  ref: ["references ${1:table} (${2:id})"],
  refc: ["references ${1:table} on delete cascade"],
  df: ["default ${1}"],
  uq: ["unique"],

  // --- security & indexes --------------------------------------------------
  rls: ["alter table ${1:public.table} enable row level security;"],
  pol: [
    "create policy \"${1:name}\" on ${2:public.table}",
    "for ${3:select} to ${4:anon, authenticated}",
    "using (${0:true});",
  ],
  cidx: ["create index if not exists ${1:name} on ${2:table} (${0:col});"],
  dix: ["drop index if exists ${1:public.name};"],
  apk: ["alter table ${1:table} drop constraint if exists ${2:name}, add constraint ${2:name} primary key (${0:col});"],

  // --- queries -------------------------------------------------------------
  cte: ["with ${1:x} as (", "  $0", ")"],
  ret: ["returning ${0:*}"],
  ocn: ["on conflict do nothing"],
  dtn: ["date_trunc('${1}', now())"],
  ago: ["now() - interval '${1}'"],
  sf: ["select ${1:*} from ${2:table};"],
  sfw: ["select ${1:*} from ${2:table} where ${0};"],
  dfw: ["delete from ${1:table} where ${0};"],
  upw: ["update ${1:table} set ${2} where ${0};"],
  ii: ["insert into ${1:table} (${2:cols}) values (${0});"],
  inx: ["insert into ${1:table} select ${2:values} where not exists (select from ${3:table});"],
  iv: ["insert into ${1:table} values (${0})"],
  nex: ["not exists (select from ${1:table} where ${2})"],
  ij: ["inner join ${1:table} on ${0}"],
  lj: ["left join ${1:table} on ${0}"],
  gb: ["group by ${0}"],
  ob: ["order by ${0}"],
};
