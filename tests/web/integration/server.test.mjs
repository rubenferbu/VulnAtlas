import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { listen } from '../../../scripts/serve.mjs';
test('Only compiled resources are served on loopback', async (t) => {
  const s = listen(0);
  t.after(() => s.close());
  await once(s, 'listening');
  const url = 'http://127.0.0.1:' + s.address().port;
  for (const p of [
    '/',
    '/metodo',
    '/favicon.svg',
    '/manifest.webmanifest',
    '/avisos.txt',
  ]) {
    const r = await fetch(url + p);
    assert.equal(r.status, 200);
    assert.match(
      r.headers.get('content-security-policy'),
      /default-src 'none'/,
    );
  }
  for (const p of [
    '/scripts/build.mjs',
    '/.env',
    '/data/cvss.json',
    '/cve/unknown',
  ])
    assert.equal((await fetch(url + p)).status, 404);
  assert.equal((await fetch(url, { method: 'POST' })).status, 405);
});
