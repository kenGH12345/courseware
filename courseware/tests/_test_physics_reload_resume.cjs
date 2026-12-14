/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 第七十一节专项：宿主重载预览面板后，实验态不丢（判据侧）
 * 真因实证：点「从这里开始」进全屏实验后，宿主把外层预览 iframe 重载到
 * 「完全相同的网址」，页面重新初始化 → 实验态只活在内存，落回左章右节的章节页。
 * 撤掉写网址只解决「我们自己制造地址变化」，解决不了「状态没有落脚点」。
 * 本专项在真实 sandbox="allow-scripts" iframe 里逐条量：能恢复、不误恢复、不写网址。
 */
const { chromium } = require('playwright');
const http = require('http'); const fs = require('fs'); const path = require('path');
const TOC = '初中物理实验室.html';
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
const HOOK = () => {
  window.__w = [];
  const r = history.replaceState.bind(history), p = history.pushState.bind(history);
  history.replaceState = function (...a) { window.__w.push({ k: 'replaceState', v: String(a[2]) }); return r(...a); };
  history.pushState = function (...a) { window.__w.push({ k: 'pushState', v: String(a[2]) }); return p(...a); };
  let h = location.hash;
  setInterval(() => { if (location.hash !== h) { window.__w.push({ k: 'hashchange', v: location.hash }); h = location.hash; } }, 20);
};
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

  /* ---------- 零、静态回读：恢复机制在，写网址仍旧为 0 ---------- */
  const src = fs.readFileSync(path.join(__PROJECT_DIR__, TOC), 'utf8');
  const js = (src.match(/<script>([\s\S]*?)<\/script>/) || [])[1] || '';
  ok('0.1 入口页有跨重载落脚点（RESUME_TAG／readResume／writeResume／showExp 写／showSections 清／openFromHash(forceKey)）',
    /const RESUME_TAG='wb-physics-lesson:'/.test(js) && /function readResume\(/.test(js) && /function writeResume\(/.test(js)
    && /storeLast\(k\); writeResume\(k\);/.test(js) && /writeResume\(''\);/.test(js)
    && /function openFromHash\(forceKey\)/.test(js) && /openFromHash\(resume\)/.test(js));
  ok('0.2 恢复机制不碰网址、历史与 localStorage 新接口：脚本里仍 0 处写网址代码',
    !/history\.replaceState|history\.pushState|location\.hash\s*=|function setHash/.test(js.replace(/\/\*[\s\S]*?\*\//g, '')));

  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await ctx.addInitScript(HOOK);
  const p = await ctx.newPage();
  p.on('pageerror', e => errs.push('pageerror:' + e.message));
  p.on('console', m => { if (m.type() === 'error') errs.push('console:' + m.text()); });
  /* 真实预览面板形态：目录页被套在 sandbox="allow-scripts" 的 iframe 里，课件再嵌一层 */
  const boot = async (hash = '') => {
    await p.goto(base + TOC);
    await p.setContent('<iframe id="outer" sandbox="allow-scripts" style="width:1280px;height:800px;border:0" src="' + base + TOC + hash + '"></iframe>');
    await p.waitForTimeout(1000);
  };
  const snap = () => p.frameLocator('#outer').locator('body').evaluate(() => ({
    full: document.body.classList.contains('full-exp'),
    frame: document.querySelectorAll('#expFrame').length,
    src: (document.querySelector('#expFrame') || {}).getAttribute?.('src') || '',
    ttl: (document.querySelector('#detail .ttl') || {}).textContent || '',
    secs: document.querySelectorAll('#sections .sec-card[data-sec-open]').length,
    name: window.name, href: location.href, hash: location.hash
  }));
  /* 宿主重载外层预览面板：把 iframe 的 src 重设成完全相同的值（网址一个字不变） */
  const hostReload = async () => {
    await p.evaluate(() => { const f = document.querySelector('#outer'); f.src = f.src; });
    await p.waitForTimeout(1300);
  };
  const frameReload = async () => {
    await p.frameLocator('#outer').locator('body').evaluate(() => location.reload());
    await p.waitForTimeout(1300);
  };

  /* ---------- 一、改前的复现路径，现在应当不再回章节页 ---------- */
  await boot();
  const a0 = await snap();
  ok('1.1 首屏是左章右节的目录形态，网址与标记都干净',
    !a0.full && a0.frame === 0 && a0.secs > 0 && a0.name === '' && a0.hash === '', JSON.stringify(a0));
  await p.frameLocator('#outer').locator('#startBtn').click(); await p.waitForTimeout(800);
  const a1 = await snap();
  ok('1.2 点「从这里开始」进全屏实验，window.name 记下这一课，网址一个字没变',
    a1.full && a1.frame === 1 && a1.name === 'wb-physics-lesson:rulerMeasure'
    && a1.src.includes('力学实验台.html?exp=rulerMeasure') && a1.ttl.includes('用刻度尺测量长度')
    && a1.href === a0.href, JSON.stringify(a1));
  await hostReload();
  const a2 = await snap();
  ok('2.1 🔴 宿主把外层面板重载到相同网址后，仍停在全屏实验、同一课、网址不变（改前这里回章节页）',
    a2.full && a2.frame === 1 && a2.src.includes('?exp=rulerMeasure') && a2.ttl.includes('用刻度尺测量长度')
    && a2.secs === 0 && a2.href === a0.href && a2.name === 'wb-physics-lesson:rulerMeasure', JSON.stringify({ a0, a2 }));
  await frameReload();
  const a3 = await snap();
  ok('2.2 外层 iframe 自己 location.reload() 后同样不丢实验态',
    a3.full && a3.frame === 1 && a3.src.includes('?exp=rulerMeasure') && a3.href === a0.href, JSON.stringify(a3));
  await hostReload(); await hostReload();
  const a4 = await snap();
  ok('2.3 连续重载仍稳定停在全屏实验，不会第二次重载就抖回章节页',
    a4.full && a4.frame === 1 && a4.src.includes('?exp=rulerMeasure'), JSON.stringify(a4));
  const w = await allWrites(p);
  ok('2.4 整条恢复路径 0 次 replaceState／pushState／hash 赋值：恢复不靠写网址',
    w.length === 0, JSON.stringify(w));

  /* ---------- 三、明确回目录：标记清掉，之后重载不许把目录拽回实验 ---------- */
  await p.frameLocator('#outer').locator('#fullBack').click(); await p.waitForTimeout(350);
  const b1 = await snap();
  ok('3.1 点「← 收起全屏」是明确的目录意图，标记清空', !b1.full && b1.name === '', JSON.stringify(b1));
  await hostReload();
  const b2 = await snap();
  ok('3.2 收起全屏后再重载，老实停在章节页，不把用户主动打开的目录拽回实验（第六十六节失败过的那一格）',
    !b2.full && b2.frame === 0 && b2.secs > 0 && b2.name === '', JSON.stringify(b2));
  /* 课件内回实验室消息 */
  await p.frameLocator('#outer').locator('#startBtn').click(); await p.waitForTimeout(700);
  await p.frameLocator('#outer').frameLocator('#expFrame').locator('#tocHomeLink').click(); await p.waitForTimeout(1200);
  const c1 = await snap();
  ok('3.3 课件里「← 回初中物理实验室」仍真的回目录且清标记',
    !c1.full && c1.frame === 0 && c1.secs > 0 && c1.name === '', JSON.stringify(c1));
  await hostReload();
  const c2 = await snap();
  ok('3.4 回目录后再重载也不会被重新全屏拽回课件', !c2.full && c2.frame === 0 && c2.secs > 0, JSON.stringify(c2));

  /* ---------- 四、深链与坏数据反例 ---------- */
  await boot('#toc=1&exp=speed');
  const d1 = await snap();
  ok('4.1 #toc=1&exp= 是「回目录」不是「再进实验」，标记为空、目录形态、网址原样',
    !d1.full && d1.frame === 0 && d1.secs > 0 && d1.name === '' && d1.hash === '#toc=1&exp=speed', JSON.stringify(d1));
  await hostReload();
  ok('4.2 #toc=1 之后重载仍停目录', !(await snap()).full);
  await boot('#exp=pitch');
  const e1 = await snap();
  ok('4.3 外部 #exp= 深链直达那一课并写上标记，网址不变',
    e1.full && e1.frame === 1 && e1.src.includes('声学实验台.html?exp=pitch')
    && e1.name === 'wb-physics-lesson:pitch' && e1.hash === '#exp=pitch', JSON.stringify(e1));
  await hostReload();
  const e2 = await snap();
  ok('4.4 外部深链进来后重载，仍停在深链指定的那一课',
    e2.full && e2.src.includes('?exp=pitch') && e2.hash === '#exp=pitch', JSON.stringify(e2));
  /* 坏标记：课名不存在、别人的 window.name、超长串 */
  await boot();
  await p.frameLocator('#outer').locator('body').evaluate(() => { window.name = 'wb-physics-lesson:no_such_experiment'; });
  await hostReload();
  const f1 = await snap();
  ok('4.5 无效课名的旧标记一律忽略并清掉，回目录首屏而不是乱跳或白屏',
    !f1.full && f1.frame === 0 && f1.secs > 0 && f1.name === '', JSON.stringify(f1));
  await p.frameLocator('#outer').locator('body').evaluate(() => { window.name = 'some-other-app-state'; });
  await hostReload();
  const f2 = await snap();
  ok('4.6 不带本项目前缀的 window.name 不被误读，别人的状态不被破坏',
    !f2.full && f2.frame === 0 && f2.secs > 0 && f2.name === 'some-other-app-state', JSON.stringify(f2));

  ok('5.1 全程 0 页面错误 / 0 控制台错误', errs.length === 0, errs.slice(0, 6).join(' | '));
  console.log('\n== 面板重载后不回章节页（第七十一节）：' + pass + ' PASS / ' + fail + ' FAIL ==');
  await browser.close(); server.close();
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); server.close(); process.exit(1); });
