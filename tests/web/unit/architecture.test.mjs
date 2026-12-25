import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { posix } from 'node:path';
import ts from 'typescript';
const allowed = {
  domain: ['domain'],
  data: ['data', 'domain'],
  components: ['components', 'domain', 'react'],
  features: ['features', 'components', 'domain', 'react'],
  App: ['features', 'domain', 'react'],
  main: ['App', 'data', 'react-dom'],
};
function valid(file, dep) {
  const layer = file.split('/')[0].split('.')[0];
  const target = dep.startsWith('.')
    ? posix.join(posix.dirname(file), dep)
    : dep;
  return (
    !target.startsWith('..') &&
    allowed[layer]?.includes(target.split('/')[0].split('.')[0])
  );
}
test('Dependencies point towards the domain', () => {
  assert.equal(valid('domain/x.ts', '../components/Score'), false);
  assert.equal(valid('data/y.ts', '../../secret'), false);
  const root = 'apps/web/src/';
  const files = readdirSync(root, { recursive: true }).map((p) =>
    p.replaceAll('\\', '/'),
  );
  for (const path of [
    'main.tsx',
    'domain/atlas.ts',
    'features/graph/Explorer.tsx',
    'data/selection.ts',
  ])
    assert(files.includes(path));
  for (const f of files.filter((p) => /\.tsx?$/.test(p))) {
    assert(!/\.test\./.test(f));
    for (const dep of ts.preProcessFile(
      readFileSync(root + f, 'utf8'),
      true,
      true,
    ).importedFiles)
      assert(valid(f, dep.fileName), f + ' → ' + dep.fileName);
  }
});
