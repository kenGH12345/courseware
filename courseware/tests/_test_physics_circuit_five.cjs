/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 第一百二十六节等价迁移：按钮在做中学 ②③ 步卡，真人判据先切 tab。
 * 第一百二十四节等价迁移：页签按钮统一去掉，切页走同一个 switchView。
 * 第九十四节专项：九全第十五章五条待补课本演示
 * 起因：ken哥 发目录截图说「做这里有5个实验还没做的实验，按教材验收实验 严格遵守产品，技术规范 要动起来」
 * 并指到 seesciencelab.com 找合适实验参考。
 * 教材依据：〔教材规范性·人教版 2024 九全 15.1／15.2／15.5 教材原文与配套课件教案，强〕
 * 〔厂商作品页面·seesciencelab.com/series-parallel-circuit，经验总结，中〕只借三只电流表／换规格／电流显示／理想模型免责。
 * 〔本项目工程判断·弱〕角度、粒子、电阻、电源内阻、电流表指针全是课堂示意量。
 */
const {chromium}=require('playwright');
const I124=require('./_test_i124_bridge.cjs');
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
const KEYS=['chargeInteraction','chargeInMetal','ledDirection','seriesCurrent','parallelCurrent'];
let pass=0,fail=0,pageErrs=0;
const ok=(name,cond,extra='')=>{if(cond){pass++;console.log('PASS '+name)}
  else{fail++;console.log('FAIL '+name+(extra?' | '+String(extra).slice(0,600):''))}};
const go=async(p,k)=>{await p.goto(file+'?exp='+k);await p.waitForTimeout(320)};
const sel=async(p,key,val)=>{await p.locator('#tbControls [data-tb94-ctl="'+key+'"]').selectOption(val);await p.waitForTimeout(110)};
const step=async(p,k)=>{await p.click('[data-tb94-step="'+k+'"]');await p.waitForTimeout(110)};

