/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 第一百二十六节专项：所有实验统一交互（生成侧 + 判据侧）。
 * ken哥 两张截图：①「这个还有实验没清理完」＝实验面板里还排着四个按钮；
 *                 ②「这个步骤统一放在实验面板左上角」＝「这节课按 4 步做」步骤条。
 * 改前实证（_diag_126_ui.cjs / _diag_126_lab.cjs / _diag_126_deep.cjs）：
 *   力学系 13 份第 123 节已归位；声学四颗按钮在面板底部 y=1200、步骤条 y=1113；
 *   光学四颗在 board-bar y=195、右栏没有做中学三步栏；
 *   电路课本实验页三颗在 board-bar y=131、步骤条在画面下方 y=799，且没有「重置实验」。
 * 判据覆盖：① 16 份 + 分层源码的统一 DOM 与一份配置；② 四套课件真人路径点按钮真生效；
 *   ③ 步骤条在面板左上角（面板头下、画布上、靠左）；④ 重画三步栏按钮不丢；
 *   ⑤ 自由搭建页不冒出第二套按钮、自己搭一套无按钮入口；⑥ 0 页面错误、窄屏不溢出。
 * 证据分级：〔本项目实测·最强〕本专项与三份 _diag_126；〔本项目工程判断·弱〕位置分档口径。 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');
const path=require('path'),fs=require('fs');
global.window=global;
const HERE=__PROJECT_DIR__,f=n=>pathToFileURL(path.join(HERE,n)).href;
const rd=n=>fs.readFileSync(path.join(HERE,n),'utf8');
const DELIVERIES=['力学实验台.html','力学-力与测量.html','力学-运动与力.html','力学-压强.html',
  '力学-浮力.html','力学-简单机械.html','物理-物态变化.html','物理-内能.html',
  '物理-长度与时间.html','物理-质量与密度.html','物理-热机.html','物理-电与磁.html',
  '物理-电磁波与通信.html'];
const OTHER=['声学实验台.html','光学实验台.html','串并联电路-实验台.html'];
const ALL=DELIVERIES.concat(OTHER),SRC='力学实验台-分层源码.html';
let pass=0,fail=0;
const ok=(name,cond,extra='')=>{if(cond){pass++;console.log('PASS '+name)}
  else{fail++;console.log('FAIL '+name+(extra?' | '+String(extra).slice(0,900):''))}};
const snap=p=>p.evaluate(()=>{
  const r=s=>{const n=document.querySelector(s);if(!n)return null;
    const b=n.getBoundingClientRect();return{x:Math.round(b.x),y:Math.round(b.y),w:Math.round(b.width),h:Math.round(b.height)}};
  const head=document.querySelector('.view.on .panel-head'),panel=head?.parentElement;
  const btns=[...document.querySelectorAll('button[data-i126-step]')].map(n=>({
    id:n.id,step:n.dataset.i126Step,inStep:n.closest('[data-step-action]')?.dataset.stepAction||'',
    display:getComputedStyle(n).display,visible:!!n.getClientRects().length}));
  const labBtns=['labRec','labReport'].map(id=>{const n=document.getElementById(id);
    return n?(n.closest('[data-step-action]')?.dataset.stepAction||''):''});
  return{
    view:[...document.querySelectorAll('.view.on')].map(v=>v.id).join(','),
    head:!!head,headBtns:head?[...head.querySelectorAll('button')].map(b=>b.textContent.trim()):[],
    headRect:r('.view.on .panel-head'),headBtnRect:r('.view.on .panel-head button'),panelRect:panel?(()=>{const b=panel.getBoundingClientRect();
      return{x:Math.round(b.x),y:Math.round(b.y),w:Math.round(b.width)}})():null,
    boardRect:r('.view.on .board-box'),
    chain:(()=>{const n=document.querySelector('#lessonChain,#tbSteps');if(!n)return null;
      const b=n.getBoundingClientRect();return{x:Math.round(b.x),y:Math.round(b.y),w:Math.round(b.width),
        txt:(n.textContent||'').replace(/\s+/g,' ').trim().slice(0,80)}})(),
    btns,labBtns,
    stepActions:[...document.querySelectorAll('[data-step-action]')].map(n=>n.dataset.stepAction),
    stepMount:document.getElementById('inquirySteps')?.parentElement?.id||'',
    stepCount:document.querySelectorAll('#inquirySteps').length,
    stepVisible:!!document.getElementById('inquirySteps')?.getClientRects().length,
    park:!!document.getElementById('inquiryActionPark'),
    i126:typeof window.__I126__,
    overflow:document.documentElement.scrollWidth>window.innerWidth+2,
    rows:document.querySelectorAll('#dataPanel tr,#dataPanelTextbook tr').length
  };});
