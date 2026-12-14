/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 第一百二十四节等价迁移：页签按钮统一去掉，切页走同一个 switchView。
 * 「覆杯纸片方向 / 拿走纸片水不该落到地面」「连通器放低左杯接口不能脱开」专项
 * —— ken哥 2026-12-03 两张截图。
 *
 * 改前实证（_diag_paper_link.cjs）：
 *  ① 覆杯翻转后纸片屏幕矩形 591–599、水 599–785：纸片贴在杯底、翻转后跑到水
 *     上方，杯口朝下却没有东西托着；水洼 875–891 而桌面 849–867，水穿过桌面
 *     「落到地面」，中间没有下落过程。
 *  ② 连通器 lift=-30 时左杯底 460，U 管却固定 `M330 454 L330 460 … L630 424`，
 *     横管钉死 baseY+30、只有左端起点跟着 lb，管口在杯底折回来像没接上；
 *     lift=-40 时更倒着走（464→460）。静止帧改滑杆画面压根不动（frameOf 不认 lift）。
 *
 * 教材依据：人教版八下 9.3 覆杯（纸片盖杯口、装满水排出空气、倒置杯口朝下、
 * 纸片在下托住水；漏气后水在重力作用下流出）；9.2 连通器（点名「保持一个管筒
 * 不动，使另一个升高或下降」，两容器底部要连接紧密、不能漏水）。
 *
 * 三格验证：① 旧题（两页四档方向、Δh、覆杯状态机、六文件同源不退化）；
 * ② 新题（覆杯三态真屏幕矩形、连通器七档接口几何）；③ 反例（纸片不在水上方、
 * 水洼不穿桌面、准备阶段不画大气压箭头、无旧写法残留、0 页面错误）。
 */
const { chromium } = require('playwright');
const I124=require('./_test_i124_bridge.cjs');
const fs = require('fs');
const path = require('path');
const E = require('../mechanics-engine.js');
const EL = require('../mechanics-elements.js');
const url = f => 'file://' + path.join(__PROJECT_DIR__, f);
let pass = 0, fail = 0;
const ok = (name, cond, extra) => {
  if (cond) { pass++; console.log('PASS ' + name); }
  else { fail++; console.log('FAIL ' + name + ' | ' + String(extra || '').slice(0, 500)); }
};
const nums = s => (String(s).match(/-?\d+(?:\.\d+)?/g) || []).map(Number);
const attr = (svg, key) => {
  const m = String(svg).match(new RegExp(key + '="([^"]+)"'));
  return m ? m[1] : null;
};
const paperSVG = (P, lift) => EL.paint({ id: 'p', type: 'waterRig', x: 480, y: 280,
  scene: lift === undefined ? 'paper' : 'linked', lift: lift || 0,
  volL: 0.72, volR: 0.16, paperOn: (P.paperOn === false ? 'off' : 'on') },
  { scene: lift === undefined ? 'paper' : 'linked',
    st: Object.assign(E.waterInit({ scene: 'paper' }), { paper: P }) });
const linkedSVG = lift => EL.paint({ id: 'w', type: 'waterRig', x: 480, y: 280,
  scene: 'linked', lift, volL: 0.72, volR: 0.16, paperOn: 'on' },
  { scene: 'linked', st: Object.assign(E.waterInit({ scene: 'linked' }), { lift }) });

