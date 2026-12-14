/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 「纸片盖杯口 / 水落到桌面」「放低左杯 U 管不脱开」交付截图。
 * 证据链：准备（纸片在上）→ 倒置（纸片在下托住水）→ 拿走纸片（水柱连杯口与桌面）
 * → 水流完（水洼贴桌面顶）→ 连通器四档升降接口全贴合 → 主题文件 / 窄窗。
 * 裁特写按文档坐标裁整页图；末尾自动 md5 查重，不允许任何重复帧。
 */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const url = f => 'file://' + path.join(__PROJECT_DIR__, f);
const shot = n => path.join(__PROJECT_DIR__, 'shots', n);
const names = [];

(async () => {
  const b = await chromium.launch();
  const errs = [];
  const open = async (f, width = 1440, height = 1000) => {
    const p = await b.newPage({ viewport: { width, height } });
    p.on('pageerror', e => errs.push(f + ' :: ' + String(e)));
    await p.goto(url(f)); await p.waitForTimeout(350);
    await p.click('.tab[data-view="lab"]'); await p.waitForTimeout(160);
    return p;
  };
  const full = async (p, name) => {
    await p.evaluate(() => scrollTo(0, 0));
    await p.screenshot({ path: shot(name), fullPage: true }); names.push(name);
  };
  const clip = async (p, name, sel = '#board') => {
    const r = await p.evaluate(s => {
      const e = document.querySelector(s).getBoundingClientRect();
      return { x: e.left + scrollX, y: e.top + scrollY, width: e.width, height: e.height };
    }, sel);
    await p.screenshot({ path: shot(name), fullPage: true, clip: r }); names.push(name);
  };
  /* 按画布局部比例裁一块：杯子下半部＋桌面＋水柱的放大特写 */
  const lower = async (p, name) => {
    const r = await p.evaluate(() => {
      const e = document.querySelector('#board').getBoundingClientRect();
      const l = e.left + scrollX, t = e.top + scrollY;
      return { x: l + e.width * 0.28, y: t + e.height * 0.48,
        width: e.width * 0.44, height: e.height * 0.44 };
    });
    await p.screenshot({ path: shot(name), fullPage: true, clip: r }); names.push(name);
  };
  /* 操作按钮会弹 2.6 s 的提示浮层，正好盖住画布底部的教材说明。
   * 截图前用宿主自己的 hideToast() 收掉浮层（提示内容另有专项验证，
   * 这里只保证拍到的是课件真实渲染的装置，不是被浮层挡住的残图）。 */
  const hush = p => p.evaluate(() => {
    if (typeof hideToast === 'function') hideToast();
    /* 只移除 .on 还会留下淡出过渡中的圆角残影（放大截图里盖住一个字），
     * 截图期间直接把这个浮层藏掉，别靠等时间碰运气。 */
    const t = document.querySelector('#toast');
    if (t) { t.classList.remove('on'); t.style.display = 'none'; }
  });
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

  const p = await open('力学实验台.html');
  await go(p, 'waterTricks');
  await setSel(p, 'scene', 'paper'); await p.waitForTimeout(220);
  await clip(p, 'paper-link-01-ready.png');
  await p.click('[data-paper-act="flip"]'); await p.waitForTimeout(1300);
  await hush(p); await p.waitForTimeout(80);
  await clip(p, 'paper-link-02-flipped.png');
  await lower(p, 'paper-link-03-sheet-under-water.png');
  await full(p, 'paper-link-04-flipped-full.png');
  await p.click('[data-paper-act="remove"]');
  await hush(p);
  await p.waitForTimeout(220);
  await clip(p, 'paper-link-05-pouring-stream.png');
  await lower(p, 'paper-link-06-stream-closeup.png');
  await p.waitForTimeout(500);
  await clip(p, 'paper-link-07-pouring-late.png');
  await p.waitForTimeout(1300);
  await clip(p, 'paper-link-08-empty-puddle-on-table.png');
  const emptyOK = await p.evaluate(() => !!document.querySelector('#board [data-paper-puddle]')
    && !document.querySelector('#board [data-paper-stream]'));
  if (!emptyOK) console.log('!! 末帧没拍到「水洼在桌面、水柱已收起」：请检查状态机（不许静默跳过）');

  await setSel(p, 'scene', 'linked'); await p.waitForTimeout(220);
  await clip(p, 'paper-link-09-linked-lift0.png');
  for (const [lift, tag] of [[-40, '10'], [-30, '11'], [70, '12']]) {
    const okSet = await setRange(p, 'lift', lift);
    if (!okSet) console.log(`!! lift=${lift} 滑杆没找到，跳过这一档（不许静默跳过）`);
    await p.waitForTimeout(180);
    await clip(p, `paper-link-${tag}-linked-lift${lift < 0 ? 'down' + (-lift) : lift}.png`);
  }
  await lower(p, 'paper-link-13-linked-port-closeup.png');
  await p.close();

  const pt = await open('力学-压强.html');
  await go(pt, 'waterTricks'); await setSel(pt, 'scene', 'paper'); await pt.waitForTimeout(220);
  await full(pt, 'paper-link-14-topic-file.png');
  await pt.close();

  const p8 = await open('力学实验台.html', 800, 1000);
  await go(p8, 'waterTricks'); await setSel(p8, 'scene', 'paper'); await p8.waitForTimeout(220);
  await p8.click('[data-paper-act="flip"]'); await p8.waitForTimeout(1300);
  await hush(p8); await p8.waitForTimeout(80);
  await full(p8, 'paper-link-15-800px.png');
  await p8.close();

  const hashes = {};
  const dup = [];
  for (const n of names) {
    const h = crypto.createHash('md5').update(fs.readFileSync(shot(n))).digest('hex');
    if (hashes[h]) dup.push(`${n} == ${hashes[h]}`);
    hashes[h] = n;
  }
  console.log(`截图 ${names.length} 张，重复帧 ${dup.length} 张，页面错误 ${errs.length} 条`);
  if (dup.length) console.log('DUP ' + JSON.stringify(dup));
  if (errs.length) console.log('ERR ' + JSON.stringify(errs));
  await b.close();
  process.exit(dup.length || errs.length ? 1 : 0);
})();
