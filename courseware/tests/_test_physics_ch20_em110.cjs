/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 第一百一十节专项：ken哥「先动奥斯特实验那四件事，蹄形、地磁场那三个场景也一起补上」。
 * 改前实证（_diag_109_gap.cjs）：20.1 只有条形磁体；oersted/solenoidField/solenoidDistribution
 * 三课全只有下拉框 + 静态 SVG，零个可拖的东西、零个显示复选、零条比较记录。
 * 判据覆盖：① 三场景实物与方向；② 奥斯特两装置场景、拖磁针、叠加地磁／装置磁感线复选、
 * 同点比较记录、链接参数真还原；③ 内容边界与旧课零退化、0 页面错误。
 * 证据：〔厂商作品页面·seesciencelab.com/magnetic-field、/oersted-solenoid，中〕场景与操作；
 * 〔教材规范性·人教版 2024 九全 20.1/20.2，强〕教材演示装置与定性结论；
 * 〔本项目工程判断·弱〕极点、半径、步长、场方向比例一律课堂示意量。
 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');
const path=require('path'),fs=require('fs');
global.window=global;
const M=require('../mechanics-engine.js');global.MechanicsEngine=M;
const HERE=__PROJECT_DIR__;
const f=n=>pathToFileURL(path.join(HERE,n)).href;
const topic=f('物理-电与磁.html');
const rd=n=>fs.readFileSync(path.join(HERE,n),'utf8');
const engAdd=rd('_109_engine_block.js'),blk=rd('_109_explore_block.js');
const ele=rd('_97_elements_block.js'),host=rd('_97_host_block.js'),src=rd('力学实验台-分层源码.html');
const DELIVERIES=['力学实验台.html','力学-力与测量.html','力学-运动与力.html','力学-压强.html',
  '力学-浮力.html','力学-简单机械.html','物理-物态变化.html','物理-内能.html',
  '物理-长度与时间.html','物理-质量与密度.html','物理-热机.html','物理-电与磁.html',
  '物理-电磁波与通信.html'];
let pass=0,fail=0,pageErrs=[];
const ok=(name,cond,extra='')=>{if(cond){pass++;console.log('PASS '+name)}
  else{fail++;console.log('FAIL '+name+(extra?' | '+String(extra).slice(0,700):''))}};
