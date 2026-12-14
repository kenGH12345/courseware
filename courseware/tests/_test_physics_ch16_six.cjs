/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 第一百二十六节等价迁移：按钮在做中学 ②③ 步卡，真人判据先切 tab。
 * 第九十五节专项：九全第十六章六条待补课本演示 + 阶段连播
 * 起因：ken哥 发目录截图说「做这里有6个实验还没做的实验，按教材验收实验 严格遵守产品，技术规范 要动起来
 * 每个阶段建议可以连起来播放动画」，并指到 seesciencelab.com 找合适实验参考。
 * 教材依据：〔教材规范性·人教版 2024 九全 16.1／16.2／16.3／16.4，强〕
 * 〔厂商作品页面·seesciencelab.com/series-parallel-circuit、/ohms-law、/electric-power，经验总结，中〕
 * 〔本项目工程判断·弱〕阻值、指针角、连播时长均为课堂示意量。
 */
const {chromium}=require('playwright');
const {pathToFileURL}=require('url');
const path=require('path'),fs=require('fs');
const CE=require('../circuit-engine.js');
global.window=global;global.CircuitEngine=CE;
const CV=require('../circuit-elements.js');
const HERE=__PROJECT_DIR__;
const file=pathToFileURL(path.join(HERE,'串并联电路-实验台.html')).href;
const toc=pathToFileURL(path.join(HERE,'初中物理实验室.html')).href;
const eng=fs.readFileSync(path.join(HERE,'circuit-engine.js'),'utf8');
const el=fs.readFileSync(path.join(HERE,'circuit-elements.js'),'utf8');
const host=fs.readFileSync(path.join(HERE,'串并联电路-实验台.html'),'utf8');
const dir=fs.readFileSync(path.join(HERE,'初中物理实验室.html'),'utf8');
/* 本专项只验第九十五节那六课：第九十六节又在同一张注册表里加了一课，
 * 若沿用 CE.F95_KEYS 会把新课混进六课的教材步骤/组合表， combos[k] 直接不是数组。
 * 完整实验台的 12 卡／7 帧／7 注册另由 3.1 按新真值验。 */
const KEYS=['batteryCompare','seriesVoltage','parallelVoltage','compareBulb','useRheostat','pencilDimmer'];
let pass=0,fail=0,pageErrs=0;
const ok=(name,cond,extra='')=>{if(cond){pass++;console.log('PASS '+name)}
  else{fail++;console.log('FAIL '+name+(extra?' | '+String(extra).slice(0,700):''))}};
const go=async(p,k)=>{await p.goto(file+'?exp='+k);await p.waitForTimeout(300)};
const sel=async(p,key,val)=>{await p.locator('#tbControls [data-tb94-ctl="'+key+'"]').selectOption(String(val));await p.waitForTimeout(110)};
const step=async(p,k)=>{await p.click('[data-tb94-step="'+k+'"]');await p.waitForTimeout(110)};

