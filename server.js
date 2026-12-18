'use strict';
// 纯静态服务器：只提供 index.html 与 static/ 下的文件，不再包含任何动态接口。
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const https = require('node:https');

const ROOT = __dirname;
const PORT = Number(process.env.PORT || 58585);
const HTTP_PORT = Number(process.env.HTTP_PORT || 58584);
const CERT = process.env.MCGEN_CERT || (process.platform === 'win32' ? 'D:\\mkcert\\localhost.pem' : '');
const KEY = process.env.MCGEN_KEY || (process.platform === 'win32' ? 'D:\\mkcert\\localhost-key.pem' : '');
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.md': 'text/markdown; charset=utf-8', '.png': 'image/png', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.woff': 'font/woff', '.woff2': 'font/woff2', '.otf': 'font/otf', '.ttf': 'font/ttf' };

function bad(message) { return Object.assign(new Error(message), { status: 400 }); }
function parsePath(target) {
  if (!target.startsWith('/') || target.startsWith('//') || /%(?![a-f0-9]{2})/i.test(target)) throw bad('Malformed URL');
  let decoded;
  try { decoded = decodeURIComponent(target.split('?')[0]); } catch { throw bad('Malformed URL encoding'); }
  if (/[\\\u0000-\u001f]/.test(decoded) || decoded.split('/').some(part => part === '..' || part === '.')) throw bad('Invalid path');
  return decoded;
}
function staticFile(pathname) {
  if (pathname === '/') pathname = '/index.html';
  if (pathname !== '/index.html' && !pathname.startsWith('/static/')) return null;
  if (pathname.split('/').some(part => part.startsWith('.') && part)) return null;
  const file = path.resolve(ROOT, `.${pathname}`);
  return file.startsWith(`${ROOT}${path.sep}`) ? file : null;
}
function send(req, res, status, type, body, headers = {}) {
  const data = Buffer.isBuffer(body) ? body : Buffer.from(body);
  res.writeHead(status, { 'Content-Type': type, 'Content-Length': data.length, 'X-Content-Type-Options': 'nosniff', ...headers });
  res.end(req.method === 'HEAD' ? undefined : data);
}
async function handler(req, res) {
  try {
    if (!['GET', 'HEAD'].includes(req.method)) return send(req, res, 405, 'text/plain', 'Method not allowed', { Allow: 'GET, HEAD' });
    const pathname = parsePath(req.url);
    const file = staticFile(pathname);
    if (!file) return send(req, res, 404, 'text/plain', 'Not found');
    const real = await fs.promises.realpath(file);
    const isIndex = pathname === '/index.html' || pathname === '/';
    const allowedRoot = await fs.promises.realpath(isIndex ? path.join(ROOT, 'index.html') : path.join(ROOT, 'static'));
    const compareReal = process.platform === 'win32' ? real.toLowerCase() : real;
    const compareRoot = process.platform === 'win32' ? allowedRoot.toLowerCase() : allowedRoot;
    if (isIndex ? compareReal !== compareRoot : !compareReal.startsWith(`${compareRoot}${path.sep}`)) return send(req, res, 404, 'text/plain', 'Not found');
    send(req, res, 200, MIME[path.extname(real).toLowerCase()] || 'application/octet-stream', await fs.promises.readFile(real));
  } catch (error) {
    const status = error.status || (['ENOENT', 'ENOTDIR', 'EISDIR'].includes(error.code) ? 404 : 500);
    send(req, res, status, 'text/plain; charset=utf-8', status === 400 ? error.message : status === 404 ? 'Not found' : 'Server error');
  }
}
// HTTP 入口：按请求主机名跳 HTTPS；HTTPS 不可用时保留在 HTTP（不跳转）
function createHttpEntry(httpsPort, serve) {
  const probeCache = new Map();
  const probeHttps = (host) => new Promise(resolve => {
    const target = host === 'localhost' ? '127.0.0.1' : host;
    const req = https.request({ host: target, port: httpsPort, path: '/', method: 'HEAD', rejectUnauthorized: false, timeout: 1500 }, res => {
      res.resume();
      resolve(true);
    });
    req.on('error', () => resolve(false));
    req.on('timeout', () => { req.destroy(); resolve(false); });
    req.end();
  });
  const isHttpsAvailable = (host) => {
    const cached = probeCache.get(host);
    if (cached && Date.now() - cached.at < 2000) return cached.promise;
    const promise = probeHttps(host);
    probeCache.set(host, { at: Date.now(), promise });
    return promise;
  };
  return (req, res) => {
    const host = (req.headers.host || 'localhost').replace(/:\d+$/, '');
    void isHttpsAvailable(host).then(available => {
      if (!available) return serve(req, res);
      res.writeHead(302, { Location: `https://${host}:${httpsPort}${req.url || '/'}` });
      res.end();
    });
  };
}

async function selfTest() {
  const assert = require('node:assert/strict');
  for (const target of ['/%', '/%ff', '/../server.js', '/%2e%2e/server.js', '/static/%5c..%5cserver.js', '//evil.test/']) assert.throws(() => parsePath(target));
  for (const target of ['/server.js', '/serve.py', '/tests/test.js', '/certs/key.pem', '/pic.svg']) assert.equal(staticFile(target), null);
  assert.equal(staticFile('/'), path.join(ROOT, 'index.html'));
  assert.equal(staticFile('/static/js/i18n/zh_hans.json'), path.join(ROOT, 'static', 'js', 'i18n', 'zh_hans.json'));
  let response;
  await handler({ method: 'GET', url: '/%' }, { writeHead: status => { response = status; }, end() {} });
  assert.equal(response, 400);
  await handler({ method: 'POST', url: '/' }, { writeHead: status => { response = status; }, end() {} });
  assert.equal(response, 405);
  await handler({ method: 'GET', url: '/pic.svg' }, { writeHead: status => { response = status; }, end() {} });
  assert.equal(response, 404);
  let headBody;
  await handler({ method: 'HEAD', url: '/' }, { writeHead: status => { response = status; }, end: body => { headBody = body; } });
  assert.equal(response, 200);
  assert.equal(headBody, undefined);
  console.log('Self-test passed (paths, GET/HEAD, static files only).');
}
if (require.main === module) {
  if (process.argv.includes('--self-test')) selfTest().catch(error => { console.error(error); process.exitCode = 1; });
  else {
    const host = process.env.HOST || (process.platform === 'win32' ? '127.0.0.1' : '0.0.0.0');
    const useHttps = Boolean(CERT && KEY) && fs.existsSync(KEY) && fs.existsSync(CERT);
    if (useHttps) {
      https.createServer({ key: fs.readFileSync(KEY), cert: fs.readFileSync(CERT) }, handler).listen(PORT, host, () => console.log(`https://${host}:${PORT}/`));
      http.createServer(createHttpEntry(PORT, handler)).listen(HTTP_PORT, host, () => console.log(`http://${host}:${HTTP_PORT}/（按主机名跳 HTTPS，HTTPS 不可用时保留 HTTP）`));
    } else {
      http.createServer(handler).listen(PORT, host, () => console.log(`http://${host}:${PORT}/`));
    }
  }
}
