/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 第一百二十三节等价迁移：撤下拉／按钮归位后，判据读同一份 state.p 与画面锚点。
 * 第一百一十六节专项：ken哥「参考《通电线圈在磁场中的扭动实验.html》并优化这个实验，
 * 特别是表现层、元件实现」。改前（115 节画面）：深灰 U 形磁体＋5 条竖直青虚线＋宽度伸缩的
 * 橙色矩形线圈＋两条 F 箭头＋几行灰小字；改后按参考作品把表现搬过来：3D 斜投影立体 N/S
 * 磁极箱、5 条水平虚线磁感线、随角度真变的透视铜色线圈与绕线纹、固定转轴、四边电流箭头、
 * 两条黄色受力箭头、转动力矩弯箭头、顶视受力小窗、拖画面改角度、四档画面标注、此刻状态卡。
 * 判据覆盖：① 生成侧表现/内容边界；② 内核纯函数同源与旧判据零退化；③ 真人拖动/标注/相压网格/反例。 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');
const I123=require('./_test_i123_bridge.cjs');
const path=require('path'),fs=require('fs');
global.window=global;
const M=require('../mechanics-engine.js');global.MechanicsEngine=M;
const HERE=__PROJECT_DIR__,f=n=>pathToFileURL(path.join(HERE,n)).href;
const topic=f('物理-电与磁.html'),rd=n=>fs.readFileSync(path.join(HERE,n),'utf8');
const engine=rd('_116_engine_block.js'),rig=rd('_116_rig_block.js'),blk=rd('_116_twist_block.js');
const src=rd('力学实验台-分层源码.html'),host=rd('_97_host_block.js'),eng=rd('mechanics-engine.js'),
  els=rd('mechanics-elements.js'),engAdd=rd('_109_engine_block.js'),wire=rd('scripts/_wire_116.py');
const DELIVERIES=['力学实验台.html','力学-力与测量.html','力学-运动与力.html','力学-压强.html',
  '力学-浮力.html','力学-简单机械.html','物理-物态变化.html','物理-内能.html',
  '物理-长度与时间.html','物理-质量与密度.html','物理-热机.html','物理-电与磁.html',
  '物理-电磁波与通信.html'];
let pass=0,fail=0,pageErrs=[];
const ok=(name,cond,extra='')=>{if(cond){pass++;console.log('PASS '+name)}
  else{fail++;console.log('FAIL '+name+(extra?' | '+String(extra).slice(0,700):''))}};