(async()=>{
  /* ============ 一、教材依据、MVC 与配置化 ============ */
  ok('1.1 内核逐字写入六条教材原文、六条规律与示意量免责，且四级证据在目录页脚分开写',
    KEYS.every(k=>CE.F95_TEXTBOOK[k]&&CE.F95_TEXTBOOK[k].length>80&&CE.F95_RULE[k]&&CE.F95_RULE[k].length>40)
    &&/第一次用一节干电池做电源/.test(CE.F95_TEXTBOOK.batteryCompare)
    &&/换上规格不同的小灯泡/.test(CE.F95_TEXTBOOK.seriesVoltage)
    &&/改变电源电压/.test(CE.F95_TEXTBOOK.parallelVoltage)
    &&/长短、粗细相同的铜丝/.test(CE.F95_TEXTBOOK.compareBulb)
    &&/按图 16.4-3 连接/.test(CE.F95_TEXTBOOK.useRheostat)&&/一上一下/.test(CE.F95_RULE.useRheostat)
    &&/接入电路中的铅笔芯越短/.test(CE.F95_TEXTBOOK.pencilDimmer)
    &&/试触/.test(CE.F95_VOLTMETER_NOTE)
    &&/实际灯丝电阻随温度升高而变大/.test(CE.F95_DEMO)
    &&/教材规范性/.test(dir)&&/厂商作品页面/.test(dir)&&/本项目工程判断/.test(dir)&&/本项目实测/.test(dir)
    &&/人教版 2024 九全 16.1/.test(dir));
  ok('1.2 MVC：规则只在内核纯函数、画法只读帧、宿主只放配置表',
    /global\.CircuitEngine/.test(eng)&&/global\.CircuitElements/.test(el)
    &&!/document\.|window\.location/.test(eng)
    &&/require\('\.\/circuit-engine\.js'\)/.test(el)
    &&/data-e95-rig=/.test(el)
    &&/EXPS95=/.test(host)&&/Object\.assign\(EXPS94,EXPS95\)/.test(host)
    &&/const F95_FRAMES=/.test(eng)&&/const E95_RIGS=/.test(el));
  ok('1.3 元件层七行一行注册（第九十五节六课＋第九十六节一课），六套画法各带判据锚点，交付已单文件化（零外链、内核内联同源）',
    KEYS.every(k=>new RegExp('\\b'+k+':\\{name:').test(el))
    &&['data-e95-cells','data-e95-voltmeter','data-e95-wire-sample','data-e95-rheostat','data-e95-pencil','data-e95-equation']
      .every(a=>el.includes(a))
    &&Object.keys(CV.E95_RIGS).length===7
    &&!/<script src=/.test(host)&&/<script data-inline="inquiry-core\.js">[\s\S]*?global\.InquiryCore=/.test(host)
    &&/<script id="circuit-engine-inline">/.test(host)
    &&/<script id="circuit-elements-inline">/.test(host));
  ok('1.4 六课配置化：控件／步骤／读数／记录列／闸门／连播阶段表都在配置表里，不改调度代码',
    KEYS.every(k=>new RegExp('\\b'+k+':\\{').test(host)&&CE.F95_CHAIN[k]&&CE.F95_CHAIN[k].length>=3)
    &&/TB95_CTLS=/.test(host)&&/Object\.assign\(GUESSES,\{/.test(host)
    &&/stepTo:p=>/.test(host)&&/type==='range'/.test(host)
    &&/TB94_KINDS\[k\]=/.test(host)&&/Object\.assign\(KINDS_WITH_SUMMARY,TB94_KINDS\)/.test(host)
    &&/CE\.F95_STEPS/.test(host));
  ok('1.5 阶段连播是通用调度能力，不是六课各写一遍：一份 chain 状态、一份时间轴、一份帧',
    /chain:null/.test(host)&&/TB94\.startChain=/.test(host)
    &&/if\(withMotion&&TB94\.chain\)return CE\.f95chainFrame/.test(host)
    &&/CE\.f95ChainParams/.test(host)&&/CE\.f95ChainDuration/.test(host)
    &&/a==='chain'/.test(host)
    &&/function f95chainFrame\(kind,p,u\)/.test(eng)
    &&/Object\.assign\(FRAMES,F95_FRAMES\)/.test(eng)
    &&/if\(R\.canRun&&F95_MOTION\[kind\]\)/.test(eng));
  ok('1.6 只借参考站的动作与免责，不照搬作品结构',
    /seesciencelab\.com\/series-parallel-circuit/.test(dir)&&/ohms-law/.test(dir)
    &&/不照搬自由搭建工具/.test(dir)
    &&/F95_VOLTMETER_NOTE/.test(eng)
    &&!/电流与电压的关系|伏安法测电阻|判断冲程/.test(
      host.slice(host.indexOf('const EXPS95='),host.indexOf('Object.assign(EXPS94,EXPS95)')))
    &&/不照搬自由搭建工具/.test(dir));

  /* ============ 二、内核一帧一份与真实电压/电阻物理 ============ */
  const b1=CE.solve('batteryCompare',{cells:1,step:'one'}),b2=CE.solve('batteryCompare',{cells:2,step:'two'});
  ok('2.1 一节→两节：电源 1.5→3 V，电流与灯泡功率按同一份串联公式增大，灯变亮',
    Math.abs(b1.E-1.5)<1e-6&&Math.abs(b2.E-3)<1e-6
    &&b2.I>b1.I*1.8&&b2.rig.P>b1.rig.P*3.5
    &&Math.abs(b2.rig.ratio-1)<1e-6&&b1.rig.ratio<0.3
    &&Math.abs(b1.rig.P-0.264)<0.01,
    JSON.stringify({i1:b1.I,p1:b1.rig.P,i2:b2.I,p2:b2.rig.P,r1:b1.rig.ratio}));
  const sv1=CE.solve('seriesVoltage',{spec:'same',step:'u1',E:'3'}),sv2=CE.solve('seriesVoltage',{spec:'different',step:'u2',E:'3'});
  const pv1=CE.solve('parallelVoltage',{spec:'same',step:'u1',E:'3'}),pv2=CE.solve('parallelVoltage',{spec:'different',step:'u2',E:'1.5'});
  ok('2.2 串联 U=U1+U2：同规格两灯平分，换规格后不相等但相加仍等于 U',
    Math.abs(sv1.U-(sv1.U1+sv1.U2))<0.01&&Math.abs(sv1.U1-sv1.U2)<0.001
    &&Math.abs(sv2.U-(sv2.U1+sv2.U2))<0.01&&Math.abs(sv2.U2-sv2.U1)>0.5
    &&Math.abs(sv2.U1-1.18)<0.05&&Math.abs(sv2.U2-1.80)<0.05,
    JSON.stringify({u1:sv2.U1,u2:sv2.U2,u:sv2.U}));
  ok('2.3 并联 U=U1=U2：换规格、换电源电压后仍相等，电源变了 U 跟着变',
    Math.abs(pv1.U1-pv1.U2)<0.001&&Math.abs(pv1.U-pv1.U1)<0.001
    &&Math.abs(pv2.U1-pv2.U2)<0.001&&Math.abs(pv2.U-pv2.U1)<0.001
    &&pv2.U<pv1.U-1&&pv2.spec==='different',
    JSON.stringify({u3:pv1.U,u15:pv2.U}));
  const cu=CE.solve('compareBulb',{wire:'copper',step:'copper'}),ni=CE.solve('compareBulb',{wire:'nickel',step:'nickel'});
  ok('2.4 同电源电压、只换金属丝：铜丝电流大灯亮，镍铬合金丝电流小灯暗，电阻不随电压变',
    cu.I>ni.I*1.8&&cu.rig.P>ni.rig.P*3&&cu.rig.ratio>ni.rig.ratio
    &&CE.F95_WIRE.copper.res===0.5&&CE.F95_WIRE.nickel.res===10
    &&Math.abs(cu.Rwire-0.5)<1e-6&&Math.abs(ni.Rwire-10)<1e-6,
    JSON.stringify({cu:cu.I,ni:ni.I,pc:cu.rig.P,pn:ni.rig.P}));
  const rh1=CE.solve('useRheostat',{slide:1,mode:'lamp',step:'dim'}),rh2=CE.solve('useRheostat',{slide:0.1,mode:'lamp',step:'dim'});
  const rh3=CE.solve('useRheostat',{slide:0.45,mode:'resistor',step:'control'});
  ok('2.5 变阻器：滑片移到接入电阻小处电流与亮度都增；换成定值电阻时给两端电压',
    rh1.Rvar===20&&rh2.Rvar<3&&rh2.I>rh1.I*2&&rh2.rig.ratio>rh1.rig.ratio
    &&rh3.Ures>0&&Math.abs(rh3.Ures-rh3.circuit.parts[0].U)<1e-6,
    JSON.stringify({r1:rh1.Rvar,i1:rh1.I,r2:rh2.Rvar,i2:rh2.I,ures:rh3.Ures}));
  const pc1=CE.solve('pencilDimmer',{clip:1,step:'move'}),pc2=CE.solve('pencilDimmer',{clip:0.15,step:'move'});
  ok('2.6 铅笔芯：接入越短电阻越小、电流越大、灯越亮，亮度按功率连续给',
    pc1.Rpen===12&&pc2.Rpen<2&&pc2.I>pc1.I*1.8&&pc2.rig.ratio>pc1.rig.ratio
    &&Math.abs(pc2.Rpen-pc2.rig.clip*CE.F95_PENCIL.maxR)<0.01,
    JSON.stringify({r1:pc1.Rpen,i1:pc1.I,r2:pc2.Rpen,i2:pc2.I}));
  ok('2.7 六套静止帧各一份 rig、motion:null；过程帧跑到终态与静止帧画法逐字同态',
    KEYS.every(k=>{
      const F=CE.solve(k,{});if(!F.rig||F.motion!==null)return false;
      const M=CE.f94motionFrame(k,{},CE.f94motionDuration(k));
      return M.motion.done&&CV.paintRig(k,M)===CV.paintRig(k,F);
    }));
  /* 六课 × 每课若干组合：有按钮＝真动，无按钮＝不给假按钮 */
  const combos={
    batteryCompare:[{step:'one',cells:1},{step:'two',cells:2},{step:'measure',cells:2},{step:'judge',cells:2}],
    seriesVoltage:[{step:'design'},{step:'u1',spec:'same'},{step:'u2',spec:'different'},{step:'u',E:'4.5'},{step:'judge'}],
    parallelVoltage:[{step:'design'},{step:'u1',spec:'same'},{step:'u2',spec:'different'},{step:'u',E:'1.5'},{step:'judge'}],
    compareBulb:[{step:'connect',wire:'copper'},{step:'copper',wire:'copper'},{step:'nickel',wire:'nickel'},{step:'compare',wire:'nickel'},{step:'judge'}],
    useRheostat:[{step:'observe',slide:1},{step:'connect',slide:1},{step:'dim',slide:0.1},{step:'control',slide:0.45,mode:'resistor'},{step:'judge'}],
    pencilDimmer:[{step:'fix',clip:1},{step:'move',clip:0.15},{step:'judge',clip:0.15}]
  };
  let n=0,mismatch=[];
  for(const k of KEYS)for(const p of combos[k]){
    const F=CE.solve(k,p),M=CE.f94motionFrame(k,p,CE.f94motionDuration(k)*0.5);
    const diff=CV.paintRig(k,F)!==CV.paintRig(k,M);n++;
    if(!!F.rig.canRun!==diff)mismatch.push(k+':'+JSON.stringify(p));
  }
  ok('2.8 27 组「可动条件」与「画法真的变了」完全一致，没有亮着按钮但画面不动',
    n===27&&mismatch.length===0,mismatch.join(' | '));
  ok('2.9 六道结论闸门按教材要求给尺，不是「记满两组」一笔带过',
    !CE.batteryCompareConclusionReady([{cells:'一节'},{cells:'一节'}])
    &&CE.batteryCompareConclusionReady([{cells:'一节'},{cells:'两节'}])
    &&CE.seriesVoltageConclusionReady([{point:'u1',spec:'同'},{point:'u2',spec:'异'},{point:'u',spec:'异'}])
    &&CE.parallelVoltageConclusionReady([{point:'u1',E:'3 V'},{point:'u2',E:'1.5 V'},{point:'u',E:'1.5 V'}])
    &&CE.compareBulbConclusionReady([{wire:'铜丝'},{wire:'镍铬合金丝'}])
    &&CE.useRheostatConclusionReady([{slide:1,modeKey:'lamp'},{slide:0.1,modeKey:'resistor'}])
    &&CE.pencilDimmerConclusionReady([{clip:1},{clip:0.15}]));
  /* 阶段连播：一阶段接一阶段，最后收敛到最后一阶段的静止帧 */
  const chainSummary={};
  for(const k of KEYS){
    const steps=CE.f95ChainOf(k),dur=CE.f95ChainDuration(k),seen=[];
    for(let i=0;i<steps.length;i++)seen.push(CE.f95chainFrame(k,{},(i+0.5)*CE.F95_CHAIN_STEP).chain.stepKey);
    const end=CE.f95chainFrame(k,{},dur);
    const last=Object.assign({step:steps[steps.length-1].step},steps[steps.length-1].p);
    chainSummary[k]={count:steps.length,seen,endStep:end.chain.stepKey,done:end.chain.done,
      same:CV.paintRig(k,end)===CV.paintRig(k,CE.solve(k,last))};
  }
  ok('2.10 六课阶段连播：阶段数／顺序与教材步骤一致，跑完与最后一阶段静止帧同态',
    KEYS.every(k=>{
      const c=chainSummary[k],steps=CE.f95ChainOf(k);
      return c.count>=3&&c.seen.join(',')===steps.map(x=>x.step).join(',')
        &&c.done&&c.endStep===steps[steps.length-1].step&&c.same;
    }),JSON.stringify(chainSummary));
  ok('2.11 连播逐阶段参数真的换（电池节数／测点／规格／导线／滑片／夹子），不是只换一张图',
    ['batteryCompare','seriesVoltage','parallelVoltage','compareBulb','useRheostat','pencilDimmer'].every(k=>{
      const a=CE.f95ChainParams(k,0),b=CE.f95ChainParams(k,CE.f95ChainDuration(k)/2);
      return JSON.stringify(a)!==JSON.stringify(b);
    }));

  /* ============ 三、浏览器真人真点、连播与做中学 ============ */
  const b=await chromium.launch();
  const p=await b.newPage({viewport:{width:1440,height:1000}});
  p.on('pageerror',e=>{pageErrs++});
  p.on('console',m=>{if(m.type()==='error')pageErrs++});
  const init=await (async()=>{await p.goto(file);await p.waitForTimeout(320);
    return p.evaluate(()=>({tabs:document.querySelectorAll('[data-tb94-exp]').length,
      rigs:Object.keys(window.CircuitElements.E95_RIGS).length,
      frames:window.CircuitEngine.F95_KEYS.length}));})();
  ok('3.1 不带参数打开仍是完整实验台：19 张实验卡、7 套内核帧、7 行元件注册',
    init.tabs===19&&init.rigs===7&&init.frames===7,JSON.stringify(init));
  let deep=[];
  for(const k of KEYS){
    await go(p,k);
    const r=await p.evaluate(()=>({
      view:document.querySelector('.view.on')&&document.querySelector('.view.on').id,
      cards:document.querySelectorAll('[data-tb94-exp]').length,
      key:document.querySelector('[data-tb94-exp].on')&&document.querySelector('[data-tb94-exp].on').dataset.tb94Exp,
      rig:document.querySelector('#tbBoard [data-e95-rig]')&&document.querySelector('#tbBoard [data-e95-rig]').dataset.e95Rig,
      ctls:document.querySelectorAll('#tbControls [data-tb94-ctl]').length,
      steps:document.querySelectorAll('#tbSteps [data-tb94-step]').length,
      readout:document.querySelectorAll('#tbReadout .ro').length,
      chain:!!document.querySelector('#tbChainBtn'),
      back:!!document.querySelector('.toc-back-bar'),
      nan:/NaN|undefined/.test(document.querySelector('#tbBoard').innerHTML)}));
    if(!(r.view==='view-textbook'&&r.cards===1&&r.key===k&&r.rig===k&&r.ctls>=2
      &&r.steps>=3&&r.readout===4&&r.chain&&r.back&&!r.nan))deep.push(k+':'+JSON.stringify(r));
  }
  ok('3.2 六条深链逐条进单课模式，装置／控件／步骤／读数／连播按钮／回目录都在',
    deep.length===0,deep.join(' | '));
  /* 连播真点：从①一路走到最后，画面、状态栏、步骤条、控件、读数同源推进 */
  await go(p,'batteryCompare');
  const c0=await p.evaluate(()=>({html:document.querySelector('#tbBoard').innerHTML,
    status:document.querySelector('#tbStatus').textContent,
    step:document.querySelector('#tbSteps .on').textContent,
    readout:document.querySelector('#tbReadout').textContent,
    ctl:document.querySelector('[data-tb94-ctl="cells"]').value}));
  await p.click('#tbChainBtn');await p.waitForTimeout(2300);
  const c1=await p.evaluate(()=>({html:document.querySelector('#tbBoard').innerHTML,
    status:document.querySelector('#tbStatus').textContent,
    step:document.querySelector('#tbSteps .on').textContent,
    readout:document.querySelector('#tbReadout').textContent,
    ctl:document.querySelector('[data-tb94-ctl="cells"]').value,
    chain:document.querySelector('[data-tb94-chain]')&&document.querySelector('[data-tb94-chain]').textContent,
    btn:document.querySelector('#tbChainBtn').textContent}));
  ok('3.3 点「连播全部阶段」2.3 秒后真的走到下一阶段：画面、状态栏、步骤条、读数、控件五处同源变化',
    c0.html!==c1.html&&c0.status!==c1.status&&c0.step!==c1.step&&c0.readout!==c1.readout
    &&c0.ctl!==c1.ctl&&/连播/.test(c1.chain||'')&&/第 2\//.test(c1.chain||'')
    &&/停止连播/.test(c1.btn),JSON.stringify({s0:c0.step,s1:c1.step,c0:c0.ctl,c1:c1.ctl,chain:c1.chain}));
  await p.waitForTimeout(5600);
  const c2=await p.evaluate(()=>({step:document.querySelector('#tbSteps .on').textContent,
    chain:!!document.querySelector('[data-tb94-chain]'),
    btn:document.querySelector('#tbChainBtn').textContent,
    status:document.querySelector('#tbStatus').textContent,
    html:document.querySelector('#tbBoard').innerHTML}));
  const lastF=CE.f95ChainParams('batteryCompare',CE.f95ChainDuration('batteryCompare'));
  /* 两侧都过一遍浏览器 DOM，避免拿源码字符串与浏览器规范化后的 innerHTML 直接比。 */
  await p.evaluate(F=>{document.querySelector('#tbBoard').innerHTML=
    window.CircuitElements.paintRig('batteryCompare',window.CircuitEngine.solve('batteryCompare',F));},lastF);
  const lastHtml=await p.evaluate(()=>document.querySelector('#tbBoard').innerHTML);
  ok('3.4 连播跑完自动收在最后一阶段：按钮复位、无播放中横条、画面与静止帧同态、状态栏不印答案',
    !c2.chain&&/连播全部阶段/.test(c2.btn)&&/④/.test(c2.step)
    &&/不印答案/.test(c2.status)&&c2.html===lastHtml,
    JSON.stringify({step:c2.step,btn:c2.btn,status:c2.status.slice(0,60)}));
  /* 连播中途可停 */
  await p.click('#tbChainBtn');await p.waitForTimeout(900);
  await p.click('#tbChainBtn');await p.waitForTimeout(200);
  ok('3.5 连播中途点「停止连播」真的停下，不留播放中横条',
    await p.evaluate(()=>!document.querySelector('[data-tb94-chain]')
      &&!/停止连播/.test(document.querySelector('#tbChainBtn').textContent)
      &&!window.__TB94__.chain));
  /* 单阶段运行按钮不退化 */
  await go(p,'compareBulb');
  const mb=await p.evaluate(()=>document.querySelector('#tbBoard').innerHTML);
  await p.click('#tbMotionBtn');await p.waitForTimeout(700);
  ok('3.6 单阶段「运行实验」按钮仍在，画面出现流动小点且状态栏不被动画冲掉',
    await p.evaluate(()=>document.querySelectorAll('[data-e95-flow-dot]').length>0
      &&!!window.__TB94__.motion
      &&/铜丝/.test(document.querySelector('#tbStatus').textContent))
    &&mb!==await p.evaluate(()=>document.querySelector('#tbBoard').innerHTML));
  await p.waitForTimeout(2600);
  /* 滑片与夹子：真人拖 range，画面和读数都跟着变，且拖动不被重排打断 */
  await go(p,'useRheostat');
  const r0=await p.evaluate(()=>({html:document.querySelector('#tbBoard').innerHTML,
    readout:document.querySelector('#tbReadout').textContent}));
  const range=p.locator('#tbControls input[type=range][data-tb94-ctl="slide"]');
  await range.scrollIntoViewIfNeeded();
  await range.evaluate(x=>{x.value='0.1';x.dispatchEvent(new Event('input',{bubbles:true}))});
  await p.waitForTimeout(220);
  const r1=await p.evaluate(()=>({html:document.querySelector('#tbBoard').innerHTML,
    readout:document.querySelector('#tbReadout').textContent,
    slide:document.querySelector('[data-e95-rheostat]').getAttribute('data-e95-slide'),
    val:document.querySelector('input[type=range][data-tb94-ctl="slide"]').value}));
  ok('3.7 真人拖滑片：滑片位置、接入电阻、电流、灯泡亮度与读数区同源变化，控件不被重排打断',
    r0.html!==r1.html&&r0.readout!==r1.readout&&r1.slide==='0.1'&&r1.val==='0.1'
    &&/0\.1/.test(r1.readout),JSON.stringify({slide:r1.slide,val:r1.val}));
  await go(p,'pencilDimmer');
  const g0=await p.evaluate(()=>({html:document.querySelector('#tbBoard').innerHTML,
    readout:document.querySelector('#tbReadout').textContent}));
  const clip=p.locator('#tbControls input[type=range][data-tb94-ctl="clip"]');
  await clip.scrollIntoViewIfNeeded();
  await clip.evaluate(x=>{x.value='0.15';x.dispatchEvent(new Event('input',{bubbles:true}))});
  await p.waitForTimeout(220);
  const g1=await p.evaluate(()=>({html:document.querySelector('#tbBoard').innerHTML,
    readout:document.querySelector('#tbReadout').textContent,
    clip:document.querySelector('[data-e95-pencil]').getAttribute('data-e95-clip')}));
  ok('3.8 真人移铅笔芯夹子：接入长度、笔芯电阻、电流与灯泡亮度同源变化',
    g0.html!==g1.html&&g0.readout!==g1.readout&&g1.clip==='0.15',JSON.stringify(g1.clip));
  /* 电压表按测点真的移动，读数与指针同源 */
  await go(p,'seriesVoltage');
  const v0=await p.evaluate(()=>({x:document.querySelector('[data-e95-voltmeter]').getAttribute('data-e95-volt-reading'),
    html:document.querySelector('#tbBoard').innerHTML,read:document.querySelector('#tbReadout').textContent}));
  await step(p,'u2');   /* 点教材步骤条，步骤与测点参数同源 */
  const v1=await p.evaluate(()=>({x:document.querySelector('[data-e95-voltmeter]').getAttribute('data-e95-volt-reading'),
    html:document.querySelector('#tbBoard').innerHTML,read:document.querySelector('#tbReadout').textContent,
    pt:document.querySelector('[data-e95-point]').textContent}));
  ok('3.9 换测点：电压表真的并在另一段上，表笔、读数区、状态栏与教材位置标注一起换',
    v0.html!==v1.html&&v0.read!==v1.read&&/L2 两端/.test(v1.pt)&&/L2 两端/.test(v1.html),
    JSON.stringify({pt:v1.pt}));
  /* 做中学：记录闸门、宽表、结论闸门 */
  await go(p,'batteryCompare');
  await p.click('#stepTab2'); await p.waitForTimeout(120); await p.click('#tbRecBtnTextbook');await p.waitForTimeout(150);
  const rec0=await p.evaluate(()=>({cols:document.querySelectorAll('#dataPanelTextbook th').length,
    wide:document.querySelector('[data-rec-cols="4"]')!==null,
    guess:document.querySelector('.guess-box')&&document.querySelector('.guess-box').textContent.slice(0,60)}));
  await p.click('#tbChainBtn');await p.waitForTimeout(2100);
  await p.click('#tbChainBtn');await p.waitForTimeout(120);
  await p.click('#stepTab2'); await p.waitForTimeout(120); await p.click('#tbRecBtnTextbook');await p.waitForTimeout(180);
  const rec1=await p.evaluate(()=>({rows:document.querySelectorAll('#dataPanelTextbook tbody tr').length,
    txt:document.querySelector('#dataPanelTextbook').textContent,
    steps:document.querySelectorAll('#inquirySteps [data-step-tab]').length}));
  ok('3.10 做中学闭环：先猜 → 两阶段各记一组 → 宽表按教材给四列，且不替学生写结论',
    rec0.cols===5&&rec0.wide&&rec0.guess&&rec1.rows>=3&&rec1.steps===3
    &&/一节干电池/.test(rec1.txt)&&/两节干电池/.test(rec1.txt),
    JSON.stringify({cols:rec0.cols,rows:rec1.rows,steps:rec1.steps}));

  /* ============ 四、放大复核、深链、目录与零错误 ============ */
  await go(p,'useRheostat');
  const bb=await p.evaluate(()=>{
    const board=document.querySelector('#tbBoard'),outer=board.getBoundingClientRect();
    const bad=[...board.querySelectorAll('text')].filter(t=>{
      const r=t.getBoundingClientRect();
      return r.left<outer.left-1||r.top<outer.top-1||r.right>outer.right+1||r.bottom>outer.bottom+1;
    }).map(t=>t.textContent);
    const cards=[];
    const texts=[...board.querySelectorAll('text')].map(t=>({s:t.textContent,r:t.getBoundingClientRect()}));
    /* 真判据：文字起点落在卡片内、底边却越出卡片，才算卡片文字溢出。 */
    board.querySelectorAll('[data-e94-card]').forEach(c=>{
      const r=c.getBoundingClientRect();
      texts.forEach(t=>{
        if(t.r.width&&t.r.left>r.left+2&&t.r.right<r.right+2&&t.r.top>=r.top+25&&t.r.top<=r.bottom+2
          &&t.r.bottom>r.bottom-1)cards.push(t.s);
      });
    });
    return {bad,cards,footer:board.querySelectorAll('[data-e94-demo-line]').length,
      eq:!!board.querySelector('[data-e95-equation]')};
  });
  ok('4.1 放大复核：所有文字在 960×600 内、卡片文字不越框、免责折行且等式在',
    bb.bad.length===0&&bb.cards.length===0&&bb.footer>=3&&bb.eq,JSON.stringify(bb).slice(0,400));
  const foot=[];
  for(const k of KEYS){
    await go(p,k);
    const r=await p.evaluate(()=>{
      const outer=document.querySelector('#tbBoard').getBoundingClientRect();
      const ts=[...document.querySelectorAll('#tbBoard [data-e94-demo-line]')];
      return {n:ts.length,out:ts.filter(t=>{const q=t.getBoundingClientRect();
        return q.left<outer.left-1||q.right>outer.right+1||q.bottom>outer.bottom+1}).length,
        txt:ts.map(x=>x.textContent).join('')};
    });
    if(!(r.n>=3&&r.out===0&&/不是教材给的实测数据/.test(r.txt)))foot.push(k+':'+JSON.stringify(r));
  }
  ok('4.2 六课免责说明都按标点折行留在画框内，长句不越出画框',
    foot.length===0,foot.join(' | '));
  await p.goto(toc);await p.waitForTimeout(300);
  const t=await p.evaluate(()=>({badge:document.querySelector('#entryBadge').textContent,
    stats:document.querySelector('.stats').textContent.replace(/\s+/g,' '),
    footer:document.querySelector('.footer').textContent,
    keys:Object.keys(E).filter(k=>['batteryCompare','seriesVoltage','parallelVoltage','compareBulb','useRheostat','pencilDimmer'].includes(k)).length}));
  ok('4.3 目录归位：125 个已做、0 条待补，16 章四节 gap 清空，证据分级按四级写清',
    t.keys===6&&/125 个实验/.test(t.badge)&&/还没做 0 条/.test(t.stats)
    &&/e:\['c5','batteryCompare'\],gap:\[\]/.test(dir)
    &&/e:\['seriesVoltage','parallelVoltage'\],gap:\[\]/.test(dir)
    &&/e:\['c9','compareBulb'\],gap:\[\]/.test(dir)
    &&/e:\['useRheostat','pencilDimmer'\],gap:\[\]/.test(dir)
    &&/第 79–84 个已做实验/.test(t.footer)
    &&/ohms-law/.test(t.footer)&&/16.4 想想做做图 16.4-1/.test(t.footer),
    JSON.stringify({badge:t.badge,stats:t.stats.slice(0,110)}));
  await go(p,'parallelVoltage');
  await p.setViewportSize({width:390,height:844});await p.waitForTimeout(240);
  const mob=await p.evaluate(()=>({board:document.querySelector('#tbBoard').getBoundingClientRect().width,
    nan:/NaN|undefined/.test(document.querySelector('#tbBoard').innerHTML)}));
  ok('4.4 手机端画面不炸、不出现 NaN／undefined',mob.board>0&&!mob.nan,JSON.stringify(mob));
  /* 六课 × 每一个教材步骤都按放大复核量一遍：状态行不许冒 undefined、卡片不许溢字、文字不许互相压。 */
  const visual=[];
  for(const k of KEYS){
    for(const st of Object.keys(CE.F95_STEPS[k])){
      await go(p,k);
      await p.click('[data-tb94-step="'+st+'"]');await p.waitForTimeout(70);
      const r=await p.evaluate(()=>{
        const board=document.querySelector('#tbBoard'),outer=board.getBoundingClientRect();
        const cards=[...board.querySelectorAll('[data-e94-card]')];
        const ts=[...board.querySelectorAll('text')].map(t=>({s:t.textContent,r:t.getBoundingClientRect()}));
        const spill=[];
        cards.forEach(c=>{const q=c.getBoundingClientRect();ts.forEach(t=>{
          if(t.r.width&&t.r.left>q.left+2&&t.r.right<q.right+2&&t.r.top>=q.top+25&&t.r.top<=q.bottom+2
            &&t.r.bottom>q.bottom-1)spill.push(t.s);});});
        const ov=[];
        for(let i=0;i<ts.length;i++)for(let j=i+1;j<ts.length;j++){
          const x=ts[i].r,y=ts[j].r;
          const w=Math.min(x.right,y.right)-Math.max(x.left,y.left);
          const h=Math.min(x.bottom,y.bottom)-Math.max(x.top,y.top);
          if(w>3&&h>4&&(w*h)/Math.min(x.width*x.height,y.width*y.height)>0.18)ov.push(ts[i].s+' / '+ts[j].s);
        }
        return {out:ts.filter(t=>t.r.left<outer.left-1||t.r.right>outer.right+1||t.r.top<outer.top-1||t.r.bottom>outer.bottom+1).map(t=>t.s),
          undef:ts.filter(t=>/undefined|NaN/.test(t.s)).map(t=>t.s),
          status:document.querySelector('#tbStatus').textContent,spill,ov};
      });
      if(r.out.length||r.undef.length||r.spill.length||r.ov.length||/undefined|NaN/.test(r.status))
        visual.push(k+'/'+st+':'+JSON.stringify(r).slice(0,300));
    }
  }
  ok('4.5 六课全部教材步骤放大复核：0 处越框／undefined／卡片溢字／文字互相压住',
    visual.length===0,visual.slice(0,4).join(' | '));
  ok('4.6 全轮 0 页面错误 / 0 控制台错误',pageErrs===0,'pageErrs='+pageErrs);
  await b.close();
  console.log('\n结果：'+(fail?'FAIL ':'ALL PASS  ')+pass+' PASS / '+fail+' FAIL');
  if(fail)process.exitCode=1;
})();
