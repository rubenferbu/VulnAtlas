import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { verify } from '../../../scripts/kev.mjs';
const initial = JSON.parse(await readFile('data/kev-full.json', 'utf8'));
test('KEV rejects tampering and inconsistent metadata', () => {
  assert.equal(verify(initial).count, 1867);
  for (const patch of [
    { sha256: '' },
    { count: 0 },
    { source: 'https://example.invalid/' },
    { raw: initial.raw + ' ' },
  ])
    assert.throws(() => verify({ ...initial, ...patch }));
});
import { ratingData, checkedOrigin } from '../../../scripts/release-checks.mjs';
import { escape } from '../../../scripts/pages.mjs';
test('Texto editorial y origen de publicación', () => {
  assert.equal(
    escape('<ejemplo> & "texto"'),
    '&lt;ejemplo&gt; &amp; &quot;texto&quot;',
  );
  assert.equal(
    checkedOrigin('https://example.invalid'),
    'https://example.invalid',
  );
  for (const value of [
    'https://example.invalid/pagina',
    'https://example.invalid:444',
    'http://example.invalid',
    'https://nombre@example.invalid',
    'https://example.invalid?x=2',
  ])
    assert.throws(() => checkedOrigin(value));
});
test('Rechaza valores CVSS no válidos y metadatos incoherentes', async () => {
  const scores = JSON.parse(await readFile('data/cvss.json', 'utf8'));
  const id = Object.keys(scores)[0];
  for (const patch of [
    { score: 11 },
    { score: null },
    { vector: 'dato' },
    { asOf: '2026-02-30' },
    { source: '' },
  ])
    assert.throws(() =>
      ratingData(JSON.stringify({ [id]: { ...scores[id], ...patch } })),
    );
  assert.throws(() =>
    verify({ ...initial, fetchedAt: '2000-01-01T00:00:00.000Z' }),
  );
});
