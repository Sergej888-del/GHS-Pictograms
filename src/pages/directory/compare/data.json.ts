/**
 * /directory/compare/data.json — the facts behind the comparison page (s125), a static file built with the site.
 *
 * Built at build time from the same snapshot as every directory page (loadDirectory: one read per build) and served
 * as plain static: the comparison page fetches it once and never talks to the database. Rules and shape:
 * src/lib/directoryCompare.ts. A problem in the payload stops the build — a comparison with a wrong link or an empty
 * cell is worse than a build that did not happen.
 */
import type { APIRoute } from 'astro'
import { loadDirectory } from '../../../lib/directoryData'
import { buildCompare, compareProblems } from '../../../lib/directoryCompare'

export const prerender = true

export const GET: APIRoute = async () => {
  const { entries, facts } = await loadDirectory()
  const payload = buildCompare(entries, facts)
  const problems = compareProblems(payload)
  if (problems.length) throw new Error(`directory compare: ${problems.slice(0, 10).join('; ')}`)
  if (Object.keys(payload.entries).length === 0) throw new Error('directory compare: no live listing in the data file')
  // Headers set here do not reach a static file (public/_headers is the only place that sets them); the type is for dev.
  return new Response(JSON.stringify(payload), { headers: { 'Content-Type': 'application/json; charset=utf-8' } })
}
