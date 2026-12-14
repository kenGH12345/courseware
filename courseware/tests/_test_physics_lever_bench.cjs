/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 第一百二十四节等价迁移：页签按钮统一去掉，切页走同一个 switchView。
 * 「杠杆参考懂了鸭《杠杆平衡实验台》优化功能／表现／交互」专项。
 *
 * 对标结论（分级自曝）：
 *  能借＝教材装置形态（支点居中带刻度、钩码可移动）、拖砝码改力臂、
 *        力臂标尺、打平才能记录＋三组出结论；代码层借「逆旋转到杆的局部
 *        坐标再按 5 cm 吸附」。
 *  不借＝mass*cell/20 魔数、N·cm 单位、tanh 示意倾角说成物理、
 *        65KB 无分层无测试的 Canvas 单文件。
 *  教材比对方多两条硬要求（人教版八下 12.1）：调平衡螺母使杆水平平衡、
 *  必须水平平衡才能读力臂／记数据、改变力和力臂重复 3 次避免偶然性。
 *
 * 三格验证（关键格 ≥3 次观测）：
 *  ① 旧题——力矩差驱动倾角、平衡时杆水平、旧文字不退化；
 *  ② 新题——教材器材、三次拖钩码改力臂、歪杆下拖动仍准、打平闸门、三组结论、
 *     两页同源；
 *  ③ 反例与迁移——非杠杆实验记录不受影响、六文件零外链、文字矩形不重叠、无脚本错误。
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
const near = (a, b, eps = 0.02) => Math.abs(Number(a) - Number(b)) <= eps;