/* ============ 1. 内核：一份几何同时喂画法与判据 ============ */
{
  const PV = E.PAPER_VIEW, V = E.WATER_VIEW;
  ok('1.1 覆杯几何：杯口在上、杯底在下，水柱高度＝整个杯腔',
    PV.top === -100 && PV.bottom === 92 && PV.waterH === PV.bottom - PV.top,
    JSON.stringify(PV));
  ok('1.2 教材 9.3 规则写清「纸片盖杯口／倒置杯口朝下／水从杯口流出」',
    /硬纸片盖在「杯口」/.test(E.WATER_SCENE_RULE.paper)
    && /杯口朝下、纸片在下方托住水/.test(E.WATER_SCENE_RULE.paper)
    && /水在重力作用下从杯口流出/.test(E.WATER_SCENE_RULE.paper));
  ok('1.3 教材 9.2 规则写清「升高或下降」与「底部连接紧密，不能漏水」',
    /使另一个升高或下降/.test(E.WATER_SCENE_RULE.linked)
    && /连接紧密、不能漏水/.test(E.WATER_SCENE_RULE.linked));
  const L0 = E.waterLevels(E.waterInit({ scene: 'linked' }));
  ok('1.4 waterLevels 把两个杯底接口与横管高度一起返回',
    ['portL', 'portR', 'humpY', 'humpBottom'].every(k => typeof L0[k] === 'number'),
    JSON.stringify(L0));
  const lifts = [-40, -30, -20, 0, 20, 40, 70];
  const rows = lifts.map(lift => ({ lift, L: E.waterLevels({ volL: 0.72, volR: 0.16, lift }) }));
  ok('1.5 七档升降：两端口各贴各的杯底（左 lb−6、右 baseY−6），右杯接口恒定',
    rows.every(({ lift, L }) => Math.abs(L.portL - (V.baseY - lift - 6)) < 0.01
      && Math.abs(L.portR - (V.baseY - 6)) < 0.01)
    && new Set(rows.map(r => r.L.portR)).size === 1,
    JSON.stringify(rows.map(r => [r.lift, r.L.portL, r.L.portR])));
  ok('1.6 七档升降：横管＝更低的杯底再往下 30，弯底再往下 22',
    rows.every(({ L }) => Math.abs(L.humpY - (Math.max(L.leftBottom, V.baseY) + 30)) < 0.01
      && Math.abs(L.humpBottom - (L.humpY + 22)) < 0.01),
    JSON.stringify(rows.map(r => [r.lift, r.L.humpY, r.L.humpBottom])));
  ok('1.7 七档升降：横管始终低于两个接口，两端都向下走、不许折回',
    rows.every(({ L }) => L.humpY > L.portL + 1 && L.humpY > L.portR + 1),
    JSON.stringify(rows.map(r => [r.lift, r.L.portL, r.L.portR, r.L.humpY])));
  ok('1.8 旧规则不退化：左杯抬高才带着左管口上移，右管口不动',
    Math.abs(rows.find(r => r.lift === 40).L.endL - (L0.endL - 40)) < 0.01
    && rows.find(r => r.lift === 40).L.endR === L0.endR);
  const P0 = { angle: 0, targetAngle: Math.PI, vol: 0.98, paperOn: true, phase: 'flipping', puddle: 0 };
  let st = { paper: Object.assign({}, P0) }; const phases = [];
  for (let i = 0; i < 60; i++) { st = E.paperStep(st, { scene: 'paper' }, 0.016); phases.push(st.paper.phase); }
  ok('1.9 覆杯状态机仍按「翻转→托住」推进，本轮没改公式',
    st.paper.phase === 'held' && Math.abs(st.paper.angle - Math.PI) < 0.01,
    JSON.stringify({ phase: st.paper.phase, angle: st.paper.angle }));
  ok('1.10 拿走纸片后不再「托住」，净向上压强读数仍按教材口径',
    !E.paperHold({ paper: { vol: 0.98, paperOn: false, phase: 'pouring' } }).held
    && E.paperHold({ paper: P0 }).pDown === 960);
}

