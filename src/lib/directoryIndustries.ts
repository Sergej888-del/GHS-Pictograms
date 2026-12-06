/**
 * src/lib/directoryIndustries.ts — industry pages of the directory (s119, plan claude/directory-industry-pages-plan-2026-12-05.md).
 *
 * An industry page is the buyer's way in: "I make cosmetics / biocides / detergents — who writes my SDS, labels and
 * notifications". A vendor stands on a page ONLY because its own website names that sector: a `sector` fact that
 * directoryModel.printable lets through (confirmed by check:directory, status yes, a printed code). Nothing is rated.
 *
 * ONE SOURCE for the pages, the hub, the sitemap and the dir-industries guard of check-dist: all four call the functions
 * below with the same rows, so a page and its guard cannot drift apart.
 *
 * RULES
 *   1. A page is built only when at least INDUSTRY_MIN_ENTRIES live entries qualify (decision of 2026-12-05).
 *      Below the threshold the sector stays a line on the card and an item of "Other sectors" on the hub.
 *   2. Several vocabulary codes may share a page (cosmetics + fragrances, paints + adhesives). The vocabulary is untouched.
 *   3. Facts reach the pages with `value` already turned into its printed label (directoryData -> displayValue) and reach
 *      check-dist as stored codes. sectorKeys() holds both spellings, the same way directoryVocab.codeUnprinted does.
 *   4. The regulatory block ("what this sector has to deal with") lives in directoryIndustryRules.ts (s120): every
 *      statement there was read in the primary source (EUR-Lex / eCFR / legislation.gov.uk / the regulator) and prints
 *      that source and the date of the reading. An industry without an entry there prints no block.
 */
import { DIRECTORY_BASE, printable, type DirectoryEntry, type DirectoryFact } from './directoryModel'
import { codeLabel } from './directoryVocab'

export interface Industry {
  slug: string
  /** Sector codes of directoryVocab that make the page. */
  codes: readonly string[]
  /** Name on tiles, in breadcrumbs and in lists of pages. */
  short: string
  h1: string
  /** Complete <title>. */
  title: string
  description: string
  /** The companies the page is for, as the lead sentence names them. */
  makers: string
}

export const INDUSTRY_MIN_ENTRIES = 8
export const INDUSTRIES_HREF = `${DIRECTORY_BASE}industries/`
export const industryHref = (slug: string) => `${INDUSTRIES_HREF}${slug}/`

const describe = (what: string) =>
  `Providers in the GHS Tools & Services Directory that name ${what} on their own websites: what each one does, where it is based and the vendor's own words, with the source of every line.`

