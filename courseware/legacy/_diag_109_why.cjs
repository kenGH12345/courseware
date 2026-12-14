/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* ken哥 追问「你究竟改了啥 感觉什么都没改」：实证他现在打开的目录页点进 20.1 后能看到什么。 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');const path=require('path');
const f=n=>pathToFileURL(path.join(__PROJECT_DIR__,n)).href;
(async()=>{const b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:1440,height:1050}});
await ctx.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
const p=await ctx.newPage();let errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(f('初中物理实验室.html'));await p.waitForTimeout(600);
console.log('=== 目录首屏 ===');
console.log(JSON.stringify(await p.evaluate(()=>({title:document.title,
  chapters:document.querySelectorAll('.chapter,[data-ch]').length,
  iframe:(document.querySelector('iframe')||{}).src||'',
  hasNewToolBar:!!document.querySelector('#em109PlayBox'),
  hasMagneticLines:!!document.querySelector('[data-em109-lines]')}))));
/* 找「第二十章」章卡与 20.1 节卡，真人点进去 */
const before=await p.evaluate(()=>[...document.querySelectorAll('*')]
  .filter(e=>e.children.length===0&&/第二十章/.test(e.textContent||'')).slice(0,3)
  .map(e=>({tag:e.tagName,cls:e.className,txt:(e.textContent||'').slice(0,30)})));
console.log('第二十章 节点',JSON.stringify(before));
await p.evaluate(()=>{const e=[...document.querySelectorAll('*')]
  .find(e=>e.children.length===0&&/第二十章/.test(e.textContent||''));
  if(e)(e.closest('[data-ch],[data-no],li,div')||e).click();});
await p.waitForTimeout(400);
const sec=await p.evaluate(()=>[...document.querySelectorAll('*')]
  .filter(e=>e.children.length===0&&/20\.1/.test(e.textContent||'')).slice(0,3)
  .map(e=>({tag:e.tagName,cls:e.className,txt:(e.textContent||'').slice(0,40)})));
console.log('20.1 节点',JSON.stringify(sec));
await p.evaluate(()=>{const e=[...document.querySelectorAll('*')]
  .find(e=>e.children.length===0&&/20\.1/.test(e.textContent||''));
  if(e)(e.closest('[data-no],[data-s],li,div')||e).click();});
await p.waitForTimeout(700);
console.log('=== 点 20.1 后的 iframe ===');
console.log(JSON.stringify(await p.evaluate(()=>({src:(document.querySelector('iframe')||{}).src||'',
  frames:document.querySelectorAll('iframe').length}))));
for(const fr of p.frames()){
  if(fr===p.mainFrame())continue;
  try{console.log('iframe 内',JSON.stringify(await fr.evaluate(()=>({
    url:location.href.split('/').pop().slice(0,60),
    exp:(typeof state!=='undefined')?state.exp:'',
    toolBar:!!document.querySelector('#em109PlayBox'),
    toolBarText:(document.querySelector('#em109PlayBox')||{}).textContent?.slice(0,90)||'',
    lines:(document.querySelector('[data-em109-lines]')||{}).getAttribute?.('data-em109-lines-n')||'',
    probe:(document.querySelector('[data-em109-handle]')||{}).tagName||'',
    status:(document.querySelector('#status')||{}).textContent?.slice(0,70)||''
  }))));}catch(e){console.log('iframe 读取失败',e.message.slice(0,80))}
}
await p.screenshot({path:path.join(__PROJECT_DIR__,'shots','e109-from-toc.png')});
console.log('errs',errs.length,errs.slice(0,3));await b.close();})();
