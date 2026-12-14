/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 第一百二十一节专项：探究什么情况下磁可以生电，参考《研究手摇发电机》优化（ken哥「这两个大体应该是一样的」）。
 * 改前（_diag_121_gap.cjs 实测）：本课 5 个下拉／0 磁极板／0 可拖元件／0 曲线／0 因果链／29 个文字，
 *   ab-x 在静止帧恒 0；手摇发电机有 7 个控件、2 块磁极板、立体线圈、可拖摇柄、曲线、因果链、纸白台。
 * 判据覆盖：① 生成侧表现与教材边界；② 内核纯函数一帧一份与旧帧零退化；③ 真人界面逐格、深链、反例。
 * 证据分级：〔教材规范性·人教版 2024 九全 20.6 实验，强〕；〔教材配套教学设计·人教版 20.6，中偏强〕
 *   五动法、双反向、手摇发电机是「从切一下到一直切」的升维；〔外部作品源码·用户提供的 HTML，中〕
 *   同源表现；〔本项目工程判断·弱〕像素、七组快捷对照、拖拽与相位合成；〔本项目实测·最强〕本专项。 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');
const I123=require('./_test_i123_bridge.cjs');
const path=require('path'),fs=require('fs');
global.window=global;
const M=require('../mechanics-engine.js');global.MechanicsEngine=M;
const HERE=__PROJECT_DIR__,f=n=>pathToFileURL(path.join(HERE,n)).href;
const topic=f('物理-电与磁.html'),rd=n=>fs.readFileSync(path.join(HERE,n),'utf8');
const addon=rd('_121_engine_block.js'),rig=rd('_121_rig_block.js'),blk=rd('_121_drag_block.js');
const wire=rd('scripts/_wire_121.py'),host=rd('_97_host_block.js'),eng=rd('mechanics-engine.js');
const els=rd('mechanics-elements.js'),src=rd('力学实验台-分层源码.html'),engAdd=rd('_109_engine_block.js');
const G=M.EM121_INDUCTION;
const DELIVERIES=['力学实验台.html','力学-力与测量.html','力学-运动与力.html','力学-压强.html',
  '力学-浮力.html','力学-简单机械.html','物理-物态变化.html','物理-内能.html',
  '物理-长度与时间.html','物理-质量与密度.html','物理-热机.html','物理-电与磁.html',
  '物理-电磁波与通信.html'];
let pass=0,fail=0,pageErrs=[];
const ok=(name,cond,extra='')=>{if(cond){pass++;console.log('PASS '+name)}
  else{fail++;console.log('FAIL '+name+(extra?' | '+String(extra).slice(0,1600):''))}};
