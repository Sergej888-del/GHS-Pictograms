// src/lib/serviceRequest.ts (s140): the fields of a customer request (/find-a-consultant/), in one place.
//
// Read by the form (src/components/ServiceRequestForm.tsx) and by the function that stores it
// (functions/api/service-request.ts), so that both check the same things and say the same words.
// ⚠ The codes are also CHECK constraints of public.service_requests (scripts/sql/155-service-requests.sql):
//   a new code needs an ALTER TABLE first, otherwise the database refuses the request.
export interface Option { code: string; label: string }

export const SERVICES: readonly Option[] = [
  { code: 'sds_new', label: 'A new safety data sheet' },
  { code: 'sds_update', label: 'An update of a safety data sheet' },
  { code: 'sds_review', label: 'A check of a safety data sheet' },
  { code: 'sds_translation', label: 'A translation of a safety data sheet' },
  { code: 'classification', label: 'Classification of a mixture' },
  { code: 'label', label: 'A label' },
  { code: 'pcn_ufi', label: 'Poison centre notification (PCN) and UFI' },
]
export const MARKETS: readonly Option[] = [
  { code: 'eu', label: 'European Union' },
  { code: 'gb', label: 'Great Britain' },
  { code: 'us', label: 'United States' },
  { code: 'ca', label: 'Canada' },
  { code: 'tr', label: 'Türkiye' },
  { code: 'cn', label: 'China' },
  { code: 'au', label: 'Australia' },
  { code: 'other', label: 'Another market' },
]
export const PRODUCTS: readonly Option[] = [
  { code: '1', label: '1' },
  { code: '2_5', label: '2 to 5' },
  { code: '6_20', label: '6 to 20' },
  { code: '21_100', label: '21 to 100' },
  { code: 'over_100', label: 'More than 100' },
]
export const PRODUCT_TYPES: readonly Option[] = [
  { code: 'candles_fragrance', label: 'Candles and home fragrance' },
  { code: 'cleaning', label: 'Cleaning and household products' },
  { code: 'paints_adhesives', label: 'Paints, coatings and adhesives' },
  { code: 'industrial', label: 'Industrial chemicals' },
  { code: 'other', label: 'Something else' },
]
export const DEADLINES: readonly Option[] = [
  { code: '3_days', label: 'Within 3 days' },
  { code: '5_days', label: 'Within 5 working days' },
  { code: '10_days', label: 'Within 10 working days' },
  { code: 'flexible', label: 'No fixed date' },
]
export const ROLES: readonly Option[] = [
  { code: 'manufacturer', label: 'We make the product' },
  { code: 'importer', label: 'We import the product' },
  { code: 'reseller', label: 'We resell the product' },
  { code: 'other', label: 'Something else' },
]
export const COMPOSITIONS: readonly Option[] = [
  { code: 'full', label: 'Yes, in full' },
  { code: 'partial', label: 'Only in part' },
  { code: 'none', label: 'No' },
]

/** Where the consultant may work (scripts/sql/156-consultant-profiles.sql). */
export const AREAS: readonly Option[] = [
  { code: 'any', label: 'Anywhere' },
  { code: 'eea', label: 'In the EU, Iceland, Liechtenstein or Norway' },
  { code: 'same_country', label: 'In our own country' },
]

export const labelOf = (list: readonly Option[], code: string): string => list.find((x) => x.code === code)?.label ?? code

export const MAX = { languages: 200, description: 1000, name: 80, company: 120, country: 60, email: 254 } as const
export const MIN_DESCRIPTION = 20

/** What goes to submit_service_request(p, …). `consent` = the contact details may go to the consultant the customer chooses. */
export interface ServiceRequest {
  services: string[]
  markets: string[]
  languages: string
  products: string
  product_type: string
  deadline: string
  customer_role: string
  composition: string
  consultant_area: string
  description: string
  name: string
  company: string
  country: string
  email: string
  consent: boolean
  share_outside: boolean
}

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/
/** An address or a link in a text that consultants read before the customer has chosen one of them. */
const CONTACT_RE = /[^\s@]+@[^\s@]+\.[^\s@]+|https?:\/\/|\bwww\./i

