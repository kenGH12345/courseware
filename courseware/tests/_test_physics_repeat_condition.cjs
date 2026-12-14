/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 第 535 项专项（第 132 节按教材原文逐字比对后迁移）：10 个力学课「同条件两组」逐课判定。
 * 改的是生成侧（力学宿主 CONDITION_RULES / REPEAT_ALLOWED / TOOL_PRACTICE /
 * TEXTBOOK_BASIS + stepRecordReady / stepHint），本专项是判据侧。
 *
 * 分类（教材目的；第 132 节把原来的 7+3 改成 7+2+1，详见 _test_physics_textbook_basis.cjs）：
 *  必须换条件 7 课：gravity / newton2 / pressure / atmosPressure / waterTricks /
 *                   buoyancy / pulley
 *  允许同条件多帧 2 课：energySkate / springDrop（教材 11.4「分阶段观察」）
 *  工具使用练习 1 课：measureForce（教材 7.2 只要求看量程、分度值、调零、读数带单位，
 *                   没有多组对照要求；撤回「重复读几组合理」这句无依据的推断）
 */
const {chromium}=require('playwright');
const {pathToFileURL}=require('url');
const path=require('path'),fs=require('fs');
const HERE=__PROJECT_DIR__,file=n=>pathToFileURL(path.join(HERE,n)).href,R=n=>fs.readFileSync(path.join(HERE,n),'utf8');
const MUST=['gravity','newton2','pressure','atmosPressure','waterTricks','buoyancy','pulley'];
const ALLOW=['energySkate','springDrop'];
const TOOL=['measureForce'];
const PACKED=['力学实验台.html','力学-力与测量.html','力学-压强.html','力学-浮力.html',
  '力学-简单机械.html','力学-运动与力.html','物理-内能.html','物理-热机.html',
  '物理-物态变化.html','物理-电与磁.html','物理-电磁波与通信.html',
  '物理-质量与密度.html','物理-长度与时间.html'];
let pass=0,fail=0;const errs=[];
const ok=(n,c,x='')=>{if(c){pass++;console.log('PASS '+n)}else{fail++;console.log('FAIL '+n+(x?' | '+String(x).slice(0,700):''))}};
/* 每课的「两个同条件行」与「两个不同条件行」；条件字段按 TEXTBOOK_BASIS[k].condition，
 * 结果字段按 result，两列都给全，避免用 undefined 凑出假的不同组。 */
