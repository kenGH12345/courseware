/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* seesciencelab 四作品对标落地的截图证据：P0 两课 + P1 熔化/沸腾升级 + P2/P3 交互
 * 真点控件、真拖器材、真点曲线，不注入后门；md5 查重、0 页面错误。
 * 产物：shots/bm-*.png
 */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const http = require('http');
const PAGE = '力学实验台.html', INNER = '物理-内能.html';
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

  /* P0-1 比热容对比 */
  {
    const c = await b.newContext({ viewport: { width: 1440, height: 1000 } });
    const p = await c.newPage(); watch(p, 'specificHeat');
    await p.goto(base + INNER + '?exp=specificHeat'); await p.waitForTimeout(420);
    await shot(p, 'bm-heat-01-first-full.png');
    await shot(p, 'bm-heat-02-board-first.png', '#board');
    await shot(p, 'bm-heat-03-guess.png', '#inquirySteps');
    await jump(p, 8); await p.waitForTimeout(120);
    await shot(p, 'bm-heat-04-board-8s.png', '#board');
    await shot(p, 'bm-heat-05-readout.png', '#readout');
    await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(80);
    const cup1 = await (await p.$('[data-heat-cup="1"]')).boundingBox();
    const pr = await (await p.$('[data-heat-probe-thermometer] rect')).boundingBox();
    await p.mouse.move(pr.x + pr.width / 2, pr.y + 10); await p.mouse.down();
    await p.mouse.move(cup1.x + cup1.width / 2, cup1.y + 30, { steps: 4 }); await p.mouse.up();
    await p.waitForTimeout(140);
    await shot(p, 'bm-heat-06-probe-sand.png', '#board');
    await setSel(p, 'scene', 'rise'); await jump(p, 12); await p.waitForTimeout(140);
    await shot(p, 'bm-heat-07-scene-rise.png', '#board');
    await setSel(p, 'scene', 'mass'); await jump(p, 12); await p.waitForTimeout(140);
    await shot(p, 'bm-heat-08-scene-mass.png', '#board');
    await c.close();
  }
  /* P0-2 分子热运动与扩散 */
  {
    const c = await b.newContext({ viewport: { width: 1440, height: 1000 } });
    const p = await c.newPage(); watch(p, 'thermalMotion');
    await p.goto(base + INNER + '?exp=thermalMotion'); await p.waitForTimeout(420);
    await shot(p, 'bm-motion-01-first-full.png');
    await shot(p, 'bm-motion-02-board-first.png', '#board');
    await shot(p, 'bm-motion-03-guess.png', '#inquirySteps');
    await jump(p, 5); await p.waitForTimeout(120);
    await shot(p, 'bm-motion-04-board-5s.png', '#board');
    await setSel(p, 'scene', 'partition'); await jump(p, 5); await p.waitForTimeout(140);
    await shot(p, 'bm-motion-05-gate.png', '#board');
    await setSel(p, 'scene', 'mixed'); await jump(p, 8); await p.waitForTimeout(140);
    await shot(p, 'bm-motion-06-mixed.png', '#board');
    await c.close();
  }
  /* P1-1 熔化撤灯 */
  {
    const c = await b.newContext({ viewport: { width: 1440, height: 1000 } });
    const p = await c.newPage(); watch(p, 'melting');
    await p.goto(base + PAGE + '?exp=melting'); await p.waitForTimeout(420);
    await shot(p, 'bm-melt-01-lamp-on.png', '#board');
    await setSel(p, 'lampCut', 'half'); await jump(p, 6); await p.waitForTimeout(140);
    await shot(p, 'bm-melt-02-cut-at-6.png', '#board');
    await jump(p, 12); await p.waitForTimeout(140);
    await shot(p, 'bm-melt-03-refreeze.png', '#board');
    await shot(p, 'bm-melt-04-readout.png', '#readout');
    await p.$eval('[data-thermal-curve-pick="3"]', n => n.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })));
    await p.waitForTimeout(120);
    await shot(p, 'bm-melt-05-curve-replay-3.png', '#board');
    await c.close();
  }
  /* P1-2 沸腾汽化减水、连续气压、撤火、拖火焰、倍速 */
  {
    const c = await b.newContext({ viewport: { width: 1440, height: 1000 } });
    const p = await c.newPage(); watch(p, 'boiling');
    await p.goto(base + PAGE + '?exp=boiling'); await p.waitForTimeout(420);
    await shot(p, 'bm-boil-01-first.png', '#board');
    await jump(p, 12); await p.waitForTimeout(140);
    await shot(p, 'bm-boil-02-water-down.png', '#board');
    await setSel(p, 'pressure', 'continuous'); await p.waitForTimeout(140);
    await shot(p, 'bm-boil-03-kpa-controls.png', '#controls');
    await p.evaluate(() => { const n = document.querySelector('#controls input[data-key="pressureKPa"]'); n.value = '80'; n.dispatchEvent(new Event('input', { bubbles: true })); });
    await jump(p, 12); await p.waitForTimeout(140);
    await shot(p, 'bm-boil-04-kpa80.png', '#board');
    await setSel(p, 'pressure', 'normal'); await setSel(p, 'lampCut', 'late');
    await jump(p, 12); await p.waitForTimeout(140);
    await shot(p, 'bm-boil-05-fire-out.png', '#board');
    await setSel(p, 'lampCut', 'none');
    const flame = await p.$('[data-thermal-flame]'), fb = await flame.boundingBox();
    await p.mouse.move(fb.x + fb.width / 2, fb.y + fb.height / 2); await p.mouse.down();
    await p.mouse.move(fb.x + fb.width / 2, fb.y + fb.height / 2 - 80, { steps: 5 }); await p.mouse.up();
    await p.waitForTimeout(140);
    await shot(p, 'bm-boil-06-drag-flame.png', '#controls');
    await p.evaluate(() => document.querySelector('[data-motion-speed="10"]').click());
    await shot(p, 'bm-boil-07-speed10.png', '#motionBar');
    await p.keyboard.press('Space'); await p.waitForTimeout(180);
    await shot(p, 'bm-boil-08-running.png', '#board');
    await p.keyboard.press('Space');
    await shot(p, 'bm-boil-09-records.png', '#dataPanel');
    await c.close();
  }
  /* 课本目录深链与窄屏 */
  {
    const c = await b.newContext({ viewport: { width: 390, height: 844 } });
    const p = await c.newPage(); watch(p, 'narrow');
    await p.goto(base + INNER + '?exp=specificHeat'); await p.waitForTimeout(420);
    await shot(p, 'bm-narrow-inner.png');
    await c.close();
  }
  const md5s = new Set(shots.map(s => s.md5));
  console.log('截图 ' + shots.length + ' 张，md5 唯一 ' + md5s.size + '，页面错误 ' + errs.length);
  if (errs.length) console.log(errs.slice(0, 8).join('|'));
  if (md5s.size !== shots.length) console.log('重复：' + shots.filter((s, i) => shots.findIndex(x => x.md5 === s.md5) !== i).map(s => s.name).join(','));
  await b.close(); server.close();
  process.exit(errs.length || md5s.size !== shots.length ? 1 : 0);
})();
