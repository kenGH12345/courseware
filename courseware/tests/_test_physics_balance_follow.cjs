/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 第一百二十三节等价迁移：撤下拉／按钮归位后，判据读同一份 state.p 与画面锚点。
 * 第八十八节专项：6.1《用天平测量固体和液体的质量》两个真问题
 * 起因：ken哥 发两张截图说「天平上的物品没跟随移动」「步骤调整天平也没反应」。
 * 修复前实测：横梁 rotate(0)→rotate(-11.7)，左盘橡皮与右盘砝码的屏幕盒子一像素不动；
 * 六个教材步骤逐个真选，横梁恒 rotate(0)、游码恒零位、指针恒居中，只有高亮和状态栏前缀在变。
 * 判据按四格组织：① 教材依据与分层架构 ② 内核规则帧／过程帧
 * ③ 真人真点（含物品跟随托盘、反例、放大复核） ④ 交付、手机端与零退化。
 * 比较符一律不放宽：跟随就是屏幕坐标真的变，同步就是与托盘的相对偏移不漂。
 */
const {chromium}=require('playwright');
const I123=require('./_test_i123_bridge.cjs');
const {pathToFileURL}=require('url');
const path=require('path');
const fs=require('fs');
const file=pathToFileURL(path.join(__PROJECT_DIR__,'力学实验台.html')).href;
const html=f=>fs.readFileSync(path.join(__PROJECT_DIR__,f),'utf8');
const go=async(p,k)=>{await p.goto(file+'?exp='+k);await p.waitForTimeout(320)};
const sel=async(p,k,v)=>{if(await I123(p,k,v)){await p.waitForTimeout(160);return}await p.selectOption('#controls select[data-key="'+k+'"]',v);await p.waitForTimeout(160)};
let pass=0,fail=0;
const ok=(name,cond,extra='')=>{if(cond){pass++;console.log('PASS '+name)}
  else{fail++;console.log('FAIL '+name+(extra?' | '+String(extra).slice(0,600):''))}};
const E=require('../mechanics-engine.js');
const EL=require('../mechanics-elements.js');

