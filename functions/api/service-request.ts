// functions/api/service-request.ts (s140): stores a customer request from /find-a-consultant/.
//
// browser -> Turnstile -> limit per IP -> submit_service_request() (service key) -> an e-mail to the owner.
// Two closed tables (scripts/sql/155-service-requests.sql): the work, and the contact details apart from it.
//
// ⛔ The e-mail carries no contact details and no description: these stay in the database, where they are deleted
//    after 180 days. A copy in the mailbox would outlive them.
// ⛔ Texts for people are English and say what to do next. Errors of the database go to the log only.
import type { EventContext } from '@cloudflare/workers-types';
import { clientIp, fail, json, purgeExpiredContacts, rateLimit, rpc, tooMany, verifyTurnstile } from './classify/_shared';
import { type NotifyEnv, notifyOwner, requestNote } from './_notify';
import { readServiceRequest } from '../../src/lib/serviceRequest';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const WRITE_TO_US = 'Please try again, or write to hello@ghspictograms.com.';

export async function onRequestPost(
  context: EventContext<NotifyEnv, string, Record<string, unknown>>,
): Promise<Response> {
  const { request, env } = context;
  let raw: Record<string, unknown>;
  try {
    raw = (await request.json()) as Record<string, unknown>;
  } catch {
    return fail(400, 'BAD_JSON', `The request could not be read. ${WRITE_TO_US}`);
  }
  const visitor = typeof raw?.visitor === 'string' ? raw.visitor : '';
  if (!UUID_RE.test(visitor)) return fail(400, 'BAD_INPUT', `The request could not be read. ${WRITE_TO_US}`);
  const { value, error } = readServiceRequest(raw.request);
  if (!value) return fail(400, 'BAD_INPUT', error);

  if (!(await verifyTurnstile(env, raw.turnstileToken, clientIp(request)))) {
    return fail(403, 'TURNSTILE', 'The check against bots did not pass. Please reload the page and try again.');
  }
  try {
    const rate = await rateLimit(env, request, 'service-request');
    if (!rate.allowed) return tooMany(rate);
  } catch {
    return fail(503, 'RATE_LIMIT_UNAVAILABLE', 'Please try again in a minute.');
  }

  let stored: { ok: boolean; id?: number; reason?: string };
  try {
    stored = await rpc(env, 'submit_service_request', { p: value, p_visitor: visitor });
  } catch {
    return fail(502, 'DB', `Your request was not saved. ${WRITE_TO_US}`);
  }
  if (!stored.ok || typeof stored.id !== 'number') {
    if (stored.reason === 'rate_limited') {
      return fail(429, 'DAILY_LIMIT', 'You have sent three requests in 24 hours. For more, write to hello@ghspictograms.com.');
    }
    console.error('service-request refused', stored.reason ?? 'no reason');
    return fail(400, 'BAD_INPUT', `Your request was not saved. ${WRITE_TO_US}`);
  }
  context.waitUntil(notifyOwner(env, requestNote(stored.id, value)));
  context.waitUntil(purgeExpiredContacts(env));
  return json({ ok: true });
}

export async function onRequestOptions(): Promise<Response> {
  return new Response(null, {
    headers: {
      'Access-Control-Allow-Origin': 'https://ghspictograms.com',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}
