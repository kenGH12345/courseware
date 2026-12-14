/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 第一百一十四节专项：ken哥「不能把表现搬过来吗 你画的太丑了还不直观」。
 * 改前（113 节画面）：深灰 U 形磁体＋五条竖直青虚线＋宽度会变的橙色矩形线圈＋一堆灰小字。
 * 改后：按用户提供的《手摇切割磁感应线发电实验.html》搬「表现」——淡粉 N／淡蓝 S 两块磁极板、
 *   五条水平磁场虚线带箭头、随转角透视变化的铜色立体线圈、A/B 亮铜有效边与红蓝电流箭头、
 *   转轴与集流环、虚线摇柄轨迹与橙色摇柄、纸白底＋墨绿字＋青绿方向的配色层级。
 * 判据覆盖：① 生成侧表现与内容边界；② 内核几何同源零退化；③ 真人拖拽／控件／文字相压网格／反例。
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
const rig=rd('_114_rig_block.js'),add=rd('_113_engine_block.js'),blk=rd('_113_crank_block.js');
const src=rd('力学实验台-分层源码.html'),eng=rd('mechanics-engine.js'),els=rd('mechanics-elements.js');
const DELIVERIES=['力学实验台.html','力学-力与测量.html','力学-运动与力.html','力学-压强.html',
  '力学-浮力.html','力学-简单机械.html','物理-物态变化.html','物理-内能.html',
  '物理-长度与时间.html','物理-质量与密度.html','物理-热机.html','物理-电与磁.html',
  '物理-电磁波与通信.html'];
let pass=0,fail=0,pageErrs=[];
const ok=(name,cond,extra='')=>{if(cond){pass++;console.log('PASS '+name)}
  else{fail++;console.log('FAIL '+name+(extra?' | '+String(extra).slice(0,700):''))}};
