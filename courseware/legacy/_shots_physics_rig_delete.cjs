/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 「删掉一个滑轮后按剩下数量自动重绕」截图证据 */
const { chromium } = require('playwright');
const path = require('path');
const url = f => 'file://' + path.join(__PROJECT_DIR__, f);
const shots = n => path.join(__PROJECT_DIR__, 'shots', n);
const drop = (p, type) => p.evaluate(type => {
  const cell = document.querySelector('#buildPalette .pcell[data-type="' + type + '"]');
  const r = document.querySelector('#buildBoard').getBoundingClientRect();
  const x = r.left + r.width * 0.5, y = r.top + r.height * 0.4;
  cell.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: x, clientY: y }));
  window.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, clientX: x, clientY: y }));
  window.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, clientX: x, clientY: y }));
}, type);
const del = (p, type, index = 0) => p.evaluate(([type, index]) => {
  const c = build.comps.filter(x => x.type === type)[index];
  if (!c) return;
  build.sel = c.id; renderBuildInspector(); document.querySelector('#delComp').click();
}, [type, index]);
(async () => {
  const b = await chromium.launch();
  const errs = [];
  const open = async (file) => {
    const p = await b.newPage({ viewport: { width: 1280, height: 1000 }, deviceScaleFactor: 2 });
    p.on('pageerror', e => errs.push(String(e)));
    await p.goto(url(file)); await p.waitForTimeout(300);
    await p.click('.tab[data-view="build"]'); await p.waitForTimeout(200);
    await p.click('#buildClear'); await p.waitForTimeout(140);
    return p;
  };
  const top = async p => { await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(120); };
  const full = async (p, name) => { await top(p); await p.screenshot({ path: shots(name), fullPage: true }); };
  const el = async (p, sel, name) => {
    await top(p);
    const box = await p.locator(sel).boundingBox();
    await p.screenshot({ path: shots(name), clip: { x: box.x, y: box.y, width: box.width, height: box.height } });
  };
  const three = async p => { for (const t of ['fixedPulley', 'movingPulley', 'fixedPulley']) { await drop(p, t); await p.waitForTimeout(160) } };

  const p = await open('力学实验台.html');
  await three(p);
  await el(p, '#buildBoard', 'rig-del-01-three-pairs.png');
  // 1280 宽下放大盯常显快捷行：以前提示一长，「减一组滑轮」就被挤到第二行。
  await el(p, '.rig-quick', 'rig-del-10-quick-3pairs.png');
  await del(p, 'fixedPulley', 0); await p.waitForTimeout(230);
  await full(p, 'rig-del-02-after-delete-full.png');
  // 文字最长的状态：关掉自动成套后按钮名变「自动成套：关（自己搭）」，
  // 这一行最容易把「减一组滑轮」挤到第二行，单独放大盯一次。
  await p.click('#rigAutoMode'); await p.waitForTimeout(180);
  await el(p, '.rig-quick', 'rig-del-11-quick-selfmode.png');
  await p.click('#rigAutoMode'); await p.waitForTimeout(160);
  await el(p, '#buildBoard', 'rig-del-03-after-delete-board.png');
  await el(p, '#rigGuide', 'rig-del-04-guide-note.png');
  await del(p, 'movingPulley', 0); await p.waitForTimeout(230);
  await el(p, '#rigGuide', 'rig-del-05-reused-note.png');
  await del(p, 'fixedPulley', 0); await p.waitForTimeout(180);
  await el(p, '#buildBoard', 'rig-del-06-one-pair.png');
  await del(p, 'movingPulley', 0); await p.waitForTimeout(180);
  await del(p, 'movingPulley', 0); await p.waitForTimeout(180);
  await el(p, '#buildBoard', 'rig-del-07-fixed-only.png');
  await del(p, 'fixedPulley', 0); await p.waitForTimeout(180);
  await el(p, '#rigGuide', 'rig-del-08-nothing-left.png');
  await p.close();

  const q = await open('力学-简单机械.html');
  await three(q);
  await del(q, 'fixedPulley', 0); await q.waitForTimeout(230);
  await full(q, 'rig-del-09-topic-file.png');
  await q.close();
  console.log('截图完成，脚本错误：' + JSON.stringify(errs));
  await b.close();
})();
