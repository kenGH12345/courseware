/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 第一百一十一节专项：ken哥「电动机和电磁感应那两课也一起补上，磁场应该用虚线吧，改标磁场的都标出来」。
 * 证据：〔教材配套课件/教学设计·人教版 20.1，中偏强〕磁感线是假想曲线、用虚线画、每条线画一箭头；
 * 〔厂商作品页面·electric-motor／electromagnetic-induction，中〕三场景/两场景与画面标注复选；
 * 〔本项目工程判断·弱〕虚线密度、场景对应三条已有教材实验、四档标注只是显隐组合。
 * 判据覆盖：① 配置与纯函数；② 八课虚线＋标注同源；③ 三场景/两场景/四档标注/联动/深链/记录；
 * ④ 内容边界与旧课零退化、0 页面错误。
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
const engAdd=rd('_109_engine_block.js'),blk=rd('_109_explore_block.js');
const ele=rd('_97_elements_block.js'),host=rd('_97_host_block.js'),src=rd('力学实验台-分层源码.html');
const eng=rd('mechanics-engine.js'),ele2=rd('mechanics-elements.js');
const DELIVERIES=['力学实验台.html','力学-力与测量.html','力学-运动与力.html','力学-压强.html',
  '力学-浮力.html','力学-简单机械.html','物理-物态变化.html','物理-内能.html',
  '物理-长度与时间.html','物理-质量与密度.html','物理-热机.html','物理-电与磁.html',
  '物理-电磁波与通信.html'];
let pass=0,fail=0,pageErrs=[];
const ok=(name,cond,extra='')=>{if(cond){pass++;console.log('PASS '+name)}
  else{fail++;console.log('FAIL '+name+(extra?' | '+String(extra).slice(0,700):''))}};