const circuitDockOK=(a,where)=>a.stepCount===1&&a.stepVisible
  &&a.stepMount===(where==='lab'?'labInquiryMount':'textbookInquiryMount')
  &&a.btns.length===6&&a.btns.every(x=>x.inStep===x.step)
  &&a.btns.every(x=>/^(recBtn|recClear|reportBtn)$/.test(x.id)
    ?(where==='lab'?x.display!=='none':x.display==='none')
    :(where==='textbook'?x.display!=='none':x.display==='none'));
(async()=>{
  /* ============ 一、生成侧：16 份课件一份不漏 ============ */
  ok('1.1 16 份课件 + 分层源码：实验面板头只有一颗「重置实验」，且右上对齐',
    ALL.concat([SRC]).every(n=>{const t=rd(n);
      return t.includes('.panel-head{')&&t.includes('.panel-head .btn{')
        &&t.includes('<div class="panel-head">')}),
    ALL.concat([SRC]).filter(n=>!rd(n).includes('<div class="panel-head">')).join(','));
  ok('1.2 三套独立课件：真按钮分档、宿主给 actionIds、挂载块内联，零外链单文件',
    OTHER.every(n=>{const t=rd(n);
      return /data-i126-step="2"/.test(t)&&/data-i126-step="3"/.test(t)
        &&/actionIds:\[/.test(t)&&/mountStepActions\s*:\s*(?:host\s*=>|mountCircuitStepActions)/.test(t)
        &&t.includes('<script id="i126-ui-block">')&&t.includes('<div id="inquiryActionPark"')
        &&t.includes('<script data-inline="inquiry-core.js">')
        &&!/<script src=/.test(t)
        &&!t.includes('<script src="_126_ui_block.js">')})
    &&/__I126__/.test(rd('_126_ui_block.js'))
    &&/C.actionIds\|\|\['labRec','labReport'\]/.test(rd('inquiry-core.js')));
  ok('1.3 13 份打包产物的内联骨架与 inquiry-core.js 同源（停靠名单配置化）',
    DELIVERIES.every(n=>/C.actionIds\|\|\['labRec','labReport'\]/.test(rd(n)))
    &&/C.actionIds\|\|\['labRec','labReport'\]/.test(rd(SRC))===false);
  ok('1.4 接线幂等且把范围锁死：_wire_126.py 先走 125 全链，再验三套与 13 份',
    /_wire_125\.py/.test(rd('scripts/_wire_126.py'))
    &&/data-i126-step="2"/.test(rd('scripts/_wire_126.py'))
    &&/for f in PACKED/.test(rd('scripts/_wire_126.py')));
  ok('1.5 「自己搭一套」在所有正式课件里都不是按钮入口（第 123 节成果不退化）',
    ALL.concat([SRC]).every(n=>! /<button[^>]*>[\s\S]{0,40}自己搭一套/.test(rd(n))));

  const b=await chromium.launch();
  const ctx=await b.newContext({viewport:{width:1440,height:1050}});
  const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  const goto=async(u)=>{await p.goto(u);await p.waitForTimeout(280)};
  const step=async(n)=>{await p.click('#stepTab'+n);await p.waitForTimeout(120)};
  /* 课本实验页的记录闸门按教材步骤／通电状态判（不是 126 节新加的）。
   * 真人路径：点面板左上角的教材步骤条逐格试，再点画面里的开关通电，
   * 每步都从做中学第 ② 步卡里点「记录这组读数」，直到真记下一组。 */
  const recordViaUI=async()=>{
    const n=await p.evaluate(()=>document.querySelectorAll('#tbSteps [data-tb94-step]').length);
    for(let i=0;i<n;i++){
      /* 点一步会重画步骤条，旧 handle 会 detached，按索引重新取。 */
      const sb=await p.$$('#tbSteps [data-tb94-step]');if(!sb[i])break;
      try{await sb[i].click({timeout:3000})}catch(e){continue}
      await p.waitForTimeout(90);await step(2);
      if(await p.evaluate(()=>state.records.length))return 1;
      await p.click('#tbRecBtnTextbook');await p.waitForTimeout(140);
      if(await p.evaluate(()=>state.records.length))return 1;
    }
    const sw=await p.$('#tbBoard [data-e125-hit="switch"]');
    if(sw){await sw.click();await p.waitForTimeout(320);await step(2);
      await p.click('#tbRecBtnTextbook');await p.waitForTimeout(140)}
    return p.evaluate(()=>state.records.length);
  };

  /* ============ 二、声学：步骤条左上 + 三个真按钮 ============ */
  await goto(f('声学实验台.html')+'?exp=medium');
  let a=await snap(p);
  ok('2.1 声学「声音的传播需要介质」：重置实验在面板头右上、面板里再没有那一排四颗按钮',
    a.view==='view-lab'&&a.head&&a.headBtns.length===1&&a.headBtns[0]==='重置实验'
    &&a.headBtnRect.x>a.panelRect.x+a.panelRect.w*0.7&&a.i126==='object',JSON.stringify(a.headBtns));
  ok('2.2 声学「这节课按 4 步做」步骤条在面板左上角：面板头下、画布上、贴左边缘',
    /这节课按 4 步做/.test(a.chain?.txt||'')&&a.chain.y>a.headRect.y
    &&a.chain.y<a.boardRect.y&&a.chain.x-a.panelRect.x<40,
    JSON.stringify({chain:a.chain,head:a.headRect,board:a.boardRect,panel:a.panelRect}));
  ok('2.3 声学三个真按钮分别挂进 ②／③ 步卡，park 里一个不留',
    a.btns.length===3&&a.btns.every(x=>x.inStep===x.step)
    &&a.btns.find(x=>x.id==='labRec')?.step==='2'
    &&a.btns.find(x=>x.id==='labClear')?.step==='2'
    &&a.btns.find(x=>x.id==='labReport')?.step==='3'
    &&a.park&&a.stepActions.join(',')==='2,3',JSON.stringify(a.btns));
  const chain=await p.$('#lessonChain [data-chain]');if(chain){await chain.click();await p.waitForTimeout(160)}
  await step(2);await p.click('#labRec');await p.waitForTimeout(200);
  const r1=await p.evaluate(()=>({n:state.records.length,txt:document.querySelector('#dataPanel')?.textContent||''}));
  ok('2.4 声学按条件链第 ① 步调好条件后，第 ② 步卡里点「记录这组读数」真的记进记录表',
    r1.n>=1&&/传播介质/.test(r1.txt),JSON.stringify(r1).slice(0,220));
  await step(3);await p.click('#labReport');await p.waitForTimeout(220);
  const rep=await p.evaluate(()=>({open:!!document.querySelector('#reportHost')?.textContent,
    txt:document.querySelector('#reportHost')?.textContent?.slice(0,60)||''}));
  ok('2.5 声学第 ③ 步卡里点「生成实验报告」真的弹报告',rep.open&&rep.txt.length>10,JSON.stringify(rep));
  await step(2);await p.click('#labClear');await p.waitForTimeout(200);
  const r2=await p.evaluate(()=>state.records.length);
  const a2=await snap(p);
  ok('2.6 声学「清空记录」真清表，且重画三步栏后三个按钮仍挂在原来的步卡里',
    r2===0&&a2.btns.every(x=>x.inStep===x.step),JSON.stringify({r2,btns:a2.btns}));
  await p.click('#btnReset');await p.waitForTimeout(220);
  const a3=await snap(p);
  ok('2.7 声学点面板头「重置实验」不报错、按钮与步骤条仍在统一位置',
    a3.headBtns.length===1&&a3.chain.y<a3.boardRect.y&&a3.btns.every(x=>x.inStep===x.step),
    JSON.stringify({head:a3.headBtns,chain:a3.chain,btns:a3.btns}));

  /* ============ 三、光学：补出做中学三步栏 ============ */
  await goto(f('光学实验台.html')+'?exp=reflect');
  a=await snap(p);
  ok('3.1 光学实验页：重置实验在面板头右上，board-bar 里只剩两个状态徽标',
    a.view==='view-lab'&&a.headBtns.length===1&&a.headBtns[0]==='重置实验'
    &&a.headBtnRect.x>a.panelRect.x+a.panelRect.w*0.7,JSON.stringify(a.headBtns));
  ok('3.2 光学右栏补出做中学三步栏（改前整块没有），三个真按钮挂进 ②／③ 步卡',
    a.stepActions.join(',')==='2,3'&&a.btns.length===3&&a.btns.every(x=>x.inStep===x.step)
    &&a.btns.find(x=>x.id==='reportBtn')?.step==='3',JSON.stringify(a.btns));
  await step(2);await p.click('#recBtn');await p.waitForTimeout(200);
  const o1=await p.evaluate(()=>state.records.length);
  ok('3.3 光学第 ② 步卡里点「记录这组读数」真的记一组',o1>=1,'records='+o1);
  await step(2);await p.click('#recClear');await p.waitForTimeout(180);
  const o2=await p.evaluate(()=>state.records.length);
  await step(3);await p.click('#reportBtn');await p.waitForTimeout(220);
  const o3=await p.evaluate(()=>(document.querySelector('#reportHost')?.textContent||'').length);
  ok('3.4 光学「清空记录」真清表、「生成实验报告」真弹报告',o2===0&&o3>10,
    JSON.stringify({o2,o3}));

  /* ============ 四、电路课本实验页：新增重置 + 步骤条上移 ============ */
  for(const [k,label] of [['meterDiscCompare','18.1 电能表铝盘'],['chargeInteraction','15.1 电荷相互作用']]){
    await goto(f('串并联电路-实验台.html')+'?exp='+k);
    a=await snap(p);
    ok('4.'+k+'-1 '+label+'：课本实验页也统一「重置在右上」，且改前根本没有这颗按钮',
      a.view==='view-textbook'&&a.headBtns.length===1&&a.headBtns[0]==='重置实验'
      &&a.headBtnRect.x>a.panelRect.x+a.panelRect.w*0.7&&a.i126==='object',JSON.stringify(a.headBtns));
    ok('4.'+k+'-2 '+label+'：教材步骤条从画面下方（改前 y=799）移到面板左上角',
      a.chain&&a.chain.y>a.headRect.y&&a.chain.y<a.boardRect.y
      &&a.chain.x-a.panelRect.x<40&&a.chain.txt.length>8,
      JSON.stringify({chain:a.chain,head:a.headRect,board:a.boardRect}));
    ok('4.'+k+'-3 '+label+'：六颗真实按钮都归位，课本页只显示 tb 三颗，旧电路三颗隐藏',
      circuitDockOK(a,'textbook')
      &&a.btns.find(x=>x.id==='tbRecBtnTextbook')?.step==='2'
      &&a.btns.find(x=>x.id==='tbReportBtnTextbook')?.step==='3',JSON.stringify(a.btns));
    /* 真人点步骤条触发 TB94.renderFrame → InquiryCore.renderSteps 重画，按钮不能被冲掉 */
    const stepBtn=await p.$('#tbSteps [data-tb94-step]');
    if(stepBtn){await stepBtn.click();await p.waitForTimeout(180)}
    const a4=await snap(p);
    ok('4.'+k+'-4 '+label+'：点面板左上角的教材步骤条仍能联动，且重画后按钮不丢',
      circuitDockOK(a4,'textbook')&&a4.chain.y<a4.boardRect.y,JSON.stringify(a4.btns));
    const n1=await recordViaUI();
    await step(3);await p.click('#tbReportBtnTextbook');await p.waitForTimeout(220);
    const rp=await p.evaluate(()=>(document.querySelector('#reportHostTextbook')?.textContent||'').length);
    ok('4.'+k+'-5 '+label+'：记录与报告按钮搬进做中学后功能不变',n1>=1&&rp>10,
      JSON.stringify({n1,rp}));
    await p.click('#tbResetTextbook');await p.waitForTimeout(260);
    const a5=await snap(p);
    const n2=await p.evaluate(()=>state.records.length);
    ok('4.'+k+'-6 '+label+'：点面板头「重置实验」真清记录、停下自动对照，按钮位置不退化',
      n2===0&&a5.headBtns.length===1&&circuitDockOK(a5,'textbook'),
      JSON.stringify({n2,btns:a5.btns}));
  }

  /* ============ 五、力学系不退化 + 反例 ============ */
  await goto(f('力学实验台.html')+'?exp=gravity');
  a=await snap(p);
  ok('5.1 力学系 13 份第 123 节归位成果不退化：重置在面板头，两颗按钮仍在 ②／③ 步卡',
    a.headBtns.length===1&&a.labBtns.join(',')==='2,3',JSON.stringify({head:a.headBtns,lab:a.labBtns}));
  await goto(f('声学实验台.html'));
  const bld=await p.evaluate(()=>({view:[...document.querySelectorAll('.view.on')].map(v=>v.id).join(','),
    park:!!document.getElementById('inquiryActionPark'),
    heads:document.querySelectorAll('.panel-head').length}));
  ok('5.2 反例：声学自由搭建页仍是默认页且不会冒出第二套实验面板头',
    bld.view==='view-build'&&bld.heads===1,JSON.stringify(bld));
  await goto(f('串并联电路-实验台.html'));
  a=await snap(p);
  ok('5.3 旧电路实验台也显示同一颗三步栏：旧三颗可见、tb 三颗隐藏，不复制第二套记录状态',
    a.view==='view-lab'&&a.headBtns.length===1&&circuitDockOK(a,'lab'),JSON.stringify(a.btns));
  const narrow=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2});
  const q=await narrow.newPage();q.on('pageerror',e=>errs.push(e.message));
  for(const u of [f('声学实验台.html')+'?exp=medium',f('光学实验台.html')+'?exp=reflect',
                  f('光学实验台.html')+'?exp=refract',f('光学实验台.html')+'?exp=disperse',
                  f('串并联电路-实验台.html')+'?exp=c7',
                  f('串并联电路-实验台.html')+'?exp=meterDiscCompare']){
    await q.goto(u);await q.waitForTimeout(240);
    const o=await q.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth+2);
    ok('5.4 窄屏不横向溢出：'+u.split('/').pop().slice(0,28),!o);
  }
  ok('5.5 全程 0 页面错误',errs.length===0,errs.slice(0,4).join(' | '));
  await b.close();
  console.log('=== 第一百二十六节统一交互：'+pass+' PASS / '+fail+' FAIL ===');
  process.exit(fail?1:0);
})().catch(e=>{console.error(e);process.exit(1)});
