// src/lib/changelog.ts - the public changelog (s140), newest first. Page: /changelog/.
//
// One line per change that a visitor can notice, and every correction of a fact, without exception.
// No counts of tools, codes or substances in the text: they change, and the guards compare them with today's.
export type ChangeKind = 'Added' | 'Changed' | 'Corrected'
export interface Change { date: string; kind: ChangeKind; text: string; href?: string }

export const CHANGELOG: readonly Change[] = [
  { date: '2026-12-26', kind: 'Corrected', text: 'Mixture classifier: for some substances Annex VI gives respiratory irritation (H335) or skin sensitisation (H317) only through a specific concentration limit, for example 2-aminoethanol, ammonia solution and thionyl chloride. The classifier left these classes out. If you classified a mixture with such an ingredient before this date, calculate it again.', href: '/tools/clp-mixture-classifier/' },
  { date: '2026-12-26', kind: 'Corrected', text: 'Mixture classifier: the search for an ingredient now finds every name that Annex VI prints for a substance, for example d-limonene and ethanolamine. Before, it knew only one name of each entry.', href: '/tools/clp-mixture-classifier/' },
  { date: '2026-12-26', kind: 'Added', text: 'A free server for AI assistants: Claude, ChatGPT and other assistants can look up substances, classify mixtures, choose P-statements, open the label maker and search the directory. The page explains how to connect it, what it does not do and what happens to your data.', href: '/mcp/' },
  { date: '2026-12-26', kind: 'Changed', text: 'Privacy policy and Terms of Service: they now cover the server for AI assistants.', href: '/privacy/' },
  { date: '2026-12-26', kind: 'Added', text: 'The mixture classifier now calculates skin corrosion and irritation and serious eye damage and eye irritation: the additivity tables, an ingredient judged by its own concentration limit where Annex VI sets one, the pH rule, and the non-additive route for acids, bases and surfactants.', href: '/tools/clp-mixture-classifier/' },
  { date: '2026-12-26', kind: 'Added', text: 'The mixture classifier now calculates the hazard to the aquatic environment, short-term and long-term, by the summation method with the M-factors of Annex VI, and says when no M-factor exists.', href: '/tools/clp-mixture-classifier/' },
  { date: '2026-12-26', kind: 'Added', text: 'Mixture properties: a switch for mixtures whose ingredients cannot be added up (acids, bases, inorganic salts, aldehydes, phenols, surfactants).', href: '/tools/clp-mixture-classifier/' },
  { date: '2026-12-26', kind: 'Added', text: 'A form for independent consultants without a website: fill in your own card, confirm it with a personal link, change or delete it at any time.', href: '/for-consultants/profile/' },
  { date: '2026-12-26', kind: 'Changed', text: 'Rules for customer requests: consultants who fill in their card themselves solve a practice case first, each offer names the country of the consultant, and the customer can limit where the consultant works.', href: '/request-rules/' },
  { date: '2026-12-26', kind: 'Changed', text: 'Privacy policy: what we store about consultants who fill in a profile, and what happens when a customer chooses a consultant outside the EU.', href: '/privacy/' },
  { date: '2026-12-26', kind: 'Added', text: 'Three more independent consultants in the directory: ALR InSight, Midwest Chemical Safety and Denehurst Chemical Safety.', href: '/directory/independent-consultants/' },
  { date: '2026-12-26', kind: 'Corrected', text: 'The cards of AidPro, Alchemy Compliance and Petra Laacks did not name some of their services, although their websites do.', href: '/directory/independent-consultants/' },
  { date: '2026-12-25', kind: 'Added', text: 'A page of independent consultants: people who work alone and small practices run by their owners, each with the page of its website that shows it.', href: '/directory/independent-consultants/' },
  { date: '2026-12-25', kind: 'Changed', text: 'Rules for customer requests: small practices in which the owner does the work can take requests too, and the contact details of a customer go to one person, the consultant the customer chooses.', href: '/request-rules/' },
  { date: '2026-12-25', kind: 'Added', text: 'Rules for customer requests: who receives a request, what happens at each step, who pays and who sees which data.', href: '/request-rules/' },
  { date: '2026-12-25', kind: 'Corrected', text: 'Terms of Service: the site is run by SIA Basis Assets, Riga. The page named only GHS Pictograms.', href: '/terms/' },
  { date: '2026-12-25', kind: 'Added', text: 'A form for companies that need a data sheet, a classification, a translation or a label: describe the work once, get up to three offers from independent consultants.', href: '/find-a-consultant/' },
  { date: '2026-12-25', kind: 'Corrected', text: 'Privacy policy: our mailbox provider, Zoho Mail, was missing from the list of service providers. Messages sent through a form now also reach us by e-mail.', href: '/privacy/' },
  { date: '2026-12-24', kind: 'Corrected', text: 'Privacy policy: our database is hosted in Zurich, Switzerland. The page said European Union.', href: '/privacy/' },
  { date: '2026-12-24', kind: 'Added', text: 'A page for independent consultants, with the tools in the order of the work and a form for a free profile.', href: '/for-consultants/' },
  { date: '2026-12-24', kind: 'Added', text: 'A badge with ready-to-paste code on every live card of the directory.', href: '/directory/' },
  { date: '2026-12-24', kind: 'Added', text: 'Import rules of the EU, Great Britain, Türkiye, South Korea, Canada, Japan, Australia, the United States and China, side by side.', href: '/directory/import/' },
  { date: '2026-12-24', kind: 'Corrected', text: 'South Korea: the GHS revision, the number of the ministry notice and the K-REACH registration deadlines were wrong in our compliance texts.', href: '/compliance/un-ghs/un-ghs-implementation-by-country/' },
  { date: '2026-12-24', kind: 'Corrected', text: 'OSHA: a new hazard has to be added to a safety data sheet within three months and to a label within six. We had written six months for both.', href: '/compliance/sds/' },
  { date: '2026-12-24', kind: 'Corrected', text: 'The numbers of tools, statements, hazard categories and substances differed from page to page. They now come from one source and are checked in every build.' },
  { date: '2026-12-23', kind: 'Corrected', text: 'An Only Representative takes over duties under REACH, not under CLP. Our text had said both.', href: '/compliance/sds/' },
  { date: '2026-12-23', kind: 'Changed', text: 'Substance search finds formulas, synonyms, EC numbers and index numbers, and shows exact matches first.', href: '/substances/' },
  { date: '2026-12-06', kind: 'Added', text: 'Directory pages by industry, with the rules of each industry and their sources.', href: '/directory/industries/' },
  { date: '2026-12-06', kind: 'Added', text: 'A market map that shows which providers serve which industry.', href: '/directory/map/' },
  { date: '2026-12-06', kind: 'Added', text: 'A comparison list for directory listings, with a link you can send. No account needed.', href: '/directory/compare/' },
]
