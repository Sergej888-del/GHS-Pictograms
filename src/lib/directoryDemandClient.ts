/**
 * src/lib/directoryDemandClient.ts - tells the site what a visitor looks for in the directory (s149).
 *
 * Two callers: the filters of a listing page (directoryFilterClient.ts) and the comparison page
 * (directoryCompareClient.ts). What is stored and what is not: functions/api/directory-signal.ts and /privacy/.
 *
 * ⚠ No imports: this file goes to the browser together with the two scripts that call it.
 * ⚠ Statistics never break the page: every failure here is swallowed.
 */
export interface DemandSignal {
  kind: 'filter' | 'compare'
  filters?: Record<string, string>
  entries?: string[]
  q?: string
  n?: number
}

const ENDPOINT = '/api/directory-signal'
const sent = new Set<string>()

export function sendDemand(signal: DemandSignal): void {
  try {
    // A browser driven by a program is not a visitor looking for a vendor.
    if ((navigator as Navigator & { webdriver?: boolean }).webdriver) return
    const body = JSON.stringify({ ...signal, page: window.location.pathname })
    if (sent.has(body)) return
    sent.add(body)
    const queued = typeof navigator.sendBeacon === 'function' && navigator.sendBeacon(ENDPOINT, body)
    if (!queued && typeof fetch === 'function') {
      void fetch(ENDPOINT, { method: 'POST', body, keepalive: true, headers: { 'Content-Type': 'text/plain' } }).catch(() => {})
    }
  } catch { /* statistics never break the page */ }
}

/**
 * Sends a state once the visitor has settled on it: `wait` ms after the last change, or when the page is left.
 * `read` returns the state at that moment, or null when there is nothing worth sending.
 */
export function settledSender(read: () => DemandSignal | null, wait = 4000): () => void {
  let timer = 0
  const flush = () => {
    window.clearTimeout(timer)
    timer = 0
    const signal = read()
    if (signal) sendDemand(signal)
  }
  window.addEventListener('pagehide', () => { if (timer) flush() })
  return () => {
    window.clearTimeout(timer)
    timer = window.setTimeout(flush, wait)
  }
}
