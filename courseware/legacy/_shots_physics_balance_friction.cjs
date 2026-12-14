/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 人教版八下 8.2《二力平衡的条件》/ 8.3《摩擦力》截图证据：
 * 四个控制变量动作、逐帧放手现象、教材记录表、砝码与接触面积真的变、
 * 调零/匀速闸门、拉木板改进、两个主题单文件、1280 宽控件区。
 * 每帧查重复（重复＝没真的换状态）与页面脚本错误；整页截图先回页顶。
 */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const url = f => 'file://' + path.join(__PROJECT_DIR__, f);
const dir = path.join(__PROJECT_DIR__, 'shots');
const shots = [], errs = [];
const shot = async (p, name, opts) => {
  const f = path.join(dir, name);
  await p.evaluate(() => {
    const t = document.querySelector('#toast'); if (t) t.style.display = 'none';
    window.scrollTo(0, 0);
  });
  await p.screenshot(Object.assign({ path: f, fullPage: true }, opts || {}));
  shots.push({ name, md5: crypto.createHash('md5').update(fs.readFileSync(f)).digest('hex') });
};
const elShot = async (p, sel, name) => {
  const f = path.join(dir, name);
  await p.evaluate(() => {
    const t = document.querySelector('#toast'); if (t) t.style.display = 'none';
    window.scrollTo(0, 0);
  });
  await p.locator(sel).screenshot({ path: f });
  shots.push({ name, md5: crypto.createHash('md5').update(fs.readFileSync(f)).digest('hex') });
};
const open = async (b, file, w) => {
  const c = await b.newContext({ viewport: { width: w || 1440, height: 1000 } });
  const p = await c.newPage();
  p.on('pageerror', e => errs.push(file + ':' + String(e)));
  p.on('console', m => { if (m.type() === 'error') errs.push(file + ':console:' + m.text()); });
  await p.goto(url(file)); await p.waitForTimeout(400);
  await p.click('.tab[data-view="lab"]'); await p.waitForTimeout(160);
  return { p, c };
};
const go = (p, k) => p.locator(`[data-exp="${k}"]`).click().then(() => p.waitForTimeout(220));
const setSel = (p, k, v) => p.evaluate(([k, v]) => {
  const n = document.querySelector(`#controls select[data-key="${k}"]`);
  if (!n) return false; n.value = v; n.dispatchEvent(new Event('change', { bubbles: true })); return true;
}, [k, v]);
const setRange = (p, k, v) => p.evaluate(([k, v]) => {
  const n = document.querySelector(`#controls input[data-key="${k}"]`);
  if (!n) return false; n.value = String(v); n.dispatchEvent(new Event('input', { bubbles: true })); return true;
}, [k, v]);
/* 真点「开始实验」并等跑完，再用真按钮记一组；不直接改 labMotion.done 造假证据。 */
const runAndRecord = async (p, dur) => {
  await p.click('#motionBtn');
  await p.waitForTimeout(dur);
  await p.click('#labRec');
  await p.waitForTimeout(160);
};

