/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
// 力学实验台专项：共用内核、32 个实验物理、做中学闭环、自由搭建、手机端
const { chromium } = require('playwright');
const I124=require('./_test_i124_bridge.cjs');
const { pathToFileURL } = require('url');
const path = require('path');

let pass = 0, fail = 0;
function ok(name, cond, extra = '') {
  if (cond) { pass++; console.log('PASS ' + name); }
  else { fail++; console.log('FAIL ' + name + (extra ? ' | ' + extra : '')); }
}
const file = pathToFileURL(path.join(__PROJECT_DIR__, process.env.MECH_FILE||'力学实验台.html')).href;
async function setR(page, sel, val) {
  await page.evaluate(([s, v]) => {
    const el = document.querySelector(s);
    if (!el) return;
    el.value = v; el.dispatchEvent(new Event('input', { bubbles: true }));
  }, [sel, val]);
  await page.waitForTimeout(60);
}

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  const errs = [];
  page.on('pageerror', e => errs.push(String(e)));
  page.on('console', m => { if (m.type() === 'error') errs.push('console:' + m.text()); });
  await page.goto(file);
  await page.waitForTimeout(250);

  // ---- 内核确实被加载 ----
  ok('物理引擎已加载', await page.evaluate(() => !!window.MechanicsEngine));
  ok('元件注册表已加载', await page.evaluate(() => !!window.MechanicsElements));
  const typeCount = await page.evaluate(() => Object.keys(window.MechanicsElements.TYPES).length);
  const typeIds = await page.evaluate(() => Object.keys(window.MechanicsElements.TYPES));
  ok('元件库 ≥12 种', typeCount >= 12, String(typeCount));

  // ---- 页签与实验 ----
  ok('顶部页签统一去掉：0 个页签按钮，默认仍在实验台页',
    await page.locator('.tab').count() === 0
    && await page.evaluate(() => document.querySelector('.view.on')?.id === 'view-lab'));
  await I124(page,'lab'); await page.waitForTimeout(100);
  const expCount = await page.locator('.exp-tab').count();
  // 第 15、16 个实验＝人教版八下 9.3／9.2「大气压测量／连通器虹吸覆杯」（并入压强主题）；
  // 第 17 个＝八下 12.4「测量斜面的机械效率」（并入机械能主题）。
  // 实验、闯关、猜想题三处数量必须一起同步，别只改其中一处。
  ok('59 个物理实验', expCount === 74, String(expCount));
  ok('74 个任务', await page.locator('.quest').count() === 74);
  ok('每关有猜想题（含 g15–g24、g28–g40）', await page.locator('.guess-box').count() === 74);

  // ---- 实验台画布元件用的是内核画法（data-type 来自注册表） ----
  const typesInBoard = await page.evaluate(() =>
    [...document.querySelectorAll('#board .comp')].map(g => g.dataset.type));
  ok('实验台画的是注册元件', typesInBoard.length > 0 && typesInBoard.every(t => typeIds.includes(t)),
    typesInBoard.join(','));

  // ---- 重力：质量翻倍重力翻倍 ----
  await page.click('[data-exp="gravity"]'); await page.waitForTimeout(80);
  const g1 = await page.locator('#status').textContent();
  await setR(page, '[data-key="mass"]', '0.4');
  const g2 = await page.locator('#status').textContent();
  ok('重力随质量变化', g1 !== g2 && g2.includes('4 N'), g2);
  ok('重力实验里钩码挂在测力计钩子上', await page.evaluate(() => {
    const ss = document.querySelector('#board .comp[data-type="springScale"] path');
    const w = document.querySelector('#board .comp[data-type="weight"] circle');
    if (!ss || !w) return false;
    const d = ss.getAttribute('d');
    const hookEnd = d.match(/Q[\d.]+ [\d.]+ ([\d.]+) ([\d.]+)$/);
    if (!hookEnd) return false;
    const dx = Number(hookEnd[1]) - Number(w.getAttribute('cx'));
    const dy = Number(hookEnd[2]) - Number(w.getAttribute('cy'));
    return Math.hypot(dx, dy) < 7;
  }));

  // ---- 密度：ρ=m/V ----
  await page.click('[data-exp="density"]'); await page.waitForTimeout(80);
  const d1 = await page.locator('#status').textContent();
  ok('密度按教材 6.3 差值法算 ρ=m/V', d1.includes('m=m1−m2') && d1.includes('ρ=m/V=1.08'), d1);

  // ---- 摩擦：压力越大摩擦越大，材质影响 ----
  await page.click('[data-exp="friction"]'); await page.waitForTimeout(80);
  const f1 = await page.locator('#status').textContent();
  await setR(page, '[data-key="mass"]', '1');
  const f2 = await page.locator('#status').textContent();
  ok('摩擦力随压力变化', f1 !== f2, f2);
  await page.selectOption('[data-key="surface"]', 'towel'); await page.waitForTimeout(80);
  const f3 = await page.locator('#status').textContent();
  ok('接触面越粗糙摩擦越大', f3 !== f2, f3);

  // ---- 压强：面积越大压强越小 ----
  await page.click('[data-exp="pressure"]'); await page.waitForTimeout(80);
  const p1 = await page.locator('#status').textContent();
  await setR(page, '[data-key="area"]', '0.1');
  const p2 = await page.locator('#status').textContent();
  ok('压强随受力面积变化', p1 !== p2, p2);

  // ---- 浮力：浮力 = ρgV ----
  await page.click('[data-exp="buoyancy"]'); await page.waitForTimeout(80);
  const b1 = await page.locator('#status').textContent();
  ok('浮力按 ρ液gV排 计算', b1.includes('10 N') && /上浮|悬浮|下沉/.test(b1), b1);
  await setR(page, '[data-key="rho"]', '2000');
  const b2 = await page.locator('#status').textContent();
  ok('液体密度越大浮力越大', b1 !== b2, b2);

  // ---- 杠杆平衡 ----
  await page.click('[data-exp="lever"]'); await page.waitForTimeout(80);
  const l1 = await page.locator('#status').textContent();
  ok('默认杠杆平衡 2×0.4=4×0.2', l1.includes('平衡'), l1);
  await setR(page, '[data-key="F2"]', '8');
  const l2 = await page.locator('#status').textContent();
  ok('力变了判出不平衡', l2.includes('不平衡'), l2);

  // ---- 滑轮组 ----
  await page.click('[data-exp="pulley"]'); await page.waitForTimeout(80);
  const pu1 = await page.locator('#status').textContent();
  ok('滑轮组 2 段绳拉力 5.5N', pu1.includes('5.5 N'), pu1);

  // ---- 牛顿第二定律 ----
  await page.click('[data-exp="newton2"]'); await page.waitForTimeout(80);
  const n1 = await page.locator('#status').textContent();
  ok('加速度 a=F/m=3', n1.includes('3 m/s²'), n1);

  // ---- 动画：在 newton2 实验还在时验证小车轮子真的转 ----
  const spinT1 = await page.evaluate(() => getComputedStyle(document.querySelector('#board .spin') || document.body).transform);
  await page.waitForTimeout(350);
  const spinT2 = await page.evaluate(() => getComputedStyle(document.querySelector('#board .spin') || document.body).transform);
  ok('小车轮子动画真的在转', spinT1 !== spinT2, spinT1 + ' vs ' + spinT2);

  // ---- 课标必做补齐：测速度 / 液体压强 / 用测力计测力 ----
  await page.click('[data-exp="speed"]'); await page.waitForTimeout(80);
  const sp = await page.locator('#status').textContent();
  ok('测速度按 v=s/t 分段算', sp.includes('s=120 cm') && sp.includes('v=0.24 m/s'), sp);
  ok('测速度页有刻度尺、停表与金属片（复合装置）', await page.evaluate(() =>
    !!document.querySelector('#board [data-e85-ruler]')
    && !!document.querySelector('#board [data-e85-stopwatch]')
    && !!document.querySelector('#board [data-e85-metal-plate]')));
  await page.click('[data-exp="liquidPressure"]'); await page.waitForTimeout(80);
  const lp = await page.locator('#status').textContent();
  ok('液体压强 p=ρgh=2000', lp.includes('2000 Pa'), lp);
  await setR(page, '[data-key="depth"]', '0.4');
  ok('深度越大液体压强越大', (await page.locator('#status').textContent()) !== lp);
  await page.click('[data-exp="measureForce"]'); await page.waitForTimeout(80);
  const mf = await page.locator('#status').textContent();
  ok('测力计示数=钩码重力 3N', mf.includes('3 N'), mf);

  // ---- 读数与记录 ----
  ok('读数区有数值', await page.locator('#readout .ro').count() >= 1);
  await page.click('#stepTab2'); await page.waitForTimeout(120); await page.click('#labRec'); await page.waitForTimeout(80);
  ok('记录一组读数写入表格', (await page.locator('#dataPanel table tr').count()) >= 2);
  await page.click('#stepTab3'); await page.waitForTimeout(120); await page.click('#labReport'); await page.waitForTimeout(80);
  ok('报告含实验结论框', await page.locator('#conclusionText').count() === 1);

  // ---- 闯关：先猜再载入 ----
  await I124(page,'quest'); await page.waitForTimeout(80);
  await page.locator('.quest').first().locator('[data-load]').click(); await page.waitForTimeout(100);
  ok('没选猜想时拦截载入', (await page.locator('#toast').textContent()).includes('先选一个猜想'));
  await page.locator('.quest').first().locator('input[type=radio]').first().check();
  await page.locator('.quest').first().locator('[data-load]').click(); await page.waitForTimeout(120);
  ok('选猜想后可载入实验', await page.evaluate(() => document.querySelector('#view-lab').classList.contains('on')));

  // ---- 自由搭建：元件库、拖放、统一画法 ----
  await I124(page,'build'); await page.waitForTimeout(100);
  const paletteCount = await page.locator('.pcell').count();
  ok('元件库元件数 = 注册表数', paletteCount === typeCount, paletteCount + '/' + typeCount);
  const builtTypes = await page.evaluate(() =>
    [...document.querySelectorAll('#buildBoard .comp')].map(g => g.dataset.type));
  ok('自由搭建画的是注册元件', builtTypes.length > 0 && builtTypes.every(t => typeIds.includes(t)),
    builtTypes.join(','));
  ok('自由搭建三栏布局：元件库在左、画布居中、设置在右', await page.evaluate(() => {
    const p = [...document.querySelectorAll('#view-build .build-lab > .panel')];
    const x = p.map(n => n.getBoundingClientRect().left);
    return x[0] < x[1] && x[1] < x[2];
  }));
  ok('自由搭建读数调用内核规则', (await page.locator('#buildReadout .kv').count()) > 0);
  const readoutText = await page.locator('#buildReadout').textContent();
  ok('测力计读数不把画布坐标当伸长量', !readoutText.includes('430 m') && !readoutText.includes('0 N/m'), readoutText.slice(0, 160));

  // ---- 钩码与测力计的数据关联：改质量示数变，拖走断开 ----
  const buildScaleText = () => page.evaluate(() =>
    document.querySelector('#buildBoard .comp[data-type="springScale"]').textContent);
  const scale0 = await buildScaleText();
  ok('自由搭建里钩码挂在测力计上', (await page.locator('#buildStatus').textContent()).includes('挂在测力计上'));
  // 改钩码质量 0.2 → 0.5
  await page.evaluate(() => {
    const g = document.querySelector('#buildBoard .comp[data-type="weight"]');
    g.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: 500, clientY: 400 }));
  });
  await page.waitForTimeout(80);
  await setR(page, '#buildInspector input[type=range]', '0.5');
  const scale1 = await buildScaleText();
  ok('改钩码质量测力计示数跟着变', scale0 !== scale1 && scale1.includes('5.0 N'), scale0 + ' -> ' + scale1);
  // 把钩码拖远，关联断开
  const gb = await page.locator('#buildBoard .comp[data-type="weight"]').boundingBox();
  const bb = await page.locator('#buildBoard').boundingBox();
  await page.mouse.move(gb.x + gb.width / 2, gb.y + gb.height / 2);
  await page.mouse.down();
  await page.mouse.move(bb.x + bb.width * 0.8, bb.y + bb.height * 0.8, { steps: 8 });
  await page.mouse.up();
  await page.waitForTimeout(100);
  const scale2 = await buildScaleText();
  ok('钩码拖走后测力计示数脱开', scale2 !== scale1, scale1 + ' -> ' + scale2);
  await page.locator('.pcell[data-type="lever"]').dispatchEvent('pointerdown', { bubbles: true, clientX: 100, clientY: 200 });
  await page.waitForTimeout(60);
  // 拖到画布
  await page.locator('.pcell[data-type="lever"]').dispatchEvent('pointerdown', { bubbles: true, clientX: 100, clientY: 200 });
  await page.evaluate(() => {
    const r = document.querySelector('#buildBoard').getBoundingClientRect();
    window.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 }));
  });
  await page.waitForTimeout(80);
  ok('从元件库拖出元件到画布', await page.evaluate(() =>
    [...document.querySelectorAll('#buildBoard .comp')].some(g => g.dataset.type === 'lever')));
  ok('选中元件后可改物理参数', await page.locator('#buildInspector input[type=range],#buildInspector select').count() > 0);

  // ---- 斜面小车：放上斜木板自动下滑，物理规则驱动 ----
  await page.click('[data-preset="incline"]'); await page.waitForTimeout(80);
  const cartX = () => page.evaluate(() => Number(document.querySelector('#buildBoard .comp[data-type="cart"] rect').getAttribute('x')));
  const cx0 = await cartX();
  await page.waitForTimeout(700);
  const cx1 = await cartX();
  ok('斜面上的小车自动往下滑', cx1 > cx0 + 5, cx0 + ' -> ' + cx1);
  ok('读数区显示斜面受力分解', (await page.locator('#buildReadout').textContent()).includes('重力沿斜面'));
  ok('小车跟着木板角度旋转', await page.evaluate(() => {
    const g = document.querySelector('#buildBoard .comp[data-type="cart"] g[transform]');
    return !!g && g.getAttribute('transform').includes('rotate(20');
  }));
  // 换毛巾面：摩擦大于重力分量，小车停住
  await page.evaluate(() => {
    const c = document.querySelector('#buildBoard .comp[data-type="board"]');
    c.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: 500, clientY: 400 }));
  });
  await page.waitForTimeout(80);
  await page.selectOption('#buildInspector select', 'towel');
  await page.waitForTimeout(100);
  const cx2 = await cartX();
  await page.waitForTimeout(500);
  const cx3 = await cartX();
  ok('毛巾面摩擦大，小车停住', Math.abs(cx3 - cx2) < 2, cx2 + ' -> ' + cx3);

  // ---- 全部元件关联：注入预设场景，验数据联动 ----
  const loadScene = async (comps) => {
    await page.evaluate(cs => {
      window.__buildPresets.__test = cs;
      document.querySelector('[data-preset="incline"]').dataset.preset = '__test';
      document.querySelector('[data-preset="__test"]').click();
      document.querySelector('[data-preset="__test"]').dataset.preset = 'incline';
    }, comps);
    await page.waitForTimeout(80);
  };
  const readout = () => page.locator('#buildReadout').textContent();

  // 天平+量筒
  await loadScene([{type:'balance',x:300,y:300,mass:0.2},{type:'cylinder',x:640,y:300,volume:0.0001}]);
  ok('天平+量筒：合成密度 2000', (await readout()).includes('ρ=2000kg/m³'));
  await page.evaluate(() => {
    document.querySelector('#buildBoard .comp[data-type="balance"]').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,clientX:300,clientY:300}));
  });
  await page.waitForTimeout(60);
  await setR(page, '#buildInspector input[type=range]', '0.4');
  ok('天平+量筒：改质量密度变 4000', (await readout()).includes('ρ=4000kg/m³'));

  // 木块压木板
  await loadScene([{type:'block',x:430,y:330,mass:0.5},{type:'board',x:480,y:350,surface:'wood'}]);
  const woodTxt = await readout();
  await page.evaluate(() => {
    document.querySelector('#buildBoard .comp[data-type="board"]').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,clientX:480,clientY:350}));
  });
  await page.waitForTimeout(60);
  await page.selectOption('#buildInspector select', 'towel');
  ok('木块压木板：改板面材质摩擦力变', woodTxt !== await readout(), woodTxt.slice(0,80));

  // 测力计匀速拉木块：示数=摩擦力
  await loadScene([{type:'springScale',x:680,y:290},{type:'board',x:480,y:380,surface:'wood'},{type:'block',x:430,y:330,mass:0.5}]);
  ok('测力计拉木块：示数=摩擦力 1.5N', (await readout()).includes('测力计拉木块') && (await readout()).includes('1.5 N'));

  // 烧杯+物块
  // 体积显式给：质量与体积解耦后，0.2kg / 0.0002m³ 才悬浮；
  // 若再按「质量÷1000」折算 V排，改质量会永远停在同一浮沉状态。
  await loadScene([{type:'beaker',x:430,y:320,rho:1000},{type:'block',x:430,y:340,mass:0.2,volume:0.0002}]);
  ok('烧杯+物块：算浮力和浮沉', (await readout()).includes('浮力') && (await readout()).includes('悬浮'));

  // 弹簧+钩码
  await loadScene([{type:'spring',x:480,y:250,k:20},{type:'weight',x:480,y:360,mass:0.2}]);
  ok('弹簧+钩码：伸长 x=F/k', (await readout()).includes('钩码拉弹簧') && (await readout()).includes('× 0.1 m'));

  // 小桌+钩码
  await loadScene([{type:'pressureTable',x:480,y:320,area:0.02},{type:'weight',x:480,y:270,mass:0.2}]);
  ok('小桌+钩码：压力=钩码重力', (await readout()).includes('钩码压小桌') && (await readout()).includes('2 N ÷ 0.02 m²'));

  // 滑轮+钩码
  await loadScene([{type:'pulley',x:480,y:220,n:2},{type:'weight',x:480,y:320,mass:0.5}]);
  ok('滑轮+钩码：物重=钩码重力', (await readout()).includes('(5+1)/2'));

  ok('桌面无脚本错误', errs.length === 0, errs.join(' | '));

  // ---- 手机端 ----
  const mob = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const mobErr = [];
  mob.on('pageerror', e => mobErr.push(String(e)));
  await mob.goto(file); await mob.waitForTimeout(200);
  ok('手机端无横向溢出', await mob.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 2));
  ok('手机端无脚本错误', mobErr.length === 0, mobErr.join(' | '));

  console.log('\n结果：' + pass + ' PASS / ' + fail + ' FAIL');
  await browser.close();
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
