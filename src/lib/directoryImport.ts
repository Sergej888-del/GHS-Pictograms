/**
 * src/lib/directoryImport.ts — import pages of the directory: /directory/import-eu/ (s131), /directory/import-gb/ (s132),
 * /directory/import-tr/ (s133).
 *
 * The reader is a company OUTSIDE the market (or its first importer inside it): "I make a chemical in Türkiye, India or
 * the United States - who can act for me in the EU, and what does the law ask for". One page per MARKET, not one per
 * country of origin: the same providers serve every origin, so country pages would repeat one list.
 *
 * ONE SOURCE for the page, the navigation, the sitemap and the dir-import guard of check-dist: all of them call the
 * functions below with the same rows. One template prints every market: src/components/DirectoryImportPage.astro.
 *
 * A NEW MARKET takes three things: an entry in IMPORT_PAGES, an entry in IMPORT_RULES with every statement read in its
 * primary source, and a two-line page src/pages/directory/<slug>/index.astro. Then quoteFits() has to know its regime.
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
 *      cannot act there: a group may act through another company. The page says so, and nothing is rated. Where the
 *      provider's own website states an office inside the market (an `offices` fact), marketOffice() prints that too.
 *   7. The requirements live in directoryImportRules.ts: each statement was read in its primary source.
 */
import { DIRECTORY_BASE, printable, type DirectoryEntry, type DirectoryFact } from './directoryModel'
import { EEA_EXTRA, EU_MEMBERS } from './directoryGeo'
import { codeLabel } from './directoryVocab'

export interface ImportPage {
  slug: string
  /** Regime code of directoryNumbers.SERVICE_REGIMES that makes the page. */
  regime: string
  /** The regime, the place and the authority as the text names them. */
  regimeName: string
  place: string
  authority: string
  /** What stands in front of an amount of the authority's fees: «EUR 2,078», «£2,222». */
  currency: string
  /** Printed under a head office that is not in the market. */
  outsideLabel: string
  /** Name in breadcrumbs, menus and links. */
  short: string
  h1: string
  /** Complete <title>. */
  title: string
  description: string
  /** ISO codes of the countries where the regime applies: the head office counts of the page read it. */
  market: readonly string[]
  /** Services that the rest of the import work needs in this market: the "Also states" column (codes of ALSO_SHORT). */
  also: readonly string[]
  /** The card on the directory home and the line on the subsection of representatives. */
  hubText: string
  subAsk: string
  subText: (acts: number) => string
}

export const IMPORT_MIN_ENTRIES = 8
export const importHref = (slug: string) => `${DIRECTORY_BASE}${slug}/`
/** One spelling of an amount for the page and for the guard. */
export const importMoney = (page: Pick<ImportPage, 'currency'>, v: number) => `${page.currency}${v.toLocaleString('en-US')}`

export const IMPORT_PAGES: readonly ImportPage[] = [
  {
    slug: 'import-eu',
    regime: 'eu_reach',
    regimeName: 'EU REACH',
    place: 'the EU',
    authority: 'ECHA',
    currency: 'EUR ',
    outsideLabel: 'outside the EEA',
    short: 'Importing into the EU',
    h1: 'Importing chemicals into the EU: the rules, and who can act for you',
    title: 'Importing Chemicals to the EU: Only Representatives & Rules',
    description:
      'What REACH and CLP ask for before a chemical enters the EU, who carries each duty, what ECHA charges, and the providers that act as Only Representative.',
    market: [...EU_MEMBERS, ...EEA_EXTRA],
    also: ['classification', 'sds_authoring', 'sds_translation', 'label_artwork', 'cl_inventory_notification', 'pcn_notification', 'ufi_generation', 'scip_notification'],
    hubText: 'Who carries which duty under REACH and CLP, the supplier in the EU that the label has to name, what ECHA charges, and the dates fixed in law.',
    subAsk: 'Selling into the EU from outside?',
    subText: (acts) => `Who carries which duty, what ECHA charges, and all ${acts} providers that act as Only Representative`,
  },
  {
    // s132. Great Britain, not the United Kingdom: Northern Ireland applies the EU acts. The title says "UK" because
    // that is the word people type; the page says at once what it covers.
    slug: 'import-gb',
    regime: 'uk_reach',
    regimeName: 'UK REACH',
    place: 'Great Britain',
    authority: 'HSE',
    currency: '£',
    outsideLabel: 'outside Great Britain',
    short: 'Importing into Great Britain',
    h1: 'Importing chemicals into Great Britain: the rules, and who can act for you',
    title: 'Importing Chemicals into the UK: UK REACH & Representatives',
    description:
      'What UK REACH and GB CLP ask for before a chemical enters Great Britain, who carries each duty, what HSE charges, and who acts as Only Representative.',
    market: ['GB'],
    // No C&L, PCN, UFI or SCIP: Great Britain has no such duty, and the vendors state those services for the EU.
    also: ['classification', 'sds_authoring', 'sds_review', 'label_artwork', 'esds_exposure_scenarios', 'regulatory_monitoring'],
    hubText: 'For suppliers in the EU too: what UK REACH and GB CLP ask for since the split, what HSE charges, and the transitional deadlines of 2029 to 2031.',
    subAsk: 'Selling into Great Britain?',
    subText: (acts) => `Who carries which duty, what HSE charges, and all ${acts} providers that act as Only Representative there`,
  },
  {
    // s133. The text says Türkiye, the title says Turkey: that is the word people type, and the one of the country lists.
    slug: 'import-tr',
    regime: 'tr_kkdik',
    regimeName: 'KKDIK',
    place: 'Türkiye',
    authority: 'Ministry',
    currency: 'TRY ',
    outsideLabel: 'outside Türkiye',
    short: 'Importing into Türkiye',
    h1: 'Importing chemicals into Türkiye (Turkey): the rules, and who can act for you',
    title: 'Importing Chemicals into Turkey: KKDIK & Representatives',
    description:
      'What the Turkish REACH (KKDIK) and CLP (SEA) ask for before a chemical enters Turkey: duties, deadlines, fees, and who acts as Only Representative.',
    market: ['TR'],
    also: ['classification', 'sds_authoring', 'sds_translation', 'sds_review', 'label_artwork', 'cl_inventory_notification', 'pcn_notification', 'esds_exposure_scenarios'],
    hubText: 'The Turkish REACH and CLP: who registers with the Ministry, the deadlines of 2026 to 2030, what the Ministry charges, and the data sheet that only a certified expert may prepare.',
    subAsk: 'Selling into Türkiye?',
    subText: (acts) => `Who carries which duty, what the Ministry charges, and all ${acts} providers that act as Only Representative there`,
  },
]

