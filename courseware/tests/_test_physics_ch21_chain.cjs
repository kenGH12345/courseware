/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 第一百二十三节等价迁移：撤下拉／按钮归位后，判据读同一份 state.p 与画面锚点。
 * 第一百二十三节等价迁移：记录/报告按钮在做中学 ②③ 步卡，真人判据先切 tab。
 * 第一百零二节专项（ken哥 追问「网上有什么实验可以参考的嘛 感觉各环节很脱节」）：
 * 实证诊断：真人深链进 21.1 第一课后，页面只写「换一课请回初中物理实验室」，
 * 主题 bridge 只在选课首页卡片里，四课各自一套「先猜→记录→写结论」，
 * 没有「上一环结论 → 过渡提问 → 下一实验」，也没有跨实验对比表／知识运用。
 * 本专项覆盖：配置化链条、证据分级、真点跳转与跨课快照、反例零侵入、0 页面错误。
 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');
const path=require('path'),fs=require('fs');
const HERE=__PROJECT_DIR__;
const f=n=>pathToFileURL(path.join(HERE,n)).href;
const topic=f('物理-电磁波与通信.html');
const all=f('力学实验台.html');
const buoy=f('力学-浮力.html');
const src=fs.readFileSync(path.join(HERE,'力学实验台-分层源码.html'),'utf8');
const blk=fs.readFileSync(path.join(HERE,'_102_chain_block.js'),'utf8');
const eng=fs.readFileSync(path.join(HERE,'mechanics-engine.js'),'utf8');
const core=fs.readFileSync(path.join(HERE,'inquiry-core.js'),'utf8');
const build=fs.readFileSync(path.join(HERE,'_build_mechanics.js'),'utf8');
const KEYS=['emWaveGeneration','emWaveVacuum','emWaveTxRx','waterLightGuide'];
const DELIVERIES=['力学实验台.html','力学-力与测量.html','力学-运动与力.html','力学-压强.html',
  '力学-浮力.html','力学-简单机械.html','物理-物态变化.html','物理-内能.html',
  '物理-长度与时间.html','物理-质量与密度.html','物理-热机.html','物理-电与磁.html',
  '物理-电磁波与通信.html'];
let pass=0,fail=0,pageErrs=[];
const ok=(name,cond,extra='')=>{if(cond){pass++;console.log('PASS '+name)}
  else{fail++;console.log('FAIL '+name+(extra?' | '+String(extra).slice(0,700):''))}};
