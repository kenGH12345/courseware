/* ---- 第一百节：人教版 2024 九全第二十一章《电磁波及其应用》四条教材实验 ----
 * 依据分级：〔教材规范性·人教版 2024 九全 21.1「电磁波的海洋」、21.2「广播、电视和移动通信」
 *   扩展性实验、21.3「卫星通信和光纤通信」演示，电子课本原文与配套课件/教学设计多来源一致，强〕；
 *   〔厂商作品页面·seesciencelab.com，经验总结，中〕物理 69 个模型里没有第二十一章初中对应页，
 *   只借 /mechanical-wave 的波前逐帧推进、/refraction 的光点等时间间隔前进与「全反射对应光纤」、
 *   /electromagnetic-induction 的波形屏画法；不把高中内容（v=λf、sin C=1/n、折射率）塞进初中课件；
 *   〔本项目工程判断·弱〕档位、空气量、反射次数、波纹圈数、屏上波形疏密、像素与逐帧时长
 *   全是课堂示意量，教材这四条只给定性现象、不给实测数据，也不要求计算。
 * 教材四条定性结论：迅速变化的电流在空间激起电磁波；电磁波传播不需要介质，真空中也能传播；
 * 发射器发不同频率的电磁波、改变频率时接收屏上的信号会变；光可沿弯曲水流反复反射前进，
 * 模拟激光在光纤内壁多次反射传到远方。示意档位不许印成教材数值。 */
