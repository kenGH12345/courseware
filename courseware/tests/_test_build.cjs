/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
// 自由搭建专项：元件库拖放、光路追踪、旋转删除、记录报告、双宿主回归
const { chromium } = require('playwright');
const I124=require('./_test_i124_bridge.cjs');
const { pathToFileURL } = require('url');
const path = require('path');

let pass=0,fail=0;
function ok(name,cond,extra=''){if(cond){pass++;console.log('PASS '+name)}else{fail++;console.log('FAIL '+name+(extra?' | '+extra:''))}}
const file=pathToFileURL(path.join(__PROJECT_DIR__,'光学实验台.html')).href;

// 用 Pointer Events 从元件库拖到画布指定坐标
async function dragTo(page,type,px,py){
  await page.evaluate(([t,x,y])=>{
    const cell=document.querySelector('[data-btype="'+t+'"]');
    const board=document.querySelector('#buildBoard');
    const r=board.getBoundingClientRect();
    const clientX=r.left+x/960*r.width,clientY=r.top+y/600*r.height;
    cell.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,clientX:0,clientY:0}));
    document.dispatchEvent(new PointerEvent('pointermove',{bubbles:true,clientX,clientY}));
    document.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,clientX,clientY}));
  },[type,px,py]);
  await page.waitForTimeout(80);
}

