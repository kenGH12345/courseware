/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 第一百二十三节等价迁移：撤下拉／按钮归位后，判据读同一份 state.p 与画面锚点。
 * 第一百一十三节专项：ken哥「研究手摇发电机实验 参考这个 手摇切割磁感应线发电实验.html」。
 * 改前实证（_diag_113_gap.cjs）：只有 step/speed/load 三个控件、必须点「▶ 开始实验」、画面没有
 * 可拖摇柄／曲线／因果链，换负载时步骤条不跟。
 * 证据：〔教材规范性·人教版 2024 九全 20.6，强〕〔教材配套教学设计·中偏强〕
 *       〔外部作品源码·用户提供的 HTML，中〕〔本项目工程判断·弱〕。
 * 判据覆盖：① 生成侧接线与内容边界；② 内核零退化与一帧一份；③ 真人拖拽／定格／控件／步骤联动／反例；
 *           ④ 放大复核（文字不重复、不相压）与 0 页面错误。
 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');
const I123=require('./_test_i123_bridge.cjs');
const path=require('path'),fs=require('fs');
global.window=global;
const M=require('../mechanics-engine.js');global.MechanicsEngine=M;
const HERE=__PROJECT_DIR__;
const f=n=>pathToFileURL(path.join(HERE,n)).href;
const topic=f('物理-电与磁.html');
const rd=n=>fs.readFileSync(path.join(HERE,n),'utf8');
const add=rd('_113_engine_block.js'),blk=rd('_113_crank_block.js'),rig=rd('_114_rig_block.js');
const src=rd('力学实验台-分层源码.html'),el=rd('_97_elements_block.js');
const host=rd('_97_host_block.js'),eng=rd('mechanics-engine.js');
const DELIVERIES=['力学实验台.html','力学-力与测量.html','力学-运动与力.html','力学-压强.html',
  '力学-浮力.html','力学-简单机械.html','物理-物态变化.html','物理-内能.html',
  '物理-长度与时间.html','物理-质量与密度.html','物理-热机.html','物理-电与磁.html',
  '物理-电磁波与通信.html'];
let pass=0,fail=0,pageErrs=[];
const ok=(name,cond,extra='')=>{if(cond){pass++;console.log('PASS '+name)}
  else{fail++;console.log('FAIL '+name+(extra?' | '+String(extra).slice(0,700):''))}};
