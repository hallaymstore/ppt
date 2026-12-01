import { createServer } from 'node:http';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { extname, join, normalize, sep } from 'node:path';
const root = join(process.cwd(), 'dist');
const mime = { '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.css':'text/css; charset=utf-8', '.svg':'image/svg+xml', '.png':'image/png', '.webp':'image/webp', '.json':'application/json; charset=utf-8', '.woff2':'font/woff2', '.mp3':'audio/mpeg', '.wasm':'application/wasm', '.riv':'application/octet-stream', '.ico':'image/x-icon' };
createServer((req,res) => {
  const path = normalize(decodeURIComponent((req.url || '/').split('?')[0])).replace(/^([/\\])+/, '');
  if (path.split(sep).includes('..')) { res.writeHead(403); res.end(); return; }
  const target = join(root, path);
  const file = target.startsWith(root + sep) && existsSync(target) && statSync(target).isFile() ? target : join(root,'index.html');
  res.setHeader('Content-Type', mime[extname(file)] || 'application/octet-stream');
  res.setHeader('Cache-Control', file.endsWith('.webp') ? 'public, max-age=31536000, immutable' : 'no-cache');
  createReadStream(file).pipe(res);
}).listen(Number(process.env.PORT) || 10000, '0.0.0.0');
