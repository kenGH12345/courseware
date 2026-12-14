/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');
const path=require('path');const f=n=>pathToFileURL(path.join(__PROJECT_DIR__,n)).href;
const CASES=[['声学实验台.html','medium'],['声学实验台.html','soundEnergy'],['光学实验台.html','reflect'],
 ['串并联电路-实验台.html','c1'],['串并联电路-实验台.html','meterDiscCompare'],['力学实验台.html','gravity']];
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1440,height:1000}});
for(const [n,exp] of CASES){
 await p.goto(f(n)+'?exp='+exp);await p.waitForTimeout(260);
 const r=await p.evaluate(()=>{
  const on=[...document.querySelectorAll('.view.on')].map(x=>x.id).join(',');
  const v=document.querySelector('.view.on');
  const btns=[...(v?v.querySelectorAll('button'):[])].filter(x=>/^(重置实验|记录这组读数|清空记录|生成实验报告|自己搭一套.*)$/.test((x.textContent||'').trim()))
   .map(x=>{const q=x.getBoundingClientRect();return {t:x.textContent.trim(),id:x.id,
    parent:(x.parentElement&&(x.parentElement.id||x.parentElement.className||x.parentElement.tagName))||'',
    x:Math.round(q.x),y:Math.round(q.y),inStep:!!x.closest('[data-step-action]'),inHead:!!x.closest('.panel-head')}});
  const first=v?(v.querySelector('.lab > .panel')||v.querySelector('.panel.col')):null;
  const kids=first?[...first.children].slice(0,10).map(k=>k.id||k.className||k.tagName):[];
  const st=[...document.querySelectorAll('#lessonChain,#tbSteps,.tb-steps,[data-e85-step],[data-tb94-step]')]
   .filter(x=>x.getBoundingClientRect().width>0).slice(0,2).map(x=>{const q=x.getBoundingClientRect();
    return {id:x.id||x.getAttribute('data-e85-step')||'',parent:(x.parentElement&&(x.parentElement.id||x.parentElement.className))||'',
      x:Math.round(q.x),y:Math.round(q.y),w:Math.round(q.width),txt:(x.textContent||'').trim().slice(0,40)}});
  const head=first?first.getBoundingClientRect():null;
  return {on,btns,kids,first:head?{x:Math.round(head.x),y:Math.round(head.y),w:Math.round(head.width)}:null,
    head:!!(first&&first.querySelector('.panel-head')),st,
    stepActions:[...document.querySelectorAll('[data-step-action]')].map(x=>x.dataset.stepAction)};
 });
 console.log('==',n,'?exp='+exp,'|',r.on,'| panel-head',r.head,'| first',JSON.stringify(r.first),'| stepActions',r.stepActions);
 r.btns.forEach(x=>console.log('   BTN',x.t,'#'+x.id,'parent',x.parent,'x',x.x,'y',x.y,'inStep',x.inStep,'inHead',x.inHead));
 console.log('   kids',JSON.stringify(r.kids));
 console.log('   steps',JSON.stringify(r.st));
}
await b.close()})();
