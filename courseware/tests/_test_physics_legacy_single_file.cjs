/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 第 534 项专项：三份旧独立课件单文件化（生成侧）验收。
 * 验的不是「删了几个 <script src>」，而是：
 * ① 零外链；② 必需运行时脚本都在、正文与源 .js 逐字同源、顺序不变；
 * ③ 三份课件的全局导出仍然可用，真人路径仍能记一组、出报告；
 * ④ 13 份打包产物同源且零外链；⑤ 幂等构建脚本与接线锚点策略同步。
 */
const {chromium}=require('playwright');
const {pathToFileURL}=require('url');
const path=require('path'),fs=require('fs'),crypto=require('crypto'),cp=require('child_process');
const HERE=__PROJECT_DIR__,file=n=>pathToFileURL(path.join(HERE,n)).href,R=n=>fs.readFileSync(path.join(HERE,n),'utf8');
const md5=s=>crypto.createHash('md5').update(s).digest('hex');
const body=f=>R(f).replace(/\r\n/g,'\n').replace(/\n+$/,'');
const NEED={
  '声学实验台.html':['acoustics-engine.js','inquiry-core.js'],
  '光学实验台.html':['inquiry-core.js','optics-engine.js','optics-elements.js'],
  '串并联电路-实验台.html':['inquiry-core.js']
};
const PACKED=['力学实验台.html','力学-力与测量.html','力学-压强.html','力学-浮力.html',
  '力学-简单机械.html','力学-运动与力.html','物理-内能.html','物理-热机.html',
  '物理-物态变化.html','物理-电与磁.html','物理-电磁波与通信.html',
  '物理-质量与密度.html','物理-长度与时间.html'];
