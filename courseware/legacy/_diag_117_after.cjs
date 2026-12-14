/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 第一百一十七节改后逐格实证：右手定则进画面、右栏纯净、三条 range、文字相压、0 页面错误 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');const path=require('path');
const f=n=>pathToFileURL(path.join(__PROJECT_DIR__,n)).href;
(async()=>{const b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:1440,height:1050}});
await ctx.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto(f('物理-电与磁.html')+'?exp=oersted');await p.waitForTimeout(700);
const d=await p.evaluate(()=>{
  const q=s=>document.querySelector(s),R=e=>{if(!e)return null;const b=e.getBoundingClientRect();
    return {x:Math.round(b.x),y:Math.round(b.y),w:Math.round(b.width),h:Math.round(b.height)}};
  const side=q('#inquirySide'),card=q('#board [data-e85-card]');
  const rule=q('#board [data-em117-rule]');
  const texts=[...document.querySelectorAll('#board text')].map(t=>({s:(t.textContent||'').trim(),r:R(t)}));
  // 画面内文字两两相压扫描（同 SVG 坐标，缩放到同一视口后的屏幕矩形）
  const ov=[];for(let i=0;i<texts.length;i++)for(let j=i+1;j<texts.length;j++){
    const a=texts[i].r,c=texts[j].r;if(!a||!c||!a.w||!c.w)continue;
    const w=Math.min(a.x+a.w,c.x+c.w)-Math.max(a.x,c.x),h=Math.min(a.y+a.h,c.y+c.h)-Math.max(a.y,c.y);
    if(w>2&&h>2)ov.push([texts[i].s.slice(0,22),texts[j].s.slice(0,22),Math.round(w),Math.round(h)]);}
  return {exp:state.exp,p:{...state.p},
    controls:[...document.querySelectorAll('#controls .field')].map(x=>{const e=x.querySelector('select,input');
      return {label:x.querySelector('label')?.textContent.trim(),tag:e?.tagName,key:e?.dataset.key,
        type:e?.type,min:e?.min,max:e?.max,step:e?.step,value:e?.value,
        opts:e?.tagName==='SELECT'?[...e.options].map(o=>o.value):null,
        readout:x.querySelector('b')?.textContent.trim()}}),
    sideChildren:[...side.children].map(x=>({tag:x.tagName,id:x.id,cls:x.className,
      text:(x.textContent||'').replace(/\s+/g,' ').slice(0,70),r:R(x)})),
    panel:!!q('#em115Panel'),ruleDom:!!q('.em115-rule'),
    taskDom:document.querySelectorAll('[data-em115-task]').length,
    quizDom:document.querySelectorAll('[data-em115-quiz]').length,
    extraBtn:[...document.querySelectorAll('#em115PowerBtn,#em115ReverseBtn,#em115ResetBtn,#em115PosBelow,#em115PosAbove,#em115FieldBtn')].length,
    card:R(card),cardText:(card?.textContent||'').replace(/\s+/g,' ').slice(0,300),
    rule:R(rule),ruleText:(rule?.textContent||'').replace(/\s+/g,' ').slice(0,300),
    ruleDir:rule?.getAttribute('data-em117-rule-dir'),
    status:[...document.querySelectorAll('#board [data-e85-status]')].map(t=>({s:t.textContent.slice(0,80),r:R(t)})),
    notice:R(q('[data-e85-notice]')),board:R(q('#board')),
    overlaps:ov,textCount:texts.length,
    api:typeof window.__EM115__,frame:(()=>{try{return JSON.stringify(window.__EM115__.frame()).slice(0,420)}catch(e){return 'ERR '+e.message}})()};});
console.log(JSON.stringify(d,null,1));console.log('errs',JSON.stringify(errs));await b.close()})();
