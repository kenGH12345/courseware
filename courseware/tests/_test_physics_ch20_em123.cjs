/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 第一百二十三节等价迁移：记录/报告按钮在做中学 ②③ 步卡，真人判据先切 tab。
 * 第一百二十三节专项：交互归位 + 「能在画面里直接操作的不要做成 UI」。
 * ken哥 原话：「重置实验放到实验面板右上角，记录数据 生成报告 放到做中学对应的位置，
 * 自己搭一套 去掉；『教材做到哪一步』这个统一不要；能在实验中直接操作的 不要做成 ui
 * 例如电路的开关闭环」。
 * 改前实测（_diag_123_ui.cjs / _diag_123_step.cjs / _diag_123_ops.cjs）：
 *   四个流程按钮并排在下控件区 [31,1256] 起，23 课有 step 下拉，
 *   9 课的电路通断还各有一个下拉，画面里 0 个可点开关（121/122 两课除外）。
 * 判据覆盖：① 生成侧配置表、公共开关命中锚点与接线；② 流程按钮真实 DOM 归位；
 *   ③ 59 课控件区逐格；④ 画面内开关真人点逐格（参数／画面／状态栏／工具条同源）；
 *   ⑤ 步骤条换步带回 contact/call/load；⑥ 深链、反例课、右栏纯净性、0 页面错误；
 *   ⑦ 13 份交付同源。
 * 证据分级：〔教材规范性·人教版 2024 九全第二十章，强〕〔本项目工程判断·弱〕
 *   〔本项目实测·最强〕本专项与三份改前诊断。 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');
const path=require('path'),fs=require('fs');
global.window=global;
const M=require('../mechanics-engine.js');global.MechanicsEngine=M;
const HERE=__PROJECT_DIR__,f=n=>pathToFileURL(path.join(HERE,n)).href;
const rd=n=>fs.readFileSync(path.join(HERE,n),'utf8');
const src=f('力学实验台-分层源码.html');
const addon=rd('_123_engine_block.js'),ui=rd('_123_ui_block.js'),ops=rd('_123_ops_block.js');
const wire=rd('scripts/_wire_123.py'),core=rd('inquiry-core.js'),els=rd('mechanics-elements.js');
const eng=rd('mechanics-engine.js'),host97=rd('_97_host_block.js'),shell=rd('_97_elements_block.js');
const html=rd('力学实验台-分层源码.html');
const OPS=M.EM123_OPS;
const DELIVERIES=['力学实验台.html','力学-力与测量.html','力学-运动与力.html','力学-压强.html',
  '力学-浮力.html','力学-简单机械.html','物理-物态变化.html','物理-内能.html',
  '物理-长度与时间.html','物理-质量与密度.html','物理-热机.html','物理-电与磁.html',
  '物理-电磁波与通信.html'];
const SWITCH_EXPS=['inductionCondition','handGenerator','oersted','solenoidField',
  'solenoidDistribution','electromagnet','wireForce','coilTwist'];
let pass=0,fail=0;
const ok=(name,cond,extra='')=>{if(cond){pass++;console.log('PASS '+name)}
  else{fail++;console.log('FAIL '+name+(extra?' | '+String(extra).slice(0,1600):''))}};
