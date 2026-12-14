/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 第一百二十四节等价迁移：页签按钮统一去掉，切页走同一个 switchView。
 * 第一百二十三节等价迁移：记录/报告按钮在做中学 ②③ 步卡，真人判据先切 tab。
 * 目录页「已做」实验卡点击专项：多环境反例（判据侧）
 * 复现 ken哥 截图问题：预览面板这类 sandbox="allow-scripts" 环境里 localStorage
 * 抛 SecurityError，旧版 showExp() 第一行就中断 → 点卡页面完全没反应。
 * 之前 101 条判据全在「正常环境」跑，全绿却漏了这一格；这里做环境矩阵 + 真实 sandbox。
 * ④ 旧版第二个问题「宽屏矮窗口点卡后课件 iframe 落在首屏下面」在第六十三节已用
 *    整页全屏解决，4.1／4.2 等价迁移成「三档窗口都铺满视口、scrollY 恒 0」；
 *    另加 6.1–6.8 验改名／全屏／证据页脚 hidden／返回路径／#toc=1 回目录。
 */
const { chromium } = require('playwright');
const I124=require('./_test_i124_bridge.cjs');
const { pathToFileURL } = require('url');
const http = require('http');
const fs = require('fs');
const path = require('path');

const FILE = '初中物理实验室.html';
const fileUrl = pathToFileURL(path.join(__PROJECT_DIR__, FILE)).href;
/* 第七十一节等价迁移：本脚本测的是目录点击／深链／截图，不测「跨面板重载恢复」。
 * 导航前把 window.name 里的本课标记清掉（等价于用户明确回目录），隔离新恢复机制
 * 对本脚本的干扰；恢复行为由 _test_physics_reload_resume.cjs 专项逐格验，不是删断言。 */
const resetResume = async pg => {
  try { await pg.evaluate(() => { const n = window.name || ''; if (n.indexOf('wb-physics-lesson:') === 0) window.name = ''; }); } catch (e) { }
};
let pass = 0, fail = 0;
const ok = (name, cond, extra = '') => {
  if (cond) { pass++; console.log('PASS ' + name); }
  else { fail++; console.log('FAIL ' + name + (extra ? ' | ' + String(extra).slice(0, 320) : '')); }
};

