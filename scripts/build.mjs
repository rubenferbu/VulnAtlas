import { attribution, ratings, beforePublicBuild } from './release-checks.mjs';
import { assets } from './assets.mjs';
import { build } from 'esbuild';
import { copyFile, writeFile } from 'node:fs/promises';
import { dataset } from './kev.mjs';
const { tsv: kev, ...details } = await dataset();
const output = 'dist/public';
await beforePublicBuild();
await build({
  footer: { js: await attribution() },
  entryPoints: ['apps/web/src/main.tsx'],
  bundle: true,
  minify: true,
  outfile: output + '/app.js',
  define: {
    CVSS_DATA: await ratings(),
    KEV_DETAILS: JSON.stringify(details),
    KEV_TSV: JSON.stringify(kev),
  },
});
for (const name of Object.keys(assets))
  await copyFile('apps/web/public/' + name, output + '/' + name);
await copyFile('apps/web/public/index.html', output + '/index.html');
await copyFile('apps/web/src/styles/style.css', output + '/style.css');

await writeFile(
  output + '/avisos.txt',
  (await attribution()).slice(4, -3) + '\n',
);
await (await import('./pages.mjs')).pages(output, details);
