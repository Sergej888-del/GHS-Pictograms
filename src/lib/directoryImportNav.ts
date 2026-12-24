/**
 * src/lib/directoryImportNav.ts — the built import pages as navigation (s131), the same arrangement as
 * directoryIndustryNav: the header, the footer, the directory home, the subsection of representatives and the sitemap
 * read this one list, so nothing links to a page that was not built. loadDirectory is cached per build, and so is this.
 *
 * s139: the header has a menu of its own («Import»), the home page a block, and the card page of a provider names the
 * markets it stands in. All of them read importNav() or entryImports(); the page of all markets is IMPORTS_HREF.
 */
import { loadDirectory } from './directoryData'
import { IMPORTS_HREF, builtImports, importHref, marketName } from './directoryImport'
import { IMPORT_COMPARE, type ActKind } from './directoryImportCompare'

export { IMPORTS_HREF }

export interface ImportNavItem {
  slug: string
  short: string
  /** «EU», «Great Britain»: the market alone, for a menu or a chip that says «Import» already. */
  name: string
  href: string
  /** Whether a company abroad can act or appoint somebody there: the groups of the menu. */
  act: ActKind
  /** Providers on the page, and how many of them state that they act as Only Representative. */
  n: number
  acts: number
  /** «31 representatives», or «43 providers» in a market whose law has no representative (s134). */
  count: string
  /** The subsection of services that links to the page. */
  sub: string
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
        slug: page.slug, short: page.short, name: marketName(page), href: importHref(page.slug), n, acts,
        act: IMPORT_COMPARE.find((c) => c.slug === page.slug)?.act ?? 'no',
        count: page.law ? `${n} providers` : `${acts} representatives`, sub: page.sub,
        hubText: page.hubText, subAsk: page.subAsk, subText: page.subText(acts, n),
      }
    }),
  )
  return cached
}

export interface EntryImport { slug: string; name: string; href: string; acts: boolean }
let byEntry: Promise<Map<number, EntryImport[]>> | null = null
/** Entry id -> the import pages on which the provider stands, in the order of the menu (s139). */
export function entryImports(): Promise<Map<number, EntryImport[]>> {
  byEntry ??= loadDirectory().then(({ entries, facts }) => {
    const out = new Map<number, EntryImport[]>()
    for (const { page, rows } of builtImports(entries, facts)) {
      for (const r of rows) {
        const item = { slug: page.slug, name: marketName(page), href: importHref(page.slug), acts: r.acts }
        const had = out.get(r.entry.id)
        if (had) had.push(item)
        else out.set(r.entry.id, [item])
      }
    }
    return out
  })
  return byEntry
}
