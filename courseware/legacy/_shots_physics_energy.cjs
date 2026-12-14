/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 两个机械能实验的交付截图：静止／运动／反例／自由搭建／主题单文件／特写。 */
const { chromium } = require('playwright');
const path = require('path');
const url = f => 'file://' + path.join(__PROJECT_DIR__, f);
const shot = n => path.join(__PROJECT_DIR__, 'shots', n);

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 2 });
  const errs = [];
  p.on('pageerror', e => errs.push(String(e)));
  p.on('console', m => { if (m.type() === 'error') errs.push('console:' + m.text()); });
  const full = async n => p.screenshot({ path: shot(n), fullPage: true });
  const clipBoard = async (n, h = 260) => {
    const box = await p.locator('#board').boundingBox();
    await p.screenshot({ path: shot(n), clip: { x: box.x, y: box.y, width: box.width, height: h } });
  };
  const go = async k => { await p.locator('[data-exp="' + k + '"]').click(); await p.waitForTimeout(200); };
  const setR = async (k, v) => p.evaluate(([k, v]) => {
    const el = document.querySelector('#controls [data-key="' + k + '"]');
    el.value = String(v); el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
  }, [k, v]);

  await p.goto(url('力学实验台.html')); await p.waitForTimeout(260);
  await p.click('[data-view="lab"]'); await p.waitForTimeout(160);
  await go('energySkate');
  await full('energy-01-skate-idle.png');
  await clipBoard('energy-02-skate-bar-closeup.png');
  await p.click('#motionBtn'); await p.waitForTimeout(1100);
  await full('energy-03-skate-running.png');
  await p.click('#motionBtn'); await p.waitForTimeout(120);
  await setR('mu', 0.12); await p.waitForTimeout(120);
  await p.click('#motionBtn'); await p.waitForTimeout(2400);
  await full('energy-04-skate-friction-stop.png');
  await p.click('#motionBtn'); await p.waitForTimeout(120);
  await setR('mu', 0); await setR('preset', 'twin'); await p.waitForTimeout(160);
  await full('energy-05-skate-twin-track.png');

  // 「为什么会停在斜坡上」：旧版 8 s 一到就冻帧；现在跑到内核真的说停为止。
  await setR('mu', 0.02); await setR('preset', 'bowl'); await p.waitForTimeout(140);
  await p.click('#motionBtn'); await p.waitForTimeout(120);
  await p.evaluate(() => { labMotion.u = 9.0; labTick(performance.now(), motionCfg()); });
  await full('energy-17-skate-past-8s.png');
  await p.evaluate(() => { labMotion.u = 14.3; labTick(performance.now(), motionCfg()); });
  await full('energy-18-skate-natural-stop.png');
  await p.evaluate(() => { if (labMotion.running) document.querySelector('#motionBtn').click(); });

  await go('springDrop');
  await full('energy-06-spring-release.png');
  await clipBoard('energy-07-spring-bar-closeup.png');
  for (const [key, n] of [['contact','08'],['eq','09'],['lowest','10']]) {
    await p.locator('[data-energy-jump="' + key + '"]').click(); await p.waitForTimeout(160);
    await full('energy-' + n + '-spring-' + key + '.png');
  }
  await p.locator('[data-energy-jump="release"]').click(); await p.waitForTimeout(120);
  await p.click('#motionBtn'); await p.waitForTimeout(330);
  await full('energy-11-spring-running.png');
  await p.click('#motionBtn'); await p.waitForTimeout(120);
  // 反例：k 太小压到底
  await p.evaluate(() => { state.p = { k: 80, height: 34, mass: 1.5 }; renderControls(); recalc(); });
  await p.waitForTimeout(160);
  await p.locator('[data-energy-jump="lowest"]').click(); await p.waitForTimeout(160);
  await full('energy-12-spring-bottomed.png');
  await clipBoard('energy-13-spring-bottomed-closeup.png', 664);
  // 「弹了几下就不动了」：旧版 3.2 s 冻在 x=14.0 cm；现在理想无阻尼继续循环。
  await p.evaluate(() => { state.p = { k: 200, height: 25, mass: 0.9 }; renderControls(); recalc(); });
  await p.waitForTimeout(140);
  await p.click('#motionBtn'); await p.waitForTimeout(120);
  await p.evaluate(() => { labMotion.u = 3.6; labTick(performance.now(), motionCfg()); });
  await full('energy-19-spring-past-3.2s.png');
  await p.evaluate(() => { labMotion.u = 8.0; labTick(performance.now(), motionCfg()); });
  await full('energy-20-spring-still-cycling.png');
  await p.evaluate(() => { if (labMotion.running) document.querySelector('#motionBtn').click(); });

  await p.click('[data-view="build"]'); await p.waitForTimeout(160);
  await p.locator('#buildExamples [data-preset="energySkate"]').click(); await p.waitForTimeout(180);
  await full('energy-14-build-skate.png');
  await p.locator('#buildExamples [data-preset="springDrop"]').click(); await p.waitForTimeout(180);
  await full('energy-15-build-spring.png');
  await p.close();

  // 主题单文件：机械能 · 简单机械（5 个实验）
  const t = await b.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 2 });
  await t.goto(url('力学-简单机械.html')); await t.waitForTimeout(240);
  await t.click('[data-view="lab"]'); await t.waitForTimeout(160);
  await t.locator('[data-exp="energySkate"]').click(); await t.waitForTimeout(180);
  await t.screenshot({ path: shot('energy-16-topic-machine.png'), fullPage: true });
  await t.close();

  console.log('shots done; page errors =', errs.length, errs.slice(0, 3).join(' | '));
  await b.close();
})();