const F=(o,u)=>M.emFrame('coilTwist',o,u==null?null:u);
(async()=>{
  /* ===== 一、生成侧表现与内容边界 ===== */
  ok('1.1 参考页来源、教材规范与「拓展不要求」边界写清，高中定量公式只列作不搬',
    /〔外部作品源码·用户提供的《通电线圈在磁场中的扭动实验\.html》，中〕/.test(engine)
    &&/`drawStage\(\)` 的/.test(engine)&&/`drawTopView\(\)`/.test(engine)
    &&/〔教材规范性·人教版 2024 九全 20\.4 演示 图 20\.4-2\/20\.4-5，强〕/.test(engine)
    &&/〔教材配套课件\/教学设计·人教版 20\.1，中偏强〕/.test(rig)
    &&/〔拓展，不要求初中掌握〕/.test(engine)&&/J\/DAMPING\/TURNS\/LENGTH\/AREA/.test(engine)
    &&/〔本项目工程判断·弱〕/.test(engine));
  ok('1.2 参考页可读表现真的进了元件层：3D 磁极箱／透视铜线圈／绕线纹／转轴／电流／受力／力矩／顶视',
    /data-em116-pole-box="1"/.test(rig)&&/data-em116-coil="1"/.test(rig)
    &&/data-em116-axle="1"/.test(rig)&&/data-em116-current="1"/.test(rig)
    &&/data-em116-turn="1"/.test(rig)&&/data-em116-top="1"/.test(rig)
    &&/绕线纹/.test(rig)&&/× 流入 · 流出/.test(rig)
    &&/data-em116-stage="1"/.test(rig)&&/data-em116-note="1"/.test(rig)
    &&/data-em116-hit="1"/.test(rig)&&/① 立体视图 · 线圈在磁场中转动/.test(rig));
  ok('1.3 磁感线仍按教材规矩 5 条虚线＋每条方向箭头＋「假想」标注，不照搬参考页实线',
    /data-em111-field="1" data-em111-pole="Nup" data-em111-lines-n="5"/.test(rig)
    &&/stroke-dasharray="6 4"/.test(rig)&&/data-em111-field-line="1" data-em111-dir="N2S"/.test(rig)
    &&/磁感线（虚线，假想）：由 N 指向 S/.test(rig)
    &&!/rgba\(0,244,142/.test(rig)&&/不照搬参考页的实线磁场/.test(rig));
  ok('1.4 全部几何由内核配置表与纯函数给，元件层只读同一份帧，独立块只读 E.emFrame',
    /const EM116_TWIST=Object\.freeze\(/.test(engine)&&/function em116Project\(/.test(engine)
    &&/function em116BoxPoints\(/.test(engine)&&/function em116FieldLinePoints\(/.test(engine)
    &&/function em116CoilPoints\(/.test(engine)&&/function em116TopPoints\(/.test(engine)
    &&/function em116Augment\(/.test(engine)&&/F\.em116=Object\.freeze\(/.test(engine)
    &&/,O=F\.em116\|\|\{\}/.test(rig)&&/const F=em97Frame\('coilTwist',c,view\)/.test(rig)
    &&/E\.emFrame\('coilTwist',state\.p,null\)/.test(blk)
    &&/if\(typeof em116Augment==='function'\)em116Augment\(kind,q,R,F\)/.test(eng));
  ok('1.5 13 份交付同源、分层源码 LF、导出表与接线入口都补齐',
    !src.includes('\r\n')&&DELIVERIES.length===13
    &&DELIVERIES.every(n=>{const s=rd(n);return s.includes('EM116_TWIST')&&s.includes('data-em116-coil')
      &&s.includes('__EM116__')&&s.includes('function b99Frame(')&&s.includes('const I100_DEF=');})
    &&/EM116_TWIST,em116Project,em116BoxPoints/.test(eng)
    &&/em97CoilTwistRigPaint/.test(els)&&/① 立体视图 · 线圈在磁场中转动/.test(els)
    &&/skip 116 engine addon|wire 116 engine addon/.test(wire)
    &&/_wire_115\.py/.test(wire)&&/_wire_109\.py/.test(wire));
  ok('1.6 教材结论、记录表、结论闸门与状态栏没有混进参考页的高中定量内容',
    !/N·m|rad·s|J\/DAMPING|torque=/.test(M.EM_TEXTBOOK.coilTwist)
    &&!/N·m|τ=/.test(M.EM_RULE.coilTwist)
    &&!/N·m|rad·s⁻¹|\bA\/T\b/.test(host)
    &&!/N·m|rad·s⁻¹|中性面/.test(blk.replace(/\/\*[\s\S]*?\*\//g,''))
    &&/能转过一个角度但不能持续转动/.test(engine));
  ok('1.7 宿主接了第三处四档「画面标注」与拖拽提示，教材三位置/电源控件一件不少',
    host.includes("defaults:{start:'a',power:'on',marks:'all'}")
    &&host.includes("key:'marks',label:'画面标注'")
    &&host.includes("['field','只看磁感线（虚线）']")
    &&host.includes("key:'start',label:'图 20.4-5 从哪个位置闭合开关'")
    &&host.includes("key:'power',label:'电源'")
    &&/拖画面或按 ← → 手动看不同角度/.test(host)
    &&/one\('marks',EM116_TWIST.marks,'all'\)/.test(eng));
  ok('1.8 旧判据锚点全数保留：data-em97-scene/coil/coil-angle/start、data-em109-force、两个 F 文字',
    /data-em97-scene="coilTwist" data-em97-coil-angle=/.test(rig)
    &&/data-em97-start="\$\{R\.start\}"/.test(rig)&&/data-em97-coil="1"/.test(rig)
    &&/data-em109-force="\$\{fs\}"/.test(rig)&&/em97T\(tip\.x-sgn\*14[^;]*'F'/.test(rig)
    &&/const fs=Number\(O\.forceSide\|\|0\)/.test(rig));

  /* ===== 二、内核纯函数同源与旧判据零退化 ===== */
  ok('2.1 3D 斜投影公式与参考页一致，线圈四角随角度真变（不是宽度伸缩的矩形）',
    (()=>{const a=M.em116CoilPoints(0,M.EM116_TWIST.stage,M.EM116_TWIST.coil),
      b=M.em116CoilPoints(90,M.EM116_TWIST.stage,M.EM116_TWIST.coil);
      return Math.abs(a.A.y-a.B.y)<0.01&&Math.abs(b.A.y-b.B.y)>20
        &&a.A.x!==b.A.x&&a.B.x!==b.B.x
        &&M.em116Project(0,0,0,M.EM116_TWIST.stage).x===M.EM116_TWIST.stage.cx
        &&M.em116Project(1,0,0,M.EM116_TWIST.stage).x===M.EM116_TWIST.stage.cx+M.EM116_TWIST.stage.scale;})());
  ok('2.2 磁极箱 8 顶点＋标签点、5 条磁感线端点、顶视两点全由内核算，元件层不另算',
    M.em116BoxPoints(-2.72,0,0,0.88,3.35,1.9,M.EM116_TWIST.stage).length===9
    &&M.em116FieldLinePoints(M.EM116_TWIST.stage).length===5
    &&M.em116TopPoints(45,M.EM116_TWIST.top).cos>0.7
    &&/em116Poly\(\[v\[0\],v\[1\],v\[5\],v\[4\]\]/.test(rig)
    /* 元件层的三角函数只画箭头三角头／弯箭头端点，不是物理与投影计算。 */
    &&!/em116Project\(/.test(rig)&&!/coilAngle\*Math\.PI/.test(rig)
    &&!/EM116_TWIST\.stage\.scale/.test(rig)&&!/emf\(|emcl\(/.test(rig));
  ok('2.3 旧内核逐帧真相零退化：三位置静止帧都收敛到 90°、甲乙丙现象与读数不变',
    Math.abs(F({start:'a'},null).coilAngle-90)<0.01
    &&Math.abs(F({start:'c'},null).coilAngle-90)<0.01
    &&M.emPhysics('coilTwist',M.emParams('coilTwist',{start:'a'})).turn.includes('顺时针')
    &&M.emPhysics('coilTwist',M.emParams('coilTwist',{start:'c'})).turn.includes('逆时针')
    &&M.emReadout('coilTwist',M.emPhysics('coilTwist',M.emParams('coilTwist',{})),F({},null))['能持续转为 1']===0
    &&['a','b','c'].map(s=>F({start:s},null).em109.forceSide).join(',')==='1,0,-1'
    &&F({start:'a',power:'off'},null).em109.forceSide===0);
  ok('2.4 手动观察角覆盖同一份 F.coilAngle，画面/读数/状态栏/工具条不会各说各话',
    (()=>{const a=F({angle:45},null),b=F({angle:125},null);
      return a.coilAngle===45&&b.coilAngle===125&&a.em116.deg===45&&b.em116.deg===125
        &&a.readout['线圈转角 / °（示意）']===45
        &&b.readout['线圈转角 / °（示意）']===125
        &&F({},null).coilAngle===90&&F({angle:null},null).coilAngle===90
        &&F({angle:999},null).coilAngle===180&&F({angle:-20},null).coilAngle===0;})());
  ok('2.5 四档标注是同一份帧里的显隐过程量，不改物理结论与记录闸门',
    (()=>{const g=m=>F({marks:m},null).em116;
      return ['all','field','force','none'].every(m=>g(m).marks===m)
        &&g('all').fieldShown&&g('all').forceShown&&g('all').currentShown&&g('all').labelsShown
        &&g('field').fieldShown&&!g('field').forceShown&&!g('field').currentShown
        &&g('force').forceShown&&g('force').currentShown&&!g('force').fieldShown
        &&!g('none').fieldShown&&!g('none').forceShown&&!g('none').labelsShown
        &&F({marks:'bad'},null).em116.marks==='all'
        &&M.emConclusionReady('coilTwist',['a','b','c'].map(start=>({kind:'coilTwist',start})))===true
        &&M.emConclusionReady('coilTwist',[{kind:'coilTwist',start:'a'}])===false;})());
  ok('2.6 此刻状态卡按教材甲乙丙＋断电给，「此刻角」只反馈拖动，不拿静止帧的 90° 反推现象',
    (()=>{const t=(o)=>F(o,null).em116.observation.title;
      return t({start:'a'})==='甲：顺时针扭动'&&t({start:'b'})==='乙：平衡位置'
        &&t({start:'c'})==='丙：越过平衡位置'&&t({start:'a',power:'off'})==='断电：线圈不受力'
        &&t({start:'a',angle:125})==='甲：顺时针扭动'
        &&F({start:'a',angle:125},null).em116.observation.lines[2]==='此刻 125°（示意）'
        &&/静止帧的 deg 恒为 90°/.test(engine);})());
  ok('2.7 深链参数 start/marks/angle 都由 linkKeys 给出，restore 与 link 同源',
    (()=>{const C=M.EM109_EXPLORE;
      return ['start','marks','angle'].every(k=>C.linkKeys.includes(k))
        /* 第一百一十八节等价迁移：linkKeys 后面又挂了 118 的键，只认三键连续，不认行尾。 */
        &&/'marks','angle','start'[,']/.test(engAdd)
        &&/restore\(\)/.test(src)&&/C&&C\.linkKeys/.test(src);})());

  /* ===== 三、真人界面：拖动、标注、相压网格、反例 ===== */
  const br=await chromium.launch();
  const ctx=await br.newContext({viewport:{width:1440,height:1050}});
  await ctx.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
  const p=await ctx.newPage();
  p.on('pageerror',e=>pageErrs.push(e.message));
  p.on('console',m=>{if(m.type()==='error')pageErrs.push(m.text())});
  const open=async u=>{await p.goto(topic+u);await p.waitForTimeout(540)};
  const snap=()=>p.evaluate(()=>{
    const q=s=>document.querySelector(s),b=q('#board'),g=q('[data-em97-scene="coilTwist"]');
    const ts=[...b.querySelectorAll('text')].map(t=>({s:t.textContent.trim(),r:t.getBBox()})).filter(x=>x.s);
    const ov=[];
    for(let i=0;i<ts.length;i++)for(let j=i+1;j<ts.length;j++){
      const a=ts[i].r,c=ts[j].r,w=Math.min(a.x+a.width,c.x+c.width)-Math.max(a.x,c.x),
        h=Math.min(a.y+a.height,c.y+c.height)-Math.max(a.y,c.y);
      if(w>1&&h>1)ov.push(ts[i].s+' × '+ts[j].s);}
    return {exp:state.exp,p:{...state.p},
      ctl:[...document.querySelectorAll('#controls select')].map(s=>s.dataset.key),
      deg:g?.getAttribute('data-em116-deg'),marks:g?.getAttribute('data-em116-marks'),
      shown:[g?.getAttribute('data-em116-field-shown'),g?.getAttribute('data-em116-force-shown'),
        g?.getAttribute('data-em116-current-shown')],
      lines:b.querySelectorAll('[data-em111-field-line]').length,
      arrows:b.querySelectorAll('[data-em111-field] polygon').length,
      Fs:[...b.querySelectorAll('text')].filter(t=>t.textContent.trim()==='F').length,
      current:b.querySelectorAll('[data-em116-current] [data-em116-arrow]').length,
      turn:b.querySelectorAll('[data-em116-turn]').length,
      boxes:[...b.querySelectorAll('[data-em116-pole-box]')].map(x=>x.getAttribute('data-em116-pole')),
      coil:[...b.querySelectorAll('[data-em116-coil] line')].slice(0,4).map(l=>l.getAttribute('x1')+','+l.getAttribute('y1')),
      top:b.querySelectorAll('[data-em116-top]').length,note:b.querySelectorAll('[data-em116-note]').length,
      state:q('[data-em116-note]')?.getAttribute('data-em116-state'),
      bar:{disp:q('#em116Box')?.style.display,read:q('#em116Read')?.textContent},
      probe:q('#em111Combo')?.textContent||'',
      status:q('#status')?.textContent?.slice(0,120)||'',ov,
      texts:ts.map(x=>x.s)};
  });
  await open('?exp=coilTwist');const a0=await snap();
  ok('3.1 进课就是参考作品那套 3D 表现：两块立体磁极箱、5 条虚线、透视铜线圈、电流/受力/力矩/顶视/状态卡',
    a0.exp==='coilTwist'&&a0.boxes.join(',')==='N,S'&&a0.lines===5&&a0.arrows===5
    &&a0.Fs===2&&a0.current===4&&a0.turn===1&&a0.top===1&&a0.note===1
    &&a0.texts.includes('磁感线（虚线，假想）：由 N 指向 S')
    &&a0.texts.includes('固定转轴')&&a0.texts.includes('× 流入 · 流出')
    &&a0.ctl.join(',')==='start,marks'&&await p.evaluate(()=>document.querySelectorAll('#board [data-em97-switch-hit]').length===1)&&a0.bar.disp!=='none'
    &&a0.probe.includes('当前组合'),JSON.stringify({boxes:a0.boxes,lines:a0.lines,Fs:a0.Fs,ctl:a0.ctl}));
  ok('3.2 状态卡与教材状态栏同源：进课甲写「甲：顺时针扭动」，不再误写成乙平衡位置',
    a0.state==='甲：顺时针扭动'&&a0.status.includes('图 20.4-5 甲位置')
    &&a0.texts.includes('此刻 90°（示意）')&&a0.ov.length===0,JSON.stringify(a0.ov));
  const rows=[];
  for(const s of ['a','b','c']){
    await p.selectOption('#controls select[data-key="start"]',s);await p.waitForTimeout(170);
    const x=await snap();rows.push([s,x.state,x.Fs,x.turn,x.ov.length,x.status.slice(0,24)]);}
  ok('3.3 甲乙丙三位置：状态卡 甲/乙/丙、F 箭头 2/0/2、力矩 1/0/1、0 相压',
    rows.map(r=>r[1]).join(',')==='甲：顺时针扭动,乙：平衡位置,丙：越过平衡位置'
    &&rows.map(r=>r[2]).join(',')==='2,0,2'&&rows.map(r=>r[3]).join(',')==='1,0,1'
    &&rows.every(r=>r[4]===0),JSON.stringify(rows));
  await p.selectOption('#controls select[data-key="start"]','a');await p.waitForTimeout(160);
  const marks=[];
  for(const m of ['all','field','force','none']){
    await p.selectOption('#controls select[data-key="marks"]',m);await p.waitForTimeout(170);
    const x=await snap();marks.push([m,x.lines,x.arrows,x.Fs,x.current,x.turn,x.shown.join(','),x.ov.length]);}
  ok('3.4 四档画面标注分档正确：虚线/箭头/F/电流箭头/力矩按档收起且 0 相压',
    marks.map(r=>r[1]).join(',')==='5,5,0,0'&&marks.map(r=>r[2]).join(',')==='5,5,0,0'
    &&marks.map(r=>r[3]).join(',')==='2,0,2,0'&&marks.map(r=>r[4]).join(',')==='4,0,4,0'
    &&marks.map(r=>r[5]).join(',')==='1,0,1,0'&&marks.every(r=>r[7]===0)
    &&marks[1][6]==='1,0,0'&&marks[2][6]==='0,1,1',JSON.stringify(marks));
  await p.selectOption('#controls select[data-key="marks"]','all');await p.waitForTimeout(160);
  /* 真人鼠标拖橙色把手：线圈四角、此刻角、读数、工具条一起变，松手保留、回位按钮复原。 */
  const h=await p.locator('[data-em116-hit]').boundingBox();
  const drag=[];
  await p.mouse.move(h.x+h.width/2,h.y+h.height/2);await p.mouse.down();
  for(const k of [40,80,120]){
    await p.mouse.move(h.x+h.width/2+k,h.y+h.height/2);await p.waitForTimeout(110);
    const x=await snap();drag.push([k,Number(x.deg),x.coil[0],x.bar.read.includes('此刻 '+x.deg+'°'),x.ov.length]);}
  await p.mouse.up();await p.waitForTimeout(160);
  const held=await snap();
  ok('3.5 真人拖画面改角度：deg 102→113→125、线圈四角真变、工具条同源、0 相压',
    drag[0][1]>90&&drag[1][1]>drag[0][1]&&drag[2][1]>drag[1][1]
    &&new Set(drag.map(r=>r[2])).size===3&&drag.every(r=>r[3]&&r[4]===0)
    &&Number(held.deg)===drag[2][1],JSON.stringify(drag));
  await p.click('#em116Back');await p.waitForTimeout(220);const back=await snap();
  ok('3.6 回到教材位置：angle 清空、deg 回 90、画面仍是教材帧、状态卡不串成丙',
    back.p.angle===null&&back.deg==='90'&&back.state==='甲：顺时针扭动'
    &&back.coil[0]===a0.coil[0]&&back.ov.length===0);
  /* 方向键等效操作 + 换控件自动让位 + 播放不被手动角覆盖 */
  await p.locator('#board').focus();await p.keyboard.press('ArrowRight');await p.waitForTimeout(160);
  const key=await snap();
  await I123(p,'power','off');await p.waitForTimeout(180);
  const off=await snap();
  ok('3.7 方向键手动看角度、断电/换控件让位、断电画面不画 F/电流/力矩',
    Number(key.deg)>90&&key.p.angle!==null
    &&off.p.angle===null&&off.deg==='90'&&off.Fs===0&&off.current===0&&off.turn===0
    &&off.state==='断电：线圈不受力'&&off.ov.length===0);
  await I123(p,'power','on');await p.waitForTimeout(160);
  await p.click('#motionBtn');await p.waitForTimeout(480);const play=await snap();
  ok('3.8 点开始实验解除手动观察角，播放相位真的推进（不是被拖出来的角度盖住）',
    Number(play.deg)<90&&play.p.angle===null&&play.ov.length===0,String(play.deg));
  /* 3×3×4 文字相压网格（位置 × 电源 × 标注档） */
  const grid=[];
  for(const s of ['a','b','c'])for(const pw of ['on','off'])for(const m of ['all','field','force','none']){
    await open('?exp=coilTwist&start='+s+'&power='+pw+'&marks='+m);
    const x=await snap();grid.push([s,pw,m,x.ov.length,x.lines,x.Fs,x.state]);}
  ok('3.9 3×2×4＝24 组画面文字 0 相压，虚线/F 箭头/状态卡逐组同源',
    grid.length===24&&grid.every(r=>r[3]===0)
    &&grid.every(r=>r[4]===(r[2]==='all'||r[2]==='field'?5:0))
    &&grid.every(r=>r[6]===(r[1]==='off'?'断电：线圈不受力'
      :r[0]==='a'?'甲：顺时针扭动':r[0]==='b'?'乙：平衡位置':'丙：越过平衡位置')),
    JSON.stringify(grid.filter(r=>r[3])));
  /* 放大复核：手动角 0°→180° 每 10° 扫一遍，线圈转到任何角度都不许压 N/S 大字或 F 标签。 */
  const sweep=[];
  for(const s of ['a','c'])for(let d=0;d<=180;d+=10){
    await open('?exp=coilTwist&start='+s+'&angle='+d);
    const x=await snap();if(x.ov.length)sweep.push(s+'/'+d+':'+x.ov.join(','));}
  ok('3.9b 2×19＝38 组全相位手动角放大复核：0 处文字相压（含 120°/130° 的 F 标签）',
    sweep.length===0,sweep.slice(0,6).join(' | '));
  await open('?exp=coilTwist&start=c&marks=field&angle=45');const link=await snap();
  ok('3.10 深链还原 start/marks/angle 三项：丙＋只看磁感线＋45°，画面与工具条同源',
    link.p.start==='c'&&link.p.marks==='field'&&link.p.angle==='45'
    &&link.deg==='45'&&link.lines===5&&link.Fs===0
    &&link.state==='丙：越过平衡位置'&&link.bar.read.includes('此刻 45°')
    &&link.ov.length===0,JSON.stringify(link.p));
  await open('?exp=wireForce');const other=await snap();
  ok('3.11 反例课不出现 3D 画板/顶视/状态卡/工具条，且全程 0 页面错误',
    other.exp==='wireForce'&&other.top===0&&other.note===0
    &&!other.texts.includes('① 立体视图 · 线圈在磁场中转动')
    &&other.bar.disp==='none'&&pageErrs.length===0,JSON.stringify(pageErrs));
  console.log(`==== 第一百一十六节专项：${pass} PASS / ${fail} FAIL ====`);
  await br.close();process.exit(fail?1:0);
})();
