// mcp/src/index.ts
// MCP server of ghspictograms.com: AI assistants call the tools of the site instead of guessing.
// Read only. No accounts, no personal data, compositions are not stored.

import { McpServer } from '@modelcontextprotocol/server';
import { createMcpHandler } from 'agents/mcp/server';
import { env } from 'cloudflare:workers';
import { SITE, type Env, type ToolAnswer } from './shared.ts';
import { buildLabelLink, buildLabelLinkConfig } from './tools/buildLabelLink.ts';
import { classifyMixture, classifyMixtureConfig } from './tools/classifyMixture.ts';
import { findSubstance, findSubstanceConfig } from './tools/findSubstance.ts';
import { searchDirectory, searchDirectoryConfig } from './tools/searchDirectory.ts';
import { selectPStatements, selectPStatementsConfig } from './tools/selectPStatements.ts';
import { warmUp } from './warmup.ts';

const HOST = 'mcp.ghspictograms.com';
const DOCS = `${SITE}/mcp/`;

/**
 * Two addresses, one code (s143). `/apps/mcp` is what the ChatGPT and Google directories get: without search_directory, because
 * both forbid advertising in an answer and a few vendors there are affiliate partners. `source` is the utm_source of every link,
 * so that visits from the two addresses can be told apart.
 * ⚠ Both addresses are printed in directories. Neither may be renamed or taken down.
 */
const ENDPOINTS = {
  '/mcp': { withDirectory: true, source: 'mcp' },
  '/apps/mcp': { withDirectory: false, source: 'mcp_apps' },
} as const;
type Endpoint = keyof typeof ENDPOINTS;

/**
 * What a client is told about the server when it connects. It describes, it does not give orders: the directories of Claude
 * and ChatGPT refuse a server whose texts tell the assistant how to behave. Google asks for this field by name.
 */
const instructions = (withDirectory: boolean): string =>
  'Classification and labelling of chemicals under EU CLP (Regulation (EC) No 1272/2008), from the reference tables of ghspictograms.com. '
  + 'find_substance: the harmonised classification of a substance in Annex VI. '
  + 'classify_mixture: the classification of a mixture, calculated from its composition. '
  + 'select_p_statements: the precautionary statements for a label. '
  + 'build_label_link: a link that opens the label maker with the result filled in. '
  + (withDirectory ? 'search_directory: software, databases, training and consultants for safety data sheets and labels. ' : '')
  + 'All tools only read reference data. A composition is used for the calculation and is not stored. '
  + 'The results are screening results: the supplier stays responsible for the classification under CLP Article 4.';

/** The links of an answer carry the mark of the address the call came through. */
function marked(source: string, result: ToolAnswer): ToolAnswer {
  return source === 'mcp' ? result : JSON.parse(JSON.stringify(result).replaceAll('utm_source=mcp&', `utm_source=${source}&`)) as ToolAnswer;
}

function createServer(endpoint: Endpoint): McpServer {
  const { withDirectory, source } = ENDPOINTS[endpoint];
  const server = new McpServer({
    name: 'ghspictograms',
    title: 'GHS Pictograms: CLP tools',
    version: '1.2.0',
    websiteUrl: DOCS,
    icons: [{ src: `${SITE}/icon-512.png`, mimeType: 'image/png', sizes: ['512x512'] }],
  }, { instructions: instructions(withDirectory) });
  const bindings = env as unknown as Env;
  // The order is the order of the work: what is this → what does the mixture come out as → what goes on the label →
  // print it → and who can do it for you if the user would rather not.
  server.registerTool('find_substance', findSubstanceConfig, async (input) => marked(source, await findSubstance(bindings, input)));
  server.registerTool('classify_mixture', classifyMixtureConfig, async (input) => marked(source, await classifyMixture(bindings, input)));
  server.registerTool('select_p_statements', selectPStatementsConfig, async (input) => marked(source, await selectPStatements(bindings, input)));
  // ⚠ Builds a string and touches nothing, so it is the one tool without a daily cap.
  server.registerTool('build_label_link', buildLabelLinkConfig, async (input) => marked(source, buildLabelLink(input)));
  if (withDirectory) server.registerTool('search_directory', searchDirectoryConfig, async (input) => marked(source, await searchDirectory(bindings, input)));
  return server;
}

const handlerFor = (endpoint: Endpoint) => createMcpHandler(() => createServer(endpoint), {
  route: endpoint,
  allowedHostnames: [HOST, 'localhost', '127.0.0.1'],
});
const handler = handlerFor('/mcp');
const appsHandler = handlerFor('/apps/mcp');

/** The proof for a directory that the address is ours: the token it issued, as plain text, or 404 while there is none. */
function proof(token: string | undefined, type: string): Response {
  return token ? new Response(token, { headers: { 'Content-Type': type } }) : new Response('not found', { status: 404 });
}

// Runs once when Cloudflare loads the Worker, before the first request. See warmup.ts.
warmUp(() => createServer('/mcp'));

export default {
  async fetch(request: Request, bindings: Env, ctx: ExecutionContext): Promise<Response> {
    const { pathname } = new URL(request.url);
    if (pathname === '/health') return new Response('ok');
    if (pathname === '/.well-known/openai-apps-challenge') return proof(bindings.OPENAI_APPS_CHALLENGE, 'text/plain');
    if (pathname === '/.well-known/google-connected-apps') return proof(bindings.GOOGLE_CONNECTED_APPS, 'application/json');
    // A person who opens the bare address in a browser gets the page that explains it.
    if (pathname === '/') return Response.redirect(DOCS, 302);
    if (pathname === '/favicon.ico') return Response.redirect(`${SITE}/favicon.ico`, 302);
    return (pathname === '/apps/mcp' ? appsHandler : handler)(request, bindings, ctx);
  },
} satisfies ExportedHandler<Env>;