let pass=0,fail=0;const errs=[];
const ok=(n,c,x='')=>{if(c){pass++;console.log('PASS '+n)}else{fail++;console.log('FAIL '+n+(x?' | '+String(x).slice(0,700):''))}};
const inlineBody=(html,js)=>{
  const m=html.match(new RegExp('<script data-inline="'+js.replace('.','\\.')+'">\\n([\\s\\S]*?)\\n</script>'));
  return m?m[1]:null;
};
(async()=>{
  /* 1. 零外链 + 内联正文与源 .js 逐字同源 + 顺序不变 */
  for(const [f,list] of Object.entries(NEED)){
    const s=R(f);
    ok(f+' 单文件化后 0 个外部脚本',!/<script src=/.test(s));
    ok(f+' 必需运行时脚本各一块、无重复',
      list.every(j=>s.split('<script data-inline="'+j+'">').length===2),
      list.map(j=>j+':'+(s.split('<script data-inline="'+j+'">').length-1)).join(','));
    ok(f+' 内联正文与源 .js 逐字同源',
      list.every(j=>inlineBody(s,j)===body(j)),
      list.filter(j=>inlineBody(s,j)!==body(j)).join(','));
    const idx=list.map(j=>s.indexOf('<script data-inline="'+j+'">'));
    ok(f+' 内联块顺序与原 <script src> 顺序一致',
      idx.every((v,i)=>v>0&&(i===0||v>idx[i-1])),idx.join(','));
    ok(f+' 统一交互挂载块仍在骨架之后',
      s.indexOf('<script id="i126-ui-block">')>s.indexOf('<script data-inline="inquiry-core.js">'));
  }
  /* 2. 幂等：重跑构建脚本不改一个字节 */
  const before=Object.keys(NEED).map(f=>md5(R(f)));
  const out=cp.execSync('node _inline_legacy_three.js',{cwd:HERE,encoding:'utf8'});
  const after=Object.keys(NEED).map(f=>md5(R(f)));
  ok('内联构建脚本幂等：重跑 0 处改动且三份文件逐字节不变',
    out.includes('新增内联 0 处、刷新 0 处')&&before.join()===after.join(),out.trim().split('\n').pop());
  /* 3. 接线链锚点策略同步（不再只认 <script src="inquiry-core.js">） */
  ok('_wire_126.py 用 data-inline 块当等价锚点',
    /def core_anchor/.test(R('scripts/_wire_126.py'))&&/data-inline="inquiry-core\\\.js"/.test(R('scripts/_wire_126.py')));
  ok('_wire_94_host.py 历史接线链也认 data-inline 锚点',
    /def core_tag/.test(R('scripts/_wire_94_host.py')));
  /* 4. 13 份打包产物仍零外链且骨架同源 */
  ok('13 份打包产物全部零外链',PACKED.every(f=>!/<script src=/.test(R(f))),
    PACKED.filter(f=>/<script src=/.test(R(f))).join(','));
  ok('13 份打包产物内联骨架含最新可选钩子（同 inquiry-core.js）',
    PACKED.every(f=>/reportEvidence/.test(R(f))&&/stepConclusionReady/.test(R(f))),
    PACKED.filter(f=>!/reportEvidence/.test(R(f))).join(','));
  /* 5. 真人路径：三份课件各走「深链 → 全局导出可用 → 记录 → 报告」 */
  const b=await chromium.launch();const p=await b.newPage({viewport:{width:1440,height:950}});
  p.on('pageerror',e=>errs.push(e.message));
  const cases=[
    {f:'声学实验台.html',exp:'pitch',globals:['AcousticsEngine','InquiryCore'],
     rec:'#labRec',report:'#labReport',ctl:'#cL',v:30},
    {f:'光学实验台.html',exp:'reflect',globals:['OpticsEngine','OpticsElements','InquiryCore'],
     rec:'#recBtn',report:'#reportBtn'},
    /* 电路深链载入后落在旧实验台 view-lab，第②／③步里显示的是本页自己的
     * #recBtn / #reportBtn；#tbRecBtnTextbook 那组只在课本实验页显示。 */
    {f:'串并联电路-实验台.html',exp:'c7',quest:'q7',globals:['CircuitEngine','InquiryCore'],
     rec:'#recBtn',report:'#reportBtn'}
  ];
  for(const c of cases){
    await p.goto(file(c.f)+'?exp='+c.exp);await p.waitForTimeout(220);
    /* 电路深链先落闯关页，真人路径要先选猜想再点「载入起始实验」才进实验台。 */
    if(c.quest){
      const card=p.locator('#q-'+c.quest);
      if(!await card.isVisible()){await p.evaluate(()=>switchView('quest'));await p.waitForTimeout(80)}
      await card.locator('.guess-opt').first().click();
      await card.locator('[data-load]').click();await p.waitForTimeout(150);
    }
    const g=await p.evaluate(ls=>ls.map(x=>typeof window[x]!=='undefined'),c.globals);
    ok(c.f+'?exp='+c.exp+' 内联后全局导出仍可用',g.every(Boolean),c.globals.join(','));
    if(c.ctl){
      await p.locator(c.ctl).evaluate((n,v)=>{n.value=String(v);n.dispatchEvent(new Event('input',{bubbles:true}));n.dispatchEvent(new Event('change',{bubbles:true}))},c.v);
      await p.waitForTimeout(100);
    }
    await p.click('#stepTab2');await p.waitForTimeout(120);
    await p.click(c.rec);await p.waitForTimeout(150);
    const n=await p.evaluate(()=>state.records.length);
    ok(c.f+'?exp='+c.exp+' 真人点第②步按钮真的记下一组',n>=1,'records='+n);
    await p.click('#stepTab3');await p.waitForTimeout(120);
    await p.click(c.report);await p.waitForTimeout(150);
    ok(c.f+'?exp='+c.exp+' 生成实验报告可用',await p.locator('#reportText').count()===1);
  }
  /* 6. 390×844 窄屏 2 倍像素：三份课件首屏无横向溢出、无脚本错误 */
  const m=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});
  m.on('pageerror',e=>errs.push('mobile: '+e.message));
  for(const c of cases){
    await m.goto(file(c.f)+'?exp='+c.exp);await m.waitForTimeout(220);
    const ov=await m.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth+2);
    ok(c.f+' 窄屏 2× 首屏无横向溢出',!ov);
  }
  ok('全程 0 页面错误',errs.length===0,errs.join(';'));
  console.log('=== 三份旧课件单文件化：'+pass+' PASS / '+fail+' FAIL ===');
  await b.close();if(fail)process.exitCode=1;
})();
