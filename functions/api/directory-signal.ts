// functions/api/directory-signal.ts - what visitors look for in the directory (s149, scripts/sql/172-*).
//
// WHY. The directory recorded one thing, the click to a vendor. The filters a visitor set, the words typed into the
// search box and the listings put side by side left no trace. That is the demand side of the market.
//
// CALLED FROM. src/lib/directoryDemandClient.ts: the filters of a listing page (directoryFilterClient.ts) and the
// comparison page (directoryCompareClient.ts) send a beacon here once the visitor has settled on a state.
//
// WHAT IS STORED, AND WHAT IS NOT. The same bargain as functions/api/directory-click.ts and the same words in
// /privacy/: no IP address, nothing on the device, a visitor key that changes every day, the country and the network
// number that Cloudflare reports. An e-mail address typed into the search box is dropped here and again in the RPC.
// ⚠ The key is built by the same formula as in directory-click.ts ON PURPOSE: a search and a click of the same
//   visitor on the same day can be read together. Change one, change the other.
//
// No Turnstile, for the reason given in directory-click.ts: a beacon cannot wait for a token. Protection: origin,
// bot user agents, a limit per IP (bucket `dirsignal`), and inside the RPC 60 rows per key per day and one row per
// repeated state.
//
// ⛔ The service key lives in ./classify/_shared and reaches this file only through rpc().

import type { EventContext } from '@cloudflare/workers-types';
import { type Env, clientIp, fail, json, rateLimit, rpc } from './classify/_shared';

const SLUG_RE = /^[a-z0-9][a-z0-9-]{0,99}$/;
const VALUE_RE = /^[A-Za-z0-9:@_.+-]{1,40}$/;
// The filters a listing page has (directoryFilterClient.ts) and `source`: where the state came from.
const FILTER_KEYS = ['juris', 'geo', 'ops', 'tier', 'section', 'svc', 'regime', 'named', 'source'] as const;
const BOT_UA = /bot|crawl|spider|slurp|headless|lighthouse|preview|fetch|python|curl|wget|httpclient|phantom|puppeteer|playwright|selenium/i;
const ALLOWED_ORIGIN = 'https://ghspictograms.com';

interface Signal {
  kind: 'filter' | 'compare';
  page: string;
  entries: string[] | null;
  filters: Record<string, string>;
  query: string | null;
  results: number | null;
}

function parse(raw: unknown): Signal | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const kind = r.kind === 'filter' || r.kind === 'compare' ? r.kind : null;
  const page = typeof r.page === 'string' ? r.page.slice(0, 200) : '';
  if (!kind || !page.startsWith('/directory/')) return null;

  const filters: Record<string, string> = {};
  const given = r.filters && typeof r.filters === 'object' ? (r.filters as Record<string, unknown>) : {};
  for (const key of FILTER_KEYS) {
    const value = given[key];
    if (typeof value === 'string' && VALUE_RE.test(value)) filters[key] = value;
  }

  let entries: string[] | null = null;
  if (kind === 'compare') {
    const list = Array.isArray(r.entries) ? r.entries : [];
    entries = [...new Set(list.filter((s): s is string => typeof s === 'string' && SLUG_RE.test(s)))].slice(0, 12);
    if (entries.length < 2) return null;
  }

  const text = typeof r.q === 'string' ? r.q.replace(/\s+/g, ' ').trim().slice(0, 120) : '';
  // An e-mail address typed into a search box is not a search. It is not stored.
  const query = kind === 'filter' && text.length >= 2 && !text.includes('@') ? text : null;
  if (kind === 'filter' && !query && !Object.keys(filters).some((k) => k !== 'source')) return null;

  const n = typeof r.n === 'number' && Number.isInteger(r.n) && r.n >= 0 && r.n <= 2000 ? r.n : null;
  return { kind, page, entries, filters, query, results: n };
}

/** The daily key of a visitor. ⚠ Same formula as in directory-click.ts, on purpose: see the head of this file. */
async function dailyVisitorKey(ip: string, ua: string, secret: string): Promise<string> {
  const day = new Date().toISOString().slice(0, 10);
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${day}|${ip}|${ua}|${secret}`));
  const h = [...new Uint8Array(buf)].slice(0, 16).map((b) => b.toString(16).padStart(2, '0')).join('');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20, 32)}`;
}

export async function onRequestPost(
  context: EventContext<Env, string, Record<string, unknown>>,
): Promise<Response> {
  const { request, env } = context;

  const origin = request.headers.get('Origin');
  if (origin && origin !== ALLOWED_ORIGIN) return fail(403, 'ORIGIN', 'Not counted.');

  const ua = request.headers.get('User-Agent') ?? '';
  if (!ua || BOT_UA.test(ua)) return json({ ok: true, counted: false, reason: 'bot' });

  let raw: unknown;
  try {
    // sendBeacon sends text/plain: read the text and parse it here.
    raw = JSON.parse(await request.text());
  } catch {
    return fail(400, 'BAD_JSON', 'The request body is not valid JSON.');
  }
  const signal = parse(raw);
  if (!signal) return fail(400, 'BAD_INPUT', 'The signal could not be read.');

  let rate;
  try {
    rate = await rateLimit(env, request, 'dirsignal');
  } catch {
    return fail(503, 'RATE_LIMIT_UNAVAILABLE', 'Not counted.');
  }
  if (!rate.allowed) return json({ ok: true, counted: false, reason: 'rate_limited' });

  const cf = (request as unknown as { cf?: { country?: string; asn?: number } }).cf;
  const visitor = await dailyVisitorKey(clientIp(request), ua, env.SUPABASE_SERVICE_ROLE_KEY);

  try {
    const result = await rpc(env, 'record_directory_demand', {
      p_kind: signal.kind,
      p_page: signal.page,
      p_entries: signal.entries,
      p_filters: signal.filters,
      p_query: signal.query,
      p_results: signal.results,
      p_visitor: visitor,
      p_country: typeof cf?.country === 'string' ? cf.country : null,
      p_asn: typeof cf?.asn === 'number' ? cf.asn : null,
    });
    return json({ ok: true, result });
  } catch {
    return fail(502, 'DB', 'Not counted.');
  }
}
