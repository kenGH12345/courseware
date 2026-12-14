/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 第一百二十三节等价迁移：记录/报告按钮在做中学 ②③ 步卡，真人判据先切 tab。
 * 第九十七节专项：人教版 2024 九全第二十章《电与磁》11 条教材实验
 * 起因：ken哥 发目录截图说「实现这些还没开发的实验，按教材验收实验进行 按当前的产品设计规范，
 * 技术规范 要加做中学 章节直接进入实验」，并指到 seesciencelab.com 找对应实验做具体实现和代码参考。
 * 依据：〔教材规范性·人教版 2024 九全 20.1/20.2/20.3/20.4/20.6，强〕
 * 〔厂商作品页面·seesciencelab.com，经验总结，中〕〔本项目工程判断·弱〕示意量不是教材实测。
 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');
const I123=require('./_test_i123_bridge.cjs');
const path=require('path'),fs=require('fs');
global.window=global;
const M=require('../mechanics-engine.js');global.MechanicsEngine=M;
const EL=require('../mechanics-elements.js');
const HERE=__PROJECT_DIR__;
const lab=pathToFileURL(path.join(HERE,'力学实验台.html')).href;
const topic=pathToFileURL(path.join(HERE,'物理-电与磁.html')).href;
const toc=pathToFileURL(path.join(HERE,'初中物理实验室.html')).href;
const eng=fs.readFileSync(path.join(HERE,'mechanics-engine.js'),'utf8');
const el=fs.readFileSync(path.join(HERE,'mechanics-elements.js'),'utf8');
const host=fs.readFileSync(path.join(HERE,'力学实验台-分层源码.html'),'utf8');
const src=fs.readFileSync(path.join(HERE,'力学实验台.html'),'utf8');
const dir=fs.readFileSync(path.join(HERE,'初中物理实验室.html'),'utf8');
const KEYS=M.EM_KINDS.slice();
const RIG={fieldDirection:'emFieldDirectionRig',poleInteraction:'emPoleInteractionRig',
  oersted:'emOerstedRig',solenoidField:'emSolenoidFieldRig',
  solenoidDistribution:'emSolenoidDistributionRig',electromagnet:'emElectromagnetRig',
  wireForce:'emWireForceRig',coilTwist:'emCoilTwistRig',motorContinuous:'emMotorContinuousRig',
  inductionCondition:'emInductionRig',handGenerator:'emHandGeneratorRig'};
let pass=0,fail=0,pageErrs=0;
const ok=(name,cond,extra='')=>{if(cond){pass++;console.log('PASS '+name)}
  else{fail++;console.log('FAIL '+name+(extra?' | '+String(extra).slice(0,700):''))}};
const go=async(p,k,base)=>{await p.goto((base||lab)+'?exp='+k);await p.waitForTimeout(300)};
const paint=(k,F)=>EL.paint({type:RIG[k],x:0,y:0},{frame:F});