const PAIR={
  gravity:[{kind:'gravity',m:0.2,G:2},{kind:'gravity',m:0.4,G:4}],
  newton2:[{kind:'newton2',F:6,m:2,a:3},{kind:'newton2',F:8,m:2,a:4}],
  pressure:[{kind:'pressure',F:4,S:0.02,p:200},{kind:'pressure',F:8,S:0.02,p:400}],
  atmosPressure:[{kind:'atmosPressure',fluid:'mercury',tilt:0,lift:0,air:'off',hole:'off',h:0.76,colLen:0.76,pMeasured:101,valid:true},
    {kind:'atmosPressure',fluid:'mercury',tilt:20,lift:0,air:'off',hole:'off',h:0.76,colLen:0.81,pMeasured:101,valid:true}],
  waterTricks:[{kind:'waterTricks',scene:'linked',lift:0,diff:0},{kind:'waterTricks',scene:'paper',lift:0,diff:0}],
  buoyancy:[{kind:'buoyancy',rho:1000,V:0.001,mass:0.8,Fb:10,state:'上浮'},
    {kind:'buoyancy',rho:800,V:0.001,mass:0.8,Fb:8,state:'下沉'}],
  pulley:[{kind:'pulley',n:2,rig:'group',load:10,movingWeight:1,F:6,eta:0.83},
    {kind:'pulley',n:3,rig:'group',load:10,movingWeight:1,F:4,eta:0.83}],
  measureForce:[{kind:'measureForce',m:0.3,F:3},{kind:'measureForce',m:0.3,F:3}],
  energySkate:[{kind:'energySkate',track:'bowl',m:60,mu:0.02,h:2,v:1},
    {kind:'energySkate',track:'bowl',m:60,mu:0.02,h:2,v:1}],
  springDrop:[{kind:'springDrop',k:200,m:1,hCm:25,xCm:1,phase:'释放'},
    {kind:'springDrop',k:200,m:1,hCm:25,xCm:1,phase:'释放'}]
};
(async()=>{
  const src=R('力学实验台-分层源码.html');
  ok('分层源码里十课专属尺与教材依据表收在同一份配置里',
    /const CONDITION_RULES=\{/.test(src)&&/const REPEAT_ALLOWED=\{/.test(src)
    &&/const TOOL_PRACTICE=\{/.test(src)&&/const TEXTBOOK_BASIS=\{/.test(src)
    &&/const cond=conditionRuleReady\(kind,rows\);if\(cond!==null\)return cond;/.test(src)
    &&/const note=\(CONDITION_RULES\[kind\]\|\|\{\}\)\.hint\|\|REPEAT_ALLOWED\[kind\]\|\|TOOL_PRACTICE\[kind\]\|\|''/.test(src));
  ok('13 份打包产物与分层源码同源，都带三份配置与教材依据表',
    PACKED.every(f=>/const CONDITION_RULES=/.test(R(f))&&/const REPEAT_ALLOWED=/.test(R(f))
      &&/const TOOL_PRACTICE=/.test(R(f))&&/const TEXTBOOK_BASIS=/.test(R(f))),
    PACKED.filter(f=>!/const TEXTBOOK_BASIS=/.test(R(f))).join(','));

  const b=await chromium.launch();const p=await b.newPage({viewport:{width:1440,height:950}});
  p.on('pageerror',e=>errs.push(e.message));
  await p.goto(file('力学实验台.html'));await p.waitForTimeout(220);
  const cfg=await p.evaluate(()=>({
    must:Object.keys(CONDITION_RULES),allow:Object.keys(REPEAT_ALLOWED),tool:Object.keys(TOOL_PRACTICE),
    need:Object.fromEntries(Object.entries(CONDITION_RULES).map(([k,v])=>[k,v.need]))
  }));
  ok('运行时配置：必须换条件正好 7 课，没有漏课或多课',
    cfg.must.length===7&&MUST.every(k=>cfg.must.includes(k)),JSON.stringify(cfg.must));
  ok('运行时配置：允许同条件多帧正好 2 课',
    cfg.allow.length===2&&ALLOW.every(k=>cfg.allow.includes(k)),JSON.stringify(cfg.allow));
  ok('运行时配置：工具使用练习正好 1 课',
    cfg.tool.length===1&&TOOL.every(k=>cfg.tool.includes(k)),JSON.stringify(cfg.tool));
  ok('三份配置表不重叠：一课不能既要求换条件又允许重复',
    cfg.must.every(k=>!cfg.allow.includes(k)&&!cfg.tool.includes(k))
    &&cfg.allow.every(k=>!cfg.tool.includes(k))&&Object.values(cfg.need).every(n=>n>=2));
  /* 尺子正反例：不动条件连记两组 vs 换条件记两组 */
  const rule=await p.evaluate(P=>{
    const out={};
    for(const [k,rows] of Object.entries(P)){
      const [a,c]=rows;
      out[k]={dup:stepRecordReady(k,[a,{...a}]),diff:stepRecordReady(k,[a,c]),
        one:stepRecordReady(k,[a]),hint:stepHint(k)};
    }
    return out;
  },PAIR);
  for(const k of MUST){
    ok(k+' 尺子反例：同条件连记两组不算第②步完成',rule[k].dup===false,JSON.stringify(rule[k]));
    ok(k+' 尺子正例：换条件记两组才算第②步完成',rule[k].diff===true,JSON.stringify(rule[k]));
    ok(k+' 只记一组也不放行',rule[k].one===false);
    ok(k+' 第②步提示写清要换哪个量',/换|改/.test(rule[k].hint)&&/不算对照|至少换/.test(rule[k].hint),rule[k].hint.slice(-180));
  }
  for(const k of ALLOW){
    ok(k+' 允许同条件多帧，没被一刀切禁掉',rule[k].dup===true,JSON.stringify(rule[k]));
    ok(k+' 第②步提示写清教材「分阶段观察」为什么允许，以及课堂示意量边界',
      /教材 11\.4/.test(rule[k].hint)&&/课堂示意量/.test(rule[k].hint)
      &&/分阶段|不同位置/.test(rule[k].hint),rule[k].hint.slice(-220));
  }
  for(const k of TOOL){
    ok(k+' 教材没有对照要求，仍按本课件最低完成标记放行',rule[k].dup===true);
    ok(k+' 提示写清教材要求与「不是教材要求」的完成标记，不再冒充教材',
      /观察量程、认清分度值/.test(rule[k].hint)&&/教材没有要求做多组对照/.test(rule[k].hint)
      &&/最低完成标记/.test(rule[k].hint)&&/课堂示意量/.test(rule[k].hint),rule[k].hint.slice(-220));
  }
  /* 不串课：拿别的课的记录喂给某课，尺子不能借数据放行 */
  const cross=await p.evaluate(()=>stepRecordReady('gravity',[
    {kind:'newton2',F:6,m:2},{kind:'newton2',F:8,m:2}]));
  ok('记录尺只数本课自己的组，不串课',cross===false);

  /* 真人路径：三课代表，不改 state.records，只用页面已有控件与第②步真按钮 */
  async function open(exp){
    await p.goto(file('力学实验台.html')+'?exp='+exp);await p.waitForTimeout(220);
    await p.evaluate(()=>switchView('lab'));await p.waitForTimeout(80);
  }
  async function rec(){
    await p.click('#stepTab2');await p.waitForTimeout(90);
    await p.click('#labRec');await p.waitForTimeout(130);
    return p.evaluate(()=>({n:state.records.length,flag:InquiryCore.stepDoneFlags()[2]}));
  }
  await open('gravity');
  const g1=await rec(),g2=await rec();
  ok('真人路径 gravity：不动控件连点两次记录，第②步仍没做完',
    g2.n>=2&&g2.flag===false,JSON.stringify({g1,g2}));
  await p.locator('#controls input[data-key="mass"]').evaluate(n=>{
    n.value='0.4';n.dispatchEvent(new Event('input',{bubbles:true}));});
  await p.waitForTimeout(120);
  const g3=await rec();
  ok('真人路径 gravity：拖过质量滑杆再记一组，第②步才完成',g3.flag===true,JSON.stringify(g3));
  await open('waterTricks');
  const w1=await rec(),w2=await rec();
  ok('真人路径 waterTricks：同场景连记两组，第②步仍没做完',
    w2.n>=2&&w2.flag===false,JSON.stringify({w1,w2}));
  await p.locator('#controls select[data-key="scene"]').selectOption('linked');await p.waitForTimeout(150);
  const w3=await rec();
  ok('真人路径 waterTricks：换到教材连通器场景再记一组才完成',w3.flag===true,JSON.stringify(w3));
  await open('energySkate');
  const e1=await rec(),e2=await rec();
  ok('真人路径 energySkate：同一条件连记两组仍算完成（教材要看多帧）',
    e2.n>=2&&e2.flag===true,JSON.stringify({e1,e2}));
  ok('全程 0 页面错误',errs.length===0,errs.join(';'));
  console.log('=== 十课同条件两组逐课判定：'+pass+' PASS / '+fail+' FAIL ===');
  await b.close();if(fail)process.exitCode=1;
})();
