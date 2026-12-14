/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');
const path=require('path');const f=n=>pathToFileURL(path.join(__PROJECT_DIR__,n)).href;
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1440,height:1000}});
for(const n of ['力学实验台.html','声学实验台.html','光学实验台.html','串并联电路-实验台.html']){
 await p.goto(f(n));await p.waitForTimeout(220);
 const r=await p.evaluate(()=>{
  const v=document.querySelector('#view-lab'),out={views:[...document.querySelectorAll('.view.on')].map(x=>x.id)};
  const all=[...document.querySelectorAll('button')].filter(x=>/^(重置实验|记录这组读数|清空记录|生成实验报告|自己搭一套.*)$/.test((x.textContent||'').trim()));
  out.btns=all.map(x=>{const q=x.getBoundingClientRect(),v2=x.closest('.view');
   return {t:x.textContent.trim(),id:x.id,view:v2?v2.id:'',parent:(x.parentElement&&(x.parentElement.id||x.parentElement.className))||'',
    vis:q.width>0&&q.height>0,x:Math.round(q.x),y:Math.round(q.y),
    inStep:!!x.closest('[data-step-action]'),inHead:!!x.closest('.panel-head')}});
  const inLab=v?[...v.querySelectorAll(':scope > .lab > .panel, :scope > .panel')]:[];
  out.cols=inLab.map(c=>{const q=c.getBoundingClientRect();return {id:c.id,cls:c.className,x:Math.round(q.x),y:Math.round(q.y),w:Math.round(q.width),
    head:!!c.querySelector('.panel-head'),kids:[...c.children].slice(0,6).map(k=>k.id||k.className||k.tagName)}});
  const st=[...document.querySelectorAll('#lessonChain,#tbSteps,[data-e85-step],[data-tb94-step],.tb-steps')].filter(x=>x.getBoundingClientRect().width>0);
  out.steps=st.slice(0,3).map(x=>{const q=x.getBoundingClientRect();return {id:x.id||x.getAttribute('data-e85-step')||'',tag:x.tagName,
    parent:(x.parentElement&&(x.parentElement.id||x.parentElement.className||x.parentElement.tagName))||'',
    x:Math.round(q.x),y:Math.round(q.y),w:Math.round(q.width)}});
  out.park=!!document.querySelector('#inquiryActionPark');
  out.stepActions=[...document.querySelectorAll('[data-step-action]')].map(x=>x.dataset.stepAction+':'+(x.textContent||'').trim().slice(0,30));
  return out;
 });
 console.log('==',n,'views',r.views,'park',r.park,'stepActions',JSON.stringify(r.stepActions));
 r.btns.filter(x=>x.vis).forEach(x=>console.log('  BTN',x.t,'#'+x.id,'view',x.view,'parent',x.parent,'x',x.x,'y',x.y,'inStep',x.inStep,'inHead',x.inHead));
 console.log('  cols',JSON.stringify(r.cols));
 console.log('  steps',JSON.stringify(r.steps));
}
await b.close()})();