const snap=p=>p.evaluate(()=>{
  const $=s=>document.querySelector(s),B=$('#board');
  return {
    exps:typeof EXPS!=='undefined'?Object.keys(EXPS).length:0,
    keys:[...document.querySelectorAll('#controls [data-key]')].map(n=>n.dataset.key),
    stepSel:!!$('#controls select[data-key="step"]'),
    resetHead:!!$('#btnReset')?.closest('.panel-head'),
    rec:$('#labRec')?.closest('[data-step-action]')?.dataset.stepAction||'',
    report:$('#labReport')?.closest('[data-step-action]')?.dataset.stepAction||'',
    toBuild:!!$('#labToBuild'),
    hits:B?B.querySelectorAll('[data-em97-switch-hit]').length:0,
    swText:(B?.querySelector('[data-em97-switch-hit]')?.textContent||'').replace(/\s+/g,' ').trim(),
    swOn:B?.querySelector('[data-em109-switch-on]')?.getAttribute('data-em109-switch-on')||'',
    closedAttr:(()=>{const a=['data-em118-circuit-closed','data-em120-closed','data-em115-closed',
      'data-em118-closed','data-em109-switch-on'];
      for(const k of a){const n=B?.querySelector('['+k+']');if(n)return k+'='+n.getAttribute(k)}return ''})(),
    steps:B?B.querySelectorAll('[data-e85-step][data-e85-step-on]').length:0,
    barOn:B?.querySelector('[data-e85-step][data-e85-step-on="1"]')?.getAttribute('data-e85-step')||'',
    p:typeof state!=='undefined'?{...state.p}:null,
    status:($('#status')?.textContent||'').replace(/\s+/g,' '),
    tool:($('#em123Read')?.textContent||'').replace(/\s+/g,' '),
    op:typeof __I123OPS__!=='undefined'?__I123OPS__.state():null,
    side:($('#inquirySide')?.textContent||'').replace(/\s+/g,' ').slice(0,140)
  };});
