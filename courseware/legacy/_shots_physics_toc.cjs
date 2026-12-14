/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 【归档说明 · 目录隔离 / P2】本文件是目录原型期的一次性截图脚本，整体口径已停用：
 * 后段仍写「52 个已做实验」「逐册 92/82 节清点」等原型数字，且依赖当时的右栏详情形态，
 * 产品已演进到 125 个实验、演示全部补完；未整体改写成可跑判据，不参与任何验收口径。
 * 当前目录页的正式判据在 tests/（如 _test_physics_entry.cjs、_test_physics_deeplink.cjs）。
 * 本轮只把最显眼的三条过期断言改成当前真值，避免全跑时报错指向错误的产品结论。
 */
/* 初中物理实验室（左章 → 右节 → 点实验 → 整页全屏进正式课件）：真点击验证 + 截图留证
 * 第六十三节已把文件正式改名 `初中物理实验室.html`，交互沿用 ken哥 确认过的那一版。
 * ① 旧题等价迁移：49 个已做实验、22 章、四份课件入口、搜索／只看已做／版本切换／继续上次／hash 直达；
 *    旧版把实验卡塞在章卡里，所以判据直接读 #chapters；现在章与节分栏，
 *    一律改成「逐章点开 → 读右栏 #sections」，语义不变、条数不减。
 * ② 新题：宽屏默认「选中章 + 右栏节同时在场」、节卡两列、0 实验节不消失、
 *    选中态与右栏标题同步、只看已做时选中章自动让位、窄屏堆叠与「← 换一章」；
 * ③ 反例：未做的演示页不假装有打开按钮、无效实验键不高亮、390px 不横向溢出、0 页面错误；
 * ④ 深链接入后：第十段逐条验 iframe 里真的选中那一课、回目录横条、电路第 7 关闸门、
 *    地址栏不漂移；旧结论「正式课件不支持 URL 定位／不改动任何正式课件」已撤，不许残留。
 * ⑤ ken哥 拍板「章→节在同一页、左章右节、点节进入实验」：第十一段验节卡可点、
 *    1 实验节直落、2–4 实验节给切换条不丢入口、0 实验节不假装有实验、两版三册逐册清点、
 *    旧路径「点具体实验卡」等价迁移仍在、390px 点节也能走。
 * ⑥ 正式化：第十二段验「正式入口」标识与常驻「从这里开始」、点它按课本顺序落到第一个真有实验的节、
 *    iframe 内课件只有一颗回目录链接、换册后起点跟着换、390px 按钮可见可点；旧「等确认」措辞不许残留。
 * ⑦ ken哥 截图反馈「已有的实验点不进去」：第十三段在禁 localStorage 的隔离环境里真点 2.2 的「已做」卡、
 *    在 1080×600 矮窗口量课件首屏可见高度，两张截图留证；系统环境矩阵另见 `_test_physics_toc_click.cjs`。
 * ⑧ 单课模式（十四）：目录点哪一课，课件里就只留哪一课。
 * ⑨ 第六十三节（十五）：点目录进实验直接全屏、外壳与证据页脚不显示、入口改名、
 *    回目录带 #toc=1 不再被全屏拽回课件；旧几何断言按「铺满视口」等价迁移。
 */
const { chromium } = require('playwright');
const { pathToFileURL } = require('url');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

const FILE = '初中物理实验室.html';
const url = pathToFileURL(path.join(__PROJECT_DIR__, FILE)).href;
/* 第七十一节等价迁移：本脚本测的是目录点击／深链／截图，不测「跨面板重载恢复」。
 * 导航前把 window.name 里的本课标记清掉（等价于用户明确回目录），隔离新恢复机制
 * 对本脚本的干扰；恢复行为由 _test_physics_reload_resume.cjs 专项逐格验，不是删断言。 */
const resetResume = async pg => {
  try { await pg.evaluate(() => { const n = window.name || ''; if (n.indexOf('wb-physics-lesson:') === 0) window.name = ''; }); } catch (e) { }
};
let pass = 0, fail = 0;
const ok = (name, cond, extra = '') => {
  if (cond) { pass++; console.log('PASS ' + name); }
  else { fail++; console.log('FAIL ' + name + (extra ? ' | ' + String(extra).slice(0, 240) : '')); }
};
const shots = [];
const shot = async (p, name, full = false) => {
  const f = path.join(__PROJECT_DIR__, 'shots', name);
  await p.screenshot({ path: f, fullPage: full });
  shots.push({ name, md5: crypto.createHash('md5').update(fs.readFileSync(f)).digest('hex') });
};
const txt = (p, sel) => p.evaluate(s => (document.querySelector(s) || {}).textContent || '', sel);

/* 全屏态把目录外壳收起了，旧判据里那些「点章／点节／点返回／在新标签打开」，
 * 必须先按学生能按的那颗「← 目录」收起全屏，才能继续点原来的控件。
 * 这里不注入任何测试后门、不改产物，只复用真实交互。 */
function wrapClicks(page){
  const orig = page.click.bind(page);
  page.click = async (sel, opts) => {
    try {
      if (sel !== '#fullBack') {
        const full = await page.evaluate(() => !!document.body && document.body.classList.contains('full-exp'));
        if (full) await orig('#fullBack');
      }
    } catch (e) {}
    return orig(sel, opts);
  };
  return page;
}

