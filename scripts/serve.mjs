import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { resolve, extname, sep } from 'node:path';
import { sitePages } from '../assets/js/site-structure.js';

const root = fileURLToPath(new URL('../', import.meta.url));
const types = {
  '.glb': 'model/gltf-binary', '.json': 'application/json',
  '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.webp': 'image/webp', '.avif': 'image/avif', '.gif': 'image/gif', '.ico': 'image/x-icon',
  '.woff': 'font/woff', '.woff2': 'font/woff2', '.ttf': 'font/ttf',
};
export function resolvePreviewPath(pathname) {
  try {
    const decoded = decodeURIComponent(pathname);
    if (/[\\\0]/.test(decoded) || decoded.split('/').some(part => part === '..' || part === '.')) return null;
    for (const page of sitePages) {
      const aliases = page.pathname === '/' ? ['/', '/index.html'] : [page.pathname, page.pathname.slice(0, -1), `${page.pathname}index.html`];
      if (aliases.includes(decoded)) return page.file;
    }
    if (!decoded.startsWith('/assets/')) return null;
    const relative = decoded.slice(1);
    return resolve(root, relative).startsWith(resolve(root, 'assets') + sep) ? relative : null;
  } catch { return null; }
}

export function createPreviewServer() {
  return createServer(async (request, response) => {
  try {
    const relative = resolvePreviewPath(new URL(request.url, 'http://127.0.0.1').pathname);
    if (!relative) {
      response.writeHead(404).end('Not found');
      return;
    }
    const target = resolve(root, relative);
    const body = await readFile(target);
    response.writeHead(200, { 'Content-Type': `${types[extname(target)] || 'application/octet-stream'}; charset=utf-8`, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
    response.end(body);
  } catch {
    response.writeHead(404).end('Not found');
  }
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const server = createPreviewServer();
  server.on('error', error => { console.error(`Preview server could not start: ${error.message}`); process.exitCode = 1; });
  server.listen(4173, '127.0.0.1', () => console.log('MUNMUN preview: http://127.0.0.1:4173'));
}
