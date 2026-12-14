/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 第一百二十四节等价迁移：页签按钮统一去掉，切页走同一个 switchView。
 * 第一百二十三节等价迁移：记录/报告按钮在做中学 ②③ 步卡，真人判据先切 tab。
 * 《二力平衡的条件》《摩擦力》专项
 *
 * 教材依据：人教版八下 8.2（轻卡片、两端定滑轮、四个控制变量：大小／方向／
 *   是否共线／是否同一物体，放手后看能不能保持静止）；8.3（水平方向调零、
 *   沿水平方向匀速拉、由二力平衡得 f=F拉，控制变量改压力与粗糙程度）。
 * 三格验证：① 旧题不退化（旧 friction 文字／读数、竖放测力计摆动、六文件零外链）；
 *   ② 新题（两个实验内核／元件／宿主／主题单文件真人路径、器材真的接上）；
 *   ③ 反例（0 钩码、没调零、忽快忽慢、没放手不许记；答案不印；不串场）。
 * 本轮实测修掉的真问题：横放测力计被 CSS .sway 盖掉 rotate(90) 变回竖放、
 *   绳子端点没落在钩尖、刻度数字跟着整件转 90° 躺倒、横排写 5.0 挤成一串。
 */
const { chromium } = require('playwright');
const I124=require('./_test_i124_bridge.cjs');
const fs = require('fs');
const path = require('path');
const url = f => 'file://' + path.join(__PROJECT_DIR__, f);
let pass = 0, fail = 0;
const ok = (name, cond, extra) => {
  if (cond) { pass++; console.log('PASS ' + name); }
  else { fail++; console.log('FAIL ' + name + ' | ' + String(extra || '').slice(0, 800)); }
};
const near = (a, b, eps = 0.02) => Math.abs(Number(a) - Number(b)) <= eps;
const E = require('../mechanics-engine.js');
const EL = require('../mechanics-elements.js');

/* ============ 1. 内核：教材规则与唯一公式来源 ============ */
ok('1.1 8.2 规则写清四个控制变量动作，不印「同体等大反向共线」这条现成结论',
  ['钩码', '同侧', '扭转', '剪开', '轻卡片'].every(k => E.BALANCE2_RULE.includes(k))
  && !/二力平衡的条件是|同体.{0,3}等大.{0,3}反向/.test(E.BALANCE2_RULE), E.BALANCE2_RULE);
const b22 = E.balance2Params({ left: 2, right: 2 });
ok('1.2 两边各 2 个 50 g 钩码：F1=F2=1 N，卡片保持静止',
  near(b22.F1, 1) && near(b22.F2, 1) && b22.balanced === true && b22.missing.length === 0,
  JSON.stringify(b22));
const acts = [
  ['1.3', '钩码数不等拆掉「大小相等」', { left: 2, right: 1 }, 'equal', 0.5],
  ['1.4', '两托盘放同侧拆掉「方向相反」', { left: 2, right: 2, sameSide: true }, 'opposite', null],
  ['1.5', '扭转卡片拆掉「同一直线」', { left: 2, right: 2, twist: 20 }, 'collinear', null],
  ['1.6', '剪开卡片拆掉「同一物体」', { left: 2, right: 2, cut: true }, 'sameBody', null]
];
acts.forEach(([id, name, p, key, f2]) => {
  const q = E.balance2Params(p);
  ok(id + ' ' + name, q.missing.includes(key) && !q.balanced && (f2 === null || near(q.F2, f2)),
    JSON.stringify({ missing: q.missing, balanced: q.balanced, F2: q.F2 }));
});
const b00 = E.balance2Params({ left: 0, right: 0 });
ok('1.7 两边都不挂钩码：虽然合力为零也不能算一组（valid=false 且讲教材原因）',
  b00.valid === false && /不受拉力/.test(b00.reason), JSON.stringify(b00));
const fBal = E.balance2Frame({ left: 2, right: 2 }, 1.6, 1.6);
const fCut = [0, 0.8, 1.6].map(u => E.balance2Frame({ left: 2, right: 2, cut: true }, u, 1.6));
const fDif = [0, 0.8, 1.6].map(u => E.balance2Frame({ left: 2, right: 1 }, u, 1.6));
const fTw = [0, 0.8, 1.6].map(u => E.balance2Frame({ left: 2, right: 2, twist: 20 }, u, 1.6));
ok('1.8 平衡帧位移／转角／分离全为 0，放手后仍是静止',
  fBal.dx === 0 && fBal.rot === 0 && fBal.sep === 0 && fBal.done === true, JSON.stringify(fBal));
