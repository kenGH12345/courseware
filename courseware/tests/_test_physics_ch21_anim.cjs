/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 第一百节审核修正专项（ken哥 截图「好像动画没关联下来」）：
 * 21.1 真空传播实验里抽气挂错了控件，步骤条与「开始实验」都带不动空气点／铃声／抽气机。
 * 判据覆盖：内核规则、帧同态、真人真点画面步骤条、逐帧动画、读数与状态栏不被动画改、
 * 对照组反例、结论闸门、13 份交付内联、0 页面错误。
 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');
const I123=require('./_test_i123_bridge.cjs');
const path=require('path'),fs=require('fs');
global.window=global;
const M=require('../mechanics-engine.js');global.MechanicsEngine=M;
const EL=require('../mechanics-elements.js');
const HERE=__PROJECT_DIR__;
const f=n=>pathToFileURL(path.join(HERE,n)).href;
const topic=f('物理-电磁波与通信.html');
const eng=fs.readFileSync(path.join(HERE,'mechanics-engine.js'),'utf8');
const el=fs.readFileSync(path.join(HERE,'mechanics-elements.js'),'utf8');
const engBlk=fs.readFileSync(path.join(HERE,'_100_engine_block.js'),'utf8');
const elBlk=fs.readFileSync(path.join(HERE,'_100_elements_block.js'),'utf8');
const K='emWaveVacuum';
let pass=0,fail=0,pageErrs=[];
const ok=(name,cond,extra='')=>{if(cond){pass++;console.log('PASS '+name)}
  else{fail++;console.log('FAIL '+name+(extra?' | '+String(extra).slice(0,700):''))}};
const P=o=>M.i100Physics(K,M.i100Params(K,o||{}));
const F=(o,u)=>M.i100Frame(K,o||{},u);
const T=M.i100MotionDuration(K);
const dots=Fp=>{const s=EL.paint({type:'i100VacuumRig',x:0,y:0},{frame:Fp});
  return {svg:s,dots:+((s.match(/data-i100-air-dots="(\d+)"/)||[])[1]||-1),
    bell:+((s.match(/data-i100-bell-n="(\d+)"/)||[])[1]||0),
    piston:+(s.match(/data-i100-pump-piston="([\d.]+)"/)||[])[1]||-1,
    airPhase:+(s.match(/data-i100-air-phase="([\d.]+)"/)||[])[1]||-1,
    title:(s.match(/铃声：[^<]*/)||[])[0]||''};};

