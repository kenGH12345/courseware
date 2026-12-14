/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 第一百二十六节等价迁移：按钮在做中学 ②③ 步卡，真人判据先切 tab。
 * 第一百二十五节专项：第十八章四条课本演示（参考《电学四项演示实验.html》的交互／功能／体验）。
 * 教材依据：〔教材规范性·人教版 2024 九全 18.2 两个演示／18.4 焦耳定律演示器甲、乙图，强〕
 * 参考对标：〔用户提供的外部作品源码·中〕只借交互／功能／体验，装置与数值仍按教材。
 * 〔本项目工程判断·弱〕表常数、I–U 指数、等效热容与 Δh 换算全是课堂示意量。
 */
const {chromium}=require('playwright');
const {pathToFileURL}=require('url');
const path=require('path'),fs=require('fs');
const CE=require('../circuit-engine.js');
global.window=global;global.CircuitEngine=CE;
const CV=require('../circuit-elements.js');
const HERE=__PROJECT_DIR__;
const f=n=>pathToFileURL(path.join(HERE,n)).href;
const rd=n=>fs.readFileSync(path.join(HERE,n),'utf8');
const eng=rd('circuit-engine.js'),ele=rd('circuit-elements.js'),
  host=rd('_94_host_block.js'),cir=rd('串并联电路-实验台.html'),toc=rd('初中物理实验室.html');
const KEYS=['meterDiscCompare','bulbVoltageBrightness','jouleHeatR','jouleHeatI'];
let pass=0,fail=0,pageErrs=0;
const ok=(name,cond,extra='')=>{if(cond){pass++;console.log('PASS '+name)}
  else{fail++;console.log('FAIL '+name+(extra?' | '+String(extra).slice(0,700):''))}};
const go=async(p,k,q)=>{await p.goto(f('串并联电路-实验台.html')+(q||('?exp='+k)));await p.waitForTimeout(260)};
const hit=async(p,h)=>{await p.click('#tbBoard [data-e125-hit="'+h+'"]');await p.waitForTimeout(80)};
const snap=p=>p.evaluate(()=>({exp:window.__TB94__.exp,active:window.__TB94__.active,
  view:[...document.querySelectorAll('.view.on')].map(v=>v.id).join(','),
  p:JSON.parse(JSON.stringify(window.__TB94__.p)),rec:(state.records||[]).length,
  rig:document.querySelector('#tbBoard [data-e125-rig]')?.dataset.e125Rig,
  hits:[...document.querySelectorAll('[data-e125-hit]')].map(n=>n.dataset.e125Hit),
  ctls:document.querySelectorAll('#tbControls [data-tb94-ctl]').length,
  steps:document.querySelectorAll('#tbSteps [data-tb94-step]').length,
  badge:document.querySelector('[data-e125-badge]')?.textContent||'',
  status:document.querySelector('#tbStatus')?.textContent||'',
  ro:document.querySelector('#tbReadout')?.textContent||'',
  tb:document.querySelector('#tbTextbook')?.textContent||'',
  rule:document.querySelector('#tbRule')?.textContent||'',
  bars:[...document.querySelectorAll('[data-e125-bar]')].map(n=>n.dataset.e125Bar+':'+n.dataset.e125BarWidth),
  tabs:document.querySelectorAll('.tab').length,
  guess:document.querySelector('#inquirySteps')?.textContent||'',
  motion:document.querySelector('#tbMotion')?.textContent||'',
  demo:document.querySelector('[data-e94-demo]')?.textContent||''}));

