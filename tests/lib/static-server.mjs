/*
 * Minimal static file server over dist/ used by the end-to-end tests and the screenshot
 * script. It serves directory indexes and returns 404 for unknown paths, like GitHub Pages.
 */
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, resolve } from 'node:path';

const DIST_DIR = resolve('dist');
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.png': 'image/png',
  '.avif': 'image/avif',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.webmanifest': 'application/manifest+json',
};

export function startStaticServer() {
  if (!existsSync(DIST_DIR)) {
    throw new Error('dist/ directory is missing. Run npm run build first.');
  }
  const server = createServer((req, res) => {
    const rawPath = (req.url || '/').split('?')[0];
    const safePath = normalize(decodeURIComponent(rawPath)).replace(/^(\.\.[/\\])+/, '');
    let filePath = join(DIST_DIR, safePath);
    if (existsSync(filePath) && statSync(filePath).isDirectory()) {
      filePath = join(filePath, 'index.html');
    }
    if (!existsSync(filePath) || !statSync(filePath).isFile()) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }
    res.writeHead(200, { 'Content-Type': MIME[extname(filePath)] || 'application/octet-stream' });
    res.end(readFileSync(filePath));
  });
  return new Promise((resolvePromise) => {
    server.listen(0, '127.0.0.1', () => {
      resolvePromise({ server, baseUrl: `http://127.0.0.1:${server.address().port}` });
    });
  });
}
