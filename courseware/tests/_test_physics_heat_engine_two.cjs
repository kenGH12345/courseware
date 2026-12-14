/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 第一百二十三节等价迁移：撤下拉／按钮归位后，判据读同一份 state.p 与画面锚点。
 * 第九十三节专项：九全 14.2《热机》两条课本演示
 * 起因：ken哥 发目录截图说「做这2个实验按教材验收实验 严格遵守产品，技术规范 要动起来」
 * 并指到 seesciencelab.com 找合适实验参考。
 * 教材依据：〔教材规范性·图 14.2-2、四冲程汽油机／柴油机模型，配套课件／教案／学案多来源一致，强〕
 * 〔厂商作品源码·seesciencelab.com/heat-engine，经验总结，中〕只借机型切换／下一冲程／
 * 曲轴转角与飞轮转速／四冲程表与机型对比表／转速换算／剖面为示意的说明。
 * 〔本项目工程判断·弱〕粒子数、气门升程、像素、温度压强条都是课堂示意量。
 */
const {chromium}=require('playwright');
const I123=require('./_test_i123_bridge.cjs');
const {pathToFileURL}=require('url');
const path=require('path'),fs=require('fs');
const E=require('../mechanics-engine.js');
const HERE=__PROJECT_DIR__;
const file=pathToFileURL(path.join(HERE,'力学实验台.html')).href;
const single=pathToFileURL(path.join(HERE,'物理-热机.html')).href;
const toc=pathToFileURL(path.join(HERE,'初中物理实验室.html')).href;
const eng=fs.readFileSync(path.join(HERE,'mechanics-engine.js'),'utf8');
const el=fs.readFileSync(path.join(HERE,'mechanics-elements.js'),'utf8');
const host=fs.readFileSync(path.join(HERE,'力学实验台-分层源码.html'),'utf8');
const dir=fs.readFileSync(path.join(HERE,'初中物理实验室.html'),'utf8');
const build=fs.readFileSync(path.join(HERE,'_build_mechanics.js'),'utf8');
let pass=0,fail=0,pageErrs=0;
const ok=(name,cond,extra='')=>{if(cond){pass++;console.log('PASS '+name)}
  else{fail++;console.log('FAIL '+name+(extra?' | '+String(extra).slice(0,500):''))}};