export const INDUSTRIES: readonly Industry[] = [
  {
    slug: 'cosmetics',
    codes: ['cosmetics_personal_care', 'fragrances_perfumes'],
    short: 'Cosmetics and fragrances',
    h1: 'Cosmetics and fragrances: regulatory consultants, SDS services and software',
    title: 'Cosmetics Regulatory Consultants & SDS Services | GHS Directory',
    description: describe('cosmetics, personal care or fragrances'),
    makers: 'cosmetics, personal care and fragrance companies',
  },
  {
    slug: 'biocides',
    codes: ['biocides'],
    short: 'Biocides',
    h1: 'Biocides: regulatory consultants, SDS services and software',
    title: 'Biocide Regulatory Consultants & SDS Services | GHS Directory',
    description: describe('biocides or disinfectants'),
    makers: 'makers of biocidal products and disinfectants',
  },
  {
    slug: 'cleaning-products-detergents',
    codes: ['cleaning_detergents'],
    short: 'Cleaning products and detergents',
    h1: 'Cleaning products and detergents: SDS services, labelling and regulatory consultants',
    title: 'SDS & Regulatory Services for Cleaning Products and Detergents',
    description: describe('cleaning products or detergents'),
    makers: 'makers of cleaning products and detergents',
  },
  {
    slug: 'agrochemicals',
    codes: ['agrochemicals'],
    short: 'Agrochemicals',
    h1: 'Agrochemicals: pesticide regulatory consultants, SDS services and software',
    title: 'Pesticide Regulatory Consultants & SDS Services | GHS Directory',
    description: describe('pesticides, plant protection products or fertilisers'),
    makers: 'makers of pesticides, plant protection products and fertilisers',
  },
  {
    slug: 'pharmaceuticals',
    codes: ['pharma_medical'],
    short: 'Pharmaceuticals and medical',
    h1: 'Pharmaceuticals and medical devices: SDS services, software and consultants',
    title: 'SDS Services & Software for Pharma and Medical Devices',
    description: describe('pharmaceuticals, life sciences or medical devices'),
    makers: 'pharmaceutical, life-science and medical device companies',
  },
  {
    slug: 'industrial-chemicals',
    codes: ['industrial_specialty'],
    short: 'Industrial and specialty chemicals',
    h1: 'Industrial and specialty chemicals: SDS authoring services, software and regulatory consultants',
    title: 'SDS Authoring Services & Software for Chemical Manufacturers',
    description: describe('the chemical industry or specialty chemicals'),
    makers: 'chemical manufacturers and distributors',
  },
  {
    slug: 'paints-coatings-adhesives',
    codes: ['paints_coatings_inks', 'adhesives_sealants'],
    short: 'Paints, coatings and adhesives',
    h1: 'Paints, coatings and adhesives: SDS software, services and regulatory consultants',
    title: 'SDS Software & Services for Paints, Coatings and Adhesives',
    description: describe('paints, coatings, inks, adhesives or sealants'),
    makers: 'makers of paints, coatings, inks, adhesives and sealants',
  },
  // s122: second wave. Rule 2 again: oil and gas shares a page with fuels and lubricants.
  {
    slug: 'food-flavourings',
    codes: ['food_flavourings'],
    short: 'Food and flavourings',
    h1: 'Food and flavourings: SDS services, software and regulatory consultants',
    title: 'SDS & Regulatory Services for Food and Flavourings',
    description: describe('food, beverages or flavourings'),
    makers: 'food, beverage and flavouring companies',
  },
  {
    slug: 'construction-products',
    codes: ['construction_products'],
    short: 'Construction products',
    h1: 'Construction products: SDS software, services and regulatory consultants',
    title: 'SDS Software & Services for Construction Products',
    description: describe('construction products or building materials'),
    makers: 'makers of construction products and building materials',
  },
  {
    slug: 'automotive-aerospace',
    codes: ['automotive_aerospace'],
    short: 'Automotive and aerospace',
    h1: 'Automotive and aerospace: SDS software, services and regulatory consultants',
    title: 'SDS Software & Services for Automotive and Aerospace',
    description: describe('the automotive or aerospace industry'),
    makers: 'automotive and aerospace companies',
  },
  {
    slug: 'oil-gas-fuels-lubricants',
    codes: ['oil_gas', 'fuels_lubricants'],
    short: 'Oil, gas, fuels and lubricants',
    h1: 'Oil, gas, fuels and lubricants: SDS authoring services, software and regulatory consultants',
    title: 'SDS Services & Software for Oil, Gas, Fuels and Lubricants',
    description: describe('oil and gas, fuels or lubricants'),
    makers: 'oil and gas companies and makers of fuels and lubricants',
  },
  {
    slug: 'electronics-batteries',
    codes: ['electronics_batteries'],
    short: 'Electronics and batteries',
    h1: 'Electronics and batteries: SDS services, software and regulatory consultants',
    title: 'SDS & Regulatory Providers for Electronics and Batteries',
    description: describe('electronics, electrical equipment or batteries'),
    makers: 'makers of electronics, electrical equipment and batteries',
  },
  // s122, part two. The last two are sectors of the user side (directoryVocab.USER_SECTORS): the page is for the
  // companies that buy, store, sell or use chemicals, and its rules block says what applies to them.
  {
    slug: 'metals-mining',
    codes: ['metals_mining'],
    short: 'Metals and mining',
    h1: 'Metals and mining: SDS services, software and regulatory consultants',
    title: 'SDS Services & Software for Metals and Mining',
    description: describe('metals, alloys or mining'),
    makers: 'metal producers and mining companies',
  },
  {
    slug: 'toys-consumer-articles',
    codes: ['toys_consumer_articles'],
    short: 'Toys and consumer articles',
    h1: 'Toys and consumer articles: regulatory consultants, SDS services and software',
    title: 'Regulatory & SDS Providers for Toys and Consumer Articles',
    description: describe('toys or consumer articles'),
    makers: 'makers and importers of toys and consumer articles',
  },
  {
    slug: 'textiles-leather',
    codes: ['textiles_leather'],
    short: 'Textiles and leather',
    h1: 'Textiles and leather: regulatory consultants, SDS services and software',
    title: 'SDS & Regulatory Providers for Textiles and Leather',
    description: describe('textiles, apparel or leather'),
    makers: 'textile, apparel and leather companies',
  },
  {
    slug: 'plastics-polymers',
    codes: ['plastics_polymers'],
    short: 'Plastics and polymers',
    h1: 'Plastics and polymers: SDS services, software and regulatory consultants',
    title: 'SDS Services & Software for Plastics and Polymers',
    description: describe('plastics or polymers'),
    makers: 'polymer producers and plastics converters',
  },
  {
    slug: 'retail-distribution',
    codes: ['retail_distribution'],
    short: 'Retail and distribution',
    h1: 'Retail and distribution: SDS management software, services and consultants',
    title: 'SDS Software & Services for Retailers and Distributors',
    description: describe('retail or distribution'),
    makers: 'retailers and distributors',
  },
  {
    slug: 'laboratories-research',
    codes: ['laboratories_research'],
    short: 'Laboratories and research',
    h1: 'Laboratories and research: SDS management software, services and consultants',
    title: 'SDS Software & Services for Laboratories and Research',
    description: describe('laboratories or research organisations'),
    makers: 'laboratories and research organisations',
  },
  // s123: third wave. Sectors of the user side released for print on 2026-12-06 (directoryVocab.PRINTED_CODES).
  // Rule 2 again: maritime shares a page with transport and logistics.
  {
    slug: 'manufacturing',
    codes: ['manufacturing_general'],
    short: 'Manufacturing',
    h1: 'Manufacturing: SDS management software, services and consultants',
    title: 'SDS Management Software & Services for Manufacturers',
    description: describe('manufacturing'),
    makers: 'manufacturers',
  },
  {
    slug: 'transport-logistics',
    codes: ['transport_logistics', 'maritime'],
    short: 'Transport, logistics and shipping',
    h1: 'Transport, logistics and shipping: dangerous goods and SDS software, services and consultants',
    title: 'Dangerous Goods & SDS Providers for Transport and Logistics',
    description: describe('transport, logistics, warehousing or shipping'),
    makers: 'transport, logistics and shipping companies',
  },
  {
    slug: 'healthcare',
    codes: ['healthcare'],
    short: 'Healthcare',
    h1: 'Healthcare: SDS management software, services and consultants',
    title: 'SDS Management Software & Services for Healthcare',
    description: describe('healthcare or hospitals'),
    makers: 'hospitals and other healthcare providers',
  },
  {
    slug: 'energy-utilities',
    codes: ['energy_utilities'],
    short: 'Energy and utilities',
    h1: 'Energy and utilities: SDS management software, services and consultants',
    title: 'SDS Software & Services for Energy and Utilities',
    description: describe('energy or utilities'),
    makers: 'energy companies and utilities',
  },
  {
    slug: 'government-public-sector',
    codes: ['government_public'],
    short: 'Government and public sector',
    h1: 'Government and public sector: SDS management software, services and consultants',
    title: 'SDS Software & Services for Government and Public Sector',
    description: describe('government or the public sector'),
    makers: 'government bodies and public-sector organisations',
  },
  {
    slug: 'education',
    codes: ['education'],
    short: 'Education',
    h1: 'Education: SDS management software, services and consultants for schools and universities',
    title: 'SDS Management Software & Services for Education',
    description: describe('schools, colleges or universities'),
    makers: 'schools, colleges and universities',
  },
  {
    slug: 'agriculture-farming',
    codes: ['agriculture_farming'],
    short: 'Agriculture and farming',
    h1: 'Agriculture and farming: SDS software, services and regulatory consultants',
    title: 'SDS Software & Services for Agriculture and Farming',
    description: describe('agriculture or farming'),
    makers: 'farms and agricultural businesses',
  },
  {
    slug: 'hospitality-facility-services',
    codes: ['hospitality_facilities'],
    short: 'Hospitality and facility services',
    h1: 'Hospitality and facility services: SDS management software, services and consultants',
    title: 'SDS Software & Services for Hospitality and Facilities',
    description: describe('hospitality or facility services'),
    makers: 'hotels, restaurants and facility service companies',
  },
]

