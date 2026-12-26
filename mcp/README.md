# MCP server of ghspictograms.com

A separate Cloudflare Worker. AI assistants call it to use the tools of the site. It is not part of the Astro build and is not deployed by it.

- `src/index.ts`: entry point, address `/mcp`, list of tools
- `src/tools/`: one file per tool
- `src/substances.ts`: search in Annex VI, never picks one of several entries by itself
- `src/reference.ts`: rule tables, kept in memory for ten minutes
- `src/warmup.ts`: runs the engine once at start, so that the first call is cheaper
- `scripts/`: CPU bench with a stand-in database

The calculation itself lives in `src/lib/classifier` and `functions/api/classify/_shared.ts` of the site and is imported from there. Do not copy it.

Rules: read only; compositions are neither stored nor logged; what the engine does not calculate is named first in the answer.

The rule tables used by the bench are closed for the public key of the database. Do not commit an export of them: this repository is public.
