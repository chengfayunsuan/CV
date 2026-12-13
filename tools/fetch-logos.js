#!/usr/bin/env node
/* 抓图标
   用法：node tools/fetch-logos.js          只抓还没有的
        node tools/fetch-logos.js --force  全部重抓
   产物：assets/logos/<域名>.<扩展名>
        data/logos.js（自动生成，别手改）
   抓不到的不影响站点，页面会退回首字母方块。

   走 curl 而不是 Node fetch：这台机器的 Node 验不过证书链，curl 用系统证书库能过。 */

const fs = require('fs');
const os = require('os');
const path = require('path');
const vm = require('vm');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const LOGO_DIR = path.join(ROOT, 'assets', 'logos');
const SITES = path.join(ROOT, 'data', 'sites.js');
const OUT = path.join(ROOT, 'data', 'logos.js');
const FORCE = process.argv.includes('--force');

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const MAX_BYTES = 400 * 1024;
const TIMEOUT_S = 5;
const CONCURRENCY = 8;

const TYPES = {
  'image/png': '.png',
  'image/svg+xml': '.svg',
  'image/x-icon': '.ico',
  'image/vnd.microsoft.icon': '.ico',
  'image/webp': '.webp',
  'image/jpeg': '.jpg',
  'image/gif': '.gif',
  'image/avif': '.avif'
};

/* 有些站 content-type 和内容对不上（Cloudflare 的 .ico 其实是 PNG），按文件头认 */
function sniff(buf) {
  if (buf.length < 4) return null;
  if (buf[0] === 0x89 && buf[1] === 0x50) return '.png';
  if (buf[0] === 0x00 && buf[1] === 0x00 && buf[2] === 0x01 && buf[3] === 0x00) return '.ico';
  if (buf[0] === 0x52 && buf[1] === 0x49 && buf[2] === 0x46 && buf[3] === 0x46) return '.webp';
  if (buf[0] === 0xff && buf[1] === 0xd8) return '.jpg';
  if (buf[0] === 0x47 && buf[1] === 0x49 && buf[2] === 0x46) return '.gif';
  const head = buf.slice(0, 200).toString('utf8').trim();
  if (head.startsWith('<svg') || head.startsWith('<?xml')) return '.svg';
  return null;
}

let seq = 0;

function curlGet(url, accept) {
  const tmp = path.join(os.tmpdir(), `navlogo-${process.pid}-${seq++}.bin`);
  try {
    const meta = execFileSync('curl', [
      '-sL',
      '--connect-timeout', '3',
      '--max-time', String(TIMEOUT_S),
      '--max-filesize', String(MAX_BYTES),
      '-A', UA,
      '-H', 'accept: ' + accept,
      '-o', tmp,
      '-w', '%{http_code}\t%{content_type}\t%{size_download}',
      url
    ], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: (TIMEOUT_S + 3) * 1000 });

    const [code, type, size] = (meta || '').split('\t');
    if (code !== '200') return null;
    if (Number(size) > MAX_BYTES) return null;

    const buf = fs.readFileSync(tmp);
    if (!buf.length) return null;
    return { type: (type || '').split(';')[0].trim().toLowerCase(), buf };
  } catch {
    return null;
  } finally {
    try { fs.unlinkSync(tmp); } catch { /* 临时文件可能没生成 */ }
  }
}

/* 从首页 HTML 里捞 <link rel="icon">，apple-touch-icon 优先（通常是大图） */
function iconsFromPage(origin) {
  const r = curlGet(origin, 'text/html,application/xhtml+xml');
  if (!r || !r.buf.length) return [];

  const html = r.buf.toString('utf8').slice(0, 300000);
  const tags = html.match(/<link\b[^>]*>/gi) || [];
  const found = [];

  for (const t of tags) {
    if (!/rel\s*=\s*["'][^"']*icon[^"']*["']/i.test(t)) continue;
    const href = (t.match(/href\s*=\s*["']([^"']+)["']/i) || [])[1];
    if (!href || /^data:/i.test(href)) continue;
    let abs;
    try {
      abs = new URL(href, origin).href;
    } catch {
      continue;
    }
    found.push({ url: abs, score: /apple-touch-icon/i.test(t) ? 2 : 1 });
  }

  return found.sort((a, b) => b.score - a.score).map(x => x.url);
}

function resolveLogo(siteUrl) {
  const origin = new URL(siteUrl).origin;

  const direct = curlGet(origin + '/favicon.ico', 'image/*,*/*;q=0.8');
  if (direct && TYPES[direct.type]) return direct;

  for (const href of iconsFromPage(origin)) {
    const r = curlGet(href, 'image/*,*/*;q=0.8');
    if (r && TYPES[r.type]) return r;
  }
  return null;
}

function existing(host) {
  if (!fs.existsSync(LOGO_DIR)) return null;
  return fs.readdirSync(LOGO_DIR).find(n => n.startsWith(host + '.')) || null;
}

async function pool(items, n, fn) {
  let i = 0;
  await Promise.all(Array.from({ length: n }, async () => {
    while (i < items.length) await fn(items[i++]);
  }));
}

(async () => {
  const sandbox = { window: {} };
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync(SITES, 'utf8'), sandbox);
  const NAV = sandbox.window.NAV;

  fs.mkdirSync(LOGO_DIR, { recursive: true });

  const map = {};
  const hosts = [];
  const seen = new Set();

  (NAV.groups || []).forEach(g => (g.subs || []).forEach(sub => (sub.sites || []).forEach(s => {
    try {
      const h = new URL(s.url).hostname;
      if (!seen.has(h)) {
        seen.add(h);
        hosts.push({ host: h, url: s.url });
      }
    } catch {
      console.log('地址无效，跳过：' + s.url);
    }
  })));

  console.log(`待处理 ${hosts.length} 个域名\n`);

  await pool(hosts, CONCURRENCY, async (item) => {
    const hit = !FORCE && existing(item.host);
    if (hit) {
      map[item.host] = hit;
      console.log('已有   ' + item.host);
      return;
    }
    const r = resolveLogo(item.url);
    if (!r) {
      console.log('抓不到 ' + item.host + '（页面会退回首字母）');
      return;
    }
    const file = item.host + (sniff(r.buf) || TYPES[r.type]);
    fs.writeFileSync(path.join(LOGO_DIR, file), r.buf);
    map[item.host] = file;
    console.log('抓到   ' + item.host + ' → ' + file + '  ' + (r.buf.length / 1024).toFixed(1) + 'KB');
  });

  const sorted = {};
  Object.keys(map).sort().forEach(k => { sorted[k] = map[k]; });

  fs.writeFileSync(
    OUT,
    '/* 自动生成，勿手改。node tools/fetch-logos.js 重新抓。 */\nwindow.LOGOS = ' +
      JSON.stringify(sorted, null, 2) + ';\n'
  );

  console.log(`\n完成：${Object.keys(sorted).length}/${hosts.length} 个域名有图标`);
})();