const text = (v: unknown, max: number): string => (typeof v === 'string' ? v.trim().slice(0, max + 1) : '')
const codes = (v: unknown, list: readonly Option[]): string[] =>
  Array.isArray(v) ? list.map((x) => x.code).filter((c) => v.includes(c)) : []

/** The company name inside the description, whatever the case and the spaces. Short names would match ordinary words. */
function namesCompany(description: string, company: string): boolean {
  const flat = (s: string) => s.toLowerCase().replace(/\s+/g, ' ')
  return company.length >= 4 && flat(description).includes(flat(company))
}

/** Reads anything, returns a clean request or one sentence for the person who fills in the form. */
export function readServiceRequest(raw: unknown): { value: ServiceRequest; error: null } | { value: null; error: string } {
  const no = (error: string) => ({ value: null, error })
  if (!raw || typeof raw !== 'object') return no('The form could not be read. Please reload the page.')
  const r = raw as Record<string, unknown>
  const one = (key: string, list: readonly Option[]) => list.find((x) => x.code === r[key])?.code ?? ''
  const value: ServiceRequest = {
    services: codes(r.services, SERVICES),
    markets: codes(r.markets, MARKETS),
    languages: text(r.languages, MAX.languages),
    products: one('products', PRODUCTS),
    product_type: one('product_type', PRODUCT_TYPES),
    deadline: one('deadline', DEADLINES),
    customer_role: one('customer_role', ROLES),
    composition: one('composition', COMPOSITIONS),
    consultant_area: one('consultant_area', AREAS) || 'any',
    description: text(r.description, MAX.description),
    name: text(r.name, MAX.name),
    company: text(r.company, MAX.company),
    country: text(r.country, MAX.country),
    email: text(r.email, MAX.email).toLowerCase(),
    consent: r.consent === true,
    share_outside: r.share_outside === true,
  }
  if (value.services.length === 0) return no('Please choose what you need.')
  if (value.markets.length === 0) return no('Please choose at least one market.')
  if (!value.products) return no('Please choose the number of products.')
  if (!value.product_type) return no('Please choose the kind of product.')
  if (!value.deadline) return no('Please choose a deadline.')
  if (!value.customer_role) return no('Please tell us what your company does with the product.')
  if (!value.composition) return no('Please tell us whether you have the composition.')
  if (value.languages.length > MAX.languages) return no(`Please shorten the languages to ${MAX.languages} characters.`)
  if (value.description.length < MIN_DESCRIPTION) return no('Please describe the work in one or two sentences.')
  if (value.description.length > MAX.description) return no(`Please shorten the description to ${MAX.description} characters.`)
  if (value.name.length < 2 || value.name.length > MAX.name) return no('Please enter your name.')
  if (value.company.length < 2 || value.company.length > MAX.company) return no('Please enter your company.')
  if (value.country.length < 2 || value.country.length > MAX.country) return no('Please enter your country.')
  if (!EMAIL_RE.test(value.email) || value.email.length > MAX.email) return no('Please enter an e-mail address we can reply to.')
  if (CONTACT_RE.test(value.description) || CONTACT_RE.test(value.languages)) {
    return no('Please take e-mail addresses and links out of the description. Consultants read it before you choose one of them.')
  }
  if (namesCompany(value.description, value.company)) {
    return no('Your description names your company. Please leave the name out: consultants read the description before you choose one of them.')
  }
  if (!value.consent) return no('Please confirm that we may pass on your contact details to the consultant you choose.')
  return { value, error: null }
}

export const REQUEST_HREF = '/find-a-consultant/'
/** A link to the form with some boxes already ticked. After «#» on purpose: search engines see one address, not many. */
export const requestHref = (...preselect: string[]): string =>
  `${REQUEST_HREF}#request${preselect.length > 0 ? `=${preselect.join(',')}` : ''}`
