/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 第一百二十四节等价迁移：页签按钮统一去掉，切页走同一个 switchView。
 * 滑轮组按绳长守恒逐帧运动专项。
 * 用户：「先把高优先级那一条做进来 / 运动机制可借鉴、公式正确性这两个也要做 /
 * 还有器材真实度（要能加减滑轮）」。
 *
 * 参考公开课件《探究滑轮组的特点》的一条连续绳：物体上升 dy，n 段承重绳各缩短 dy，
 * 绳自由端走 n·dy；轮转角＝从固定端到该轮的累计绳长变化 ÷ 半径；各段绳花纹位移递增。
 * 不照搬它的「滑杆直接给 n」「η=G/(G+G动) 理论效率」，本课件仍是自由搭建/教材装置
 * 与 η=G/(nF) 实测口径。
 *
 * 三格验证（每格 ≥3 次观测，不用单样本下结论）：
 * ① 旧题：静止读数、自由搭建原有方向文字、速度实验/浮力续动不退化；
 * ② 新题：三帧位移连续、三组参数 s=nh 与五步公式同源、三档加减滑轮、
 *    轮转角与各段绳位移递增、切页回来、主题单文件；
 * ③ 反例：定/动滑轮单装置不启动动画、再做一次回起点、静止不乱动、
 *    η 不冒充理论值、文字矩形不相交、无脚本错误。
 */
const { chromium } = require('playwright');
const I124=require('./_test_i124_bridge.cjs');
const path = require('path');
const E = require('../mechanics-engine.js');
const url = f => 'file://' + path.join(__PROJECT_DIR__, f);
let pass = 0, fail = 0;
const ok = (name, cond, extra) => {
  if (cond) { pass++; console.log('PASS ' + name); }
  else { fail++; console.log('FAIL ' + name + ' | ' + String(extra || '').slice(0, 340)); }
};
const near = (a, b, eps) => Math.abs(Number(a) - Number(b)) < (eps || 0.01);
const setRange = (p, key, val) => p.evaluate(([k, v]) => {
  const i = document.querySelector('#controls input[data-key="' + k + '"]');
  i.value = String(v); i.dispatchEvent(new Event('input', { bubbles: true }));
}, [key, val]);
const setSelect = (p, key, val) => p.evaluate(([k, v]) => {
  const s = document.querySelector('#controls select[data-key="' + k + '"]');
  s.value = String(v); s.dispatchEvent(new Event('change', { bubbles: true }));
}, [key, val]);

