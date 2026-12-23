/**
 * src/lib/directoryImport.ts — import pages of the directory (s131): /directory/import-eu/.
 *
 * The reader is a company OUTSIDE the market (or its first importer inside it): "I make a chemical in Türkiye, India or
 * the United States - who can act for me in the EU, and what does the law ask for". One page per MARKET, not one per
 * country of origin: the same providers serve every origin, so country pages would repeat one list.
 *
 * ONE SOURCE for the page, the navigation, the sitemap and the dir-import guard of check-dist: all of them call the
 * functions below with the same rows.
 *
 * RULES
 *   1. A provider stands on a page ONLY because its own website states a service for the REACH regime of that market: a
 *      `service_scope` fact that directoryModel.printable lets through (confirmed by check:directory), with one of
 *      IMPORT_SERVICES as value and the regime of the page among its regime codes (`detail`).
 *   2. A page is built only when at least IMPORT_MIN_ENTRIES live entries qualify (the threshold of the industry pages).
 *   3. "Acts as Only Representative" and "supports the appointment of one" are different facts and are never merged:
 *      a provider that only advises on the appointment is not counted as a representative.
 *   4. Facts reach the page with `value` already turned into its printed label (directoryData -> displayValue) and reach
 *      check-dist as stored codes. serviceIs() knows both spellings, the same way directoryIndustries.sectorKeys does.
 *   5. A quoted line that names only ANOTHER regime ("UK REACH registration" under a fact that covers three regimes) is
 *      true, but would mislead on this page: quoteFits() then drops the words and keeps the service and the source link.
 *   6. The country of the head office is printed as a fact. Outside the market it does not mean that the provider
 *      cannot act there: a group may act through another company. The page says so, and nothing is rated.
 *   7. The requirements live in directoryImportRules.ts: each statement was read in its primary source.
 */
import { DIRECTORY_BASE, printable, type DirectoryEntry, type DirectoryFact } from './directoryModel'
import { EEA_EXTRA, EU_MEMBERS } from './directoryGeo'
import { codeLabel } from './directoryVocab'

export interface ImportPage {
  slug: string
  /** Regime code of directoryNumbers.SERVICE_REGIMES that makes the page. */
  regime: string
  /** Name in breadcrumbs, menus and links. */
  short: string
  h1: string
  /** Complete <title>. */
  title: string
  description: string
  /** ISO codes of the countries where the regime applies: the head office counts of the page read it. */
  market: readonly string[]
}

export const IMPORT_MIN_ENTRIES = 8
export const importHref = (slug: string) => `${DIRECTORY_BASE}${slug}/`

export const IMPORT_PAGES: readonly ImportPage[] = [
  {
    slug: 'import-eu',
    regime: 'eu_reach',
    short: 'Importing into the EU',
    h1: 'Importing chemicals into the EU: the rules, and who can act for you',
    title: 'Importing Chemicals to the EU: Only Representatives & Rules',
    description:
      'What REACH and CLP ask for before a chemical enters the EU, who carries each duty, what ECHA charges, and the providers that act as Only Representative.',
    market: [...EU_MEMBERS, ...EEA_EXTRA],
  },
]

/** The services that put a provider on an import page, in the order the page prints them. */
export const IMPORT_SERVICES = ['only_representative', 'or_appointment_support', 'registration_dossiers'] as const
export type ImportService = (typeof IMPORT_SERVICES)[number]

/** Services that the rest of the import work needs: the "Also states" column. Short names; the full label is the title. */
export const IMPORT_ALSO: readonly { code: string; short: string }[] = [
  { code: 'classification', short: 'Classification' },
  { code: 'sds_authoring', short: 'SDS' },
  { code: 'sds_translation', short: 'SDS translation' },
  { code: 'label_artwork', short: 'Labels' },
  { code: 'cl_inventory_notification', short: 'C&L' },
  { code: 'pcn_notification', short: 'PCN' },
  { code: 'ufi_generation', short: 'UFI' },
  { code: 'scip_notification', short: 'SCIP' },
]

type EntryRow = Pick<DirectoryEntry, 'id' | 'state'>
type FactRow = Pick<DirectoryFact, 'id' | 'entry_id' | 'kind' | 'value' | 'detail' | 'confirmed' | 'source_kind'> & {
  status?: DirectoryFact['status']; provided_by?: 'editor' | 'owner'; label?: string | null; evidence?: string | null
}

/** Rule 4: the stored code or the printed label. */
export const serviceIs = (value: string, code: string): boolean => value === code || value === codeLabel('service_scope', code)
export const regimesOf = (f: Pick<DirectoryFact, 'detail'>): string[] => (f.detail ?? '').split(',').map((c) => c.trim()).filter(Boolean)

const serviceOf = (value: string): ImportService | null => IMPORT_SERVICES.find((c) => serviceIs(value, c)) ?? null

/** Rule 5. Another regime named, and neither the EU nor a bare "REACH" next to it. */
export function quoteFits(regime: string, evidence: string | null | undefined): boolean {
  if (!evidence) return false
  if (regime !== 'eu_reach') return true
  const rest = evidence.replace(/\b(?:UK|GB|K|Korea|Turkish|Turkey|Swiss|Ukraine)[ -]?REACH\b/gi, '').replace(/\b(?:KKDIK|KKD[İI]K|AICIS|TSCA)\b/gi, '')
  if (rest === evidence) return true
  return /\bREACH\b|\bEU\b|\bECHA\b|\bAB\b/i.test(rest)
}

export interface ImportRow<E, F> {
  entry: E
  /** Printable service facts of the page's regime, in the order of IMPORT_SERVICES. */
  said: { fact: F; service: ImportService }[]
  /** States that it acts as Only Representative for the regime. */
  acts: boolean
  /** States registration dossiers for the regime. */
  registers: boolean
}

/** Live entries that state one of the services for the regime of the page, in the order the entries came in. */
export function importRows<E extends EntryRow, F extends FactRow>(page: ImportPage, entries: readonly E[], facts: readonly F[]): ImportRow<E, F>[] {
  const byEntry = new Map<number, { fact: F; service: ImportService }[]>()
  for (const fact of facts) {
    if (fact.kind !== 'service_scope' || !printable(fact) || !regimesOf(fact).includes(page.regime)) continue
    const service = serviceOf(fact.value)
    if (!service) continue
    const list = byEntry.get(fact.entry_id)
    if (list) list.push({ fact, service })
    else byEntry.set(fact.entry_id, [{ fact, service }])
  }
  const rank = (s: ImportService) => IMPORT_SERVICES.indexOf(s)
  const rows: ImportRow<E, F>[] = []
  for (const entry of entries) {
    if (entry.state !== 'live') continue
    const said = byEntry.get(entry.id)
    if (!said) continue
    said.sort((a, b) => rank(a.service) - rank(b.service) || a.fact.id - b.fact.id)
    rows.push({
      entry, said,
      acts: said.some((x) => x.service === 'only_representative'),
      registers: said.some((x) => x.service === 'registration_dossiers'),
    })
  }
  return rows
}

/** The pages that are built: markets at or above the threshold. */
export function builtImports<E extends EntryRow, F extends FactRow>(entries: readonly E[], facts: readonly F[]): { page: ImportPage; rows: ImportRow<E, F>[] }[] {
  return IMPORT_PAGES.map((page) => ({ page, rows: importRows(page, entries, facts) })).filter((x) => x.rows.length >= IMPORT_MIN_ENTRIES)
}
