/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 三套课件「做中学流程里提前给结论」专项：查配置原文 + 查学生实际看到的文字。
 * 教材原文块、讲解页知识总结、猜题选项、第③步问句不在本专项范围，边界写进文档。 */
const {chromium}=require('playwright');
const {pathToFileURL}=require('url');
const path=require('path'),fs=require('fs');
const HERE=__PROJECT_DIR__,file=n=>pathToFileURL(path.join(HERE,n)).href;
const R=n=>fs.readFileSync(path.join(HERE,n),'utf8');
const OPT=R('光学实验台.html'),ACO=R('声学实验台.html'),CIR=R('串并联电路-实验台.html');
let pass=0,fail=0;const errs=[];
const ok=(n,c,x='')=>{if(c){pass++;console.log('PASS '+n)}else{fail++;console.log('FAIL '+n+(x?' | '+String(x).slice(0,700):''))}};
const ANSWER=/r = i|v = u|1\/f=1\/u\+1\/v|焦距越小，会聚作用越强|屏幕上的像越大|越密音调越高|伸出越长，振动越慢|振幅越大，响度越大|人耳能听到 20 Hz|回声是声音遇到障碍物反射回来的|真空不能传声|数值不同说明材料|转数多说明|电流表示数变小说明|铝盘转数越多，说明/;
function block(src,begin,end){const a=src.indexOf(begin),b=src.indexOf(end,a);return a<0||b<0?'':src.slice(a,b)}
(async()=>{
  const b=await chromium.launch();const p=await b.newPage({viewport:{width:1440,height:950}});
  p.on('pageerror',e=>errs.push(e.message));

  /* 1. 三套课件的配置原文：只查做中学流程会显示给学生的位置 */
  ok('光学图表标题不含现成公式或规律',
    !ANSWER.test(block(OPT,"const EXPS={","\n};")),
    (block(OPT,"const EXPS={","\n};").match(new RegExp(ANSWER,'g'))||[]).join('|'));
  ok('光学闯关任务描述不替学生写结论',
    !/验证像距等于物距|验证 1\/f|三线共面|折射角为什么大于入射角|为什么是倒立实像/.test(block(OPT,'const QUESTS=[','\n];')));
  /* 源码里的注释不是学生看到的文字，先去掉；配置字符串原样保留。 */
  const stripComments=s=>s.replace(/\/\*[\s\S]*?\*\//g,'');
  const acoFlow=stripComments(block(ACO,'const EXPS={','\n};')+block(ACO,'const EXP_KINDS={','\n};')
    +block(ACO,'const QUESTS=[','\n];')+block(ACO,'function renderStatus()','\nfunction '));
  ok('声学做中学流程配置（实验页小字／结果行／任务描述／状态栏）不印规律',
    !ANSWER.test(acoFlow), (acoFlow.match(new RegExp(ANSWER,'g'))||[]).join('|'));
  ok('声学讲解页教材原文与验证按钮仍保留，属于本专项明确排除的边界',
    block(ACO,'const DOC=[','\n];').includes('真空不能传声')
    &&ACO.includes('验证真空不能传声')&&ACO.includes('tip:'));
  ok('电路结果行、连播提示与状态栏不印规律',
    !ANSWER.test(CIR), (CIR.match(new RegExp(ANSWER,'g'))||[]).join('|'));

  /* 2. 学生实际看到的文字：每套课件挑代表课的首屏与讲解页 */
  const cases=[
    ['光学实验台.html','reflect','#status'],
    ['光学实验台.html','lens','#status'],
    ['光学实验台.html','refract','#status'],
    ['声学实验台.html','pitch','#status'],
    ['声学实验台.html','timbre','#status'],
    ['声学实验台.html','hearing','#status'],
    ['声学实验台.html','echo','#status'],
    ['串并联电路-实验台.html','c7','#status'],
    ['串并联电路-实验台.html','c8','#status']
  ];
  for(const [f,deep,sel] of cases){
    await p.goto(file(f)+'?exp='+deep);await p.waitForTimeout(180);
    const status=await p.locator(sel).first().innerText().catch(()=>'');
    const steps=await p.locator('#inquirySteps').innerText().catch(()=>'');
    const visible=(status+'｜'+steps);
    ok(f+'?exp='+deep+' 首屏状态与三步栏不印现成结论',
      !ANSWER.test(visible),visible.slice(0,300));
  }
  /* 3. 声学记录表结果行：真人记两组后看结果行。
   * 声学做中学第②步的真按钮是 #labRec（park 里由 __I126__ 挂进步卡），
   * #recBtn 是自由搭建页那颗默认隐藏的旧按钮；控件是 #cL。
   * 与 _test_acoustics.cjs 的既有真人路径保持一致，不放宽判据。 */
  await p.goto(file('声学实验台.html')+'?exp=pitch');await p.waitForTimeout(180);
  await p.evaluate(()=>switchView('quest'));await p.waitForTimeout(80);
  const card=p.locator('#quests .quest').first();
  if(await card.locator('.guess-opt').count())await card.locator('.guess-opt').first().click();
  await card.locator('[data-load]').click().catch(()=>{});await p.waitForTimeout(150);
  for(const v of [12,20]){
    const range=p.locator('#cL');
    await range.evaluate((n,x)=>{n.value=String(x);n.dispatchEvent(new Event('input',{bubbles:true}));n.dispatchEvent(new Event('change',{bubbles:true}))},v);
    await p.waitForTimeout(100);
    await p.click('#stepTab2');await p.waitForTimeout(120);
    await p.click('#labRec');await p.waitForTimeout(120);
  }
  const rows=await p.evaluate(()=>state.records.length);
  ok('声学音调课真人路径真的记下两组',rows>=2,'records='+rows);
  const dp=await p.locator('#dataPanel').innerText();
  ok('声学音调课记两组后，结果行只给组数与示意边界',
    !ANSWER.test(dp),dp.slice(-400));

  ok('全程 0 页面错误',errs.length===0,errs.join(';'));
  console.log('=== 三套课件答案边界：'+pass+' PASS / '+fail+' FAIL ===');
  await b.close();if(fail)process.exitCode=1;
})();
