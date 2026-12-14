/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 第一百二十三节等价迁移：撤下拉／按钮归位后，判据读同一份 state.p 与画面锚点。
 * 第一百二十二节专项：让通电线圈连续转动下去，参考《通电线圈在磁场中的扭动实验》优化表现交互，
 * 且按 ken哥「开关电路这些不要放下面 就放实验区域 如果有开关直接操作开关」把开关搬进画面。
 * 改前（_diag_122_gap.cjs 实测）：8 个下拉全在下方控件区、画面只有不可点的 data-em97-battery
 * （点它 state.p 不变）、0 个立体磁极箱／顶视小窗／可拖命中、25 个文字、1 个箭头；
 * 参考课 coilTwist 有 2 个立体磁极箱、顶视小窗、可拖命中、8 个箭头、41 个文字。
 * 判据覆盖：① 生成侧表现／公共元件／接线／教材边界；② 内核一帧一份与旧帧零退化；
 *   ③ 真人界面逐格（点开关／点铜半环／拖角度／四档／三场景／深链／反例／相压／页面错误）。
 * 证据分级：〔教材规范性·人教版 2024 九全 20.4 想想做做，强〕；〔教材配套教学设计·中偏强〕；
 *   〔外部作品源码·用户提供的 HTML，中〕；〔本项目工程判断·弱〕；〔本项目实测·最强〕本专项。 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');
const path=require('path'),fs=require('fs');
global.window=global;
const M=require('../mechanics-engine.js');global.MechanicsEngine=M;
const HERE=__PROJECT_DIR__,f=n=>pathToFileURL(path.join(HERE,n)).href;
const topic=f('物理-电与磁.html'),rd=n=>fs.readFileSync(path.join(HERE,n),'utf8');
const addon=rd('_122_engine_block.js'),rig=rd('_122_rig_block.js'),blk=rd('_122_lab_block.js'),swb=rd('_122_switch_block.js');
const wire=rd('scripts/_wire_122.py'),host=rd('_97_host_block.js'),eng=rd('mechanics-engine.js');
const els=rd('mechanics-elements.js'),src=rd('力学实验台-分层源码.html'),engAdd=rd('_109_engine_block.js');
const G=M.EM122_MOTOR,PHYS=(k,p)=>M.emPhysics(k,M.emParams(k,p||{}));
const DELIVERIES=['力学实验台.html','力学-力与测量.html','力学-运动与力.html','力学-压强.html',
  '力学-浮力.html','力学-简单机械.html','物理-物态变化.html','物理-内能.html',
  '物理-长度与时间.html','物理-质量与密度.html','物理-热机.html','物理-电与磁.html',
  '物理-电磁波与通信.html'];
let pass=0,fail=0,pageErrs=[];
const ok=(name,cond,extra='')=>{if(cond){pass++;console.log('PASS '+name)}
  else{fail++;console.log('FAIL '+name+(extra?' | '+String(extra).slice(0,1600):''))}};