/* ============ 2. 元件画法：纸片位置、水柱、水洼、U 管接口 ============ */
{
  const PV = E.PAPER_VIEW;
  const base = { angle: 0, targetAngle: 0, vol: 0.98, paperOn: true, phase: 'ready', puddle: 0 };
  const ready = paperSVG(base);
  const readySheet = (String(ready).match(/<rect data-paper-sheet="1"[^>]*y="([-\d.]+)"/) || [])[1];
  const readyWater = (String(ready).match(/<rect data-paper-water="1"[^>]*y="([-\d.]+)"[^>]*height="([-\d.]+)"/) || []);
  ok('2.1 准备阶段：硬纸片盖在杯口 top，不是杯底 bottom',
    Math.abs(Number(readySheet) - (PV.top - 3.5)) < 0.01 && Number(readySheet) < PV.bottom - 100,
    JSON.stringify({ sheet: readySheet, top: PV.top, bottom: PV.bottom }));
  ok('2.2 准备阶段：水从杯口一直填到杯底（装满排出空气，不再留 23px 空段）',
    Math.abs(Number(readyWater[1]) - PV.top) < 0.01
    && Math.abs(Number(readyWater[2]) - 0.98 * PV.waterH) < 0.01,
    JSON.stringify(readyWater));
  ok('2.3 准备阶段没有水柱、没有水洼',
    !ready.includes('data-paper-stream') && !ready.includes('data-paper-puddle'));
  const held = paperSVG(Object.assign({}, base, { angle: Math.PI, phase: 'held' }));
  ok('2.4 倒置：整组旋转 180°，纸片仍贴在杯口那一端（跟着转到下方）',
    /rotate\(180\)/.test(held) && /data-paper-held="1"/.test(held)
    && /<rect data-paper-sheet="1"[^>]*y="-103\.5"/.test(held));
  ok('2.5 倒置后水仍满杯，没有凭空多出水洼',
    /data-paper-water="1"[^>]*height="188\.16"/.test(held)
    && !held.includes('data-paper-puddle'));
  const pouring = paperSVG({ angle: Math.PI, targetAngle: Math.PI, vol: 0.6,
    paperOn: false, phase: 'pouring', puddle: 0.4 });
  ok('2.6 拿走纸片：水柱上端接翻转后的杯口、下端接到桌面顶',
    attr(pouring, 'data-stream-from') === String(280 + PV.cupCenterY - PV.top)
    && attr(pouring, 'data-stream-to') === String(280 + PV.tableTopOffset),
    JSON.stringify({ from: attr(pouring, 'data-stream-from'), to: attr(pouring, 'data-stream-to') }));
  const pud = (String(pouring).match(/<ellipse data-paper-puddle="1"[^>]*cy="([-\d.]+)"[^>]*ry="([-\d.]+)"/) || []);
  const tableY = Number((String(pouring).match(/<rect data-table="1"[^>]*y="([-\d.]+)"/) || [])[1]);
  ok('2.7 水洼摊在桌面顶上：cy+ry 正好等于桌面 y，不穿过桌面落到地面',
    Math.abs(Number(pud[1]) + Number(pud[2]) - tableY) < 0.01
    && Math.abs(tableY - (280 + PV.tableTopOffset)) < 0.01,
    JSON.stringify({ cy: pud[1], ry: pud[2], tableY }));
  ok('2.8 下落态文字写「落到桌面」，不写「落地」',
    /水从杯口落到桌面上/.test(pouring) && !/落地/.test(pouring));
  const empty = paperSVG({ angle: Math.PI, targetAngle: Math.PI, vol: 0,
    paperOn: false, phase: 'empty', puddle: 1 });
  ok('2.9 水流完后收起水柱、留下桌面上的水洼',
    !empty.includes('data-paper-stream') && empty.includes('data-paper-puddle')
    && /水都落到桌面上了/.test(empty));

  const L = E.waterLevels({ volL: 0.72, volR: 0.16, lift: -30 });
  const link = linkedSVG(-30);
  ok('2.10 连通器 U 管两端接口读内核 portL/portR，横管读 humpY',
    attr(link, 'data-link-port') === `${L.portL},${L.portR}`
    && Number(attr(link, 'data-link-hump')) === L.humpY,
    JSON.stringify({ port: attr(link, 'data-link-port'), hump: attr(link, 'data-link-hump'), L }));
  const uD = (String(link).match(/<path d="([^"]+)" fill="none" stroke="#86bfae" stroke-width="12"/) || [])[1];
  const un = nums(uD || '');
  ok('2.11 U 管六个端点全部来自内核：左端贴左杯底、右端贴右杯底、中间不折回',
    un.length === 10 && Math.abs(un[1] - L.portL) < 0.01 && Math.abs(un[3] - L.humpY) < 0.01
    && Math.abs(un[5] - L.humpBottom) < 0.01 && Math.abs(un[7] - L.humpY) < 0.01
    && Math.abs(un[9] - L.portR) < 0.01 && un[3] > un[1] && un[7] > un[9],
    JSON.stringify(un));
  const lt = Number((String(link).match(/<rect data-table-left="1"[^>]*y="([-\d.]+)"/) || [])[1]);
  const rt = Number((String(link).match(/<rect data-table-right="1"[^>]*y="([-\d.]+)"/) || [])[1]);
  ok('2.12 放低左杯时台面左段跟着杯底走、右段不动，杯子不再穿透整条桌面',
    Math.abs(lt - (L.leftBottom + 4)) < 0.01 && Math.abs(rt - (E.WATER_VIEW.baseY + 4)) < 0.01
    && !link.includes('data-table="1"'),
    JSON.stringify({ lt, rt, lb: L.leftBottom }));
  ok('2.13 -30 px 写「放低 30 px」，不再写「抬高 -30 px」',
    /放低 30 px/.test(link) && !/抬高 -30 px/.test(link));
}

