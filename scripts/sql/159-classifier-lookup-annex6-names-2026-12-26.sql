-- 159 - classifier_lookup finds every name that Annex VI prints for an entry (2026-12-26, s142).
-- Why: Annex VI prints several names for one entry, separated by a semicolon or a line break
-- ("(R)-p-mentha-1,8-diene;d-limonene"). The function compared the display name only, so 2796 printed names of
-- 2158 entries (of 4178) could not be found: d-limonene, ethanolamine, allyl chloride, neopentane. The classifier of
-- the site did not offer the entry, and the MCP server answered "no harmonised entry", which was wrong.
-- Change against 150: a new rank 4 (exact match with another printed name), a new last rank 9 (the query stands only
-- in the full name), the full name in the WHERE clause, and one new field in the answer, exactName. Ranks 0-3, the
-- LIKE escaping, the order (rank, name length, name), the limit and the other fields are unchanged.
-- CREATE OR REPLACE keeps the owner, SECURITY DEFINER and the grants of the function.
-- Rollback: run 150 again.
-- APPLIED 2026-12-26 through the Supabase MCP with Sergej's consent. Checked afterwards: the body in the database equals this
-- file (md5 f041b2acea6d0d55fd8f7a0ab3998c5a), anon and authenticated still have no access, d-limonene is found on the site.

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
           length(coalesce(s.display_name_short, s.common_name, s.iupac_name)) as name_len
    from substances s cross join n
    where n.q is not null
      and s.index_number is not null
      and (upper(s.index_number) = n.compact
        or replace(coalesce(s.cas_primary, ''), ' ', '') = n.compact
        or replace(coalesce(s.ec_primary, ''), ' ', '') = n.compact
        or lower(coalesce(s.display_name_short, s.common_name, s.iupac_name))
           like '%' || n.esc || '%' escape '\'
        or lower(s.iupac_name) like '%' || n.esc || '%' escape '\'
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
    'pairs', (select count(*) from annex6_classification c where c.index_number = h.index_number),
    -- true: the query equals the display name or a name that Annex VI prints. A synonym (bleach) does not count: the
    -- caller has to ask which substance is meant.
    'exactName', h.rank in (3, 4)
  ) order by h.rank, h.name_len, h.name), '[]'::jsonb)
  from hits h;
$function$;