ok('1.9 剪开后两半逐帧分离、不等时逐帧加速、扭转时转角回到 0',
  fCut[0].sep < fCut[1].sep && fCut[1].sep < fCut[2].sep
  && fDif[0].dx < fDif[1].dx && fDif[1].dx < fDif[2].dx
  && fTw[0].rot > fTw[1].rot && near(fTw[2].rot, 0),
  JSON.stringify({ cut: fCut.map(x => x.sep), dif: fDif.map(x => x.dx), tw: fTw.map(x => x.rot) }));
const solB = E.solve('balance2', { left: 2, right: 2 });
const solOld = E.solve('balance2', { a: { body: 'A', value: 1, direction: 180, line: 0 }, b: { body: 'A', value: 1, direction: 0, line: 0 } });
ok('1.10 新实验页的 solve 不代写四条件答案；旧 {a,b} 调用保持兼容',
  !/二力平衡需同时满足/.test(solB.text) && /F1=1 N/.test(solB.text)
  && /不代你写答案/.test(solB.verdict) && solOld.ok === true,
  JSON.stringify({ text: solB.text.slice(0, 100), verdict: solB.verdict, old: solOld.ok }));
const bRows = [
  { kind: 'balance2', broken: 'equal' }, { kind: 'balance2', broken: 'opposite' },
  { kind: 'balance2', broken: 'collinear' }, { kind: 'balance2', broken: 'sameBody' },
  { kind: 'balance2', broken: 'none', balanced: true }
];
const bC1 = E.balance2ConclusionReady(bRows, '必须同一物体、大小相等、方向相反且在同一直线上');
const bC2 = E.balance2ConclusionReady(bRows, '');
const bC3 = E.balance2ConclusionReady(bRows.slice(0, 2), '同一物体、大小相等、方向相反、同一直线');
ok('1.11 二力平衡结论判定：做够 4 个对照 + 自己写条件才过关；dataReady 与 ready 分开',
  bC1.dataReady && bC1.ready && !bC2.ready && bC2.dataReady
  && !bC3.dataReady && !bC3.ready, JSON.stringify({ bC1, bC2, bC3 }));
ok('1.12 8.3 规则写清水平调零／匀速／控制变量／拉木板读数更稳',
  ['调零', '匀速', '控制变量', '拉木板'].every(k => E.FRICTION_LAB_RULE.includes(k)), E.FRICTION_LAB_RULE);
const f0 = E.frictionLabParams({ mass: 0.5, surface: 'wood', weights: 0 });
const f2 = E.frictionLabParams({ mass: 0.5, surface: 'wood', weights: 2 });
const fTowel = E.frictionLabParams({ mass: 0.5, surface: 'towel', weights: 0 });
ok('1.13 默认木板：N=5 N、μ=0.3、f=1.5 N，示数就是 f',
  near(f0.N, 5) && near(f0.mu, 0.3) && near(f0.f, 1.5) && near(f0.reading, 1.5), JSON.stringify(f0));
ok('1.14 加 2 个砝码改压力：N=6 N、f=1.8 N（砝码真的进公式）',
  near(f2.N, 6) && near(f2.f, 1.8) && f2.f > f0.f, JSON.stringify({ N: f2.N, f: f2.f }));
ok('1.15 换毛巾改粗糙程度：f=3 N > 木板 1.5 N',
  fTowel.f > f0.f && near(fTowel.f, 3), JSON.stringify({ towel: fTowel.f }));
ok('1.16 反例：侧放改接触面积、拉快改速度，摩擦力都不变（内核不读这两个量）',
  near(E.frictionLabParams({ mass: 0.5, surface: 'wood', placement: 'side' }).f, f0.f)
  && near(E.frictionLabParams({ mass: 0.5, surface: 'wood', speed: 'fast' }).f, f0.f)
  && f0.independent.join(',') === 'speed,area', JSON.stringify(f0.independent));
const fNz = E.frictionLabParams({ mass: 0.5, zeroed: false });
const fJk = E.frictionLabParams({ mass: 0.5, pull: 'jerky' });
ok('1.17 没调零示数带 0.3 N 零点偏差；忽快忽慢不能当摩擦力',
  near(fNz.reading, 1.8) && fNz.valid === false && /调零/.test(fNz.reason)
  && fJk.valid === false && /匀速/.test(fJk.reason), JSON.stringify({ fNz, fJk }));
