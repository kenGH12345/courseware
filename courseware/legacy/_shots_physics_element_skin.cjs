/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 元件样式对标落地截图证据：共用材质层（渐变／高光／投影）在 36 种器材上的真实表现
 * 产物：shots/sk-*.png；md5 查重、0 页面错误。
 */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const http = require('http');
const PAGE = '力学实验台.html', INNER = '物理-内能.html', THERMAL = '物理-物态变化.html';
const dir = path.join(__PROJECT_DIR__, 'shots');
if (!fs.existsSync(dir)) fs.mkdirSync(dir);
const shots = [], errs = [];
const server = http.createServer((req, res) => {
  const u = new URL(req.url, 'http://127.0.0.1');
  const rel = decodeURIComponent(u.pathname).replace(/^\//, '') || PAGE;
  try {
    const buf = fs.readFileSync(path.join(__PROJECT_DIR__, rel));
    res.writeHead(200, { 'Content-Type': (path.extname(rel).toLowerCase() === '.js' ? 'text/javascript' : 'text/html') + '; charset=utf-8' });
    res.end(buf);
  } catch (e) { res.writeHead(404); res.end('not found'); }
});
const shot = async (p, name, sel = null) => {
  const f = path.join(dir, name);
  await p.evaluate(() => { const t = document.querySelector('#toast'); if (t) t.style.display = 'none'; window.scrollTo(0, 0); });
  if (sel) await p.locator(sel).screenshot({ path: f });
  else await p.screenshot({ path: f, fullPage: true });
  shots.push({ name, md5: crypto.createHash('md5').update(fs.readFileSync(f)).digest('hex') });
};
const watch = (p, tag) => {
  p.on('pageerror', e => errs.push(tag + ':pageerror:' + e.message));
  p.on('console', m => { if (m.type() === 'error') errs.push(tag + ':console:' + m.text().slice(0, 140)); });
};
const setSel = (p, key, val) => p.evaluate(([k, v]) => {
  const n = document.querySelector(`#controls select[data-key="${k}"]`);
  n.value = v; n.dispatchEvent(new Event('change', { bubbles: true }));
}, [key, val]);
const jump = (p, u) => p.evaluate(u => {
  if (labMotion.handle) cancelAnimationFrame(labMotion.handle);
  labMotion.handle = null; labMotion.exp = state.exp;
  labMotion.running = false; labMotion.u = u; labMotion.done = false;
  paintStep(); panelsStep();
}, u);
(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = 'http://127.0.0.1:' + server.address().port + '/';
  const b = await chromium.launch();

  /* 双杯：玻璃渐变、液面高光、金属刻度、火焰内外焰 */
  {
    const c = await b.newContext({ viewport: { width: 1440, height: 1000 } });
    const p = await c.newPage(); watch(p, 'specificHeat');
    await p.goto(base + INNER + '?exp=specificHeat'); await p.waitForTimeout(420);
    await shot(p, 'sk-heat-01-first-full.png');
    await shot(p, 'sk-heat-02-board.png', '#board');
    await jump(p, 8); await p.waitForTimeout(120);
    await shot(p, 'sk-heat-03-board-8s.png', '#board');
    await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(80);
    const cup1 = await (await p.$('[data-heat-cup="1"]')).boundingBox();
    const pr = await (await p.$('[data-heat-probe-thermometer] rect')).boundingBox();
    await p.mouse.move(pr.x + pr.width / 2, pr.y + 10); await p.mouse.down();
    await p.mouse.move(cup1.x + cup1.width / 2, cup1.y + 30, { steps: 4 }); await p.mouse.up();
    await p.waitForTimeout(140);
    await shot(p, 'sk-heat-04-probe-sand.png', '#board');
    await c.close();
  }
  /* 粒子径向高光与玻璃对照箱 */
  {
    const c = await b.newContext({ viewport: { width: 1440, height: 1000 } });
    const p = await c.newPage(); watch(p, 'thermalMotion');
    await p.goto(base + INNER + '?exp=thermalMotion'); await p.waitForTimeout(420);
    await shot(p, 'sk-motion-01-board.png', '#board');
    await jump(p, 5); await p.waitForTimeout(140);
    await shot(p, 'sk-motion-02-board-5s.png', '#board');
    await c.close();
  }
  /* 沸腾／熔化装置：铁架台金属色阶、烧杯玻璃、水浴、撤灯、拖火焰 */
  {
    const c = await b.newContext({ viewport: { width: 1440, height: 1000 } });
    const p = await c.newPage(); watch(p, 'boiling');
    await p.goto(base + PAGE + '?exp=boiling'); await p.waitForTimeout(420);
    await shot(p, 'sk-boil-01-board.png', '#board');
    await setSel(p, 'lampCut', 'late'); await jump(p, 11); await p.waitForTimeout(140);
    await shot(p, 'sk-boil-02-fire-out.png', '#board');
    await setSel(p, 'lampCut', 'none'); await jump(p, 3); await p.waitForTimeout(140);
    const fl = await (await p.$('[data-thermal-flame]')).boundingBox();
    await p.mouse.move(fl.x + fl.width / 2, fl.y + fl.height / 2); await p.mouse.down();
    await p.mouse.move(fl.x + fl.width / 2, fl.y + fl.height / 2 - 60, { steps: 5 }); await p.mouse.up();
    await p.waitForTimeout(140);
    await shot(p, 'sk-boil-03-drag-flame.png', '#board');
    await p.goto(base + THERMAL + '?exp=melting'); await p.waitForTimeout(420);
    await jump(p, 6); await p.waitForTimeout(140);
    await shot(p, 'sk-melt-01-board.png', '#board');
    await p.goto(base + THERMAL + '?exp=cupDrops'); await p.waitForTimeout(420);
    await jump(p, 6); await p.waitForTimeout(140);
    await shot(p, 'sk-phase-01-cupdrops.png', '#board');
    await c.close();
  }
  /* 元件库与自由搭建：图标与画法同源的材质 */
  {
    const c = await b.newContext({ viewport: { width: 1440, height: 1000 } });
    const p = await c.newPage(); watch(p, 'palette');
    await p.goto(base + PAGE + '?exp=boiling'); await p.waitForTimeout(420);
    await p.click('.tab[data-view="build"]'); await p.waitForTimeout(220);
    await shot(p, 'sk-palette-01-icons.png', '#buildPalette');
    await shot(p, 'sk-build-01-board.png', '#buildBoard');
    await c.close();
  }
  /* 非热学元件：金属／木质渐变覆盖到常见器材 */
  {
    const c = await b.newContext({ viewport: { width: 1440, height: 1000 } });
    const p = await c.newPage(); watch(p, 'lever');
    await p.goto(base + PAGE + '?exp=lever'); await p.waitForTimeout(420);
    await shot(p, 'sk-lever-01-board.png', '#board');
    await c.close();
  }
  /* 390px 窄屏 */
  {
    const c = await b.newContext({ viewport: { width: 390, height: 844 } });
    const p = await c.newPage(); watch(p, 'narrow');
    await p.goto(base + INNER + '?exp=specificHeat'); await p.waitForTimeout(420);
    await shot(p, 'sk-narrow-inner.png');
    await c.close();
  }
  const md5s = new Set(shots.map(s => s.md5));
  console.log('截图 ' + shots.length + ' 张，md5 唯一 ' + md5s.size + '，页面错误 ' + errs.length);
  if (errs.length) console.log(errs.slice(0, 8).join('|'));
  if (md5s.size !== shots.length) console.log('重复：' + shots.filter((s, i) => shots.findIndex(x => x.md5 === s.md5) !== i).map(s => s.name).join(','));
  await b.close(); server.close();
  process.exit(errs.length || md5s.size !== shots.length ? 1 : 0);
})();
