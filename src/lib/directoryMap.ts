/**
 * src/lib/directoryMap.ts — the market map of the directory (s124): industries against sections and services.
 *
 * One table of numbers that the industry pages already hold one by one: for every industry page, how many of its
 * providers stand in each section of the directory, and how many state each service on their own website.
 *
 * ONE SOURCE for the page /directory/map/ and the dir-map guard of check-dist: both call buildMap with the same rows.
 *
 * RULES
 *   1. Rows are the built industry pages (directoryIndustries.builtIndustries), in the same order, with the same
 *      providers. The map never counts a provider that the industry page does not list.
 *   2. A section column counts the providers of the row whose category is that section. Every provider has exactly
 *      one category, so the section cells of a row add up to the providers of its page.
 *   3. A service column counts the providers of the row with a printable `service_scope` fact of that code
 *      (directoryModel.printable: confirmed by check:directory, status yes, a printed code). A provider that states
 *      several services is counted in each of their columns.
 *   4. A column that is empty in every row is not printed. An empty cell says only that no provider of the row states
 *      it in words we could confirm; the page says so, and nothing is rated.
 *   5. Facts reach the page with `value` already turned into its printed label and reach check-dist as stored codes;
 *      a column matches both spellings, the same way directoryIndustries.sectorKeys does.
 *   6. Section columns stand in the order of the directory. Service columns stand by the sum of their cells, the
 *      largest first: the table is wider than a screen, and the part in view should be the part with the most in it.
 *      This orders services, never providers.
 */
import { CATEGORIES, DIRECTORY_BASE, printable, type DirectoryEntry, type DirectoryFact } from './directoryModel'
import { builtIndustries, type Industry } from './directoryIndustries'
import { CODES, codeUnprinted, sectorSide } from './directoryVocab'

export const MAP_HREF = `${DIRECTORY_BASE}map/`

export interface MapColumn {
  /** Stable key of the column: `section:<category slug>` or `service:<service_scope code>`. */
  key: string
  kind: 'section' | 'service'
  /** Category slug or service code. */
  code: string
  label: string
}
export interface MapRow {
  industry: Industry
  /** 'user' for the sectors that use chemicals at work, 'maker' for the rest (directoryVocab side). */
  side: 'maker' | 'user'
  /** Providers of the industry page, in the order the entries came in. */
  ids: number[]
  /** Entry ids per section column, in the order of `sections`. */
  sectionIds: number[][]
  /** Entry ids per service column, in the order of `services`. */
  serviceIds: number[][]
}
export interface DirectoryMap {
  sections: MapColumn[]
  services: MapColumn[]
  rows: MapRow[]
  /** Different providers on the map. */
  providers: number
  /** Largest cell of each table: the scale of its shading. */
  maxSection: number
  maxService: number
}

type EntryRow = Pick<DirectoryEntry, 'id' | 'state' | 'category'>
type FactRow = Pick<DirectoryFact, 'entry_id' | 'kind' | 'value' | 'confirmed' | 'source_kind'> & {
  status?: DirectoryFact['status']; provided_by?: 'editor' | 'owner'; label?: string | null
}

export const cellKey = (slug: string, column: MapColumn) => `${slug}|${column.key}`

/** Shade of a cell: 0 for an empty one, 1 to 4 by its share of the largest cell of the table. */
export const cellShade = (n: number, max: number): 0 | 1 | 2 | 3 | 4 =>
  n <= 0 || max <= 0 ? 0 : (Math.min(4, Math.max(1, Math.ceil((4 * n) / max))) as 1 | 2 | 3 | 4)

export function buildMap<E extends EntryRow, F extends FactRow>(entries: readonly E[], facts: readonly F[]): DirectoryMap {
  const built = builtIndustries(entries, facts)
  const categoryOf = new Map(entries.map((e) => [e.id, e.category as string]))

  // Services a provider states, in both spellings (rule 5).
  const serviceDefs = CODES.filter((d) => d.vocab === 'service_scope' && !codeUnprinted({ kind: 'service_scope', value: d.code }))
  const spelling = new Map<string, string>()
  for (const d of serviceDefs) { spelling.set(d.code, d.code); spelling.set(d.label, d.code) }
  const stated = new Map<number, Set<string>>()
  for (const f of facts) {
    if (f.kind !== 'service_scope' || !printable(f)) continue
    const code = spelling.get(f.value)
    if (!code) continue
    const set = stated.get(f.entry_id)
    if (set) set.add(code)
    else stated.set(f.entry_id, new Set([code]))
  }

  const allSections: MapColumn[] = CATEGORIES.filter((c) => c.slug !== 'closed')
    .map((c) => ({ key: `section:${c.slug}`, kind: 'section' as const, code: c.slug, label: c.short }))
  const allServices: MapColumn[] = serviceDefs.map((d) => ({ key: `service:${d.code}`, kind: 'service' as const, code: d.code, label: d.label }))

  const raw = built.map(({ industry, rows }) => {
    const ids = rows.map((r) => r.entry.id)
    return {
      industry,
      side: sectorSide(industry.codes[0]) === 'user' ? ('user' as const) : ('maker' as const),
      ids,
      bySection: allSections.map((c) => ids.filter((id) => categoryOf.get(id) === c.code)),
      byService: allServices.map((c) => ids.filter((id) => stated.get(id)?.has(c.code))),
    }
  })

  // Rule 4: a column that is empty in every row is not printed.
  const keepSection = allSections.map((_, j) => raw.some((r) => r.bySection[j].length > 0))
  // Rule 6: service columns stand by the sum of their cells, the largest first; equal sums keep the vocabulary order.
  const serviceSum = allServices.map((_, j) => raw.reduce((n, r) => n + r.byService[j].length, 0))
  const serviceOrder = allServices.map((_, j) => j).filter((j) => serviceSum[j] > 0).sort((a, b) => serviceSum[b] - serviceSum[a] || a - b)
  const rows: MapRow[] = raw.map((r) => ({
    industry: r.industry,
    side: r.side,
    ids: r.ids,
    sectionIds: r.bySection.filter((_, j) => keepSection[j]),
    serviceIds: serviceOrder.map((j) => r.byService[j]),
  }))

  return {
    sections: allSections.filter((_, j) => keepSection[j]),
    services: serviceOrder.map((j) => allServices[j]),
    rows,
    providers: new Set(rows.flatMap((r) => r.ids)).size,
    maxSection: Math.max(0, ...rows.flatMap((r) => r.sectionIds.map((x) => x.length))),
    maxService: Math.max(0, ...rows.flatMap((r) => r.serviceIds.map((x) => x.length))),
  }
}

/** Problems of a built map: a row whose section cells do not add up to its providers (rule 2). Empty = fine. */
export function mapProblems(map: DirectoryMap): string[] {
  const out: string[] = []
  for (const r of map.rows) {
    const sum = r.sectionIds.reduce((n, x) => n + x.length, 0)
    if (sum !== r.ids.length) out.push(`${r.industry.slug}: sections add up to ${sum}, the page lists ${r.ids.length}`)
  }
  return out
}