const F=(kind,p,u)=>M.emFrame(kind,p||{},u===undefined?null:u);
const strip=s=>s.replace(/\/\*[\s\S]*?\*\//g,'').replace(/\/\/[^\n]*/g,'');
(async()=>{
  /* ---- 1. 生成侧：表现层、元件实现、接线与教材边界 ---- */
  ok('1.1 内核冻结配置表：同源配色、教材上下磁极板、七组记录表、四格因果链与曲线采样上限',
    /const EM121_INDUCTION=Object\.freeze\(/.test(addon)&&Object.isFrozen(G)
    &&G.rows.length===7&&G.chain.length===4&&G.traceN===48
    &&G.layout.magnets.top.y<G.layout.magnets.bottom.y
    &&G.palette.paper===M.EM113_RIG.palette.paper&&G.palette.nFill===M.EM113_RIG.palette.nFill
    &&/EM121_INDUCTION,em121CleanTrace/.test(eng));
  ok('1.2 一帧一份：装置几何／拖拽相位／曲线／因果链／观察都由内核纯函数挂 F.em121，元件层只读不算',
    ['em121CleanTrace','em121TracePoints','em121RowName','em121Observation','em121Augment']
      .every(k=>new RegExp('function '+k+'\\(').test(addon))
    &&/em121Augment\(kind,q,R,F\)/.test(eng)
    &&/if\(kind!=='inductionCondition'\)return/.test(addon)
    &&!!F('inductionCondition',{}).em121&&!F('handGenerator',{}).em121
    &&/F.readout=emReadout/.test(eng)&&eng.indexOf('em121Augment(kind,q,R,F)')<eng.indexOf('F.readout=emReadout'));
  ok('1.3 ⑩ 表现层整段重画：纸白实验台＋上下淡粉/淡蓝磁极板＋铜色可拖导线 ab＋右侧曲线与因果链',
    els.includes('data-em121-paper')&&els.includes('data-em121-pole-plate')
    &&els.includes('data-em121-hit')&&els.includes('data-em121-trace')
    &&els.includes('data-em121-chain')&&els.includes('data-em121-ab-highlight')
    &&/function em121MagnetParts\(/.test(rig)&&/function em121AbParts\(/.test(rig)
    &&/function em121TraceParts\(/.test(rig)&&/function em121ChainParts\(/.test(rig)
    &&els.includes('data-em97-ab')&&els.includes('data-em97-horseshoe')
    &&els.includes('data-em109-switch')&&els.includes('em97Meter('));
  ok('1.4 教材装置不换成发电机：没有转子线圈、铜环电刷、摇柄、灯泡与反向二极管',
    !/data-em114-coil|data-em113-hit|data-em114-paper|em97Lamp\(|data-em97-leds|data-em113-shaft/.test(rig)
    &&!/data-em121-(paper|hit|trace|chain|rig)/.test(els.slice(els.indexOf('/* ⑪ 研究手摇发电机')))
    &&M.EM_TEXTBOOK.inductionCondition.includes('导线 AB 放在蹄形磁体的磁场中'));
  ok('1.5 磁场虚线规矩与画面标注四档不退化：5 条竖直虚线、每条一箭头、明写假想曲线',
    els.includes('em97GapFieldLines(G.cx,G.cy,G.gap,R.pole)')
    &&els.includes('磁感线（虚线，假想）：竖直方向')
    &&els.includes('data-em111-field-shown')&&els.includes('data-em111-marks')
    &&F('inductionCondition',{marks:'none'}).em121.fieldShown===false
    &&F('inductionCondition',{marks:'field'}).em121.forceShown===false
    &&F('inductionCondition',{scene:'magnet'}).em121.scene==='magnet');
  ok('1.6 不搬参考作品与高中定量内容：无磁通量／中性面／电动势公式／实测数值／判断练习',
    !/磁通量|中性面|电动势|=Blv|μT|相对强度|magnitude/.test(strip(rig+addon+blk))
    &&!/quiz|teacher-guide|live-panel/.test(blk)
    &&!G.chain.join().includes('电动势'));
  ok('1.7 右栏纯净性：独立块只在左栏运动条注入读数与快捷对照，不碰 #inquirySide，深链只补本课',
    blk.includes("bar.appendChild(box)")&&blk.includes('function restore()')
    &&blk.includes('data-em121-row')&&blk.includes('window.__EM121__=')
    &&!strip(blk).includes('#inquirySide')&&!blk.includes('em121Panel')
    &&!src.includes('\r\n'));
  ok('1.8 唯一接线入口：先 _wire_120.py 全链、再幂等接 121 内核块与 ⑩ 画法，最后 _wire_109.py 重打包',
    wire.includes("_wire_120.py")&&wire.includes("_wire_109.py")
    &&wire.includes("'/* ---- 第一百二十一节'")&&wire.includes('_121_drag_block.js')
    &&/sync 121 rig/.test(wire)&&/wire 121 engine export/.test(wire)
    &&wire.includes('data-em121-paper'),'接线');
  ok('1.8b 导出与 linkKeys 真值：121 纯函数进正式内核，新键在行首且 120 末尾四键连写不变',
    /EM121_INDUCTION,em121CleanTrace,em121TracePoints,em121RowName,em121Observation,em121Augment/.test(eng)
    &&/'switch','motion','row','drag','step','probe',/.test(engAdd)
    &&/'showLines','showFilings','preset','probeKey'\],/.test(engAdd)
    &&DELIVERIES.length===13&&DELIVERIES.every(n=>{const t=rd(n);
      return t.includes('__EM121__')&&t.includes('EM121_INDUCTION')&&t.includes('data-em121-paper');}));

  /* ---- 2. 内核：一帧一份、旧帧零退化、教材相对方向 ---- */
  ok('2.1 参数净化：row/drag 落回合法值，三个教材自变量与场景/标注旧枚举一字不动',
    (()=>{const q=M.emParams('inductionCondition',{row:'bad',drag:9,motion:'bad',switch:'bad'});
      return q.row===''&&q.drag===1&&q.motion==='leftright'&&q.switch==='closed'
        &&q.pole==='Nup'&&M.emParams('inductionCondition',{drag:-9}).drag===-1
        &&F('inductionCondition',{scene:'bad'}).em111.scene==='cut'
        &&F('inductionCondition',{marks:'bad'}).em111.marks==='all';})());
  ok('2.2 过程帧零退化＋静止帧同源：过程帧仍按原相位公式，静止帧给这一组的代表性偏转',
    (()=>{/* 跑到 u=T 已是终点帧，与静止帧同态，不再按 sin(2π)=0 判。 */
      const u=[0,0.55,1.65],T=M.EM_DURATION.inductionCondition;
      return u.every(t=>{const x=F('inductionCondition',{},t),ph=Math.min(1,Math.max(0,t/T));
        return Math.abs(x.abX-26*Math.sin(ph*Math.PI*2))<0.02
          &&Math.abs(x.meterAngle-x.rig.deflect*22*Math.sin(ph*Math.PI*2))<0.02
          &&x.magnetX===0;})
      &&Math.abs(F('inductionCondition',{},T).abX-F('inductionCondition',{}).abX)<0.02
      &&F('inductionCondition',{}).abX===26&&F('inductionCondition',{}).meterAngle===22
      &&F('inductionCondition',{switch:'open'}).meterAngle===0
      &&F('inductionCondition',{motion:'left'}).meterAngle===-22
      &&JSON.stringify(F('inductionCondition',{}).readout)===JSON.stringify(F('inductionCondition',{drag:0}).readout);})());
  ok('2.3 拖拽／滑杆与自动播放合成同一份过程帧：位置、指针角、曲线值与画面同源',
    (()=>{const a=F('inductionCondition',{drag:0.6}),b=F('inductionCondition',{drag:-0.6}),
      c=F('inductionCondition',{drag:0.6,motion:'updown'}),
      d=F('inductionCondition',{drag:0.6,motion:'magnet'});
      return a.em121.manual===true&&a.abX>0&&a.em121.meterAngle>0
        &&b.abX<0&&b.em121.meterAngle<0
        &&c.abX===0&&c.em121.meterAngle===0
        &&d.abX===0&&d.magnetX>0
        &&Math.abs(a.em121.meterAngle/22-a.em121.drag)<0.01;})());
  ok('2.4 曲线采样只留方向与示意值：封顶 48、坏值丢弃、越界截断、点串与采样同源',
    M.em121CleanTrace([0,0.5,'bad',NaN,9,-9,null]).length===5
    &&M.em121CleanTrace(new Array(80).fill(0.4)).length===G.traceN
    &&M.em121CleanTrace('bad').length===0
    &&M.em121CleanTrace([0.5])[0]===0.5
    &&M.em121TracePoints([-1,1]).split(' ').length===4
    &&F('inductionCondition',{trace:[0,0.4,-0.4]}).em121.tracePoints.length>10);
  ok('2.5 七组教材记录表配置：开关／磁场方向／运动方向／指针判定全由同一份内核给',
    (()=>{const rows=G.rows.map(r=>{const f=F('inductionCondition',
        {switch:r.sw,pole:r.pole,motion:r.motion,row:r.key});
      return [r.key,r.sw,r.pole,r.motion,f.rig.closed,f.rig.cut,f.rig.hasCurrent,f.rig.deflect];});
      const d=k=>rows.find(r=>r[0]===k)[7];
      return rows.every(r=>['','r1','r2','r3','r4','r5','r6','r7'].length===8)
        &&rows[0][5]===true&&rows[0][6]===false
        &&rows[1][6]===true&&rows[3][5]===false&&rows[6][5]===false
        /* 改运动方向或改磁极都反向，两个同时改回到原方向（教材「双反向」定性结论）。 */
        &&d('r2')===-d('r3')&&d('r2')===-d('r5')&&d('r2')===d('r6')
        &&d('r1')===0&&d('r4')===0&&d('r7')===0;})(),
    JSON.stringify(G.rows.map(r=>[r.key,F('inductionCondition',
      {switch:r.sw,pole:r.pole,motion:r.motion}).rig.deflect])));
  ok('2.6 因果链与观察文字只给教材定性说法：不进结论闸门、不给定量强度',
    (()=>{const a=F('inductionCondition',{}).em121,
      b=F('inductionCondition',{switch:'open'}).em121,
      c=F('inductionCondition',{motion:'updown'}).em121;
      return a.chain.closed&&a.chain.cut&&a.chain.current&&a.chain.deflect
        &&!b.chain.current&&!b.chain.deflect&&c.chain.closed&&!c.chain.cut
        &&a.observation.includes('课堂示意')&&a.observation.includes('相对方向')
        &&!/μT|\d+\.\d+ A|磁感应强度|磁通量/.test(a.observation)
        &&M.emConclusionReady('inductionCondition',[])===false;})());
  ok('2.7 旧课零退化：手摇发电机帧与观察卡不带 em121，109/111/113/114 的反例锚点不串课',
    !F('handGenerator',{}).em121&&!F('solenoidField',{}).em121
    &&F('handGenerator',{}).em113&&F('solenoidField',{}).em118
    &&!/data-em121-/.test(rd('_114_rig_block.js'))&&!/data-em121-/.test(rd('_113_crank_block.js')));

  /* ---- 3. 真人界面逐格 ---- */
  const br=await chromium.launch();
  const ctx=await br.newContext({viewport:{width:1440,height:1050}});
  await ctx.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
  const p=await ctx.newPage();p.on('pageerror',e=>pageErrs.push(e.message));
  p.on('console',m=>{if(m.type()==='error')pageErrs.push(m.message)});
  const open=async u=>{await p.goto(u);await p.waitForTimeout(550)};
  const snap=()=>p.evaluate(()=>{
    const q=s=>document.querySelector(s),B=q('#board'),
      ts=[...B.querySelectorAll('text')].map(t=>({s:t.textContent.trim(),b:t.getBBox()})).filter(x=>x.s),hit=[];
    for(let i=0;i<ts.length;i++)for(let j=i+1;j<ts.length;j++){
      const a=ts[i].b,c=ts[j].b,w=Math.min(a.x+a.width,c.x+c.width)-Math.max(a.x,c.x),
        h=Math.min(a.y+a.height,c.y+c.height)-Math.max(a.y,c.y);
      if(w>1&&h>1)hit.push(ts[i].s+' × '+ts[j].s);}
    const A=window.__EM121__?window.__EM121__.now().em121:null;
    return {exp:state.exp,p:{...state.p},api:A?{drag:A.drag,manual:A.manual,abX:A.abX,
      meterAngle:A.meterAngle,hasCurrent:A.hasCurrent,deflect:A.deflect,traceN:A.traceN,
      chain:A.chain,row:A.row}:null,
      parts:{paper:!!q('[data-em121-paper]'),plates:B.querySelectorAll('[data-em121-pole-plate]').length,
        hit:!!q('[data-em121-hit]'),trace:!!q('[data-em121-trace]'),
        traceLine:!!q('[data-em121-trace-line]'),
        chain:+(B.querySelector('[data-em121-chain]')?.getAttribute('data-em121-chain-on')||-1),
        ab:B.querySelector('[data-em97-ab]')?.getAttribute('data-em97-ab-x'),
        meter:B.querySelector('[data-em97-meter]')?.getAttribute('data-em97-meter-angle'),
        lines:B.querySelectorAll('[data-em111-field-line]').length,
        arrows:B.querySelectorAll('[data-em111-field] polygon').length,
        sw:B.querySelector('[data-em109-switch]')?.getAttribute('data-em109-switch-on'),
        deck:!!q('#em121Box'),box:q('#em121Box')?.style.display,
        card:B.querySelector('[data-e85-card]')?.textContent?.replace(/\s+/g,' ')||'',
        side:q('#inquirySide')?.textContent?.replace(/\s+/g,' ').slice(0,60)||''},hit:hit.length};});
  const pick=async(k,v)=>{if(await I123(p,k,v)){await p.waitForTimeout(210);return}await p.selectOption('#controls select[data-key="'+k+'"]',v);await p.waitForTimeout(220)};
  const slide=async(k,v)=>{await p.$eval('#controls input[type=range][data-key="'+k+'"]',
    (n,x)=>{n.value=String(x);n.dispatchEvent(new Event('input',{bubbles:true}))},v);
    await p.waitForTimeout(220)};
  const rowBtn=async k=>{await p.click('[data-em121-row="'+k+'"]');await p.waitForTimeout(240)};

  await open(topic+'?exp=inductionCondition');let s=await snap();
  ok('3.1 默认首屏把同源表现搬进来了：纸白台＋2 块磁极板＋铜色可拖导线＋曲线＋因果链＋5 虚线 5 箭头',
    s.exp==='inductionCondition'&&s.parts.paper&&s.parts.plates===2&&s.parts.hit
    &&s.parts.trace&&s.parts.chain===4&&s.parts.lines===5&&s.parts.arrows===5
    &&s.parts.deck&&s.parts.box!=='none'&&s.parts.card.includes('教材记录表')
    &&s.api.hasCurrent===true&&+s.parts.meter>0&&s.api.traceN===0&&!s.parts.traceLine
    &&s.hit===0,JSON.stringify(s.parts));
  /* 真人拖铜色导线：位置、指针角、曲线、回中同源 */
  const bb=await p.locator('[data-em121-hit]').boundingBox();
  await p.mouse.move(bb.x+bb.width/2,bb.y+bb.height/2);await p.mouse.down();
  await p.mouse.move(bb.x+bb.width/2+32,bb.y+bb.height/2,{steps:8});
  const dg=await snap();await p.mouse.up();await p.waitForTimeout(280);const af=await snap();
  ok('3.2 抓住铜色导线左右拖：导线位置、电流计指针、曲线折线同源，松手回中点补一个零点',
    dg.api.drag>0&&dg.api.manual===true&&+dg.parts.ab>0&&+dg.parts.meter>0
    &&dg.parts.traceLine&&dg.api.traceN>1&&dg.hit===0
    &&af.p.drag===0&&af.api.manual===false&&+af.parts.ab===26&&+af.parts.meter===22
    &&af.api.traceN>dg.api.traceN,JSON.stringify({dg:dg.api,af:af.api}));
  await slide('drag',-0.6);const sl=await snap();
  await slide('drag',0.7);const sr=await snap();
  ok('3.3 滑杆与拖拽读同一份帧：向左负、向右正、指针角跟着翻、0 相压',
    sl.api.drag===-0.6&&+sl.parts.ab<0&&+sl.parts.meter<0
    &&sr.api.drag===0.7&&+sr.parts.ab>0&&+sr.parts.meter>0
    &&sl.hit===0&&sr.hit===0,JSON.stringify({sl:sl.api,sr:sr.api}));
  await p.click('[data-em121-clear]');const cl=await snap();
  ok('3.4 清空曲线：折线收起、采样归零、装置与因果链不收',
    cl.api.traceN===0&&!cl.parts.traceLine&&cl.parts.chain===4
    &&cl.parts.lines===5&&cl.parts.hit&&cl.p.drag===0,JSON.stringify(cl.api));
  const rows=[];
  for(const k of ['r1','r2','r3','r4','r5','r6','r7']){
    await rowBtn(k);const x=await snap();
    rows.push([k,x.p.switch,x.p.pole,x.p.motion,x.p.row,x.api.deflect,
      x.api.hasCurrent?1:0,x.parts.chain,x.parts.sw,x.hit]);}
  ok('3.5 七组教材记录表快捷对照：三个下拉、指针判定、因果链与开关画面全同源',
    rows.every(r=>r[4]===r[0]&&r[9]===0&&r[8]===(r[1]==='closed'?'1':'0')
      &&r[7]===(r[5]!==0&&r[1]==='closed'?4:1))
    &&rows[0][5]===0&&rows[1][5]===-rows[2][5]&&rows[1][5]===-rows[4][5]
    &&rows[1][5]===rows[5][5]&&rows[3][5]===0&&rows[6][5]===0,
    JSON.stringify(rows));
  await rowBtn('r2');const r2=await snap();
  await pick('pole','Sup');const flip=await snap();
  await pick('marks','none');const mk=await snap();
  await pick('marks','all');
  ok('3.6 磁极调换与「都不标」：指针判定与观察卡一起翻、场线可收、教材装置不丢',
    r2.api.deflect===1&&flip.api.deflect===-1&&flip.parts.card.includes('S 极在上')
    &&mk.parts.lines===0&&mk.parts.hit&&mk.parts.paper&&flip.hit===0&&mk.hit===0,
    JSON.stringify({flip:flip.api,mk:mk.parts}));
  await open(topic+'?exp=inductionCondition&row=r5');const lr=await snap();
  ok('3.7 深链还原快捷对照：三个自变量、观察卡、指针判定与画面同源',
    lr.p.row==='r5'&&lr.p.switch==='closed'&&lr.p.pole==='Sup'&&lr.p.motion==='right'
    &&lr.api.deflect===-1&&lr.parts.card.includes('S 极在上')&&lr.hit===0,JSON.stringify(lr.p));
  await open(topic+'?exp=inductionCondition&row=r5&switch=open');const lv=await snap();
  ok('3.8 深链自带教材自变量时尊重链接、快捷对照标签不冒充那一组',
    lv.p.switch==='open'&&lv.p.row===''&&lv.parts.sw==='0'
    &&lv.api.hasCurrent===false&&lv.parts.chain===1&&lv.hit===0,JSON.stringify(lv.p));
  await open(topic+'?exp=inductionCondition&drag=0.6&motion=left');const ld=await snap();
  ok('3.9 深链带拖拽量：位置、指针角与曲线都落回同一份帧，滑杆回显不丢',
    ld.p.drag===0.6&&ld.api.manual===true&&+ld.parts.ab>0&&+ld.parts.meter<0
    &&ld.parts.traceLine&&ld.hit===0,JSON.stringify({p:ld.p,api:ld.api}));
  /* 七组 × 四档标注 = 28 组全范围网格，0 相压 0 页面错误 */
  const grid=[];
  for(const r of ['r1','r2','r3','r4','r5','r6','r7'])
    for(const m of ['all','field','force','none']){
      await open(topic+'?exp=inductionCondition&row='+r+'&marks='+m);
      const x=await snap();grid.push([r,m,x.parts.lines,x.parts.chain,x.api.hasCurrent,x.hit]);}
  ok('3.10 28 组全范围网格：虚线数量只随标注档变、因果链随判定变、0 相压',
    grid.length===28&&grid.every(g=>g[5]===0
      &&g[2]===(g[1]==='force'||g[1]==='none'?0:5)
      &&g[3]===(g[4]?4:1)),
    JSON.stringify(grid.filter(g=>g[5]!==0
      ||g[2]!==(g[1]==='force'||g[1]==='none'?0:5)
      ||g[3]!==(g[4]?4:(g[0]==='r1'?0:1))).slice(0,6)));
  await open(topic+'?exp=handGenerator');const cg=await snap();
  const no121=await p.evaluate(()=>!document.querySelector('[data-em121-rig]'));
  ok('3.11 反例：手摇发电机不出现 121 装置与工具条，__EM121__ 也不接管拖拽',
    cg.exp==='handGenerator'&&no121&&cg.parts.box==='none'
    &&cg.parts.plates===0&&!cg.parts.hit&&!cg.parts.trace
    &&await p.evaluate(()=>window.__EM121__.state().dragging===false));
  ok('3.12 右栏仍只做中学三步，新增读数与快捷对照只在左栏运动条',
    (await open(topic+'?exp=inductionCondition'),(await snap()).parts.side.includes('做中学 · 三步'))
    &&!(await p.evaluate(()=>document.querySelector('#inquirySide')?.innerHTML||''))
      .includes('em121Box'));
  ok('3.13 全程 0 页面错误',pageErrs.length===0,JSON.stringify(pageErrs));
  await br.close();
  console.log(`==== 第一百二十一节专项：${pass} PASS / ${fail} FAIL ====`);
})();
