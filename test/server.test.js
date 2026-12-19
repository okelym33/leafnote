import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createServer } from '../server.js';
test('server serves only listed assets and rejects foreign host, origin and writes', async t => {
  const server = createServer(); await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  const base = `http://127.0.0.1:${server.address().port}`;
  const index = await fetch(base); assert.equal(index.status, 200); assert.match(index.headers.get('content-security-policy'), /connect-src 'none'/); assert.match(await index.text(), /Leafnote/);
  for (const [route, options, code] of [['/package.json', {}, 404], ['/', { method: 'POST' }, 405], ['/', { headers: { origin: 'https://foreign.invalid' } }, 403]]) assert.equal((await fetch(base + route, options)).status, code);
  const foreign = await new Promise(resolve => { http.get(base, { headers: { Host: 'foreign.invalid' } }, res => { res.resume(); resolve(res.statusCode); }); });
  assert.equal(foreign, 403);
});
