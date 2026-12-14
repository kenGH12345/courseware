/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 第一百一十八节改前清点：现有 solenoidField 课画面/控件/帧 vs 参考作品表现层 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');const path=require('path');
const f=n=>pathToFileURL(path.join(__PROJECT_DIR__,n)).href;
const ref='file:///C:/Users/kenzheng/Downloads/%E9%80%9A%E7%94%B5%E8%9E%BA%E7%BA%BF%E7%AE%A1%E7%9A%84%E7%A3%81%E5%9C%BA%E5%AE%9E%E9%AA%8C.html';
(async()=>{const b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:1440,height:1050}});
await ctx.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto(f('物理-电与磁.html')+'?exp=solenoidField');await p.waitForTimeout(700);
const d=await p.evaluate(()=>{
  const q=s=>document.querySelector(s),R=e=>{if(!e)return null;const r=e.getBoundingClientRect();
    return {x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height)}};
  const board=q('#board'),texts=[...board.querySelectorAll('text')].map(t=>t.textContent.trim()).filter(Boolean);
  return {exp:state.exp,p:{...state.p},
    controls:[...document.querySelectorAll('#controls .field')].map(x=>{const e=x.querySelector('select,input');
      return {label:x.querySelector('label')?.textContent.trim(),tag:e?.tagName,key:e?.dataset.key,
        value:e?.value,opts:e?.tagName==='SELECT'?[...e.options].map(o=>o.value):null}}),
    scene:{r:R(q('[data-em97-scene="solenoidField"]')),
      poleR:q('[data-em97-scene="solenoidField"]')?.getAttribute('data-em97-pole-r'),
      poleL:q('[data-em97-scene="solenoidField"]')?.getAttribute('data-em97-pole-l')},
    parts:{solenoid:!!q('[data-em97-solenoid]'),solenoidTurns:q('[data-em97-solenoid]')?.getAttribute('data-em97-turns'),
      fieldLines:board.querySelectorAll('[data-em111-field-line]').length,
      fieldGroup:!!q('[data-em97-field-lines]'),battery:!!q('[data-em97-battery]'),
      needles:board.querySelectorAll('[data-em97-needle]').length,
      probe:!!q('[data-em109-hit]'),circuit:!!q('[data-em118-circuit]'),
      ruleCard:!!q('[data-em118-rule]'),table:!!q('[data-em118-table]'),
      endView:!!q('[data-em118-end]'),coilEllipses:board.querySelectorAll('ellipse').length},
    card:{r:R(q('#board [data-e85-card]')),text:q('#board [data-e85-card]')?.textContent.replace(/\s+/g,' ').slice(0,260)},
    side:{r:R(q('#inquirySide')),title:q('#inquirySide h3')?.textContent.trim()},
    texts,status:q('#status')?.textContent.slice(0,220),
    frame:(()=>{try{const F=window.E?window.E.emFrame('solenoidField',state.p,null):null;
      return F?{rig:F.rig,params:F.params,em118:!!F.em118,em109:!!F.em109,needleAngle:F.needleAngle}:null}catch(e){return 'ERR '+e.message}})()};});
console.log('=== 改前 ===');console.log(JSON.stringify(d,null,1));console.log('errs',JSON.stringify(errs));
const r=await ctx.newPage();const rerrs=[];r.on('pageerror',e=>rerrs.push(e.message));
await r.goto(ref);await r.waitForTimeout(800);
const rd=await r.evaluate(()=>{
  const $=id=>document.getElementById(id),c=$('labCanvas');
  return {title:document.title,canvas:{w:c.clientWidth,h:c.clientHeight},
    api:!!window.__solenoid,
    state:window.__solenoid?{closed:window.__solenoid.state.closed,current:window.__solenoid.state.current,
      turns:window.__solenoid.state.turns,core:window.__solenoid.state.core,probe:window.__solenoid.state.probe}:null,
    geom:window.__solenoid?window.__solenoid.geometry:null,
    compassItems:window.__solenoid?window.__solenoid.compassItems():null,
    controls:[...document.querySelectorAll('.control-deck button,.control-deck input,.control-deck select')]
      .map(x=>({tag:x.tagName,id:x.id,text:(x.textContent||'').trim().slice(0,26),type:x.type,min:x.min,max:x.max})),
    badges:[...document.querySelectorAll('.badge')].map(x=>x.textContent),
    ruleSvg:!!document.querySelector('.rule-layout svg'),
    table:[...document.querySelectorAll('.field-table tbody tr')].map(t=>[...t.children].map(x=>x.textContent)),
    panel:{title:$('liveTitle')?.textContent,readouts:[$('currentRead')?.textContent,$('turnsRead')?.textContent,
      $('strengthRead')?.textContent,$('coreRead')?.textContent],chain:[...document.querySelectorAll('.energy-chain li')].map(x=>x.textContent)},
    model:Object.keys(window.SolenoidModel||{})};});
console.log('=== 参考作品 ===');console.log(JSON.stringify(rd,null,1));console.log('ref errs',JSON.stringify(rerrs));
await r.screenshot({path:path.join(__PROJECT_DIR__,'shots','e118-ref-overview.png'),fullPage:false});
await b.close()})();