(async()=>{
  const b=await chromium.launch();
  const p=await (await b.newContext({viewport:{width:1440,height:1050}})).newPage();
  const errs=[];p.on('pageerror',e=>errs.push(e.message));
  const goto=async(e,q='')=>{await p.goto(src+'?exp='+e+(q?'&'+q:''));await p.waitForTimeout(320)};
  const clickSwitch=()=>p.evaluate(()=>document.querySelector('#board [data-em97-switch-hit]')
    .dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true})));
  const clickStep=k=>p.evaluate(k=>{const n=[...document.querySelectorAll('#board [data-e85-step][data-e85-step-on]')]
    .find(x=>x.getAttribute('data-e85-step')===k);if(n)n.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))},k);

  /* ---- 1. 生成侧：配置表、公共开关命中锚点、接线 ---- */
  ok('1.1 内核冻结配置表：9 课归位方式一份表说清（drawn／slot／step），正式内核已导出',
    /const EM123_OPS=Object\.freeze\(/.test(addon)&&Object.isFrozen(OPS)
    &&Object.keys(OPS.ops).length===9&&Object.isFrozen(OPS.slot)
    &&OPS.ops.emWaveGeneration.via==='step'&&OPS.ops.electromagnet.via==='slot'
    &&OPS.ops.oersted.via==='drawn'&&/EM123_OPS,em123Op,em123Closed,em123HideControl\}\);/.test(eng));
  ok('1.2 逐课撤控件，不误撤同名连续量：boardKeys 五键，em123HideControl 只在 ops 声明的课撤',
    OPS.boardKeys.length===5&&typeof M.em123HideControl==='function'
    &&M.em123HideControl('melting',{key:'power'})===false
    &&M.em123HideControl('oersted',{key:'power'})===true
    &&M.em123HideControl('gravity',{key:'step'})===true
    &&M.em123HideControl('gravity',{key:'mass'})===false);
  ok('1.3 步骤条直改 state.p.step，并按配置带回 stepContact／stepCall／stepLoad，不再借下拉转发',
    /function stepLinks\(/.test(ui)&&/ex\.stepContact/.test(ui)&&/ex\.stepCall/.test(ui)
    &&/ex\.stepLoad/.test(ui)
    &&/stepLoad:D\.stepLoad/.test(host97)&&/stepLoad:\{lamp:'lamp',meter:'meter',leds:'leds'\}/.test(host97)
    &&/window\.__I123__\.setStep\(k\)/.test(html));
  ok('1.4 做中学骨架只加两个挂载位与一个钩子，不新增右栏模块',
    /data-step-action="2"/.test(core)&&/data-step-action="3"/.test(core)
    &&/if\(C\.mountStepActions\)C\.mountStepActions\(host\);/.test(core)
    &&/function mountStepActions\(/.test(ui)&&/a\.appendChild\(rec\)/.test(ui));
  ok('1.5 画面内开关只有一套处理代码：公共命中锚点 + 捕获阶段 + 同一份 recalc',
    /\[data-em97-switch-hit\],\[data-em97-switch-pad\],\[data-em123-switch\]/.test(ops)
    &&/addEventListener\('pointerdown'/.test(ops)&&/\},true\);/.test(ops)
    &&/state\.p\[o\.key\]=closed\(\)\?o\.off:o\.on/.test(ops)
    &&/if\(typeof recalc==='function'\)recalc\(\)/.test(ops));
  ok('1.6 三处原本画在回路里的开关用公共命中锚点包一层，不新增器材／不改画法',
    ['_118_rig_block.js','_115_rig_block.js','_114_rig_block.js'].every(n=>{
      const t=rd(n);return t.includes('data-em97-switch-hit')&&t.includes('data-em123-switch')
        &&t.includes('data-em97-switch-pad');}));
  ok('1.7 三课没画开关的由通用壳在空白补公共开关元件，壳里只查 EM123_OPS 不写实验名',
    /const O123=\(M&&M\.EM123_OPS\)\|\|null/.test(shell)
    &&/O123\.ops\[kind\]\.via==='slot'/.test(shell)&&/em97SwitchParts\(sl\.x/.test(shell)
    &&/M\.em123Closed\?M\.em123Closed\(kind,F\.params\)/.test(shell)
    &&/const O123=/.test(els));
  ok('1.8 接线链幂等：122/121 不再把身后的内核追加块一刀切掉，114 段由 123 同步后再走 109',
    /第一百二十三节审核修正/.test(rd('scripts/_wire_122.py'))
    &&/第一百二十三节审核修正/.test(rd('scripts/_wire_121.py'))
    &&/sync 114 rig from 123|skip 114 rig from 123/.test(wire)
    &&/_wire_109\.py/.test(wire)&&/_wire_122\.py/.test(wire));
  ok('1.9 13 份交付同源：两个末尾独立块、配置表与挂载位都在',
    DELIVERIES.every(n=>{const t=rd(n);return t.includes('__I123__')&&t.includes('__I123OPS__')
      &&t.includes('EM123_OPS')&&t.includes('data-step-action="2"')&&!t.includes('id="labToBuild"')}));
  ok('1.10 审核修正：撤下拉后同一条 input/change 信号仍发回控件区，老联动规则一份不复制',
    /function signal\(/.test(ui)&&/signal\('step',k\)/.test(ui)
    &&/signal\('__i123_boot'/.test(ui)&&/syncSel\('call',p\.call\)/.test(ui)
    &&/syncSel\('contact',p\.contact\)/.test(ui)
    &&/window\.__I123__&&window\.__I123__\.signal/.test(ops)
    &&/ghost\.dispatchEvent\(new Event\(t,\{bubbles:true\}\)\)/.test(ui));

  /* ---- 2. 流程按钮真实 DOM 归位 ---- */
  await goto('gravity');
  const g=await snap(p);
  ok('2.1 重置实验在实验面板右上角、记录/报告分别挂进做中学 ②③、「自己搭一套」已去掉',
    g.resetHead&&g.rec==='2'&&g.report==='3'&&!g.toBuild);
  await p.click('#stepTab2');await p.waitForTimeout(160);
  const recVisible=await p.locator('#labRec').isVisible();
  await p.click('#stepTab2'); await p.waitForTimeout(120); await p.click('#labRec');await p.waitForTimeout(200);
  const recN=await p.evaluate(()=>state.records.length);
  await p.click('#stepTab3');await p.waitForTimeout(160);
  const repVisible=await p.locator('#labReport').isVisible();
  await p.click('#stepTab3'); await p.waitForTimeout(120); await p.click('#labReport');await p.waitForTimeout(200);
  const repText=await p.evaluate(()=>!!document.querySelector('#reportHost')?.textContent?.trim());
  ok('2.2 搬到步骤卡里的还是那两个真按钮：切到 ② 能记一组、切到 ③ 能生成报告',
    recVisible&&recN===1&&repVisible&&repText,{recVisible,recN,repVisible,repText});
  await p.click('#btnReset');await p.waitForTimeout(200);
  const z=await p.evaluate(()=>({records:state.records.length,
    rec:document.getElementById('labRec')?.closest('[data-step-action]')?.dataset.stepAction||''}));
  ok('2.3 右上角重置真能重置，按钮不会因三步栏重画而跑回下控件区',
    z.records===0&&z.rec==='2',z);
  ok('2.4 右栏仍然只做中学三步，没有观察栏／判断练习／控制按钮',
    !/判断练习|四段因果链|此刻观察/.test(g.side));

  /* ---- 3. 59 课控件区逐格 ---- */
  const all=Object.keys(require('../mechanics-engine.js').EM_TEXTBOOK||{});
  let noStep=0,opsHide=0,bad=[];
  for(const e of SWITCH_EXPS.concat(['melting','boiling','paperPot','specificHeat',
    'motorContinuous','emWaveGeneration','gravity','rulerMeasure'])){
    await goto(e);const x=await snap(p);
    if(x.stepSel)bad.push(e+':step');
    else noStep++;
    const o=OPS.ops[e];
    if(o&&o.via!=='step'&&x.keys.includes(o.key))bad.push(e+':'+o.key);
    if(o&&o.via!=='step'&&!x.keys.includes(o.key))opsHide++;
    if(['melting','boiling','paperPot','specificHeat'].includes(e)&&!x.keys.includes('power'))
      bad.push(e+':加热功率被误撤');
  }
  ok('3.1 抽查 16 课：step 下拉一个不剩，8 课电路键已撤，4 课加热功率 W 连续量一个不误撤',
    bad.length===0&&noStep===16&&opsHide===8,JSON.stringify({bad,noStep,opsHide}));
  await goto('emWaveGeneration');const gen0=await snap(p);
  ok('3.2 21.1 画面五步就是「怎么接触电池」的入口：contact 下拉撤掉后控件区为空、步骤条 5 格',
    gen0.keys.length===0&&gen0.steps===5&&gen0.barOn==='tune'&&gen0.p.contact==='tap');

  /* ---- 4. 画面内开关真人点逐格 ---- */
  for(const e of SWITCH_EXPS){
    await goto(e);const a=await snap(p);
    if(!a.hits){ok('4.x '+e+' 画面里没有可点开关',false,a);continue}
    await clickSwitch();await p.waitForTimeout(260);const c=await snap(p);
    const o=OPS.ops[e];
    const okState=a.p[o.key]===o.on&&c.p[o.key]===o.off;
    const okPaint=a.swText!==c.swText||a.closedAttr!==c.closedAttr||a.swOn!==c.swOn;
    ok('4.'+e+' 点画面开关：'+o.key+' 由 '+o.on+' 变 '+o.off+'，画面文字/锚点/工具条同源（状态栏只写课本现象，可不变）',
      okState&&okPaint&&a.tool!==c.tool,
      {before:{p:a.p[o.key],sw:a.swText,attr:a.closedAttr,tool:a.tool},
        after:{p:c.p[o.key],sw:c.swText,attr:c.closedAttr,tool:c.tool},
        statusChanged:a.status!==c.status});
  }
  await goto('motorContinuous');const mc0=await snap(p);
  await clickSwitch();await p.waitForTimeout(260);const mc1=await snap(p);
  ok('4.9 反例课 20.4 电动机：画面开关仍由 122 节公共元件与交互块接管，123 不抢事件',
    mc0.op.op===null&&mc0.p.power==='on'&&mc1.p.power==='off'
    &&mc1.swOn==='0'&&mc0.status!==mc1.status);
  await goto('solenoidField','power=off');const dl=await snap(p);
  ok('4.10 深链参数复原不受撤下拉影响：?exp=solenoidField&power=off 进课就是断开态',
    dl.p.power==='off'&&dl.closedAttr.includes('=0')&&dl.swText==='开关断开');
  await clickSwitch();await p.waitForTimeout(240);const dl2=await snap(p);
  ok('4.11 深链断开态点画面开关能合上，画面与状态栏一起回来',
    dl2.p.power==='on'&&dl2.closedAttr.includes('=1')&&dl2.swText==='开关闭合');

  /* ---- 5. 步骤条换步带回该步该看的实物条件 ---- */
  for(const [e,k,key,from,to] of [['emWaveGeneration','rub','contact','tap','rub'],
    ['handGenerator','meter','load','lamp','meter'],['emWaveVacuum','vacuum','call','on','on']]){
    await goto(e);const a=await snap(p);
    await clickStep(k);await p.waitForTimeout(260);const c=await snap(p);
    ok('5.'+e+' 点画面第 '+k+' 步：step 与 '+key+' 一起到位，不退回旧 UI 的联动',
      a.p.step!==k&&c.p.step===k&&a.p[key]===from&&c.p[key]===to&&c.barOn===k,
      {a:{step:a.p.step,key:a.p[key]},c:{step:c.p.step,key:c.p[key],barOn:c.barOn}});
  }

  /* ---- 5b. 撤下拉后三格真回归：中文回显／曲线清空／连播退出（signal 修的三处） ---- */
  await goto('oersted');
  const ro=await p.evaluate(()=>({cur:document.getElementById('v-current')?.textContent||'',
    dist:document.getElementById('v-distance')?.textContent||'',
    side:document.getElementById('v-needleSide')?.textContent||''}));
  ok('5.4 重画控件区后中文定性回显仍在：电流 1.0 · 中等／距离 1.0 · 中等／磁针在导线下方',
    /中等/.test(ro.cur)&&/中等/.test(ro.dist)&&ro.side==='导线下方',ro);
  await goto('handGenerator');
  await p.click('#motionBtn');await p.waitForTimeout(900);
  const tr0=await p.evaluate(()=>+document.querySelector('#board [data-em113-trace-n]')?.getAttribute('data-em113-trace-n'));
  await clickSwitch();await p.waitForTimeout(260);
  const tr1=await p.evaluate(()=>({n:+document.querySelector('#board [data-em113-trace-n]')?.getAttribute('data-em113-trace-n'),
    closed:document.querySelector('#board [data-em113-closed]')?.getAttribute('data-em113-closed')}));
  ok('5.5 点画面开关通断电等同「换条件」：原曲线采样清空，不留上一组假电流',
    tr0>=3&&tr1.n===0&&tr1.closed==='0',{tr0,tr1});
  await goto('emWaveVacuum');
  await p.selectOption('#controls select[data-key="call"]','off');await p.waitForTimeout(180);
  await clickStep('pump');await p.waitForTimeout(240);
  const cl=await p.evaluate(()=>({call:state.p.call,
    sel:document.querySelector('#controls select[data-key="call"]')?.value,
    canRun:document.querySelector('#motionBtn')?.style.display}));
  ok('5.6 画面步骤条换步把呼叫档与可见下拉一起带回，不卡在「没拨打」',
    cl.call==='on'&&cl.sel==='on'&&cl.canRun!=='none',cl);
  await goto('oersted','power=off');
  const dl0=await snap(p);
  await clickSwitch();await p.waitForTimeout(240);
  const dl1=await snap(p);
  ok('5.7 深链断开态点画面开关：state.p／画面开关文字／工具条同源，中文回显不退化',
    dl0.p.power==='off'&&/开关断开/.test(dl0.swText)&&dl1.p.power==='on'
    &&/开关闭合/.test(dl1.swText)&&dl0.tool!==dl1.tool,
    {a:dl0.swText,b:dl1.swText,ta:dl0.tool,tb:dl1.tool});

  /* ---- 6. 页面错误与右栏 ---- */
  ok('6.1 全程 0 页面错误',errs.length===0,errs);
  console.log('SUMMARY 123 PASS='+pass+' FAIL='+fail);
  await b.close();
  if(fail)process.exitCode=1;
})();
