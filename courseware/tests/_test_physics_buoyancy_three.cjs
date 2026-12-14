/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 第一百二十三节等价迁移：撤下拉／按钮归位后，判据读同一份 state.p 与画面锚点。
 * 第一百二十三节等价迁移：记录/报告按钮在做中学 ②③ 步卡，真人判据先切 tab。
 * 第九十九节专项：人教版 2024 八下第十章《浮力》10.1／10.2 三条教材实验
 * 起因：ken哥 说「检查下还哪些还没开发的实验，按教材验收实验进行 按当前的产品设计规范，
 * 技术规范 要加做中学」，并指到 seesciencelab.com 找对应实验做具体实现和代码参考。
 * 本轮先做第十章三条：10.1 称重法测浮力、10.1 探究浮力与哪些因素有关、10.2 阿基米德原理。
 * 依据：〔教材规范性·人教版 2024 八下 10.1 演示／10.1 实验／10.2 实验，强〕
 * 〔厂商作品页面·seesciencelab.com/buoyancy，经验总结，中〕〔本项目工程判断·弱〕示意量不是教材实测。
 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');
const I123=require('./_test_i123_bridge.cjs');
const path=require('path'),fs=require('fs');
global.window=global;
const M=require('../mechanics-engine.js');global.MechanicsEngine=M;
const EL=require('../mechanics-elements.js');
const HERE=__PROJECT_DIR__;
const lab=pathToFileURL(path.join(HERE,'力学实验台.html')).href;
const topic=pathToFileURL(path.join(HERE,'力学-浮力.html')).href;
const toc=pathToFileURL(path.join(HERE,'初中物理实验室.html')).href;
const eng=fs.readFileSync(path.join(HERE,'mechanics-engine.js'),'utf8');
const el=fs.readFileSync(path.join(HERE,'mechanics-elements.js'),'utf8');
const host=fs.readFileSync(path.join(HERE,'力学实验台-分层源码.html'),'utf8');
const src=fs.readFileSync(path.join(HERE,'力学实验台.html'),'utf8');
const dir=fs.readFileSync(path.join(HERE,'初中物理实验室.html'),'utf8');
const build=fs.readFileSync(path.join(HERE,'_build_mechanics.js'),'utf8');
const KEYS=M.B99_KINDS.slice();
const RIG={weighBuoyancy:'b99WeighRig',buoyancyFactors:'b99FactorsRig',archimedes:'b99ArchimedesRig'};
let pass=0,fail=0,pageErrs=0;
const ok=(name,cond,extra='')=>{if(cond){pass++;console.log('PASS '+name)}
  else{fail++;console.log('FAIL '+name+(extra?' | '+String(extra).slice(0,700):''))}};
const go=async(p,k,base)=>{await p.goto((base||lab)+'?exp='+k);await p.waitForTimeout(300)};
const paint=(k,F)=>EL.paint({type:RIG[k],x:0,y:0},{frame:F});
const P=(k,o)=>M.b99Physics(k,M.b99Params(k,o||{}));

