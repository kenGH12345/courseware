/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 《碘的升华和凝华（碘锤）》教材验收实验截图证据
 * 产物：shots/sl-*.png；md5 查重、0 页面错误。
 * 覆盖：首屏／热水三步时刻／凉水两步时刻／酒精灯错误对照／点杯换步骤／
 * 读数区／记录表／器材库／窄屏／目录 3.4 归位／旧页不受影响。
 */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const http = require('http');
const PAGE = '力学实验台.html', THERMAL = '物理-物态变化.html', TOC = '初中物理实验室.html';
const dir = path.join(__PROJECT_DIR__, 'shots');
if (!fs.existsSync(dir)) fs.mkdirSync(dir);
const shots = [], errs = [];
const server = http.createServer((req, res) => {
  const rel = decodeURIComponent(new URL(req.url, 'http://127.0.0.1').pathname).replace(/^\//, '') || THERMAL;
  try { res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); res.end(fs.readFileSync(path.join(__PROJECT_DIR__, rel))); }
  catch (e) { res.writeHead(404); res.end('not found'); }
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
const setRange = (p, key, val) => p.evaluate(([k, v]) => {
  const n = document.querySelector(`#controls input[data-key="${k}"]`);
  n.value = v; n.dispatchEvent(new Event('input', { bubbles: true }));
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
  {
    const c = await b.newContext({ viewport: { width: 1440, height: 1000 } });
    const p = await c.newPage(); watch(p, 'sublimation');
    await p.goto(base + THERMAL + '?exp=sublimation'); await p.waitForTimeout(420);
    await shot(p, 'sl-01-first.png', '#board');
    await shot(p, 'sl-02-full.png');
    await jump(p, 2); await p.waitForTimeout(140);
    await shot(p, 'sl-03-hot-t2.png', '#board');
    await jump(p, 6); await p.waitForTimeout(140);
    await shot(p, 'sl-04-hot-t6.png', '#board');
    await shot(p, 'sl-05-readout.png', '#readout');
    await setRange(p, 'hotT', '60'); await jump(p, 6); await p.waitForTimeout(160);
    await shot(p, 'sl-06-hot-60.png', '#board');
    await setRange(p, 'hotT', '90');
    await p.locator('#board [data-sub-bath="cool"]').dispatchEvent('pointerdown');
    await p.waitForTimeout(200); await jump(p, 2); await p.waitForTimeout(140);
    await shot(p, 'sl-07-cool-t2.png', '#board');
    await jump(p, 8); await p.waitForTimeout(140);
    await shot(p, 'sl-08-cool-t8.png', '#board');
    await shot(p, 'sl-09-cool-panel.png', '[data-sub-panel]');
    await setSel(p, 'stage', 'lamp'); await jump(p, 6); await p.waitForTimeout(160);
    await shot(p, 'sl-10-lamp.png', '#board');
    await shot(p, 'sl-11-lamp-note.png', '#status');
    await setSel(p, 'stage', 'hot'); await jump(p, 12); await p.waitForTimeout(140);
    await shot(p, 'sl-12-data-panel.png', '#dataPanel');
    await p.click('.tab[data-view="build"]'); await p.waitForTimeout(220);
    await shot(p, 'sl-13-palette.png', '#buildPalette');
    await c.close();
  }
  /* 目录 3.4 归位与旧页零退化 */
  {
    const c = await b.newContext({ viewport: { width: 1440, height: 1000 } });
    const p = await c.newPage(); watch(p, 'toc');
    await p.goto(base + TOC); await p.waitForTimeout(420);
    await shot(p, 'sl-14-toc.png');
    await p.goto(base + PAGE + '?exp=cupDrops'); await p.waitForTimeout(420);
    await shot(p, 'sl-15-cupdrops-unchanged.png', '#board');
    await c.close();
  }
  /* 390px 窄屏 */
  {
    const c = await b.newContext({ viewport: { width: 390, height: 844 } });
    const p = await c.newPage(); watch(p, 'narrow');
    await p.goto(base + THERMAL + '?exp=sublimation'); await p.waitForTimeout(420);
    await shot(p, 'sl-16-narrow.png');
    await c.close();
  }
  const md5s = new Set(shots.map(s => s.md5));
  console.log('截图 ' + shots.length + ' 张，md5 唯一 ' + md5s.size + '，页面错误 ' + errs.length);
  if (errs.length) console.log(errs.slice(0, 8).join('|'));
  if (md5s.size !== shots.length) console.log('重复：' + shots.filter((s, i) => shots.findIndex(x => x.md5 === s.md5) !== i).map(s => s.name).join(','));
  await b.close(); server.close();
  process.exit(errs.length || md5s.size !== shots.length ? 1 : 0);
})();
