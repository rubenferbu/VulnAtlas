import test from 'node:test';
import assert from 'node:assert/strict';
import { dataset } from '../../../scripts/kev.mjs';
import { catalog } from '../../../apps/web/src/domain/catalog.ts';
import { links, advisory } from '../../../apps/web/src/domain/advisory.ts';
const { entries, tsv } = await dataset();
const rows = catalog(tsv);
test('Every KEV record retains the source and explicit review status', () => {
  for (const row of rows) {
    const original = entries[row.id];
    assert.ok(original.shortDescription && original.requiredAction);
    const result = advisory(row, original);
    assert.ok(result.summary.includes(row.product));
    assert.ok(result.scope && result.action);
    if (result.scope.includes('sin traducción'))
      assert.match(result.scope, /verificada/);
  }
});
test('Missing fields and new English actions stay explicit', () => {
  const result = advisory(rows[0]);
  assert.match(result.summary, /no disponible/);
  assert.match(result.action, /no incluye/);
  assert.match(result.fix, /Sin versión/);
  assert.match(
    advisory(rows[0], { requiredAction: 'unseen' }).action,
    /pendiente/,
  );
});
test('Allow only verified destinations for validated IDs', () => {
  for (const id of [
    'javascript:alert(1)',
    'CVE-2025-43300/evil',
    'https://x',
    'CVE-2025-43300?url=x',
  ])
    assert.deepEqual(links(id), []);
  for (const row of rows)
    for (const [, url] of links(row.id)) {
      const u = new URL(url);
      assert.equal(u.protocol, 'https:');
      assert.ok(
        ['www.cisa.gov', 'nvd.nist.gov', 'support.apple.com'].includes(
          u.hostname,
        ),
      );
    }
});
test('Apple fix is scoped and product names retain commas', () => {
  const apple = rows.find((r) => r.id === 'CVE-2025-43300');
  assert.match(apple.product, /macOS/);
  assert.match(advisory(apple, entries[apple.id]).fix, /iPadOS 18.6.2/);
});
