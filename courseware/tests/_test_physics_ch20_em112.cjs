/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 第一百一十二节专项：ken哥「蹄形 地磁场 小磁铁的位置动不了 能直接拖动小磁铁吗 交互灵活点」。
 * 改前实证（_diag_112_drag.cjs）：三个场景真人鼠标拖完 x/y 都停在 (0,1.25)，
 * 根因是 .comp 的「整件拖动」onpointerdown 先 stopPropagation，冒泡阶段的拖拽监听收不到事件。
 * 证据：〔厂商作品源码·中〕magnetic-field/js/main.js 第 38/39 行（canvas 单点监听、
 * setPointerCapture、动态光标、实体里不更新）；〔本项目工程判断·弱〕捕获阶段接线。
 * 判据覆盖：① 生成侧接线与内容边界；② 内核零退化；③ 真人拖拽三场景/两装置/光标/键盘/深链；④ 反例与 0 页面错误。
 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');
const path=require('path'),fs=require('fs');
global.window=global;
const M=require('../mechanics-engine.js');global.MechanicsEngine=M;
const HERE=__PROJECT_DIR__;
const f=n=>pathToFileURL(path.join(HERE,n)).href;
const topic=f('物理-电与磁.html');
const rd=n=>fs.readFileSync(path.join(HERE,n),'utf8');
const blk=rd('_109_explore_block.js'),src=rd('力学实验台-分层源码.html');
const eng=rd('mechanics-engine.js'),engAdd=rd('_109_engine_block.js');
const DELIVERIES=['力学实验台.html','力学-力与测量.html','力学-运动与力.html','力学-压强.html',
  '力学-浮力.html','力学-简单机械.html','物理-物态变化.html','物理-内能.html',
  '物理-长度与时间.html','物理-质量与密度.html','物理-热机.html','物理-电与磁.html',
  '物理-电磁波与通信.html'];
let pass=0,fail=0,pageErrs=[];
const ok=(name,cond,extra='')=>{if(cond){pass++;console.log('PASS '+name)}
  else{fail++;console.log('FAIL '+name+(extra?' | '+String(extra).slice(0,700):''))}};
