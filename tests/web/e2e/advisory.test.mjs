import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { chromium } from 'playwright-core';
import { listen } from '../../../scripts/serve.mjs';
test('Chrome · local selection and isolated external tabs', async () => {
  const server = listen(0);
  await once(server, 'listening');
  let browser;
  try {
    browser = await chromium.launch({ channel: 'chrome' });
    const context = await browser.newContext({
      viewport: { width: 1366, height: 844 },
    });
    await context.route(/^https:/, (route) =>
      route.fulfill({
        contentType: 'text/plain',
        body: 'Offline navigation test',
      }),
    );
    const page = await context.newPage();
    const url = 'http://127.0.0.1:' + server.address().port + '/';
    await page.goto(url);
    await page.getByRole('button', { name: 'Solo KEV' }).click();
    const id = 'CVE-2025-43300';
    await page.getByLabel('Fabricante o proyecto').selectOption('Apple');
    await page.getByRole('searchbox').fill(id);
    await page.locator('.tree button').first().click({ timeout: 8000 });
    assert.equal(context.pages().length, 1);
    const card = page.locator('.advisory');
    assert.equal(await card.locator('h2').innerText(), id);
    assert.match(await card.innerText(), /iPadOS 18.6.2/);
    await card.locator('summary').click();
    assert.match(await card.innerText(), /Image I\/O/);
    const links = card.locator('a');
    assert.equal(await links.count(), 3);
    for (const link of await links.all()) {
      assert.equal(await link.getAttribute('target'), '_blank');
      assert.equal(await link.getAttribute('rel'), 'noopener noreferrer');
      const [tab] = await Promise.all([
        context.waitForEvent('page'),
        link.click(),
      ]);
      await tab.waitForLoadState();
      assert.equal(await tab.evaluate(() => window.opener === null), true);
      assert.equal(
        (await tab.locator('body').innerText()).trim(),
        'Offline navigation test',
      );
      assert.equal(tab.url(), await link.getAttribute('href'));
      await tab.close();
      assert.equal(page.url(), url);
      assert.equal(await card.locator('h2').innerText(), id);
      assert.equal(
        await page.getByLabel('Fabricante o proyecto').inputValue(),
        'Apple',
      );
      assert.ok(await card.locator('details[open]').count());
    }
  } finally {
    await browser?.close();
    server.close();
  }
});
