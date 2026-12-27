// mcp/scripts/smoke.mjs
// One call to every tool against a running server, so that a change can be tried without typing JSON into a shell.
//   npm run smoke                      (against the local `npm run dev`)
//   npm run smoke -- https://mcp.ghspictograms.com
//
// It prints the first lines of every answer and exits with 1 if any tool failed. It is a smoke test, not a check of the
// numbers: the real checks of the engine live in the site repo (`npm run check:engine`, `check:p-precedence`).
const base = (process.argv[2] ?? 'http://127.0.0.1:8787').replace(/\/+$/, '');

let id = 0;
async function rpc(method, params, path = '/mcp') {
  const res = await fetch(`${base}${path}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json, text/event-stream',
      'MCP-Protocol-Version': '2025-06-18',
    },
    body: JSON.stringify({ jsonrpc: '2.0', id: ++id, method, params }),
  });
  const body = await res.text();
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${body.slice(0, 200)}`);
  // The server answers as an event stream: the payload sits on the first `data:` line.
  const line = body.split('\n').find((l) => l.startsWith('data: ')) ?? body;
  const payload = JSON.parse(line.startsWith('data: ') ? line.slice(6) : line);
  if (payload.error) throw new Error(JSON.stringify(payload.error).slice(0, 200));
  return payload.result;
}

/** How many lines of an answer to print. The classification needs enough of them to show the hazard classes themselves. */
const LINES = { classify_mixture: 14, select_p_statements: 10 };

/** The fourth element of a case: what the text of the answer must contain, and with a leading «!» must not. */
const cases = [
  ['tools/list', null, null],
  ['find_substance', { query: '67-56-1' }, 'methanol by CAS'],
  // A name that Annex VI prints after a semicolon. Found since SQL 159.
  ['find_substance', { query: 'd-limonene' }, 'd-limonene by its printed name — expect 601-096-00-2'],
  ['classify_mixture', { ingredients: [
    { substance: '1310-73-2', percent: 1 }, { substance: 'water', percent: 99 }], ph: 13.5 },
    'NaOH 1 % at pH 13,5 — expect Skin Irrit. 2 by its own limit'],
  // s143: EUH031 has a limit of its own in Annex VI and no hazard class, so it used to be lost.
  ['classify_mixture', { ingredients: [{ substance: '7681-52-9', percent: 5 }, { substance: 'water', percent: 95 }] },
    'sodium hypochlorite 5 %: EUH031 by its own limit', ['EUH031: Contact with acids', 'H314']],
  // s143: the cautions of a class that was not assigned used to be lost: "no classes" without a word about the pH.
  ['classify_mixture', { ingredients: [{ substance: '1310-73-2', percent: 0.4 }, { substance: 'water', percent: 99.6 }] },
    'NaOH 0.4 % without a pH: the answer asks for it', ['Not assigned, with a caution:', 'its pH was not entered']],
  ['select_p_statements', { h_codes: ['H314', 'H318', 'H226'], signal_word: 'Danger', audience: 'professional' },
    'six statements for a corrosive flammable'],
  // s143: the ECHA scale had lost these cells, see SQL 161. The lines for the label start with «- ».
  ['select_p_statements', { h_codes: ['H314'], signal_word: 'Danger', audience: 'professional' },
    'corrosive to the skin', ['- P303+P361+P353 ', '- P305+P351+P338 ', '- P280 ', '!- P321 Spec']],
  ['select_p_statements', { h_codes: ['H222', 'H229', 'H319'], signal_word: 'Danger', audience: 'general_public' },
    'aerosol: required by Directive 75/324/EEC', ['- P210 ', '- P211 ', '- P251 ', '- P410+P412 ', '- P102 ']],
  ['select_p_statements', { classification: [{ hazard_class: 'SKIN_CORR_IRRIT', category: '1' }] },
    'skin corrosion 1 without a sub-category, as classify_mixture returns it', ['- P280 ', '- P303+P361+P353 ', '- P305+P351+P338 ']],
  // Eye irritation is 2A in one table of the site and 2 in the other: this pair once came back without a single statement.
  ['select_p_statements', { classification: [{ hazard_class: 'EYE_DAMAGE_IRRIT', category: '2A' }] },
    'eye irritation as a class — expect P280, P337+P313, P264'],
  ['build_label_link', { cas: '67-64-1', jurisdiction: 'clp', purpose: 'supplier', language: 'DE' },
    'acetone, EU label in German'],
  ['search_directory', { query: 'SDS authoring software', regime: 'EU CLP', limit: 3 },
    'confirmed vendors first'],
];

let failed = 0;
for (const [name, args, note, want = []] of cases) {
  const started = Date.now();
  try {
    if (name === 'tools/list') {
      const r = await rpc('tools/list', {});
      console.log(`✓ tools/list — ${r.tools.length} tools: ${r.tools.map((t) => t.name).join(', ')} (${Date.now() - started} ms)`);
      // The directory of Claude reads the name from annotations.title, not from the title next to it.
      const bare = r.tools.filter((t) => !t.annotations?.title || t.annotations.readOnlyHint !== true).map((t) => t.name);
      if (bare.length) { failed++; console.log(`✗ no annotations.title or readOnlyHint: ${bare.join(', ')}`); }
      continue;
    }
    const r = await rpc('tools/call', { name, arguments: args });
    const text = r.content?.[0]?.text ?? '';
    const head = text.split('\n').slice(0, LINES[name] ?? 3).join('\n    ');
    console.log(`${r.isError ? '✗' : '✓'} ${name} — ${note} (${Date.now() - started} ms)\n    ${head}\n`);
    if (r.isError) failed++;
    const missed = want.filter((w) => (w.startsWith('!') ? text.includes(w.slice(1)) : !text.includes(w)));
    if (missed.length) { failed++; console.log(`✗ ${name} — ${note}: not as expected: ${missed.join(' | ')}\n`); }
  } catch (err) {
    failed++;
    console.log(`✗ ${name} — ${err instanceof Error ? err.message : String(err)}\n`);
  }
}

// s143: the address for the ChatGPT and Google directories. Four tools, no directory search, links with a mark of their own,
// and no text of a tool names another tool (a rule of Google).
try {
  const { tools } = await rpc('tools/list', {}, '/apps/mcp');
  const names = tools.map((t) => t.name);
  const wrong = [];
  if (names.join(' ') !== 'find_substance classify_mixture select_p_statements build_label_link') wrong.push(`tools: ${names.join(', ')}`);
  for (const t of tools) for (const n of [...names, 'search_directory']) if (n !== t.name && JSON.stringify(t).includes(n)) wrong.push(`${t.name} names ${n}`);
  const link = await rpc('tools/call', { name: 'build_label_link', arguments: { cas: '67-64-1', language: 'DE' } }, '/apps/mcp');
  if (!JSON.stringify(link).includes('utm_source=mcp_apps&') || JSON.stringify(link).includes('utm_source=mcp&')) wrong.push('the links do not carry utm_source=mcp_apps');
  if (wrong.length) { failed++; console.log(`✗ /apps/mcp — ${wrong.join('; ')}\n`); } else console.log(`✓ /apps/mcp — ${names.length} tools, no directory search\n`);
} catch (err) {
  failed++;
  console.log(`✗ /apps/mcp — ${err instanceof Error ? err.message : String(err)}\n`);
}
console.log(failed ? `${failed} tool(s) failed` : 'all tools answered');
process.exit(failed ? 1 : 0);