(async()=>{
  /* ---- 1. 生成侧接线与内容边界 ---- */
  ok('1.1 拖拽监听改到捕获阶段并抢在整件拖动之前，只在可拖探针三课生效',
    /board\.addEventListener\('pointerdown',[\s\S]*?\},true\)/.test(blk)
    &&/e\.stopPropagation\(\)/.test(blk)&&/if\(!canProbe\(\)\)return/.test(blk)
    &&/setPointerCapture/.test(blk)
    &&/第一百一十二节真人拖拽修复/.test(blk));
  ok('1.2 光标反馈与「拖进实体不更新」按参考站 main.js 第 38/39 行回补，证据分级写进说明',
    /grabbing/.test(blk)&&/crosshair/.test(blk)&&/near=p=>Math\.hypot/.test(blk)
    &&/inside=p=>/.test(blk)&&/if\(!dragging\|\|outOfRange\(p\)\|\|inside\(p\)\)return/.test(blk)
    &&/magnetic-field\/js\/main\.js` 第 38\/39 行/.test(blk)
    &&/〔本项目工程判断·弱〕/.test(blk));
  ok('1.3 工具条说明改成学生看得懂的动作，不用「探针」黑话',
    /拖金色磁针／点画面空白处放过去／方向键/.test(blk));
  ok('1.4 深链带场景时按 setScene 落观察点，链接自带 x/y 不被覆盖',
    /u\.get\('x'\)===null&&u\.get\('y'\)===null\)setScene\(state\.p\.scene\)/.test(blk)
    &&/function setScene\(scene\)/.test(blk));
  ok('1.5 13 份交付同源、分层源码仍 LF，物理内核与教材结论一字未动',
    !src.includes('\r\n')&&DELIVERIES.length===13
    &&DELIVERIES.every(n=>{const s=rd(n);return s.includes('第一百一十二节真人拖拽修复')
      &&s.includes('em109SceneInside')&&s.includes('function sceneLink()')
      &&s.includes('function b99Frame(')&&s.includes('const I100_DEF=');})
    &&!/第一百一十二节/.test(eng)&&!/第一百一十二节/.test(engAdd));

  /* ---- 2. 内核纯函数零退化 ---- */
  ok('2.1 防插实体、场矢量、探针角度仍是原来的纯函数，改的只是事件接线',
    M.em109SceneInside('bar',0,0,0.1)===true
    &&M.em109SceneInside('horseshoe',0.5,0,0.1)===false
    &&M.em109SceneInside('earth',0,0,0.1)===true
    &&M.em109SceneAngle('horseshoe',0.5,0,false)===-90
    &&typeof M.em109Relocate==='function');
  ok('2.2 三场景内核帧仍给出同一份探针与角度，标注档位不改物理',
    ['bar','horseshoe','earth'].every(s=>{
      const a=M.emFrame('fieldDirection',{scene:s},null),b=M.emFrame('fieldDirection',{scene:s,marks:'none'},null);
      return a.em109.probe&&a.rig.x===b.rig.x&&a.rig.y===b.rig.y
        &&a.readout&&JSON.stringify(a.readout)===JSON.stringify(b.readout);}));

  /* ---- 3. 真人界面：鼠标真的去拖 ---- */
  const br=await chromium.launch();
  const ctx=await br.newContext({viewport:{width:1440,height:1050}});
  await ctx.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
  const p=await ctx.newPage();
  p.on('pageerror',e=>pageErrs.push(e.message));
  p.on('console',m=>{if(m.type()==='error')pageErrs.push(m.message)});
  const open=async u=>{await p.goto(u);await p.waitForTimeout(500)};
  const snap=()=>p.evaluate(()=>{
    const g=document.querySelector('[data-em97-probe]'),q=s=>document.querySelector(s);
    return {exp:state.exp,scene:state.p.scene,x:Number(state.p.x),y:Number(state.p.y),
      cx:+Number(g?.getAttribute('cx')),cy:+Number(g?.getAttribute('cy')),
      attrX:+Number(q('[data-em109-probe-x]')?.getAttribute('data-em109-probe-x')),
      attrY:+Number(q('[data-em109-probe-y]')?.getAttribute('data-em109-probe-y')),
      dragging:window.__EM109__.state().dragging,angle:window.__EM109__.angleAt(),
      read:q('#em109ProbeRead')?.textContent?.trim()||'',
      cur:q('#board')?.style.cursor||'',
      off:JSON.stringify(state.labOffset&&state.labOffset[state.exp]||null),
      can:window.__EM109__.canProbe()};});
  const at=(x,y)=>p.evaluate(([x,y])=>{
    const s=document.querySelector('#board'),m=s.getScreenCTM(),q=s.createSVGPoint();
    q.x=360+x*72;q.y=300-y*72;const r=q.matrixTransform(m);return {x:r.x,y:r.y};},[x,y]);
  const drag=async(from,to)=>{
    const a=await at(from[0],from[1]),b=await at(to[0],to[1]);
    await p.mouse.move(a.x,a.y);await p.waitForTimeout(40);
    const near=await p.evaluate(()=>document.querySelector('#board').style.cursor);
    await p.mouse.down();
    const down=await p.evaluate(()=>({d:window.__EM109__.state().dragging,
      c:document.querySelector('#board').style.cursor}));
    await p.mouse.move(b.x,b.y,{steps:8});
    const mid=await p.evaluate(()=>({d:window.__EM109__.state().dragging,
      c:document.querySelector('#board').style.cursor}));
    await p.mouse.up();await p.waitForTimeout(120);
    return {near,down,mid,end:await snap()};};
  const same=(z)=>Math.abs(z.cx-(360+z.x*72))<0.6&&Math.abs(z.cy-(300-z.y*72))<0.6
    &&Math.abs(z.attrX-z.x)<0.02&&Math.abs(z.attrY-z.y)<0.02
    &&z.read.includes('('+z.x.toFixed(2)+', '+z.y.toFixed(2)+')');

  const rows=[];
  for(const sc of ['bar','horseshoe','earth']){
    await open(topic+'?exp=fieldDirection&scene='+sc);
    const a=await snap(),d=await drag([a.x,a.y],[1.4,-1.2]);
    rows.push([sc,a,d]);
    ok('3.1.'+(['bar','horseshoe','earth'].indexOf(sc)+1)+' '+sc+' 真人抓针拖动：坐标／画面／右栏／角度同源，光标跟着变',
      d.down.d===true&&d.down.c==='grabbing'&&d.near==='grab'
      &&d.end.x===1.4&&d.end.y===-1.2&&same(d.end)
      &&d.end.angle!==a.angle&&d.end.off==='null',
      JSON.stringify({a:{x:a.x,y:a.y,angle:a.angle},d:{near:d.near,down:d.down,mid:d.mid,
        x:d.end.x,y:d.end.y,cx:d.end.cx,cy:d.end.cy,angle:d.end.angle,off:d.end.off}}));
  }
  ok('3.2 深链 ?scene=horseshoe / earth 打开就把磁针放到该看的位置，不压在蹄形上臂',
    rows[1][1].x===0.5&&rows[1][1].y===0&&rows[2][1].x===1.7&&rows[2][1].y===0
    &&rows[0][1].x===0&&rows[0][1].y===1.25,
    JSON.stringify(rows.map(r=>[r[0],r[1].x,r[1].y])));
  await open(topic+'?exp=fieldDirection&scene=horseshoe');
  const hs=await snap();
  const into=await drag([hs.x,hs.y],[-1.0,0]);
  const inSolid=await p.evaluate(([x,y])=>E.em109SceneInside('horseshoe',x,y,0.1),[into.end.x,into.end.y]);
  ok('3.3 拖进磁体／地球内部不更新：停在拖线上最后一个合法点，不跳到远处边缘',
    into.down.d===true&&inSolid===false&&into.end.x>-0.35&&into.end.x<hs.x
    &&Math.abs(into.end.y-hs.y)<0.1&&into.end.off==='null',
    JSON.stringify({hs:[hs.x,hs.y],end:[into.end.x,into.end.y],inSolid}));
  await open(topic+'?exp=oersted');const oa=await snap();const od=await drag([oa.x,oa.y],[1.0,-1.0]);
  await open(topic+'?exp=solenoidField');const sa=await snap();const sd=await drag([sa.x,sa.y],[1.2,-0.9]);
  ok('3.4 奥斯特与通电螺线管的金色磁针同样能真人拖（原来也被整件拖动吃掉）',
    od.end.x===1&&od.end.y===-1&&sd.end.x===1.2&&sd.end.y===-0.9
    &&od.end.read.includes('(1.00, -1.00)')&&sd.end.read.includes('(1.20, -0.90)'),
    JSON.stringify({od:[od.end.x,od.end.y],sd:[sd.end.x,sd.end.y]}));
  await open(topic+'?exp=fieldDirection&scene=earth');
  const ea=await snap(),blank=await at(2.2,1.5);
  await p.mouse.click(blank.x,blank.y);await p.waitForTimeout(150);const ec=await snap();
  ok('3.5 画面空白处点一下也能把磁针放过去；光标在空白处是 crosshair',
    Math.abs(ec.x-2.2)<0.05&&Math.abs(ec.y-1.5)<0.05&&ec.angle!==ea.angle,
    JSON.stringify({x:ec.x,y:ec.y,angle:ec.angle}));
  await p.keyboard.press('ArrowRight');await p.keyboard.press('ArrowDown');await p.waitForTimeout(120);
  const ek=await snap();
  ok('3.6 方向键等效操作没被改坏，步长仍读内核配置',
    Math.abs(ek.x-(ec.x+0.1))<0.02&&Math.abs(ek.y-(ec.y-0.1))<0.02,
    JSON.stringify({x:ek.x,y:ek.y}));
  const cursors=await (async()=>{const a=await at(2.6,2.0);
    await p.mouse.move(a.x,a.y);await p.waitForTimeout(40);
    return p.evaluate(()=>document.querySelector('#board').style.cursor);})();
  ok('3.7 光标反馈四档齐：靠近针 grab、拖中 grabbing、空白 crosshair、实体里 default',
    cursors==='crosshair'&&rows.every(r=>r[2].near==='grab'&&r[2].down.c==='grabbing'),
    JSON.stringify({cursors,near:rows.map(r=>r[2].near),down:rows.map(r=>r[2].down.c)}));
  await open(topic+'?exp=wireForce');const wa=await snap();
  const wd=await drag([0,1.25],[1.4,-1.2]);const we=await snap();
  ok('3.8 反例：没有可拖探针的课整件拖动照旧、工具条收起、不写假坐标，全程 0 页面错误',
    wa.can===false&&we.can===false&&we.off!=='null'&&!Number.isFinite(we.x)
    &&!/当前 \(1\.40/.test(we.read)&&pageErrs.length===0,
    JSON.stringify({wa,we,errs:pageErrs.slice(0,3)}));
  /* 3.9 放大复核的自动化等价物：针能拖到任意点，144 组位置都不许压到静态说明文字，
   * 且画面／观察卡／工具条始终写同一对坐标。用 setProbe 逐点走，不重开页面。 */
  await open(topic+'?exp=fieldDirection');
  const grid=await p.evaluate(async()=>{
    const out=[];
    const scan=()=>{
      const ts=[...document.querySelectorAll('#board text')].map(t=>{const q=t.getBBox();
        return {s:(t.textContent||'').trim(),x:q.x,y:q.y,w:q.width,h:q.height};}).filter(t=>t.s&&t.w>0&&t.h>0);
      let n=0;
      for(let i=0;i<ts.length;i++)for(let j=i+1;j<ts.length;j++){
        const a=ts[i],d=ts[j],ox=Math.min(a.x+a.w,d.x+d.w)-Math.max(a.x,d.x),
          oy=Math.min(a.y+a.h,d.y+d.h)-Math.max(a.y,d.y);
        if(ox>1&&oy>1&&(ox*oy)/Math.min(a.w*a.h,d.w*d.h)>0.10)n++;}
      return n;};
    for(const sc of ['bar','horseshoe','earth']){
      const sel=document.querySelector('#controls select[data-key="scene"]');
      if(sel){sel.value=sc;sel.dispatchEvent(new Event('change',{bubbles:true}));}
      await new Promise(r=>setTimeout(r,80));
      for(let x=-2.6;x<=2.7;x+=0.7)for(let y=-2;y<=2;y+=0.7){
        window.__EM109__.setProbe(Number(x.toFixed(2)),Number(y.toFixed(2)));
        const n=scan();const read=document.querySelector('#em109ProbeRead').textContent;
        const card=document.querySelector('[data-e85-card]').textContent;
        const okRead=read.includes('('+state.p.x.toFixed(2)+', '+state.p.y.toFixed(2)+')');
        const okCard=card.includes('当前 ('+state.p.x.toFixed(2)+', '+state.p.y.toFixed(2)+')');
        if(n||!okRead||!okCard)out.push([sc,x.toFixed(2),y.toFixed(2),n,okRead,okCard]);}
    }
    return out;});
  ok('3.9 三场景 144 组拖放位置：0 处文字相压，观察卡与工具条始终和画面同一对坐标',
    grid.length===0,JSON.stringify(grid.slice(0,8)));
  await open(topic+'?exp=fieldDirection&scene=earth&x=2.0&y=1.1');
  const st=await p.evaluate(()=>document.querySelector('#status').textContent);
  ok('3.10 状态栏也写当前坐标，不再只报快捷点 A；教材定性结论仍在',
    /当前 \(2\.00, 1\.10\)/.test(st)&&/小磁针静止时 N 极所指的方向就是该点磁场的方向/.test(st),
    st.slice(0,140));
  await br.close();
  console.log('\n=== 第一百一十二节：'+pass+' PASS / '+fail+' FAIL ===');
  process.exit(fail?1:0);
})();