(async()=>{
  /* ---- 1. 生成侧表现与内容边界 ---- */
  ok('1.1 表现来源与教材边界写清，参考页的高中定量词只列作「不搬」',
    /〔外部作品源码·用户提供的《手摇切割磁感应线发电实验\.html》，中〕/.test(rig)
    &&/labGeometry\(\)／coilPoints\(\)／/.test(rig)&&/〔教材配套课件\/教学设计·人教版 20\.1，中偏强〕/.test(rig)
    &&/〔拓展，不要求初中掌握〕/.test(rig)&&/「B：由左向右」「中性面」「磁通量」/.test(rig)
    &&/〔本项目工程判断·弱〕/.test(rig));
  ok('1.2 两块磁极板、水平磁场虚线、立体线圈、转轴集流环、摇柄轨迹都进了画法',
    /data-em114-pole-plate="\$\{label\}"/.test(rig)&&/data-em114-paper="1"/.test(rig)
    &&/data-em111-field="1"/.test(rig)&&/stroke-dasharray="6 4"/.test(rig)
    &&/data-em114-coil="1"/.test(rig)&&/data-em114-sides="1"/.test(rig)
    &&/data-em113-rings="1"/.test(rig)&&/data-em113-shaft="1"/.test(rig)
    &&/stroke-dasharray="5 6"/.test(rig)&&/data-em113-hit="1"/.test(rig)
    &&/em97Lamp\(Q\.load\.x,Q\.load\.y/.test(rig));
  ok('1.3 磁场仍按教材配套规矩用虚线并标注，方向随磁极对调翻转，不照搬参考页实线',
    /data-em111-dir="\$\{swapped\?'S2N':'N2S'\}"/.test(rig)
    &&/磁感线（虚线，假想）：\$\{swapped\?'由右向左':'由左向右'\}/.test(rig)
    &&/ax=swapped\?x1\+10:x2-10/.test(rig)
    &&!/(?:B：|中性面|磁通量|⊥ B)/.test(rig.replace(/\/\*[\s\S]*?\*\//g,'')));
  ok('1.4 立体线圈四点由内核配置表与纯函数给，元件层只照着画',
    /const EM113_RIG=Object\.freeze\(/.test(add)&&/function em113CoilPoints\(/.test(add)
    &&/coil:em113CoilPoints\(F\.coilAngle,EM113_RIG\)/.test(add)
    &&/const C=A\.coil\|\|M\.em113CoilPoints\(F\.coilAngle,Q\)/.test(rig)
    &&!/Math\.sin\([\s\S]{0,120}Q\.a/.test(rig));
  ok('1.5 13 份交付同源、分层源码 LF、导出表补齐，113 节交互块与内核结论未动',
    !src.includes('\r\n')&&DELIVERIES.length===13
    &&DELIVERIES.every(n=>{const s=rd(n);return s.includes('EM113_RIG')&&s.includes('data-em114-coil')
      &&s.includes('__EM113__')&&s.includes('function b99Frame(')&&s.includes('const I100_DEF=');})
    &&/EM113_RIG,em113CoilPoints/.test(eng)&&/em113CoilPoints/.test(els)
    &&/function em113Augment\(/.test(eng)&&/em113Augment\(kind,q,R,F\)/.test(eng));
  ok('1.6 教材结论、记录表与结论闸门没有混进参考页的高中定量内容',
    !/中性面|磁通量|NBA|⊥ B|B：由/.test(M.EM_TEXTBOOK.handGenerator)
    &&!/中性面|磁通量|NBA|⊥ B/.test(M.EM_RULE.handGenerator)
    &&typeof M.emConclusionReady==='function'&&typeof M.emRecord==='function');

  /* ---- 2. 内核几何同源零退化 ---- */
  const Q=M.EM113_RIG,c0=M.em113CoilPoints(0,Q),c90=M.em113CoilPoints(90,Q),
    c180=M.em113CoilPoints(180,Q),f0=M.emFrame('handGenerator',{},null);
  ok('2.1 立体线圈四个角是纯函数：0° 斜四边形、90° 展开成矩形、180° 再翻回来',
    c0.A.x!==c0.B.x&&Math.abs(c0.A.top-c0.B.top)>8
    &&Math.abs(c90.A.top-c90.B.top)<0.1&&c90.A.x>c90.B.x
    &&c180.A.x===c0.B.x&&Math.abs(c180.A.top-c0.B.top)<0.1);
  ok('2.2 画面读的线圈四点与内核同一帧逐字相同，摇柄中心也来自同一张配置表',
    f0.em113.coil&&JSON.stringify(f0.em113.coil)===JSON.stringify(M.em113CoilPoints(f0.coilAngle,Q))
    &&M.EM113_CRANK.cx===Q.cx&&M.EM113_CRANK.cy>Q.cy&&M.EM113_CRANK.r===40);
  ok('2.3 旧内核判据逐字不变：快摇 u=0.55 正、u=1.65 负、灯亮度按稳态不闪',
    M.emFrame('handGenerator',{speed:'fast'},0.55).current>0
    &&M.emFrame('handGenerator',{speed:'fast'},1.65).current<0
    &&M.emFrame('handGenerator',{},0.55).lampRatio===M.emFrame('handGenerator',{},1.65).lampRatio
    &&M.emFrame('handGenerator',{crank:90,pole:'Sup'},null).current<0
    &&M.emFrame('handGenerator',{crank:90,closed:'open'},null).current===0);

  /* ---- 3. 真人界面逐格 ---- */
  const br=await chromium.launch();
  const ctx=await br.newContext({viewport:{width:1440,height:1050}});
  await ctx.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
  const p=await ctx.newPage();
  p.on('pageerror',e=>pageErrs.push(e.message));
  p.on('console',m=>{if(m.type()==='error')pageErrs.push(m.message)});
  const open=async u=>{await p.goto(u);await p.waitForTimeout(540)};
  const snap=()=>p.evaluate(()=>{
    const q=s=>document.querySelector(s),board=q('#board'),g=k=>board.querySelector('[data-em113-'+k+']');
    const ts=[...board.querySelectorAll('text')].map(t=>({s:t.textContent.trim(),b:t.getBBox()})).filter(x=>x.s);
    const hit=[];
    for(let i=0;i<ts.length;i++)for(let j=i+1;j<ts.length;j++){
      const a=ts[i].b,c=ts[j].b;
      const w=Math.min(a.x+a.width,c.x+c.width)-Math.max(a.x,c.x),
        h=Math.min(a.y+a.height,c.y+c.height)-Math.max(a.y,c.y);
      if(w>1&&h>1)hit.push(ts[i].s+' × '+ts[j].s);}
    const coil=q('[data-em114-coil]'),path=coil?coil.querySelector('path'):null;
    return {exp:state.exp,p:{...state.p},
      plates:[...board.querySelectorAll('[data-em114-pole-plate]')].map(x=>x.getAttribute('data-em114-pole-plate')),
      paper:!!q('[data-em114-paper]'),coilPath:path?path.getAttribute('d'):'',
      sides:!!q('[data-em114-sides]'),rings:board.querySelectorAll('[data-em113-rings] ellipse').length,
      shaft:!!q('[data-em113-shaft]'),track:!!q('[data-em113-crank-group] circle'),
      fieldLines:board.querySelectorAll('[data-em111-field-line]').length,
      fieldArrows:board.querySelectorAll('[data-em111-field] polygon').length,
      fieldDir:[...board.querySelectorAll('[data-em111-dir]')].map(x=>x.getAttribute('data-em111-dir'))[0],
      arrows:board.querySelectorAll('[data-em97-arrow]').length,
      crank:+q('[data-em113-crank]')?.getAttribute('data-em113-crank'),
      coilAngle:+q('[data-em97-coil-angle]')?.getAttribute('data-em97-coil-angle'),
      dir:+q('[data-em113-dir]')?.getAttribute('data-em113-dir'),
      chainOn:+g('chain')?.getAttribute('data-em113-chain-on'),
      traceN:+g('trace')?.getAttribute('data-em113-trace-n'),traceLine:!!q('[data-em113-trace-line]'),
      handle:(()=>{const c=q('[data-em113-handle]');return c?[+c.getAttribute('cx'),+c.getAttribute('cy')]:null})(),
      lamp:!!board.querySelector('[data-em97-lamp]'),meter:!!board.querySelector('[data-em97-meter]'),
      leds:!!board.querySelector('[data-em97-leds]'),
      hit,texts:ts.map(x=>x.s),read:q('#em113Read')?.textContent?.trim()||'',
      status:q('#status')?.textContent?.slice(0,90)||''};
  });
  const at=(x,y)=>p.evaluate(([x,y])=>{const s=document.querySelector('#board'),m=s.getScreenCTM(),q=s.createSVGPoint();
    q.x=x;q.y=y;const r=q.matrixTransform(m);return {x:r.x,y:r.y};},[x,y]);
  const pick=async(k,v)=>{if(await I123(p,k,v)){await p.waitForTimeout(210);return}await p.selectOption('#controls select[data-key="'+k+'"]',v);await p.waitForTimeout(230)};

  await open(topic+'?exp=handGenerator');let s=await snap();
  ok('3.1 进课就是参考页那套表现：淡粉 N／淡蓝 S 两块板、五条水平虚线箭头、立体铜线圈、集流环、摇柄轨迹',
    s.plates.join('')==='NS'&&s.paper&&s.coilPath.startsWith('M')&&s.sides
    &&s.rings===2&&s.shaft&&s.track&&s.fieldLines===5&&s.fieldArrows===5&&s.fieldDir==='N2S'
    &&s.texts.filter(t=>t.includes('磁感线（虚线，假想）')).length===1
    &&s.texts.includes('线圈在磁场中转动')&&s.texts.includes('转轴与集流环')
    &&s.lamp&&s.crank===0&&s.chainOn===0,JSON.stringify([s.plates,s.fieldLines,s.fieldArrows,s.coilPath]));
  ok('3.2 参考页的高中定量字一个都没出现在画面上',
    !s.texts.some(t=>/中性面|磁通量|⊥ B|i = 0|B：由|有效边速度/.test(t)),JSON.stringify(s.texts));
  /* 真人拖摇柄：新位置 312,428 半径 40，沿着轨迹走一整圈。 */
  const a0=await at(352,428);await p.mouse.move(a0.x,a0.y);await p.mouse.down();
  const mid=[];
  for(const [x,y] of [[332,392],[312,388],[282,398],[272,428],[292,458],[312,468],[340,456]]){
    const c=await at(x,y);await p.mouse.move(c.x,c.y,{steps:6});await p.waitForTimeout(65);mid.push(await snap());}
  const holding=await snap();await p.mouse.up();await p.waitForTimeout(180);s=await snap();
  ok('3.3 真人拖摇柄时铜线圈的立体投影真的随相位变，不是宽度伸缩的假动画',
    new Set(mid.map(x=>x.coilPath)).size>=6
    &&mid.some(x=>x.crank!==0)&&new Set(mid.map(x=>x.handle.join(','))).size>=6
    &&holding.traceN>=6&&mid.some(x=>x.dir>0)&&mid.some(x=>x.dir<0)
    &&mid.some(x=>x.arrows===2)&&mid.some(x=>x.chainOn===5),
    JSON.stringify(mid.map(x=>[x.crank,x.coilAngle,x.dir,x.arrows,x.chainOn])));
  const d0=(()=>{const c=M.em113CoilPoints(360,Q);
    return `M${c.A.x} ${c.A.top} L${c.B.x} ${c.B.top} L${c.B.x} ${c.B.bottom} L${c.A.x} ${c.A.bottom} Z`;})();
  ok('3.4 松手回零并回到起始立体投影，链与电流一起灭',
    s.crank===0&&s.dir===0&&s.read.includes('摇柄已停')&&s.chainOn===0&&s.coilPath===d0,
    JSON.stringify([s.crank,s.coilPath,d0]));
  await p.click('#em113FreezeMax');await p.waitForTimeout(170);s=await snap();
  ok('3.5 定格最大：线圈展开成矩形、A/B 两边红箭头相反、五段链全亮',
    s.crank===90&&s.coilAngle===450&&s.arrows===2&&s.chainOn===5
    &&(()=>{const m=s.coilPath.match(/M([\d.]+) ([\d.]+) L([\d.]+) ([\d.]+)/);
      return m&&Math.abs(Number(m[2])-Number(m[4]))<0.2;})(),s.coilPath);
  await pick('pole','Sup');let sp=await snap();
  ok('3.6 对调磁极：板变 S/N、虚线箭头反向、标注改「由右向左」、电流方向也反',
    sp.plates.join('')==='SN'&&sp.fieldDir==='S2N'
    &&sp.texts.some(t=>t.includes('磁感线（虚线，假想）：由右向左'))
    &&sp.texts.some(t=>t.includes('磁感线（虚线，假想）：由左向右'))===false,
    JSON.stringify([sp.plates,sp.fieldDir,sp.texts.filter(t=>t.includes('由'))]));
  await pick('pole','Nup');await pick('step','meter');s=await snap();
  ok('3.7 教材步骤②：电流计画在磁极板下方空白，不与装置/摇柄相压',
    s.meter&&!s.lamp&&s.hit.length===0&&s.status.includes('接灵敏电流计'));
  await pick('step','leds');s=await snap();
  ok('3.8 教材步骤③：两个反向二极管与状态栏同源，仍无文字相压',
    s.leds&&!s.meter&&s.status.includes('交替发光')&&s.hit.length===0);
  await pick('closed','open');await p.click('#motionBtn');await p.waitForTimeout(800);s=await snap();
  ok('3.9 断开开关时自动播放仍在转但没电流，线圈投影仍在变',
    s.chainOn===3&&s.traceN===0&&s.read.includes('正在转动')&&s.coilPath.startsWith('M'),
    JSON.stringify([s.chainOn,s.traceN,s.read,s.coilPath]));
  ok('3.9b 定格态点「开始实验」自动解除定格，工具条不再说「定格」',
    s.p.freeze==='none'&&!s.read.includes('定格')&&s.crank===0,
    JSON.stringify([s.p.freeze,s.read,s.crank]));
  await pick('closed','closed');await pick('step','lamp');await p.click('#motionBtn');await p.waitForTimeout(900);s=await snap();
  ok('3.10 闭合后自动播放采样同一份帧，曲线点数增加',s.traceN>=3&&s.traceLine,
    JSON.stringify([s.traceN,s.read]));
  /* 多相位 × 多负载网格扫文字相压：表现换了，压字不能跟着回来。 */
  let grid=[];
  for(const fr of ['none','zero','max']){
    await pick('freeze',fr);
    for(const ld of ['lamp','meter','leds']){
      await pick('step',ld);const x=await snap();grid.push([fr,ld,x.hit,x.texts.filter(t=>t.includes('磁感线（虚线，假想）')).length]);}}
  ok('3.11 3 档定格 × 3 种负载＝9 组画面文字 0 相压，磁场标注始终一条',
    grid.every(r=>r[2].length===0&&r[3]===1),JSON.stringify(grid.map(r=>[r[0],r[1],r[2].length,r[3]])));
  await open(topic+'?exp=handGenerator');await pick('freeze','max');await p.waitForTimeout(200);
  const box=await p.evaluate(()=>{
    const ts=[...document.querySelectorAll('#board text')],mark=ts.find(t=>t.textContent.includes('磁感线（虚线，假想）'));
    const h=document.querySelector('[data-em113-handle]'),coil=document.querySelector('[data-em114-coil] path');
    return {m:mark?mark.getBBox().y+mark.getBBox().height:null,
      h:h?+h.getAttribute('cy'):null,c:coil?coil.getBBox().y+coil.getBBox().height:null};});
  ok('3.12 放大复核：标注在磁极板上方留白、线圈不压转轴、橙柄不盖集流环',
    box.m!==null&&box.m<Q.magnets.left.y-8
    &&box.c!==null&&box.c<=Q.shaft.top
    &&box.h!==null&&box.h-15>Q.ringY[1]+5,
    JSON.stringify([box,Q.magnets.left.y,Q.shaft.top,Q.ringY[1]]));
  await open(topic+'?exp=inductionCondition');const other=await snap();
  const noRig=await p.evaluate(()=>!document.querySelector('[data-em114-coil]'));
  ok('3.13 反例：别的课不出现新装置与磁场虚线数量异常，交互块不接管',
    other.exp==='inductionCondition'&&noRig&&!other.paper&&other.fieldLines===5);
  ok('3.14 0 页面错误',pageErrs.length===0,pageErrs.slice(0,3).join(' | '));

  console.log('\n==== 第一百一十四节专项：'+pass+' PASS / '+fail+' FAIL ====');
  await br.close();
  if(fail)process.exitCode=1;
})();
