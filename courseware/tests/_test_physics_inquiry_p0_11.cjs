/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* P0 十一课专项：旧电路九课 + 光学折射/色散的完整做中学闭环。
 * 真人路径：深链直接进实验台 → 第①步先猜 → 操作 → 第②步记录 → 第③步自己写结论 → 报告。
 * 不把内核终态直接塞进 records；滑条只通过页面已有控件发 input/change。
 */
const {chromium}=require('playwright');
const {pathToFileURL}=require('url');
const path=require('path'),fs=require('fs');
const HERE=__PROJECT_DIR__,file=n=>pathToFileURL(path.join(HERE,n)).href;
/* 单文件化后 HTML 里内联了 optics-engine.js / optics-elements.js / inquiry-core.js；
 * 这三份是教材依据与公共骨架的源码，不是宿主的讲解数据／画布标签。
 * 本专项查的是「宿主自己写给学生看的文案」，故按 data-inline 标记剔除内联块；
 * 学生实际看到的初始态文字另有运行时判据，不会被这次剔除绕过。 */
const OPTICS_RAW=fs.readFileSync(path.join(HERE,'光学实验台.html'),'utf8');
const OPTICS_SRC=OPTICS_RAW.replace(/<script data-inline="[^"]+">[\s\S]*?<\/script>/g,'');
let pass=0,fail=0;const errs=[];
const ok=(name,cond,extra='')=>{if(cond){pass++;console.log('PASS '+name)}else{fail++;console.log('FAIL '+name+(extra?' | '+String(extra).slice(0,1200):''))}};
const CIRCUIT=[
  ['c1','q1'],['c2','q2'],['c3','q3'],['c4','q4'],['c5','q5'],
  ['c6','q6'],['c7','q7'],['c8','q8'],['c10','q10']
];
const OPTICS=[['refract','q34','refractWater'],['disperse','q35','disperse40']];
const dock=page=>page.evaluate(()=>({
  count:document.querySelectorAll('#inquirySteps').length,
  mount:document.getElementById('inquirySteps')?.parentElement?.id||'',
  steps:document.querySelectorAll('#inquirySteps [data-step-tab]').length,
  visible:!!document.getElementById('inquirySteps')?.getClientRects().length,
  buttons:['recBtn','recClear','reportBtn','tbRecBtnTextbook','tbRecClearTextbook','tbReportBtnTextbook'].map(id=>{
    const n=document.getElementById(id);return{id,
      inStep:n?.closest('[data-step-action]')?.dataset.stepAction||'',
      display:n?getComputedStyle(n).display:'missing',visible:!!n?.getClientRects().length}
  })
}));
const dockOK=(d,where)=>d.count===1&&d.mount===(where==='lab'?'labInquiryMount':'textbookInquiryMount')
  &&d.steps===3&&d.visible&&d.buttons.every(x=>x.inStep===(/Report|reportBtn/.test(x.id)?'3':'2'))
  &&d.buttons.every(x=>/^(recBtn|recClear|reportBtn)$/.test(x.id)
    ?(where==='lab'?x.display!=='none':x.display==='none')
    :(where==='textbook'?x.display!=='none':x.display==='none'));
