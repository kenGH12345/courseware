/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 第一百二十四节等价迁移：页签按钮统一去掉，切页走同一个 switchView。
 * 实验台页装置拖动 + 滑轮命中范围专项（三格验证）
 * 起因：用户反馈「滑轮在试验台上不能移动」。实测两层原因：
 *   ① 实验台页整套装置是 scene() 每次重画的静态图，一件器材都没绑拖动；
 *   ② 自由搭建页滑轮的透明命中框只盖住轮子，点吊架或名称文字落在空白 svg 上。
 * ① 旧题：实验台页五件器材都能整架拖走、绳子/辅助标注跟着走、课本读数不变。
 * ② 新题：换实验能拖、改参数不跳位、切页不丢、重置回原位、自由搭建点文字也能拖。
 * ③ 反例：拖出画布被钳制、点空白不误拖、命中框不盖住相邻器材、手机端、无脚本错误。
 */
const { chromium } = require('playwright');
const I124=require('./_test_i124_bridge.cjs');
const { pathToFileURL } = require('url');
const path = require('path');

let pass = 0, fail = 0;
const ok = (name, cond, extra = '') => {
  if (cond) { pass++; console.log('PASS ' + name); }
  else { fail++; console.log('FAIL ' + name + (extra ? ' | ' + extra : '')); }
};
const file = pathToFileURL(path.join(__PROJECT_DIR__, process.env.MECH_FILE||'力学实验台.html')).href;
const near = (a, b, tol = 6) => Math.abs(a - b) <= tol;

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 1150 } });
  const errs = [];
  page.on('pageerror', e => errs.push(String(e)));
  page.on('console', m => { if (m.type() === 'error') errs.push('console:' + m.text()); });
  await page.goto(file); await page.waitForTimeout(300);
  await I124(page,'lab'); await page.waitForTimeout(120);
  await page.click('[data-exp="pulley"]'); await page.waitForTimeout(160);

  // 画面状态：每件器材的屏幕位置、绳子起点、读数文字、辅助标注位移
  const snap = sel => page.evaluate(s => {
    const svg = document.querySelector(s);
    const comps = {};
    svg.querySelectorAll('.comp').forEach(g => {
      const r = g.getBoundingClientRect();
      comps[g.dataset.type] = { x: Math.round(r.x), y: Math.round(r.y) };
    });
    const rope = svg.querySelector('.link[data-link="pulleyRig"] path[d]');
    const m = rope && rope.getAttribute('d').match(/^M([-\d.]+)\s+([-\d.]+)/);
    const wheel = svg.querySelector('.comp[data-type="fixedPulley"] circle');
    const aux = svg.querySelector('g[data-aux]');
    return {
      comps, rope: m ? { x: Number(m[1]), y: Number(m[2]) } : null,
      wheel: wheel ? { x: Number(wheel.getAttribute('cx')), y: Number(wheel.getAttribute('cy')) } : null,
      aux: aux ? aux.getAttribute('transform') : '',
      down: [...svg.querySelectorAll('.comp')].every(g => typeof g.onpointerdown === 'function')
    };
  }, sel);
  const readouts = () => page.evaluate(() => ({
    status: document.querySelector('#status').textContent,
    readout: document.querySelector('#readout').textContent
  }));
  const drag = async (sel, type, dx, dy) => {
    const b = await page.evaluate(([s, t]) => {
      const g = document.querySelector(s + ' .comp[data-type="' + t + '"]');
      if (!g) return null;
      const r = g.getBoundingClientRect();
      return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
    }, [sel, type]);
    if (!b) return false;
    await page.mouse.move(b.x, b.y); await page.mouse.down();
    await page.mouse.move(b.x + dx, b.y + dy, { steps: 10 }); await page.mouse.up();
    await page.waitForTimeout(160);
    return true;
  };
  const blankPoint = sel => page.evaluate(s => {
    const r = document.querySelector(s).getBoundingClientRect();
    for (const f of [[0.04, 0.04], [0.04, 0.92], [0.96, 0.04]]) {
      const x = r.x + r.width * f[0], y = r.y + r.height * f[1];
      const el = document.elementFromPoint(x, y);
      if (el && !el.closest('.comp')) return { x, y };
    }
    return null;
  }, sel);

  /* ---------- ① 旧题：用户报的那一下 ---------- */
  const before = await snap('#board');
  ok('实验台页五件器材全都绑了拖动', before.down);
  ok('实验台页滑轮装置器材齐全', Object.keys(before.comps).length === 5,
    JSON.stringify(Object.keys(before.comps)));

  const readBefore = await readouts();
  await drag('#board', 'fixedPulley', 60, 40);
  const after = await snap('#board');
  const moved = Object.keys(before.comps).every(t => after.comps[t]
    && near(after.comps[t].x - before.comps[t].x, 60)
    && near(after.comps[t].y - before.comps[t].y, 40));
  ok('拖定滑轮：铁架台/两个轮子/钩码/测力计整架一起走', moved,
    JSON.stringify({ before: before.comps, after: after.comps }));
  // 绳子起点和轮子圆心都是 SVG 坐标，同坐标系比才成立；屏幕像素与 SVG 单位不能混着减。
  ok('绳子跟着整架平移，不会留在原地', before.rope && after.rope && before.wheel && after.wheel
    && near(after.rope.x - before.rope.x, after.wheel.x - before.wheel.x, 0.5)
    && near(after.rope.y - before.rope.y, after.wheel.y - before.wheel.y, 0.5),
    JSON.stringify({ rope: [after.rope.x - before.rope.x, after.rope.y - before.rope.y],
      wheel: [after.wheel.x - before.wheel.x, after.wheel.y - before.wheel.y] }));
  const readAfter = await readouts();
  ok('拖装置不改课本读数（F、η、状态栏原样）',
    readBefore.status === readAfter.status && readBefore.readout === readAfter.readout);
  ok('拖完重画后仍能继续拖', (await snap('#board')).down);

  /* ---------- ② 新题：换实验 / 改参数 / 切页 / 重置 / 自由搭建 ---------- */
  /* 第八十五节等价迁移：speed 页按教材验收实验重画成 speedRig 整套装置
     （斜面／小车／金属片／刻度尺／停表／读数同在一个 .comp 里），不再有 cart 单件与 g[data-aux]。
     仍验「换实验能拖整套装置」「标注跟着整架平移」，改用屏幕坐标量，阈值不放宽。 */
  await page.click('[data-exp="speed"]'); await page.waitForTimeout(150);
  const spBefore = await snap('#board');
  const labelX = () => page.evaluate(() => {
    const t = [...document.querySelectorAll('#board .comp[data-type="speedRig"] text')]
      .find(t => /^停表 t = /.test(t.textContent));
    return t ? Math.round(t.getBoundingClientRect().x) : null;
  });
  const spLabelBefore = await labelX();
  await drag('#board', 'speedRig', 40, 25);
  const spAfter = await snap('#board');
  const spLabelAfter = await labelX();
  ok('换到测速度实验也能拖整套装置', spBefore.down && spAfter.down
    && near(spAfter.comps.speedRig.x - spBefore.comps.speedRig.x, 40)
    && near(spAfter.comps.speedRig.y - spBefore.comps.speedRig.y, 25),
    JSON.stringify({ before: spBefore.comps, after: spAfter.comps }));
  ok('辅助线和标注跟着一起平移', spLabelBefore !== null && spLabelAfter !== null
    && near(spLabelAfter - spLabelBefore, 40, 6),
    JSON.stringify({ spLabelBefore, spLabelAfter, aux: spAfter.aux }));

  await page.click('[data-exp="pulley"]'); await page.waitForTimeout(150);
  const backPulley = await snap('#board');
  ok('每个实验各记各的位置，切回来还在原地',
    near(backPulley.comps.fixedPulley.x - before.comps.fixedPulley.x, 60, 8));

  // 改参数：装置不该跳回初始摆位
  await page.evaluate(() => {
    const n = document.querySelector('#controls input[data-key="n"]');
    n.value = '3'; n.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await page.waitForTimeout(150);
  const afterParam = await snap('#board');
  ok('改承重绳段数后装置不跳位',
    near(afterParam.comps.fixedPulley.x - backPulley.comps.fixedPulley.x, 0, 3));
  ok('改参数仍保持可拖', afterParam.down);

  // 切页再回来
  await I124(page,'build'); await page.waitForTimeout(120);
  await I124(page,'lab'); await page.waitForTimeout(150);
  const backView = await snap('#board');
  ok('切到自由搭建再切回来，位置没丢',
    near(backView.comps.fixedPulley.x - afterParam.comps.fixedPulley.x, 0, 3));

  // 重置回原位
  await page.click('#btnReset'); await page.waitForTimeout(150);
  const reset = await snap('#board');
  ok('重置实验后装置回到初始摆位',
    near(reset.comps.fixedPulley.x, before.comps.fixedPulley.x, 12),
    String(reset.comps.fixedPulley.x) + ' vs ' + String(before.comps.fixedPulley.x));

  // 自由搭建：点滑轮名称文字（外框中心）也能拖
  await I124(page,'build'); await page.waitForTimeout(120);
  await page.click('[data-preset="pulley"]'); await page.waitForTimeout(180);
  const bBefore = await snap('#buildBoard');
  await drag('#buildBoard', 'fixedPulley', 55, 30);
  const bAfter = await snap('#buildBoard');
  ok('自由搭建页点「定滑轮」名称那一片也能拖动',
    near(bAfter.comps.fixedPulley.x - bBefore.comps.fixedPulley.x, 55),
    JSON.stringify({ d: bAfter.comps.fixedPulley.x - bBefore.comps.fixedPulley.x }));
  ok('自由搭建页拖滑轮时整架跟动',
    near(bAfter.comps.stand.x - bBefore.comps.stand.x, 55)
    && near(bAfter.comps.weight.x - bBefore.comps.weight.x, 55));

  /* ---------- ③ 反例：钳制、空白、命中框不互盖、手机端 ---------- */
  await drag('#buildBoard', 'stand', 600, 400);
  const far1 = await snap('#buildBoard');
  await drag('#buildBoard', 'stand', 600, 400);
  const far2 = await snap('#buildBoard');
  ok('拖到边界后被钳制，再往同方向拖不再飞走',
    Math.abs(far2.comps.stand.x - far1.comps.stand.x) < 8,
    String(far2.comps.stand.x - far1.comps.stand.x));

  await I124(page,'lab'); await page.waitForTimeout(120);
  const blank = await blankPoint('#board');
  const beforeBlank = await snap('#board');
  if (blank) {
    await page.mouse.move(blank.x, blank.y); await page.mouse.down();
    await page.mouse.move(blank.x + 70, blank.y + 50, { steps: 8 }); await page.mouse.up();
    await page.waitForTimeout(150);
  }
  const afterBlank = await snap('#board');
  ok('点画布空白处不会误拖装置', !!blank
    && near(afterBlank.comps.fixedPulley.x - beforeBlank.comps.fixedPulley.x, 0, 2));

  await I124(page,'build'); await page.waitForTimeout(120);
  await page.click('[data-preset="pulley"]'); await page.waitForTimeout(180);
  const boxes = await page.evaluate(() => {
    const svg = document.querySelector('#buildBoard');
    const box = t => {
      const r = svg.querySelector('.comp[data-type="' + t + '"] .comp-hit');
      if (!r) return null;
      return { x: Number(r.getAttribute('x')), y: Number(r.getAttribute('y')),
        w: Number(r.getAttribute('width')), h: Number(r.getAttribute('height')) };
    };
    const hit = (p, q) => p && q && !(p.x + p.w <= q.x || q.x + q.w <= p.x
      || p.y + p.h <= q.y || q.y + q.h <= p.y);
    const st = box('stand'), fp = box('fixedPulley'), mp = box('movingPulley'), w = box('weight');
    return { standMoving: hit(st, mp), standFixed: hit(st, fp), movingWeight: hit(mp, w),
      allFound: !!(st && fp && mp && w) };
  });
  ok('放大后的滑轮命中框不盖住铁架台立柱', boxes.allFound && !boxes.standMoving && !boxes.standFixed,
    JSON.stringify(boxes));
  ok('动滑轮命中框不盖住下方钩码', !boxes.movingWeight);

  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const mErrs = [];
  mobile.on('pageerror', e => mErrs.push(String(e)));
  await mobile.goto(file); await mobile.waitForTimeout(300);
  await I124(mobile,'lab'); await mobile.waitForTimeout(120);
  await mobile.click('[data-exp="pulley"]'); await mobile.waitForTimeout(150);
  /* 24 个实验按钮在 390px 窄屏会把画布顶到 y≈893（视口只有 844），
   * 真人鼠标够不到器材。生成侧给 #expTabs 限高滚动后，画布必须回到视口内。 */
  const mBoard = await mobile.evaluate(() => {
    const r = document.querySelector('#board').getBoundingClientRect();
    return { y: Math.round(r.y), h: Math.round(r.height), vh: innerHeight, scrollY: scrollY };
  });
  ok('390px 窄屏画布仍在视口内（页签限高滚动，没把器材顶出屏幕）',
    mBoard.y < mBoard.vh - 120, JSON.stringify(mBoard));
  const mBefore = await mobile.evaluate(() => {
    const r = document.querySelector('#board .comp[data-type="fixedPulley"]').getBoundingClientRect();
    return { x: r.x, y: r.y };
  });
  const g = await mobile.evaluate(() => {
    const r = document.querySelector('#board .comp[data-type="fixedPulley"]').getBoundingClientRect();
    return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
  });
  await mobile.mouse.move(g.x, g.y); await mobile.mouse.down();
  await mobile.mouse.move(g.x + 25, g.y + 18, { steps: 8 }); await mobile.mouse.up();
  await mobile.waitForTimeout(150);
  const mAfter = await mobile.evaluate(() => {
    const r = document.querySelector('#board .comp[data-type="fixedPulley"]').getBoundingClientRect();
    return { x: r.x, y: r.y };
  });
  ok('手机端也能拖动滑轮装置', Math.abs(mAfter.x - mBefore.x) > 8);
  ok('手机端无脚本错误', mErrs.length === 0, mErrs.join(';'));
  ok('桌面端全程无脚本错误', errs.length === 0, errs.join(';'));

  console.log('结果：' + pass + ' PASS / ' + fail + ' FAIL');
  await browser.close();
  process.exit(fail ? 1 : 0);
})();
