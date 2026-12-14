/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 《探究固体熔化时温度的变化规律》装置对标截图证据：教材装置视角 + 双样品对照
 * 产物：shots/mr-*.png；md5 查重、0 页面错误。
 */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const http = require('http');
const PAGE = '力学实验台.html', THERMAL = '物理-物态变化.html';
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
    const p = await c.newPage(); watch(p, 'melting');
    await p.goto(base + THERMAL + '?exp=melting'); await p.waitForTimeout(420);
    await shot(p, 'mr-melt-01-first.png', '#board');
    await shot(p, 'mr-melt-02-full.png');
    await jump(p, 6); await p.waitForTimeout(140);
    await shot(p, 'mr-melt-03-t6.png', '#board');
    await setSel(p, 'lampCut', 'half'); await jump(p, 11); await p.waitForTimeout(140);
    await shot(p, 'mr-melt-04-lamp-cut.png', '#board');
    await setSel(p, 'lampCut', 'none'); await jump(p, 6); await p.waitForTimeout(140);
    await p.locator('[data-melt-tube="paraffin"]').dispatchEvent('pointerdown'); await p.waitForTimeout(180);
    await jump(p, 6); await p.waitForTimeout(140);
    await shot(p, 'mr-melt-05-paraffin.png', '#board');
    await shot(p, 'mr-melt-06-readout.png', '#readout');
    const pick = await (await p.$('[data-thermal-curve-pick="3"]'));
    if (pick) { await pick.dispatchEvent('pointerdown'); await p.waitForTimeout(140); }
    await shot(p, 'mr-melt-07-replay.png', '#board');
    const fl = await (await p.$('[data-thermal-flame]')).boundingBox();
    await p.mouse.move(fl.x + fl.width / 2, fl.y + fl.height / 2); await p.mouse.down();
    await p.mouse.move(fl.x + fl.width / 2, fl.y + fl.height / 2 - 60, { steps: 5 }); await p.mouse.up();
    await p.waitForTimeout(140);
    await shot(p, 'mr-melt-08-drag-flame.png', '#board');
    await c.close();
  }
  /* 沸腾／蒸发页不受熔化重画影响 */
  {
    const c = await b.newContext({ viewport: { width: 1440, height: 1000 } });
    const p = await c.newPage(); watch(p, 'unchanged');
    await p.goto(base + PAGE + '?exp=boiling'); await p.waitForTimeout(420);
    await shot(p, 'mr-boil-unchanged.png', '#board');
    await p.goto(base + THERMAL + '?exp=evaporation'); await p.waitForTimeout(420);
    await shot(p, 'mr-evap-unchanged.png', '#board');
    await p.click('.tab[data-view="build"]'); await p.waitForTimeout(220);
    await shot(p, 'mr-palette.png', '#buildPalette');
    await c.close();
  }
  /* 390px 窄屏 */
  {
    const c = await b.newContext({ viewport: { width: 390, height: 844 } });
    const p = await c.newPage(); watch(p, 'narrow');
    await p.goto(base + THERMAL + '?exp=melting'); await p.waitForTimeout(420);
    await shot(p, 'mr-narrow.png');
    await c.close();
  }
  const md5s = new Set(shots.map(s => s.md5));
  console.log('截图 ' + shots.length + ' 张，md5 唯一 ' + md5s.size + '，页面错误 ' + errs.length);
  if (errs.length) console.log(errs.slice(0, 8).join('|'));
  if (md5s.size !== shots.length) console.log('重复：' + shots.filter((s, i) => shots.findIndex(x => x.md5 === s.md5) !== i).map(s => s.name).join(','));
  await b.close(); server.close();
  process.exit(errs.length || md5s.size !== shots.length ? 1 : 0);
})();
