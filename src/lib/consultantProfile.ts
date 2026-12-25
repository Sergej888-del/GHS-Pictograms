// src/lib/consultantProfile.ts (s140): the profile that an independent consultant fills in, in one place.
//
// Read by the form and the personal page (src/components/ConsultantProfileForm.tsx, MyConsultantProfile.tsx), by the function
// that stores it (functions/api/consultant-profile.ts) and by the card (src/components/ConsultantCard.tsx).
// ⚠ The codes are also CHECK constraints of public.consultant_profiles (scripts/sql/156-consultant-profiles.sql).
import type { Option } from './serviceRequest'

export const PROFILE_HREF = '/for-consultants/profile/'
export const MY_PROFILE_HREF = '/for-consultants/my-profile/'
/** An unconfirmed profile is deleted after this time (submit_consultant_profile). */
export const UNCONFIRMED_DAYS = '7 days'
export const CASE_ATTEMPTS = 3

export const PRACTICE: readonly Option[] = [
  { code: 'alone', label: 'I work alone' },
  { code: 'small', label: 'I own a small practice and do the work myself' },
]
export const WORK: readonly Option[] = [
  { code: 'sds_writing', label: 'Writing safety data sheets' },
  { code: 'sds_review', label: 'Checking safety data sheets' },
  { code: 'sds_translation', label: 'Translation of safety data sheets' },
  { code: 'classification', label: 'Classification of mixtures' },
  { code: 'label', label: 'Labels' },
  { code: 'pcn_ufi', label: 'Poison centre notification and UFI' },
  { code: 'registration', label: 'Registration of substances' },
  { code: 'transport', label: 'Transport of dangerous goods' },
  { code: 'training', label: 'Training' },
]
/** The same codes as the markets of a customer request, and India. */
export const RULE_SETS: readonly Option[] = [
  { code: 'eu', label: 'EU CLP' },
  { code: 'gb', label: 'GB CLP' },
  { code: 'us', label: 'US HazCom' },
  { code: 'ca', label: 'Canada WHMIS' },
  { code: 'tr', label: 'Türkiye' },
  { code: 'cn', label: 'China' },
  { code: 'au', label: 'Australia' },
  { code: 'in', label: 'India' },
  { code: 'other', label: 'Another market' },
]
/** Work that needs the classification of a mixture: here the practice case makes sense. For the rest we check by hand. */
const CASE_WORK = ['sds_writing', 'sds_review', 'classification', 'label', 'pcn_ufi']
export const needsCase = (services: readonly string[]): boolean => services.some((s) => CASE_WORK.includes(s))

export const LIMIT = { name: 60, country: 60, email: 254, link: 200, languages: 120, price: 60, turnaround: 60 } as const

/** The facts of a card, as stored. */
export interface ProfileFacts {
  name: string
  country: string
  practice: string
  link: string
  services: string[]
  markets: string[]
  languages: string
  since_year: number | null
  price: string
  turnaround: string
  proofs: string[]
  wants_requests: boolean
}
export interface ProfileInput extends ProfileFacts { email: string; consent: boolean }

/** A published card: the row of consultant_profiles. */
export interface ConsultantCardData extends Omit<ProfileFacts, 'price' | 'turnaround'> {
  id: number
  price: string | null
  turnaround: string | null
  confirmed_on: string
  link_checked_on: string | null
  check_kind: 'case' | 'by_hand' | null
  check_on: string | null
}
/** «Takes requests»: the consultant has asked for them, and there was a check of the work. */
export const takesRequests = (c: Pick<ConsultantCardData, 'wants_requests' | 'check_on' | 'link_checked_on'>): boolean =>
  c.wants_requests && c.check_on !== null && c.link_checked_on !== null

/** What the build and check:dist read of a published card. */
export const CARD_COLS =
  'id, name, country, practice, link, services, markets, languages, since_year, price, turnaround, proofs, wants_requests, confirmed_on, link_checked_on, check_kind, check_on'
export const CARD_ORDER_NOTE = 'Consultants who take requests stand first, then the card that was confirmed last. Nobody can buy a place.'
/** The order that the note above describes; inside one date by name. */
export const orderCards = (list: ConsultantCardData[]): ConsultantCardData[] =>
  [...list].sort((a, b) =>
    Number(takesRequests(b)) - Number(takesRequests(a)) || b.confirmed_on.localeCompare(a.confirmed_on) || a.name.localeCompare(b.name) || a.id - b.id)

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/
const CONTACT_RE = /[^\s@]+@[^\s@]+\.[^\s@]+|https?:\/\/|\bwww\./i
/** «100» says nothing to a customer in another country: a sign or a three-letter code has to stand next to the number. */
const CURRENCY_RE = /\p{Sc}|(?:^|[^\p{L}])(?:eur|euros?|usd|dollars?|gbp|pounds?|chf|pln|inr|rs|rupees?|bdt|taka|pkr|cad|aud|try|cny|jpy|sek|nok|dkk|czk|huf|ron|aed|sgd|myr|zar|brl)(?!\p{L})/iu
/** Nine digits in a row, with spaces or dashes between them, are a telephone number. A price range is shorter. */
const PHONE_RE = /\d(?:[\s().-]*\d){8,}/
/** The site is in English: letters of the Latin script, digits, punctuation, currency signs. */
const LATIN_RE = /^[\p{Script=Latin}\p{Script=Common}\p{Script=Inherited}]*$/u
/** Job platforms forbid contact details and codes in a profile, and we do not lead people away from them. */
const PLATFORM_RE = /(^|\.)(upwork|fiverr|freelancer|guru|peopleperhour|malt)\.[a-z.]+$/i