(async()=>{
  /* ===== 一、教材依据、MVC、组件化、配置化 ===== */
  ok('1.1 内核逐字写入三条教材原文与观察提示，目录页脚四级证据分开写、不把示意量说成教材实测',
    KEYS.length===3&&KEYS.every(k=>M.B99_TEXTBOOK[k]&&M.B99_TEXTBOOK[k].length>150
      &&M.B99_RULE[k]&&M.B99_RULE[k].length>25)
    &&/在弹簧测力计下悬挂一个铝块/.test(M.B99_TEXTBOOK.weighBuoyancy)
    &&/改变铝块在水中浸没的深度/.test(M.B99_TEXTBOOK.weighBuoyancy)
    &&/顺序颠倒会因铝块沾水使测出的重力偏大/.test(M.B99_TEXTBOOK.weighBuoyancy)
    &&/每次只探究与其中一个量的关系，其他量保持不变/.test(M.B99_TEXTBOOK.buoyancyFactors)
    &&/水面与溢水口相平/.test(M.B99_TEXTBOOK.archimedes)
    &&/G桶、G物、F1、G总、G排、F浮/.test(M.B99_TEXTBOOK.archimedes)
    &&/V排 是排开液体的体积，不一定等于物体体积/.test(M.B99_TEXTBOOK.archimedes)
    &&/不是教材给的实测数据/.test(M.B99_DEMO)
    &&/教材规范性/.test(dir)&&/厂商作品页面/.test(dir)
    &&/本项目工程判断/.test(dir)&&/第九十九节·本项目实测/.test(dir));
  ok('1.2 只用教材两条公式与三力平衡，不塞高中内容、不印厂商示例读数当教材数据',
    /F浮 = G − F拉/.test(M.B99_DEMO)&&/F浮 = G排 = ρ液 g V排/.test(M.B99_DEMO)
    &&/g 按教材取 10 N\/kg/.test(M.B99_DEMO)
    &&!/E=BLv|伯努利|斯托克斯|浮力势能/.test(eng.slice(eng.indexOf('const B99_TEXTBOOK')))
    &&/不照搬它的 g=10 N\/kg 以外数值/.test(dir)
    &&/buoyancy/.test(dir));
  ok('1.3 MVC：规则只在内核纯函数、画法只读帧、宿主只放配置表',
    /global\.MechanicsEngine/.test(eng)&&/global\.MechanicsElements/.test(el)
    &&!/document\.|window\.location/.test(eng.slice(eng.indexOf('const B99_TEXTBOOK')))
    &&/const M=global\.MechanicsEngine/.test(el)
    &&/const B99_DEF=/.test(host)&&/function b99MakeExp\(/.test(host)
    &&/Object\.assign\(EXPS,EXPS99\)/.test(host)
    &&/if\(B99_KINDS\.includes\(kind\)\)return b99Solve\(kind,p\);/.test(eng));
  ok('1.4 组件化：元件表 3 行一行注册，3 套画法各带判据锚点，按课时交付只内联 3 个脚本',
    KEYS.every(k=>new RegExp("registerElement\\('"+RIG[k]+"'").test(el))
    &&KEYS.every(k=>paint(k,M.b99Frame(k,{},null)).includes('data-b99-rig="1"'))
    &&['data-b99-meter','data-b99-cup','data-b99-bucket','data-b99-block',
      'data-b99-force','data-b99-fshow','data-b99-dip'].every(a=>el.includes(a))
    &&(src.match(/<script src=/g)||[]).length===0
    &&/<script>/.test(src)&&/b99Shell/.test(src));
  ok('1.5 配置化：3 课由一份装配器＋3 行配置接出，调度代码一行不改',
    KEYS.every(k=>new RegExp('\\b'+k+":\\{name:'").test(host))
    &&/B99_KEYS\.forEach\(k=>\{EXPS99\[k\]=b99MakeExp\(k,B99_DEF\[k\]\)\}\)/.test(host)
    &&/motionCfg\(\)|function paintStep\(|function labTick\(/.test(host)
    &&/frameOf:\(p,m\)=>m\?E\.b99Frame\(k,p,m\.u\):null/.test(host)
    &&/viewOf:\(p,sol,m,frame\)=>\(\{b99rig:\{frame:frame\|\|/.test(host));
  ok('1.6 不新建主题单文件：浮力主题从 1 个实验变 4 个，仍只发 13 份交付',
    !/TOPICS\.push\(\{key:'buoyancy'/.test(host)
    &&/t\.exps=B99_KEYS\.concat\(t\.exps\.filter/.test(host)
    &&/t\.elements=B99_KEYS\.map/.test(host)
    &&/desc:'浮力 · 4 个实验'/.test(build)
    &&/全部 74 个实验、全部 69 种器材/.test(build)
    &&fs.existsSync(path.join(HERE,'力学-浮力.html')));
  ok('1.7 做中学闭环：3 课各一道猜想、一张教材中文宽表、一道结论闸门、跑完才让记、图表不串场',
    /Object\.assign\(GUESSES,B99_GUESS_TABLE\)/.test(host)
    &&/Object\.assign\(GUESS_OF_EXP,Object\.fromEntries\(B99_KEYS/.test(host)
    &&/B99_KEYS\.forEach\(k=>\{\s*EXP_KINDS\[k\]=/.test(host)
    &&/E\.b99ConclusionReady\(kind,rec\)/.test(host)
    &&/E\.B99_KINDS&&E\.B99_KINDS\.includes\(state\.exp\)/.test(host)
    &&/motionCfg\(\)&&!labMotion\.done/.test(host)
    &&/B99_PROMPTS\[kind\]/.test(host)&&/B99_HINTS\[kind\]/.test(host)
    &&/weighBuoyancy:\{x:'测力计示数 F拉 \/ N'/.test(host)
    &&/buoyancyFactors:\{x:'vNum'/.test(host)
    &&/archimedes:\{x:'排开水重 G排 \/ N'/.test(host)
    &&['g56','g57','g58'].every(g=>new RegExp('\\b'+g+':\\{q:').test(host)));

  /* ===== 二、内核：一帧一份、教材物理规律、结论闸门 ===== */
  ok('2.1 三课静止帧各一份 rig、motion:null；过程帧跑到终态与静止帧画法逐字同态',
    KEYS.every(k=>{
      const A=M.b99Frame(k,{},null),B=M.b99Frame(k,{},M.b99MotionDuration(k));
      return A.rig&&A.motion===null&&B.motion===null&&paint(k,A)===paint(k,B);
    }));
  ok('2.2 能跑的步骤过程帧与静止帧画面确实不同（有按钮＝真的动起来）',
    KEYS.filter(k=>P(k,{}).canRun).every(k=>paint(k,M.b99Frame(k,{},0))!==paint(k,M.b99Frame(k,{},null)))
    &&!M.b99Frame('weighBuoyancy',{step:'air'},null).rig.canRun
    &&!M.b99Frame('archimedes',{step:'bucket'},null).rig.canRun);
  ok('2.3 称重法甲乙丙：甲示数=重力，乙示数变小=ρ液gV排，丙只改深度示数与浮力都不变',
    (()=>{const a=P('weighBuoyancy',{step:'air'}),b=P('weighBuoyancy',{step:'sub'}),
      c=P('weighBuoyancy',{step:'deep'});
      return a.Fshow===a.G&&a.Fweigh===0&&b.Fshow===1.7&&b.Fb===1&&b.Fweigh===1
        &&c.Fshow===b.Fshow&&c.Fb===b.Fb&&c.Fweigh===b.Fweigh
        &&Math.abs(a.G-b.Fshow-b.Fweigh)<1e-9;})());
  ok('2.4 探究因素：浸入体积越大浮力越大；全浸没时液体越密浮力越大；物体材料与浸没深度都不改浮力',
    (()=>{const f=o=>P('buoyancyFactors',o).Fb;
      return f({vPart:'small'})<f({vPart:'half'})&&f({vPart:'half'})<f({vPart:'full'})
        &&f({vPart:'full',liquid:'alcohol'})<f({vPart:'full'})
        &&f({vPart:'full',liquid:'salt'})>f({vPart:'full'})
        &&f({vPart:'full',obj:'fe'})===f({vPart:'full'})
        &&f({vPart:'full',depth:'deep'})===f({vPart:'full'});})());
  ok('2.5 阿基米德原理：装满时 F浮=G排=G总−G桶，没装满时 G排 偏小且教材只给「偏小」不给偏多少',
    (()=>{const a=P('archimedes',{step:'weigh',fill:'full'}),b=P('archimedes',{step:'weigh',fill:'low'});
      return a.Fweigh===a.GdispMeasured&&a.total===0.4+a.GdispMeasured
        &&b.GdispMeasured<a.Fweigh&&b.GdispMeasured===b.total-0.4
        &&a.Fshow===1.7&&a.Fweigh===1
        &&/没装满：G排 偏小（误差对照）/.test(paint('archimedes',M.b99Frame('archimedes',{step:'weigh',fill:'low'},null)));})());
  ok('2.6 三课读数区与状态栏读同一份帧，不另算一套；示意免责文字在每套画法里',
    KEYS.every(k=>{
      const F=M.b99Frame(k,{},null),s=paint(k,F);
      return F.readout&&Object.keys(F.readout).length===3&&F.statusText===F.rig.statusText
        &&/data-e85-notice/.test(s)&&/课堂示意量/.test(s)
        &&!/undefined|NaN/.test(s)&&s.length>3000;
    }));
  ok('2.7 三道结论闸门按每课教材要求给尺，不是「记满两组」一笔带过',
    !M.b99ConclusionReady('weighBuoyancy',[{kind:'weighBuoyancy',step:'air'},{kind:'weighBuoyancy',step:'sub'}])
    &&M.b99ConclusionReady('weighBuoyancy',[{kind:'weighBuoyancy',step:'air'},
      {kind:'weighBuoyancy',step:'sub'},{kind:'weighBuoyancy',step:'deep'}])
    &&!M.b99ConclusionReady('buoyancyFactors',[{kind:'buoyancyFactors',liquid:'water',vPart:'small'},
      {kind:'buoyancyFactors',liquid:'water',vPart:'full'}])
    &&M.b99ConclusionReady('buoyancyFactors',[
      {kind:'buoyancyFactors',liquid:'water',vPart:'small',obj:'al',depth:'shallow'},
      {kind:'buoyancyFactors',liquid:'water',vPart:'full',obj:'al',depth:'shallow'},
      {kind:'buoyancyFactors',liquid:'salt',vPart:'full',obj:'al',depth:'shallow'},
      {kind:'buoyancyFactors',liquid:'water',vPart:'full',obj:'fe',depth:'shallow'}])
    &&!M.b99ConclusionReady('archimedes',[{kind:'archimedes',fill:'low',step:'weigh'},
      {kind:'archimedes',fill:'low',step:'weigh'}])
    &&M.b99ConclusionReady('archimedes',[{kind:'archimedes',fill:'full',step:'weigh'},
      {kind:'archimedes',fill:'full',step:'weigh'}])
    &&!M.b99ConclusionReady('archimedes',[{kind:'archimedes',fill:'full',step:'weigh'}]));
  ok('2.8 教材中文宽表列与记录行键一一对应，判定用的英文键不进学生可见表',
    (()=>{const d=host.slice(host.indexOf('const B99_DEF='),host.indexOf('function b99MakeExp'));
      const rows=KEYS.map(k=>Object.keys(M.b99Solve(k,{}).values));
      return /cols:\['步骤','重力 G \/ N','测力计示数 F拉 \/ N'/.test(d)
        &&/cols:\['次数','空桶重 G桶 \/ N'/.test(d)
        &&/cols\.filter\(t=>t!=='次数'\)/.test(host)
        &&rows[2].includes('排开水重 G排 / N')&&rows[1].includes('vNum');})());

  /* ===== 三、浏览器真人真点、动效与做中学 ===== */
  const b=await chromium.launch();
  const p=await b.newPage({viewport:{width:1440,height:1000}});
  p.on('pageerror',e=>pageErrs++);p.on('console',m=>{if(m.type()==='error')pageErrs++});
  await p.goto(topic);await p.waitForTimeout(600);
  const t0=await p.evaluate(()=>({tabs:document.querySelectorAll('.exp-tab').length,
    rig:document.querySelector('#board [data-b99-rig]').dataset.b99Kind,
    ctl:document.querySelectorAll('#controls [data-key]').length,
    boardSteps:document.querySelectorAll('#board [data-e85-step],[data-lr-step]').length,
    ro:document.querySelectorAll('#readout .ro').length,
    steps:document.querySelectorAll('#inquirySteps [data-step]').length,
    guesses:document.querySelectorAll('#quests .quest').length}));
  ok('3.1 浮力主题单文件：4 张实验卡、装置／控件／读数／做中学都在',
    t0.tabs===4&&t0.rig==='weighBuoyancy'&&t0.ctl===2&&t0.boardSteps===4&&t0.ro===3
    &&t0.steps===3&&t0.guesses===4,JSON.stringify(t0));
  const deep=[];
  for(const k of KEYS){
    await go(p,k);
    const r=await p.evaluate(()=>({key:(document.querySelector('.exp-tab.on')||{}).dataset?.exp,
      rig:document.querySelector('#board [data-b99-rig]')?.dataset.b99Kind,
      ctl:document.querySelectorAll('#controls [data-key]').length,
    boardSteps:document.querySelectorAll('#board [data-e85-step],[data-lr-step]').length,
      ro:document.querySelectorAll('#readout .ro').length,
      motion:document.querySelector('#motionBtn')?.style.display,
      status:document.querySelector('#status').textContent,
      nan:/NaN|undefined/.test(document.querySelector('#board').innerHTML)}));
    /* 静态步骤（甲空气中／甲测空桶）本就没有「开始实验」按钮，不能按有按钮来判 */
    const canRun=M.b99Frame(k,{},null).rig.canRun;
    if(!(r.key===k&&r.rig===k&&r.ctl>=2&&r.boardSteps>=4&&r.ro===3&&!r.nan
      &&(canRun?r.motion!=='none':r.motion==='none')
      &&!/undefined|NaN/.test(r.status)))deep.push(k+':'+JSON.stringify(r));
  }
  ok('3.2 三条深链逐条进单课模式，装置／控件／读数／动效按钮／状态栏都在且无 NaN',
    deep.length===0,deep.join(' | '));
  /* 真人真点：静态步骤直接能记、能跑的步骤没跑不让记、跑完才让记 */
  await go(p,'weighBuoyancy');
  await p.click('#stepTab2'); await p.waitForTimeout(120); await p.click('#labRec');await p.waitForTimeout(140);
  const air=await p.evaluate(()=>({rows:document.querySelectorAll('#dataPanel tr').length,
    txt:document.querySelector('#dataPanel').textContent}));
  ok('3.3 「甲 空气中读重力」没有过程动画也能记，宽表是教材中文列、不印结论',
    air.rows>=2&&/次步骤重力G\/N测力计示数F拉\/N浮力F浮\/N浸没深度/.test(air.txt.replace(/\s+/g,''))
    &&/甲 空气中/.test(air.txt)&&!/F浮 等于排开液体所受的重力/.test(air.txt),
    JSON.stringify(air).slice(0,300));
  await I123(p,'step','sub');await p.waitForTimeout(150);
  await p.click('#stepTab2'); await p.waitForTimeout(120); await p.click('#labRec');await p.waitForTimeout(140);
  const blocked=await p.evaluate(()=>({rows:document.querySelectorAll('#dataPanel tr').length,
    toast:(document.querySelector('#toast')||document.querySelector('#status')||{}).textContent||''}));
  ok('3.4 切到「乙 浸没」后没跑动画就点记录，被「跑完才让记」闸门拦下',
    blocked.rows===air.rows&&/先点「▶ 开始实验」/.test(blocked.toast),JSON.stringify(blocked));
  await p.click('#motionBtn');await p.waitForTimeout(600);
  const mid=await p.evaluate(()=>({dip:document.querySelector('#board [data-b99-rig]').dataset.b99Dip,
    html:document.querySelector('#board').innerHTML}));
  await p.waitForTimeout(3100);
  const end=await p.evaluate(()=>({dip:document.querySelector('#board [data-b99-rig]').dataset.b99Dip,
    html:document.querySelector('#board').innerHTML}));
  ok('3.5 动画真的动：过程帧入水相位 0→1，跑到终态与静止帧同态',
    Number(mid.dip)>0&&Number(mid.dip)<1&&end.dip==='1'&&mid.html!==end.html,
    JSON.stringify({mid:mid.dip,end:end.dip}));
  await p.click('#stepTab2'); await p.waitForTimeout(120); await p.click('#labRec');await p.waitForTimeout(160);
  const rec=await p.evaluate(()=>({rows:document.querySelectorAll('#dataPanel tr').length,
    txt:document.querySelector('#dataPanel').textContent}));
  ok('3.6 跑完这一组才记进宽表；右侧关系图是本课的「浮力 F浮 — 测力计示数 F拉」，不串到重力那张',
    rec.rows>=3&&/乙 浸没/.test(rec.txt)&&/浮力 F浮 — 测力计示数 F拉/.test(rec.txt)
    &&!/重力 G — 质量 m/.test(rec.txt),JSON.stringify(rec.txt.slice(0,260)));
  /* 三课控件真人真点各一次；0 页面错误 */
  const ctlCases=[['weighBuoyancy','liquid','salt'],['buoyancyFactors','vPart','half'],
    ['buoyancyFactors','liquid','alcohol'],['archimedes','fill','low']];
  const ctlBad=[];
  for(const [k,key,val] of ctlCases){
    await go(p,k);
    const before=await p.evaluate(()=>document.querySelector('#board').innerHTML);
    if(!await I123(p,key,val))await p.selectOption('#controls select[data-key="'+key+'"]',val);await p.waitForTimeout(150);
    const r=await p.evaluate(()=>({html:document.querySelector('#board').innerHTML,
      status:document.querySelector('#status').textContent,
      nan:/NaN|undefined/.test(document.querySelector('#board').innerHTML)}));
    if(before===r.html||r.nan)ctlBad.push(k+'/'+key);
  }
  ok('3.7 三课控件真人真点各一次：每一次都真的改变画面、没有 NaN',ctlBad.length===0,ctlBad.join(','));
  /* 放大复核：3 课 × 12 组，量越框／undefined／卡片溢字／文字相压 */
  const combos={
    weighBuoyancy:[{step:'air'},{step:'sub'},{step:'deep',liquid:'salt',obj:'fe'},
      {step:'judge',obj:'cu',liquid:'alcohol'}],
    buoyancyFactors:[{step:'volume',vPart:'small'},{step:'liquid',vPart:'half',liquid:'salt',obj:'fe'},
      {step:'object',vPart:'full',obj:'cu',depth:'deep'},{step:'depth',liquid:'alcohol',vPart:'full'}],
    archimedes:[{step:'bucket'},{step:'object',obj:'fe'},{step:'collect',fill:'low'},
      {step:'weigh',fill:'full',liquid:'salt',obj:'fe'}]};
  const visual=[];
  for(const k of KEYS)for(const c of combos[k]){
    await go(p,k);
    for(const [key,val] of Object.entries(c)){
      const loc=p.locator('#controls select[data-key="'+key+'"]');
      if(await loc.count())await loc.selectOption(String(val));
    }
    await p.waitForTimeout(90);
    const r=await p.evaluate(()=>{
      const board=document.querySelector('#board'),outer=board.getBoundingClientRect();
      const cards=[...board.querySelectorAll('[data-e85-card]')];
      const ts=[...board.querySelectorAll('text')].map(t=>({s:t.textContent,r:t.getBoundingClientRect()}));
      const spill=[];
      cards.forEach(q=>{const c=q.getBoundingClientRect();ts.forEach(t=>{
        if(t.r.width&&t.r.left>c.left+2&&t.r.right<c.right+2&&t.r.top>=c.top+25&&t.r.top<=c.bottom+2
          &&t.r.bottom>c.bottom-1)spill.push(t.s);});});
      const ov=[];
      for(let i=0;i<ts.length;i++)for(let j=i+1;j<ts.length;j++){
        const x=ts[i].r,y=ts[j].r;
        const w=Math.min(x.right,y.right)-Math.max(x.left,y.left);
        const h=Math.min(x.bottom,y.bottom)-Math.max(x.top,y.top);
        if(w>3&&h>4&&(w*h)/Math.min(x.width*x.height,y.width*y.height)>0.18)ov.push(ts[i].s+' / '+ts[j].s);
      }
      return {out:ts.filter(t=>t.r.left<outer.left-1||t.r.right>outer.right+1
        ||t.r.top<outer.top-1||t.r.bottom>outer.bottom+1).map(t=>t.s),
        undef:ts.filter(t=>/undefined|NaN/.test(t.s)).map(t=>t.s),spill,ov,
        status:document.querySelector('#status').textContent};
    });
    if(r.out.length||r.undef.length||r.spill.length||r.ov.length||/undefined|NaN/.test(r.status))
      visual.push(k+'/'+JSON.stringify(c)+':'+JSON.stringify(r).slice(0,260));
  }
  ok('3.8 三课共 12 组放大复核：0 处越框／undefined／卡片溢字／文字相压',
    visual.length===0,visual.slice(0,5).join(' | '));

  /* ===== 四、目录归位与章节直接进入实验 ===== */
  await p.goto(toc);await p.waitForTimeout(400);
  const t=await p.evaluate(()=>({badge:document.querySelector('#entryBadge').textContent,
    stats:document.querySelector('.stats').textContent.replace(/\s+/g,' '),
    keys:Object.keys(E).filter(k=>['weighBuoyancy','buoyancyFactors','archimedes'].includes(k)).length,
    footer:document.querySelector('.footer').textContent}));
  ok('4.1 目录归位：125 个已做、0 条待补，3 个新键都在，10.1／10.2 gap 清空、10.4 实践卡不动',
    t.keys===3&&/125 个实验/.test(t.badge)&&/还没做 0 条/.test(t.stats)
    &&/\{no:'10\.1',n:'浮力',e:\['weighBuoyancy','buoyancyFactors'\],gap:\[\]\}/.test(dir)
    &&/\{no:'10\.2',n:'阿基米德原理',e:\['archimedes'\],gap:\[\]\}/.test(dir)
    &&/p:\['制作微型密度计'\]/.test(dir)
    &&/第 96–98 个已做实验/.test(t.footer),JSON.stringify({badge:t.badge,stats:t.stats.slice(0,90)}));
  const secBad=[];
  for(const [no,key] of [['10.1','weighBuoyancy'],['10.2','archimedes']]){
    await p.goto(toc);await p.waitForTimeout(300);
    if(await p.evaluate(()=>document.body.classList.contains('full-exp')))
      {await p.click('#fullBack');await p.waitForTimeout(200)}
    await p.click('#bookTabs button[data-b="8b"]');await p.waitForTimeout(160);
    await p.click('[data-chapter="第十章"]');await p.waitForTimeout(160);
    await p.click('[data-sec-open="8b|第十章|'+no+'"] .sec-head');await p.waitForTimeout(520);
    const r=await p.evaluate(()=>({full:document.body.className,
      src:(document.querySelector('#expFrame')||{}).getAttribute('src')||'',title:document.title}));
    if(!/\?exp=/.test(r.src)||!r.src.includes(key)||!/full-exp/.test(r.full))
      secBad.push(no+':'+JSON.stringify(r).slice(0,220));
  }
  ok('4.2 章节直接进入实验：点 10.1／10.2 节各直接落本节第一个实验',
    secBad.length===0,secBad.join(' | '));
  /* 真人环境（webdriver=false）也不该停在选课首页 */
  const real=await b.newContext({viewport:{width:1440,height:1000}});
  await real.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
  const rp=await real.newPage();
  await rp.goto(lab+'?exp=buoyancyFactors');await rp.waitForTimeout(500);
  const rr=await rp.evaluate(()=>({tabs:document.querySelectorAll('.exp-tab').length,
    rig:document.querySelector('#board [data-b99-rig]')?.dataset.b99Kind,
    home:!!document.querySelector('#home')?.offsetParent}));
  ok('4.3 真人环境带 ?exp= 直接落实验台，不选课首页（第九十八节修正零退化）',
    rr.tabs===1&&rr.rig==='buoyancyFactors'&&!rr.home,JSON.stringify(rr));
  await real.close();
  await go(p,'archimedes',topic);
  const single=await p.evaluate(()=>({tabs:document.querySelectorAll('.exp-tab').length,
    rig:document.querySelector('#board [data-b99-rig]').dataset.b99Kind}));
  ok('4.4 按课时单文件带 ?exp= 也只显示那一课（单课模式零退化）',
    single.tabs===1&&single.rig==='archimedes',JSON.stringify(single));
  await p.setViewportSize({width:390,height:844});await p.waitForTimeout(240);
  const mob=await p.evaluate(()=>({w:document.querySelector('#board').getBoundingClientRect().width,
    nan:/NaN|undefined/.test(document.querySelector('#board').innerHTML)}));
  ok('4.5 手机端画面不炸、不出现 NaN／undefined',mob.w>0&&!mob.nan,JSON.stringify(mob));
  ok('4.6 全轮 0 页面错误 / 0 控制台错误',pageErrs===0,'pageErrs='+pageErrs);
  await b.close();
  console.log('\n结果：'+(fail?'FAIL ':'ALL PASS  ')+pass+' PASS / '+fail+' FAIL');
  if(fail)process.exitCode=1;
})();
