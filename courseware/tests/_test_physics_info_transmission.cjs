/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 第一百二十三节等价迁移：撤下拉／按钮归位后，判据读同一份 state.p 与画面锚点。
 * 第一百二十三节等价迁移：记录/报告按钮在做中学 ②③ 步卡，真人判据先切 tab。
 * 第一百节专项：人教版 2024 九全第二十一章《电磁波及其应用》四条教材实验
 * 起因：ken哥 截图 21.1／21.2／21.3 四张「还没做」灰卡，说「开发这四个实验，
 * 按教材验收实验进行 按当前的产品设计规范，技术规范 要加做中学 具体实现跟代码可以参考 seesciencelab.com」。
 * 依据：〔教材规范性·人教版 2024 九全 21.1/21.2/21.3 与配套课件教案，强〕
 * 〔厂商作品页面·seesciencelab.com 物理 69 个模型，经验总结，中：没有第二十一章初中对应页〕
 * 〔本项目工程判断·弱〕四条只给定性现象，档位与次数都是课堂示意量。
 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');
const I123=require('./_test_i123_bridge.cjs');
const path=require('path'),fs=require('fs');
global.window=global;
const M=require('../mechanics-engine.js');global.MechanicsEngine=M;
const EL=require('../mechanics-elements.js');
const HERE=__PROJECT_DIR__;
const lab=pathToFileURL(path.join(HERE,'力学实验台.html')).href;
const topic=pathToFileURL(path.join(HERE,'物理-电磁波与通信.html')).href;
const toc=pathToFileURL(path.join(HERE,'初中物理实验室.html')).href;
const eng=fs.readFileSync(path.join(HERE,'mechanics-engine.js'),'utf8');
const el=fs.readFileSync(path.join(HERE,'mechanics-elements.js'),'utf8');
const host=fs.readFileSync(path.join(HERE,'力学实验台-分层源码.html'),'utf8');
const src=fs.readFileSync(path.join(HERE,'物理-电磁波与通信.html'),'utf8');
const dir=fs.readFileSync(path.join(HERE,'初中物理实验室.html'),'utf8');
const build=fs.readFileSync(path.join(HERE,'_build_mechanics.js'),'utf8');
const KEYS=M.I100_KINDS.slice();
const RIG={emWaveGeneration:'i100GenerationRig',emWaveVacuum:'i100VacuumRig',
  emWaveTxRx:'i100TxRxRig',waterLightGuide:'i100WaterGuideRig'};
let pass=0,fail=0,pageErrs=0;
const ok=(name,cond,extra='')=>{if(cond){pass++;console.log('PASS '+name)}
  else{fail++;console.log('FAIL '+name+(extra?' | '+String(extra).slice(0,700):''))}};
const go=async(p,k,base)=>{await p.goto((base||lab)+'?exp='+k);await p.waitForTimeout(300)};
const paint=(k,F)=>EL.paint({type:RIG[k],x:0,y:0},{frame:F});
const P=(k,o)=>M.i100Physics(k,M.i100Params(k,o||{}));

