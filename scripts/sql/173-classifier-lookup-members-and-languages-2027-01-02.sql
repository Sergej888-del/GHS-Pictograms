-- 173-classifier-lookup-members-and-languages-2027-01-02.sql
--
-- classifier_lookup learns two things (session 150). Nothing else changes: the ranks 0-9, the limit and the keys of
-- the answer are those of SQL 159; one key is added, "matched".
--
-- 1. A CAS number that Annex VI prints for a group entry after the first one. The miss log: 11099-02-8 (nickel oxide,
--    the second of three numbers of 028-003-00-2) was not found, because substances.cas_primary keeps the first number
--    of the cell only. The whole cell is in annex6_table3.cas_raw; 161 entries have more than one number.
-- 2. Names in the other language versions of Annex VI (substance_name_translations, 22 languages besides English).
--    The miss log: «méthanol», «2-naftol», «olej napędowy», «acide chlorhydrique». Asked only when the English search
--    found nothing and the query is not a number.
--
-- Reading the names straight from substance_name_translations took 3.4 s for one query (measured 2027-01-02: the table
-- is 96 MB and every name has to be unpacked and folded). So the names are laid out once, folded, in a materialized
-- view with an index; a query reads a few index pages.
--
-- ⚠ After substance_name_translations is loaded again (scripts/import-substance-names.ts, rebuild-name-forms.ts):
--     refresh materialized view public.substance_name_search;
--
-- Callers: /api/classify/lookup (the classifier and, since s150, the fallback of the other search boxes) and the MCP
-- server (find_substance). Grants stay as they are: service_role only.
--
-- Rollback: scripts/sql/173-rollback-2027-01-02.sql puts back the function of SQL 159 and drops the view.

create materialized view if not exists public.substance_name_search as
select distinct
       replace(replace(replace(translate(lower(btrim(x)), 'àáâãäåāăąçćčďèéêëēėęěìíîïīįłñńňòóôõöøōőŕřśšşșťţțùúûüūůűųýÿźżž', 'aaaaaaaaacccdeeeeeeeeiiiiiilnnnoooooooorrsssstttuuuuuuuuyyzzz'), 'ß', 'ss'), 'æ', 'ae'), 'œ', 'oe') as folded,
       t.index_number::text as index_number,
       t.lang::text as lang,
       btrim(x) as name
from public.substance_name_translations t
     cross join lateral unnest(coalesce(t.synonyms, array[t.name])) x
where t.lang <> 'EN'
  and length(btrim(x)) between 3 and 200;

create index if not exists substance_name_search_folded_idx
  on public.substance_name_search (folded text_pattern_ops);

comment on materialized view public.substance_name_search is
  'Names of Annex VI entries in the EU languages other than English, lower case and without accents, for classifier_lookup (s150). Refresh after substance_name_translations is reloaded.';

-- read only through classifier_lookup (security definer); not a part of the public API
revoke all on public.substance_name_search from public, anon, authenticated;

create or replace function public.classifier_lookup(p_q text, p_limit integer default 10)
 returns jsonb
 language sql
 stable security definer
 set search_path to 'public'