/** The services that put a provider on an import page, in the order the page prints them. */
export const IMPORT_SERVICES = ['only_representative', 'or_appointment_support', 'registration_dossiers'] as const
export type ImportService = (typeof IMPORT_SERVICES)[number]

/** Short names of the "Also states" column; the full label of the vocabulary is the title of the chip. */
export const ALSO_SHORT: Readonly<Record<string, string>> = {
  classification: 'Classification',
  sds_authoring: 'SDS',
  sds_review: 'SDS review',
  sds_translation: 'SDS translation',
  esds_exposure_scenarios: 'Exposure scenarios',
  label_artwork: 'Labels',
  cl_inventory_notification: 'C&L',
  pcn_notification: 'PCN',
  ufi_generation: 'UFI',
  scip_notification: 'SCIP',
  regulatory_monitoring: 'Monitoring',
}

type EntryRow = Pick<DirectoryEntry, 'id' | 'state'>
type FactRow = Pick<DirectoryFact, 'id' | 'entry_id' | 'kind' | 'value' | 'detail' | 'confirmed' | 'source_kind'> & {
  status?: DirectoryFact['status']; provided_by?: 'editor' | 'owner'; label?: string | null; evidence?: string | null
}

/** Rule 4: the stored code or the printed label. */
export const serviceIs = (value: string, code: string): boolean => value === code || value === codeLabel('service_scope', code)
export const regimesOf = (f: Pick<DirectoryFact, 'detail'>): string[] => (f.detail ?? '').split(',').map((c) => c.trim()).filter(Boolean)

const serviceOf = (value: string): ImportService | null => IMPORT_SERVICES.find((c) => serviceIs(value, c)) ?? null

/** Rule 5. `other` names a different regime; `own` names this one, its place or its authority, or a bare "REACH". */
const QUOTE_RULES: Readonly<Record<string, { other: RegExp; own: RegExp }>> = {
  eu_reach: {
    other: /\b(?:UK|GB|K|Korea|Turkish|Turkey|Swiss|Ukraine)[ -]?REACH\b|\b(?:KKDIK|KKD[İI]K|AICIS|TSCA)\b/gi,
    own: /\bREACH\b|\bEU\b|\bECHA\b|\bAB\b/i,
  },
  uk_reach: {
    other: /\b(?:EU|K|Korea|Turkish|Turkey|Swiss|Ukraine)[ -]?REACH\b|\b(?:KKDIK|KKD[İI]K|AICIS|TSCA|ECHA)\b/gi,
    own: /\bREACH\b|\bUK\b|\bGB\b|\bHSE\b|\bBritain\b/i,
  },
  // A bare "REACH" is not Turkish: the regulation has its own name, or the words say Turkish REACH.
  tr_kkdik: {
    other: /\b(?:EU|UK|GB|K|Korea|Swiss|Ukraine)[ -]?REACH\b|\b(?:AICIS|TSCA|ECHA|HSE)\b/gi,
    own: /\bKKD[Iİ]K\b|\bSEA\b|\bKKS\b|\bMBDF\b|\bT[uü]rk|\bTurchia\b/i,
  },
}
/** False when the quoted words name only another regime. A page whose regime has no rule here does not build. */
export function quoteFits(regime: string, evidence: string | null | undefined): boolean {
  if (!evidence) return false
  const rule = QUOTE_RULES[regime]
  if (!rule) throw new Error(`directoryImport: no quote rule for the regime ${regime}`)
  const rest = evidence.replace(rule.other, '')
  return rest === evidence || rule.own.test(rest)
}

/**
 * Rule 6. The countries of the market where the provider's own website states an office, with the page it was read on.
 * `detail` of an `offices` fact is the list of country codes. Only for a head office outside the market.
 * ⚠ `offices` is one of UNPRINTED_KINDS (the card does not show it yet), so printable() refuses it. The gate here is the
 *   same confirmation, applied to this one kind: a line that check:directory has not confirmed is never printed.
 */
export function marketOffice<F extends FactRow>(page: ImportPage, hq: string | null, facts: readonly F[]): { countries: string[]; fact: F } | null {
  if (!hq || page.market.includes(hq)) return null
  for (const fact of facts) {
    if (fact.kind !== 'offices' || fact.confirmed !== true || (fact.status != null && fact.status !== 'yes')) continue
    const countries = regimesOf(fact).filter((c) => page.market.includes(c))
    if (countries.length) return { countries: [...new Set(countries)], fact }
  }
  return null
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