(async()=>{
  /* ===== 一、教材依据、MVC、组件化、配置化 ===== */
  ok('1.1 内核逐字写入四条教材原文与观察提示，目录页脚四级证据分开写、不把示意量说成教材实测',
    KEYS.length===4&&KEYS.every(k=>M.I100_TEXTBOOK[k]&&M.I100_TEXTBOOK[k].length>150
      &&M.I100_RULE[k]&&M.I100_RULE[k].length>25)
    &&/调至没有电台的位置，将音量开大/.test(M.I100_TEXTBOOK.emWaveGeneration)
    &&/时断时续地接触/.test(M.I100_TEXTBOOK.emWaveGeneration)
    &&/迅速变化的电流时，其周围就会产生电磁波/.test(M.I100_TEXTBOOK.emWaveGeneration)
    &&/屏幕仍然闪烁/.test(M.I100_TEXTBOOK.emWaveVacuum)
    &&/转动发射器上的旋钮/.test(M.I100_TEXTBOOK.emWaveTxRx)
    &&/光随着弯弯的水流照到地面/.test(M.I100_TEXTBOOK.waterLightGuide)
    &&/内壁上多次反射后从另一端射出/.test(M.I100_TEXTBOOK.waterLightGuide)
    &&/不是教材给的实测数据|不给实测数据/.test(M.I100_DEMO)
    &&/教材规范性/.test(dir)&&/厂商作品页面/.test(dir)
    &&/本项目工程判断/.test(dir)&&/第一百节·本项目实测/.test(dir));
  ok('1.2 只用教材给的定性现象，不塞高中公式与厂商数值；参考站「无对应初中页」如实写明',
    /全是课堂示意量/.test(M.I100_DEMO)&&/不塞 v=λf/.test(M.I100_DEMO)
    &&/高中选必一|选择性必修/.test(dir)&&/没有第二十一章初中对应页/.test(dir)
    &&!/Math\.sin\(|n₁ sin θ₁|折射率取水/.test(eng.slice(eng.indexOf('const I100_TEXTBOOK'),eng.indexOf('function i100Solve')))
    &&/不塞 v=λf/.test(M.I100_DEMO)
    &&/机械波的形成|refraction|electromagnetic-induction/.test(dir));
  ok('1.3 MVC：规则只在内核纯函数、画法只读帧、宿主只放配置表',
    /global\.MechanicsEngine/.test(eng)&&/global\.MechanicsElements/.test(el)
    &&!/document\.|window\.location/.test(eng.slice(eng.indexOf('const I100_TEXTBOOK')))
    &&/const M=global\.MechanicsEngine/.test(el)
    &&/const I100_DEF=/.test(host)&&/function i100MakeExp\(/.test(host)
    &&/Object\.assign\(EXPS,EXPS100\)/.test(host)
    &&/if\(I100_KINDS\.includes\(kind\)\)return i100Solve\(kind,p\);/.test(eng));
  ok('1.4 组件化：元件表 4 行一行注册、器材 64→68，4 套画法各带判据锚点',
    Object.keys(EL.TYPES).length===69
    &&KEYS.every(k=>new RegExp("registerElement\\('"+RIG[k]+"'").test(el))
    &&KEYS.every(k=>paint(k,M.i100Frame(k,{},null)).includes('data-i100-rig="1"'))
    &&['data-i100-changing','data-i100-place','data-i100-band','data-i100-guide',
      'data-i100-waves','data-i100-screen','data-i100-screen-mode','data-i100-light-dot'].every(a=>el.includes(a))
    &&(src.match(/<script src=/g)||[]).length===0&&/i100Shell/.test(src));
  ok('1.5 配置化：4 课由一份装配器＋4 行配置接出，调度代码一行不改',
    KEYS.every(k=>new RegExp('\\b'+k+":\\{name:'").test(host))
    &&/I100_KEYS\.forEach\(k=>\{EXPS100\[k\]=i100MakeExp\(k,I100_DEF\[k\]\)\}\)/.test(host)
    &&/motionCfg\(\)|function paintStep\(|function labTick\(/.test(host)
    &&/frameOf:\(p,m\)=>m\?E\.i100Frame\(k,p,m\.u\):null/.test(host)
    &&/viewOf:\(p,sol,m,frame\)=>\(\{i100rig:\{frame:frame\|\|/.test(host));
  ok('1.6 新建 infoTransmission 主题与第 13 份按课时交付，总复习版 74 实验 / 69 器材',
    /TOPICS\.push\(\{key:'infoTransmission'/.test(host)
    &&/exps:I100_KEYS\.slice\(\)/.test(host)
    &&/topic:'infoTransmission', file:'物理-电磁波与通信.html'/.test(build)
    &&/全部 74 个实验、全部 69 种器材/.test(build)
    &&fs.existsSync(path.join(HERE,'物理-电磁波与通信.html'))
    &&(build.match(/\{topic:/g)||[]).length===13);
  ok('1.7 做中学闭环：4 课各一道猜想、一张教材中文宽表、一道结论闸门、跑完才让记、图表不串场',
    /Object\.assign\(GUESSES,I100_GUESS_TABLE\)/.test(host)
    &&/Object\.assign\(GUESS_OF_EXP,Object\.fromEntries\(I100_KEYS/.test(host)
    &&/I100_KEYS\.forEach\(k=>\{\s*EXP_KINDS\[k\]=/.test(host)
    &&/E\.i100ConclusionReady\(kind,rec\)/.test(host)
    &&/E\.I100_KINDS&&E\.I100_KINDS\.includes\(state\.exp\)/.test(host)
    &&/motionCfg\(\)&&!labMotion\.done/.test(host)
    &&/I100_PROMPTS\[kind\]/.test(host)&&/I100_HINTS\[kind\]/.test(host)
    &&/emWaveGeneration:\{x:'num',y:'激起电磁波为 1'/.test(host)
    &&/emWaveVacuum:\{x:'num',y:'收到信号为 1'/.test(host)
    &&/emWaveTxRx:\{x:'num'/.test(host)&&/waterLightGuide:\{x:'num'/.test(host)
    &&['g59','g60','g61','g62'].every(g=>new RegExp('\\b'+g+':\\{q:').test(host)));
  ok('1.8 目录 21.1／21.2／21.3 三节 gap 清空，四条实验按教材顺序挂上',
    /\{no:'21\.1',n:'电磁波的海洋',old:'现代顺风耳──电话',e:\['emWaveGeneration','emWaveVacuum'\],gap:\[\]\}/.test(dir)
    &&/\{no:'21\.2',n:'广播、电视和移动通信',e:\['emWaveTxRx'\],gap:\[\]\}/.test(dir)
    &&/\{no:'21\.3',n:'卫星通信和光纤通信',old:'越来越宽的信息之路',e:\['waterLightGuide'\],gap:\[\]\}/.test(dir)
    &&/fix:'力学实验台-分层源码\.html',s:\[/.test(dir)
    &&!/第二十一章',name:'电磁波及其应用'.*?要新建主题/.test(dir));
  ok('1.9 搭完后查外部证据的差距回补：载波挡／调制挡与两课操作要点进控件、卡片、目录和页脚，且标明不是教材原文',
    /'carrier','载波挡'\],\['modulated','调制挡'/.test(host)
    &&/发射器波形挡/.test(host)&&/data-i100-screen-mode/.test(el)
    &&/包络/.test(el)&&/线路接牢|强电磁干扰/.test(M.I100_RULE.emWaveTxRx)
    &&/小孔不宜过大或过小/.test(M.I100_RULE.waterLightGuide)
    &&/水柱相当于光纤通信里的什么/.test(host)
    &&/非教材原文/.test(dir)&&/载波挡／调制挡/.test(dir)
    &&/实验改进文章/.test(dir)
    &&/折射率与临界角数值都属高中内容，不搬进本课/.test(dir)
    &&/不把孔径、临界角、折射率做成控件或数值/.test(dir));

  /* ===== 二、内核：一帧一份、教材定性规律、结论闸门 ===== */
  ok('2.1 四课静止帧各一份 rig、motion:null；过程帧跑到终态与静止帧画法逐字同态',
    KEYS.every(k=>{
      const A=M.i100Frame(k,{},null),B=M.i100Frame(k,{},M.i100MotionDuration(k));
      return A.rig&&A.motion===null&&B.motion===null&&paint(k,A)===paint(k,B);
    }));
  ok('2.2 能跑的步骤过程帧与静止帧画面确实不同（有按钮＝真的动起来），静态对照没有按钮',
    KEYS.every(k=>{
      const o={emWaveGeneration:{step:'rub',contact:'rub'},emWaveVacuum:{step:'vacuum',place:'vacuum',call:'on'},
        emWaveTxRx:{step:'tx',band:'high',tune:'match'},waterLightGuide:{step:'flow',water:'on',laser:'on'}}[k];
      return P(k,o).canRun&&paint(k,M.i100Frame(k,o,0))!==paint(k,M.i100Frame(k,o,null))
        &&M.i100Frame(k,o,0).statusText===M.i100Frame(k,o,null).statusText
        &&JSON.stringify(M.i100Frame(k,o,0).readout)===JSON.stringify(M.i100Frame(k,o,null).readout);
    })
    &&!M.i100Frame('emWaveGeneration',{step:'tune'},null).rig.canRun
    &&!M.i100Frame('emWaveVacuum',{call:'off'},null).rig.canRun
    &&!M.i100Frame('waterLightGuide',{water:'off',laser:'on'},null).rig.canRun);
  ok('2.3 21.1 三次观察：碰一下只响一次、按住不动不响、反复摩擦连续响；只有电流迅速变化才激起电磁波',
    (()=>{const a=P('emWaveGeneration',{step:'once',contact:'tap'}),
      b=P('emWaveGeneration',{step:'steady',contact:'hold'}),
      c=P('emWaveGeneration',{step:'rub',contact:'rub'});
      return a.changing===1&&a.sound==='一次「咔」声'&&a.wave
        &&b.changing===0&&b.sound==='没有声音'&&!b.wave
        &&c.changing===2&&c.sound==='连续「咔咔」声'&&c.wave
        &&M.i100Frame('emWaveGeneration',{step:'rub',contact:'rub'},0).anim.spark===0;})());
  ok('2.4 21.1 抽空后铃声没了、屏幕仍闪烁且呼叫仍联通；金属网罩屏蔽信号但铃声照旧',
    (()=>{const a=P('emWaveVacuum',{place:'glass',step:'air',call:'on'}),
      b=P('emWaveVacuum',{place:'vacuum',step:'vacuum',call:'on'}),
      c=P('emWaveVacuum',{place:'metal',step:'air',call:'on'}),
      d=P('emWaveVacuum',{place:'vacuum',step:'pump',call:'on'});
      return a.air===1&&a.sound===1&&a.flash===1
        &&b.air===0&&b.sound===0&&b.flash===1&&b.connected===1
        &&c.sound===1&&c.signal===0&&d.air===0.5&&d.sound===0.5;})());
  ok('2.5 21.2 发射器换档屏上波形跟着变；调谐器没选到就无波形、扬声器不出声',
    (()=>{const low=P('emWaveTxRx',{band:'low',tune:'match'}),
      high=P('emWaveTxRx',{band:'high',tune:'match',step:'out'}),
      mis=P('emWaveTxRx',{band:'high',tune:'mismatch',step:'out'});
      return low.bandNum===1&&low.screen===1&&high.bandNum===3&&high.screen===3&&high.out===1
        &&mis.screen===0&&mis.out===0&&!mis.received
        &&paint('emWaveTxRx',M.i100Frame('emWaveTxRx',{band:'high',tune:'match'},null)).includes('data-i100-cycles="3"')
        &&paint('emWaveTxRx',M.i100Frame('emWaveTxRx',{tune:'mismatch'},null)).includes('data-i100-cycles="0"')
        &&paint('emWaveTxRx',M.i100Frame('emWaveTxRx',{wave:'modulated'},null)).includes('data-i100-screen-mode="modulated"')
        &&M.i100Solve('emWaveTxRx',{wave:'modulated'}).values['发射器波形挡']==='调制挡';})());
  ok('2.6 21.3 水与激光都开才沿弯水流反射到地面；关任一个都是沿直线的对照，第四步画光纤内壁反射',
    (()=>{const on=P('waterLightGuide',{step:'flow',water:'on',laser:'on'}),
      noWater=P('waterLightGuide',{step:'flow',water:'off',laser:'on'}),
      noLaser=P('waterLightGuide',{step:'flow',water:'on',laser:'off'});
      return on.guide&&on.reflections===4&&on.spot===1&&/反复反射/.test(on.path)
        &&!noWater.guide&&!noLaser.guide&&noWater.spot===0
        &&/光纤内壁多次反射（对照）/.test(paint('waterLightGuide',M.i100Frame('waterLightGuide',{step:'fiber',water:'on',laser:'on'},null)))
        &&/data-i100-light-dot/.test(el);})());
  ok('2.7 四课读数区与状态栏读同一份帧，示意免责文字在每套画法里',
    KEYS.every(k=>{
      const F=M.i100Frame(k,{},null),s=paint(k,F);
      return F.readout&&Object.keys(F.readout).length===3&&F.statusText===F.rig.statusText
        &&/data-e85-notice/.test(s)&&/课堂示意量/.test(s)
        &&!/undefined|NaN/.test(s)&&s.length>3000;
    }));
  ok('2.8 四道结论闸门按每课教材要求给尺，不是「记满两组」一笔带过',
    !M.i100ConclusionReady('emWaveGeneration',[{kind:'emWaveGeneration',contact:'tap'},{kind:'emWaveGeneration',contact:'hold'}])
    &&M.i100ConclusionReady('emWaveGeneration',[{kind:'emWaveGeneration',contact:'tap'},{kind:'emWaveGeneration',contact:'hold'},{kind:'emWaveGeneration',contact:'rub'}])
    &&!M.i100ConclusionReady('emWaveVacuum',[{kind:'emWaveVacuum',call:'on',place:'glass'},{kind:'emWaveVacuum',call:'on',place:'vacuum',air:0}])
    &&M.i100ConclusionReady('emWaveVacuum',[{kind:'emWaveVacuum',call:'on',place:'glass'},{kind:'emWaveVacuum',call:'on',place:'vacuum',air:0},{kind:'emWaveVacuum',call:'on',place:'metal'}])
    &&!M.i100ConclusionReady('emWaveTxRx',[{kind:'emWaveTxRx',tune:'match',band:'low'},{kind:'emWaveTxRx',tune:'match',band:'high'},{kind:'emWaveTxRx',tune:'mismatch',band:'low'}])
    &&M.i100ConclusionReady('emWaveTxRx',[{kind:'emWaveTxRx',tune:'match',band:'low'},{kind:'emWaveTxRx',tune:'match',band:'high'},{kind:'emWaveTxRx',tune:'mismatch',band:'low'},{kind:'emWaveTxRx',wave:'modulated'}])
    &&!M.i100ConclusionReady('waterLightGuide',[{kind:'waterLightGuide',guide:1,step:'flow'},{kind:'waterLightGuide',guide:0,step:'flow'}])
    &&M.i100ConclusionReady('waterLightGuide',[{kind:'waterLightGuide',guide:1,step:'flow'},{kind:'waterLightGuide',guide:0,step:'aim'}]));
  ok('2.9 教材中文宽表列与记录行键一一对应，判定用的英文键不进学生可见表',
    (()=>{const d=host.slice(host.indexOf('const I100_DEF='),host.indexOf('function i100MakeExp'));
      const rows=KEYS.map(k=>Object.keys(M.i100Solve(k,{}).values));
      return /cols:\['教材步骤','导线与电池的接触'/.test(d)
        &&/cols:\['抽气做到哪一步','手机放在哪里'/.test(d)
        &&/cols:\['链路做到哪一步','发射器频率档','发射器波形挡'/.test(d)
        &&/cols:\['演示做到哪一步','瓶内水','激光笔'/.test(d)
        &&/cols\.filter\(t=>t!=='次数'\)/.test(host)
        &&rows[0].includes('num')&&rows[3].includes('地面光斑为 1')
        &&!/'num'/.test(d);})());

  /* ===== 三、浏览器真人真点、动效与做中学 ===== */
  const b=await chromium.launch();
  const p=await b.newPage({viewport:{width:1440,height:1000}});
  p.on('pageerror',e=>pageErrs++);p.on('console',m=>{if(m.type()==='error')pageErrs++});
  await p.goto(topic);await p.waitForTimeout(600);
  const t0=await p.evaluate(()=>({tabs:document.querySelectorAll('.exp-tab').length,
    rig:document.querySelector('#board [data-i100-rig]').dataset.i100Kind,
    ctl:document.querySelectorAll('#controls [data-key]').length,
    boardSteps:document.querySelectorAll('#board [data-e85-step],[data-lr-step]').length,
    ro:document.querySelectorAll('#readout .ro').length,
    steps:document.querySelectorAll('#inquirySteps [data-step]').length,
    guesses:document.querySelectorAll('#quests .quest').length}));
  ok('3.1 第二十一章主题单文件：4 张实验卡、装置／控件／读数／做中学都在',
    t0.tabs===4&&t0.rig==='emWaveGeneration'&&t0.ctl===0&&t0.boardSteps===5&&t0.ro===3
    &&t0.steps===3&&t0.guesses===4,JSON.stringify(t0));
  const deep=[];
  for(const k of KEYS){
    await go(p,k);
    const r=await p.evaluate(()=>({key:(document.querySelector('.exp-tab.on')||{}).dataset?.exp,
      rig:document.querySelector('#board [data-i100-rig]')?.dataset.i100Kind,
      ctl:document.querySelectorAll('#controls [data-key]').length,
    boardSteps:document.querySelectorAll('#board [data-e85-step],[data-lr-step]').length,
      ro:document.querySelectorAll('#readout .ro').length,
      motion:document.querySelector('#motionBtn')?.style.display,
      status:document.querySelector('#status').textContent,
      nan:/undefined|NaN/.test(document.querySelector('#board').innerHTML)}));
    if(!(r.key===k&&r.rig===k&&r.ctl>=0&&r.boardSteps>=4&&r.ro===3&&!r.nan&&!/undefined|NaN/.test(r.status)))deep.push(k+':'+JSON.stringify(r));
  }
  ok('3.2 四条深链逐条进单课模式，装置／控件／读数／状态栏都在且无 NaN',
    deep.length===0,deep.join(' | '));
  /* 真人真点：静态步骤直接能记、能跑的步骤没跑不让记、跑完才让记 */
  await go(p,'emWaveGeneration');
  await p.click('#stepTab2'); await p.waitForTimeout(120); await p.click('#labRec');await p.waitForTimeout(140);
  const first=await p.evaluate(()=>({rows:document.querySelectorAll('#dataPanel tr').length,
    txt:document.querySelector('#dataPanel').textContent}));
  ok('3.3 「① 调收音机」没有过程动画也能记，宽表是教材中文列、不印结论',
    first.rows>=2&&/次教材步骤导线与电池的接触电流是否迅速变化收音机听到的声音能否说明产生了电磁波/.test(first.txt.replace(/\s+/g,''))
    &&/① 调收音机到无电台/.test(first.txt)&&!/迅速变化的电流在周围产生电磁波/.test(first.txt),
    JSON.stringify(first).slice(0,300));
  await I123(p,'step','rub');
  await I123(p,'contact','rub');await p.waitForTimeout(150);
  await p.click('#stepTab2'); await p.waitForTimeout(120); await p.click('#labRec');await p.waitForTimeout(140);
  const blocked=await p.evaluate(()=>({rows:document.querySelectorAll('#dataPanel tr').length,
    toast:(document.querySelector('#toast')||document.querySelector('#status')||{}).textContent||''}));
  /* 第一百零六节等价迁移：④ 反复摩擦改成切到就自动一直播，按钮收起，
   * 循环态没有「跑完」这一刻，记录闸门按配置直接放行，否则学生永远记不了这一组。 */
  ok('3.4 切到「④ 反复摩擦」不用点开始，画面自己在播；循环态点记录不被「跑完才让记」卡住',
    blocked.rows>first.rows&&!/先点|等这一组过程/.test(blocked.toast)
    &&await p.evaluate(()=>getComputedStyle(document.querySelector('#motionBtn')).display==='none'),
    JSON.stringify(blocked));
  await p.waitForTimeout(600);
  const mid=await p.evaluate(()=>({front:document.querySelector('#board [data-i100-rig]').dataset.i100Front,
    html:document.querySelector('#board').innerHTML}));
  await p.waitForTimeout(3600);
  const end=await p.evaluate(()=>({front:document.querySelector('#board [data-i100-rig]').dataset.i100Front,
    html:document.querySelector('#board').innerHTML,
    running:labMotion.running,done:labMotion.done}));
  ok('3.5 动画真的动且一直播不停：中途相位在 0~1，再等 3.6 秒还在跑、画面已换、done 一直为假',
    Number(mid.front)>0&&Number(mid.front)<1&&Number(end.front)>0&&Number(end.front)<1
    &&end.running&&!end.done&&mid.html!==end.html,
    JSON.stringify({mid:mid.front,end:end.front,running:end.running,done:end.done}));
  await p.click('#stepTab2'); await p.waitForTimeout(120); await p.click('#labRec');await p.waitForTimeout(160);
  const rec=await p.evaluate(()=>({rows:document.querySelectorAll('#dataPanel tr').length,
    txt:document.querySelector('#dataPanel').textContent}));
  ok('3.6 跑完这一组才记进宽表；右侧关系图是本课的「激起电磁波 — 电流变化档位」，不串到重力那张',
    rec.rows>=3&&/反复摩擦/.test(rec.txt)&&/激起电磁波 — 电流变化档位/.test(rec.txt)
    &&!/重力 G — 质量 m/.test(rec.txt),JSON.stringify(rec.txt.slice(0,260)));
  const ctlCases=[['emWaveGeneration','contact','hold'],['emWaveVacuum','place','metal'],
    /* 第一百零四节：教材第一步本就要「用另一部手机呼叫」，默认改成 on；
     * 这里改点成「不呼叫」来验控件真的改变画面，而不是把 on 再选一次。 */
    ['emWaveVacuum','call','off'],['emWaveTxRx','band','high'],['emWaveTxRx','tune','mismatch'],
    ['emWaveTxRx','wave','modulated'],
    ['waterLightGuide','water','on'],['waterLightGuide','laser','on']];
  const ctlBad=[];
  for(const [k,key,val] of ctlCases){
    await go(p,k);
    const before=await p.evaluate(()=>document.querySelector('#board').innerHTML);
    if(!await I123(p,key,val))await p.selectOption('#controls select[data-key="'+key+'"]',val);await p.waitForTimeout(150);
    const r=await p.evaluate(()=>({html:document.querySelector('#board').innerHTML,
      nan:/NaN|undefined/.test(document.querySelector('#board').innerHTML)}));
    if(before===r.html||r.nan)ctlBad.push(k+'/'+key);
  }
  ok('3.7 四课控件真人真点各一次：每一次都真的改变画面、没有 NaN',ctlBad.length===0,ctlBad.join(','));
  /* 放大复核：4 课 × 5 组，量越框／undefined／卡片溢字／文字相压 */
  const combos={
    emWaveGeneration:[{step:'tune'},{step:'once',contact:'tap'},{step:'steady',contact:'hold'},{step:'rub',contact:'rub'},{step:'judge',contact:'rub'}],
    emWaveVacuum:[{step:'air',place:'glass',call:'on'},{step:'pump',place:'bag',call:'on'},{step:'vacuum',place:'vacuum',call:'on'},{step:'judge',place:'metal',call:'off'},{step:'air',place:'box',call:'on'}],
    emWaveTxRx:[{step:'mic',band:'low',tune:'match'},{step:'tx',band:'high',tune:'mismatch'},{step:'rx',band:'mid',tune:'match',wave:'modulated'},{step:'out',band:'high',tune:'match',wave:'modulated'},{step:'judge',band:'low',tune:'match'}],
    waterLightGuide:[{step:'prepare',water:'off',laser:'off'},{step:'aim',water:'on',laser:'off'},{step:'flow',water:'on',laser:'on'},{step:'fiber',water:'on',laser:'on'},{step:'judge',water:'off',laser:'on'}]};
  const visual=[];
  for(const k of KEYS)for(const c of combos[k]){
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
  ok('3.8 四课共 20 组放大复核：0 处越框／undefined／卡片溢字／文字相压',
    visual.length===0,visual.slice(0,5).join(' | '));

  /* ===== 四、目录归位与章节直接进入实验 ===== */
  await p.goto(toc);await p.waitForTimeout(400);
  const t=await p.evaluate(()=>({badge:document.querySelector('#entryBadge').textContent,
    stats:document.querySelector('.stats').textContent.replace(/\s+/g,' '),
    keys:Object.keys(E).filter(k=>['emWaveGeneration','emWaveVacuum','emWaveTxRx','waterLightGuide'].includes(k)).length,
    footer:document.querySelector('.footer').textContent}));
  ok('4.1 目录归位：125 个已做、0 条待补，4 个新键都在，21.1／21.2／21.3 gap 清空',
    t.keys===4&&/125 个实验/.test(t.badge)&&/还没做 0 条/.test(t.stats)
    &&/第 99–102 个已做实验/.test(t.footer)
    &&/物理-电磁波与通信\.html/.test(t.footer),JSON.stringify({badge:t.badge,stats:t.stats.slice(0,90)}));
  const secBad=[];
  for(const [no,key] of [['21.1','emWaveGeneration'],['21.2','emWaveTxRx'],['21.3','waterLightGuide']]){
    await p.goto(toc);await p.waitForTimeout(300);
    if(await p.evaluate(()=>document.body.classList.contains('full-exp')))
      {await p.click('#fullBack');await p.waitForTimeout(200)}
    await p.click('#bookTabs button[data-b="9"]');await p.waitForTimeout(160);
    await p.click('[data-chapter="第二十一章"]');await p.waitForTimeout(160);
    await p.click('[data-sec-open="9|第二十一章|'+no+'"] .sec-head');await p.waitForTimeout(520);
    const r=await p.evaluate(()=>({full:document.body.className,
      src:(document.querySelector('#expFrame')||{}).getAttribute('src')||'',title:document.title}));
    if(!/\?exp=/.test(r.src)||!r.src.includes(key)||!/full-exp/.test(r.full))
      secBad.push(no+':'+JSON.stringify(r).slice(0,220));
  }
  ok('4.2 章节直接进入实验：点 21.1／21.2／21.3 节各直接落本节第一个实验',
    secBad.length===0,secBad.join(' | '));
  /* 真人环境（webdriver=false）也不该停在选课首页 */
  const real=await b.newContext({viewport:{width:1440,height:1000}});
  await real.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
  const rp=await real.newPage();
  await rp.goto(lab+'?exp=emWaveVacuum');await rp.waitForTimeout(500);
  const rr=await rp.evaluate(()=>({tabs:document.querySelectorAll('.exp-tab').length,
    rig:document.querySelector('#board [data-i100-rig]')?.dataset.i100Kind,
    home:!!document.querySelector('#home')?.offsetParent}));
  ok('4.3 真人环境带 ?exp= 直接落实验台，不选课首页（第九十八节修正零退化）',
    rr.tabs===1&&rr.rig==='emWaveVacuum'&&!rr.home,JSON.stringify(rr));
  await real.close();
  await go(p,'waterLightGuide',topic);
  const single=await p.evaluate(()=>({tabs:document.querySelectorAll('.exp-tab').length,
    rig:document.querySelector('#board [data-i100-rig]').dataset.i100Kind}));
  ok('4.4 按课时单文件带 ?exp= 也只显示那一课（单课模式零退化）',
    single.tabs===1&&single.rig==='waterLightGuide',JSON.stringify(single));
  await p.setViewportSize({width:390,height:844});await p.waitForTimeout(240);
  const mob=await p.evaluate(()=>({w:document.querySelector('#board').getBoundingClientRect().width,
    nan:/NaN|undefined/.test(document.querySelector('#board').innerHTML)}));
  ok('4.5 手机端画面不炸、不出现 NaN／undefined',mob.w>0&&!mob.nan,JSON.stringify(mob));
  ok('4.6 全轮 0 页面错误 / 0 控制台错误',pageErrs===0,'pageErrs='+pageErrs);
  await b.close();
  console.log('\n结果：'+(fail?'FAIL ':'ALL PASS  ')+pass+' PASS / '+fail+' FAIL');
  if(fail)process.exitCode=1;
})();