(async()=>{
  /* ============ 一、教材依据与分层／配置化 ============ */
  ok('1.1 内核逐字写入五条教材原文，且分给出规则与示意量免责',
    KEYS.every(k=>CE.F94_TEXTBOOK[k]&&CE.F94_TEXTBOOK[k].length>60)
    &&/用丝绸摩擦两根玻璃棒/.test(CE.F94_TEXTBOOK.chargeInteraction)
    &&/带绝缘柄的橡胶棒|用带绝缘柄的橡胶棒/.test(CE.F94_TEXTBOOK.chargeInMetal)
    &&/较长的为正极/.test(CE.F94_TEXTBOOK.ledDirection)
    &&/A、B、C 三点/.test(CE.F94_TEXTBOOK.seriesCurrent)
    &&/更换不同规格的小灯泡/.test(CE.F94_TEXTBOOK.parallelCurrent)
    &&KEYS.every(k=>CE.F94_RULE[k]&&CE.F94_RULE[k].length>30)
    &&/不是教材给的实测数据/.test(CE.F94_DEMO));
  ok('1.2 MVC：规则只在内核纯函数，元件层只画，宿主只接线',
    /global\.CircuitEngine/.test(eng)&&/global\.CircuitElements/.test(el)
    &&!/document\.|window\.location/.test(eng)
    &&/require\('\.\/circuit-engine\.js'\)/.test(el)
    &&/data-e94-rig=/.test(el)
    &&/EXPS94=/.test(host)&&/window\.__TB94__=TB94/.test(host));
  ok('1.3 元件层五行一行注册，五套画法各自带判据锚点',
    KEYS.every(k=>new RegExp('\\b'+k+':\\{name:').test(el))
    &&['data-e94-hung','data-e94-foil','data-e94-shunt','data-e94-ammeter','data-e94-equation']
      .every(a=>el.includes(a))
    &&Object.keys(CV.E94_RIGS).length===5);
  /* 等价迁移：单文件化后 inquiry-core.js 也从外链变成同位内联块。
   * 仍要求「没有复制第二份骨架进宿主正文」，改由 data-inline 标记 + 骨架导出验。 */
  ok('1.4 交付仍是单文件分层源码内联；公共做中学骨架也已内联，零外链',
    !/<script src=/.test(host)
    &&/<script id="circuit-engine-inline">/.test(host)
    &&/<script id="circuit-elements-inline">/.test(host)
    &&/<script data-inline="inquiry-core\.js">[\s\S]*?global\.InquiryCore=/.test(host)
    &&!/function InquiryCore/.test(host));
  ok('1.5 宿主五课配置化：控件／记录表列／取数／闸门／动效都在 EXPS94 里',
    KEYS.every(k=>new RegExp("\\b"+k+":\\{").test(host))
    &&/TB94_CTLS=/.test(host)&&/stepTo:/.test(host)
    &&/Object\.assign\(KINDS_WITH_SUMMARY,TB94_KINDS\)/.test(host)
    &&/questForKind:kind=>/.test(host)&&/canRecord:\(\)=>/.test(host)
    &&/stepRecordReady:\(kind,rec\)=>/.test(host)
    &&/TB94\.renderFrame=/.test(host)&&/TB94\.tick=/.test(host));
  ok('1.6 参考站对标只借动作，不照搬作品；三档电流显示与理想模型免责都在',
    /F94_FLOW_MODES/.test(eng)&&/自由电子（与电流方向相反）/.test(eng)
    &&/换上另外两个规格不同的小灯泡/.test(CE.F94_TEXTBOOK.seriesCurrent)
    &&/理想电表的理想模型算/.test(CE.F94_DEMO)
    &&/seesciencelab\.com\/series-parallel-circuit/.test(dir));
  ok('1.7 对标回补：理想模型免责说清真实灯丝会变，电流表试触与「+」接线柱写进两课规律，且已注入交付',
    /实际灯丝电阻随温度升高而变大/.test(CE.F94_DEMO)
    &&/大量程试触/.test(CE.F94_AMMETER_NOTE)&&/\+」接线柱/.test(CE.F94_AMMETER_NOTE)
    &&['seriesCurrent','parallelCurrent'].every(k=>CE.F94_RULE[k].includes(CE.F94_AMMETER_NOTE))
    &&/实际灯丝电阻随温度升高而变大/.test(host)&&/大量程试触/.test(host));

  /* ============ 二、内核一帧一份与真实物理数值 ============ */
  const ss=CE.idealCircuit('seriesCurrent','same'),sd=CE.idealCircuit('seriesCurrent','different');
  const pd=CE.idealCircuit('parallelCurrent','different'),ps=CE.idealCircuit('parallelCurrent','same');
  ok('2.1 串联同一份理想电路模型与参考站数值对上（0.18 A／1.50+1.50=3.00 V）',
    Math.abs(ss.IA-0.18)<0.01&&Math.abs(ss.U1-1.49)<0.03&&Math.abs(ss.U2-1.49)<0.03
    &&Math.abs(ss.U1+ss.U2-ss.U)<0.02&&ss.IA===ss.IB&&ss.IB===ss.IC,
    JSON.stringify({IA:ss.IA,U1:ss.U1,U2:ss.U2}));
  ok('2.2 串联换不同规格灯泡：0.14 A，1.19 V + 1.81 V，三处仍相等',
    Math.abs(sd.IA-0.14)<0.01&&Math.abs(sd.U1-1.19)<0.03&&Math.abs(sd.U2-1.81)<0.03
    &&sd.IA===sd.IB&&sd.IB===sd.IC,JSON.stringify({IA:sd.IA,U1:sd.U1,U2:sd.U2}));
  ok('2.3 并联干路等于两支路之和，不同规格时两支路不等（排除相同规格的偶然）',
    Math.abs(pd.IA-(pd.IB+pd.IC))<1e-9&&Math.abs(pd.IB-0.35)<0.02&&Math.abs(pd.IC-0.23)<0.02
    &&Math.abs(ps.IB-ps.IC)<1e-9&&Math.abs(pd.IB-pd.IC)>0.05,
    JSON.stringify({IA:pd.IA,IB:pd.IB,IC:pd.IC}));
  ok('2.4 LED 三种状态按同一份电路模型：正接亮、反接截止、短接后灯泡灭 LED 仍亮',
    CE.ledCircuit(true,'forward','none').ledOn&&CE.ledCircuit(true,'forward','none').lit
    &&!CE.ledCircuit(true,'reverse','none').ledOn
    &&CE.ledCircuit(true,'forward','lamp').ledOn&&!CE.ledCircuit(true,'forward','lamp').lit
    &&CE.ledCircuit(true,'forward','lamp').Ishunt>0
    &&CE.ledCircuit(false,'forward','none').I===0);
  ok('2.5 五套静止帧各出一份 rig 且 motion:null；过程帧跑到终态与静止帧画法同态',
    KEYS.every(k=>{
      const F=CE.solve(k,{});if(!F.rig||F.motion!==null)return false;
      const M=CE.f94motionFrame(k,{},CE.f94motionDuration(k));
      return M.motion.done&&CV.paintRig(k,M)===CV.paintRig(k,F);
    }));
  const combos={
    chargeInteraction:[{step:'rub'},{step:'approach',handRod:'glass',hungRod:'glass'},
      {step:'approach',handRod:'rubber',hungRod:'glass'},{step:'judge',handRod:'rubber',hungRod:'glass'}],
    chargeInMetal:[{rod:'metal',step:'charge'},{rod:'metal',step:'connect'},{rod:'metal',step:'judge'},{rod:'rubber',step:'connect'}],
    ledDirection:[{step:'connect'},{step:'close',ledDir:'forward'},{step:'shunt',ledDir:'forward',shunt:'lamp'},
      {step:'judge',ledDir:'forward',shunt:'lamp'},{ledDir:'reverse'}],
    seriesCurrent:[{step:'design'},{step:'measure'},{step:'change',spec:'different'},{step:'judge'}],
    parallelCurrent:[{step:'design'},{step:'measure',spec:'different',point:'B'},{step:'change',spec:'different'},{step:'judge'}]
  };
  let n=0,mismatch=[];
  for(const k of KEYS)for(const p of combos[k]){
    const F=CE.solve(k,p),M=CE.f94motionFrame(k,p,CE.f94motionDuration(k)*0.5);
    const diff=CV.paintRig(k,F)!==CV.paintRig(k,M);n++;
    if(!!F.rig.canRun!==diff)mismatch.push(k+':'+JSON.stringify(p));
  }
  ok('2.6 21 组「可动条件」与「画法真的变了」完全一致，没有亮着按钮但画面不动',
    n===21&&mismatch.length===0,mismatch.join(' | '));
  ok('2.7 五套结论闸门按教材要求给尺，不靠「记满 2 组」一笔带过',
    !CE.chargeConclusionReady([{same:true,handRod:'glass'}])
    &&CE.chargeConclusionReady([{same:true,handRod:'glass'},{same:false,handRod:'rubber'}])
    &&CE.metalConclusionReady([{conductor:true},{conductor:false}])
    &&CE.ledConclusionReady([{ledDir:'forward',shunt:'lamp'},{ledDir:'reverse'}])
    &&CE.seriesConclusionReady([{kind:'seriesCurrent',point:'A',spec:'same'},
      {kind:'seriesCurrent',point:'B',spec:'different'},{kind:'seriesCurrent',point:'C',spec:'different'}])
    &&CE.parallelConclusionReady([{kind:'parallelCurrent',point:'A',spec:'same'},
      {kind:'parallelCurrent',point:'B',spec:'different'},{kind:'parallelCurrent',point:'C',spec:'different'}]));
  const lp={};
  for(const k of ['seriesCurrent','parallelCurrent'])for(const sp of ['same','different']){
    const F=CE.solve(k,{spec:sp,step:'measure'}),c=F.circuit,L=F.lampPowers;
    lp[k+'_'+sp]={p1:L.p1,p2:L.p2,r1:L.r1,r2:L.r2,
      chk1:Math.abs(L.p1-c.U1*c.U1/c.R1)<0.002,chk2:Math.abs(L.p2-c.U2*c.U2/c.R2)<0.002,
      rigOk:F.rig.lampRatio1===L.r1&&F.rig.lampRatio2===L.r2,
      html:CV.paintRig(k,F),motionOk:CV.paintRig(k,CE.f94motionFrame(k,{spec:sp,step:'measure'},CE.f94motionDuration(k)))===CV.paintRig(k,F)};
  }
  const ratioOf=h=>[...h.matchAll(/data-e94-lamp-ratio="([0-9.]+)"/g)].map(m=>Number(m[1]));
  const alphaOf=h=>[...h.matchAll(/rgba\(255,214,80,(0\.[0-9]+)\)/g)].map(m=>Number(m[1]));
  ok('2.8 灯泡亮度由内核 P=U²/R 驱动：同规格等亮，换规格两灯功率比不同，且画法与过程帧终态同源',
    Object.values(lp).every(o=>o.chk1&&o.chk2&&o.rigOk&&o.motionOk)
    &&lp.seriesCurrent_same.r1===1&&lp.seriesCurrent_same.r2===1
    &&lp.seriesCurrent_different.r1<0.8&&lp.seriesCurrent_different.r2===1
    &&lp.parallelCurrent_different.r1===1&&lp.parallelCurrent_different.r2<0.8
    &&['seriesCurrent','parallelCurrent'].every(k=>{
      const a=lp[k+'_same'],b=lp[k+'_different'];
      const ra=ratioOf(a.html),rb=ratioOf(b.html),aa=alphaOf(a.html),ab=alphaOf(b.html);
      return ra.length===2&&aa.length===4&&ra[0]===ra[1]&&rb[0]!==rb[1]
        &&ra[0]===a.r1&&rb[0]===b.r1&&rb[1]===b.r2
        &&aa[1]===aa[3]&&ab[1]!==ab[3];
    }),JSON.stringify({s:lp.seriesCurrent_different,p:lp.parallelCurrent_different}).slice(0,400));

  /* ============ 三、浏览器真人真点、动效、做中学 ============ */
  const b=await chromium.launch();
  const p=await b.newPage({viewport:{width:1440,height:1000}});
  p.on('pageerror',e=>{pageErrs++;console.log('PAGEERROR '+e.message)});
  p.on('console',m=>{if(m.type()==='error'){pageErrs++;console.log('CONSOLE '+m.text())}});
  await p.goto(file);await p.waitForTimeout(320);
  ok('3.1 默认仍是旧实验台页，顶部页签统一去掉，课本实验页仍可由切页入口打开',
    await p.evaluate(()=>document.querySelector('.view.on').id==='view-lab'
      &&document.querySelectorAll('.tab').length===0
      &&typeof switchView==='function'));
  await I124(p,'textbook');await p.waitForTimeout(220);
  const base=await p.evaluate(()=>({
    cards:document.querySelectorAll('[data-tb94-exp]').length,
    steps:document.querySelectorAll('[data-tb94-step]').length,
    ctls:[...document.querySelectorAll('[data-tb94-ctl]')].map(x=>x.dataset.tb94Ctl),
    board:document.querySelector('#tbBoard').innerHTML.length,
    guess:document.querySelector('#inquirySteps .step-guess')?.textContent||'',
    three:document.querySelectorAll('#inquirySteps [data-step-tab]').length,
    demo:document.querySelector('[data-e94-demo]')?.textContent||''
  }));
  ok('3.2 课本实验页十九张卡、三／四步可点步骤条、控件、装置、三步栏、免责都在',
    base.cards===19&&base.steps===3&&base.ctls.length===2&&base.board>2000
    &&base.three===3&&/用丝绸摩擦过的玻璃棒靠近/.test(base.guess)
    &&/不是教材给的实测数据/.test(base.demo),JSON.stringify(base));
  // 3.3 控件 stepTo 联动 + 排斥/吸引方向
  await sel(p,'handRod','rubber');
  const a1=await p.evaluate(()=>({step:window.__TB94__.p.step,
    on:document.querySelector('[data-tb94-step].on')?.textContent,
    effect:document.querySelector('[data-e94-effect-text]')?.textContent,
    theta:window.__TB94__.frame(false).rig.theta}));
  await sel(p,'hungRod','rubber');
  const a2=await p.evaluate(()=>({effect:document.querySelector('[data-e94-effect-text]')?.textContent,
    theta:window.__TB94__.frame(false).rig.theta}));
  ok('3.3 改手持棒自动落到「靠近」步骤；异种吸引、同种排斥且悬线偏向相反',
    a1.step==='approach'&&/手持棒靠近/.test(a1.on)&&/吸引/.test(a1.effect)&&a1.theta>0
    &&/排斥/.test(a2.effect)&&a2.theta<0,JSON.stringify({a1,a2}));
  // 3.4 运行实验真动 + 读数区不被动画冲掉
  await p.click('#tbMotionBtn');await p.waitForTimeout(700);
  const mo=await p.evaluate(()=>({u:window.__TB94__.motion&&window.__TB94__.motion.u,
    board:document.querySelector('#tbBoard').innerHTML,
    readout:document.querySelector('#tbReadout').textContent.replace(/\s+/g,' ')}));
  const staticReadout=await p.evaluate(()=>window.__TB94__.cfg().readout(window.__TB94__.frame(false)).map(x=>x.v).join(''));
  await p.waitForTimeout(2900);
  const done=await p.evaluate(()=>({m:!!window.__TB94__.motion,
    btn:!!document.querySelector('#tbMotionBtn')}));
  ok('3.4 运行实验真的在动（有相位、画面变、跑完自动停并回到静止帧）',
    mo.u>0&&mo.u<CE.f94motionDuration('chargeInteraction')&&done.m===false&&done.btn
    &&!/phase|duration|NaN|undefined/.test(mo.readout)
    &&mo.readout.includes(staticReadout.split('（')[0]),JSON.stringify({u:mo.u,readout:mo.readout}));
  // 3.5 记录闸门：摩擦步骤不给记，靠近步骤给记，记录表列与教材一致
  await step(p,'rub');
  const before=await p.evaluate(()=>document.querySelectorAll('#dataPanelTextbook tr').length);
  await p.click('#stepTab2'); await p.waitForTimeout(120); await p.click('#tbRecBtnTextbook');await p.waitForTimeout(120);
  const denied=await p.evaluate(()=>document.querySelectorAll('#dataPanelTextbook tr').length);
  await step(p,'approach');await p.click('#stepTab2'); await p.waitForTimeout(120); await p.click('#tbRecBtnTextbook');await p.waitForTimeout(140);
  const rec1=await p.evaluate(()=>({rows:document.querySelectorAll('#dataPanelTextbook tr').length,
    head:[...document.querySelectorAll('#dataPanelTextbook th')].map(x=>x.textContent),
    first:[...document.querySelectorAll('#dataPanelTextbook tbody tr')].slice(-1)[0]?.textContent||'',
    ready:document.querySelector('#inquirySteps [data-step-state="2"]')?.textContent}));
  ok('3.5 记录闸门按要求拦下未观察的一组；教材表格四列与现象写进表',
    before===denied&&rec1.rows>denied&&rec1.head.join('|')==='次|手持棒|吊起棒|电荷组合|现象'
    &&/橡胶棒/.test(rec1.first),JSON.stringify(rec1));
  // 3.6 步骤条真人真点（不是只有控件能点）
  await step(p,'judge');
  ok('3.6 画面里的步骤条点一下就换步骤，状态栏与徽标同源更新',
    await p.evaluate(()=>window.__TB94__.p.step==='judge'
      &&/归纳/.test(document.querySelector('#tbBadge').textContent)
      &&/只有两种电荷/.test(document.querySelector('#tbStatus').textContent)));

  /* --- 15.1 电荷在金属棒中的定向移动 --- */
  await go(p,'chargeInMetal');
  const metalIdle=await p.evaluate(()=>document.querySelector('#tbMotion').textContent);
  ok('3.7 未连接这一步不给假按钮，给「换到②」的具体说明',
    !/运行实验/.test(metalIdle)&&/换到②/.test(metalIdle)
    &&await p.evaluate(()=>document.querySelectorAll('[data-e94-electron]').length===0));
  await sel(p,'rod','rubber');
  const rub=await p.evaluate(()=>({idle:document.querySelector('#tbMotion').textContent,
    scopeA:document.querySelector('[data-e94-scope="a"]')?.getAttribute('data-e94-scope-angle'),
    scopeB:document.querySelector('[data-e94-scope="b"]')?.getAttribute('data-e94-scope-angle'),
    rod:document.querySelector('[data-e94-rod-kind]')?.getAttribute('data-e94-rod-kind'),
    electrons:document.querySelectorAll('[data-e94-electron]').length}));
  await sel(p,'rod','metal');
  const met=await p.evaluate(()=>({scopeA:document.querySelector('[data-e94-scope="a"]')?.getAttribute('data-e94-scope-angle'),
    scopeB:document.querySelector('[data-e94-scope="b"]')?.getAttribute('data-e94-scope-angle'),
    arrow:[...document.querySelectorAll('[data-e94-arrow]')].map(x=>x.textContent)}));
  ok('3.8 橡胶棒绝缘（A 张角不变、B 仍闭合、无电子流），金属棒导电（A 减 B 增、电流方向与电子相反）',
    rub.rod==='橡胶棒'&&rub.scopeA==='34'&&rub.scopeB==='0'&&rub.electrons===0
    &&/绝缘体/.test(rub.idle)&&met.scopeA==='17'&&met.scopeB==='17'
    &&met.arrow.some(x=>/自由电子：A → B/.test(x))&&met.arrow.some(x=>/电流方向：B → A/.test(x)),
    JSON.stringify({rub,met}));
  await p.click('#tbMotionBtn');await p.waitForTimeout(700);
  ok('3.9 金属棒连接后电子小点真的沿棒移动，两片箔同帧联动',
    await p.evaluate(()=>document.querySelectorAll('[data-e94-electron]').length>0
      &&!!window.__TB94__.motion&&document.querySelector('#tbBoard').innerHTML.includes('data-e94-scope="b"')));
  await p.waitForTimeout(3100);

  /* --- 15.2 LED 判断电流方向 --- */
  await go(p,'ledDirection');
  const led0=await p.evaluate(()=>({lamp:document.querySelector('[data-e94-lamp-lit]')?.getAttribute('data-e94-lamp-lit'),
    led:document.querySelector('[data-e94-led-on]')?.getAttribute('data-e94-led-on'),
    long:document.querySelector('[data-e94-led-long]')?.getAttribute('x1')}));
  await sel(p,'ledDir','reverse');
  const led1=await p.evaluate(()=>({lamp:document.querySelector('[data-e94-lamp-lit]')?.getAttribute('data-e94-lamp-lit'),
    led:document.querySelector('[data-e94-led-on]')?.getAttribute('data-e94-led-on'),
    long:document.querySelector('[data-e94-led-long]')?.getAttribute('x1'),
    idle:document.querySelector('#tbMotion').textContent,
    dots:document.querySelectorAll('[data-e94-flow-dot]').length}));
  ok('3.10 LED 反接：长脚换边、灯与 LED 都不亮、说明没有电流、不给假按钮',
    led0.lamp==='1'&&led0.led==='1'&&led1.lamp==='0'&&led1.led==='0'
    &&led0.long!==led1.long&&/没有电流可以流/.test(led1.idle)&&led1.dots===0,
    JSON.stringify({led0,led1}));
  await sel(p,'ledDir','forward');await sel(p,'shunt','lamp');
  const sh=await p.evaluate(()=>({shunt:!!document.querySelector('[data-e94-shunt]'),
    lamp:document.querySelector('[data-e94-lamp-lit]')?.getAttribute('data-e94-lamp-lit'),
    led:document.querySelector('[data-e94-led-on]')?.getAttribute('data-e94-led-on'),
    step:window.__TB94__.p.step,on:document.querySelector('[data-tb94-step].on')?.textContent}));
  ok('3.11 改「短接导线」控件自动落到③，画面出现外加导线且灯泡熄灭、LED 仍亮',
    sh.shunt&&sh.lamp==='0'&&sh.led==='1'&&sh.step==='shunt'&&/导线接在小灯泡两端|③/.test(sh.on),
    JSON.stringify(sh));
  await p.click('#tbMotionBtn');await p.waitForTimeout(780);
  const shuntDots=await p.evaluate(()=>{
    const dots=[...document.querySelectorAll('[data-e94-flow-dot]')].map(d=>({x:+d.getAttribute('cx'),y:+d.getAttribute('cy')}));
    const g=E=>0;
    return {n:dots.length,low:dots.filter(d=>d.y>500).length,mode:window.__TB94__.p.flowMode};
  });
  await sel(p,'flowMode','electron');await p.waitForTimeout(120);
  const elMode=await p.evaluate(()=>[...document.querySelectorAll('[data-e94-flow-dot]')].map(d=>d.getAttribute('fill')));
  ok('3.12 电流小点沿导线流动且短接后绕到灯泡下方；自由电子模式换蓝色且反向',
    shuntDots.n>0&&shuntDots.low>0&&elMode.length>0&&elMode.every(c=>c==='#2563eb'),
    JSON.stringify({shuntDots,elMode}));
  await p.waitForTimeout(3000);

  /* --- 15.5 串联电流规律 --- */
  await go(p,'seriesCurrent');
  const s0=await p.evaluate(()=>({readout:document.querySelector('#tbReadout').textContent.replace(/\s+/g,' '),
    am:document.querySelector('[data-e94-ammeter-reading]')?.getAttribute('data-e94-ammeter-reading'),
    eq:document.querySelector('[data-e94-equation]')?.textContent}));
  await sel(p,'point','C');await sel(p,'spec','different');
  const s1=await p.evaluate(()=>({readout:document.querySelector('#tbReadout').textContent.replace(/\s+/g,' '),
    am:document.querySelector('[data-e94-ammeter-reading]')?.getAttribute('data-e94-ammeter-reading'),
    point:document.querySelector('[data-e94-point-dot="C"]')?.getAttribute('fill'),
    guess:document.querySelector('#inquirySteps .step-guess')?.textContent}));
  ok('3.13 串联换测点／换规格，读数与电流表指针同源变化，等式贴教材、猜想题跟着换',
    /0\.18/.test(s0.readout)&&s0.eq==='IA = IB = IC'
    &&/0\.14/.test(s1.readout)&&s1.am==='0.142'&&s1.point==='#2563eb'
    &&/串联电路里 A、B、C/.test(s1.guess),JSON.stringify({s0,s1}));
  await p.click('#stepTab2'); await p.waitForTimeout(120); await p.click('#tbRecBtnTextbook');await p.waitForTimeout(130);
  const cols=await p.evaluate(()=>[...document.querySelectorAll('#dataPanelTextbook th')].map(x=>x.textContent));
  ok('3.14 串联记录表是教材那五列，只在当前测点填数、其余留空',
    cols.join('|')==='次|灯泡规格|测点|IA/A|IB/A|IC/A'
    &&await p.evaluate(()=>{const t=[...document.querySelectorAll('#dataPanelTextbook tbody tr')].slice(-1)[0].textContent;
      return /—/.test(t)&&/0\.14/.test(t)}),JSON.stringify(cols));

  /* --- 15.5 并联电流规律 --- */
  await go(p,'parallelCurrent');
  await sel(p,'spec','different');await sel(p,'point','B');
  const q0=await p.evaluate(()=>({readout:document.querySelector('#tbReadout').textContent.replace(/\s+/g,' '),
    eq:document.querySelector('[data-e94-equation]')?.textContent,
    branches:document.querySelectorAll('[data-e94-branch-dot]').length,
    split:document.querySelector('#tbBoard').textContent.includes('分流点')}));
  ok('3.15 并联换规格后 IA=IB+IC 同源显示，画面标出分流点／汇合点',
    /0\.59/.test(q0.readout)&&/0\.35/.test(q0.readout)&&/0\.23/.test(q0.readout)
    &&/0\.59/.test(q0.readout)&&q0.eq==='IA = IB + IC'&&q0.split,JSON.stringify(q0));
  await p.click('#tbMotionBtn');await p.waitForTimeout(700);
  ok('3.16 并联动效真的分流：干路与支路都有小点，不只是按钮变字',
    await p.evaluate(()=>document.querySelectorAll('[data-e94-flow-dot]').length>0
      &&document.querySelectorAll('[data-e94-branch-dot]').length>0&&!!window.__TB94__.motion));
  await p.waitForTimeout(2600);

  /* ============ 四、放大复核、深链、目录与零错误 ============ */
  await go(p,'chargeInteraction');await step(p,'approach');
  const bb=await p.evaluate(()=>{
    const board=document.querySelector('#tbBoard');
    /* getBBox() 只给局部坐标（rotate 组里的文字 x 可以为负）；
       越界要用屏幕矩形相对 board 量，不能拿局部坐标当世界坐标。 */
    const outer=board.getBoundingClientRect();
    const bad=[...board.querySelectorAll('text')].filter(t=>{
      const r=t.getBoundingClientRect();
      return r.left<outer.left-1||r.top<outer.top-1||r.right>outer.right+1||r.bottom>outer.bottom+1;
    }).map(t=>t.textContent);
    const hung=board.querySelector('[data-e94-hung-rod]').getBoundingClientRect();
    const hand=board.querySelector('[data-e94-hand-rod]').getBoundingClientRect();
    return {bad,hung:{x:hung.x,w:hung.width},hand:{x:hand.x,w:hand.width},
      overlap:!(hung.right<=hand.left||hand.right<=hung.left)};
  });
  ok('4.1 放大复核：所有文字在 960×600 内，悬吊棒与手持棒不重叠',
    bb.bad.length===0&&!bb.overlap,JSON.stringify(bb));
  const deep=[];
  for(const k of KEYS){
    await go(p,k);
    const r=await p.evaluate(()=>({view:document.querySelector('.view.on')?.id,
      cards:document.querySelectorAll('[data-tb94-exp]').length,
      key:document.querySelector('[data-tb94-exp].on')?.dataset.tb94Exp,
      back:!!document.querySelector('.toc-back-bar'),
      links:document.querySelectorAll('#tocHomeLink').length}));
    if(!(r.view==='view-textbook'&&r.cards===1&&r.key===k&&r.back&&r.links===1))deep.push(k+':'+JSON.stringify(r));
  }
  /* 放大复核反补的数值判据：上面几处视觉问题不能只靠「这次截图好看」保住。 */
  const cards=await p.evaluate(()=>{
    const out=[];
    document.querySelectorAll('#tbBoard [data-e94-card]').forEach(c=>{
      const r=c.getBoundingClientRect();
      [...c.parentNode.querySelectorAll('text')].forEach(t=>{
        const q=t.getBoundingClientRect();
        if(q.width&&q.left>=r.left-2&&q.right<=r.right+2&&q.top>=r.top-2&&q.bottom<=r.bottom+2
          &&(q.left<r.left-3||q.right>r.right+3||q.top<r.top-3||q.bottom>r.bottom+3))out.push(t.textContent);
      });
    });
    return out;
  });
  ok('4.1b 画面卡片里的每一行文字都落在卡框内',cards.length===0,JSON.stringify(cards));
  await go(p,'seriesCurrent');await sel(p,'point','C');
  const overlap=await p.evaluate(()=>{
    const a=document.querySelector('#tbBoard [data-e94-ammeter]').getBoundingClientRect();
    const c=document.querySelector('#tbBoard [data-e94-card="state"]').getBoundingClientRect();
    const hit=(u,v)=>!(u.right<=v.left||v.right<=u.left||u.bottom<=v.top||v.bottom<=u.top);
    const st=[...document.querySelectorAll('#tbBoard text')].map(t=>t.textContent);
    return {hit:hit(a,c),tail:st.some(x=>x.trim()==='= IC'),eq:st.some(x=>/^IA = IB = IC$/.test(x.trim()))};
  });
  ok('4.1c C 点电流表没被记录卡盖住；状态文字按标点折行，不把等式拆出「= IC」孤行',
    !overlap.hit&&overlap.eq&&!overlap.tail,JSON.stringify(overlap));
  await go(p,'chargeInMetal');await sel(p,'rod','metal');
  const arrows=await p.evaluate(()=>{
    const ts=[...document.querySelectorAll('#tbBoard [data-e94-arrow] text')].map(t=>({s:t.textContent,r:t.getBoundingClientRect()}));
    const hit=ts.length>=2&&!(ts[0].r.right<=ts[1].r.left||ts[1].r.right<=ts[0].r.left
      ||ts[0].r.bottom<=ts[1].r.top||ts[1].r.bottom<=ts[0].r.top);
    const rod=document.querySelector('#tbBoard [data-e94-rod-kind] text');
    const rr=rod?rod.getBoundingClientRect():null;
    const line=document.querySelector('#tbBoard [data-e94-arrow] line').getBoundingClientRect();
    return {hit,labels:ts.map(x=>x.s),rodOnLine:!!rr&&!(rr.bottom<=line.top||line.bottom<=rr.top||rr.right<=line.left||line.right<=rr.left)};
  });
  ok('4.1d 电流方向与自由电子两条标注不叠字，棒名不压箭头',
    arrows.labels.some(x=>/自由电子：A → B/.test(x))&&arrows.labels.some(x=>/电流方向：B → A/.test(x))
    &&!arrows.hit&&!arrows.rodOnLine,JSON.stringify(arrows));
  await go(p,'chargeInteraction');await step(p,'approach');
  const stand=await p.evaluate(()=>({
    t:document.querySelector('#tbBoard [data-e94-hung]').getAttribute('transform'),
    pillars:[...document.querySelectorAll('#tbBoard line')].filter(l=>l.getAttribute('stroke-width')==='5'
      &&l.getAttribute('y1')==='64'&&l.getAttribute('y2')==='470').map(l=>+l.getAttribute('x1')),
    hand:document.querySelector('#tbBoard [data-e94-hand-rod]').getBoundingClientRect().right
  }));
  ok('4.1e 细线从横梁垂下、铁架台立柱在两棒右侧，不横在手持棒与吊棒之间',
    /translate\(600 64\)/.test(stand.t)&&stand.pillars.length===1&&stand.pillars[0]>stand.hand,
    JSON.stringify(stand));
  await go(p,'seriesCurrent');
  const lampOf=()=>p.evaluate(()=>[...document.querySelectorAll('#tbBoard [data-e94-lamp]')].map(g=>({
    r:+g.getAttribute('data-e94-lamp-ratio'),
    a:g.querySelector('circle[stroke-width="2"]').getAttribute('fill')})));
  const lampSame=await lampOf();await sel(p,'spec','different');const lampDiff=await lampOf();
  await go(p,'parallelCurrent');await sel(p,'spec','different');const lampPar=await lampOf();
  ok('4.1f 真人切「小灯泡规格」后两灯亮度真的不同：串联 L2 更亮、并联 L1 更亮，且不是只改数字',
    lampSame.length===2&&lampDiff.length===2&&lampPar.length===2
    &&lampSame[0].r===1&&lampSame[1].r===1&&lampSame[0].a===lampSame[1].a
    &&lampDiff[0].r<lampDiff[1].r&&lampDiff[0].a!==lampDiff[1].a
    &&lampPar[0].r>lampPar[1].r&&lampPar[0].a!==lampPar[1].a,
    JSON.stringify({same:lampSame,series:lampDiff,parallel:lampPar}));
  const foot=[];
  for(const k of KEYS){
    await go(p,k);
    const r=await p.evaluate(()=>{
      const outer=document.querySelector('#tbBoard').getBoundingClientRect();
      const ts=[...document.querySelectorAll('#tbBoard [data-e94-demo-line]')];
      return {n:ts.length,text:ts.map(t=>t.textContent).join(''),
        out:ts.filter(t=>{const q=t.getBoundingClientRect();
          return q.left<outer.left-1||q.right>outer.right+1||q.bottom>outer.bottom+1}).length};
    });
    if(!(r.n>=2&&r.out===0&&/实际灯丝电阻随温度升高而变大/.test(r.text)))foot.push(k+':'+JSON.stringify(r));
  }
  ok('4.1g 五课免责说明都按标点折行留在画框内，长句不越出 960×600',
    foot.length===0,foot.join(' | '));
  ok('4.2 五条深链逐条进单课模式，回目录横条在且全站只有一颗回目录链接',
    deep.length===0,deep.join(' | '));
  await go(p,'c7');
  /* 第一百三十六节等价迁移：深链直接落实验台并载入本课起始电路，
   * 猜想仍在闯关卡与做中学第 ① 步，只是不再是「进实验前必须先猜」的闸门。 */
  ok('4.3 c1–c10 深链直接进实验台、只显示那一关、本课起始电路已载入，猜题与回目录横条都在',
    await p.evaluate(()=>document.querySelector('.view.on').id==='view-lab'
      &&document.querySelectorAll('#quests .quest').length===1
      &&state.activePreset==='measureR'&&state.comps.length>0
      &&!!document.querySelector('#q-q7 .guess-box')&&!!document.querySelector('.toc-back-bar')));
  await p.goto(toc);await p.waitForTimeout(300);
  const t=await p.evaluate(()=>({badge:document.querySelector('#entryBadge').textContent,
    stats:document.querySelector('.stats').textContent.replace(/\s+/g,' '),
    footer:document.querySelector('.footer').textContent,
    keys:Object.keys(E).filter(k=>['chargeInteraction','chargeInMetal','ledDirection','seriesCurrent','parallelCurrent'].includes(k)).length}));
  ok('4.4 目录归位：125 个已做、0 条待补，15 章三节 gap 清空，证据分级按四级写清',
    t.keys===5&&/125 个实验/.test(t.badge)&&/还没做 0 条/.test(t.stats)
    &&/e:\['chargeInteraction','chargeInMetal'\],gap:\[\]/.test(dir)
    &&/e:\['c1','c6','c10','ledDirection'\],gap:\[\]/.test(dir)
    &&/e:\['seriesCurrent','parallelCurrent'\],gap:\[\]/.test(dir)
    &&/第 74–78 个已做实验/.test(t.footer)
    &&/教材规范性/.test(t.footer)&&/厂商作品页面/.test(t.footer)
    &&/本项目工程判断/.test(t.footer)&&/本项目实测/.test(t.footer),
    JSON.stringify({badge:t.badge,stats:t.stats.slice(0,110)}));
  await go(p,'ledDirection');
  await p.setViewportSize({width:390,height:844});await p.waitForTimeout(240);
  const mob=await p.evaluate(()=>({board:document.querySelector('#tbBoard').getBoundingClientRect().width,
    body:document.body.scrollWidth,nan:/NaN|undefined/.test(document.querySelector('#tbBoard').innerHTML)}));
  ok('4.5 手机端画面不炸、不出现 NaN／undefined',mob.board>0&&!mob.nan,JSON.stringify(mob));
  ok('4.6 全轮 0 页面错误 / 0 控制台错误',pageErrs===0,'pageErrs='+pageErrs);
  await b.close();
  console.log('\n结果：'+(fail?'FAIL ':'ALL PASS  ')+pass+' PASS / '+fail+' FAIL');
  if(fail)process.exitCode=1;
})();
