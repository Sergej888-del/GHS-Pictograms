// mcp/scripts/serve-snapshots.mjs
// Serves the two static snapshots of the site from a local build, for development:
//   node scripts/serve-snapshots.mjs          (serves ../dist on port 9998)
//   node scripts/serve-snapshots.mjs ../dist 9998
//
// Why it exists: the Worker reads /data/p-precedence.json and /data/directory.json from the site, and the protection in front
// of the site answers a program with 403 where it answers a browser with 200. Pointing SNAPSHOT_ORIGIN at this server lets the
// server be tried against the files of the last build, without touching the protection and without hitting the live site.
import { createServer } from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';

const root = resolve(process.argv[2] ?? join(import.meta.dirname, '..', '..', 'dist'));
const port = Number(process.argv[3] ?? 9998);

for (const name of ['data/p-precedence.json', 'data/directory.json']) {
  if (!existsSync(join(root, name))) {
    console.error(`${join(root, name)} is missing — run \`npm run build:local\` in the site folder first.`);
    process.exit(1);
  }
}

createServer((req, res) => {
  // ⚠ Only the path, never the query: the address of the precedence snapshot carries ?v=2.
  const path = decodeURIComponent((req.url ?? '/').split('?')[0]).replace(/^\/+/, '');
  const file = join(root, path);
  // Nothing outside the folder, even though this listens on the loopback only.
  if (!file.startsWith(root) || !existsSync(file)) {
    res.statusCode = 404;
    res.end('not found');
    return;
  }
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(readFileSync(file));
}).listen(port, '127.0.0.1', () => {
  console.log(`snapshots of ${root} on http://127.0.0.1:${port} — put SNAPSHOT_ORIGIN=http://127.0.0.1:${port} in mcp/.dev.vars`);
});
