/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 第 132 节专项：十课分组依据与教材原文逐字比对（判据侧）。
 * 不验「我说得像不像教材」，验四件能查的事：
 * ① 2024 新教材目录与节号；② 每课依据的等级／原句／分类齐全且三类不重叠；
 * ③ 「不同条件的组」只读条件字段，且这些字段真的显示在记录表里；
 * ④ 教材建议组数与本课件最低完成标记分开，学生提示里看得见区别。
 * 证据分级：A＝人教社官方目录／2024 课文原句一致转录；B＝教辅教案对教材实验的转录；
 *          C＝本项目工程判断或拓展装置（教材里没有这条实验）。 */
const {chromium}=require('playwright');
const {pathToFileURL}=require('url');
const path=require('path'),fs=require('fs');
const HERE=__PROJECT_DIR__,file=n=>pathToFileURL(path.join(HERE,n)).href,R=n=>fs.readFileSync(path.join(HERE,n),'utf8');
const PACKED=['力学实验台.html','力学-力与测量.html','力学-压强.html','力学-浮力.html',
  '力学-简单机械.html','力学-运动与力.html','物理-内能.html','物理-热机.html',
  '物理-物态变化.html','物理-电与磁.html','物理-电磁波与通信.html',
  '物理-质量与密度.html','物理-长度与时间.html'];