(async()=>{
  /* ==================== 一、教材依据、MVC 与组件化 ==================== */
  ok('1.1 内核逐字写入四条教材演示原文与四条规律，且「教材规范性／作品源码／工程判断／实测」四级证据在目录页脚分开写',
    KEYS.every(k=>CE.F125_TEXTBOOK[k]&&CE.F125_TEXTBOOK[k].length>120&&CE.F125_RULE[k]&&CE.F125_RULE[k].length>60)
    &&/24 W 节能灯和一只 500 W 电吹风/.test(CE.F125_TEXTBOOK.meterDiscCompare)
    &&/36 V 25 W/.test(CE.F125_TEXTBOOK.bulbVoltageBrightness)
    &&/U 形管中液面高度的变化/.test(CE.F125_TEXTBOOK.jouleHeatR)
    &&/I₁=2I₂/.test(CE.F125_TEXTBOOK.jouleHeatI)
    &&/教材规范性/.test(eng)&&/用户提供的外部作品源码/.test(eng)
    &&/本项目工程判断/.test(eng)&&/本项目实测/.test(toc));
  ok('1.2 装置按教材、不照搬参考作品的温度计／单容器装置与自创数值',
    /电能表铝盘转动的快慢/.test(CE.F125_TEXTBOOK.meterDiscCompare)
    &&/data-e125-meter=/.test(ele)
    &&/U 形管/.test(CE.F125_TEXTBOOK.jouleHeatR)&&/U 形管/.test(CE.F125_TEXTBOOK.jouleHeatI)
    &&CE.F125_APPLIANCE.led.power===24&&CE.F125_APPLIANCE.dryer.power===500
    &&CE.F125_LAMP.ratedU===36&&CE.F125_LAMP.ratedP===25
    &&/不照搬/.test(eng)&&/不照搬/.test(toc)
    &&/不照搬[\s\S]{0,220}12 W\/800 W/.test(eng)
    &&/不照搬[\s\S]{0,220}2\.5 V\/0\.30 A/.test(eng));
  ok('1.3 MVC：规则只在内核纯函数、画法只读帧、宿主只放配置表；课件已单文件化（零外链、内核内联同源）',
    /global\.CircuitEngine/.test(eng)&&/global\.CircuitElements/.test(ele)
    &&!/document\.|window\.location/.test(eng)
    &&/const F125_FRAMES=/.test(eng)&&/Object\.assign\(FRAMES,F125_FRAMES\)/.test(eng)
    &&/const E125_RIGS=/.test(ele)&&/\|\|E125_RIGS\[kind\]/.test(ele)
    &&/const EXPS125=/.test(host)&&/Object\.assign\(EXPS94,EXPS125\)/.test(host)
    &&!/<script src=/.test(cir)&&/<script data-inline="inquiry-core\.js">[\s\S]*?global\.InquiryCore=/.test(cir)
    &&/<script id="circuit-engine-inline">/.test(cir)&&/<script id="circuit-elements-inline">/.test(cir));
  ok('1.4 组件化：四行一行注册、四行宿主配置、四条猜想、四张宽表、四道结论闸门，不改通用调度',
    Object.keys(CV.E125_RIGS).length===4
    &&KEYS.every(k=>new RegExp('\\b'+k+':\\{name:').test(ele)
      &&new RegExp('\\b'+k+':\\{').test(host)
      &&new RegExp("guess:'g125"+'abcd'[KEYS.indexOf(k)]+"'").test(host))
    &&/TB94_KINDS\[k\]=/.test(host)&&/Object\.assign\(KINDS_WITH_SUMMARY,TB94_KINDS\)/.test(host)
    &&KEYS.every(k=>typeof CE.F125_READY[k]==='function')
    &&/TB94_RENDER_CONTROLS_BASE/.test(host)&&/TB94_RENDER_FRAME_BASE/.test(host)
    &&/TB94\.renderControls=function/.test(host)&&/TB94\.renderFrame=/.test(host));
  ok('1.5 画面内操作不做第二套 UI：四课控件区 0 个下拉，所有可点实物带同一类锚点',
    KEYS.every(k=>/controls:TB125_CTLS/.test(host))
    &&/const TB125_CTLS=Object\.freeze\(\[\]\)/.test(host)
    &&/data-e125-hit=/.test(ele)&&/data-e125-hit=/.test(cir)
    &&/__I125__/.test(cir)&&/第一百二十五节：四条电学演示的画面内交互/.test(cir));

  /* ==================== 二、内核一帧一份与真实物理 ==================== */
  const m24=CE.solve('meterDiscCompare',{appliance:'led',t:30,on:true}),
        m500=CE.solve('meterDiscCompare',{appliance:'dryer',t:30,on:true});
  ok('2.1 相同时间 24 W 与 500 W：转数、电能、转速都按 n=P·t·常数/3.6e6 成正比，比值约 20.8',
    Math.abs(m500.revs/m24.revs-500/24)<1e-6
    &&Math.abs(m500.energy-15000)<1&&Math.abs(m24.energy-720)<1
    &&Math.abs(m24.rpm-0.48)<0.01&&Math.abs(m500.rpm-10)<0.01
    &&Math.abs(m24.revs-0.24)<1e-6&&Math.abs(m500.revs-5)<1e-6,
    JSON.stringify({r24:m24.revs,r500:m500.revs,e24:m24.energy,e500:m500.energy}));
  const b24=CE.solve('bulbVoltageBrightness',{U:24,on:true}),
        b36=CE.solve('bulbVoltageBrightness',{U:36,on:true}),
        b40=CE.solve('bulbVoltageBrightness',{U:40,on:true}),
        boff=CE.solve('bulbVoltageBrightness',{U:36,on:false});
  ok('2.2 三档电压：36 V 正好是额定 25 W，24 V 较暗／40 V 强烈，亮度与实际功率同源；断开时 U=I=P=0',
    Math.abs(b36.P-25)<1e-6&&Math.abs(b36.I-25/36)<0.001
    &&b24.P<b36.P&&b40.P>b36.P
    &&Math.abs(b36.rig.ratio-1)<1e-6&&b24.rig.ratio<b36.rig.ratio&&b40.rig.ratio>b36.rig.ratio
    &&CE.F125_LAMP.word['24']==='发光较暗'&&CE.F125_LAMP.word['40']==='发光强烈'
    &&Math.abs(boff.P)<1e-9&&Math.abs(boff.I)<1e-9&&boff.word==='不发光',
    JSON.stringify({p24:b24.P,p36:b36.P,p40:b40.P,off:boff.P}));
  const hR=CE.solve('jouleHeatR',{current:0.6,t:60,on:true}),
        hR2=CE.solve('jouleHeatR',{current:0.3,t:60,on:true});
  ok('2.3 甲图 I、t 相同只换电阻：QB/QA=10/5=2，Δh 与 Q 成正比；电流减半则 Q 变 1/4',
    Math.abs(hR.QB/hR.QA-2)<1e-9&&Math.abs(hR.hB/hR.hA-2)<1e-9
    &&Math.abs(hR.QA-108)<1e-6&&Math.abs(hR.QB-216)<1e-6
    &&Math.abs(hR2.QA/hR.QA-0.25)<1e-9&&Math.abs(hR2.hB/hR.hB-0.25)<1e-9
    &&hR.rig.RA===5&&hR.rig.RB===10,
    JSON.stringify({qa:hR.QA,qb:hR.QB,ha:hR.hA,hb:hR.hB}));
  const hI=CE.solve('jouleHeatI',{current:0.6,t:60,on:true}),
        hI2=CE.solve('jouleHeatI',{current:0.3,t:60,on:true});
  ok('2.4 乙图外并 5 Ω 分流：I₁=2I₂ ⇒ Q₁=4Q₂；换干路电流再跑一组仍是 4 倍关系',
    Math.abs(hI.I1-0.6)<1e-9&&Math.abs(hI.I2-0.3)<1e-9
    &&Math.abs(hI.Q1/hI.Q2-4)<1e-9&&Math.abs(hI.h1/hI.h2-4)<1e-9
    &&Math.abs(hI.Q1-108)<1e-6&&Math.abs(hI.Q2-27)<1e-6
    &&Math.abs(hI2.Q1/hI2.Q2-4)<1e-9&&Math.abs(hI.Q1/hI2.Q1-4)<1e-9,
    JSON.stringify({i1:hI.I1,i2:hI.I2,q1:hI.Q1,q2:hI.Q2}));
  ok('2.5 四套静止帧各一份 rig、motion:null，参数净化不把越界值漏进帧',
    KEYS.every(k=>{const F=CE.solve(k,{});return F.motion===null&&F.rig&&F.rig.canRun===false
      &&typeof F.stepName==='string'&&typeof F.ruleText==='string'})
    &&CE.solve('meterDiscCompare',{appliance:'nope',t:-9}).appliance==='led'
    &&CE.solve('bulbVoltageBrightness',{U:999}).U===40
    &&CE.solve('jouleHeatR',{current:9}).current===0.6
    &&CE.solve('jouleHeatI',{current:9}).current===0.3);
  ok('2.6 结论闸门不印答案，但要求真的做过对照',
    KEYS.every(k=>!CE.F125_READY[k]([]))
    &&CE.F125_READY.meterDiscCompare([{appliance:'led',t:30},{appliance:'dryer',t:30}])
    &&!CE.F125_READY.meterDiscCompare([{appliance:'led',t:30},{appliance:'led',t:30}])
    &&CE.F125_READY.bulbVoltageBrightness([{U:24},{U:36},{U:40}])
    &&!CE.F125_READY.bulbVoltageBrightness([{U:24},{U:36}])
    &&CE.F125_READY.jouleHeatR([{I:0.3},{I:0.6}])
    &&CE.F125_READY.jouleHeatI([{I:0.3},{I:0.6}]));
  ok('2.7 模型边界在内核／画面／目录三处都写明「课堂示意量、不是教材给的实测数据」',
    /课堂示意量/.test(CE.F125_DEMO)&&/不是教材给的实测数据/.test(CE.F125_DEMO)
    &&/模型边界/.test(CE.F125_DEMO)&&/F125_DEMO/.test(host)
    &&/课堂示意量/.test(toc)&&/不是教材给的实测数据/.test(ele+eng));

  /* ==================== 三、目录归位与深链 ==================== */
  const b=await chromium.launch();const p=await b.newPage({viewport:{width:1440,height:1050}});
  p.on('pageerror',()=>pageErrs++);
  await p.goto(f('初中物理实验室.html'));await p.waitForTimeout(320);
  const T=await p.evaluate(()=>({n:Object.keys(E).length,badge:document.querySelector('#entryBadge').textContent,
    stats:document.querySelector('#stats').textContent.replace(/\s+/g,' ').trim(),
    ch18:C.find(c=>c.no==='第十八章').s.map(s=>({no:s.no,e:s.e,gap:s.gap})),
    d:['meterDiscCompare','bulbVoltageBrightness','jouleHeatR','jouleHeatI'].map(k=>E[k]&&E[k].d)}));
  ok('3.1 目录四条灰卡归位：125 个已做、待补演示 23→19→0，18.1/18.2/18.4 gap 清空',
    T.n===125&&/125 个实验/.test(T.badge)&&/课本演示还没做 0 条/.test(T.stats)
    &&T.d.every((d,i)=>d===KEYS[i])
    &&T.ch18[0].e[0]==='meterDiscCompare'&&T.ch18[0].gap.length===0
    &&T.ch18[1].e.indexOf('bulbVoltageBrightness')>=0&&T.ch18[1].gap.length===0
    &&T.ch18[3].e.join(',')==='jouleHeatR,jouleHeatI'&&T.ch18[3].gap.length===0,
    JSON.stringify(T.stats));
  for(const k of KEYS){
    await p.goto(f('初中物理实验室.html'));await p.waitForTimeout(180);
    await p.evaluate(k=>showExp(k,'第十八章','18.4　焦耳定律'),k);await p.waitForTimeout(260);
    const src=await p.evaluate(()=>document.querySelector('#expFrame')?.getAttribute('src')||'');
    ok('3.2 目录点 '+k+' 卡直落电路课件课本实验页',src==='串并联电路-实验台.html?exp='+k,src);
  }
  /* ==================== 四、四课首屏与画面内交互 ==================== */
  for(const k of KEYS){
    await go(p,k);const s=await snap(p);
    ok('4.1 '+k+' 深链：落课本实验页、画面对应装置、0 控件下拉、4 步教材步骤条、先猜想、教材依据与规律同源、顶部 0 页签',
      s.view==='view-textbook'&&s.exp===k&&s.active&&s.rig===k
      &&s.ctls===0&&s.steps===4&&s.hits.length>=3&&s.tabs===0
      &&s.tb.length>100&&s.rule.indexOf('规律（教材）')===0
      &&/① 先猜/.test(s.guess)&&s.demo.indexOf('模型边界')>=0,
      JSON.stringify({view:s.view,rig:s.rig,ctls:s.ctls,steps:s.steps,tabs:s.tabs,tb:s.tb.length}));
    ok('4.2 '+k+' 画面里有状态徽标、实时读数、对照柱、式子与免责说明（参考作品的 LIVE 体验）',
      s.badge.length>6&&s.ro.length>30&&s.bars.length>=2
      &&(await p.locator('#tbBoard [data-e125-equation]').count())===1
      &&(await p.locator('#tbBoard [data-e94-demo]').count())===1
      &&s.status.length>20,JSON.stringify({badge:s.badge,bars:s.bars}));
  }
  await go(p,'meterDiscCompare');
  await hit(p,'appliance:dryer');let s=await snap(p);
  ok('4.3 点画面里的电吹风换负载：state.p、徽标、读数、教材步骤一起换，不留上一组计时',
    s.p.appliance==='dryer'&&s.p.t===0&&s.p.step==='dryer'
    &&/500 W 电吹风/.test(s.badge)&&/500 W 电吹风/.test(s.ro),JSON.stringify(s.p));
  await hit(p,'switch');await p.waitForTimeout(650);s=await snap(p);
  ok('4.4 点画面底部开关手动通电真计时：铝盘红色标记角、转数、电能随时钟一起动',
    s.p.on&&s.p.t>0&&/通电计时中/.test(s.badge)
    &&Number(await p.locator('#tbBoard [data-e125-meter]').getAttribute('data-e125-meter-angle'))>0
    &&/消耗电能/.test(s.ro),JSON.stringify({t:s.p.t,badge:s.badge}));
  await hit(p,'switch');s=await snap(p);
  ok('4.5 再点开关断电：计时停住、徽标与状态栏同步',!s.p.on&&/未通电/.test(s.badge)&&/开关断开/.test(s.status));
  await go(p,'bulbVoltageBrightness');
  await hit(p,'volt:36');s=await snap(p);
  ok('4.6 点画面上的 36 V 电源档位：U、I、P 与「正常发光」同源，额定功率正好 25 W',
    s.p.U===36&&s.p.on&&/36 V · 正常发光/.test(s.badge)
    &&/25\.00/.test(s.ro)&&/0\.694/.test(s.ro)&&s.p.step==='rated',
    JSON.stringify({badge:s.badge,ro:s.ro.slice(0,80)}));
  /* 审核修正：画面里的式子不能拿「四舍五入后的 I」去乘、却贴「未四舍五入的 P」，
   * 否则学生按画面算一遍会得出 24×0.534=12.82 而读数写 12.81。三档逐格同源。 */
  let eqBad=[];
  for(const U of [24,36,40]){
    await hit(p,'volt:'+U);const q=await snap(p);
    const eq=await p.locator('#tbBoard [data-e125-equation]').textContent();
    const F=CE.solve('bulbVoltageBrightness',q.p);
    if(!/P = UI = \d+\.\d\d W（示意量；U = \d+ V，I ≈ 0\.\d{3} A）/.test(eq)
      ||eq.indexOf(F.P.toFixed(2))<0||q.ro.indexOf(F.P.toFixed(2))<0
      ||q.status.indexOf(F.P.toFixed(2))<0)eqBad.push(U+':'+eq+' / '+q.ro.slice(0,60));
  }
  ok('4.6-b 审核修正：三档电压的式子／读数／状态栏写同一个 P，不再出现对不上的假乘法',
    eqBad.length===0,eqBad.join(' | '));
  await go(p,'jouleHeatR');
  await hit(p,'current:0.3');s=await snap(p);
  ok('4.7 点画面上的电流档换组恢复相同初温：t 归零、开关断开、Δh 归零',
    s.p.current===0.3&&s.p.t===0&&!s.p.on&&/0\.30 A/.test(s.badge)&&/0\.00/.test(s.ro));
  await go(p,'jouleHeatI');
  await p.keyboard.press('Enter');s=await snap(p);
  ok('4.8 回车断合电路（参考作品的键盘交互）与乙图 I₁=2I₂ 读数同源',
    s.p.on&&/0\.30 \/ 0\.15/.test(s.ro)&&/通电加热中/.test(s.badge));
  await p.click('#tbSteps [data-tb94-step="check"]');s=await snap(p);
  ok('4.9 点教材步骤条仍带出这一步的条件，不留「停不下来的计时器」',
    s.p.step==='check'&&!s.p.on&&s.p.t===0);
  ok('4.10 自动对照／时钟倍率／复位三件工具都在画面下方工具条，不另起控件区',
    /自动对照/.test(s.motion)&&/10×/.test(s.motion)&&/复位/.test(s.motion)
    &&(await p.locator('#i125Auto').count())===1&&(await p.locator('#i125Reset').count())===1);
  await p.click('#tbMotion [data-i125="scale"][data-i125-scale="1"]');s=await snap(p);
  ok('4.11 点 1× 时钟倍率只改演示等待，不改 Q=I²Rt 的读数',s.p.timeScale===1);
  await p.click('#i125Reset');s=await snap(p);
  ok('4.12 复位归零计时与开关，记录表（做中学）不误清',s.p.t===0&&!s.p.on&&s.rec===0);
  /* 审核修正（2 倍放大复核抓到）：原来「课堂提示」压在「模型边界」上 6233 px²，
   * 开关标签与操作提示三处相压。用 getBBox 逐对扫描，四课都要 0 相压。 */
  const ovBad=[];
  for(const k of KEYS){
    await go(p,k);
    const ov=await p.evaluate(()=>{
      const boxes=[...document.querySelectorAll('#tbBoard text')].map(n=>{
        let b;try{b=n.getBBox()}catch(e){return null}
        return {t:(n.textContent||'').slice(0,24),x:b.x,y:b.y,w:b.width,h:b.height}
      }).filter(Boolean);
      const out=[];
      for(let i=0;i<boxes.length;i++)for(let j=i+1;j<boxes.length;j++){
        const a=boxes[i],c=boxes[j],
          w=Math.min(a.x+a.w,c.x+c.w)-Math.max(a.x,c.x),
          h=Math.min(a.y+a.h,c.y+c.h)-Math.max(a.y,c.y);
        if(w>3&&h>3)out.push(a.t+' × '+c.t);
      }
      return out;
    });
    if(ov.length)ovBad.push(k+':'+ov.slice(0,3).join(','));
  }
  ok('4.13 审核修正：四课画面文字 0 相压，课堂提示／模型边界／开关标签各占一行',
    ovBad.length===0,ovBad.join(' | '));

  /* ==================== 五、自动对照、记录与结论闸门 ==================== */
  await go(p,'meterDiscCompare');
  await p.click('#i125Auto');await p.waitForTimeout(7200);s=await snap(p);
  ok('5.1 电能表自动对照各通电 30 s：两组相同时间真记录，对照柱从记录表长出来且电吹风明显更长',
    s.rec===2&&!s.p.on&&s.p.t===30
    &&s.bars.some(x=>/^dryer:100/.test(x))&&s.bars.some(x=>/^led:[0-9]/.test(x)),
    JSON.stringify({rec:s.rec,bars:s.bars,t:s.p.t}));
  const ready1=await p.evaluate(()=>window.__TB94__.stepRecordReady('meterDiscCompare',state.records));
  ok('5.2 自动对照跑完，做中学第 ③ 步结论闸门按教材要求放行',ready1===true);
  await go(p,'bulbVoltageBrightness');
  for(const U of [24,36,40]){await hit(p,'volt:'+U);await p.click('#stepTab2'); await p.waitForTimeout(120); await p.click('#tbRecBtnTextbook');await p.waitForTimeout(70)}
  s=await snap(p);
  const ready3=await p.evaluate(()=>window.__TB94__.stepRecordReady('bulbVoltageBrightness',state.records));
  ok('5.3 三档电压各记一组：记录表 3 行、三条实际功率柱同源、结论闸门要求三档齐',
    s.rec===3&&s.bars.length===3&&s.bars.some(x=>/^40:100/.test(x))&&ready3,
    JSON.stringify({rec:s.rec,bars:s.bars,ready:ready3}));
  await go(p,'jouleHeatI');
  await p.click('#i125Auto');await p.waitForTimeout(13500);s=await snap(p);
  const readyI=await p.evaluate(()=>window.__TB94__.stepRecordReady('jouleHeatI',state.records));
  ok('5.4 焦耳乙图自动对照各 60 s：两组干路电流真记录，第二次恢复相同初温，Q₁=4Q₂ 落在读数里',
    s.rec===2&&s.p.t===60&&!s.p.on&&readyI&&/Q₁ \/ Q₂/.test(s.ro),
    JSON.stringify({rec:s.rec,t:s.p.t,ready:readyI,ro:s.ro.slice(0,100)}));
  ok('5.5 记录表列与参考作品同形（用电器/t/转数/电能；U/I/P/发光；I/t/Δh；I/t/Q/Δh），但数据按教材装置给',
    /\{t:'转数 \/ r'/.test(host)&&/\{t:'发光情况'/.test(host)
    &&/\{t:'ΔhA \/ 格'/.test(host)&&/\{t:'Q左 \/ J'/.test(host));
  /* 反例：无效参数与别的实验不受影响 */
  await go(p,'meterDiscCompare','?exp=notAKey');
  const fallback=await snap(p);
  ok('5.6 反例：无效 ?exp= 回退默认实验，125 交互不越界触发',
    fallback.exp==='chargeInteraction'&&fallback.rig===undefined&&fallback.ctls>0);
  await go(p,'batteryCompare');const other=await snap(p);
  ok('5.7 反例：原有第十六章课本实验仍有自己的控件与步骤，未被 125 块改写',
    other.exp==='batteryCompare'&&other.ctls===2&&other.steps>=2
    &&other.rig===undefined&&!/自动对照/.test(other.motion));
  ok('5.8 全轮页面错误 0',pageErrs===0,'pageErrs='+pageErrs);
  await b.close();
  console.log('\n=== 125专项 PASS '+pass+' / FAIL '+fail+' ===');
  process.exit(fail?1:0);
})();
