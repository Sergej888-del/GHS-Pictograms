// mcp/scripts/mock-supabase.mjs
// A stand-in for the database: answers the RPC calls of the Worker from two JSON files, so that the bench runs without a service key.
//   node scripts/mock-supabase.mjs <reference.json> <profiles.json> [port]
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';

const [, , referencePath, profilesPath, port = '9999'] = process.argv;
const reference = readFileSync(referencePath, 'utf8');
const profiles = JSON.parse(readFileSync(profilesPath, 'utf8'));
const candidates = Object.entries(profiles).map(([indexNumber, p]) => ({
  indexNumber, name: p.substance.name, casPrimary: p.substance.casPrimary, ecPrimary: p.substance.ecPrimary,
  hCodes: p.substance.hCodes, formsSharingCas: 1, pairs: (p.pairs ?? []).length,
}));

createServer((req, res) => {
  let body = '';
  req.on('data', (c) => { body += c; });
  req.on('end', () => {
    const args = body ? JSON.parse(body) : {};
    const name = req.url.split('/').pop();
    let out = 'null';
    if (name === 'get_classifier_reference') out = reference;
    if (name === 'api_rate_limit_hit') out = JSON.stringify({ allowed: true, remaining: 1, limit: args.p_limit, resetAt: '' });
    if (name === 'get_classifier_profile') out = JSON.stringify(Object.fromEntries(args.p_index.filter((i) => profiles[i]).map((i) => [i, profiles[i]])));
    if (name === 'classifier_lookup') {
      const q = args.p_q.toLowerCase();
      out = JSON.stringify(candidates.filter((c) => [c.indexNumber, c.casPrimary, c.ecPrimary, c.name].some((v) => (v ?? '').toLowerCase().includes(q))).slice(0, args.p_limit));
    }
    res.setHeader('Content-Type', 'application/json');
    res.end(out);
  });
}).listen(Number(port), '127.0.0.1');
