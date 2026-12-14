/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 第一百二十四节等价迁移：页签按钮统一去掉，切页走同一个 switchView。
 * 「各方向都要连线」「管子没连接到液体」专项 —— ken哥 2026-12-03 两张截图。
 *
 * 改前实证（_diag_tube_links.cjs）：
 *  ① 液体压强计四档方向的橡皮管端点离探头盒背面 18.0 / 19.3 / 22.2 / 23.3 px，
 *     四档全都没接上，而且偏差还不一样；
 *  ② 虹吸管口数值上在液面下 14px，但 DOM 顺序是「管子(4) → 杯底白底(7) → 液体(10)」，
 *     插入段被整段盖掉；管口 y 还跟着液面跑（1.5s 后 407.48→389.36），
 *     内核 broken 判据却用固定管口 400.36 —— 画面与物理判定不是同一个数。
 *
 * 本轮改的是生成侧：软管端点＝探头盒背面（四档共用一份几何）；
 * 管口＝内核 waterLevels 返回的固定 endL/endR；杯子先画、管子后画。
 * 三格验证：① 内核固定管口与断流；② 元件画法四档/两场景/位移；③ 浏览器两页真实路径。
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
  else { fail++; console.log('FAIL ' + name + ' | ' + String(extra || '').slice(0, 400)); }
};
const nums = s => (String(s).match(/-?\d+(?:\.\d+)?/g) || []).map(Number);
const mouthOf = svg => {
  const m = String(svg).match(/data-mouth="([-\d.]+),([-\d.]+)"/);
  return m ? [Number(m[1]), Number(m[2])] : null;
};
const hoseEndOf = svg => {
  const m = String(svg).match(/data-hose-end="([-\d.]+),([-\d.]+)"/);
  return m ? [Number(m[1]), Number(m[2])] : null;
};

/* ============ 1. 内核：管口是器材的固定位置 ============ */
{
  const st0 = E.waterInit({ scene: 'siphon' });
  const L0 = E.waterLevels(st0);
  ok('1.1 waterLevels 把固定管口 endL/endR 一起返回给画法与断流判定',
    typeof L0.endL === 'number' && typeof L0.endR === 'number'
    && L0.endL > L0.surfL && L0.endR > L0.surfR && !L0.broken,
    JSON.stringify(L0));
  const changed = E.waterLevels({ ...st0, volL: 0.3, volR: 0.5 });
  ok('1.2 改两杯水量只动液面，管口一动不动（不再是「液面+14」）',
    changed.endL === L0.endL && changed.endR === L0.endR
    && changed.surfL !== L0.surfL && changed.surfR !== L0.surfR,
    JSON.stringify({ L0, changed }));
  const lifted = E.waterLevels({ ...st0, lift: 40 });
  ok('1.3 左杯抬高才带着左管口一起上移，右管口仍固定',
    lifted.endL === L0.endL - 40 && lifted.endR === L0.endR,
    JSON.stringify({ endL: lifted.endL, endR: lifted.endR, L0endL: L0.endL }));
  const bad = E.waterLevels({ volL: 0.02, volR: 0.86, lift: 0 });
  ok('1.4 水少到液面低于管口时 broken，且露出的就是内核那个管口',
    bad.broken === true && bad.surfL > bad.endL - 2 && bad.endL === L0.endL,
    JSON.stringify(bad));
  ok('1.5 管口露出时虹吸真的停，不继续搬水',
    E.waterStep({ volL: 0.02, volR: 0.86, lift: 0 }, { scene: 'siphon' }, 0.05).dir === 'stop');
}

