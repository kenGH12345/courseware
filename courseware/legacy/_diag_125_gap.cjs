/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 第一百二十五节改前实证：ken哥 给《电学四项演示实验.html》要求「参考并优化对应的四个实验 交互 功能 体验 都要参考」。
 * 先钉死：参考作品是哪四课、现有课件里这四课在哪、现在到底有没有、参考作品有哪些交互/功能。 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');
const path=require('path'),fs=require('fs');
const HERE=__PROJECT_DIR__,f=n=>pathToFileURL(path.join(HERE,n)).href;
const rd=n=>fs.readFileSync(path.join(HERE,n),'utf8');
const REF='C:/Users/kenzheng/Downloads/电学四项演示实验.html';
const KEYS=['meterDiscCompare','bulbVoltageBrightness','jouleHeatR','jouleHeatI'];
const GAPS=['节能灯与电吹风接同一电路，比较电能表铝盘转动快慢',
  '比较灯泡在不同电压下的发光情况',
  '两个密闭容器中空气温度变化的快慢一样吗',
  '电流大小不同，产生热量的多少相同吗'];

console.log('== 参考作品 ==');
const ref=fs.readFileSync(REF,'utf8');
console.log('bytes',ref.length,'tabs',(ref.match(/class="experiment-tab/g)||[]).length,
  'canvas',(ref.match(/<canvas /g)||[]).length,'badge',(ref.match(/class="state-badge"/g)||[]).length,
  'log',(ref.match(/class="log-table"/g)||[]).length,'quiz',(ref.match(/class="quiz"/g)||[]).length);
console.log('四个实验:',[...ref.matchAll(/data-experiment="(\w+)"/g)].map(m=>m[1]).join(','));
console.log('交互特征:',['autoCompare','heatIAuto','data-meter-guess','data-heat-r-guess','data-heat-i-guess',
  'bindCanvasSwitch','setSliderFromPointer','data-time-scale','data-heat-r-scale','data-heat-i-scale',
  'meterPower','lampSwitch','heatRPower','heatIPower','teacherDrawer','footer-note','renderCompareBars',
  'renderHeatIBars','recordMeterData','recordHeatR','recordHeatI','meterCaptionText','keydown']
  .filter(k=>ref.includes(k)).join(' | '));
console.log('模型边界:',(ref.match(/<footer class="footer-note">([\s\S]*?)<\/footer>/)||[])[1]);

console.log('\n== 现有课件 ==');
const toc=rd('初中物理实验室.html'),cir=rd('串并联电路-实验台.html'),
  eng=rd('circuit-engine.js'),ele=rd('circuit-elements.js'),host=rd('_94_host_block.js');
console.log('目录四条灰卡:',GAPS.map(g=>g+'='+toc.includes("gap:['"+g+"']" )).join(' / '));
console.log('目录第十八章:',(toc.match(/\{no:'第十八章'[\s\S]*?\]\},/)||[])[0]);
console.log('电路课件 EXPS 键数:',(host.match(/^  \w+:\{/gm)||[]).length);
console.log('内核 FRAMES 键:',[...eng.matchAll(/^  (\w+):(\w+)Frame[,}]/gm)].map(m=>m[1]).join(','));
console.log('元件 E94/E95 注册键:',[...ele.matchAll(/^  (\w+):\{name:/gm)].map(m=>m[1]).join(','));
console.log('四课现在是已做实验吗:',KEYS.map(k=>k+'='+(toc.includes(k+':{n:')||host.includes(k+':{'))).join(' '));
console.log('课件外链数:',(cir.match(/<script src=/g)||[]).length,
  '课本实验页:',cir.includes('id="view-textbook"'),
  '顶部页签:',(cir.match(/<button class="tab/g)||[]).length);

(async()=>{
  const b=await chromium.launch();const p=await b.newPage({viewport:{width:1440,height:1000}});
  const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.goto(f('初中物理实验室.html'));await p.waitForTimeout(400);
  const t=await p.evaluate(()=>({stats:document.querySelector('#stats')?.textContent.replace(/\s+/g,' ').trim(),
    gaps:[...document.querySelectorAll('.gaplist li')].map(n=>n.textContent.trim())}));
  console.log('\n目录统计:',t.stats);
  console.log('第十八章四条灰卡在页面上:',GAPS.map(g=>g+'='+t.gaps.some(x=>x.includes(g.slice(0,10)))).join(' / '));
  await p.goto(f('串并联电路-实验台.html')+'?exp=chargeInteraction');await p.waitForTimeout(400);
  const c=await p.evaluate(()=>({exps:Object.keys(window.__TB94__.exps()),
    board:document.querySelector('#tbBoard')?.innerHTML.length,
    steps:document.querySelectorAll('#tbSteps [data-tb94-step]').length,
    ctls:[...document.querySelectorAll('#tbControls [data-tb94-ctl]')].map(n=>n.dataset.tb94Ctl),
    view:[...document.querySelectorAll('.view.on')].map(v=>v.id).join(',')}));
  console.log('现有课本实验页:',JSON.stringify(c));
  for(const k of KEYS){
    await p.goto(f('串并联电路-实验台.html')+'?exp='+k);await p.waitForTimeout(220);
    const x=await p.evaluate(()=>({exp:window.__TB94__.exp,
      view:[...document.querySelectorAll('.view.on')].map(v=>v.id).join(','),
      board:document.querySelector('#tbBoard')?.innerHTML.length||0}));
    console.log('深链',k,'→',JSON.stringify(x));
  }
  console.log('页面错误:',errs.length,errs.slice(0,3));
  await b.close();
})();