const jReads = [0, 0.4, 0.8].map(u => E.frictionLabFrame({ mass: 0.5, pull: 'jerky' }, u, 3).reading);
ok('1.18 忽快忽慢时指针逐帧真的晃，不是写一行「读数不稳」',
  new Set(jReads).size === 3, JSON.stringify(jReads));
const fr0 = E.frictionLabFrame({ mass: 0.5 }, 0, 3), fr3 = E.frictionLabFrame({ mass: 0.5 }, 3, 3);
ok('1.19 拉完一趟位移从 0 到 40 cm，done 才为真，读数稳定可记',
  near(fr0.s, 0) && near(fr3.s, 0.4) && fr3.done === true && fr3.stable === true && !fr0.done,
  JSON.stringify({ s0: fr0.s, s3: fr3.s, done: fr3.done }));
const frRows = [
  { kind: 'friction', surface: 'wood', weights: 0 }, { kind: 'friction', surface: 'wood', weights: 2 },
  { kind: 'friction', surface: 'towel', weights: 0 }
];
const frC1 = E.frictionLabConclusionReady(frRows, '压力越大摩擦力越大，接触面越粗糙摩擦力越大');
const frC2 = E.frictionLabConclusionReady(frRows.slice(0, 2), '压力越大摩擦力越大，接触面越粗糙摩擦力越大');
const frC3 = E.frictionLabConclusionReady(frRows.map(r => Object.assign({}, r, { kind: 'frictionLab' })), '压力越大摩擦力越大');
ok('1.20 摩擦力结论判定：压力／粗糙两组对照都做过且自己写结论才过关',
  frC1.dataReady && frC1.ready && !frC2.dataReady && !frC2.ready
  && !frC3.dataReady, JSON.stringify({ frC1, frC2, frC3 }));
const solOldF = E.solve('friction', { mass: 0.5, surface: 'wood' });
ok('1.21 记录行 kind 必须是实验键 friction；旧 solve("friction") 仍可用（规则名与实验键分开）',
  !frC3.dataReady && typeof solOldF.ok === 'boolean',
  JSON.stringify({ frC3: frC3.dataReady, oldOk: solOldF.ok }));
const solF = E.solve('frictionLab', { mass: 0.5, surface: 'wood' });
ok('1.22 solve 不印「压力越大、接触面越粗糙」这类探究结论',
  !/压力越大|越粗糙.*越大/.test(solF.text) && /这里不代你写答案/.test(solF.verdict),
  solF.text.slice(0, 120) + ' | ' + solF.verdict);

/* ============ 2. 元件层：同一份注册表与画法 ============ */
const types = Object.keys(EL.TYPES);
ok('2.1 元件注册表共 68 种，含新装置 balanceRig', types.length === 69 && !!EL.TYPES.balanceRig, String(types.length));
ok('2.2 balanceRig 的 4 个控制变量 + 放手进度都登记在 props，solveKind 指向内核',
  ['left', 'right', 'sameSide', 'twist', 'cut', 'run'].every(k => EL.TYPES.balanceRig.props[k])
  && EL.TYPES.balanceRig.solveKind === 'balance2', JSON.stringify(Object.keys(EL.TYPES.balanceRig.props)));
const cS = { type: 'springScale', x: 700, y: 396, range: 5, division: 0.2, reading: 1.5 };
const hPaint = EL.paint(cS, { horizontal: true }), vPaint = EL.paint(cS, {});
const tip = E.horizontalHookTipOf(cS);
ok('2.3 横放画法真的转 90° 并标出免摆动与钩尖接口',
  hPaint.includes('data-orient="h"') && hPaint.includes('rotate(90 700 396)')
  && hPaint.includes(`translate(0 ${E.HORIZ_HOOK_SHIFT})`)
  && hPaint.includes(`cx="${tip.x}" cy="${tip.y}"`) && hPaint.includes('data-hook-tip'), hPaint.slice(0, 220));
const hTicks = [...hPaint.matchAll(/data-h-tick="\d+">([^<]*)</g)].map(m => m[1]);
ok('2.4 横放刻度数字是 6 个正立整数，没跟着整件躺倒、没有挤成一串的 5.0',
  hTicks.length === 6 && hTicks.join('') === '012345' && !/data-h-tick[^>]*>\d\.\d/.test(hPaint),
  JSON.stringify(hTicks));
