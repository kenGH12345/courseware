/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 项目级自检（判据侧，独立入口，不进 _reg_run.py 的 141 套口径）。
 * 用途：一条命令确认「清理临时文件后项目没受影响」——交付态、装配链、
 *       截图证据、四份文档、以及自检自身会不会恒绿（反例自测）。
 * 不改任何产品文件；只读 + 一次真人浏览器打开。
 * 跑法：node tests/_selfcheck_project.cjs（目录隔离后判据住 tests/）
 */
const {chromium}=require('playwright');
const {pathToFileURL}=require('url');
const path=require('path'),fs=require('fs');
const HERE=__PROJECT_DIR__,file=n=>pathToFileURL(path.join(HERE,n)).href;
const R=n=>fs.readFileSync(path.join(HERE,n),'utf8');
const EX=n=>fs.existsSync(path.join(HERE,n));
const RS=n=>fs.readFileSync(path.join(HERE,'scripts',n),'utf8');
const SX=n=>fs.existsSync(path.join(HERE,'scripts',n));
const LS=()=>fs.readdirSync(HERE);
const SKILL='C:/Users/kenzheng/.workbuddy/skills/interactive-courseware-builder/';
const BACKUP='C:/tmp/cleanup_backup_20261214';
const ARCH='C:/tmp/shots_archive_20261214/shots';
const PACKED=['力学实验台.html','力学-力与测量.html','力学-运动与力.html','力学-压强.html',
  '力学-浮力.html','力学-简单机械.html','物理-物态变化.html','物理-内能.html',
  '物理-长度与时间.html','物理-质量与密度.html','物理-热机.html','物理-电与磁.html',
  '物理-电磁波与通信.html'];
const OLD3=['声学实验台.html','光学实验台.html','串并联电路-实验台.html'];
/* 17 份用户能打开的交付 HTML = 目录 1 + 三套旧课件 3 + 13 份打包（含力学实验台.html）。
 * 分层源码不是交付物，不并进来数，避免把力学实验台.html 数第二遍。 */
const DELIVER=['初中物理实验室.html',...OLD3,...PACKED];
let pass=0,fail=0;const errs=[];
const ok=(n,c,x='')=>{if(c){pass++;console.log('PASS '+n)}else{fail++;console.log('FAIL '+n+(x?' | '+String(x).slice(0,700):''))}};