export const industryBySlug = (slug: string): Industry | undefined => INDUSTRIES.find((i) => i.slug === slug)

type EntryRow = Pick<DirectoryEntry, 'id' | 'state'>
type FactRow = Pick<DirectoryFact, 'entry_id' | 'kind' | 'value' | 'confirmed' | 'source_kind'> & {
  status?: DirectoryFact['status']; provided_by?: 'editor' | 'owner'; label?: string | null
}

/** Both spellings of the page's sectors: the stored code and the printed label (rule 3). */
export function sectorKeys(ind: Industry): Set<string> {
  return new Set(ind.codes.flatMap((c) => [c, codeLabel('sector', c) ?? c]))
}

/** Printable sector facts by entry: the only material of the industry pages. */
export function sectorFactsByEntry<F extends FactRow>(facts: readonly F[]): Map<number, F[]> {
  const out = new Map<number, F[]>()
  for (const f of facts) {
    if (f.kind !== 'sector' || !printable(f)) continue
    const list = out.get(f.entry_id)
    if (list) list.push(f)
    else out.set(f.entry_id, [f])
  }
  return out
}

export interface IndustryRow<E, F> {
  entry: E
  /** The entry's printable sector facts that put it on this page (the vendor's own words are their evidence). */
  said: F[]
  /** How many different sectors the vendor names in all: a neutral measure of focus. */
  sectorsNamed: number
}

