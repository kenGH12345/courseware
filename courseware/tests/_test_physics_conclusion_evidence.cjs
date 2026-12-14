/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* P1 结论证据专项：讲解页不提前给结论、按关配置「必须比较哪几组」、学生原文不改。
 * 真人路径只点真实控件，不注入 records；另有单独标注的「配置级检查」用合成记录验 EVIDENCE 表完整。 */
const {chromium}=require('playwright');
const {pathToFileURL}=require('url');
const path=require('path'),fs=require('fs');
const HERE=__PROJECT_DIR__,file=n=>pathToFileURL(path.join(HERE,n)).href;
const SRC=fs.readFileSync(path.join(HERE,'光学实验台.html'),'utf8');
let pass=0,fail=0;const errs=[];
const ok=(name,cond,extra='')=>{if(cond){pass++;console.log('PASS '+name)}else{fail++;console.log('FAIL '+name+(extra?' | '+String(extra).slice(0,900):''))}};
const LEARNS=['reflect','mirror','lens','refract','disperse','pinhole','lensAction','projector',
  'straightLine','diffuse','coinReappear','scatter','eyeVision'];
const ANSWER=/反射角等于入射角|像距等于物距|m>1 放大|白光是复色光|每条光线入射角都等于反射角|光屏接不到的是虚像|都应接近 0|投影片越近、屏幕越远、像越大|光在同种均匀介质中沿直线传播；/;
const step=async(p,n)=>{await p.click('#stepTab'+n);await p.waitForTimeout(60)};
/* 真按钮在做中学 ②／③ 步里：每次先点开对应标签再点按钮，避免步骤状态漂移误判成产品问题。 */
const ACT={'#recBtn':2,'#reportBtn':3};
const click=async(p,sel)=>{
  const n=ACT[sel];
  if(n){const t=p.locator('#stepTab'+n);if(await t.count()){await t.click();await p.waitForTimeout(50)}}
  await p.click(sel);
};
const setRange=async(p,v)=>{
  await p.locator('#pRange').evaluate((n,x)=>{
    n.value=String(x);n.dispatchEvent(new Event('input',{bubbles:true}));
    n.dispatchEvent(new Event('change',{bubbles:true}));
  },v);
  await p.waitForTimeout(80);
};
async function loadQuest(p,qid){
  if(!await p.locator('#q-'+qid).isVisible()){
    await p.evaluate(()=>switchView('quest'));await p.waitForTimeout(80);
  }
  await p.locator('#q-'+qid+' .guess-opt').first().click();
  await p.locator('#q-'+qid+' [data-load]').click();await p.waitForTimeout(160);
}
async function observeRun(p,exp,qid,vals){
  await p.goto(file('光学实验台.html')+'?exp='+exp);await p.waitForTimeout(200);
  await loadQuest(p,qid);await step(p,2);
  for(const v of vals){await setRange(p,v);await click(p,'#recBtn');await p.waitForTimeout(60)}
  await step(p,3);
  return p.evaluate(()=>({records:state.records.map(r=>({i:r.i,r:r.r,apex:r.apex,spread:r.spread})),
    qid:opticsQuestId(),prompt:document.querySelector('#stepPanel3')?.innerText||''}));
}
async function fill(p,text){
  await p.locator('#stepConclusion').fill(text);await p.waitForTimeout(120);
  return p.evaluate(()=>({flags:InquiryCore.stepDoneFlags(),done:state.done,
    conclusion:state.conclusion,report:document.querySelector('#conclusionText')?.value}));
}
(async()=>{
  const browser=await chromium.launch();
  const page=await browser.newPage({viewport:{width:1440,height:950}});
  page.on('pageerror',e=>errs.push(e.message));

  /* 1. 讲解页重点框：13 个单课深链 + 完整实验台那块静态重点框 */
  for(const exp of LEARNS){
    await page.goto(file('光学实验台.html')+'?exp='+exp);await page.waitForTimeout(150);
    await page.evaluate(()=>switchView('learn'));await page.waitForTimeout(70);
    const box=await page.locator('#view-learn .keybox').first().innerText();
    ok('讲解页 '+exp+' 重点框不印现成结论',
      !ANSWER.test(box),box.slice(0,300));
    ok('讲解页 '+exp+' 重点框给示意边界并让结论由记录决定',
      /(示意|模型|实测|自己写|自己比较|不代写)/.test(box),box.slice(0,300));
    const how=await page.locator('#view-learn .card').first().locator('p').first().innerText();
    ok('讲解页 '+exp+' 做法描述只说怎么操作，不提前念结果',
      !/规律是|越.{0,6}越.{0,6}|倒立的实像|变浅的虚像|就正立了|会聚在视网膜前|仍遵守反射定律|看不见激光的径迹|成缩小实像|成放大虚像|越过碗沿的光进入眼睛/.test(how),how.slice(0,300));
  }
  await page.goto(file('光学实验台.html'));await page.waitForTimeout(180);
  await page.evaluate(()=>switchView('learn'));await page.waitForTimeout(70);
  const staticBox=await page.locator('#view-learn .keybox').first().innerText();
  ok('完整实验台静态重点框也不印三条定律，改成学与读数的边界',
    !ANSWER.test(staticBox)&&/示意|模型|实测/.test(staticBox),staticBox.slice(0,300));

  /* 2. 结论证据真人路径：折射、色散、反射 q2 各跑 3 次（单样本不下结论） */
  const CASES=[
    {exp:'refract',qid:'q34',vals:[45,60],bad:'我看到了两个角不一样，所以我认为折射角更小。',
     good:(r)=>'入射角 '+r[0].i+' 度时折射角约 '+r[0].r.toFixed(1)+'，入射角 '+r[1].i+' 度时约 '+r[1].r.toFixed(1)+'，所以入射角更大。'},
    {exp:'disperse',qid:'q35',vals:[50,60],bad:'屏上出现了彩色的现象，所以白光不是单色光。',
     good:(r)=>'顶角 '+r[0].apex+' 度时分开程度 '+r[0].spread.toFixed(0)+'，顶角 '+r[1].apex+' 度时 '+r[1].spread.toFixed(0)+'，越大分得越开。'},
    {exp:'reflect',qid:'q2',vals:[20,40,60],used:'1、3',bad:'改角度多做几次后，反射角跟着变大了。',
     good:(r)=>'入射角 '+r[0].i+' 和 '+r[2].i+' 两组里，反射角分别是 '+r[0].r.toFixed(0)+' 和 '+r[2].r.toFixed(0)+'，跟着变大。'}
  ];
  for(const c of CASES){
    for(let k=1;k<=3;k++){
      const s=await observeRun(page,c.exp,c.qid,c.vals);
      ok(c.exp+' 第'+k+'次：记下 '+s.records.length+' 组，第③步提示列出真实读数',
        s.records.length===c.vals.length&&c.vals.some(v=>s.prompt.includes(String(v))),
        JSON.stringify(s).slice(0,500));
      const bad=await fill(page,c.bad);
      ok(c.exp+' 第'+k+'次 反例：空泛结论不算第③步完成、任务不通关',
        bad.flags['3']===false&&!bad.done[c.qid],JSON.stringify(bad.flags));
      const good=await fill(page,c.good(s.records));
      ok(c.exp+' 第'+k+'次：用上两组读数后第③步完成、对应关通过',
        good.flags['3']===true&&good.done[c.qid]===true,JSON.stringify({flags:good.flags,done:good.done}));
      await click(page,'#reportBtn');await page.waitForTimeout(100);
      const reportText=await page.locator('#conclusionText').inputValue();
      ok(c.exp+' 第'+k+'次：学生原文原样保留在公共报告结论框',
        good.conclusion===c.good(s.records)&&reportText===c.good(s.records),
        String(reportText).slice(0,200));
      const rp=await page.locator('#reportText').inputValue();
      ok(c.exp+' 第'+k+'次：报告给老师标出结论用了哪几组，不改原文、不打分',
        rp.includes('【证据组】')&&rp.includes('结论用上了第 '+(c.used||'1、2')+' 组')
        &&rp.includes('（已用上）')&&rp.includes('我的结论：'+c.good(s.records)),
        rp.slice(-400));
    }
  }

  /* 3. 反例：没记录就写带数字的话、只记一组、同条件重复不形成两组 */
  await page.goto(file('光学实验台.html')+'?exp=refract');await page.waitForTimeout(180);
  await loadQuest(page,'q34');await step(page,3);
  const noRec=await fill(page,'入射角 45 时折射角 32，入射角 60 时 41。');
  ok('反例：没有真实记录，光抄两个数字也不能完成结论',
    noRec.flags['3']===false&&!noRec.done.q34,JSON.stringify(noRec.flags));
  await step(page,2);await setRange(page,45);await click(page,'#recBtn');await step(page,3);
  const one=await fill(page,'入射角 45 度时折射角约 32，还需要另一组。');
  ok('反例：只记一组，结论里也只有一组读数，不算比较两组',
    one.flags['3']===false&&!one.done.q34,JSON.stringify(one.flags));
  const dup=await page.evaluate(()=>{state.observed.refract=true;return observeRecordGate()});
  ok('反例：同条件重复调节仍被记录闸门拦住，不能凑出第二组',
    dup&&dup.ok===false,JSON.stringify(dup));

  /* 4. 判定只看「用上自己记的组」，不给结论打对错分 */
  await page.goto(file('光学实验台.html')+'?exp=refract');await page.waitForTimeout(180);
  await loadQuest(page,'q34');await step(page,2);
  await setRange(page,45);await click(page,'#recBtn');await setRange(page,60);await click(page,'#recBtn');
  await step(page,3);
  const wrongButEvidenced=await fill(page,'入射角 45 和 60 两组里，我记的 32 和 41 说明折射角更大（这句故意写错）。');
  ok('判定不是物理正确性打分：写错规律但用上两组记录仍只是「完成」，原文不改',
    wrongButEvidenced.flags['3']===true&&wrongButEvidenced.conclusion.includes('故意写错'),
    JSON.stringify(wrongButEvidenced.flags));

  /* 5. 配置级检查（明确不是真人路径）：35 关都有按关的组数与证据词。
   * 必须回到不带 ?exp= 的完整实验台，深链单课会把 QUESTS 收成这一课自己的关。 */
  await page.goto(file('光学实验台.html'));await page.waitForTimeout(180);
  const cfg=await page.evaluate(()=>{
    const out=[];
    for(const q of QUESTS){
      const c=EVIDENCE[q.id];
      const gs=evGroups(q.id,state.records);
      out.push({id:q.id,has:!!c,need:c?.need||0,pick:typeof c?.pick,
        groups:gs.length,tokens:gs.reduce((n,g)=>n+g.tokens.length,0)});
    }
    return out;
  });
  ok('35 关都配了「必须比较哪几组」，没有漏关或退回通用尺',
    cfg.length===35&&cfg.every(x=>x.has&&x.need>=1&&x.pick==='function'),
    JSON.stringify(cfg.filter(x=>!x.has||!x.need)));
  const cfgSample=await page.evaluate(()=>{
    const fake=[
      {kind:'refract',i:35,r:25.5,medium:'water',mediumName:'水',n:1.33},
      {kind:'refract',i:60,r:40.6,medium:'water',mediumName:'水',n:1.33}
    ];
    return evGroups('q34',fake).map(g=>({key:g.key,tokens:g.tokens}));
  });
  ok('证据词来自记录表真实单元格，按不同组分开，不是通用关键词表',
    cfgSample.length===2&&cfgSample[0].tokens.includes('35')&&cfgSample[1].tokens.includes('60'),
    JSON.stringify(cfgSample));

  /* 6. 记录表结果行：不再替学生写规律（配置级，取各课 summary 输出） */
  const sums=await page.evaluate(()=>Object.keys(EXP_KINDS)
    .filter(k=>typeof EXP_KINDS[k].summary==='function')
    .map(k=>{try{return {k,t:EXP_KINDS[k].summary([])}}catch(e){return {k,t:''}}}));
  ok('各课记录表结果行不印现成规律，只报组数与示意边界',
    sums.every(x=>!ANSWER.test(x.t)),JSON.stringify(sums.filter(x=>ANSWER.test(x.t))));

  ok('全程 0 页面错误',errs.length===0,errs.join(';'));
  console.log('=== P1 讲解页与结论证据：'+pass+' PASS / '+fail+' FAIL ===');
  await browser.close();
  if(fail)process.exitCode=1;
})();
