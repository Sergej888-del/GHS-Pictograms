// src/lib/reportRelease.ts - the release moment of issue 01 of the GHS Compliance Market Report (s147).
// One place for the date. The countdown on the site reads it: the plate in the hero of the home page
// (ReportCountdownPlate.astro) and the bars under the header and at the bottom of the screen (ReportCountdown.astro).
// The moment is 26 January 2027, 09:00 in Riga (EET, UTC+2), written here in UTC.
// No database access here, so scripts and tests can import it without Supabase env.

export const REPORT_RELEASE_ISO = '2027-01-26T07:00:00Z'

const when = new Date(REPORT_RELEASE_ISO)
const part = (options: Intl.DateTimeFormatOptions): string =>
  new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Riga', ...options }).format(when)

/** The release date as printed next to the countdown, in Riga time. */
export const REPORT_RELEASE = {
  iso: REPORT_RELEASE_ISO,
  day: part({ day: 'numeric' }),
  monthShort: part({ month: 'short' }),
  year: part({ year: 'numeric' }),
  dayMonth: part({ day: 'numeric', month: 'long' }),
  long: part({ day: 'numeric', month: 'long', year: 'numeric' }),
} as const

/** The page the countdown leads to: the home page of the report, with the sign-up form. */
export const REPORT_HOME_PATH = '/reports/'
