/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 第一百二十四节专项：ken哥 指着顶部四个页签「这几个按钮统一所有实验都不要了
 * 作为统一的交互优化」。
 * 改前实证（_diag_124_tabs.cjs）：13 份交付 + 分层源码各 1 个 .tabs 容器、4 个 tab 按钮，
 * 首屏坐标 y=67；另有声学／光学／串并联电路三套正式实验台课件也是同一类页签。
 * 判据覆盖：① 16 份课件与源里页签 DOM/CSS/绑定一个不剩、switchView 保留；
 *   ② 59 课逐格顶部 0 页签且默认仍落实验台页；③ 四套课件各自默认页与换页入口同源；
 *   ④ 换页不重置实验数据；⑤ 123 节按钮归位成果不退化；⑥ 手机端不溢出、0 页面错误。
 * 证据分级：〔本项目实测·最强〕本专项与 _diag_124_tabs.cjs；〔本项目工程判断·弱〕范围判定。 */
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
const snap=p=>p.evaluate(()=>({
  tabs:document.querySelectorAll('.tabs').length,
  btns:[...document.querySelectorAll('.tab')].map(b=>b.dataset.view),
  view:[...document.querySelectorAll('.view.on')].map(v=>v.id).join(','),
  sw:typeof switchView,
  resetHead:!!document.querySelector('#btnReset')?.closest('.panel-head'),
  rec:document.getElementById('labRec')?.closest('[data-step-action]')?.dataset.stepAction||'',
  report:document.getElementById('labReport')?.closest('[data-step-action]')?.dataset.stepAction||'',
  stepSel:!!document.querySelector('#controls select[data-key="step"]'),
  toBuild:!!document.querySelector('#labToBuild'),
  overflow:document.documentElement.scrollWidth>window.innerWidth+2
}));
(async()=>{
  /* ---- 1. 生成侧：所有正式实验台课件一份不漏 ---- */
  ok('1.1 16 份课件 + 分层源码：页签 DOM、CSS 规则、点击绑定一个不剩',
    ALL.concat([SRC]).every(n=>{const t=rd(n);
      return !t.includes('<div class="tabs">')&&!t.includes('<nav class="tabs">')
        &&!t.includes('<button class="tab')&&!t.includes('.tabs{')
        &&!t.includes('.tab{')&&!t.includes('.tab.on{')
        &&!t.includes("querySelectorAll('.tab').forEach(b=>b.onclick")}));
  ok('1.2 switchView 作为程序化入口全部保留，124 节改动的注释写进源与三套独立课件',
    ALL.concat([SRC]).every(n=>{const t=rd(n);return t.includes('function switchView(')})
    &&rd(SRC).includes('第一百二十四节')
    &&OTHER.every(n=>rd(n).includes('第一百二十四节')));
  ok('1.3 接线幂等且把范围锁住：_wire_124.py 验 16 份，_wire_123.py 断言接线链不能把页签带回来',
    /第一百二十四节：顶部页签统一去掉/.test(rd('scripts/_wire_123.py'))
    &&/_wire_123\.py/.test(rd('scripts/_wire_124.py'))
    &&/OTHER=\[/.test(rd('scripts/_wire_124.py'))
    &&/inset:48px 0 0 0/.test(rd('初中物理实验室.html')));
  ok('1.4 备份文件不是交付，不因统一优化被误改',
    rd('串并联电路-实验台.backup.html').includes('<button class="tab'));

  const b=await chromium.launch();
  const ctx=await b.newContext({viewport:{width:1440,height:1050}});
  const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  const goto=async(u)=>{await p.goto(u);await p.waitForTimeout(260)};

  /* ---- 2. 59 课逐格：所有实验顶部都统一没有这排按钮 ---- */
  await goto(f(SRC)+'?exp=gravity');
  const exps=await p.evaluate(()=>Object.keys(EXPS));
  let bad=[];
  for(const e of exps){
    await goto(f(SRC)+'?exp='+e);
    const x=await snap(p);
    if(x.tabs||x.btns.length||x.view!=='view-lab'||x.sw!=='function')bad.push(e+':'+JSON.stringify(x));
  }
  ok('2.1 总复习版 '+exps.length+' 课逐格：顶部 0 页签、默认仍落实验台页、切页入口还在',
    bad.length===0&&exps.length===74,bad.slice(0,3).join(' | '));

  /* ---- 3. 四套课件各自默认页与换页入口同源 ---- */
  for(const [u,def,target] of [[f('物理-电与磁.html')+'?exp=solenoidField','view-lab','build'],
    [f('声学实验台.html'),'view-build','lab'],[f('光学实验台.html'),'view-lab','learn'],
    [f('串并联电路-实验台.html'),'view-lab','textbook']]){
    await goto(u);const a=await snap(p);
    await p.evaluate(t=>switchView(t),target);await p.waitForTimeout(220);
    const c=await snap(p);
    ok('3.'+target+' 页签统一去掉后默认仍在 '+def+'，'+target+' 页仍由同一个入口打开',
      a.btns.length===0&&a.view===def&&c.view==='view-'+target&&c.btns.length===0,
      JSON.stringify({a:{view:a.view,btns:a.btns},c:{view:c.view}}));
  }
  /* ---- 4. 换页不重置实验数据（与旧页签行为一致） ---- */
  /* 用《重力与质量》记一组：这门课一进实验台就能记，闸门不挡（123 专项同款）。 */
  await goto(f('力学实验台.html')+'?exp=gravity');
  await p.click('#stepTab2');await p.waitForTimeout(120);await p.click('#labRec');await p.waitForTimeout(200);
  const before=await p.evaluate(()=>state.records.length);
  await p.evaluate(()=>switchView('build'));await p.waitForTimeout(220);
  await p.evaluate(()=>switchView('lab'));await p.waitForTimeout(220);
  const after=await p.evaluate(()=>({rows:state.records.length,
    rec:document.getElementById('labRec')?.closest('[data-step-action]')?.dataset.stepAction||''}));
  ok('4.1 换页不算重做实验：记录还在，做中学 ② 步卡里的真按钮没跑回下控件区',
    before===1&&after.rows===1&&after.rec==='2',JSON.stringify({before,after}));

  /* ---- 5. 123 节归位成果不退化 ---- */
  await goto(f('物理-电与磁.html')+'?exp=solenoidField');
  const g=await snap(p);
  ok('5.1 面板右上重置、做中学 ②③ 两颗真按钮、无 step 下拉／无「自己搭一套」都还在',
    g.resetHead&&g.rec==='2'&&g.report==='3'&&!g.stepSel&&!g.toBuild&&g.btns.length===0);
  const m=await ctx.newPage();await m.setViewportSize({width:390,height:844});
  await m.goto(f('物理-电与磁.html')+'?exp=solenoidField');await m.waitForTimeout(420);
  const mo=await snap(m);await m.close();
  ok('5.2 390px 手机端：页签没了、无横向溢出、默认实验台页、按钮归位不变',
    mo.btns.length===0&&!mo.overflow&&mo.view==='view-lab'&&mo.resetHead&&mo.rec==='2');
  ok('6.1 全程 0 页面错误',errs.length===0,errs.slice(0,4));
  console.log('SUMMARY 124 PASS='+pass+' FAIL='+fail);
  await b.close();
  if(fail)process.exitCode=1;
})();