const read = p => p.evaluate(() => {
  const q = s => [...document.querySelectorAll(s)];
  const g = document.querySelector('#board .link[data-link="pulleyRig"]');
  const chain = document.querySelector('#board [data-pulley-chain]');
  const rope = document.querySelector('#board .link[data-link="pulleyRig"] path.rig-rope');
  const w = document.querySelector('#board .comp[data-type="weight"] rect');
  const d = rope ? rope.getAttribute('d') || '' : '';
  const m = d.match(/L([\d.]+)\s+([\d.]+)\s*$/);
  return {
    lift: Number(g?.dataset.lift || 0), h: Number(g?.dataset.h || 0), s: Number(g?.dataset.s || 0),
    n: Number(g?.dataset.n || 0),
    shifts: (g?.dataset.shifts || '').split(',').filter(Boolean).map(Number),
    rots: (g?.dataset.rotations || '').split(',').filter(Boolean).map(Number),
    formula: g?.dataset.etaFormula || '',
    chainTexts: q('#board [data-pulley-chain] text').map(t => t.textContent),
    chainW1: Number(chain?.dataset.wuseful || 0), chainW2: Number(chain?.dataset.wtotal || 0),
    chainEta: Number(chain?.dataset.eta || 0), chainH: Number(chain?.dataset.h || 0),
    chainS: Number(chain?.dataset.s || 0), chainN: Number(chain?.dataset.n || 0),
    cardX: Number(chain?.querySelector('rect')?.getAttribute('x') || 0),
    cardScaleOverlap: (() => {
      const c = chain?.querySelector('rect')?.getBoundingClientRect();
      const s = document.querySelector('#board .comp[data-type="springScale"]')?.getBoundingClientRect();
      if (!c || !s) return -1;
      const w = Math.min(c.right, s.right) - Math.max(c.left, s.left);
      const h = Math.min(c.bottom, s.bottom) - Math.max(c.top, s.top);
      return Math.round(Math.max(0, w) * Math.max(0, h));
    })(),
    wheelRots: q('#board [data-wheel]').map(x => Number(x.dataset.wheelRot)),
    wheelShifts: q('#board [data-wheel]').map(x => Number(x.dataset.segShift)),
    segments: document.querySelector('#board [data-rope-segments]')?.textContent || '',
    hang: (() => { const l = document.querySelector('#board line[data-hang="1"]');
      const c = document.querySelector('#board .comp[data-type="weight"] circle');
      return l && c ? { x2: +l.getAttribute('x2'), y2: +l.getAttribute('y2'),
        cx: +c.getAttribute('cx'), cy: +c.getAttribute('cy') } : null; })(),
    pattern: !!document.querySelector('#board path.rig-rope-pattern'),
    ropeEndY: m ? Number(m[2]) : null,
    weightY: w ? Number(w.getAttribute('y')) : null,
    btn: document.querySelector('#motionBtn')?.textContent || '',
    disp: document.querySelector('#motionBtn')?.style.display || '',
    hint: document.querySelector('#motionHint')?.textContent || '',
    status: document.querySelector('#status')?.textContent || '',
    readout: q('#readout .ro').map(x => x.textContent)
  };
});
const overlaps = p => p.evaluate(() => {
  // 测力计表身标签也要算进来：3 对偶定时卡片与表身、方向文字会挤在一起，
  // 只比卡片与连线文字会漏掉这一类碰撞。
  const ts = [...document.querySelectorAll(
    '#board [data-pulley-chain] text, #board .link[data-link="pulleyRig"] text,'
    + ' #board .comp[data-type="springScale"] text')]
    .filter(t => t.getBoundingClientRect().width > 0);
  const out = [];
  for (let i = 0; i < ts.length; i++) for (let j = i + 1; j < ts.length; j++) {
    const a = ts[i].getBoundingClientRect(), b = ts[j].getBoundingClientRect();
    if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 2
      && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 2)
      out.push(ts[i].textContent + ' ⟷ ' + ts[j].textContent);
  }
  return out;
});
const open = async (b, file, exp) => {
  const p = await b.newPage({ viewport: { width: 1280, height: 1000 } });
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto(url(file));
  await I124(p,'lab'); await p.waitForTimeout(180);
  await p.click('#expTabs [data-exp="' + exp + '"]'); await p.waitForTimeout(220);
  return { p, errs };
};

