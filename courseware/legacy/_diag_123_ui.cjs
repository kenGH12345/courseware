/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 第一百二十三节改前清点：流程按钮位置、做中学结构、控件区里「实物操作类」下拉有多少。 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');const path=require('path');
const f=n=>pathToFileURL(path.join(__PROJECT_DIR__,n)).href;
(async()=>{
  const b=await chromium.launch();
  const p=await (await b.newContext({viewport:{width:1440,height:1050}})).newPage();
  const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.goto(f('力学实验台-分层源码.html'));
  await p.waitForTimeout(700);
  const base=await p.evaluate(()=>{
    const $=s=>document.querySelector(s),r=n=>{const b=n.getBoundingClientRect();return [Math.round(b.x),Math.round(b.y)]};
    return {exps:typeof EXPS!=='undefined'?Object.keys(EXPS):[],
      buttons:['#btnReset','#autoRecToggle','#labRec','#labReport','#labToBuild']
        .map(s=>({s,exists:!!$(s),text:$(s)?$(s).textContent.trim():'',pos:$(s)?r($(s)):null})),
      panel:$('.lab .panel.col')?r($('.lab .panel.col')):null,
      board:$('#board .board-box')||$('.board-box')?r($('.board-box')):null,
      inquiry:r($('#inquirySide')),
      steps:($('#inquirySteps').textContent||'').replace(/\s+/g,' ').slice(0,220),
      stepCards:[...document.querySelectorAll('#inquirySteps .step-card')].map(n=>
        ({n:n.dataset.step,t:(n.textContent||'').replace(/\s+/g,' ').slice(0,120)}))};});
  console.log('BASE',JSON.stringify(base,null,1));
  const list=[];
  for(const e of base.exps){
    await p.goto(f('力学实验台-分层源码.html')+'?exp='+e);
    await p.waitForTimeout(220);
    const x=await p.evaluate(()=>{
      const cs=[...document.querySelectorAll('#controls .field')].map(n=>({
        label:(n.querySelector('label')?.textContent||'').replace(/\s+/g,' ').trim(),
        key:n.querySelector('[data-key]')?.dataset.key||'',
        type:n.querySelector('select')?'select':n.querySelector('input[type=range]')?'range':'?'}));
      const B=document.querySelector('#board');
      return {cs,hits:B?B.querySelectorAll('[data-em97-switch-hit],[data-em122-hit],[data-em113-crank-hit],[data-em109-switch],[data-em116-hit],[style*="cursor:pointer"],[style*="cursor:grab"]').length:0,
        texts:B?B.querySelectorAll('text').length:0,
        stepText:[...document.querySelectorAll('#board text')].map(t=>t.textContent).filter(t=>/教材做到|接小灯泡/.test(t)).slice(0,3)};});
    list.push({exp:e,controls:x.cs,boardHits:x.hits,texts:x.texts,stepText:x.stepText});
  }
  require('fs').writeFileSync(path.join(__PROJECT_DIR__,'scratch','diag123ui.json'),JSON.stringify(list,null,1));
  const step=list.filter(x=>x.controls.some(c=>c.label.includes('教材做到哪一步')||c.key==='step'));
  console.log('EXPS',list.length,'STEP-CONTROL',step.length);
  step.forEach(x=>console.log('  STEP',x.exp,JSON.stringify(x.controls)));
  const physical=list.map(x=>({exp:x.exp,keys:x.controls.filter(c=>/开关|通断|闭合|断开|接上|接小灯泡|摇|搭|切换/.test(c.label)).map(c=>c.label+':'+c.key)}))
    .filter(x=>x.keys.length);
  console.log('PHYSICAL-LABEL',physical.length);
  physical.forEach(x=>console.log('  ',x.exp,JSON.stringify(x.keys)));
  console.log('errs',errs);await b.close()})();