const F=(k,p,u)=>M.emFrame(k,p,u===undefined?null:u);
(async()=>{
  /* ---- 1. 生成侧：配置化、纯函数、内容边界 ---- */
  ok('1.1 三场景与两装置场景写进内核配置，交互骨架按 kinds 覆盖八课、探针仍只三课',
    M.EM109_EXPLORE.scenes.join(',')==='bar,horseshoe,earth'
    &&M.EM109_EXPLORE.devices.join(',')==='wire,solenoid'
    /* 第一百一十一节等价迁移：工具条／记录／链接扩到八课，可拖探针仍只有原三课。 */
    &&M.EM109_EXPLORE.probeKinds.join(',')==='fieldDirection,oersted,solenoidField'
    &&M.EM109_EXPLORE.kinds.length===8
    &&['fieldDirection','oersted','solenoidField','motorContinuous','inductionCondition']
      .every(k=>M.EM109_EXPLORE.kinds.indexOf(k)>=0)
    &&/C\.kinds\.indexOf\(state\.exp\)>=0/.test(blk)
    &&/C\.probeKinds\.indexOf\(state\.exp\)>=0/.test(blk));
  ok('1.2 宿主按配置给新控件：场景下拉、装置场景、叠加地磁、显示装置磁感线',
    /key:'scene',label:'换一种磁体场景'/.test(host)&&/key:'device',label:'装置场景'/.test(host)
    &&(host.match(/key:'geomag'/g)||[]).length===2
    &&(host.match(/key:'showField'/g)||[]).length===2
    &&/defaults:\{probe:'A',show:'field',pole:'normal',step:'probe',scene:'bar'\}/.test(host)
    /* 第一百一十七节等价迁移：奥斯特三条定性下拉改有范围的进度条后，
     * 原六项 defaults 一字不动，只在后面追加三条数值默认值（宿主范围与内核 ranges 同源）。 */
    &&/defaults:\{power:'on',direction:'north',step:'on',device:'wire',geomag:'on',showField:'on',\s*current:1,distance:1,needleSide:0\}/.test(host)
    &&/key:'current',label:'电流大小（示意，滑杆）',min:0.5,max:1.5,step:0.1/.test(host));
  ok('1.3 场景场方向是内核纯函数，元件层只读帧、不自算物理',
    ['function em109SceneVector','function em109SceneAngle','function em109SceneInside',
     'function em109DeviceVector','function em109NeedleAngle'].every(x=>engAdd.includes(x))
    &&/em109SceneAngle\(q\.scene,p\.x,p\.y/.test(rd('_97_engine_block.js'))
    &&!/em109SceneVector\(/.test(ele)&&!/em109DeviceVector\(/.test(ele));
  ok('1.4 内容边界：地磁场明写「定性拓展，不是教材演示实验」，高中定量内容仍不进规则/记录/闸门',
    /定性拓展，不是教材演示实验/.test(ele)&&/定性拓展，不是教材演示实验/.test(engAdd)===false
    &&/不进教材结论、学生记录表与结论闸门/.test(blk)
    &&!/μT|20 μT|B=μ₀I|E=BLv|楞次定律/.test(host)
    &&!/EM110|em110/.test(rd('初中物理实验室.html')));
  ok('1.5 13 份交付同源，分层源码仍 LF；新增零件都挂到导出表',
    !src.includes('\r\n')&&DELIVERIES.length===13
    &&DELIVERIES.every(n=>{const s=rd(n);return s.includes('data-em110-scene')
      &&s.includes('em109SceneAngle')&&s.includes('function restore()')
      &&s.includes('function b99Frame(')&&s.includes('const B99_GUESS_TABLE=');})
    &&/em97HorseshoeScene,em97EarthScene,em97ProbeParts,em97DeviceFieldParts/.test(rd('mechanics-elements.js'))
    &&/em109SceneVector,em109SceneAngle/.test(rd('mechanics-engine.js')));

  /* ---- 2. 内核：参考站写明的定性方向 ---- */
  ok('2.1 蹄形间隙从上臂 N 到下臂 S：间隙内场向下、对调磁极后正好反向 180°',
    (()=>{const a=M.em109SceneAngle('horseshoe',0.85,0,false);
      const b=M.em109SceneAngle('horseshoe',0.85,0,true);
      return Math.abs(a+90)<8&&Math.abs(Math.abs(a-b)-180)<0.3;})(),
    JSON.stringify({a:M.em109SceneAngle('horseshoe',0.85,0,false),b:M.em109SceneAngle('horseshoe',0.85,0,true)}));
  ok('2.2 地磁理想偶极剖面：赤道附近 N 端向上、地理北极上方朝向地球（参考站「用这个模型做实验」）',
    Math.abs(M.em109SceneAngle('earth',2,0,false)-90)<8
    &&Math.abs(M.em109SceneAngle('earth',0,2,false)+90)<8,
    JSON.stringify({equator:M.em109SceneAngle('earth',2,0,false),north:M.em109SceneAngle('earth',0,2,false)}));
  ok('2.3 条形场景与旧内核逐字同源，三场景磁感线/格点都按各自场方向追踪',
    M.em109SceneAngle('bar',1.5,0.9,false)===M.em109ProbeAngle(1.5,0.9,false)
    &&M.em109FieldLines(false,'bar').length===12
    &&M.em109FieldLines(false,'horseshoe').length===8
    &&M.em109FieldLines(false,'earth').length===12
    &&M.em109Grid(false,7,5,68,58,150,190,'earth').length===35
    &&M.em109Grid(false,7,5,68,58,150,190,'horseshoe').some(g=>g.a!==M.em109Grid(false,7,5,68,58,150,190,'bar')[0].a));
  ok('2.4 三种场景都不许探针插进实体，且净化把越界坐标夹回边界',
    M.em109SceneInside('horseshoe',-1,0,0)===true&&M.em109SceneInside('earth',0,0,0)===true
    &&!M.em109SceneInside('horseshoe',0.85,0,0)
    &&M.em109Clean({x:99,y:-99}).x===2.8&&M.em109Clean({x:99,y:-99}).y===-2.3
    &&(()=>{const rp=M.em109Relocate({x:0,y:0},'earth');
      return !M.em109SceneInside('earth',rp.x,rp.y,0.13);})());
  ok('2.5 奥斯特装置场：电流向北装置场向西、反接向东；关地磁又断电＝没有确定方向',
    (()=>{const A=M.em109DeviceVector('wire',0.6,1.2,{power:'on',direction:'north'}),
      B=M.em109DeviceVector('wire',0.6,1.2,{power:'on',direction:'south'});
      return Math.abs(Math.atan2(A.y,A.x)*180/Math.PI-180)<0.3&&B.x>0
        &&M.em109NeedleAngle('wire',0.6,1.2,{power:'off',direction:'north'},'off')===null;})());
  ok('2.6 叠加地磁后磁针按合场定向，不必与青蓝装置磁感线同向；螺线管内外场反向',
    (()=>{const on=M.em109NeedleAngle('wire',0.6,1.2,{power:'on',direction:'north'},'on'),
      off=M.em109NeedleAngle('wire',0.6,1.2,{power:'on',direction:'north'},'off');
      const inside=M.em109DeviceVector('solenoid',0,0,{power:'on',current:'ccw'}),
        outside=M.em109DeviceVector('solenoid',0,1.5,{power:'on',current:'ccw'});
      return Math.abs(on-131.2)<1&&Math.abs(off-180)<0.3&&inside.x>0&&outside.x<0;})());

  /* ---- 3. 浏览器：真人真点、真拖、真比较 ---- */
  const br=await chromium.launch();const ctx=await br.newContext({viewport:{width:1440,height:1050}});
  await ctx.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
  const p=await ctx.newPage();
  p.on('pageerror',e=>pageErrs.push(e.message));
  p.on('console',m=>{if(m.type()==='error')pageErrs.push(m.message)});
  const probe=()=>p.evaluate(()=>{
    const q=s=>document.querySelector(s),g=q('#board [data-em97-scene]');
    return {exp:state.exp,scene:g?.getAttribute('data-em110-scene'),
      device:g?.getAttribute('data-em110-device'),geomag:g?.getAttribute('data-em110-geomag'),
      showField:g?.getAttribute('data-em110-show-field'),
      px:q('#board [data-em109-probe-x]')?.getAttribute('data-em109-probe-x'),
      py:q('#board [data-em109-probe-y]')?.getAttribute('data-em109-probe-y'),
      devPx:g?.getAttribute('data-em110-probe-x'),devPy:g?.getAttribute('data-em110-probe-y'),
      lines:q('#board [data-em109-lines]')?.getAttribute('data-em109-lines-n'),
      hit:!!q('#board [data-em109-hit]'),fieldLine:!!q('[data-em110-field-line]'),
      horseshoe:!!q('[data-em110-scene="horseshoe"]'),
      earth:!!q('[data-em110-scene="earth"]'),
      x:q('#em109X')?.textContent,y:q('#em109Y')?.textContent,a:q('#em109Angle')?.textContent,
      box:q('#em109PlayBox')?.style.display,rec:window.__EM109__?.state().records.slice(),
      status:q('#status')?.textContent||'',body:q('#board')?.textContent||''};});
  const open=async u=>{await p.goto(u);await p.waitForTimeout(540)};

  const scenes=[];
  await open(topic+'?exp=fieldDirection');
  for(const s of ['bar','horseshoe','earth']){
    await p.selectOption('#controls select[data-key="scene"]',s);
    await p.waitForTimeout(240);const x=await probe();scenes.push([s,x.scene,x.lines,x.a,x.horseshoe,x.earth]);}
  ok('3.1 20.1 换场景真的换实物形象与磁感线：条形 12 条／蹄形 8 条／地磁 12 条，角度各不同',
    scenes[0][1]==='bar'&&scenes[0][2]==='12'
    &&scenes[1][1]==='horseshoe'&&scenes[1][2]==='8'&&scenes[1][4]
    &&scenes[2][1]==='earth'&&scenes[2][2]==='12'&&scenes[2][5]
    &&new Set(scenes.map(x=>x[3])).size===3,JSON.stringify(scenes));
  const sp=[];
  for(const s of ['horseshoe','earth','bar']){
    await p.selectOption('#controls select[data-key="scene"]',s);
    await p.waitForTimeout(220);const x=await probe();sp.push([s,x.x,x.y,x.px,x.py,x.a]);}
  ok('3.1b 参考站 setScene：切场景同时换观察点，蹄形＝两臂间隙、地磁＝地球右侧赤道、条形＝中心上方',
    sp[0][0]==='horseshoe'&&sp[0][1]==='0.50'&&sp[0][2]==='0.00'&&sp[0][3]==='0.5'
    &&sp[1][1]==='1.70'&&sp[1][2]==='0.00'&&sp[1][3]==='1.7'
    &&sp[2][1]==='0.00'&&sp[2][2]==='1.25'
    &&M.em109SceneInside('horseshoe',0.5,0,0)===false
    &&M.em109SceneInside('earth',1.7,0,0)===false
    &&/SCENE_PROBE=Object\.freeze\(\{bar:\{x:0,y:1\.25\},horseshoe:\{x:0\.5,y:0\},earth:\{x:1\.7,y:0\}\}\)/.test(blk)
    &&/function setScene\(scene\)/.test(blk)&&/E\.em109Relocate\(d,scene\)/.test(blk),
    JSON.stringify(sp));
  const lk=await p.evaluate(()=>{window.__EM109__.setProbe(-1.4,0.8);return window.__EM109__.link()});
  await open(lk);const lr=await probe();
  ok('3.1c 反例：链接里自带的探针坐标不被「换场景」逻辑覆盖，打开后就是那一组',
    /scene=bar/.test(lk)&&/x=-1\.4/.test(lk)&&lr.scene==='bar'
    &&lr.x==='-1.40'&&lr.y==='0.80'&&lr.px==='-1.4'&&lr.py==='0.8',
    JSON.stringify({link:lk.slice(-70),r:[lr.scene,lr.x,lr.y,lr.px,lr.py]}));
  await p.selectOption('#controls select[data-key="scene"]','horseshoe');await p.waitForTimeout(220);
  await p.evaluate(()=>window.__EM109__.setProbe(1.2,0.3));await p.waitForTimeout(200);
  let c=await probe();
  ok('3.2 蹄形场景里拖探针仍同源：画面锚点、右栏坐标、状态栏角度读同一份场矢量',
    c.px==='1.2'&&c.py==='0.3'&&c.x==='1.20'&&c.y==='0.30'
    &&c.status.includes(c.a.replace('°','').replace('.0','')),
    JSON.stringify({px:c.px,py:c.py,x:c.x,y:c.y,a:c.a,status:c.status.slice(0,60)}));
  await open(topic+'?exp=oersted&device=wire');const w=await probe();
  await p.selectOption('#controls select[data-key="device"]','solenoid');await p.waitForTimeout(240);
  const so=await probe();
  ok('3.3 奥斯特 01 直导线／02 通电螺线管两场景可切，教材演示装置与步骤条都还在',
    w.device==='wire'&&so.device==='solenoid'
    &&w.body.includes('01 奥斯特实验')&&so.body.includes('02 通电螺线管')
    &&w.body.includes('① 断电看磁针')&&so.body.includes('① 断电看磁针')
    &&w.hit&&so.hit,JSON.stringify({w:w.device,so:so.device}));
  await p.selectOption('#controls select[data-key="device"]','wire');
  await p.evaluate(()=>window.__EM109__.setProbe(0.6,1.2));await p.waitForTimeout(200);c=await probe();
  ok('3.4 「直接拖动磁针，全画面探测」：画面探针锚点与右栏 x/y 同源、角度按合场算',
    c.devPx==='0.6'&&c.devPy==='1.2'&&c.x==='0.60'&&c.y==='1.20'
    &&c.a==='131.2°',JSON.stringify({devPx:c.devPx,devPy:c.devPy,x:c.x,y:c.y,a:c.a}));
  const gm=[];
  for(const g of ['off','on']){await p.selectOption('#controls select[data-key="geomag"]',g);
    await p.waitForTimeout(220);const x=await probe();gm.push([g,x.geomag,x.a]);}
  ok('3.5 「叠加地磁」复选真改合场：关＝180°（装置场向西），开＝131.2°（西北偏上）',
    gm[0][1]==='off'&&gm[0][2]==='180.0°'&&gm[1][1]==='on'&&gm[1][2]==='131.2°',JSON.stringify(gm));
  const sf=[];
  for(const s of ['off','on']){await p.selectOption('#controls select[data-key="showField"]',s);
    await p.waitForTimeout(220);const x=await probe();sf.push([s,x.showField,x.fieldLine]);}
  ok('3.6 「显示装置磁感线」复选真管青蓝箭头的显隐，不是只改一个字符串',
    sf[0][1]==='off'&&!sf[0][2]&&sf[1][1]==='on'&&sf[1][2],JSON.stringify(sf));
  await p.click('#em109Rec');await p.selectOption('#controls select[data-key="geomag"]','off');
  await p.waitForTimeout(220);await p.click('#em109Rec');await p.waitForTimeout(140);c=await probe();
  ok('3.7 比较实验真能记：同一位置只改一个条件各记一次，两条 tag 不同、角度不同、最多 6 条',
    c.rec.length===2&&c.rec[0].x===c.rec[1].x&&c.rec[0].y===c.rec[1].y
    &&c.rec[0].tag!==c.rec[1].tag&&c.rec[0].a!==c.rec[1].a,JSON.stringify(c.rec));
  const link=await p.evaluate(()=>window.__EM109__.link());
  await open(link);const r=await probe();
  ok('3.8 「复制当前实验链接」不是只生成一串参数：打开后装置场景、复选、探针位置、角度真还原',
    /exp=oersted/.test(link)&&/device=wire/.test(link)&&/geomag=off/.test(link)
    &&/x=0\.6/.test(link)&&/showField=on/.test(link)
    &&r.exp==='oersted'&&r.device==='wire'&&r.geomag==='off'
    &&r.x==='0.60'&&r.y==='1.20'&&r.a==='180.0°',
    JSON.stringify({link:link.slice(-90),r:[r.device,r.geomag,r.x,r.a]}));
  await open(topic+'?exp=solenoidField');const sof=await probe();
  ok('3.9 通电螺线管那一课同样接上拖磁针与两个复选，别的课仍不冒出工具条',
    sof.device==='solenoid'&&sof.hit&&sof.box!=='none'&&sof.showField==='on'
    &&(await p.evaluate(()=>typeof window.__EM109__.restore))==='function'
    &&!/undefined|NaN/.test(sof.body),JSON.stringify({device:sof.device,hit:sof.hit,box:sof.box}));
  const initS=[];
  for(const e of ['fieldDirection','oersted','solenoidField']){
    await open(topic+'?exp='+e);const x=await probe();initS.push([e,x.x,x.y,x.devPx,x.devPy,x.px,x.py]);}
  ok('3.9b 进课不拖探针时右栏工具条与画面探针同源：三课各自读内核净化后的默认坐标',
    initS[0][1]==='0.00'&&initS[0][2]==='1.25'&&initS[0][5]==='0'&&initS[0][6]==='1.3'
    &&initS[1][1]==='-1.00'&&initS[1][2]==='-0.80'&&initS[1][3]==='-1'&&initS[1][4]==='-0.8'
    &&initS[2][1]==='-1.60'&&initS[2][2]==='-1.50'&&initS[2][3]==='-1.6'&&initS[2][4]==='-1.5'
    &&/function adopt\(\)/.test(blk)&&/restore\(\);adopt\(\)/.test(blk),
    JSON.stringify(initS));
  /* 第一百一十一节等价迁移：inductionCondition 已进配置名单，反例改用同样没有拖拽的电磁铁课。 */
  await open(topic+'?exp=electromagnet');const other=await probe();
  ok('3.10 反例：没进配置名单的课不显示新工具条、不画三场景实物，全程 0 页面错误',
    other.box==='none'&&!other.horseshoe&&!other.earth&&!other.device
    &&pageErrs.length===0,JSON.stringify({box:other.box,errs:pageErrs.slice(0,3)}));
  await br.close();
  console.log('\n=== 第一百一十节：'+pass+' PASS / '+fail+' FAIL ===');
  process.exit(fail?1:0);
})();
