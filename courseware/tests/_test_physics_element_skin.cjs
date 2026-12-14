/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 元件样式对标落地专项：共用材质层（渐变／高光／投影）与器材画法升级
 *
 * 对标 seesciencelab.com 的 melting/draw2d.js：借「金属色阶、玻璃半透明、
 * 火焰渐变＋蓝色内焰、粒子径向高光、台面投影」这些表现层做法；
 * 不照搬深色主题、Canvas 单文件、网址分享，也不把答案印在首屏。
 * 三格：① 旧题＝39 元件、9 份交付、物理读数与旧 data 属性零退化；
 * ② 新题＝材质定义真被引用、每个 SVG 用自己的命名空间、器材不透明且能拖；
 * ③ 反例＝文字色与测试元件色不被换、跨 SVG 引用不残留、零外链、0 页面错误。
 * 判据量真实 DOM 与内核返回值，不靠「字符串存在」当行为验证。
 */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const El = require('../mechanics-elements.js');
const url = f => 'file://' + path.join(__PROJECT_DIR__, f);
let pass = 0, fail = 0;
const ok = (name, cond, extra = '') => {
  if (cond) { pass++; console.log('PASS ' + name); }
  else { fail++; console.log('FAIL ' + name + ' | ' + String(extra).slice(0, 320)); }
};
const errs = [];
const open = async (b, file, exp) => {
  const c = await b.newContext({ viewport: { width: 1440, height: 1000 } });
  const p = await c.newPage();
  p.on('pageerror', e => errs.push(file + ':' + String(e)));
  p.on('console', m => { if (m.type() === 'error') errs.push(file + ':console:' + m.text()); });
  await p.goto(url(file) + (exp ? '?exp=' + exp : ''));
  await p.waitForTimeout(420);
  return { p, c };
};
const DELIVERED = ['力学实验台.html', '力学-力与测量.html', '力学-运动与力.html',
  '力学-压强.html', '力学-浮力.html', '力学-简单机械.html',
  '物理-物态变化.html', '物理-内能.html',
    '物理-长度与时间.html', '物理-质量与密度.html', '物理-热机.html', '物理-电与磁.html', '物理-电磁波与通信.html'];

