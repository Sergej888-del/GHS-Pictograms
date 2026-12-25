// src/lib/directoryIndependents.ts (s140): who stands on /directory/independent-consultants/ and why.
//
// The rule: the provider's own website introduces the person who does the work - one consultant, or the owners of a small
// practice. Nothing else counts: not our guess, not the legal form in a register, not the size of a company elsewhere.
//   says     - our words for what the website shows; printed on the page. No names of people here.
//   source   - the page where it can be seen; printed as a link.
//   evidence - a line of that page, for the next check by hand; not printed.
//   checked  - the day a person read the page in a browser.
// ⛔ A provider is taken off when its website no longer shows it. A new one needs a live card in the directory first.
// ⛔ The mark «Takes requests» comes from the database (rfq_opt_in), never from this list: the consultant has to ask for it.
import type { DirectoryEntry } from './directoryModel'

export const INDEPENDENTS_HREF = '/directory/independent-consultants/'

export interface Independent { id: number; slug: string; says: string; source: string; evidence: string; checked: string }

export const INDEPENDENTS: readonly Independent[] = [
  { id: 64, slug: 'alchemy-compliance', checked: '2026-12-25', source: 'https://alchemycompliance.co.uk/about-alchemy-compliance/',
    says: 'The About page introduces the director, who provides the consultancy services.', evidence: 'As well as providing consultancy services' },
  { id: 175, slug: 'aidpro', checked: '2026-12-25', source: 'https://aidpro.pl/o-mnie/',
    says: 'The About page is written in the first person by the chemist who does the work.', evidence: 'Moja praca obejmuje szeroki zakres działań, w tym tworzenie kart charakterystyki' },
  { id: 204, slug: 'hse-data', checked: '2026-12-25', source: 'https://www.hse-data.com/en/the-hazardous-substances-office-for-your-safety/our-profile/',
    says: 'The profile page says that the office is one person.', evidence: 'I moved there with HSE DATA in April 2023' },
  { id: 213, slug: 'gefahrgutberatung-herber', checked: '2026-12-25', source: 'https://gefahrgut-herber.de/',
    says: 'The home page introduces the owner as the contact for every subject.', evidence: 'stehe Dir als Ansprechpartner für alle Themen zur Verfügung' },
  { id: 215, slug: 'chemical-compliance-laacks', checked: '2026-12-25', source: 'https://www.pl-chemical-compliance.de/en/uber-mich-en/',
    says: 'The website has a page “About me” with the experience of one consultant.', evidence: 'Why you should contact me' },
  { id: 220, slug: 'renfrey-regulatory', checked: '2026-12-25', source: 'https://rrandcc.com/profile/',
    says: 'The website shows the professional profile of one consultant.', evidence: 'She is a member of the Royal Society of Chemistry (RSC)' },
  { id: 258, slug: 'quimi-reach', checked: '2026-12-25', source: 'https://quimi-reach.com/',
    says: 'The home page says that one single person is in charge.', evidence: 'Una única persona al frente y una visión global' },
  { id: 281, slug: 'konsiglio', checked: '2026-12-25', source: 'https://konsiglio.pl/o-nas/',
    says: 'The About page describes a small company of two founders, with a few people who help them.', evidence: 'Jesteśmy małą firmą' },
  { id: 314, slug: 'pienkowski-consulting-reach-and-clp-advice', checked: '2026-12-25', source: 'https://pienkowski-consulting.pl/o-nas/',
    says: 'The About page introduces the founder as the adviser for CLP and dangerous goods, and a lawyer.', evidence: 'Doradca ADR/IMDG/CLP' },
  { id: 321, slug: 'caroline-raine-chemical-consultancy', checked: '2026-12-25', source: 'https://carolinerainechemicalconsultancy.com/about/',
    says: 'The About page introduces one consultant.', evidence: 'Her knowledge and expertise is wide ranging, covering both supply and transport legislation' },
  { id: 396, slug: 'savetnik-za-hemikalije-rs', checked: '2026-12-25', source: 'https://savetnikhemikalije.rs/index.html',
    says: 'The website names one chemicals adviser.', evidence: 'uverenje o položenom ispitu' },
  { id: 398, slug: 'chemply', checked: '2026-12-25', source: 'https://www.chemply.co/about',
    says: 'The About page introduces the founder, who leads the compliance work.', evidence: 'leads Chemply' },
  { id: 399, slug: 'alr-insight', checked: '2026-12-25', source: 'https://www.alrinsight.com/about-me',
    says: 'The page “About me” is written in the first person by the consultant who started the company.', evidence: 'I take a hands-on, detail-oriented approach with every client' },
  { id: 400, slug: 'midwest-chemical-safety', checked: '2026-12-25', source: 'https://midwestchemsafety.com/',
    says: 'The home page introduces the founder, who is also named as the owner on the site.', evidence: 'Meet The Founder' },
  { id: 401, slug: 'denehurst-chemical-safety', checked: '2026-12-25', source: 'https://www.denehurst.co.uk/denehurst-chemical-safety-ltd-home/about-denehurst-profiles/',
    says: 'The About page introduces the founder, who works as a consultant and trainer.', evidence: 'is a consultant and trainer for the REACHReady helpdesk' },
]

export const independentOf = (id: number): Independent | undefined => INDEPENDENTS.find((x) => x.id === id)

/** The rows of the page: live cards only. A slug that does not fit its id is a mistake in the list and stops the build. */
export function independentEntries<T extends Pick<DirectoryEntry, 'id' | 'slug' | 'state'>>(entries: readonly T[]): T[] {
  return INDEPENDENTS.flatMap((x) => {
    const e = entries.find((row) => row.id === x.id)
    if (!e) return []
    if (e.slug !== x.slug) throw new Error(`directoryIndependents: #${x.id} is «${e.slug}» in the database, the list says «${x.slug}»`)
    return e.state === 'live' ? [e] : []
  })
}