/* ============ 2. 元件画法：四档连线、两场景、位移与断流 ============ */
{
  const px = 350, py = 270;
  const ends = [], c2s = [], side = [];
  for (const d of ['down', 'up', 'left', 'right']) {
    const dir = E.PROBE_DIRS[d];
    const svg = EL.paint({ id: 'm', type: 'manometer', x: 690, y: 240,
      direction: d, seal: 'good', probeX: px, probeY: py },
      { direction: d, probeX: px, probeY: py, compact: true });
    const end = hoseEndOf(svg);
    const back = [px - dir.dx * 9, py - dir.dy * 9];
    ends.push(end);
    ok(`2.1 ${d}：橡皮管端点正落在探头盒背面（膜朝 ${dir.name}）`,
      end && Math.hypot(end[0] - back[0], end[1] - back[1]) < 0.01,
      JSON.stringify({ end, back }));
    /* 静态层只验「曲线确实随方向改了控制点、终点与背面同源」；
     * 「不压橡皮膜」是视觉判断，交给 3.1b 用真实屏幕矩形逐点采样，别拿字符串冒充。 */
    const dAttr = (svg.match(/<path data-mano-hose[^>]*d="([^"]+)"/) || [])[1] || '';
    const n = nums(dAttr), c2 = [n[4], n[5]], curveEnd = [n[6], n[7]];
    c2s.push(c2.join(','));
    // 控制点相对终点若落在 +dir（膜那一侧），软管就会从膜上方绕过来擦到膜。
    side.push((c2[0] - curveEnd[0]) * dir.dx + (c2[1] - curveEnd[1]) * dir.dy);
    ok(`2.2 ${d}：软管是随方向改控制点的曲线，曲线终点与背面标记同源`,
      n.length === 8 && c2.every(Number.isFinite)
      && Math.hypot(c2[0] - curveEnd[0], c2[1] - curveEnd[1]) > 10
      && Math.abs(curveEnd[0] - back[0]) < 0.01 && Math.abs(curveEnd[1] - back[1]) < 0.01,
      JSON.stringify({ n, c2, curveEnd, back }));
  }
  ok('2.3 四档端点确实各不相同，不是写死一个坐标',
    new Set(ends.map(e => e.join(','))).size === 4, JSON.stringify(ends));
  ok('2.3b 四档第二控制点也各不相同，不是同一条曲线换四个端点',
    new Set(c2s).size === 4, JSON.stringify(c2s));
  ok('2.3c 四档控制点都在背面侧（右偏量 < 背面外推量），不从膜那一侧绕过来',
    side.every(v => v < 0), JSON.stringify(side));

  const st0 = E.waterInit({ scene: 'siphon' });
  const rig = { id: 'w', type: 'waterRig', x: 480, y: 280, scene: 'siphon' };
  const svg = EL.paint(rig, { st: st0, scene: 'siphon' });
  const L = E.waterLevels(st0);
  const mouth = mouthOf(svg);
  const iTube = svg.indexOf('data-siphon-tube'), iCup = svg.indexOf('clip-path="url(#cup-');
  ok('2.4 虹吸管口读内核的固定 endL/endR，不再跟液面跑',
    mouth && Math.abs(mouth[0] - L.endL) < 0.01 && Math.abs(mouth[1] - L.endR) < 0.01,
    JSON.stringify({ mouth, endL: L.endL, endR: L.endR }));
  ok('2.5 杯子先画、管子后画：插入液面那一截不会被白底和液体盖掉',
    iCup >= 0 && iTube > iCup, JSON.stringify({ iCup, iTube }));
  ok('2.6 管口两端都在液面以下（y 越大越靠杯底）',
    mouth[0] > L.surfL + 2 && mouth[1] > L.surfR + 2,
    JSON.stringify({ mouth, surfL: L.surfL, surfR: L.surfR }));
  const labels = [...svg.matchAll(/<text x="([-\d.]+)"[^>]*>水量 (\d+)%<\/text>/g)]
    .map(m => [Number(m[1]), Number(m[2])]);
  ok('2.7 「水量 N%」标签避开竖直管，数字不被吃掉',
    labels.length === 2 && labels.every(([lx]) => Math.abs(lx - 330) > 8)
    && labels.some(([, v]) => v === 72) && labels.some(([, v]) => v === 16),
    JSON.stringify(labels));

  const badSvg = EL.paint(rig, { st: { volL: 0.02, volR: 0.86, lift: 0 }, scene: 'siphon' });
  const badMouth = mouthOf(badSvg);
  ok('2.8 断流时管口仍在固定位置、真的露在液面上方，并写 data-mouth-broken',
    badMouth && badMouth[0] === mouth[0] && badMouth[1] === mouth[1]
    && /data-mouth-broken="1"/.test(badSvg)
    && E.waterLevels({ volL: 0.02, volR: 0.86, lift: 0 }).surfL > badMouth[0],
    JSON.stringify({ badMouth, surfL: E.waterLevels({ volL: 0.02, volR: 0.86, lift: 0 }).surfL }));

  const moved = EL.paint({ ...rig, y: 220 }, { st: st0, scene: 'siphon' });
  const mMouth = mouthOf(moved);
  ok('2.9 自由搭建把器材挪到别的 y，管口跟着整体平移、与液面相对深度不变',
    mMouth && Math.abs((mMouth[0] - mouth[0]) + 60) < 0.01
    && Math.abs((mMouth[0] - (L.surfL - 60)) - (mouth[0] - L.surfL)) < 0.01,
    JSON.stringify({ mMouth, mouth }));

  const linked = EL.paint({ ...rig, scene: 'linked' }, { st: st0, scene: 'linked' });
  const uD = (linked.match(/<path d="([^"]+)" fill="none" stroke="#86bfae" stroke-width="12"/) || [])[1] || '';
  const un = nums(uD);
  ok('2.10 连通器 U 形管同样画在杯子之后、两端接在液面以下的杯底；不再和宿主标题叠字',
    linked.indexOf('stroke="#86bfae" stroke-width="12"') > linked.indexOf('clip-path="url(#cup-')
    && un.length >= 10 && un[1] > L.surfL && un[1] > L.surfR
    && un[un.length - 1] > L.surfR
    && !linked.includes('上端开口、下端连通 → 连通器'),
    JSON.stringify({ un, surfL: L.surfL, surfR: L.surfR }));
}

