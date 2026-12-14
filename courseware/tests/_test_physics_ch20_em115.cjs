/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 第一百二十三节等价迁移：撤下拉／按钮归位后，判据读同一份 state.p 与画面锚点。
 * 第一百一十五节专项（第一百一十七节等价迁移）：奥斯特实验表现 + 新的右栏/滑杆形态。
 * 115 改后：按《电与磁奥斯特实验.html》搬「表现」——① 横截面三圈青绿虚线磁感线＋切向箭头
 *   ＋导线截面 ×/⊙＋上下位置探针，② 俯视罗盘 24 刻度＋N/E/W/S＋B地／B导线＋红蓝磁针＋偏角 α
 *   ＋电源/开关/保护电阻回路与铜色电流箭头，纸白底＋深蓝墨字＋青绿/铜色配色层级。
 * 117 改后：右手定则图从右栏搬进 SVG「观察与记录」卡正下方空白；右栏非做中学模块
 *   （此刻观察栏／四段因果链／三次对照／判断练习／六个附加按钮）全部撤掉，只留做中学三步；
 *   三条定性下拉改「有范围的进度条」，内核按范围净化，画面/观察卡/滑杆/状态栏读同一份帧。
 * 判据覆盖：① 生成侧表现与内容边界；② 内核纯函数同源零退化；③ 真人控件/文字相压网格/反例。 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');
const I123=require('./_test_i123_bridge.cjs');
const path=require('path'),fs=require('fs');
global.window=global;
const M=require('../mechanics-engine.js');global.MechanicsEngine=M;
const HERE=__PROJECT_DIR__,f=n=>pathToFileURL(path.join(HERE,n)).href;
const topic=f('物理-电与磁.html'),rd=n=>fs.readFileSync(path.join(HERE,n),'utf8');
const engine=rd('_115_engine_block.js'),rig=rd('_115_rig_block.js'),blk=rd('_115_oersted_block.js');
const src=rd('力学实验台-分层源码.html'),host=rd('_97_host_block.js'),eng=rd('mechanics-engine.js'),els=rd('mechanics-elements.js');
const DELIVERIES=['力学实验台.html','力学-力与测量.html','力学-运动与力.html','力学-压强.html',
  '力学-浮力.html','力学-简单机械.html','物理-物态变化.html','物理-内能.html',
  '物理-长度与时间.html','物理-质量与密度.html','物理-热机.html','物理-电与磁.html',
  '物理-电磁波与通信.html'];
let pass=0,fail=0,pageErrs=[];
const ok=(name,cond,extra='')=>{if(cond){pass++;console.log('PASS '+name)}
  else{fail++;console.log('FAIL '+name+(extra?' | '+String(extra).slice(0,700):''))}};