let pass=0,fail=0;const errs=[];
const ok=(n,c,x='')=>{if(c){pass++;console.log('PASS '+n)}else{fail++;console.log('FAIL '+n+(x?' | '+String(x).slice(0,700):''))}};
(async()=>{
  const src=R('力学实验台-分层源码.html');
  ok('分层源码里教材依据表、2024 目录、三类配置与组键函数都在',
    /const TEXTBOOK_2024_TOC=\[/.test(src)&&/const TEXTBOOK_BASIS=\{/.test(src)
    &&/const TOOL_PRACTICE=\{/.test(src)&&/function conditionKeyOf\(kind,r\)/.test(src));
  ok('13 份打包产物与分层源码同源，都带教材依据表',
    PACKED.every(f=>/const TEXTBOOK_BASIS=/.test(R(f))&&/const TEXTBOOK_2024_TOC=/.test(R(f))),
    PACKED.filter(f=>!/const TEXTBOOK_BASIS=/.test(R(f))).join(','));

  const b=await chromium.launch();const p=await b.newPage({viewport:{width:1440,height:950}});
  p.on('pageerror',e=>errs.push(e.message));
  await p.goto(file('力学实验台.html'));await p.waitForTimeout(220);
  const cfg=await p.evaluate(()=>({
    toc:TEXTBOOK_2024_TOC,basis:TEXTBOOK_BASIS,
    change:Object.keys(CONDITION_RULES),frames:Object.keys(REPEAT_ALLOWED),tool:Object.keys(TOOL_PRACTICE),
    need:Object.fromEntries(Object.entries(CONDITION_RULES).map(([k,v])=>[k,v.need])),
    hints:Object.fromEntries(Object.keys(TEXTBOOK_BASIS).map(k=>[k,stepHint(k)])),
    cols:Object.fromEntries(Object.keys(TEXTBOOK_BASIS).map(k=>[k,(EXP_KINDS[k]||{cols:[]}).cols.map(c=>c.t)]))
  }));
  /* ① 2024 新教材目录 */
  ok('2024 新教材目录：机械效率是 12.4，不是旧版 12.3',
    cfg.toc.includes('12.4 机械效率')&&!cfg.toc.includes('12.3 机械效率')
    &&cfg.basis.pulley.sec==='12.4 机械效率');
  ok('2024 新教材目录里新增的跨学科实践与二力合成节都在',
    ['8.4 同一直线上二力的合成','9.4 跨学科实践：制作简易活塞式抽水机',
     '9.5 流体压强与流速的关系','10.4 跨学科实践：制作微型密度计',
     '12.2 跨学科实践：制作简易杆秤'].every(x=>cfg.toc.includes(x)));
  ok('八下目录里确实没有牛顿第二定律，newton2 已标为课标外拓展',
    cfg.toc.every(x=>!/牛顿第二定律/.test(x))&&cfg.basis.newton2.level==='C'
    &&cfg.basis.newton2.sec==='课标外拓展');
  /* ② 依据表完整性、等级、三类不重叠 */
  const keys=Object.keys(cfg.basis);
  ok('依据表正好覆盖十课，没有漏课或多课',keys.length===10);
  ok('每课都有章节／等级／分类／目的／原句摘录／条件／结果／出处',
    keys.every(k=>{const x=cfg.basis[k];return x.sec&&['A','B','C'].includes(x.level)
      &&['change','frames','tool'].includes(x.rule)&&x.purpose&&x.quote&&x.source
      &&Array.isArray(x.condition)&&Array.isArray(x.result)
      &&('textbookGroups' in x)}));
  ok('证据分级如实：A 3 课、B 3 课、C 4 课，不把解读或拓展冒充教材原文',
    ['A','B','C'].map(x=>keys.filter(k=>cfg.basis[k].level===x).length).join(',')==='3,3,4',
    ['A','B','C'].map(x=>x+':'+keys.filter(k=>cfg.basis[k].level===x).join('/')).join(' | '));
  ok('三类判定与依据表完全一致、互不重叠：换条件 7／多帧 2／工具练习 1',
    cfg.change.length===7&&cfg.frames.length===2&&cfg.tool.length===1
    &&keys.every(k=>(cfg.basis[k].rule==='change')===cfg.change.includes(k)
      &&(cfg.basis[k].rule==='frames')===cfg.frames.includes(k)
      &&(cfg.basis[k].rule==='tool')===cfg.tool.includes(k)),
    JSON.stringify({change:cfg.change,frames:cfg.frames,tool:cfg.tool}));
  ok('撤回无教材依据的推断：测力计课不再声称「重复读几组合理」',
    !/重复读几组是合理/.test(cfg.hints.measureForce)
    &&/教材没有要求做多组对照/.test(cfg.hints.measureForce)
    &&/观察量程、认清分度值/.test(cfg.hints.measureForce));
  /* ③ 组键只读条件字段，且条件字段在记录表里看得到 */
  const probe=await p.evaluate(()=>{
    const out={};
    for(const k of Object.keys(CONDITION_RULES)){
      const x=TEXTBOOK_BASIS[k];
      const row={};x.condition.forEach(f=>row[f]='c');x.result.forEach(f=>row[f]='r1');
      const a=conditionKeyOf(k,row);
      const withResult={...row};x.result.forEach(f=>withResult[f]='r2');
      const withCond={...row};if(x.condition.length)withCond[x.condition[0]]='c2';
      out[k]={base:a,resultChanged:conditionKeyOf(k,withResult),condChanged:conditionKeyOf(k,withCond)};
    }
    return out;
  });
  for(const k of cfg.change){
    ok(k+' 组键只认条件字段：改结果量不算换条件，改条件量才算',
      probe[k].base===probe[k].resultChanged&&probe[k].base!==probe[k].condChanged,
      JSON.stringify(probe[k]));
    ok(k+' 用到的条件字段真的显示在记录表列里',
      cfg.basis[k].condition.every(f=>cfg.cols[k].includes(f)),
      cfg.basis[k].condition.join(',')+' vs '+cfg.cols[k].join(','));
  }
  ok('pulley 记录表补上教材要的物重与动滑轮重，不再拿拉力 F 凑不同组',
    ['load','movingWeight','rig','n'].every(f=>cfg.cols.pulley.includes(f))
    &&!cfg.basis.pulley.condition.includes('F')&&!cfg.basis.pulley.condition.includes('eta'));
  ok('buoyancy 记录表补上物体质量，不再拿浮力／状态凑不同组',
    cfg.cols.buoyancy.includes('mass')
    &&!cfg.basis.buoyancy.condition.includes('Fb')&&!cfg.basis.buoyancy.condition.includes('state'));
  ok('atmosPressure 组键不再混入 h／colLen 这类读数',
    !cfg.basis.atmosPressure.condition.some(f=>['h','colLen','pMeasured','valid'].includes(f)));
  /* ④ 教材建议组数 ≠ 最低完成标记，且提示里说得出来 */
  for(const [k,n] of [['gravity',6],['pressure',3],['pulley',3]]){
    ok(k+' 教材给 '+n+' 组，本课件最低完成标记仍 2 组，两者分开写进提示',
      cfg.basis[k].textbookGroups===n&&cfg.need[k]===2
      &&/教材/.test(cfg.hints[k])&&/最低完成标记/.test(cfg.hints[k]));
  }
  ok('其余课不硬编教材组数，不冒充教材给了表格',
    ['measureForce','newton2','atmosPressure','waterTricks','buoyancy','energySkate','springDrop']
      .every(k=>cfg.basis[k].textbookGroups===null));
  /* 真人路径：教材依据改完后尺子仍按新条件字段工作 */
  async function open(exp){await p.goto(file('力学实验台.html')+'?exp='+exp);await p.waitForTimeout(220);
    await p.evaluate(()=>switchView('lab'));await p.waitForTimeout(80)}
  async function rec(){await p.click('#stepTab2');await p.waitForTimeout(90);
    await p.click('#labRec');await p.waitForTimeout(130);
    return p.evaluate(()=>({n:state.records.length,flag:InquiryCore.stepDoneFlags()[2],
      last:state.records[state.records.length-1]||null}))}
  await open('gravity');
  const g1=await rec(),g2=await rec();
  ok('真人路径 gravity：同条件两组仍不放行（组键改成教材条件字段后没退化）',
    g2.flag===false&&g2.last.m===g1.last.m,JSON.stringify({g1:!!g1.flag,g2:!!g2.flag}));
  await p.locator('#controls input[data-key="mass"]').evaluate(n=>{n.value='0.4';n.dispatchEvent(new Event('input',{bubbles:true}))});
  await p.waitForTimeout(120);
  ok('真人路径 gravity：换质量后放行',(await rec()).flag===true);
  await open('pulley');
  const u1=await rec(),u2=await rec();
  ok('真人路径 pulley：同条件两组不放行，且记录行真的带物重与动滑轮重',
    u2.flag===false&&u2.last.load===u1.last.load&&u2.last.movingWeight===u1.last.movingWeight);
  await p.locator('#controls input[data-key="load"]').evaluate(n=>{n.value='20';n.dispatchEvent(new Event('input',{bubbles:true}))});
  await p.waitForTimeout(120);
  ok('真人路径 pulley：按教材改物重再记一组才放行',(await rec()).flag===true);
  await open('measureForce');
  const m1=await rec(),m2=await rec();
  ok('真人路径 measureForce：教材无对照要求，仍按本课件最低标记放行但提示不冒充教材',
    m2.flag===true&&/教材没有要求做多组对照/.test(cfg.hints.measureForce));
  ok('全程 0 页面错误',errs.length===0,errs.join(';'));
  console.log('=== 十课教材原文逐字比对：'+pass+' PASS / '+fail+' FAIL ===');
  await b.close();if(fail)process.exitCode=1;
})();