as $function$
  with n as (
    select
      nullif(btrim(p_q), '') as q,
      upper(regexp_replace(coalesce(p_q, ''), '\s', '', 'g')) as compact,
      -- LIKE special characters are escaped: otherwise «%» would dump the whole reference
      replace(replace(replace(lower(btrim(coalesce(p_q, ''))), '\', '\\'), '%', '\%'), '_', '\_') as esc,
      least(coalesce(p_limit, 10), 25) as lim,
      -- s150: the query as it is compared with names in other languages: lower case, no accents, and without a
      -- concentration at the end («salzsäure 10 %» is looked up as «salzsaure»)
      replace(replace(replace(translate(regexp_replace(lower(btrim(coalesce(p_q, ''))), '\s*[,(]?\s*\d+([.,]\d+)?\s*%\)?\s*$', ''), 'àáâãäåāăąçćčďèéêëēėęěìíîïīįłñńňòóôõöøōőŕřśšşșťţțùúûüūůűųýÿźżž', 'aaaaaaaaacccdeeeeeeeeiiiiiilnnnoooooooorrsssstttuuuuuuuuyyzzz'), 'ß', 'ss'), 'æ', 'ae'), 'œ', 'oe') as fq
  ),
  -- s150: a CAS number that Annex VI prints for a group entry after the first one (nickel oxide 11099-02-8 in
  -- 028-003-00-2). substances.cas_primary keeps the first number only; the whole cell is in annex6_table3.
  members as (
    select distinct a.index_number
    from annex6_table3 a cross join lateral unnest(a.cas_raw) c cross join n
    where n.compact ~ '^\d{2,7}-\d{2}-\d$'
      and btrim(regexp_replace(c, '\s*\[.*$', '')) = n.compact
  ),
  hits as (
    select s.index_number,
           coalesce(s.display_name_short, s.common_name, s.iupac_name) as name,
           s.cas_primary, s.ec_primary, s.h_statement_codes,
           case
             when upper(s.index_number) = n.compact then 0
             when replace(coalesce(s.cas_primary, ''), ' ', '') = n.compact then 1
             when s.index_number in (select m.index_number from members m) then 1
             when replace(coalesce(s.ec_primary, ''), ' ', '') = n.compact then 2
             -- exact name
             when lower(coalesce(s.display_name_short, s.common_name, s.iupac_name)) = lower(n.q) then 3
             -- another name that Annex VI prints for the same entry (d-limonene, ethanolamine) - s142.
             -- Not for reaction masses and mixtures: there the semicolon separates the constituents, not the names.
             when s.iupac_name !~* '(reaction (mass|product)|mixture)'
              and exists (select 1 from regexp_split_to_table(s.iupac_name, ';|\r?\n') p
                          where lower(btrim(regexp_replace(p, '\s*\[\d+\]\s*$', ''))) = lower(n.q)) then 4
             -- exact synonym: formulas (NaOH, HCl, HNO3) and common names (caustic soda) - s130
             when exists (select 1 from unnest(coalesce(s.synonyms, '{}'::text[])) x
                          where lower(btrim(x)) = lower(n.q)) then 5
             -- the name starts with the query
             when lower(coalesce(s.display_name_short, s.common_name, s.iupac_name)) like n.esc || '%' escape '\' then 6
             -- the query stands as a separate word (after a space, a hyphen or a bracket)
             when lower(coalesce(s.display_name_short, s.common_name, s.iupac_name))
                  ~ ('(^|[ \-\(\),;])' || regexp_replace(lower(n.q), '([.^$*+?()\[\]{}|\\])', '\\\1', 'g')) then 7
             when lower(coalesce(s.display_name_short, s.common_name, s.iupac_name))
                  like '%' || n.esc || '%' escape '\' then 8
             -- only somewhere in the full name of Annex VI - s142
             else 9
           end as rank,
           length(coalesce(s.display_name_short, s.common_name, s.iupac_name)) as name_len,
           -- s150: found only because the number is a later member of the group entry
           (upper(s.index_number) <> n.compact
            and replace(coalesce(s.cas_primary, ''), ' ', '') <> n.compact
            and s.index_number in (select m.index_number from members m)) as by_member
    from substances s cross join n
    where n.q is not null
      and s.index_number is not null
      and (upper(s.index_number) = n.compact
        or replace(coalesce(s.cas_primary, ''), ' ', '') = n.compact
        or s.index_number in (select m.index_number from members m)
        or replace(coalesce(s.ec_primary, ''), ' ', '') = n.compact
        or lower(coalesce(s.display_name_short, s.common_name, s.iupac_name))
           like '%' || n.esc || '%' escape '\'
        or lower(s.iupac_name) like '%' || n.esc || '%' escape '\'
        or exists (select 1 from unnest(coalesce(s.synonyms, '{}'::text[])) x
                   where lower(btrim(x)) = lower(n.q)))
    -- the name length is the second key: a base substance is shorter than its derivatives
    order by rank, name_len, name
    limit (select lim from n)
  ),
  -- s150: the names of the other language versions of Annex VI («méthanol», «2-naftol», «acide chlorhydrique»),
  -- read from substance_name_search by its index. Asked only when nothing above matched and the query is not a
  -- number. A name matches when it equals the query or begins with it and goes on after a space, a comma or a
  -- semicolon («acide chlorhydrique ... %»), or after an oxidation state in brackets that ends the word («kwas
  -- siarkowy(VI) … %»). «glycerin» must not bring «Glycerintrinitrat», nor «eisen» «Eisen(II)-sulfat».
  named as (
    select distinct on (m.index_number) m.index_number, m.lang, m.name as text,
           case when length(m.folded) = length(n.fq) then 10 else 11 end as rank
    from substance_name_search m cross join n
    where n.q is not null
      and not exists (select 1 from hits)
      and n.compact !~ '^[0-9X.\-/]+$'
      and length(n.fq) >= 3
      and m.folded ~>=~ n.fq and m.folded ~<~ (n.fq || chr(1114111))
      and substr(m.folded, length(n.fq) + 1) ~ '^($|[ ,;]|\([ivx0-9]+\)($|[ ,;]))'
    -- of several languages with the same name, the one spelled as the query was typed is reported
    order by m.index_number, rank, (lower(m.name) <> lower(n.q)), m.lang
  ),
  found as (
    select h.index_number, h.name, h.cas_primary, h.ec_primary, h.h_statement_codes, h.rank, h.name_len,
           case when h.by_member then jsonb_build_object('by', 'cas_member') end as matched
    from hits h
    union all
    select s.index_number, coalesce(s.display_name_short, s.common_name, s.iupac_name), s.cas_primary, s.ec_primary, s.h_statement_codes, f.rank,
           length(coalesce(s.display_name_short, s.common_name, s.iupac_name)), jsonb_build_object('by', 'name', 'lang', f.lang, 'text', f.text)
    from (select * from named order by rank, length(text), index_number limit (select lim from n)) f
    join substances s on s.index_number = f.index_number
  )
  select coalesce(jsonb_agg(jsonb_build_object(
    'indexNumber', h.index_number, 'name', h.name,
    'casPrimary', h.cas_primary, 'ecPrimary', h.ec_primary, 'hCodes', h.h_statement_codes,
    'formsSharingCas', (
      select count(*) from substances s2
      where h.cas_primary is not null and s2.cas_primary = h.cas_primary),
    'pairs', (select count(*) from annex6_classification c where c.index_number = h.index_number),
    -- true: the query equals the display name or a name that Annex VI prints, in English or in another language
    -- version (s150). A synonym (bleach) does not count: the caller has to ask which substance is meant.
    'exactName', h.rank in (3, 4, 10),
    -- s150: null for an ordinary hit; {"by":"cas_member"} for a later number of a group entry;
    -- {"by":"name","lang":"FR","text":"méthanol"} for a name in another language
    'matched', h.matched
  ) order by h.rank, h.name_len, h.name), '[]'::jsonb)
  from found h;
$function$;
