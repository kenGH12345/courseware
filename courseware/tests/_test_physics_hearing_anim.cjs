/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 《听觉范围》频率驱动动画专项（判据侧）
 * ken哥 截图反馈「不能设计的生动点吗 skill不是有要求要加合适的动画吗」。
 * 依据：skill/references/custom-sim-architecture.md 第九节「动画必须真的在动」
 * 与 interaction-patterns.md 第 5 节。判据不只查元素存在，要量两次 transform、
 * 量动画时长确实由内核 hearingFrame(f) 给、量边界内外耳朵表现不同。
 */
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const AC = '声学实验台.html';
let pass = 0, fail = 0;
const ok = (name, cond, extra = '') => {
  if (cond) { pass++; console.log('PASS ' + name); }
  else { fail++; console.log('FAIL ' + name + (extra ? ' | ' + String(extra).slice(0, 340) : '')); }
};
const server = http.createServer((req, res) => {
  const u = new URL(req.url, 'http://127.0.0.1');
  const rel = decodeURIComponent(u.pathname).replace(/^\//, '') || AC;
  try {
    const buf = fs.readFileSync(path.join(__PROJECT_DIR__, rel));
    const js = path.extname(rel).toLowerCase() === '.js';
    res.writeHead(200, { 'Content-Type': (js ? 'text/javascript' : 'text/html') + '; charset=utf-8' });
    res.end(buf);
  } catch (e) { res.writeHead(404); res.end('not found'); }
});
const setHz = async (p, v) => {
  await p.evaluate(x => { const n = document.querySelector('#cHz'); n.value = x; n.dispatchEvent(new Event('input', { bubbles: true })); }, String(v));
  await p.waitForTimeout(120);
};
const dur = (p, sel) => p.evaluate(s => parseFloat(document.querySelector(s).style.animationDuration), sel);
const transform = (p, sel) => p.evaluate(s => getComputedStyle(document.querySelector(s)).transform, sel);

(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = 'http://127.0.0.1:' + server.address().port + '/';
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  const errs = [];
  page.on('pageerror', e => errs.push('pageerror:' + e.message));
  page.on('console', m => { if (m.type() === 'error') errs.push('console:' + m.text().slice(0, 140)); });
  await page.goto(base + AC + '?exp=hearing');
  await page.waitForTimeout(400);

  /* 1. 首屏：器材与三层画面都真的画出来，不再是 824 字符的一根滑杆 */
  ok('1.1 深链直接落听觉范围页', await page.evaluate(() => state.exp === 'hearing' && state.frequency === 440));
  ok('1.2 画布不再是静止滑杆（内容量）', await page.evaluate(() => document.querySelector('#board').innerHTML.length > 5000));
  ok('1.3 滚动波形两份整数周期', await page.evaluate(() =>
    document.querySelectorAll('#board [data-hearing-scroll] path').length === 2 &&
    document.querySelector('#board [data-hearing-scroll] path').getAttribute('d').length > 500));
  ok('1.4 三圈扩散波纹', await page.locator('#board [data-hearing-ring]').count() === 3);
  ok('1.5 信号源与振动锥盆', await page.evaluate(() =>
    !!document.querySelector('#board [data-hearing-source]') && !!document.querySelector('#board [data-hearing-cone]')));
  ok('1.6 耳朵按可听判定画成「能听到」', await page.evaluate(() =>
    document.querySelector('#board').textContent.includes('能听到')));
  ok('1.7 可听时耳朵有三圈回应脉冲', await page.locator('#board [data-hearing-ear-pulse]').count() === 3);
  ok('1.8 频率轴有位置圆点', await page.locator('#board [data-hearing-dot]').count() === 1);
  ok('1.9 课堂慢放示意如实标注，不冒充真实频率', await page.evaluate(() =>
    document.querySelector('#board').textContent.includes('屏幕慢放示意')));

  /* 2. 动画真的在动：取两次 transform 比较（skill 第九节判据） */
  const t1 = await transform(page, '#board [data-hearing-scroll]');
  const r1 = await transform(page, '#board [data-hearing-ring]');
  const c1 = await transform(page, '#board [data-hearing-cone]');
  await page.waitForTimeout(350);
  const t2 = await transform(page, '#board [data-hearing-scroll]');
  const r2 = await transform(page, '#board [data-hearing-ring]');
  const c2 = await transform(page, '#board [data-hearing-cone]');
  ok('2.1 波形真在横向滚动', t1 !== t2, `${t1} -> ${t2}`);
  ok('2.2 波纹真在扩散', r1 !== r2, `${r1} -> ${r2}`);
  ok('2.3 锥盆真在振动', c1 !== c2, `${c1} -> ${c2}`);
  ok('2.4 耳朵脉冲也在动', await page.evaluate(async () => {
    const el = document.querySelector('#board [data-hearing-ear-pulse]');
    const a = getComputedStyle(el).transform;
    await new Promise(r => setTimeout(r, 300));
    return a !== getComputedStyle(el).transform;
  }));

  /* 3. 节奏由内核一份 hearingFrame(f) 给，宿主不另写系数 */
  ok('3.1 滚动时长 = 内核 scrollDur', await page.evaluate(() =>
    Math.abs(parseFloat(document.querySelector('#board [data-hearing-scroll]').style.animationDuration)
      - AcousticsEngine.hearingFrame(state.frequency).scrollDur) < 0.011));
  ok('3.2 波纹扩散时长 = 内核 ringDur', await page.evaluate(() =>
    Math.abs(parseFloat(document.querySelector('#board [data-hearing-ring]').style.animationDuration)
      - AcousticsEngine.hearingFrame(state.frequency).ringDur) < 0.011));
  ok('3.3 锥盆振动时长 = 内核 coneDur', await page.evaluate(() =>
    Math.abs(parseFloat(document.querySelector('#board [data-hearing-cone]').style.animationDuration)
      - AcousticsEngine.hearingFrame(state.frequency).coneDur) < 0.011));
  ok('3.4 波形周期数 = 内核整数 cycles（才无缝）', await page.evaluate(() => {
    const V = AcousticsEngine.hearingFrame(state.frequency);
    const d = document.querySelector('#board [data-hearing-scroll] path').getAttribute('d');
    const ys = [...d.matchAll(/[ML][\d.]+ ([\d.]+)/g)].map(m => Number(m[1]));
    let turns = 0; for (let i = 2; i < ys.length; i++) if ((ys[i] - ys[i-1]) * (ys[i-1] - ys[i-2]) < 0) turns++;
    return Number.isInteger(V.cycles) && turns === 2 * V.cycles; // 120 段采样，每周期 2 个极值点
  }));
  ok('3.5 重画接上动画相位，不从头重播', await page.evaluate(() => {
    const el = document.querySelector('#board [data-hearing-scroll]');
    const before = el.style.animationDelay;
    recalc();
    const after = document.querySelector('#board [data-hearing-scroll]').style.animationDelay;
    return before !== after && after.startsWith('-');
  }));

  /* 4. 频率驱动：低频 → 中频 → 高频，疏密与快慢单调变化 */
  const sample = async v => {
    await setHz(page, v);
    return page.evaluate(() => {
      const V = AcousticsEngine.hearingFrame(state.frequency);
      return {
        f: state.frequency, cycles: V.cycles, ringDur: V.ringDur, coneDur: V.coneDur,
        scrollDur: V.scrollDur, x: V.x, audible: V.audible,
        d: document.querySelector('#board [data-hearing-scroll] path').getAttribute('d'),
        rd: parseFloat(document.querySelector('#board [data-hearing-ring]').style.animationDuration),
        dot: Number(document.querySelector('#board [data-hearing-dot]').getAttribute('cx')),
        pulses: document.querySelectorAll('#board [data-hearing-ear-pulse]').length,
        rings: document.querySelectorAll('#board [data-hearing-ring]').length,
        earText: document.querySelector('#board').textContent.includes('听不到') ? '听不到' : '能听到',
        status: document.querySelector('#status').textContent,
        readout: document.querySelector('#readout').textContent
      };
    });
  };
  const lo = await sample(1.2), mid = await sample(2.643), hi = await sample(4.45);
  ok('4.1 频率越高波形越密', lo.cycles < mid.cycles && mid.cycles < hi.cycles, `${lo.cycles}/${mid.cycles}/${hi.cycles}`);
  ok('4.2 频率越高波纹扩散越快', lo.ringDur > mid.ringDur && mid.ringDur > hi.ringDur, `${lo.ringDur}/${mid.ringDur}/${hi.ringDur}`);
  ok('4.3 频率越高锥盆振动越快', lo.coneDur > mid.coneDur && mid.coneDur > hi.coneDur);
  ok('4.4 频率越高波形滚动越快', lo.scrollDur > mid.scrollDur && mid.scrollDur > hi.scrollDur);
  ok('4.5 改频率后波形 path 真的变了', lo.d !== mid.d && mid.d !== hi.d);
  ok('4.6 画面扩散时长跟着内核走', Math.abs(lo.rd - lo.ringDur) < 0.011 && Math.abs(hi.ringDur - await dur(page, '#board [data-hearing-ring]')) < 0.011);
  ok('4.7 频率轴圆点按对数刻度右移', lo.dot < mid.dot && mid.dot < hi.dot, `${lo.dot}/${mid.dot}/${hi.dot}`);

  /* 5. 听觉边界内外：耳朵回应不同，但声波本身不许被画没了 */
  ok('5.1 低频端耳朵「听不到」', lo.earText === '听不到' && lo.pulses === 0);
  ok('5.2 高频端耳朵「听不到」', hi.earText === '听不到' && hi.pulses === 0);
  ok('5.3 可听段耳朵「能听到」且有脉冲', mid.earText === '能听到' && mid.pulses === 3);
  ok('5.4 次声也是声波：波纹照画不撤', lo.rings === 3 && lo.d.length > 500);
  ok('5.5 超声也是声波：波纹照画不撤', hi.rings === 3 && hi.d.length > 500);
  ok('5.6 内核判定与画面一致', !lo.audible && mid.audible && !hi.audible);
  ok('5.7 状态栏与读数联动没被改坏', lo.status.includes('低于 20 Hz') && lo.readout.includes(String(lo.f)) && mid.readout.includes(String(mid.f)) && hi.readout.includes(String(hi.f)));

  /* 6. 零伪造视觉：频率轴刻度与绿带位置由内核算出 */
  ok('6.1 20 Hz 刻度就在内核 loX', await page.evaluate(() => {
    const loX = AcousticsEngine.hearingAxisX(20);
    return [...document.querySelectorAll('#board text')].some(t => t.textContent === '20 Hz' && Math.abs(Number(t.getAttribute('x')) - loX) < 0.06);
  }));
  ok('6.2 20000 Hz 刻度就在内核 hiX', await page.evaluate(() => {
    const hiX = AcousticsEngine.hearingAxisX(20000);
    return [...document.querySelectorAll('#board text')].some(t => t.textContent === '20000 Hz' && Math.abs(Number(t.getAttribute('x')) - hiX) < 0.06);
  }));
  ok('6.3 绿带边界与两条边界线同源', await page.evaluate(() => {
    const V = AcousticsEngine.hearingFrame(state.frequency), b = document.querySelector('#board');
    const green = [...b.querySelectorAll('rect')].find(r => r.getAttribute('fill') === '#dcfce7');
    const lines = [...b.querySelectorAll('line')].filter(l => l.getAttribute('stroke') === '#15803d');
    return green && lines.length === 2 && Math.abs(Number(green.getAttribute('x')) - V.loX) < 0.06
      && Math.abs(Number(green.getAttribute('width')) - (V.hiX - V.loX)) < 0.06;
  }));
  ok('6.4 撤掉原来两端装饰黄块（位置与刻度无关）', await page.evaluate(() =>
    document.querySelectorAll('#board rect[opacity=".8"]').length === 0
    && document.querySelectorAll('#board [data-hearing-source] rect[fill="#fef3c7"]').length === 1));
  ok('6.5 听觉页不再画无关桌面横条', await page.evaluate(() =>
    ![...document.querySelectorAll('#board rect')].some(r => r.getAttribute('fill') === '#dbe3f0')));
  ok('6.6 频率刻度文字互不重叠', await page.evaluate(() => {
    const ts = [...document.querySelectorAll('#board text')].filter(t => /Hz$|^\d+ Hz/.test(t.textContent.trim()));
    for (let i = 0; i < ts.length; i++) for (let j = i + 1; j < ts.length; j++) {
      const a = ts[i].getBBox(), b = ts[j].getBBox();
      if (a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height) return false;
    }
    return true;
  }));

  /* 7. 旧实验逻辑 / 做中学闭环不变 */
  ok('7.1 记录采样仍是原来的四字段', await page.evaluate(() => {
    const s = takeSample(); return s.kind === 'hearing' && typeof s.f === 'number' && typeof s.ok === 'boolean' && !!s.k;
  }));
  ok('7.2 预设 hearing440 仍可载入', await page.evaluate(() => { loadPreset('hearing440'); return state.frequency === 440 && state.exp === 'hearing'; }));
  ok('7.3 记录表／闯关判定没被改坏', await page.evaluate(() => {
    document.querySelector('#labRec').click();
    return document.querySelectorAll('#dataPanel tr').length >= 2;
  }));
  ok('7.4 听觉页仍不画无关图表', await page.evaluate(() => EXPS.hearing.chart === false));
  ok('7.5 离页后听觉动画元素不残留', await page.evaluate(() => {
    switchView('build');
    return document.querySelectorAll('#board [data-hearing-ring]').length === 0
      && document.querySelectorAll('#board [data-hearing-scroll]').length === 0;
  }));
  await page.evaluate(() => { switchView('lab'); loadPreset('hearing440'); });
  await page.waitForTimeout(120);
  ok('7.6 回到实验台动画重新接上', await page.locator('#board [data-hearing-ring]').count() === 3);

  /* 8. 自由搭建与听觉页共用内核一份扩散节奏（复用化） */
  ok('8.1 自由搭建扩散圈时长 = 内核 ringDur', await page.evaluate(() => {
    switchView('build'); loadBuildSample('forkEar');
    const el = document.querySelector('#buildBoard .wave-ring');
    return el && Math.abs(parseFloat(el.style.animationDuration) - AcousticsEngine.hearingFrame(solution.frequency).ringDur) < 0.011;
  }));

  /* 9. 窄屏不溢出 */
  {
    const c = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const p = await c.newPage();
    p.on('pageerror', e => errs.push('narrow:pageerror:' + e.message));
    await p.goto(base + AC + '?exp=hearing'); await p.waitForTimeout(350);
    ok('9.1 390px 无横向溢出', await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));
    ok('9.2 390px 画布与动画都在', await p.evaluate(() => {
      const b = document.querySelector('#board').getBoundingClientRect();
      return b.width > 200 && document.querySelectorAll('#board [data-hearing-ring]').length === 3;
    }));
    ok('9.3 390px 频率刻度仍在画布内', await p.evaluate(() => {
      const b = document.querySelector('#board').getBoundingClientRect();
      return [...document.querySelectorAll('#board text')].filter(t => /Hz/.test(t.textContent)).every(t => {
        const r = t.getBoundingClientRect(); return r.left >= b.left - 1 && r.right <= b.right + 1;
      });
    }));
    await c.close();
  }

  ok('10.1 全程无页面脚本错误', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log('\n结果：' + pass + ' PASS / ' + fail + ' FAIL');
  await browser.close(); server.close();
  process.exit(fail ? 1 : 0);
})();
