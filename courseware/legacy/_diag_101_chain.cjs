/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 第一百零二节追问「网上有什么实验可以参考的嘛 感觉各环节很脱节」实证摸底：
 * 不猜、不凭感觉，逐格量真人深链进 21.1 第一课后，学生实际能看到的
 * 「上一环 → 这一环 → 下一环」文字与按钮到底有没有。 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');const path=require('path');
const f=p=>pathToFileURL(path.join(__PROJECT_DIR__,p)).href;
const lab=f('物理-电磁波与通信.html');
const toc=f('初中物理实验室.html');
const probe=()=>{
  const vis=e=>{if(!e)return false;const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(e).visibility!=='hidden'};
  const txt=s=>[...document.querySelectorAll(s)].filter(vis).map(e=>(e.textContent||'').trim().replace(/\s+/g,' ')).filter(Boolean);
  const body=(document.body.innerText||'').replace(/\s+/g,' ');
  return {
    url:location.search,
    steps:txt('#inquirySteps *').slice(0,14),
    quests:txt('#quests').slice(0,3),
    status:txt('#status').slice(0,3),
    buttons:txt('button').filter(t=>/下一|上一|继续|对比|章|课|小结|运用|过关|返回|目录/.test(t)).slice(0,20),
    hasNext:/下一课|下一实验|继续下一|过渡提问|对比表|知识运用|章内/.test(body),
    bridgeVisible:txt('.home-bridge'),
    topicRow:txt('.topic-row'),
    cardCount:document.querySelectorAll('.exp-card,.pcell,[data-exp]').length,
    tableCols:txt('#dataPanel th').slice(0,14),
    reportCols:txt('#reportHost th').slice(0,14),
    prompt:txt('#conclusionPrompt,#conclusionBox,[data-prompt]').slice(0,3),
    bodyHead:body.slice(0,420)
  };
};
(async()=>{
  const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1440,height:1000}});
  await ctx.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
  const p=await ctx.newPage();let errs=[];p.on('pageerror',e=>errs.push(e.message));
  for(const k of ['emWaveGeneration','emWaveVacuum','emWaveTxRx','waterLightGuide']){
    await p.goto(lab+'?exp='+k);await p.waitForTimeout(360);
    const r=await p.evaluate(probe);
    console.log('=== '+k+' ===');
    console.log(JSON.stringify(r));
  }
  console.log('--- 章目录页 21.1 的深链与卡面 ---');
  await p.goto(toc);await p.waitForTimeout(360);
  const tocInfo=await p.evaluate(()=>{
    const b=[...document.querySelectorAll('button')].find(x=>/九年级/.test(x.textContent||''));
    if(b)b.click();
    return {tabs:[...document.querySelectorAll('#bookTabs button')].map(x=>x.textContent.trim())};
  });
  await p.waitForTimeout(250);
  const ch=await p.evaluate(()=>{
    const b=[...document.querySelectorAll('[data-chapter]')].find(x=>/第二十一章/.test(x.getAttribute('data-chapter')||''));
    if(b)b.click();return !!(b);
  });
  await p.waitForTimeout(250);
  console.log('tocTabs',JSON.stringify(tocInfo),'chClicked',ch);
  console.log('tocText',JSON.stringify(await p.evaluate(()=>{
    const e=[...document.querySelectorAll('[data-sec-open]')].filter(x=>/21\./.test(x.getAttribute('data-sec-open')||''));
    return e.map(x=>(x.textContent||'').trim().replace(/\s+/g,' ').slice(0,240));
  })));
  console.log('pageErrs',errs.length,errs.slice(0,4));
  await b.close();
})();
