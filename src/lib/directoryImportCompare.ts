/**
 * src/lib/directoryImportCompare.ts - the markets of directoryImport.ts side by side (s139), for /directory/import/ and
 * its guard in check-dist.
 *
 * NOTHING NEW IS CLAIMED HERE. Every cell shortens a statement that stands on the page of its market, where it was read in
 * its primary source. A cell names that statement by `cite`, the exact words of its source on the page, and srcOf() takes
 * the address from there. A cite that the page does not have stops the build, so a cell cannot outlive its statement.
 * When a statement changes in directoryImportRules.ts, read the cell with the same cite again.
 *
 * `act` answers "can a company abroad act, or appoint somebody":
 *   yes  - the law knows an Only Representative who takes over importers' duties;
 *   part - one filing is open to a company abroad, by itself or through an agent; the rest stays with the importer;
 *   no   - neither.
 * The dates are those of the market pages. `short` only shortens the next one for the table.
 */
import { IMPORT_PAGES, type ImportPage } from './directoryImport'
import { importRulesBySlug, type ImportRules } from './directoryImportRules'
import type { RuleDate, RuleSource } from './directoryIndustryRules'

export type ActKind = 'yes' | 'part' | 'no'
export interface CompareCell { text: string; cites: readonly string[] }
export interface ImportCompare {
  slug: string
  act: ActKind
  /** What a company abroad can do. */
  who: CompareCell
  /** What is filed before the goods arrive. */
  filing: CompareCell
  /** Language of the data sheet and the label, and whose name stands there. */
  papers: CompareCell
  /** Date of the law -> its text in a few words. */
  short: Readonly<Record<string, string>>
}

/** The groups of the table, in the order in which they print. */
export const ACT_GROUPS: readonly { kind: ActKind; label: string; answer: string }[] = [
  { kind: 'yes', label: 'You can appoint an Only Representative', answer: 'Yes' },
  { kind: 'part', label: 'One filing is open to you, the rest stays with the importer', answer: 'In part' },
  { kind: 'no', label: 'The importer files', answer: 'No' },
]