async function step(page,n){await page.locator('#stepTab'+n).click();await page.waitForTimeout(50)}
async function loadQuest(page,qid){
  /* 第一百三十六节等价迁移：深链已直接进实验台并载入本课起始电路，
   * 猜题在右侧做中学第 ① 步，不再切到闯关页点「载入起始实验」。
   * 走的是真人路径，不是替学生调用内核。 */
  await step(page,1);
  await page.locator('#stepPanel1 .step-guess label').first().click();
  await page.waitForTimeout(90);
}
async function recordLegacy(page){await step(page,2);await page.locator('#recBtn').click();await page.waitForTimeout(70)}
async function selectRheostat(page){
  const id=await page.evaluate(()=>state.comps.find(c=>c.type==='rheostat')?.id||'');
  if(!id)throw new Error('预设里没有滑动变阻器');
  await page.locator('.comp[data-id="'+id+'"]').click();await page.waitForTimeout(60);
}
async function setRange(page,selector,value){
  await page.locator(selector).evaluate((e,v)=>{e.value=String(v);e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))},value);
  await page.waitForTimeout(55);
}
async function setPos(page,value){await setRange(page,'#ppos',value)}
async function clickWireOnSegment(page){
  const wire=page.locator('.wire-hit').last();
  const point=await wire.evaluate(el=>{
    const pts=el.getAttribute('points').trim().split(/\s+/).map(s=>s.split(',').map(Number));
    let best=null;
    for(let i=0;i<pts.length-1;i++){
      const a=pts[i],b=pts[i+1],len=Math.hypot(b[0]-a[0],b[1]-a[1]);
      if(!best||len>best.len)best={a,b,len};
    }
    const svg=el.ownerSVGElement,p=svg.createSVGPoint();
    p.x=(best.a[0]+best.b[0])/2;p.y=(best.a[1]+best.b[1])/2;
    const screen=p.matrixTransform(el.getScreenCTM());
    const hit=document.elementFromPoint(screen.x,screen.y);
    return{x:screen.x,y:screen.y,hit:hit?.classList?.contains('wire-hit')||false};
  });
  if(!point.hit)throw new Error('导线真实线段中点没有命中导线：'+JSON.stringify(point));
  await page.mouse.click(point.x,point.y);
}
async function writeConclusionAndReport(page,text,reportHost){
  await step(page,3);await page.locator('#stepConclusion').fill(text);await page.waitForTimeout(80);
  await page.locator('#reportBtn').click();await page.waitForTimeout(100);
  return page.evaluate(host=>{const n=document.querySelector('#conclusionText');return{
    report:document.querySelector('#reportText')?.value||'',
    placeholder:n?.placeholder||'',conclusion:state.conclusion,
    stepValue:document.querySelector('#stepConclusion')?.value||'',
    host:document.querySelector(host)?.textContent||''}},reportHost);
}
(async()=>{
  const browser=await chromium.launch();
  const context=await browser.newContext({viewport:{width:1440,height:1000}});
  const page=await context.newPage();page.on('pageerror',e=>errs.push(e.message));
  /* 猜想选项里出现「折射角小于入射角」是让学生猜的，不算答案式提示；
     这里只查讲解数据、画布标签和真正显示给学生的文字。 */
  const NO_GUESS_SRC=OPTICS_SRC.replace(/const GUESSES=\{[\s\S]*?\n\};/,'');
  ok('光学源文件除猜想选项外，不写「不做中学」或折射、色散的现成结论',
    !/不套探究闭环|白光由七色光组成|折射角小于入射角|说明白光是复色光/.test(NO_GUESS_SRC));
  for(const exp of ['refract','disperse']){
    await page.goto(file('光学实验台.html')+'?exp='+exp);await page.waitForTimeout(130);
    /* 载入初始态：学生还没选猜想，任何可见文字都不许把猜题答案先说出来。 */
    const initial=await page.evaluate(()=>{
      /* 猜题选项是让学生选的，不算提前揭答案，先从「初始态文字」里剔掉。 */
      const strip=n=>{
        if(!n)return '';
        const c=n.cloneNode(true);
        c.querySelectorAll('.guess-box,.guess-opt,.step-guess').forEach(e=>e.remove());
        return c.textContent||'';
      };
      return {
        steps:strip(document.getElementById('inquirySteps')),
        analysis:document.getElementById('analysis')?.innerText||'',
        readout:document.getElementById('readout')?.innerText||'',
        board:[...document.querySelectorAll('#board text')].map(n=>n.textContent).join('｜'),
        quest:strip(document.querySelector('#quests .quest'))
      };
    });
    const initialText=Object.values(initial).join('｜');
    ok(exp+' 载入初始态不提前说出猜题答案（彩色光带／七色／复色光）',
      !/彩色光带|七色光|复色光|折射角小于入射角/.test(initialText),
      initialText.slice(0,500));
    await page.evaluate(()=>switchView('learn'));await page.waitForTimeout(80);
    const learn=await page.locator('#view-learn .card').first().innerText();
    ok(exp+' 讲解页不提前给结论，也不宣称不用记录和写结论',
      !/不套探究闭环|不做中学|白光由七色光组成|折射角小于入射角|说明白光是复色光|彩色光带|七色光/.test(learn),
      learn.slice(0,400));
    await page.evaluate(()=>switchView('lab'));await page.waitForTimeout(90);
    const canvas=(await page.locator('#board text').allTextContents()).join('｜');
    ok(exp+' 实验画布不提前给结论，只提示观察与记录',
      !/白光由七色光组成|折射角小于入射角|说明白光是复色光|彩色光带|七色光/.test(canvas),canvas.slice(0,400));
    const status=await page.locator('#analysis').innerText();
    ok(exp+' 实时判断只说当前条件与示意边界，不替学生描述现象',
      !/形成彩色光带|七色光|复色光|折射角小于入射角/.test(status),status.slice(0,300));
  }

  for(const [deep,qid] of CIRCUIT){
    await page.goto(file('串并联电路-实验台.html')+'?exp='+deep);await page.waitForTimeout(130);
    await loadQuest(page,qid);
    const start=await page.evaluate(id=>({view:document.querySelector('.view.on')?.id,qid:state.activeQuest,
      guess:state.guesses[id],guessQ:GUESSES[id].q,
      stepText:document.querySelector('#inquirySteps [data-step="1"]')?.textContent||''}),qid);
    let d=await dock(page);
    ok(deep+' 深链载入本课，猜想题不串课，三步栏挂进旧实验台',
      start.view==='view-lab'&&start.qid===qid&&start.guess===0&&start.stepText.includes(start.guessQ)&&dockOK(d,'lab'),JSON.stringify({start,d}));
    await step(page,2);
    const visible=await page.evaluate(()=>({old:['recBtn','recClear'].every(id=>!!document.getElementById(id)?.getClientRects().length),
      tb:['tbRecBtnTextbook','tbRecClearTextbook','tbReportBtnTextbook'].some(id=>!!document.getElementById(id)?.getClientRects().length)}));
    ok(deep+' 第②步只显示旧电路自己的记录与清空按钮',visible.old&&!visible.tb,JSON.stringify(visible));

    if(deep==='c6'){
      const before=await page.evaluate(()=>({n:state.wires.length,short:analyze().short}));
      await clickWireOnSegment(page);await page.keyboard.press('Delete');await page.waitForTimeout(100);
      const fixed=await page.evaluate(()=>({n:state.wires.length,short:analyze().short,lit:analyze().lit,done:!!state.done.q6}));
      ok('c6 真人选中并删除顶部短路导线，灯泡恢复发光，第 6 关完成',
        before.short&&before.n===4&&fixed.n===3&&!fixed.short&&fixed.lit>=1&&fixed.done,JSON.stringify({before,fixed}));
    }
    if(deep==='c7'){
      await selectRheostat(page);
      for(const v of [50,65,80]){await setPos(page,v);await recordLegacy(page)}
      const r=await page.evaluate(()=>({rec:state.records.map(x=>({U:x.U,I:x.I,R:x.R})),done:!!state.done.q7}));
      const avg=r.rec.reduce((s,x)=>s+x.R,0)/r.rec.length;
      ok('c7 调滑片记录三组不同 U/I，电阻接近 10Ω，未写结论时不过关',
        r.rec.length===3&&new Set(r.rec.map(x=>x.U.toFixed(2))).size===3&&Math.abs(avg-10)<0.5&&!r.done,JSON.stringify({r,avg}));
    }else if(deep==='c8'){
      /* 第一百三十五节等价迁移：第一组要真是「低于额定电压」那一组，
       * 不能拿预设初始的高电压凑两组；收紧判据，不是放宽。 */
      await selectRheostat(page);await setPos(page,100);await recordLegacy(page);
      let lo=0,hi=100;
      for(let i=0;i<14;i++){
        const mid=Math.round((lo+hi)/2);await setPos(page,mid);
        const u=await page.evaluate(()=>Math.abs(meterValue(state.comps.find(c=>c.type==='voltmeter'))));
        if(u>2.5)lo=mid;else hi=mid;
      }
      await setPos(page,Math.round((lo+hi)/2));await recordLegacy(page);
      const r=await page.evaluate(()=>({n:state.records.length,low:state.records[0]?.U,U:state.records.at(-1)?.U,P:state.records.at(-1)?.P,done:!!state.done.q8}));
      ok('c8 先记明显低于 2.5V 的一组再调到约 2.5V 记第二组，未写结论时不过关',
        r.n===2&&r.low<2.1&&Math.abs(r.U-2.5)<0.3&&r.P>0&&!r.done,JSON.stringify(r));
    }else{
      await recordLegacy(page);await recordLegacy(page);
      ok(deep+' 两组真实读数进入公共记录表，第②步完成',await page.evaluate(()=>state.records.length===2&&InquiryCore.stepDoneFlags()[2]));
    }

    const conclusion=deep+'：我根据本次实际操作和记录表中的数据写出这条结论。';
    const report=await writeConclusionAndReport(page,conclusion,'#reportHost');
    ok(deep+' 学生结论进入公共报告，占位符不给别课答案',
      report.report.includes(conclusion)&&report.conclusion===conclusion&&report.stepValue===conclusion
      &&report.placeholder.includes('我改变了')&&!/伏安法|反射角等于|电阻接近/.test(report.placeholder),JSON.stringify(report).slice(0,500));
    if(deep==='c7'||deep==='c8')ok(deep+' 三组/两组数据加学生结论后对应关卡完成',await page.evaluate(id=>!!state.done[id],qid));

    if(deep==='c1'){
      await step(page,2);await page.locator('#recClear').click();await page.waitForTimeout(70);
      ok('c1 清空记录同时清结论但保留猜想',await page.evaluate(()=>state.records.length===0&&state.conclusion===''&&state.guesses.q1===0));
    }
    if(deep==='c2'){
      await page.locator('#btnClear').click();await page.waitForTimeout(70);
      ok('c2 清空电路只清画布，记录、结论与猜想保留',await page.evaluate(text=>state.comps.length===0&&state.wires.length===0
        &&state.records.length===2&&state.conclusion===text&&state.guesses.q2===0,conclusion));
    }
    await page.locator('#btnReset').click();await page.waitForTimeout(100);
    const reset=await page.evaluate(id=>({n:state.records.length,c:state.conclusion,g:state.guesses[id],q:state.activeQuest,comps:state.comps.length}),qid);
    await page.evaluate(()=>{InquiryCore.renderSteps();InquiryCore.renderSteps();InquiryCore.renderSteps()});
    d=await dock(page);
    ok(deep+' 重置回本课并清记录/结论、保留猜想；连续重画后按钮不丢',
      reset.n===0&&reset.c===''&&reset.g===0&&reset.q===qid&&reset.comps>0&&dockOK(d,'lab'),JSON.stringify({reset,d}));
  }

  /* 两个工作区反复切换：同一颗三步栏移动，六个真实按钮始终各归其位。 */
  await page.goto(file('串并联电路-实验台.html')+'?exp=chargeInteraction');await page.waitForTimeout(140);
  let switches=true,detail=[];
  for(const v of ['textbook','lab','textbook','lab']){
    await page.evaluate(x=>switchView(x),v);await page.waitForTimeout(100);
    const d=await dock(page);detail.push({v,d});if(!dockOK(d,v))switches=false;
  }
  ok('电路课本页与旧实验台反复切换仍共享同一颗三步栏，当前工作区按钮不串',switches,JSON.stringify(detail));

  for(const [exp,qid,preset] of OPTICS){
    await page.goto(file('光学实验台.html')+'?exp='+exp);await page.waitForTimeout(130);await loadQuest(page,qid);
    const start=await page.evaluate(id=>({view:document.querySelector('.view.on')?.id,exp:state.exp,g:state.guesses[id],
      q:GUESSES[id].q,step:document.querySelector('#inquirySteps [data-step="1"]')?.textContent||'',chart:document.querySelectorAll('#dataPanel svg').length}),qid);
    ok(exp+' 闯关按钮载入 '+preset+'，先猜与当前课一致，观察课不强画关系图',
      start.view==='view-lab'&&start.exp===exp&&start.g===0&&start.step.includes(start.q)&&start.chart===0,JSON.stringify(start));
    await step(page,2);await page.locator('#recBtn').click();await page.waitForTimeout(70);
    ok(exp+' 未实际调节时不能伪造第一组记录',await page.evaluate(()=>state.records.length===0));
    const first=exp==='refract'?45:50,second=60;
    await setRange(page,'#pRange',first);await recordLegacy(page);
    const one=await page.evaluate(()=>state.records.length);
    await recordLegacy(page);
    const repeat=await page.evaluate(()=>state.records.length);
    await setRange(page,'#pRange',first);await recordLegacy(page);
    const duplicate=await page.evaluate(()=>state.records.length);
    ok(exp+' 记录后要重新调节；同条件重复操作也不能重复进表',one===1&&repeat===1&&duplicate===1,JSON.stringify({one,repeat,duplicate}));
    await setRange(page,'#pRange',second);await recordLegacy(page);
    if(exp==='refract'){
      await page.locator('#mediumSel').selectOption('glass');await page.waitForTimeout(60);await recordLegacy(page);
      const control=await page.evaluate(()=>state.records.map(r=>({i:r.i,m:r.medium})));
      ok('refract 可保持 60° 不变只换水/玻璃，形成对照记录',control.length===3&&control[1].i===60&&control[2].i===60&&control[1].m!==control[2].m,JSON.stringify(control));
    }
    ok(exp+' 两个不同角度/顶角后第②步完成',await page.evaluate(()=>state.records.length>=2&&InquiryCore.stepDoneFlags()[2]));
    /* P1 等价迁移：结论闸门收紧为「用上自己记下的两组」，测试结论也改成引用真实记录。 */
    const rows=await page.evaluate(()=>state.records.map(r=>({i:r.i,r:r.r,apex:r.apex,spread:r.spread})));
    const conclusion=exp==='refract'
      ?'我比较了入射角 '+rows[0].i+' 与 '+rows[1].i+' 两组的折射角 '+rows[0].r.toFixed(1)+' 和 '+rows[1].r.toFixed(1)+'，还用水和玻璃做了同角对照。'
      :'我比较了顶角 '+rows[0].apex+' 与 '+rows[1].apex+' 两组，分开程度分别是 '+rows[0].spread.toFixed(0)+' 和 '+rows[1].spread.toFixed(0)+'，白光不是只含一种色光。';
    const report=await writeConclusionAndReport(page,conclusion,'#reportHost');
    const boundary=exp==='refract'?/模型计算/:/课堂示意量/;
    ok(exp+' 报告逐组保留观察条件与示意边界，学生结论原样进入',
      report.report.includes(conclusion)&&boundary.test(report.report)&&report.report.includes('1.')&&report.report.includes('2.')
      &&report.placeholder.includes('例如：我记下的两组条件'),report.report.slice(0,600));
    await page.locator('#conclusionText').fill(conclusion+'（报告里补充）');await page.waitForTimeout(80);
    ok(exp+' 报告输入框与第③步双向同步，'+qid+' 完成',await page.evaluate(id=>!!state.done[id]
      &&document.querySelector('#stepConclusion').value.endsWith('（报告里补充）'),qid));
    await page.locator('#btnReset').click();await page.waitForTimeout(90);await step(page,2);await page.locator('#recBtn').click();await page.waitForTimeout(70);
    ok(exp+' 重置后记录与结论清空、猜想保留，必须重新观察才能记',await page.evaluate(id=>state.records.length===0&&state.conclusion===''
      &&state.guesses[id]===0&&!state.observed[state.exp],qid));
  }

  /* 十一课窄屏：仍走真人先猜与载入，不直接注入实验状态。 */
  const mobile=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});
  const m=await mobile.newPage();m.on('pageerror',e=>errs.push(e.message));
  for(const [deep,qid] of CIRCUIT){
    await m.goto(file('串并联电路-实验台.html')+'?exp='+deep);await m.waitForTimeout(90);await loadQuest(m,qid);
    const r=await m.evaluate(()=>({overflow:document.documentElement.scrollWidth>innerWidth+2,steps:!!document.getElementById('inquirySteps')?.getClientRects().length,
      board:document.querySelector('#view-lab #board')?.getBoundingClientRect().width||0}));
    ok('窄屏2× '+deep+' 三步栏与画布可见且无横向溢出',!r.overflow&&r.steps&&r.board>0,JSON.stringify(r));
  }
  for(const [exp,qid] of OPTICS){
    await m.goto(file('光学实验台.html')+'?exp='+exp);await m.waitForTimeout(90);await loadQuest(m,qid);
    const r=await m.evaluate(()=>({overflow:document.documentElement.scrollWidth>innerWidth+2,steps:!!document.getElementById('inquirySteps')?.getClientRects().length,
      range:document.querySelector('#pRange')?.getBoundingClientRect().width||0}));
    ok('窄屏2× '+exp+' 三步栏与观察滑条可见且无横向溢出',!r.overflow&&r.steps&&r.range>0,JSON.stringify(r));
  }
  ok('十一课全程 0 页面错误',errs.length===0,errs.slice(0,8).join(' | '));
  await browser.close();
  console.log('=== P0 十一课做中学：'+pass+' PASS / '+fail+' FAIL ===');
  process.exit(fail?1:0);
})().catch(async e=>{console.error(e);process.exit(1)});