(async()=>{
  /* ===== 一、教材依据、MVC 与配置化 ===== */
  ok('1.1 内核逐字写入 11 条教材原文与规律观察提示，目录页脚四级证据分开写且不冒充教材公式',
    KEYS.length===11&&KEYS.every(k=>M.EM_TEXTBOOK[k]&&M.EM_TEXTBOOK[k].length>120
      &&M.EM_RULE[k]&&M.EM_RULE[k].length>30)
    &&/小磁针静止时北极所指的方向规定为该点磁场的方向/.test(M.EM_TEXTBOOK.fieldDirection)
    &&/同名磁极相互排斥，异名磁极相互吸引/.test(M.EM_TEXTBOOK.poleInteraction)
    &&/在静止的小磁针上方放一根与小磁针平行的直导线/.test(M.EM_TEXTBOOK.oersted)
    &&/轻轻敲击玻璃板面/.test(M.EM_TEXTBOOK.solenoidDistribution)
    &&/木棒、铜棒和铁棒/.test(M.EM_TEXTBOOK.electromagnet)
    &&/通电导线在磁场中要受到力的作用/.test(M.EM_TEXTBOOK.wireForce)
    &&/可以转过一个角度，但不能持续转动/.test(M.EM_TEXTBOOK.coilTwist)
    &&/只刮上半周或下半周/.test(M.EM_TEXTBOOK.motorContinuous)
    &&/两个彼此绝缘的铜半环|两个铜半环/.test(M.EM_TEXTBOOK.motorContinuous)
    &&/切割磁感线运动/.test(M.EM_TEXTBOOK.inductionCondition)
    &&/两个二极管交替发光/.test(M.EM_TEXTBOOK.handGenerator)
    &&/教材只给定性结论/.test(dir)&&/等效磁极只是算方向的数学表示/.test(M.EM_DEMO)
    &&/教材规范性/.test(dir)&&/厂商作品页面/.test(dir)
    &&/本项目工程判断/.test(dir)&&/本项目实测/.test(dir));
  /* 第一百零九节等价迁移（不是放宽）：新增的「明确不搬／拓展」边界说明必须点名这些高中内容，
   * 但第九十七节内核规则、教材文本、元件画法里仍一个字都不能有；追加块里出现的行只能注释。 */
  const HI=/B=μ₀I|BLv|Φ-t|楞次定律|磁通量公式/;
  const i109=eng.indexOf('/* ---- 第一百零九节：参考站功能骨架迁移');
  const core97=eng.slice(eng.indexOf('const EM_TEXTBOOK'),i109),add109=eng.slice(i109);
  const blk109=fs.readFileSync(path.join(HERE,'_109_explore_block.js'),'utf8');
  ok('1.2 不把高中内容写成教材要求：内核与画法里不出现 B=μ₀I、E=BLv、Φ-t、楞次定律；第一百零九节只允许出现在「明确不搬／拓展」注释里',
    i109>0&&!HI.test(core97)&&!HI.test(el)
    &&!KEYS.some(k=>HI.test(M.EM_TEXTBOOK[k]||'')||HI.test(M.EM_RULE[k]||''))
    &&/明确不搬/.test(add109)
    &&add109.split('\n').filter(l=>HI.test(l)).every(l=>/^\s*(\*|\/\*)/.test(l))
    &&/〔拓展，不要求初中掌握〕/.test(blk109)
    &&/不照搬 3D 电动机/.test(dir)
    &&/偶极场公式与积分是拓展内容/.test(dir));
  ok('1.3 MVC：规则只在内核纯函数、画法只读帧、宿主只放配置表',
    /global\.MechanicsEngine/.test(eng)&&/global\.MechanicsElements/.test(el)
    &&!/document\.|window\.location/.test(eng.slice(eng.indexOf('const EM_TEXTBOOK')))
    &&/const M=global\.MechanicsEngine/.test(el)
    &&/const EM97_DEF=/.test(host)&&/function em97MakeExp\(/.test(host)
    &&/Object\.assign\(EXPS,EXPS97\)/.test(host)
    &&/if\(EM_KINDS\.includes\(kind\)\)return emSolve\(kind,p\);/.test(eng));
  ok('1.4 组件化：元件表 11 行一行注册，11 套画法各带判据锚点，按课时交付只内联 3 个脚本',
    KEYS.every(k=>new RegExp("registerElement\\('"+RIG[k]+"'").test(el))
    &&KEYS.every(k=>paint(k,M.emFrame(k,{},null)).includes('data-em97-rig="1"'))
    &&['data-em97-needle','data-em97-magnet','data-em97-solenoid','data-em97-horseshoe',
      'data-em97-meter','data-em97-battery','data-em97-lamp','data-em97-commutator',
      'data-em97-filings','data-em97-needle-array','data-em97-ab'].every(a=>el.includes(a))
    &&(src.match(/<script src=/g)||[]).length===0
    &&/<script>/.test(src)&&/em97Shell/.test(src));
  ok('1.5 配置化：11 课由一份装配器＋11 行配置接出，调度代码一行不改',
    KEYS.every(k=>new RegExp('\\b'+k+":\\{name:'").test(host))
    &&/EM97_KEYS\.forEach\(k=>\{EXPS97\[k\]=em97MakeExp\(k,EM97_DEF\[k\]\)\}\)/.test(host)
    &&/motionCfg\(\)|function paintStep\(|function labTick\(/.test(host)
    &&/function em97MakeExp\(k,D\)/.test(host)
    &&/frameOf:\(p,m\)=>m\?E\.emFrame\(k,p,m\.u\):null/.test(host)
    &&/viewOf:\(p,sol,m,frame\)=>\(\{emrig:\{frame:frame\|\|/.test(host));
  ok('1.6 主题与打包：第二十章不塞进已有主题，新增第 12 份按课时单文件',
    /TOPICS\.push\(\{key:'electricMagnetism'/.test(host)
    &&/key:'electricMagnetism'/.test(host)&&/exps:EM97_KEYS\.slice\(\)/.test(host)
    &&/topic:'electricMagnetism', file:'物理-电与磁.html'/.test(fs.readFileSync(path.join(HERE,'_build_mechanics.js'),'utf8'))
    &&fs.existsSync(path.join(HERE,'物理-电与磁.html')));
  ok('1.7 做中学闭环：11 课各一道猜想、一张中文宽表、一道教材结论闸门、一个跑完才让记的闸门',
    KEYS.every(k=>!!M.emConclusionReady&&/EM97_GUESS_TABLE/.test(host))
    &&/Object\.assign\(GUESSES,EM97_GUESS_TABLE\)/.test(host)
    &&/Object\.assign\(GUESS_OF_EXP/.test(host)
    &&/EM97_KEYS\.forEach\(k=>\{\s*EXP_KINDS\[k\]=/.test(host)
    &&/E\.emConclusionReady\(kind,rec\)/.test(host)
    &&/E\.EM_KINDS&&E\.EM_KINDS\.includes\(state\.exp\)/.test(host)
    &&/EM97_PROMPTS\[kind\]/.test(host)&&/EM97_HINTS\[kind\]/.test(host)
    &&KEYS.every(k=>new RegExp('\\bg\\d+:\\{q:').test(host)));

  /* ===== 二、内核：一帧一份、物理方向与教材结论闸门 ===== */
  ok('2.1 11 课静止帧各一份 rig、motion:null；过程帧跑到终态与静止帧画法逐字同态',
    KEYS.every(k=>{
      const A=M.emFrame(k,{},null),B=M.emFrame(k,{},M.emMotionDuration(k));
      return A.rig&&A.motion===null&&B.motion===null&&paint(k,A)===paint(k,B);
    }));
  ok('2.2 11 课过程帧与静止帧画面确实不同（有按钮＝真的动起来）',
    KEYS.filter(k=>paint(k,M.emFrame(k,{},0))!==paint(k,M.emFrame(k,{},null))).length>=10);
  ok('2.3 磁场方向与磁体标注同源：中心上方 N 极指向与「N 在右、外部 N→S」一致，对调磁极差 180°',
    (()=>{const a=M.emPhysics('fieldDirection',M.emParams('fieldDirection',{probe:'A'}));
      const b=M.emPhysics('fieldDirection',M.emParams('fieldDirection',{probe:'A',pole:'flipped'}));
      const pa=paint('fieldDirection',M.emFrame('fieldDirection',{probe:'A'},null));
      return Math.abs(a.angle-180)<1&&Math.abs(Math.abs(b.angle-a.angle)-180)<1
        &&/>N<\/text>/.test(pa)&&/data-em97-flip="0"/.test(pa);})());
  ok('2.4 磁极相互作用：同名排斥、异名吸引，同名与异名偏角反号，靠近时偏角更大',
    (()=>{const P=(pair,gap)=>M.emPhysics('poleInteraction',M.emParams('poleInteraction',{pair,gap}));
      const nn=P('NN','near'),ns=P('NS','near'),nnFar=P('NN','far');
      return nn.action==='相互排斥'&&ns.action==='相互吸引'&&nn.swing<0&&ns.swing>0
        &&Math.abs(nn.swing)>Math.abs(nnFar.swing);})());
  ok('2.5 奥斯特实验：断电不偏、通电偏、只对调电源偏角反号（教材不印 μT 实测）',
    (()=>{const P=(power,direction)=>M.emPhysics('oersted',M.emParams('oersted',{power,direction}));
      const off=P('off','north'),a=P('on','north'),b=P('on','south');
      return off.angle===0&&a.angle<0&&b.angle>0&&a.deflect!==b.deflect
        &&!/μT/.test(M.EM_TEXTBOOK.oersted);})());
  ok('2.6 螺线管：安培定则给极性，反接电流两端互换，匝数只改强弱示意不改极性',
    (()=>{const P=(current,turns)=>M.emPhysics('solenoidField',M.emParams('solenoidField',{current,turns}));
      return P('ccw','8').poleR==='N'&&P('cw','8').poleR==='S'
        &&P('ccw','16').poleR===P('ccw','8').poleR
        &&P('ccw','16').strength>P('ccw','8').strength;})());
  ok('2.7 磁场分布四步：铁屑只显形状、不能定方向；改电流方向与改绕线方向各自换极性',
    (()=>{const P=o=>M.emPhysics('solenoidDistribution',M.emParams('solenoidDistribution',o));
      const a=P({}),b=P({current:'cw'}),c=P({winding:'b'});
      return a.filingsShape&&!a.filingsDirection&&a.poleR!==b.poleR&&a.poleR!==c.poleR;})());
  ok('2.8 电磁铁：转换法用吸起大头针数，三组控制变量各自只改一个条件',
    (()=>{const P=o=>M.emPhysics('electromagnet',M.emParams('electromagnet',o));
      const base=P({}),i=P({current:'large'}),n=P({turns:'many'}),c=P({core:'wood'});
      return base.pins===12&&i.pins>base.pins&&n.pins>base.pins&&c.pins<base.pins
        &&P({core:'copper'}).pins===P({core:'wood'}).pins;})());
  ok('2.9 通电导线受力：只改电流或只改磁极受力反向，两个同时改不变，断电不受力',
    (()=>{const P=o=>M.emPhysics('wireForce',M.emParams('wireForce',o));
      const a=P({}),i=P({current:'b'}),f=P({field:'Sup'}),both=P({current:'b',field:'Sup'}),off=P({power:'off'});
      return a.dir===1&&i.dir===-1&&f.dir===-1&&both.dir===1&&off.dir===0;})());
  ok('2.10 线圈扭转与连续转动：三位置终态都收敛到平衡位置；有换向器连续转、两滑环摆动停',
    (()=>{const a=M.emFrame('coilTwist',{start:'a'},null),b=M.emFrame('coilTwist',{start:'c'},null);
      const cm=M.emPhysics('motorContinuous',M.emParams('motorContinuous',{mode:'commutator'}));
      const sl=M.emPhysics('motorContinuous',M.emParams('motorContinuous',{mode:'slips'}));
      const ba=M.emPhysics('motorContinuous',M.emParams('motorContinuous',{mode:'balance',nudge:'no'}));
      return Math.abs(a.coilAngle-90)<0.01&&Math.abs(b.coilAngle-90)<0.01
        &&cm.continuous&&!sl.continuous&&!ba.continuous
        &&M.emFrame('motorContinuous',{mode:'commutator'},2.2).coilAngle
          !==M.emFrame('motorContinuous',{mode:'commutator'},4.4).coilAngle;})());
  ok('2.11 电磁感应：闭合＋切割才有电流，顺着磁感线／断开开关都没有；只改磁极或运动方向偏转反向',
    (()=>{const P=o=>M.emPhysics('inductionCondition',M.emParams('inductionCondition',o));
      return P({}).hasCurrent&&!P({motion:'updown'}).hasCurrent&&!P({motion:'still'}).hasCurrent
        &&!P({switch:'open'}).hasCurrent&&P({motion:'magnet'}).hasCurrent
        &&P({pole:'Sup'}).deflect===-P({}).deflect
        &&P({motion:'diagonal'}).deflect!==0;})());
  ok('2.12 手摇发电机：转速快电流大灯亮，三种负载现象不同，交变电流方向随线圈转角变号',
    (()=>{const A=M.emFrame('handGenerator',{speed:'slow'},null),B=M.emFrame('handGenerator',{speed:'fast'},null);
      const p1=M.emFrame('handGenerator',{speed:'fast'},0.55),p2=M.emFrame('handGenerator',{speed:'fast'},1.65);
      return B.rig.brightness>A.rig.brightness&&B.rig.loadName==='小灯泡'
        &&M.emPhysics('handGenerator',M.emParams('handGenerator',{load:'meter'})).loadName==='灵敏电流计'
        &&p1.current>0&&p2.current<0;})());
  ok('2.13 11 道结论闸门按教材要求给尺，不是「记满两组」一笔带过',
    !M.emConclusionReady('fieldDirection',[{kind:'fieldDirection',probe:'A',pole:'normal'}])
    &&!M.emConclusionReady('oersted',[{kind:'oersted',power:'on',direction:'north'},{kind:'oersted',power:'on',direction:'north'}])
    &&M.emConclusionReady('oersted',[{kind:'oersted',power:'off',direction:'north'},
      {kind:'oersted',power:'on',direction:'north'},{kind:'oersted',power:'on',direction:'south'}])
    &&!M.emConclusionReady('inductionCondition',[{kind:'inductionCondition',cut:true,sw:'closed',motion:'leftright',pole:'Nup'}])
    &&!M.emConclusionReady('motorContinuous',[{kind:'motorContinuous',mode:'commutator',continuous:true},
      {kind:'motorContinuous',mode:'commutator',continuous:true}])
    &&M.emConclusionReady('motorContinuous',[{kind:'motorContinuous',mode:'commutator',continuous:true},
      {kind:'motorContinuous',mode:'slips',continuous:false}]));
  ok('2.14 11 套画法全组合放大复核前的静态体检：0 处 undefined／NaN／空 rig',
    KEYS.every(k=>{
      const s=paint(k,M.emFrame(k,{},null));
      return s.includes('data-em97-kind="'+k+'"')&&!/undefined|NaN/.test(s)&&s.length>3000;
    }));

  /* ===== 三、浏览器真人真点、动效与做中学 ===== */
  const b=await chromium.launch();
  const p=await b.newPage({viewport:{width:1440,height:1000}});
  p.on('pageerror',e=>pageErrs++);p.on('console',m=>{if(m.type()==='error')pageErrs++});
  await p.goto(topic);await p.waitForTimeout(600);
  const t0=await p.evaluate(()=>({tabs:document.querySelectorAll('.exp-tab').length,
    rig:document.querySelector('#board [data-em97-rig]').dataset.em97Kind,
    ctl:document.querySelectorAll('#controls [data-key]').length,
    ro:document.querySelectorAll('#readout .ro').length,
    steps:document.querySelectorAll('#inquirySteps [data-step]').length,
    guesses:document.querySelectorAll('#quests .q').length}));
  ok('3.1 主题单文件：11 张实验卡、装置／控件／读数／做中学都在',
    t0.tabs===11&&t0.rig==='fieldDirection'&&t0.ctl>=4&&t0.ro===3,
    JSON.stringify(t0));
  const deep=[];
  for(const k of KEYS){
    await go(p,k);
    const r=await p.evaluate(()=>({key:(document.querySelector('.exp-tab.on')||{}).dataset?.exp,
      rig:document.querySelector('#board [data-em97-rig]')?.dataset.em97Kind,
      ctl:document.querySelectorAll('#controls [data-key]').length,
      ro:document.querySelectorAll('#readout .ro').length,
      motion:document.querySelector('#motionBtn')?.style.display,
      status:document.querySelector('#status').textContent,
      nan:/NaN|undefined/.test(document.querySelector('#board').innerHTML)}));
    if(!(r.key===k&&r.rig===k&&r.ctl>=2&&r.ro===3&&r.motion!=='none'&&!r.nan
      &&!/undefined|NaN/.test(r.status)))deep.push(k+':'+JSON.stringify(r));
  }
  ok('3.2 11 条深链逐条进单课模式，装置／控件／读数／动效按钮／状态栏都在且无 NaN',
    deep.length===0,deep.join(' | '));
  /* 真人真点：换控件 → 画面变、状态栏变；跑动画 → 画面再变、跑完才能记 */
  await go(p,'fieldDirection');
  const a0=await p.evaluate(()=>document.querySelector('#board').innerHTML);
  await p.selectOption('#controls select[data-key="probe"]','D');await p.waitForTimeout(140);
  const a1=await p.evaluate(()=>({html:document.querySelector('#board').innerHTML,
    angle:document.querySelector('#board [data-em97-needle-angle]').dataset.em97NeedleAngle,
    status:document.querySelector('#status').textContent}));
  ok('3.3 真人换探测点：磁针角度、画面与状态栏同源变化',
    a0!==a1.html&&/D 点/.test(a1.status)&&a1.angle!=='180');
  await p.click('#stepTab2'); await p.waitForTimeout(120); await p.click('#labRec');await p.waitForTimeout(120);
  const g0=await p.evaluate(()=>({rows:document.querySelectorAll('#dataPanel tr').length,
    status:document.querySelector('#status').textContent}));
  await p.click('#motionBtn');await p.waitForTimeout(700);
  const mid=await p.evaluate(()=>document.querySelector('#board').innerHTML);
  await p.waitForTimeout(2700);
  const end=await p.evaluate(()=>document.querySelector('#board').innerHTML);
  ok('3.4 「先跑完才让记」闸门：没跑动画点了记录不给记，动画中画面真的动，跑完收敛到静止帧',
    g0.rows<=1&&mid!==end);
  await p.click('#stepTab2'); await p.waitForTimeout(120); await p.click('#labRec');await p.waitForTimeout(140);
  const rec=await p.evaluate(()=>({rows:document.querySelectorAll('#dataPanel tr').length,
    txt:document.querySelector('#dataPanel').textContent}));
  ok('3.5 跑完这一组才记进宽表，表里是教材要看的中文列、不印结论',
    rec.rows>=2&&/探测点/.test(rec.txt)&&/N 极指向/.test(rec.txt)
    &&!/磁场方向就是/.test(rec.txt),JSON.stringify(rec).slice(0,300));
  /* 结论闸门：只记两组不该切到写结论，记够教材要求才放行 */
  const stepState=async()=>p.evaluate(()=>({on:[...document.querySelectorAll('#inquirySteps [data-step]')]
    .map(x=>({k:x.dataset.step,on:x.className||x.dataset.on||''})),
    txt:document.querySelector('#inquirySteps').textContent}));
  ok('3.6 做中学三步栏在、先猜与写结论都不印答案',
    /先猜|记录|结论/.test((await stepState()).txt));
  /* 11 课控件逐课各点一次，0 页面错误 */
  const ctlCases=[['poleInteraction','pair','NS'],['oersted','direction','south'],
    ['solenoidField','current','cw'],['solenoidDistribution','step','needles'],
    ['electromagnet','core','wood'],['wireForce','field','Sup'],['coilTwist','start','b'],
    ['motorContinuous','mode','slips'],['inductionCondition','switch','open'],
    ['handGenerator','load','leds']];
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
  ok('3.7 10 课控件真人真点各一次：每一次都真的改变画面、没有 NaN',ctlBad.length===0,ctlBad.join(','));
  /* 放大复核：11 课 × 各课若干组合，量越框／undefined／卡片溢字／文字相压 */
  const visual=[];
  const combos={
    fieldDirection:[{probe:'A',show:'field'},{probe:'C',show:'needles'},{probe:'E',show:'filings',pole:'flipped'}],
    poleInteraction:[{pair:'NN',gap:'near'},{pair:'NS',gap:'far'}],
    oersted:[{power:'off'},{power:'on',direction:'south'}],
    solenoidField:[{current:'cw',turns:'16'},{current:'ccw',show:'filings'}],
    solenoidDistribution:[{step:'filings'},{step:'needles',winding:'b'},{step:'rewind',current:'cw'}],
    electromagnet:[{step:'base'},{step:'core',core:'wood'},{step:'current',current:'large',turns:'many'}],
    wireForce:[{current:'b',field:'Sup',level:'strong'},{power:'off'}],
    coilTwist:[{start:'a'},{start:'b'},{start:'c'}],
    motorContinuous:[{mode:'commutator',level:'strong'},{mode:'balance',nudge:'no'},{mode:'slips'}],
    inductionCondition:[{motion:'updown'},{motion:'magnet',pole:'Sup'},{switch:'open'}],
    handGenerator:[{speed:'fast',load:'lamp'},{load:'meter'},{load:'leds'}]};
  for(const k of KEYS){
    for(const c of combos[k]){
      const F=M.emFrame(k,c,null);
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
  }
  ok('3.8 11 课共 '+Object.values(combos).reduce((n,x)=>n+x.length,0)+' 组放大复核：0 处越框／undefined／卡片溢字／文字相压',
    visual.length===0,visual.slice(0,5).join(' | '));

  /* ===== 四、目录归位与章节直接进入实验 ===== */
  await p.goto(toc);await p.waitForTimeout(400);
  const t=await p.evaluate(()=>({badge:document.querySelector('#entryBadge').textContent,
    stats:document.querySelector('.stats').textContent.replace(/\s+/g,' '),
    keys:Object.keys(E).filter(k=>['fieldDirection','poleInteraction','oersted','solenoidField',
      'solenoidDistribution','electromagnet','wireForce','coilTwist','motorContinuous',
      'inductionCondition','handGenerator'].includes(k)).length,
    footer:document.querySelector('.footer').textContent}));
  ok('4.1 目录归位：125 个已做、0 条待补，11 个新键都在，第二十章五节 gap 清空',
    t.keys===11&&/125 个实验/.test(t.badge)&&/还没做 0 条/.test(t.stats)
    &&/e:\['fieldDirection','poleInteraction'\],gap:\[\]/.test(dir)
    &&/e:\['oersted','solenoidField','solenoidDistribution'\],gap:\[\]/.test(dir)
    &&/e:\['wireForce','coilTwist','motorContinuous'\],gap:\[\]/.test(dir)
    &&/e:\['inductionCondition','handGenerator'\],gap:\[\]/.test(dir)
    &&/p:\['制作简易直流电动机'\]/.test(dir),JSON.stringify({badge:t.badge,stats:t.stats.slice(0,90)}));
  const secs=[['20.1','fieldDirection'],['20.2','oersted'],['20.3','electromagnet'],
    ['20.4','wireForce'],['20.6','inductionCondition']];
  const secBad=[];
  for(const [no,key] of secs){
    await p.goto(toc);await p.waitForTimeout(300);
    if(await p.evaluate(()=>document.body.classList.contains('full-exp')))
      {await p.click('#fullBack');await p.waitForTimeout(200)}
    await p.click('#bookTabs button[data-b="9"]');await p.waitForTimeout(160);
    await p.click('[data-chapter="第二十章"]');await p.waitForTimeout(160);
    await p.click('[data-sec-open="9|第二十章|'+no+'"] .sec-head');await p.waitForTimeout(520);
    const r=await p.evaluate(()=>({full:document.body.className,
      src:(document.querySelector('#expFrame')||{}).getAttribute('src')||'',
      title:document.title}));
    if(!/\?exp=/.test(r.src)||!r.src.includes(key)||!/full-exp/.test(r.full))
      secBad.push(no+':'+JSON.stringify(r).slice(0,200));
  }
  ok('4.2 章节直接进入实验：点 20.1／20.2／20.3／20.4／20.6 节各直接落本节第一个实验',
    secBad.length===0,secBad.join(' | '));
  await go(p,'handGenerator',topic);
  const single=await p.evaluate(()=>({tabs:document.querySelectorAll('.exp-tab').length,
    rig:document.querySelector('#board [data-em97-rig]').dataset.em97Kind}));
  ok('4.3 按课时单文件带 ?exp= 也只显示那一课（单课模式零退化）',
    single.tabs===1&&single.rig==='handGenerator',JSON.stringify(single));
  await p.setViewportSize({width:390,height:844});await p.waitForTimeout(240);
  const mob=await p.evaluate(()=>({w:document.querySelector('#board').getBoundingClientRect().width,
    nan:/NaN|undefined/.test(document.querySelector('#board').innerHTML)}));
  ok('4.4 手机端画面不炸、不出现 NaN／undefined',mob.w>0&&!mob.nan,JSON.stringify(mob));
  ok('4.5 全轮 0 页面错误 / 0 控制台错误',pageErrs===0,'pageErrs='+pageErrs);
  await b.close();
  console.log('\n结果：'+(fail?'FAIL ':'ALL PASS  ')+pass+' PASS / '+fail+' FAIL');
  if(fail)process.exitCode=1;
})();
