/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 第一百一十七节改前清点：右手定则所在右栏面板、观察与记录卡下方空白、三个下拉控件 */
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
  const side=q('#inquirySide'),panel=q('#em115Panel');
  const card=[...document.querySelectorAll('#board [data-e85-card]')][0];
  const sts=[...document.querySelectorAll('#board [data-e85-status]')].map(t=>({s:t.textContent.slice(0,50),r:R(t)}));
  return {exp:state.exp,p:{...state.p},
    controls:[...document.querySelectorAll('#controls .field')].map(x=>({
      label:x.querySelector('label')?.textContent.trim(),tag:x.querySelector('select,input')?.tagName,
      key:x.querySelector('select,input')?.dataset.key,opts:x.querySelector('select')
        ?[...x.querySelector('select').options].map(o=>o.value):null})),
    sideChildren:[...side.children].map(x=>({tag:x.tagName,id:x.id,cls:x.className,
      text:(x.textContent||'').replace(/\s+/g,' ').slice(0,70),r:R(x)})),
    panel:panel?{r:R(panel),rule:R(q('.em115-rule')),tasks:document.querySelectorAll('[data-em115-task]').length,
      quiz:document.querySelectorAll('[data-em115-quiz]').length,
      chain:document.querySelectorAll('.em115-chain li').length,
      buttons:[...panel.querySelectorAll('.em115-btn')].map(x=>x.id||x.textContent.trim())}:null,
    card:R(card),cardText:(card?.textContent||'').replace(/\s+/g,' ').slice(0,240),
    status:sts,notice:R(q('[data-e85-notice]')),
    ruleSvg:q('.em115-rule svg')?.outerHTML.slice(0,200),
    board:R(q('#board'))};});
console.log(JSON.stringify(d,null,1));console.log('errs',JSON.stringify(errs));await b.close()})();
