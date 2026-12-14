/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 《听觉范围》频率驱动的动画与器材画面：截图证据（判据侧）
 * 每一步都是真改滑杆后重画，不是贴片；整页截图先回页顶，md5 查重，页面错误 0。
 */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const http = require('http');
const AC = '声学实验台.html';
const dir = path.join(__PROJECT_DIR__, 'shots');
if (!fs.existsSync(dir)) fs.mkdirSync(dir);
const shots = [], errs = [];
const server = http.createServer((req, res) => {
  const u = new URL(req.url, 'http://127.0.0.1');
  const rel = decodeURIComponent(u.pathname).replace(/^\//, '') || AC;
  try {
    const buf = fs.readFileSync(path.join(__PROJECT_DIR__, rel));
    const js = path.extname(rel).toLowerCase() === '.js';
    res.writeHead(200, { 'Content-Type': (js ? 'text/javascript' : 'text/html') + '; charset=utf-8' });
    res.end(buf);
  } catch (e) { res.writeHead(404); res.end('not found'); }
});
const shot = async (p, name, full = true, sel = null) => {
  const f = path.join(dir, name);
  if (full) await p.evaluate(() => { const t = document.querySelector('#toast'); if (t) t.style.display = 'none'; window.scrollTo(0, 0); });
  if (sel) await p.locator(sel).screenshot({ path: f });
  else await p.screenshot({ path: f, fullPage: full });
  shots.push({ name, md5: crypto.createHash('md5').update(fs.readFileSync(f)).digest('hex') });
};
const watch = (p, tag) => {
  p.on('pageerror', e => errs.push(tag + ':pageerror:' + e.message));
  p.on('console', m => { if (m.type() === 'error') errs.push(tag + ':console:' + m.text().slice(0, 140)); });
};
const setHz = async (p, v) => {
  await p.evaluate(x => { const n = document.querySelector('#cHz'); n.value = x; n.dispatchEvent(new Event('input', { bubbles: true })); }, String(v));
  await p.waitForTimeout(160);
};
(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = 'http://127.0.0.1:' + server.address().port + '/';
  const browser = await chromium.launch();
  {
    const c = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
    const p = await c.newPage(); watch(p, 'wide');
    await p.goto(base + AC + '?exp=hearing'); await p.waitForTimeout(400);
    await shot(p, 'hear-01-first-full.png');
    await shot(p, 'hear-01b-board.png', false, '#board');
    await shot(p, 'hear-01c-panel.png', false, '#view-lab .panel.col:first-child');

    // 动画两帧：隔 350ms 各拍一次画布，肉眼能看见波纹／波形在动
    await shot(p, 'hear-02-motion-a.png', false, '#board');
    await p.waitForTimeout(350);
    await shot(p, 'hear-03-motion-b.png', false, '#board');

    // 低频（次声）：声波仍在传播，耳朵不回应
    await setHz(p, 1.2);
    await shot(p, 'hear-04-infrasound-full.png');
    await shot(p, 'hear-04b-infrasound-board.png', false, '#board');
    // 高频（超声）：波形更密、波纹更快
    await setHz(p, 4.45);
    await shot(p, 'hear-05-ultrasound-full.png');
    await shot(p, 'hear-05b-ultrasound-board.png', false, '#board');
    // 回到 1905 Hz（ken哥 截图那一档）方便直接对照
    await setHz(p, 3.28);
    await shot(p, 'hear-06-1905hz-board.png', false, '#board');
    await c.close();
  }
  {
    const c = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const p = await c.newPage(); watch(p, '1280');
    await p.goto(base + AC + '?exp=hearing'); await p.waitForTimeout(400);
    await shot(p, 'hear-07-1280-full.png');
    await shot(p, 'hear-07b-1280-board.png', false, '#board');
    await c.close();
  }
  {
    const c = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const p = await c.newPage(); watch(p, 'narrow');
    await p.goto(base + AC + '?exp=hearing'); await p.waitForTimeout(400);
    await shot(p, 'hear-08-narrow.png');
    await shot(p, 'hear-08b-narrow-board.png', false, '#board');
    await c.close();
  }
  const uniq = new Set(shots.map(s => s.md5)).size;
  console.log('截图张数 ' + shots.length + ' / md5 唯一 ' + uniq + ' / 页面错误 ' + errs.length);
  if (errs.length) console.log('ERRS', errs.slice(0, 8).join(' | '));
  console.log(shots.map(s => s.name).join('\n'));
  await browser.close(); server.close();
  if (uniq !== shots.length || errs.length) process.exit(1);
})();
