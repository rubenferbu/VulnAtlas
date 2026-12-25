import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { listen } from '../../../scripts/serve.mjs';
import { once } from 'node:events';
import { chromium } from 'playwright-core';
import { dataset } from '../../../scripts/kev.mjs';
import { atlas } from '../../../apps/web/src/data/selection.ts';
test('Distribución pública, navegación y atribuciones', async () => {
  const server = listen(0);
  await once(server, 'listening');
  let b;
  try {
    b = await chromium.launch({ channel: 'chrome' });
    const url = 'http://127.0.0.1:' + server.address().port;
    const p = await b.newPage({ viewport: { width: 390, height: 844 } });
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    const outgoing = [];
    await p.route('**/*', (route) => {
      if (new URL(route.request().url()).origin === url)
        return route.continue();
      outgoing.push('external');
      return route.abort();
    });
    const response = await p.goto(url);
    assert.equal(response.status(), 200);
    const h = response.headers();
    for (const clause of [
      "default-src 'none'",
      "script-src 'self'",
      "frame-ancestors 'none'",
      "form-action 'none'",
      "base-uri 'none'",
    ])
      assert.ok(h['content-security-policy'].includes(clause));
    assert.doesNotMatch(
      h['content-security-policy'],
      /unsafe-inline|unsafe-eval/,
    );
    assert.equal(h['x-content-type-options'], 'nosniff');
    assert.equal(h['referrer-policy'], 'no-referrer');
    assert.match(h['x-robots-tag'], /noindex/);
    assert.match(
      await readFile('dist/public/app.js', 'utf8'),
      /Permission is hereby granted/,
    );
    await p.locator('.sky').waitFor({ timeout: 6000 });
    assert.ok(
      (await p.locator('.mapTitle').innerText()).includes(
        atlas((await dataset()).tsv).length + ' CVE',
      ),
    );
    console.log(
      'Carga móvil local (ms)',
      Math.round(await p.evaluate(() => performance.now())),
    );
    const axe = await readFile(
      new URL('axe.min.js', import.meta.resolve('axe-core/package.json')),
      'utf8',
    );
    async function audit() {
      await p.evaluate(axe);
      return p.evaluate(async () =>
        (await window.axe.run()).violations.map((v) => [v.id, v.nodes.length]),
      );
    }
    assert.deepEqual(await audit(), []);
    const search = p.getByRole('searchbox');
    await search.fill('<etiqueta-prueba> & "texto"');
    assert.equal(await p.locator('etiqueta-prueba').count(), 0);
    assert.equal(await search.inputValue(), '<etiqueta-prueba> & "texto"');
    await search.fill('');
    await p.getByRole('button', { name: 'Solo KEV' }).click();
    await search.fill('CVE-2025-43300');
    await p.locator('.tree button').first().press('Enter');
    const rating = await p
      .locator('.advisory .rating')
      .first()
      .innerText({ timeout: 3500 });
    for (const s of ['FIRST.Org', 'CVSS:3.1/', '10.0', 'NVD'])
      assert.ok(rating.includes(s), rating);
    await p.goto(url);
    await p.getByRole('link', { name: 'Método' }).click();
    assert.match(await p.locator('body').innerText(), /FIRST.Org/);
    assert.deepEqual(await audit(), []);
    assert.ok(
      (await p.locator('body').innerText()).includes(
        'This product uses data from the NVD API but is not endorsed or certified by the NVD.',
      ),
    );
    const href = await p
      .getByRole('link', { name: 'Avisos de terceros' })
      .getAttribute('href');
    assert.equal(href, '/avisos.txt');
    const notices = await fetch(url + href);
    assert.equal(notices.status, 200);
    const text = await notices.text();
    for (const pkg of ['react', 'react-dom', 'scheduler']) {
      assert.ok(text.includes(pkg));
      assert.ok(
        text.includes(
          (
            await readFile(
              new URL('LICENSE', import.meta.resolve(pkg + '/package.json')),
              'utf8',
            )
          ).trim(),
        ),
      );
    }
    const links = await p.locator('a[href^="/cve/"]').all();
    assert.equal(links.length, 3);
    for (const a of links) {
      const path = await a.getAttribute('href');
      const r = await fetch(url + path);
      assert.equal(r.status, 200);
      const html = await r.text();
      assert.match(html, /rel="noopener noreferrer"/);
      for (const value of [
        'noindex',
        'og:image',
        'twitter:card',
        'lang="es"',
        path.slice(5),
        'Medidas y versiones',
      ])
        assert.ok(html.includes(value));
    }
    for (const path of [
      '/package.json',
      '/data/kev-full.json',
      '/tests/web/unit/areas.test.mjs',
      '/README.md',
      '/cve/inexistente',
    ])
      assert.equal((await fetch(url + path)).status, 404);
    assert.deepEqual(outgoing, []);
    assert.deepEqual(errors, []);
  } finally {
    await b?.close();
    server.close();
  }
});
