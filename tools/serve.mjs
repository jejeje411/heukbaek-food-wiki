import http from 'node:http';
import path from 'node:path';
import { createReadStream } from 'node:fs';
import { realpath, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const project = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const directory = process.argv[2];
if (!['src', 'dist'].includes(directory)) throw new Error('src 또는 dist 폴더를 선택하세요.');
const root = await realpath(path.join(project, directory));
const position = process.argv.indexOf('--port');
const port = Number(position >= 0 ? process.argv[position + 1] : 5180);
if (!Number.isInteger(port) || port < 0 || port > 65535) throw new Error('올바른 포트 번호를 입력하세요.');
const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.webp': 'image/webp', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.png': 'image/png', '.svg': 'image/svg+xml', '.ico': 'image/x-icon',
  '.woff2': 'font/woff2'
};
const server = http.createServer(async (request, response) => {
  const reject = (code, text) => { response.writeHead(code, { 'Content-Type': 'text/plain; charset=utf-8' }); response.end(text); };
  if (!['GET', 'HEAD'].includes(request.method)) {
    response.setHeader('Allow', 'GET, HEAD'); reject(405, '허용되지 않는 요청입니다.'); return;
  }
  let pathname;
  try { pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname); }
  catch { reject(400, '잘못된 주소입니다.'); return; }
  if (pathname.includes('\0') || pathname.split('/').some(part => part.startsWith('.'))) {
    reject(404, '파일을 찾을 수 없습니다.'); return;
  }
  try {
    let file = path.resolve(root, '.' + pathname);
    if (file !== root && !file.startsWith(root + path.sep)) { reject(404, '파일을 찾을 수 없습니다.'); return; }
    if ((await stat(file)).isDirectory()) file = path.join(file, 'index.html');
    const resolved = await realpath(file);
    if (!resolved.startsWith(root + path.sep)) { reject(404, '파일을 찾을 수 없습니다.'); return; }
    const info = await stat(resolved);
    if (!info.isFile()) { reject(404, '파일을 찾을 수 없습니다.'); return; }
    response.writeHead(200, {
      'Content-Type': types[path.extname(file)] || 'application/octet-stream',
      'Content-Length': info.size, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff'
    });
    if (request.method === 'HEAD') { response.end(); return; }
    const stream = createReadStream(resolved);
    stream.on('error', () => response.destroy());
    stream.pipe(response);
  } catch (error) {
    reject(['ENOENT', 'ENOTDIR'].includes(error.code) ? 404 : 500, '파일을 불러올 수 없습니다.');
  }
});
server.on('error', error => { console.error(error.code === 'EADDRINUSE' ? '이미 사용 중인 포트입니다. 다른 포트를 선택하세요.' : error.message); process.exitCode = 1; });
server.listen(port, '127.0.0.1', () => console.log(`흑백요리사 위키: http://127.0.0.1:${server.address().port}/ (${directory})`));
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => server.close());
