/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 第一百二十七节正式专项：15 条课本演示统一真人路径。
 * 每课都必须先猜、直接点画面器材、真实记录、学生写结论、生成报告、重置；
 * 不注入内核终态，不直接改 records。三孔水柱与传感器曲线也在本专项完整走通。 */
const {chromium}=require('playwright');
const {pathToFileURL}=require('url');
const path=require('path');
const HERE=__PROJECT_DIR__;
const url=(file,k)=>pathToFileURL(path.join(HERE,file)).href+'?exp='+k;
const CASES=[
 {k:'plasticBagWater',g:'f127g01',c:'方形冰块时袋侧不明显外鼓，熔化成水后袋侧向外鼓起，说明水对侧壁也有压强。',async act(p,h){await h.rec();await h.hit('melt');await h.done();await h.rec()}},
 {k:'sideHoleJets',g:'f127g02',c:'同一时刻下孔水深和初速较大；放水后同一孔的水深、初速与落点都随时间改变，落点还受落水高度影响。',async act(p,h){
   await h.hitRaw('flow');await p.waitForTimeout(450);await h.rec();
   const first=await p.evaluate(()=>state.records[0]&&state.records[0].t);
   if(!(first>0&&first<8))throw new Error('第一组不是放水过程中的真实时刻：'+first);
   await h.hitRaw('flow');await p.waitForTimeout(5400);await h.rec();
 }},
 {k:'magdeburg',g:'f127g03',c:'抽气后半球内外压强差增大，外界大气压把两半球紧压在一起；开阀进气后压强差消失，同一拉环更易把半球拉开。',async act(p,h){
   for(let i=0;i<9;i++){await h.hit('pump');await h.done()}
   await h.drag('pull',6,0);await h.rec();
   await h.hit('vent');await h.done();await h.drag('pull',12,0);await h.rec();
 }},
 {k:'suctionCup',g:'f127g04',c:'挂码后吸盘仍能压附；扎孔后空气进入，吸盘内外压强趋于相等，压紧力不足以承担总重时吸盘脱落。',async act(p,h){
   await h.hit('weight');await h.rec();await h.hit('pierce');await h.done();await h.rec();
 }},
 {k:'testTubeRise',g:'f127g05',c:'深插组倒置放手后小试管向上运动，浅插对照组向管口滑出；30 mm 只是本课件的演示分界。',async act(p,h){
   await h.drag('depth',0,9);await h.hit('invert');await h.done();await h.hit('release');await h.done();await h.rec();
   await h.step('ready');await h.drag('depth',0,-45);await h.hit('invert');await h.done();await h.hit('release');await h.done();await h.rec();
 }},
 {k:'bottleCollapse',g:'f127g06',c:'旋紧瓶盖时尚未变瘪；冷却后瓶内压强减小，外界大气压把瓶壁压瘪；开盖通气后瓶壁恢复。',async act(p,h){
   await h.hit('hotCup');await h.done();await h.hit('pour');await h.done();await h.hit('cap');await h.done();await h.rec();
   await h.hit('cool');await h.done();await h.rec();await h.hit('vent');await h.done();await h.rec();
 }},
 {k:'paperBlow',g:'f127g07',c:'向两纸中间吹气后两纸靠拢，中间空气流速大、压强小，外侧较大的压强把纸压向中间；停吹后两纸恢复自然下垂。',async act(p,h){await h.hit('blow');await h.done();await h.rec();await h.hit('blow');await h.done();await h.rec()}},
 {k:'funnelPingpong',g:'f127g08',c:'手松开后，无风与弱风组乒乓球都下落，强风组仍被气流托住；手托与气流托住不能混为同一种作用，12 m/s 只是课件演示分界。',async act(p,h){
   await h.hit('hand');await h.done();await h.rec();
   await h.step('still');await h.hit('blow');await h.hit('hand');await h.done();await h.rec();
   await h.step('still');await h.hit('blow');await h.hit('blow');await h.hit('hand');await h.done();await h.rec();
 }},
 {k:'wingLift',g:'f127g09',c:'有风且迎角大于零时机翼模型向上运动；拖动黄色手柄改变迎角后，流线、上下压强差与升力同步变化，数值均为课堂示意。',async act(p,h){
   await h.rec();await h.hit('wind');await h.done();await h.rec();
   const before=await p.evaluate(()=>state.records[state.records.length-1].angle);
   await h.drag('angle',0,-24);await h.done();await h.rec();
   const after=await p.evaluate(()=>({angle:state.p.angle,lift:state.records[state.records.length-1].lift}));
   if(after.angle===before||!(after.lift>0))throw new Error('黄色手柄没有形成新的已观察迎角组：'+JSON.stringify({before,after}));
 }},
 {k:'boatsSpray',g:'f127g10',c:'向两船中间喷水后两船加速靠近，停喷后因阻力减速但仍继续靠近，最后相碰；中间水流速大、压强小，外侧较大的压强使船靠近。',async act(p,h){
   await h.drag('boatA',-46,0);await h.rec();await h.hitRaw('spray');
   await p.waitForFunction(()=>{const F=MechanicsEngine.f127Frame(state.exp,state.p,labMotion.u);return F.boats&&F.boats.stage==='减速靠近'},undefined,{timeout:4000});
   const mid=await p.evaluate(()=>MechanicsEngine.f127Frame(state.exp,state.p,labMotion.u).boats);
   if(!(mid.speed>0)||!mid.decelerated)throw new Error('停喷减速没有出现在真实动画中间帧：'+JSON.stringify(mid));
   const speed=p.locator('#motionSpeed [data-motion-speed="30"]');if(await speed.isVisible().catch(()=>false))await speed.click();
   await h.done();await h.rec();
   const last=await p.evaluate(()=>state.records[state.records.length-1]);
   if(!last.collided||!last.decelerated||last.gap!==100||last.boatSpeed!==0)throw new Error('两船没有走完整加速、减速、相碰过程：'+JSON.stringify(last));
 }},
 {k:'inkDiffusion',g:'f127g11',c:'等量冷热水同时滴入墨水且不搅拌，同一时刻热水扩散更快，说明温度越高分子无规则运动越剧烈。',async act(p,h){await h.hit('diffuse');await h.done();await h.rec()}},
 {k:'leadBond',g:'f127g12',c:'刮平清洁并压紧的铅块挂钩码后保持结合，未处理接触面的对照组钩码下落，支持分子间存在引力。',async act(p,h){await h.hit('scrape');await h.hit('press');await h.hit('load');await h.done();await h.rec();await h.step('scrape');await h.hit('press');await h.hit('load');await h.done();await h.rec()}},
 {k:'compressionIgnition',g:'f127g13',c:'迅速压缩时气体温度升高并使脱脂棉燃烧，缓慢压缩时散热明显、脱脂棉不燃烧，说明外界做功与散热共同影响内能。',async act(p,h){await h.hitRaw('compress');await h.rec();if(await p.evaluate(()=>state.records.length))throw new Error('快压过程未看完就生成了记录');await h.done();await h.rec();await h.step('ready');await h.hit('pace:slow');await h.hit('compress');await h.done();await h.rec()}},
 {k:'airExpansionWork',g:'f127g14',c:'打气后瓶塞跳起，气体对外做功、内能减少、温度降低，瓶口白雾是水蒸气液化形成的小水滴。',async act(p,h){await h.hitRaw('release');await h.rec();const premature=await p.evaluate(()=>({step:state.p.step,gauge:state.p.gauge,records:state.records}));if(premature.step!=='ready'||premature.gauge!==0||premature.records.some(r=>r.released||r.fog))throw new Error('未打气就释放瓶塞或生成跳起终态：'+JSON.stringify(premature));await p.locator('#btnReset').click();await p.waitForTimeout(60);const pumpBox=await p.locator('#board [data-f127-hit="pump"]').first().boundingBox();if(!pumpBox)throw new Error('首次打气前目标不可见');await h.hitRaw('pump');await h.fast('pump',pumpBox);if(await p.evaluate(()=>state.p.gauge!==20||!labMotion.running))throw new Error('一次打气未看完就连点累计成两次');await h.done();await h.hit('pump');await h.done();await h.rec();await h.hit('release');await h.done();await h.rec()}},
 {k:'sensorSpecificHeat',g:'f127g15',file:'物理-内能.html',c:'等质量、同初温的水和食用油用相同功率加热相同时间，食用油温升更大，水的吸热本领较强。',async act(p,h){await h.hitRaw('heat');await h.step('heat');await h.rec();if(await p.evaluate(()=>state.records.length||state.p.recording))throw new Error('未开计算机记录就生成了加热数据');await p.locator('#btnReset').click();await p.waitForTimeout(60);await h.hit('record');await h.hitRaw('heat');await p.waitForTimeout(6500);await h.rec()}}
];
let pass=0,fail=0;const errors=[];
const ok=(name,cond,extra='')=>{if(cond){pass++;console.log('PASS '+name)}else{fail++;console.log('FAIL '+name+' | '+String(extra).slice(0,700))}};
(async()=>{
 const browser=await chromium.launch();
 const page=await browser.newPage({viewport:{width:1440,height:1050}});
 page.on('pageerror',e=>errors.push(e.message));
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 for(const C of CASES){
  await page.goto(url(C.file||'力学实验台.html',C.k));await page.waitForTimeout(180);
  const initial=await page.evaluate(k=>({exp:state.exp,rig:document.querySelector('#board [data-f127-rig]')?.dataset.f127Rig,
    hook:!!(window.__I127__&&window.__I127__.is127()),controls:document.querySelectorAll('#controls [data-key]').length,
    motion:document.querySelector('#motionBtn')?.getBoundingClientRect().width||0,
    hits:document.querySelectorAll('#board [data-f127-hit]').length,records:state.records.length}),C.k);
  ok('1 '+C.k+' 深链、装置与直接操作同源，无重复控件',initial.exp===C.k&&initial.rig===C.k&&initial.hook
    &&initial.controls===0&&initial.motion===0&&initial.hits>0&&initial.records===0,JSON.stringify(initial));
  await page.locator('#inquirySteps input[name="step-g-'+C.g+'"]').first().check();
  const h={
   hitRaw:async id=>{const pad=page.locator('#board [data-f127-hit="'+id+'"] > rect').first();
    if(await pad.count())await pad.click(id==='pull'?{position:{x:35,y:35}}:undefined);
    else await page.locator('#board [data-f127-hit="'+id+'"]').first().click();
    await page.waitForTimeout(40)},
   hit:async id=>{await h.hitRaw(id);const speed=page.locator('#motionSpeed [data-motion-speed="30"]');
    if(await speed.isVisible().catch(()=>false))await speed.click()},
   fast:async(id,savedBox)=>{const target=page.locator('#board [data-f127-hit="'+id+'"]').first(),box=savedBox||await target.boundingBox();
    if(!box)throw new Error('快速点击目标不可见：'+id);await page.mouse.click(box.x+box.width/2,box.y+box.height/2);await page.waitForTimeout(40)},
   done:async()=>{await page.waitForFunction(()=>labMotion.done,undefined,{timeout:7000})},
   rec:async()=>{await page.locator('#stepTab2').click();await page.locator('#labRec').click();await page.waitForTimeout(50)},
   step:async s=>{await page.locator('#board [data-e85-step="'+s+'"]').click();await page.waitForTimeout(50)},
   drag:async(id,dx,dy)=>{
    const target=page.locator('#board [data-f127-drag="'+id+'"]').first(),box=await target.boundingBox(),board=await page.locator('#board').boundingBox();
    if(!box||!board)throw new Error('拖拽目标不可见：'+id);
    await page.mouse.move(box.x+box.width/2,box.y+box.height/2);await page.mouse.down();
    await page.mouse.move(box.x+box.width/2+dx*board.width/960,box.y+box.height/2+dy*board.height/600,{steps:12});
    await page.mouse.up();await page.waitForTimeout(80);
   }
  };
  try{await C.act(page,h)}catch(e){ok('2 '+C.k+' 真人操作完成',false,e.stack);continue}
  const observed=await page.evaluate(k=>({records:state.records.map(r=>JSON.parse(JSON.stringify(r))),
    ready:MechanicsEngine.f127ConclusionReady(k,state.records),active:document.querySelector('#inquirySteps').dataset.activeStep,
    name:EXPS[state.exp].name}),C.k);
  ok('2 '+C.k+' 实际观察记录满足结论闸门',observed.ready&&observed.active==='3'&&observed.records.length>0,JSON.stringify(observed));
  await page.locator('#stepTab3').click();await page.locator('#stepConclusion').fill(C.c);
  await page.locator('#labReport').click();await page.waitForTimeout(70);
  const report=await page.locator('#reportText').inputValue();
  ok('3 '+C.k+' 学生结论与真实记录进入公共报告',report.includes(C.c)&&report.includes(observed.name)
    &&report.length>C.c.length+80,report.slice(-350));
  await page.locator('#btnReset').click();await page.waitForTimeout(80);
  const reset=await page.evaluate(k=>({records:state.records.length,conclusion:state.conclusion,
    step:state.p.step,first:MechanicsEngine.F127_STEPS[k][0][0],rig:document.querySelector('#board [data-f127-rig]')?.dataset.f127Step}),C.k);
  ok('4 '+C.k+' 重置回本课第一步并清空学习记录',reset.records===0&&!reset.conclusion
    &&reset.step===reset.first&&reset.rig===reset.first,JSON.stringify(reset));
 }
 ok('5 全部15课真人路径无页面脚本或控制台错误',errors.length===0,errors.slice(0,10).join('\n'));
 console.log('\n=== 127十五课正式专项 PASS '+pass+' / FAIL '+fail+' ===');
 await browser.close();process.exitCode=fail?1:0;
})().catch(e=>{console.error(e);process.exit(1)});
