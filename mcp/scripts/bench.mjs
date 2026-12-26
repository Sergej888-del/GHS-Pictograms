// mcp/scripts/bench.mjs
// CPU time of one MCP call inside workerd, the engine Cloudflare runs. Linux only: the time is read from /proc.
//   node scripts/bench.mjs <workerd pid> <url> [warm calls]
import { readFileSync, readdirSync } from 'node:fs';

const [, , pid, url, warm = '200'] = process.argv;
const cpuMs = () => readdirSync(`/proc/${pid}/task`).reduce((sum, t) => {
  try { return sum + Number(readFileSync(`/proc/${pid}/task/${t}/schedstat`, 'utf8').split(' ')[0]); } catch { return sum; }
}, 0) / 1e6;

let id = 0;
async function rpc(method, params) {
  const res = await fetch(`${url}/mcp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream', 'MCP-Protocol-Version': '2025-06-18' },
    body: JSON.stringify({ jsonrpc: '2.0', id: ++id, method, params }),
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`${res.status} ${text.slice(0, 300)}`);
  return text;
}
const three = { name: 'classify_mixture', arguments: { ingredients: [
  { substance: '67-64-1', percent: 30 }, { substance: '67-56-1', percent: 10 }, { substance: '108-88-3', percent: 20 }, { substance: 'water', percent: 40 }] } };
const ten = { name: 'classify_mixture', arguments: { ingredients: ['67-64-1', '67-56-1', '108-88-3', '78-93-3', '141-78-6', '1310-73-2', '7647-01-0', '2634-33-5', '55965-84-9']
  .map((substance) => ({ substance, percent: 10 })) } };
const calls = {
  list: () => rpc('tools/list', {}),
  find: () => rpc('tools/call', { name: 'find_substance', arguments: { query: '67-56-1' } }),
  three: () => rpc('tools/call', three),
  ten: () => rpc('tools/call', ten),
  // The three tools of s141. `pstat` runs the selection engine over the whole Annex IV matrix, `dir` walks the catalogue,
  // `link` touches nothing at all — the spread between them is the point of the measurement.
  pstat: () => rpc('tools/call', { name: 'select_p_statements', arguments: {
    h_codes: ['H314', 'H318', 'H226', 'H335'], signal_word: 'Danger', audience: 'professional' } }),
  link: () => rpc('tools/call', { name: 'build_label_link', arguments: {
    cas: '67-64-1', jurisdiction: 'clp', purpose: 'supplier', language: 'DE' } }),
  dir: () => rpc('tools/call', { name: 'search_directory', arguments: {
    query: 'SDS authoring software', regime: 'EU CLP', limit: 6 } }),
};

await fetch(`${url}/health`);
await new Promise((r) => setTimeout(r, 400));
const order = (process.env.ORDER ?? 'three,three,find,list,ten,pstat,pstat,dir,dir,link').split(',');
const report = [];
for (const name of order) {
  const before = cpuMs();
  const text = await calls[name]();
  await new Promise((r) => setTimeout(r, 60));
  report.push(`${name} ${(cpuMs() - before).toFixed(1)}`);
  if (process.env.SHOW === name) console.log(text);
}
console.log('first calls, CPU ms:', report.join(' | '));
for (const name of ['list', 'find', 'three', 'ten', 'pstat', 'dir', 'link']) {
  const n = Number(warm);
  if (!n) break;
  for (let i = 0; i < 50; i++) await calls[name]();
  const before = cpuMs();
  for (let i = 0; i < n; i++) await calls[name]();
  console.log(`warm ${name}: ${((cpuMs() - before) / n).toFixed(2)} ms per call`);
}
