# MCP server of ghspictograms.com

A separate Cloudflare Worker. AI assistants call it to use the tools of the site. It is not part of the Astro build and is not deployed by it.

- `src/index.ts`: entry point, list of tools, two addresses: `/mcp` with all tools, `/apps/mcp` without the directory search for ChatGPT and Google, which forbid advertising in an answer. Both are printed in directories: do not rename them
- `src/tools/`: one file per tool
- `src/substances.ts`: search in Annex VI, never picks one of several entries by itself
- `src/reference.ts`: rule tables, kept in memory for ten minutes
- `src/warmup.ts`: runs the engine once at start, so that the first call is cheaper
- `scripts/`: CPU bench with a stand-in database, smoke test of both addresses
- `openai-plugin/`: package for the ChatGPT directory. Zip the contents, not the folder: `plugin.json` has to lie at the root of the archive

The calculation itself lives in `src/lib/classifier` and `functions/api/classify/_shared.ts` of the site and is imported from there. Do not copy it.

Rules: read only; compositions are neither stored nor logged; what the engine does not calculate is named first in the answer.

Rules of the directories (Claude, ChatGPT, Google), checked by `mcp-page` in `npm run check:dist` of the site:

- a description says what a tool does and when to use it; it never tells the assistant how to behave
- no ads and no paid placement: an entry of the directory that pays has no weight in `search_directory`
- a text of a tool does not name another tool (Google), checked by `npm run smoke`
- the page https://ghspictograms.com/mcp/ is the public documentation: change `src/lib/mcpServer.ts` of the site together with the server
- `/.well-known/openai-apps-challenge` and `/.well-known/google-connected-apps` print the tokens from `vars` in `wrangler.jsonc`

The rule tables used by the bench are closed for the public key of the database. Do not commit an export of them: this repository is public.