(async()=>{
  /* ---- 1. 生成侧接线与内容边界 ---- */
  ok('1.1 内核追加块写清四级证据，高中定量内容只列作拓展、不进教材结论',
    /〔教材规范性·人教版 2024 九全 20\.6，强〕/.test(add)&&/〔教材配套课件\/教学设计·中偏强〕/.test(add)
    &&/〔外部作品源码·用户提供的《手摇切割磁感应线发电实验\.html》，中〕/.test(add)
    &&/〔本项目工程判断·弱〕/.test(add)&&/〔拓展，不要求初中掌握〕/.test(add)
    &&/e = NBAω sinθ/.test(add)&&!/NBAω sinθ/.test(M.EM_TEXTBOOK.handGenerator)
    &&!/磁通量|中性面|楞次定律/.test(M.EM_TEXTBOOK.handGenerator));
  ok('1.2 摇柄／曲线／因果链是一张配置表，坏采样值由内核净化、上限 48 点',
    /const EM113_CRANK=Object\.freeze\(/.test(add)&&/traceN:48/.test(add)
    &&/chain:\['手摇','切割','电动势','有电流','灯亮'\]/.test(add)
    &&/function em113CleanTrace\(/.test(add)&&/function em113TracePoints\(/.test(add)
    &&M.em113CleanTrace([0,NaN,'abc',2,-3,0.5]).length===4
    &&M.em113CleanTrace(Array(90).fill(0.4)).length===48
    &&M.em113CleanTrace(null).length===0);
  ok('1.3 折线点串由内核纯函数给，元件层不自算插值',
    typeof M.em113TracePoints([0,1,-1],null)==='string'
    &&M.em113TracePoints([0,1,-1],null).split(' ').length===6
    &&M.em113TracePoints([0.5],null).split(' ').length===2
    &&/A\.tracePoints\?/.test(el)&&!/Math\.sin\([\s\S]{0,80}trace/.test(el));
  ok('1.4 交互骨架走捕获阶段拖摇柄、只在手摇发电机课生效，含定格／清空／方向键／步骤联动',
    /board\.addEventListener\('pointerdown',[\s\S]*?\},true\)/.test(blk)
    &&/if\(!mine\(\)\)return/.test(blk)&&/setPointerCapture/.test(blk)
    &&/em113FreezeZero/.test(blk)&&/em113FreezeMax/.test(blk)&&/em113Clear/.test(blk)
    &&/ArrowLeft/.test(blk)&&/STEP_LOAD/.test(blk)
    &&/\},true\);\s*\/\* 自动播放|addEventListener\('change',[\s\S]*?\},true\)/.test(blk)
    &&/window\.__EM113__=/.test(blk));
  ok('1.5 换条件／松手都回零位，工具条不出现「摇柄已停却报有电流」的假现象',
    /state\.p\.crank=0;\s*\/\* 松手回零|state\.p\.crank=0/.test(blk)
    &&/if\(state\.p\.freeze==='none'\)\{state\.p\.crank=0;state\.p\.omega=0\}/.test(blk)
    &&/lastVal=0;state\.p\.trace=\[\]/.test(blk)
    &&/定格＝把「摇到这一瞬间」的位置停住看/.test(add));
  /* 第一百一十四节等价迁移：装置画法换成参考作品表现版，交互、内核、判据口径一字未动。 */
  ok('1.6 元件层画教材器材＋可拖橙柄＋曲线＋五段链，磁场虚线标注只写一遍',
    /function em97HandGeneratorRigPaint/.test(rig)
    &&/data-em113-hit="1"/.test(rig)&&/data-em113-trace="1"/.test(rig)
    &&/data-em113-chain="1"/.test(rig)&&/data-em113-rings="1"/.test(rig)
    &&/data-em114-coil="1"/.test(rig)&&/data-em111-field-line="1"/.test(rig)
    &&(rig.match(/磁感线（虚线，假想）：\$\{/g)||[]).length===1
    &&/电流方向随时间变化（示意，不是实测数据）/.test(rig));
  ok('1.7 宿主只加配置行：四个对照条件＋定格下拉，hint 写明松手回零与曲线示意',
    /defaults:\{speed:'slow',load:'lamp',step:'lamp',closed:'closed',pole:'Nup',direction:'cw',freeze:'none'\}/.test(host)
    &&/\{key:'closed',label:'电路状态'/.test(host)&&/\{key:'pole',label:'磁极/.test(host)
    &&/\{key:'direction',label:'摇动方向'/.test(host)&&/\{key:'freeze',label:'定格一个位置'/.test(host)
    &&/松手回零/.test(host)&&/右侧曲线只画电流方向正负（示意）/.test(host));
  ok('1.8 13 份交付同源、分层源码仍 LF，物理内核导出表补齐',
    !src.includes('\r\n')&&DELIVERIES.length===13
    &&DELIVERIES.every(n=>{const s=rd(n);return s.includes('EM113_CRANK')&&s.includes('__EM113__')
      &&s.includes('data-em113-hit')&&s.includes('function b99Frame(')&&s.includes('const I100_DEF=');})
    &&/EM113_CRANK,em113CleanTrace,em113TracePoints,em113Augment/.test(eng));

  /* ---- 2. 内核零退化与一帧一份 ---- */
  const f0=M.emFrame('handGenerator',{},null),f55=M.emFrame('handGenerator',{speed:'fast'},0.55),
    f165=M.emFrame('handGenerator',{speed:'fast'},1.65),f90=M.emFrame('handGenerator',{crank:90},null),
    fccw=M.emFrame('handGenerator',{crank:90,direction:'ccw'},null),
    fopen=M.emFrame('handGenerator',{crank:90,closed:'open'},null);
  ok('2.1 旧内核判据逐字不变：u=0.55 正、u=1.65 负、灯泡亮度按稳态不随相位闪',
    f55.current>0&&f165.current<0&&f55.lampRatio===f165.lampRatio&&f0.current===0);
  ok('2.2 摇柄相位与自动播放相位合成同一份线圈转角，反向摇与对调磁极都改方向',
    f90.coilAngle===450&&fccw.coilAngle===270&&f90.current>0
    &&M.emFrame('handGenerator',{crank:90,pole:'Sup'},null).current<0
    &&fopen.current===0);
  ok('2.3 静止零位不给假电流：dir=0、五段链全灭；定格电流最大时链全亮',
    f0.em113.dir===0&&f0.em113.chain.current===false&&f0.em113.traceN===0
    &&(function(){const g=M.emFrame('handGenerator',{crank:90,freeze:'max'},null);
      return g.em113.chain.motion&&g.em113.chain.cut&&g.em113.chain.emf
        &&g.em113.chain.current&&g.em113.chain.output&&g.em113.phaseTag.includes('定格');})());
  ok('2.4 断开开关后曲线／因果链都不给电流，教材结论与结论闸门未混入曲线数值',
    !fopen.em113.chain.current&&!fopen.em113.chain.output
    &&/机械能转化为电能/.test(M.EM_TEXTBOOK.handGenerator)
    &&typeof M.emConclusionReady==='function'
    &&!/\/°|mWb|r\/min|Ω|特斯拉/.test(M.EM_RULE.handGenerator));

  /* ---- 3. 真人界面逐格 ---- */
  const br=await chromium.launch();
  const ctx=await br.newContext({viewport:{width:1440,height:1050}});
  await ctx.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
  const p=await ctx.newPage();
  p.on('pageerror',e=>pageErrs.push(e.message));
  p.on('console',m=>{if(m.type()==='error')pageErrs.push(m.message)});
  const open=async u=>{await p.goto(u);await p.waitForTimeout(520)};
  const snap=()=>p.evaluate(()=>{
    const q=s=>document.querySelector(s),board=q('#board'),g=k=>board.querySelector('[data-em113-'+k+']');
    const texts=[...board.querySelectorAll('text')].map(t=>t.textContent.trim()).filter(Boolean);
    return {exp:state.exp,p:{...state.p},
      controls:[...document.querySelectorAll('#controls select')].map(s=>s.dataset.key+':'+s.value),
      coil:+q('[data-em97-coil-angle]')?.getAttribute('data-em97-coil-angle'),
      crank:+q('[data-em113-crank]')?.getAttribute('data-em113-crank'),
      dir:+q('[data-em113-dir]')?.getAttribute('data-em113-dir'),
      closed:+q('[data-em113-closed]')?.getAttribute('data-em113-closed'),
      chainOn:+g('chain')?.getAttribute('data-em113-chain-on'),
      traceN:+g('trace')?.getAttribute('data-em113-trace-n'),
      traceLine:!!q('[data-em113-trace-line]'),
      handle:(()=>{const c=q('[data-em113-handle]');return c?[+c.getAttribute('cx'),+c.getAttribute('cy')]:null})(),
      fieldLines:board.querySelectorAll('[data-em111-field-line]').length,
      fieldLabel:texts.filter(t=>t.includes('磁感线（虚线，假想）')),
      arrows:board.querySelectorAll('[data-em97-arrow]').length,
      lamp:!!board.querySelector('[data-em97-lamp]'),meter:!!board.querySelector('[data-em97-meter]'),
      leds:!!board.querySelector('[data-em97-leds]'),
      read:q('#em113Read')?.textContent?.trim()||'',box:q('#em113Box')?.style.display,
      status:q('#status')?.textContent?.slice(0,120)||'',
      e113:window.__EM113__.state(),offset:JSON.stringify(state.labOffset&&state.labOffset[state.exp]||null)};
  });
  const at=(x,y)=>p.evaluate(([x,y])=>{const s=document.querySelector('#board'),m=s.getScreenCTM(),q=s.createSVGPoint();
    q.x=x;q.y=y;const r=q.matrixTransform(m);return {x:r.x,y:r.y};},[x,y]);
  const pick=async(k,v)=>{if(await I123(p,k,v)){await p.waitForTimeout(210);return}await p.selectOption('#controls select[data-key="'+k+'"]',v);await p.waitForTimeout(230)};

  await open(topic+'?exp=handGenerator');let s=await snap();
  ok('3.1 进课是静止零位：5 个控件（步骤条与开关在画面里）、工具条、五段链、磁场虚线与标注各就各位',
    s.exp==='handGenerator'&&s.controls.length===5&&s.crank===0&&s.dir===0
    &&s.chainOn===0&&s.traceN===0&&!s.traceLine&&s.fieldLines===5
    &&s.fieldLabel.length===1&&s.fieldLabel[0].includes('由左向右')
    &&s.read.includes('摇柄已停')&&s.box!=='none'&&s.lamp&&!s.meter&&!s.leds,s.controls.join(' '));
  /* 真人鼠标：按下橙柄 → 分几步拖，中途采样 → 松手。 */
  const a0=await at(352,428);await p.mouse.move(a0.x,a0.y);await p.mouse.down();
  const mid=[];
  for(const [x,y] of [[332,392],[312,388],[282,398],[272,428],[292,458],[312,468],[340,456],[352,428]]){
    const c=await at(x,y);await p.mouse.move(c.x,c.y,{steps:6});await p.waitForTimeout(70);mid.push(await snap());}
  const holding=await snap();await p.mouse.up();await p.waitForTimeout(180);s=await snap();
  ok('3.2 真人拖摇柄时手柄、线圈转角、曲线、电流方向、因果链一起动，正负两个方向都出现',
    mid.some(x=>x.crank!==0)&&new Set(mid.map(x=>x.handle.join(','))).size>=4
    &&holding.traceN>=6&&holding.traceLine
    &&mid.some(x=>x.dir>0)&&mid.some(x=>x.dir<0)
    &&mid.some(x=>x.chainOn>=4)&&holding.e113.dragging===true
    &&holding.offset==='null',JSON.stringify(mid.map(x=>[x.crank,x.coil,x.dir,x.chainOn,x.traceN])));
  ok('3.3 松手回零：摇柄与电流一起归零，曲线留下正负完整波形，不再停在半圈报有电流',
    s.crank===0&&s.dir===0&&s.read.includes('摇柄已停')&&s.read.includes('为 0')
    &&s.e113.history.some(v=>v>0.05)&&s.e113.history.some(v=>v<-0.05)
    &&s.e113.history.length>=8&&s.chainOn===0);
  await p.click('#em113FreezeZero');await p.waitForTimeout(160);s=await snap();
  ok('3.4 定格「电流为 0」：工具条写明即将换向，链只亮手摇、不给电流',
    s.p.freeze==='zero'&&s.crank===0&&s.dir===0&&s.read.includes('定格：电流为 0、即将换向')
    &&s.chainOn<=1,s.read+' chain='+s.chainOn);
  await p.click('#em113FreezeMax');await p.waitForTimeout(160);s=await snap();
  ok('3.5 定格「电流最大」：橙柄转上去、两有效边电流箭头出现、五段链全亮',
    s.p.freeze==='max'&&s.crank===90&&s.coil===450&&s.dir===1&&s.arrows===2
    &&s.chainOn===5&&s.handle[1]<428&&s.read.includes('定格：电流接近最大'));
  await p.click('#em113Clear');await p.waitForTimeout(200);s=await snap();
  ok('3.6 清空曲线后真的是空的，摇柄回零、不补一个 0 点',
    s.traceN===0&&!s.traceLine&&s.p.freeze==='none'&&s.crank===0&&s.dir===0&&s.chainOn===0);
  await pick('step','meter');s=await snap();
  ok('3.7 教材步骤条与「接上什么」同格联动，画面、状态栏、下拉框同源',
    s.p.step==='meter'&&s.p.load==='meter'&&s.meter&&!s.lamp
    &&s.status.includes('接灵敏电流计')&&s.controls.includes('load:meter'));
  await pick('step','leds');s=await snap();
  ok('3.8 第三步换成两个反向二极管，状态栏同步到「交替发光」',
    s.p.load==='leds'&&s.leds&&!s.meter&&s.status.includes('交替发光'));
  await pick('closed','open');let so=await snap();
  await p.click('#motionBtn');await p.waitForTimeout(900);let sp=await snap();
  ok('3.9 断开开关时自动播放仍在转但没有电流，曲线不涨（教材闭合电路条件）',
    so.closed===0&&sp.chainOn===3&&sp.traceN===0&&sp.read.includes('正在转动')
    &&sp.dir===0,JSON.stringify([so.closed,sp.chainOn,sp.traceN,sp.read]));
  /* 换条件会停掉运动条，重新起播后再看曲线（与真人操作一致）。 */
  await pick('closed','closed');await p.click('#motionBtn');await p.waitForTimeout(1100);s=await snap();
  ok('3.10 闭合电路时自动播放采样同一份帧，曲线点数真的增加',
    s.traceN>=3&&s.traceLine,JSON.stringify([s.traceN,s.read]));
  await p.evaluate(()=>{const b=document.querySelector('#board');b.focus()});
  await p.keyboard.press('ArrowRight');await p.waitForTimeout(80);s=await snap();
  ok('3.11 方向键等效：按 → 摇柄离开零位，松开后回零',
    s.crank>0||s.e113.omega>0,s.crank+' / '+JSON.stringify(s.e113));
  await p.waitForTimeout(260);s=await snap();
  ok('3.12 方向键松开后回零，不留假电流',s.crank===0&&s.e113.omega===0);
  await pick('pole','Sup');let spole=await snap();
  await pick('direction','ccw');let sdir=await snap();
  ok('3.12b 对调磁极标注翻向 S → N，反着摇橙柄朝下，都不会慢一格',
    spole.fieldLabel.length===1&&spole.fieldLabel[0].includes('由右向左')
    &&sdir.p.direction==='ccw'&&sdir.crank===0&&sdir.dir===0,
    JSON.stringify([spole.fieldLabel,sdir.crank,sdir.dir]));
  await open(topic+'?exp=inductionCondition');const other=await snap();
  await p.click('#motionBtn').catch(()=>{});await p.waitForTimeout(300);
  const boxHidden=await p.evaluate(()=>{const b=document.querySelector('#em113Box');return !b||b.style.display==='none'});
  const noCrank=await p.evaluate(()=>!document.querySelector('#board [data-em113-hit]'));
  ok('3.13 反例：别的课不出现摇柄工具条、命中圈与曲线，__EM113__ 也不接管拖拽',
    other.exp==='inductionCondition'&&boxHidden&&noCrank
    &&await p.evaluate(()=>window.__EM113__.state().dragging===false
      &&!document.querySelector('#board [data-em113-trace]')));
  ok('3.14 0 页面错误',pageErrs.length===0,pageErrs.slice(0,3).join(' | '));

  /* ---- 4. 放大复核：文字不重复、不相压 ---- */
  await open(topic+'?exp=handGenerator');
  await pick('freeze','max');await p.waitForTimeout(200);
  const overlap=await p.evaluate(()=>{
    const ts=[...document.querySelectorAll('#board text')].map(t=>({s:t.textContent.trim(),b:t.getBBox()}))
      .filter(x=>x.s&&x.b.width>0);
    const hit=[];
    for(let i=0;i<ts.length;i++)for(let j=i+1;j<ts.length;j++){
      const a=ts[i].b,b=ts[j].b;
      const w=Math.min(a.x+a.width,b.x+b.width)-Math.max(a.x,b.x),
        h=Math.min(a.y+a.height,b.y+b.height)-Math.max(a.y,b.y);
      if(w>1&&h>1)hit.push(ts[i].s+' × '+ts[j].s+' ('+w.toFixed(1)+'×'+h.toFixed(1)+')');}
    const one=s=>ts.find(x=>x.s===s);
    const mark=one('磁感线（虚线，假想）：由左向右');
    const handle=document.querySelector('[data-em113-handle]');
    const coil=document.querySelector('[data-em114-coil] path');
    return {hit,texts:ts.map(x=>x.s),
      markBottom:mark?mark.b.y+mark.b.height:null,
      handleCy:handle?+handle.getAttribute('cy'):null,
      coilBottom:coil?coil.getBBox().y+coil.getBBox().height:null};
  });
  const dup=overlap.texts.filter(t=>t.includes('磁感线（虚线，假想）'));
  ok('3.15 放大复核：磁场标注只有一条，画面文字无 >1px 相压',
    dup.length===1&&overlap.hit.length===0,JSON.stringify(overlap.hit.slice(0,5))+' dup='+dup.length);
  /* 第一百一十四节等价迁移：表现换成双磁极板＋立体线圈后，改量「标注／线圈／橙柄」与配置几何的间距。 */
  const Q=M.EM113_RIG;
  ok('3.16 放大复核：磁场标注在磁极板上方留白、线圈不压转轴、橙柄不盖集流环',
    overlap.markBottom!==null&&overlap.markBottom<Q.magnets.left.y-8
    &&overlap.coilBottom!==null&&overlap.coilBottom<=Q.shaft.top
    &&overlap.handleCy!==null&&overlap.handleCy-15>Q.ringY[1]+5,
    JSON.stringify([overlap.markBottom,overlap.coilBottom,overlap.handleCy,Q.magnets.left.y,Q.shaft.top,Q.ringY[1]]));

  console.log('\n==== 第一百一十三节专项：'+pass+' PASS / '+fail+' FAIL ====');
  await br.close();
  if(fail)process.exitCode=1;
})();
