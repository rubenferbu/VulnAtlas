import test from 'node:test';
import assert from 'node:assert/strict';
import { dataset } from '../../../scripts/kev.mjs';
import { atlas, selection } from '../../../apps/web/src/data/selection.ts';
import {
  verifiedLink,
  search,
  areas,
} from '../../../apps/web/src/domain/atlas.ts';
const rows = atlas((await dataset()).tsv);
test('One ID for Apache and KEV', () => {
  assert.equal(rows.length, 1882);
  assert.equal(new Set(rows.map((r) => r.id)).size, 1882);
  assert.equal(rows.filter((r) => r.kev).length, 1867);
  const log = search(rows, 'CVE-2021-45046');
  assert.equal(log.length, 1);
  assert.equal(log[0].kev.vendor, 'Apache');
  assert.equal(log[0].notices[0].family, 'Java');
});
test('Scopes overlap without inferring a language', () => {
  assert.deepEqual(
    areas.map((a) => search(rows, '', a).length),
    [11, 38, 283, 1562, 220],
  );
  assert.equal(
    search(rows, '', 'Código', 'Rust')[0].notices[0].kind,
    'Dependencia',
  );
  assert.equal(search(rows, '', 'Hardware', 'CPU').length, 2);
  for (const a of ['Hardware', 'Redes'])
    assert.equal(search(rows, 'R7000', a).length, 1);
  assert.equal(search(rows, 'R7000', 'Código').length, 0);
});
test('Primary sources and scope notes', () => {
  for (const n of selection)
    assert.ok(
      verifiedLink(n.url) &&
        n.action &&
        n.fix &&
        n.summary &&
        n.source &&
        Number.isFinite(Date.parse(n.date)),
    );
  for (const url of [
    'javascript:alert(1)',
    'https://rustsec.org.evil.example/',
    'https://a@nodejs.org/',
    'http://www.intel.com',
  ])
    assert.equal(verifiedLink(url), false);
});

test('Applications are classified by product and mobile browser counts once', () => {
  for (const f of [
    'Aplicaciones móviles',
    'Aplicaciones de escritorio',
    'Aplicaciones web',
    'Navegadores',
    'Videojuegos',
  ])
    assert.ok(search(rows, '', 'Software', f).length);
  assert.equal(search(rows, 'CVE-2024-8897').length, 1);
  assert.equal(search(rows, '', 'Hardware', 'Consolas').length, 0);
});
import { tier } from '../../../apps/web/src/domain/severity.ts';
test('CVSS boundaries and missing values', () =>
  assert.deepEqual(
    [10, 9, 8.9, 7, 6.9, 4, 3.9, 0.1, 0, undefined, NaN, -1, 11].map(tier),
    [0, 0, 1, 1, 2, 2, 3, 3, 4, 5, 5, 5, 5],
  ));

test('Colecciones con evidencia sin duplicar identificadores', () => {
  assert.equal(search(rows, '', 'Software', 'Pagos')[0].id, 'CVE-2023-28121');
  assert.equal(search(rows, '', 'Redes', 'VPN')[0].id, 'CVE-2023-27997');
  assert.equal(search(rows, '', 'Redes', 'HTTP').length, 5);
  assert.equal(search(rows, '', 'Redes', 'DNS').length, 0);
  assert.equal(search(rows, 'CVE-2023-27997').length, 1);
});

test('Implementaciones verificadas y aviso de consola independiente', () => {
  for (const [family, id] of [
    ['PHP', 'CVE-2024-4577'],
    ['SQL', 'CVE-2025-1094'],
    ['Java', 'CVE-2026-91484'],
    ['Kotlin', 'CVE-2022-3171'],
    ['Kotlin', 'CVE-2022-3510'],
  ])
    assert.equal(search(rows, id, 'Código', family).length, 1);
  assert.equal(selection.length, 18);
  assert.equal(search(rows, 'CWE-89', 'Código', 'SQL').length, 1);
});
