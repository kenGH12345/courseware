/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 第一百二十四节等价迁移：页签按钮统一去掉，切页走同一个 switchView。
 * 「右侧做中学收成 tab + 做完一步自动切」专项
 *
 * 改的是生成侧（InquiryCore 的三步栏 + 宿主 stepRecordReady），判据侧在这里。
 * 三格验证：
 *  ① 旧题——inquiry_p0 58 条、auto_record 35 条、六个主题文件、零外链不退化；
 *  ② 新题——tab 结构、自动切换的正例、手动回看不丢数据、不合格数据不跳；
 *  ③ 反例——只记一组不切、不合格不切、手动回看不被拽走、
 *           正在写结论不被切走、没声明 steps 的电路单文件行为不变。
 *
 * 注意：隐藏面板的 getBoundingClientRect() 全是 0，判「在首屏内／不相交」
 * 必须先按真实矩形筛出当前展开的那一块，否则判据会假通过。
 */
const { chromium } = require('playwright');
const I124=require('./_test_i124_bridge.cjs');
const fs = require('fs');
const path = require('path');
const url = f => 'file://' + path.join(__PROJECT_DIR__, f);
let pass = 0, fail = 0;
const ok = (name, cond, extra) => {
  if (cond) { pass++; console.log('PASS ' + name); }
  else { fail++; console.log('FAIL ' + name + ' | ' + String(extra || '').slice(0, 500)); }
};
const ANSWER = /动能越大|速度大的动能大|质量大的动能大|质量相同时速度越大/;

const snap = p => p.evaluate(() => {
  const h = document.querySelector('#inquirySteps');
  const all = [...h.querySelectorAll('[data-step]')];
  const visible = all.filter(e => e.getBoundingClientRect().height > 0);
  const box = s => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return { y: Math.round(b.y), h: Math.round(b.height), bottom: Math.round(b.bottom) }; };
  return {
    active: h.getAttribute('data-active-step'), why: h.getAttribute('data-step-switch'),
    note: h.querySelector('[data-step-auto-note]')?.textContent || '',
    tabs: [...h.querySelectorAll('[data-step-tab]')].map(t => ({
      n: t.dataset.stepTab, on: t.classList.contains('on'), sel: t.getAttribute('aria-selected'),
      state: t.querySelector('[data-step-state]').textContent, y: Math.round(t.getBoundingClientRect().y),
      w: Math.round(t.getBoundingClientRect().width)
    })),
    visible: visible.map(e => e.dataset.step), panels: all.map(e => e.dataset.step),
    hidden: all.filter(e => e.hidden).map(e => e.dataset.step),
    panelTexts: all.map(e => e.textContent.trim()),
    conclusion: h.querySelector('#stepConclusion')?.value || '',
    guesses: Object.assign({}, state.guesses), records: (state.records || []).length,
    stateConclusion: state.conclusion || '',
    steps: box('#inquirySteps'), data: box('#dataPanel'), derive: box('#kineticDerive'), live: box('#kineticLive'),
    scrollH: document.documentElement.scrollHeight
  };
});
const open = async (b, file, exp, width = 1280) => {
  const p = await b.newPage({ viewport: { width, height: 1000 } });
  const errs = [];
  p.on('pageerror', e => errs.push(String(e)));
  await p.goto(url(file));
  await I124(p,'lab'); await p.waitForTimeout(180);
  if (exp) { await p.click('#expTabs [data-exp="' + exp + '"]'); await p.waitForTimeout(200); }
  return { p, errs };
};

