/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 「弹簧改参数继续动 + 画布不抖」交付截图。
 * 关键证据是成对的：改参数那一帧 vs 400ms 后，球确实还在动；
 * 以及 800/1100 宽下「定在坡上」那段 3 行解释完整显示、没被固定高度裁掉。 */
const { chromium } = require('playwright');
const path = require('path');
const url = f => 'file://' + path.join(__PROJECT_DIR__, f);
const shot = n => path.join(__PROJECT_DIR__, 'shots', n);

(async () => {
  const b = await chromium.launch();
  const errs = [];
  const full = async (p, n) => {
    await p.evaluate(() => window.scrollTo(0, 0));
    await p.waitForTimeout(90);
    await p.screenshot({ path: shot(n), fullPage: true });
  };
  const clip = async (p, sel, n, pad = 12) => {
    const box = await p.locator(sel).boundingBox();
    if (!box) throw new Error('截图矩形拿不到：' + sel);
    await p.screenshot({ path: shot(n), clip: {
      x: Math.max(0, box.x - pad), y: Math.max(0, box.y - pad),
      width: box.width + pad * 2, height: box.height + pad * 2 } });
  };
  const newPage = async (w = 1440) => {
    const p = await b.newPage({ viewport: { width: w, height: 1000 }, deviceScaleFactor: 2 });
    p.on('pageerror', e => errs.push(String(e)));
    p.on('console', m => { if (m.type() === 'error') errs.push('console:' + m.text()); });
    return p;
  };
  const go = async (p, exp) => { await p.locator(`[data-exp="${exp}"]`).click(); await p.waitForTimeout(190); };
  const setR = (p, k, v) => p.evaluate(([k, v]) => {
    const el = document.querySelector('#controls [data-key="' + k + '"]');
    el.value = String(v); el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
  }, [k, v]);

  const p = await newPage();
  await p.goto(url('力学实验台.html')); await p.waitForTimeout(260);
  await p.click('[data-view="lab"]'); await p.waitForTimeout(160);
  await go(p, 'springDrop');
  await full(p, 'spring-resume-01-idle.png');
  await clip(p, '#motionBar', 'spring-resume-02-motionbar-idle.png');

  await p.click('#motionBtn'); await p.waitForTimeout(900);
  await full(p, 'spring-resume-03-running.png');
  await clip(p, '#motionBar', 'spring-resume-04-motionbar-running.png');

  /* 改参数那一帧 vs 之后几帧：动画没被清掉，球继续动。
   * 第一版只拍「改参数瞬间 + 430ms」，两帧恰好差一个周期（k=240 时约 0.66s），
   * 球都回到释放点附近，静态截图看不出在动。改成 160ms 一帧 + 等到球明显
   * 落进压缩段再拍一帧，三帧连起来才是能站住的证据。 */
  const waitBall = (cmp, v) => p.waitForFunction(([cmp, v]) => {
    const ball = document.querySelector('[data-spring-ball]');
    if (!ball) return false;
    const y = Number(ball.getAttribute('data-ball-y'));
    return cmp === 'low' ? y > v : y < v;
  }, [cmp, v], { timeout: 4000 }).catch(() => {});
  await setR(p, 'k', 240);
  await full(p, 'spring-resume-05-just-after-k.png');
  // 等到球真的压进弹簧，再等到它弹回空中：两张位置必然不同，不靠时间碰运气
  await waitBall('low', 250);
  await full(p, 'spring-resume-06-ball-compressing.png');
  await clip(p, '#motionBar', 'spring-resume-07-motionbar-after-k.png');
  await waitBall('high', 170);
  await full(p, 'spring-resume-18-ball-back-in-air.png');
  await clip(p, '#motionBar', 'spring-resume-19-motionbar-ball-moving.png');
  await setR(p, 'mass', 1.1); await p.waitForTimeout(420);
  await full(p, 'spring-resume-08-after-mass.png');

  // 切到自由搭建再回来：不是重做实验，球没跳回释放点
  await p.evaluate(() => { switchView('build'); switchView('lab'); });
  await p.waitForTimeout(220);
  await full(p, 'spring-resume-09-switch-view-back.png');

  // 压到底判无效 → 改参数才重做一次
  await p.evaluate(() => { if (labMotion.running) document.querySelector('#motionBtn').click(); });
  await setR(p, 'k', 80); await setR(p, 'height', 34); await setR(p, 'mass', 1.5);
  await p.click('#motionBtn'); await p.waitForTimeout(1500);
  await full(p, 'spring-resume-10-bottomed.png');
  await setR(p, 'k', 200); await p.waitForTimeout(300);
  await full(p, 'spring-resume-11-bottomed-redo.png');
  await p.evaluate(() => { if (labMotion.running) document.querySelector('#motionBtn').click(); });

  // 滑板改摩擦系数后继续滑
  await go(p, 'energySkate');
  await p.click('#motionBtn'); await p.waitForTimeout(800);
  await setR(p, 'mu', 0.04); await p.waitForTimeout(420);
  await full(p, 'spring-resume-12-skate-after-mu.png');
  await p.evaluate(() => { if (labMotion.running) document.querySelector('#motionBtn').click(); });
  await p.close();

  // 800 / 1100 宽下「静摩擦定在坡上」那段 3 行教材澄清完整显示
  for (const w of [800, 1100]) {
    const q = await newPage(w);
    await q.goto(url('力学实验台.html')); await q.waitForTimeout(240);
    await q.click('[data-view="lab"]'); await q.waitForTimeout(150);
    await go(q, 'energySkate');
    await setR(q, 'mu', 0.12);
    await q.click('#motionBtn');
    await q.waitForFunction(() => labMotion.done === true, null, { timeout: 7000 }).catch(() => {});
    await full(q, `spring-resume-${w === 800 ? '13' : '14'}-on-slope-${w}.png`);
    await clip(q, '#motionBar', `spring-resume-${w === 800 ? '15' : '16'}-on-slope-bar-${w}.png`);
    await q.close();
  }

  // 按课时发的主题单文件同源
  const m = await newPage(1280);
  await m.goto(url('力学-简单机械.html')); await m.waitForTimeout(240);
  await m.click('[data-view="lab"]'); await m.waitForTimeout(150);
  await go(m, 'springDrop');
  await m.click('#motionBtn'); await m.waitForTimeout(700);
  await setR(m, 'k', 240); await m.waitForTimeout(400);
  await full(m, 'spring-resume-17-machine-topic.png');
  await m.close();

  await b.close();
  console.log('页面错误 / console error：', errs.length, errs.slice(0, 5).join(' | '));
})();