(async () => {
  const b = await chromium.launch();
  /* ---- 总复习版：8.2 二力平衡 ---- */
  {
    const { p, c } = await open(b, '力学实验台.html');
    await go(p, 'balance2');
    await shot(p, 'bf-01-balance-first.png');
    await elShot(p, '#board', 'bf-02-balance-board.png');

    await setRange(p, 'right', 1); await p.waitForTimeout(180);
    await shot(p, 'bf-03-balance-unequal.png');
    await setRange(p, 'right', 2); await setSel(p, 'sameSide', 'true'); await p.waitForTimeout(180);
    await shot(p, 'bf-04-balance-sameside.png');
    await setSel(p, 'sameSide', 'false'); await setRange(p, 'twist', 25); await p.waitForTimeout(180);
    await shot(p, 'bf-05-balance-twist.png');
    await p.click('#motionBtn'); await p.waitForTimeout(700);
    await elShot(p, '#board', 'bf-06-balance-twist-mid.png');
    await p.waitForTimeout(1200);
    await setRange(p, 'twist', 0); await setSel(p, 'cut', 'true'); await p.waitForTimeout(180);
    await shot(p, 'bf-07-balance-cut.png');
    await runAndRecord(p, 1750);
    await elShot(p, '#dataPanel', 'bf-08-balance-table.png');

    /* 五组做齐（四个动作 + 一组平衡）看记录表与关系图 */
    await setSel(p, 'cut', 'false'); await runAndRecord(p, 1750);
    await setRange(p, 'right', 1); await runAndRecord(p, 1750);
    await setRange(p, 'right', 2); await setSel(p, 'sameSide', 'true'); await runAndRecord(p, 1750);
    await setSel(p, 'sameSide', 'false'); await setRange(p, 'twist', 20); await runAndRecord(p, 1750);
    await shot(p, 'bf-09-balance-5rows.png');
    await elShot(p, '#dataPanel', 'bf-10-balance-table-full.png');
    await c.close();
  }

  /* ---- 总复习版：8.3 摩擦力 ---- */
  {
    const { p, c } = await open(b, '力学实验台.html');
    await go(p, 'friction');
    await shot(p, 'bf-11-friction-first.png');
    await elShot(p, '#board', 'bf-12-friction-board.png');
    await setRange(p, 'weights', 3); await p.waitForTimeout(180);
    await shot(p, 'bf-13-friction-weights.png');
    await setSel(p, 'placement', 'side'); await p.waitForTimeout(180);
    await shot(p, 'bf-14-friction-side.png');
    await setSel(p, 'placement', 'flat'); await setSel(p, 'surface', 'towel'); await p.waitForTimeout(180);
    await shot(p, 'bf-15-friction-towel.png');
    await setSel(p, 'surface', 'wood'); await setSel(p, 'zeroed', 'false'); await p.waitForTimeout(180);
    await shot(p, 'bf-16-friction-notzeroed.png');
    await setSel(p, 'zeroed', 'true'); await setSel(p, 'pull', 'jerky'); await p.waitForTimeout(180);
    await p.click('#motionBtn'); await p.waitForTimeout(900);
    await elShot(p, '#board', 'bf-17-friction-jerky-mid.png');
    await p.waitForTimeout(2300);
    await setSel(p, 'pull', 'uniform'); await setSel(p, 'method', 'pullBoard'); await p.waitForTimeout(180);
    await shot(p, 'bf-18-friction-pullboard.png');
    await setSel(p, 'method', 'pullBlock'); await runAndRecord(p, 3200);
    await setRange(p, 'weights', 1); await runAndRecord(p, 3200);
    await setRange(p, 'weights', 1); await setSel(p, 'surface', 'towel'); await runAndRecord(p, 3200);
    await shot(p, 'bf-19-friction-3rows.png');
    await elShot(p, '#dataPanel', 'bf-20-friction-table.png');
    await c.close();
  }

  /* ---- 主题单文件与窄视口 ---- */
  {
    const { p, c } = await open(b, '力学-运动与力.html');
    await go(p, 'balance2');
    await shot(p, 'bf-21-motion-file-balance.png');
    await go(p, 'friction');
    await shot(p, 'bf-22-motion-file-friction.png');
    await c.close();
  }
  {
    const { p, c } = await open(b, '力学实验台.html', 1280);
    await go(p, 'friction');
    await elShot(p, '#controls', 'bf-23-controls-1280.png');
    await c.close();
  }

  const md5s = shots.map(s => s.md5);
  console.log('截图 ' + shots.length + ' 张；重复帧 ' + (shots.length - new Set(md5s).size) + '；页面错误 ' + errs.length);
  if (errs.length) console.log(errs.slice(0, 6).join('\n'));
  shots.forEach(s => console.log('  ' + s.name + ' · ' + s.md5.slice(0, 10)));
  await b.close();
})();