(async () => {
  const b = await chromium.launch();

  /* ---- 1. 初始结构：tab 而不是三张全展开的卡 ---- */
  const { p, errs } = await open(b, '力学实验台.html', 'kinetic');
  const s0 = await snap(p);
  ok('1.1 三步是三个标签，且同一行不折行（1280 宽、右栏 300px）',
    s0.tabs.length === 3 && new Set(s0.tabs.map(t => t.y)).size === 1
    && s0.tabs.every(t => t.w > 60), JSON.stringify(s0.tabs));
  ok('1.2 一次只展开第 ① 步，另外两块只是收起不是删掉',
    s0.active === '1' && s0.visible.length === 1 && s0.visible[0] === '1'
    && s0.panels.join(',') === '1,2,3' && s0.hidden.join(',') === '2,3', JSON.stringify(s0));
  ok('1.3 三个徽章初始都是「待做」，没有一步替学生做完',
    s0.tabs.map(t => t.state).join(',') === '待做,待做,待做', s0.tabs.map(t => t.state).join(','));
  ok('1.4 标签与提示里都没有现成答案', !ANSWER.test(s0.tabs.map(t => t.state).join('') + s0.note)
    && [...s0.panelTexts].join('').length > 0 && !ANSWER.test(s0.panelTexts.join('')), s0.note);
  /* WCAG 3.2.2（A 级）：改变单选框设置会自动收起旧面板，属于「设置改变引起内容变化」。
   * 官方理解文档要求「使用控件前已告知会发生什么」；说明放在面板里／清单后方都不算。
   * 我们的 note 在 tab strip 下、所有可操作控件之前。 */
  ok('1.6 自动切换的告知出现在学生操作控件之前，且说清后果', await p.evaluate(() => {
    const note = document.querySelector('[data-step-auto-note]');
    const firstInput = document.querySelector('#inquirySteps [data-step="1"] input');
    return note && firstInput && (note.compareDocumentPosition(firstInput) & Node.DOCUMENT_POSITION_FOLLOWING)
      && note.textContent.includes('做完自动切下一步');
  }));
  ok('1.7 roving tabindex：键盘 Tab 只落在当前那一步，其余用方向键切', await p.evaluate(() => {
    const h = document.querySelector('#inquirySteps');
    const ts = [...h.querySelectorAll('[data-step-tab]')];
    return ts.filter(t => t.getAttribute('tabindex') === '0').length === 1
      && ts[0].getAttribute('tabindex') === '0';
  }));
  ok('1.5 无障碍结构：tablist / tab / tabpanel / aria-selected / aria-live 齐', await p.evaluate(() => {
    const h = document.querySelector('#inquirySteps');
    const tabs = [...h.querySelectorAll('[data-step-tab]')];
    return h.querySelector('[role="tablist"]') && tabs.length === 3
      && tabs.every(t => t.getAttribute('role') === 'tab' && t.getAttribute('aria-controls') === 'stepPanel' + t.dataset.stepTab)
      && h.querySelectorAll('[role="tabpanel"]').length === 3
      && h.querySelector('[data-step-auto-note]').getAttribute('aria-live') === 'polite'
      && tabs[0].getAttribute('aria-selected') === 'true';
  }));

  /* ---- 2. 自动切换正例：选完猜想 ①→② ---- */
  await p.locator('#inquirySteps [name^="step-g-"]').first().check(); await p.waitForTimeout(140);
  const s1 = await snap(p);
  ok('2.1 选完猜想自动切到第 ② 步，切换原因标 auto',
    s1.active === '2' && s1.why === 'auto' && s1.visible.join(',') === '2', JSON.stringify({ a: s1.active, w: s1.why }));
  ok('2.2 提示写清「第 1 步做完，自动切到第 2 步」，重绘后也还在',
    s1.note.includes('第 1 步做完') && s1.note.includes('自动切到第 2 步'), s1.note);
  ok('2.3 第 ① 步徽章变「已选」，但课件不判猜想对错',
    s1.tabs[0].state === '已选' && !/符合规律|猜对|猜错|✓/.test(s1.panelTexts[0]), s1.panelTexts[0].slice(0, 200));
  ok('2.4 猜完不显示答案', !ANSWER.test(s1.panelTexts.join('') + s1.note));
  /* 自动收起第 ① 步后，焦点不能留在那个已隐藏的单选框上（键盘／读屏会丢位置）。
   * 选完猜想会连着重绘一次三步栏，这里两次都要验。 */
  ok('2.5 自动切换后焦点交给新展开的标签，不在隐藏面板里', await p.evaluate(() => {
    const a = document.activeElement;
    const h = document.querySelector('#inquirySteps');
    const hiddenPanels = [...h.querySelectorAll('[data-step]')].filter(e => e.hidden);
    return a && a.dataset.stepTab === '2' && !hiddenPanels.some(e => e.contains(a))
      && document.contains(a) && a.getBoundingClientRect().height > 0;
  }));
  ok('2.6 ← → Home End 能切标签，且焦点跟着走、数据不动', await p.evaluate(() => {
    const h = document.querySelector('#inquirySteps');
    const list = h.querySelector('[data-step-tabs]');
    const fire = k => list.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }));
    const before = { rec: state.records.length, g: JSON.stringify(state.guesses), c: state.conclusion };
    fire('ArrowRight');
    const right = h.getAttribute('data-active-step') + ':' + document.activeElement?.dataset.stepTab;
    fire('Home');
    const home = h.getAttribute('data-active-step') + ':' + document.activeElement?.dataset.stepTab;
    fire('End');
    const end = h.getAttribute('data-active-step') + ':' + document.activeElement?.dataset.stepTab;
    fire('ArrowLeft');
    const left = h.getAttribute('data-active-step') + ':' + document.activeElement?.dataset.stepTab;
    const after = { rec: state.records.length, g: JSON.stringify(state.guesses), c: state.conclusion };
    return right === '3:3' && home === '1:1' && end === '3:3' && left === '2:2'
      && JSON.stringify(before) === JSON.stringify(after);
  }));
  /* NN Group / Baymard 的经验研究：进度指示要跟实际步骤一对一，且不能把步骤藏起来。
   * 三个徽章常显，切到哪一步都能看见另外两步做到哪了。 */
  ok('2.7 三个进度徽章一对一常显，切换后其余两步的状态仍看得见', await p.evaluate(() => {
    const h = document.querySelector('#inquirySteps');
    return [...h.querySelectorAll('[data-step-tab] [data-step-state]')].every(e => e.getBoundingClientRect().height > 0)
      && h.querySelectorAll('[data-step-tab]').length === h.querySelectorAll('[data-step]').length;
  }));

  /* ---- 3. 手动回看：填过的数据不许被 tab 收走 ---- */
  await p.click('[data-step-tab="3"]'); await p.waitForTimeout(100);
  await p.locator('#stepConclusion').fill('同一钢球越高、木块被推得越远；同高度时更重的钢球推得更远。');
  await p.waitForTimeout(100);
  const s2 = await snap(p);
  ok('3.1 手动点标签能展开第 ③ 步，徽章变「已写」',
    s2.active === '3' && s2.why === 'manual' && s2.tabs[2].state === '已写', JSON.stringify({ a: s2.active, w: s2.why }));
  await p.click('[data-step-tab="1"]'); await p.waitForTimeout(100);
  await p.click('[data-step-tab="3"]'); await p.waitForTimeout(100);
  const s3 = await snap(p);
  ok('3.2 来回切标签，写过的结论与猜想都还在（收起的是显示不是数据）',
    s3.conclusion.includes('同一钢球越高') && s3.stateConclusion === s3.conclusion
    && Object.keys(s3.guesses).length > 0 && s3.visible.join(',') === '3', JSON.stringify(s3));
  ok('3.3 记录表一直在右栏常显，不进 tab', s3.data && s3.data.h > 0);

  /* ---- 4. 只记一组不切：第 ② 步的「做完」由实验自己定 ---- */
  await p.click('[data-step-tab="2"]'); await p.waitForTimeout(90);
  await p.evaluate(() => {
    state.exp = 'gravity'; state.records = [{ kind: 'gravity', m: 1, G: 10 }];
    InquiryCore.syncSteps();
  });
  const s4 = await snap(p);
  ok('4.1 只记 1 组：不自动切到第 ③ 步（教材要至少两组可比）',
    s4.active === '2' && s4.records === 1, JSON.stringify({ a: s4.active, r: s4.records }));
  await p.evaluate(() => {
    state.records.push({ kind: 'gravity', m: 2, G: 20 });
    InquiryCore.syncSteps();
  });
  const s5 = await snap(p);
  ok('4.2 记满 2 组：自动切到第 ③ 步，原因仍是 auto',
    s5.active === '3' && s5.why === 'auto' && s5.records === 2, JSON.stringify({ a: s5.active, w: s5.why }));
  ok('4.3 步骤完成尺来自宿主 stepRecordReady，与实验类型绑定', await p.evaluate(() => {
    state.exp = 'kinetic';
    const two = [{ kind: 'kinetic', m: 100, h: 15, f: 0.6, s: 24.5, over: 0 },
      { kind: 'kinetic', m: 100, h: 25, f: 0.6, s: 40.8, over: 0 }];
    /* 等价迁移：重力课按教材目的改成「必须换钩码质量」的专属尺，
     * 原来喂两组空记录就放行不再成立；换成两组不同 m，并补一条同条件反例。 */
    return InquiryCore.stepDoneFlags()[2] === false
      && stepRecordReady('gravity', [{ kind: 'gravity', m: 0.2 }, { kind: 'gravity', m: 0.4 }]) === true
      && stepRecordReady('gravity', [{ kind: 'gravity', m: 0.2 }, { kind: 'gravity', m: 0.2 }]) === false;
  }));

  /* ---- 5. 反例：不合格数据／手动回看／正在写结论都不该被自动切走 ---- */
  await p.evaluate(() => {
    state.exp = 'kinetic';
    state.records = [{ kind: 'kinetic', m: 100, h: 15, f: 0.6, s: 24.5, over: 0 },
      { kind: 'kinetic', m: 100, h: 25, f: 0.9, s: 40.8, over: 0 }];  // 阻力不同，两组不能比
    InquiryCore.focusStep(2, 'manual'); InquiryCore.syncSteps();
  });
  const s6 = await snap(p);
  ok('5.1 阻力不同的两组不算做完，不自动切到第 ③ 步',
    s6.active === '2', JSON.stringify({ a: s6.active, w: s6.why }));
  await p.evaluate(() => {
    // 把阻力不同的那组改回同一阻力，并补上「同一高度改质量」的一组：
    // 只有「改高度」「改质量」两条对照都成立，第 ② 步才算做完。
    state.records = [
      { kind: 'kinetic', m: 100, h: 15, f: 0.6, s: 24.5, over: 0 },
      { kind: 'kinetic', m: 100, h: 25, f: 0.6, s: 40.8, over: 0 },
      { kind: 'kinetic', m: 200, h: 15, f: 0.6, s: 49, over: 0 }
    ];
    InquiryCore.syncSteps();
  });
  const s7 = await snap(p);
  ok('5.2 补齐「改高度」和「改质量」两组对照才自动切到第 ③ 步',
    s7.active === '3' && s7.why === 'auto', JSON.stringify({ a: s7.active, w: s7.why }));
  await p.click('[data-step-tab="1"]'); await p.waitForTimeout(90);
  await p.evaluate(() => {
    state.records = [{ kind: 'gravity', m: 1, G: 10 }, { kind: 'gravity', m: 2, G: 20 }];
    InquiryCore.syncSteps();
  });
  ok('5.3 学生手动回看第 ① 步时，后面的完成事件不把他拽走',
    (await snap(p)).active === '1');
  await p.click('[data-step-tab="3"]'); await p.waitForTimeout(90);
  await p.locator('#stepConclusion').focus();
  await p.evaluate(() => {
    state.exp = 'gravity'; state.records = [{ kind: 'gravity', m: 3, G: 30 }, { kind: 'gravity', m: 4, G: 40 }];
    InquiryCore.syncSteps();
  });
  const s8 = await snap(p);
  const stillTyping = await p.evaluate(() => document.activeElement?.id === 'stepConclusion');
  ok('5.4 正在第 ③ 步打字时，新记录不抢输入框焦点、也不切走',
    s8.active === '3' && stillTyping, JSON.stringify({ a: s8.active, focus: stillTyping }));

  /* ---- 6. 换实验回到第 ① 步，但写过的内容不丢 ---- */
  await p.click('#expTabs [data-exp="gravity"]'); await p.waitForTimeout(200);
  const s9 = await snap(p);
  ok('6.1 换实验回到第 ① 步、徽章按新实验重算',
    s9.active === '1' && s9.visible.join(',') === '1', JSON.stringify({ a: s9.active, v: s9.visible }));
  /* 换实验是「开始另一个实验」，宿主从第一版起就清空上一实验的记录与结论
   * （renderExpTabs 的 data-exp 点击）；这不是 tab 化引入的退化，如实断言。
   * 「切标签不丢数据」由 3.2 单独验，两条路别混为一谈。 */
  ok('6.2 换实验按既有约定清空上一个实验的数据，徽章全部回到「待做」',
    s9.records === 0 && s9.stateConclusion === ''
    && s9.tabs.every(t => t.state === '待做'), JSON.stringify({ r: s9.records, c: s9.stateConclusion, t: s9.tabs.map(t => t.state) }));

  /* ---- 7. 1280 / 1440 两个视口：不折行、右栏真的变短 ---- */
  for (const w of [1280, 1440]) {
    const { p: v, errs: ve } = await open(b, '力学实验台.html', 'kinetic', w);
    const sv = await snap(v);
    ok(`7.${w === 1280 ? '1' : '2'} ${w}×1000：三个标签同一行、只有一块面板展开`,
      new Set(sv.tabs.map(t => t.y)).size === 1 && sv.visible.length === 1, JSON.stringify(sv.tabs));
    ok(`7.${w === 1280 ? '3' : '4'} ${w}×1000：记录表和推导都落进首屏（旧版推导在 1014px，要滚动）`,
      sv.data.bottom < 1000 && sv.derive.bottom < 1000 && sv.steps.bottom < 700,
      JSON.stringify({ steps: sv.steps, data: sv.data, derive: sv.derive }));
    /* 长标题在 1280 宽下会折成两行、第二行只剩「看）」；标题和提示都要量真实行数。 */
    ok(`7.${w === 1280 ? '5' : '6'} ${w}×1000 右栏标题一行写完，不甩孤字`, await v.evaluate(() => {
      const h = document.querySelector('#view-lab .lab > .panel:nth-child(2) h3');
      const r = document.createRange(); r.selectNodeContents(h);
      return new Set([...r.getClientRects()].map(x => Math.round(x.top))).size === 1;
    }));
    ok(`7.${w === 1280 ? '7' : '8'} ${w}×1000 无脚本错误`, ve.length === 0, ve.join(';'));
    await v.close();
  }

  /* ---- 8. 主题单文件与旧课件 ---- */
  const { p: m, errs: me } = await open(b, '力学-简单机械.html', 'kinetic');
  const sm = await snap(m);
  ok('8.1 主题单文件同样有 tab 结构', sm.tabs.length === 3 && sm.visible.length === 1 && me.length === 0, me.join(';'));
  await m.close();
  const c = await b.newPage({ viewport: { width: 1280, height: 1000 } });
  const ce = []; c.on('pageerror', e => ce.push(String(e)));
  await c.goto(url('串并联电路-实验台.html')); await c.waitForTimeout(160);
  /* P0 等价迁移：旧实验台默认也显示同一颗三步栏；切课本页只移动真实节点，
   * 不复制第二个三步栏，闯关页任务照常渲染。 */
  const cSteps = await c.evaluate(() => ({
    view: document.querySelector('.view.on')?.id,
    mount: document.getElementById('inquirySteps')?.parentElement?.id,
    count: document.querySelectorAll('#inquirySteps').length,
    visible: !!document.getElementById('inquirySteps')?.getClientRects().length,
    tabs: document.querySelectorAll('#inquirySteps [data-step-tab]').length,
    quests: document.querySelectorAll('#quests .quest').length
  }));
  await c.evaluate(() => switchView('textbook')); await c.waitForTimeout(120);
  const cTextbookSteps = await c.evaluate(() => ({
    mount: document.getElementById('inquirySteps')?.parentElement?.id,
    count: document.querySelectorAll('#inquirySteps').length,
    visible: !!document.getElementById('inquirySteps')?.getClientRects().length
  }));
  await c.evaluate(() => switchView('lab')); await c.waitForTimeout(120);
  const cBackSteps = await c.evaluate(() => ({
    mount: document.getElementById('inquirySteps')?.parentElement?.id,
    count: document.querySelectorAll('#inquirySteps').length
  }));
  ok('8.2 电路单文件：旧实验台默认显示同一颗三步栏，切课本页只移动节点、闯关页照旧，无报错',
    cSteps.view === 'view-lab' && cSteps.mount === 'labInquiryMount'
    && cSteps.count === 1 && cSteps.visible && cSteps.tabs === 3 && cSteps.quests > 0
    && cTextbookSteps.mount === 'textbookInquiryMount' && cTextbookSteps.count === 1
    && cTextbookSteps.visible && cBackSteps.mount === 'labInquiryMount'
    && cBackSteps.count === 1 && ce.length === 0,
    JSON.stringify({ cSteps, cTextbookSteps, cBackSteps, ce }));
  await c.close();

  /* ---- 8.3 四种提示的真实行数：不许折出「孤尾巴」 ----
   * 用 Range.getClientRects() 量屏幕上真的排了几行，不看字符串长度：
   * 放大截图曾抓到原提示第二行只剩「都还在。」。 */
  const noteLines = pg => pg.evaluate(() => {
    const n = document.querySelector('#inquirySteps [data-step-auto-note]');
    const r = document.createRange(); r.selectNodeContents(n);
    return { text: n.textContent, lines: new Set([...r.getClientRects()].map(x => Math.round(x.top))).size };
  });
  const { p: n, errs: ne } = await open(b, '力学实验台.html', 'kinetic', 1280);
  const n0 = await noteLines(n);
  ok('8.3 默认提示一行写完，且说清「做完自动切下一步」',
    n0.lines === 1 && n0.text.includes('做完自动切下一步'), JSON.stringify(n0));
  await n.locator('#inquirySteps [name^="step-g-"]').first().check(); await n.waitForTimeout(140);
  const n1 = await noteLines(n);
  ok('8.4 自动切换后的提示一行写完', n1.lines === 1 && n1.text.includes('自动切到第 2 步'), JSON.stringify(n1));
  await n.click('[data-step-tab="1"]'); await n.waitForTimeout(100);
  const n2 = await noteLines(n);
  ok('8.5 手动回看后的提示一行写完', n2.lines === 1, JSON.stringify(n2));
  await n.evaluate(() => InquiryCore.focusStep(2, 'reject'));
  await n.waitForTimeout(100);
  const n3 = await noteLines(n);
  ok('8.6 不合格留痕后的提示一行写完，且说清「留在第 ② 步看原因」',
    n3.lines === 1 && n3.text.includes('留在第 ② 步看原因'), JSON.stringify(n3));
  ok('8.7 提示复核页无脚本错误', ne.length === 0, ne.join(';'));
  await n.close();

  /* ---- 9. 七个交付 HTML 同源 ---- */
  const files = ['力学实验台.html', '力学-力与测量.html', '力学-运动与力.html',
    '力学-压强.html', '力学-浮力.html', '力学-简单机械.html', '物理-物态变化.html'];
  const marks = ['data-step-tab', 'data-step-auto-note', 'data-active-step', 'stepRecordReady',
    'stepRecordReady,', 'focusStep', 'aria-live="polite"', 'role="tablist"', 'step-tabs'];
  const built = files.map(f => {
    const s = fs.readFileSync(path.join(__PROJECT_DIR__, f), 'utf8');
    return { f, miss: marks.filter(m => !s.includes(m)), ext: (s.match(/<script src=/g) || []).length };
  });
  ok('9.1 七个交付 HTML 都含 tab 关键标记且零外链',
    built.every(x => x.miss.length === 0 && x.ext === 0), JSON.stringify(built.filter(x => x.miss.length || x.ext)));
  ok('9.2 全程无脚本错误', errs.length === 0, errs.join(';'));
  await p.close();
  await b.close();
  console.log(`\n===== 右侧做中学 tab 化专项：${pass} PASS / ${fail} FAIL =====`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error('FATAL', e); process.exit(1); });
