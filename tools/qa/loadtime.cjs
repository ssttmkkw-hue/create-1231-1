// Level load time on a slow link: an older build against the current one.
//
//   npm run build
//   git worktree add /tmp/old <commit> && (cd /tmp/old && ln -s <repo>/node_modules . && npx vite build)
//   node tools/qa/loadtime.cjs /tmp/old/dist dist [level]
//
// Both builds are served gzipped (as GitHub Pages serves text files) from localhost; Chromium's
// network is throttled through the DevTools protocol; the cache is cold for every row.
// Writes docs/qa/load-time.json.
const http = require('http');
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const { chromium } = require('playwright');

const [oldDist, newDist, level = 'starlight'] = process.argv.slice(2);
if (!oldDist || !newDist) {
  console.error('usage: node tools/qa/loadtime.cjs <old dist> <new dist> [level]');
  process.exit(2);
}
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.m4a': 'audio/mp4', '.mp3': 'audio/mpeg', '.svg': 'image/svg+xml' };
const TEXT = ['.html', '.js', '.css', '.json', '.svg'];
function serve(root, port) {
  root = path.resolve(root);
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      let p = decodeURIComponent(req.url.split('?')[0]);
      if (p.endsWith('/')) p += 'index.html';
      const file = path.join(root, p);
      if (!file.startsWith(root) || !fs.existsSync(file)) {
        res.writeHead(404);
        return res.end();
      }
      const ext = path.extname(file);
      let body = fs.readFileSync(file);
      const head = { 'content-type': TYPES[ext] || 'application/octet-stream', 'cache-control': 'no-store' };
      if (TEXT.includes(ext)) {
        body = zlib.gzipSync(body);
        head['content-encoding'] = 'gzip';
      }
      head['content-length'] = body.length;
      res.writeHead(200, head);
      res.end(body);
    });
    srv.listen(port, '127.0.0.1', () => resolve(srv));
  });
}

const PROFILES = { 'slow-200kbit': 200e3 / 8, 'slow4g-1.6Mbit': 1.6e6 / 8, unthrottled: -1 };

(async () => {
  const servers = [await serve(oldDist, 4181), await serve(newDist, 4182)];
  const builds = { old: 'http://127.0.0.1:4181/', new: 'http://127.0.0.1:4182/' };
  const rows = [];
  for (const [profile, bytesPerSec] of Object.entries(PROFILES)) {
    for (const [build, url] of Object.entries(builds)) {
      const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
      const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
      const page = await context.newPage();
      const cdp = await context.newCDPSession(page);
      await cdp.send('Network.enable');
      if (bytesPerSec > 0) await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: bytesPerSec, uploadThroughput: bytesPerSec });
      let bytes = 0;
      cdp.on('Network.loadingFinished', (e) => {
        bytes += e.encodedDataLength;
      });
      const t0 = Date.now();
      await page.goto(url + '?q=low', { timeout: 600000 });
      await page.waitForSelector(`[data-play=${level}]`, { timeout: 600000 });
      const menuMs = Date.now() - t0;
      const menuBytes = bytes;
      const t1 = Date.now();
      await page.click(`[data-play=${level}]`);
      await page.waitForSelector('#begin', { timeout: 600000 });
      const row = { profile, build, level, menuSec: +(menuMs / 1000).toFixed(1), menuKB: Math.round(menuBytes / 1024), levelSec: +((Date.now() - t1) / 1000).toFixed(1), levelKB: Math.round((bytes - menuBytes) / 1024) };
      console.log(JSON.stringify(row));
      rows.push(row);
      await browser.close();
    }
  }
  fs.writeFileSync(path.join(__dirname, '..', '..', 'docs', 'qa', 'load-time.json'), JSON.stringify(rows, null, 1) + '\n');
  for (const s of servers) s.close();
})();
