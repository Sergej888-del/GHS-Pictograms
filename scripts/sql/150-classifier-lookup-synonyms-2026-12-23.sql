-- 150 - classifier_lookup searches synonyms too (2026-12-23, s130).
-- Why: the miss log (tool_search_miss) of the CLP mixture classifier had «NaOH» (09.10) - sodium hydroxide carries
-- «NaOH» in substances.synonyms, but the function compared only the index number, CAS, EC and the display name.
-- The islands got the same rule in src/lib/searchQuery.ts (exactHits): a query equal to a synonym, case aside,
-- is an exact hit.
-- Change against the previous version: one new rank (4 = exact synonym) between the exact name (3) and the name
-- prefix (now 5), and the same condition in the WHERE clause. Everything else is unchanged: ranks 0-2 (index number,
-- CAS, EC), the LIKE escaping, the order (rank, name length, name), the limit (<= 25) and the returned JSON.
-- Proved before writing (SELECT with the new ranking): NaOH -> Sodium Hydroxide [4], HCl -> hydrogen chloride [4],
-- caustic soda -> Sodium Hydroxide [4], KOH -> Potassium Hydroxide [4]; acetone, 017-002-01-X and 7647-01-0 return
-- what they returned before.
-- CREATE OR REPLACE keeps the owner, SECURITY DEFINER and the grants of the function.

CREATE OR REPLACE FUNCTION public.classifier_lookup(p_q text, p_limit integer DEFAULT 10)
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  with n as (
    select
      nullif(btrim(p_q), '') as q,
      upper(regexp_replace(coalesce(p_q, ''), '\s', '', 'g')) as compact,
      -- LIKE special characters are escaped: otherwise «%» would dump the whole reference
      replace(replace(replace(lower(btrim(coalesce(p_q, ''))), '\', '\\'), '%', '\%'), '_', '\_') as esc
  ),
  hits as (
    select s.index_number,
           coalesce(s.display_name_short, s.common_name, s.iupac_name) as name,
           s.cas_primary, s.ec_primary, s.h_statement_codes,
           case
             when upper(s.index_number) = n.compact then 0
             when replace(coalesce(s.cas_primary, ''), ' ', '') = n.compact then 1
             when replace(coalesce(s.ec_primary, ''), ' ', '') = n.compact then 2
             -- exact name
             when lower(coalesce(s.display_name_short, s.common_name, s.iupac_name)) = lower(n.q) then 3
             -- exact synonym: formulas (NaOH, HCl, HNO3) and common names (caustic soda) - s130
             when exists (select 1 from unnest(coalesce(s.synonyms, '{}'::text[])) x
                          where lower(btrim(x)) = lower(n.q)) then 4
             -- the name starts with the query
             when lower(coalesce(s.display_name_short, s.common_name, s.iupac_name)) like n.esc || '%' escape '\' then 5
             -- the query stands as a separate word (after a space, a hyphen or a bracket)
             when lower(coalesce(s.display_name_short, s.common_name, s.iupac_name))
                  ~ ('(^|[ \-\(\),;])' || regexp_replace(lower(n.q), '([.^$*+?()\[\]{}|\\])', '\\\1', 'g')) then 6
             else 7
           end as rank,
           length(coalesce(s.display_name_short, s.common_name, s.iupac_name)) as name_len
    from substances s cross join n
    where n.q is not null
      and s.index_number is not null
      and (upper(s.index_number) = n.compact
        or replace(coalesce(s.cas_primary, ''), ' ', '') = n.compact
        or replace(coalesce(s.ec_primary, ''), ' ', '') = n.compact
        or lower(coalesce(s.display_name_short, s.common_name, s.iupac_name))
           like '%' || n.esc || '%' escape '\'
        or exists (select 1 from unnest(coalesce(s.synonyms, '{}'::text[])) x
                   where lower(btrim(x)) = lower(n.q)))
    -- the name length is the second key: a base substance is shorter than its derivatives
    order by rank, name_len, name
    limit least(coalesce(p_limit, 10), 25)
  )
  select coalesce(jsonb_agg(jsonb_build_object(
    'indexNumber', h.index_number, 'name', h.name,
    'casPrimary', h.cas_primary, 'ecPrimary', h.ec_primary, 'hCodes', h.h_statement_codes,
    'formsSharingCas', (
      select count(*) from substances s2
      where h.cas_primary is not null and s2.cas_primary = h.cas_primary),
    'pairs', (select count(*) from annex6_classification c where c.index_number = h.index_number)
  ) order by h.rank, h.name_len, h.name), '[]'::jsonb)
  from hits h;
$function$;
