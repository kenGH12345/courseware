/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
// 声学实验台专项：10 个实验 + 自由搭建 + 做中学闭环 + 手机端
const { chromium } = require('playwright');
const I124=require('./_test_i124_bridge.cjs');
const { pathToFileURL } = require('url');
const path = require('path');
const file = pathToFileURL(path.resolve('声学实验台.html')).href;
let pass = 0, fail = 0;
const ok = (n, c, x = '') => { console.log((c ? 'PASS ' : 'FAIL ') + n + (x ? ' | ' + x : '')); c ? pass++ : fail++; };
const set = async (p, sel, v) => {
  await p.evaluate(([s, val]) => { const e = document.querySelector(s); e.value = val; e.dispatchEvent(new Event('input', { bubbles: true })) }, [sel, v]);
  await p.waitForTimeout(80);
};

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errs = [];
  page.on('pageerror', e => errs.push(String(e)));
  await page.goto(file);
  await page.waitForTimeout(350);

  // 初始结构
  ok('顶部页签统一去掉：0 个页签按钮，默认仍在自由搭建页',
    await page.locator('.tab').count() === 0
    && await page.evaluate(() => document.querySelector('.view.on')?.id === 'view-build'));
  ok('元件库 10 种（新增扬声器、蜡烛、钢琴、长笛）', await page.locator('#buildPalette .pcell').count() === 10);
  ok('罩元件写明可抽气而非默认真空', await page.evaluate(() => {
    const t = document.querySelector('#buildPalette').textContent;
    return t.includes('玻璃罩') && !t.includes('真空罩');
  }));
  ok('自由搭建三栏顺序：元件库在左、画布居中、元件设置在右', await page.evaluate(() => {
    const p = document.querySelector('#buildPalette').getBoundingClientRect();
    const b = document.querySelector('#buildBoard').getBoundingClientRect();
    const i = document.querySelector('#buildInspector').getBoundingClientRect();
    return p.right <= b.left + 1 && b.right <= i.left + 1;
  }));
  ok('默认载入音叉示例', await page.evaluate(() => build.comps.length === 2 && solution.audible));
  ok('自由搭建画布已绘制', (await page.evaluate(() => document.querySelector('#buildBoard').innerHTML.length)) > 500);
  ok('声波画出三圈扩散波纹', await page.locator('#buildBoard .wave-ring').count() === 3);
  const waveT1 = await page.evaluate(() => getComputedStyle(document.querySelector('#buildBoard .wave-ring')).transform);
  await page.waitForTimeout(350);
  const waveT2 = await page.evaluate(() => getComputedStyle(document.querySelector('#buildBoard .wave-ring')).transform);
  ok('波纹确实在连续扩散（不是静态圈）', waveT1 !== waveT2, `${waveT1} -> ${waveT2}`);
  const dur440 = await page.evaluate(() => parseFloat(document.querySelector('#buildBoard .wave-ring').style.animationDuration));
  await page.evaluate(() => { build.sel = build.comps.find(c => c.type === 'fork').id; recalc(); renderBuildInspector(); });
  await set(page, '#if', 100);
  const dur100 = await page.evaluate(() => parseFloat(document.querySelector('#buildBoard .wave-ring').style.animationDuration));
  ok('频率越低波纹扩散越慢', dur100 > dur440, `${dur440}s -> ${dur100}s`);
  await page.evaluate(() => loadBuildSample('forkEar'));
  await page.waitForTimeout(100);
  ok('11 个实验入口（10 实验 + 自由搭建）', await page.locator('#expTabs .exp-tab').count() === 11);
  ok('10 关带猜想', await page.locator('#quests .quest').count() === 10 && await page.locator('.guess-box').count() === 10);

  // 八个实验都能渲染、有控件、有读数（新页另有专项逐格验）
  await I124(page,'lab');
  await page.waitForTimeout(120);
  for (const [preset, name] of [['pitch20', '音调'], ['loud70', '响度'], ['medium100', '传播'],
    ['generate', '产生'], ['timbre', '音色'], ['echo170', '回声'], ['hearing440', '听觉']]) {
    await page.evaluate(n => loadPreset(n), preset);
    await page.waitForTimeout(100);
    const r = await page.evaluate(() => ({
      exp: state.exp,
      svg: document.querySelector('#board').innerHTML.length,
      ctrl: document.querySelector('#controls').innerHTML.length,
      ro: document.querySelector('#readout').textContent.length
    }));
    ok(`${name}实验画布/控件/读数齐全`, r.exp !== 'build' && r.svg > 400 && r.ctrl > 100 && r.ro > 5, JSON.stringify(r));
  }

  // 参数联动：教材结论必须在读数上体现
  await page.evaluate(() => loadPreset('pitch20'));
  await page.waitForTimeout(100);
  const f20 = await page.evaluate(() => solution.frequency);
  await set(page, '#cL', 40);
  const f40 = await page.evaluate(() => solution.frequency);
  ok('钢尺伸出越长频率越低', f40 < f20, `${f20} -> ${f40}`);
  await page.evaluate(() => loadPreset('loud70'));
  await page.waitForTimeout(100);
  await set(page, '#cF', 0.3);
  ok('拨动力度写进振幅', await page.evaluate(() => Math.abs(state.force - 0.3) < 1e-9));
  await page.evaluate(() => loadPreset('medium100'));
  await page.waitForTimeout(100);
  ok('真空罩罩外画出传声波纹', await page.locator('#board .sound-waves path').count() > 0);
  await set(page, '#cP', 0);
  /* 等价迁移：状态栏不再直接念「真空不能传声」这个结论（答案边界专项要求），
   * 改成说现象「气压 0%：听不到铃声，记一组再比较」。
   * 判据仍要求「抽空 + 判定听不到」两个条件同时成立，不放宽。 */
  ok('真空罩抽空后判定听不到', await page.evaluate(() => {
    const t=document.querySelector('#status').textContent;
    return t.includes('气压 0%')&&t.includes('听不到铃声');
  }));
  ok('抽真空后罩外波纹消失', await page.locator('#board .sound-waves path').count() === 0);
  await page.evaluate(() => loadPreset('hearing440'));
  await page.waitForTimeout(100);
  await set(page, '#cHz', 1.2);
  ok('次声波判定听不到', await page.evaluate(() =>
    document.querySelector('#status').textContent.includes('低于 20 Hz')));

  // 音画一致：音色实验的波形和读数都必须是 440 Hz（截图抽查抓到过读数显示 55 Hz）
  await page.evaluate(() => loadPreset('timbre'));
  await page.waitForTimeout(100);
  ok('音色实验读数频率 440 Hz', await page.evaluate(() =>
    document.querySelector('#readout').textContent.includes('440 Hz')));
  ok('音色实验求解值与读数一致', await page.evaluate(() =>
    solution.frequency === 440 && document.querySelector('#readout').textContent.includes(String(solution.frequency))));
  const bdT1 = await page.evaluate(() => getComputedStyle(document.querySelector('#board .scope-wave-wide')).transform);
  await page.waitForTimeout(350);
  const bdT2 = await page.evaluate(() => getComputedStyle(document.querySelector('#board .scope-wave-wide')).transform);
  ok('实验台示波器波形真的在滚动', bdT1 !== bdT2, `${bdT1} -> ${bdT2}`);
  // 钢尺频率低，时间窗太短会退化成一条斜线，看不出"波"
  await page.evaluate(() => loadPreset('pitch20'));
  await page.waitForTimeout(100);
  ok('钢尺波形有完整起伏', await page.evaluate(() => {
    const d = document.querySelector('#board path[stroke="#2563eb"]').getAttribute('d');
    const ys = [...d.matchAll(/[ML][\d.]+ ([\d.]+)/g)].map(m => Number(m[1]));
    let turns = 0;
    for (let i = 2; i < ys.length; i++) if ((ys[i] - ys[i-1]) * (ys[i-1] - ys[i-2]) < 0) turns++;
    return turns >= 4;
  }));

  // 记录 → 图表 → 报告 → 闯关
  await page.evaluate(() => { loadPreset('pitch20'); state.conclusion = ''; });
  await page.waitForTimeout(100);
  await page.click('#stepTab2'); await page.waitForTimeout(120); await page.click('#labRec');
  await page.waitForTimeout(80);
  await set(page, '#cL', 30);
  await page.click('#stepTab2'); await page.waitForTimeout(120); await page.click('#labRec');
  await page.waitForTimeout(80);
  await set(page, '#cL', 35);
  await page.click('#stepTab2'); await page.waitForTimeout(120); await page.click('#labRec');
  await page.waitForTimeout(100);
  ok('记录三组数据', await page.evaluate(() => state.records.length === 3));
  ok('三组频率各不相同', await page.evaluate(() => new Set(state.records.map(r => r.f)).size === 3));
  ok('数据表按音调列定义渲染', (await page.evaluate(() => document.querySelector('#dataPanel').textContent)).includes('伸出 L/cm'));
  ok('关系图已生成', await page.locator('#curveSvg').count() === 1);
  ok('三组数据但没写结论时不通关', await page.evaluate(() => {
    InquiryCore.checkQuests(); return !state.done.q1;
  }));

  await page.click('#stepTab3'); await page.waitForTimeout(120); await page.click('#labReport');
  await page.waitForTimeout(120);
  const report = await page.evaluate(() => document.querySelector('#reportText').value);
  ok('报告含实验器材', report.includes('钢尺'));
  ok('报告含数据表', report.includes('伸出 L/cm') && report.includes('55'));
  ok('报告保留学生结论入口', report.includes('学生填写'));
  await page.evaluate(() => {
    const t = document.querySelector('#conclusionText');
    t.value = '钢尺伸出越长，频率越低，音调越低。';
    t.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await page.waitForTimeout(100);
  ok('写了结论后通关', await page.evaluate(() => !!state.done.q1));

  // 讲解页验证按钮
  await I124(page,'doc');
  await page.waitForTimeout(120);
  ok('讲解页 10 个验证按钮', await page.locator('[data-verify]').count() === 10);
  await page.click('[data-verify=v3]');
  await page.waitForTimeout(150);
  ok('验证按钮跳实验台并载入预设', await page.evaluate(() =>
    state.exp === 'medium' && Math.abs(state.pressure - 0.1) < 1e-9));

  // 自由搭建：示例、抽气、删除
  await I124(page,'build');
  await page.waitForTimeout(150);
  await page.click('[data-sample=bellEar]');
  await page.waitForTimeout(150);
  ok('玻璃罩闹钟示例载入', await page.evaluate(() =>
    build.comps.some(c => c.type === 'bell') && build.comps.some(c => c.type === 'ear')));
  ok('罩上写明默认有空气能传声', await page.evaluate(() =>
    document.querySelector('#buildBoard').textContent.includes('有空气 · 能传声')));
  await page.evaluate(() => {
    build.sel = build.comps.find(c => c.type === 'bell').id;
    recalc(); renderBuildInspector();
  });
  await page.waitForTimeout(80);
  await set(page, '#ip', 0);
  ok('自由搭建抽气后听不到', await page.evaluate(() => !solution.audible && solution.reason === '真空不能传声'));
  ok('自由搭建抽真空后波纹消失', await page.locator('#buildBoard .wave-ring').count() === 0);
  ok('罩上写明真空不能传声', await page.evaluate(() =>
    document.querySelector('#buildBoard').textContent.includes('真空 · 不能传声')));

  // 示波器是接收器：必须画声源的波形，不能画自己默认的 440 Hz
  await page.evaluate(() => loadBuildSample('scopeWave'));
  await page.waitForTimeout(120);
  const scopePath = () => page.evaluate(() => document.querySelector('#buildBoard path[stroke="#4ade80"]').getAttribute('d'));
  const d1 = await scopePath();
  await page.evaluate(() => { build.comps.find(c => c.type === 'fork').frequency = 1390; recalc(); });
  await page.waitForTimeout(100);
  const d2 = await scopePath();
  ok('示波器波形随声源频率变化', d1 !== d2);
  const scT1 = await page.evaluate(() => getComputedStyle(document.querySelector('#buildBoard .scope-wave')).transform);
  await page.waitForTimeout(350);
  const scT2 = await page.evaluate(() => getComputedStyle(document.querySelector('#buildBoard .scope-wave')).transform);
  ok('自由搭建示波器波形真的在滚动', scT1 !== scT2, `${scT1} -> ${scT2}`);
  ok('示波器标出声源频率', await page.evaluate(() =>
    document.querySelector('#buildBoard').textContent.includes('1390 Hz')));
  await page.evaluate(() => { build.comps.find(c => c.type === 'fork').frequency = 10; recalc(); });
  await page.waitForTimeout(100);
  ok('听不到时示波器写无信号', await page.evaluate(() =>
    document.querySelector('#buildBoard').textContent.includes('无信号')));
  await page.evaluate(() => {
    loadBuildSample('bellEar');
    build.sel = build.comps.find(c => c.type === 'bell').id;
    recalc(); renderBuildInspector();
  });
  await page.waitForTimeout(100);
  const n0 = await page.evaluate(() => build.comps.length);
  await page.click('#idel');
  await page.waitForTimeout(100);
  ok('删除元件生效', await page.evaluate(n => build.comps.length === n - 1, n0));

  // 手机端
  const m = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const merrs = [];
  m.on('pageerror', e => merrs.push(String(e)));
  await m.goto(file);
  await m.waitForTimeout(300);
  ok('手机端无横向溢出', await m.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));
  ok('手机端元件库可见', await m.locator('#buildPalette .pcell').count() === 10);
  ok('手机端三栏塌成单栏，元件库在画布上方', await m.evaluate(() => {
    const p = document.querySelector('#buildPalette').getBoundingClientRect();
    const b = document.querySelector('#buildBoard').getBoundingClientRect();
    return p.bottom <= b.top + 1;
  }));
  await I124(m,'lab');
  await m.waitForTimeout(120);
  ok('手机端实验台可操作', await m.locator('#cL').count() === 1);
  ok('手机端无脚本错误', merrs.length === 0, merrs.slice(0, 2).join(' / '));

  ok('桌面无脚本错误', errs.length === 0, errs.slice(0, 2).join(' / '));
  await browser.close();
  console.log('\n结果：' + pass + ' PASS / ' + fail + ' FAIL');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