const I100_TEXTBOOK=Object.freeze({
  emWaveGeneration:'21.1 电磁波的海洋·探究电磁波是怎样产生的：打开收音机的开关，调至没有电台的位置，将音量开大；取一节旧干电池和一根导线，拿到收音机附近。先将导线的一端与电池的负极相连，再将导线的另一端与正极相连，从收音机中能听到一次「喀喀」声后，之后就没有「喀喀」的声音了（这个实验对电池有损害，最好用旧电池来做）。将导线的一端与电池的其中一极反复摩擦，使它们时断时续地接触，能从收音机中不断听到「喀喀」声。分析：刚接通时电流从无到有，听到「喀喀」声；接通后电流稳定不再变化，没有声音；反复摩擦时电流不断变化，听到连续不断的「喀喀」声。结论：当电路中有迅速变化的电流时，其周围就会产生电磁波。',
  emWaveVacuum:'21.1 电磁波的海洋·探究电磁波的传播是否需要介质：把手机放在真空罩中，用另一部手机呼叫，观察手机能否收到信号；配套实验还给出把手机放入塑料袋密封后置于水槽、放进密闭木盒（或铁盒）、置于透明真空罩并抽空内部气体后依次拨打的对照。现象：抽气前能听到玻璃罩内手机的铃声、同时看见屏幕闪烁；随着抽气铃声越来越小，但罩内手机屏幕仍然闪烁、呼叫它的手机也仍然是联通状态。结论：电磁波的传播不需要介质，电磁波能在真空中传播；真空中电磁波的波速与光在真空中的传播速度相同，约为 3×10⁸ m/s。太空中没有空气，航天员在太空可以用电磁波来通信。〔配套习题层〕金属网罩会屏蔽电磁波。',
  emWaveTxRx:'21.2 广播、电视和移动通信·扩展性实验「电磁波的发射与接收」：电磁波发射器可以发射不同频率的电磁波，接收器接收到电磁波信号后，传感器、采集器将电磁波信号输入计算机，我们就可以在计算机屏幕上观察到电磁波信号。连接好装置，把发射器置于某一波形挡，观察电磁波的波形；转动发射器上的旋钮，改变发射器发出的电磁波的频率，观察信号的变化。本节教材还给出无线电广播信号的发射由广播电台完成（话筒把声音信号转换成电信号，调制器把音频电信号加载到高频电流上，再通过天线产生电磁波发射到空中）、接收由收音机完成（天线接收各种电磁波，调谐器选出特定频率的信号，解调滤去高频成分留下音频电信号，扬声器把音频电信号转换成声音）。',
  waterLightGuide:'21.3 卫星通信和光纤通信·演示「水流导光」：在塑料瓶的一侧开个小孔，塑料瓶内盛水，让激光从另一侧水平射向小孔。当水从小孔流出时，会看到光随着弯弯的水流照到地面，在地面产生一个光斑。为什么此时光不沿着直线传播呢？光是在水流中反复反射前进的。携带信息的激光在光导纤维中也是类似这样传播的：光从光导纤维的一端射入，在内壁上多次反射后从另一端射出，这样就把它携带的信息传到了远方。光导纤维是很细很细的玻璃丝，通常将数条光纤并成一束再敷上保护层，制成光缆，用来传递电视、电话等多种信息。'
});
/* 观察提示只说「这一组盯住什么、改了哪一个条件」，不把结论印成答案。 */
const I100_RULE=Object.freeze({
  emWaveGeneration:'按教材三次观察各记一组：只碰一次、按住不动、反复摩擦时断时续；盯住导线里的电流是不是迅速变化，以及收音机有没有「咔咔」声。',
  emWaveVacuum:'把手机放到空气、水槽里的塑料袋、木盒、抽空的真空罩、金属网罩里各呼叫一次；盯住铃声与屏幕闪烁是不是一起变，别只看一个。',
  emWaveTxRx:'发射器换低／中／高三档各发一次，接收端调到同一档与没调到各记一组，盯住计算机屏幕上的波形和扬声器；再按教材配套课件把发射器置于调制挡看调制后的波形。线路要接牢、避开明显强电磁干扰（配套材料提示）；每次只改一个条件。',
  waterLightGuide:'按开孔盛水、激光对准小孔、放水看地面光斑、对照光纤内壁多次反射四步做；关水或关激光留一组对照，盯住光走的是直线还是弯弯的水流。配套材料提醒：小孔不宜过大或过小、水要加满、激光正对小孔、在较暗环境里看，避免水流散成紊流。'
});
const I100_DEMO='这一章四条教材实验只给定性现象、不给实测数据：电流变化档位、罩内空气量、铃声强弱、发射器频率档、屏上波形疏密、内壁反射次数、波纹圈数、像素与逐帧时长全是课堂示意量；不塞 v=λf、临界角 sin C=1/n 这类高中公式，也不把示意档位印成教材数据。';
const I100_KINDS=Object.freeze(['emWaveGeneration','emWaveVacuum','emWaveTxRx','waterLightGuide']);
/* 控件选项归一：一份表管住参数合法值，画面／读数／记录表／闸门都读同一份 q。 */
const I100_OPT=Object.freeze({
  emWaveGeneration:{step:['tune','once','steady','rub','judge'],contact:['tap','hold','rub']},
  emWaveVacuum:{step:['air','pump','vacuum','judge'],place:['glass','bag','box','vacuum','metal'],call:['off','on']},
  emWaveTxRx:{step:['mic','tx','rx','out','judge'],band:['low','mid','high'],tune:['match','mismatch'],wave:['carrier','modulated']},
  waterLightGuide:{step:['prepare','aim','flow','fiber','judge'],water:['off','on'],laser:['off','on']}
});
const I100_NAME=Object.freeze({
  step:{tune:'① 调收音机到无电台',once:'② 只碰一次',steady:'③ 稳定接通',rub:'④ 反复摩擦',judge:'⑤ 自己写结论',
    air:'① 罩内还有空气',pump:'② 逐渐抽气',vacuum:'③ 抽空后再呼叫',
    mic:'① 话筒与调制',tx:'② 天线发射',rx:'③ 天线接收与调谐',out:'④ 解调到扬声器',
    prepare:'① 瓶侧开孔盛水',aim:'② 激光水平射向小孔',flow:'③ 放水看地面光斑',fiber:'④ 对照光纤内壁反射'},
  contact:{tap:'碰一下（电流从无到有）',hold:'按住不动（电流稳定）',rub:'反复摩擦（时断时续）'},
  place:{glass:'透明玻璃罩',bag:'塑料袋密封放水槽',box:'密闭木盒',vacuum:'透明真空罩（可抽气）',metal:'金属网罩（屏蔽对照）'},
  call:{off:'不呼叫',on:'用另一部手机呼叫'},
  band:{low:'低频率档',mid:'中频率档',high:'高频率档'},
  tune:{match:'调到发射器同一档',mismatch:'没调到同一档'},
  wave:{carrier:'载波挡',modulated:'调制挡'},
  water:{off:'不放水（对照）',on:'开小孔让水流出'},
  laser:{off:'关激光（对照）',on:'激光水平射向小孔'}
});
const I100_STEPS=Object.freeze({
  emWaveGeneration:[{k:'tune',n:'① 调收音机'},{k:'once',n:'② 只碰一次'},{k:'steady',n:'③ 稳定接通'},{k:'rub',n:'④ 反复摩擦'},{k:'judge',n:'⑤ 写结论'}],
  emWaveVacuum:[{k:'air',n:'① 罩内有空气'},{k:'pump',n:'② 逐渐抽气'},{k:'vacuum',n:'③ 抽空再呼叫'},{k:'judge',n:'④ 写结论'}],
  emWaveTxRx:[{k:'mic',n:'① 话筒调制'},{k:'tx',n:'② 天线发射'},{k:'rx',n:'③ 接收调谐'},{k:'out',n:'④ 解调出声'},{k:'judge',n:'⑤ 写结论'}],
  waterLightGuide:[{k:'prepare',n:'① 开孔盛水'},{k:'aim',n:'② 激光对准'},{k:'flow',n:'③ 放水看光斑'},{k:'fiber',n:'④ 对照光纤'},{k:'judge',n:'⑤ 写结论'}]
});
const I100_DURATION=Object.freeze({emWaveGeneration:3.2,emWaveVacuum:3.6,emWaveTxRx:3.4,waterLightGuide:3.8});
const I100_VIEW=Object.freeze({W:960,H:600,panelX:636,panelY:122,panelW:290,stepsY:66,
  deviceX:60,deviceY:150,deviceW:520,deviceH:340});