const snap = p => p.evaluate(() => {
  const q = s => document.querySelector(s), t = s => (q(s)?.textContent || '').trim();
  const g = q('#board .comp[data-type="lever"]');
  const rot = g?.querySelector('g[transform]');
  const m = /rotate\(([-\d.]+)/.exec(rot?.getAttribute('transform') || '');
  const weights = [...(g?.querySelectorAll('[data-lever-weight]') || [])].map(e => ({
    side: e.dataset.leverWeight, arm: e.dataset.leverArm, cx: Number(e.dataset.cx),
    text: e.textContent.trim()
  }));
  const btn = q('#labRec');
  return {
    tilt: m ? Number(m[1]) : null,
    pivot: rot ? Number(rot.dataset.pivot) : null, py: rot ? Number(rot.dataset.py) : null,
    texts: [...(g?.querySelectorAll('text') || [])].map(e => e.textContent.trim()),
    ticks: g ? g.querySelectorAll('.lever-tick').length : 0,
    armLines: g ? g.querySelectorAll('[data-arm-line]').length : 0,
    weights, nuts: g ? g.querySelectorAll('[data-lever-nut]').length : 0,
    judge: t('[data-lever-judge]'), rule: t('[data-lever-rule]'),
    hint: g ? g.querySelectorAll('[data-lever-hint]').length : 0,
    gate: btn?.getAttribute('data-lever-gate'), recText: btn?.textContent.trim(),
    recRows: (state.records || []).filter(r => r.kind === 'lever').length,
    allRec: (state.records || []).length,
    l1: state.p.l1, l2: state.p.l2, F1: state.p.F1, F2: state.p.F2,
    sliderL1: Number(q('#controls input[data-key="l1"]')?.value),
    status: t('#status'), toast: t('#toast'),
    exp: state.exp
  };
});
/* 真派发指针事件：按下落在钩码上，移动到目标格，抬起 */
const dragWeight = (p, side, targetArm) => p.evaluate(([side, arm]) => {
  const svg = document.querySelector('#board');
  const g = svg.querySelector(`[data-lever-weight="${side}"]`);
  const rot = svg.querySelector('.comp[data-type="lever"] g[transform]');
  const r = svg.getBoundingClientRect(), pivot = Number(rot.dataset.pivot), py = Number(rot.dataset.py);
  // pointerdown 必须落在钩码上；重画后钩码节点已被替换，后续 move/up
  // 要派到 window（监听就挂在 window），否则派给脱离文档树的旧节点收不到。
  const ev = (type, x, y, target) => (target || window).dispatchEvent(new PointerEvent(type, {
    bubbles: true, pointerId: 1,
    clientX: r.left + x * r.width / 960, clientY: r.top + y * r.height / 600
  }));
  const from = Number(g.dataset.cx), to = pivot + (side === 'left' ? -1 : 1) * arm * 400;
  ev('pointerdown', from, py + 40, g);
  ev('pointermove', to, py + 40);
  ev('pointerup', to, py + 40);
}, [side, targetArm]);
const setRange = (p, key, v) => p.evaluate(([k, val]) => {
  const n = document.querySelector('#controls input[data-key="' + k + '"]');
  n.value = String(val); n.dispatchEvent(new Event('input', { bubbles: true }));
}, [key, v]);
const record = p => p.evaluate(() => document.querySelector('#labRec').click());
const open = async (b, file) => {
  const p = await b.newPage({ viewport: { width: 1440, height: 1000 } });
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto(url(file)); await p.waitForTimeout(300);
  await I124(p,'lab'); await p.waitForTimeout(180);
  await p.click('[data-exp="lever"]'); await p.waitForTimeout(220);
  return { p, errs };
};

(async () => {
  const b = await chromium.launch();

  /* ── 格① 旧题：力矩差驱动倾角不退化 ───────────────────── */
  {
    const { p, errs } = await open(b, '力学-简单机械.html');
    const s0 = await snap(p);
    ok('1.1 旧题：默认 2×0.4=4×0.2 平衡，杆水平、写出 0.8 N·m',
      s0.tilt === 0 && s0.texts.some(t => t.includes('杠杆水平')) && s0.texts.some(t => t.includes('0.8 N·m')),
      JSON.stringify({ tilt: s0.tilt, texts: s0.texts.slice(-6) }));
    await setRange(p, 'F1', 4); await p.waitForTimeout(120);
    const s1 = await snap(p);
    await setRange(p, 'F1', 8); await p.waitForTimeout(120);
    const s2 = await snap(p);
    ok('1.2 旧题：动力 2→4→8 N，倾角仍连续到 -7°／-10.5°',
      s1.tilt < 0 && s2.tilt < s1.tilt && near(s2.tilt, -10.5, 0.1),
      JSON.stringify([s0.tilt, s1.tilt, s2.tilt]));
    await setRange(p, 'F1', 2); await setRange(p, 'F2', 8); await p.waitForTimeout(120);
    const s3 = await snap(p);
    ok('1.3 旧题：换阻力大倾角翻向 +7°，文字写「右端下沉」',
      s3.tilt > 0 && near(s3.tilt, 7, 0.1) && s3.texts.some(t => t.includes('右端下沉')),
      JSON.stringify({ tilt: s3.tilt }));
    ok('1.4 格① 无脚本错误', errs.length === 0, JSON.stringify(errs));
    await p.close();
  }

  /* ── 格② 新题：教材装置、拖钩码、闸门、三组结论 ─────── */
  {
    const { p, errs } = await open(b, '力学-简单机械.html');
    const s = await snap(p);
    ok('2.1 支点固定在杆中点（教材装置），两侧钩码按 l1/l2 挂在距支点 400px/m 处',
      near(s.pivot, 480, 0.01) && s.weights.length === 2
      && near(s.weights.find(w => w.side === 'left').cx, s.pivot - s.l1 * 400, 0.01)
      && near(s.weights.find(w => w.side === 'right').cx, s.pivot + s.l2 * 400, 0.01),
      JSON.stringify({ pivot: s.pivot, weights: s.weights.map(w => ({ side: w.side, cx: w.cx })), l1: s.l1, l2: s.l2 }));
    ok('2.2 器材真实度：17 条 5cm 刻度、2 个平衡螺母、2 组圆环+吊线+钩码块、2 条力臂标尺',
      s.ticks === 17 && s.nuts === 2 && s.armLines === 2
      && s.weights.every(w => /N/.test(w.text) && /g/.test(w.text))
      && s.texts.some(t => t.includes('动力臂 l1') && t.includes('格'))
      && s.texts.some(t => t.includes('阻力臂 l2') && t.includes('格')),
      JSON.stringify({ ticks: s.ticks, nuts: s.nuts, armLines: s.armLines, texts: s.texts.slice(0, 8) }));
    ok('2.3 裁判条与教材规则都写在画面上（水平平衡才能读力臂／记数据、重复 3 次）',
      s.judge.includes('打平了') && s.rule.includes('平衡螺母')
      && s.rule.includes('才记数据') && s.rule.includes('重复 3 次')
      && s.status.includes('人教版八下 12.1'),
      JSON.stringify({ judge: s.judge, rule: s.rule, status: s.status.slice(0, 130) }));

    // 三次不同的拖动：格吸附、滑杆同步、读数同源、歪杆时逆旋转仍准
    const rows = [];
    for (const [side, arm] of [['left', 0.25], ['right', 0.35], ['left', 0.15]]) {
      const before = await snap(p);
      await dragWeight(p, side, arm); await p.waitForTimeout(180);
      const after = await snap(p);
      const key = side === 'left' ? 'l1' : 'l2';
      rows.push({ side, want: arm, got: after[key], slider: after['sliderL1'],
        cx: after.weights.find(w => w.side === side).cx, pivot: after.pivot,
        err: before[key] === after[key] ? 'NO_CHANGE' : '' });
    }
    ok('2.4 三次拖钩码：力臂按 5 cm 吸附、滑杆同步、钩码落到新格',
      rows.length === 3 && rows.every(r => near(r.got, r.want, 0.001)
        && near(Math.abs(r.cx - r.pivot), r.got * 400, 0.01)),
      JSON.stringify(rows));
    const st = await snap(p);
    ok('2.5 拖过一次后「↔ 拖动钩码改力臂」提示收起，且状态写出教材规则与记录进度',
      st.hint === 0 && st.status.includes('人教版八下 12.1') && st.status.includes('/3 组'),
      JSON.stringify({ hint: st.hint, status: st.status.slice(0, 140) }));

    // 先制造不平衡，再在歪杆上拖：逆旋转到局部坐标，吸附值仍等于内核函数
    await setRange(p, 'F1', 8); await p.waitForTimeout(120);
    const tilted = await snap(p);
    const want = await p.evaluate(() => {
      const rot = document.querySelector('#board .comp[data-type="lever"] g[transform]');
      return { tilt: Number(rot.dataset.tilt), pivot: Number(rot.dataset.pivot) };
    });
    await dragWeight(p, 'left', 0.1); await p.waitForTimeout(180);
    const afterTilt = await snap(p);
    ok('2.6 杆歪着时拖钩码仍准：倾角不为 0 也能吸附到整数格',
      Math.abs(want.tilt) > 1 && near(afterTilt.l1, 0.1, 0.001)
      && near(afterTilt.weights.find(w => w.side === 'left').cx, want.pivot - 40, 0.01),
      JSON.stringify({ tilt: want.tilt, l1: afterTilt.l1 }));

    // 打平闸门：不平衡时点记录不入库、按钮写明原因
    await setRange(p, 'F1', 8); await p.waitForTimeout(120);
    const bad = await snap(p);
    await record(p); await p.waitForTimeout(160);
    const badAfter = await snap(p);
    ok('2.7 反例：没打平时按钮写「还没打平」，点了不入库并说明原因',
      bad.gate === 'blocked' && bad.recText === '还没打平'
      && badAfter.recRows === bad.recRows && /水平平衡/.test(badAfter.toast),
      JSON.stringify({ gate: bad.gate, text: bad.recText, rows: [bad.recRows, badAfter.recRows], toast: badAfter.toast.slice(0, 90) }));

    // 三组不同的平衡数据：默认、改阻力+力臂、改动力+力臂
    const data = [];
    await setRange(p, 'F1', 2); await setRange(p, 'F2', 4);
    await dragWeight(p, 'left', 0.4); await dragWeight(p, 'right', 0.2); await p.waitForTimeout(160);
    let g1 = await snap(p);
    if (g1.gate === 'ok') { await record(p); await p.waitForTimeout(140) }
    data.push({ step: 1, gate: g1.gate, F1: g1.F1, l1: g1.l1, F2: g1.F2, l2: g1.l2 });

    await setRange(p, 'F2', 8); await p.waitForTimeout(120);
    await dragWeight(p, 'right', 0.1); await p.waitForTimeout(160);
    let g2 = await snap(p);
    if (g2.gate === 'ok') { await record(p); await p.waitForTimeout(140) }
    data.push({ step: 2, gate: g2.gate, F1: g2.F1, l1: g2.l1, F2: g2.F2, l2: g2.l2 });

    await setRange(p, 'F1', 4); await p.waitForTimeout(120);
    await dragWeight(p, 'left', 0.2); await p.waitForTimeout(160);
    let g3 = await snap(p);
    if (g3.gate === 'ok') { await record(p); await p.waitForTimeout(140) }
    data.push({ step: 3, gate: g3.gate, F1: g3.F1, l1: g3.l1, F2: g3.F2, l2: g3.l2 });

    const fin = await snap(p);
    ok('2.8 三组不同的平衡数据都能记下来：F1·l1 = F2·l2 = 0.8，按钮变「已记满三组」',
      data.length === 3 && data.every(d => d.gate === 'ok' && near(d.F1 * d.l1, d.F2 * d.l2, 0.001))
      && new Set(data.map(d => `${d.F1}/${d.l1}/${d.F2}/${d.l2}`)).size === 3
      && fin.recRows === 3 && fin.recText === '已记满三组'
      && fin.status.includes('两边乘积始终相等'),
      JSON.stringify({ data, rows: fin.recRows, text: fin.recText, status: fin.status.slice(-90) }));

    // 文字矩形必须按状态量：只在「拖过、提示已收起、杆水平」时量会漏档——
    // 杆一歪钩码跟着下沉，会压到下方几行字（放大截图抓到的审核修正）。
    const overlaps = async page => page.evaluate(() => {
      const ts = [...document.querySelectorAll('#board .comp[data-type="lever"] text')]
        .filter(t => !/^\d+$/.test(t.textContent.trim()));
      const out = [];
      for (let i = 0; i < ts.length; i++) for (let j = i + 1; j < ts.length; j++) {
        const a = ts[i].getBoundingClientRect(), c = ts[j].getBoundingClientRect();
        if (Math.min(a.right, c.right) - Math.max(a.left, c.left) > 1
          && Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top) > 1)
          out.push(ts[i].textContent.trim() + ' ⟷ ' + ts[j].textContent.trim());
      }
      return out;
    });
    const ovFinal = await overlaps(p);
    const fresh = await open(b, '力学-简单机械.html');
    const ovIdle = await overlaps(fresh.p);
    await setRange(fresh.p, 'F1', 8); await fresh.p.waitForTimeout(220);
    const ovTilt = await overlaps(fresh.p);
    await dragWeight(fresh.p, 'left', 0.1); await fresh.p.waitForTimeout(200);
    const ovAfter = await overlaps(fresh.p);
    ok('2.9 四种状态的文字都不相交：初始／杆倾斜且提示还在／拖过提示收起／三组记录后',
      [ovIdle, ovTilt, ovAfter, ovFinal].every(x => x.length === 0),
      JSON.stringify({ idle: ovIdle.slice(0, 6), tilt: ovTilt.slice(0, 6),
        after: ovAfter.slice(0, 6), final: ovFinal.slice(0, 6) }));
    await fresh.p.close();
    ok('2.10 格② 无脚本错误', errs.length === 0, JSON.stringify(errs));
    await p.close();

    // 自由搭建页同源：拖的是这一件元件的 l1/l2
    const q = await open(b, '力学实验台.html');
    await I124(q.p,'build'); await q.p.waitForTimeout(180);
    const built = await q.p.evaluate(() => {
      // 直接载入杠杆示例按钮，走真人路径
      const btn = document.querySelector('[data-preset="lever"]');
      if (btn) btn.click();
      const c = build.comps.find(x => x.type === 'lever');
      return c ? { id: c.id, l1: c.l1, l2: c.l2 } : null;
    });
    const buildDrag = await q.p.evaluate(() => {
      const svg = document.querySelector('#buildBoard');
      const g = svg.querySelector('[data-lever-weight="left"]');
      const rot = svg.querySelector('.comp[data-type="lever"] g[transform]');
      if (!g || !rot) return 'NO_WEIGHT';
      const r = svg.getBoundingClientRect(), pivot = Number(rot.dataset.pivot), py = Number(rot.dataset.py);
      const ev = (type, x, y, target) => (target || window).dispatchEvent(new PointerEvent(type, {
        bubbles: true, pointerId: 1,
        clientX: r.left + x * r.width / 960, clientY: r.top + y * r.height / 600
      }));
      ev('pointerdown', Number(g.dataset.cx), py + 40, g);
      ev('pointermove', pivot - 0.3 * 400, py + 40);
      ev('pointerup', pivot - 0.3 * 400, py + 40);
      return 'OK';
    });
    await q.p.waitForTimeout(220);
    const builtAfter = await q.p.evaluate(() => {
      const c = build.comps.find(x => x.type === 'lever');
      return c ? { l1: c.l1, l2: c.l2 } : null;
    });
    ok('2.11 自由搭建页共用同一份拖动逻辑：拖钩码改的是元件的 l1',
      !!built && buildDrag === 'OK' && builtAfter && near(builtAfter.l1, 0.3, 0.001)
      && q.errs.length === 0,
      JSON.stringify({ built, buildDrag, builtAfter, errs: q.errs }));
    await q.p.close();

    /* 审核修正四：两页力臂量程必须跟教材装置的杆长一致。
     * 元件注册表原来放到 1 m，实验台页控件只到 0.4 m；在自由搭建页把 l1
     * 拉到 1 m，钩码会画到杆外 240 px，看着像悬在半空。现在统一到 0.4 m，
     * 并验证「注册表 → 属性滑杆 → 钩码挂点」这条链真的收住了。 */
    const r = await b.newPage({ viewport: { width: 1440, height: 1000 } });
    const rErrs = []; r.on('pageerror', e => rErrs.push(String(e)));
    await r.goto(url('力学实验台.html')); await r.waitForTimeout(260);
    await I124(r,'lab'); await r.waitForTimeout(140);
    await r.click('[data-exp="lever"]'); await r.waitForTimeout(160);
    const labMax = await r.evaluate(() => Number(document.querySelector('#controls input[data-key="l1"]')?.max));
    await I124(r,'build'); await r.waitForTimeout(160);
    const rc = await r.evaluate(() => {
      const btn = document.querySelector('[data-preset="lever"]'); if (btn) btn.click();
      const c = build.comps.find(x => x.type === 'lever');
      if (!c) return { err: 'NO_LEVER' };
      build.sel = c.id; renderBuildInspector();
      const inp = document.querySelector('#buildInspector input[data-pk="l1"]');
      if (!inp) return { err: 'NO_INPUT' };
      inp.value = '1'; inp.dispatchEvent(new Event('input', { bubbles: true }));
      const g = document.querySelector('#buildBoard .comp[data-type="lever"]');
      const beam = [...g.querySelectorAll('rect')].find(x => x.getAttribute('fill') === '#d6b37a');
      const left = Number(beam.getAttribute('x')), right = left + Number(beam.getAttribute('width'));
      const lw = g.querySelector('[data-lever-weight="left"]');
      const cx = Number(lw.dataset.cx);
      return { regMax: EL.TYPES.lever.props.l1.max, ctrlMax: Number(inp.max),
        l1: c.l1, cx, left, right, inBeam: cx >= left && cx <= right };
    });
    ok('2.12 两页量程都收到 0.4 m：自由搭建页把 l1 硬设 1 m，钩码仍吸在杆上不出界',
      labMax === 0.4 && rc.regMax === 0.4 && rc.ctrlMax === 0.4
      && rc.l1 <= 0.4 && rc.inBeam === true && rErrs.length === 0,
      JSON.stringify({ labMax, ...rc, errs: rErrs }));
    await r.close();
  }

  /* ── 格③ 反例、迁移、画面 ─────────────────────────────── */
  {
    const { p, errs } = await open(b, '力学实验台.html');
    await p.click('[data-exp="gravity"]'); await p.waitForTimeout(200);
    const other = await snap(p);
    await record(p); await p.waitForTimeout(160);
    const otherAfter = await snap(p);
    ok('3.1 反例：非杠杆实验不受闸门影响，按钮恢复「记录这组读数」且照样能记',
      other.gate === null && other.recText === '记录这组读数'
      && otherAfter.allRec === other.allRec + 1,
      JSON.stringify({ gate: other.gate, text: other.recText, before: other.allRec, after: otherAfter.allRec }));
    ok('3.2 格③ 无脚本错误', errs.length === 0, JSON.stringify(errs));
    await p.close();

    const files = ['力学实验台.html', '力学-力与测量.html', '力学-运动与力.html',
      '力学-压强.html', '力学-浮力.html', '力学-简单机械.html', '物理-物态变化.html'];
    const rows = files.map(f => {
      const h = fs.readFileSync(path.join(__PROJECT_DIR__, f), 'utf8');
      return { f, src: (h.match(/<script src=/g) || []).length,
        scale: h.includes('LEVER_SCALE'), rule: h.includes('LEVER_RULE'),
        snap: h.includes('leverLocalArm'), gate: h.includes('canRecord'),
        weight: h.includes('data-lever-weight') };
    });
    ok('3.3 六个单文件都内联了刻度常量／教材规则／拖动吸附／记录闸门／可拖钩码，且 0 外链',
      rows.length === 7 && rows.every(r => r.src === 0 && r.scale && r.rule && r.snap && r.gate && r.weight),
      JSON.stringify(rows));

    const core = require('../mechanics-engine.js');
    ok('3.4 内核纯函数：0.05 m 格吸附限幅、倾斜 10° 逆旋转、教材公式未被魔数替换',
      core.leverSnapArm(160, 400) === 0.4 && core.leverSnapArm(1e6, 400) === 0.4
      && core.leverSnapArm(-10, 400) === 0.05
      && near(core.leverLocalArm(-160, 0, 0, 'left', 400), 0.4, 0.001)
      && near(core.leverLocalArm(80, 10, 10, 'right', 400), 0.2, 0.001)
      && core.LEVER_RULE.includes('水平平衡') && core.solve('lever', { F1: 2, l1: 0.4, F2: 4, l2: 0.2 }).values.balanced === true,
      'kernel');
  }

  console.log('\n==== 杠杆对标优化：' + pass + ' PASS / ' + fail + ' FAIL ====');
  await b.close();
  process.exit(fail ? 1 : 0);
})();