const F=(kind,p,u)=>M.emFrame(kind,p||{},u===undefined?null:u);
const strip=s=>s.replace(/\/\*[\s\S]*?\*\//g,'').replace(/\/\/[^\n]*/g,'');
const seg122=els.slice(els.indexOf('/* ⑨ 如何让通电线圈连续转动下去'),
  els.indexOf('/* ⑩ 探究什么情况下磁可以生电'));
(async()=>{
  /* ---- 1. 生成侧：表现层、公共元件、接线与教材边界 ---- */
  ok('1.1 内核冻结配置表：与 116 节同源配色、三画板与外圈供电回路几何，且正式内核导出',
    /const EM122_MOTOR=Object\.freeze\(/.test(addon)&&Object.isFrozen(G)
    &&Object.isFrozen(G.circuit)&&G.circuit.bat.x===400
    &&G.palette.paper===M.EM116_TWIST.palette.paper
    &&G.palette.copper===M.EM116_TWIST.palette.copper
    &&/EM122_MOTOR,em122CommutatorPoints/.test(eng));
  ok('1.2 一帧一份：装置几何／半周换向／回路／观察都由内核纯函数挂 F.em122，元件层只读不算',
    ['em122CommutatorPoints','em122CircuitPoints','em122Observation','em122Augment']
      .every(k=>new RegExp('function '+k+'\\(').test(addon))
    &&/em122Augment\(kind,q,R,F\)/.test(eng)
    &&/if\(kind!=='motorContinuous'\)return/.test(addon)
    &&!!F('motorContinuous',{}).em122&&!F('coilTwist',{}).em122
    &&eng.indexOf('em122Augment(kind,q,R,F)')<eng.indexOf('F.readout=emReadout'));
  ok('1.3 真同源：复用 116 节 3D 投影／透视线圈／立体磁极箱／磁感线／顶视纯函数，不另画一套',
    ['em116CoilPoints','em116BoxPoints','em116FieldLinePoints','em116TopPoints']
      .every(k=>addon.includes(k+'('))
    &&['em116Poly','em116Rect','em116Arrow'].every(k=>rig.includes(k+'('))
    &&/em122Box3D\(/.test(rig));
  ok('1.4 ⑨ 表现层整段重画：三场景都走三画板＋2 个 3D 磁极箱＋透视铜线圈＋5 虚线＋完整回路＋换向器（仅③）＋小窗＋状态卡＋可拖手柄',
    els.includes('data-em122-rig')&&els.includes('data-em122-stage')&&els.includes('data-em122-top')
    &&els.includes('data-em122-note')&&els.includes('data-em122-pole-box')
    &&els.includes('data-em122-coil')&&els.includes('data-em122-circuit')
    &&els.includes('data-em122-comm-hit')&&els.includes('data-em122-hit')
    &&els.includes('data-em122-current')&&els.includes('data-em122-force')
    &&['em122StageParts','em122TopParts','em122NoteParts','em122CircuitParts',
      'em122TopWire','em122TopCoil','em122WireBody','em122CoilBody']
      .every(k=>new RegExp('function '+k+'\\(').test(rig))
    &&(els.match(/em122StageParts\(O\)\+em122TopParts\(O,lb\)\+em122NoteParts\(O\)/g)||[]).length===3
    &&/wire:Object\.freeze\(/.test(addon)&&/abX:emf\(/.test(addon));
  ok('1.5 开关公共元件：抽成一份 em97SwitchParts，本课与 121 课共用，锚点与透明命中底都在',
    /function em97SwitchParts\(/.test(swb)&&/function em97SwitchParts\(/.test(els)
    &&els.indexOf('function em97SwitchParts')<els.indexOf('function em97MotorContinuousRigPaint')
    &&/data-em109-switch="1"/.test(swb)&&/data-em109-switch-on=/.test(swb)
    &&/data-em97-switch-hit="1"/.test(swb)&&/data-em97-switch-pad="1"/.test(swb)
    &&/em97SwitchParts\(sw\.x/.test(rig)
    &&/em97SwitchParts\(G\.sw\.x/.test(rd('_121_rig_block.js'))
    &&/em97SwitchParts\(G\.sw\.x/.test(els));
  ok('1.6 开关电路不放下面：控件区不新增电源/开关下拉，开关与电池都在实验画面里',
    !/key:'power',label:/.test(host.slice(host.indexOf('motorContinuous:'),host.indexOf('inductionCondition:')))
    &&/defaults:\{mode:'commutator'[^\n]*power:'on',angle:null/.test(host)
    &&['step','scene','marks','mode','nudge','current','field','level']
      .every(k=>host.slice(host.indexOf('motorContinuous:'),host.indexOf('inductionCondition:')).includes("key:'"+k+"'"))
    &&/点画面里的「电路开关」/.test(host)
    &&/data-em122-circuit-closed=/.test(rig)&&/bat\.x/.test(rig));
  ok('1.7 磁场虚线规矩与画面标注四档／三场景旧锚点零退化＋磁极调换虚线一起反向',
    seg122.includes('data-em111-field-line')&&seg122.includes('stroke-dasharray="6 4"')
    &&seg122.includes('磁感线（虚线，假想）')&&seg122.includes('data-em111-field-shown')
    &&seg122.includes('data-em111-motor-scene="wire"')&&seg122.includes('data-em111-motor-scene="coil"')
    &&seg122.includes('data-em111-motor-scene="motor"')
    &&/data-em122-field-dir="\$\{d\}"/.test(rig)&&/dir==='S2N'\?'左 S 右 N，磁场向左'/.test(rig)
    &&F('motorContinuous',{scene:'wire',field:'Sup'}).em122.field==='Sup'
    &&F('motorContinuous',{marks:'none'}).em111.fieldShown===false
    &&F('motorContinuous',{marks:'force'}).em111.forceShown===true
    &&F('motorContinuous',{scene:'bad'}).em111.scene==='motor');
  ok('1.8 教材装置不换成参考课装置、不搬高中定量',
    !/data-em116-pole-box|data-em116-hit|data-em116-stage|data-em114-coil|data-em113-shaft/.test(seg122)
    &&!/rad·s|N·m|torque=|DAMPING|=Blv|中性面/.test(strip(addon+rig))
    &&M.EM_TEXTBOOK.motorContinuous.includes('换向器')
    &&M.EM_TEXTBOOK.motorContinuous.includes('刮'));
  ok('1.9 唯一幂等接线与 13 份同源：先走 121 全链、末尾独立交互块、导出表、重打包',
    wire.includes("_wire_121.py")&&wire.includes("_wire_109.py")
    &&blk.includes('window.__EM122__')&&src.includes('<!-- 第一百二十二节')
    &&DELIVERIES.every(n=>{const t=rd(n);return t.includes('__EM122__')&&t.includes('EM122_MOTOR')
      &&t.includes('data-em122-stage')&&t.includes('em97SwitchParts')})
    &&!src.includes('\r\n'));
  ok('1.10 右栏纯净性：独立交互块只往 #motionBar 追加工具条，不注入 #inquirySide／练习／判断',
    /btn\('motionBar'\)|getElementById\('motionBar'\)/.test(blk)
    &&!/#inquirySide|teacher-guide|quiz-options|live-panel/.test(strip(blk))
    &&/addEventListener\('pointerdown'/.test(blk)&&/true\)/.test(blk));

  /* ---- 2. 内核：一帧一份、通断物理与旧帧零退化 ---- */
  ok('2.1 参数净化：power/angle 坏值回默认，五个教材自变量枚举一字不动',
    M.emParams('motorContinuous',{power:'bad',angle:'x'}).power==='on'
    &&M.emParams('motorContinuous',{angle:'x'}).angle===null
    &&M.emParams('motorContinuous',{power:'off'}).power==='off'
    &&M.emParams('motorContinuous',{angle:999}).angle===G.angleMax
    &&['scrape','commutator','slips','balance'].every(v=>M.emParams('motorContinuous',{mode:v}).mode===v));
  ok('2.2 通断物理同源：断电＝无电流、不受力、不能连续转，状态栏/读数/记录表读同一份 R',
    (()=>{const on=PHYS('motorContinuous',{}),off=PHYS('motorContinuous',{power:'off'}),
      Fo=F('motorContinuous',{}),Ff=F('motorContinuous',{power:'off'});
      return on.closed===true&&on.continuous===true&&on.canRun===true&&on.rate>0
        &&off.closed===false&&off.continuous===false&&off.canRun===false&&off.rate===0
        &&/电路断开/.test(off.statusText)&&!/电路断开/.test(on.statusText)
        &&Fo.readout['能连续转为 1']===1&&Ff.readout['能连续转为 1']===0
        &&M.emRecord('motorContinuous',Fo).能不能连续转==='能'
        &&M.emRecord('motorContinuous',Ff).能不能连续转==='不能';})());
  ok('2.3 手动观察角与静止/过程帧同源，别课不冒出 em122 帧',
    (()=>{const a=F('motorContinuous',{angle:60}),b=F('motorContinuous',{}),
      c=F('motorContinuous',{},1.2);
      return a.coilAngle===60&&a.em122.deg===60&&a.em122.coil.A.x===a.em122.coil.A.x
        &&b.em122.deg===b.coilAngle&&c.em122.deg===c.coilAngle
        &&!F('coilTwist',{}).em122&&!F('inductionCondition',{}).em122;})());
  ok('2.4 半周换向只给「刚过平衡位置改电流方向」的定性示意，断电时 flowSign=0',
    (()=>{const c0=M.em122CommutatorPoints(0,G.top),c1=M.em122CommutatorPoints(180,G.top),
      c90=M.em122CommutatorPoints(90,G.top);
      return c0.flip===1&&c1.flip===-1&&c90.near===true&&c90.flow===0
        &&F('motorContinuous',{}).em122.flowSign!==0
        &&F('motorContinuous',{power:'off'}).em122.flowSign===0
        &&F('motorContinuous',{power:'off'}).em122.observation.title==='电路断开';})());
  ok('2.5 回路折线与开关位置由内核冻结配置给，电池不压磁感线标注',
    (()=>{const pts=M.em122CircuitPoints(G),C=G.circuit;
      return Object.isFrozen(pts)&&pts.length===4&&pts.every(Object.isFrozen)
        &&C.sw.x>=G.stage.x&&C.sw.y+C.sw.h<=G.stage.y+G.stage.h
        &&C.bat.x+C.bat.long>G.stage.x+300
        &&C.left<C.sw.x+C.sw.w&&C.right>C.bat.x;})());
  ok('2.6 旧帧零退化：四档标注不改物理，三场景不改结论闸门与记录表自变量',
    ['all','field','force','none'].every(m=>{
      const a=F('motorContinuous',{marks:m}),b=F('motorContinuous',{});
      return JSON.stringify(a.readout)===JSON.stringify(b.readout)
        &&a.rig.continuous===b.rig.continuous&&a.statusText===b.statusText;})
    &&['wire','coil','motor'].every(s=>F('motorContinuous',{scene:s}).em111.scene===s)
    &&M.emConclusionReady('motorContinuous',[{kind:'motorContinuous',mode:'commutator',continuous:true},
      {kind:'motorContinuous',mode:'slips',continuous:false}])
    &&!M.emConclusionReady('motorContinuous',[{kind:'motorContinuous',mode:'commutator',continuous:true}]));
  ok('2.7 三场景状态栏不串课：① 讲导线 ab 受力、② 讲平衡位置、③ 才讲换向器与连续转动；断电同理',
    (()=>{const w=PHYS('motorContinuous',{scene:'wire'}),c=PHYS('motorContinuous',{scene:'coil'}),
      m=PHYS('motorContinuous',{}),wo=PHYS('motorContinuous',{scene:'wire',power:'off'}),
      co=PHYS('motorContinuous',{scene:'coil',power:'off'});
      return /导线 ab/.test(w.statusText)&&!/换向器|连续转动/.test(w.statusText)
        &&/平衡位置/.test(c.statusText)&&!/换向器|连续转动/.test(c.statusText)
        &&/换向器/.test(m.statusText)&&/能连续转动/.test(m.statusText)
        &&/导线 ab 中没有电流/.test(wo.statusText)&&/没有磁场力/.test(wo.statusText)
        &&/线圈中没有电流/.test(co.statusText)&&!/导线 ab/.test(co.statusText);})());

  /* ---- 3. 真人界面：逐格验证 ---- */
  const br=await chromium.launch();
  const ctx=await br.newContext({viewport:{width:1440,height:1050}});
  await ctx.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
  const p=await ctx.newPage();
  p.on('pageerror',e=>pageErrs.push(e.message));
  p.on('console',m=>{if(m.type()==='error')pageErrs.push(m.message)});
  const open=async u=>{await p.goto(u);await p.waitForTimeout(600)};
  const snap=()=>p.evaluate(()=>{
    const q=s=>document.querySelector(s),B=q('#board'),
      ts=[...B.querySelectorAll('text')].map(t=>({s:t.textContent.trim(),b:t.getBBox()})).filter(x=>x.s),hit=[];
    for(let i=0;i<ts.length;i++)for(let j=i+1;j<ts.length;j++){
      const a=ts[i].b,c=ts[j].b,w=Math.min(a.x+a.width,c.x+c.width)-Math.max(a.x,c.x),
        h=Math.min(a.y+a.height,c.y+c.height)-Math.max(a.y,c.y);
      if(w>1&&h>1)hit.push(ts[i].s+' × '+ts[j].s);}
    return {p:{...state.p},
      controls:[...document.querySelectorAll('#controls [data-key]')].map(n=>n.dataset.key),
      motorScene:B.querySelector('[data-em111-motor-scene]')?.getAttribute('data-em111-motor-scene'),
      closed:B.querySelector('[data-em122-rig]')?.getAttribute('data-em122-closed'),
      swOn:B.querySelector('[data-em109-switch]')?.getAttribute('data-em109-switch-on'),
      swHit:!!q('[data-em97-switch-hit]'),swPad:!!q('[data-em97-switch-pad]'),
      circuit:!!q('[data-em122-circuit]'),circuitClosed:B.querySelector('[data-em122-circuit]')?.getAttribute('data-em122-circuit-closed'),
      boxes:B.querySelectorAll('[data-em122-pole-box]').length,
      stage:!!q('[data-em122-stage]'),top:!!q('[data-em122-top]'),note:!!q('[data-em122-note]'),
      stageScene:B.querySelector('[data-em122-stage]')?.getAttribute('data-em122-stage-scene'),
      topScene:B.querySelector('[data-em122-top]')?.getAttribute('data-em122-top-scene'),
      noteScene:q('[data-em122-note]')?.getAttribute('data-em122-note-scene'),
      noteText:(q('[data-em122-note]')?.textContent||'').replace(/\s+/g,' '),
      wire:!!q('[data-em122-wire]'),abX:B.querySelector('[data-em122-wire]')?.getAttribute('data-em122-ab-x'),
      coil:!!q('[data-em122-coil]'),supports:!!q('[data-em122-supports]'),
      fieldDir:B.querySelector('[data-em122-field]')?.getAttribute('data-em122-field-dir'),
      bar:(q('#em122Read')?.textContent||'').replace(/\s+/g,' '),
      powerArrow:q('[data-em97-arrow]')?1:0,
      comm:!!q('[data-em97-commutator]'),commHit:!!q('[data-em122-comm-hit]'),
      half:B.querySelector('[data-em97-commutator]')?.getAttribute('data-em97-half'),
      dragHit:!!q('[data-em122-hit]'),deg:B.querySelector('[data-em122-stage]')?.getAttribute('data-em122-deg'),
      current:B.querySelectorAll('[data-em122-current] [data-em116-arrow]').length,
      force:!!q('[data-em122-force]'),lines:B.querySelectorAll('[data-em111-field-line]').length,
      shown:B.querySelector('[data-em111-field-shown]')?.getAttribute('data-em111-field-shown'),
      balance:!!q('[data-em111-balance-line]'),
      card:(q('[data-e85-card]')?.textContent||'').replace(/\s+/g,' '),
      status:[...document.querySelectorAll('[data-e85-status]')].map(n=>n.textContent).join(''),
      noteState:q('[data-em122-note]')?.getAttribute('data-em122-state'),
      modeSel:document.querySelector('#controls select[data-key="mode"]')?.value,
      box:q('#em122Box')?.style.display,
      side:(q('#inquirySide')?.textContent||'').replace(/\s+/g,' '),
      hit:hit.length,hitList:hit.slice(0,5),texts:ts.length,
      labelText:ts.map(t=>t.s).join('|'),
      dirAttr:B.querySelector('[data-em111-field-line]')?.getAttribute('data-em111-dir'),
      fieldTip:B.querySelector('[data-em122-field]')?.getAttribute('data-em122-field-tip'),
      poles:[...B.querySelectorAll('[data-em122-pole-box]')]
        .map(n=>n.getAttribute('data-em122-pole')).join('')};});
  await open(topic+'?exp=motorContinuous');
  const def=await snap();
  ok('3.1 默认首屏把同源表现与实验区域内的开关都搬进来了：三画板/2 磁极箱/线圈/5 虚线/回路/可点开关/换向器/小窗/状态卡/手柄，0 相压',
    def.stage&&def.top&&def.note&&def.boxes===2&&def.circuit&&def.swHit&&def.swPad
    &&def.swOn==='1'&&def.closed==='1'&&def.circuitClosed==='1'
    &&def.comm&&def.commHit&&def.dragHit&&def.lines===5&&def.current===4&&def.force
    &&def.hit===0&&def.texts>34&&def.box!=='none',JSON.stringify(def));
  ok('3.2 开关与教材步骤条都在画面里：7 个教材下拉一个不少，没有电源/开关/步骤下拉',
    def.controls.length===7&&!def.controls.includes('power')
    &&def.controls.join(',')==='scene,marks,mode,nudge,current,field,level'
    &&await p.evaluate(()=>document.querySelectorAll('#board [data-e85-step]').length===4
      &&document.querySelectorAll('#board [data-em97-switch-hit]').length===1));
  await p.click('[data-em97-switch-hit]');await p.waitForTimeout(240);
  const off=await snap();
  ok('3.3 点画面开关真断电：开关框/回路/电流箭头/受力/状态栏/观察卡/状态卡同源',
    off.p.power==='off'&&off.swOn==='0'&&off.closed==='0'&&off.circuitClosed==='0'
    &&off.current===0&&!off.force&&off.noteState==='off'
    &&/电路断开/.test(off.status)&&/电路：断开/.test(off.card)&&off.hit===0,
    JSON.stringify({p:off.p.power,sw:off.swOn,cur:off.current,force:off.force,status:off.status.slice(0,50)}));
  await p.click('[data-em97-switch-hit]');await p.waitForTimeout(240);
  const on=await snap();
  ok('3.4 再点合上：回到与默认首屏同一帧',
    on.p.power==='on'&&on.swOn==='1'&&on.closed==='1'&&on.current===4&&on.force
    &&on.noteState==='on'&&on.status===def.status&&on.hit===0);
  await p.click('[data-em122-comm-hit]');await p.waitForTimeout(240);
  const sl=await snap();
  ok('3.5 点铜半环换接「换向器／两个滑环」：mode 变量、下方下拉、半环形态、状态栏一起变',
    sl.p.mode==='slips'&&sl.modeSel==='slips'&&sl.half==='0'
    &&/两个滑环/.test(sl.status)&&/不能连续转动/.test(sl.status)&&sl.hit===0);
  await p.click('[data-em122-comm-hit]');await p.waitForTimeout(240);
  const back=await snap();
  ok('3.6 换接可逆：再点回换向器，半环恢复两块',
    back.p.mode==='commutator'&&back.modeSel==='commutator'&&back.half==='1'
    &&/能连续转动/.test(back.status));
  const hb=await p.locator('[data-em122-hit]').boundingBox();
  await p.mouse.move(hb.x+hb.width/2,hb.y+hb.height/2);await p.mouse.down();
  await p.mouse.move(hb.x+hb.width/2+60,hb.y+hb.height/2,{steps:8});await p.mouse.up();
  await p.waitForTimeout(220);const dr=await snap();
  ok('3.7 拖手柄真的转线圈：角度在 0..180 内跟着手动量走，不因静止帧 360° 一按撞上限，0 相压',
    dr.p.angle>0&&dr.p.angle<60&&Math.abs(Number(dr.deg)-dr.p.angle)<1&&dr.hit===0,
    JSON.stringify({angle:dr.p.angle,deg:dr.deg}));
  await p.click('#em122Back');await p.waitForTimeout(200);
  const marks=[];
  for(const m of ['all','field','force','none']){
    await p.selectOption('#controls select[data-key="marks"]',m);await p.waitForTimeout(180);
    const x=await snap();marks.push([m,x.lines,x.shown,x.hit]);}
  ok('3.8 画面标注四档：虚线 5/5/0/0、显隐 1/1/0/0、各档 0 相压',
    JSON.stringify(marks)===JSON.stringify([['all',5,'1',0],['field',5,'1',0],
      ['force',0,'0',0],['none',0,'0',0]]),JSON.stringify(marks));
  await p.selectOption('#controls select[data-key="marks"]','all');
  const scenes=[],sv={};
  for(const s of ['wire','coil','motor']){
    await p.selectOption('#controls select[data-key="scene"]',s);await p.waitForTimeout(180);
    const x=await snap();sv[s]=x;
    scenes.push([s,x.motorScene,x.stageScene,x.topScene,x.noteScene,x.boxes,x.swHit,
      x.circuit,x.dragHit,x.lines,x.balance,x.comm,x.wire,x.coil,x.supports,x.current,
      x.hit,x.noteState]);}
  ok('3.9 三场景都按参考作品优化（不是只改默认③）：三画板／2 磁极箱／公共开关／完整回路／拖手柄／5 虚线／状态卡同源，①② 不冒出换向器，0 相压',
    ['wire','coil','motor'].every(s=>{const x=sv[s];
      return x.motorScene===s&&x.stageScene===s&&x.topScene===s&&x.noteScene===s
        &&x.stage&&x.top&&x.note&&x.boxes===2&&x.swHit&&x.swPad&&x.circuit
        &&x.circuitClosed==='1'&&x.swOn==='1'&&x.dragHit&&x.lines===5
        &&x.hit===0&&x.noteState==='on'&&x.texts>34
        &&/此刻状态/.test(x.noteText)&&/电路开关|拖画面/.test(x.bar)
        &&(s==='motor'?x.comm&&x.commHit&&!x.supports&&!x.wire&&x.current===4
          &&/方案：/.test(x.card):!x.comm&&!x.commHit&&x.supports);})
    &&sv.wire.wire&&!sv.wire.coil&&!sv.wire.balance&&sv.wire.current===1
      &&sv.wire.powerArrow===1&&/01 通电导线受力/.test(sv.wire.noteText)
      &&/移动 ab/.test(sv.wire.noteText)
    &&sv.coil.coil&&!sv.coil.wire&&sv.coil.balance&&/02 通电线圈扭转/.test(sv.coil.noteText)
    &&!/铜半环/.test(sv.wire.bar)&&!/铜半环/.test(sv.coil.bar)
    &&/场景：/.test(sv.wire.card)&&/场景：/.test(sv.coil.card),
    JSON.stringify(scenes));
  await open(topic+'?exp=motorContinuous&power=off&mode=slips&marks=force');
  const dl=await snap();
  ok('3.10 深链多键还原：断电＋两个滑环＋只看受力，打开就是那一组',
    dl.p.power==='off'&&dl.p.mode==='slips'&&dl.p.marks==='force'
    &&dl.swOn==='0'&&dl.half==='0'&&dl.lines===0&&dl.hit===0);
  await open(topic+'?exp=motorContinuous&scene=wire&marks=none');
  const dl2=await snap();
  ok('3.11 旧深链不退化：111 节的 scene/marks 组合仍还原',
    dl2.motorScene==='wire'&&dl2.lines===0&&dl2.hit===0);
  const counter={};
  for(const e of ['coilTwist','inductionCondition']){
    await open(topic+'?exp='+e);
    counter[e]=await p.evaluate(()=>({rig:!!document.querySelector('[data-em122-rig]'),
      stage:!!document.querySelector('[data-em122-stage]'),
      box:document.querySelector('#em122Box')?.style.display}));}
  ok('3.12 反例：参考课与 121 课不串本课装置与工具条',
    counter.coilTwist.rig===false&&counter.coilTwist.box==='none'
    &&counter.inductionCondition.rig===false&&counter.inductionCondition.box==='none');
  /* 121 课也有公共开关命中锚点，但本课交互块不接管：点它不改 state.p.power。 */
  await open(topic+'?exp=inductionCondition');
  const before121=await p.evaluate(()=>state.p.power);
  await p.click('[data-em97-switch-hit]');await p.waitForTimeout(220);
  const after121=await p.evaluate(()=>state.p.power);
  ok('3.13 公共元件不串课：121 课开关仍只是画法，点它不会被本课交互块写成通断电',
    before121===after121,JSON.stringify({before121,after121}));
  /* 全范围网格：power × mode × marks × scene 抽 16 组，画面与状态同源、0 相压 */
  const grid=[];
  for(const pw of ['on','off'])for(const md of ['commutator','slips'])
    for(const mk of ['all','none'])for(const sc of ['motor','wire']){
      await open(topic+'?exp=motorContinuous&power='+pw+'&mode='+md+'&marks='+mk+'&scene='+sc);
      const x=await snap();grid.push([pw,md,mk,sc,x.hit,x.closed,x.swOn,
        x.status.includes('电路断开')?0:1,x.lines,
        x.stage&&x.top&&x.note&&x.swHit&&x.dragHit&&x.circuit?1:0]);}
  /* 追问修正：旧判据假定 ①② 没有开关（swOn===null），那是「没优化」时的形态；
   * 现在三场景都有公共开关，一律按 closed===swOn 判。 */
  ok('3.14 16 组全范围网格：0 相压，三场景都带三画板，开关/回路/状态栏/虚线数都随条件同源变化',
    grid.every(g=>g[4]===0&&g[5]===g[6]&&g[9]===1
      &&g[7]===(g[0]==='on'?1:0)&&g[8]===(g[2]==='none'?0:5)),
    JSON.stringify(grid.filter(g=>!(g[4]===0&&g[5]===g[6]&&g[9]===1
      &&g[7]===(g[0]==='on'?1:0)&&g[8]===(g[2]==='none'?0:5)))));
  /* 追问补做：①② 不只是「画得像」，开关与拖画面也要真的能用。 */
  const swScenes={};
  for(const s of ['wire','coil']){
    await open(topic+'?exp=motorContinuous&scene='+s);
    const a=await snap();
    await p.click('[data-em97-switch-hit]');await p.waitForTimeout(220);
    const z=await snap();swScenes[s]={a,z};}
  ok('3.16 ①② 画面开关真能用：点一下断电，回路/电流箭头/受力/状态栏/状态卡同源，工具条不叫人点铜半环',
    ['wire','coil'].every(s=>{const {a,z}=swScenes[s];
      return a.swOn==='1'&&a.circuitClosed==='1'&&z.p.power==='off'&&z.swOn==='0'
        &&z.circuitClosed==='0'&&z.current===0&&z.powerArrow===0&&!z.force
        &&z.noteState==='off'&&/电路断开/.test(z.status)&&/电路：断开/.test(z.noteText)
        &&z.hit===0&&!/铜半环/.test(z.bar);}),
    JSON.stringify(Object.fromEntries(Object.entries(swScenes).map(([k,v])=>[k,
      [v.a.swOn,v.z.swOn,v.z.power,v.z.current,v.z.powerArrow,v.z.force,v.z.noteState,v.z.hit]]))));
  const drScenes={};
  for(const s of ['wire','coil']){
    await open(topic+'?exp=motorContinuous&scene='+s);
    const a=await snap(),hb=await p.locator('[data-em122-hit]').boundingBox();
    await p.mouse.move(hb.x+hb.width/2,hb.y+hb.height/2);await p.mouse.down();
    await p.mouse.move(hb.x+hb.width/2+70,hb.y+hb.height/2,{steps:8});await p.mouse.up();
    await p.waitForTimeout(220);const z=await snap();drScenes[s]={a,z};}
  ok('3.17 ①② 拖画面真的动：① 导线 ab 沿导轨移动、② 线圈角度跟着变，0 相压',
    drScenes.wire.z.p.angle>0&&drScenes.wire.z.p.angle<60
      &&drScenes.wire.z.abX!==drScenes.wire.a.abX
      &&drScenes.coil.z.p.angle>0&&drScenes.coil.z.p.angle<60
      &&Math.abs(Number(drScenes.coil.z.deg)-drScenes.coil.z.p.angle)<1
      &&drScenes.coil.z.deg!==drScenes.coil.a.deg
      &&drScenes.wire.z.hit===0&&drScenes.coil.z.hit===0,
    JSON.stringify(Object.fromEntries(Object.entries(drScenes).map(([k,v])=>[k,
      [v.a.abX,v.z.abX,v.a.deg,v.z.deg,v.z.p.angle,v.z.hit]]))));
  const fl={};
  for(const s of ['wire','coil','motor']){
    await open(topic+'?exp=motorContinuous&scene='+s+'&field=Sup');
    const x=await snap();fl[s]=[x.fieldDir,x.dirAttr,x.fieldTip,x.poles,x.lines,x.hit,
      /左 S 右 N，磁场向左/.test(x.labelText),/S 极在上|S 上/.test(x.card)];}
  /* 放大复核抓到：只把箭头与标注反向、立体磁极箱仍写左 N 右 S，画面会自相矛盾。 */
  ok('3.18 磁极上下调换：三场景虚线箭头、画面标注与立体磁极箱 N/S 一起反向，观察卡仍写 S 极在上',
    ['wire','coil','motor'].every(s=>{const g=fl[s];
      return g[0]==='S2N'&&g[1]==='S2N'&&g[2]==='-1'&&g[3]==='SN'
        &&g[4]===5&&g[5]===0&&g[6]&&g[7];}),
    JSON.stringify(fl));
  await open(topic+'?exp=motorContinuous&scene=wire');const pol=await snap();
  ok('3.19 默认磁极不反向：左 N 右 S、箭头向右、标注「左 N 右 S，磁场向右」，与调换态一一对应',
    pol.fieldDir==='N2S'&&pol.dirAttr==='N2S'&&pol.fieldTip==='1'&&pol.poles==='NS'
    &&/左 N 右 S，磁场向右/.test(pol.labelText));
  /* 放大复核：支架／换向器标签原来画在两根电刷竖线正中间，字被导线穿过。 */
  const clash={};
  for(const s of ['wire','coil','motor']){
    await open(topic+'?exp=motorContinuous&scene='+s);
    clash[s]=await p.evaluate(()=>{
      const B=document.querySelector('#board'),
        xs=[...B.querySelectorAll('[data-em122-circuit] polyline')].flatMap(n=>
          (n.getAttribute('points')||'').split(' ').map(t=>Number(t.split(',')[0]))),
        /* 只看供电回路组内的元件标签：教材步骤条与底部操作提示也含「两个滑环」字样，
         * 但它们不在回路里，且有各自的版式，不该拿竖线 x 去套。 */
        ts=[...B.querySelectorAll('[data-em122-circuit] text')].filter(t=>
          /两个硬金属丝支架|换向器（两个铜半环）|两个滑环（没有换向器）/.test(t.textContent));
      return ts.map(t=>({s:t.textContent.trim(),x:t.getBBox().x,w:t.getBBox().width}))
        .filter(o=>xs.some(x=>x>o.x+2&&x<o.x+o.w-2)).map(o=>o.s);});}
  ok('3.20 三场景的支架／换向器标签都不被供电回路竖线穿过（elementFromPoint 等价的 bbox 扫描）',
    ['wire','coil','motor'].every(s=>clash[s].length===0),JSON.stringify(clash));
  ok('3.15 右栏仍只做中学三步，新增读数与工具条只在左栏运动条；全程 0 页面错误',
    /做中学 · 三步/.test(def.side)
    &&!/此刻观察|判断练习|控制按钮|data-em122-/.test(def.side)
    &&pageErrs.length===0,JSON.stringify(pageErrs.slice(0,4)));
  await br.close();
  console.log('\n=== 第一百二十二节专项：'+pass+' PASS / '+fail+' FAIL ===');
  process.exit(fail?1:0);
})();
