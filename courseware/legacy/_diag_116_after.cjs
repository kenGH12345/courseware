/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 第一百一十六节改后逐格实证：3D 表现锚点、文字相压、拖画面、四档标注、三位置、深链、反例课 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');
const path=require('path');const f=n=>pathToFileURL(path.join(__PROJECT_DIR__,n)).href;
(async()=>{
  const br=await chromium.launch();
  const ctx=await br.newContext({viewport:{width:1440,height:1050}});
  await ctx.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
  const p=await ctx.newPage();const errs=[];
  p.on('pageerror',e=>errs.push(e.message));
  p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
  const open=async u=>{await p.goto(f('物理-电与磁.html')+u);await p.waitForTimeout(560)};
  const snap=()=>p.evaluate(()=>{
    const q=s=>document.querySelector(s),b=q('#board');
    const ts=[...b.querySelectorAll('text')].map(t=>({s:t.textContent.trim(),b:t.getBBox()})).filter(x=>x.s);
    const hit=[];
    for(let i=0;i<ts.length;i++)for(let j=i+1;j<ts.length;j++){
      const a=ts[i].b,c=ts[j].b,w=Math.min(a.x+a.width,c.x+c.width)-Math.max(a.x,c.x),
        h=Math.min(a.y+a.height,c.y+c.height)-Math.max(a.y,c.y);
      if(w>1&&h>1)hit.push(ts[i].s+' × '+ts[j].s+' ('+w.toFixed(1)+'×'+h.toFixed(1)+')');}
    const g=q('[data-em97-scene="coilTwist"]');
    return {exp:state.exp,p:{...state.p},
      ctl:[...document.querySelectorAll('#controls select')].map(s=>s.dataset.key),
      anchors:['data-em116-stage','data-em116-top','data-em116-note','data-em116-coil',
        'data-em116-current','data-em116-turn','data-em116-pole-box','data-em116-axle',
        'data-em116-hit','data-em116-field','data-em97-coil','data-em109-force'].map(k=>[k,b.querySelectorAll('['+k+']').length]),
      fieldLines:b.querySelectorAll('[data-em111-field-line]').length,
      fieldArrows:b.querySelectorAll('[data-em111-field] polygon').length,
      Fs:[...b.querySelectorAll('text')].filter(t=>t.textContent.trim()==='F').length,
      currentArrows:b.querySelectorAll('[data-em116-current] [data-em116-arrow]').length,
      poleBoxes:[...b.querySelectorAll('[data-em116-pole-box]')].map(x=>x.getAttribute('data-em116-pole')),
      deg:g?.getAttribute('data-em116-deg'),coilAngle:q('[data-em97-coil-angle]')?.getAttribute('data-em97-coil-angle'),
      marks:g?.getAttribute('data-em116-marks'),
      fieldShown:g?.getAttribute('data-em116-field-shown'),forceShown:g?.getAttribute('data-em116-force-shown'),
      currentShown:g?.getAttribute('data-em116-current-shown'),
      coilPath:[...b.querySelectorAll('[data-em116-coil] line')].slice(0,4).map(l=>[l.getAttribute('x1'),l.getAttribute('y1'),l.getAttribute('x2'),l.getAttribute('y2')]),
      state:q('[data-em116-note]')?.getAttribute('data-em116-state'),
      bar:{disp:q('#em116Box')?.style.display,read:q('#em116Read')?.textContent},
      probe:q('#em111Combo')?.textContent||'',
      status:q('#status')?.textContent?.slice(0,110)||'',
      texts:ts.map(x=>x.s),hit};
  });
  await open('?exp=coilTwist');console.log('=== 进课 ===');console.log(JSON.stringify(await snap(),null,1));
  for(const s of ['b','c']){
    await p.selectOption('#controls select[data-key="start"]',s);await p.waitForTimeout(180);
    console.log('\n=== 位置 '+s+' ===');const d=await snap();
    console.log(JSON.stringify({deg:d.deg,coilAngle:d.coilAngle,Fs:d.Fs,state:d.state,turn:d.anchors.find(x=>x[0]==='data-em116-turn'),
      coilPath:d.coilPath,status:d.status,hit:d.hit},null,1));}
  await p.selectOption('#controls select[data-key="start"]','a');await p.waitForTimeout(160);
  console.log('\n=== 四档画面标注 ===');
  for(const m of ['all','field','force','none']){
    await p.selectOption('#controls select[data-key="marks"]',m);await p.waitForTimeout(180);
    const d=await snap();console.log(m,JSON.stringify({lines:d.fieldLines,arrows:d.fieldArrows,Fs:d.Fs,
      current:d.currentArrows,turn:d.anchors.find(x=>x[0]==='data-em116-turn')[1],
      shown:[d.fieldShown,d.forceShown,d.currentShown],hit:d.hit.slice(0,4)}));}
  await p.selectOption('#controls select[data-key="marks"]','all');await p.waitForTimeout(160);
  console.log('\n=== 拖画面（真人鼠标）===');
  const h=await p.locator('[data-em116-hit]').boundingBox();
  await p.mouse.move(h.x+h.width/2,h.y+h.height/2);await p.mouse.down();
  for(const k of [40,80,120]){await p.mouse.move(h.x+h.width/2+k,h.y+h.height/2);await p.waitForTimeout(110);
    const d=await snap();console.log(' dx='+k,JSON.stringify({angle:state=>0,deg:d.deg,coilAngle:d.coilAngle,
      state:d.state,bar:d.bar.read,coilPath:d.coilPath.slice(0,2)}));}
  await p.mouse.up();await p.waitForTimeout(180);
  console.log(' 松手后',JSON.stringify((await snap()).bar));
  await p.click('#em116Back');await p.waitForTimeout(200);
  console.log(' 回到教材位置',JSON.stringify({p:(await snap()).p,deg:(await snap()).deg}));
  console.log('\n=== 断电 / 播放 ===');
  await p.selectOption('#controls select[data-key="power"]','off');await p.waitForTimeout(180);
  let d=await snap();console.log(' 断电',JSON.stringify({Fs:d.Fs,state:d.state,current:d.currentArrows,turn:d.anchors.find(x=>x[0]==='data-em116-turn')[1]}));
  await p.selectOption('#controls select[data-key="power"]','on');await p.waitForTimeout(160);
  await p.click('#motionBtn');await p.waitForTimeout(500);
  d=await snap();console.log(' 播放中',JSON.stringify({deg:d.deg,coilAngle:d.coilAngle}));
  console.log('\n=== 深链还原 ===');
  await open('?exp=coilTwist&start=c&marks=field&angle=45');d=await snap();
  console.log(JSON.stringify({p:d.p,deg:d.deg,marks:d.marks,lines:d.fieldLines,bar:d.bar.read,hit:d.hit.slice(0,5)},null,1));
  console.log('\n=== 反例课 ===');
  await open('?exp=wireForce');d=await snap();
  console.log(JSON.stringify({exp:d.exp,bar:d.bar,anchors:d.anchors.filter(x=>x[0].startsWith('data-em116'))}));
  console.log('\n=== 页面错误 ===',JSON.stringify(errs));
  await br.close();
})();
