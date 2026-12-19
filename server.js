import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const files = { '/': ['index.html', 'text/html'], '/app.js': ['app.js', 'text/javascript'], '/model.js': ['model.js', 'text/javascript'], '/style.css': ['style.css', 'text/css'] };
export function createServer() {
  return http.createServer(async (req, res) => {
    const port = req.socket.localPort;
    const host = req.headers.host;
    if (![ `127.0.0.1:${port}`, `localhost:${port}` ].includes(host)) { res.writeHead(403).end('Forbidden host'); return; }
    if (req.headers.origin && ![`http://127.0.0.1:${port}`, `http://localhost:${port}`].includes(req.headers.origin)) { res.writeHead(403).end('Forbidden origin'); return; }
    if (!['GET', 'HEAD'].includes(req.method)) { res.writeHead(405).end(); return; }
    const route = files[req.url?.split('?')[0]];
    if (!route) { res.writeHead(404).end(); return; }
    try {
      const body = await readFile(new URL(`public/${route[0]}`, import.meta.url));
      res.writeHead(200, { 'Content-Type': `${route[1]}; charset=utf-8`, 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'no-store', 'Content-Security-Policy': "default-src 'self'; script-src 'self'; style-src 'self'; connect-src 'none'; img-src 'self' data:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'" });
      res.end(req.method === 'HEAD' ? undefined : body);
    } catch { res.writeHead(500).end('Read failed'); }
  });
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const port = Number(process.env.PORT ?? 4318);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Invalid PORT / PORT 無效');
  const server = createServer();
  server.on('error', e => { console.error(`Leafnote: ${e.message}`); process.exitCode = 1; });
  server.listen(port, '127.0.0.1', () => console.log(`Leafnote → http://127.0.0.1:${port}\nOpen in your browser / 請用瀏覽器開啟。Ctrl+C to stop / 停止。`));
}
