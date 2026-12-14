/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 「弹簧改成保存位置/速度的状态积分」交付截图。
 *
 * 最强证据是暂停状态下把 k 从 200 改到 260，同一个 JS 任务里量到
 * 小球的 y/v、data-ball-y 与屏幕矩形一点没动（旧版会瞬移到另一条积分路径上）。
 * 两张画布特写不会像素相同——k 变了，能量条与读数本来就该跟着变，
 * 所以这里用「球元素矩形不变」当证据，不靠 md5 相同。
 * 点「继续」后再拍一张，证明它接着这一帧往下走、没有回释放点。
 *
 * 另一组是「数据无效」例外：改到理论压缩超量程时从释放点重做一次并写明原因，
 * 不把不能拿来守恒比较的数据硬接着算。
 *
 * 裁特写按文档坐标裁整页图（避开窄窗越界，也避开元素自身截图读不到逐帧文字）；
 * 末尾自动 md5 查重，只允许「暂停改参数前后」那一对故意相同。
 */
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), crypto = require('crypto');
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
  const clip = async (p, sel, n, pad = 14) => {
    const box = await p.evaluate(s => {
      const e = document.querySelector(s);
      if (!e) return null;
      const r = e.getBoundingClientRect();
      return { x: r.left + window.scrollX, y: r.top + window.scrollY,
        width: r.width, height: r.height };
    }, sel);
    if (!box || box.width < 1 || box.height < 1) throw new Error('截图矩形拿不到：' + sel);
    await p.screenshot({ path: shot(n), fullPage: true, clip: {
      x: Math.max(0, box.x - pad), y: Math.max(0, box.y - pad),
      width: box.width + pad * 2, height: box.height + pad * 2 } });
  };
  const newPage = async (w = 1440) => {
    const p = await b.newPage({ viewport: { width: w, height: 1000 }, deviceScaleFactor: 2 });
    p.on('pageerror', e => errs.push(String(e)));
    p.on('console', m => { if (m.type() === 'error') errs.push('console:' + m.text()); });
    return p;
  };
  const open = async (p, file, exp) => {
    await p.goto(url(file)); await p.waitForTimeout(260);
    await p.click('.tab[data-view="lab"]'); await p.waitForTimeout(160);
    await p.click(`#expTabs [data-exp="${exp}"]`); await p.waitForTimeout(190);
  };
  const setR = (p, k, v) => p.locator(`#controls input[data-key="${k}"]`).evaluate((el, val) => {
    el.value = String(val); el.dispatchEvent(new Event('input', { bubbles: true }));
  }, v);
  const resetAll = async p => {
    await p.evaluate(() => resetLabMotion());
    for (const [k, v] of [['k', 200], ['height', 25], ['mass', 1]]) await setR(p, k, v);
    await p.evaluate(() => resetLabMotion());
  };
  const state = p => p.evaluate(() => ({
    y: labMotion.st ? +labMotion.st.y.toFixed(5) : null,
    v: labMotion.st ? +labMotion.st.v.toFixed(4) : null,
    u: +labMotion.u.toFixed(3), running: labMotion.running,
    ballY: +document.querySelector('[data-spring-ball]').getAttribute('data-ball-y'),
    btn: document.querySelector('#motionBtn').textContent,
    hint: document.querySelector('#motionHint').textContent.slice(0, 46)
  }));
  /* 同一个 JS 任务里读前 → 改 → 读后：隔开会让 rAF 推进，把推进误当成改参跳变。 */
  const change = (p, k, v) => p.evaluate(([k, v]) => {
    const el = document.querySelector('#controls [data-key="' + k + '"]');
    const rect = () => {
      const e = document.querySelector('#board [data-spring-ball="1"] circle');
      if (!e) return null;
      const r = e.getBoundingClientRect();
      return [Math.round(r.x * 100) / 100, Math.round(r.y * 100) / 100];
    };
    const read = () => ({ y: labMotion.st ? labMotion.st.y : null,
      v: labMotion.st ? labMotion.st.v : null, u: labMotion.u, rect: rect(),
      ballY: +document.querySelector('[data-spring-ball]').getAttribute('data-ball-y') });
    const before = read();
    el.value = String(v); el.dispatchEvent(new Event('input', { bubbles: true }));
    return { before, after: read(), running: labMotion.running };
  }, [k, v]);

  /* ============ A 暂停前后：球一点没动 ============ */
  const p = await newPage();
  await open(p, '力学实验台.html', 'springDrop');
  await p.click('#motionBtn'); await p.waitForTimeout(420);
  await full(p, 'state-01-running.png');
  await p.click('#motionBtn'); await p.waitForTimeout(90);
  const s0 = await state(p);
  await full(p, 'state-02-paused-before-k.png');
  await clip(p, '#board', 'state-03-paused-ball-before.png');

  const rk = await change(p, 'k', 260);
  console.log('暂停改 k', JSON.stringify({ ...rk, s0 }));
  if (Math.abs(rk.after.y - rk.before.y) > 1e-9
    || Math.abs(rk.after.v - rk.before.v) > 1e-9
    || Math.abs(rk.after.ballY - rk.before.ballY) > 0.01
    || !rk.before.rect || !rk.after.rect
    || Math.abs(rk.after.rect[0] - rk.before.rect[0]) > 0.01
    || Math.abs(rk.after.rect[1] - rk.before.rect[1]) > 0.01) {
    throw new Error('暂停改 k 后球跳了，截图证据不成立：' + JSON.stringify(rk));
  }
  await full(p, 'state-04-paused-after-k.png');
  await clip(p, '#board', 'state-05-paused-ball-after.png');
  const s1 = await state(p);
  console.log('改 k 后按钮', JSON.stringify(s1));
  await p.click('#motionBtn'); await p.waitForTimeout(260);
  const s2 = await state(p);
  console.log('继续后', JSON.stringify(s2));
  if (!s2.running || Math.abs(s2.ballY - s1.ballY) < 3) {
    throw new Error('点继续后球没接着动：' + JSON.stringify({ s1, s2 }));
  }
  await full(p, 'state-06-resumed-after-k.png');
  await p.evaluate(() => { if (labMotion.running) document.querySelector('#motionBtn').click(); });

  /* ============ B 另外两个参数：整页图（控件值不同） ============ */
  for (const [k, v, n] of [['mass', 1.05, 'state-07-mass-same.png'],
    ['height', 28, 'state-08-height-same.png']]) {
    await resetAll(p);
    await p.click('#motionBtn'); await p.waitForTimeout(400);
    await p.click('#motionBtn'); await p.waitForTimeout(90);
    const r = await change(p, k, v);
    console.log('暂停改 ' + k, JSON.stringify(r));
    if (Math.abs(r.after.y - r.before.y) > 1e-9
      || Math.abs(r.after.ballY - r.before.ballY) > 0.01) {
      throw new Error('暂停改 ' + k + ' 后球跳了：' + JSON.stringify(r));
    }
    await full(p, n);
    await p.evaluate(() => { if (labMotion.running) document.querySelector('#motionBtn').click(); });
  }

  /* ============ C 跳点后接着跑 ============ */
  await resetAll(p);
  await p.locator('[data-energy-jump="eq"]').click(); await p.waitForTimeout(110);
  await full(p, 'state-09-jump-eq.png');
  await p.click('#motionBtn'); await p.waitForTimeout(200);
  await full(p, 'state-10-jump-eq-resume.png');
  await p.evaluate(() => { if (labMotion.running) document.querySelector('#motionBtn').click(); });

  /* ============ D 数据无效例外 ============ */
  await resetAll(p);
  await p.click('#motionBtn'); await p.waitForTimeout(400);
  await p.click('#motionBtn'); await p.waitForTimeout(90);
  const rBad = await change(p, 'mass', 1.2);
  console.log('改到超量程', JSON.stringify(rBad));
  await full(p, 'state-11-bad-exception.png');
  await p.evaluate(() => { if (labMotion.running) document.querySelector('#motionBtn').click(); });
  await p.close();

  /* ============ E 主题单文件 / F 窄窗 ============ */
  const t = await newPage();
  await open(t, '力学-简单机械.html', 'springDrop');
  await t.click('#motionBtn'); await t.waitForTimeout(400);
  await t.click('#motionBtn'); await t.waitForTimeout(90);
  const rt = await change(t, 'k', 260);
  console.log('主题文件改 k', JSON.stringify(rt));
  await full(t, 'state-12-topic-same.png');
  await t.close();

  const q = await newPage(800);
  await open(q, '力学实验台.html', 'springDrop');
  await resetAll(q);
  await q.click('#motionBtn'); await q.waitForTimeout(380);
  await q.click('#motionBtn'); await q.waitForTimeout(90);
  const rq = await change(q, 'k', 260);
  console.log('800px 改 k', JSON.stringify(rq));
  await full(q, 'state-13-800px-same.png');
  await q.close();

  await b.close();
  /* 每张图场景都不同（改参数前后 k 变了，能量条与读数跟着变），
   * 任何两张像素相同都说明截图没抓到当前帧，直接报错。
   * 「球没动」的证据是上面的真实屏幕矩形，不是 md5。 */
  const sums = {};
  for (const n of fs.readdirSync(path.join(__PROJECT_DIR__, 'shots')).filter(n => /^state-.*\.png$/.test(n))) {
    const h = crypto.createHash('md5').update(fs.readFileSync(shot(n))).digest('hex');
    (sums[h] = sums[h] || []).push(n);
  }
  const dup = Object.values(sums).filter(v => v.length > 1);
  console.log('重复帧分组', JSON.stringify(dup));
  if (dup.length) throw new Error('出现重复帧：' + JSON.stringify(dup));
  console.log('页面错误', errs.length, errs.slice(0, 3).join(' | '));
})();