(async()=>{
  const browser=await chromium.launch();
  const page=await browser.newPage({viewport:{width:1440,height:1000}});
  const errs=[];page.on('pageerror',e=>errs.push(String(e)));
  page.on('console',m=>{if(m.type()==='error')errs.push('con:'+m.text())});
  await page.goto(file);
  await page.waitForTimeout(200);
  await I124(page,'build');
  await page.waitForTimeout(120);

  // ---- 元件库 ----
  ok('7 种元件',await page.locator('[data-btype]').count()===7);
  ok('初始空画布',await page.evaluate(()=>build.comps.length===0));

  // ---- 拖放 ----
  await dragTo(page,'laser',150,200);
  ok('拖入光源',await page.evaluate(()=>build.comps.length===1&&build.comps[0].type==='laser'));
  await dragTo(page,'mirror',500,350);
  ok('拖入平面镜',await page.evaluate(()=>build.comps.length===2&&build.comps[1].type==='mirror'));
  await dragTo(page,'screen',760,235);
  ok('拖入光屏',await page.evaluate(()=>build.comps.length===3));
  ok('画布显示元件',await page.locator('#buildBoard [data-comp]').count()===3);
  // 让光源朝下对准镜子（默认 0° 水平，镜子在下方）
  await page.evaluate(()=>{build.comps.find(c=>c.type==='laser').angle=25;drawBuild()});
  await page.waitForTimeout(80);

  // ---- 光路追踪 ----
  const rayInfo=await page.evaluate(()=>{
    const rays=OpticsEngine.trace(build.comps);
    return {n:rays.length,hits:OpticsEngine.screenHits(build.comps).length,second:rays.some(r=>r.kind==='secondary')};
  });
  ok('产生反射光线',rayInfo.second===true,JSON.stringify(rayInfo));
  ok('光线到达光屏',rayInfo.hits>=1,JSON.stringify(rayInfo));
  ok('画布画出光路',await page.locator('#buildBoard line').count()>=2);
  const arrowInfo=await page.evaluate(()=>({rays:OpticsEngine.trace(build.comps).length,arrows:document.querySelectorAll('#buildBoard [data-ray-arrow]').length}));
  ok('自由搭建光线有方向箭头',arrowInfo.arrows>=2&&arrowInfo.arrows>=arrowInfo.rays-2,JSON.stringify(arrowInfo));
  ok('自由搭建真实光线带流动 class',await page.locator('#buildBoard line.ray-flow').count()>=2);
  const flowO1=await page.evaluate(()=>getComputedStyle(document.querySelector('#buildBoard line.ray-flow')).strokeDashoffset);
  await page.waitForTimeout(350);
  const flowO2=await page.evaluate(()=>getComputedStyle(document.querySelector('#buildBoard line.ray-flow')).strokeDashoffset);
  ok('自由搭建光线真的在流动',flowO1!==flowO2,`${flowO1} -> ${flowO2}`);

  // ---- 选中与属性 ----
  await page.locator('#buildBoard [data-comp]').nth(1).dispatchEvent('pointerdown');
  await page.waitForTimeout(80);
  ok('选中平面镜',await page.evaluate(()=>build.comps.find(c=>c.id===build.sel)?.type==='mirror'));
  ok('属性面板有角度滑条',await page.locator('#biAR').count()===1);
  await page.evaluate(()=>{const r=document.querySelector('#biAR');r.value=15;r.dispatchEvent(new Event('input',{bubbles:true}))});
  await page.waitForTimeout(80);
  ok('角度可调',await page.evaluate(()=>build.comps.find(c=>c.id===build.sel).angle===15));

  // ---- 删除 ----
  await page.click('#biDel');
  await page.waitForTimeout(80);
  ok('删除元件',await page.evaluate(()=>build.comps.length===2));

  // ---- 示例复位 ----
  await page.click('#buildExample');
  await page.waitForTimeout(100);
  ok('示例重建三元件',await page.evaluate(()=>build.comps.length===3));
  ok('示例光路命中',await page.evaluate(()=>OpticsEngine.screenHits(build.comps).length>=1));

  // ---- 记录与报告 ----
  await page.click('#buildRec');
  await page.waitForTimeout(120);
  ok('记录一组搭建数据',await page.evaluate(()=>state.records.length===1));
  ok('搭建数据有命中列',(await page.locator('#buildData').textContent()).includes('光屏命中'));
  ok('搭建记录不画无关图',await page.locator('#buildData #curveSvg').count()===0);
  await page.click('#buildReport');
  await page.waitForTimeout(120);
  const rpt=await page.locator('#buildReportHost #reportText').inputValue();
  ok('报告含自由搭建光路',rpt.includes('自由搭建光路'),rpt.slice(0,120));
  ok('报告列出器材',rpt.includes('光源')&&rpt.includes('平面镜'));
  ok('报告无残留轴标签',!rpt.includes('反射角 r / °'),rpt.slice(0,300));

  // ---- 清空 ----
  await page.click('#buildClear');
  await page.waitForTimeout(80);
  ok('清空画布',await page.evaluate(()=>build.comps.length===0));
  ok('清空后状态更新',(await page.locator('#buildStatus').textContent()).includes('从左边'));

  // ---- 凸透镜物理特效：会聚示例、焦点标记、画法与物理方向一致 ----
  ok('凸透镜示例按钮存在',await page.locator('#buildLensExample').count()===1);
  await page.click('#buildLensExample');
  await page.waitForTimeout(100);
  const lensDemo=await page.evaluate(()=>{
    const hits=OpticsEngine.screenHits(build.comps);
    return {n:hits.length,ys:hits.map(h=>h.point.y),
      focus:document.querySelectorAll('#buildBoard [data-focus="point"]').length,
      axis:document.querySelectorAll('#buildBoard [data-focus="axis"]').length,
      status:document.querySelector('#buildStatus').textContent};
  });
  ok('会聚示例三束光命中光屏',lensDemo.n===3,JSON.stringify(lensDemo));
  ok('三束光会聚到同一点',lensDemo.n===3&&Math.max(...lensDemo.ys)-Math.min(...lensDemo.ys)<1,JSON.stringify(lensDemo.ys));
  ok('画布标出 F 和 2F',lensDemo.focus>=4&&lensDemo.axis===1,JSON.stringify(lensDemo));
  ok('状态说明会聚现象',lensDemo.status.includes('会聚'),lensDemo.status);

  const geom=await page.evaluate(()=>{
    build.comps=[
      {id:'v',type:'lens',x:300,y:300,angle:90,spread:0,...BUILD_TYPES.lens},
      {id:'h',type:'lens',x:650,y:300,angle:0,spread:0,...BUILD_TYPES.lens}
    ];
    build.sel=null;build.note='';drawBuild();
    const board=document.querySelector('#buildBoard').getBoundingClientRect();
    const paths=[...document.querySelectorAll('#buildBoard [data-comp] path')];
    const rects=paths.map(p=>{const r=p.getBoundingClientRect();return{w:r.width,h:r.height}});
    const centers=paths.map(p=>{const r=p.getBoundingClientRect();return{x:r.x+r.width/2-board.x,y:r.y+r.height/2-board.y}});
    const expect=[{x:300/960*board.width,y:300/600*board.height},{x:650/960*board.width,y:300/600*board.height}];
    const sv=OpticsEngine.segmentOf(build.comps[0]),sh=OpticsEngine.segmentOf(build.comps[1]);
    return {rects,centers,expect,v:{dx:Math.abs(sv.b.x-sv.a.x),dy:Math.abs(sv.b.y-sv.a.y)},h:{dx:Math.abs(sh.b.x-sh.a.x),dy:Math.abs(sh.b.y-sh.a.y)}};
  });
  ok('竖直透镜的物理镜面确实竖直',geom.v.dy>geom.v.dx*10,JSON.stringify(geom.v));
  ok('竖直透镜画出来确实竖直',!!geom.rects[0]&&geom.rects[0].h>geom.rects[0].w*2,JSON.stringify(geom.rects[0]));
  ok('水平透镜的物理镜面确实水平',geom.h.dx>geom.h.dy*10,JSON.stringify(geom.h));
  ok('水平透镜画出来确实水平',!!geom.rects[1]&&geom.rects[1].w>geom.rects[1].h*2,JSON.stringify(geom.rects[1]));
  const near=(a,b)=>a&&b&&Math.hypot(a.x-b.x,a.y-b.y)<15;
  ok('竖直透镜画在它物理位置上',near(geom.centers[0],geom.expect[0]),JSON.stringify({got:geom.centers[0],want:geom.expect[0]}));
  ok('水平透镜画在它物理位置上',near(geom.centers[1],geom.expect[1]),JSON.stringify({got:geom.centers[1],want:geom.expect[1]}));

  // ---- 元件样式：七种器材都要有多个可见细节，凹透镜要两头厚中间薄 ----
  const detailCounts=await page.evaluate(()=>{
    build.comps=['laser','candle','mirror','glass','lens','lensConcave','screen'].map((t,i)=>({id:'d'+i,type:t,x:60+i*125,y:500,angle:0,spread:0,...BUILD_TYPES[t]}));
    build.sel=null;drawBuild();
    return [...document.querySelectorAll('#buildBoard [data-comp]')].map(g=>g.querySelectorAll('rect:not(.comp-hit),circle,line,path,polygon').length);
  });
  ok('七种元件都有多个可见细节',detailCounts.length===7&&detailCounts.every(n=>n>=2),JSON.stringify(detailCounts));
  const concaveD=await page.evaluate(()=>{
    build.comps=[{id:'cc',type:'lensConcave',x:400,y:300,angle:90,spread:0,...BUILD_TYPES.lensConcave}];
    build.sel=null;drawBuild();
    return document.querySelector('#buildBoard [data-comp="cc"] path').getAttribute('d');
  });
  const cn=(concaveD.match(/-?\d+(?:\.\d+)?/g)||[]).map(Number);
  ok('凹透镜两头厚中间薄',cn.length>=12&&cn[3]>cn[1]&&cn[9]<cn[7],concaveD);

  // ---- 蜡烛成像：凸透镜实像 + 玻璃板虚像 ----
  ok('蜡烛成像两个示例按钮存在',await page.locator('#buildCandleLensExample').count()===1&&await page.locator('#buildCandleMirrorExample').count()===1);
  await page.click('#buildCandleLensExample');
  await page.waitForTimeout(100);
  const lensImg=await page.evaluate(()=>{
    const info=OpticsEngine.imageInfo(build.comps);
    return {type:info&&info.type,x:info&&info.point.x,y:info&&info.point.y,hits:OpticsEngine.screenHits(build.comps).length,
      marks:document.querySelectorAll('#buildBoard [data-image="real"]').length,
      label:document.querySelector('#buildBoard [data-image-label="real"]')?.textContent||'',
      note:document.querySelector('#buildStatus').textContent};
  });
  ok('凸透镜把蜡烛成在光屏上',lensImg.type==='real'&&Math.abs(lensImg.x-480)<1&&Math.abs(lensImg.y-320)<1,JSON.stringify(lensImg));
  ok('画面标出倒立实像',lensImg.marks===1&&lensImg.label.includes('倒立'),JSON.stringify(lensImg));
  ok('蜡烛光经透镜命中光屏',lensImg.hits>=3,'hits='+lensImg.hits);
  ok('状态说明蜡烛成像',lensImg.note.includes('蜡烛'),lensImg.note);

  await page.click('#buildCandleMirrorExample');
  await page.waitForTimeout(100);
  const mirrorImg=await page.evaluate(()=>{
    const info=OpticsEngine.imageInfo(build.comps);
    return {type:info&&info.type,x:info&&info.point.x,y:info&&info.point.y,
      marks:document.querySelectorAll('#buildBoard [data-image="virtual"]').length,
      label:document.querySelector('#buildBoard [data-image-label="virtual"]')?.textContent||''};
  });
  ok('玻璃板成蜡烛正立虚像',mirrorImg.type==='virtual'&&Math.abs(mirrorImg.x-740)<1&&Math.abs(mirrorImg.y-280)<1,JSON.stringify(mirrorImg));
  ok('画面标出正立虚像',mirrorImg.marks===1&&mirrorImg.label.includes('正立'),JSON.stringify(mirrorImg));
  const mirrorDashed=await page.evaluate(()=>{
    const ls=[...document.querySelectorAll('#buildBoard [data-virtual-ray]')];
    return {n:ls.length,ids:[...new Set(ls.map(l=>l.dataset.virtualRay))],
      ends:ls.map(l=>({x:Number(l.getAttribute('x1')),y:Number(l.getAttribute('y1'))})),
      styles:ls.map(l=>l.getAttribute('stroke-dasharray')+'|'+l.getAttribute('stroke-linecap'))};
  });
  ok('玻璃板只把反射光反向延长',mirrorDashed.n>=5&&mirrorDashed.ids.length===1&&mirrorDashed.ids[0]==='m2',JSON.stringify(mirrorDashed.ids));
  ok('反向虚线全部交到虚像点',mirrorDashed.ends.length>=5&&mirrorDashed.ends.every(p=>Math.hypot(p.x-740,p.y-280)<1),JSON.stringify(mirrorDashed.ends.slice(0,2)));
  ok('虚像反向延长线不带流动 class',await page.evaluate(()=>{
    const ls=[...document.querySelectorAll('#buildBoard [data-virtual-ray]')];
    return ls.length>=5&&ls.every(l=>!l.classList.contains('ray-flow'));
  }));
  ok('反向延长线用等距圆点',mirrorDashed.styles.length>=5&&mirrorDashed.styles.every(s=>s==='0.1 8|round'),JSON.stringify(mirrorDashed.styles.slice(0,2)));

  ok('放大镜示例按钮存在',await page.locator('#buildMagnifierExample').count()===1);
  await page.click('#buildMagnifierExample');
  await page.waitForTimeout(100);
  const magImg=await page.evaluate(()=>{
    const info=OpticsEngine.imageInfo(build.comps);
    return {type:info&&info.type,x:info&&info.point.x,y:info&&info.point.y,m:info&&info.m,
      dashed:document.querySelectorAll('#buildBoard [data-virtual-ray]').length,
      label:document.querySelector('#buildBoard [data-image-label="virtual"]')?.textContent||'',
      note:document.querySelector('#buildStatus').textContent};
  });
  ok('放大镜成左侧正立放大虚像',magImg.type==='virtual'&&Math.abs(magImg.x-220)<1&&Math.abs(magImg.y-240)<1&&magImg.m>2.9,JSON.stringify(magImg));
  ok('折射光画出反向延长虚线',magImg.dashed>=5&&magImg.label.includes('正立'),JSON.stringify(magImg));
  ok('状态说明反向延长线',magImg.note.includes('反向延长线'),magImg.note);
  await page.click('#buildClear');
  await page.waitForTimeout(80);

  ok('桌面无脚本错误',errs.length===0,errs.join(' | '));

  // ---- 切回主实验台，数据宿主切回 ----
  await I124(page,'lab');
  await page.waitForTimeout(120);
  await page.click('[data-exp="reflect"]');  // 切回反射实验，否则 exp 仍是 build
  await page.waitForTimeout(80);
  await page.click('#stepTab2'); await page.waitForTimeout(120); await page.click('#recBtn');
  await page.waitForTimeout(100);
  ok('切回主实验台仍能记录',await page.evaluate(()=>state.records.length===1));
  ok('主数据面板有记录',(await page.locator('#dataPanel').textContent()).includes('反射'));

  // ---- 手机端 ----
  const m=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  const merrs=[];m.on('pageerror',e=>merrs.push(String(e)));
  await m.goto(file);
  await m.waitForTimeout(180);
  await I124(m,'build');
  await m.waitForTimeout(100);
  ok('手机端元件库可见',await m.locator('[data-btype]').count()===7);
  await m.click('#buildExample');
  await m.waitForTimeout(100);
  ok('手机端示例可载入',await m.evaluate(()=>build.comps.length===3));
  ok('手机端无脚本错误',merrs.length===0,merrs.join(' | '));

  await browser.close();
  console.log('\n结果：'+pass+' PASS / '+fail+' FAIL');
  process.exit(fail?1:0);
})();
