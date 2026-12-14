/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 动能实验截图证据：静止首屏 → 三段真运动 → 停稳 → 三组控制变量 →
 * 阻力不同反例 → 滑出轨道反例 → 自由搭建关联 → 主题单文件。
 * 截整页前先回页顶，避免顶部悬浮导航条压住画布（旧版踩过这个假象）。
 */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const url = f => 'file://' + path.join(__PROJECT_DIR__, f);
const OUT = path.join(__PROJECT_DIR__, 'shots');
if (!fs.existsSync(OUT)) fs.mkdirSync(OUT, { recursive: true });

const setRange = (p, k, v) => p.evaluate(([k, val]) => {
  const n = document.querySelector('#controls input[data-key="' + k + '"]');
  n.value = String(val); n.dispatchEvent(new Event('input', { bubbles: true }));
}, [k, v]);
const shot = async (p, name, clip) => {
  await p.evaluate(() => window.scrollTo(0, 0));
  await p.waitForTimeout(120);
  const opts = { path: path.join(OUT, name), fullPage: !clip };
  if (clip) {
    const r = await p.evaluate(() => {
      const b = document.querySelector('#board').getBoundingClientRect();
      return { x: Math.max(0, b.left - 6), y: Math.max(0, b.top - 6), width: b.width + 12, height: b.height + 12 };
    });
    opts.clip = r;
  }
  await p.screenshot(opts);
  console.log('SHOT ' + name + (clip ? ' (画布特写)' : ' (整页)'));
};
const run = async (p, wait = 4100) => { await p.click('#motionBtn'); await p.waitForTimeout(wait); };
const rec = async p => { await p.click('#labRec'); await p.waitForTimeout(220); };
const open = async (b, file, view, exp, preset) => {
  const p = await b.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 2 });
  const errs = [];
  p.on('pageerror', e => errs.push(String(e)));
  await p.goto(url(file));
  await p.click('.tab[data-view="' + view + '"]'); await p.waitForTimeout(180);
  if (exp) { await p.click('#expTabs [data-exp="' + exp + '"]'); await p.waitForTimeout(220); }
  if (preset) { await p.click('#buildExamples [data-preset="' + preset + '"]'); await p.waitForTimeout(240); }
  return { p, errs };
};

(async () => {
  const b = await chromium.launch();
  const { p, errs } = await open(b, '力学实验台.html', 'lab', 'kinetic');

  await shot(p, 'kinetic-01-idle.png');
  await shot(p, 'kinetic-02-idle-board.png', true);

  await p.click('#motionBtn');
  await p.waitForTimeout(620); await shot(p, 'kinetic-03-slope.png', true);
  await p.waitForTimeout(620); await shot(p, 'kinetic-04-gap.png', true);
  await p.waitForTimeout(820); await shot(p, 'kinetic-05-block.png', true);
  await p.waitForTimeout(2100); await shot(p, 'kinetic-06-done.png');
  await shot(p, 'kinetic-07-done-board.png', true);

  await rec(p); await shot(p, 'kinetic-08-record1.png', true);

  await setRange(p, 'height', 25); await p.waitForTimeout(160);
  await run(p); await rec(p); await shot(p, 'kinetic-09-speed-group.png', true);

  await setRange(p, 'height', 15); await setRange(p, 'mass', 200); await p.waitForTimeout(160);
  await run(p); await rec(p);
  await p.waitForTimeout(2800);   // 等上一步可能残留的提示自己消散，不拍到旧 toast
  await shot(p, 'kinetic-10-three-groups.png');
  await shot(p, 'kinetic-11-three-groups-board.png', true);

  await setRange(p, 'mass', 100); await setRange(p, 'friction', 0.9); await p.waitForTimeout(160);
  await run(p); await rec(p); await shot(p, 'kinetic-12-different-friction.png', true);

  await setRange(p, 'mass', 200); await setRange(p, 'height', 30); await setRange(p, 'friction', 0.3);
  await p.waitForTimeout(200);
  await run(p); await shot(p, 'kinetic-13-overrun.png');
  await shot(p, 'kinetic-14-overrun-board.png', true);
  console.log('LAB_ERRS ' + JSON.stringify(errs));
  await p.close();

  const { p: pb, errs: eb } = await open(b, '力学实验台.html', 'build', null, 'kinetic');
  await shot(pb, 'kinetic-15-build-association.png');
  const note = await pb.evaluate(() => (document.querySelector('#buildReadout [data-link-note="kinetic"]') || {}).textContent || '');
  console.log('BUILD_NOTE ' + note.slice(0, 160));
  console.log('BUILD_ERRS ' + JSON.stringify(eb));
  await pb.close();

  const { p: pt, errs: et } = await open(b, '力学-简单机械.html', 'lab', 'kinetic');
  await shot(pt, 'kinetic-16-topic-file.png');
  console.log('TOPIC_ERRS ' + JSON.stringify(et));
  await pt.close();

  await b.close();
})().catch(e => { console.error('FATAL', e); process.exit(1); });
