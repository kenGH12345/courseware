/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 《水杯上的小水珠（液化）／纸锅烧水／酒精蒸发吸热》截图证据
 * 人教版八上 3.3 想想做做三条：真点先猜 → 真点开始实验（把 12 s 观察窗加速到末帧）
 * → 自动记录 → 只改一个教材对照条件再跑 → 记录表／图表 → 自己写结论 → 报告。
 * 另留目录深链全屏与 390px 窄屏两张。md5 查重、0 页面错误。 */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const http = require('http');
const TOC = '初中物理实验室.html', PAGE = '物理-物态变化.html';
const dir = path.join(__PROJECT_DIR__, 'shots');
if (!fs.existsSync(dir)) fs.mkdirSync(dir);
const shots = [], errs = [];
const server = http.createServer((req, res) => {
  const u = new URL(req.url, 'http://127.0.0.1');
  const rel = decodeURIComponent(u.pathname).replace(/^\//, '') || TOC;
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
/* 真点「开始实验」，再把观察窗拨到末帧前一点，让 labTick 自己跑完并触发自动记录。
 * 不改产物、不注入后门，只是把 12 秒的等待缩短。 */
const runToEnd = async p => {
  await p.click('#motionBtn'); await p.waitForTimeout(90);
  await p.evaluate(() => { const T = E.PHASE_VIEW.duration; labMotion.u = Math.max(0, T - 0.03); labMotion.last = performance.now(); });
  await p.waitForTimeout(230);
};
const setSel = async (p, key, val) => {
  await p.evaluate(([k, v]) => { const n = document.querySelector('#controls select[data-key="' + k + '"]'); n.value = v; n.onchange(); }, [key, val]);
  await p.waitForTimeout(140);
};
const CASES = [
  /* g25–g27 是第五十六节作废的三杯页／旧猜想键，判据用「!GUESSES.g25」当残留尺；
   * 三条新演示的猜想键是 g28–g30，别复用作废键。 */
  { k: 'cupDrops', guess: 'g28', pick: 0, key: 'plate', val: 'hot', label: 'cold2hot' },
  { k: 'paperPot', guess: 'g29', pick: 1, key: 'flameHigh', val: 'true', label: 'low2high' },
  { k: 'alcoholCool', guess: 'g30', pick: 1, key: 'alcohol', val: 'false', label: 'wipe2none' }
];
(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = 'http://127.0.0.1:' + server.address().port + '/';
  const browser = await chromium.launch();
  for (const cs of CASES) {
    const c = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
    const p = await c.newPage(); watch(p, cs.k);
    await p.goto(base + PAGE + '?exp=' + cs.k); await p.waitForTimeout(420);
    await shot(p, 'pd-' + cs.k + '-01-first-full.png');
    await shot(p, 'pd-' + cs.k + '-02-board-first.png', '#board');
    /* 先猜题要在点选项之前拍：点完就自动切到「记录」步骤条，三课步骤条长得一样，
     * 拍不到各自那道教材猜想，截图也就没有区分度。 */
    await shot(p, 'pd-' + cs.k + '-03-guess.png', '#inquirySteps');
    await p.click('#inquirySteps input[name="step-g-' + cs.guess + '"][value="' + cs.pick + '"]');
    await p.waitForTimeout(150);
    await shot(p, 'pd-' + cs.k + '-04-controls.png', '#controls');
    await runToEnd(p);
    await shot(p, 'pd-' + cs.k + '-05-board-end.png', '#board');
    await setSel(p, cs.key, cs.val);
    await runToEnd(p);
    await shot(p, 'pd-' + cs.k + '-06-board-' + cs.label + '.png', '#board');
    await shot(p, 'pd-' + cs.k + '-07-records.png', '#dataPanel');
    await shot(p, 'pd-' + cs.k + '-08-chart.png', '#curveSvg');
    if (cs.k === 'cupDrops') {
      await p.fill('#stepConclusion', '两杯水一样多一样热，只把玻璃片换成更冷的，片下的小水珠明显变多：水蒸气碰到冷的玻璃片才变成小水珠。');
      await p.waitForTimeout(160);
      await shot(p, 'pd-09-conclusion.png', '#inquirySteps');
      await p.click('#labReport'); await p.waitForTimeout(220);
      await shot(p, 'pd-10-report.png');
    }
    await c.close();
  }
  /* 目录：第三章 → 3.3 节里「水杯上的小水珠」→ 整页全屏实验 */
  {
    const c = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const p = await c.newPage(); watch(p, 'toc');
    await p.goto(base + TOC); await p.waitForTimeout(380);
    await p.click('#chapters .chapter[data-ch-no="第三章"]'); await p.waitForTimeout(190);
    await shot(p, 'pd-11-toc-chapter.png');
    await p.click('#sections [data-exp="cupDrops"]'); await p.waitForTimeout(560);
    await p.evaluate(() => { const t = document.querySelector('#toast'); if (t) t.style.display = 'none'; });
    await p.screenshot({ path: path.join(dir, 'pd-12-toc-full-exp.png') });
    shots.push({ name: 'pd-12-toc-full-exp.png', md5: crypto.createHash('md5').update(fs.readFileSync(path.join(dir, 'pd-12-toc-full-exp.png'))).digest('hex') });
    await c.close();
  }
  /* 390px 窄屏：控件、画布与记录表不横向溢出 */
  {
    const c = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const p = await c.newPage(); watch(p, 'mobile');
    await p.goto(base + PAGE + '?exp=alcoholCool'); await p.waitForTimeout(420);
    await shot(p, 'pd-13-390-full.png');
    await c.close();
  }
  const uniq = new Set(shots.map(s => s.md5)).size;
  console.log('截图张数 ' + shots.length + ' / md5 唯一 ' + uniq + ' / 页面错误 ' + errs.length);
  if (errs.length) console.log('ERRS', errs.slice(0, 8).join(' | '));
  console.log(shots.map(s => s.name).join('\n'));
  await browser.close(); server.close();
  if (uniq !== shots.length || errs.length) process.exit(1);
})();