(async()=>{
  /* ---- 1. 生成侧：抽气由教材步骤条主控，不挂在情境控件上 ---- */
  ok('1.1 抽气改由 step 主控：glass 与 vacuum 两种罩都随步骤把空气从 1→0.5→0 带下来',
    ['air','pump','vacuum'].map(s=>P({place:'glass',call:'on',step:s}).air).join(',')==='1,0.5,0'
    &&['air','pump','vacuum'].map(s=>P({place:'vacuum',call:'on',step:s}).air).join(',')==='1,0.5,0');
  ok('1.2 铃声随空气变、屏幕与呼叫始终不受抽气影响（教材「声音与信号分开看」）',
    ['air','pump','vacuum'].every(s=>{const r=P({place:'glass',call:'on',step:s});
      return r.sound===r.air&&r.signal===1&&r.flash===1&&r.connected===1;}));
  ok('1.3 配套对照情境（塑料袋水槽／木盒／金属网罩）没有抽气机，切抽气步骤也保持有空气',
    ['bag','box','metal'].every(pl=>['air','pump','vacuum'].every(s=>P({place:pl,call:'on',step:s}).air===1)));
  ok('1.4 对照组抽气步骤不亮「开始实验」按钮，避免按钮亮着却只有波纹动（反例）',
    ['bag','box','metal'].every(pl=>P({place:pl,call:'on',step:'pump'}).canRun===false)
    &&P({place:'glass',call:'on',step:'pump'}).canRun===true);
  ok('1.5 情境选项文案不再把「抽空」写进情境名，抽空程度交给步骤条',
    M.I100_NAME.place.vacuum==='透明真空罩（可抽气）'
    &&/透明真空罩（可抽气）/.test(eng)&&/透明真空罩（可抽气）/.test(engBlk));
  ok('1.5b 换情境画面真的不一样：真空罩多一个抽气阀、卡片写「接抽气机」，对照组没有阀',
    (()=>{const o={call:'on',step:'pump'};
      const a=dots(F(Object.assign({place:'glass'},o),null)).svg;
      const b=dots(F(Object.assign({place:'vacuum'},o),null)).svg;
      const c=dots(F(Object.assign({place:'bag'},o),null)).svg;
      return a!==b&&/data-i100-valve/.test(b)&&!/data-i100-valve/.test(a)
        &&!/data-i100-valve/.test(c)&&b.includes('接抽气机');})());
  ok('1.6 源块与正式内核／元件层同源，改动已同步重打包',
    /R\.pumpable=\(q\.place==='glass'\|\|q\.place==='vacuum'\)/.test(eng)
    &&/F\.anim\.air=i100f/.test(eng)&&/data-i100-air-dots="\$\{dots\}" data-i100-air-phase/.test(el)
    &&/data-i100-pump-piston/.test(el)&&/抽气机随/.test(elBlk)
    &&!/i100f\(piston/.test(el));

  /* ---- 2. 帧：静止帧与跑满帧同态，动画只改画面不改读数与状态栏 ---- */
  const o={place:'glass',call:'on',step:'pump'};
  const f0=F(o,null),fMid=F(o,T*0.5),f1=F(o,T);
  ok('2.1 静止帧与跑满帧同态：anim.air／bell／pump 与 readout／statusText 逐字相同',
    JSON.stringify(f0.anim)===JSON.stringify(f1.anim)
    &&JSON.stringify(f0.readout)===JSON.stringify(f1.readout)
    &&f0.statusText===f1.statusText,JSON.stringify({f0:f0.anim,f1:f1.anim}));
  ok('2.2 中间帧真的在抽气：空气量从 1 插值到 0.5、铃声同步变弱、活塞相位推进',
    fMid.anim.air>0.5&&fMid.anim.air<1&&fMid.anim.bell>0.5&&fMid.anim.bell<1
    &&fMid.anim.pump>0&&fMid.anim.pump<1,JSON.stringify(fMid.anim));
  ok('2.3 动画不改课本读数与状态栏：readout 与 statusText 三帧全等',
    JSON.stringify(f0.readout)===JSON.stringify(fMid.readout)
    &&JSON.stringify(f0.readout)===JSON.stringify(f1.readout)
    &&f0.statusText===fMid.statusText&&f0.statusText===f1.statusText);
  ok('2.4 画法读过程量：空气点数、铃声弧线、活塞位置三帧都不同，跑满帧等于静止帧',
    (()=>{const a=dots(f0),b=dots(fMid),c=dots(f1);
      return a.dots===8&&b.dots>8&&b.dots<16&&c.dots===8
        &&a.bell===2&&b.bell>=2&&c.bell===2
        &&a.piston!==b.piston&&a.piston===c.piston
        &&a.svg===c.svg&&a.svg!==b.svg;
    })(),JSON.stringify([dots(f0).dots,dots(fMid).dots,dots(f1).dots]));
  ok('2.5 抽空步骤的动画起点是「抽气中」的 0.5，不是从满空气重来',
    (()=>{const q={place:'glass',call:'on',step:'vacuum'};
      return F(q,T*0.001).anim.air>0.49&&F(q,T*0.001).anim.air<0.51
        &&F(q,T).anim.air===0;})());
  ok('2.6 三态标题按课本读数写：听得到／越来越小／听不到，屏幕始终「仍闪烁」',
    dots(F({place:'glass',call:'on',step:'air'},null)).title.includes('听得到')
    &&dots(F(o,null)).title.includes('越来越小')
    &&dots(F({place:'glass',call:'on',step:'vacuum'},null)).title.includes('听不到')
    &&['air','pump','vacuum'].every(s=>dots(F({place:'glass',call:'on',step:s},null)).title.includes('仍闪烁')));
  ok('2.7 结论闸门仍按教材要求给尺：抽空前／抽空真空罩／另一情境三组齐才放行',
    !M.i100ConclusionReady(K,[{kind:K,call:'on',place:'glass',air:1}])
    &&M.i100ConclusionReady(K,[{kind:K,call:'on',place:'glass',air:1},
      {kind:K,call:'on',place:'vacuum',air:0},{kind:K,call:'on',place:'bag',air:1}]));

  /* ---- 3. 浏览器真人环境：点画面步骤条与「开始实验」逐帧看 ---- */
  const b=await chromium.launch();
  const ctx=await b.newContext({viewport:{width:1440,height:1000}});
  await ctx.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
  const p=await ctx.newPage();
  p.on('pageerror',e=>pageErrs.push(e.message));
  p.on('console',m=>{if(m.type()==='error')pageErrs.push('console:'+m.text())});
  await p.goto(topic+'?exp='+K);await p.waitForTimeout(380);
  const probe=()=>{
    const g=document.querySelector('#board [data-i100-place]');
    const rig=document.querySelector('#board [data-i100-rig]');
    const d=document.querySelector('#board [data-i100-air-dots]');
    const bell=document.querySelector('#board [data-i100-bell]');
    const piston=document.querySelector('#board [data-i100-pump-piston]');
    return {step:rig&&rig.dataset.i100Step,air:g&&g.dataset.i100Air,
      airPhase:g&&g.dataset.i100AirPhase,bellPhase:g&&g.dataset.i100BellPhase,
      pumpPhase:g&&g.dataset.i100PumpPhase,
      dots:d?+d.getAttribute('data-i100-air-dots'):-1,
      bellN:bell?+bell.getAttribute('data-i100-bell-n'):0,
      piston:piston?+piston.getAttribute('data-i100-pump-piston'):-1,
      phase:document.querySelector('#board [data-i100-rig]').dataset.i100Phase,
      readout:(document.querySelector('#readout')||{}).textContent||'',
      title:[...document.querySelectorAll('#board text')].map(t=>t.textContent).find(t=>/铃声：/.test(t||''))||'',
      btn:document.querySelector('#motionBtn')?(document.querySelector('#motionBtn').style.display==='none'?'hidden':document.querySelector('#motionBtn').textContent):'none'};
  };
  const sel=async(k,v)=>{if(await I123(p,k,v)){await p.waitForTimeout(170);return}await p.selectOption('#controls select[data-key="'+k+'"]',v);await p.waitForTimeout(170)};
  await sel('call','on');
  const a0=await p.evaluate(probe);
  ok('3.1 真人环境首屏：罩内还有空气、16 个空气点、铃声「听得到」',
    a0.air==='1'&&a0.dots===16&&a0.title.includes('听得到')&&a0.btn.includes('开始实验'),JSON.stringify(a0));
  /* 真人真点画面里画出来的教材步骤条，不是只改下拉框 */
  await p.click('#board [data-e85-step="pump"]');await p.waitForTimeout(220);
  const a1=await p.evaluate(probe);
  ok('3.2 点画面步骤条「② 逐渐抽气」：空气 0.5、点数 8、铃声弧线 2、抽气机活塞出现、读数与标题一起变',
    a1.step==='pump'&&a1.air==='0.5'&&a1.dots===8&&a1.bellN===2&&a1.piston>0
    &&a1.title.includes('越来越小')&&a1.readout.includes('0.5'),JSON.stringify(a1));
  await p.click('#board [data-e85-step="vacuum"]');await p.waitForTimeout(220);
  const a2=await p.evaluate(probe);
  ok('3.3 点「③ 抽空再呼叫」：空气 0、点数 0、铃声弧线 0、屏幕仍亮、呼叫波纹仍在',
    a2.air==='0'&&a2.dots===0&&a2.bellN===0&&a2.title.includes('听不到')&&a2.title.includes('仍闪烁')
    &&!!(await p.$('#board [data-i100-waves]')));
  /* 回到抽气中，点开始实验逐帧采样 */
  await p.click('#board [data-e85-step="pump"]');await p.waitForTimeout(220);
  const before=await p.evaluate(probe);
  await p.click('#motionBtn');
  const frames=[];
  for(let i=0;i<9;i++){await p.waitForTimeout(380);frames.push(await p.evaluate(probe));}
  ok('3.4 点「开始实验」逐帧：空气点 16→8、铃声弧线与活塞一起动，不再是只放波纹',
    frames.some(x=>x.phase!=='1')&&frames.some(x=>x.dots>8&&x.dots<16)
    &&new Set(frames.map(x=>x.dots)).size>=3
    &&new Set(frames.map(x=>x.piston)).size>=3
    &&frames[0].dots!==frames[frames.length-1].dots,
    JSON.stringify(frames.map(x=>[x.phase,x.dots,x.piston])));
  ok('3.5 动画全程课本读数与状态栏不变：data-i100-air 恒 0.5、读数区与标题不抖',
    frames.every(x=>x.air==='0.5'&&x.readout===before.readout&&x.title===before.title),
    JSON.stringify({air:frames.map(x=>x.air),readout:frames.map(x=>x.readout.slice(0,40))}));
  /* 动画时长 3.6 s，9 帧×380ms 采样完还在最后一小段；等它真正跑完再比同态。 */
  await p.waitForTimeout(700);
  const after=await p.evaluate(probe);
  ok('3.6 跑满帧回到静止帧同态：空气点与铃声弧线与开跑前一致',
    after.phase==='1'&&after.dots===before.dots&&after.bellN===before.bellN
    &&after.piston===before.piston,JSON.stringify({before,after}));
  /* 对照组反例 */
  await sel('place','bag');await sel('step','pump');
  const c1=await p.evaluate(probe);
  ok('3.7 反例：切到水槽塑料袋对照情境，抽气步骤不抽气、动画按钮不误亮',
    c1.air==='1'&&c1.dots===16&&c1.btn==='hidden'&&c1.piston===-1,JSON.stringify(c1));
  ok('3.8 全轮 0 页面错误 / 0 控制台错误',pageErrs.length===0,pageErrs.slice(0,4).join(' | '));

  /* ---- 4. 交付与静态回读 ---- */
  const deliver=fs.readdirSync(HERE).filter(x=>/^(力学|物理-).*\.html$/.test(x)&&x!=='力学实验台-分层源码.html');
  ok('4.1 13 份交付逐份内联新画法与抽气过程量，零外链',
    deliver.length===13&&deliver.every(x=>{const s=fs.readFileSync(path.join(HERE,x),'utf8');
      return /data-i100-pump-piston/.test(s)&&/F\.anim\.air=i100f/.test(s)&&!/<script[^>]+src=/.test(s);}),String(deliver.length));
  console.log('\n结果：'+(fail?'FAIL '+fail:'ALL PASS')+'  '+pass+' PASS / '+fail+' FAIL');
  await b.close();process.exit(fail?1:0);
})();
