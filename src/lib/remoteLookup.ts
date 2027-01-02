/**
 * What the snapshot of the reference cannot answer is asked from the server — only after a local search found nothing
 * (session 150).
 *
 * The miss log 09–12.2026 had searches for substances that are in Annex VI and were still not found:
 *   • «11099-02-8» — nickel oxide, the second of the three CAS numbers of the group entry 028-003-00-2. The snapshot
 *     row keeps the cell cut at 20 characters («1313-99-1[1]11099-02»); the whole cell is in the database only;
 *   • «méthanol», «2-naftol», «olej napędowy», «acide chlorhydrique» — names of the other language versions of
 *     Annex VI. There are about 120 000 of them; loading them into every visitor's browser is not an option.
 *
 * Both are answered by `/api/classify/lookup?brief=1` (SQL 173). The call is made for a query that found nothing
 * locally, after a pause, once per query and page — about as often as a row goes to the miss log. A visitor who only
 * opens a page makes no call, so the rule of session 90 (the reference is static, the database is not asked per
 * visitor) stands.
 *
 * ⚠ The answer names entries by index number; the island shows ITS OWN rows for them. For an entry that is not in the
 * snapshot (no CAS number) the same Annex VI entry in another form is shown; when there is none either, nothing is.
 */
import { useEffect, useState } from 'react'
import { CAS_SHAPE, dashlessCas, fuzzyAllowed, identifierTokens, isWaterQuery, pictogramQuery } from './searchQuery'

export type RemoteMatch = { by: 'cas_member' } | { by: 'name'; lang: string; text: string } | null

export type RemoteCandidate = {
  indexNumber: string
  name: string
  casPrimary: string | null
  matched?: RemoteMatch
}

export type RemoteLookup = {
  /** idle: nothing was asked for this query; pending: the answer is on its way; done: `candidates` is the answer. */
  status: 'idle' | 'pending' | 'done'
  candidates: RemoteCandidate[]
}

const IDLE: RemoteLookup = { status: 'idle', candidates: [] }
const PENDING: RemoteLookup = { status: 'pending', candidates: [] }

/** The pause before the call: the person is still typing. */
const REMOTE_QUIET_MS = 700

/** One answer per query for the life of the page; a failed call is not remembered. */
const answers = new Map<string, RemoteCandidate[]>()

/**
 * Is there anything the server may know that the snapshot does not? A CAS number (alone or inside a paste) may be a
 * later number of a group entry; text may be a name in another language. An EC or index number, a pictogram code,
 * water and an unfinished number are answered locally or not at all.
 */
export function remoteWorthAsking(normalized: string): boolean {
  const q = normalized.trim()
  if (q.length < 3 || q.length > 120) return false
  if (isWaterQuery(q) || pictogramQuery(q)) return false
  if (CAS_SHAPE.test(q) || dashlessCas(q)) return true
  if (identifierTokens(q).some((t) => t.kind === 'cas')) return true
  return fuzzyAllowed(q) && /\p{L}{3}/u.test(q)
}

async function ask(q: string, signal: AbortSignal): Promise<RemoteCandidate[] | null> {
  try {
    const res = await fetch(`/api/classify/lookup?brief=1&q=${encodeURIComponent(q)}`, { signal })
    if (!res.ok) return null
    const data = (await res.json()) as { ok?: boolean; candidates?: RemoteCandidate[] }
    return data.ok ? (data.candidates ?? []) : null
  } catch {
    return null
  }
}

/**
 * The server's answer for a query the island could not answer itself. `enabled` is the island's own condition:
 * the reference is loaded, the search box (and nothing else) narrows the list, and the local search found nothing.
 * A failed call ends as «done, nothing found»: the island then says what it said before this file existed.
 */
export function useRemoteLookup(normalized: string, enabled: boolean): RemoteLookup {
  const q = normalized.trim()
  const wanted = enabled && remoteWorthAsking(q)
  const [state, setState] = useState<{ q: string; candidates: RemoteCandidate[] } | null>(null)

  useEffect(() => {
    if (!wanted || answers.has(q)) return
    const ctl = new AbortController()
    const timer = window.setTimeout(async () => {
      const got = await ask(q, ctl.signal)
      if (ctl.signal.aborted) return
      if (got) answers.set(q, got)
      setState({ q, candidates: got ?? [] })
    }, REMOTE_QUIET_MS)
    return () => { window.clearTimeout(timer); ctl.abort() }
  }, [q, wanted])

  if (!wanted) return IDLE
  const known = answers.get(q) ?? (state && state.q === q ? state.candidates : null)
  return known ? { status: 'done', candidates: known } : PENDING
}

/** The same question outside a render: the P-statement selector asks when the form is sent, not while typing. */
export async function askRemote(normalized: string): Promise<RemoteCandidate[]> {
  const q = normalized.trim()
  if (!remoteWorthAsking(q)) return []
  const known = answers.get(q)
  if (known) return known
  const got = await ask(q, new AbortController().signal)
  if (got) answers.set(q, got)
  return got ?? []
}

/** The island's rows for the entries the server named, in the server's order. */
export function rowsForCandidates<T extends { index_number?: string | null }>(rows: readonly T[], candidates: readonly RemoteCandidate[]): T[] {
  if (!candidates.length) return []
  const byIndex = new Map<string, T[]>()
  for (const r of rows) {
    const k = (r.index_number ?? '').trim().toUpperCase()
    if (!k) continue
    const list = byIndex.get(k)
    if (list) list.push(r)
    else byIndex.set(k, [r])
  }
  const out: T[] = []
  for (const c of candidates) {
    const index = c.indexNumber.trim().toUpperCase()
    let own = byIndex.get(index)
    // An entry without a CAS number («hydrochloric acid … %», 017-002-01-X) is not in the snapshot; the same Annex VI
    // entry in another form (017-002-00-2, hydrogen chloride) is. The rule of exactHits() for index numbers (s130).
    if (!own) own = rows.filter((r) => (r.index_number ?? '').trim().toUpperCase().startsWith(index.slice(0, 8)))
    for (const r of own) if (!out.includes(r)) out.push(r)
  }
  return out
}

const LANGUAGE: Record<string, string> = {
  BG: 'Bulgarian', CS: 'Czech', DA: 'Danish', DE: 'German', EL: 'Greek', ES: 'Spanish', ET: 'Estonian', FI: 'Finnish',
  FR: 'French', HR: 'Croatian', HU: 'Hungarian', IT: 'Italian', LT: 'Lithuanian', LV: 'Latvian', MT: 'Maltese',
  NL: 'Dutch', PL: 'Polish', PT: 'Portuguese', RO: 'Romanian', SK: 'Slovak', SL: 'Slovenian', SV: 'Swedish',
}

/**
 * One sentence that says why these rows are shown although their English names do not contain what was typed.
 * Without it «méthanol» → «Methanol» explains itself, but «11099-02-8» → «nickel monoxide … 1313-99-1» looks like a
 * mistake. Null when the server found nothing or the rows are ordinary hits.
 */
export function remoteNote(candidates: readonly RemoteCandidate[]): string | null {
  const m = candidates.find((c) => c.matched)?.matched
  if (!m) return null
  if (m.by === 'cas_member') return 'Annex VI lists this CAS number in a group entry, together with the other forms of the substance.'
  const lang = LANGUAGE[m.lang.trim().toUpperCase()]
  return lang
    ? `«${m.text}» is how the ${lang} version of Annex VI names this entry.`
    : `«${m.text}» is a name of this entry in another language version of Annex VI.`
}