(async () => {
  const b = await chromium.launch();

  /* ========== 内核纯函数：六档 n 的绳长守恒 ========== */
  {
    const L = E.RIG_LAYOUT, D = E.RIG_DX;
    const rows = [];
    for (const pairs of [1, 2, 3]) for (const n0 of [2, 3]) {
      const arr = [{ id: 'st', type: 'stand', x: L.stand.x, y: L.stand.y }];
      for (let i = 0; i < pairs; i++) {
        arr.push({ id: 'fp' + i, type: 'fixedPulley', x: L.fixedPulley.x + i * D, y: L.fixedPulley.y });
        arr.push({ id: 'mp' + i, type: 'movingPulley', x: L.movingPulley.x + i * D,
          y: L.movingPulley.y, n: i === 0 ? n0 : 2, movingWeight: 1 });
      }
      arr.push({ id: 'w1', type: 'weight', x: L.movingPulley.x + (pairs - 1) * D / 2,
        y: L.weightGroup.y, mass: 1, h: 0.1 });
      const r0 = E.pulleyRigOf(arr), o = E.RIG_SCALE_OFFSET[r0.pull];
      arr.push({ id: 'sc', type: 'springScale', x: r0.free.x + o.dx, y: r0.free.y + o.dy });
      const rig = E.pulleyRigOf(arr), lift = 24;
      const f = E.pulleyRigFrame(rig, lift);
      rows.push({
        n: rig.n, ok: rig.ok, lenSame: near(f.ropeLen0, f.ropeLen, 0.01),
        sOK: near(f.s, rig.n * f.h, 0.0001),
        freeOK: near(Math.abs(f.free.y - rig.free.y), rig.n * lift, 0.01),
        shiftsUp: f.materialShifts.every((v, i, a) => i === 0 || v > a[i - 1]),
        rotsUp: f.rotations.every((v, i, a) => i === 0 || Math.abs(v) > Math.abs(a[i - 1])),
        etaOK: near(f.eta, E.pulleyEfficiency(rig.G, rig.F, rig.n), 0.0001)
      });
    }
    ok('0.1 六档 n=2..7 装置合法、绳长前后相等（绳长守恒不是贴图动画）',
      rows.length === 6 && rows.every(r => r.ok && r.lenSame), JSON.stringify(rows));
    ok('0.2 六档 s=n·h、自由端位移=n·lift、效率仍是 η=G/(nF)',
      rows.every(r => r.sOK && r.freeOK && r.etaOK), JSON.stringify(rows));
    ok('0.3 六档各段绳花纹位移递增、各轮转角依次变大',
      rows.every(r => r.shiftsUp && r.rotsUp), JSON.stringify(rows));
    const cap = E.pulleyMaxLift(7, 'up');
    const st = E.pulleyStep({ lift: 0 }, { duration: 4, n: 2, pull: 'down' }, 1);
    const end = E.pulleyStep({ lift: 16.9 }, { duration: 4, n: 7, pull: 'up' }, 2);
    ok('0.4 逐帧推进匀速、所有段数共用同一上限：1 秒走 4.25px，n=7 也不越界',
      near(st.lift, 4.25, 0.01) && near(cap, E.PULLEY_VIEW.maxLiftPx, 0.001)
      && end.lift <= cap + 0.001 && end.phase === 'done', JSON.stringify({ st, end, cap }));
  }

  /* ========== ① 旧题 + ② 新题：真的动起来，三帧连续 ========== */
  {
    const { p, errs } = await open(b, '力学实验台.html', 'pulley');
    const idle = await read(p);
    ok('1.1 旧题：静止帧仍是 1 对偶定 n=2、F=5.5N、η=0.909，没有改坏旧读数',
      idle.n === 2 && idle.readout.join('|').includes('5.5')
      && idle.readout.join('|').includes('0.909') && idle.lift === 0,
      JSON.stringify({ n: idle.n, readout: idle.readout }));
    ok('1.2 静止时运动按钮在、读数卡片已在但不自己动',
      idle.btn.includes('开始实验') && idle.disp !== 'none' && idle.h === 0 && idle.s === 0,
      JSON.stringify({ btn: idle.btn, h: idle.h, s: idle.s }));
    ok('1.3 运动帧也保留教材关系「2 段绳 · s=2h」，吊线端点精确落在钩码圆环',
      idle.segments.includes('2 段绳') && idle.segments.includes('s=2h')
      && idle.hang && near(idle.hang.x2, idle.hang.cx, 0.01)
      && near(idle.hang.y2, idle.hang.cy, 0.01),
      JSON.stringify({ seg: idle.segments, hang: idle.hang }));

    await p.click('#motionBtn');
    const frames = [], ovs = [];
    for (let i = 0; i < 3; i++) {
      await p.waitForTimeout(520);
      frames.push(await read(p)); ovs.push(await overlaps(p));
    }
    ok('2.1 三帧：物体升高逐帧变大、钩码 y 逐帧变小（真的在动，不是一张图）',
      frames.every((f, i) => f.lift > (i ? frames[i - 1].lift : 0))
      && frames.every((f, i) => f.weightY < (i ? frames[i - 1].weightY : idle.weightY)),
      JSON.stringify(frames.map(f => ({ lift: f.lift, y: f.weightY }))));
    ok('2.2 三帧：绳自由端走 n 倍——末段 y 增量 = n·lift',
      frames.every(f => near(f.ropeEndY - idle.ropeEndY, f.n * f.lift, 0.6)),
      JSON.stringify(frames.map(f => ({ d: f.ropeEndY - idle.ropeEndY, want: f.n * f.lift }))));
    ok('2.3 三帧：s=n·h、卡片与连线读同一份数、五步公式同源',
      frames.every(f => near(f.s, f.n * f.h, 0.02) && near(f.chainH, f.h, 0.01)
        && near(f.chainS, f.s, 0.01) && near(f.chainW1, 10 * f.h / 100, 0.002)
        && near(f.chainW2, 5.5 * f.s / 100, 0.002)),
      JSON.stringify(frames.map(f => ({ h: f.h, s: f.s, w1: f.chainW1, w2: f.chainW2 }))));
    ok('2.4 三帧：轮转角两两不同、各段绳花纹位移递增',
      frames.every(f => f.rots.length === 2 && Math.abs(f.rots[0]) !== Math.abs(f.rots[1])
        && f.shifts[1] > f.shifts[0] && f.wheelRots.length === 2 && f.pattern),
      JSON.stringify(frames.map(f => ({ rots: f.rots, shifts: f.shifts }))));
    ok('2.5 三帧：η 坚持教材实测口径 G/(nF)，不是理论值 G/(G+G动)',
      frames.every(f => f.formula === 'G/(nF)' && near(f.chainEta, 10 / (f.n * 5.5), 0.0001)
        && f.chainTexts.some(t => t.includes('教材实验口径'))
        && f.chainTexts.some(t => t.includes('F 未计摩擦'))),
      JSON.stringify(frames[2].chainTexts));
    ok('2.6 三帧：新增文字两两不相交（卡片 8 行 + 尺寸线 + 固定端标签 + 绳段标签）',
      ovs.length === 3 && ovs.every(x => x.length === 0), JSON.stringify(ovs));
    ok('2.7 三帧：教材关系标签不消失，吊线端点跟着钩码一起升且不脱环',
      frames.every(f => f.segments.includes('2 段绳') && f.segments.includes('s=2h')
        && f.hang && near(f.hang.y2, f.hang.cy, 0.01)),
      JSON.stringify(frames.map(f => ({ seg: f.segments, hang: f.hang }))));

    /* 加减滑轮：三档各一次，位置不许回起点 */
    const change = [];
    for (const pairs of [2, 3, 1]) {
      const before = await read(p);
      await setRange(p, 'pairs', pairs); await p.waitForTimeout(260);
      const after = await read(p);
      const ov = await overlaps(p);
      // 3 对偶定自由端最靠右：公式卡要自动挪到左侧，且不能压住表身。
      change.push({ pairs, n0: before.n, n1: after.n, l0: before.lift, l1: after.lift,
        ov: ov.length, cs: after.cardScaleOverlap, cardX: after.cardX });
    }
    ok('2.8 三档加减滑轮：n 跟着变、lift 不回 0、文字不相交、卡片不压表身',
      change.length === 3 && change[0].n1 === 4 && change[1].n1 === 6
      && change.every(c => c.l1 > 0 && c.l1 >= c.l0 - 0.01 && c.ov === 0 && c.cs === 0)
      && change[0].cardX === 700 && change[1].cardX === 20 && change[2].cardX === 700,
      JSON.stringify(change));
    const lastChange = await read(p);
    ok('2.9 加减滑轮后绳子仍是一条连续路径、轮数跟着变',
      lastChange.pattern && lastChange.wheelRots.length === lastChange.n,
      JSON.stringify({ wheels: lastChange.wheelRots, n: lastChange.n }));

    /* 改绕法：偶定 → 奇动 */
    await setRange(p, 'pairs', 2);
    await setRange(p, 'n', 3); await p.waitForTimeout(300);
    const odd = await read(p);
    const oddOv = await overlaps(p);
    ok('2.10 改绕法 n=3 后变 5 段、自由端向上、s=5h 仍成立、固定端标签不压住 s 尺寸线',
      odd.n === 5 && odd.hint.includes('加减滑轮') && near(odd.s, 5 * odd.h, 0.02)
      && oddOv.length === 0,
      JSON.stringify({ n: odd.n, h: odd.h, s: odd.s, ov: oddOv }));

    /* 切页回来不算重新做实验（三次） */
    const back = [];
    for (let i = 0; i < 3; i++) {
      const before = await read(p);
      await I124(p,'build'); await p.waitForTimeout(160);
      await I124(p,'lab'); await p.waitForTimeout(260);
      const after = await read(p);
      back.push({ l0: before.lift, l1: after.lift });
    }
    ok('2.11 三次切页回来：高度不瞬移回起点',
      back.length === 3 && back.every(x => x.l1 >= x.l0 - 0.01), JSON.stringify(back));

    /* 反例：单装置不启动（「再做一次」用独立干净页验，避免前面多次改参数重置计时） */
    await setSelect(p, 'rig', 'fixed'); await p.waitForTimeout(250);
    const fx = await read(p);
    ok('3.2 反例：切到定滑轮单装置，运动按钮收起、不误启动动画',
      fx.disp === 'none' && fx.lift === 0, JSON.stringify({ disp: fx.disp, lift: fx.lift }));
    await setSelect(p, 'rig', 'moving'); await p.waitForTimeout(250);
    const mv = await read(p);
    ok('3.3 反例：动滑轮单装置同样不启动动画',
      mv.disp === 'none' && mv.lift === 0, JSON.stringify({ disp: mv.disp, lift: mv.lift }));
    ok('3.4 全程无脚本错误', errs.length === 0, errs.join(' | '));
    await p.close();
  }

  /* ========== ② 迁移：主题单文件与自由搭建页原有文字不退化 ========== */
  {
    const { p, errs } = await open(b, '力学-简单机械.html', 'pulley');
    const a = await read(p);
    await p.click('#motionBtn'); await p.waitForTimeout(900);
    const c = await read(p);
    ok('2.12 主题单文件《力学-简单机械》里动画同样生效',
      a.lift === 0 && c.lift > 0 && near(c.s, c.n * c.h, 0.02),
      JSON.stringify({ a: a.lift, c: c.lift, s: c.s, h: c.h }));
    ok('3.5 主题单文件无脚本错误', errs.length === 0, errs.join(' | '));
    await p.close();
  }
  {
    const { p, errs } = await open(b, '力学实验台.html', 'buoyancy');
    const before = await read(p);
    ok('2.13 旧题：浮力实验没被滑轮改动带坏（运动按钮与读数区仍在）',
      before.btn.includes('开始实验') && before.disp !== 'none',
      JSON.stringify({ btn: before.btn }));
    ok('3.6 浮力页无脚本错误', errs.length === 0, errs.join(' | '));
    await p.close();
  }

  /* ③ 反例：干净一轮到顶后，「再做一次」才回起点 */
  {
    const { p, errs } = await open(b, '力学实验台.html', 'pulley');
    await p.click('#motionBtn');
    await p.waitForFunction(
      () => document.querySelector('#motionBtn')?.textContent.includes('再做一次'),
      { timeout: 9000 }).catch(() => {});
    const done = await read(p);
    await p.click('#motionBtn'); await p.waitForTimeout(140);
    const replay = await read(p);
    ok('3.1 反例：干净一轮到顶后按钮变「再做一次」，点它才回起点',
      done.btn.includes('再做一次') && replay.lift < 3 && replay.lift < done.lift,
      JSON.stringify({ done: done.lift, btn: done.btn, replay: replay.lift }));
    ok('3.7 重放页无脚本错误', errs.length === 0, errs.join(' | '));
    await p.close();
  }

  console.log(`\n=== ${pass} PASS / ${fail} FAIL ===`);
  await b.close();
  process.exit(fail ? 1 : 0);
})();