export const IMPORT_COMPARE: readonly ImportCompare[] = [
  {
    slug: 'import-eu', act: 'yes',
    who: { text: 'An Only Representative in the EU takes over the importers’ duties under REACH. Classification, the label and the poison centre information stay with the importer.', cites: ['REACH, Article 8'] },
    filing: { text: 'Registration with ECHA, from one tonne of a substance a year.', cites: ['REACH, Articles 5 and 6(1)'] },
    papers: { text: 'In the official language of the Member State. The label names a supplier established in the EU.', cites: ['CLP, Article 17', 'CLP, Article 4(11), added by Regulation (EU) 2024/2865, Article 1(3)(b)'] },
    short: {
      '2027-01-01': 'Distributors that move hazardous mixtures to other Member States or relabel them inform the poison centres',
      '2027-02-05': 'SME status for lower ECHA fees is applied for two months before the submission',
      '2028-07-19': 'Offers on the internet show the label elements, and the new rules on label format apply',
      '2030-01-19': 'The label names a digital contact of the supplier',
    },
  },
  {
    slug: 'import-gb', act: 'yes',
    who: { text: 'An Only Representative in Great Britain takes over the importers’ duties under UK REACH. Classification and the label stay with the importer.', cites: ['UK REACH, Article 8'] },
    filing: { text: 'Registration with HSE, from one tonne of a substance a year. An EU registration does not count, but supply chains from before 2021 have a transition.', cites: ['UK REACH, Articles 5 and 6(1)', 'UK REACH, Articles 127E(2) to (5) and 127P(4B)'] },
    papers: { text: 'In English, with the supplier’s name, address and telephone number.', cites: ['GB CLP, Article 17'] },
    short: { '2029-10-27': 'The transition ends for the first group of substances, by tonnage and hazard', '2030-10-27': 'The transition ends for substances from 100 tonnes a year' },
  },
  {
    slug: 'import-tr', act: 'yes',
    who: { text: 'An Only Representative in Türkiye takes over the importers’ duties under KKDIK. Classification, the label and the data sheet stay with the importer.', cites: ['KKDIK, Article 9'] },
    filing: { text: 'Registration with the Ministry, from one tonne of a substance a year, in steps until 2030. An EU registration does not count.', cites: ['KKDIK, Articles 6(1) and 66(1)(a)', 'KKDIK, Articles 7(1) and 65(1)'] },
    papers: { text: 'In Turkish. A certified expert prepares the data sheet.', cites: ['KKDIK, Article 27(1) and (11)', 'SEA, Article 19'] },
    short: {
      '2026-12-31': 'Full registration from 1,000 tonnes a year, and from less for the most hazardous substances',
      '2028-12-31': 'Full registration from 100 tonnes a year',
    },
  },
  {
    slug: 'import-kr', act: 'yes',
    who: { text: 'A person in Korea that you appoint registers and sends in the data sheet for all your importers. The label and the declaration of hazardous substances stay with the supply chain.', cites: ['K-REACH, Article 38; Occupational Safety and Health Act, Article 113'] },
    filing: { text: 'Registration from one tonne of a substance a year, a notification for a new one below that, and the data sheet of the product.', cites: ['K-REACH, Articles 10(1) and 13(1)', 'K-REACH, Article 10(4); its Rule, Article 6-3', 'Occupational Safety and Health Act, Article 110(1); its Rule, Article 157 and supplementary Article 9'] },
    papers: { text: 'In Korean, with a supplier in Korea.', cites: ['Labour ministry, Notice 2026-26, Articles 5 and 11', 'Labour ministry, Notice 2026-26, Annex 4'] },
    short: {
      '2027-01-01': 'Labels follow the classifications published on 27 March 2026',
      '2027-07-01': 'Labels follow the classifications published on 18 September 2026',
      '2027-12-31': 'Registration of existing substances from 10 to below 100 tonnes a year',
    },
  },
  {
    slug: 'import-ca', act: 'part',
    who: { text: 'A company abroad may notify a new substance through a Canadian Agent. For WHMIS the details of a non-resident importer are not accepted.', cites: ['Guidance for the NSNR, section 1.4.2', 'Health Canada’s guidance on HPR, section 1(1)'] },
    filing: { text: 'A notification for a substance that is new to Canada, from 100 kg a year.', cites: ['Guidance for the NSNR, Table 1-1 and section 4.5'] },
    papers: { text: 'In English and French, both. A Canadian name, address and telephone number.', cites: ['HPR, section 6.2(1) and (2)', 'HPR, sections 1(1), 3(1)(b), 4(1)(b) and 5.8'] },
    short: { '2027-04-01': 'New fees for the notification of new substances', '2027-11-19': 'Health Canada returns to its usual enforcement of the amended rules' },
  },
  {
    slug: 'import-jp', act: 'part',
    who: { text: 'You may notify a new substance yourself, and your customers then import it without a notification of their own. The label, the data sheet and the permits stay in Japan.', cites: ['CSCL, Articles 3(1)(i) and 7; NITE, basic information on new chemicals'] },
    filing: { text: 'A notification for a substance without a CSCL number. The import waits for the result.', cites: ['CSCL, Articles 3(1) and 6'] },
    papers: { text: 'In Japanese, with the name and address of the company that supplies in Japan.', cites: ['Ministry of Health, Labour and Welfare, question 10-3', 'Ministry of Health, Labour and Welfare, question 9-3; ISHL Ordinance, Articles 33 and 34-2-4'] },
    short: { '2027-04-01': 'The list of substances with a label and a data sheet grows to 2,427 entries', '2028-04-01': '36 more entries on that list' },
  },
  {
    slug: 'import-au', act: 'part',
    who: { text: 'With an Australian registered number (ARBN) you may register with AICIS and be the importer yourself. The label and the data sheet still need an Australian address.', cites: ['AICIS, foreign companies and chemical data providers'] },
    filing: { text: 'Registration with AICIS, from the first gram, and a category for every chemical in the product.', cites: ['Industrial Chemicals Act 2019, section 13; AICIS, who must register', 'Industrial Chemicals Act 2019, section 24'] },
    papers: { text: 'In English, with an Australian name, address and telephone number.', cites: ['WHS Regulations, Schedule 7, clause 1', 'WHS Regulations, Schedule 7, clause 1(1)(c), and Schedule 9, clause 3(1)(b)'] },
    short: { '2027-01-01': 'Standards for the flame retardant DBDPE and further PFAS take effect', '2027-07-01': 'Standards for shorter-chain PFAS take effect' },
  },
  {
    slug: 'import-us', act: 'no',
    who: { text: 'You may make the customs entry from abroad with a resident agent and a bond. HazCom and the notice for a new substance still need an importer in the country.', cites: ['19 CFR 141.18'] },
    filing: { text: 'A TSCA certification with every shipment, and a notice to EPA 90 days before the first import of a new substance.', cites: ['19 CFR 12.121(a)(1)', '40 CFR 720.22(b), 720.40(b) and 720.3'] },
    papers: { text: 'In English, with a US address and telephone number.', cites: ['29 CFR 1910.1200(g)(1) and (2)', '29 CFR 1910.1200(f)(1)(vi); OSHA, letter of 20 June 2016'] },
    short: { '2027-01-31': 'The report on PFAS imported since 2011 opens, at the latest', '2027-11-19': 'The revised HazCom applies to mixtures' },
  },
  {
    slug: 'import-cn', act: 'no',
    who: { text: 'Only a company registered in China applies for a new substance. The way through an agent is closed.', cites: ['Order 40, Article 11', 'Ministry of Ecology and Environment, questions and answers on Order 40'] },
    filing: { text: 'Registration of a hazardous chemical before its first import, and a certificate for a new substance, also below one tonne a year.', cites: ['Safety Law, Article 86; Order 53, Article 10', 'Order 40, Article 4', 'Order 40, Article 10'] },
    papers: { text: 'In Chinese, with an emergency number that is answered in China around the clock.', cites: ['Hazardous Chemicals Safety Law, Article 31', 'Order 53, Article 22'] },
    short: { '2027-02-01': 'A recommended standard for data sheets as XML takes effect' },
  },
]