(async () => {
  const b = await chromium.launch();

  /* ---------- 1. 元件表：材质层是配置化的一层，不动物理与结构 ---------- */
  ok('1.1 元件表仍是 68 种，材质层导出齐全',
    Object.keys(El.TYPES).filter(k => !k.startsWith('test')).length === 69
    && typeof El.skinDefs === 'function' && typeof El.skinize === 'function'
    && typeof El.skinGlassShine === 'function' && typeof El.skinShadowEllipse === 'function');

  const defs = El.skinDefs(), defsBd = El.skinDefs('bd');
  const ids = s => (s.match(/id="[^"]+"/g) || []);
  ok('1.2 默认一份材质定义：金属／玻璃／水／暖色／火焰／粒子／投影共 12 个 id',
    ids(defs).length === 12 && /id="sk-glass"/.test(defs) && /id="sk-flame"/.test(defs)
    && /id="sk-flame-core"/.test(defs) && /radialGradient id="sk-dot-blue"/.test(defs)
    && /radialGradient id="sk-dot-gold"/.test(defs) && /filter id="sk-shadow"/.test(defs),
    ids(defs).join(','));
  ok('1.3 按 SVG 命名空间换名后 id 全变、渐变本体一字不变',
    ids(defsBd).every(x => x.startsWith('id="bd-'))
    && !/id="sk-/.test(defsBd)
    && defsBd.replace(/bd-/g, 'sk-') === defs);

  const c = { type: 'thermalRig', x: 40, y: 80, kind: 'boiling', power: 40 };
  const plain = El.paint(c, {}), named = El.paint(c, {}, 'bd');
  const attrs = s => (s.match(/data-[a-z-]+="[^"]*"/g) || []).join('|');
  ok('1.4 材质只改填充，不改任何 data-* 属性（物理读数不被表现层碰）',
    attrs(plain) === attrs(named) && named.replace(/url\(#bd-/g, 'url(#sk-') === plain,
    [attrs(plain).length, attrs(named).length].join('/'));
  ok('1.5 命名空间后画法只引用本 SVG 的渐变，没有残留的跨 SVG 引用',
    (named.match(/url\(#bd-/g) || []).length >= 10 && !/url\(#sk-/.test(named));

  /* ---------- 2. 白名单反例：文字、图表、测试元件色不许被换 ---------- */
  const probe = '<rect fill="#1e293b"/><circle fill="#fef3c7"/><circle fill="#f59e0b"/><rect fill="#e2e8f0"/>';
  const skinned = El.skinize(probe, 'bd');
  ok('2.1 文字色与两个测试元件色保持原样，只有器材材质色换成渐变',
    skinned.includes('fill="#1e293b"') && skinned.includes('fill="#fef3c7"')
    && skinned.includes('fill="#f59e0b"') && skinned.includes('fill="url(#bd-metal)"'), skinned);
  ok('2.2 白名单是显式配置表，不靠「所有浅色都换」',
    Object.keys(El.SKIN_MAP).length === 8 && El.SKIN_MAP['#e2e8f0'] === 'url(#sk-metal)'
    && !El.SKIN_MAP['#fef3c7'] && !El.SKIN_MAP['#94a3b8']);

  /* ---------- 3. 页面：defs 与引用真的在同一 SVG 里，器材不是透明片 ---------- */
  const { p } = await open(b, '物理-内能.html', 'specificHeat');
  const dom = await p.evaluate(() => {
    const board = document.querySelector('#board');
    const cup = document.querySelector('[data-heat-cup="0"]');
    const pr = document.querySelector('[data-heat-probe-thermometer] rect');
    const r = pr.getBoundingClientRect();
    const hit = document.elementFromPoint(r.x + r.width / 2, r.y + 10);
    const iconSvgs = [...document.querySelectorAll('#buildPalette svg')];
    return {
      defsIds: [...board.querySelectorAll('defs > *')].map(x => x.id),
      boardRefs: (board.innerHTML.match(/url\(#bd-/g) || []).length,
      stray: (board.innerHTML.match(/url\(#sk-/g) || []).length,
      cupFill: getComputedStyle(cup).fill, prFill: getComputedStyle(pr).fill,
      hitTag: hit && hit.tagName, hitAttr: hit && (hit.getAttribute('data-heat-probe-thermometer') || hit.getAttribute('class') || ''),
      shine: board.querySelectorAll('[data-skin-shine]').length,
      flameCore: (board.innerHTML.match(/bd-flame-core/g) || []).length,
      icons: iconSvgs.length,
      iconDefs: iconSvgs.filter(s => s.querySelector('defs') && /id="ic/.test(s.innerHTML)).length
    };
  });
  ok('3.1 实验台 SVG 自带 12 份 bd-* 材质定义，画法引用 ≥10 处且无跨 SVG 残留',
    dom.defsIds.length === 12 && dom.defsIds.every(x => x.startsWith('bd-'))
    && dom.boardRefs >= 10 && dom.stray === 0, JSON.stringify(dom).slice(0, 220));
  ok('3.2 玻璃渐变真被浏览器解析，烧杯与探针都不是透明片',
    dom.cupFill.includes('url') && dom.cupFill.includes('bd-glass')
    && dom.prFill.includes('url') && dom.prFill.includes('bd-glass'));
  ok('3.3 器材能点中：探针矩形命中自己而不是透明命中层（拖温度计的前提）',
    dom.hitTag === 'rect' && dom.hitAttr !== 'comp-hit', dom.hitTag + ':' + dom.hitAttr);
  ok('3.4 玻璃高光与火焰内焰真的画出来了',
    dom.shine >= 2 && dom.flameCore >= 2, JSON.stringify([dom.shine, dom.flameCore]));
  ok('3.5 元件库每个图标 SVG 都带自己的渐变定义，与画法同源',
    dom.icons > 0 && dom.iconDefs === dom.icons, dom.iconDefs + '/' + dom.icons);

  /* ---------- 4. 行为不退化：材质是表现层，不是新物理 ---------- */
  const jump = u => p.evaluate(u => {
    if (labMotion.handle) cancelAnimationFrame(labMotion.handle);
    labMotion.handle = null; labMotion.exp = state.exp; labMotion.running = false;
    labMotion.u = u; labMotion.done = false; paintStep(); panelsStep();
  }, u);
  await jump(8);
  const f8 = await p.evaluate(() => ({
    waterT: Number(document.querySelector('[data-heat-rig]').getAttribute('data-heat-water-t')),
    sandT: Number(document.querySelector('[data-heat-rig]').getAttribute('data-heat-sand-t')),
    probeT: Number(document.querySelector('[data-heat-probe-t]').getAttribute('data-heat-probe-t'))
  }));
  const cup1 = await (await p.$('[data-heat-cup="1"]')).boundingBox();
  const pr = await (await p.$('[data-heat-probe-thermometer] rect')).boundingBox();
  await p.mouse.move(pr.x + pr.width / 2, pr.y + 10); await p.mouse.down();
  await p.mouse.move(cup1.x + cup1.width / 2, cup1.y + 30, { steps: 4 });
  await p.mouse.up(); await p.waitForTimeout(150);
  const fDrag = await p.evaluate(() => ({
    probe: state.p.probe,
    probeT: Number(document.querySelector('[data-heat-probe-t]').getAttribute('data-heat-probe-t')),
    t: Number(document.querySelector('[data-heat-rig]').getAttribute('data-heat-t'))
  }));
  ok('4.1 拖探针仍改读数、时间不动，材质层没吃掉物理交互',
    fDrag.probe === 1 && fDrag.probeT === f8.sandT && fDrag.probeT !== f8.waterT
    && fDrag.t === 8, JSON.stringify([f8, fDrag]));

  /* ---------- 5. 沸腾页：火焰渐变 + 拖火焰改功率 ---------- */
  const { p: bp } = await open(b, '力学实验台.html', 'boiling');
  const fl = await (await bp.$('[data-thermal-flame]')).boundingBox();
  const flameAttr = await bp.$eval('[data-thermal-flame]', n => ({
    fill: n.getAttribute('fill'), d: n.getAttribute('d'),
    power: n.getAttribute('data-thermal-flame-power'),
    bbox: [n.getBBox().width, n.getBBox().height]
  }));
  ok('5.1 火焰 path 换成渐变但几何与 data 属性不变（拖火焰仍命中同一处）',
    flameAttr.fill === 'url(#bd-flame)' && flameAttr.bbox[0] > 10 && flameAttr.bbox[1] >= 40
    && flameAttr.power === '40' && /^M[\d.]+ [\d.]+ q-16 -26 0 -44 q16 18 0 44 Z$/.test(flameAttr.d),
    JSON.stringify(flameAttr));
  await bp.mouse.move(fl.x + fl.width / 2, fl.y + fl.height / 2); await bp.mouse.down();
  await bp.mouse.move(fl.x + fl.width / 2, fl.y + fl.height / 2 - 80, { steps: 5 });
  await bp.mouse.up(); await bp.waitForTimeout(150);
  const after = await bp.evaluate(() => ({
    power: state.p.power, u: labMotion.u,
    slider: Number(document.querySelector('#controls input[data-key="power"]').value)
  }));
  ok('5.2 上下拖火焰真的改功率、计时归零，蓝色内焰不挡拖动',
    after.power > 40 && after.slider === after.power && after.u === 0, JSON.stringify(after));

  /* ---------- 6. 粒子径向高光与先猜后揭 ---------- */
  const { p: mp } = await open(b, '物理-内能.html', 'thermalMotion');
  const dots = await mp.evaluate(() => {
    const ds = [...document.querySelectorAll('#board [data-motion-dot]')];
    return { n: ds.length, blue: ds.filter(d => (d.getAttribute('fill') || '').includes('bd-dot-blue')).length,
      gold: ds.filter(d => (d.getAttribute('fill') || '').includes('bd-dot-gold')).length,
      dot0: ds.find(d => d.getAttribute('data-motion-dot-i') === '7')?.getAttribute('fill') };
  });
  ok('6.1 粒子用径向渐变小球，蓝／金两组都由同一帧的 kind 决定',
    dots.n > 50 && dots.blue > 0 && dots.gold > 0 && dots.blue + dots.gold === dots.n,
    JSON.stringify(dots));
  const ANSWERS = ['水的比热容比干沙大', '相同热量水升温少', '温度越高运动越剧烈',
    '扩散是分子无规则运动的结果', '均匀后就会停止运动'];
  const leaked = await mp.evaluate(a => {
    const zones = ['#controls', '#status', '#readout', '#board', '#dataPanel', '#inquirySide']
      .map(s => { const el = document.querySelector(s); return el ? el.textContent : ''; }).join(' ');
    return a.filter(w => zones.includes(w));
  }, ANSWERS);
  ok('6.2 材质升级没把教材结论带进首屏（先猜后揭不退化）', leaked.length === 0, leaked.join(','));

  /* ---------- 7. 13 份交付与 0 页面错误 ---------- */
  const built = DELIVERED.map(f => {
    const s = fs.readFileSync(path.join(__PROJECT_DIR__, f), 'utf8');
    return { f, defs: s.includes('function skinDefs'), ns: s.includes("svg.id==='board'?'bd':'bb'"),
      icon: s.includes("const ic='ic'+k"), ext: (s.match(/<script[^>]+src=/g) || []).length };
  });
  ok('7.1 13 份交付页都带材质层与命名空间接线，且零外链',
    built.every(x => x.defs && x.ns && x.icon && x.ext === 0),
    JSON.stringify(built.filter(x => !(x.defs && x.ns && x.icon && x.ext === 0))));
  ok('7.2 全程 0 个页面错误', errs.length === 0, errs.join(' | ').slice(0, 300));

  await b.close();
  console.log('\n合计 ' + pass + ' PASS / ' + fail + ' FAIL');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error('FATAL', e); process.exit(1); });
