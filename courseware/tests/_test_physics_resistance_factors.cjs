/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 第一百二十六节等价迁移：按钮在做中学 ②③ 步卡，真人判据先切 tab。
 * 第九十六节专项：16.3 探究影响导体电阻大小的因素按当前产品交互重做
 * 起因：ken哥 说「把电阻实验按当前的产品交互进行调整 要加做中学 章节直接进入实验」。
 * 教材依据：〔教材规范性·人教版 2024 九全 16.3 教材配套课件／教案／教学设计多来源一致，强〕
 * 控制变量三组对照＋转换法；〔本项目工程判断·弱〕四段丝阻值按 L/S 示意模型算。
 */
const {chromium}=require('playwright');
const {pathToFileURL}=require('url');
const path=require('path'),fs=require('fs');
const CE=require('../circuit-engine.js');
global.window=global;global.CircuitEngine=CE;
const CV=require('../circuit-elements.js');
const HERE=__PROJECT_DIR__;
const file=pathToFileURL(path.join(HERE,'串并联电路-实验台.html')).href;
const toc=pathToFileURL(path.join(HERE,'初中物理实验室.html')).href;
const eng=fs.readFileSync(path.join(HERE,'circuit-engine.js'),'utf8');
const el=fs.readFileSync(path.join(HERE,'circuit-elements.js'),'utf8');
const dir=fs.readFileSync(path.join(HERE,'初中物理实验室.html'),'utf8');
const K='resistanceFactors',SAMPLES=Object.keys(CE.F96_SAMPLES),STEPS=Object.keys(CE.F95_STEPS[K]);
let pass=0,fail=0,pageErrs=0;
const ok=(name,cond,extra='')=>{if(cond){pass++;console.log('PASS '+name)}
  else{fail++;console.log('FAIL '+name+(extra?' | '+String(extra).slice(0,700):''))}};
const go=async(p,k)=>{await p.goto(file+'?exp='+k);await p.waitForTimeout(300)};
const sel=async(p,key,val)=>{await p.locator('#tbControls [data-tb94-ctl="'+key+'"]').selectOption(String(val));await p.waitForTimeout(110)};
const step=async(p,k)=>{await p.click('[data-tb94-step="'+k+'"]');await p.waitForTimeout(110)};