(async()=>{
  /* ---- 1. 生成侧：配置化、纯函数、内容边界 ---- */
  ok('1.1 交互骨架扩到八课但可拖探针仍只有三课，场景与标注档位写在内核配置里',
    M.EM109_EXPLORE.kinds.length===8
    &&M.EM109_EXPLORE.probeKinds.join(',')==='fieldDirection,oersted,solenoidField'
    &&M.EM109_EXPLORE.scenesMotor.join(',')==='wire,coil,motor'
    &&M.EM109_EXPLORE.scenesInduct.join(',')==='cut,magnet'
    &&M.EM109_EXPLORE.marks.join(',')==='all,field,force,none'
    &&/C\.probeKinds\.indexOf\(state\.exp\)>=0/.test(blk)
    &&/sceneLink\(\)/.test(blk));
  ok('1.2 宿主按配置给两课加「换场景」与「画面标注」下拉，默认仍是本课教材装置',
    /key:'scene',label:'换一个观察场景'/.test(host)
    /* 第一百一十六节等价迁移：通电线圈扭转课也接了同款四档「画面标注」，2→3 处；
     * 第一百一十八节：通电螺线管课同样接了，3→4 处（物理要求不降，只跟宿主新形态对齐）。 */
    &&(host.match(/key:'marks',label:'画面标注'/g)||[]).length===4
    &&/scene:'motor',marks:'all'/.test(host)&&/scene:'cut',marks:'all'/.test(host)
    &&/01 通电导线受力（20.4 演示）/.test(host)&&/02 导线不动、磁体运动（相对运动）/.test(host));
  ok('1.3 场景与标注是一份帧里的过程量，元件层只读不算、不改公共调度',
    /F\.em111=\{scene:'',marks:mk/.test(engAdd)&&/em109Augment\(kind,q,R,F\)/.test(eng)
    &&/if\(typeof em109Augment==='function'\)em109Augment\(kind,q,R,F\);/.test(eng)
    &&!/emPhysics\(|emParams\(/.test(blk)
    &&!/function labTick|function paintStep|InquiryCore\.init\(/.test(blk));
  ok('1.4 磁感线虚线是共用画法：三条路径都写 stroke-dasharray 且留判据锚点',
    /function em97GapFieldLines/.test(ele)&&/data-em111-field-line="1"/.test(ele)
    &&/stroke-dasharray="6 4"/.test(ele)
    &&(ele.match(/stroke-dasharray="6 4"/g)||[]).length>=4
    &&/data-em111-field="1"/.test(ele)
    &&/function em97TracedLines/.test(ele)&&/data-em111-lines-n="\$\{lines.length\}"/.test(ele));
  ok('1.5 凡画磁场处都有文字标注；磁极反向时标注跟着变，不再永远写 N → S',
    /\$\{poleUp==='Nup'\?'竖直方向 N → S':'竖直方向 S → N'\}/.test(ele)
    &&/磁感线（虚线，假想）：/.test(ele)
    &&/装置磁场：青蓝虚线（示意）/.test(ele)
    &&/蹄形磁体：磁感线（虚线，假想）从上臂 N → 下臂 S/.test(ele));
  ok('1.6 内容边界：高中定量内容只作「不搬」说明，不进宿主/教材结论/记录表/闸门',
    !/楞次定律|μT|磁通量|E=BLv|B=μ₀/.test(host)
    &&/拓展，不要求初中掌握/.test(blk)
    &&/不进教材结论、学生记录表与结论闸门/.test(blk)
    &&/磁感线是假想的，实际并不存在，磁感线用虚线画/.test(blk)
    &&!/EM111|em111/.test(rd('初中物理实验室.html')));
  ok('1.7 13 份交付同源、分层源码仍 LF，新增画法都进了正式元件层',
    !src.includes('\r\n')&&DELIVERIES.length===13
    &&DELIVERIES.every(n=>{const s=rd(n);return s.includes('data-em111-field-line')
      &&s.includes('scenesMotor')&&s.includes('function sceneLink()')
      &&s.includes('function b99Frame(')&&s.includes('const B99_GUESS_TABLE=');})
    &&/function em97GapFieldLines/.test(ele2)&&/F\.em111=\{/.test(eng));

  /* ---- 2. 内核：一帧一份 ---- */
  const F=(k,p)=>M.emFrame(k,p,null);
  ok('2.1 电动机三场景与四档标注都由内核净化，坏值回默认',
    F('motorContinuous',{scene:'wire'}).em111.scene==='wire'
    &&F('motorContinuous',{scene:'bad'}).em111.scene==='motor'
    &&F('motorContinuous',{marks:'none'}).em111.fieldShown===false
    &&F('motorContinuous',{marks:'force'}).em111.forceShown===true
    &&F('motorContinuous',{marks:'bad'}).em111.marks==='all');
  ok('2.2 电磁感应两场景由内核净化，别课不冒出 em111.scene',
    F('inductionCondition',{scene:'magnet'}).em111.scene==='magnet'
    &&F('inductionCondition',{scene:'bad'}).em111.scene==='cut'
    &&F('wireForce',{scene:'magnet'}).em111.scene===''
    &&F('fieldDirection',{}).em111.fieldShown===true);
  ok('2.3 旧帧零退化：课本读数、状态栏、结论闸门仍读同一份 R，不因标注档位改物理',
    ['all','field','force','none'].every(m=>{
      const a=F('motorContinuous',{marks:m}),b=F('motorContinuous',{});
      return a.readout&&JSON.stringify(a.readout)===JSON.stringify(b.readout)
        &&a.rig.continuous===b.rig.continuous&&a.statusText===b.statusText;})
    &&['cut','magnet'].every(s=>{
      const a=F('inductionCondition',{scene:s}),b=F('inductionCondition',{});
      return a.rig.closed===b.rig.closed&&a.rig.pole===b.rig.pole;}));

  /* ---- 3. 真人界面：逐格验证 ---- */
  const br=await chromium.launch();
  const ctx=await br.newContext({viewport:{width:1440,height:1050}});
  await ctx.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
  const p=await ctx.newPage();
  p.on('pageerror',e=>pageErrs.push(e.message));
  p.on('console',m=>{if(m.type()==='error')pageErrs.push(m.message)});
  const snap=()=>p.evaluate(()=>{
    const board=document.querySelector('#board'),q=s=>document.querySelector(s);
    const ls=[...board.querySelectorAll('[data-em111-field-line]')];
    return {exp:state.exp,scene:state.p.scene,marks:state.p.marks,motion:state.p.motion,
      lines:ls.length,dashed:ls.filter(e=>/6 4|5 4/.test(e.getAttribute('stroke-dasharray')||'')).length,
      arrows:[...board.querySelectorAll('[data-em111-field] polygon')].length,
      motorScene:board.querySelector('[data-em111-motor-scene]')?.getAttribute('data-em111-motor-scene')||'',
      balance:!!board.querySelector('[data-em111-balance-line]'),
      fieldShown:board.querySelector('[data-em111-field-shown]')?.getAttribute('data-em111-field-shown')||'',
      texts:[...board.querySelectorAll('text')].map(t=>t.textContent.trim()),
      combo:q('#em111Combo')?.textContent||'',box:q('#em109PlayBox')?.style.display,
      card:q('[data-e85-card]')?.textContent?.replace(/\s+/g,' ')||'',
      rec:window.__EM109__?.state().records.slice()||[],
      status:q('#status')?.textContent||''};});
  const open=async u=>{await p.goto(u);await p.waitForTimeout(520)};
  const pick=async(k,v)=>{if(await I123(p,k,v)){await p.waitForTimeout(210);return}await p.selectOption('#controls select[data-key="'+k+'"]',v);await p.waitForTimeout(210)};
  /* 第一百一十八节等价迁移：螺线管课按参考作品改画 4 层上下对称闭合磁感线
   * （8 条）＋内部水平线 1 条＋109 装置场 1 条＝10 条，全挂锚点且全画虚线带箭头；
   * 教材「磁感线用虚线、每条一箭头」的规矩没降，只是条数跟表现升级对齐。 */
  const want={fieldDirection:12,oersted:2,solenoidField:10,wireForce:5,coilTwist:5,
    motorContinuous:5,inductionCondition:5,handGenerator:5};
  const rows=[];
  for(const k of Object.keys(want)){
    await open(topic+'?exp='+k);const x=await snap();
    rows.push([k,x.lines,x.dashed,x.arrows,x.texts.filter(t=>/磁感线（虚线，假想）|青蓝虚线/.test(t)).length]);}
  ok('3.1 八课磁感线全是虚线：12/2/10/5/5/5/5/5 条，每条线有方向箭头，且都有文字标注',
    rows.every(r=>r[1]===want[r[0]]&&r[2]===r[1])&&rows.every(r=>r[4]>=1)
    &&rows[0][3]===12&&rows.slice(3).every(r=>r[3]>=5),JSON.stringify(rows));
  ok('3.2 五个蹄形课原来只有一行灰字、画面根本没有磁感线，现在真的画出五条虚线并标方向',
    rows.slice(3).every(r=>r[1]===5&&r[2]===5)
    &&(await (async()=>{await open(topic+'?exp=wireForce');return snap()})()).texts
      .some(t=>/磁感线（虚线，假想）：竖直方向 N → S/.test(t))
    ,JSON.stringify(rows.slice(3)));
  await open(topic+'?exp=wireForce');await pick('field','Sup');const flip=await snap();
  ok('3.3 磁极上下调换后，虚线方向箭头与标注一起反向',
    flip.texts.some(t=>/磁感线（虚线，假想）：竖直方向 S → N/.test(t))
    &&/data-em111-dir="S2N"/.test(await p.evaluate(()=>document.querySelector('#board').innerHTML)),
    JSON.stringify(flip.texts.filter(t=>/磁感线（虚线/.test(t))));

  const motor=[];
  await open(topic+'?exp=motorContinuous');
  for(const s of ['wire','coil','motor']){await pick('scene',s);const x=await snap();
    motor.push([s,x.motorScene,x.balance,x.card.includes('场景：'),x.lines]);}
  ok('3.4 参考站 electric-motor 三场景：01 导线受力／02 线圈扭转／03 直流电动机真换实物与观察卡',
    motor[0][1]==='wire'&&motor[0][2]===false&&motor[0][3]
    &&motor[1][1]==='coil'&&motor[1][2]===true&&motor[1][3]
    &&motor[2][1]==='motor'&&motor[2][2]===false&&!motor[2][3]
    &&motor.every(m=>m[4]===5),JSON.stringify(motor));
  const mk=[];
  for(const m of ['all','field','force','none']){await pick('marks',m);const x=await snap();
    mk.push([m,x.lines,x.fieldShown,x.texts.filter(t=>/换向器（两个铜半环）|两个滑环（没有换向器）/.test(t)).length,
      x.combo]);}
  ok('3.5 「画面标注」四档真管虚线/受力/部件名称的显隐，不是只改一个字符串',
    mk[0][1]===5&&mk[0][2]==='1'&&mk[0][3]===1
    &&mk[1][1]===5&&mk[1][2]==='1'&&mk[1][3]===0
    &&mk[2][1]===0&&mk[2][2]==='0'&&mk[3][1]===0
    &&mk.every(m=>m[4].includes('当前组合')),JSON.stringify(mk.map(m=>m.slice(0,4))));
  const ind=[];
  await open(topic+'?exp=inductionCondition');
  ind.push(['cut',(await snap()).motion]);
  await pick('scene','magnet');const mg=await snap();
  ind.push(['magnet',mg.motion,mg.texts.filter(t=>/磁体运动 v|相对运动/.test(t)).length]);
  await pick('scene','cut');ind.push(['back',(await snap()).motion]);
  ok('3.6 参考站 electromagnetic-induction 两场景：切到磁体运动真联动教材自变量并显示 v 与相对运动说明',
    ind[0][1]==='leftright'&&ind[1][1]==='magnet'&&ind[1][2]===2
    &&ind[2][1]==='leftright'&&/让磁体动/.test(mg.status),JSON.stringify(ind));
  await open(topic+'?exp=motorContinuous&scene=wire&marks=none');const dm=await snap();
  await open(topic+'?exp=inductionCondition&scene=magnet&marks=field');const di=await snap();
  ok('3.7 深链还原走同一份联动：电动机 wire/none 与电磁感应 magnet/field 打开就是那一组',
    dm.motorScene==='wire'&&dm.marks==='none'&&dm.lines===0
    &&di.scene==='magnet'&&di.motion==='magnet'&&di.lines===5,
    JSON.stringify({dm:[dm.motorScene,dm.marks,dm.lines],di:[di.scene,di.motion,di.lines]}));
  await p.click('#em109Rec');const rec=await snap();
  const link=await p.evaluate(()=>window.__EM109__.link());
  ok('3.8 没有可拖探针的课只记「当前组合」，不伪造坐标与角度；链接带场景与标注档',
    rec.rec.length===1&&rec.rec[0].probe===false&&rec.rec[0].x===undefined
    &&rec.rec[0].a===undefined&&/磁生电/.test(rec.rec[0].tag)
    &&/scene=magnet/.test(link)&&/marks=field/.test(link),JSON.stringify(rec.rec));
  const notes=await p.evaluate(()=>window.__EM109__.notes());
  ok('3.9 反例：没进名单的课仍不显示工具条；说明里区分教材配套规矩、厂商作品与拓展边界，全程 0 页面错误',
    (await (async()=>{await open(topic+'?exp=electromagnet');return snap()})()).box==='none'
    &&/教材配套课件/.test(notes)&&/〔厂商作品页面/.test(notes)
    &&/〔拓展，不要求初中掌握〕/.test(notes)
    &&/磁感线用虚线画/.test(notes)&&pageErrs.length===0,
    JSON.stringify(pageErrs.slice(0,3)));
  /* 3.10 放大复核的自动化等价物：SVG 文字盒子不许相压（受力 F 曾压住磁体 S 字）。 */
  const overlaps=async u=>{await open(topic+u);return p.evaluate(()=>{
    const ts=[...document.querySelectorAll('#board text')].map(t=>{const r=t.getBBox();
      return {s:(t.textContent||'').trim(),x:r.x,y:r.y,w:r.width,h:r.height};}).filter(t=>t.s&&t.w>0&&t.h>0);
    const hits=[];
    for(let i=0;i<ts.length;i++)for(let j=i+1;j<ts.length;j++){
      const a=ts[i],c=ts[j],ox=Math.min(a.x+a.w,c.x+c.w)-Math.max(a.x,c.x),
        oy=Math.min(a.y+a.h,c.y+c.h)-Math.max(a.y,c.y);
      /* 阈值取 1px：wireForce 那处红线标签与虚线标注只压了 1.6px，取 2px 会漏掉。 */
      if(ox>1&&oy>1&&(ox*oy)/Math.min(a.w*a.h,c.w*c.h)>0.10)hits.push([a.s,c.s]);}
    return hits;});};
  const ov1=await overlaps('?exp=motorContinuous&scene=wire');
  const ov2=await overlaps('?exp=motorContinuous&scene=wire&marks=force');
  const ov3=await overlaps('?exp=wireForce');
  const ov4=await overlaps('?exp=wireForce&field=Sup');
  const arrow=await p.evaluate(()=>{
    const g=[...document.querySelectorAll('#board [data-em97-arrow]')].find(e=>e.textContent.includes('受力 F'));
    return g?g.querySelector('line')?.getAttribute('y1'):'';});
  const arrowMotor=(await (async()=>{await open(topic+'?exp=motorContinuous&scene=wire');
    return p.evaluate(()=>{const g=[...document.querySelectorAll('#board [data-em97-arrow]')]
      .find(e=>e.textContent.includes('受力 F'));return g?g.querySelector('line')?.getAttribute('y1'):'';});})());
  ok('3.10 放大复核：两处受力场景都不相压，受力箭头画在导线 ab 高度而不是磁体 S 字／磁感线标注上',
    ov1.length===0&&ov2.length===0&&ov3.length===0&&ov4.length===0
    &&arrow==='290'&&arrowMotor==='290',
    JSON.stringify({ov1,ov2,ov3,ov4,arrow,arrowMotor}));
  await br.close();
  console.log('\n=== 第一百一十一节：'+pass+' PASS / '+fail+' FAIL ===');
  process.exit(fail?1:0);
})();