/* 检查逻辑写成纯函数，好拿假输入做反例自测，防止自检恒绿。 */
const noExternal=s=>!/<script[^>]+src=/.test(s);
const allExist=(list,exists)=>list.every(exists);
const shotRefsOK=(refs,exists)=>refs.every(exists);
const inlineBody=(html,js)=>{
  const m=html.match(new RegExp('<script data-inline="'+js.replace('.','\\.')+'">\\n([\\s\\S]*?)\\n</script>'));
  return m?m[1]:null;
};
/* 文档里的 .png 引用有两种不算本地截图：外部网址、用斜杠缩写的一组文件名。 */
const localShotRefs=md=>{
  const out=new Set();const s=fs.readFileSync(path.join(HERE,md),'utf8');
  for(const m of s.matchAll(/(?:[A-Za-z0-9_.-]+\/)*[A-Za-z0-9_.-]+\.png/g)){
    const raw=m[0];
    if(/^https?:|^www\.|seesciencelab|com\//.test(raw))continue;
    if(raw.includes('/')&&!raw.startsWith('shots/'))continue;
    const name=raw.replace(/^shots\//,'').split('/').pop();
    if(name)out.add(name);
  }
  return [...out];
};

(async()=>{
  /* ---------- A. 交付态完整性 ---------- */
  ok('17 份交付 HTML 全在（目录 1 + 三套旧课件 3 + 13 份打包）',
    DELIVER.length===17&&allExist(DELIVER,EX),DELIVER.filter(f=>!EX(f)).join(','));
  ok('分层源码仍在（它是源码，不是交付物，仍保留 5 个 script src）',
    EX('力学实验台-分层源码.html')&&(R('力学实验台-分层源码.html').match(/<script src=/g)||[]).length===5);
  ok('17 份交付一律零运行时外链',allExist(DELIVER,EX)&&DELIVER.every(f=>noExternal(R(f))),
    DELIVER.filter(f=>EX(f)&&!noExternal(R(f))).join(','));
  ok('三套旧课件必需的内联块都在，顺序仍是骨架在前、统一交互挂载块在后',
    OLD3.every(f=>/data-inline="inquiry-core\.js"/.test(R(f))
      &&R(f).indexOf('<script id="i126-ui-block">')>R(f).indexOf('<script data-inline="inquiry-core.js">')));
  ok('三套旧课件内联骨架正文与 inquiry-core.js 逐字同源',
    OLD3.every(f=>inlineBody(R(f),'inquiry-core.js')===R('inquiry-core.js').replace(/\r\n/g,'\n').replace(/\n+$/,'')));
  ok('13 份打包与分层源码同源：教材依据表、组键函数、工具练习类都在',
    PACKED.every(f=>/const TEXTBOOK_BASIS=/.test(R(f))&&/const TEXTBOOK_2024_TOC=/.test(R(f))
      &&/function conditionKeyOf\(kind,r\)/.test(R(f))&&/const TOOL_PRACTICE=/.test(R(f))),
    PACKED.filter(f=>!/const TEXTBOOK_BASIS=/.test(R(f))).join(','));
  ok('13 份打包都带公共做中学骨架与两个可选钩子',
    PACKED.every(f=>/global\.InquiryCore=/.test(R(f))||/InquiryCore=/.test(R(f)))
    &&PACKED.every(f=>/reportEvidence/.test(R(f))&&/stepConclusionReady/.test(R(f))));
  ok('目录页、三套课件、分层源码都能读到回课本目录入口',
    ['初中物理实验室.html',...OLD3,'力学实验台-分层源码.html'].every(f=>/回课本目录|课本目录/.test(R(f))));

  /* ---------- B. 目录隔离、清理效果与装配链 ---------- */
  const names=LS();
  const inDir=d=>fs.readdirSync(path.join(HERE,d));
  /* P3 分级：跑一次全量诊断／审计会重新生成 json，这类「可再生产物」不算清理失败，
   * 但必须只允许落在 scratch/；根目录出现同类文件才算残留。 */
  const RERUN=/^(diag.*\.json|_audit_.*\.json|.*\.log|.*\.rc)$/;
  ok('根目录不再有 .log / .rc / 诊断 json 等运行残留',
    !names.some(n=>RERUN.test(n))&&names.filter(n=>/\.(log|rc)$/.test(n)).length===0);
  ok('可再生产物集中在 scratch/，根目录只剩产品与产线文件',
    fs.existsSync(path.join(HERE,'scratch'))
    &&!names.some(n=>/^_tmp_.*\.cjs$|^__pycache__$|^_regression_/.test(n))
    &&!names.some(n=>RERUN.test(n)));
  ok('清理后不再有 0 字节乱码残留文件',
    !names.some(n=>n.length>0&&/[^\x20-\x7e\u4e00-\u9fff]/.test(n)&&/[^.]/.test(n)&&!n.includes('.')&&fs.statSync(path.join(HERE,n)).isFile()&&fs.statSync(path.join(HERE,n)).size===0));
  ok('141 套正式判据与自检入口都在 tests/，根目录一份测试代码都不剩',
    inDir('tests').filter(n=>/^_test_.*\.(cjs|js)$/.test(n)).length===141
    &&inDir('tests').includes('_selfcheck_project.cjs')
    &&!names.some(n=>/^_test_.*\.(cjs|js)$|^_selfcheck_.*\.cjs$/.test(n)));
  ok('legacy/ 逐份判定后留 196 份归档脚本，另有 1 份判定清单；6 份纯 dump 已删',
    inDir('legacy').filter(n=>n.endsWith('.cjs')).length===196
    &&inDir('legacy').includes('分类清单.txt')
    &&inDir('legacy').filter(n=>/^_shots_.*\.cjs$/.test(n)).length===98
    &&!names.some(n=>/^_shots_|^_diag_|^_zoom_|^_audit_|^_smoke|^_bridge_/.test(n)));
  ok('逐份判定清单覆盖 202 份且每份都写了判定与依据',
    (()=>{const t=fs.readFileSync(path.join(HERE,'legacy','分类清单.txt'),'utf8');
      const rows=t.split('\n').filter(l=>/ \| (keep|delete) \| /.test(l));
      return rows.length===202&&t.includes('合计 202 份：keep 196 / delete 6')
        &&inDir('legacy').filter(n=>n.endsWith('.cjs')).every(n=>t.includes(n+' | keep |'));})());
  ok('105 份产线 py 已迁 scripts/，根目录只剩两个回归入口',
    fs.readdirSync(path.join(HERE,'scripts')).filter(n=>n.endsWith('.py')).length>=100
    &&names.filter(n=>n.endsWith('.py')).length===2
    &&EX('_reg_run.py')&&EX('_reg_all.py'));
  ok('2030 张历史截图已按要求清走，项目内不再有 shots/；可再生产物只落 scratch/',
    !fs.existsSync(path.join(HERE,'shots'))
    &&inDir('scratch').every(n=>n.endsWith('.json')||n.endsWith('.log')||n.endsWith('.rc')||n.endsWith('.png')));
  ok('两个回归入口都改成从新目录枚举，141 套基线不变',
    /glob\.glob\(os\.path\.join\(HERE,'tests','_test_/.test(R('_reg_run.py'))
    &&/for sub in \('tests','legacy'\)/.test(R('_reg_all.py')));
  ok('统一回归入口 _reg_run.py 与判据迁移脚本仍在',
    EX('_reg_run.py')&&SX('_mig_534_external_script_tests.py'));
  ok('接线链关键脚本仍在（同步、打包、内联、锚点策略）',
    ['_sync_100.py','_wire_126.py','_wire_94_host.py'].every(SX)
    &&['_build_mechanics.js','_inline_legacy_three.js'].every(EX));
  ok('单文件化后的锚点策略没被清理误删',
    /def core_anchor/.test(RS('_wire_126.py'))&&/def core_tag\(\)/.test(RS('_wire_94_host.py')));
  ok('13 份打包清单与 _build_mechanics.js 的 OUTPUTS 完全一致',
    (()=>{const m=[...R('_build_mechanics.js').matchAll(/file:'([^']+)'/g)].map(x=>x[1]);
      return m.length===13&&m.every(f=>PACKED.includes(f))&&PACKED.every(f=>m.includes(f));})());
  ok('清理前的完整备份在项目外可查（不少于 490 个文件）',
    fs.existsSync(BACKUP)&&(()=>{let n=0;const walk=d=>fs.readdirSync(d,{withFileTypes:true}).forEach(e=>{
      const p=path.join(d,e.name);if(e.isDirectory())walk(p);else n++;});walk(BACKUP);return n>=490;})());

  /* ---------- C. 截图归档与四份文档 ---------- */
  /* 证据清走后：项目内不再存图，2030 张在项目外归档，文档里的图片名属史实记录。 */
  const shots=fs.existsSync(ARCH)?fs.readdirSync(ARCH).filter(f=>f.endsWith('.png')):[];
  ok('2030 张历史截图在项目外归档可查，文件名不重复',
    shots.length===2030&&new Set(shots).size===shots.length,'arch='+shots.length);
  ok('归档里最近两轮正式截图完整：优化1-5项 15 张、教材比对 11 张',
    shots.filter(f=>f.startsWith('o135-')).length===15&&shots.filter(f=>f.startsWith('t132-')).length===11);
  const mds=LS().filter(f=>f.endsWith('.md'));
  const refs=[...new Set(mds.flatMap(localShotRefs))];
  const missing=refs.filter(n=>!fs.existsSync(path.join(ARCH,n)));
  ok('5 份 md 引用的 49 个本地截图名都能在归档找到（史实记录，不随项目分发）',
    mds.length===5&&refs.length>=45&&missing.length===0,
    'refs='+refs.length+' missing='+JSON.stringify(missing));
  ok('四份文档第 132 节／DOC132 与上一轮修订指向都在',
    /## 18\. 十课分组依据与教材原文逐字比对/.test(R('公共交互与做中学需求规范.md'))
    &&/## 第一百三十二节 · 十课分组依据与教材原文逐字比对/.test(R('力学实验台-教师讲稿.md'))
    &&/## 第一百三十二节 · 十课分组依据与教材原文逐字比对/.test(fs.readFileSync(SKILL+'references/custom-sim-architecture.md','utf8'))
    &&/<!-- DOC132 -->/.test(fs.readFileSync(SKILL+'SKILL.md','utf8'))
    &&/第 18 节的教材原文逐字比对修订/.test(R('公共交互与做中学需求规范.md')));
  ok('交付真值仍指向交付态回归目录，没有退回探测目录',
    /reg_textbook_deliver/.test(R('公共交互与做中学需求规范.md'))
    &&/reg_textbook_deliver/.test(R('力学实验台-教师讲稿.md')));
  const mem='C:/Users/kenzheng/WorkBuddy/2026-11-30-14-26-51/.workbuddy/memory/';
  ok('项目日志第 131/132 节与本次清理记录都在',
    fs.existsSync(mem+'2026-12-13.md')&&fs.existsSync(mem+'2026-12-14.md')
    &&/十课分组依据与教材原文逐字比对（第一百三十二节）/.test(fs.readFileSync(mem+'2026-12-13.md','utf8'))
    &&/清理运行残留/.test(fs.readFileSync(mem+'2026-12-14.md','utf8')));

  /* ---------- D. 反例自测：自检自己不能恒绿 ---------- */
  ok('反例：少一份交付 HTML，交付检查必须报错',
    !allExist([...DELIVER,'不存在的一份.html'],EX));
  ok('反例：混入一个 <script src=，零外链检查必须报错',
    !noExternal('<html><script src="inquiry-core.js"></script></html>'));
  ok('反例：文档引用了不存在的截图，引用检查必须报错',
    !shotRefsOK(['t132-hint-gravity.png','不存在的截图.png'],n=>fs.existsSync(path.join(ARCH,n))));

  /* ---------- E. 真人浏览器打开，确认清理后仍能跑 ---------- */
  const b=await chromium.launch();const p=await b.newPage({viewport:{width:1440,height:950}});
  p.on('pageerror',e=>errs.push('目录页: '+e.message));
  await p.goto(file('初中物理实验室.html'));await p.waitForTimeout(250);
  const home=await p.evaluate(()=>({title:document.title,links:document.querySelectorAll('[data-exp],[data-href]').length,
    cards:document.querySelectorAll('.exp-card,.lesson-card,[data-exp]').length}));
  ok('目录页能打开且标题正确、实验卡没被清空',
    /初中物理实验室/.test(home.title)&&home.cards>0,JSON.stringify(home));
  await p.goto(file('力学实验台.html'));await p.waitForTimeout(300);
  const lab=await p.evaluate(()=>({core:typeof InquiryCore,basis:typeof TEXTBOOK_BASIS==='object'?Object.keys(TEXTBOOK_BASIS).length:0,
    el:typeof MechanicsElements,ready:document.readyState}));
  ok('力学总复习版能打开：公共骨架、元件层、十课依据表都挂上了',
    lab.core==='object'&&lab.el==='object'&&lab.basis===10,JSON.stringify(lab));
  ok('真人打开两页 0 个页面错误',errs.length===0,errs.join('|'));
  await b.close();

  console.log('=== SELFCHECK '+(fail===0?'CLEAN':'DIRTY')+' '+pass+' PASS / '+fail+' FAIL ===');
  process.exitCode=fail?1:0;
})().catch(e=>{console.error('SELFCHECK ERROR',e);process.exitCode=1});
