// Tiny static server for local playtesting: `node serve.ts` then open the printed URL.
// Screenshot staging lives at /?shot=1 .. /?shot=4 (see shots.json).
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), 'game');
const types: Record<string, string> = {
  '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json',
};
const port = Number(process.env.PORT || 8931);
createServer(async (req, res) => {
  const url = new URL(req.url || '/', 'http://localhost');
  const rel = normalize(url.pathname === '/' ? 'index.html' : url.pathname.slice(1));
  if (rel.startsWith('..')) { res.writeHead(403).end('no'); return; }
  try {
    const body = await readFile(join(root, rel));
    res.writeHead(200, { 'content-type': types[extname(rel)] || 'application/octet-stream' }).end(body);
  } catch {
    res.writeHead(404).end('not found');
  }
}).listen(port, () => console.log(`gloamledger serving at http://127.0.0.1:${port}/`));
