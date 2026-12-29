import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { assets } from './assets.mjs';
export function listen(port = 4173) {
  const { headers } = JSON.parse(readFileSync('vercel.json', 'utf8'));
  const policy = Object.fromEntries(
    headers[0].headers.map((h) => [h.key, h.value]),
  );
  const files = new Map();
  function add(path, name, type = 'text/html; charset=utf-8') {
    files.set(path, { type, body: readFileSync('dist/public/' + name) });
  }
  for (const [file, mime] of Object.entries({
    ...assets,
    'app.js': 'text/javascript',
    'style.css': 'text/css',
    'avisos.txt': 'text/plain; charset=utf-8',
    'robots.txt': 'text/plain',
  }))
    add('/' + file, file, mime);
  add('/', 'index.html');
  add('/explorar/', 'explorar/index.html');
  for (const [name, file] of [...files]) {
    if (name !== '/robots.txt' && name !== '/' && name !== '/explorar/')
      add('/explorar' + name, 'explorar' + name, file.type);
  }
  add('/404', '404.html');
  add('/metodo', 'metodo.html');
  for (const [, path] of files
    .get('/metodo')
    .body.toString()
    .matchAll(/href="(\/cve\/CVE-\d{4}-\d{4,9})"/g))
    add(path, path.slice(1) + '.html');
  const server = createServer((req, res) => {
    if (req.headers.host !== '127.0.0.1:' + server.address().port)
      return res.writeHead(403).end();
    if (!['GET', 'HEAD'].includes(req.method)) return res.writeHead(405).end();
    const match = files.get(req.url.split('?')[0]);
    const file = match ?? files.get('/404');
    res.writeHead(file === files.get('/404') ? 404 : 200, {
      ...policy,
      'Content-Type': file.type,
    });
    res.end(file.body);
  });
  return server.listen(port, '127.0.0.1');
}