/* 自包含的静态服务：真实 sandbox iframe 需要同源 http 地址，不能依赖预览面板端口 */
const server = http.createServer((req, res) => {
  const u = new URL(req.url, 'http://127.0.0.1');
  const rel = decodeURIComponent(u.pathname).replace(/^\//, '') || FILE;
  try {
    const buf = fs.readFileSync(path.join(__PROJECT_DIR__, rel));
    const js = path.extname(rel).toLowerCase() === '.js';
    res.writeHead(200, { 'Content-Type': (js ? 'text/javascript' : 'text/html') + '; charset=utf-8' });
    res.end(buf);
  } catch (e) { res.writeHead(404); res.end('not found'); }
});

const stateProbe = () => ({
  hash: location.hash,
  frame: document.querySelectorAll('#expFrame').length,
  detailHidden: document.querySelector('#detail').hidden,
  sectionsHidden: document.querySelector('#sections').hidden,
  ttl: (document.querySelector('#detail .ttl') || {}).textContent || '',
  stored: (() => { try { return localStorage.getItem('physics_toc_last'); } catch (e) { return 'blocked'; } })()
});

(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = 'http://127.0.0.1:' + server.address().port + '/';
  const browser = await chromium.launch();
  const errs = [];

  /* ---------- 零、脚本整体真的跑起来了（页脚文案里一个未转义的 <iframe> 就能让整段 script 静默失效） ---------- */
  const cBoot = await browser.newContext({ viewport: { width: 1080, height: 900 } });
  const pBoot = await cBoot.newPage();
  pBoot.on('pageerror', e => errs.push('boot:pageerror:' + e.message));
  await resetResume(pBoot); await pBoot.goto(fileUrl + '#exp=speed'); await pBoot.waitForTimeout(300);
  const boot = await pBoot.evaluate(() => ({
    E: typeof E, setHash: typeof setHash, chapters: document.querySelectorAll('#chapters .chapter').length,
    frame: document.querySelectorAll('#expFrame').length,
    ttl: (document.querySelector('#detail .ttl') || {}).textContent || ''
  }));
  /* 第七十节等价迁移：旧断言查 setHash 函数存在（那时它负责同步网址），
   * 现在整颗函数已撤，改成查「脚本确实执行 + 没有写网址的函数」，
   * 不是把断言删掉。反例（页脚未转义尖括号让整段 JS 静默失效）仍由 E/chapters 兜住。 */
  ok('0.1 页面脚本整体执行、#exp= 直达仍落到那一课，且 setHash 已撤（本页不写顶层网址）',
    boot.E === 'object' && boot.setHash === 'undefined' && boot.chapters > 0
    && boot.frame === 1 && boot.ttl.includes('测量物体运动的速度'), JSON.stringify(boot));
  await cBoot.close();

  /* ---------- 一、正常环境：行为不变，网址与存储都要写 ---------- */
  const c0 = await browser.newContext({ viewport: { width: 1080, height: 900 } });
  const p0 = await c0.newPage();
  p0.on('pageerror', e => errs.push('normal:pageerror:' + e.message));
  p0.on('console', m => { if (m.type() === 'error') errs.push('normal:console:' + m.text()); });
  await resetResume(p0); await p0.goto(fileUrl); await p0.waitForTimeout(240);
  await p0.click('#chapters [data-chapter="第二章"]'); await p0.waitForTimeout(110);
  await p0.click('#sections [data-exp="pitch"]'); await p0.waitForTimeout(420);
  const normal = await p0.evaluate(stateProbe);
  const innerNormal = await p0.frameLocator('#expFrame').locator('body').evaluate(() => ({
    tab: (document.querySelector('.exp-tab.on') || {}).getAttribute('data-exp') || '',
    views: [...document.querySelectorAll('.view.on')].map(x => x.id),
    back: !!document.querySelector('#tocHomeLink')
  }));
  ok('1.1 正常环境点「音调与频率」：嵌正式课件、落在实验台页并选中那一课、写进 localStorage，且顶层网址不再跟着变（预览面板不会因地址变化重载回章节）',
    normal.hash === '' && normal.frame === 1 && !normal.detailHidden
    && normal.ttl.includes('音调与频率') && normal.stored === 'pitch'
    && innerNormal.tab === 'pitch' && innerNormal.views.includes('view-lab') && innerNormal.back,
    JSON.stringify({ normal, innerNormal }));
  await p0.reload(); await p0.waitForTimeout(260);
  const resume = await p0.evaluate(() => ({
    shown: !document.querySelector('#resume').hidden,
    text: document.querySelector('#resume').textContent
  }));
  ok('1.2 正常环境刷新后「继续上次」还在，说明存储兜底没有顶掉原来的读写',
    resume.shown && resume.text.includes('音调与频率'), JSON.stringify(resume));
  await c0.close();

  /* ---------- 二、环境矩阵：存储／网址被禁时也必须能进实验 ---------- */
  const modes = ['禁 localStorage', '禁 replaceState', '两个都禁'];
  const restricted = [];
  for (const mode of modes) {
    const c = await browser.newContext({ viewport: { width: 1080, height: 900 } });
    await c.addInitScript(m => {
      if (m.includes('localStorage') || m.includes('两个')) {
        Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('Access denied', 'SecurityError'); } });
      }
      if (m.includes('replaceState') || m.includes('两个')) {
        history.replaceState = () => { throw new DOMException('Access denied', 'SecurityError'); };
      }
    }, mode);
    const p = await c.newPage();
    p.on('pageerror', e => errs.push(mode + ':pageerror:' + e.message));
    await resetResume(p); await p.goto(fileUrl); await p.waitForTimeout(220);
    await p.click('#chapters [data-chapter="第二章"]'); await p.waitForTimeout(100);
    const before = await p.evaluate(() => document.querySelectorAll('#sections [data-exp]').length);
    await p.click('#sections [data-exp="pitch"]'); await p.waitForTimeout(400);
    const r = await p.evaluate(stateProbe);
    const inner = await p.frameLocator('#expFrame').locator('body').evaluate(() => ({
      tab: (document.querySelector('.exp-tab.on') || {}).getAttribute('data-exp') || ''
    })).catch(() => ({ tab: 'no-frame' }));
    restricted.push({ mode, before, ...r, innerTab: inner.tab });
    await c.close();
  }
  ok('2.1 三档受限环境（禁存储／禁改网址／两个都禁）点「已做」卡都能真的打开实验，不再整页没反应',
    /* 第七十三节：2.2 节新增《探究乐器声音的波形图》后，第二章已做实验卡 9 → 10；
     * 这条数的是目录卡片数量，不是放宽点击行为，其余条件一个不动。 */
    restricted.every(x => x.before === 10 && x.frame === 1 && !x.detailHidden
      && x.ttl.includes('音调与频率') && x.innerTab === 'pitch'),
    JSON.stringify(restricted));
  ok('2.2 三档受限环境都不写顶层网址、也不假装：localStorage 被禁时 stored 标 blocked，页面不抛未捕获异常',
    restricted.every(x => x.hash === '')
    && restricted[0].stored === 'blocked' && restricted[2].stored === 'blocked',
    JSON.stringify(restricted.map(x => ({ mode: x.mode, hash: x.hash, stored: x.stored }))));

  /* ---------- 三、真实 sandbox iframe：预览面板那种隔离 ---------- */
  const cS = await browser.newContext({ viewport: { width: 1080, height: 900 } });
  const pS = await cS.newPage();
  pS.on('pageerror', e => errs.push('sandbox:pageerror:' + e.message));
  await resetResume(pS); await pS.goto(base + FILE); await pS.waitForTimeout(150);
  await pS.setContent('<iframe id="box" sandbox="allow-scripts" style="width:1080px;height:900px;border:0" src="'
    + base + encodeURIComponent(FILE) + '"></iframe>');
  await pS.waitForTimeout(400);
  const box = pS.frameLocator('#box');
  await box.locator('#chapters [data-chapter="第二章"]').click(); await pS.waitForTimeout(120);
  const sbBefore = await box.locator('body').evaluate(() => document.querySelectorAll('#sections [data-exp]').length);
  await box.locator('#sections [data-exp="pitch"]').click(); await pS.waitForTimeout(500);
  const sbAfter = await box.locator('body').evaluate(stateProbe);
  const sbInner = await box.frameLocator('#expFrame').locator('body').evaluate(() => ({
    tab: (document.querySelector('.exp-tab.on') || {}).getAttribute('data-exp') || '',
    views: [...document.querySelectorAll('.view.on')].map(x => x.id),
    back: !!document.querySelector('#tocHomeLink')
  })).catch(e => ({ tab: 'ERR ' + e.message.slice(0, 80), views: [], back: false }));
  ok('3.1 真实 sandbox="allow-scripts" iframe（无 allow-same-origin）里节列表能显示、点「已做」卡能进实验',
    sbBefore === 10 && sbAfter.frame === 1 && !sbAfter.detailHidden
    && sbAfter.ttl.includes('音调与频率') && sbAfter.stored === 'blocked',
    JSON.stringify({ sbBefore, sbAfter }));
  ok('3.2 sandbox 里内嵌的正式课件本身也真加载了，选中 pitch、落在实验台页、回目录链接在',
    sbInner.tab === 'pitch' && sbInner.views.includes('view-lab') && sbInner.back,
    JSON.stringify(sbInner));
  await cS.close();

  /* ---------- 四、宽屏矮窗口：全屏态下课件铺满，不再需要「滚一次」 ----------
   * 旧断言量「点卡后自动滚一次、首屏可见 ≥260px」，那是非全屏年代的做法：
   * 顶栏 357px、iframe 在详情区里，1080×600 只剩 63px。现在点进实验直接全屏，
   * 顶栏／章目录／页脚全部收起，iframe 固定定位铺满视口，滚动既不该发生也测不到。
   * 等价迁移成更严的判据：三档窗口都铺满、可见高度 ≈ 视口高、scrollY 恒为 0。 */
  const vps = [{ width: 1080, height: 900 }, { width: 1080, height: 700 }, { width: 1080, height: 600 }];
  const geom = [];
  for (const vp of vps) {
    const p = await browser.newPage({ viewport: vp });
    p.on('pageerror', e => errs.push('vp' + vp.height + ':pageerror:' + e.message));
    await resetResume(p); await p.goto(fileUrl); await p.waitForTimeout(220);
    await p.click('#chapters [data-chapter="第二章"]'); await p.waitForTimeout(100);
    const before = await p.evaluate(() => scrollY);
    await p.click('#sections [data-exp="pitch"]'); await p.waitForTimeout(420);
    const r = await p.evaluate(() => {
      const f = document.querySelector('#expFrame').getBoundingClientRect();
      const hh = document.querySelector('header').getBoundingClientRect().height;
      return { scrollY, vw: innerWidth, vh: innerHeight, hh: Math.round(hh),
        w: Math.round(f.width), h: Math.round(f.height),
        top: Math.round(f.top), left: Math.round(f.left), bottom: Math.round(f.bottom),
        full: document.body.classList.contains('full-exp'),
        visible: Math.round(Math.min(f.bottom, innerHeight) - Math.max(f.top, 0)) };
    });
    geom.push({ vp, before, ...r });
    await p.close();
  }
  ok('4.1 1080×600／700／900 点卡后课件 iframe 全屏铺满：顶=0、宽=视口宽、高≥视口-2、可见高度≥视口-2（旧版矮窗口只有 63／163px）',
    geom.every(g => g.full && g.top === 0 && g.left === 0 && g.w >= g.vw - 2
      && g.h >= g.vh - 2 && g.visible >= g.vh - 2 && g.hh === 0),
    JSON.stringify(geom));
  ok('4.2 全屏态不靠滚动找课件，三档窗口 scrollY 恒为 0，不制造抖动',
    geom.every(g => g.scrollY === 0 && g.scrollY === g.before), JSON.stringify(geom));

  /* ---------- 六、ken哥 三张截图：全屏／页脚／改名／回目录不再被拽回课件 ---------- */
  const cF = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const pF = await cF.newPage();
  pF.on('pageerror', e => errs.push('full:pageerror:' + e.message));
  pF.on('console', m => { if (m.type() === 'error') errs.push('full:console:' + m.text()); });
  await resetResume(pF); await pF.goto(fileUrl + '#exp=speed'); await pF.waitForTimeout(500);
  const fullState = await pF.evaluate(() => {
    const vis = s => { const e = document.querySelector(s); if (!e) return false;
      const r = e.getBoundingClientRect(); return getComputedStyle(e).display !== 'none' && r.width > 0 && r.height > 0; };
    const f = document.querySelector('#expFrame').getBoundingClientRect();
    return {
      title: document.title, h1: (document.querySelector('h1') || {}).textContent || '',
      full: document.body.classList.contains('full-exp'),
      header: vis('header'), toc: vis('#toc'), sections: vis('#sections'),
      footer: vis('.footer'), crumb: vis('#detail .crumb'), goal: vis('#detail .deepgoal'),
      expinfo: vis('#detail .expinfo'), back: vis('#fullBack'),
      footerHidden: document.querySelector('.footer').hidden,
      frame: { top: Math.round(f.top), left: Math.round(f.left), w: Math.round(f.width), h: Math.round(f.height) },
      vw: innerWidth, vh: innerHeight,
      footChars: (document.querySelector('.footer') || {}).textContent.length
    };
  });
  ok('6.1 文件名与页面标题已改成「初中物理实验室」，不再叫「课本目录-实验入口-交互原型」',
    fullState.title === '初中物理实验室' && fullState.h1.includes('初中物理实验室')
    && !fullState.h1.includes('交互原型'), JSON.stringify({ title: fullState.title, h1: fullState.h1 }));
  ok('6.2 点目录进实验直接全屏：顶栏／左章目录／节列表／面包屑／这一课要观察／器材说明／证据页脚全部不可见，iframe 铺满整个窗口',
    fullState.full && !fullState.header && !fullState.toc && !fullState.sections
    && !fullState.crumb && !fullState.goal && !fullState.expinfo && !fullState.footer
    && fullState.frame.top === 0 && fullState.frame.left === 0
    && fullState.frame.w >= fullState.vw - 2 && fullState.frame.h >= fullState.vh - 2,
    JSON.stringify(fullState));
  ok('6.3 那 3636 字「证据分级」仍在源码里可追溯，但页面加了 hidden，学生做实验时一个字都不显示',
    fullState.footerHidden && fullState.footChars > 3000, JSON.stringify(fullState));
  ok('6.4 全屏态左下角只留一颗「← 目录」当作返回路径，不列章节、不列别的实验',
    fullState.back && (await pF.locator('#fullBack').textContent()).includes('收起全屏')
    && (await pF.locator('#fullBack').count()) === 1, JSON.stringify(fullState));
  await pF.click('#fullBack'); await pF.waitForTimeout(200);
  const leftFull = await pF.evaluate(() => ({
    full: document.body.classList.contains('full-exp'),
    toc: (() => { const e = document.querySelector('#toc'); const r = e.getBoundingClientRect();
      return getComputedStyle(e).display !== 'none' && r.width > 0; })(),
    backHidden: document.querySelector('#fullBack').hidden
  }));
  ok('6.5 点「← 收起全屏」露出左栏章目录，方便看这一课的其它实验，实验本身不关',
    !leftFull.full && leftFull.toc && leftFull.backHidden, JSON.stringify(leftFull));
  await resetResume(pF); await pF.goto(fileUrl + '#exp=lens'); await pF.waitForTimeout(400);
  await pF.keyboard.press('Escape'); await pF.waitForTimeout(150);
  ok('6.6 Esc 也能收起全屏（学生主动操作），不是只有一颗按钮能返回',
    !(await pF.evaluate(() => document.body.classList.contains('full-exp'))));
  /* 课件内那颗回实验室链接：从 #exp= 进来时带 #toc=1&exp=键，顶层打开后必须是「目录」，不能再全屏回课件 */
  await resetResume(pF); await pF.goto(fileUrl + '#exp=speed'); await pF.waitForTimeout(450);
  const homeHref = await pF.frameLocator('#expFrame').locator('#tocHomeLink').getAttribute('href');
  ok('6.7 课件内「← 回初中物理实验室」带 #toc=1&exp=键，明确表示「回目录」而不是「再进一次实验」',
    !!homeHref && homeHref.includes('初中物理实验室.html#toc=1&exp=') && homeHref.includes('speed'),
    String(homeHref));
  await resetResume(pF); await pF.goto(fileUrl + '#toc=1&exp=speed'); await pF.waitForTimeout(400);
  const backHome = await pF.evaluate(() => ({
    full: document.body.classList.contains('full-exp'),
    frame: document.querySelectorAll('#expFrame').length,
    toc: (() => { const e = document.querySelector('#toc'); const r = e.getBoundingClientRect();
      return getComputedStyle(e).display !== 'none' && r.width > 0; })(),
    secs: document.querySelectorAll('#sections .sec-card[data-sec-open]').length,
    chapterOn: (document.querySelector('#chapters .chapter.on') || {}).textContent || ''
  }));
  ok('6.8 点课件里的回实验室链接真的回到目录：不嵌 iframe、不全屏、左栏章目录和节列表都在，并定位回这一课所在章',
    !backHome.full && backHome.frame === 0 && backHome.toc && backHome.secs > 0
    && backHome.chapterOn.includes('第一章'), JSON.stringify(backHome));

  /* 6.9 第七十二节新增第 48 课后，可见的入口数不许写死：速览与顶栏标识都读 E 表长度 */
  await resetResume(pF); await pF.goto(fileUrl); await pF.waitForTimeout(320);
  const entryNums = await pF.evaluate(() => {
    showOverview();
    const foot = (document.querySelector('.ov-foot') || {}).textContent || '';
    return {
      len: Object.keys(E).length,
      foot: (foot.match(/(\d+) 个入口一个不丢/) || [])[1] || '',
      badge: ((document.querySelector('#entryBadge') || {}).textContent || '').match(/^(\d+) 个实验/) ?
        ((document.querySelector('#entryBadge') || {}).textContent || '').match(/^(\d+) 个实验/)[1] : ''
    };
  });
  ok('6.9 可见入口数由实验表长度读出：本册速览与顶栏标识同源，不写死旧课数',
    String(entryNums.len) === entryNums.foot && String(entryNums.len) === entryNums.badge
    && entryNums.len >= 52, JSON.stringify(entryNums));

  /* ---------- 七、收起全屏后能看到的详情，不许提前印答案（先猜后揭） ---------- */
  const goalText = {};
  for (const k of ['generate', 'medium']) {
    await resetResume(pF); await pF.goto(fileUrl + '#exp=' + k); await pF.waitForTimeout(430);
    await pF.click('#fullBack'); await pF.waitForTimeout(180);
    goalText[k] = (await pF.locator('#detail .deepgoal').textContent()) || '';
  }
  ok('7.1 两课的「这一课要观察」都只写「先猜什么 + 按哪几步看什么」，不印发声体在振动／真空不能传声这类答案',
    goalText.generate.includes('先猜') && goalText.generate.includes('三步')
    && goalText.medium.includes('先猜') && goalText.medium.includes('四步')
    && !/发声体在振动|真空不能传声|球被弹开——|气压抽到 0 才听不到|声音变小了/.test(goalText.generate + goalText.medium),
    JSON.stringify(goalText));
  await resetResume(pF); await pF.goto(fileUrl + '#toc=1&exp=generate'); await pF.waitForTimeout(350);
  await pF.fill('#q', '音叉'); await pF.waitForTimeout(160);
  const s7a = await pF.locator('#sections [data-exp="generate"]').count();
  await pF.fill('#q', '真空罩'); await pF.waitForTimeout(160);
  const s7b = await pF.locator('#sections [data-exp="medium"]').count();
  ok('7.2 文案改成观察提示后，搜「音叉」「真空罩」仍能命中这两课（搜索索引没被改坏）',
    s7a === 1 && s7b === 1, JSON.stringify({ 音叉: s7a, 真空罩: s7b }));
  await cF.close();

  /* ---------- 八、第一次点进实验不再「自动跳回章节页」 ----------
   * 在真实预览地址上实测：旧版点「从这里开始」把面板地址 …html 改成 …html#exp=speed，
   * 宿主第一次见到地址变化会把面板重新打开成初始地址，页面初始化落到章节页。
   * 修法是页内点课不改顶层网址；这一格用同源自包含 http 服务量导航次数 + 逐帧状态。 */
  const c8 = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const p8 = await c8.newPage();
  p8.on('pageerror', e => errs.push('first:pageerror:' + e.message));
  const navs = [];
  p8.on('framenavigated', f => { if (f === p8.mainFrame()) navs.push(f.url()); });
  await resetResume(p8); await p8.goto(base + FILE); await p8.waitForTimeout(300);
  const bootUrl = p8.url();
  const navBefore = navs.length;
  await p8.click('#startBtn');
  const frames = [];
  for (let i = 0; i < 12; i++) {
    await p8.waitForTimeout(150);
    frames.push(await p8.evaluate(() => ({
      hash: location.hash,
      full: document.body.classList.contains('full-exp'),
      sectionsHidden: document.querySelector('#sections').hidden,
      frame: document.querySelectorAll('#expFrame').length,
      src: (document.querySelector('#expFrame') || {}).getAttribute?.('src') || ''
    })));
  }
  ok('8.1 第一次点进实验，顶层网址一个字都不变（0 次同文档导航），1.8 秒逐帧都停在全屏实验，一次都没跳回章节页',
    navs.length === navBefore && p8.url() === bootUrl
    && frames.every(f => f.hash === '' && f.full && f.sectionsHidden && f.frame === 1
      && f.src.includes('力学实验台.html?exp=rulerMeasure')),
    JSON.stringify({ bootUrl, navBefore, navAfter: navs.length, first: frames[0], last: frames[frames.length - 1] }));
  await p8.click('#fullBack'); await p8.waitForTimeout(180);
  const f8b = await p8.evaluate(() => ({
    hash: location.hash, full: document.body.classList.contains('full-exp'),
    secs: document.querySelectorAll('#sections .sec-card[data-sec-open]').length
  }));
  ok('8.2 真点「← 收起全屏」后节列表回来、网址仍不变：显式返回与学生做实验分开，没有偷偷写地址',
    !f8b.full && f8b.secs > 0 && f8b.hash === '' && p8.url() === bootUrl, JSON.stringify(f8b));
  await resetResume(p8); await p8.goto(fileUrl + '#exp=pitch'); await p8.waitForTimeout(400);
  const deep8 = await p8.evaluate(() => ({ hash: location.hash, full: document.body.classList.contains('full-exp'),
    src: (document.querySelector('#expFrame') || {}).getAttribute?.('src') || '' }));
  await p8.reload(); await p8.waitForTimeout(350);
  const deep8r = await p8.evaluate(() => ({ hash: location.hash, full: document.body.classList.contains('full-exp'),
    src: (document.querySelector('#expFrame') || {}).getAttribute?.('src') || '' }));
  ok('8.3 外部 #exp= 深链没被一起撤掉：直接打开与刷新后都仍落在「音调与频率」那一课',
    deep8.hash === '#exp=pitch' && deep8.full && deep8.src.includes('声学实验台.html?exp=pitch')
    && deep8r.hash === '#exp=pitch' && deep8r.full && deep8r.src.includes('声学实验台.html?exp=pitch'),
    JSON.stringify({ deep8, deep8r }));
  await resetResume(p8); await p8.goto(base + FILE); await p8.waitForTimeout(260);
  await p8.click('#startBtn'); await p8.waitForTimeout(300);
  await p8.reload(); await p8.waitForTimeout(320);
  /* 第七十一节等价迁移：旧断言写「刷新回目录首屏，再点继续上次」，那是撤掉写网址后的代价；
   * 现在当前课用 window.name 跨重载保留，刷新本就停回刚才那一课。改成两格分别量：
   * ① 刷新不丢课；② 明确回目录后「继续上次」仍可见且一键真回那一课（旧能力不丢）。 */
  const afterReload = await p8.evaluate(() => ({
    full: document.body.classList.contains('full-exp'),
    src: (document.querySelector('#expFrame') || {}).getAttribute?.('src') || '',
    name: window.name, hash: location.hash
  }));
  ok('8.4a 页内点课后刷新，仍停在刚才那一课的全屏实验、网址一个字不变（不再掉回目录首屏）',
    afterReload.full && afterReload.src.includes('力学实验台.html?exp=rulerMeasure')
    && afterReload.name === 'wb-physics-lesson:rulerMeasure' && afterReload.hash === '', JSON.stringify(afterReload));
  await p8.click('#fullBack'); await p8.waitForTimeout(260);
  const resumeShown = await p8.evaluate(() => ({
    full: document.body.classList.contains('full-exp'),
    shown: !document.querySelector('#resume').hidden,
    text: document.querySelector('#resume').textContent,
    frame: document.querySelectorAll('#expFrame').length,
    secs: document.querySelectorAll('#sections .sec-card[data-sec-open]').length
  }));
  await p8.click('#resume'); await p8.waitForTimeout(320);
  const back8 = await p8.evaluate(() => ({ full: document.body.classList.contains('full-exp'),
    src: (document.querySelector('#expFrame') || {}).getAttribute?.('src') || '' }));
  ok('8.4b 明确回目录后「继续上次」仍可见且一键真回那一课',
    resumeShown.shown && resumeShown.text.includes('用刻度尺测量长度')
    && !resumeShown.full && back8.full && back8.src.includes('力学实验台.html?exp=rulerMeasure'),
    JSON.stringify({ resumeShown, back8 }));
  await c8.close();

  /* ---------- 九、全屏返回键别再压住课件底部那排操作按钮 ----------
   * ken哥 截图：「重置实验／记录这组读数／生成实验报告／自己搭一套 →」左下角被
   * 「← 收起全屏」盖住。1280×800 实测滚动到按钮行时相交 2013 px²，
   * elementFromPoint 在「重置实验」中心返回 fullBack，点了会把实验收起。
   * 四角对照 + 11 档滚动实测：宽屏右下、390 窄屏右上与课件可点控件全程零相交。 */
  for (const vp of [{ width: 1280, height: 800 }, { width: 390, height: 844 }]) {
    const c9 = await browser.newContext({ viewport: vp });
    const p9 = await c9.newPage();
    p9.on('pageerror', e => errs.push('labbtn:pageerror:' + e.message));
    await resetResume(p9); await p9.goto(base + FILE); await p9.waitForTimeout(260);
    await p9.click('#startBtn'); await p9.waitForTimeout(750);
    const g9 = await p9.evaluate(() => {
      const d = document.querySelector('#expFrame').contentDocument, w = d.defaultView;
      const q = document.querySelector('#fullBack').getBoundingClientRect();
      const fb = { t: q.top, l: q.left, r: q.right, b: q.bottom };
      /* iframe 内元素的坐标是相对 iframe 视口的；外层返回键是相对顶层视口的。
       * 窄屏给 iframe 让出 44px 返回条后必须把 iframe 内坐标加上 frameTop 校准，
       * 否则会把「本来就分离的两块区域」误判成相交。宽屏 frameTop=0，尺子不变。 */
      const frameTop = document.querySelector('#expFrame').getBoundingClientRect().top;
      const max = Math.max(0, d.documentElement.scrollHeight - w.innerHeight);
      let worst = 0, who = '';
      for (let i = 0; i <= 10; i++) {
        w.scrollTo(0, Math.round(max * i / 10));
        for (const e of d.querySelectorAll('button,input,select,a,.btn,.item,.chip')) {
          const z0 = e.getBoundingClientRect();
          /* 被 iframe 裁掉（滚出 iframe 视口）的元素根本点不到，不算相交 */
          if (z0.bottom <= 0 || z0.top >= w.innerHeight) continue;
          const z = { left: z0.left, right: z0.right, top: z0.top + frameTop, bottom: z0.bottom + frameTop };
          const a = Math.max(0, Math.min(z.right, fb.r) - Math.max(z.left, fb.l)) *
                    Math.max(0, Math.min(z.bottom, fb.b) - Math.max(z.top, fb.t));
          if (a > worst) { worst = a; who = (e.id || e.className || e.tagName) + ':' + (e.textContent || '').trim().slice(0, 16); }
        }
      }
      w.scrollTo(0, 0);
      /* 蓝条里「当前这一课：…」是纯文字不是控件，也要量：贴顶时会被返回键截掉课名 */
      let textHit = 0, barText = '';
      const bar = d.querySelector('.toc-back-bar');
      if (bar) for (const n of bar.childNodes) {
        if (n.nodeType !== 3 && n.tagName !== 'SPAN') continue;
        const rg = d.createRange(); rg.selectNodeContents(n.nodeType === 3 ? n : n);
        const z0 = rg.getBoundingClientRect();
        const z = { left: z0.left, right: z0.right, top: z0.top + frameTop, bottom: z0.bottom + frameTop };
        textHit += Math.max(0, Math.min(z.right, fb.r) - Math.max(z.left, fb.l)) *
                   Math.max(0, Math.min(z.bottom, fb.b) - Math.max(z.top, fb.t));
        barText += (n.textContent || '').trim().slice(0, 24);
      }
      return { fb, frameTop: Math.round(frameTop), max, worst: Math.round(worst), who, textHit: Math.round(textHit), barText,
        vw: innerWidth, vh: innerHeight, count: document.querySelectorAll('#fullBack').length };
    });
    const rightSide = g9.fb.l > g9.vw / 2;
    /* 第八十二节几何语义等价迁移：窄屏返回键从「悬浮在 iframe 之上 top:60」
     * 改到「iframe 之外的独立返回条 top:7」，位置约束随之改成贴顶，
     * 并新增「按钮底 ≤ iframe 顶」这条更严的空间分离判据。 */
    const cornerOK = vp.width <= 600 ? (rightSide && g9.fb.t >= 0 && g9.fb.t < 50 && g9.fb.b <= g9.frameTop) : (rightSide && g9.fb.b > g9.vh - 60);
    ok('9.1 ' + vp.width + '×' + vp.height + ' 全屏返回键挪到' + (vp.width <= 600 ? '右上偏下' : '右下角') +
      '：11 档滚动里与课件内所有可点控件零相交，蓝条课名文字没被截，窄屏返回条与 iframe 空间分离，且全站仍只有一颗',
      g9.worst === 0 && g9.textHit === 0 && g9.max > 0 && cornerOK && g9.count === 1
      && (vp.width > 600 || g9.fb.b <= g9.frameTop), JSON.stringify(g9));
    await c9.close();
  }
  const cB = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const pB = await cB.newPage();
  pB.on('pageerror', e => errs.push('labbtn2:pageerror:' + e.message));
  await resetResume(pB); await pB.goto(base + FILE); await pB.waitForTimeout(260);
  await pB.click('#startBtn'); await pB.waitForTimeout(750);
  const fbB = pB.frameLocator('#expFrame');
  const before = await fbB.locator('body').evaluate(() => ({
    rec: (document.querySelector('#dataPanel') || {}).innerHTML.length || 0,
    report: (document.querySelector('#reportHost') || {}).innerHTML.length || 0
  }));
  await fbB.locator('#btnReset').click(); await pB.waitForTimeout(120);
  const afterReset = await pB.evaluate(() => document.body.classList.contains('full-exp'));
  const toast = await fbB.locator('#toast').textContent();
  await fbB.locator('#stepTab2').click(); await fbB.locator('#labRec').click(); await pB.waitForTimeout(150);
  const afterRec = await fbB.locator('body').evaluate(() => (document.querySelector('#dataPanel') || {}).innerHTML.length || 0);
  await fbB.locator('#stepTab3').click(); await fbB.locator('#labReport').click(); await pB.waitForTimeout(150);
  const afterReport = await fbB.locator('body').evaluate(() => (document.querySelector('#reportHost') || {}).innerHTML.length || 0);
  await await fbB.locator('body').evaluate(()=>switchView('build')); await pB.waitForTimeout(180);
  const afterBuild = await fbB.locator('body').evaluate(() => [...document.querySelectorAll('.view.on')].map(x => x.id));
  ok('9.2 归位后的三颗入口真点都有反应，且点「重置实验」不再误收起全屏（旧版点到的是返回键）',
    afterReset && toast.includes('实验已重置') && afterRec > before.rec && afterReport > before.report
    && afterBuild.includes('view-build'),
    JSON.stringify({ before, afterReset, toast, afterRec, afterReport, afterBuild }));
  await pB.click('#fullBack'); await pB.waitForTimeout(160);
  ok('9.3 显式点「← 收起全屏」仍能收起全屏、露出节列表：返回路径没被挪坏',
    !(await pB.evaluate(() => document.body.classList.contains('full-exp')))
    && (await pB.locator('#sections .sec-card[data-sec-open]').count()) > 0);
  await cB.close();

  ok('5.1 全程 0 页面错误 / 0 控制台错误', errs.length === 0, errs.slice(0, 6).join(' | '));

  console.log('\n== 目录「已做」卡点击专项（多环境）：' + pass + ' PASS / ' + fail + ' FAIL ==');
  await browser.close();
  server.close();
  if (fail) process.exit(1);
})();
