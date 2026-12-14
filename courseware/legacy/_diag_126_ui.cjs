/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');const path=require('path'),fs=require('fs');
const FILES=['力学实验台-分层源码.html','力学实验台.html','声学实验台.html','光学实验台.html','串并联电路-实验台.html',
 '力学-力与测量.html','力学-压强.html','力学-浮力.html','力学-简单机械.html','力学-运动与力.html',
 '物理-内能.html','物理-热机.html','物理-物态变化.html','物理-电与磁.html','物理-电磁波与通信.html',
 '物理-质量与密度.html','物理-长度与时间.html'];
const f=n=>pathToFileURL(path.join(__PROJECT_DIR__,n)).href;
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1440,height:1000}});
for(const name of FILES){
 await p.goto(f(name));await p.waitForTimeout(200);
 const r=await p.evaluate(()=>{
  const lab=document.querySelector('#view-lab')||document.querySelector('#view-textbook');
  const host=lab?lab.querySelector('.lab')||lab:document.body;
  const cols=lab?[...lab.querySelectorAll(':scope > .panel, :scope > .lab > .panel')]:[];
  const first=lab?(lab.querySelector('.lab > .panel')||lab.querySelector('.panel.col')):null;
  const info=s=>{const n=document.querySelector(s);if(!n)return null;
    const box=n.getBoundingClientRect();const par=n.parentElement;
    return {txt:(n.textContent||'').trim().slice(0,24),parent:par?(par.id||par.className||par.tagName):'',
      x:Math.round(box.x),y:Math.round(box.y),vis:box.width>0&&box.height>0,
      inStep:!!n.closest('[data-step-action]'),inHead:!!n.closest('.panel-head')}};
  const btns=[...document.querySelectorAll('button')].filter(n=>{
    const t=(n.textContent||'').trim();
    return /^(重置实验|记录这组读数|清空记录|生成实验报告|自己搭一套.*)$/.test(t)})
    .map(n=>{const box=n.getBoundingClientRect(),par=n.parentElement;
      return {t:n.textContent.trim().slice(0,20),id:n.id,parent:par?(par.id||par.className||par.tagName):'',
        x:Math.round(box.x),y:Math.round(box.y),vis:box.width>0&&box.height>0,
        inStep:!!n.closest('[data-step-action]'),inHead:!!n.closest('.panel-head')}});
  const steps=[...document.querySelectorAll('[id*="tep"],[id*="hain"],[data-e85-step],[data-tb94-step]')]
    .filter(n=>n.getBoundingClientRect().width>0).slice(0,6).map(n=>{const box=n.getBoundingClientRect();
      return {id:n.id||n.getAttribute('data-e85-step')||n.getAttribute('data-tb94-step')||'',cls:n.className||'',
        parent:(n.parentElement&&(n.parentElement.id||n.parentElement.className))||'',
        x:Math.round(box.x),y:Math.round(box.y)}});
  return {view:lab?lab.id:'',firstCol:first?(first.id||first.className):'',
    panelHead:!!(first&&first.querySelector('.panel-head')),
    btns:btns.filter(x=>x.vis),park:info('#inquiryActionPark'),parkHidden:!!document.querySelector('#inquiryActionPark')?.style.display,
    steps,motion:info('#motionBar'),tbSteps:info('#tbSteps'),lessonChain:info('#lessonChain')};
 });
 console.log('==',name,'| view',r.view,'| panel-head',r.panelHead);
 r.btns.forEach(x=>console.log('   BTN',x.t,'#'+x.id,'parent',x.parent,'x',x.x,'y',x.y,'inStep',x.inStep,'inHead',x.inHead));
 (r.steps||[]).forEach(x=>console.log('   STEP',x.id,x.cls,'parent',x.parent,'x',x.x,'y',x.y));
}
await b.close()})();