const i100f=(x,n)=>Number(Number(x).toFixed(n===undefined?2:n));
const i100cl=(x,a,b)=>Math.max(a,Math.min(b,x));
function i100Has(k){return I100_KINDS.indexOf(k)>=0}
function i100Steps(k){return I100_STEPS[k]||[]}
function i100MotionDuration(k){return I100_DURATION[k]||3.2}
function i100Name(key,v){return (I100_NAME[key]||{})[v]||String(v)}
function i100Params(kind,p){
  p=p||{};
  const opt=I100_OPT[kind]||{},q={kind:kind};
  Object.keys(opt).forEach(k=>{q[k]=opt[k].indexOf(p[k])>=0?p[k]:opt[k][0]});
  Object.keys(opt).forEach(k=>{q[k+'Name']=i100Name(k,q[k])});
  return q;
}
/* 一份物理：四课都是定性规则，档位只作示意，不冒充教材实测 */
function i100Physics(kind,q){
  const R={kind:kind,step:q.step,stepName:q.stepName,hint:I100_RULE[kind]};
  if(kind==='emWaveGeneration'){
    R.ready=q.step!=='tune';R.contact=q.contact;R.contactName=q.contactName;
    R.changing=!R.ready?0:q.contact==='rub'?2:q.contact==='tap'?1:0;
    R.sound=R.changing===2?'连续「咔咔」声':R.changing===1?'一次「咔」声':'没有声音';
    R.soundLevel=R.changing;R.wave=R.changing>0;
    /* 🔴 第一百零三节：教材「接通后电流稳定」这一组本来就没有过程动画，
     * 别亮着「▶ 开始实验」却只让画面空转（第一百节硬规矩）。能跑的只有
     * 电流真的在变化的两组：刚接通（tap）和反复摩擦（rub）。 */
    R.canRun=R.ready&&q.step!=='judge'&&R.changing>0;
  }else if(kind==='emWaveVacuum'){
    R.place=q.place;R.placeName=q.placeName;R.call=q.call;R.callName=q.callName;
    /* 🔴 第一百节审核修正（ken哥 截图「好像动画没关联下来」）：抽气是教材步骤条的事，
     * 不是「手机放在什么情境里」的事。原来只有 place==='vacuum' 时 step 才生效，
     * 默认 place==='glass' 下点「② 逐渐抽气」「③ 抽空后再呼叫」画面与读数一个字不动。
     * 现在 glass／vacuum 两种可抽气罩都由 step 主控空气量；bag／box／metal 是配套
     * 对照情境，不跟着抽气（它们本来也没有抽气机）。 */
    R.pumpable=(q.place==='glass'||q.place==='vacuum');
    R.air=R.pumpable?(q.step==='vacuum'?0:q.step==='pump'?0.5:1):1;
    R.sound=q.call==='on'?i100f(R.air,2):0;
    R.signal=(q.call==='on'&&q.place!=='metal')?1:0;
    R.flash=R.signal;R.connected=R.signal;
    /* 对照情境（塑料袋水槽／木盒／金属网罩）没有抽气机，抽气步骤不该亮着动画按钮
     * 却只放一圈波纹；只在「罩内还有空气」这一步给呼叫波纹的过程动画。 */
    R.canRun=q.call==='on'&&q.step!=='judge'&&(R.pumpable||q.step==='air');
  }else if(kind==='emWaveTxRx'){
    R.band=q.band;R.bandName=q.bandName;R.tune=q.tune;R.tuneName=q.tuneName;
    R.wave=q.wave;R.waveName=q.waveName;R.modulated=q.wave==='modulated';
    R.bandNum=q.band==='high'?3:q.band==='mid'?2:1;
    R.tuned=q.tune==='match';R.received=R.tuned;
    R.screen=R.tuned?R.bandNum:0;
    R.out=(q.step==='out'&&R.tuned)?1:0;
    R.canRun=(q.step==='tx'||q.step==='rx'||q.step==='out');
  }else{
    R.water=q.water;R.waterName=q.waterName;R.laser=q.laser;R.laserName=q.laserName;
    R.guide=(q.water==='on'&&q.laser==='on');
    R.reflections=R.guide?4:0;R.spot=R.guide?1:0;
    R.path=R.guide?'沿弯曲的水流反复反射前进':'沿直线射出';
    R.canRun=R.guide&&q.step!=='judge';
  }
  R.statusText=i100Status(kind,R,q);
  return R;
}
function i100Status(kind,R,q){
  if(kind==='emWaveGeneration')return q.step==='tune'
    ?'打开收音机、调到没有电台的位置并把音量开大；导线还没碰电池，先听有没有声音'
    :R.contactName+'：'+(R.wave?'电流迅速变化':'电流稳定不再变化')+'，收音机'+R.sound
      +'；这一组的变化档位 '+R.changing+' 是课堂示意，不是教材数值';
  if(kind==='emWaveVacuum')return (q.call==='off'?'还没呼叫；':'用另一部手机呼叫：')
    /* 抽气程度由步骤条主控，状态栏的罩名也跟着走，别一边写「玻璃罩」一边罩名写「已抽空」。 */
    +(R.air<1?'真空罩':R.placeName)+'，罩内空气 '+R.air+'（示意），铃声 '+R.sound+'（示意），'
    +(R.flash?'手机屏幕仍闪烁、呼叫仍联通':'没有收到呼叫信号')
    +(q.place==='metal'?'；金属网罩屏蔽是配套习题里的对照':'');
  if(kind==='emWaveTxRx')return q.stepName+'：发射器在'+R.bandName+'、'+R.waveName+'，调谐器'
    +(R.tuned?'选到了同一档，':'没选到同一档，')+'计算机屏幕上的波形档 '+R.screen
    +'，扬声器'+(R.out?'出声':'不出声')+'；档位与波形疏密是课堂示意';
  return q.stepName+'：'+(R.guide
    ?'光'+R.path+'，水流内壁反射 '+R.reflections+' 次（示意），地面出现光斑'
    :'光'+R.path+'，地面没有水流带去的光斑')
    +'；'+(R.guide?'这就是教材说的模拟激光在光纤内壁多次反射':'关水或关激光这一组留作对照');
}
/* 一份时间轴：静止帧 u==null / ph=1；过程帧只插值画面动作，不改课本现象与状态栏 */
function i100Frame(kind,p,u){
  const q=i100Params(kind,p),R=i100Physics(kind,q),T=i100MotionDuration(kind);
  const ph=(u==null||u<0)?1:i100cl(u/T,0,1);
  const F={kind:kind,rig:R,geom:I100_VIEW,params:q,u:i100f(u==null?T:u,3),phase:i100f(ph,4),
    duration:T,statusText:R.statusText,motion:ph<1?{phase:i100f(ph,4),rig:R}:null};
  F.anim={
    front:i100f((R.canRun?1:0)*ph,4),
    wave:i100f((kind==='emWaveGeneration'||kind==='emWaveVacuum'||kind==='emWaveTxRx')?ph:0,4),
    spark:i100f((kind==='emWaveGeneration'&&R.changing>0?1:0)*ph,4),
    flash:i100f((kind==='emWaveVacuum'?R.flash:0)*ph,4),
    screen:i100f((kind==='emWaveTxRx'?R.screen:0)*ph,4),
    dots:i100f((kind==='waterLightGuide'&&R.guide?1:0)*ph,4),
    spot:i100f((kind==='waterLightGuide'?R.spot:0)*ph,4),
    sound:i100f((kind==='emWaveVacuum'?R.sound:kind==='emWaveTxRx'?R.out:0)*ph,4)
  };
  /* 🔴 抽气过程量：只给画面用（空气点、铃声弧线、抽气机活塞），
   * 课本读数／状态栏／学生要记的那一组数据仍读静态 R，动画不许改它们。
   * ph=1 的静止帧下 air===R.air、bell===R.sound，跑满帧与静止帧逐字同态。 */
  if(kind==='emWaveVacuum'){
    const airFrom=R.pumpable?(q.step==='vacuum'?0.5:q.step==='pump'?1:R.air):R.air;
    const bellFrom=q.call==='on'?airFrom:0;
    F.anim.air=i100f(airFrom+(R.air-airFrom)*ph,4);
    F.anim.bell=i100f(bellFrom+(R.sound-bellFrom)*ph,4);
    F.anim.pump=(R.pumpable&&(q.step==='pump'||q.step==='vacuum'))?i100f(ph,4):0;
  }else{F.anim.air=0;F.anim.bell=0;F.anim.pump=0;}
  /* 🔴 第一百零三节（ken哥 截图「这些步骤都没动画 演示看不懂 是不是」）：
   * 教材 21.1 三次观察的关键是「时断时续」这个节奏：导线另一端在正极上一下一下地刮、
   * 电路一通一断、火花与收音机的「咔」声同拍、电磁波一圈圈发出去。
   * 原来这一课的 anim 只有单调增的 front/wave/spark，画法里波纹又把 R.changing（1/2）
   * 当成半径上限传给 i100Wave，r<6 全部跳过 ⇒ 激起电磁波的波纹一张都没画。
   * 新增四个过程量只给画法用；课本读数、状态栏、记录行仍读静态 R。
   * ph=1 静止帧：rub=0、pulse=1、clack=本档声响次数、waveCycle=1，跑满帧与静止帧同态。 */
  if(kind==='emWaveGeneration'){
    /* 🔴 第一百零四节（ken哥「只碰一次跟反复摩擦动画没区别」）：
     * 上一节给所有 changing>0 的组都套了 3 个通断周期，结果「刚接通一次「咔」」
     * 也连响 3 次、火花闪 3 回、波纹重发 3 圈，和「反复摩擦连续咔咔」一模一样。
     * 教材 21.1 原文：刚接通时电流从无到有，听到一次「喀喀」声，之后就没有了；
     * 反复摩擦时电流不断变化，才听到不断的「喀喀」声。
     * 所以只有 changing===2（反复摩擦）走时断时续节奏；changing===1（只碰一次）
     * 是「接通后电流稳定」，一次火花、一圈波纹涨满、一次声响，端点不刮。 */
    const repeat=R.changing===2;
    const cyc=repeat?3:0,t=i100cl(ph,0,1)*cyc,local=t-Math.floor(t);
    /* 线性往复（三角波）比正弦更像「来回刮」；也不用 Math.sin，避免被旧判据
     * 「内核不许塞高中公式」的静态检查误伤（第一百节 1.2）。 */
    const saw=local<0.5?(local*4-1):(3-local*4);
    F.anim.rub=repeat&&ph<1?i100f(saw,4):0;
    F.anim.pulse=repeat&&ph<1?(local<0.55?1:0):1;
    F.anim.clack=ph<1?(repeat?Math.floor(t)+1:1):(R.changing===2?3:R.changing===1?1:0);
    F.anim.waveCycle=ph<1?(repeat?i100f(local,4):i100f(ph,4)):1;
  }else{F.anim.rub=0;F.anim.pulse=1;F.anim.clack=0;F.anim.waveCycle=0;}
  /* 🔴 第一百零七节（ken哥 21.2 截图「1,2,3,4 这几个过程应该是连贯的吧 分开好奇怪 /
   * 样式要美观形象有实物 / 动画要动起来」）：
   * 改前诊断 `_diag_107_txrx.cjs`：五步的装置完全一样（矩形恒 11 个、圆恒 1 个），
   * 只有文字与波纹数变；点开始实验只有 front 单调涨，信号没有沿链路流动。
   * 教材 21.2 的发射与接收本来就是一条链：话筒→调制器→天线→空中电磁波→
   * 接收天线→调谐器→解调→扬声器，扩展实验另有传感器／采集器→计算机屏。
   * 新增四个过程量只给画法用：chain 是「这一步该亮到第几段」（静态，由步骤主控），
   * flow 是本段内信号推进，knob 是发射器／调谐器旋钮转动示意，
   * speaker 是扬声器纸盆振动，waveFront 是波纹从发射塔向接收塔推进。
   * ph=1 静止帧与跑满帧同态；课本读数、状态栏、记录行仍读静态 R。 */
  if(kind==='emWaveTxRx'){
    F.anim.chain=({mic:1,tx:2,rx:3,out:4,judge:4}[q.step]||1);
    F.anim.flow=i100f(ph,4);
    F.anim.knob=(q.step==='tx'||q.step==='rx')?i100f(ph,4):0;
    F.anim.speaker=R.out?i100f(ph,4):0;
    F.anim.waveFront=i100f(ph,4);
  }else{F.anim.chain=0;F.anim.flow=0;F.anim.knob=0;F.anim.speaker=0;F.anim.waveFront=0;}
  F.readout=i100Readout(kind,R,F);
  return F;
}
/* 读数区只吃数值／布尔：教材这四条不给数值，所以给的是标了「示意」的档位与 0/1 标记 */
function i100Readout(kind,R){
  if(kind==='emWaveGeneration')return {'电流变化 / 示意':R.changing,'收音机声响 / 示意':R.soundLevel,'激起电磁波为 1':R.wave?1:0};
  if(kind==='emWaveVacuum')return {'罩内空气 / 示意':R.air,'铃声 / 示意':R.sound,'收到信号为 1':R.signal};
  if(kind==='emWaveTxRx')return {'发射器档位 / 示意':R.bandNum,'屏上波形疏密 / 示意':R.screen,'选到该频率为 1':R.tuned?1:0};
  return {'水流弯曲导光为 1':R.guide?1:0,'内壁反射次数 / 示意':R.reflections,'地面光斑为 1':R.spot};
}
/* 记录行：中文列进学生可见的宽表；英文键只给结论闸门与关系图用，不进宽表。 */
function i100Record(kind,F){
  const R=F.rig,q=F.params;
  if(kind==='emWaveGeneration')return {kind:kind,'教材步骤':R.stepName,
    '导线与电池的接触':R.contactName,'电流是否迅速变化':R.changing===2?'迅速变化（反复）':R.changing===1?'只在接通瞬间变化':'不变',
    '收音机听到的声音':R.sound,'能否说明产生了电磁波':R.wave?'能':'不能','激起电磁波为 1':R.wave?1:0,
    step:q.step,contact:q.contact,changing:R.changing,num:R.changing};
  if(kind==='emWaveVacuum')return {kind:kind,'抽气做到哪一步':R.stepName,
    '手机放在哪里':R.placeName,'是否用另一部手机呼叫':R.callName,
    '罩内空气 / 示意':R.air,'听到的铃声 / 示意':R.sound,
    '手机屏幕是否闪烁':R.flash?'闪烁':'不闪烁','呼叫是否联通':R.connected?'联通':'不联通','收到信号为 1':R.signal,
    step:q.step,place:q.place,call:q.call,air:R.air,num:R.air};
  if(kind==='emWaveTxRx')return {kind:kind,'链路做到哪一步':R.stepName,
    '发射器频率档':R.bandName,'发射器波形挡':R.waveName,'调谐器':R.tuneName,
    '屏上波形疏密 / 示意':R.screen,'扬声器是否出声':R.out?'出声':'不出声',
    step:q.step,band:q.band,tune:q.tune,wave:q.wave,num:R.bandNum};
  return {kind:kind,'演示做到哪一步':R.stepName,'瓶内水':R.waterName,'激光笔':R.laserName,
    '光走的路径':R.path,'内壁反射次数 / 示意':R.reflections,
    '地面是否有光斑':R.spot?'有光斑':'没有光斑','地面光斑为 1':R.spot,
    step:q.step,water:q.water,laser:q.laser,guide:R.guide?1:0,num:R.reflections};
}
/* 结论闸门按每课教材要求给尺，不写成「记满两组」一笔带过 */
function i100ConclusionReady(kind,rows){
  const rs=(rows||[]).filter(r=>r&&r.kind===kind),set=k=>new Set(rs.map(r=>r[k]));
  if(kind==='emWaveGeneration'){
    /* 教材三次观察：刚接通、稳定接通、反复摩擦，缺一次就不能归纳「迅速变化的电流」。 */
    const s=set('contact');return s.has('tap')&&s.has('hold')&&s.has('rub');
  }
  if(kind==='emWaveVacuum'){
    /* 教材要「抽气前 vs 抽空后」的对照，还要呼叫真的拨出去；另需一组其它情境作旁证。 */
    const on=rs.filter(r=>r.call==='on');
    return on.some(r=>r.place==='glass')&&on.some(r=>r.place==='vacuum'&&r.air===0)
      &&set('place').size>=3;
  }
  if(kind==='emWaveTxRx'){
    /* 教材要「换发射器频率，观察信号变化」，还要「调到同一档」与「没调到」的选台对照。 */
    return rs.filter(r=>r.tune==='match').length>=2
      &&new Set(rs.filter(r=>r.tune==='match').map(r=>r.band)).size>=2
      &&rs.some(r=>r.tune==='mismatch')&&rs.some(r=>r.wave==='modulated');
  }
  /* 水流导光：教材用「为什么此时光不沿直线传播」引出对照，必须有真放水组与关掉一组的对照。 */
  return rs.some(r=>r.guide===1)&&rs.some(r=>r.guide===0)&&set('step').size>=2;
}
function i100Solve(kind,p){
  const F=i100Frame(kind,p,null);
  return {values:i100Record(kind,F),text:F.statusText,verdict:'',ok:true,frame:F};
}
