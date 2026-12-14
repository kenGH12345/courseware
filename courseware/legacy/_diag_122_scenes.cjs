/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 第一百二十二节追问实证：① 通电导线受力／② 通电线圈扭转 两个场景当前输出。 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');const path=require('path');
(async()=>{const b=await chromium.launch();
const p=await (await b.newContext({viewport:{width:1440,height:1050},deviceScaleFactor:1})).newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));
for(const s of ['wire','coil','motor']){
  await p.goto(pathToFileURL(path.join(__PROJECT_DIR__,'物理-电与磁.html')).href+'?exp=motorContinuous&scene='+s);
  await p.waitForTimeout(650);
  await p.screenshot({path:path.join(__PROJECT_DIR__,'shots','e122-before-scene-'+s+'.png')});
  const x=await p.evaluate(()=>{const B=document.querySelector('#board'),q=s=>B.querySelector(s);
    return {scene:q('[data-em111-motor-scene]')?.getAttribute('data-em111-motor-scene'),
      stage:!!q('[data-em122-stage]'),top:!!q('[data-em122-top]'),note:!!q('[data-em122-note]'),
      boxes:B.querySelectorAll('[data-em122-pole-box]').length,
      sw:!!q('[data-em97-switch-hit]'),circuit:!!q('[data-em122-circuit]'),
      comm:!!q('[data-em97-commutator]'),dragHit:!!q('[data-em122-hit]'),
      battery:!!q('[data-em97-battery]'),horseshoe:!!q('[data-em97-horseshoe]'),
      lines:B.querySelectorAll('[data-em111-field-line]').length,
      arrows:B.querySelectorAll('[data-em97-arrow],[data-em116-arrow]').length,
      texts:B.querySelectorAll('text').length,
      card:(q('[data-e85-card]')?.textContent||'').replace(/\s+/g,' ').slice(0,120)};});
  console.log(s,JSON.stringify(x));}
console.log('errs',errs);await b.close()})();
