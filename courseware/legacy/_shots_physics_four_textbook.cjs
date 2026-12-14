/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
// 第八十四节截图证据：人教版 2024 八上四套教材验收实验重做 + 做中学闭环
// 全部真人真点（情景按钮／下拉／滑条／记录／写结论）拍出，不靠注入状态
const { chromium } = require('playwright');
const { pathToFileURL } = require('url');
const fs = require('fs');
const crypto = require('crypto');
const path = require('path');

const SHOTS = path.join(__PROJECT_DIR__, 'shots');
const file = pathToFileURL(path.join(__PROJECT_DIR__, '光学实验台.html')).href;
const toc = pathToFileURL(path.join(__PROJECT_DIR__, '初中物理实验室.html')).href;
const list = [];
let pageErrs = 0;
async function shot(p, name, sel) {
  const f = path.join(SHOTS, 'f4-' + name + '.png');
  if (sel) await p.locator(sel).screenshot({ path: f });
  else await p.screenshot({ path: f, fullPage: false });
  list.push({ name, md5: crypto.createHash('md5').update(fs.readFileSync(f)).digest('hex') });
}
const go = async (p, k) => { await p.goto(file + '?exp=' + k); await p.waitForTimeout(280); };
const scene = async (p, k) => { await p.locator('[data-scene="' + k + '"]').click(); await p.waitForTimeout(170); };
const rec = async p => { await p.click('#recBtn'); await p.waitForTimeout(170); };
const rng = (p, id, v) => p.locator(id).evaluate((el, x) => {
  el.value = x; el.dispatchEvent(new Event('input', { bubbles: true }));
}, String(v));

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 1000 } });
  p.on('pageerror', () => pageErrs++);
  p.on('console', m => { if (m.type() === 'error') pageErrs++; });

  /* 光的散射：清水 → 滴牛奶 → 换烟雾 → 白纸衬底 → 迎着光 */
  await go(p, 'scatter');
  await shot(p, '01-sc-full');
  await shot(p, '02-sc-pure', '#board');
  await scene(p, 'sc-milk'); await shot(p, '03-sc-milk', '#board');
  await scene(p, 'sc-smoke'); await shot(p, '04-sc-smoke', '#board');
  await scene(p, 'sc-paper'); await shot(p, '05-sc-paper', '#board');
  await scene(p, 'sc-through'); await shot(p, '06-sc-through', '#board');
  await rng(p, '#scMilk', 8); await p.waitForTimeout(150);
  await shot(p, '07-sc-milk8', '#board');
  await shot(p, '08-sc-controls', '#controls');
  await shot(p, '09-sc-readout', '#readout');
  for (const k of ['sc-pure', 'sc-milk', 'sc-smoke', 'sc-through']) { await scene(p, k); await rec(p); }
  await shot(p, '10-sc-record', '#dataPanel');

  /* 探究光的反射定律：多色笔迹 / 折 NOF / 光路可逆 */
  await go(p, 'reflect');
  await shot(p, '11-rl-full');
  await shot(p, '12-rl-35', '#board');
  await scene(p, 'rl-20'); await rec(p);
  await scene(p, 'rl-40'); await rec(p);
  await scene(p, 'rl-60'); await rec(p);
  await shot(p, '13-rl-traces', '#board');
  await scene(p, 'rl-fold'); await shot(p, '14-rl-fold', '#board');
  await scene(p, 'rl-reverse'); await shot(p, '15-rl-reverse', '#board');
  await shot(p, '16-rl-controls', '#controls');
  await shot(p, '17-rl-readout', '#readout');
  await rec(p); await shot(p, '18-rl-record', '#dataPanel');

  /* 探究平面镜成像的特点：等效替代 / 光屏 / 换蜡烛 / 错误对照 */
  await go(p, 'mirror');
  await shot(p, '19-mi-full');
  await shot(p, '20-mi-match', '#board');
  await scene(p, 'mi-screen'); await shot(p, '21-mi-screen', '#board');
  await scene(p, 'mi-candle'); await shot(p, '22-mi-long-candle', '#board');
  await scene(p, 'mi-tilt'); await shot(p, '23-mi-tilt', '#board');
  await scene(p, 'mi-thick'); await shot(p, '24-mi-thick', '#board');
  await scene(p, 'mi-mark'); await rng(p, '#pRange', 40); await p.waitForTimeout(150);
  await shot(p, '25-mi-u40', '#board');
  await shot(p, '26-mi-readout', '#readout');
  await rec(p); await shot(p, '27-mi-record', '#dataPanel');

  /* 小孔成像：逐点光线 / 孔到膜 / 孔形 / 孔太大 */
  await go(p, 'pinhole');
  await shot(p, '28-ph-full');
  await shot(p, '29-ph-round', '#board');
  await scene(p, 'ph-far'); await shot(p, '30-ph-far', '#board');
  await scene(p, 'ph-triangle'); await shot(p, '31-ph-triangle', '#board');
  await scene(p, 'ph-square'); await shot(p, '32-ph-square', '#board');
  await scene(p, 'ph-big'); await shot(p, '33-ph-big', '#board');
  await shot(p, '34-ph-readout', '#readout');
  await scene(p, 'ph-round'); await rec(p);
  await scene(p, 'ph-far'); await rec(p);
  await shot(p, '35-ph-record', '#dataPanel');

  /* 做中学闭环：猜想→记录→自己写结论 */
  await p.click('[data-view="quest"]'); await p.waitForTimeout(160);
  await shot(p, '36-quests', '#quests');
  await p.locator('#q-q31 input[name="g-q31"][value="1"]').check(); await p.waitForTimeout(120);
  await p.click('#q-q31 [data-load]'); await p.waitForTimeout(150);
  await p.click('[data-view="lab"]'); await p.waitForTimeout(160);
  await rec(p);
  await p.click('#reportBtn'); await p.waitForTimeout(180);
  await shot(p, '37-report', '#reportHost');
  await p.fill('#conclusionText', '小孔成的是倒立的实像，因为光沿直线传播，上下光线穿过小孔后对调；孔太大就只剩光斑。');
  await p.waitForTimeout(180);
  await shot(p, '38-conclusion', '#reportHost');

  /* 目录、手机端、旧页零退化 */
  await p.goto(toc); await p.waitForTimeout(300);
  await shot(p, '39-toc-chapter4');
  await p.setViewportSize({ width: 390, height: 844 });
  await go(p, 'scatter'); await shot(p, '40-mobile-scatter');
  await go(p, 'pinhole'); await shot(p, '41-mobile-pinhole', '#board');
  await p.setViewportSize({ width: 1440, height: 1000 });
  await go(p, 'straightLine'); await shot(p, '42-old-straight', '#board');
  await go(p, 'lensAction'); await shot(p, '43-old-lens', '#board');

  const uniq = new Set(list.map(x => x.md5)).size;
  console.log('截图 ' + list.length + ' 张 / md5 唯一 ' + uniq + ' / 页面错误 ' + pageErrs);
  list.forEach(x => console.log('  f4-' + x.name + '.png ' + x.md5.slice(0, 8)));
  await b.close();
  if (uniq !== list.length || pageErrs) process.exit(1);
})().catch(e => { console.error('FATAL', e); process.exit(1); });
