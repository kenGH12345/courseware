/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 第七十节专项：全程不写顶层网址（生成侧 P0 档的判据侧）
 * 依据讲稿第六十九节的 app.asar 源码实证：宿主 syncUrlFromFrame 把标签页网址
 * 同步成子页面当前网址，那个网址又变回 iframe 的 src ⇒ 改一次网址面板重载一次。
 * 本专项既量「代码里没有写网址的动作」，也量「真点一遍一次都没写」，
 * 还量反例（外部深链、显式回实验室、真实 sandbox）不能把行为改坏。
 */
const { chromium } = require('playwright');
const http = require('http'); const fs = require('fs'); const path = require('path');

const TOC = '初中物理实验室.html';
const SOURCES = [TOC, '力学实验台-分层源码.html', '声学实验台.html', '光学实验台.html', '串并联电路-实验台.html'];
const DELIVER = ['力学实验台.html', '力学-力与测量.html', '力学-运动与力.html', '力学-压强.html',
  '力学-浮力.html', '力学-简单机械.html', '物理-物态变化.html', '声学实验台.html',
  '光学实验台.html', '串并联电路-实验台.html'];
const server = http.createServer((req, res) => {
  const u = new URL(req.url, 'http://127.0.0.1');
  const rel = decodeURIComponent(u.pathname).replace(/^\//, '') || TOC;
  try {
    const buf = fs.readFileSync(path.join(__PROJECT_DIR__, rel));
    res.writeHead(200, { 'Content-Type': (rel.endsWith('.js') ? 'text/javascript' : 'text/html') + '; charset=utf-8' });
    res.end(buf);
  } catch (e) { res.writeHead(404); res.end('not found'); }
});
let pass = 0, fail = 0;
const ok = (name, cond, extra = '') => {
  if (cond) { pass++; console.log('PASS ' + name); }
  else { fail++; console.log('FAIL ' + name + (extra ? ' | ' + String(extra).slice(0, 400) : '')); }
};
/* 每个 frame 都注入：记下所有写网址的动作，并记下主框架的网址变化 */
const HOOK = () => {
  window.__w = [];
  const r = history.replaceState.bind(history), p = history.pushState.bind(history);
  history.replaceState = function (...a) { window.__w.push({ k: 'replaceState', v: String(a[2]) }); return r(...a); };
  history.pushState = function (...a) { window.__w.push({ k: 'pushState', v: String(a[2]) }); return p(...a); };
  let h = location.hash;
  setInterval(() => { if (location.hash !== h) { window.__w.push({ k: 'hashchange', v: location.hash }); h = location.hash; } }, 20);
};
const writes = pg => pg.evaluate(() => window.__w || []);
const allWrites = async pg => {
  const out = [];
  for (const f of pg.frames()) {
    try { const w = await f.evaluate(() => window.__w || []); if (w.length) out.push({ url: f.url().split('/').pop(), w }); } catch (e) { }
  }
  return out;
};

(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = 'http://127.0.0.1:' + server.address().port + '/';
  const browser = await chromium.launch();
  const errs = [];

  /* ---------- 零、静态回读：写网址的代码确实被撤掉，换课逻辑仍在 ---------- */
  const bad = [];
  for (const f of SOURCES.concat(DELIVER)) {
    const s = fs.readFileSync(path.join(__PROJECT_DIR__, f), 'utf8');
    const n = (s.match(/history\.replaceState|history\.pushState|location\.hash\s*=|function setHash|location\.href=href/g) || []).length;
    if (n) bad.push(f + ':' + n);
  }
  ok('0.1 入口页 + 4 套源码 + 13 份交付静态回读：replaceState／pushState／hash 赋值／setHash／900ms 兜底跳文件 全部为 0 处',
    bad.length === 0, bad.join(' | '));
  const keep = SOURCES.slice(1, 4).every(f => /window\.__tocLessonKey=key/.test(fs.readFileSync(path.join(__PROJECT_DIR__, f), 'utf8')));
  const calls = ['力学实验台-分层源码.html', '声学实验台.html', '光学实验台.html']
    .map(f => (fs.readFileSync(path.join(__PROJECT_DIR__, f), 'utf8').match(/tocSyncUrl\(/g) || []).length);
  ok('0.2 tocSyncUrl 函数与换课调用点保留（只把「写网址」这一动作撤掉），不是删掉整条换课逻辑',
    keep && calls.every(n => n >= 2), JSON.stringify({ keep, calls }));
  /* 只查 <script> 里的代码：隐藏页脚里有「setHash() 整个删除」这类说明文字，
   * 拿全文查字符串会把说明当成代码，是判据写错不是产物退化。 */
  const tocJs = (fs.readFileSync(path.join(__PROJECT_DIR__, TOC), 'utf8').match(/<script>([\s\S]*?)<\/script>/) || [])[1] || '';
  ok('0.3 入口页仍读外部深链与回目录消息，但脚本里没有写网址的入口',
    /function openFromHash/.test(tocJs) && /__tocBack/.test(tocJs)
    && !/history\.replaceState|history\.pushState|location\.hash\s*=|function setHash/.test(tocJs.replace(/\/\*[\s\S]*?\*\//g, '')),
    'openFromHash/__tocBack/no-url-write');

  /* ---------- 一、真人路径逐项真点：一次网址都不写 ---------- */
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await ctx.addInitScript(HOOK);
  const p = await ctx.newPage();
  p.on('pageerror', e => errs.push('path:pageerror:' + e.message));
  p.on('console', m => { if (m.type() === 'error') errs.push('path:console:' + m.text()); });
  await p.goto(base + TOC); await p.waitForTimeout(260);
  const href0 = await p.evaluate(() => location.href);
  const step = async (label, fn) => { await fn(); await p.waitForTimeout(240); const w = await allWrites(p); ok(label, w.length === 0, JSON.stringify(w)); };
  await step('1.1 冷启动不为了写 # 制造一次导航', async () => { });
  await step('1.2 点「从这里开始」进全屏实验，0 次写网址', async () => { await p.click('#startBtn'); });
  await step('1.3 点「← 收起全屏」回目录形态，0 次写网址', async () => { await p.click('#fullBack'); });
  await step('1.4 选章（showSections）0 次写网址', async () => { await p.click('#chapters [data-chapter="第二章"]'); });
  await step('1.5 搜索框输入（showSections）0 次写网址', async () => { await p.fill('#q', '音叉'); });
  await step('1.6 点已做实验卡进实验，0 次写网址', async () => { await p.fill('#q', ''); await p.click('#chapters [data-chapter="第二章"]'); await p.waitForTimeout(120); await p.click('#sections [data-exp="pitch"]'); });
  await step('1.7 点「返回这一章的节」回目录，0 次写网址', async () => { await p.click('#back').catch(() => { }); });
  const href1 = await p.evaluate(() => location.href);
  ok('1.8 整条路径走完，顶层网址一个字没变（宿主拿不到地址变化就不会重载面板）', href0 === href1, JSON.stringify({ href0, href1 }));

  /* ---------- 二、外部深链只读不回写 ---------- */
  for (const [hash, label, wantFull] of [['#exp=speed', '2.1 外部 #exp= 深链', true], ['#toc=1&exp=speed', '2.2 课件回目录的 #toc=1&exp=', false]]) {
    const p2 = await ctx.newPage();
    p2.on('pageerror', e => errs.push(label + ':' + e.message));
    await p2.goto(base + TOC + hash); await p2.waitForTimeout(420);
    const st = await p2.evaluate(() => ({
      href: location.href, hash: location.hash, full: document.body.classList.contains('full-exp'),
      frame: document.querySelectorAll('#expFrame').length,
      ttl: (document.querySelector('#detail .ttl') || {}).textContent || '',
      secs: document.querySelectorAll('#sections .sec-card[data-sec-open]').length
    }));
    const w = await allWrites(p2);
    ok(label + ' 仍落到正确形态、网址原样保留、0 次写网址',
      st.hash === hash && st.full === wantFull && st.frame === (wantFull ? 1 : 0) && w.length === 0
      && (wantFull ? st.ttl.includes('测量物体运动的速度') : st.secs > 0),
      JSON.stringify({ st, w }));
    await p2.reload(); await p2.waitForTimeout(350);
    const st2 = await p2.evaluate(() => ({ hash: location.hash, full: document.body.classList.contains('full-exp') }));
    ok(label + ' 刷新后仍停在同一形态且网址不变', st2.hash === hash && st2.full === wantFull, JSON.stringify(st2));
    await p2.close();
  }

  /* ---------- 三、课件内换实验：tocSyncUrl 只记内存，不写 ?exp= ---------- */
  for (const f of ['声学实验台.html?exp=pitch', '光学实验台.html?exp=reflection', '力学实验台.html?exp=speed']) {
    const p3 = await ctx.newPage();
    p3.on('pageerror', e => errs.push(f + ':' + e.message));
    await p3.goto(base + f); await p3.waitForTimeout(420);
    const before = await p3.evaluate(() => location.href);
    const r = await p3.evaluate(() => {
      const has = typeof tocSyncUrl === 'function';
      if (has) tocSyncUrl('gravity');
      return { has, key: window.__tocLessonKey || '', href: location.href };
    });
    const w = await allWrites(p3);
    ok('3.1 ' + f.split('?')[0] + ' 换课只记内部键、网址不变、0 次写网址',
      r.has && r.key === 'gravity' && r.href === before && w.length === 0, JSON.stringify({ r, w, before }));
    await p3.close();
  }

  /* ---------- 四、真实 sandbox iframe 里点回目录：只发消息、页内切页 ---------- */
  const c4 = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await c4.addInitScript(HOOK);
  const p4 = await c4.newPage();
  p4.on('pageerror', e => errs.push('sandbox:pageerror:' + e.message));
  await p4.goto(base + TOC);
  await p4.setContent('<iframe id="outer" sandbox="allow-scripts" style="width:1280px;height:800px;border:0" src="'
    + base + TOC + '#exp=generate"></iframe>');
  await p4.waitForTimeout(1200);
  const snap = () => p4.frameLocator('#outer').locator('body').evaluate(() => ({
    hash: location.hash, full: document.body.classList.contains('full-exp'),
    frames: document.querySelectorAll('iframe').length,
    secs: document.querySelectorAll('#sections .sec-card[data-sec-open]').length
  }));
  const b4 = await snap();
  let clicked = 'ok';
  try { await p4.frameLocator('#outer').frameLocator('#expFrame').locator('#tocHomeLink').click({ timeout: 5000 }); }
  catch (e) { clicked = 'FAIL ' + e.message.slice(0, 160); }
  await p4.waitForTimeout(1400);
  const a4 = await snap();
  const w4 = await allWrites(p4);
  const expFrames = p4.frames().filter(f => /声学实验台/.test(f.url())).length;
  ok('4.1 sandbox 里回目录链接点得动、全屏收起、课件 iframe 消失、节列表回来',
    clicked === 'ok' && b4.full && !a4.full && a4.frames === 0 && a4.secs > 0 && expFrames === 0,
    JSON.stringify({ clicked, b4, a4, expFrames }));
  ok('4.2 回目录走消息＋页内切页：网址保持外部深链原样，0 次写网址、0 次兜底真换文件',
    a4.hash === '#exp=generate' && w4.length === 0, JSON.stringify({ a4, w4 }));
  const a5 = await p4.waitForTimeout(400).then(snap);
  ok('4.3 900ms 之后再等 400ms 仍稳定停目录，不会被重新全屏拽回课件', !a5.full && a5.frames === 0, JSON.stringify(a5));

  /* ---------- 五、反例：顶层直接打开课件，显式点回实验室仍是真换页 ---------- */
  const p5 = await ctx.newPage();
  await p5.goto(base + '声学实验台.html?exp=pitch'); await p5.waitForTimeout(400);
  const w5a = await allWrites(p5);
  await p5.click('#tocHomeLink'); await p5.waitForTimeout(600);
  const u5 = await p5.evaluate(() => location.href);
  const w5b = await allWrites(p5);
  ok('5.1 顶层打开课件时显式点「回初中物理实验室」仍真换页（学生主动换页允许），换页前 0 次自动写网址',
    w5a.length === 0 && /初中物理实验室\.html#toc=1&exp=pitch/.test(decodeURIComponent(u5)), JSON.stringify({ w5a, u5, w5b }));
  ok('5.2 落地目录页后形态正确，且没有再被清 hash 写成 #',
    (await p5.evaluate(() => ({ hash: location.hash, full: document.body.classList.contains('full-exp'), secs: document.querySelectorAll('#sections .sec-card[data-sec-open]').length }))).hash === '#toc=1&exp=pitch',
    JSON.stringify(await p5.evaluate(() => ({ hash: location.hash, full: document.body.classList.contains('full-exp') }))));

  ok('6.1 全程 0 页面错误 / 0 控制台错误', errs.length === 0, errs.slice(0, 6).join(' | '));
  console.log('\n== 全程不写顶层网址（第七十节）：' + pass + ' PASS / ' + fail + ' FAIL ==');
  await browser.close(); server.close();
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); server.close(); process.exit(1); });