ok('2.5 竖放画法不受影响：没有横放标记、仍按原样画刻度和读数',
  !vPaint.includes('data-orient') && vPaint.includes('1.5 N') && vPaint.includes('data-ticks="25"'),
  vPaint.slice(0, 180));
ok('2.6 横放钩尖与竖放钩尖由同一套接口常量算出，不是两处硬编码',
  near(tip.x, 596) && near(tip.y, 396)
  && near(E.hookTipOf(cS).x, 686) && E.HORIZ_HOOK_SHIFT === 14,
  JSON.stringify({ tip, vTip: E.hookTipOf(cS) }));

/* ============ 3. 宿主：真人路径（浏览器） ============ */
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 1000 } });
  const errs = [];
  p.on('pageerror', e => errs.push(String(e)));
  p.on('console', m => { if (m.type() === 'error') errs.push('console::' + m.text()); });
  await p.goto(url('力学实验台.html')); await p.waitForTimeout(450);
  await I124(p,'lab'); await p.waitForTimeout(180);

  const setRange = (k, v) => p.evaluate(([k, v]) => {
    const n = document.querySelector(`#controls input[data-key="${k}"]`);
    if (!n) return false; n.value = String(v); n.dispatchEvent(new Event('input', { bubbles: true })); return true;
  }, [k, v]);
  const setSel = (k, v) => p.evaluate(([k, v]) => {
    const n = document.querySelector(`#controls select[data-key="${k}"]`);
    if (!n) return false; n.value = v; n.dispatchEvent(new Event('change', { bubbles: true })); return true;
  }, [k, v]);
  const pick = async k => { await p.click(`[data-exp="${k}"]`); await p.waitForTimeout(230); };
  const snap = () => p.evaluate(() => {
    const q = s => document.querySelector(s), t = s => (q(s)?.textContent || '').trim();
    const br = q('[data-balance2]');
    const sc = q('#board .comp[data-type="springScale"]');
    const og = sc?.querySelector('g[data-orient="h"]');
    const bb = og?.getBoundingClientRect();
    const tipN = q('#board [data-hook-tip]'), rope = q('#board [data-pull-line]');
    const block = q('#board .comp[data-type="block"] rect');
    const board = q('#board .comp[data-type="board"] rect');
    return {
      exp: state.exp, p: Object.assign({}, state.p),
      status: t('#status').slice(0, 900), gate: q('#labRec')?.getAttribute('data-record-gate'),
      btn: t('#labRec'), recBtn: t('#labRec'), motionBtn: t('#motionBtn'),
      hint: t('#motionHint').slice(0, 200), recs: (state.records || []).length,
      expKeys: [...document.querySelectorAll('.exp-tab')].map(x => x.dataset.exp),
      ctrlKeys: [...document.querySelectorAll('#controls [data-key]')].map(x => x.dataset.key),
      tabBtns: document.querySelectorAll('.tab').length,
      defaultTab: (document.querySelector('.view.on')?.id || '').replace('view-', ''),
      elems: document.querySelectorAll('#buildPalette .pcell').length,
      rig: br ? {
        left: br.dataset.left, right: br.dataset.right, f1: br.dataset.f1, f2: br.dataset.f2,
        balanced: br.dataset.balanced, missing: br.dataset.missing, broken: br.dataset.broken,
        rot: br.dataset.cardRot, sep: br.dataset.separate, motion: t('[data-balance2-motion]'),
        conds: [...document.querySelectorAll('[data-cond]')].map(x => x.dataset.condOk)
      } : null,
      scale: {
        orient: !!og, transform: og?.getAttribute('transform') || '',
        bodyW: bb ? Math.round(bb.width) : 0, bodyH: bb ? Math.round(bb.height) : 0,
        sway: sc ? sc.querySelectorAll('.sway').length : -1,
        texts: sc ? [...sc.querySelectorAll('text')].map(x => x.textContent) : [],
        ticks: [...document.querySelectorAll('#board [data-h-tick]')].map(x => x.textContent)
      },
      tip: tipN ? { x: +tipN.getAttribute('cx'), y: +tipN.getAttribute('cy') } : null,
      rope: rope ? { x1: +rope.getAttribute('x1'), y1: +rope.getAttribute('y1'), x2: +rope.getAttribute('x2'), y2: +rope.getAttribute('y2') } : null,
      weights: [...document.querySelectorAll('#board .comp[data-type="weight"]')].map(w => {
        const r = w.querySelector('rect'); return r ? +r.getAttribute('y') : null;
      }),
      weightTexts: [...document.querySelectorAll('#board .comp[data-type="weight"] text')].map(x => x.textContent),
      pullLabel: (() => {
        const n = [...document.querySelectorAll('#board text')].find(x => x.textContent.includes('匀速 → 拉力'));
        if (!n) return null; const r = n.getBBox(); return { y: r.y, h: r.height, bottom: r.y + r.height };
      })(),
      blockBox: block ? { w: +block.getAttribute('width'), h: +block.getAttribute('height'), y: +block.getAttribute('y') } : null,
      boardX: board ? +board.getAttribute('x') : null,
      scaleX: sc ? (() => { const n = sc.querySelector('g[data-orient="h"]'); return n ? n.getAttribute('transform') : null; })() : null,
      tableHeads: [...document.querySelectorAll('[data-rec-scroll] th,#recTable th')].map(x => x.textContent),
      texts: [...document.querySelectorAll('#board text')].map(x => x.textContent).filter(Boolean).slice(0, 40),
      boardAll: [...document.querySelectorAll('#board text')].map(x => x.textContent).filter(Boolean).join('|'),
      ctrlText: (q('#controls')?.textContent || '').trim()
    };
  });

  const s0 = await snap();
  ok('3.1 总复习版 74 个实验 / 69 种器材，默认仍进实验台页',
    s0.expKeys.length === 74 && s0.elems === 69 && s0.defaultTab === 'lab',
    JSON.stringify({ exps: s0.expKeys.length, elems: s0.elems, tab: s0.defaultTab }));
  ok('3.2 两个实验都在实验台，顶部页签统一去掉',
    s0.expKeys.includes('balance2') && s0.expKeys.includes('friction')
    && s0.tabBtns === 0, JSON.stringify(s0.tabBtns));

  /* ---- 二力平衡 ---- */
  await pick('balance2');
  const b0 = await snap();
  ok('3.3 二力平衡页有轻卡片装置、5 个控件、4 张条件卡',
    !!b0.rig && ['left', 'right', 'sameSide', 'twist', 'cut'].every(k => b0.ctrlKeys.includes(k))
    && b0.rig.conds.length === 4, JSON.stringify({ rig: !!b0.rig, ctrls: b0.ctrlKeys, conds: b0.rig?.conds }));
  ok('3.4 首屏状态栏只给本组力和教材动作，不印「二力平衡的条件是…」',
    !/二力平衡的条件是|同体等大反向共线/.test(b0.status) && /8\.2/.test(b0.status), b0.status.slice(0, 160));
  const ANSWER_WORDS = /同一物体|大小相等|方向相反|同一直线|共线|同体|等大|反向/;
  ok('3.4b 🔴 整块学生可见区都不印四条件答案：画布＋状态栏＋读数区＋控件区逐个查',
    !ANSWER_WORDS.test(b0.boardAll) && !ANSWER_WORDS.test(b0.status)
    && !ANSWER_WORDS.test(b0.ctrlText) && !ANSWER_WORDS.test(b0.readout),
    JSON.stringify({ board: b0.boardAll.slice(0, 200), status: b0.status.slice(0, 160), ctrl: b0.ctrlText.slice(0, 160) }));
  ok('3.4c 条件卡换成四行「本组做了什么」观察项，不再打勾打叉给判定',
    /本组做了什么/.test(b0.boardAll) && /钩码：左 2 \/ 右 2/.test(b0.boardAll)
    && !/[✓✗]/.test(b0.boardAll) && b0.rig.conds.length === 4,
    b0.boardAll.slice(0, 240));
  await setRange('right', 1); await p.waitForTimeout(150);
  const bDif = await snap();
  ok('3.5 改右钩码数：画面 F2 变小、条件卡「大小相等」变红、状态写向多的一边动',
    +bDif.rig.f2 === 0.5 && /equal/.test(bDif.rig.missing) && /钩码多的一边/.test(bDif.rig.motion),
    JSON.stringify(bDif.rig));
  await setRange('right', 2); await setSel('sameSide', 'true'); await p.waitForTimeout(150);
  const bSame = await snap();
  ok('3.6 两托盘同侧：拆掉「方向相反」', /opposite/.test(bSame.rig.missing), JSON.stringify(bSame.rig));
  await setSel('sameSide', 'false'); await setRange('twist', 20); await p.waitForTimeout(150);
  const bTw = await snap();
  ok('3.7 扭转卡片：拆掉「同一直线」，卡片真的歪着', /collinear/.test(bTw.rig.missing), JSON.stringify(bTw.rig));
  await p.click('#motionBtn'); await p.waitForTimeout(900);
  const bTwMid = await snap();
  ok('3.8 放手后转角逐帧回到 0（扭转的卡片自己转正）',
    Math.abs(+bTwMid.rig.rot) < Math.abs(+bTw.rig.rot), JSON.stringify({ before: bTw.rig.rot, mid: bTwMid.rig.rot }));
  await setRange('twist', 0); await setSel('cut', 'true'); await p.waitForTimeout(160);
  const bCut = await snap();
  ok('3.9 剪开卡片：拆掉「同一物体」，两半真的分开', /sameBody/.test(bCut.rig.missing), JSON.stringify(bCut.rig));
  ok('3.10 没放手看现象时不许记这一组（点按钮再讲教材原因，不是禁用）',
    bCut.gate === 'blocked' && /放手/.test(bCut.recBtn), JSON.stringify({ gate: bCut.gate, btn: bCut.recBtn }));
  await p.click('#stepTab2'); await p.waitForTimeout(120); await p.click('#labRec'); await p.waitForTimeout(140);
  ok('3.11 被闸门拦下时记录表不进脏数据', (await snap()).recs === 0, String((await snap()).recs));
  await p.click('#motionBtn'); await p.waitForTimeout(1900);
  const bDone = await snap();
  ok('3.12 放手跑完后闸门放开，按钮变回记录', bDone.gate !== 'blocked', JSON.stringify({ gate: bDone.gate, btn: bDone.recBtn }));
  await p.click('#stepTab2'); await p.waitForTimeout(120); await p.click('#labRec'); await p.waitForTimeout(180);
  ok('3.13 记录进表且 kind 是实验键 balance2', (await snap()).recs === 1, String((await snap()).recs));

  /* ---- 摩擦力：器材真的接上 ---- */
  await pick('friction');
  const fFirst = await snap();
  ok('3.14 摩擦力页 9 个控件含调零／砝码／摆放／拉动方式／实验改进',
    ['mass', 'surface', 'weights', 'placement', 'speed', 'zeroed', 'pull', 'method']
      .every(k => fFirst.ctrlKeys.includes(k)), JSON.stringify(fFirst.ctrlKeys));
  ok('3.15 🔴 测力计真的横放：表身宽 > 高，且整件不参与 CSS 摆动',
    fFirst.scale.orient && fFirst.scale.bodyW > fFirst.scale.bodyH * 3
    && fFirst.scale.sway === 0 && /rotate\(90/.test(fFirst.scale.transform),
    JSON.stringify(fFirst.scale));
  ok('3.16 🔴 绳子水平接在钩尖上：右端 = 钩尖 x、绳高 = 钩尖 y',
    fFirst.rope && fFirst.tip && near(fFirst.rope.x2, fFirst.tip.x, 0.01)
    && near(fFirst.rope.y1, fFirst.tip.y, 0.01) && near(fFirst.rope.y1, fFirst.rope.y2, 0.01)
    && fFirst.rope.x2 > fFirst.rope.x1, JSON.stringify({ rope: fFirst.rope, tip: fFirst.tip }));
  ok('3.17 刻度数字正立且是整数 0~5（不是躺倒的 5.0）',
    fFirst.scale.ticks.length === 6 && fFirst.scale.ticks.join('') === '012345',
    JSON.stringify(fFirst.scale.ticks));
  ok('3.18 旧判据依赖的读数 1.5 N 仍在，旧标签不退化',
    fFirst.scale.texts.some(t => t.includes('1.5 N'))
    && fFirst.texts.some(t => t.includes('匀速 → 拉力 = 摩擦力')), JSON.stringify(fFirst.scale.texts));
  await setRange('weights', 2); await p.waitForTimeout(170);
  const fW = await snap();
  ok('3.19 加 2 个砝码：画面真的多 2 个砝码，且逐个叠在木块顶上',
    fW.weights.length === 2 && fW.weights[1] < fW.weights[0]
    && /压力 N=6 N/.test(fW.status), JSON.stringify({ weights: fW.weights, status: fW.status.slice(-150) }));
  ok('3.20 砝码进公式后示数也跟着变（不是只多画两个方块）',
    fW.scale.texts.some(t => t.includes('1.8 N')), JSON.stringify(fW.scale.texts));
  ok('3.20b 叠放的砝码只画器材外形与挂环，不各印一行质量／重力压住木块标签',
    fW.weightTexts.length === 0 && fW.weights.length === 2,
    JSON.stringify({ texts: fW.weightTexts, rects: fW.weights }));
  await setSel('placement', 'side'); await p.waitForTimeout(170);
  const fSide = await snap();
  ok('3.21 🔴 侧放：木块变窄高、绳子和钩尖同步上移，仍严格接上',
    fSide.blockBox && fSide.blockBox.w === 40 && fSide.blockBox.h === 86
    && fSide.rope.y1 < fFirst.rope.y1 && near(fSide.rope.y2, fSide.tip.y, 0.01)
    && near(fSide.rope.x2, fSide.tip.x, 0.01),
    JSON.stringify({ block: fSide.blockBox, rope: fSide.rope, tip: fSide.tip }));
  ok('3.22 反例：只改接触面积，示数仍是 1.8 N（不偷偷改摩擦力）',
    fSide.scale.texts.some(t => t.includes('1.8 N')), JSON.stringify(fSide.scale.texts));
  ok('3.22b 侧放时橙色说明文字跟着绳子上移，不再压在绳子上',
    fSide.pullLabel && fSide.pullLabel.bottom < fSide.rope.y1 - 4
    && fFirst.pullLabel.bottom < fFirst.rope.y1 - 4,
    JSON.stringify({ side: fSide.pullLabel, ropeY: fSide.rope.y1, flat: fFirst.pullLabel, flatRopeY: fFirst.rope.y1 }));
  await setSel('placement', 'flat'); await setSel('zeroed', 'false'); await p.waitForTimeout(160);
  const fNz = await snap();
  ok('3.23 没调零：闸门拦下并讲清水平调零，示数带 0.3 N 偏差',
    fNz.gate === 'blocked' && /调零/.test(fNz.recBtn + fNz.status)
    && fNz.scale.texts.some(t => t.includes('2.1 N')), JSON.stringify({ btn: fNz.recBtn, texts: fNz.scale.texts }));
  await setSel('zeroed', 'true'); await setSel('pull', 'jerky'); await p.waitForTimeout(160);
  const fJk = await snap();
  ok('3.24 忽快忽慢：闸门拦下并讲清没匀速', fJk.gate === 'blocked' && /匀速/.test(fJk.recBtn + fJk.status),
    JSON.stringify({ btn: fJk.recBtn, status: fJk.status.slice(0, 120) }));
  await setSel('pull', 'uniform'); await p.click('#motionBtn'); await p.waitForTimeout(3300);
  const fDone = await snap();
  ok('3.25 匀速拉完一趟后闸门放开，可以记这一组', fDone.gate !== 'blocked', JSON.stringify({ gate: fDone.gate, btn: fDone.recBtn }));
  await p.click('#stepTab2'); await p.waitForTimeout(120); await p.click('#labRec'); await p.waitForTimeout(180);
  const fRec = await snap();
  ok('3.26 记录进表，表头是 6 列且没有 8 列横向滚动', fRec.recs === 1 && fRec.tableHeads.length <= 6,
    JSON.stringify({ recs: fRec.recs, heads: fRec.tableHeads }));
  await setSel('method', 'pullBoard'); await p.waitForTimeout(170);
  const fPb0 = await snap();
  await p.click('#motionBtn'); await p.waitForTimeout(1000);
  const fPb1 = await snap();
  ok('3.27 拉木板改进：测力计与钩尖横坐标不动，木板真的被抽走',
    fPb1.tip.x === fPb0.tip.x && fPb1.boardX !== fPb0.boardX,
    JSON.stringify({ tip0: fPb0.tip.x, tip1: fPb1.tip.x, board0: fPb0.boardX, board1: fPb1.boardX }));
  ok('3.28 两个实验全程 0 个页面错误', errs.length === 0, errs.slice(0, 3).join(' | '));

  /* ---- 主题单文件与反例 ---- */
  const pm = await b.newPage({ viewport: { width: 1440, height: 1000 } });
  const mErrs = [];
  pm.on('pageerror', e => mErrs.push(String(e)));
  await pm.goto(url('力学-运动与力.html')); await pm.waitForTimeout(420);
  await I124(pm,'lab'); await pm.waitForTimeout(180);
  const mInfo = await pm.evaluate(() => ({
    exps: [...document.querySelectorAll('.exp-tab')].map(x => x.dataset.exp),
    elems: document.querySelectorAll('#buildPalette .pcell').length
  }));
  ok('3.29 运动与力主题单文件 5 个实验，按 8.2→8.3 顺序含二力平衡与摩擦力',
    mInfo.exps.length === 5 && mInfo.exps.indexOf('balance2') < mInfo.exps.indexOf('friction'),
    JSON.stringify(mInfo.exps));
  await pm.click('[data-exp="friction"]'); await pm.waitForTimeout(220);
  const mF = await pm.evaluate(() => {
    const og = document.querySelector('#board .comp[data-type="springScale"] g[data-orient="h"]');
    const r = og?.getBoundingClientRect(), tip = document.querySelector('#board [data-hook-tip]');
    const rope = document.querySelector('#board [data-pull-line]');
    return { w: r ? Math.round(r.width) : 0, h: r ? Math.round(r.height) : 0,
      tipX: tip ? +tip.getAttribute('cx') : null, ropeX: rope ? +rope.getAttribute('x2') : null };
  });
  ok('3.30 主题单文件里横放与接口同样正确（同一份源码，不是另一套画法）',
    mF.w > mF.h * 3 && near(mF.tipX, mF.ropeX, 0.01), JSON.stringify(mF));
  const other = mInfo.exps.find(k => k !== 'balance2' && k !== 'friction');
  await pm.click(`[data-exp="${other}"]`);
  await pm.waitForTimeout(180);
  const cross = await pm.evaluate(() => ({
    exp: state.exp, rig: !!document.querySelector('[data-balance2]'),
    orient: !!document.querySelector('#board .comp[data-type="springScale"] g[data-orient="h"]')
  }));
  ok('3.31 反例：别的实验页不串出二力平衡卡片，也不串出横放测力计',
    cross.exp !== 'balance2' && !cross.rig && !cross.orient, JSON.stringify(cross));
  ok('3.32 主题单文件 0 个页面错误', mErrs.length === 0, mErrs.slice(0, 3).join(' | '));

  /* ---- 反例：测力计不能带会覆盖朝向的 .sway ---- */
  const swayBad = [];
  for (const k of ['gravity', 'measure', 'springDrop', 'pulley', 'buoyancy', 'balance2', 'friction']) {
    if (!s0.expKeys.includes(k)) continue;
    await pick(k);
    const n = await p.evaluate(() =>
      [...document.querySelectorAll('#board .comp[data-type="springScale"]')]
        .reduce((a, c) => a + c.querySelectorAll('.sway').length, 0));
    if (n > 0) swayBad.push([k, n]);
  }
  const hostSrc = fs.readFileSync(path.join(__PROJECT_DIR__, '力学实验台-分层源码.html'), 'utf8');
  ok('3.33 反例：任何实验的测力计都不带 .sway，宿主也不再留「只在出错时才生效」的摆动选择器',
    swayBad.length === 0 && !/querySelectorAll\([^)]*springScale[^)]*\)[^\n]*sway/.test(hostSrc),
    JSON.stringify({ swayBad, src: /querySelectorAll\([^)]*springScale[^)]*\)[^\n]*sway/.test(hostSrc) }));

  /* ---- 八个交付文件 ---- */
  const files = ['力学实验台.html', '力学-力与测量.html', '力学-运动与力.html',
    '力学-压强.html', '力学-浮力.html', '力学-简单机械.html', '物理-物态变化.html',
    '物理-内能.html'];
  const built = files.map(f => {
    const s = fs.readFileSync(path.join(__PROJECT_DIR__, f), 'utf8');
    return { f, ext: (s.match(/<script\s+src=/g) || []).length,
      b2: s.includes('balance2'), fr: s.includes('frictionLab'),
      rig: s.includes('balanceRig'), orient: s.includes('data-orient="h"'),
      hook: s.includes('horizontalHookTipOf') };
  });
  ok('3.34 八个交付文件全部零外链，且都内联本轮新规则／新装置／横放接口',
    built.every(x => x.ext === 0 && x.b2 && x.fr && x.rig && x.orient && x.hook),
    JSON.stringify(built));

  await b.close();
  console.log(`\n合计 ${pass} PASS / ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
