import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';

const output = 'dist/rc3';
const preview = {
  "app.js": "41c167630f480530b7ade05976c2b971c6da6201ebf0f2628d3215e16d9a5b05",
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

const digest = data => createHash('sha256').update(data).digest('hex');
assert.equal(digest(JSON.stringify(preview, null, 2)), 'ab309c86906b8fac673d3003b748e528006615528d60adde1f18a877f460f9ef');
await mkdir(output + '/explorar', { recursive: true });
await writeFile(output + '/robots.txt', 'User-agent: *\nAllow: /\n');
assert.deepEqual((await readdir(output)).sort(), ['explorar', 'robots.txt']);
for (const [name, expected] of Object.entries(preview)) {
  const bytes = await readFile('explorar/' + name);
  assert.equal(digest(bytes), expected, name);
  await writeFile(output + '/explorar/' + name, bytes);
}
assert.deepEqual((await readdir(output + '/explorar')).sort(), Object.keys(preview).sort());
console.log('RC3 12/12 SHA-256 OK');
