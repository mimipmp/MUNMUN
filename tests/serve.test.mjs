import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { readFile } from 'node:fs/promises';

test('preview allowlist serves the mascot aliases and rejects non-deployed files and traversal', async () => {
  const { resolvePreviewPath } = await import('../scripts/serve.mjs');
  for (const path of ['/nmunjai', '/nmunjai/', '/nmunjai/index.html']) assert.equal(resolvePreviewPath(path), 'nmunjai/index.html');
  assert.equal(resolvePreviewPath('/'), 'index.html');
  for (const path of ['/docs/private.md', '/assets/../../README.md', '/assets/%2e%2e/README.md', '/assets/%5c..%5cREADME.md', '/assets/%ZZ', '/assets/test\0.js']) assert.equal(resolvePreviewPath(path), null, path);
});

test('direct HTTP loads work for both pages and every mascot asset type', async () => {
  const { createPreviewServer } = await import('../scripts/serve.mjs');
  const server = createPreviewServer();
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const base = `http://127.0.0.1:${server.address().port}`;
  try {
    for (const path of ['/nmunjai', '/nmunjai/', '/nmunjai/index.html']) {
      const response = await fetch(base + path);
      assert.equal(response.status, 200);
      assert.match(response.headers.get('content-type'), /text\/html/);
      assert.match(await response.text(), /Meet N’Munjai/);
    }
    for (const path of ['/contact', '/contact/', '/contact/index.html']) {
      const response = await fetch(base + path);
      assert.equal(response.status, 200, path);
      assert.match(await response.text(), /Contact Us/);
    }
    for (const [path, type] of [['/', 'text/html'], ['/assets/css/nmunjai.css', 'text/css'], ['/assets/js/nmunjai/main.js', 'text/javascript'], ['/assets/images/nmunjai/draft-reference.png', 'image/png'], ['/assets/images/nmunjai/hair/bob-front.svg', 'image/svg+xml'], ...['munmun-logo.png', 'favicon-16.png', 'favicon-32.png', 'apple-touch-icon.png'].map(name => [`/assets/images/brand/${name}`, 'image/png'])]) {
      const response = await fetch(base + path);
      assert.equal(response.status, 200, path);
      assert.ok(response.headers.get('content-type').startsWith(type));
      await response.arrayBuffer();
    }
    for (const path of ['/unknown', '/README.md', '/docs/private.md', '/assets/missing.png']) assert.equal((await fetch(base + path)).status, 404);
  } finally {
    server.closeAllConnections();
    await new Promise(resolve => server.close(resolve));
  }
});

test('homepage navigation exposes a single mascot destination', async () => {
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  const navigation = html.match(/<nav id="primary-navigation"[\s\S]*?<\/nav>/)?.[0];
  assert.equal((navigation.match(/href="\/nmunjai\/"/g) || []).length, 1);
});

test('preview serves the comb model and manifest with correct MIME types and unchanged bytes', async () => {
  const {createPreviewServer}=await import('../scripts/serve.mjs');
  const server=createPreviewServer();await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  try {
    const base='http://127.0.0.1:'+server.address().port;
    for(const [path,type] of [['/assets/models/comb/munmun-comb-v1.glb','model/gltf-binary'],['/assets/models/comb/assembly.json','application/json']]) {
      const response=await fetch(base+path);assert.equal(response.status,200);
      assert.ok(response.headers.get('content-type').startsWith(type));
      assert.deepEqual(Buffer.from(await response.arrayBuffer()),await readFile('.'+path));
    }
  }finally{server.closeAllConnections();await new Promise(resolve=>server.close(resolve));}
});
