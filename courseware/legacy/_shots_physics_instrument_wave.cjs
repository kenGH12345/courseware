/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 《探究乐器声音的波形图》截图证据：真点击后重画，md5 查重，0 页面错误 */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const http = require('http');
const TOC = '初中物理实验室.html', AC = '声学实验台.html';
const dir = path.join(__PROJECT_DIR__, 'shots');
if (!fs.existsSync(dir)) fs.mkdirSync(dir);
const shots = [], errs = [];
const server = http.createServer((req, res) => {
  const u = new URL(req.url, 'http://127.0.0.1');
  const rel = decodeURIComponent(u.pathname).replace(/^\//, '') || TOC;
  try {
    const buf = fs.readFileSync(path.join(__PROJECT_DIR__, rel));
    const js = path.extname(rel).toLowerCase() === '.js';
    res.writeHead(200, { 'Content-Type': (js ? 'text/javascript' : 'text/html') + '; charset=utf-8' });
    res.end(buf);
  } catch (e) { res.writeHead(404); res.end('not found'); }
});
const shot = async (p, name, full = true, sel = null) => {
  const f = path.join(dir, name);
  await p.evaluate(() => { const t = document.querySelector('#toast'); if (t) t.style.display = 'none'; window.scrollTo(0, 0); });
  if (sel) await p.locator(sel).screenshot({ path: f });
  else await p.screenshot({ path: f, fullPage: full });
  shots.push({ name, md5: crypto.createHash('md5').update(fs.readFileSync(f)).digest('hex') });
};
const watch = (p, tag) => {
  p.on('pageerror', e => errs.push(tag + ':pageerror:' + e.message));
  p.on('console', m => { if (m.type() === 'error') errs.push(tag + ':console:' + m.text().slice(0, 140)); });
};
(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = 'http://127.0.0.1:' + server.address().port + '/';
  const browser = await chromium.launch();
  const c = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  const p = await c.newPage(); watch(p, 'iw');
  await p.goto(base + AC + '?exp=instrumentWave'); await p.waitForTimeout(420);
  await shot(p, 'iw-01-first-full.png');
  await shot(p, 'iw-01b-steps.png', false, '#inquirySteps');
  await shot(p, 'iw-01c-chain.png', false, '#lessonChain');
  await shot(p, 'iw-02-board-fork.png', false, '#board');
  await shot(p, 'iw-02b-controls.png', false, '#controls');
  await p.click('#inquirySteps input[name="step-g-q9"][value="1"]'); await p.waitForTimeout(140);

  for (let i = 0; i < 4; i++) {
    await p.click('#lessonChain [data-chain="' + i + '"]'); await p.waitForTimeout(170);
    await shot(p, 'iw-0' + (3 + i) + '-step' + (i + 1) + '-' + ['fork', 'piano', 'flute', 'freq880'][i] + '.png', false, '#board');
    await p.click('#labRec'); await p.waitForTimeout(110);
  }
  await shot(p, 'iw-07-records.png', false, '#dataPanel');
  await shot(p, 'iw-08-chart.png', false, '#curveSvg');
  await p.fill('#stepConclusion', '同频同幅只换乐器时波形形状变了；只改频率时是疏密变了。');
  await p.waitForTimeout(150);
  await shot(p, 'iw-09-conclusion.png', false, '#inquirySteps');
  await p.click('#labReport'); await p.waitForTimeout(180);
  await shot(p, 'iw-10-report.png', false);
  await p.evaluate(() => { const b = document.querySelector('#reportClose'); if (b) b.click(); });
  /* 停止发声：平线、动画暂停，不是继续假装发声 */
  await p.evaluate(() => { const b = document.querySelector('#cInstPlay'); if (b) b.click(); }); await p.waitForTimeout(160);
  await shot(p, 'iw-11-board-stopped.png', false, '#board');
  await p.evaluate(() => switchView('build')); await p.waitForTimeout(240);
  await shot(p, 'iw-12-build.png');
  await p.evaluate(() => switchView('doc')); await p.waitForTimeout(180);
  await shot(p, 'iw-13-doc.png');
  await c.close();

  /* 目录：第二章 → 2.2 节里这一课 → 全屏实验 */
  {
    const c2 = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const t = await c2.newPage(); watch(t, 'toc');
    await t.goto(base + TOC); await t.waitForTimeout(380);
    await t.click('#chapters .chapter[data-ch-no="第二章"]'); await t.waitForTimeout(180);
    await shot(t, 'iw-14-toc-chapter.png', false);
    await t.click('#sections [data-exp="instrumentWave"]'); await t.waitForTimeout(520);
    await shot(t, 'iw-15-toc-full-exp.png', false);
    await c2.close();
  }
  /* 390px 窄屏：控件、画布与记录表不横向溢出 */
  {
    const c3 = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const m = await c3.newPage(); watch(m, 'mobile');
    await m.goto(base + AC + '?exp=instrumentWave'); await m.waitForTimeout(420);
    await m.click('#lessonChain [data-chain="1"]'); await m.waitForTimeout(180);
    await shot(m, 'iw-16-390-full.png');
    await c3.close();
  }

  const uniq = new Set(shots.map(s => s.md5)).size;
  console.log('截图张数 ' + shots.length + ' / md5 唯一 ' + uniq + ' / 页面错误 ' + errs.length);
  if (errs.length) console.log('ERRS', errs.slice(0, 8).join(' | '));
  console.log(shots.map(s => s.name).join('\n'));
  await browser.close(); server.close();
  if (uniq !== shots.length || errs.length) process.exit(1);
})();
