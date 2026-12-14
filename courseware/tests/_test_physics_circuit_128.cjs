/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 第一百二十八节：17.1 两条探究与 19.1 保险丝作用的真人路径验收。
 * 只通过真实点击、指针拖动和公共做中学按钮操作；不注入终态、不代替学生记录。
 * 重点：换电阻必须断电并重调、重复组拦截、熔断必须逐帧观察、报告保留学生结论。 */
const {chromium}=require('playwright');
const {pathToFileURL}=require('url');
const path=require('path'),fs=require('fs');
const CE=require('../circuit-engine.js');
global.window=global;global.CircuitEngine=CE;
const CV=require('../circuit-elements.js');
const HERE=__PROJECT_DIR__,FILE='串并联电路-实验台.html';
const url=k=>pathToFileURL(path.join(HERE,FILE)).href+'?exp='+k;
const rd=n=>fs.readFileSync(path.join(HERE,n),'utf8');
const eng=rd('circuit-engine.js'),ele=rd('circuit-elements.js'),host=rd('_94_host_block.js'),cir=rd(FILE);
let pass=0,fail=0,pageErrs=0;
const ok=(name,cond,extra='')=>{if(cond){pass++;console.log('PASS '+name)}else{fail++;console.log('FAIL '+name+(extra?' | '+String(extra).slice(0,900):''))}};
const near=(a,b,e=.002)=>Math.abs(a-b)<=e;
(async()=>{
  /* 一、正式源码接线与产品边界。 */
  ok('1.1 三课正式接线且只接一次：内核、元件、宿主、画面交互与导出齐全',
    (eng.match(/const F128_TEXTBOOK=/g)||[]).length===1
    &&(ele.match(/const E128_RIGS=/g)||[]).length===1
    &&(host.match(/const EXPS128=/g)||[]).length===1
    &&(cir.match(/const F128_TEXTBOOK=/g)||[]).length===1
    &&eng.includes('...F128_API,')&&ele.includes('...E128_API,')
    &&ele.includes('||E128_RIGS[kind]')&&cir.includes('window.__I128__'));
  ok('1.2 MVC 与组件化：三套装置一行注册、三行宿主配置、三张中文宽表与三道结论闸门',
    Object.keys(CV.E128_RIGS).length===3&&CE.F128_KEYS.length===3
    &&CE.F128_KEYS.every(k=>CV.E128_RIGS[k]&&typeof CV.E128_RIGS[k].paint==='function'
      &&new RegExp('\\b'+k+':\\{').test(host)&&typeof CE.F128_READY[k]==='function')
    &&host.includes('Object.assign(EXPS94,EXPS128);')&&host.includes('Object.assign(KINDS_WITH_SUMMARY,TB94_KINDS);'));
  ok('1.3 能在画面直接操作的没有第二套控制 UI；课件已零外链单文件、顶部页签不复活',
    host.includes('const TB128_CTLS=Object.freeze([]);')
    &&CE.F128_KEYS.every(k=>new RegExp(k+':\\{[\\s\\S]*?controls:TB128_CTLS').test(host))
    &&!/<script src=/.test(cir)&&/<script data-inline="inquiry-core\.js">[\s\S]*?global\.InquiryCore=/.test(cir)&&!cir.includes('<button class="tab')
    &&host.includes("$('#tbResetTextbook').onclick"));
  ok('1.4 参考作品只迁移表现与直接操作，不搬自动替学生断电、自动测量或一键写结论',
    ele.includes('不照搬深色单文件、双套控制 UI、自动换电阻断电或一键替学生写结论')
    &&eng.includes('不照搬它自动断开开关的代替操作，也不照搬一键印出正比／反比结论')
    &&!host.includes('根据数据归纳')
    &&host.includes('这组电压已经记录')&&host.includes('这个电阻已经记录'));

  const b=await chromium.launch();const p=await b.newPage({viewport:{width:1440,height:1050}});
  p.on('pageerror',()=>pageErrs++);
  const go=async k=>{await p.goto(url(k));await p.waitForTimeout(300)};
  const snap=()=>p.evaluate(()=>({exp:window.__TB94__.exp,active:window.__TB94__.active,
    view:document.querySelector('.view.on')?.id,p:JSON.parse(JSON.stringify(window.__TB94__.p)),
    rec:(state.records||[]).map(r=>JSON.parse(JSON.stringify(r))),conclusion:state.conclusion,
    ctls:document.querySelectorAll('#tbControls [data-tb94-ctl]').length,
    steps:document.querySelectorAll('#tbSteps [data-tb94-step]').length,
    status:document.querySelector('#tbStatus')?.textContent||'',
    toast:document.querySelector('#status')?.textContent||'',
    readout:document.querySelector('#tbReadout')?.textContent||'',
    meters:[...document.querySelectorAll('#tbBoard [data-e128-meter]')].map(n=>({type:n.dataset.e128Meter,value:Number(n.dataset.e128Value)})),
    flows:document.querySelectorAll('#tbBoard [data-e128-flow]').length,
    curve:document.querySelectorAll('[data-curve-i]').length,
    chapterTitle:document.querySelector('#tbChapter')?.textContent||'',
    chapterNote:document.querySelector('#tbChapterNote')?.textContent||'',
    tabs:document.querySelectorAll('.tab').length}));
  const guess=async id=>{await p.locator('#inquirySteps input[name="step-g-'+id+'"]').first().check();await p.waitForTimeout(60)};
  const hit=async name=>{
    const l=p.locator('#tbBoard [data-e128-hit="'+name+'"],#tbBoard [data-e125-hit="'+name+'"]').first();
    await l.click();await p.waitForTimeout(90);
  };
  const slide=async target=>{
    const knob=p.locator('#tbBoard [data-e128-slide-knob]'),track=p.locator('#tbBoard [data-e128-slide-track]');
    const a=await knob.boundingBox(),r=await track.boundingBox();
    if(!a||!r)throw new Error('滑片或滑轨不可见');
    const y=r.y+r.height/2;
    await p.mouse.move(a.x+a.width/2,a.y+a.height/2);await p.mouse.down();
    await p.mouse.move(r.x+r.width*target,y,{steps:16});await p.mouse.up();await p.waitForTimeout(120);
  };
  const rec=async()=>{await p.locator('#stepTab2').click();await p.waitForTimeout(40);await p.locator('#tbRecBtnTextbook').click();await p.waitForTimeout(90)};
  const report=async text=>{
    await p.locator('#stepTab3').click();await p.waitForTimeout(40);
    await p.locator('#stepConclusion').fill(text);await p.locator('#tbReportBtnTextbook').click();await p.waitForTimeout(80);
    return p.locator('#reportText').inputValue();
  };

  /* 二、三课首屏都是安全状态，教材步骤在做中学同一条链里。 */
  for(const k of CE.F128_KEYS){
    await go(k);const s=await snap();
    ok('2.1 '+k+' 深链直落本课、首帧断路、0 重复控件、教材步骤与公共做中学在位',
      s.exp===k&&s.active&&s.view==='view-textbook'&&!s.p.on&&s.ctls===0&&s.tabs===0
      &&s.steps===(k==='currentVoltage'?3:5)
      &&s.meters.length>0&&s.flows===0&&s.rec.length===0,
      JSON.stringify({view:s.view,p:s.p,ctls:s.ctls,steps:s.steps,meters:s.meters}));
    const chapter=k==='fuseAction'?'第十九章':'第十七章',section=k==='fuseAction'?'19.1':'17.1';
    ok('2.2 '+k+' 左侧章节与说明跟随当前课，不再串回第十五章',
      s.chapterTitle==='课本实验 · '+chapter
      &&s.chapterNote.includes('人教版 2024 九全 '+section)
      &&s.chapterNote.includes('只显示这一课')
      &&!s.chapterNote.includes('这五课')&&!s.chapterNote.includes('15.1／15.2／15.5'),
      JSON.stringify({title:s.chapterTitle,note:s.chapterNote}));
  }

  await p.goto(pathToFileURL(path.join(HERE,FILE)).href);await p.waitForTimeout(250);
  const full=await snap();
  ok('2.3 不带深链仍是完整多课实验台：默认第十五章、可点卡片换课，不误启单课模式',
    full.chapterTitle==='课本实验 · 第十五章'&&full.chapterNote.includes('点卡片换课')
    &&!full.chapterNote.includes('只显示这一课')
    &&await p.locator('#tbTabs [data-tb94-exp]').count()===Object.keys(CE.F128_KEYS).length+16,
    JSON.stringify({title:full.chapterTitle,note:full.chapterNote,tabs:await p.locator('#tbTabs [data-tb94-exp]').count()}));
  /* 三、探究电流与电压的关系：真实拖滑片，三组不同电压。 */
  await go('currentVoltage');await guess('g128a');
  await rec();let s=await snap();
  ok('3.1 没闭合、没完成最大阻值检查时不能记录',s.rec.length===0&&/最大阻值/.test(s.toast),s.toast);
  await slide(.5);await hit('switch');s=await snap();
  ok('3.2 滑片不在最大阻值处，点开关不会替学生闭合或补安全检查',!s.p.on&&!s.p.safe&&/最大阻值/.test(s.toast),JSON.stringify(s.p));
  await slide(1);await hit('switch');s=await snap();
  const needle1=await p.locator('#tbBoard [data-e128-needle="V"]').getAttribute('x2');
  ok('3.3 最大阻值处闭合：U=2 V、I=0.2 A；两个电表和读数区读同一帧，电流方向层出现',
    s.p.on&&s.p.safe&&near(s.p.slide,1)&&s.rec.length===0
    &&s.meters.find(x=>x.type==='V').value===2&&s.meters.find(x=>x.type==='A').value===.2
    &&/电压 U \/ V2\.000/.test(s.readout)&&/电流 I \/ A0\.200/.test(s.readout)&&s.flows===1,
    JSON.stringify({p:s.p,meters:s.meters,readout:s.readout}));
  await rec();s=await snap();
  ok('3.4 学生先猜后亲手记第一组：记录只取当前帧，R=10 Ω、U=2 V、I=0.2 A',
    s.rec.length===1&&s.rec[0].kind==='currentVoltage'&&s.rec[0].observed
    &&s.rec[0].R===10&&s.rec[0].U===2&&near(s.rec[0].I,.2)&&s.curve===1,JSON.stringify(s.rec));
  await rec();s=await snap();
  ok('3.5 同一电压重复记录被拦截，并明确提醒换一组',s.rec.length===1&&/已经记录/.test(s.toast)&&/不同电压/.test(s.toast),s.toast);
  await slide(.5);s=await snap();
  const needle2=await p.locator('#tbBoard [data-e128-needle="V"]').getAttribute('x2');
  ok('3.6 真拖滑片到一半：滑阻 10 Ω、U=3 V、I=0.3 A，电压表指针随之移动',
    near(s.p.slide,.5)&&s.meters.find(x=>x.type==='V').value===3
    &&s.meters.find(x=>x.type==='A').value===.3&&needle1!==needle2,JSON.stringify(s.p));
  await rec();await slide(0);await rec();s=await snap();
  const readyU=await p.evaluate(()=>window.__TB94__.stepRecordReady('currentVoltage',state.records));
  ok('3.7 三组不同电压齐全：2／3／6 V 对应 0.2／0.3／0.6 A，关系图只画这三条实测记录',
    s.rec.length===3&&s.rec.map(r=>r.U).join(',')==='2,3,6'
    &&s.rec.every(r=>r.R===10&&near(r.I,r.U/r.R,.0006))&&s.curve===3&&readyU,
    JSON.stringify({rec:s.rec,curve:s.curve,ready:readyU}));
  const conclusionU='同一定值电阻下，三组电压与电流的比值都约为10欧，电压增大时电流也按相同倍数增大，所以电流与电压成正比。';
  const reportU=await report(conclusionU);
  ok('3.8 学生自己写的结论进入报告，报告含三组数据且没有课件代写占位',
    reportU.includes(conclusionU)&&reportU.includes('2.000')&&reportU.includes('3.000')&&reportU.includes('6.000')
    &&!reportU.includes('（请在这里写下你的结论）'),reportU.slice(-500));
  await p.locator('#tbResetTextbook').click();await p.waitForTimeout(100);s=await snap();
  ok('3.9 重置恢复安全断路、清空记录与结论，电表归零且电流方向层消失',
    !s.p.on&&!s.p.safe&&s.p.slide===1&&s.rec.length===0&&!s.conclusion&&s.flows===0
    &&s.meters.every(m=>m.value===0),JSON.stringify(s.p));

  /* 四、探究电流与电阻的关系：四档都亲手断电换接、重新调到 3 V。 */
  await go('currentResistance');await guess('g128b');
  await rec();await hit('switch');s=await snap();
  ok('4.1 初始 5 Ω 在最大滑阻处闭合只有 1.2 V；没重新调滑片不能记录',
    s.p.on&&s.p.R===5&&!s.p.tuned&&s.meters.find(x=>x.type==='V').value===1.2
    &&s.meters.find(x=>x.type==='A').value===.24&&s.rec.length===0,
    JSON.stringify({p:s.p,meters:s.meters}));
  await rec();s=await snap();
  ok('4.2 直接闭合就记会被拦截：数值观察和“重新调滑片”是两道不同门槛',s.rec.length===0&&/重新拖滑片/.test(s.toast),s.toast);
  await slide(.25);await rec();s=await snap();
  ok('4.3 真拖到 5 Ω 档：U 回到 3 V、I=0.6 A，tuned 由真实拖动建立并记第一组',
    s.p.tuned&&s.rec.length===1&&s.rec[0].R===5&&near(s.rec[0].U,3)&&near(s.rec[0].I,.6),
    JSON.stringify({p:s.p,rec:s.rec}));
  await rec();s=await snap();
  ok('4.4 同一电阻重复记录被拦截，提醒断电换另一种电阻',s.rec.length===1&&/这个电阻已经记录/.test(s.toast),s.toast);
  await hit('R:10');s=await snap();
  ok('4.5 带电点另一种电阻卡不会自动替学生断电，也不会换接',s.p.on&&s.p.R===5&&/必须先点开关断电/.test(s.toast),JSON.stringify(s.p));
  await hit('switch');await hit('R:10');s=await snap();
  ok('4.6 学生先断电再点 10 Ω 卡：换接成功，tuned 清回 false，不伪造重调轨迹',
    !s.p.on&&s.p.R===10&&!s.p.tuned&&s.p.step==='change',JSON.stringify(s.p));
  await hit('switch');await rec();s=await snap();
  ok('4.7 换 10 Ω 后直接闭合仍不能记：必须再次拖滑片回同一电压',s.rec.length===1&&/重新拖滑片/.test(s.toast),s.toast);
  await slide(.5);await rec();
  await hit('switch');await hit('cycleR');s=await snap();
  ok('4.8 实物定值电阻也能直接点：10 Ω 依次换接为 15 Ω，与电阻卡共用同一份状态',
    !s.p.on&&s.p.R===15&&!s.p.tuned&&s.rec.length===2,JSON.stringify(s.p));
  await hit('switch');await slide(.75);await rec();
  await hit('switch');await hit('R:20');await hit('switch');await slide(1);await rec();s=await snap();
  const readyR=await p.evaluate(()=>window.__TB94__.stepRecordReady('currentResistance',state.records));
  ok('4.9 5／10／15／20 Ω 四组都调回同一 3 V：电流依次 0.6／0.3／0.2／0.15 A，图只画四组有效记录',
    s.rec.length===4&&s.rec.map(r=>r.R).join(',')==='5,10,15,20'
    &&s.rec.every(r=>r.tuned&&near(r.U,3)&&near(r.I,3/r.R,.0006))&&s.curve===4&&readyR,
    JSON.stringify({rec:s.rec,curve:s.curve,ready:readyR}));
  const conclusionR='四次实际电压都调回3伏；电阻变为原来的几倍，电流就变为原来的几分之一，各组电阻与电流的乘积都约为3伏，所以电压不变时电流与电阻成反比。';
  const reportR=await report(conclusionR);
  ok('4.10 学生根据四组记录自己写反比结论，报告保留四种电阻与同一控制电压',
    reportR.includes(conclusionR)&&['5','10','15','20'].every(R=>reportR.includes(R))&&reportR.includes('3.00')
    &&!reportR.includes('（请在这里写下你的结论）'),reportR.slice(-500));
  await p.locator('#tbResetTextbook').click();await p.waitForTimeout(100);s=await snap();
  ok('4.11 重置回 5 Ω、最大滑阻、未调且断路，不保留上一课记录',!s.p.on&&s.p.R===5&&s.p.slide===1&&!s.p.tuned&&s.rec.length===0,JSON.stringify(s.p));

  /* 五、保险丝：必须逐帧看过流发热，熔断后按顺序排故更换。 */
  await go('fuseAction');await guess('g128c');
  await rec();await hit('switch');await rec();s=await snap();
  ok('5.1 正常组：12 V／24 Ω 得 0.5 A，灯泡工作，闭合后亲手记一组',
    s.rec.length===1&&s.rec[0].phase==='normal'&&near(s.rec[0].I,.5)&&s.p.on&&!s.p.blown
    &&await p.locator('#tbBoard [data-e128-lamp-v]').getAttribute('data-e128-lit')==='1',JSON.stringify(s.rec));
  await hit('load:overload');await p.waitForTimeout(350);s=await snap();
  ok('5.2 并入故障负载后电流 2.5 A，熔丝逐帧发热；尚未熔断时不能记成熔断组',
    s.p.load==='overload'&&s.p.heat>0&&s.p.heat<1&&!s.p.blown
    &&s.meters.find(x=>x.type==='A').value===2.5&&s.rec.length===1,
    JSON.stringify({heat:s.p.heat,meters:s.meters,rec:s.rec}));
  await rec();s=await snap();
  ok('5.3 发热过程中点记录不会拿内核终态充数',s.rec.length===1&&!s.p.observedBlown&&/先在正常负载/.test(s.toast),s.toast);
  await p.waitForFunction(()=>window.__TB94__.p.blown,undefined,{timeout:8000});await p.waitForTimeout(100);s=await snap();
  ok('5.4 真熔断：熔断间隙出现、电流与用电器电压归零、灯泡熄灭，observedBlown 才置真',
    s.p.blown&&s.p.observedBlown&&s.p.heat===1&&s.meters.find(x=>x.type==='A').value===0
    &&/用电器电压 \/ V0\.0/.test(s.readout)&&await p.locator('#tbBoard [data-e128-fuse-gap]').count()===1
    &&await p.locator('#tbBoard [data-e128-lamp-v]').getAttribute('data-e128-lit')==='0',JSON.stringify(s.p));
  await rec();s=await snap();
  const readyF=await p.evaluate(()=>window.__TB94__.stepRecordReady('fuseAction',state.records));
  ok('5.5 亲手记第二组后，正常组与熔断组共同放行结论',s.rec.length===2&&s.rec[1].phase==='blown'&&s.rec[1].blown&&s.rec[1].I===0&&readyF,JSON.stringify(s.rec));
  await hit('fuse');s=await snap();
  ok('5.6 熔断后电源仍闭合时不能直接换保险丝',s.p.blown&&s.p.on&&/必须先断电/.test(s.toast),s.toast);
  await hit('load:normal');s=await snap();
  ok('5.7 没断电也不能撤故障负载',s.p.load==='overload'&&/先点开关断电/.test(s.toast),s.toast);
  await hit('switch');await hit('fuse');s=await snap();
  ok('5.8 已断电但没撤故障时仍不能更换',s.p.blown&&!s.p.on&&s.p.load==='overload'&&/先撤掉/.test(s.toast),s.toast);
  await hit('load:normal');await hit('fuse');s=await snap();
  ok('5.9 断电→撤故障→点保险丝更换：新保险丝装好、发热清零，不保留“已观察熔断”伪轨迹',
    !s.p.on&&s.p.load==='normal'&&!s.p.blown&&s.p.heat===0&&!s.p.observedBlown&&s.p.replaced,JSON.stringify(s.p));
  await hit('switch');s=await snap();
  ok('5.10 排故换新后重新闭合，电路恢复 0.5 A 且灯泡工作',s.p.on&&!s.p.blown&&s.meters.find(x=>x.type==='A').value===.5,JSON.stringify(s.p));
  const conclusionF='正常负载时电流为0.5安，保险丝不断；过流时保险丝先发热熔断，随后电流和用电器电压都变为零，用电器停止，所以保险丝能切断电路起到保护作用。更换前必须先断电并撤掉故障负载。';
  const reportF=await report(conclusionF);
  ok('5.11 学生结论进入保险丝报告，正常组与熔断组都保留',reportF.includes(conclusionF)&&reportF.includes('正常供电')&&reportF.includes('过流熔断后'),reportF.slice(-500));
  await p.locator('#tbResetTextbook').click();await p.waitForTimeout(100);s=await snap();
  ok('5.12 重置保险丝课回安全断路、正常负载、未熔断，记录与结论清空',
    !s.p.on&&s.p.load==='normal'&&!s.p.blown&&s.p.heat===0&&!s.p.observedBlown&&s.rec.length===0&&!s.conclusion,JSON.stringify(s.p));

  /* 六、反例与窄屏：旧实验不受影响，手机端没有横向溢出。 */
  await go('batteryCompare');s=await snap();
  ok('6.1 反例：旧第十六章实验仍有自己的控件，128 画面交互不越界',
    s.exp==='batteryCompare'&&s.ctls===2&&s.meters.length===0
    &&s.chapterTitle==='课本实验 · 第十六章'&&s.chapterNote.includes('16.1 电压'),
    JSON.stringify({exp:s.exp,ctls:s.ctls,title:s.chapterTitle,note:s.chapterNote}));
  const mobile=await b.newPage({viewport:{width:390,height:844}});mobile.on('pageerror',()=>pageErrs++);
  for(const k of CE.F128_KEYS){
    await mobile.goto(url(k));await mobile.waitForTimeout(250);
    const m=await mobile.evaluate(()=>({exp:window.__TB94__.exp,active:window.__TB94__.active,
      ctls:document.querySelectorAll('#tbControls [data-tb94-ctl]').length,
      overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth,
      board:document.querySelector('#tbBoard')?.getBoundingClientRect().width||0}));
    ok('6.2 '+k+' 390px 窄屏仍直落本课、0 重复控件、无页面横向溢出',m.exp===k&&m.active&&m.ctls===0&&m.overflow<=1&&m.board>0,JSON.stringify(m));
  }
  ok('6.3 全部真人路径与窄屏检查页面错误 0',pageErrs===0,'pageErrs='+pageErrs);
  await b.close();
  console.log('\n=== 128真人路径 PASS '+pass+' / FAIL '+fail+' ===');
  process.exit(fail?1:0);
})().catch(e=>{console.error(e);process.exit(1)});
