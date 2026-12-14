/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 《声音的产生》《声音的传播》条件链 + 做中学三步栏 + 回实验室：截图证据
 * 每一步都是真点击后重画，不是贴片；整页截图先回页顶，md5 查重，页面错误 0。
 */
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
  await p.evaluate(() => {
    const t = document.querySelector('#toast'); if (t) t.style.display = 'none';
    window.scrollTo(0, 0);
  });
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

  for (const [exp, qid, n, tag] of [
    ['generate', 'q4', 3, 'snd-gen'],
    ['medium', 'q3', 4, 'snd-med']
  ]) {
    const c = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
    const p = await c.newPage(); watch(p, tag);
    await p.goto(base + AC + '?exp=' + exp); await p.waitForTimeout(400);
    await shot(p, tag + '-01-first-full.png');
    await shot(p, tag + '-01b-steps.png', false, '#inquirySteps');
    await shot(p, tag + '-01c-chain.png', false, '#lessonChain');

    /* 先猜 → 自动切第 ② 步 */
    await p.click('#inquirySteps input[name="step-g-' + qid + '"][value="0"]');
    await p.waitForTimeout(160);
    await shot(p, tag + '-02-guess-to-step2.png');

    /* 逐步拍：条件链高亮 + 读数 + 画面 */
    for (let i = 0; i < n; i++) {
      await p.click('#lessonChain [data-chain="' + i + '"]');
      await p.waitForTimeout(120);
      await shot(p, tag + '-03-step' + (i + 1) + '-full.png');
      /* 第 ③ 步「放回空气」与第 ① 步「有空气」的装置本来就一模一样，
       * 这正是要观察的前后对照；只拍画布会得到两张相同帧，改拍含状态栏
       * 和读数的左栏整块，把「这一步在做什么」也留在证据里。 */
      const dup = exp === 'medium' && i === 2;
      await shot(p, tag + '-03-step' + (i + 1) + (dup ? '-panel' : '-board') + '.png', false,
        dup ? '#view-lab .panel.col:first-child' : '#board');
    }
    /* 记录 3 组：记录表每行对得上条件链 */
    for (let i = 0; i < 3; i++) {
      await p.click('#lessonChain [data-chain="' + (i % n) + '"]');
      await p.waitForTimeout(60);
      await p.click('#labRec'); await p.waitForTimeout(90);
    }
    await shot(p, tag + '-04-records-full.png');
    await shot(p, tag + '-04b-records-table.png', false, '#dataPanel');
    /* 写结论 + 报告 */
    await p.fill('#stepConclusion', '每步只改一个条件，读数就跟着这个条件变；用记下的几组数据能解释这个变化。');
    await p.waitForTimeout(140);
    await shot(p, tag + '-05-conclusion.png');
    await p.click('#labReport'); await p.waitForTimeout(180);
    await shot(p, tag + '-06-report.png');
    await c.close();
  }

  /* 窄屏 390px：三步栏与条件链都不许溢出、文字不裁 */
  {
    const c = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const p = await c.newPage(); watch(p, 'narrow');
    for (const exp of ['generate', 'medium']) {
      await p.goto(base + AC + '?exp=' + exp); await p.waitForTimeout(400);
      await shot(p, 'snd-' + exp + '-07-narrow.png');
    }
    await c.close();
  }

  /* 目录 → 全屏实验 → 点「← 回初中物理实验室」→ 章/节回来 */
  {
    const c = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const p = await c.newPage(); watch(p, 'toc');
    await p.goto(base + TOC + '#exp=generate'); await p.waitForTimeout(1100);
    await shot(p, 'snd-08-toc-full-exp.png', false);
    await p.frameLocator('#expFrame').locator('#tocHomeLink').click();
    await p.waitForTimeout(1400);
    await shot(p, 'snd-09-back-to-lab.png', false);
    await c.close();
  }

  const uniq = new Set(shots.map(s => s.md5)).size;
  console.log('截图张数 ' + shots.length + ' / md5 唯一 ' + uniq + ' / 页面错误 ' + errs.length);
  if (errs.length) console.log('ERRS', errs.slice(0, 8).join(' | '));
  console.log(shots.map(s => s.name).join('\n'));
  await browser.close(); server.close();
  if (uniq !== shots.length || errs.length) process.exit(1);
})();
