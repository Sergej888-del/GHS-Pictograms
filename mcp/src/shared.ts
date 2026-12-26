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

export const CAP_REACHED = 'The free daily limit of this server is used up. It resets within 24 hours. The same tools work without this limit on https://ghspictograms.com/tools/.';
export const UNAVAILABLE = 'The database did not answer. Try again in a minute.';
