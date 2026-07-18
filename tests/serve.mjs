// Serves dist/ under BASE_PATH, mirroring how the speedrungames.net portal
// mounts every game at /games/<slug>/ — a plain root-served static server
// would miss root-absolute asset path bugs the portal contract forbids.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PORT, BASE_PATH } from './constants.mjs';

const DIST = fileURLToPath(new URL('../dist', import.meta.url));

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
};

createServer(async (req, res) => {
  const urlPath = req.url.split('?')[0];
  if (!urlPath.startsWith(BASE_PATH)) {
    res.writeHead(404).end('not found');
    return;
  }
  let rel = urlPath.slice(BASE_PATH.length) || 'index.html';
  if (rel.endsWith('/')) rel += 'index.html';
  const filePath = normalize(join(DIST, rel));
  if (!filePath.startsWith(DIST)) {
    res.writeHead(403).end('forbidden');
    return;
  }
  try {
    const data = await readFile(filePath);
    res.writeHead(200, { 'Content-Type': MIME[extname(filePath)] || 'application/octet-stream' });
    res.end(data);
  } catch {
    res.writeHead(404).end('not found');
  }
}).listen(PORT, () => {
  console.log(`serving dist/ at http://localhost:${PORT}${BASE_PATH}`);
});