/** The source with exactly these words on the page of the market. */
export function srcOf(rules: ImportRules, cite: string): RuleSource {
  const all: RuleSource[] = [
    ...rules.routes.map((x) => x.src), ...rules.duties.map((x) => x.src), ...rules.groups.flatMap((g) => g.rules.map((x) => x.src)),
    ...rules.sds.map((x) => x.src),
  ]
  const hit = all.find((x) => x.cite === cite)
  if (!hit) throw new Error(`directoryImportCompare: ${rules.slug} has no statement with the source «${cite}»`)
  return hit
}

export interface CompareRow { page: ImportPage; compare: ImportCompare; rules: ImportRules; next: { date: RuleDate; text: string } | null }
/** The rows of the table for the given markets, in the order of the groups. */
export function compareRows(slugs: readonly string[], today: string): CompareRow[] {
  const rows = slugs.map((slug) => {
    const page = IMPORT_PAGES.find((p) => p.slug === slug)
    const compare = IMPORT_COMPARE.find((c) => c.slug === slug)
    const rules = importRulesBySlug(slug)
    if (!page || !compare || !rules) throw new Error(`directoryImportCompare: no row for ${slug}`)
    const date = [...rules.dates].sort((a, b) => a.date.localeCompare(b.date)).find((d) => d.date >= today) ?? null
    return { page, compare, rules, next: date && { date, text: compare.short[date.date] ?? date.text } }
  })
  const rank = (k: ActKind) => ACT_GROUPS.findIndex((g) => g.kind === k)
  return rows.sort((a, b) => rank(a.compare.act) - rank(b.compare.act))
}

/** Every date of these markets from `today` on, the nearest first. */
export function upcomingDates(slugs: readonly string[], today: string): { slug: string; date: RuleDate }[] {
  return slugs
    .flatMap((slug) => (importRulesBySlug(slug)?.dates ?? []).filter((d) => d.date >= today).map((date) => ({ slug, date })))
    .sort((a, b) => a.date.date.localeCompare(b.date.date) || slugs.indexOf(a.slug) - slugs.indexOf(b.slug))
}

/** What is wrong with the data, for the guard. The page itself stops the build on a missing row or source. */
export function importCompareProblems(): string[] {
  const bad: string[] = []
  for (const page of IMPORT_PAGES) {
    const c = IMPORT_COMPARE.find((x) => x.slug === page.slug)
    const rules = importRulesBySlug(page.slug)
    if (!c || !rules) { bad.push(`${page.slug}: no row in IMPORT_COMPARE`); continue }
    // «yes» and a law with a representative are the same thing, seen from two files.
    const represents = !page.law || !!page.law.representative
    if ((c.act === 'yes') !== represents) bad.push(`${page.slug}: the table says «${c.act}», directoryImport says ${represents ? 'a representative' : 'none'}`)
    for (const cell of [c.who, c.filing, c.papers]) {
      if (!cell.cites.length) bad.push(`${page.slug}: a cell without a source`)
      for (const cite of cell.cites) try { srcOf(rules, cite) } catch (e) { bad.push(String((e as Error).message)) }
    }
    for (const d of Object.keys(c.short)) if (!rules.dates.some((x) => x.date === d)) bad.push(`${page.slug}: a short text for ${d}, which is no date of the page`)
  }
  for (const c of IMPORT_COMPARE) if (!IMPORT_PAGES.some((p) => p.slug === c.slug)) bad.push(`${c.slug}: a row without a page`)
  return bad
}