(async () => {
  const browser = await chromium.launch();
  const errs = [];
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  const p = await ctx.newPage();
  wrapClicks(p);
  p.on('pageerror', e => errs.push('pageerror:' + e.message));
  p.on('console', m => { if (m.type() === 'error') errs.push('console:' + m.text()); });
  await resetResume(p); await p.goto(url); await p.waitForTimeout(260);

  const wait = ms => p.waitForTimeout(ms);
  const gotoChapter = async (no, page = p) => {
    await page.click('#chapters [data-chapter="' + no + '"]'); await page.waitForTimeout(70);
  };
  const chTxt = () => txt(p, '#chapters');
  const secTxt = () => txt(p, '#sections');
  /* 章与节分栏后，一次只能看到一章的节。逐章点开扫一遍，等价于旧版「整册全展开一次读完」，
   * 而且顺带把「每一章都真的点得开」验掉了。 */
  async function scanBook(page = p) {
    const out = { exps: 0, pracs: 0, todos: 0, titles: [], chapterTitles: [] };
    const chs = await page.evaluate(() =>
      [...document.querySelectorAll('#chapters [data-chapter]')].map(x => x.dataset.chapter));
    for (const no of chs) {
      await gotoChapter(no, page);
      const r = await page.evaluate(() => ({
        exps: document.querySelectorAll('#sections [data-exp]').length,
        pracs: document.querySelectorAll('#sections .item.prac').length,
        todos: document.querySelectorAll('#sections .item.todo').length,
        titles: [...document.querySelectorAll('#sections .sec-t')].map(x => x.textContent),
        title: (document.querySelector('#sections .ch-title') || {}).textContent || ''
      }));
      out.exps += r.exps; out.pracs += r.pracs; out.todos += r.todos;
      out.titles.push(...r.titles); out.chapterTitles.push(r.title);
    }
    out.allTitles = out.titles.join(' | ');
    return out;
  }
  const countAllExps = async () => {
    let n = 0;
    for (const b of ['8a', '8b', '9']) {
      await p.click('#bookTabs button[data-b="' + b + '"]'); await wait(70);
      n += (await scanBook()).exps;
    }
    return n;
  };
  const c8section = () => p.evaluate(() => {
    const b = document.querySelector('#sections [data-exp="c8"]');
    return b ? b.closest('.sec-card').querySelector('.sec-t').textContent : '';
  });

  /* ---------- 一、目录与统计：宽屏默认就是「选中第一章 + 右边是它的节」 ---------- */
  const stats = await txt(p, '#stats');
  ok('1.1 统计写明 125 个已做实验、22 章', stats.includes('125') && stats.includes('22'), stats);
  const first = await p.evaluate(() => ({
    on: (document.querySelector('#chapters .chapter.on') || {}).dataset?.chNo || '',
    secCards: document.querySelectorAll('#sections .sec-card').length,
    title: (document.querySelector('#sections .ch-title') || {}).textContent || '',
    overview: document.querySelectorAll('#stage .ov-title').length,
    gapCard: document.querySelectorAll('[data-gap="用刻度尺测量长度"]').length
  }));
  ok('1.2 默认八年级上册、第一章被选中，右栏列出这一章 4 节；待补演示已补完，不再有待补卡',
    (await p.locator('#chapters .chapter').count()) === 6
    && first.on === '第一章' && first.secCards === 4
    && first.title.includes('第一章') && first.gapCard === 0
    && first.overview === 0, JSON.stringify(first));
  await shot(p, 'toc-01-first.png');

  /* ---------- 二、点实验进入入口 ---------- */
  await p.click('#sections [data-exp="speed"]'); await wait(150);
  const st1 = await txt(p, '#stage');
  ok('2.1 点「测量物体运动的速度」进入入口，显示观察目标、器材与课件内位置',
    st1.includes('测量物体运动的速度') && st1.includes('刻度尺、铅笔、作业本、课本')
    && st1.includes('课件内定位') && st1.includes('speed'));
  /* 等价迁移：上一版如实写「还不能真的落到那一页」，这一版真的接进来了，
   * 断言改成查「右栏嵌的是正式课件本身 + 网址键传对了」，不许再留旧结论。 */
  ok('2.2 点实验卡后右栏真的嵌了正式课件，且网址键传对、旧「做不到」的说法已撤',
    st1.includes('下面嵌的是正式课件本身') && st1.includes('四套课件都加了读网址参数')
    && !st1.includes('不能真的落到那一页') && !st1.includes('0 处 URLSearchParams')
    && (await p.locator('#expFrame').count()) === 1
    && (await p.locator('#expFrame').getAttribute('src')).includes('力学实验台.html?exp=speed'));
  await p.evaluate(() => { window.__opened = []; window.open = u => { window.__opened.push(u); return null; }; });
  await p.click('#open');
  const opened = await p.evaluate(() => window.__opened);
  ok('2.3 「打开正式课件」真的带上目标文件与 exp 参数',
    opened.length === 1 && opened[0].startsWith('力学实验台.html') && opened[0].includes('exp=speed'),
    JSON.stringify(opened));
  await shot(p, 'toc-02-exp.png');

  /* ---------- 三、点还没做的演示（先换到第三章） ---------- */
  await gotoChapter('第三章');
  await p.click('#sections [data-gap="碘的升华和凝华（碘锤，热水加热而不是酒精灯）"]'); await wait(120);
  const st2 = await txt(p, '#stage');
  ok('3.1 未做演示写明「还没做」与补它要改哪个文件',
    st2.includes('还没做') && st2.includes('补它要改哪个文件')
    && st2.includes('力学实验台-分层源码.html'));
  ok('3.2 未做页不假装有打开按钮', (await p.locator('#open').count()) === 0);
  await shot(p, 'toc-03-gap.png');

  /* ---------- 四、搜索、只看已做、版本切换 ---------- */
  await p.fill('#q', '密度'); await wait(140);
  const s4 = await p.evaluate(() => ({
    chs: document.querySelectorAll('#chapters .chapter').length,
    on: document.querySelectorAll('#chapters .chapter.on').length,
    secs: document.querySelectorAll('#sections .sec-card').length,
    title: (document.querySelector('#sections .ch-title') || {}).textContent || ''
  }));
  ok('4.1 搜「密度」：左栏 6 章常驻不失上下文，右栏只留命中的节卡并写明是搜索结果',
    s4.chs === 6 && s4.on === 1 && s4.title.includes('搜索') && s4.secs > 0 && s4.secs < 20,
    JSON.stringify(s4));
  await p.fill('#q', ''); await wait(100);
  await p.check('#onlyDone'); await wait(120);
  ok('4.2 「只看已做」后未做卡全消失、已做卡还在',
    (await p.locator('#sections .item.todo').count()) === 0
    && (await p.locator('#sections [data-exp="melting"]').count()) === 1);
  await p.uncheck('#onlyDone'); await wait(100);

  await p.click('#verSeg button[data-v="old"]'); await wait(140);
  await gotoChapter('第一章');
  ok('4.3 旧版（八上）：1.4「测量平均速度」', (await secTxt()).includes('1.4　测量平均速度'));
  await gotoChapter('第六章');
  ok('4.3a 旧版（八上）：6.3「测量物质的密度」', (await secTxt()).includes('6.3　测量物质的密度'));
  await p.click('#bookTabs button[data-b="8b"]'); await wait(140);
  const old8b = await scanBook();
  ok('4.3b 旧版（八下）：9.4「流体压强与流速的关系」、12.3「机械效率」',
    old8b.allTitles.includes('9.4　流体压强与流速的关系')
    && old8b.allTitles.includes('12.3　机械效率'), old8b.allTitles.slice(0, 200));
  ok('4.4 旧版下「测量斜面的机械效率」没被弄丢', old8b.exps > 0
    && (await p.evaluate(() => C.some(c => c.s.some(s => (ver === 'old' && s.eOld ? s.eOld : s.e || []).includes('inclineEff'))))));
  await gotoChapter('第十二章');
  await shot(p, 'toc-06-old.png');
  await p.click('#verSeg button[data-v="2024"]'); await wait(120);
  const new8b = await scanBook();
  ok('4.5 切回 2024 新版：9.4 是跨学科实践、9.5 出现流体压强与流速',
    new8b.allTitles.includes('9.4　跨学科实践：制作简易活塞式抽水机')
    && new8b.allTitles.includes('9.5　流体压强与流速的关系'), new8b.allTitles.slice(0, 200));
  ok('4.6 版本提示写明两版具体差异', (await txt(p, '#verNote')).includes('9.4'));

  /* ---------- 五、分册、继续上次、hash 直达 ---------- */
  await p.click('#bookTabs button[data-b="8b"]'); await wait(140);
  const toc8b = await chTxt();
  ok('5.1 切八年级下册：第七章力、第九章压强、第十二章简单机械都在，且默认选中首章',
    toc8b.includes('第七章') && toc8b.includes('第九章') && toc8b.includes('第十二章')
    && (await p.locator('#chapters .chapter.on').count()) === 1);
  await gotoChapter('第九章');
  ok('5.2 单杯开孔页带「有说明」标记，不假装它就是 9.4 伯努利',
    (await p.locator('#sections [data-exp="fluidFlow"]').count()) === 1
    && (await p.locator('#sections [data-exp="fluidFlow"] .badge.warn').count()) === 1);
  await gotoChapter('第十二章');
  await p.click('#sections [data-exp="lever"]'); await wait(120);
  ok('5.3 点杠杆后「继续上次」记录写对实验名；全屏态顶栏收起，按钮本身仍不标 hidden',
    (await p.evaluate(() => !document.querySelector('#resume').hidden))
    && (await txt(p, '#resume')).includes('杠杆')
    && (await p.evaluate(() => document.body.classList.contains('full-exp'))));
  await p.click('#fullBack'); await wait(80);
  ok('5.3b 点「← 目录」收起全屏后，「继续上次」真的可见且仍写对实验名',
    !(await p.locator('#resume').isHidden()) && (await txt(p, '#resume')).includes('杠杆'));

  await p.click('#bookTabs button[data-b="9"]'); await wait(140);
  const toc9 = await chTxt();
  ok('5.4 切九年级：第十三章内能、第二十章电与磁、第二十一章电磁波及其应用都在',
    toc9.includes('第十三章') && toc9.includes('第二十章') && toc9.includes('第二十一章'));
  const g9 = await scanBook();
  ok('5.5 九年级未做演示列出「空气被压缩时内能增大」与「奥斯特实验」',
    (await p.evaluate(() => C.filter(c => c.b === '9').some(c => c.s.some(s =>
      (s.gap || []).some(g => g.includes('空气被压缩时内能增大') || g.includes('奥斯特实验'))))))
    && g9.todos > 0);
  await gotoChapter('第十三章');
  await p.click('#sections [data-gap="空气被压缩时内能增大（压缩点火）"]'); await wait(120);
  ok('5.6 九年级未做页写明要新建主题', (await txt(p, '#stage')).includes('要新建主题'));
  await shot(p, 'toc-04-grade9.png');

  await resetResume(p); await p.goto(url + '#exp=lever'); await wait(240);
  ok('5.7 带 #exp=lever 打开直接落到杠杆入口',
    (await txt(p, '#stage')).includes('杠杆的平衡条件')
    && (await txt(p, '#bookTabs .on')).includes('八年级下册'));

  /* ---------- 六、四份课件入口与窄屏 ---------- */
  const probe = [
    ['#exp=medium', '声学实验台.html'], ['#exp=reflect', '光学实验台.html'],
    ['#exp=c7', '串并联电路-实验台.html'], ['#exp=melting', '力学实验台.html']
  ];
  for (const [hash, file] of probe) {
    await resetResume(p); await p.goto(url + hash); await wait(180);
    await p.evaluate(() => { window.__opened = []; window.open = u => { window.__opened.push(u); return null; }; });
    await p.click('#open');
    const u = await p.evaluate(() => window.__opened[0] || '');
    ok('6.1 ' + hash + ' 打开的是 ' + file, u.startsWith(file), u);
  }

  const c2 = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const m = await c2.newPage();
  wrapClicks(m);
  m.on('pageerror', e => errs.push('mobile:pageerror:' + e.message));
  await resetResume(m); await m.goto(url + '#exp=pressure'); await wait(260);
  const overflow = await m.evaluate(() => {
    const f = document.querySelector('#expFrame').getBoundingClientRect();
    return {
      sw: document.documentElement.scrollWidth, iw: window.innerWidth,
      stageTop: document.querySelector('#stage').getBoundingClientRect().top,
      hb: document.querySelector('header').getBoundingClientRect().bottom,
      frameTop: f.top, frameH: f.height,
      full: document.body.classList.contains('full-exp')
    };
  });
  /* 等价迁移且改严：旧版量 stageTop>=-2，但 390px 吸顶栏有 240px，
   * stageTop 这个数根本不能说明「实验入口看得见」——它可能被顶栏整段盖住。
   * 改量真正要看见的 iframe：上沿必须在吸顶栏下方、落在视口内且高度够操作。 */
  /* 全屏态等价迁移：旧版量「iframe 上沿在吸顶栏下方」，是因为当时 240px 吸顶栏会盖住课件；
   * 现在顶栏整条收起（hb=0）、iframe 固定定位铺满视口，改成量「顶=0、高≈844、无横向溢出」。 */
  ok('6.2 390px 窄屏全屏态不横向溢出、实验界面铺满整个窗口（顶栏收起，不再量吸顶栏下方的内嵌框）',
    overflow.sw <= overflow.iw + 1 && overflow.full && overflow.hb === 0
    && overflow.frameTop === 0 && overflow.frameH >= 844 - 2, JSON.stringify(overflow));
  await shot(m, 'toc-05-390.png');
  await c2.close();

  /* ---------- 七、教材目录回补：新版跨学科实践、18.3／20.6 版本差异、搜索只筛卡片、两版全量清点 ---------- */
  await resetResume(p); await p.goto(url); await p.reload(); await wait(220);
  const sNew = await txt(p, '#stats');
  ok('7.1 2024 新版：10 项跨学科实践单列计数，不混进「课本演示还没做」',
    sNew.includes('跨学科实践 10 项（不是演示）') && sNew.includes('课本演示还没做'), sNew);
  const scan8a = await scanBook();
  ok('7.2 八上出现三张黄卡：隔音房间模型／厨房物态变化／制作望远镜',
    scan8a.pracs === 3 && scan8a.allTitles.includes('2.5　跨学科实践：制作隔音房间模型')
    && scan8a.allTitles.includes('3.5　跨学科实践：探索厨房中的物态变化问题')
    && scan8a.allTitles.includes('5.5　跨学科实践：制作望远镜'), String(scan8a.pracs));
  await gotoChapter('第二章');
  await p.click('#sections [data-prac="制作隔音房间模型"]'); await wait(120);
  const stPrac = await txt(p, '#stage');
  ok('7.3 点黄卡：写明它不是演示实验、补它要改哪个文件，且不假装有打开按钮',
    stPrac.includes('不是演示实验') && stPrac.includes('声学实验台.html')
    && stPrac.includes('没有真的去做这个实践项目') && (await p.locator('#open').count()) === 0);
  await shot(p, 'toc-07-practice.png');

  await p.click('#verSeg button[data-v="old"]'); await wait(140);
  const sOld = await txt(p, '#stats');
  ok('7.4 旧版：黄卡全隐藏、跨学科实践计数归零、5.5 改叫「显微镜和望远镜」',
    (await p.locator('#sections .item.prac').count()) === 0
    && sOld.includes('跨学科实践 0 项（不是演示）')
    && (await scanBook()).allTitles.includes('5.5　显微镜和望远镜'), sOld);
  await p.click('#bookTabs button[data-b="9"]'); await wait(140);
  const old9 = await scanBook();
  ok('7.5 旧版九全：18.3「测量小灯泡的电功率」、20.5「磁生电」，第 8 关落在 18.3',
    old9.allTitles.includes('18.3　测量小灯泡的电功率')
    && old9.allTitles.includes('20.5　磁生电')
    && !old9.allTitles.includes('20.6　磁生电')
    && old9.chapterTitles.some(t => t.includes('第十九章')), old9.allTitles.slice(0, 200));
  await gotoChapter('第十八章');
  ok('7.5b 旧版第 8 关就在 18.3 这一节里', (await c8section()).includes('18.3　测量小灯泡的电功率'));
  await p.click('#sections [data-exp="c8"]'); await wait(120);
  ok('7.6 旧版下打开第 8 关，面包屑写的是旧版节名',
    (await txt(p, '.crumb')).includes('测量小灯泡的电功率'));
  await shot(p, 'toc-08-old-18-3.png');

  await p.click('#verSeg button[data-v="2024"]'); await wait(140);
  const crumbNew = await txt(p, '.crumb');
  const new9 = await scanBook();
  ok('7.7 2024 新版九全：14.4／16.5／17.4／18.3／19.3／20.5／20.6／22.3 都按新版目录补齐',
    ['14.4　', '16.5　', '17.4　', '18.3　跨学科实践：为家庭节约用电提建议',
     '19.3　', '20.5　跨学科实践：制作简易直流电动机', '20.6　磁生电', '22.3　']
      .every(t => new9.allTitles.includes(t))
    /* 章名在 .ch-title 里，不是节标题；分栏后两者分开读，别混在一张清单里 */
    && new9.chapterTitles.some(t => t.includes('第十九章') && t.includes('生活用电')),
    new9.allTitles.slice(-260));
  await gotoChapter('第十八章');
  ok('7.8 新版第 8 关落在 18.2「电功率」，且切版本后详情页面包屑跟着换，没停在旧版文字',
    (await p.locator('#sections [data-exp="c8"]').count()) === 1
    && (await c8section()).includes('18.2　电功率')
    && crumbNew.includes('18.2　电功率'), crumbNew);

  await p.fill('#q', '奥斯特'); await wait(130);
  ok('7.9 搜「奥斯特」只出那一张待补卡，不把同章其它演示一起带出来',
    (await p.locator('#sections .item.todo').count()) === 1
    && (await p.locator('#sections [data-gap="奥斯特实验"]').count()) === 1
    && (await p.locator('#sections .item.prac').count()) === 0);
  await p.fill('#q', ''); await wait(100);
  await p.click('#bookTabs button[data-b="8b"]'); await wait(120);
  await p.fill('#q', '压强'); await wait(130);
  ok('7.9b 搜「压强」不会把「塑料袋装水会胀起来」一起带出来（旧版搜索筛的是整节）',
    (await p.locator('#sections [data-gap="塑料袋装水会胀起来"]').count()) === 0
    && (await p.locator('#sections [data-exp="liquidPressure"]').count()) === 1);
  await shot(p, 'toc-09-search.png');
  await p.fill('#q', ''); await wait(100);
  const nNew = await countAllExps();
  ok('7.10 2024 新版三册逐章清点，52 个已做实验一个不少', nNew === 52, String(nNew));
  await p.click('#verSeg button[data-v="old"]'); await wait(120);
  const nOld = await countAllExps();
  ok('7.10b 旧版三册逐章清点，52 个已做实验仍一个不少（18.3 换位置不算丢）',
    nOld === 52, String(nOld));

  const c3 = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const m3 = await c3.newPage();
  wrapClicks(m3);
  m3.on('pageerror', e => errs.push('mobile2:pageerror:' + e.message));
  await resetResume(m3); await m3.goto(url); await wait(260);
  const narrow = await m3.evaluate(() => ({
    sw: document.documentElement.scrollWidth, iw: window.innerWidth,
    cols: getComputedStyle(document.querySelector('#sections')).gridTemplateColumns.split(' ').length,
    secCards: document.querySelectorAll('#sections .sec-card').length
  }));
  const m3scan = await scanBook(m3);
  ok('7.11 390px 窄屏节卡单列、不横向溢出，逐章点开后三张实践卡都在',
    narrow.cols === 1 && narrow.sw <= narrow.iw + 1 && narrow.secCards > 0
    && m3scan.pracs === 3, JSON.stringify(narrow) + ' pracs=' + m3scan.pracs);
  await m3.evaluate(() => window.scrollTo(0, 0)); await wait(100);
  await shot(m3, 'toc-10-390-prac.png');
  await c3.close();

  /* ---------- 八、左章右节形态（ken哥 本轮拍板）：等价迁移 8.1–8.12 ---------- */
  await resetResume(p); await p.goto(url); await p.reload(); await wait(220);
  const lay = await p.evaluate(() => {
    const r = s => { const b = document.querySelector(s).getBoundingClientRect();
      return { w: Math.round(b.width), h: Math.round(b.height) }; };
    const box = document.querySelector('#sections');
    const cards = [...document.querySelectorAll('#sections .sec-card')];
    const items = [...document.querySelectorAll('#sections .item')];
    return {
      tocW: r('#toc').w, stageW: r('#stage').w, stageH: r('#stage').h,
      cols: getComputedStyle(box).gridTemplateColumns.split(' ').length,
      secW: Math.round(cards[0].getBoundingClientRect().width),
      itemW: Math.round(items[0].getBoundingClientRect().width),
      firstScreenCards: cards.filter(c => { const q = c.getBoundingClientRect();
        return q.top >= 0 && q.bottom <= window.innerHeight; }).length,
      chScrollH: document.querySelector('#chapters').scrollHeight,
      sw: document.documentElement.scrollWidth, iw: window.innerWidth,
      chapterItems: document.querySelectorAll('#chapters .item').length
    };
  });
  ok('8.1 左边只放章（300px）、右边放节（900px+），右栏节卡真的是 2 列',
    lay.tocW === 300 && lay.stageW >= 900 && lay.cols === 2
    && lay.chapterItems === 0, JSON.stringify(lay));
  ok('8.2 两列后节卡不再被拉成 1000px 长条，首屏 4 张节卡全可见',
    lay.secW <= 560 && lay.itemW <= 560 && lay.firstScreenCards >= 4, JSON.stringify(lay));
  ok('8.3 章列表只有 6 张卡、右栏高度贴合内容，不再是「990px 白盒子里只放一句话」',
    lay.chScrollH < 600 && lay.stageH >= 380 && lay.stageH <= 620
    && lay.sw <= lay.iw + 1, JSON.stringify(lay));
  const secFirst = await secTxt();
  /* 等价迁移：主入口从「点实验卡」改成「点节名」，提示文字换了，语义仍是
   * 「章标题／节数／已做待补数都写清，并说明点哪里进哪一课」，一条断言不删。 */
  ok('8.4 右栏默认给「这一章的节」：章标题、节数、已做／待补数都写清，并说明点节名就进哪一课',
    secFirst.includes('第一章　机械运动') && secFirst.includes('这一章共 4 节')
    && secFirst.includes('已做 1 个实验') && secFirst.includes('点节名就进这一节的实验')
    && secFirst.includes('可以直接跳到某一课'));
  ok('8.5 默认首屏不预选实验、不放假数据：没有打开按钮、没有「进度／推荐」字样',
    (await p.locator('#open').count()) === 0
    && !secFirst.includes('推荐实验') && !secFirst.includes('进度') && !/完成\d+%/.test(secFirst));
  ok('8.6 页脚写明主从／分屏视图的做法与证据级别，不把模式库当规范文件',
    (await txt(p, '.footer')).includes('主从／分屏视图')
    && (await txt(p, '.footer')).includes('交互设计模式库·经验总结'));

  await p.click('#toggleAll'); await wait(140);
  const ov = await txt(p, '#stage');
  ok('8.7 点左栏「看本册速览」才出现速览：说明这里会显示什么、怎么让它出现，并给真实统计',
    ov.includes('八年级上册 · 本册速览') && ov.includes('点左边一章')
    && ov.includes('已做实验') && ov.includes('还没做的演示') && ov.includes('跨学科实践'), ov.slice(0, 160));
  ok('8.8 速览不放假数据：没有打开按钮、没有「进度／推荐」字样',
    (await p.locator('#open').count()) === 0
    && !ov.includes('推荐实验') && !ov.includes('进度') && !/完成\d+%/.test(ov));
  ok('8.9 速览列出六章可点行与本册 3 条真实待补演示，且给了「怎么找课」',
    (await p.locator('.ov-row[data-jump]').count()) === 6
    && (await p.locator('.ov-row[data-gap-jump]').count()) === 3
    && ov.includes('怎么找课'));
  await shot(p, 'toc-11-overview.png');

  await p.click('.ov-row[data-jump="第三章"]'); await wait(140);
  const jumped = await p.evaluate(() => ({
    on: (document.querySelector('#chapters .chapter.on') || {}).dataset?.chNo || '',
    title: (document.querySelector('#sections .ch-title') || {}).textContent || '',
    secs: [...document.querySelectorAll('#sections .sec-t')].map(x => x.textContent),
    overview: document.querySelectorAll('#stage .ov-title').length,
    pageY: Math.round(window.scrollY)
  }));
  ok('8.10 点速览里的章名真的换到那一章的节，左栏选中态与右栏标题同步',
    jumped.on === '第三章' && jumped.title.includes('第三章')
    && jumped.secs.some(t => t.includes('3.4')) && jumped.overview === 0
    && jumped.pageY === 0, JSON.stringify(jumped));
  await shot(p, 'toc-14-chapter-switch.png');
  await p.click('#toggleAll'); await wait(120);
  await p.click('.ov-row[data-gap-jump]'); await wait(120);
  const ovGap = await txt(p, '#stage');
  ok('8.11 点速览里的待补演示真的进详情，写明补它要改哪个文件',
    ovGap.includes('还没做') && ovGap.includes('补它要改哪个文件')
    && ovGap.includes('力学实验台-分层源码.html'));
  await shot(p, 'toc-12-overview-gap.png');
  await p.click('#back'); await wait(120);
  const back = await p.evaluate(() => ({
    on: (document.querySelector('#chapters .chapter.on') || {}).dataset?.chNo || '',
    title: (document.querySelector('#sections .ch-title') || {}).textContent || '',
    secs: document.querySelectorAll('#sections .sec-card').length
  }));
  ok('8.12 返回目录回到当前章的节列表，不是空白也不是旧版速览',
    back.on === '第三章' && back.title.includes('第三章') && back.secs === 5,
    JSON.stringify(back));

  /* 主从视图会保留当前选中章；要验「1.4 换名」得先回到第一章，别拿第三章的节来比 */
  await gotoChapter('第一章');
  await p.click('#verSeg button[data-v="old"]'); await wait(140);
  const oldFirst = await secTxt();
  ok('8.13 切旧版后右栏不留在旧文字：1.4 换成「测量平均速度」，且仍是节列表',
    oldFirst.includes('1.4　测量平均速度') && !oldFirst.includes('1.4　速度的测量')
    && (await p.locator('#sections .sec-card').count()) === 4, oldFirst.slice(0, 150));
  await p.click('#bookTabs button[data-b="8b"]'); await wait(140);
  ok('8.14 切八年级下册后右栏标题换册、左栏章目录标题也跟着换册',
    (await secTxt()).includes('第七章') && (await chTxt()).includes('第七章')
    && (await txt(p, '#tocTitle')).includes('八年级下册'));
  await p.click('#toggleAll'); await wait(120);
  ok('8.15 再点速览时标题与章节行都换册',
    (await txt(p, '#stage')).includes('八年级下册 · 本册速览')
    && (await txt(p, '#stage')).includes('第七章'));

  const c4 = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const m4 = await c4.newPage();
  wrapClicks(m4);
  m4.on('pageerror', e => errs.push('mobile3:pageerror:' + e.message));
  await resetResume(m4); await m4.goto(url); await wait(260);
  const narrow2 = await m4.evaluate(() => ({
    sw: document.documentElement.scrollWidth, iw: window.innerWidth,
    cols: getComputedStyle(document.querySelector('#sections')).gridTemplateColumns.split(' ').length,
    backVisible: getComputedStyle(document.querySelector('#backToChapters')).display !== 'none',
    secCards: document.querySelectorAll('#sections .sec-card').length
  }));
  ok('8.16 390px 窄屏退化成堆叠：节卡单列、默认就是第一章的节、「← 换一章」可见、不横向溢出',
    narrow2.cols === 1 && narrow2.sw <= narrow2.iw + 1
    && narrow2.backVisible && narrow2.secCards === 4, JSON.stringify(narrow2));
  /* 手机上右栏在目录下面，滚过去再拍，既证明它真的可见，也不会和首屏拍成同一帧 */
  await m4.evaluate(() => {
    const t = document.querySelector('#stage').getBoundingClientRect().top + window.scrollY;
    const hh = document.querySelector('header').getBoundingClientRect().height;
    window.scrollTo(0, Math.max(0, t - hh - 8));
  });
  await m4.waitForTimeout(120);
  await shot(m4, 'toc-13-390-sections.png');
  await m4.click('#backToChapters'); await m4.waitForTimeout(140);
  const backMobile = await m4.evaluate(() => ({
    y: Math.round(window.scrollY),
    tocTop: Math.round(document.querySelector('#toc').getBoundingClientRect().top),
    hh: Math.round(document.querySelector('header').getBoundingClientRect().height)
  }));
  ok('8.17 点「← 换一章」真的滚回章列表，且没被 sticky 顶栏盖住',
    backMobile.tocTop >= backMobile.hh - 4 && backMobile.y < 400, JSON.stringify(backMobile));
  const visibleChs = await m4.evaluate(() => {
    const box = document.querySelector('#toc').getBoundingClientRect();
    return [...document.querySelectorAll('#chapters .chapter')].filter(c => {
      const q = c.getBoundingClientRect();
      return q.top >= box.top - 2 && q.bottom <= box.bottom + 2;
    }).length;
  });
  ok('8.18 窄屏章列表一次能同时看到 3 张以上章卡，换章不必在小框里反复滚',
    visibleChs >= 3, String(visibleChs));
  await shot(m4, 'toc-15-390-back.png');
  await c4.close();

  /* ---------- 九、本轮新增：0 实验节、选中态、只看已做、章卡排版 ---------- */
  await resetResume(p); await p.goto(url); await p.reload(); await wait(220);
  const all8a = await scanBook();
  ok('9.1 2024 新版八上 28 节一个不少；没有已做实验的节仍留在目录里',
    all8a.titles.length === 28 && all8a.allTitles.includes('1.2　运动的描述'));
  ok('9.2 真空节明确写「这一节课件里还没有实验页」，不凭空消失也不放假卡',
    (await secTxt()).includes('还没有实验页'));
  await gotoChapter('第一章');
  const head = await p.evaluate(() => {
    const a = document.querySelector('#chapters .ch-head');
    const n = a.querySelector('.ch-name').getBoundingClientRect();
    const c = a.querySelector('.ch-count').getBoundingClientRect();
    return {
      name: a.querySelector('.ch-name').textContent,
      overlap: !(n.bottom <= c.top + 1 || c.bottom <= n.top + 1)
        && !(n.right <= c.left + 1 || c.right <= n.left + 1),
      countRight: Math.round(c.right),
      headRight: Math.round(a.getBoundingClientRect().right)
    };
  });
  ok('9.3 300px 左栏里章名与「已做／待补」两行排开，不重叠、不溢出章卡',
    !head.overlap && head.countRight <= head.headRight + 1, JSON.stringify(head));
  const two = await p.evaluate(() => {
    const c = [...document.querySelectorAll('#sections .sec-card')].slice(0, 2);
    if (c.length < 2) return { overlap: true };
    const a = c[0].getBoundingClientRect(), b = c[1].getBoundingClientRect();
    return { overlap: !(a.bottom <= b.top + 1 || b.bottom <= a.top + 1)
      && !(a.right <= b.left + 1 || b.right <= a.left + 1),
      sameRow: Math.abs(a.top - b.top) < 3 };
  });
  ok('9.4 右栏两列节卡同一行、左右相邻不重叠', !two.overlap && two.sameRow, JSON.stringify(two));
  await p.fill('#q', '密度'); await wait(120);
  ok('9.5 搜索时左栏仍高亮当前章（上下文不撒谎）',
    (await p.locator('#chapters .chapter.on').count()) === 1
    && (await p.locator('#chapters .chapter.on').first().getAttribute('data-ch-no')) === '第一章');
  await p.fill('#q', ''); await wait(100);

  await p.click('#bookTabs button[data-b="9"]'); await wait(120);
  await gotoChapter('第十九章');
  const beforeCh = await p.evaluate(() => ({
    on: (document.querySelector('#chapters .chapter.on') || {}).dataset?.chNo || '',
    title: (document.querySelector('#sections .ch-title') || {}).textContent || ''
  }));
  await p.check('#onlyDone'); await wait(140);
  const afterCh = await p.evaluate(() => ({
    on: (document.querySelector('#chapters .chapter.on') || {}).dataset?.chNo || '',
    title: (document.querySelector('#sections .ch-title') || {}).textContent || '',
    chs: document.querySelectorAll('#chapters .chapter').length
  }));
  ok('9.6 「只看已做」隐藏 0 实验章时，右栏自动换到有实验的章，不出现「左栏无选中、右栏有内容」',
    beforeCh.on === '第十九章' && afterCh.on !== '第十九章'
    && afterCh.title.includes(afterCh.on) && afterCh.chs < 10, JSON.stringify({ beforeCh, afterCh }));
  await shot(p, 'toc-16-onlydone.png');
  await p.uncheck('#onlyDone'); await wait(100);
  ok('9.7 取消「只看已做」后 10 章全回来', (await p.locator('#chapters .chapter').count()) === 10);
  ok('9.8 默认首屏 #exp= 直达仍有效，且不会被新的默认章逻辑吃掉',
    await (async () => { await resetResume(p); await p.goto(url + '#exp=balance2'); await wait(200);
      return (await txt(p, '#stage')).includes('二力平衡的条件'); })());

  /* ---------- 十、点目录真的进实验：右栏嵌的是正式课件本身 ---------- */
  const frameDoc = async () => {
    const body = p.frameLocator('#expFrame').locator('body');
    await body.waitFor({ state: 'attached', timeout: 15000 });
    await wait(420);
    return body.evaluate(() => ({
      views: [...document.querySelectorAll('.view.on')].map(x => x.id),
      expOn: (document.querySelector('.exp-tab.on') || {}).textContent || '',
      target: document.querySelectorAll('[data-toc-target="1"]').length,
      back: !!document.querySelector('.toc-back-bar'),
      backTarget: (document.querySelector('.toc-back-bar a') || {}).target || '',
      backHref: (document.querySelector('.toc-back-bar a') || {}).getAttribute('href') || '',
      questTarget: (document.querySelector('.quest[data-toc-target="1"]') || {}).id || '',
      loadBtn: !!document.querySelector('#q-q7 [data-load]'),
      sw: document.documentElement.scrollWidth, iw: window.innerWidth
    }));
  };
  await resetResume(p); await p.goto(url + '#exp=speed'); await wait(300);
  const fm = await frameDoc();
  ok('10.1 点力学实验卡，iframe 内真的选中那一课且落在实验台页',
    fm.views.includes('view-lab') && fm.expOn.includes('测量物体运动的速度')
    && fm.target === 1, JSON.stringify(fm));
  /* 等价迁移：_parent 在预览面板 sandbox 里会被拦（ken哥「点了没反应」），
   * 现在改由课件发消息请外层目录页收全屏，链接本身是 _self 兜底。 */
  ok('10.2 iframe 内有「← 回初中物理实验室」，带 #toc=1&exp=speed 回目录而不是重新全屏进实验（_self + 外层消息通路）',
    fm.back && fm.backTarget === '_self' && fm.backHref.includes('#toc=1&exp=speed'), JSON.stringify(fm));
  await p.evaluate(() => { window.__opened = []; window.open = u => { window.__opened.push(u); return null; }; });
  await p.click('#open');
  ok('10.3 「在新标签打开」仍带正式文件名与 exp=speed',
    (await p.evaluate(() => window.__opened[0] || '')).includes('力学实验台.html?exp=speed'));
  /* 这张要往下滚：上面 toc-02 已经是同一课的详情页首屏，若再拍首屏就是同一帧。
   * 滚到能看见课件实验操作区，才算证明「点目录进的是真能操作的实验台」。 */
  await p.evaluate(() => window.scrollTo(0, 340)); await wait(160);
  await shot(p, 'toc-17-embed-mech.png');
  await p.evaluate(() => window.scrollTo(0, 0)); await wait(100);

  await resetResume(p); await p.goto(url + '#exp=lens'); await wait(300);
  const fo = await frameDoc();
  ok('10.4 光学实验：iframe 换到光学课件并选中「凸透镜成像」',
    (await p.locator('#expFrame').getAttribute('src')).includes('光学实验台.html?exp=lens')
    && fo.views.includes('view-lab') && fo.expOn.includes('凸透镜成像'), JSON.stringify(fo));
  await shot(p, 'toc-18-embed-optics.png');

  await resetResume(p); await p.goto(url + '#exp=medium'); await wait(300);
  const fa = await frameDoc();
  ok('10.5 声学实验：默认停在「自由搭建」，目录带参数进来必须换到实验台页',
    fa.views.includes('view-lab') && !fa.views.includes('view-build')
    && fa.expOn.includes('声音传播需要介质'), JSON.stringify(fa));

  await resetResume(p); await p.goto(url + '#exp=c7'); await wait(300);
  const fc = await frameDoc();
  const cirSrc = await p.locator('#expFrame').getAttribute('src');
  ok('10.6 电路第 7 关：网址键用稳定 c7（不是中文「第 7 关」），iframe 落在闯关页并高亮那一关',
    cirSrc.includes('串并联电路-实验台.html?exp=c7')
    && !cirSrc.includes('%E7%AC%AC') && fc.views.includes('view-quest')
    && fc.questTarget === 'q-q7' && fc.target === 1, JSON.stringify({ cirSrc, fc }));
  ok('10.7 电路不替学生跳过「先选猜想」闸门：那一关仍有「载入起始实验」按钮',
    fc.loadBtn, JSON.stringify(fc));
  const backRect = await p.frameLocator('#expFrame').locator('.toc-back-bar').evaluate(el => {
    const r = el.getBoundingClientRect(), top = el.closest('.top');
    const tabs = [...(top ? top.querySelectorAll('.tab') : [])].map(t => t.getBoundingClientRect());
    return {
      top: Math.round(r.top), vh: window.innerHeight, inTop: !!top,
      overlap: tabs.some(t => !(r.bottom <= t.top + 1 || t.bottom <= r.top + 1)
        && !(r.right <= t.left + 1 || t.right <= r.left + 1))
    };
  });
  ok('10.7b 滚到那一关后，回目录横条跟着课件顶栏吸顶可见，且不压住「动手闯关」等页签',
    backRect.inTop && backRect.top >= -2 && backRect.top < backRect.vh && !backRect.overlap,
    JSON.stringify(backRect));
  ok('10.8 页面仍把「第 7 关」写给人看，参数却用 c7，两者不混',
    (await txt(p, '#stage')).includes('第 7 关') && cirSrc.includes('exp=c7'));
  await shot(p, 'toc-19-embed-circuit.png');

  await p.click('#back'); await wait(160);
  ok('10.9 点「返回这一章的节」后 iframe 被卸载、节列表回来',
    (await p.locator('#expFrame').count()) === 0
    && (await p.locator('#sections .sec-card').count()) > 0);
  const pageText = await p.evaluate(() => document.body.textContent);
  ok('10.10 全页不再残留旧结论「不能真的落到那一页／0 处 URLSearchParams／不改动任何正式课件」',
    !pageText.includes('不能真的落到那一页') && !pageText.includes('0 处 URLSearchParams')
    && !pageText.includes('不改动任何正式课件'));
  /* 外部证据回补：搭完再查，页脚要把「哪条是厂商文档、哪条是国际标准、哪条是本项目实测」分开写，
   * 不能把 LTI 的账号/签名体系说成我们在做的东西。 */
  ok('10.12 页脚把深链依据分级写清：PhET 官方教师指南／LTI 规范性标准／MDN 官方文档／本项目实测，且不冒充 LTI 合规',
    pageText.includes('initialScreen=N') && pageText.includes('1EdTech LTI Deep Linking 2.0')
    /* 第七十节等价迁移：旧断言查 'history.replaceState' 全文字符串，那是旧写法里连写网址一起出现的字样；
     * 现在页脚把 MDN 依据写成 'replaceState' 并注明已撤，改查 'replaceState' + 第七十节实测说明，
     * 仍量的是「依据分级写清」，不是删断言。 */
    && pageText.includes('replaceState') && pageText.includes('第七十节') && pageText.includes('非对照实验')
    && pageText.includes('不照搬它的签名 JWT'), pageText.slice(-420));

  const c5 = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const m5 = await c5.newPage();
  wrapClicks(m5);
  m5.on('pageerror', e => errs.push('mobile4:pageerror:' + e.message));
  await resetResume(m5); await m5.goto(url + '#exp=speed'); await m5.waitForTimeout(700);
  const narrow3 = await m5.evaluate(() => ({
    sw: document.documentElement.scrollWidth, iw: window.innerWidth,
    frameW: Math.round(document.querySelector('#expFrame').getBoundingClientRect().width),
    frameH: Math.round(document.querySelector('#expFrame').getBoundingClientRect().height)
  }));
  const m5frame = await m5.frameLocator('#expFrame').locator('body').evaluate(() => ({
    sw: document.documentElement.scrollWidth, iw: window.innerWidth,
    expOn: (document.querySelector('.exp-tab.on') || {}).textContent || ''
  }));
  ok('10.11 390px 窄屏全屏态不横向溢出、iframe 铺满整个窗口（不再是 620px 内嵌框）、内部仍选中那一课',
    narrow3.sw <= narrow3.iw + 1 && narrow3.frameW >= 390 - 2 && narrow3.frameH >= 844 - 2
    && m5frame.sw <= m5frame.iw + 1 && m5frame.expOn.includes('测量物体运动的速度'),
    JSON.stringify({ narrow3, m5frame }));
  await m5.evaluate(() => {
    const t = document.querySelector('#stage').getBoundingClientRect().top + window.scrollY;
    const hh = document.querySelector('header').getBoundingClientRect().height;
    window.scrollTo(0, Math.max(0, t - hh - 8));
  });
  await m5.waitForTimeout(120);
  await shot(m5, 'toc-20-390-embed.png');
  await c5.close();

  /* ---------- 十一、ken哥 拍板：章与节在同一页（左章右节），点节就进实验 ---------- */
  const clickSec = async no => {
    await p.evaluate(n => {
      const c = [...document.querySelectorAll('#sections .sec-card')]
        .find(x => x.querySelector('.sec-t').textContent.includes(n));
      c.click();
    }, no);
    await wait(320);
  };
  const detailState = () => p.evaluate(() => ({
    frame: (document.querySelector('#expFrame') || {}).getAttribute?.('src') || '',
    chips: [...document.querySelectorAll('.chip')].map(x => x.textContent),
    chipOn: (document.querySelector('.chip.on') || {}).textContent || '',
    openBtn: document.querySelectorAll('#open').length,
    hash: location.hash,
    chCount: document.querySelectorAll('#chapters .chapter').length,
    chOn: (document.querySelector('#chapters .chapter.on') || {}).dataset?.chNo || '',
    text: (document.querySelector('#detail') || {}).textContent || '',
    crumb: (document.querySelector('#detail .crumb') || {}).textContent || ''
  }));
  await resetResume(p); await p.goto(url); await wait(260);
  const heads = await p.evaluate(() => ({
    cards: document.querySelectorAll('#sections .sec-card[data-sec-open]').length,
    titles: [...document.querySelectorAll('#sections .sec-t')].map(x => x.textContent),
    go: [...document.querySelectorAll('#sections .sec-go')].map(x => x.textContent)
  }));
  ok('11.1 首屏每节都有「点节」入口，节标题仍是纯节名，提示按真实实验数分流',
    heads.cards === 4 && heads.titles.length === 4
    && heads.titles.every(t => /^\d+\.\d+　/.test(t) && !t.includes('进入'))
    && heads.go.filter(g => g.includes('暂无实验页')).length === 3
    && heads.go.some(g => g.includes('进入这一节的实验') && g.includes('1 个已做')),
    JSON.stringify(heads));
  await clickSec('1.4');
  const one = await detailState();
  ok('11.2 点 1.4 节卡（不是里面的实验卡）真的进了速度实验，左栏 6 张章卡仍在且第一章高亮，顶层网址不变',
    one.frame.includes('力学实验台.html?exp=speed') && one.hash === ''
    && one.chCount === 6 && one.chOn === '第一章' && one.chips.length === 0
    && one.crumb.includes('第一章') && one.crumb.includes('1.4'), JSON.stringify(one));
  await p.evaluate(() => window.scrollTo(0, 180)); await wait(140);
  await shot(p, 'toc-21-sec-one.png');
  await p.evaluate(() => window.scrollTo(0, 0)); await wait(100);

  await resetResume(p); await p.goto(url); await wait(220);
  await p.click('#chapters [data-chapter="第二章"]'); await wait(160);
  await clickSec('2.2');
  const four = await detailState();
  ok('11.3 点 2.2（5 个实验）默认进第一个，并给 5 个切换键，不把另外 4 课藏掉',
    four.frame.includes('声学实验台.html?exp=pitch') && four.chips.length === 5
    && four.chipOn === '音调与频率' && four.crumb.includes('2.2'), JSON.stringify(four));
  await shot(p, 'toc-22-sec-multi.png');
  await p.evaluate(() => document.querySelectorAll('.chip')[1].click()); await wait(320);
  const chip2 = await detailState();
  ok('11.4 点第 2 个切换键真的换课：iframe 的 ?exp= 与切换键高亮同步，顶层网址不变',
    chip2.frame.includes('声学实验台.html?exp=loudness') && chip2.hash === ''
    && chip2.chipOn === '响度与振幅' && chip2.chips.length === 5,
    JSON.stringify(chip2));
  await p.click('#back'); await wait(150);
  ok('11.5 返回后节列表回来，左栏章列表没被实验页替换',
    (await p.locator('#sections .sec-card').count()) === 5
    && (await p.locator('#expFrame').count()) === 0
    && (await p.locator('#chapters .chapter').count()) === 6);
  /* 旧路径等价迁移：节里那张具体实验卡仍然可直接跳到那一课，不被整卡点击抢走 */
  await p.click('#sections [data-exp="timbre"]'); await wait(300);
  const direct = await detailState();
  ok('11.6 节里具体实验卡仍可点：点「音色与波形」进的是 timbre，不是该节第一个 pitch',
    direct.frame.includes('声学实验台.html?exp=timbre') && direct.chips.length === 5,
    JSON.stringify(direct));

  await resetResume(p); await p.goto(url); await wait(220);
  await clickSec('1.2');
  const zero = await detailState();
  ok('11.7 点 1.2（0 实验）如实说没有实验页：不嵌 iframe、不给打开按钮、左栏章目录还在',
    zero.frame === '' && zero.openBtn === 0 && zero.chCount === 6 && zero.chOn === '第一章'
    && zero.text.includes('这一节还没有实验页') && zero.text.includes('没有「进入实验」按钮'),
    JSON.stringify({ frame: zero.frame, openBtn: zero.openBtn, chCount: zero.chCount, chOn: zero.chOn }));
  await shot(p, 'toc-23-sec-zero.png');
  const jumpBtn = await p.evaluate(() => {
    const b = document.querySelector('#secJump');
    return b ? b.textContent : '';
  });
  await p.click('#secJump'); await wait(330);
  const jumpState = await detailState();
  ok('11.13 外部回补：零实验节不只解释，还给了「去本章能做的实验」按钮，点了真进那一课',
    jumpBtn.includes('去本章能做的实验') && jumpState.frame.includes('力学实验台.html?exp=speed')
    && jumpState.hash === '', JSON.stringify({ jumpBtn, jumpState }));
  await p.click('#back'); await wait(150);
  ok('11.8 零实验节也能返回这一章的节', (await p.locator('#sections .sec-card').count()) === 4);
  const ft = await txt(p, '.footer');
  ok('11.14 页脚把本轮三条依据分级写清：NN/g 2 层原文／Canvas 模块内切换／空状态二手转述，且不照搬锁定机制',
    ft.includes('超过 2 层') && ft.includes('Canvas 课程模块') && ft.includes('Previous／Next')
    && ft.includes('二手来源') && ft.includes('不照搬它的前置条件'), ft.slice(-380));

  /* 两版三册逐册清点：右栏一次只显示一章的节，所以要逐章点开累加，
   * 跟 scanBook() 同一个道理；数据全从页面 DOM 真读，不在测试里另抄名单。 */
  const scanBookSecs = async page => {
    const out = { secs: 0, exps: 0, zero: 0 };
    const chs = await page.evaluate(() =>
      [...document.querySelectorAll('#chapters [data-chapter]')].map(x => x.dataset.chapter));
    for (const no of chs) {
      await page.click('#chapters [data-chapter="' + no + '"]'); await page.waitForTimeout(75);
      const r = await page.evaluate(() => ({
        secs: document.querySelectorAll('#sections .sec-card[data-sec-open]').length,
        exps: document.querySelectorAll('#sections [data-exp]').length,
        zero: [...document.querySelectorAll('#sections .sec-go')].filter(x => x.textContent.includes('暂无实验页')).length
      }));
      out.secs += r.secs; out.exps += r.exps; out.zero += r.zero;
    }
    return out;
  };
  const cover = [];
  for (const bk of ['8a', '8b', '9']) {
    await p.click('#bookTabs button[data-b="' + bk + '"]'); await wait(110);
    cover.push(await scanBookSecs(p));
  }
  const sum = k => cover.reduce((a, x) => a + x[k], 0);
  ok('11.9 2024 新版逐册清点：92 节都有点节入口、52 个实验一个不少、59 节如实标「暂无实验页」',
    sum('secs') === 92 && sum('exps') === 52 && sum('zero') === 59,
    JSON.stringify(cover));
  await p.click('#verSeg button[data-v="old"]'); await wait(160);
  const oldCover = [];
  for (const bk of ['8a', '8b', '9']) {
    await p.click('#bookTabs button[data-b="' + bk + '"]'); await wait(110);
    oldCover.push(await scanBookSecs(p));
  }
  ok('11.10 切旧版后点节入口跟着换：82 节、52 个实验仍一条不少、49 节如实标「暂无实验页」',
    oldCover.reduce((a, x) => a + x.secs, 0) === 82
    && oldCover.reduce((a, x) => a + x.exps, 0) === 52
    && oldCover.reduce((a, x) => a + x.zero, 0) === 49, JSON.stringify(oldCover));
  await p.click('#verSeg button[data-v="2024"]'); await wait(140);
  await resetResume(p); await p.goto(url + '#exp=pitch'); await wait(400);
  ok('11.11 #exp= 直达某一课时，这一节的切换条也在，不会把同节其它课弄丢',
    (await p.locator('.chip').count()) === 5 && (await p.locator('.chip.on').count()) === 1);

  const c6 = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const m6 = await c6.newPage();
  wrapClicks(m6);
  m6.on('pageerror', e => errs.push('mobile6:pageerror:' + e.message));
  await resetResume(m6); await m6.goto(url); await m6.waitForTimeout(300);
  await m6.evaluate(() => {
    const c = [...document.querySelectorAll('#sections .sec-card')]
      .find(x => x.querySelector('.sec-t').textContent.includes('1.2'));
    c.click();
  });
  await m6.waitForTimeout(260);
  const narrow6 = await m6.evaluate(() => ({
    sw: document.documentElement.scrollWidth, iw: window.innerWidth,
    frame: document.querySelectorAll('#expFrame').length,
    text: (document.querySelector('#detail') || {}).textContent || '',
    chCount: document.querySelectorAll('#chapters .chapter').length
  }));
  ok('11.12 390px 窄屏点节也能进：不横向溢出、零实验节不嵌假课件、章列表仍在',
    narrow6.sw <= narrow6.iw + 1 && narrow6.frame === 0
    && narrow6.text.includes('这一节还没有实验页') && narrow6.chCount === 6,
    JSON.stringify(narrow6));
  await m6.evaluate(() => {
    const t = document.querySelector('#stage').getBoundingClientRect().top + window.scrollY;
    const hh = document.querySelector('header').getBoundingClientRect().height;
    window.scrollTo(0, Math.max(0, t - hh - 8));
  });
  await m6.waitForTimeout(120);
  await shot(m6, 'toc-24-390-sec.png');
  await c6.close();

  /* ---------- 十二、正式化：不再是「等确认的原型」，顶栏有正式入口标识 + 常驻「从这里开始」 ---------- */
  await p.setViewportSize({ width: 1280, height: 900 });
  await resetResume(p); await p.goto(url); await wait(300);
  const formal = await p.evaluate(() => ({
    title: document.title,
    h1: (document.querySelector('h1') || {}).textContent || '',
    badge: (document.querySelector('#entryBadge') || {}).textContent || '',
    start: !!document.querySelector('#startBtn'),
    sub: (document.querySelector('.sub') || {}).textContent || '',
    foot: (document.querySelector('.footer') || {}).textContent || '',
    footerHidden: document.querySelector('.footer').hidden,
    body: document.body.textContent
  }));
  ok('12.1 本页已按 ken哥 改名「初中物理实验室」：标题与标识都不再叫「交互原型」，常驻「从这里开始」还在，说明写清进实验即全屏，证据页脚不再显示',
    formal.title === '初中物理实验室' && !formal.title.includes('交互原型')
    && formal.h1.includes('初中物理实验室') && !formal.h1.includes('交互原型')
    && formal.badge.includes('52') && formal.start
    && formal.sub.includes('进来以后不再显示章节') && formal.sub.includes('占满整个窗口')
    && formal.foot.includes('本轮正式化') && formal.footerHidden
    && !formal.body.includes('等确认'),
    JSON.stringify({ title: formal.title, h1: formal.h1, badge: formal.badge, sub: formal.sub.slice(0, 90) }));
  await p.hover('#startBtn'); await wait(100);
  await shot(p, 'toc-25-formal-entry.png');

  await p.setViewportSize({ width: 1440, height: 1000 });
  await resetResume(p); await p.goto(url); await wait(240);
  await p.click('#startBtn'); await wait(460);
  const start8a = await p.evaluate(() => ({
    hash: location.hash, frame: document.querySelectorAll('#expFrame').length,
    src: (document.querySelector('#expFrame') || {}).getAttribute?.('src') || '',
    ttl: (document.querySelector('#detail .ttl') || {}).textContent || ''
  }));
  const startLink = await p.frameLocator('#expFrame').locator('body').evaluate(() => ({
    n: document.querySelectorAll('#tocHomeLink').length,
    inBar: !!(document.querySelector('#tocHomeLink') || {}).closest?.('.toc-back-bar'),
    href: (document.querySelector('#tocHomeLink') || {}).getAttribute?.('href') || '',
    inTop: !!(document.querySelector('#tocHomeLink') || {}).closest?.('.top')
  }));
  ok('12.2 首屏直接点「从这里开始」就落到本册第一个真有实验的节（1.4 速度的测量），内嵌正式课件，且课件里只有一颗回目录链接',
    start8a.hash === '' && start8a.frame === 1
    && start8a.src.includes('力学实验台.html?exp=speed') && start8a.ttl.includes('测量物体运动的速度')
    && startLink.n === 1 && startLink.inBar && startLink.inTop && startLink.href.includes('#toc=1&exp=speed'),
    JSON.stringify({ start8a, startLink }));
  await p.evaluate(() => window.scrollTo(0, 260)); await wait(180);
  await shot(p, 'toc-26-start-from-here.png');

  await resetResume(p); await p.goto(url); await wait(200);
  await p.click('#bookTabs button[data-b="8b"]'); await wait(130);
  await p.click('#startBtn'); await wait(420);
  const start8b = await p.evaluate(() => ({ hash: location.hash, ttl: (document.querySelector('#detail .ttl') || {}).textContent || '' }));
  ok('12.3 换到八年级下册再点「从这里开始」落到 7.2 的测力实验，起点按课本顺序算而不是写死 speed',
    start8b.hash === '' && start8b.ttl.includes('用弹簧测力计测量力'),
    JSON.stringify(start8b));

  const c7 = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const m7 = await c7.newPage();
  wrapClicks(m7);
  m7.on('pageerror', e => errs.push('mobile7:pageerror:' + e.message));
  await resetResume(m7); await m7.goto(url); await m7.waitForTimeout(300);
  const m7before = await m7.evaluate(() => {
    const r = document.querySelector('#startBtn').getBoundingClientRect();
    return { w: Math.round(r.width), h: Math.round(r.height), y: Math.round(r.y),
      sw: document.documentElement.scrollWidth, iw: innerWidth };
  });
  await m7.click('#startBtn'); await m7.waitForTimeout(420);
  const m7after = await m7.evaluate(() => ({ hash: location.hash, frame: document.querySelectorAll('#expFrame').length }));
  ok('12.4 390px 窄屏「从这里开始」按钮可见可点，点完真的嵌进课件、不横向溢出',
    m7before.w > 60 && m7before.h >= 38 && m7before.y >= 0 && m7before.y < 844
    && m7before.sw <= m7before.iw + 1 && m7after.hash === '' && m7after.frame === 1,
    JSON.stringify({ m7before, m7after }));
  /* 放大复核发现的真问题：390px 吸顶栏 357px，直接 scrollIntoView 会把课件顶栏
   * （含「← 回初中物理实验室」）整条盖在后面。生成侧收起窄屏长说明 + 对齐 iframe 上沿，
   * 这里量「吸顶栏底 < iframe 顶」和「回目录链接在视口内」，把它锁成可回归判据。 */
  const outer7 = await m7.evaluate(() => ({
    hb: document.querySelector('header').getBoundingClientRect().bottom,
    ft: document.querySelector('#expFrame').getBoundingClientRect().top,
    full: document.body.classList.contains('full-exp'),
    frameH: Math.round(document.querySelector('#expFrame').getBoundingClientRect().height),
    sw: document.documentElement.scrollWidth, iw: innerWidth
  }));
  const link7 = await m7.frameLocator('#expFrame').locator('body').evaluate(() => {
    const r = document.querySelector('#tocHomeLink').getBoundingClientRect();
    return { t: r.top, b: r.bottom, w: r.width };
  });
  /* 全屏态等价迁移：目录页吸顶栏整条不存在（hb=0），所以不再量「吸顶栏底 < iframe 顶」；
   * 改量「顶栏为 0、iframe 顶=0 且铺满 844、课件内回实验室链接仍在视口里、不被任何目录元素盖住」。 */
  ok('12.5 390px 全屏态：目录页吸顶栏整条收起、课件铺满窗口，课件内「← 回初中物理实验室」仍在视口内且没被盖住',
    outer7.full && outer7.hb === 0 && outer7.ft === 0 && outer7.frameH >= 844 - 2
    && link7.t >= 0 && link7.b < 844 && link7.w > 20
    && outer7.sw <= outer7.iw + 1,
    JSON.stringify({ outer7, link7 }));
  await shot(m7, 'toc-27-390-start.png');
  await c7.close();

  /* ---------- 十三、ken哥 截图反馈「已有的实验点不进去」：两张修复留证 ---------- */
  /* ① 受限环境（预览面板那种禁 localStorage）点「已做」卡：旧版点了整页没反应 */
  const c8 = await browser.newContext({ viewport: { width: 1080, height: 900 } });
  await c8.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('Access denied', 'SecurityError'); } });
  });
  const m8 = await c8.newPage();
  wrapClicks(m8);
  m8.on('pageerror', e => errs.push('restricted8:pageerror:' + e.message));
  await resetResume(m8); await m8.goto(url); await m8.waitForTimeout(260);
  await m8.click('#chapters [data-chapter="第二章"]'); await m8.waitForTimeout(120);
  await m8.click('#sections [data-exp="pitch"]'); await m8.waitForTimeout(450);
  const rst = await m8.evaluate(() => ({
    hash: location.hash, frame: document.querySelectorAll('#expFrame').length,
    ttl: (document.querySelector('#detail .ttl') || {}).textContent || ''
  }));
  ok('13.1 禁 localStorage 的隔离环境里，点 2.2「音调与频率」仍直接打开实验页（不是点了没反应）',
    rst.frame === 1 && rst.ttl.includes('音调与频率') && rst.hash === '', JSON.stringify(rst));
  await shot(m8, 'toc-28-restricted-click.png');
  await c8.close();

  /* ② 宽屏矮窗口：旧版课件上沿 537px、首屏只剩 63px，看着也像没进 */
  const c9 = await browser.newContext({ viewport: { width: 1080, height: 600 } });
  const m9 = await c9.newPage();
  wrapClicks(m9);
  m9.on('pageerror', e => errs.push('short9:pageerror:' + e.message));
  await resetResume(m9); await m9.goto(url); await m9.waitForTimeout(260);
  await m9.click('#chapters [data-chapter="第二章"]'); await m9.waitForTimeout(120);
  await m9.click('#sections [data-exp="pitch"]'); await m9.waitForTimeout(450);
  const shortWin = await m9.evaluate(() => {
    const f = document.querySelector('#expFrame').getBoundingClientRect();
    const hh = document.querySelector('header').getBoundingClientRect().height;
    return { top: Math.round(f.top), hh: Math.round(hh), scrollY,
      visible: Math.round(Math.min(f.bottom, innerHeight) - Math.max(f.top, hh)), vh: innerHeight };
  });
  /* 全屏态等价迁移：不再靠「滚一次」把课件挪进首屏，直接铺满视口。
   * 旧版 1080×600 只有 63px；现在量「顶=0、顶栏=0、可见高度≈600、scrollY 恒 0」。 */
  ok('13.2 1080×600 矮窗口点卡后课件直接铺满全屏，首屏可见高度≈视口高（旧版只有 63px），不再需要自动滚动',
    shortWin.visible >= shortWin.vh - 2 && shortWin.top === 0
    && shortWin.hh === 0 && shortWin.scrollY === 0 && shortWin.vh === 600,
    JSON.stringify(shortWin));
  await shot(m9, 'toc-29-short-window.png');
  await c9.close();

  /* ---------- 十四、单课模式：iframe 里只显示目录点进来的那一课 ---------- */
  const m10 = await browser.newPage({ viewport: { width: 1280, height: 1000 } });
  wrapClicks(m10);
  m10.on('pageerror', e => errs.push('single:pageerror:' + e.message));
  m10.on('console', m => { if (m.type() === 'error') errs.push('single:console:' + m.text()); });
  const iframeState = async key => {
    await resetResume(m10); await m10.goto(url + '#exp=' + key); await m10.waitForTimeout(700);
    return m10.frameLocator('#expFrame').locator('body').evaluate(() => ({
      expKeys: [...document.querySelectorAll('#expTabs [data-exp]')].map(b => b.getAttribute('data-exp')),
      topicBtns: document.querySelectorAll('#expTabs [data-topic]').length,
      topicWord: (document.querySelector('#expTabs') || {}).innerText || '',
      quests: document.querySelectorAll('.quest').length,
      docCards: document.querySelectorAll('#docHost .card').length,
      examples: document.querySelectorAll('#buildExamples [data-preset], #buildExamples [data-sample]').length,
      hint: (document.querySelector('.single-lesson-hint') || {}).textContent || ''
    }));
  };
  const singleMech = await iframeState('speed');
  ok('14.1 目录点「测量物体运动的速度」，iframe 里不再铺开 27 个实验按钮 / 7 个主题按钮 / 27 张关卡卡',
    singleMech.expKeys.length === 1 && singleMech.expKeys[0] === 'speed'
    && singleMech.topicBtns === 0 && !singleMech.topicWord.includes('全部 27 个实验')
    && singleMech.quests === 1 && singleMech.docCards === 1
    && singleMech.examples === 0 && singleMech.hint.includes('初中物理实验室'),
    JSON.stringify(singleMech));
  await shot(m10, 'toc-30-single-lesson-mech.png');
  const singleCir = await iframeState('c7');
  ok('14.2 目录点第 7 关，iframe 里只留这一张关卡卡（旧版是 10 张）',
    singleCir.quests === 1, JSON.stringify(singleCir));
  await shot(m10, 'toc-31-single-lesson-circuit.png');
  const singleAc = await iframeState('pitch');
  ok('14.3 目录点声学 2.2，iframe 里只留「音调与频率」一课一关',
    singleAc.expKeys.length === 1 && singleAc.expKeys[0] === 'pitch'
    && singleAc.quests === 1 && singleAc.examples === 1, JSON.stringify(singleAc));
  await m10.close();


  /* ---------- 十五、ken哥 三张截图：进实验即全屏 / 不显示章节与证据文字 / 改名 ---------- */
  const cF = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const pF = await cF.newPage();
  wrapClicks(pF);
  pF.on('pageerror', e => errs.push('full:pageerror:' + e.message));
  pF.on('console', m => { if (m.type() === 'error') errs.push('full:console:' + m.text()); });
  await resetResume(pF); await pF.goto(url + '#exp=speed'); await pF.waitForTimeout(650);
  const fullProbe = () => pF.evaluate(() => {
    const vis = s => { const e = document.querySelector(s); if (!e) return false;
      const r = e.getBoundingClientRect();
      return getComputedStyle(e).display !== 'none' && r.width > 0 && r.height > 0; };
    const f = document.querySelector('#expFrame').getBoundingClientRect();
    return {
      full: document.body.classList.contains('full-exp'),
      title: document.title, h1: (document.querySelector('h1') || {}).textContent || '',
      header: vis('header'), toc: vis('#toc'), sections: vis('#sections'),
      crumb: vis('#detail .crumb'), goal: vis('#detail .deepgoal'),
      expinfo: vis('#detail .expinfo'), footer: vis('.footer'), back: vis('#fullBack'),
      footerHidden: document.querySelector('.footer').hidden,
      footChars: (document.querySelector('.footer') || {}).textContent.length,
      frame: { top: Math.round(f.top), left: Math.round(f.left),
        w: Math.round(f.width), h: Math.round(f.height) },
      vw: innerWidth, vh: innerHeight,
      visibleText: document.body.innerText
    };
  });
  const f0 = await fullProbe();
  ok('15.1 页面标题与 h1 都是「初中物理实验室」，不再出现「课本目录-实验入口-交互原型」这个文件名',
    f0.title === '初中物理实验室' && f0.h1.includes('初中物理实验室')
    && !f0.h1.includes('交互原型') && !f0.visibleText.includes('交互原型.html'),
    JSON.stringify({ title: f0.title, h1: f0.h1 }));
  ok('15.2 点目录进实验直接全屏：顶栏／左章目录／节列表／面包屑／这一课要观察／器材说明／证据页脚一个都不显示，iframe 铺满整个窗口',
    f0.full && !f0.header && !f0.toc && !f0.sections && !f0.crumb && !f0.goal
    && !f0.expinfo && !f0.footer && !f0.visibleText.includes('证据分级')
    && f0.frame.top === 0 && f0.frame.left === 0
    && f0.frame.w >= f0.vw - 2 && f0.frame.h >= f0.vh - 2,
    JSON.stringify(f0));
  ok('15.3 那 3600 多字证据分级仍在源码里可追溯，但加了 hidden，学生做实验时一个字都不显示',
    f0.footerHidden && f0.footChars > 3000, JSON.stringify({ hidden: f0.footerHidden, chars: f0.footChars }));
  ok('15.4 全屏态只留一颗「← 目录」返回路径，不列章节、不列别的实验',
    f0.back && (await pF.locator('#fullBack').textContent()).includes('收起全屏')
    && (await pF.locator('#fullBack').count()) === 1);
  await shot(pF, 'toc-32-fullscreen-speed.png');
  await pF.click('#fullBack'); await pF.waitForTimeout(180);
  const f1 = await fullProbe();
  /* 这颗按钮只收起全屏、不关实验：左栏章目录回来，面包屑与「这一课要观察」重新可见，
   * 课件 iframe 仍在同一页；要真回节列表，点课件内「← 回初中物理实验室」或详情里的返回键。 */
  ok('15.5 点「← 收起全屏」露出左栏章目录与这一课的详情信息，实验 iframe 仍在、证据页脚仍不显示',
    !f1.full && f1.toc && f1.crumb && f1.goal && !f1.back && !f1.footer
    && f1.frame.h > 300, JSON.stringify({ full: f1.full, toc: f1.toc, crumb: f1.crumb, goal: f1.goal, frame: f1.frame }));
  await shot(pF, 'toc-33-full-back-to-toc.png');
  /* 课件内那颗回实验室链接：从 #exp= 进来时带 #toc=1&exp=键，顶层打开后必须是「目录」 */
  await resetResume(pF); await pF.goto(url + '#exp=speed'); await pF.waitForTimeout(500);
  const homeHref = await pF.frameLocator('#expFrame').locator('#tocHomeLink').getAttribute('href');
  ok('15.6 课件内「← 回初中物理实验室」带 #toc=1&exp=speed，明确表示回目录，不会被全屏拽回实验',
    !!homeHref && homeHref.includes('初中物理实验室.html#toc=1&exp=') && homeHref.includes('speed'), String(homeHref));
  await resetResume(pF); await pF.goto(url + '#toc=1&exp=speed'); await pF.waitForTimeout(450);
  const f2 = await pF.evaluate(() => ({
    full: document.body.classList.contains('full-exp'),
    frame: document.querySelectorAll('#expFrame').length,
    toc: (() => { const e = document.querySelector('#toc'); const r = e.getBoundingClientRect();
      return getComputedStyle(e).display !== 'none' && r.width > 0; })(),
    secs: document.querySelectorAll('#sections .sec-card[data-sec-open]').length
  }));
  ok('15.7 点课件里的回实验室链接真的回到目录：不嵌 iframe、不全屏、左栏与节列表都在',
    !f2.full && f2.frame === 0 && f2.toc && f2.secs > 0, JSON.stringify(f2));
  /* 不是只有力学能全屏：电路与 390px 窄屏同样铺满 */
  await resetResume(pF); await pF.goto(url + '#exp=c7'); await pF.waitForTimeout(500);
  const f3 = await fullProbe();
  ok('15.8 电路第 7 关同样整页全屏，页面外壳不回来',
    f3.full && f3.frame.h >= f3.vh - 2 && !f3.toc && !f3.footer, JSON.stringify(f3));
  await shot(pF, 'toc-34-fullscreen-circuit.png');
  const cN = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const pN = await cN.newPage();
  wrapClicks(pN);
  pN.on('pageerror', e => errs.push('full390:pageerror:' + e.message));
  await resetResume(pN); await pN.goto(url + '#exp=pitch'); await pN.waitForTimeout(500);
  const fn = await pN.evaluate(() => {
    const f = document.querySelector('#expFrame').getBoundingClientRect();
    return { full: document.body.classList.contains('full-exp'),
      w: Math.round(f.width), h: Math.round(f.height), top: Math.round(f.top),
      sw: document.documentElement.scrollWidth, iw: innerWidth, vh: innerHeight };
  });
  ok('15.9 390px 窄屏进实验也整页铺满、不横向溢出',
    fn.full && fn.top === 0 && fn.w >= fn.iw - 2 && fn.h >= fn.vh - 2 && fn.sw <= fn.iw + 1,
    JSON.stringify(fn));
  await shot(pN, 'toc-35-390-fullscreen.png');
  await cN.close();

  /* ---------- 十六、收起全屏后能看到的详情：先猜后揭，不提前印答案 ---------- */
  const detailText = {};
  let dn = 36;
  for (const k of ['generate', 'medium']) {
    await resetResume(pF); await pF.goto(url + '#exp=' + k); await pF.waitForTimeout(450);
    await pF.click('#fullBack'); await pF.waitForTimeout(180);
    detailText[k] = (await pF.locator('#detail .deepgoal').textContent()) || '';
    await shot(pF, 'toc-' + (dn++) + '-detail-' + k + '.png');
  }
  ok('16.1 两课详情只给「先猜 + 分步观察」，不印发声体在振动／真空不能传声这类结论',
    detailText.generate.includes('先猜') && detailText.generate.includes('三步')
    && detailText.medium.includes('先猜') && detailText.medium.includes('四步')
    && !/发声体在振动|真空不能传声|球被弹开——|气压抽到 0 才听不到|声音变小了/.test(detailText.generate + detailText.medium),
    JSON.stringify(detailText));
  await cF.close();

  const uniq = new Set(shots.map(s => s.md5));
  ok('6.3 截图 ' + shots.length + ' 张、md5 全部唯一', uniq.size === shots.length && shots.length === 37,
    JSON.stringify(shots.map(s => s.name)));
  ok('6.4 全程 0 页面错误 / 0 控制台错误', errs.length === 0, errs.join(' | '));

  console.log('\n== 课本目录正式入口（左章右节）：' + pass + ' PASS / ' + fail + ' FAIL ==');
  console.log('截图张数', shots.length, '唯一帧', uniq.size, '页面错误', errs.length);
  await browser.close();
  if (fail) process.exit(1);
})();
