-- Report snapshot, section H: industries (vocabulary v2.2).
-- 1) public.report_industry_metrics(p_snapshot_id) writes section H into report_metrics.
-- 2) public.report_take_snapshot gets one extra line that calls it after section G.
-- Every metric is written twice: all facts (dimension without prefix) and confirmed facts only
-- (dimension 'confirmed_only' or prefix 'confirmed_only|'). Headlines use the confirmed rows.

CREATE OR REPLACE FUNCTION public.report_industry_metrics(p_snapshot_id integer)
 RETURNS integer
 LANGUAGE plpgsql
AS $function$
DECLARE
  v_n integer;
BEGIN
  DELETE FROM report_metrics m WHERE m.snapshot_id = p_snapshot_id AND m.section = 'H';

  -- _ind_s: one row per (mode, live entry, customer industry named with status yes)
  DROP TABLE IF EXISTS _ind_s;
  CREATE TEMP TABLE _ind_s ON COMMIT DROP AS
  SELECT m.mode, m.pre, f.entry_id, f.value AS sector, v.side
  FROM (VALUES ('all', ''), ('confirmed', 'confirmed_only|')) AS m(mode, pre)
  JOIN directory_facts f ON f.kind = 'sector' AND f.status = 'yes' AND (m.mode = 'all' OR f.confirmed IS TRUE)
  JOIN directory_entries e ON e.id = f.entry_id AND e.state = 'live'
  JOIN directory_vocab v ON v.vocab = 'sector' AND v.code = f.value AND v.side IS NOT NULL
  GROUP BY m.mode, m.pre, f.entry_id, f.value, v.side;

  -- _ind_e: one row per (mode, live entry) with the signals crossed against industries
  DROP TABLE IF EXISTS _ind_e;
  CREATE TEMP TABLE _ind_e ON COMMIT DROP AS
  WITH live AS (
    SELECT e.id, e.category, e.terms_kind,
           CASE WHEN e.hq_country IN ('AT','BE','BG','HR','CY','CZ','DK','EE','FI','FR','DE','GR','HU','IE','IT','LV','LT','LU','MT','NL','PL','PT','RO','SK','SI','ES','SE','GB','CH','NO','IS','LI','TR','RS','BA','ME','MK','AL') THEN 'europe'
                WHEN e.hq_country IN ('US','CA','MX') THEN 'north_america'
                WHEN e.hq_country IS NULL THEN 'unknown'
                ELSE 'other' END AS macro
    FROM directory_entries e WHERE e.state = 'live'
  ),
  modes(mode, pre) AS (VALUES ('all', ''), ('confirmed', 'confirmed_only|')),
  fa AS (
    SELECT m.mode, f.entry_id,
      bool_or(f.kind = 'sector') AS sector_read,
      bool_or(f.kind = 'sector' AND f.status = 'not_stated') AS not_stated,
      bool_or((m.mode = 'all' OR f.confirmed IS TRUE) AND f.kind = 'price') AS price_public,
      bool_or((m.mode = 'all' OR f.confirmed IS TRUE) AND f.kind = 'purchase_path') AS path_known,
      bool_or((m.mode = 'all' OR f.confirmed IS TRUE) AND f.kind = 'purchase_path' AND f.value = 'quote_only') AS quote_only,
      bool_or(f.kind = 'ai_status') AS ai_known,
      bool_or((m.mode = 'all' OR f.confirmed IS TRUE) AND f.kind = 'ai_status' AND f.label = 'listing' AND f.status = 'yes') AS ai_listing,
      bool_or((m.mode = 'all' OR f.confirmed IS TRUE) AND f.kind = 'ai_status' AND f.label = 'vendor_wide' AND f.status = 'yes'
              AND coalesce(f.detail, '') NOT IN ('parent_group', 'not_chemical_safety')) AS ai_vw
    FROM modes m
    JOIN directory_facts f ON f.kind IN ('sector', 'price', 'purchase_path', 'ai_status')
    JOIN live l ON l.id = f.entry_id
    GROUP BY m.mode, f.entry_id
  ),
  sa AS (
    SELECT s.mode, s.entry_id, count(*)::integer AS n_sectors,
           bool_or(s.side = 'maker') AS maker, bool_or(s.side = 'user') AS usr
    FROM _ind_s s GROUP BY s.mode, s.entry_id
  )
  SELECT m.mode, m.pre, l.id AS entry_id, l.category, l.macro,
         l.terms_kind IS NOT NULL AS terms_known,
         coalesce(l.terms_kind IN ('none', 'website_only'), false) AS no_contract_terms,
         coalesce(a.sector_read, false) AS sector_read,
         coalesce(a.not_stated, false) AS not_stated,
         coalesce(s.n_sectors, 0) AS n_sectors,
         CASE WHEN s.maker AND s.usr THEN 'both' WHEN s.maker THEN 'maker_only' WHEN s.usr THEN 'user_only' ELSE 'none' END AS side_grp,
         coalesce(a.price_public, false) AS price_public,
         coalesce(a.path_known, false) AS path_known,
         coalesce(a.quote_only, false) AS quote_only,
         coalesce(a.ai_known, false) AS ai_known,
         coalesce(a.ai_listing, false) AS ai_listing,
         coalesce(a.ai_listing, false) OR coalesce(a.ai_vw, false) AS ai_talk
  FROM live l CROSS JOIN modes m
  LEFT JOIN fa a ON a.entry_id = l.id AND a.mode = m.mode
  LEFT JOIN sa s ON s.entry_id = l.id AND s.mode = m.mode;

  -- _ind_f: coded facts crossed against industries (services, acts, customer roles, sector modules, basis)
  DROP TABLE IF EXISTS _ind_f;
  CREATE TEMP TABLE _ind_f ON COMMIT DROP AS
  SELECT DISTINCT m.mode, m.pre, f.entry_id, x.grp, x.code
  FROM (VALUES ('all', ''), ('confirmed', 'confirmed_only|')) AS m(mode, pre)
  JOIN directory_facts f ON f.kind IN ('service_scope', 'regulation', 'customer_role', 'capability', 'sector')
                        AND coalesce(f.status, 'yes') = 'yes' AND (m.mode = 'all' OR f.confirmed IS TRUE)
  JOIN directory_entries e ON e.id = f.entry_id AND e.state = 'live'
  CROSS JOIN LATERAL (VALUES
    ('service', CASE WHEN f.kind = 'service_scope' THEN f.value END),
    ('act',     CASE WHEN f.kind = 'regulation' THEN f.label END),
    ('role',    CASE WHEN f.kind = 'customer_role' THEN f.value END),
    ('module',  CASE WHEN f.kind = 'capability' AND f.label IN ('voc_calculation', 'ifra_allergens') THEN f.label END),
    ('basis',   CASE WHEN f.kind = 'sector' THEN f.label END)) AS x(grp, code)
  WHERE x.code IS NOT NULL;

  -- H1. Scalars
  INSERT INTO report_metrics (snapshot_id, section, metric, dimension, n, base)
  SELECT p_snapshot_id, 'H', v.k, s.dim, v.n, v.b
  FROM (SELECT CASE WHEN e.mode = 'confirmed' THEN 'confirmed_only' ELSE '' END AS dim, e.mode,
               count(*)::numeric AS live,
               count(*) FILTER (WHERE e.sector_read)::numeric AS rd,
               count(*) FILTER (WHERE e.n_sectors > 0)::numeric AS named,
               count(*) FILTER (WHERE e.not_stated AND e.n_sectors = 0)::numeric AS ns,
               round(avg(e.n_sectors) FILTER (WHERE e.n_sectors > 0), 1) AS avg_n,
               (percentile_cont(0.5) WITHIN GROUP (ORDER BY e.n_sectors) FILTER (WHERE e.n_sectors > 0))::numeric AS med_n,
               max(e.n_sectors)::numeric AS max_n
        FROM _ind_e e GROUP BY e.mode) s
  JOIN (SELECT c.mode, count(DISTINCT c.sector)::numeric AS codes, count(*)::numeric AS pairs FROM _ind_s c GROUP BY c.mode) c ON c.mode = s.mode,
  LATERAL (VALUES
    ('sector_read',                s.rd,           s.live),
    ('sector_unread',              s.live - s.rd,  s.live),
    ('sector_named',               s.named,        s.rd),
    ('sector_not_stated',          s.ns,           s.rd),
    ('sector_codes_in_use',        c.codes,        NULL::numeric),
    ('sector_vendor_pairs',        c.pairs,        NULL::numeric),
    ('sectors_per_vendor_avg',     s.avg_n,        NULL::numeric),
    ('sectors_per_vendor_median',  s.med_n,        NULL::numeric),
    ('sectors_per_vendor_max',     s.max_n,        NULL::numeric)
  ) AS v(k, n, b);

  -- H2. How many industries a vendor names
  INSERT INTO report_metrics (snapshot_id, section, metric, dimension, n, base)
  SELECT p_snapshot_id, 'H', 'sectors_per_vendor_band', e.pre || 'band:' || b.band, count(*),
         sum(count(*)) OVER (PARTITION BY e.pre)
  FROM _ind_e e
  CROSS JOIN LATERAL (SELECT CASE WHEN e.n_sectors = 1 THEN '01' WHEN e.n_sectors <= 3 THEN '02-03'
                                  WHEN e.n_sectors <= 6 THEN '04-06' WHEN e.n_sectors <= 10 THEN '07-10' ELSE '11+' END AS band) b
  WHERE e.n_sectors > 0
  GROUP BY e.pre, b.band;

  -- H3. Side of the market: makers of chemical products / users of chemicals / both
  INSERT INTO report_metrics (snapshot_id, section, metric, dimension, n, base)
  SELECT p_snapshot_id, 'H', v.k, g.pre || 'side:' || g.side_grp || v.suffix, v.n, v.b
  FROM (SELECT e.pre, e.side_grp,
               count(*)::numeric AS size,
               sum(count(*)) OVER (PARTITION BY e.pre)::numeric AS named,
               round(avg(e.n_sectors), 1) AS avg_n,
               count(*) FILTER (WHERE e.price_public)::numeric AS price_public,
               count(*) FILTER (WHERE e.path_known)::numeric AS path_known,
               count(*) FILTER (WHERE e.quote_only)::numeric AS quote_only,
               count(*) FILTER (WHERE e.ai_known)::numeric AS ai_known,
               count(*) FILTER (WHERE e.ai_listing)::numeric AS ai_listing,
               count(*) FILTER (WHERE e.ai_talk)::numeric AS ai_talk,
               count(*) FILTER (WHERE e.terms_known)::numeric AS terms_known,
               count(*) FILTER (WHERE e.no_contract_terms)::numeric AS no_terms
        FROM _ind_e e WHERE e.n_sectors > 0 GROUP BY e.pre, e.side_grp) g,
  LATERAL (VALUES
    ('vendors_by_side',                '',                   g.size,         g.named),
    ('sectors_per_vendor_avg_by_side', '',                   g.avg_n,        NULL::numeric),
    ('side_x_signal',                  '|price_public',      g.price_public, g.size),
    ('side_x_signal',                  '|quote_only',        g.quote_only,   g.path_known),
    ('side_x_signal',                  '|ai_in_product',     g.ai_listing,   g.ai_known),
    ('side_x_signal',                  '|ai_talk',           g.ai_talk,      g.ai_known),
    ('side_x_signal',                  '|no_contract_terms', g.no_terms,     g.terms_known)
  ) AS v(k, suffix, n, b);

  INSERT INTO report_metrics (snapshot_id, section, metric, dimension, n, base)
  SELECT p_snapshot_id, 'H', x.metric, e.pre || 'side:' || e.side_grp || '|' || x.dim, count(*),
         sum(count(*)) OVER (PARTITION BY e.pre, e.side_grp, x.metric)
  FROM _ind_e e
  CROSS JOIN LATERAL (VALUES ('side_x_category', 'category:' || e.category), ('side_x_region', 'region:' || e.macro)) AS x(metric, dim)
  WHERE e.n_sectors > 0
  GROUP BY e.pre, e.side_grp, x.metric, x.dim;

  -- H4. By industry: size, single-industry vendors, signals
  INSERT INTO report_metrics (snapshot_id, section, metric, dimension, n, base)
  SELECT p_snapshot_id, 'H', v.k, g.pre || 'sector:' || g.sector || v.suffix, v.n, v.b
  FROM (SELECT s.pre, s.sector,
               count(*)::numeric AS size,
               count(*) FILTER (WHERE e.n_sectors = 1)::numeric AS single,
               count(*) FILTER (WHERE e.price_public)::numeric AS price_public,
               count(*) FILTER (WHERE e.path_known)::numeric AS path_known,
               count(*) FILTER (WHERE e.quote_only)::numeric AS quote_only,
               count(*) FILTER (WHERE e.ai_known)::numeric AS ai_known,
               count(*) FILTER (WHERE e.ai_listing)::numeric AS ai_listing,
               count(*) FILTER (WHERE e.ai_talk)::numeric AS ai_talk,
               count(*) FILTER (WHERE e.terms_known)::numeric AS terms_known,
               count(*) FILTER (WHERE e.no_contract_terms)::numeric AS no_terms
        FROM _ind_s s JOIN _ind_e e ON e.mode = s.mode AND e.entry_id = s.entry_id
        GROUP BY s.pre, s.sector) g
  JOIN (SELECT e.pre, count(*) FILTER (WHERE e.n_sectors > 0)::numeric AS named FROM _ind_e e GROUP BY e.pre) t ON t.pre = g.pre,
  LATERAL (VALUES
    ('sector_vendors',               '',                   g.size,         t.named),
    ('sector_single_sector_vendors', '',                   g.single,       g.size),
    ('sector_x_signal',              '|price_public',      g.price_public, g.size),
    ('sector_x_signal',              '|quote_only',        g.quote_only,   g.path_known),
    ('sector_x_signal',              '|ai_in_product',     g.ai_listing,   g.ai_known),
    ('sector_x_signal',              '|ai_talk',           g.ai_talk,      g.ai_known),
    ('sector_x_signal',              '|no_contract_terms', g.no_terms,     g.terms_known)
  ) AS v(k, suffix, n, b);

  -- H5. Industry x directory category, industry x region
  INSERT INTO report_metrics (snapshot_id, section, metric, dimension, n, base)
  SELECT p_snapshot_id, 'H', x.metric, s.pre || 'sector:' || s.sector || '|' || x.dim, count(*),
         sum(count(*)) OVER (PARTITION BY s.pre, s.sector, x.metric)
  FROM _ind_s s JOIN _ind_e e ON e.mode = s.mode AND e.entry_id = s.entry_id
  CROSS JOIN LATERAL (VALUES ('sector_x_category', 'category:' || e.category), ('sector_x_region', 'region:' || e.macro)) AS x(metric, dim)
  GROUP BY s.pre, s.sector, x.metric, x.dim;

  -- H6. Services, cited acts, customer roles, sector modules, basis: vendors per code
  INSERT INTO report_metrics (snapshot_id, section, metric, dimension, n, base)
  SELECT p_snapshot_id, 'H', f.grp || '_vendors', f.pre || f.grp || ':' || f.code, count(*), b.n
  FROM _ind_f f
  JOIN (SELECT x.mode, x.grp, count(DISTINCT x.entry_id)::numeric AS n FROM _ind_f x GROUP BY x.mode, x.grp) b ON b.mode = f.mode AND b.grp = f.grp
  GROUP BY f.pre, f.grp, f.code, b.n;

  INSERT INTO report_metrics (snapshot_id, section, metric, dimension, n, base)
  SELECT p_snapshot_id, 'H', x.grp || '_vendors_any', CASE WHEN x.mode = 'confirmed' THEN 'confirmed_only' ELSE '' END,
         count(DISTINCT x.entry_id), (SELECT count(*) FROM directory_entries WHERE state = 'live')
  FROM _ind_f x GROUP BY x.mode, x.grp;

  -- H7. Industry x service, industry x cited act, industry x customer role
  INSERT INTO report_metrics (snapshot_id, section, metric, dimension, n, base)
  SELECT p_snapshot_id, 'H', 'sector_x_' || f.grp, s.pre || 'sector:' || s.sector || '|' || f.grp || ':' || f.code, count(*), z.size
  FROM _ind_s s
  JOIN _ind_f f ON f.mode = s.mode AND f.entry_id = s.entry_id AND f.grp IN ('service', 'act', 'role')
  JOIN (SELECT y.mode, y.sector, count(*)::numeric AS size FROM _ind_s y GROUP BY y.mode, y.sector) z ON z.mode = s.mode AND z.sector = s.sector
  GROUP BY s.pre, s.sector, f.grp, f.code, z.size;

  -- H8. Industry x basis (how the vendor names this industry); basis belongs to the sector fact itself
  INSERT INTO report_metrics (snapshot_id, section, metric, dimension, n, base)
  SELECT p_snapshot_id, 'H', 'sector_x_basis', m.pre || 'sector:' || f.value || '|basis:' || f.label, count(DISTINCT f.entry_id), NULL::numeric
  FROM (VALUES ('all', ''), ('confirmed', 'confirmed_only|')) AS m(mode, pre)
  JOIN directory_facts f ON f.kind = 'sector' AND f.status = 'yes' AND f.label IS NOT NULL AND (m.mode = 'all' OR f.confirmed IS TRUE)
  JOIN directory_entries e ON e.id = f.entry_id AND e.state = 'live'
  GROUP BY m.pre, f.value, f.label;

  -- H9. Cited acts by instrument (old and new versions of the same act are separate rows)
  INSERT INTO report_metrics (snapshot_id, section, metric, dimension, n, base)
  SELECT p_snapshot_id, 'H', 'act_instrument_vendors', m.pre || 'act:' || f.label || '|' || f.value, count(DISTINCT f.entry_id), NULL::numeric
  FROM (VALUES ('all', ''), ('confirmed', 'confirmed_only|')) AS m(mode, pre)
  JOIN directory_facts f ON f.kind = 'regulation' AND f.label IS NOT NULL AND f.value IS NOT NULL
                        AND coalesce(f.status, 'yes') = 'yes' AND (m.mode = 'all' OR f.confirmed IS TRUE)
  JOIN directory_entries e ON e.id = f.entry_id AND e.state = 'live'
  GROUP BY m.pre, f.label, f.value;

  SELECT count(*) INTO v_n FROM report_metrics m WHERE m.snapshot_id = p_snapshot_id AND m.section = 'H';
  RETURN v_n;
