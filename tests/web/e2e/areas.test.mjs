import test from 'node:test';
import { tier } from '../../../apps/web/src/domain/severity.ts';
import { dataset } from '../../../scripts/kev.mjs';
import { atlas } from '../../../apps/web/src/data/selection.ts';
import { readFileSync } from 'node:fs';
const all = atlas((await dataset()).tsv);
const networkRows = all.filter((e) =>
  e.branches.some((b) => b.area === 'Redes'),
);
const ratings = JSON.parse(readFileSync('data/cvss.json', 'utf8'));
const critical = (e) => ratings[e.id]?.score >= 9;
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { chromium } from 'playwright-core';
import { captures } from '../../../scripts/assets.mjs';
import { listen } from '../../../scripts/serve.mjs';
for (const [channel, width] of [
  ['chrome', 1920],
  ['chrome', 1366],
  ['msedge', 390],
])
  test(channel + ' galaxy navigation ' + width, async () => {
    const server = listen(0);
    await once(server, 'listening');
    let browser;
    try {
      browser = await chromium.launch({ channel });
      const context = await browser.newContext({
        viewport: {
          width,
          height: width === 1920 ? 900 : width === 1366 ? 768 : 844,
        },
        reducedMotion: 'reduce',
      });
      await context.route(/^https:/, (route) =>
        route.fulfill({ contentType: 'text/plain', body: 'offline' }),
      );
      const page = await context.newPage();
      page.setDefaultTimeout(8000);
      const errors = [];
      page.on('pageerror', (e) => errors.push(e.message));
      const started = performance.now();
      await page.goto('http://127.0.0.1:' + server.address().port + '/');
      await page.locator('.sky').waitFor();
      console.log(
        channel,
        'initial ms',
        Math.round(performance.now() - started),
      );
      assert.equal(await page.locator('.sky [role=button]').count(), 5);
      assert.equal(await page.locator('.dot').count(), 0);
      assert(
        await page.locator('.sky [role=button] rect').evaluateAll((rects) =>
          rects.every((rect) => {
            const { x, y, width, height } = rect.getBBox(),
              m = rect.parentNode.transform.baseVal.getItem(0).matrix;
            return (
              Math.hypot(
                Math.max(0, Math.abs(m.e) - width / 2),
                Math.max(0, Math.abs(m.f) - height / 2),
              ) > 251
            );
          }),
        ),
        'Labels outside the outer ring',
      );
      assert(
        await page.evaluate(async () => {
          const icon = new Image();
          icon.src = '/maskable-512.png';
          await icon.decode();
          const c = document.createElement('canvas');
          c.width = c.height = 512;
          const ctx = c.getContext('2d');
          ctx.drawImage(icon, 0, 0);
          const pixels = ctx.getImageData(0, 0, 512, 512).data;
          let count = 0;
          for (let i = 0; i < 512 * 512; i++)
            if (pixels[4 * i + 1] > 100) {
              count++;
              if (
                Math.hypot((i % 512) - 256, Math.floor(i / 512) - 256) > 204.8
              )
                return false;
            }
          return count > 1000;
        }),
      );
      await page.screenshot({
        path: captures + 'preview-' + width + '.png',
        fullPage: true,
      });
      await page.evaluate(
        await (
          await import('node:fs/promises')
        ).readFile('node_modules/axe-core/axe.min.js', 'utf8'),
      );
      const audit = async () => {
        assert.deepEqual(
          await page.evaluate(async () =>
            (await axe.run()).violations.map((v) => [v.id, v.nodes[0].target]),
          ),
          [],
        );
        assert(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        );
      };
      await audit();
      const button = (name) => page.getByRole('button', { name, exact: true });
      const branch = (text) =>
        page
          .locator('.tree button,.network .bundle button')
          .filter({ hasText: text })
          .click();
      assert(
        await page.evaluate(
          () => document.documentElement.scrollHeight <= innerHeight,
        ),
      );
      assert.deepEqual(
        await page.locator('.scale b').allTextContents(),
        [0, 1, 2, 3, 4, 5].map((i) =>
          String(all.filter((e) => tier(ratings[e.id]?.score) === i).length),
        ),
      );
      await button('Modo claro').click();
      await audit();
      await button('Modo oscuro').click();
      await page.locator('.scale button').first().click();
      assert.match(
        await page.locator('.mapTitle').innerText(),
        new RegExp('^VulnAtlas\\s*' + all.filter(critical).length + ' CVE'),
      );
      await button('Limpiar').click();
      const capture = async (name) => {
        await page.locator('.network').waitFor();
        assert(
          await page.locator('.network foreignObject').evaluateAll((items) =>
            items.every((el, i) => {
              const a = el.getBoundingClientRect();
              return items.slice(i + 1).every((o) => {
                const b = o.getBoundingClientRect();
                return (
                  a.right <= b.left ||
                  b.right <= a.left ||
                  a.top >= b.bottom ||
                  b.top >= a.bottom
                );
              });
            }),
          ),
        );
        await page.screenshot({
          path: captures + '' + name + '-' + width + '.png',
          fullPage: true,
        });
        await audit();
      };
      await button('Explorar Redes').click();
      await capture('redes');
      assert.equal(await titleCount(), networkRows.length + ' CVE');
      function titleCount() {
        return page.locator('.hub span').innerText();
      }
      await button('Modo claro').click();
      await capture('redes-claro');
      assert(
        await page
          .locator('.inside .cosmos')
          .evaluate(
            (el) =>
              getComputedStyle(el).backgroundColor ===
              getComputedStyle(document.querySelector('.light'))
                .backgroundColor,
          ),
      );
      await button('Modo oscuro').click();
      await page.locator('.collections summary').click();
      assert.match(
        await page.locator('.collections').innerText(),
        /Mario Kart 7/,
      );
      await button('Pagos · 1 CVE').click();
      await branch('WooCommerce Payments');
      await branch('CVE-2023-28121');
      assert.match(await page.locator('.reading').innerText(), /5.6.2/);
      await button('Inicio').click();
      await button('Explorar Redes').click();
      assert.equal(
        await page.locator('.network .hub span').innerText(),
        networkRows.length + ' CVE',
      );
      await button('Lista').click();
      assert.ok((await page.locator('.tree button').count()) >= 8);
      await button('Red').click();
      await page
        .getByLabel('Severidad CVSS', { exact: true })
        .selectOption({ label: 'Crítico' });
      assert.equal(await page.locator('.atom:not(.t0)').count(), 0);
      assert.ok((await page.locator('.atom').count()) > 0);
      await capture('criticas');
      await page
        .getByLabel('Severidad CVSS', { exact: true })
        .selectOption({ label: 'Toda severidad' });
      await page
        .locator('.network button')
        .filter({ hasText: 'Cisco' })
        .press('Enter');
      await page.locator('.network button').first().click();
      await page.locator('.network button').first().press('Enter');
      await page.locator('.reading').waitFor();
      await button('Lista').click();
      await button('Red').click();
      assert.ok(await page.locator('.reading').isVisible());
      const hub = page.locator('.returnHub');
      const title = () => page.locator('.hub h1').innerText();
      const productName = await title();
      await hub.focus();
      await capture('volver-ficha');
      await hub.press('Enter');
      assert.equal(await page.locator('.reading').count(), 0);
      assert.equal(await title(), productName);
      await button('Volver a Cisco').click();
      assert.equal(await title(), 'Cisco');
      await button('Volver a Redes').press('Space');
      assert.equal(await title(), 'Redes');
      await button('Volver a Universo').click();
      await page.locator('.sky').waitFor();
      assert.equal(await hub.count(), 0);
      await button('Explorar Redes').click();
      await page
        .getByLabel('Severidad CVSS', { exact: true })
        .selectOption({ label: 'Crítico' });
      await branch('Cisco');
      assert.equal(await title(), 'Cisco');
      await hub.hover();
      await capture('volver-cisco');
      await hub.click();
      assert.equal(await title(), 'Redes');
      assert.equal(
        await page.locator('.hub span').innerText(),
        networkRows.filter(critical).length + ' CVE',
      );
      await hub.click();
      await page.locator('.sky').waitFor();
      assert.equal(
        await page
          .locator('.scale button')
          .first()
          .getAttribute('aria-pressed'),
        'true',
      );
      await button('Explorar Redes').click();
      assert.equal(await title(), 'Redes');
      await page.locator('input[type=search]').fill('Cisco');
      await page.locator('.bundle button').first().click();
      await hub.click();
      assert.equal(await title(), 'Redes');
      await hub.press('Enter');
      await page.locator('.sky').waitFor();
      assert.equal(
        await page.locator('input[type=search]').inputValue(),
        'Cisco',
      );
      assert.equal(
        await page
          .locator('.scale button')
          .first()
          .getAttribute('aria-pressed'),
        'true',
      );
      await button('Limpiar').click();
      await button('Explorar Redes').click();
      await button('Lista').click();
      await branch('Cisco');
      await page.locator('.returnList').click();
      assert.equal(await button('Lista').getAttribute('aria-pressed'), 'true');
      assert.equal(await page.locator('.branch h1').innerText(), 'Redes');
      await button('Inicio').click();
      await button('Explorar Código').press('Enter');
      await capture('codigo');
      await branch('Rust');
      await branch('Tokio');
      await branch('CVE-2021-45710');
      assert.match(await page.locator('.reading').innerText(), /1.13.1/);
      assert.match(
        await page.locator('.rating').first().innerText(),
        /CVSS:3.1/,
      );
      await button('Inicio').click();
      await button('Explorar Hardware').click();
      assert.match(await page.locator('.pending').innerText(), /Sin registros/);
      await branch('CPU');
      await branch('AMD Zen 2');
      const before = performance.now();
      await branch('CVE-2023-20593');
      assert.match(await page.locator('.reading').innerText(), /0x0830107B/);
      console.log(channel, 'select ms', Math.round(performance.now() - before));
      await audit();
      await page.screenshot({
        path: captures + 'hardware-' + width + '.png',
        fullPage: true,
      });
      const [popup] = await Promise.all([
        context.waitForEvent('page'),
        page.getByText('Aviso original ↗').click(),
      ]);
      await popup.waitForLoadState();
      assert.equal(new URL(popup.url()).hostname, 'www.amd.com');
      assert.equal(await popup.evaluate(() => window.opener === null), true);
      await popup.close();
      assert.equal(
        await page.locator('.reading h2').innerText(),
        'CVE-2023-20593',
      );
      await button('› CPU').click();
      assert.equal(await page.locator('.network .bundle button').count(), 2);
      await button('Inicio').click();
      await button('Explorar Software').click();
      await capture('software');
      await button('Siguiente').click();
      await button('Anterior').click();
      await branch('Videojuegos');
      await branch('Luanti');
      await branch('CVE-2026-41196');
      assert.match(await page.locator('.reading').innerText(), /5.15.2/);
      await button('Inicio').click();
      await button('Lista de CVE').click();
      assert.equal(await page.locator('.tree b').count(), 6);
      await button('Mostrar más avisos').click();
      assert.equal(await page.locator('.tree b').count(), 12);
      assert.deepEqual(errors, []);
    } finally {
      await browser?.close();
      server.close();
    }
  });
