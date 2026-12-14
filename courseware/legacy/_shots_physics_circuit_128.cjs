/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 第一百二十八节截图与放大复核：所有状态均由真人点击／拖动产生。 */
const {chromium}=require('playwright');
const {pathToFileURL}=require('url');
const path=require('path'),fs=require('fs'),crypto=require('crypto');
const HERE=__PROJECT_DIR__,OUT=path.join(HERE,'shots');
const url=k=>pathToFileURL(path.join(HERE,'串并联电路-实验台.html')).href+'?exp='+k;
let errors=0,overlaps=[];
(async()=>{
  const b=await chromium.launch();
  const p=await b.newPage({viewport:{width:1440,height:1050}});p.on('pageerror',()=>errors++);
  const go=async k=>{await p.goto(url(k));await p.waitForTimeout(280)};
  const hit=async n=>{await p.locator('#tbBoard [data-e128-hit="'+n+'"],#tbBoard [data-e125-hit="'+n+'"]').first().click();await p.waitForTimeout(80)};
  const slide=async v=>{const a=await p.locator('#tbBoard [data-e128-slide-knob]').boundingBox(),r=await p.locator('#tbBoard [data-e128-slide-track]').boundingBox();
    await p.mouse.move(a.x+a.width/2,a.y+a.height/2);await p.mouse.down();await p.mouse.move(r.x+r.width*v,r.y+r.height/2,{steps:16});await p.mouse.up();await p.waitForTimeout(100)};
  const rec=async()=>{await p.locator('#stepTab2').click();await p.locator('#tbRecBtnTextbook').click();await p.waitForTimeout(70)};
  const shot=async name=>{await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(40);await p.screenshot({path:path.join(OUT,'e128-'+name+'.png'),fullPage:true})};
  const scan=async name=>{
    const bad=await p.evaluate(()=>{
      const a=[...document.querySelectorAll('#tbBoard text')].map(n=>{let b;try{b=n.getBBox()}catch(e){return null}return {t:(n.textContent||'').trim(),x:b.x,y:b.y,w:b.width,h:b.height}}).filter(Boolean),out=[];
      for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++){
        const x=a[i],y=a[j],w=Math.min(x.x+x.w,y.x+y.w)-Math.max(x.x,y.x),h=Math.min(x.y+x.h,y.y+y.h)-Math.max(x.y,y.y);
        if(w>2&&h>2)out.push(x.t+' × '+y.t+' ('+w.toFixed(1)+'×'+h.toFixed(1)+')');
      }return out;
    });
    if(bad.length)overlaps.push(name+': '+bad.join(' | '));
  };
  await go('currentVoltage');await shot('01-voltage-safe');await scan('voltage safe');
  await hit('switch');await shot('02-voltage-2v');await scan('voltage 2V');
  await slide(.5);await shot('03-voltage-3v');await scan('voltage 3V');
  await rec();await slide(0);await rec();await slide(1);await rec();
  await shot('04-voltage-three-records');await scan('voltage records');
  await go('currentResistance');await shot('05-resistance-safe');await scan('resistance safe');
  await hit('switch');await slide(.25);await rec();await shot('06-resistance-5');await scan('resistance 5');
  await hit('switch');await hit('R:10');await hit('switch');await slide(.5);await rec();await shot('07-resistance-10');await scan('resistance 10');
  await hit('switch');await hit('cycleR');await hit('switch');await slide(.75);await rec();await shot('08-resistance-15');await scan('resistance 15');
  await hit('switch');await hit('R:20');await hit('switch');await slide(1);await rec();await shot('09-resistance-20-four-records');await scan('resistance 20');
  await go('fuseAction');await hit('switch');await shot('10-fuse-normal');await scan('fuse normal');
  await hit('load:overload');await p.waitForTimeout(500);await shot('11-fuse-heating');await scan('fuse heating');
  await p.waitForFunction(()=>window.__TB94__.p.blown,undefined,{timeout:8000});await shot('12-fuse-blown');await scan('fuse blown');
  await hit('switch');await hit('load:normal');await shot('13-fuse-cleared');await scan('fuse cleared');
  await hit('fuse');await shot('14-fuse-replaced');await scan('fuse replaced');
  await hit('switch');
  const m=await b.newPage({viewport:{width:390,height:844}});m.on('pageerror',()=>errors++);
  for(const [i,k] of ['currentVoltage','currentResistance','fuseAction'].entries()){
    await m.goto(url(k));await m.waitForTimeout(250);await m.evaluate(()=>scrollTo(0,0));
    await m.screenshot({path:path.join(OUT,'e128-'+(15+i)+'-mobile-'+k+'.png'),fullPage:true});
  }
  /* 设备像素比 2：按真实 SVG 元件截图，不用 CSS 放大遮掉相邻区域。 */
  const z=await b.newPage({viewport:{width:1440,height:1050},deviceScaleFactor:2});z.on('pageerror',()=>errors++);
  for(const [name,k] of [['voltage','currentVoltage'],['resistance','currentResistance'],['fuse','fuseAction']]){
    await z.goto(url(k));await z.waitForTimeout(280);
    if(k!=='fuseAction')await z.locator('#tbBoard [data-e125-hit="switch"]').click();
    else await z.locator('#tbBoard [data-e125-hit="switch"]').click();
    await z.waitForTimeout(100);
    await z.locator('#tbBoard').screenshot({path:path.join(OUT,'e128-zoom-'+name+'.png')});
  }
  const files=fs.readdirSync(OUT).filter(n=>/^e128-.*\.png$/.test(n)).sort(),hashes=new Map(),dups=[];
  for(const n of files){const h=crypto.createHash('md5').update(fs.readFileSync(path.join(OUT,n))).digest('hex');if(hashes.has(h))dups.push(hashes.get(h)+' = '+n);else hashes.set(h,n)}
  console.log('SHOTS',files.length,'UNIQUE',hashes.size,'DUPLICATES',JSON.stringify(dups));
  console.log('OVERLAPS',overlaps.length);overlaps.forEach(x=>console.log('OVERLAP',x));
  console.log('PAGE_ERRORS',errors);await b.close();
  process.exitCode=errors||dups.length?1:0;
})().catch(e=>{console.error(e);process.exit(1)});