(async()=>{
  /* ---- 1. 生成侧表现与内容边界 ---- */
  ok('1.1 参考页来源、教材规范与「拓展不要求」边界都写清，定量公式只列作不搬',
    /〔外部作品源码·用户提供的《电与磁奥斯特实验\.html》，中〕/.test(engine)
    &&/`solveOersted\(\)`／`drawField\(\)`／/.test(engine)&&/〔教材规范性·人教版 2024 九全 20\.2，强〕/.test(engine)
    &&/〔教材配套课件\/教学设计·人教版 20\.1，中偏强〕/.test(rig)
    &&/〔拓展，不要求初中掌握〕/.test(engine)&&/μ₀I\/\(2πr\)/.test(engine)
    &&/〔本项目工程判断·弱〕/.test(rig));
  ok('1.2 两幅图/三圈虚线/罗盘/回路在生成侧，右手定则进画面，右栏对照与练习已撤',
    /① 横截面 · 沿导线向北看/.test(rig)&&/② 俯视 · 导线与磁针重合/.test(rig)
    &&/data-em115-ring="1"/.test(rig)&&/stroke-dasharray="7 5"/.test(rig)
    &&/data-em115-compass="1"/.test(rig)&&/data-em115-circuit="1"/.test(rig)
    &&/data-em115-needle="1"/.test(rig)&&/data-em115-alpha="1"/.test(rig)
    &&/function em117RuleCard\(/.test(rig)&&/data-em117-rule="1"/.test(rig)
    &&/em117RuleCard\(P,O\)/.test(rig)
    &&!/data-em115-task=|data-em115-quiz=|em115Panel|em115-chain/.test(blk)
    &&/右栏只留原来的「做中学 · 三步」/.test(blk));
  ok('1.3 磁感线仍按教材规矩画虚线并写「假想」，不照搬参考页实线/μT 数值读数',
    /绿色圆环：磁感线（虚线，假想）/.test(rig)
    &&!/μT|μ₀I|B：由|tan α/.test(rig.replace(/\/\*[\s\S]*?\*\//g,''))
    &&!/μT|\d+ ?A|\d+ ?cm/.test(host)&&/不进教材结论、学生记录表与结论闸门/.test(engine));
  ok('1.4 几何与方向由内核配置表/纯函数给，元件层只读不算、独立块只读同一份帧',
    /const EM115_OERSTED=Object\.freeze\(/.test(engine)&&/function em115Augment\(/.test(engine)
    &&/function em115Deflection\(/.test(engine)&&/rings=L\.left\.rings\.map/.test(engine)
    &&/const F=em97Frame\('oersted',c,view\)/.test(rig)
    &&/,O=F\.em115\|\|\{\}/.test(rig)&&/E\.emFrame\('oersted',state\.p,null\)/.test(blk)
    &&/if\(typeof em115Augment==='function'\)em115Augment\(kind,q,R,F\)/.test(eng));
  ok('1.5 13 份交付同源、分层源码 LF、导出表补齐，三条 range 进宿主且 defaults 与范围同源',
    !src.includes('\r\n')&&DELIVERIES.length===13
    &&DELIVERIES.every(n=>{const s=rd(n);return s.includes('EM115_OERSTED')&&s.includes('data-em115-compass')
      &&s.includes('data-em117-rule')&&!s.includes('id="em115Panel"')
      &&s.includes('function b99Frame(')&&s.includes('const I100_DEF=');})
    &&/EM115_OERSTED,em115Deflection,em115Observation,em115Augment/.test(eng)
    &&/em97OerstedRigPaint/.test(els)&&/① 横截面 · 沿导线向北看/.test(els)
    &&host.includes("key:'current',label:'电流大小（示意，滑杆）',min:0.5,max:1.5,step:0.1")
    &&host.includes("key:'distance',label:'与导线距离（示意，滑杆）',min:0.6,max:1.4,step:0.1")
    &&host.includes("key:'needleSide',label:'磁针位置（0 下方／1 上方）',min:0,max:1,step:1")
    &&host.includes("current:1,distance:1,needleSide:0"));
  ok('1.6 教材结论、记录表、结论闸门与右栏三列没有混进参考页的高中定量内容',
    !/μT|μ₀I|tan α|B=/.test(M.EM_TEXTBOOK.oersted)
    &&!/μT|μ₀I|tan α/.test(M.EM_RULE.oersted)
    &&/cols:\['电路','电流方向','磁针'\]/.test(host)
    &&typeof M.emConclusionReady==='function'&&typeof M.emRecord==='function'
    &&Object.keys(M.emRecord('oersted',M.emFrame('oersted',{},null))).length===6
    &&M.EM115_OERSTED.chain.length===4);

  /* ---- 2. 内核纯函数同源零退化 ---- */
  const D=(p)=>M.em115Deflection(Object.assign({power:'on',direction:'north',current:1,
    distance:1,needleSide:0},p||{}));
  const frame=p=>M.emFrame('oersted',p||{},null);
  ok('2.1 定性偏角是纯函数：断电 0、向北 −38、向南 +38、上方反向、大电流/近距离更大且封顶',
    D({power:'off'})===0&&D()===-38&&D({direction:'south'})===38
    &&D({needleSide:1})===38&&D({current:1.3})<D()
    &&D({distance:0.7})<D()&&D({current:0.7,distance:1.3})>D()
    &&D({current:1.3,distance:0.7})===-62&&D({direction:'south',current:1.3,distance:0.7})===62
    &&M.em115Deflection({power:'on',direction:'north',current:9,distance:0.01})===-62);
  const f0=frame(),f1=frame({direction:'south'}),f2=frame({needleSide:1}),fo=frame({power:'off'});
  ok('2.2 一帧一份：三圈每圈四箭头、方向随电流/位置翻、罗盘角＝90−内核偏角、四段链同源',
    f0.em115.rings.length===3&&f0.em115.rings.every(r=>r.arrows.length===4)
    &&f0.em115.rings[0].arrows[0].ty>0&&f1.em115.rings[0].arrows[0].ty<0
    &&f0.em115.compass.angle===90-f0.needleAngle&&f1.em115.compass.angle===90-f1.needleAngle
    &&f0.em115.chain.every(Boolean)&&fo.em115.chain.every(x=>!x)
    &&f0.em115.eastWest===-1&&f1.em115.eastWest===1&&f2.em115.eastWest===1
    &&f0.em115.observation.includes('N 极向西偏转')&&fo.em115.observation.includes('地磁场')
    &&!M.emFrame('handGenerator',{},null).em115);
  ok('2.3 旧内核判据逐字不变：向北 −38／向南 +38、读数三列、断电不偏转、结论闸门仍读同一份 R',
    M.emPhysics('oersted',{power:'on',direction:'north'}).angle
      ===-M.emPhysics('oersted',{power:'on',direction:'south'}).angle
    &&f0.rig.angle===-38&&fo.rig.angle===0&&fo.rig.deflect==='不偏转'
    &&Object.keys(M.emReadout('oersted',f0.rig,f0)).length===3
    &&M.emRecord('oersted',f0).电路==='通电'
    &&typeof M.emConclusionReady('oersted',[{power:'通电',direction:'向北'},{power:'断电',direction:'无'}])==='boolean');
  ok('2.4 配置冻结、像素几何与滑杆范围都来自配置表，中文标签与内核净化同源',
    Object.isFrozen(M.EM115_OERSTED)&&M.EM115_OERSTED.layout.left.cx===170
    &&M.EM115_OERSTED.layout.right.R===88&&M.EM115_OERSTED.baseAngle===38
    &&Object.isFrozen(M.EM115_OERSTED.ranges)
    &&M.EM115_OERSTED.ranges.current.min===0.5&&M.EM115_OERSTED.ranges.current.max===1.5
    &&M.EM115_OERSTED.ranges.distance.min===0.6&&M.EM115_OERSTED.ranges.distance.max===1.4
    &&M.EM115_OERSTED.ranges.needleSide.max===1
    &&M.emParams('oersted',{current:9,distance:-3,needleSide:7}).current===1.5
    &&M.emParams('oersted',{current:9,distance:-3,needleSide:7}).distance===0.6
    &&M.emParams('oersted',{current:9,distance:-3,needleSide:7}).needleSide===1
    &&/v-current/.test(blk)&&/v-distance/.test(blk)&&/v-needleSide/.test(blk));

  /* ---- 3. 真人界面逐格 ---- */
  const br=await chromium.launch();
  const ctx=await br.newContext({viewport:{width:1440,height:1050}});
  await ctx.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
  const p=await ctx.newPage();
  p.on('pageerror',e=>pageErrs.push(e.message));
  p.on('console',m=>{if(m.type()==='error')pageErrs.push(m.message)});
  const open=async u=>{await p.goto(u);await p.waitForTimeout(540)};
  const snap=()=>p.evaluate(()=>{
    const q=s=>document.querySelector(s),b=q('#board'),g=q('[data-em97-scene="oersted"]'),fd=q('[data-em115-field]');
    const box=e=>{if(!e)return null;const r=e.getBoundingClientRect();
      return {x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height)}};
    const ts=[...b.querySelectorAll('text')].map(t=>({s:t.textContent.trim(),b:t.getBBox()})).filter(x=>x.s);
    const hit=[];
    for(let i=0;i<ts.length;i++)for(let j=i+1;j<ts.length;j++){
      const a=ts[i].b,c=ts[j].b,w=Math.min(a.x+a.width,c.x+c.width)-Math.max(a.x,c.x),
        h=Math.min(a.y+a.height,c.y+c.height)-Math.max(a.y,c.y);
      if(w>1&&h>1)hit.push(ts[i].s+' × '+ts[j].s);}
    const card=q('#board [data-e85-card]'),rule=q('#board [data-em117-rule]'),cb=box(card),rb=box(rule);
    const side=q('#inquirySide');
    return {exp:state.exp,p:{...state.p},
      rings:b.querySelectorAll('[data-em115-ring]').length,
      ringArrows:b.querySelectorAll('[data-em115-field] [data-em115-arrow]').length,
      inwards:fd?.getAttribute('data-em115-inwards'),fieldRings:fd?.getAttribute('data-em115-rings'),
      ticks:b.querySelectorAll('[data-em115-compass] line').length,
      compassAngle:+q('[data-em115-compass]')?.getAttribute('data-em115-compass-angle'),
      needleAngle:+q('[data-em97-needle-angle]')?.getAttribute('data-em97-needle-angle'),
      alpha:!!q('[data-em115-alpha]'),flow:!!q('[data-em115-flow]'),
      flowDir:q('[data-em115-flow]')?.getAttribute('data-em115-flow-dir'),
      dots:b.querySelectorAll('[data-em115-current-dot]').length,
      probeSide:q('[data-em115-probe]')?.getAttribute('data-em115-probe-side'),
      sceneLines:b.querySelectorAll('[data-em111-field-line]').length,
      deviceLine:!!q('[data-em110-field-line]'),hitEl:!!q('[data-em109-hit]'),
      scene:g?{closed:g.getAttribute('data-em115-closed'),side:g.getAttribute('data-em115-side'),
        ew:g.getAttribute('data-em115-eastwest'),def:g.getAttribute('data-em115-deflection'),
        chain:g.getAttribute('data-em115-chain'),power:g.getAttribute('data-em97-power'),
        direction:g.getAttribute('data-em97-direction')}:null,
      card:{box:cb,text:(card?.textContent||'').replace(/\s+/g,' ')},
      rule:{dom:!!rule,box:rb,dir:rule?.getAttribute('data-em117-rule-dir'),
        ring:!!q('[data-em117-rule-ring]'),figure:!!q('[data-em117-rule-figure]'),
        text:(rule?.textContent||'').replace(/\s+/g,' '),
        below:!!(cb&&rb&&rb.x>=cb.x-6&&rb.y>=cb.y+cb.h-12
          &&rb.y<=cb.y+cb.h+30&&Math.abs(rb.w-cb.w)<=30)},
      panel:{dom:!!q('#em115Panel'),ruleDom:!!q('.em115-rule'),
        tasks:document.querySelectorAll('[data-em115-task]').length,
        quiz:document.querySelectorAll('[data-em115-quiz]').length,
        chain:document.querySelectorAll('.em115-chain li').length,
        buttons:[...document.querySelectorAll('#em115PowerBtn,#em115ReverseBtn,#em115ResetBtn,#em115PosBelow,#em115PosAbove,#em115FieldBtn')].length},
      side:{title:side?.querySelector('h3')?.textContent.trim(),
        hasInquiry:!!q('#inquirySteps'),hasData:!!q('#dataPanel'),
        extra:[...side.children].filter(x=>/em115|判断|观察/.test(x.className+' '+x.id)).length},
      ranges:Object.fromEntries([...document.querySelectorAll('#controls input[type=range][data-key]')]
        .map(n=>[n.dataset.key,{min:n.min,max:n.max,step:n.step,value:n.value,
          readout:q('#v-'+n.dataset.key)?.textContent.trim()}])),
      selects:Object.assign(Object.fromEntries([...document.querySelectorAll('#controls select[data-key]')]
        .map(x=>[x.dataset.key,x.value])),
        /* 123 节：通断下拉搬进画面，值仍写同一份 state.p；画面开关文字一起验同源。 */
        {power:state.p.power,sw:(q('#board [data-em97-switch-hit]')?.textContent||'').replace(/\s+/g,' ').trim()}),
      api:window.__EM115__?window.__EM115__.frame():null,
      hit,texts:ts.map(x=>x.s),status:q('#status')?.textContent||''};
  });
  const pick=async(k,v)=>{if(await I123(p,k,v)){await p.waitForTimeout(210);return}await p.selectOption('#controls select[data-key="'+k+'"]',v);await p.waitForTimeout(220)};
  const slide=async(k,v)=>{await p.$eval('#controls input[type=range][data-key="'+k+'"]',
    (n,x)=>{n.value=String(x);n.dispatchEvent(new Event('input',{bubbles:true}))},v);
    await p.waitForTimeout(220)};

  await open(topic+'?exp=oersted');let s=await snap();
  ok('3.1 进课仍是参考页那套双画板表现，右手定则卡在观察卡正下方，右栏只留做中学三步',
    s.texts.includes('① 横截面 · 沿导线向北看')&&s.texts.includes('② 俯视 · 导线与磁针重合')
    &&s.texts.includes('绿色圆环：磁感线（虚线，假想）')&&s.rings===3&&s.ringArrows===12
    &&s.inwards==='1'&&s.ticks>=24&&s.alpha&&s.flow&&s.dots>=2
    &&s.compassAngle===128&&s.needleAngle===128&&s.scene.closed==='1'&&s.scene.ew==='-1'
    &&s.scene.chain==='4'&&s.rule.dom&&s.rule.below&&s.rule.ring&&s.rule.figure
    &&s.rule.text.includes('右手定则：四指绕向就是磁场方向')
    &&s.rule.text.includes('右手握住通电直导线')&&s.rule.text.includes('磁针 N 极沿该处磁场方向受力')
    &&s.rule.dir==='north'&&s.card.text.includes('观察与记录')
    &&!s.panel.dom&&!s.panel.ruleDom&&s.panel.tasks===0&&s.panel.quiz===0
    &&s.panel.chain===0&&s.panel.buttons===0&&s.side.title==='做中学 · 三步'
    &&s.side.hasInquiry&&s.side.hasData&&s.side.extra===0&&s.hit.length===0,
    JSON.stringify([s.rings,s.ringArrows,s.compassAngle,s.rule,s.panel,s.side,s.hit]));
  ok('3.2 参考页的高中定量字一个都没出现在画面上，教材器材与触接注意事项都在',
    !s.texts.some(t=>/μT|μ₀I|tan α|B=|50 μT|\d+ ?A／/.test(t))
    &&s.texts.includes('保护电阻')&&s.texts.includes('开关闭合')&&s.texts.includes('北 N')
    &&s.texts.includes('地磁（示意，指北）')&&s.texts.includes('01 奥斯特实验')
    &&s.status.includes('触接通电')&&s.deviceLine&&s.hitEl);
  await pick('power','off');await p.waitForTimeout(220);let off=await snap();
  ok('3.3 断开开关：环/电流箭头/偏角弧全灭，四段链归零，磁针回北，观察卡与画面同源',
    off.scene.closed==='0'&&off.rings===0&&off.ringArrows===0&&!off.flow&&!off.alpha
    &&off.scene.chain==='0'&&off.api.chainOn===0&&off.api.deflectionDeg===0
    &&off.selects.power==='off'&&/开关断开/.test(off.selects.sw)&&off.compassAngle===90
    &&off.status.includes('不偏转')&&off.api.deflection===0
    &&off.card.text.includes('电路：断电')&&off.hit.length===0,
    JSON.stringify([off.scene,off.compassAngle,off.card.text.slice(0,120)]));
  await pick('power','on');await pick('direction','south');await p.waitForTimeout(240);s=await snap();
  ok('3.4 换向：环绕箭头反向、B导线/磁针/右手定则卡/观察卡一起翻，宿主下拉同步',
    s.scene.direction==='south'&&s.selects.direction==='south'&&s.inwards==='0'
    &&s.scene.ew==='1'&&s.scene.def==='38'&&s.compassAngle===52&&s.needleAngle===52
    &&s.rule.dir==='south'&&s.api.eastWest===1&&s.api.title.includes('向东偏转')
    &&s.card.text.includes('向东偏')&&s.alpha&&s.hit.length===0,
    JSON.stringify([s.scene,s.compassAngle,s.rule.dir,s.card.text.slice(0,120)]));
  await slide('needleSide',1);s=await snap();
  ok('3.5 磁针位置滑杆拨到上方：偏转方向再翻、左图绿探针换边、观察卡与中文回显同步',
    s.scene.side==='above'&&s.ranges.needleSide.value==='1'&&s.probeSide==='above'
    &&s.scene.ew==='-1'&&s.api.needleSide==='above'
    &&s.ranges.needleSide.readout==='导线上方'&&s.card.text.includes('磁针位置：导线上方')
    &&s.texts.includes('磁针在导线上方 · 示意位置')&&s.texts.some(t=>t.includes('磁针在导线上方 · 红色针尖'))
    &&s.hit.length===0,JSON.stringify([s.scene,s.probeSide,s.ranges.needleSide,s.hit]));
  await slide('needleSide',0);await slide('current',1.3);await slide('distance',0.7);s=await snap();
  ok('3.6 电流/距离两条滑杆真改偏转与读数：封顶 62°，画面/观察卡/中文回显读同一份帧',
    Math.abs(Number(s.scene.def))===62&&s.api.deflectionDeg===62
    &&s.ranges.current.value==='1.3'&&s.ranges.distance.value==='0.7'
    &&s.ranges.current.readout==='1.3 · 较大'&&s.ranges.distance.readout==='0.7 · 较近'
    &&s.card.text.includes('电流大小：较大（1.3）')&&s.card.text.includes('与导线距离：较近（0.7）')
    &&s.status.includes('62°')&&s.hit.length===0,
    JSON.stringify([s.scene.def,s.ranges,s.card.text.slice(-100)]));
  await pick('showField','off');await p.waitForTimeout(220);s=await snap();
  ok('3.7 「显示装置磁感线」下拉管的是三圈绿虚线与装置场青蓝虚线，右手定则卡不受影响',
    s.rings===0&&s.selects.showField==='off'&&s.sceneLines<=2&&!s.deviceLine
    &&s.rule.dom&&s.rule.below&&s.hit.length===0,
    JSON.stringify([s.rings,s.sceneLines,s.deviceLine,s.hit]));
  await pick('showField','on');
  /* 三次对照的等价动作仍由 __EM115__.task 给（右栏不再放按钮） */
  await p.evaluate(()=>window.__EM115__.task('power'));await p.waitForTimeout(220);let t1=await snap();
  await p.evaluate(()=>window.__EM115__.task('reverse'));await p.waitForTimeout(220);let t2=await snap();
  await p.evaluate(()=>window.__EM115__.task('near'));await p.waitForTimeout(220);let t3=await snap();
  ok('3.8 三次对照的等价动作各自只动该动的条件：通电／换向／靠近',
    t1.selects.power==='on'&&t1.selects.direction==='north'&&t1.ranges.needleSide.value==='0'
      &&t1.ranges.current.value==='1'&&t1.ranges.distance.value==='1'
    &&t2.selects.direction==='south'&&t2.selects.power==='on'
    &&t3.ranges.distance.value==='0.7'&&t3.selects.power==='on'
    &&t1.api.deflection===-38&&t2.api.deflection===38&&Math.abs(t3.api.deflection)>50,
    JSON.stringify([t1.ranges,t2.selects,t3.ranges]));
  ok('3.9 右栏纯净：没有观察栏/对照/判断练习/附加按钮，做中学三步与记录区还在',
    t3.panel.dom===false&&t3.panel.ruleDom===false&&t3.panel.tasks===0&&t3.panel.quiz===0
    &&t3.panel.chain===0&&t3.panel.buttons===0&&t3.side.title==='做中学 · 三步'
    &&t3.side.hasInquiry&&t3.side.hasData&&t3.side.extra===0&&t3.hit.length===0);
  /* 深链与反例 */
  await open(topic+'?exp=oersted&power=off&direction=south&needleSide=1&distance=0.7&current=1.3');
  s=await snap();
  ok('3.10 深链数值可分享复原：五档参数、宿主滑杆、观察卡与画面读同一份净化帧',
    s.selects.power==='off'&&s.selects.direction==='south'&&s.ranges.needleSide.value==='1'
    &&s.ranges.distance.value==='0.7'&&s.ranges.current.value==='1.3'
    &&s.api.direction==='south'&&s.api.needleSide==='above'&&s.api.deflection===0
    &&s.api.currentTag==='较大'&&s.api.distanceTag==='较近'&&s.api.chainOn===0
    &&s.probeSide==='above'&&s.card.text.includes('较大（1.3）')&&s.hit.length===0,
    JSON.stringify([s.selects,s.ranges,s.api.deflection,s.hit]));
  await open(topic+'?exp=oersted&current=large&distance=near&needleSide=above');
  const legacy=await snap();
  ok('3.10b 旧枚举深链不退化：large/near/above 落到范围内等价数值',
    legacy.ranges.current.value==='1.3'&&legacy.ranges.distance.value==='0.7'
    &&legacy.ranges.needleSide.value==='1'&&legacy.api.needleSide==='above'
    &&Math.abs(legacy.api.deflection)===62&&legacy.hit.length===0);
  /* 数值网格：电流 × 距离 × 位置 × 通断 = 3×3×2×2，文字 0 相压且画面/观察卡/内核帧同源。 */
  let grid=[];
  for(const pw of ['on','off'])for(const sd of [0,1])
    for(const cu of [0.7,1,1.3])for(const di of [0.7,1,1.3]){
      await p.evaluate(([pw,sd,cu,di])=>{
        const A=window.__EM115__;
        A.set('power',pw);A.set('needleSide',sd);A.set('current',cu);A.set('distance',di);
      },[pw,sd,cu,di]);
      const x=await snap();grid.push([pw,sd,cu,di,x.hit.length,
        x.scene.chain===String(x.api.chainOn)
        &&x.card.text.includes('电流大小：'+x.api.currentTag)
        &&x.card.text.includes('与导线距离：'+x.api.distanceTag)
        &&x.rule.below&&x.rule.dir===x.p.direction]);}
  ok('3.11 3×3×2×2＝36 组数值画面文字 0 相压，画面链/观察卡/内核帧/右手定则卡四者同源',
    grid.length===36&&grid.every(r=>r[4]===0&&r[5]),
    JSON.stringify(grid.filter(r=>r[4]||!r[5])));
  await open(topic+'?exp=handGenerator');const other=await snap();
  await open(topic+'?exp=solenoidField');const so=await snap();
  ok('3.12 反例：别的课不出现双画板/右手定则卡/滑杆三件套，观察卡与旧判据仍在，0 页面错误',
    other.exp==='handGenerator'&&!other.rule.dom&&other.rings===0
    &&Object.keys(other.ranges).length===0
    &&so.exp==='solenoidField'&&!so.rule.dom&&so.rings===0
    &&so.texts.includes('02 通电螺线管')===false
    &&pageErrs.length===0,JSON.stringify(pageErrs));
  ok('3.13 工具条复位把五档参数与右手定则卡一起复原',
    await (async()=>{await open(topic+'?exp=oersted&power=off&direction=south&needleSide=1&current=1.3');
      await p.click('#btnReset');await p.waitForTimeout(260);const x=await snap();
      return x.selects.power==='on'&&x.selects.direction==='north'&&x.ranges.needleSide.value==='0'
        &&x.ranges.current.value==='1'&&x.ranges.distance.value==='1'
        &&x.api.deflection===-38&&x.api.chainOn===4&&x.rule.dir==='north'
        &&x.rule.below&&x.hit.length===0;})());
  console.log(`==== 第一百一十五节专项（117 等价迁移）：${pass} PASS / ${fail} FAIL ====`);
  await br.close();process.exit(fail?1:0);
})();
