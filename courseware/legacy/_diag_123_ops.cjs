/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 第一百二十三节：清点「能在画面里直接操作却还做成 UI」的实物操作类控件。
 * 只看「电路 / 电源 / 接触 / 加热开关」这类教材装置里本来就有实物开关的键，
 * 酒精灯加热功率（W）、火力档这类连续自变量不在此列。 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');const path=require('path');
const f=n=>pathToFileURL(path.join(__PROJECT_DIR__,n)).href;
const TARGET={
  inductionCondition:['switch'],handGenerator:['closed'],emWaveGeneration:['contact'],
  oersted:['power'],solenoidField:['power'],solenoidDistribution:['power'],
  electromagnet:['power'],wireForce:['power'],coilTwist:['power'],motorContinuous:[]
};
(async()=>{
  const b=await chromium.launch();
  const p=await (await b.newContext({viewport:{width:1440,height:1050}})).newPage();
  const errs=[];p.on('pageerror',e=>errs.push(e.message));
  const out=[];
  for(const [exp,keys] of Object.entries(TARGET)){
    await p.goto(f('力学实验台-分层源码.html')+'?exp='+exp);await p.waitForTimeout(300);
    const y=await p.evaluate(keys=>{
      const B=document.querySelector('#board'),q=s=>B?B.querySelectorAll(s).length:0;
      const cfg=(typeof EXPS!=='undefined'&&EXPS[state.exp]||{}).controls||[];
      const pick=cfg.filter(c=>keys.includes(c.key)).map(c=>({key:c.key,label:c.label,
        options:(typeof c.options==='function'?c.options(state.p):c.options),type:c.options?'select':'range'}));
      const rect=n=>{const b=n.getBoundingClientRect();return [Math.round(b.x),Math.round(b.y),Math.round(b.width),Math.round(b.height)]};
      const sw=[...B.querySelectorAll('[data-em109-switch],[data-em97-switch-hit],[data-em113-closed],[data-em114-wire]')]
        .map(n=>({tag:n.tagName,attr:n.getAttributeNames().filter(a=>a.startsWith('data-')).slice(0,5),rect:rect(n)}));
      return {cfg:pick,p:{...state.p},
        selectKeys:[...document.querySelectorAll('#controls [data-key]')].map(n=>n.dataset.key).join(','),
        sw,clickable:q('[style*="cursor:pointer"],[style*="cursor:grab"]'),
        steps:q('[data-e85-step][data-e85-step-on]'),
        boardTexts:q('text'),
        status:(document.querySelector('#status')?.textContent||'').replace(/\s+/g,' ').slice(0,100)};
    },keys);
    out.push({exp,keys,...y});
    console.log(exp,'|',JSON.stringify(y.cfg),'| p=',JSON.stringify(y.p).slice(0,240));
    console.log('   控件',y.selectKeys,'| 画面开关/导线',JSON.stringify(y.sw),'| 可点',y.clickable,'| 步骤条',y.steps);
  }
  require('fs').writeFileSync(path.join(__PROJECT_DIR__,'scratch','diag123ops.json'),JSON.stringify(out,null,1));
  console.log('errs',errs);await b.close()})();
