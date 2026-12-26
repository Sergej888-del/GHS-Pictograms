// mcp/src/shared.ts
// What every tool of the MCP server needs: the database call, the daily cap and the closing lines of an answer.
//
// The database layer is the same one the site uses (functions/api/classify/_shared.ts): one RPC client, one parser of the
// request body, one place that puts Annex VI data on an ingredient. A second copy here would drift from the site.

import { rpc, type Env as SiteEnv } from '../../functions/api/classify/_shared.ts';

export interface Env extends SiteEnv {
  /** Calls per tool per day for the whole server. Default 2000. */
  MCP_DAILY_CAP?: string;
  /**
   * Where the two static snapshots are read from. Unset in production, where it is the site itself; a local run points it at
   * a file server, so that a measurement does not depend on the live site and a change can be tried before it is deployed.
   */
  SNAPSHOT_ORIGIN?: string;
  /** Token of the ChatGPT plugin portal, printed at /.well-known/openai-apps-challenge. Public by nature. */
  OPENAI_APPS_CHALLENGE?: string;
  /** Contents of google-connected-apps.json from the Google Connected Console. Public by nature. */
  GOOGLE_CONNECTED_APPS?: string;
}

/**
 * ⚠ Two tables of the site name three categories differently. The classifier keeps the codes of the UN GHS (eye irritation 2A
 * and 2B, «Lactation»), the statements of Annex IV the words of CLP (category 2, «Additional category»). On the site the two
 * tools hand over H codes and never meet; here a class goes from one tool straight into the other, and without this map
 * eye irritation came out with no precautionary statement at all (found on 26.12.2026).
 */
export function clpCategory(classCode: string, categoryCode: string): string {
  if (classCode === 'EYE_DAMAGE_IRRIT' && /^2[AB]$/i.test(categoryCode)) return '2';
  if (classCode === 'REPRO_TOX' && /^lactation$/i.test(categoryCode)) return 'Additional category';
  return categoryCode;
}

export const SITE = 'https://ghspictograms.com';
export const CLASSIFIER_PATH = '/tools/clp-mixture-classifier/';
const DAY_SECONDS = 86_400;
const DEFAULT_DAILY_CAP = 2000;

/** Every link in an answer carries the mark, so that visits from AI assistants can be counted in GA4. */
export function siteLink(path: string, tool: string): string {
  const url = new URL(path, SITE);
  url.searchParams.set('utm_source', 'mcp');
  url.searchParams.set('utm_medium', 'ai');
  url.searchParams.set('utm_campaign', tool);
  return url.toString();
}

export const DISCLAIMER =
  'Screening result, not legal advice. The supplier stays responsible for the classification under CLP Article 4: a competent person has to check it before it goes on a label or an SDS.';

/**
 * One counter per tool for everybody. A limit per IP address does not work here: the assistants call the server from their
 * own cloud, so thousands of people share a handful of addresses.
 */
export async function underDailyCap(env: Env, tool: string): Promise<boolean> {
  const limit = Number(env.MCP_DAILY_CAP ?? DEFAULT_DAILY_CAP) || DEFAULT_DAILY_CAP;
  const verdict = await rpc<{ allowed: boolean }>(env, 'api_rate_limit_hit', {
    p_key: `mcp|day|${tool}`, p_limit: limit, p_window_seconds: DAY_SECONDS,
  });
  return verdict.allowed;
}

export interface ToolAnswer {
  [key: string]: unknown;
  content: { type: 'text'; text: string }[];
  structuredContent?: Record<string, unknown>;
  isError?: boolean;
}

export function answer(text: string, structuredContent: Record<string, unknown>): ToolAnswer {
  return { content: [{ type: 'text', text }], structuredContent };
}

export function problem(text: string): ToolAnswer {
  return { content: [{ type: 'text', text }], isError: true };
}

/**
 * ⛔⛔ LOAD-BEARING, NOT POLITENESS. Measured on 26.12.2026: without a User-Agent the site answered the Worker
 *   HTTP 403, Cf-Mitigated: challenge
 * and the two tools that read a snapshot died with it, while the three that do not kept working — so the server looked healthy
 * and was not. The custom rule of the zone that does it is called «Headless Mac 145 + empty UA + curl»: it issues a managed
 * challenge to requests with an empty user agent, and a challenge is a page of JavaScript that a Worker cannot solve.
 *
 * Remove this header and the server goes back to answering half its tools with «the data file could not be read».
 */
export const SNAPSHOT_HEADERS: HeadersInit = {
  'User-Agent': 'ghspictograms-mcp/0.1 (+https://ghspictograms.com/)',
  Accept: 'application/json',
};

/** Thrown by the two snapshot loaders, so that a tool can tell a missing data file from a database that is down. */
export function snapshotFailure(url: string, what: string): Error {
  return new Error(`snapshot ${url}: ${what}`);
}

export function isSnapshotFailure(err: unknown): string | null {
  const message = err instanceof Error ? err.message : '';
  return message.startsWith('snapshot ') ? message.slice('snapshot '.length) : null;
}

export const SNAPSHOT_UNAVAILABLE =
  'The data file this tool reads from the site could not be read, so nothing was calculated and this answer holds no result. The same tool works on https://ghspictograms.com/tools/.';

export const CAP_REACHED = 'The free daily limit of this server is used up. It resets within 24 hours. The same tools work without this limit on https://ghspictograms.com/tools/.';
export const UNAVAILABLE = 'The database did not answer. Try again in a minute.';
