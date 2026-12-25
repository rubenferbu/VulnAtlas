import { mkdir, writeFile, readFile, readdir, lstat } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { assets } from './assets.mjs';
import { selection } from '../apps/web/src/data/selection.ts';
import { verifiedLink } from '../apps/web/src/domain/atlas.ts';
export const escape = (s) =>
  s
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
export async function pages(output, details) {
  const origin = process.env.SITE_ORIGIN || '';
  if (origin) {
    const u = new URL(origin);
    assert(
      u.protocol === 'https:' && u.origin === origin && !u.port,
      'SITE_ORIGIN requiere origen HTTPS sin barra final',
    );
  }
  const urls = [],
    files = new Set([
      ...Object.keys(assets),
      'style.css',
      'app.js',
      'robots.txt',
      'avisos.txt',
    ]);
  const shell = await readFile('apps/web/public/index.html', 'utf8');
  const head = shell.slice(0, shell.indexOf('<title>'));
  const tail = shell.slice(
    shell.indexOf('<meta name="author"'),
    shell.indexOf('</head>'),
  );
  async function page(path, title, desc, body) {
    const file = path === '/' ? 'index.html' : path.slice(1) + '.html';
    files.add(file);
    const valid = path !== '/404';
    if (valid) urls.push(path);
    const t = escape(title + ' · RUBENS'),
      d = escape(desc),
      image = origin + '/icon-512.png';
    const meta =
      '<title>' +
      t +
      '</title><meta name="robots" content="noindex,nofollow"><meta name="description" content="' +
      d +
      '"><meta property="og:site_name" content="RUBENS · VulnAtlas"><meta property="og:type" content="website"><meta property="og:title" content="' +
      t +
      '"><meta property="og:description" content="' +
      d +
      '"><meta property="og:image" content="' +
      image +
      '"><meta property="og:image:alt" content="RF · Rubén Fernández Buzón"><meta name="twitter:card" content="summary"><meta name="twitter:title" content="' +
      t +
      '"><meta name="twitter:description" content="' +
      d +
      '"><meta name="twitter:image" content="' +
      image +
      '">' +
      (origin && valid
        ? '<link rel="canonical" href="' +
          origin +
          path +
          '"><meta property="og:url" content="' +
          origin +
          path +
          '">'
        : '');
    await writeFile(
      output + '/' + file,
      head + meta + tail + '</head><body>' + body + '</body></html>',
    );
  }
  const docs = selection.filter((n) =>
    ['CVE-2023-28121', 'CVE-2023-20593', 'CVE-2021-45710'].includes(n.id),
  );
  assert.equal(docs.length, 3);
  const index = docs
    .map(
      (n) =>
        '<li><a href="/cve/' +
        n.id +
        '">' +
        n.id +
        ' · ' +
        escape(n.product) +
        '</a></li>',
    )
    .join('');
  const wrap = (body) =>
    '<div id="root"><div><main class="article"><a href="/">RUBENS · Volver al mapa</a>' +
    body +
    '<footer>Rubén Fernández Buzón · <a href="/metodo">Método y fuentes</a></footer></main></div></div>';
  await mkdir(output + '/cve', { recursive: true });
  await page(
    '/',
    'VulnAtlas | Mapa de vulnerabilidades',
    'Explora sistemas, software, hardware, código y redes. Consulta avisos, severidad y medidas de mitigación en español.',
    '<div id="root"><h1>VulnAtlas</h1><a href="/metodo">Método y fuentes</a><ul>' +
      index +
      '</ul></div><script src="/app.js"></script>',
  );
  await page(
    '/metodo',
    'Cómo preparo VulnAtlas',
    'Fuentes, criterios y límites de la biblioteca visual de Rubén Fernández Buzón.',
    wrap(
      '<h1>Método y fuentes</h1><p>Uso este atlas para estudiar cómo se relacionan los productos y sus avisos. Agrupo por identificador CVE. Cada rama puede incluir el mismo aviso, pero el total lo cuenta una vez.</p><p>Datos de <a href="https://github.com/cisagov/kev-data" target="_blank" rel="noopener noreferrer">CISA KEV</a> del ' +
        escape(details.dateReleased.slice(0, 10)) +
        ' (CC0). KEV documenta explotación conocida. CVSS mide severidad técnica. CVSS es propiedad de FIRST.Org, Inc. y se usa con su permiso. Las fichas muestran la puntuación y el vector cuando constan. Sin valoración significa que falta una puntuación en esta copia.</p><p>Los resúmenes en español distinguen la revisión editorial de las traducciones pendientes. Consulta el aviso del fabricante antes de aplicar cambios. Revisión del método · 25/12/2026.</p><p lang="en">This product uses data from the NVD API but is not endorsed or certified by the NVD.</p><p><a href="/avisos.txt">Avisos de terceros</a></p><h2>Fichas de consulta</h2><ul>' +
        index +
        '</ul>',
    ),
  );
  for (const n of docs) {
    assert(verifiedLink(n.url) && n.summary && n.action && n.fix);
    await page(
      '/cve/' + n.id,
      n.id + ' | ' + n.product,
      n.summary,
      wrap(
        '<h1>' +
          n.id +
          '</h1><h2>' +
          escape(n.product) +
          '</h2><p>' +
          escape(n.summary) +
          '</p><h2>Medidas y versiones</h2><p>' +
          escape(n.action) +
          '</p><p>' +
          escape(n.fix) +
          '</p><p>Resumen en español de RUBENS · <a target="_blank" rel="noopener noreferrer" href="' +
          escape(n.url) +
          '">' +
          escape(n.source) +
          '</a> · ' +
          escape(n.date) +
          '</p>',
      ),
    );
  }
  await page(
    '/404',
    'Página no encontrada',
    'Esta ruta no está disponible.',
    wrap('<h1>Página no encontrada</h1>'),
  );
  await writeFile(output + '/robots.txt', 'User-agent: *\nAllow: /\n');
  if (origin) {
    files.add('sitemap.xml');
    await writeFile(
      output + '/sitemap.xml',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
        urls
          .map((path) => '<url><loc>' + origin + path + '</loc></url>')
          .join('') +
        '</urlset>',
    );
  }
  for (const p of await readdir(output, { recursive: true })) {
    const item = await lstat(output + '/' + p);
    assert(
      !item.isSymbolicLink() &&
        (item.isDirectory() ? p === 'cve' : files.has(p.replaceAll('\\', '/'))),
      'Salida pública inesperada ' + p,
    );
  }
}
