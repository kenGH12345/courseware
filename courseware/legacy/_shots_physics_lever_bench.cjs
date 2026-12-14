/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 杠杆对标优化后的画面证据（1280 宽，2 倍清晰度） */
const { chromium } = require('playwright');
const path = require('path');
const url = f => 'file://' + path.join(__PROJECT_DIR__, f);
const shots = n => path.join(__PROJECT_DIR__, 'shots', n);
const setRange = (p, key, v) => p.evaluate(([k, val]) => {
  const n = document.querySelector('#controls input[data-key="' + k + '"]');
  n.value = String(val); n.dispatchEvent(new Event('input', { bubbles: true }));
}, [key, v]);
const drag = (p, side, arm) => p.evaluate(([side, arm]) => {
  const svg = document.querySelector('#board');
  const g = svg.querySelector(`[data-lever-weight="${side}"]`);
  const rot = svg.querySelector('.comp[data-type="lever"] g[transform]');
  const r = svg.getBoundingClientRect(), pivot = Number(rot.dataset.pivot), py = Number(rot.dataset.py);
  const ev = (type, x, y, target) => (target || window).dispatchEvent(new PointerEvent(type, {
    bubbles: true, pointerId: 1,
    clientX: r.left + x * r.width / 960, clientY: r.top + y * r.height / 600
  }));
  ev('pointerdown', Number(g.dataset.cx), py + 40, g);
  ev('pointermove', pivot + (side === 'left' ? -1 : 1) * arm * 400, py + 40);
  ev('pointerup', pivot + (side === 'left' ? -1 : 1) * arm * 400, py + 40);
}, [side, arm]);
const rec = p => p.evaluate(() => document.querySelector('#labRec').click());
(async () => {
  const b = await chromium.launch();
  const errs = [];
  const open = async file => {
    const p = await b.newPage({ viewport: { width: 1280, height: 1000 }, deviceScaleFactor: 2 });
    p.on('pageerror', e => errs.push(String(e)));
    await p.goto(url(file)); await p.waitForTimeout(320);
    await p.click('[data-view="lab"]'); await p.waitForTimeout(180);
    await p.click('[data-exp="lever"]'); await p.waitForTimeout(220);
    return p;
  };
  const top = async p => { await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(110); };
  const full = async (p, name) => { await top(p); await p.screenshot({ path: shots(name), fullPage: true }); };
  const el = async (p, sel, name) => {
    await top(p);
    // SVG 的 <g> 用 Playwright 的 boundingBox() 会一直等「可见」直到超时，
    // 以前用 .catch(()=>{}) 吞掉，结果 03 特写根本没生成却没人发现。
    // 统一改用浏览器里的真实矩形，拍不到就明确报出来。
    const box = await p.evaluate(s => {
      const e = document.querySelector(s); if (!e) return null;
      const r = e.getBoundingClientRect();
      return r.width > 1 && r.height > 1 ? { x: r.x, y: r.y, width: r.width, height: r.height } : null;
    }, sel);
    if (!box) { console.log('（跳过）找不到可见矩形：' + sel); return; }
    await p.screenshot({ path: shots(name),
      clip: { x: box.x, y: box.y, width: box.width, height: box.height } });
  };

  const p = await open('力学-简单机械.html');
  await full(p, 'lever-01-default-full.png');
  await el(p, '#board', 'lever-02-board-default.png');
  // 必须带 #board：不带前缀会先命中自由搭建画布里那件隐藏的杠杆（rect 全 0），
  // 于是特写静默拍不出来。
  await el(p, '#board .comp[data-type="lever"]', 'lever-03-board-closeup.png');

  await setRange(p, 'F1', 8); await p.waitForTimeout(280);
  await full(p, 'lever-04-tilted-full.png');
  await el(p, '#board', 'lever-05-tilted-board.png');
  await rec(p); await p.waitForTimeout(140);
  await full(p, 'lever-06-blocked-toast.png');

  await drag(p, 'left', 0.1); await p.waitForTimeout(240);
  await full(p, 'lever-07-after-drag.png');

  // 三组不同的平衡数据
  await setRange(p, 'F1', 2); await setRange(p, 'F2', 4);
  await drag(p, 'left', 0.4); await drag(p, 'right', 0.2); await p.waitForTimeout(200);
  await rec(p); await p.waitForTimeout(160);
  await setRange(p, 'F2', 8); await p.waitForTimeout(140);
  await drag(p, 'right', 0.1); await p.waitForTimeout(200);
  await rec(p); await p.waitForTimeout(160);
  await setRange(p, 'F1', 4); await p.waitForTimeout(140);
  await drag(p, 'left', 0.2); await p.waitForTimeout(200);
  await rec(p);
  // 让上一步「没打平」的黑色提示条自然消散再截：否则三组已记满的图里
  // 还挂着一句「还没水平平衡」，看图的人会以为记录其实失败了。
  await p.waitForTimeout(3000);
  await full(p, 'lever-08-three-records.png');
  await el(p, '#dataPanel', 'lever-09-data-panel.png');
  await p.close();

  // 自由搭建页也有同一套可拖钩码
  const q = await open('力学实验台.html');
  await q.click('[data-view="build"]'); await q.waitForTimeout(200);
  await q.click('[data-preset="lever"]'); await q.waitForTimeout(240);
  await full(q, 'lever-10-build.png');
  await q.close();
  console.log('杠杆截图完成，脚本错误：' + JSON.stringify(errs));
  await b.close();
})();
