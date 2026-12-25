import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, stat } from 'node:fs/promises';
export const source =
  'https://raw.githubusercontent.com/cisagov/kev-data/main/known_exploited_vulnerabilities.json';
export const maxBytes = 8_000_000;
const hash = (b) => createHash('sha256').update(b).digest('hex');
function date(s) {
  assert(
    typeof s === 'string' &&
      /^\d{4}-\d\d-\d\d$/.test(s) &&
      new Date(s).toISOString().startsWith(s),
    'Fecha inválida',
  );
}
function field(s, n) {
  assert(
    typeof s === 'string' &&
      s.trim() &&
      s.length <= n &&
      !/[\p{Cc}\p{Cf}\u2028\u2029]/u.test(s),
    'Texto inválido',
  );
  return s;
}
export function parse(raw) {
  assert(Buffer.byteLength(raw) <= maxBytes);
  const { catalogVersion, dateReleased, count, vulnerabilities } =
    JSON.parse(raw);
  assert(
    typeof catalogVersion === 'string' &&
      /^\d{4}\.\d{2}\.\d{2}(?:\.\d+)?$/.test(catalogVersion),
  );
  assert(
    typeof dateReleased === 'string' &&
      /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?Z$/.test(dateReleased) &&
      Number.isFinite(Date.parse(dateReleased)),
  );
  date(dateReleased.slice(0, 10));
  assert(
    Array.isArray(vulnerabilities) &&
      count === vulnerabilities.length &&
      count > 0 &&
      count <= 10000,
    'Recuento inválido',
  );
  const entries = {},
    lines = [];
  for (const r of vulnerabilities) {
    const {
      cveID: id,
      vendorProject,
      product,
      dateAdded,
      cwes = [],
      requiredAction,
      shortDescription,
    } = r;
    assert(
      typeof id === 'string' &&
        /^CVE-\d{4}-\d{4,9}$/.test(id) &&
        !Object.hasOwn(entries, id),
      'ID inválido o repetido',
    );
    date(dateAdded);
    date(r.dueDate);
    assert(dateAdded <= dateReleased.slice(0, 10));
    assert(['Known', 'Unknown'].includes(r.knownRansomwareCampaignUse));
    field(r.vulnerabilityName, 512);
    assert(
      Array.isArray(cwes) &&
        cwes.length <= 32 &&
        cwes.every((c) => typeof c === 'string' && /^CWE-\d{1,6}$/.test(c)),
    );
    const codes = [...new Set(cwes)];
    const line = [
      id,
      field(vendorProject, 120),
      field(product, 256),
      dateAdded,
      codes[0] ?? 'Sin CWE',
    ].join('\t');
    lines.push(line);
    entries[id] = {
      shortDescription: field(shortDescription, 6000),
      requiredAction: field(requiredAction, 6000),
      cwes: codes,
      line,
    };
  }
  return {
    catalogVersion,
    dateReleased,
    count,
    entries,
    tsv: lines.join('\n'),
  };
}
export function verify(pack) {
  assert(
    pack.source === source &&
      typeof pack.raw === 'string' &&
      hash(pack.raw) === pack.sha256,
    'Integridad KEV',
  );
  assert(
    typeof pack.fetchedAt === 'string' &&
      new Date(pack.fetchedAt).toISOString() === pack.fetchedAt &&
      Date.parse(pack.fetchedAt) >= Date.parse(pack.dateReleased),
    'Fecha de adquisición inválida',
  );
  const d = parse(pack.raw);
  assert(
    d.count === pack.count &&
      d.dateReleased === pack.dateReleased &&
      d.catalogVersion === pack.catalogVersion,
  );
  return d;
}
export async function dataset() {
  const file = 'data/kev-full.json';
  assert((await stat(file)).size < maxBytes * 2 + 4096);
  const p = JSON.parse(await readFile(file, 'utf8'));
  return { ...verify(p), sha256: p.sha256, fetchedAt: p.fetchedAt };
}
