import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import handler from './api/garden.mjs';

// Só estes arquivos ficam públicos; .env e os módulos do servidor ficam de fora.
const files = new Map([
  ['/', ['index.html', 'text/html']],
  ['/app.js', ['app.js', 'text/javascript']],
  ['/plant.js', ['plant.js', 'text/javascript']],
  ['/stages.js', ['stages.js', 'text/javascript']],
  ['/style.css', ['style.css', 'text/css']],
  ['/favicon.svg', ['favicon.svg', 'image/svg+xml']],
  ['/example.svg', ['example.svg', 'image/svg+xml']],
]);
const port = Number(process.env.PORT) || 3210;
createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (url.pathname === '/api/garden' || url.pathname === '/api/garden.mjs')
    return handler(req, res);
  const file = files.get(url.pathname);
  if (!file) {
    res.writeHead(404);
    return res.end('Não encontrado');
  }
  if (!['GET', 'HEAD'].includes(req.method)) {
    res.writeHead(405, { Allow: 'GET, HEAD' });
    return res.end();
  }
  try {
    const data = await readFile(
      new URL(`./public/${file[0]}`, import.meta.url),
    );
    res.writeHead(200, {
      'Content-Type': `${file[1]}; charset=utf-8`,
      'X-Content-Type-Options': 'nosniff',
      'Content-Security-Policy':
        "default-src 'self'; img-src 'self' blob: data:; style-src 'self'; script-src 'self'; base-uri 'none'; frame-ancestors 'none'",
    });
    res.end(req.method === 'HEAD' ? undefined : data);
  } catch {
    res.writeHead(500);
    res.end('Não foi possível abrir esta página.');
  }
}).listen(port, '127.0.0.1', () =>
  console.log(`Jardim em http://localhost:${port}`),
);