/* 屏幕坐标（getBoundingClientRect）才看得见父级 rotate 的位移，getBBox 只看局部坐标 */
const grab=p=>p.evaluate(()=>{
  const q=s=>document.querySelector(s),at=(s,a)=>{const e=q(s);return e?e.getAttribute(a):null};
  const box=s=>{const e=q(s);if(!e)return null;const b=e.getBoundingClientRect();
    return [Math.round(b.x),Math.round(b.y),Math.round(b.width),Math.round(b.height)]};
  const ctr=s=>{const b=box(s);return b?[b[0]+b[2]/2,b[1]+b[3]/2]:null};
  const g=q('#board [data-e85-balance]');
  return {html:q('#board')?q('#board').innerHTML:'',
    beam:at('#board [data-e85-beam]','transform'),
    tilt:g?+g.getAttribute('data-e85-rig-tilt'):null,
    load:g?+g.getAttribute('data-e85-rig-load'):null,
    riderAt:g?+g.getAttribute('data-e85-rig-rider'):null,
    nut:g?+g.getAttribute('data-e85-rig-nut'):null,
    boxFlag:g?+g.getAttribute('data-e85-rig-box'):null,
    tool:q('#board [data-e85-rig-tool]')?q('#board [data-e85-rig-tool]').getAttribute('data-e85-tool'):'',
    toolNote:q('#board [data-e85-rig-tool]')?q('#board [data-e85-rig-tool]').getAttribute('data-e85-tool-note'):'',
    step:g?g.getAttribute('data-e85-step'):null,
    panL:ctr('#board [data-e85-pan="left"]'),panR:ctr('#board [data-e85-pan="right"]'),
    obj:ctr('#board [data-e85-object-shape]'),weight:ctr('#board [data-e85-weight="0"]'),
    rider:box('#board [data-e85-rider]'),nutEl:box('#board [data-e85-nut="0"]'),
    weightBox:box('#board [data-e85-weight-box]'),
    pointer:at('#board [data-e85-pointer]','x2'),
    motion:at('#board [data-e85-motion]','data-e85-motion'),
    hint:q('[data-e85-step-hint]')?q('[data-e85-step-hint]').textContent:'',
    motionHint:q('#motionHint')?q('#motionHint').textContent:'',
    control:typeof state!=='undefined'?state.p.step:'',
    status:q('#status')?q('#status').textContent:'',
    readout:q('#readout')?q('#readout').textContent:'',
    inBeam:!!q('#board [data-e85-beam] [data-e85-pan-load] [data-e85-object-shape]')
      ||q('#board [data-e85-beam] [data-e85-pan-load]')!==null,
    stepBtns:document.querySelectorAll('#board [data-e85-step][data-e85-step-on]').length,
    boxes:['[data-e85-card] rect','[data-e85-weight-box] rect','[data-e85-nut="0"]',
      '[data-e85-rig-tool]','[data-e85-step-hint]','[data-e85-beam]'].map(s=>{
      const e=q('#board '+s);if(!e)return null;const b=e.getBBox();
      return {s,x:Math.round(b.x),y:Math.round(b.y),w:Math.round(b.width),h:Math.round(b.height)};})};
});
const dist=(a,b)=>a&&b?Math.hypot(a[0]-b[0],a[1]-b[1]):null;
const rel=(a,b)=>a&&b?[a[0]-b[0],a[1]-b[1]]:null;
const setWeight=async(p,v)=>{
  await p.locator('#controls input[data-key="weights"]').evaluate((n,x)=>{
    n.value=x;n.dispatchEvent(new Event('input',{bubbles:true}))},String(v));
  await p.waitForTimeout(170);
};
(async()=>{
  const b=await chromium.launch();
  const p=await b.newPage({viewport:{width:1440,height:1000}});
  const errs=[];p.on('pageerror',e=>errs.push(String(e)));
  const src=html('力学实验台-分层源码.html'),eng=html('mechanics-engine.js'),elm=html('mechanics-elements.js');

  /* ---------- ① 教材依据与分层架构 ---------- */
  {
    const V=E.BALANCE_MEASURE_VIEW;
    ok('1.1 教材六步原文与顺序没被改掉（一放二拨三调四称五读六整）',
      Object.keys(V.steps).join(',')==='place,zero,adjust,weigh,read,tidy'
      &&V.steps.adjust.includes('平衡螺母')&&V.steps.tidy.includes('砝码归盒'));
    ok('1.2 内核静止帧输出 rig、过程帧读 base.rig，画法读 F.rig／MO.rig',
      eng.includes('const rig=Object.freeze({step:q.step')
      &&eng.includes('const R=base.rig,F=R.from,si=R.si;')
      &&elm.includes('const R=(MO&&MO.rig)||F.rig|'));
    ok('1.3 盘上物品真正写进 data-e85-beam 的 rotate 组（源码层级）',
      /s\+=`<g data-e85-beam="1" transform="rotate\(\$\{e85p\(tilt\)\} \$\{cx\} \$\{py\}\)">`\s*\+beam\+`<g data-e85-pan-load/.test(elm)
      &&elm.includes('load+=`<rect data-e85-object-shape="1"')
      &&elm.includes('load+=`<rect data-e85-weight="${i}"'));
    ok('1.4 画面步骤条由 bindLabProbes 配置化接上，复用控件的 onchange',
      src.includes("querySelectorAll('[data-e85-step][data-e85-step-on]')")
      &&src.includes("sel.dispatchEvent(new Event('change',{bubbles:true}))")
      &&src.includes('function bindLabProbes()'));
    ok('1.5 运动条提示按当前教材这一步给六条动作，不是一句通用话',
      src.includes("hint:p=>({place:'一放：")&&src.includes("tidy:'六整：")
      &&(src.match(/hint:p=>\(\{place:/g)||[]).length===1);
    ok('1.6 新增几何量仍挂课堂示意标注，没冒充教材实测数据',
      eng.includes('demo:V.demo')&&elm.includes('s+=e85notice(F.demo)')
      &&eng.includes('都是课堂示意量，沿用 F85_DEMO 标注'));
    ok('1.7 砝码／游码滑杆用 stepTo 声明自己的教材步骤，宿主通用联动不写实验名',
      src.includes("stepTo:'weigh'")&&src.includes("stepTo:'read'")
      &&src.includes('ctlCfg&&ctlCfg.stepTo&&state.p.step!==ctlCfg.stepTo')
      &&src.includes("stepSel.value=ctlCfg.stepTo")
      &&!src.includes("key==='weights'&&state.exp==='balanceMeasure'"));
    ok('1.8 四称与五读共用同一份游码读数位、动作示意由内核按步给',
      eng.includes('const riderAt=hasObject?q.rider:0;')
      &&eng.includes("const tool=['','镊子拨游码回零','','镊子加减砝码','砝码＋游码读数',''][si];")
      &&eng.includes('toolNote:R.toolNote')
      &&elm.includes('data-e85-tool-note='));
  }

  /* ---------- ② 内核规则帧／过程帧 ---------- */
  {
    const seq=['place','zero','adjust','weigh','read','tidy'];
    const P={weights:17.3,rider:2.4};
    const F=seq.map(s=>E.balanceMeasureFrame(Object.assign({},P,{step:s})));
    const sig=f=>[f.rig.tilt,f.rig.pointer,f.rig.riderAt,f.rig.hasObject,
      f.rig.weightCount,f.rig.nut,f.rig.boxOpen,f.rig.tool].join('/');
    ok('2.1 六步 rig 是六套器材状态，不是同一个状态贴六个标签',
      new Set(F.map(sig)).size===6, F.map((f,i)=>seq[i]+':'+sig(f)).join(' | '));
    ok('2.2 只有四称、五读 放物体和上砝码，一放/二拨/三调/六整 是空盘',
      F.map(f=>f.rig.hasObject).join(',')==='false,false,false,true,true,false'
      &&F.every(f=>f.rig.hasWeights===f.rig.hasObject));
    const diff=F[3].diff,tilt=Math.max(-12,Math.min(12,-diff*1.6));
    ok('2.3 四称/五读 横梁倾角与指针由同一份质量差给出，其余步骤水平居中',
      Math.abs(F[3].rig.tilt-Math.round(tilt*100)/100)<0.02
      &&Math.abs(F[4].rig.tilt-F[3].rig.tilt)<0.01
      &&[0,1,2,5].every(i=>F[i].rig.tilt===0&&F[i].rig.pointer===0)
      &&Math.abs(F[3].rig.pointer)>1);
    /* 第九十节等价迁移：教材四称「加减砝码并移动游码」，四称与五读都在读数刻度；
     * 比较符仍是严格等值，只把「五读才有」改成「有载荷的两步才有」。 */
    ok('2.4 四称与五读 游码都在读数刻度、空盘四步归零、三调螺母才旋进、六整砝码盒才打开',
      F[3].rig.riderAt===2.4&&F[4].rig.riderAt===2.4
      &&[0,1,2,5].every(i=>F[i].rig.riderAt===0)
      &&F[2].rig.nut>0&&[0,1,3,4,5].every(i=>F[i].rig.nut===0)
      &&F[5].rig.boxOpen===true&&[0,1,2,3,4].every(i=>F[i].rig.boxOpen===false));
    ok('2.5 每步的 from 是这一步动作的起点，不是复制终态',
      F[1].rig.from.riderAt===2.4&&F[2].rig.from.tilt===6
      &&F[3].rig.from.hasObject===false&&F[3].rig.from.tilt===0
      &&F[4].rig.from.riderAt===0&&F[4].rig.from.hasObject===true
      &&F[5].rig.from.hasWeights===true&&F[5].rig.from.boxOpen===false);
    const dur=E.f85motionDuration('balanceMeasure',{});
    let bad=[];
    for(const s of seq){
      const f=E.balanceMeasureFrame(Object.assign({},P,{step:s}));
      const m=E.f85motionFrame('balanceMeasure',Object.assign({},P,{step:s}),dur).motion;
      const a=[f.rig.tilt,f.rig.pointer,f.rig.riderAt,f.rig.nut,f.rig.boxOpen,
        f.rig.hasObject,f.rig.weightCount],
        z=[m.rig.tilt,m.rig.pointer,m.rig.riderAt,m.rig.nut,m.rig.boxOpen,
          m.rig.hasObject,m.rig.weightCount];
      if(a.some((v,i)=>v!==z[i]))bad.push(s+':'+JSON.stringify({a,z}));
    }
    ok('2.6 六步过程帧跑完都与静止帧同一套器材状态（严格收敛，不是近似）',
      bad.length===0,bad.join(' | '));
    const weigh=[0,0.1,0.35,0.8,1.5,2.6].map(u=>
      E.f85motionFrame('balanceMeasure',Object.assign({},P,{step:'weigh'}),u).motion);
    ok('2.7 四称过程：物体砝码先上盘、横梁再按质量差渐偏，不出现空盘大倾角',
      weigh.every(m=>!(m.rig.tilt<-4&&!m.rig.hasObject))
      &&weigh[0].rig.tilt>-2&&weigh[weigh.length-1].rig.hasObject===true);
    const read=[0,0.65,1.3,1.95,2.6].map(u=>
      E.f85motionFrame('balanceMeasure',Object.assign({},P,{step:'read'}),u).motion.rig.riderAt);
    ok('2.8 五读过程：游码从零刻度单调滑到 2.4 g 读数刻度',
      read.every((v,i)=>i===0||v>=read[i-1])&&read[0]===0&&read[4]===2.4);
    const adj=[0,0.65,1.3,2.6].map(u=>
      E.f85motionFrame('balanceMeasure',Object.assign({},P,{step:'adjust'}),u).motion);
    ok('2.9 三调过程：螺母从 0 旋进、横梁从 6° 收敛到水平',
      adj[0].rig.nut===0&&adj[3].rig.nut===0.6
      &&adj[0].rig.tilt>4&&Math.abs(adj[3].rig.tilt)<0.01);
    ok('2.10 静止帧 motion 仍为 null，换步骤不改课本读数与状态栏',
      F.every(f=>f.motion===undefined||f.motion===null)
      &&new Set(F.map(f=>f.measured)).size===1
      &&new Set(F.map(f=>f.statusText.split('；')[1])).size===1);
    /* 第九十节：ken哥 问「天平的砝码跟游标不会有联动吗」。数值层一直联动，
     * 缺的是画面层：四称的游码停在零位而状态栏写「游码 +2.4 g」。 */
    const combos=[[10,2.4],[12,0.4],[7.4,5]];
    const all=combos.map(([w,r])=>E.balanceMeasureFrame({step:'read',weights:w,rider:r}));
    ok('2.11 砝码＋游码共同凑平衡：三组搭配都给 12.4 g、横梁水平、游码位置各不同',
      all.every(f=>f.measured===12.4&&f.balanced&&f.rig.tilt===0)
      &&new Set(all.map(f=>f.rig.riderAt)).size===3
      &&E.balanceMeasureFrame({step:'weigh',weights:10,rider:2.4}).rig.riderAt===2.4);
    const six=seq.map(s=>E.balanceMeasureFrame({step:s}));
    ok('2.12 六步动作示意分开：二拨≠一放、四称≠五读，过程帧跑完也带说明',
      six[1].rig.tool!==six[0].rig.tool&&six[3].rig.tool!==six[4].rig.tool
      &&six[3].rig.toolNote.includes('加减砝码')&&six[4].rig.toolNote.includes('游码左端')
      &&E.f85motionFrame('balanceMeasure',{step:'read'},dur).motion.rig.toolNote===six[4].rig.toolNote);
  }

  /* ---------- ③ 真人真点 ---------- */
  await go(p,'balanceMeasure');
  await sel(p,'step','weigh');
  const flat=await grab(p);
  await setWeight(p,17.3);
  const tilt=await grab(p);
  ok('3.1 改砝码让横梁真的转起来，盘上橡皮和砝码的屏幕坐标都跟着变',
    flat.beam!==tilt.beam&&flat.obj&&tilt.obj&&flat.weight&&tilt.weight
    &&dist(flat.obj,tilt.obj)>5&&dist(flat.weight,tilt.weight)>5,
    JSON.stringify({flat:[flat.beam,flat.obj,flat.weight],tilt:[tilt.beam,tilt.obj,tilt.weight]}));
  const r0=rel(flat.obj,flat.panL),r1=rel(tilt.obj,tilt.panL),
    w0=rel(flat.weight,flat.panR),w1=rel(tilt.weight,tilt.panR);
  ok('3.2 物品与左右托盘保持固定相对位置（同一 rotate 组，不再悬空）',
    Math.abs(r0[0]-r1[0])<12&&Math.abs(r0[1]-r1[1])<12
    &&Math.abs(w0[0]-w1[0])<12&&Math.abs(w0[1]-w1[1])<12
    &&tilt.inBeam,JSON.stringify({r0,r1,w0,w1}));
  ok('3.3 DOM 层级：物体砝码的父组就是旋转的横梁组',
    await p.evaluate(()=>{
      const o=document.querySelector('#board [data-e85-object-shape]'),
        w=document.querySelector('#board [data-e85-weight="0"]'),
        g=document.querySelector('#board [data-e85-beam]');
      return !!o&&!!w&&!!g&&g.contains(o)&&g.contains(w)
        &&g.getAttribute('transform').startsWith('rotate(')}));
  /* 动效两个时刻，物品随托盘一起走 */
  await p.click('#motionBtn');await p.waitForTimeout(420);
  const m1=await grab(p);await p.waitForTimeout(620);
  const m2=await grab(p);
  ok('3.4 动效两时刻横梁、物体、砝码连续变化，物品始终贴着托盘',
    m1.beam!==m2.beam&&m1.obj&&m2.obj&&dist(m1.obj,m2.obj)>1
    &&m1.weight&&m2.weight&&dist(m1.weight,m2.weight)>1
    &&Math.abs(rel(m1.obj,m1.panL)[1]-rel(m2.obj,m2.panL)[1])<12,
    JSON.stringify({m1:[m1.beam,m1.obj,m1.weight],m2:[m2.beam,m2.obj,m2.weight]}));
  await p.waitForTimeout(2100);
  const done=await grab(p);
  ok('3.5 动效跑完回到这一组砝码的静止器材状态（横梁 -11.7°、盘上有物体）',
    Math.abs(done.tilt+11.68)<0.05&&done.load===1&&done.obj!==null);
  /* 六步逐个真选：装置几何真的换 */
  const seq=['place','zero','adjust','weigh','read','tidy'],states=[];
  for(const s of seq){await sel(p,'step',s);states.push(await grab(p))}
  const sigs=states.map(g=>[g.tilt,g.load,g.riderAt,g.nut,g.boxFlag,g.tool,
    g.rider?g.rider[0]:null,g.nutEl?g.nutEl[0]:null,!!g.weightBox].join('/'));
  ok('3.6 六个教材步骤逐个真选，装置几何换出六套不同状态（不是只换高亮）',
    new Set(sigs).size===6&&states[2].nut>0&&states[3].load===1
    &&states[4].riderAt===2.4&&states[5].boxFlag===1,sigs.join(' | '));
  ok('3.7 步骤条高亮、控件值、画面 rig、状态栏前缀同源',
    states.every((g,i)=>g.control===seq[i]&&g.step===seq[i]&&g.stepBtns===6)
    &&states[2].status.includes('三调')&&states[4].status.includes('五读'));
  /* 画面里步骤条真人真点 */
  await sel(p,'step','read');
  const before=await grab(p);
  await p.locator('#board [data-e85-step="adjust"][data-e85-step-on]').click({force:true});
  await p.waitForTimeout(180);
  const clicked=await grab(p);
  ok('3.8 画面里点「三调 平衡」真人真点：控件、螺母、装置一起响应',
    clicked.control==='adjust'&&clicked.step==='adjust'
    &&clicked.nut>before.nut&&clicked.nutEl&&before.nutEl
    &&Math.abs(clicked.nutEl[0]-before.nutEl[0])>=5
    &&clicked.status.includes('三调')&&clicked.load===0,
    JSON.stringify({before:[before.control,before.nut,before.nutEl],clicked:[clicked.control,clicked.nut,clicked.nutEl]}));
  await p.locator('#board [data-e85-step="read"][data-e85-step-on]').click({force:true});
  await p.waitForTimeout(180);
  const readClick=await grab(p);
  ok('3.9 画面里点「五读」游码真的滑到读数刻度，控件同源',
    readClick.control==='read'&&readClick.riderAt===2.4
    &&readClick.rider&&clicked.rider&&Math.abs(readClick.rider[0]-clicked.rider[0])>90);
  await p.locator('#board [data-e85-step="tidy"][data-e85-step-on]').click({force:true});
  await p.waitForTimeout(180);
  const tidy=await grab(p);
  ok('3.10 画面里点「六整」砝码归盒、盘上清空、游码归零、横梁回水平',
    tidy.boxFlag===1&&!!tidy.weightBox&&tidy.obj===null&&tidy.weight===null
    &&tidy.riderAt===0&&tidy.tilt===0&&tidy.load===0);
  /* 反例 */
  const still=await grab(p);await p.waitForTimeout(1200);
  const still2=await grab(p);
  ok('3.11 反例：静止态等 1.2 秒画面一字不变（不是 CSS 假动画撑场）',
    still.html===still2.html);
  await p.locator('#board [data-e85-base]').click({force:true});await p.waitForTimeout(150);
  ok('3.12 反例：点装置底座不会乱换步骤（只精确匹配步骤条）',
    (await grab(p)).control==='tidy');
  /* 三调过程真点 */
  await p.locator('#board [data-e85-step="adjust"][data-e85-step-on]').click({force:true});
  await p.waitForTimeout(150);
  await p.click('#motionBtn');await p.waitForTimeout(380);
  const a1=await grab(p);await p.waitForTimeout(620);
  const a2=await grab(p);await p.waitForTimeout(1900);
  const a3=await grab(p);
  ok('3.13 三调过程真点：横梁摆动收敛、螺母旋进，跑完回到水平居中',
    a1.beam!==a2.beam&&a1.nutEl&&a2.nutEl&&a1.nutEl[0]!==a2.nutEl[0]
    &&Math.abs(a3.tilt)<0.01&&a3.pointer==='470',
    JSON.stringify({a1:[a1.beam,a1.nutEl],a2:[a2.beam,a2.nutEl],a3:[a3.beam,a3.pointer]}));
  ok('3.14 每步运动条提示按这一步的教材动作写，不串场',
    states[2].motionHint.includes('三调')&&states[4].motionHint.includes('五读')
    &&states[5].motionHint.includes('六整'),states[2].motionHint);
  /* 改砝码＝换了实验条件，课本读数当然要跟着变；不该变的是「动画期间／换步骤期间」。 */
  ok('3.15 动画与换步骤不改写课本读数，改砝码时读数区与状态栏同源更新',
    flat.readout.includes('12.4')&&tilt.readout.includes('17.3')&&tilt.readout.includes('19.7')
    &&done.readout===tilt.readout
    &&new Set(states.map(g=>g.readout)).size===1
    &&states.every(g=>g.status.includes('= 19.7 g')),
    JSON.stringify({flat:flat.readout,tilt:tilt.readout,done:done.readout}));
  /* 放大复核：新增元素不压读数卡、步骤条、状态栏 */
  {
    const bad=[];
    for(const s of ['place','adjust','weigh','read','tidy']){
      await sel(p,'step',s);const g=await grab(p);
      const card=g.boxes.find(x=>x&&x.s==='[data-e85-card] rect');
      if(!card)continue;
      for(const x of g.boxes){
        if(!x||x.s==='[data-e85-card] rect'||x.s==='[data-e85-beam]')continue;
        const hit=x.x<card.x+card.w&&x.x+x.w>card.x&&x.y<card.y+card.h&&x.y+x.h>card.y;
        const outside=x.x<0||x.y<0||x.x+x.w>960||x.y+x.h>600;
        const onSteps=x.y>=68&&x.y<=96&&x.x<936;
        if(hit||outside||onSteps)bad.push(s+':'+JSON.stringify(x));
      }
    }
    ok('3.16 放大复核：砝码盒／螺母／步骤提示不压读数卡、不压步骤条、不越 960×600 画布',
      bad.length===0,bad.join(' | '));
  }
  ok('3.17 全程 0 页面错误',errs.length===0,errs.slice(0,3).join('/'));
  /* 二拨的静态终态与一放同样是空盘水平，教材动作靠「开始实验」看游码被拨回零 */
  await sel(p,'step','zero');
  const z0=await grab(p);
  await p.click('#motionBtn');await p.waitForTimeout(420);
  const z1=await grab(p);await p.waitForTimeout(2200);
  const z2=await grab(p);
  ok('3.18 二拨点「开始实验」游码从 2.4 g 读数位真的拨回零，镊子看得见',
    z0.tool.includes('镊子')&&z0.riderAt===0
    &&z1.rider&&z2.rider&&z1.rider[0]!==z2.rider[0]
    &&Math.abs(z2.rider[0]-z0.rider[0])<3&&z2.riderAt===0,
    JSON.stringify({z0:z0.rider,z1:z1.rider,z2:z2.rider,tool:z0.tool}));
  /* 放大复核反补：截图里镊子标注压标尺、游码说明被斜梁和右螺母穿过，
   * 这两处必须用 getBBox 逐对相交判据锁住，不能靠目视说「差不多」。 */
  {
    const bad=[];
    for(const s of ['zero','weigh']){
      await sel(p,'step',s);
      if(s==='weigh')await setWeight(p,17.3);
      const r=await p.evaluate(()=>{
        const B=q=>{const e=document.querySelector('#board '+q);if(!e)return null;
          const b=e.getBBox();return [b.x,b.y,b.width,b.height]};
        const t=[...document.querySelectorAll('#board text')].find(x=>x.textContent.includes('游码标尺'));
        let tb=null;if(t){const b=t.getBBox();tb=[b.x,b.y,b.width,b.height]}
        const hit=(a,c)=>a&&c&&a[0]<c[0]+c[2]&&a[0]+a[2]>c[0]&&a[1]<c[1]+c[3]&&a[1]+a[3]>c[1];
        const tool=B('[data-e85-rig-tool]'),beam=B('[data-e85-beam]'),scale=B('[data-e85-scale]'),
          base=B('[data-e85-base]'),pan=B('[data-e85-pan="right"]'),nut=B('[data-e85-nut="1"]');
        return {tool,tb,
          toolHits:[['beam',beam],['scale',scale],['base',base],['pan',pan]]
            .filter(([,c])=>hit(tool,c)).map(([k])=>k).join(','),
          textHits:[['beam',beam],['nut',nut]].filter(([,c])=>hit(tb,c)).map(([k])=>k).join(',')};
      });
      if(r.toolHits||r.textHits)bad.push(s+':'+JSON.stringify(r));
    }
    ok('3.19 放大复核：镊子示意与游码说明不压横梁／标尺／托盘／底座／平衡螺母',
      bad.length===0,bad.join(' | '));
  }
  /* 贴合判据：物品与托盘同在一个 rotate 组，局部 bbox 直接可比，
   * 底边必须落在盘面上、水平位置必须在盘沿内，不许悬空也不许陷进盘里。 */
  {
    const bad=[];
    for(const [st,obj] of [['weigh','eraser'],['weigh','beakerWater'],['read','pencil']]){
      await sel(p,'object',obj);await sel(p,'step',st);
      const r=await p.evaluate(()=>{
        const B=q=>{const e=document.querySelector('#board '+q);if(!e)return null;
          const b=e.getBBox();return [b.x,b.y,b.width,b.height]};
        return {o:B('[data-e85-object-shape]'),w:B('[data-e85-weight="0"]'),
          l:B('[data-e85-pan="left"]'),rr:B('[data-e85-pan="right"]')};
      });
      const gapO=r.o&&r.l?Math.abs((r.o[1]+r.o[3])-(r.l[1])):99,
        gapW=r.w&&r.rr?Math.abs((r.w[1]+r.w[3])-(r.rr[1])):99,
        inL=r.o&&r.l&&r.o[0]+r.o[2]/2>r.l[0]&&r.o[0]+r.o[2]/2<r.l[0]+r.l[2],
        inR=r.w&&r.rr&&r.w[0]+r.w[2]/2>r.rr[0]&&r.w[0]+r.w[2]/2<r.rr[0]+r.rr[2];
      if(gapO>6||gapW>6||!inL||!inR)
        bad.push(st+'/'+obj+':'+JSON.stringify({gapO,gapW,inL,inR,r}));
    }
    ok('3.20 盘上物品与砝码都正坐在各自托盘面上（固体／烧杯／铅笔三种物体）',
      bad.length===0,bad.join(' | '));
  }
  /* 🔴 ken哥 又说「质量实验调砝码 天平不会动」：默认落在一放，拖砝码只改数字。
   * 这里用真鼠标拖滑杆（不是注入状态），量装置／步骤条／下拉框／状态栏／读数同源。 */
  await go(p,'balanceMeasure');
  const d0=await grab(p);
  const sl=p.locator('#controls input[data-key="weights"]');
  await sl.scrollIntoViewIfNeeded();     // 控件在 1000px 首屏下方，不滚进视口鼠标够不着
  const bb=await sl.boundingBox();
  await p.mouse.move(bb.x+bb.width*0.12,bb.y+bb.height/2);
  await p.mouse.down();
  await p.mouse.move(bb.x+bb.width*0.62,bb.y+bb.height/2,{steps:10});
  await p.mouse.up();await p.waitForTimeout(220);
  const d1=await grab(p);
  ok('3.21 一放页真鼠标拖砝码：自动进四称，物体砝码上盘、横梁按差倾斜、控件与读数同源',
    d0.step==='place'&&d0.beam==='rotate(0 470 300)'&&d0.obj===null
    &&d1.step==='weigh'&&d1.control==='weigh'&&d1.load===1
    &&d1.beam!==d0.beam&&Math.abs(d1.tilt)>1
    &&d1.obj!==null&&d1.weight!==null
    &&d1.status.includes('四称')&&d1.readout!==d0.readout,
    JSON.stringify({d0:[d0.step,d0.beam,d0.readout],d1:[d1.step,d1.beam,d1.tilt,d1.readout]}));
  {
    const bad=[];
    for(const st of ['place','zero','adjust','weigh','read','tidy']){
      await go(p,'balanceMeasure');await sel(p,'step',st);
      const a=await grab(p);await setWeight(p,60);const c=await grab(p);
      if(a.beam===c.beam||Math.abs(c.tilt)<1||c.step!=='weigh'
        ||c.control!=='weigh'||c.obj===null||!c.status.includes('四称'))
        bad.push(st+':'+JSON.stringify({a:[a.step,a.beam],c:[c.step,c.beam,c.tilt]}));
    }
    ok('3.22 六个教材步骤下拖砝码，天平都真的动（不再有四步是假控件）',
      bad.length===0,bad.join(' | '));
  }
  await go(p,'balanceMeasure');
  const ri0=await grab(p);
  await p.locator('#controls input[data-key="rider"]').evaluate((n,x)=>{
    n.value=x;n.dispatchEvent(new Event('input',{bubbles:true}))},'4.2');
  await p.waitForTimeout(200);
  const ri1=await grab(p);
  ok('3.23 一放页拖游码：自动进五读，游码滑到 4.2 g 刻度且控件同源',
    ri0.step==='place'&&ri1.step==='read'&&ri1.control==='read'
    &&ri1.riderAt===4.2&&ri1.rider&&ri0.rider&&ri1.rider[0]!==ri0.rider[0]
    &&ri1.load===1&&ri1.status.includes('五读'));
  const nc0=await grab(p);await p.waitForTimeout(1200);
  const nc1=await grab(p);
  ok('3.24 反例：不碰滑杆等 1.2 秒，步骤与装置都不自己跳（不是靠定时器撑场）',
    nc0.step===nc1.step&&nc0.beam===nc1.beam&&nc0.html===nc1.html);
  /* 第九十节真人真点：砝码与游码不是两个各说各话的滑杆 */
  await go(p,'balanceMeasure');await setWeight(p,17.3);
  const c0=await grab(p);
  ok('3.25 四称拖砝码后画面游码已在 2.4 g 刻度，与状态栏／读数区同源（不再停在零位）',
    c0.step==='weigh'&&c0.riderAt===2.4&&c0.rider&&c0.rider[0]>500
    &&c0.status.includes('游码 +2.4 g')&&c0.readout.includes('游码 / g2.4')
    &&c0.tool.includes('镊子')&&c0.toolNote.includes('加减砝码'),
    JSON.stringify({riderAt:c0.riderAt,rider:c0.rider,tool:c0.tool}));
  await p.locator('#controls input[data-key="rider"]').evaluate((n,x)=>{
    n.value=x;n.dispatchEvent(new Event('input',{bubbles:true}))},'4.2');
  await p.waitForTimeout(200);
  const c1=await grab(p);
  ok('3.26 再拖游码，游码画面滑动、横梁与读数一起变，砝码个数不变（真联动）',
    c1.step==='read'&&c1.riderAt===4.2&&c1.rider&&c0.rider&&c1.rider[0]!==c0.rider[0]
    &&c1.beam!==c0.beam&&c1.readout!==c0.readout&&c1.status.includes('4.2 g')
    &&c1.tool.includes('读数')&&c1.toolNote.includes('游码左端'),
    JSON.stringify({c0:[c0.beam,c0.readout],c1:[c1.beam,c1.readout]}));
  {
    const bad=[];
    for(const [w,r] of [[10,2.4],[12,0.4],[7.4,5]]){
      await go(p,'balanceMeasure');await setWeight(p,w);
      await p.locator('#controls input[data-key="rider"]').evaluate((n,x)=>{
        n.value=x;n.dispatchEvent(new Event('input',{bubbles:true}))},String(r));
      await p.waitForTimeout(180);
      const g=await grab(p);
      if(Math.abs(g.tilt)>0.01||!g.readout.includes('12.4')||g.riderAt!==r)
        bad.push(w+'/'+r+':'+JSON.stringify({tilt:g.tilt,readout:g.readout,riderAt:g.riderAt}));
    }
    ok('3.27 三组「砝码＋游码」补平搭配，画面横梁都水平、读数都 12.4 g',
      bad.length===0,bad.join(' | '));
  }
  {
    const tips=[];
    for(const st of seq){await go(p,'balanceMeasure');await sel(p,'step',st);tips.push(await grab(p))}
    ok('3.28 六步示意卡按教材动作分开，四称／五读终态相同也看得出在做不同动作',
      tips[3].tool.includes('镊子')&&tips[3].toolNote.includes('加减砝码')
      &&tips[4].tool.includes('读数')&&tips[4].toolNote.includes('游码左端')
      &&tips[3].tool!==tips[4].tool
      &&tips[0].tool===''&&tips[2].tool===''&&tips[5].tool===''
      &&tips[1].tool.includes('镊子'));
    ok('3.29 反例：一放／二拨／三调／六整 游码仍归零，不因砝码数值冒出读数位',
      [0,1,2,5].every(i=>tips[i].riderAt===0));
  }

  /* ---------- ④ 交付、手机端与零退化 ---------- */
  {
    const main=html('力学实验台.html'),topic=html('物理-质量与密度.html');
    ok('4.1 总复习版与质量密度单文件都内联了 rotate 组与步骤条点击',
      main.includes('data-e85-pan-load')&&main.includes('[data-e85-step][data-e85-step-on]')
      &&topic.includes('data-e85-pan-load')&&topic.includes('[data-e85-step][data-e85-step-on]')
      &&!main.includes('src="mechanics-elements.js"'));
    const tf=pathToFileURL(path.join(__PROJECT_DIR__,'物理-质量与密度.html')).href;
    await p.goto(tf+'?exp=balanceMeasure');await p.waitForTimeout(320);
    const t0=await grab(p);
    await p.locator('#board [data-e85-step="weigh"][data-e85-step-on]').click({force:true});
    await p.waitForTimeout(170);
    const t1=await grab(p);
    ok('4.2 主题单文件里天平页也能真人真点步骤条，装置同源',
      t0.control==='place'&&t1.control==='weigh'&&t1.load===1&&t1.obj!==null);
    await p.setViewportSize({width:390,height:844});
    await go(p,'balanceMeasure');
    const small=await grab(p);
    await p.locator('#board [data-e85-step="read"][data-e85-step-on]').click({force:true});
    await p.waitForTimeout(170);
    /* 123 节：记录按钮在做中学第 ② 步卡，先切 tab 再判可见。 */
    await p.click('#stepTab2'); await p.waitForTimeout(120);
    ok('4.3 390px 手机端：无横向溢出、控件在、步骤条仍能点、游码仍滑到读数位',
      (await p.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+2))
      &&small.control==='place'&&(await grab(p)).riderAt===2.4
      &&await p.locator('#labRec').isVisible());
    await p.setViewportSize({width:1440,height:1000});
    await go(p,'magnetBall');
    ok('4.4 旧实验零退化：7.1 两条教材演示、五课锚点、做中学闭环都还在',
      await p.locator('#board [data-f87-magnet-ball]').count()===1
      &&await p.evaluate(()=>typeof MechanicsEngine.balanceMeasureFrame==='function'
        &&typeof MechanicsEngine.magnetBallFrame==='function'
        &&EXPS.balanceMeasure&&EXP_KINDS.balanceMeasure)
      &&await go(p,'balanceMeasure').then(()=>p.locator('#labRec').count())===1);
    /* ken哥 这一轮打开的正是主题单文件，默认落在一放：拖砝码也必须动 */
    await p.goto(tf);await p.waitForTimeout(320);
    const s0=await grab(p);await setWeight(p,60);const s1=await grab(p);
    ok('4.5 主题单文件默认打开就拖砝码，天平同样真的动（当前打开的那一页）',
      s0.step==='place'&&s0.beam==='rotate(0 470 300)'
      &&s1.step==='weigh'&&s1.control==='weigh'&&s1.beam!==s0.beam
      &&Math.abs(s1.tilt)>1&&s1.obj!==null&&s1.status.includes('四称'),
      JSON.stringify({s0:[s0.step,s0.beam],s1:[s1.step,s1.beam,s1.tilt]}));
  }
  console.log('\n结果：'+(fail===0?'ALL PASS  ':'FAIL  ')+pass+' PASS / '+fail+' FAIL');
  await b.close();
  process.exit(fail===0?0:1);
})().catch(e=>{console.error(e);process.exit(1)});