(async()=>{
  /* ---- 1. 生成侧：一条配置化章内链，证据分级写进界面 ---- */
  ok('1.1 章内链源块已内联进分层源码末尾的独立脚本块，13 份交付同源重打包',
    src.indexOf('第一百零二节：章内学习链')>src.indexOf('InquiryCore.init({')
    &&(src.match(/data-i102-chain/g)||[]).length===1
    &&DELIVERIES.every(n=>(fs.readFileSync(path.join(HERE,n),'utf8').match(/第一百零二节：章内学习链/g)||[]).length===1)
    &&DELIVERIES.length===13);
  ok('1.2 正好四环、顺序与教材章内四条实验一致，每环都有「从上一环／过渡提问／知识运用／依据」',
    (blk.match(/\{k:'(emWaveGeneration|emWaveVacuum|emWaveTxRx|waterLightGuide)'/g)||[]).length===4
    &&/const ORDER=KEYS/.test(blk)
    &&/const KEYS=\(typeof I100_KEYS!=='undefined'\)\?I100_KEYS\.slice\(\):\[\]/.test(blk)
    &&(blk.match(/from:'/g)||[]).length===4&&(blk.match(/question:'/g)||[]).length===4
    &&(blk.match(/use:'/g)||[]).length===4&&(blk.match(/evidence:'/g)||[]).length===4);
  ok('1.3 四道过渡提问都是问句，且第二环是配套教学设计给的「先预测，再看结果」',
    (blk.match(/question:'[^']*'/g)||[]).length===4
    &&(blk.match(/question:'[^']*'/g)||[]).every(s=>/[？?]/.test(s))
    &&/请先预测，再看结果/.test(blk));
  ok('1.4 证据分级写在界面上：配套教学设计标「中，非教材原文」，教材原文只给现象与结论',
    /教材配套教学设计／教案／学案（中，非教材原文）/.test(blk)
    &&/教材原文只给这四条演示的现象与结论/.test(blk)
    &&/课堂示意量，不是教材实测数据/.test(blk)
    &&/〔教材规范性/.test(blk)&&/〔本项目工程判断·弱〕/.test(blk));
  ok('1.5 不改公共做中学骨架、不改内核物理、不改元件画法、不改打包脚本清单',
    !/i102|第一百零二节|章内学习链/.test(core)
    &&!/i102Chain|data-i102/.test(eng)
    &&!/i102Chain|data-i102/.test(fs.readFileSync(path.join(HERE,'mechanics-elements.js'),'utf8'))
    &&!/i102/.test(build)
    &&/const OUTPUTS = \[/.test(build));
  ok('1.6 定性观察实验的空表提示不再叫学生「测几组取平均值」，改按过渡提问记一组＋一组对照',
    /第一百零二节：本章四条是定性观察/.test(src)
    &&/按上面「本章这条链」里的过渡提问/.test(src)
    &&/对照的那一组也要记/.test(src));
  ok('1.6b 单课条不再写死「换一课请回初中物理实验室」跟新按钮打架；本章改指上面的环，别的课保持原话',
    /本章内点上面「本章这条链」的环切换；其它课回初中物理实验室/.test(src)
    &&/E\.I100_KINDS&&E\.I100_KINDS\.includes\(SINGLE_LESSON\)/.test(src)
    &&/:'换一课请回初中物理实验室'/.test(src));
  ok('1.7 快照只从真实记录表行读、过滤表头，不替学生写结论、不编数值',
    /filter\(tr=>!tr\.querySelector\('th'\)\)/.test(blk)
    &&/querySelectorAll\('#dataPanel tbody tr'\)/.test(blk)
    &&/i102_chain_rows_v1/.test(blk)
    &&!/i100Solve|i100Frame/.test(blk));

  /* ---- 2. 浏览器：真人深链、章内跳转、跨课快照、全章对比 ---- */
  const b=await chromium.launch();
  const ctx=await b.newContext({viewport:{width:1440,height:1000}});
  await ctx.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
  const p=await ctx.newPage();
  p.on('pageerror',e=>pageErrs.push(e.message));
  p.on('console',m=>{if(m.type()==='error')pageErrs.push(m.message)});
  const go=async(k,file)=>{await p.goto((file||topic)+'?exp='+k);await p.waitForTimeout(400)};
  const chain=()=>p.evaluate(()=>{
    const h=document.getElementById('i102Chain');
    return {exist:!!h,hidden:h?h.hidden:null,
      nodes:[...document.querySelectorAll('.i102-node')].map(x=>({k:x.dataset.i102Node,on:x.classList.contains('on'),n:+x.dataset.i102N})),
      from:(document.querySelector('[data-i102-from]')||{}).textContent||'',
      q:(document.querySelector('[data-i102-question]')||{}).textContent||'',
      use:(document.querySelector('[data-i102-use]')||{}).textContent||'',
      next:(document.querySelector('[data-i102-next]')||{}).dataset?.i102Next||'',
      tableHidden:document.querySelector('[data-i102-table]')?document.querySelector('[data-i102-table]').hidden:null,
      tableRows:document.querySelectorAll('[data-i102-row]').length,
      useRows:document.querySelectorAll('.i102-use div').length,
      home:document.body.classList.contains('home-mode')};
  });
  const seen=[];
  for(const k of KEYS){await go(k);seen.push([k,await chain()])}
  ok('2.1 四条深链都出现章内链：4 个节点、当前环唯一高亮、没有回到选课首页',
    seen.every(([k,c])=>c.exist&&!c.hidden&&c.nodes.length===4
      &&c.nodes.filter(x=>x.on).length===1&&c.nodes.find(x=>x.on).k===k&&!c.home),
    JSON.stringify(seen.map(([k,c])=>[k,c.exist,c.nodes.length])));
  ok('2.2 四环各有不同的「从上一环到这一环／过渡提问／知识运用」，不是同一句话四处复制',
    new Set(seen.map(([,c])=>c.from)).size===4
    &&new Set(seen.map(([,c])=>c.q)).size===4
    &&new Set(seen.map(([,c])=>c.use)).size===4
    &&seen.every(([,c])=>/过渡提问/.test(c.q)&&/学完能用它解释/.test(c.use)));
  ok('2.3 前三环有「接着做下一课」且指向下一环，末环改成「看全章对比与知识运用」',
    seen.slice(0,3).every(([k,c],i)=>c.next===KEYS[i+1])
    &&!seen[3][1].next&&/看全章对比与知识运用/.test(src));
  await go(KEYS[0]);
  await p.click('#stepTab2'); await p.waitForTimeout(120); await p.click('#labRec');await p.waitForTimeout(220);
  const shot0=await p.evaluate(()=>({rows:document.querySelectorAll('#dataPanel tbody tr').length,
    store:JSON.parse(localStorage.getItem('i102_chain_rows_v1')||'{}')}));
  ok('2.4 记一组后章内快照只记 1 组（表头不算），原文是记录表里的中文列',
    shot0.store.emWaveGeneration&&shot0.store.emWaveGeneration.n===1
    &&/① 调收音机到无电台/.test(shot0.store.emWaveGeneration.last),
    JSON.stringify(shot0));
  await p.click('[data-i102-next]');await p.waitForTimeout(550);
  const c1=await chain();
  ok('2.5 点「接着做下一课」真的落到第二课的实验台，不是选课首页；第一环在链上标成已做',
    /exp=emWaveVacuum$/.test(p.url())&&!c1.home&&c1.nodes.find(x=>x.on).k===KEYS[1]
    &&c1.nodes[0].n===1&&c1.nodes[0].k===KEYS[0]
    &&/过渡提问/.test(c1.q),
    p.url()+' '+JSON.stringify(c1.nodes));
  await p.click('[data-i102-toggle]');await p.waitForTimeout(160);
  const t1=await p.evaluate(()=>({hidden:document.querySelector('[data-i102-table]').hidden,
    rows:[...document.querySelectorAll('[data-i102-row]')].map(x=>({k:x.dataset.i102Row,txt:x.textContent.replace(/\s+/g,' ')})),
    use:document.querySelectorAll('.i102-use div').length,
    src:(document.querySelector('.i102-src')||{}).textContent||''}));
  ok('2.6 「看全章对比」展开后四环都在：第一环 1 组带原文、其余标还没记；知识运用 4 条、证据分级小字在',
    !t1.hidden&&t1.rows.length===4&&t1.use===4
    &&/1 组/.test(t1.rows[0].txt)&&/① 调收音机到无电台/.test(t1.rows[0].txt)
    &&t1.rows.slice(1).every(r=>/0 组/.test(r.txt)&&/还没记/.test(r.txt))
    &&/中，非教材原文/.test(t1.src),
    JSON.stringify(t1.rows).slice(0,500));
  await p.click('[data-i102-node="waterLightGuide"]');await p.waitForTimeout(550);
  const c4=await chain();
  ok('2.7 点章内节点可直接跳到第四环，跨课快照不丢（第一环仍是 1 组）',
    /exp=waterLightGuide$/.test(p.url())&&c4.nodes.find(x=>x.on).k==='waterLightGuide'
    &&c4.nodes[0].n===1&&!c4.home);
  await p.click('[data-i102-open-only]');await p.waitForTimeout(160);
  ok('2.8 末环展开全章对比时，这颗按钮的文案不会被改成「收起全章对比」',
    (await p.evaluate(()=>({hidden:document.querySelector('[data-i102-table]').hidden,
      txt:document.querySelector('[data-i102-open-only]').textContent}))).hidden===false
    &&/看全章对比与知识运用/.test(await p.evaluate(()=>document.querySelector('[data-i102-open-only]').textContent)));

  /* ---- 3. 反例与零退化 ---- */
  await p.goto(topic);await p.waitForTimeout(420);
  ok('3.1 不带 ?exp= 的主题单文件不显示章内链（反例）',
    await p.evaluate(()=>{const h=document.getElementById('i102Chain');return !h||h.hidden}));
  await go('solenoidField',all);
  ok('3.2 第二十章深链进总复习版不显示章内链（反例）',
    await p.evaluate(()=>{const h=document.getElementById('i102Chain');return !h||h.hidden}));
  await go('weighBuoyancy',buoy);
  ok('3.3 浮力主题深链不显示章内链，且做中学三步、状态栏、读数区不受影响（反例）',
    await p.evaluate(()=>{const h=document.getElementById('i102Chain');
      return (!h||h.hidden)&&document.querySelectorAll('#inquirySteps [data-step]').length===3
        &&document.querySelector('#status').textContent.length>0
        &&document.querySelector('#readout').textContent.length>0}));
  /* 手机端：链条不把实验台控件挤出可视区 */
  const m=await ctx.newPage();await m.setViewportSize({width:390,height:844});
  await m.goto(topic+'?exp=emWaveVacuum');await m.waitForTimeout(420);
  const mob=await m.evaluate(()=>{const h=document.getElementById('i102Chain'),
    c=document.querySelector('#controls'),r=h.getBoundingClientRect();
    return {vis:!h.hidden&&r.width>0,w:document.documentElement.scrollWidth,
      ctl:c?c.getBoundingClientRect().width:0,next:!!document.querySelector('[data-i102-next]')}});
  ok('3.4 手机端链条可见、没有横向溢出、控件还在，下一课按钮在',
    mob.vis&&mob.w<=400&&mob.ctl>0&&mob.next,JSON.stringify(mob));
  await go(KEYS[1]);
  const intact=await p.evaluate(()=>({rig:document.querySelector('#board [data-i100-rig]')?.dataset.i100Kind,
    ctl:document.querySelectorAll('#controls [data-key]').length,
    boardSteps:document.querySelectorAll('#board [data-e85-step],[data-lr-step]').length,
    ro:document.querySelectorAll('#readout .ro').length,
    status:document.querySelector('#status').textContent,
    nan:/undefined|NaN/.test(document.querySelector('#board').innerHTML),
    steps:document.querySelectorAll('#inquirySteps [data-step]').length}));
  ok('3.5 加了链条之后，原装置／控件／读数／状态栏／做中学三步一个不少、无 NaN',
    intact.rig===KEYS[1]&&intact.ctl===2&&intact.boardSteps===4&&intact.ro===3
    &&intact.status.length>0&&!intact.nan&&intact.steps===3,JSON.stringify(intact));
  ok('3.6 0 页面错误',pageErrs.length===0,pageErrs.slice(0,4).join(' | '));
  await b.close();
  console.log(`\n=== 第一百零二节章内学习链：${pass} PASS / ${fail} FAIL ===`);
  process.exit(fail?1:0);
})();
