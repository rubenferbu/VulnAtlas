import assert from 'node:assert/strict';
import { readFile, lstat, readdir, stat } from 'node:fs/promises';
export function ratingData(text) {
  const rows = JSON.parse(text);
  assert(rows && typeof rows === 'object' && !Array.isArray(rows));
  for (const [id, r] of Object.entries(rows)) {
    assert(/^CVE-\d{4}-\d{4,9}$/.test(id));
    assert(
      typeof r.score === 'number' &&
        Number.isInteger(r.score * 10) &&
        r.score >= 0 &&
        r.score <= 10,
    );
    assert(
      typeof r.source === 'string' && /^[a-zA-Z0-9_.@-]{1,180}$/.test(r.source),
    );
    assert(
      typeof r.asOf === 'string' &&
        /^\d{4}-\d\d-\d\d$/.test(r.asOf) &&
        new Date(r.asOf).toISOString().startsWith(r.asOf),
    );
    assert(typeof r.vector === 'string' && r.vector.length < 500);
    assert(
      (r.version === '3.1' &&
        /^CVSS:3\.1\/AV:[NALP]\/AC:[LH]\/PR:[NLH]\/UI:[NR]\/S:[UC]\/C:[NLH]\/I:[NLH]\/A:[NLH]$/.test(
          r.vector,
        )) ||
        (r.version === '4.0' &&
          /^CVSS:4\.0\/AV:[NALP]\/AC:[LH]\/AT:[NP]\/PR:[NLH]\/UI:[NPA]\/VC:[NLH]\/VI:[NLH]\/VA:[NLH]\/SC:[NLH]\/SI:[NLH]\/SA:[NLH](?:\/[A-Z]+:[A-Z])*$/.test(
            r.vector,
          )),
    );
    assert(
      Object.keys(r).every((k) =>
        ['score', 'source', 'asOf', 'vector', 'version'].includes(k),
      ),
    );
  }
  return JSON.stringify(rows);
}
export async function ratings() {
  const file = 'data/cvss.json';
  assert((await stat(file)).size <= 8000000);
  return ratingData(await readFile(file, 'utf8'));
}
export function checkedOrigin(origin) {
  if (!origin) return '';
  const u = new URL(origin);
  assert(
    u.origin === origin &&
      /^https:\/\/[a-z0-9.-]+$/.test(origin) &&
      u.hostname
        .split('.')
        .every((s) => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(s)),
    'SITE_ORIGIN requiere origen HTTPS sin barra final',
  );
  return origin;
}
export async function beforePublicBuild() {
  async function inspect(p, depth) {
    let info;
    try {
      info = await lstat(p);
    } catch (e) {
      if (e.code === 'ENOENT') return;
      throw e;
    }
    assert(!info.isSymbolicLink(), 'Enlace en salida de publicación');
    if (info.isFile()) {
      assert(depth > 0 && info.nlink === 1);
      return;
    }
    assert(info.isDirectory());
    if (depth >= 0)
      for (const file of await readdir(p))
        await inspect(p + '/' + file, depth + 1);
  }
  await inspect('dist', -1);
  await inspect('dist/public', 0);
  checkedOrigin(process.env.SITE_ORIGIN);
}
export async function attribution() {
  const notices = new Map();
  for (const name of ['react', 'react-dom', 'scheduler']) {
    const file = new URL(
      'LICENSE',
      import.meta.resolve(name + '/package.json'),
    );
    const license = (await readFile(file, 'utf8')).trim();
    assert(
      license.includes('Permission is hereby granted') &&
        !license.includes('*/'),
    );
    notices.set(license, [...(notices.get(license) ?? []), name]);
  }
  return (
    '/*! ' +
    [...notices]
      .map(([license, names]) => names.join(', ') + '\n' + license)
      .join('\n') +
    '\n*/'
  );
}