const text = (v: unknown, max: number): string => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max + 1) : '')
const capital = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1)
const codes = (v: unknown, list: readonly Option[]): string[] =>
  Array.isArray(v) ? list.map((x) => x.code).filter((c) => v.includes(c)) : []

export function hostOf(link: string): string {
  try {
    return new URL(link).hostname.toLowerCase().replace(/^www\./, '')
  } catch {
    return ''
  }
}
/** The address as a person would write it: without «https://www.» and the last slash. */
export const shortLink = (link: string): string => link.replace(/^https:\/\/(www\.)?/i, '').replace(/\/$/, '')
/** «linkedin.com/in/name» → «https://linkedin.com/in/name»; anything that is not an address → ''. */
export function cleanLink(v: unknown): string {
  const s = text(v, LIMIT.link).replace(/^http:\/\//i, 'https://')
  if (!s || /\s/.test(s)) return ''
  const full = /^https:\/\//i.test(s) ? s : /^[a-z][a-z0-9+.-]*:/i.test(s) ? '' : `https://${s}`
  const host = hostOf(full)
  return /^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(host) && !full.includes('@') ? new URL(full).href : ''
}
/** The address belongs to the website that is named: then no code is needed on the page. */
export const ownsLink = (email: string, link: string): boolean => {
  const host = hostOf(link)
  return host !== '' && email.toLowerCase().split('@')[1] === host
}

/** Reads anything, returns clean facts or one sentence for the person who fills in the form. `withEmail`: the first time. */
export function readProfile(raw: unknown, withEmail: boolean): { value: ProfileInput; error: null } | { value: null; error: string } {
  const no = (error: string) => ({ value: null, error })
  if (!raw || typeof raw !== 'object') return no('The form could not be read. Please reload the page.')
  const r = raw as Record<string, unknown>
  const rawProofs = (Array.isArray(r.proofs) ? r.proofs : []).map((x) => text(x, LIMIT.link)).filter(Boolean).slice(0, 3)
  const year = text(typeof r.since_year === 'number' ? String(r.since_year) : r.since_year, 4)
  const value: ProfileInput = {
    name: text(r.name, LIMIT.name),
    country: text(r.country, LIMIT.country),
    practice: PRACTICE.find((x) => x.code === r.practice)?.code ?? '',
    email: text(r.email, LIMIT.email).toLowerCase(),
    link: cleanLink(r.link),
    services: codes(r.services, WORK),
    markets: codes(r.markets, RULE_SETS),
    languages: capital(text(r.languages, LIMIT.languages)),
    since_year: year ? Number(year) : null,
    price: text(r.price, LIMIT.price),
    turnaround: text(r.turnaround, LIMIT.turnaround),
    proofs: rawProofs.map(cleanLink),
    wants_requests: r.wants_requests === true,
    consent: r.consent === true,
  }
  if (value.name.length < 2 || value.name.length > LIMIT.name) return no('Please enter the name for the card.')
  if (value.country.length < 2 || value.country.length > LIMIT.country) return no('Please enter your country.')
  if (withEmail && (!EMAIL_RE.test(value.email) || value.email.length > LIMIT.email)) return no('Please enter an e-mail address we can write to.')
  if (!value.link) return no('Please enter the address of your website or public profile, for example linkedin.com/in/your-name.')
  if (PLATFORM_RE.test(hostOf(value.link)) || value.proofs.some((p) => PLATFORM_RE.test(hostOf(p)))) {
    return no('Please name your own website, LinkedIn or a professional register. We do not link to profiles on job platforms.')
  }
  if (!value.practice) return no('Please tell us whether you work alone.')
  if (value.services.length === 0) return no('Please choose at least one service.')
  if (value.markets.length === 0) return no('Please choose at least one set of rules.')
  if (value.languages.length < 2 || value.languages.length > LIMIT.languages) return no('Please enter the languages you write in.')
  if (value.since_year !== null && !(value.since_year >= 1960 && value.since_year <= new Date().getUTCFullYear())) {
    return no('Please enter the year as four digits, for example 2016.')
  }
  if (value.price.length > LIMIT.price || value.turnaround.length > LIMIT.turnaround) return no(`Please shorten the price and the time to ${LIMIT.price} characters.`)
  if (/\d/.test(value.price) && !CURRENCY_RE.test(value.price)) return no('Please add the currency to the price, for example 100 EUR.')
  if (value.proofs.some((p) => !p)) return no('One of the links to a certificate or publication is not a web address.')
  const free = [value.name, value.country, value.languages, value.price, value.turnaround]
  if (!free.every((s) => LATIN_RE.test(s))) return no('Please use Latin letters. The site is in English.')
  if (free.some((s) => CONTACT_RE.test(s) || PHONE_RE.test(s))) return no('Please leave e-mail addresses, telephone numbers and links out of the text fields.')
  if (withEmail && !value.consent) return no('Please confirm that we may publish your card.')
  return { value, error: null }
}
