// mcp/src/index.ts
// MCP server of ghspictograms.com: AI assistants call the tools of the site instead of guessing.
// Read only. No accounts, no personal data, compositions are not stored.

import { McpServer } from '@modelcontextprotocol/server';
import { createMcpHandler } from 'agents/mcp/server';
import { env } from 'cloudflare:workers';
import { SITE, type Env } from './shared.ts';
import { buildLabelLink, buildLabelLinkConfig } from './tools/buildLabelLink.ts';
import { classifyMixture, classifyMixtureConfig } from './tools/classifyMixture.ts';
import { findSubstance, findSubstanceConfig } from './tools/findSubstance.ts';
import { searchDirectory, searchDirectoryConfig } from './tools/searchDirectory.ts';
import { selectPStatements, selectPStatementsConfig } from './tools/selectPStatements.ts';
import { warmUp } from './warmup.ts';

const HOST = 'mcp.ghspictograms.com';
const DOCS = `${SITE}/mcp/`;

/**
 * What a client is told about the server when it connects. It describes, it does not give orders: the directories of Claude
 * and ChatGPT refuse a server whose texts tell the assistant how to behave. Google asks for this field by name.
 */
const INSTRUCTIONS =
  'Classification and labelling of chemicals under EU CLP (Regulation (EC) No 1272/2008), from the reference tables of ghspictograms.com. '
  + 'find_substance: the harmonised classification of a substance in Annex VI. '
  + 'classify_mixture: the classification of a mixture, calculated from its composition. '
  + 'select_p_statements: the precautionary statements for a label. '
  + 'build_label_link: a link that opens the label maker with the result filled in. '
  + 'search_directory: software, databases, training and consultants for safety data sheets and labels. '
  + 'All tools only read reference data. A composition is used for the calculation and is not stored. '
  + 'The results are screening results: the supplier stays responsible for the classification under CLP Article 4.';

function createServer(): McpServer {
  const server = new McpServer({
    name: 'ghspictograms',
    title: 'GHS Pictograms: CLP tools',
    version: '1.0.1',
    websiteUrl: DOCS,
    icons: [{ src: `${SITE}/icon-512.png`, mimeType: 'image/png', sizes: ['512x512'] }],
  }, { instructions: INSTRUCTIONS });
  const bindings = env as unknown as Env;
  // The order is the order of the work: what is this → what does the mixture come out as → what goes on the label →
  // print it → and who can do it for you if the user would rather not.
  server.registerTool('find_substance', findSubstanceConfig, (input) => findSubstance(bindings, input));
  server.registerTool('classify_mixture', classifyMixtureConfig, (input) => classifyMixture(bindings, input));
  server.registerTool('select_p_statements', selectPStatementsConfig, (input) => selectPStatements(bindings, input));
  // ⚠ Builds a string and touches nothing, so it is the one tool without a daily cap.
  server.registerTool('build_label_link', buildLabelLinkConfig, (input) => buildLabelLink(input));
  server.registerTool('search_directory', searchDirectoryConfig, (input) => searchDirectory(bindings, input));
  return server;
}

const handler = createMcpHandler(createServer, {
  route: '/mcp',
  allowedHostnames: [HOST, 'localhost', '127.0.0.1'],
});

/** The proof for a directory that the address is ours: the token it issued, as plain text, or 404 while there is none. */
function proof(token: string | undefined, type: string): Response {
  return token ? new Response(token, { headers: { 'Content-Type': type } }) : new Response('not found', { status: 404 });
}

// Runs once when Cloudflare loads the Worker, before the first request. See warmup.ts.
warmUp(createServer);

export default {
  async fetch(request: Request, bindings: Env, ctx: ExecutionContext): Promise<Response> {
    const { pathname } = new URL(request.url);
    if (pathname === '/health') return new Response('ok');
    if (pathname === '/.well-known/openai-apps-challenge') return proof(bindings.OPENAI_APPS_CHALLENGE, 'text/plain');
    if (pathname === '/.well-known/google-connected-apps') return proof(bindings.GOOGLE_CONNECTED_APPS, 'application/json');
    // A person who opens the bare address in a browser gets the page that explains it.
    if (pathname === '/') return Response.redirect(DOCS, 302);
    if (pathname === '/favicon.ico') return Response.redirect(`${SITE}/favicon.ico`, 302);
    return handler(request, bindings, ctx);
  },
} satisfies ExportedHandler<Env>;
