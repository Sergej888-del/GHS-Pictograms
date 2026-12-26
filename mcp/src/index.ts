// mcp/src/index.ts
// MCP server of ghspictograms.com: AI assistants call the tools of the site instead of guessing.
// Read only. No accounts, no personal data, compositions are not stored.

import { McpServer } from '@modelcontextprotocol/server';
import { createMcpHandler } from 'agents/mcp/server';
import { env } from 'cloudflare:workers';
import type { Env } from './shared.ts';
import { buildLabelLink, buildLabelLinkConfig } from './tools/buildLabelLink.ts';
import { classifyMixture, classifyMixtureConfig } from './tools/classifyMixture.ts';
import { findSubstance, findSubstanceConfig } from './tools/findSubstance.ts';
import { searchDirectory, searchDirectoryConfig } from './tools/searchDirectory.ts';
import { selectPStatements, selectPStatementsConfig } from './tools/selectPStatements.ts';
import { warmUp } from './warmup.ts';

const HOST = 'mcp.ghspictograms.com';

function createServer(): McpServer {
  const server = new McpServer({ name: 'ghspictograms', title: 'GHS Pictograms: CLP tools', version: '0.1.0' });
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

// Runs once when Cloudflare loads the Worker, before the first request. See warmup.ts.
warmUp(createServer);

export default {
  async fetch(request: Request, bindings: Env, ctx: ExecutionContext): Promise<Response> {
    const { pathname } = new URL(request.url);
    if (pathname === '/health') return new Response('ok');
    return handler(request, bindings, ctx);
  },
} satisfies ExportedHandler<Env>;