END;
$function$;

-- Same access as report_ai_metrics: service role only.
REVOKE ALL ON FUNCTION public.report_industry_metrics(integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.report_industry_metrics(integer) TO service_role;

-- Add the call to report_take_snapshot right after section G. Safe to run twice.
DO $patch$
DECLARE
  v_def    text := pg_get_functiondef('public.report_take_snapshot(date,text,date)'::regprocedure);
  v_anchor text := 'PERFORM public.report_ai_metrics(v_id);';
BEGIN
  IF position('report_industry_metrics' IN v_def) > 0 THEN
    RAISE NOTICE 'report_take_snapshot already calls report_industry_metrics; nothing to do';
    RETURN;
  END IF;
  IF position(v_anchor IN v_def) = 0 THEN
    RAISE EXCEPTION 'Anchor line not found in report_take_snapshot; nothing changed';
  END IF;
  EXECUTE replace(v_def, v_anchor,
    v_anchor || E'\n\n  -- H. Industries (s126): see public.report_industry_metrics\n  PERFORM public.report_industry_metrics(v_id);');
END
$patch$;

-- Applied 2026-12-06 as migration s126_report_industry_metrics, then:
--   SELECT * FROM report_take_snapshot(CURRENT_DATE, 'v2.2 2026-12');
-- Result: snapshot_id 5, 4785 metrics (section H: 3798).