/** Live entries whose own pages name one of the page's sectors, in the order the entries came in. */
export function industryRows<E extends EntryRow, F extends FactRow>(
  ind: Industry, entries: readonly E[], bySector: Map<number, F[]>,
): IndustryRow<E, F>[] {
  const keys = sectorKeys(ind)
  const rows: IndustryRow<E, F>[] = []
  for (const entry of entries) {
    if (entry.state !== 'live') continue
    const all = bySector.get(entry.id) ?? []
    const said = all.filter((f) => keys.has(f.value))
    if (said.length) rows.push({ entry, said, sectorsNamed: new Set(all.map((f) => f.value)).size })
  }
  return rows
}

/** The pages that are built: industries at or above the threshold. */
export function builtIndustries<E extends EntryRow, F extends FactRow>(entries: readonly E[], facts: readonly F[]): { industry: Industry; rows: IndustryRow<E, F>[] }[] {
  const bySector = sectorFactsByEntry(facts)
  return INDUSTRIES.map((industry) => ({ industry, rows: industryRows(industry, entries, bySector) })).filter((x) => x.rows.length >= INDUSTRY_MIN_ENTRIES)
}

/** Sectors vendors name that have no page of their own (or whose page is below the threshold): value as given, live entries. */
export function otherSectors<E extends EntryRow, F extends FactRow>(entries: readonly E[], facts: readonly F[]): { value: string; n: number }[] {
  const live = new Set(entries.filter((e) => e.state === 'live').map((e) => e.id))
  const paged = new Set(builtIndustries(entries, facts).flatMap((x) => [...sectorKeys(x.industry)]))
  const count = new Map<string, Set<number>>()
  for (const [id, list] of sectorFactsByEntry(facts)) {
    if (!live.has(id)) continue
    for (const f of list) {
      if (paged.has(f.value)) continue
      const set = count.get(f.value)
      if (set) set.add(id)
      else count.set(f.value, new Set([id]))
    }
  }
  return [...count].map(([value, ids]) => ({ value, n: ids.size })).sort((a, b) => b.n - a.n || a.value.localeCompare(b.value, 'en'))
}