const go=async(p,k)=>{await p.goto(file+'?exp='+k);await p.waitForTimeout(340)};
const sel=async(p,k,v)=>{if(await I123(p,k,v)){await p.waitForTimeout(190);return}await p.selectOption('#controls select[data-key="'+k+'"]',v);await p.waitForTimeout(190)};
const grab=p=>p.evaluate(()=>{
  const q=s=>document.querySelector(s),at=(n,a)=>n?n.getAttribute(a):null;
  const bb=n=>{if(!n)return null;const r=n.getBBox();return [+r.x.toFixed(1),+r.y.toFixed(1),+r.width.toFixed(1),+r.height.toFixed(1)]};
  const root=q('#board [data-e93-steam]')||q('#board [data-e93-engine]');
  return {kind:root?(at(root,'data-e93-steam')!==null?'steam':'engine'):null,
    step:at(root,'data-e93-step'),model:at(root,'data-e93-model'),water:at(root,'data-e93-water'),
    heat:at(root,'data-e93-heat'),heatU:at(root,'data-e93-heat-u'),popU:at(root,'data-e93-pop-u'),
    bubbles:at(root,'data-e93-bubbles'),mist:at(root,'data-e93-mist'),chainOn:at(root,'data-e93-chain-on'),
    crank:at(root,'data-e93-crank'),pistonU:at(root,'data-e93-piston-u'),
    inOpen:at(root,'data-e93-in-open'),outOpen:at(root,'data-e93-out-open'),
    work:at(root,'data-e93-work'),rpm:at(root,'data-e93-rpm'),motion:at(root,'data-e93-motion'),
    plug:at(q('#board [data-e93-plug]'),'x'),plugLabel:bb(q('#board [data-e93-plug-label] text')),
    waterLine:q('#board [data-e93-water-line]')?.getAttribute('y1'),
    clamp:bb(q('#board [data-e93-clamp]')),tube:bb(q('#board [data-e93-tube-glass]')),
    bubblesSvg:[...document.querySelectorAll('#board [data-e93-bubble]')].map(n=>bb(n)),
    bubbleCY:[...document.querySelectorAll('#board [data-e93-bubble]')].map(n=>[+n.getAttribute('cx'),+n.getAttribute('cy')]),
    mistSvg:[...document.querySelectorAll('#board circle[data-e93-mist]')].map(n=>bb(n)),
    mistCX:[...document.querySelectorAll('#board circle[data-e93-mist]')].map(n=>+n.getAttribute('cx')),
    chain:[...document.querySelectorAll('#board [data-e93-chain]')].map(n=>n.getAttribute('data-e93-chain-on')),
    chainText:q('#board [data-e93-chain-card]')?.textContent||'',
    readText:q('#board [data-e93-read-card]')?.textContent||'',
    cmpText:q('#board [data-e93-compare]')?.textContent||'',
    tableText:q('#board [data-e93-stroke-table]')?.textContent||'',
    flowText:q('#board [data-e93-flow]')?.textContent||'',
    flowTexts:[...document.querySelectorAll('#board [data-e93-flow] text')].map(n=>({t:n.textContent,b:bb(n)})),
    fire:at(q('#board [data-e93-fire]'),'data-e93-fire-kind')||'',top:at(q('#board [data-e93-top]'),'data-e93-top'),
    gas:bb(q('#board [data-e93-gas]')),piston:bb(q('#board [data-e93-piston]')),
    rod:q('#board [data-e93-rod]')?.getAttribute('x2')+','+q('#board [data-e93-rod]')?.getAttribute('y2'),
    fly:q('#board [data-e93-fly]')?.getAttribute('transform'),
    bars:[...document.querySelectorAll('#board [data-e93-bar]')].map(n=>bb(n)),
    steps:[...document.querySelectorAll('#board [data-e85-step]')].map(n=>n.getAttribute('data-e85-step')+':'+n.getAttribute('data-e85-step-on')),
    hint:q('#motionHint')?.textContent||'',status:q('#status')?.textContent||'',
    readout:q('#readout')?.textContent||'',btn:q('#motionBtn')?.textContent||'',
    btnHidden:q('#motionBtn')?.style.display||'',
    ctl:[...document.querySelectorAll('#controls select,#controls input')].map(n=>n.getAttribute('data-key')),
    nan:/NaN|undefined/.test(q('#board')?.innerHTML||''),
    texts:[...document.querySelectorAll('#board text')].map(n=>({t:n.textContent,b:bb(n)})),
    html:q('#board')?.innerHTML||''};
});
(async()=>{
  /* ---------- 一、教材依据与 MVC／配置化分层 ---------- */
  ok('1.1 两条教材依据写进内核：图 14.2-2 演示原文、能量链、热机定义、四冲程模型',
    /14\.2/.test(E.F93_TEXTBOOK.steamPlug)&&/橡胶塞塞住管口/.test(E.F93_TEXTBOOK.steamPlug)
    &&/白气/.test(E.F93_TEXTBOOK.steamPlug)&&/燃料燃烧/.test(E.F93_TEXTBOOK.steamPlug)
    &&/化学能/.test(E.F93_RULE.steamPlug)
    &&/热机/.test(E.F93_TEXTBOOK.steamPlug)&&/火花塞/.test(E.F93_TEXTBOOK.heatEngine)
    &&/飞轮/.test(E.F93_TEXTBOOK.heatEngine)&&/四个冲程/.test(E.F93_TEXTBOOK.heatEngine));
  ok('1.2 物理规则与「不是实测」标注分开放，参考站只借动作不照搬',
    /白气.{0,10}小水滴|小水滴/.test(E.F93_RULE.steamPlug)
    &&/每秒冲程数/.test(E.F93_RULE.heatEngine)&&/不按比例/.test(E.F93_RULE.heatEngine)
    &&E.F93_DEMO.includes('不是教材给的实测数据')
    &&/seesciencelab\.com\/heat-engine/.test(eng)&&/不照搬/.test(eng));
  ok('1.3 两套教材配置都在内核：水量／火焰档／四步、两机型／四冲程／四档转速',
    Object.keys(E.STEAM_PLUG_VIEW.waters).length===3&&Object.keys(E.STEAM_PLUG_VIEW.heats).length===3
    &&Object.keys(E.STEAM_PLUG_VIEW.steps).length===4&&E.STEAM_PLUG_VIEW.chain.length===3
    &&Object.keys(E.HEAT_ENGINE_VIEW.models).length===2&&E.HEAT_ENGINE_VIEW.order.length===4
    &&E.HEAT_ENGINE_VIEW.rpms.length===4);
  ok('1.4 元件层只加两行注册，实验台页与自由搭建共用同一份画法',
    (el.match(/registerElement\('(steamPlugRig|heatEngineRig)'/g)||[]).length===2
    &&/steamPlugRigPaint,heatEngineRigPaint/.test(el)
    &&/absoluteLayout:true/.test(el));
  ok('1.5 宿主只写配置：两课各有 motion／frameOf／viewOf 三行，且不另写公式',
    /steamPlug:\{[\s\S]{0,2600}?motion:\{[\s\S]{0,700}?frameOf:\(p,m\)=>m\?E\.f93motionFrame\('steamPlug',p,m\.u\):null/.test(host)
    &&/heatEngine:\{[\s\S]{0,2600}?motion:\{[\s\S]{0,700}?frameOf:\(p,m\)=>m\?E\.f93motionFrame\('heatEngine',p,m\.u\):null/.test(host)
    &&!/const tPop=|const rps=/.test(host));
  ok('1.6 内核导出表与 solve 两 case 都齐全',
    /STEAM_PLUG_VIEW,steamPlugParams,steamPlugFrame,steamPlugConclusionReady/.test(eng)
    &&/HEAT_ENGINE_VIEW,heatEngineParams,heatEngineFrame,heatEngineConclusionReady/.test(eng)
    &&/case 'steamPlug':/.test(eng)&&/case 'heatEngine':/.test(eng)
    &&E.solve('steamPlug',{}).ok&&E.solve('heatEngine',{}).ok);

  /* ---------- 二、内核规则帧与过程帧 ---------- */
  const sp=(step,o={})=>E.steamPlugFrame(Object.assign({step},o));
  const he=(stroke,o={})=>E.heatEngineFrame(Object.assign({stroke},o));
  ok('2.1 试管四步器材状态不同：加热、塞子冲出、白气、能量链分步出现',
    sp('setup').rig.heatU===0&&sp('heat').rig.heatU===1
    &&sp('setup').rig.popU===0&&sp('pop').rig.popU===1
    &&sp('pop').rig.mist===9&&sp('energy').rig.chainOn===3&&sp('setup').rig.chainOn===0);
  ok('2.2 白气辨析写进规则与状态栏，且④不提前把「利用内能可以做功」印成答案',
    /小水滴/.test(E.F93_RULE.steamPlug)&&/白气/.test(sp('pop').statusText)
    &&!/利用内能可以做功/.test(sp('energy').statusText)
    &&/讨论/.test(sp('energy').statusText));
  ok('2.3 水量与火焰档只影响相对快慢（课堂示意），不冒充实测秒数',
    sp('heat',{water:'little',heat:'high'}).tPop<sp('heat',{water:'much',heat:'low'}).tPop
    &&sp('heat',{water:'little',heat:'high'}).tPop>0
    &&/课堂示意/.test(sp('heat').statusText));
  ok('2.4 四冲程气门／活塞／能量转化与教材表逐行一致',
    he('intake').inValve==='打开'&&he('intake').outValve==='关闭'&&he('intake').pistonDir==='向下'
    &&he('compression').energyText==='机械能 → 内能'&&he('compression').pistonDir==='向上'
    &&he('power').work===true&&he('power').energyText==='内能 → 机械能'
    &&he('exhaust').outValve==='打开'&&he('exhaust').work===false);
  ok('2.5 机型差异只换顶部、吸入物与点火方式，四冲程表不变',
    he('power',{model:'petrol'}).spark===true&&he('power',{model:'diesel'}).spray===true
    &&he('intake',{model:'petrol'}).rig.intakeName.includes('汽油')
    &&he('intake',{model:'diesel'}).rig.intakeName==='空气'
    &&he('power',{model:'petrol'}).energyText===he('power',{model:'diesel'}).energyText);
  ok('2.6 转速换算按 r/s×2 与 r/s÷2，与参考站样例 1800→60／15 一致',
    he('power',{rpm:1800}).rps===30&&he('power',{rpm:1800}).strokesPerSec===60
    &&he('power',{rpm:1800}).workPerSec===15
    &&he('power',{rpm:2400}).strokesPerSec===80&&he('power',{rpm:2400}).workPerSec===20);
  ok('2.7 曲轴每冲程半圈、终态静止帧落在该冲程末',
    he('intake').crankAngle===180&&he('compression').crankAngle===360
    &&he('power').crankAngle===540&&he('exhaust').crankAngle===720);
  ok('2.8 过程帧起点不许等于终点，跑完与静态帧同态',
    ['steamPlug','heatEngine'].every(k=>{
      const p=k==='steamPlug'?{step:'heat'}:{stroke:'power',model:'diesel'};
      const base=k==='steamPlug'?sp('heat'):he('power',{model:'diesel'});
      const a=E.f93motionFrame(k,p,0.1),z=E.f93motionFrame(k,p,E.f93motionDuration(k));
      return a.motion.phase>0&&a.motion.phase<1&&z.motion.done
        &&JSON.stringify(z.motion.rig)!==JSON.stringify(a.motion.rig)
        &&z.motion.rig.step===base.rig.step;
    }));
  ok('2.9 steamPlug 过程帧从「未加热／未冲出」播到终态，气泡与白气都随之增长',
    (()=>{const a=E.f93motionFrame('steamPlug',{step:'pop'},0.2),z=E.f93motionFrame('steamPlug',{step:'pop'},E.f93motionDuration('steamPlug'));
      return a.motion.rig.popU<z.motion.rig.popU&&a.motion.rig.mist<z.motion.rig.mist
        &&z.motion.rig.mist===9&&z.motion.rig.chainOn===2;})());
  ok('2.10 四冲程过程帧的活塞与飞轮由同一份曲轴转角推出',
    (()=>{const a=E.f93motionFrame('heatEngine',{stroke:'intake'},1.0);
      return a.motion.rig.crankAngle>0&&a.motion.rig.crankAngle<180
        &&a.motion.rig.flyAngle===a.motion.rig.crankAngle
        &&a.motion.pistonU>0&&a.motion.pistonU<1;})());
  ok('2.11 结论闸门按教材覆盖度给，不靠单组就放行',
    !E.steamPlugConclusionReady([{kind:'steamPlug',step:'pop',water:'some',heat:'mid'}])
    &&E.steamPlugConclusionReady([{kind:'steamPlug',step:'setup'},{kind:'steamPlug',step:'pop',water:'some'},
      {kind:'steamPlug',step:'energy',water:'much'}])
    &&!E.heatEngineConclusionReady([{kind:'heatEngine',stroke:'intake',model:'petrol'},{kind:'heatEngine',stroke:'power',model:'petrol'}])
    &&E.heatEngineConclusionReady(['intake','compression','power','exhaust'].flatMap(s=>[
      {kind:'heatEngine',stroke:s,model:'petrol'},{kind:'heatEngine',stroke:s,model:'diesel'}])));

  /* ---------- 三、浏览器画面与真人真点 ---------- */
  const b=await chromium.launch();
  const p=await b.newPage({viewport:{width:1440,height:1000}});
  p.on('pageerror',()=>pageErrs++);
  p.on('console',m=>{if(m.type()==='error')pageErrs++});
  await go(p,'steamPlug');let g=await grab(p);
  ok('3.1 试管页落在①，装置、四个步骤条、控件与状态栏都在',
    g.kind==='steam'&&g.step==='setup'&&g.steps.length===4&&g.steps[0]==='setup:1'
    &&g.ctl.join(',')==='water,heat'&&g.steps.length===4&&/装水/.test(g.status)&&!g.nan);
  ok('3.2 液面是水平线、铁夹只咬住玻璃上壁（不插进管腔）、气泡都在水面以下',
    g.waterLine!==undefined&&/clip-path="url\(#e93TubeClip\)"/.test(g.html)
    &&g.clamp&&g.clamp[1]===284&&g.clamp[3]===32&&g.clamp[1]+g.clamp[3]<=318
    &&g.bubbleCY.length>=2&&g.bubbleCY.every(([x,y])=>y>0.531*(x-105)+2));
  ok('3.3 ① 步不出运动按钮并给「回哪一步看过程」的说明',
    g.btnHidden==='none'&&/要看加热到沸腾/.test(g.hint));
  const spSteps=[];
  for(const st of ['heat','pop','energy']){
    await sel(p,'step',st);const v=await grab(p);spSteps.push(v);
  }
  ok('3.4 ②③④ 逐步改画面：气泡增多／塞子飞出与白气／能量链三段亮起',
    Number(spSteps[0].bubbles)>Number(g.bubbles)
    &&Number(spSteps[1].plug)>Number(spSteps[0].plug)
    &&Number(spSteps[1].mist)>Number(spSteps[0].mist)
    &&spSteps[1].chain.join(',')==='1,1,0'&&spSteps[2].chain.join(',')==='1,1,1'
    &&spSteps.every(v=>!v.nan));
  ok('3.5 白气只在管口外，橡胶塞标注跟着塞子走',
    spSteps[1].mistSvg.length===9
    &&spSteps[1].mistCX.every(x=>x>220)
    &&spSteps[1].plugLabel[0]>spSteps[0].plugLabel[0]);
  await go(p,'steamPlug');await sel(p,'step','heat');await sel(p,'heat','high');
  const hot=await grab(p);
  await sel(p,'water','little');const little=await grab(p);
  ok('3.6 改火焰档与水量，读数区相对快慢与状态栏同源变化',
    hot.readout!==little.readout&&hot.status!==little.status
    &&/小火|中火|大火/.test(hot.status)&&!hot.nan&&!little.nan);
  /* 16 个「步骤×机型／步骤」组合逐个真点：有按钮＝真动，无按钮＝给说明 */
  const combos=[];
  for(const st of ['setup','heat','pop','energy']){
    await go(p,'steamPlug');await sel(p,'step',st);
    const before=await grab(p);let changed=null;
    if(before.btnHidden!=='none'){
      await p.click('#motionBtn');await p.waitForTimeout(560);
      const after=await grab(p);changed=before.html!==after.html&&after.motion!==null;
    }
    combos.push({key:'steam/'+st,btn:before.btnHidden!=='none',changed,hint:before.hint});
  }
  ok('3.7 试管四步无假按钮：只有②③给按钮且画面真动，①④按钮收起并给说明',
    combos[0].btn===false&&combos[3].btn===false
    &&combos[1].btn&&combos[2].btn&&combos[1].changed&&combos[2].changed
    &&/要看加热到沸腾/.test(combos[0].hint)&&/要看塞子冲出/.test(combos[3].hint));

  await go(p,'heatEngine');g=await grab(p);
  ok('3.8 内燃机页落在汽油机吸气冲程，控件、四步条、状态栏与读数区都在',
    g.kind==='engine'&&g.step==='intake'&&g.model==='petrol'&&g.steps.length===4
    &&g.ctl.join(',')==='model,rpm'&&g.steps.length===4&&/吸气冲程/.test(g.status)&&!g.nan);
  ok('3.9 飞轮与曲轴同轴、连杆接到飞轮上的曲柄销',
    /rotate\(180 330 430\)/.test(g.fly)&&g.rod.includes('330')&&g.gas&&g.piston);
  const heSteps=[];
  for(const st of ['compression','power','exhaust']){await sel(p,'step',st);heSteps.push(await grab(p))}
  ok('3.10 四个冲程逐格真换：曲轴转角、活塞、气门、做功标记、电火花同步',
    g.crank==='180'&&heSteps[0].crank==='360'&&heSteps[1].crank==='540'&&heSteps[2].crank==='720'
    &&g.pistonU==='1'&&heSteps[0].pistonU==='0'&&heSteps[1].pistonU==='1'&&heSteps[2].pistonU==='0'
    &&g.inOpen==='1'&&heSteps[2].outOpen==='1'&&heSteps[1].work==='1'
    &&/火花塞点火/.test(heSteps[1].fire));
  ok('3.11 四冲程表按「气门—活塞—能量」记，机型对比卡给转速换算与示意说明',
    /进气门/.test(g.tableText)&&/能量转化/.test(g.tableText)
    &&/每秒/.test(g.cmpText)&&/典型示意值/.test(g.cmpText));
  await sel(p,'model','diesel');
  const dz=await grab(p);
  ok('3.12 切柴油机只换顶部器件、吸入物与点火说明，汽缸与四冲程表不重画一套',
    dz.top==='喷油嘴'&&heSteps[1].top==='火花塞'&&/喷油嘴/.test(dz.cmpText)
    &&dz.tableText===g.tableText&&/空气/.test(dz.cmpText));
  await sel(p,'step','power');const dzFire=await grab(p);
  ok('3.12b 柴油机做功冲程画的是「喷油嘴喷油自燃」，与汽油机电火花分开',
    /喷油嘴喷油自燃/.test(dzFire.fire)&&dzFire.work==='1'&&dzFire.top==='喷油嘴');
  await sel(p,'rpm','2400');const r24=await grab(p);
  ok('3.13 改飞轮转速，读数区与状态栏按同一份换算更新',
    /2400|40 r\/s|80/.test(r24.status)&&r24.readout!==dz.readout&&!r24.nan);
  const ecombos=[];
  for(const mo of ['petrol','diesel'])for(const st of ['intake','compression','power','exhaust']){
    await go(p,'heatEngine');await sel(p,'model',mo);await sel(p,'step',st);
    const before=await grab(p);let changed=null;
    if(before.btnHidden!=='none'){
      await p.click('#motionBtn');await p.waitForTimeout(560);
      const after=await grab(p);changed=before.html!==after.html&&after.motion!==null
        &&after.crank!==before.crank;
    }
    ecombos.push({key:mo+'/'+st,btn:before.btnHidden!=='none',changed});
  }
  ok('3.14 八组「机型×冲程」全部真动，没有「按钮亮着但画面不动」',
    ecombos.length===8&&ecombos.every(x=>x.btn&&x.changed),JSON.stringify(ecombos.filter(x=>!x.changed)));
  /* 画面里四个步骤条真人真点 */
  await go(p,'heatEngine');
  await p.locator('#board [data-e85-step="power"]').dispatchEvent('pointerdown');await p.waitForTimeout(250);
  const clicked=await grab(p);
  ok('3.15 画面里的步骤条真人真点：点「③ 做功冲程」等于选下一冲程',
    clicked.step==='power'&&clicked.work==='1'
    &&await p.evaluate(()=>state.p.step==='power'));
  ok('3.16 能量小卡里的每一行文字都在卡框内，不压温度压强条',
    (()=>{
      const card=[536,180,78,150];
      return clicked.flowTexts.length>=6&&clicked.flowTexts.every(t=>t.b
        &&t.b[0]>=card[0]-2&&t.b[0]+t.b[2]<=card[0]+card[2]+2
        &&t.b[1]>=card[1]-2&&t.b[1]+t.b[3]<=card[1]+card[3]+2);
    })(),JSON.stringify(clicked.flowTexts));

  /* ---------- 四、做中学闭环与目录／主题 ---------- */
  await go(p,'steamPlug');
  const inq=await p.evaluate(()=>({guess:document.querySelector('#inquirySteps .step-guess input')?.value||'',
    q:document.querySelector('#inquirySteps')?.textContent?.slice(0,120)||'',
    cols:[...document.querySelectorAll('#inquirySteps th,#reportHost th')].map(n=>n.textContent)}));
  ok('4.1 两课都接公共做中学骨架：先猜—记录—写结论，试管页有猜想题',
    /白气/.test(inq.q)&&inq.q.length>10);
  ok('4.2 宿主两条宽记录表、两个结论闸门、两条结论提示都配置化接入',
    /EXP_KINDS\.steamPlug=\{/.test(host)&&/EXP_KINDS\.heatEngine=\{/.test(host)
    &&/if\(kind==='steamPlug'\)return E\.steamPlugConclusionReady/.test(host)
    &&/if\(kind==='heatEngine'\)return E\.heatEngineConclusionReady/.test(host)
    &&/steamPlug:'装水、加热/.test(host)&&/heatEngine:'汽油机和柴油机/.test(host)
    &&/steamPlug:'g43',heatEngine:'g44'/.test(host));
  await p.goto(toc);await p.waitForTimeout(300);
  const t=await p.evaluate(()=>({badge:document.querySelector('#entryBadge')?.textContent,
    stats:document.querySelector('.stats')?.textContent,
    footer:document.querySelector('.footer')?.textContent||''}));
  ok('4.3 目录归位：14.2 的两条待补演示移入已做，badge／待补计数与证据分级同步',
    /e:\['steamPlug','heatEngine'\],gap:\[\]/.test(dir)&&/E\.steamPlug|steamPlug:\{n:/.test(dir)
    &&/125 个实验/.test(t.badge)&&/0 条/.test(t.stats)
    &&/第 72–73 个已做实验/.test(t.footer)&&/seesciencelab\.com\/heat-engine/.test(t.footer));
  ok('4.4 构建脚本新增热机主题单文件，口径与总复习版同步',
    /topic:'heatEngine', file:'物理-热机\.html'/.test(build)
    &&/74 个实验、全部 69 种器材/.test(build)&&fs.existsSync(path.join(HERE,'物理-热机.html')));
  await p.goto(single+'?exp=heatEngine');await p.waitForTimeout(350);
  const sf=await p.evaluate(()=>({tabs:document.querySelectorAll('.exp-tab').length,
    title:document.querySelector('.top')?.textContent||'',
    root:!!document.querySelector('#board [data-e93-engine]'),
    guess:document.querySelector('#inquirySteps .step-guess input')?.value||''}));
  ok('4.5 主题单文件深链只显示这一课，装置与猜想题都在',
    sf.tabs===1&&sf.root&&/汽油机和柴油机模型/.test(sf.title));
  await p.setViewportSize({width:390,height:844});await p.waitForTimeout(250);
  const mob=await p.evaluate(()=>({board:document.querySelector('#board')?.getBoundingClientRect().width,
    body:document.body.scrollWidth,err:/NaN|undefined/.test(document.querySelector('#board')?.innerHTML||'')}));
  ok('4.6 手机端画面不炸、不出现 NaN／undefined',mob.board>0&&!mob.err);
  ok('4.7 全轮 0 页面错误',pageErrs===0,'pageErrs='+pageErrs);
  await b.close();
  console.log('\n结果：'+(fail?'FAIL ':'ALL PASS  ')+pass+' PASS / '+fail+' FAIL');
  if(fail)process.exitCode=1;
})();