(async()=>{
  /* ============ 一、教材依据、MVC 与配置化 ============ */
  ok('1.1 教材原文与定性规律进内核，且如实写明「教材不给公式与实测数据」',
    /用同一个电源/.test(CE.F95_TEXTBOOK[K])&&/控制变量法/.test(CE.F95_TEXTBOOK[K])
    &&/转换法/.test(CE.F95_RULE[K])&&/教材只给定性结论，不给电阻定律公式与实测数据/.test(CE.F95_RULE[K])
    &&/示意量，不是教材给的实测数据/.test(CE.F95_DEMO)
    &&/教材规范性/.test(dir)&&/第九十六节·本项目实测/.test(dir));
  ok('1.2 一帧一份：物理规则只在内核纯函数，画法只读 F.rig，宿主只补配置',
    /global\.CircuitEngine/.test(eng)&&/global\.CircuitElements/.test(el)
    &&!/document\.|window\.location/.test(eng)&&!/document\./.test(el)
    &&/function resistanceFactorsFrame/.test(eng)&&/function resistanceFactorsRigPaint/.test(el)
    &&/EXPS95\.resistanceFactors=\{\s*name:'探究影响导体电阻大小的因素'/.test(fs.readFileSync(path.join(HERE,'_95_host_block.js'),'utf8'))
    &&CE.F95_FRAMES[K]===CE.resistanceFactorsFrame&&CV.E95_RIGS[K]);
  ok('1.3 一组配置表把控件、猜想、宽表、闸门、连播全部接进通用调度',
    CE.F95_KEYS.indexOf(K)>=0&&!!CE.F95_CHAIN[K]&&!!CE.F95_MOTION[K]
    &&!!CE.F95_STEPS[K]&&!!CE.F95_MOTION_DURATION[K]
    &&/EXPS95\.resistanceFactors/.test(fs.readFileSync(path.join(HERE,'_95_host_block.js'),'utf8'))
    &&/TB95_CTLS\.resistanceFactors/.test(fs.readFileSync(path.join(HERE,'_95_host_block.js'),'utf8'))
    &&/g95g/.test(fs.readFileSync(path.join(HERE,'串并联电路-实验台.html'),'utf8')));

  /* ============ 二、内核物理模型与控制变量 ============ */
  const Fs={};SAMPLES.forEach(k=>Fs[k]=CE.solve(K,{sample:k,step:'material'}));
  ok('2.1 四段合金丝阻值由同一份 L/S 示意模型算，A↔B 只换材料、B↔D 只换长度、B↔C 只换横截面积',
    Object.keys(CE.F96_GROUPS).every(g=>CE.F96_GROUPS[g].pair.length===2)
    &&CE.F96_GROUPS.material.pair.join()==='A,B'&&CE.F96_GROUPS.length.pair.join()==='B,D'
    &&CE.F96_GROUPS.area.pair.join()==='B,C'
    &&Math.abs(Fs.B.rig.R-Fs.A.rig.R)>1&&Fs.D.rig.R>Fs.B.rig.R&&Fs.C.rig.R<Fs.B.rig.R);
  ok('2.2 电流与灯泡亮度只从同一份串联链算出：电阻越大电流越小、灯越暗，且四段单调一致',
    SAMPLES.every(k=>Math.abs(Fs[k].I-CE.f96Chain(k).I)<1e-9)
    &&Fs.A.I>Fs.C.I&&Fs.C.I>Fs.B.I&&Fs.B.I>Fs.D.I
    &&Fs.A.ratio>Fs.C.ratio&&Fs.C.ratio>Fs.B.ratio&&Fs.B.ratio>Fs.D.ratio
    &&Fs.A.ratio===1);
  ok('2.3 结论闸门按教材要求给尺：至少三组、含对照基准 B、且覆盖两种以上其它导线',
    CE.resistanceFactorsConclusionReady([{sample:'A'},{sample:'B'}])===false
    &&CE.resistanceFactorsConclusionReady([{sample:'A'},{sample:'B'},{sample:'C'}])===true
    &&CE.resistanceFactorsConclusionReady([{sample:'B'},{sample:'C'},{sample:'D'}])===true);
  ok('2.4 连播阶段表按教材五步，逐阶段换导线且跑完与最后阶段静止帧同态',
    STEPS.length===5&&CE.f95ChainOf(K).map(x=>x.step).join()===STEPS.join()
    &&CE.f95ChainDuration(K)===5*CE.F95_CHAIN_STEP
    &&CE.f95ChainParams(K,CE.f95ChainDuration(K)).step==='judge'
    &&JSON.stringify(CE.f95chainFrame(K,{},CE.f95ChainDuration(K)).rig)
      ===JSON.stringify(CE.solve(K,CE.f95ChainParams(K,CE.f95ChainDuration(K))).rig));
  ok('2.5 静态步骤不插值：设计与写结论两步 canRun 为 false，过程帧终态收敛到静止帧',
    [CE.solve(K,{step:'design'}),CE.solve(K,{step:'judge'})].every(F=>F.rig.canRun===false)
    &&STEPS.every(st=>SAMPLES.every(sm=>{
      const q={step:st,sample:sm},F=CE.solve(K,q);
      return JSON.stringify(CE.f94motionFrame(K,q,CE.f94motionDuration(K)).rig)===JSON.stringify(F.rig);
    })));
  ok('2.6 状态栏按当前导线与当前分组写，不替学生印教材结论',
    !/导体越长电阻越大/.test(Fs.B.statusText)
    &&/接入 B 镍铬/.test(Fs.B.statusText)&&/这一组只换材料/.test(Fs.B.statusText)
    &&/不印答案/.test(CE.solve(K,{step:'judge'}).statusText));

  /* ============ 三、浏览器真人真点 ============ */
  const b=await chromium.launch();
  const p=await b.newPage({viewport:{width:1440,height:1000}});
  p.on('pageerror',()=>pageErrs++);
  p.on('console',m=>{if(m.type()==='error')pageErrs++});
  await go(p,K);
  const base=await p.evaluate(()=>({
    view:document.querySelector('.view.on').id,
    cards:document.querySelectorAll('[data-tb94-exp]').length,
    steps:document.querySelectorAll('[data-tb94-step]').length,
    ctls:[...document.querySelectorAll('[data-tb94-ctl]')].map(x=>x.dataset.tb94Ctl),
    chain:!!document.querySelector('#tbChainBtn'),
    guess:document.querySelector('.step-guess')?.textContent||'',
    three:document.querySelectorAll('#inquirySteps [data-step-tab]').length,
    sample:document.querySelector('[data-e96-sample]')?.getAttribute('data-e96-sample-key'),
    groups:/控制变量：三组对照/.test(document.querySelector('#tbBoard').innerHTML)
  }));
  ok('3.1 章节深链直接落「课本实验」页且单课模式只留这一课：猜想、控件、五步、三步栏、连播、三组对照都在',
    base.view==='view-textbook'&&base.cards===1&&base.steps===5&&base.three===3
    &&base.chain&&base.groups&&base.sample==='B'
    &&base.ctls.join()==='sample,flowMode'&&/换成更长的，电流表示数会怎样/.test(base.guess),
    JSON.stringify(base));
  const h0=await p.evaluate(()=>document.querySelector('#tbBoard').innerHTML);
  await sel(p,'sample','D');
  const d1=await p.evaluate(()=>({html:document.querySelector('#tbBoard').innerHTML,
    step:document.querySelector('#tbSteps .on').textContent,
    ctl:document.querySelector('[data-tb94-ctl="sample"]').value,
    status:document.querySelector('#tbStatus').textContent,
    read:document.querySelector('#tbReadout').textContent,
    r:document.querySelector('[data-e96-sample]').getAttribute('data-e96-sample-r')}));
  ok('3.2 真人换合金丝：画出的丝、电阻、电流表、状态栏、读数区、控件与教材步骤同源变化',
    h0!==d1.html&&d1.ctl==='D'&&d1.r==='8.8'&&/只换长度/.test(d1.step)
    &&/D 镍铬/.test(d1.status)&&/0\.17/.test(d1.status)&&/8\.80/.test(d1.read),
    JSON.stringify(d1).slice(0,300));
  await go(p,K);
  await p.click('#tbMotionBtn');await p.waitForTimeout(700);
  const m1=await p.evaluate(()=>({dots:document.querySelectorAll('[data-e95-flow-dot]').length,
    motion:!!window.__TB94__.motion,html:document.querySelector('#tbBoard').innerHTML,
    status:document.querySelector('#tbStatus').textContent}));
  ok('3.3 单阶段「运行实验」真的动：出现流动小点、画面变，课本读数与状态栏不被动画冲掉',
    m1.dots>0&&m1.motion&&m1.html!==h0&&/接入 B 镍铬/.test(m1.status));
  await p.waitForTimeout(2600);
  await p.click('#tbChainBtn');await p.waitForTimeout(2100);
  const c1=await p.evaluate(()=>({chain:document.querySelector('[data-tb94-chain]')?.textContent,
    step:document.querySelector('#tbSteps .on').textContent,
    sample:document.querySelector('[data-e96-sample]')?.getAttribute('data-e96-sample-key'),
    ctl:document.querySelector('[data-tb94-ctl="sample"]').value,
    status:document.querySelector('#tbStatus').textContent,
    btn:document.querySelector('#tbChainBtn').textContent}));
  ok('3.4 连播按教材阶段推进：横条、步骤条、导线、控件、状态栏一起换',
    /第 2\/5 阶段/.test(c1.chain||'')&&/只换材料/.test(c1.step)&&c1.sample==='B'&&c1.ctl==='B'
    &&/B 镍铬/.test(c1.status)&&/停止连播/.test(c1.btn),JSON.stringify(c1));
  await p.click('#tbChainBtn');await p.waitForTimeout(180);
  ok('3.5 连播中途点「停止连播」真的停下',
    await p.evaluate(()=>!document.querySelector('[data-tb94-chain]')&&!window.__TB94__.chain));
  await go(p,K);
  await p.click('#stepTab2'); await p.waitForTimeout(120); await p.click('#tbRecBtnTextbook');await p.waitForTimeout(150);
  const r0=await p.evaluate(()=>({cols:document.querySelectorAll('#dataPanelTextbook th').length,
    wide:!!document.querySelector('[data-rec-cols="4"]'),
    txt:document.querySelector('#dataPanelTextbook').textContent}));
  await sel(p,'sample','A');await p.click('#stepTab2'); await p.waitForTimeout(120); await p.click('#tbRecBtnTextbook');await p.waitForTimeout(150);
  await sel(p,'sample','C');await p.click('#stepTab2'); await p.waitForTimeout(120); await p.click('#tbRecBtnTextbook');await p.waitForTimeout(150);
  const r1=await p.evaluate(()=>({rows:document.querySelectorAll('#dataPanelTextbook tbody tr').length,
    txt:document.querySelector('#dataPanelTextbook').textContent,
    tabs:document.querySelectorAll('#inquirySteps [data-step-tab]').length,
    gate:document.querySelector('#inquirySteps')?.textContent||''}));
  ok('3.6 做中学闭环：先猜 → 按教材四列表头记录三组 → 结论由学生写，不印答案',
    r0.cols===5&&r0.wide&&r1.rows>=4&&r1.tabs===3
    &&/导线（材料）/.test(r1.txt)&&/横截面积/.test(r1.txt)&&/电流\/A/.test(r1.txt)
    &&/A 锰铜/.test(r1.txt)&&/C 镍铬/.test(r1.txt)
    &&!/导体越长电阻越大/.test(r1.gate),JSON.stringify({cols:r0.cols,rows:r1.rows}));
  /* 宿主用 readSample() 的 canRecord 闸门拦（点了给提示、不加记录），不是把按钮 disabled。 */
  await go(p,K);await p.click('#stepTab2'); await p.waitForTimeout(120); await p.click('#tbRecBtnTextbook');await p.waitForTimeout(140);
  const n1=await p.evaluate(()=>document.querySelectorAll('#dataPanelTextbook tbody tr').length);
  await p.click('[data-tb94-step="judge"]');await p.waitForTimeout(140);
  await p.click('#stepTab2'); await p.waitForTimeout(120); await p.click('#tbRecBtnTextbook');await p.waitForTimeout(180);
  const n2=await p.evaluate(()=>({rows:document.querySelectorAll('#dataPanelTextbook tbody tr').length,
    toast:document.querySelector('#status')?.textContent||''}));
  ok('3.7 记录闸门按步骤拦：写结论这一步点记录不给新数据、只给「先做三组对照」提示',
    n1>=2&&n2.rows===n1&&/三组对照/.test(n2.toast),JSON.stringify({n1,n2}).slice(0,300));

  /* ============ 四、放大复核、章节入口、旧行为与零错误 ============ */
  const visual=[];
  for(const st of STEPS)for(const sm of SAMPLES){
    await go(p,K);await step(p,st);await sel(p,'sample',sm);
    const r=await p.evaluate(()=>{
      const board=document.querySelector('#tbBoard'),outer=board.getBoundingClientRect();
      const cards=[...board.querySelectorAll('[data-e94-card]')];
      const ts=[...board.querySelectorAll('text')].map(t=>({s:t.textContent,r:t.getBoundingClientRect()}));
      const spill=[];
      cards.forEach(c=>{const q=c.getBoundingClientRect();ts.forEach(t=>{
        if(t.r.width&&t.r.left>q.left+2&&t.r.right<q.right+2&&t.r.top>=q.top+25&&t.r.top<=q.bottom+2
          &&t.r.bottom>q.bottom-1)spill.push(t.s);});});
      const ov=[];
      for(let i=0;i<ts.length;i++)for(let j=i+1;j<ts.length;j++){
        const x=ts[i].r,y=ts[j].r;
        const w=Math.min(x.right,y.right)-Math.max(x.left,y.left);
        const h=Math.min(x.bottom,y.bottom)-Math.max(x.top,y.top);
        if(w>3&&h>4&&(w*h)/Math.min(x.width*x.height,y.width*y.height)>0.18)ov.push(ts[i].s+' / '+ts[j].s);
      }
      return {out:ts.filter(t=>t.r.left<outer.left-1||t.r.right>outer.right+1||t.r.top<outer.top-1||t.r.bottom>outer.bottom+1).map(t=>t.s),
        undef:ts.filter(t=>/undefined|NaN/.test(t.s)).map(t=>t.s),
        status:document.querySelector('#tbStatus').textContent,spill,ov};
    });
    if(r.out.length||r.undef.length||r.spill.length||r.ov.length||/undefined|NaN/.test(r.status))
      visual.push(st+'/'+sm+':'+JSON.stringify(r).slice(0,260));
  }
  ok('4.1 20 组「步骤×导线」放大复核：0 处越框／undefined／卡片溢字／文字相压',
    visual.length===0,visual.slice(0,3).join(' | '));
  await p.goto(toc);await p.waitForTimeout(280);
  await p.click('#bookTabs [data-b="9"]');await p.waitForTimeout(160);
  await p.click('[data-chapter="第十六章"]');await p.waitForTimeout(200);
  await p.click('[data-sec-open*="16.3"]');await p.waitForTimeout(650);
  const t=await p.evaluate(()=>({title:document.querySelector('#detail .ttl')?.textContent,
    src:document.querySelector('#expFrame')?.src,full:document.body.className,
    sw:[...document.querySelectorAll('[data-exp-switch]')].map(x=>x.dataset.expSwitch)}));
  ok('4.2 章节直接进入实验：点 16.3 节就全屏落这一课，且同节另一实验仍可一键换',
    /探究影响导体电阻大小的因素/.test(t.title||'')&&/\?exp=resistanceFactors$/.test(t.src||'')
    &&t.full==='full-exp'&&t.sw.join()==='c9,compareBulb',JSON.stringify(t));
  await go(p,'c9');
  /* 第一百三十六节等价迁移：c9 跟其它课件一样直接落实验台，
   * 第 ① 步猜题仍在，不再多一次「先选猜想 → 载入起始实验」的跳页。 */
  ok('4.3 ?exp=c9 直接进实验台并载入本课起始电路，做中学第 ① 步仍挂本关猜题',
    await p.evaluate(()=>document.querySelector('.view.on').id==='view-lab'
      &&state.activePreset==='measureR'&&state.comps.length>0
      &&document.querySelector('#inquirySteps [data-step="1"]').textContent.includes('导线越长')));
  await go(p,K);
  await p.setViewportSize({width:390,height:844});await p.waitForTimeout(220);
  ok('4.4 手机端画面不炸、不出现 NaN／undefined',
    await p.evaluate(()=>document.querySelector('#tbBoard').getBoundingClientRect().width>0
      &&!/NaN|undefined/.test(document.querySelector('#tbBoard').innerHTML)));
  ok('4.5 全轮 0 页面错误 / 0 控制台错误',pageErrs===0,'pageErrs='+pageErrs);
  await b.close();
  console.log('\n结果：'+(fail?'FAIL ':'ALL PASS  ')+pass+' PASS / '+fail+' FAIL');
  if(fail)process.exitCode=1;
})();
