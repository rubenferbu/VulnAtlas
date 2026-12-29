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

import { mkdir, readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
const preview = {
  "app.js": "351bef64872be593b854802ceb9ac8bc41d6d9de8ec8c9179debef303027f2c4",
  "style.css": "1e0bff07f81356d8f98ab424974bf758e86956ecea7d8763c8955003952bbe39",
  "avisos.txt": "849e3671d71824d663e2b0149b888f93e075251b41817a4c0d0be2ddbcede50d",
  "apple-touch-icon.png": "990bc129692fd204c2cfb497a094115e462fc0628a0fa5f79d1c0d8db2a0bc3d",
  "favicon-16.png": "f754bc6c91566ceb6b36125761d34b18dfd82a3baef244cf7a3214a25f827e42",
  "favicon-32.png": "1505b55860754485fcf1c0b644d6efc385e57c1052024f132226a04306c5559f",
  "favicon.svg": "07c86c24e0fed3f84b3a0d8c67a91d8be1e5a628c9a8c597c8a6a22e3f3abed7",
  "icon-192.png": "499f3aedd516da705b6f4054da32daad8784b2cd0d59c3114dcb3b7458f4c5df",
  "icon-512.png": "c519ecd54ac5315ff6861eb2f7fc9a9ad7e2350c007170249c835459b2ce1ad4",
  "index.html": "8a6c8f7ff88e0b4b39cb747387f7e5f8c8ee97e1879204cd614099275c3e985e",
  "manifest.webmanifest": "bc78dc48ddc13f506229739d675c3ecaa9b89f0b6fff111a8b399bd2a9c2ca30",
  "maskable-512.png": "20e34320c478e6fdfa521c4340649147f05c7b2cd16e3b4dc561f777b6e39072"
};
await mkdir(output + '/explorar', { recursive: true });
for (const [name, expected] of Object.entries(preview)) {
  const data = await readFile('explorar/' + name);
  if (createHash('sha256').update(data).digest('hex') !== expected)
    throw Error('RC3: ' + name);
  await writeFile(output + '/explorar/' + name, data);
}
