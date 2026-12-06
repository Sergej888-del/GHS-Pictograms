/**
 * src/lib/directoryIndustryNav.ts — the built industry pages as navigation (s121).
 *
 * The header, the footer, the entry band above the footer, the home page, the directory pages and the sector chips of
 * a card all read this one list. An industry that drops below the threshold (directoryIndustries.INDUSTRY_MIN_ENTRIES)
 * therefore leaves every one of them at the same build, and nothing links to a page that was not built.
 *
 * loadDirectory is cached per build, and so is this list: thousands of pages ask, the work is done once.
 */
import { loadDirectory } from './directoryData'
import { INDUSTRIES_HREF, builtIndustries, industryHref, sectorKeys } from './directoryIndustries'
import { sectorSide } from './directoryVocab'

export interface IndustryNavItem {
  slug: string
  /** Name of the industry as tiles and breadcrumbs print it. */
  short: string
  href: string
  /** Providers on the page. */
  n: number
  /** s123: 'user' for the sectors that use chemicals at work (hospitals, schools, carriers), 'maker' for the rest. */
  side: 'maker' | 'user'
}
export interface IndustryNav {
  hub: string
  items: IndustryNavItem[]
  /** Sector as a card prints it (label) or stores it (code) -> the page of that sector, when one is built. */
  hrefBySector: Map<string, string>
}

let cached: Promise<IndustryNav> | null = null

export function industryNav(): Promise<IndustryNav> {
  cached ??= loadDirectory().then(({ entries, facts }) => {
    const built = builtIndustries(entries, facts)
    const hrefBySector = new Map<string, string>()
    for (const { industry } of built) for (const key of sectorKeys(industry)) hrefBySector.set(key, industryHref(industry.slug))
    return {
      hub: INDUSTRIES_HREF,
      items: built.map(({ industry, rows }) => ({ slug: industry.slug, short: industry.short, href: industryHref(industry.slug), n: rows.length, side: sectorSide(industry.codes[0]) === 'user' ? ('user' as const) : ('maker' as const) })),
      hrefBySector,
    }
  })
  return cached
}