/* ============ 3. 浏览器：实验台页 + 按课时发的主题文件 ============ */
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
  const go = (p, k) => p.locator(`[data-exp="${k}"]`).click().then(() => p.waitForTimeout(160));
  const setSel = (p, k, v) => p.evaluate(([k, v]) => {
    const n = document.querySelector(`#controls select[data-key="${k}"]`);
    if (!n) return false; n.value = v; n.dispatchEvent(new Event('change', { bubbles: true })); return true;
  }, [k, v]);
  const probe = p => p.evaluate(() => {
    const hose = document.querySelector('#board [data-mano-hose]');
    const g = document.querySelector('#board [data-probe-dir]');
    const m = (g ? g.getAttribute('transform') : '').match(/translate\(([-\d.]+)\s+([-\d.]+)\)/);
    return { end: hose ? hose.getAttribute('data-hose-end').split(',').map(Number) : null,
      translate: m ? [Number(m[1]), Number(m[2])] : null,
      dir: g ? g.getAttribute('data-probe-dir') : null,
      delta: document.querySelector('#board [data-delta]')?.getAttribute('data-delta') };
  });

  for (const f of ['力学实验台.html', '力学-压强.html']) {
    const p = await open(f);
    await go(p, 'liquidPressure');
    for (const d of ['down', 'up', 'left', 'right']) {
      await setSel(p, 'direction', d); await p.waitForTimeout(90);
      const r = await probe(p), dir = E.PROBE_DIRS[d];
      const back = [r.translate[0] - dir.dx * 9, r.translate[1] - dir.dy * 9];
      ok(`3.1 ${f} · ${d}：四档方向软管都真接在背面，且 Δh 仍是 20 格`,
        r.dir === d && r.end && Math.hypot(r.end[0] - back[0], r.end[1] - back[1]) < 0.01
        && r.delta === '20', JSON.stringify({ r, back }));
      /* 真屏幕矩形：把软管末端 30% 采 13 个点，逐点验有没有压到旋转后的橡皮膜。
       * 膜在旋转组里，getBBox() 不含 transform 会漏；用 getBoundingClientRect()，
       * 采样点用 getScreenCTM() 从 SVG 坐标换到同一套屏幕坐标。 */
      const cut = await p.evaluate(() => {
        const hose = document.querySelector('#board [data-mano-hose]');
        const mem = document.querySelector('#board [data-membrane]');
        const m = hose.getScreenCTM(), total = hose.getTotalLength();
        const mb = mem.getBoundingClientRect();
        const pts = [];
        for (let i = 0; i <= 24; i++) {
          const q = hose.getPointAtLength(total * (0.7 + i * 0.3 / 24));
          const s = new DOMPoint(q.x, q.y).matrixTransform(m);
          pts.push([+s.x.toFixed(1), +s.y.toFixed(1)]);
        }
        return { mb: [mb.left, mb.right, mb.top, mb.bottom], pts };
      });
      /* 「压膜」的定义就是点落在膜的屏幕矩形内，不加 ±2 容差：
       * 膜是旋转后的薄片（宽约 6px），2px 容差会把「从膜上方 2px 掠过」误判成压膜。
       * 同时报告最小间距，别靠悄悄放宽让判据变绿。 */
      const cross = cut.pts.filter(([x, y]) => x >= cut.mb[0] && x <= cut.mb[1]
        && y >= cut.mb[2] && y <= cut.mb[3]);
      const gap = Math.min(...cut.pts.map(([x, y]) => Math.hypot(
        Math.max(cut.mb[0] - x, 0, x - cut.mb[1]),
        Math.max(cut.mb[2] - y, 0, y - cut.mb[3]))));
      ok(`3.1b ${f} · ${d}：软管末端逐点采样不落在橡皮膜上（真屏幕矩形）`,
        cross.length === 0,
        JSON.stringify({ mb: cut.mb, cross, gap: +gap.toFixed(1), last: cut.pts.at(-1) }));
    }
    await go(p, 'waterTricks');
    await setSel(p, 'scene', 'siphon'); await p.waitForTimeout(180);
    const w = await p.evaluate(() => {
      const tube = document.querySelector('#board [data-siphon-tube]');
      const all = [...document.querySelectorAll('#board *')];
      const cup = all.find(x => (x.getAttribute('clip-path') || '').startsWith('url(#cup-'));
      const surf = [...document.querySelectorAll('#board line')]
        .filter(l => l.getAttribute('stroke') === '#f2703c').map(l => +l.getAttribute('y1'));
      return { mouth: tube ? tube.getAttribute('data-mouth').split(',').map(Number) : null,
        iTube: all.indexOf(tube), iCup: all.indexOf(cup), surf,
        status: document.querySelector('#status').textContent,
        aux: document.querySelector('#board').textContent };
    });
    const L = E.waterLevels(E.waterInit({ scene: 'siphon' }));
    ok(`3.2 ${f}：管口在液面下、DOM 顺序杯子先管子后、数值等于内核`,
      w.mouth && w.iTube > w.iCup && w.surf.length === 2
      && w.mouth[0] > w.surf[0] + 2 && w.mouth[1] > w.surf[1] + 2
      && Math.abs(w.mouth[1] - L.endR) < 0.01, JSON.stringify(w).slice(0, 300));
    ok(`3.3 ${f}：虹吸页挂的是虹吸标题，不串 9.2 连通器结论`,
      /〔拓展·虹吸〕/.test(w.aux) && !/教材 9\.2 连通器：上端开口/.test(w.aux),
      w.aux.slice(-180));
    await p.click('#motionBtn'); await p.waitForTimeout(1200);
    const w2 = await p.evaluate(() => {
      const tube = document.querySelector('#board [data-siphon-tube]');
      return { mouth: tube ? tube.getAttribute('data-mouth').split(',').map(Number) : null,
        surf: [...document.querySelectorAll('#board line')]
          .filter(l => l.getAttribute('stroke') === '#f2703c').map(l => +l.getAttribute('y1')) };
    });
    ok(`3.4 ${f}：水真的流了、液面变了，但管口一步没动`,
      w2.mouth && w2.mouth[1] === w.mouth[1] && w2.surf[1] !== w.surf[1],
      JSON.stringify({ before: w.surf, after: w2.surf, mouth: w2.mouth }));
    await setSel(p, 'scene', 'linked'); await p.waitForTimeout(180);
    const lk = await p.evaluate(() => {
      const all = [...document.querySelectorAll('#board *')];
      const cup = all.find(x => (x.getAttribute('clip-path') || '').startsWith('url(#cup-'));
      const tube = all.find(x => x.getAttribute('stroke') === '#86bfae' && x.getAttribute('stroke-width') === '12');
      return { iCup: all.indexOf(cup), iTube: all.indexOf(tube),
        aux: document.querySelector('#board').textContent };
    });
    ok(`3.5 ${f}：切到连通器，标题换回 9.2，U 管也在杯子之后`,
      lk.iTube > lk.iCup && /教材 9\.2 连通器/.test(lk.aux), JSON.stringify(lk).slice(0, 200));
    /* 放大截图验出：元件内部「上端开口、下端连通 → 连通器」原来画在 y=496，
     * 和宿主标题 y=500 叠字。删重复句后，标题与读数两行仍要真的不相交。 */
    const txt = await p.evaluate(() => {
      const ts = [...document.querySelectorAll('#board text')];
      const rect = k => { const t = ts.find(x => x.textContent.includes(k));
        const r = t && t.getBoundingClientRect(); return r ? { t: +r.top.toFixed(1), b: +r.bottom.toFixed(1) } : null; };
      return { head: rect('教材 9.2 连通器'), read: rect('两液面差'),
        dup: ts.some(x => x.textContent.includes('上端开口、下端连通 → 连通器')) };
    });
    ok(`3.5b ${f}：连通器底部标题与读数不重叠，也没有第二句重复说明`,
      txt.head && txt.read && txt.head.b <= txt.read.t + 1 && !txt.dup, JSON.stringify(txt));
    await setSel(p, 'scene', 'paper'); await p.waitForTimeout(180);
    ok(`3.6 ${f}：覆杯页不残留上一场景的虹吸管`,
      await p.locator('#board [data-siphon-tube]').count() === 0);
    await p.close();
  }
  ok('3.7 两个页面全程 0 脚本错误', errs.length === 0, errs.join(' | '));

  /* 4. 七个交付 HTML 同一份源码、零外链、旧写法清零 */
  {
    const files = ['力学实验台.html', '力学-力与测量.html', '力学-压强.html',
      '力学-浮力.html', '力学-运动与力.html', '力学-简单机械.html', '物理-物态变化.html'];
    const keys = ['data-mano-hose', 'data-mouth=', 'diff,broken,endL,endR', '〔拓展·虹吸〕'];
    const miss = [];
    for (const f of files) {
      const h = fs.readFileSync(path.join(__PROJECT_DIR__, f), 'utf8');
      for (const k of keys) if (!h.includes(k)) miss.push(f + ' :: ' + k);
      if (h.includes('<script src=')) miss.push(f + ' :: 外链');
      if (h.includes('${surfL+14}')) miss.push(f + ' :: 仍有液面+14 的浮动管口');
    }
    ok('4.1 七个交付 HTML 全部内联新画法、零外链、无浮动管口', miss.length === 0, JSON.stringify(miss));
  }

  await b.close();
  console.log(`\n===== ${pass} PASS / ${fail} FAIL =====`);
  process.exit(fail ? 1 : 0);
})();
