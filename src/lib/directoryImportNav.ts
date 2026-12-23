/**
 * src/lib/directoryImportNav.ts — the built import pages as navigation (s131), the same arrangement as
 * directoryIndustryNav: the header, the footer, the directory home, the subsection of representatives and the sitemap
 * read this one list, so nothing links to a page that was not built. loadDirectory is cached per build, and so is this.
 */
import { loadDirectory } from './directoryData'
import { builtImports, importHref } from './directoryImport'

export interface ImportNavItem {
  slug: string
  short: string
  href: string
  /** Providers on the page, and how many of them state that they act as Only Representative. */
  n: number
  acts: number
  /** Texts of the ways in, from IMPORT_PAGES. */
  hubText: string
  subAsk: string
  subText: string
}

let cached: Promise<ImportNavItem[]> | null = null

export function importNav(): Promise<ImportNavItem[]> {
  cached ??= loadDirectory().then(({ entries, facts }) =>
    builtImports(entries, facts).map(({ page, rows }) => {
      const n = rows.length
      const acts = rows.filter((r) => r.acts).length
      return {
        slug: page.slug, short: page.short, href: importHref(page.slug), n, acts,
        hubText: page.hubText, subAsk: page.subAsk, subText: page.subText(acts),
      }
    }),
  )
  return cached
}
