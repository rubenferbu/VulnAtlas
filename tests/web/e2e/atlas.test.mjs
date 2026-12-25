import { captures } from '../../../scripts/assets.mjs';
import { listen } from '../../../scripts/serve.mjs';
import { once } from 'node:events';
import test from 'node:test';
import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { dataset } from '../../../scripts/kev.mjs';
const current = await dataset();
const rows = current.tsv
  .trim()
  .split(/\r?\n/)
  .map((line) => line.split('\t'));
for (const width of [1366, 390])
  test('Edge ' + width, async () => {
    const server = listen(0);
    await once(server, 'listening');
    let browser;
    try {
      browser = await chromium.launch({ channel: 'msedge', headless: true });

      const page = await browser.newPage({
        viewport: { width, height: 844 },
        reducedMotion: 'reduce',
      });
      const errors = [];
      page.on('pageerror', (e) => errors.push(e.message));
      await page.goto('http://127.0.0.1:' + server.address().port + '/');
      page.setDefaultTimeout(6500);
      assert.equal(
        await page.getByText('Mapa KEV', { exact: true }).count(),
        0,
      );
      const toggle = page.getByRole('button', { name: 'Solo KEV' });
      await toggle.press('Space');
      assert.equal(await toggle.getAttribute('aria-pressed'), 'true');
      assert.match(
        await page.locator('.mapTitle').innerText(),
        new RegExp(rows.length + ' CVE'),
      );
      await page.screenshot({
        path: captures + 'kev-' + width + '.png',
        fullPage: true,
      });
      await page.evaluate(
        await (
          await import('node:fs/promises')
        ).readFile('node_modules/axe-core/axe.min.js', 'utf8'),
      );
      const audit = async () =>
        assert.deepEqual(
          await page.evaluate(async () =>
            window.axe
              ? (await axe.run()).violations.map((v) => [v.id, v.nodes.length])
              : 'CSP',
          ),
          [],
        );
      await audit();
      const q = page.getByRole('searchbox');
      await q.fill('CWE-125');
      const expected = rows.filter((r) =>
        (current.entries[r[0]]?.cwes ?? [r[4]]).includes('CWE-125'),
      ).length;
      assert.match(
        await page.locator('.trail').innerText(),
        new RegExp(expected + ' CVE'),
      );
      assert.ok((await page.locator('.tree b').count()) <= 6);
      await q.fill('CVE-2024-4577');
      if (rows.some((r) => r[0] === 'CVE-2024-4577')) {
        await page.locator('.tree button').first().press('Enter');
        assert.match(await page.locator('.reading').innerText(), /8.3.8/);
        await page.locator('.reading summary').first().click();
        await page
          .getByText(/Explotación conocida ·/)
          .first()
          .waitFor();
      }
      await page.getByText('Limpiar', { exact: true }).click();
      assert.equal(await toggle.getAttribute('aria-pressed'), 'false');
      await q.fill('Kotlin');
      await page.locator('.tree button').first().press('Enter');
      assert.match(await page.locator('.reading').innerText(), /Protobuf/);
      await page.locator('.collections summary').click();
      await page.getByText('Aviso de seguridad · Nintendo Switch').waitFor();
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      await q.fill('Nintendo');
      assert.ok(await page.locator('.collections[open]').count());
      await page.getByText('Modo claro').click();
      await audit();
      assert.deepEqual(errors, []);
      console.log(width, 'OK');
    } finally {
      await browser?.close();
      server.close();
    }
  });