/* ============ 3. 浏览器：两个交付文件走真实用户路径 ============ */
(async () => {
  const b = await chromium.launch();
  const errs = [];
  const open = async f => {
    const p = await b.newPage({ viewport: { width: 1440, height: 1000 } });
    p.on('pageerror', e => errs.push(f + ' :: ' + String(e)));
    await p.goto(url(f)); await p.waitForTimeout(350);
    await I124(p,'lab'); await p.waitForTimeout(160);
    return p;
  };
  const go = (p, k) => p.locator(`[data-exp="${k}"]`).click().then(() => p.waitForTimeout(170));
  const setSel = (p, k, v) => p.evaluate(([k, v]) => {
    const n = document.querySelector(`#controls select[data-key="${k}"]`);
    n.value = v; n.dispatchEvent(new Event('change', { bubbles: true }));
  }, [k, v]);
  const setRange = (p, k, v) => p.evaluate(([k, v]) => {
    const n = document.querySelector(`#controls input[data-key="${k}"]`);
    if (!n) return false; n.value = String(v);
    n.dispatchEvent(new Event('input', { bubbles: true })); return true;
  }, [k, v]);
  const box = e => { if (!e) return null; const r = e.getBoundingClientRect();
    return [+r.left.toFixed(1), +r.top.toFixed(1), +r.right.toFixed(1), +r.bottom.toFixed(1)]; };
  const paperProbe = p => p.evaluate(() => {
    const b = e => { if (!e) return null; const r = e.getBoundingClientRect();
      return [+r.left.toFixed(1), +r.top.toFixed(1), +r.right.toFixed(1), +r.bottom.toFixed(1)]; };
    return {
      sheet: b(document.querySelector('#board [data-paper-sheet]')),
      water: b(document.querySelector('#board [data-paper-water]')),
      stream: b(document.querySelector('#board [data-paper-stream]')),
      puddle: b(document.querySelector('#board [data-paper-puddle]')),
      table: b(document.querySelector('#board [data-table]')),
      arrows: [...document.querySelectorAll('#board line')].filter(l => l.getAttribute('stroke') === '#fbbf24').length,
      phase: document.querySelector('#board [data-paper-cup]')?.getAttribute('data-paper-phase'),
      state: document.querySelector('#board [data-paper-state]')?.textContent,
      waterH: Number(document.querySelector('#board [data-paper-water]')?.getAttribute('height'))
    };
  });

  for (const f of ['力学实验台.html', '力学-压强.html']) {
    const p = await open(f);
    await go(p, 'waterTricks'); await setSel(p, 'scene', 'paper'); await p.waitForTimeout(220);
    const ready = await paperProbe(p);
    ok(`3.1 ${f} 准备阶段：纸片在水的上方（还没倒置），且没有大气压箭头指向空处`,
      ready.sheet && ready.water && ready.sheet[1] < ready.water[1] + 3 && ready.arrows === 0,
      JSON.stringify(ready));
    await p.click('[data-paper-act="flip"]'); await p.waitForTimeout(1250);
    const held = await paperProbe(p);
    ok(`3.2 ${f} 倒置后：纸片转到水的下方托住水（教材 9.3 的装置方向）`,
      held.sheet && held.water && held.sheet[1] >= held.water[3] - 9
      && held.sheet[1] > held.water[1] && held.phase === 'held',
      JSON.stringify(held));
    ok(`3.3 ${f} 倒置后：纸片在桌面之上、杯内水几乎满、大气压箭头出现在纸片下方`,
      held.sheet && held.table && held.sheet[3] < held.table[1]
      && held.waterH > 185 && held.arrows === 1,
      JSON.stringify({ sheet: held.sheet, table: held.table, waterH: held.waterH, arrows: held.arrows }));
    await p.click('[data-paper-act="remove"]');
    const frames = [];
    for (const t of [180, 320, 400, 600]) { await p.waitForTimeout(t); frames.push(await paperProbe(p)); }
    ok(`3.4 ${f} 拿走纸片：杯里的水逐帧变少，同时出现连着杯口与桌面的下落水柱`,
      frames[0].stream && frames[1].stream
      && frames.every((r, i) => i === 0 || r.waterH <= frames[i - 1].waterH + 0.01)
      && frames[3].waterH < frames[0].waterH,
      JSON.stringify(frames.map(r => ({ h: r.waterH, stream: r.stream }))));
    ok(`3.5 ${f} 水柱上下端真的接住纸片原位与桌面顶（不是凭空一根线）`,
      frames[0].stream && held.sheet && frames[0].table
      && frames[0].stream[1] >= held.sheet[3] - 4
      && Math.abs(frames[0].stream[3] - frames[0].table[1]) < 2,
      JSON.stringify({ stream: frames[0].stream, sheet: held.sheet, table: frames[0].table }));
    ok(`3.6 ${f} 水洼贴在桌面顶、不穿过桌面落到地面；文字也写「落到桌面」`,
      frames.every(r => !r.puddle || (r.table && r.puddle[3] <= r.table[1] + 1))
      && /落到桌面/.test(frames.at(-1).state) && !/落地/.test(frames.at(-1).state),
      JSON.stringify(frames.map(r => ({ puddle: r.puddle, table: r.table, state: r.state }))));
    ok(`3.6b ${f} 纸片已拿走就不再画「大气压向上顶纸片」的箭头（不指着空处）`,
      frames.every(r => r.arrows === 0),
      JSON.stringify(frames.map(r => r.arrows)));
    await p.click('[data-paper-act="reset"]'); await p.waitForTimeout(180);
    ok(`3.7 ${f} 「重新装满水」回到准备态，水柱水洼都收起`,
      (await paperProbe(p)).state.includes('准备')
      && !(await p.evaluate(() => document.querySelector('#board [data-paper-stream]'))));

    /* 连通器：不点开始也要认滑杆（frameOf 修复），七档接口贴着杯底不脱开 */
    await setSel(p, 'scene', 'linked'); await p.waitForTimeout(220);
    const linkProbe = p => p.evaluate(() => {
      const tube = document.querySelector('#board [data-link-tube]');
      /* 等价迁移（第七十六节）：元件材质层把杯身 #f8fafc 换成面板渐变，
       * 判据改为「限定在水装置内 + 面板渐变或原面板色 + 杯身路径几何」，改严不改松。 */
      const cups = [...document.querySelectorAll('#board [data-water-rig] path')]
        .filter(e => (/^url\(#(?:bd|bb|sk)-panel\)$/.test(e.getAttribute('fill') || '')
            || e.getAttribute('fill') === '#f8fafc')
          && /^M[-\d.]+ [-\d.]+ L/.test(e.getAttribute('d') || ''));
      const cupBottom = cups.map(c => {
        const m = (c.getAttribute('d') || '').match(/L[-\d.]+ ([-\d.]+)/);
        return m ? Number(m[1]) : null;
      });
      const rect = e => { if (!e) return null; const r = e.getBoundingClientRect(); return [r.top, r.bottom]; };
      const b4 = e => { if (!e) return null; const r = e.getBoundingClientRect();
        return [r.left, r.top, r.right, r.bottom]; };
      const ts = [...document.querySelectorAll('#board text')];
      return { port: tube?.getAttribute('data-link-port'),
        hump: Number(tube?.getAttribute('data-link-hump')),
        cupBottom, lift: document.querySelector('#board [data-water-rig]')?.getAttribute('data-lift'),
        label: document.querySelector('#board [data-lift-label]')?.textContent,
        tl: rect(document.querySelector('#board [data-table-left]')),
        tr: rect(document.querySelector('#board [data-table-right]')),
        cupBoxes: cups.map(c => rect(c)),
        tubeBox: b4(tube), labelBox: b4(document.querySelector('#board [data-lift-label]')),
        headBox: b4(ts.find(t => t.textContent.includes('教材 9.2 连通器'))),
        readBox: b4(ts.find(t => t.textContent.includes('两液面差'))) };
    });
    const before = await linkProbe(p);
    const changed = await setRange(p, 'lift', -30);
    await p.waitForTimeout(160);
    const after = await linkProbe(p);
    ok(`3.8 ${f} 静止帧改「左杯抬高」也立刻动：杯底从 ${before.cupBottom[0]} 变成 ${after.cupBottom[0]}`,
      changed && before.cupBottom[0] === 430 && after.cupBottom[0] === 460,
      JSON.stringify({ before, after }));
    /* 屏幕矩形带 SVG viewBox 缩放（实测 30 元件 px ≈ 33.2 屏幕 px），
     * 所以「跟着下移」要拿同一个坐标系里的左杯底位移当尺子，别写死 30。 */
    const cupDrop = after.cupBoxes[0][1] - before.cupBoxes[0][1];
    ok(`3.9 ${f} -30 px 写「放低 30 px」，台面左段跟着杯底同幅下移、右段不动`,
      /放低 30 px/.test(after.label || '')
      && cupDrop > 20 && Math.abs(after.tl[0] - before.tl[0] - cupDrop) < 2
      && Math.abs(after.tr[0] - before.tr[0]) < 2,
      JSON.stringify({ label: after.label, cupDrop, tl0: before.tl, tl1: after.tl, tr0: before.tr, tr1: after.tr }));
    for (const lift of [-40, -30, -20, 0, 20, 40, 70]) {
      await setRange(p, 'lift', lift); await p.waitForTimeout(120);
      const r = await linkProbe(p);
      const [pl, pr] = (r.port || '').split(',').map(Number);
      const L = E.waterLevels({ volL: 0.72, volR: 0.16, lift });
      const hit = (a, c) => !!a && !!c && a[0] < c[2] && a[2] > c[0] && a[1] < c[3] && a[3] > c[1];
      ok(`3.10 ${f} lift=${lift}：U 管两端口各贴对应杯底、横管低于两端（接口不脱开）`,
        Math.abs(pl - (r.cupBottom[0] - 6)) < 0.01 && Math.abs(pr - (r.cupBottom[1] - 6)) < 0.01
        && r.hump > pl + 1 && r.hump > pr + 1
        && Math.abs(pl - L.portL) < 0.01 && Math.abs(r.hump - L.humpY) < 0.01,
        JSON.stringify({ r, L }));
      ok(`3.10b ${f} lift=${lift}：下移的 U 管不压教材标题／读数，「放低/抬高」标签不压管子`,
        !hit(r.headBox, r.tubeBox) && !hit(r.readBox, r.tubeBox) && !hit(r.labelBox, r.tubeBox),
        JSON.stringify({ head: r.headBox, read: r.readBox, label: r.labelBox, tube: r.tubeBox }));
    }
    await p.close();
  }

  /* ============ 4. 七个交付 HTML 同源、0 外链、无旧写法 ============ */
  const files = ['力学实验台.html', '力学-力与测量.html', '力学-压强.html',
    '力学-浮力.html', '力学-简单机械.html', '力学-运动与力.html'];
  const keys = ['PAPER_VIEW', 'data-paper-sheet', 'data-paper-stream', 'data-paper-puddle',
    'data-link-port', 'data-table-left', 'portL,portR,humpY', '杯口朝下、纸片在下方托住水',
    '连接紧密、不能漏水', 'frameOf:(p,m)=>Object.assign'];
  const miss = [];
  for (const f of files) {
    const s = fs.readFileSync(path.join(__PROJECT_DIR__, f), 'utf8');
    for (const k of keys) if (!s.includes(k)) miss.push(`${f} :: ${k}`);
    if (/<script src=/.test(s)) miss.push(`${f} :: 有外链脚本`);
    if (/cy="\$\{y\+185\}"/.test(s) || /\$\{baseY\+30\} Q/.test(s))
      miss.push(`${f} :: 残留旧水洼/旧横管写法`);
  }
  ok('4.1 七个交付 HTML 全部内联新画法、零外链、无旧浮动水洼与钉死横管',
    miss.length === 0, JSON.stringify(miss));
  ok('4.2 两个页面全程 0 脚本错误', errs.length === 0, JSON.stringify(errs));
  console.log(`\n===== ${pass} PASS / ${fail} FAIL =====`);
  await b.close();
  process.exit(fail ? 1 : 0);
})();
