/* ---- 第九十七节：人教版 2024 九全第二十章《电与磁》11 条教材实验 ----
 * 依据分级：〔教材规范性·人教版 2024 九全 20.1／20.2／20.3／20.4／20.6 电子课本原文、
 *   教材配套课件教案多来源一致，强〕；〔厂商作品页面·seesciencelab.com/magnetic-field、
 *   /oersted-solenoid、/electric-motor、/electromagnetic-induction，经验总结，中〕；
 *   〔本项目工程判断·弱〕角度、偏角、匝数、吸起大头针数、电流计偏角、转速、相位、
 *   像素与时长全部是课堂示意量，不是教材给的实测数据，也不是真实测量读数。
 * 一条硬规矩：教材只给定性结论（同名相斥、切割磁感线才有电流、换向器改变电流方向…），
 * 这里绝不使用 B=μ₀I/2πr、E=BLv、Φ-t 这类高中公式冒充教材内容；
 * 偶极场只作为「两端等效磁极的外部方向近似」用于画出磁针指向，并按参考站自述
 * 标明它是数学表示、不代表存在孤立磁荷，也不给场强定量标尺。 */
const EM_TEXTBOOK=Object.freeze({
  fieldDirection:'20.1 想想做做：在条形磁体周围的不同地方，小磁针静止时指示着不同的方向。物理学中把小磁针静止时北极所指的方向规定为该点磁场的方向。教材另用小磁针在磁场中的排列情况画出带箭头的曲线（磁感线），并说明磁感线是为描述磁场而假想画出的、不是真实存在的线。',
  poleInteraction:'20.1 磁现象：磁体能够吸引铁、钴、镍等物质，吸引力最强的两个部位叫磁极；能够自由转动的磁体静止时指南的叫南极（S 极）、指北的叫北极（N 极）。教材给出磁极间相互作用的规律：同名磁极相互排斥，异名磁极相互吸引；两块条形磁体或蹄形磁体靠近时可以直接观察吸引与排斥。',
  oersted:'20.2 演示 奥斯特实验：在静止的小磁针上方放一根与小磁针平行的直导线，观察直导线通、断电时小磁针的偏转情况；再把电源的正负极位置对调，改变导线中电流的方向，再次观察小磁针的偏转情况。教材注意事项要求用「触接」的方法短时通电，以免烧坏电源。奥斯特由此在世界上第一个发现电与磁之间的联系。',
  solenoidField:'20.2 通电螺线管的磁场：把导线绕在圆筒上做成螺线管，通电后各圈导线产生的磁场叠加、磁场增强得多；教材学生分组实验「探究通电螺线管外部磁场的方向」要求把小磁针放到螺线管四周不同位置，通电后观察并记录各点小磁针 N 极的指向，再在螺线管的一端放小磁针判断 N 极和 S 极，并改变螺线管导线中电流的环绕方向再次判断。安培定则：用右手握住螺线管，四指指向螺线管中电流的方向，则拇指所指的那端就是螺线管的 N 极。',
  solenoidDistribution:'20.2 实验 探究通电螺线管外部的磁场分布：器材为螺线管、电源、开关、导线、有机玻璃板、铁屑和小磁针等。步骤在一块玻璃板上装好螺线管、板面均匀撒满铁屑，闭合开关通电后轻轻敲击玻璃板面，观察铁屑的分布情况；再仔细观察螺线管的结构，弄清导线中电流的环绕方向，在螺线管的一端放小磁针判断 N 极和 S 极；改变电流方向、改变绕线方向后重复判断。结论是通电螺线管外部的磁场和条形磁体的磁场相似，两端的极性跟螺线管中电流的方向有关。',
  electromagnet:'20.3 电磁铁：用导线在塑料管上绕成一个螺线管，接通电路，分别将木棒、铜棒和铁棒插入塑料管内，通过吸引小铁钉（或大头针）的数量判断螺线管磁性强弱的变化情况；再改变线圈匝数与线圈中电流大小比较。教材配套实验用转换法（磁性强弱无法直接观察，用吸起大头针的多少判断）与控制变量法（每次只改一个条件）。',
  wireForce:'20.4 演示 图 20.4-1 通电导线在磁场中受力：把导线 ab 放在磁场里，接通电源让电流通过导线 ab，观察它的运动；把电源的正负极对调后接入电路，使通过导线 ab 的电流方向与原来相反，观察导线 ab 的运动方向；保持导线 ab 中的电流方向不变，但把蹄形磁体上下磁极调换一下，使磁场方向与原来相反，观察导线 ab 的运动方向。教材由此给出：通电导线在磁场中要受到力的作用，力的方向跟电流的方向、磁感线的方向都有关系。',
  coilTwist:'20.4 演示 图 20.4-2 通电线圈在磁场中扭转：把线框放在磁场里，接通电源让电流通过，观察它的运动并分析线框的受力情况；可以看到通电线框在磁场中可以转过一个角度，但不能持续转动。图 20.4-5 分甲乙丙三个位置：乙是线圈平面与磁感线垂直的平衡位置，闭合开关线圈不动；甲位置线圈受力沿顺时针方向转动并由于惯性越过平衡位置，但不能继续转下去，最后返回平衡位置；丙位置线圈逆时针转动，说明越过平衡位置后所受力阻碍它继续转动。',
  motorContinuous:'20.4 想想做做 让线圈转起来：把一段粗漆包线绕成约 3 cm×2 cm 的矩形线圈，用小刀刮两端引线的漆皮，左端全部刮掉、右端只刮上半周或下半周；用硬金属丝做两个支架固定在硬纸板上并分别与电池两极相连，线圈下放一块强磁铁，给线圈通电并用手轻推一下，线圈就会不停地转下去。教材随后说明这种设计每转一周只有半周获得动力；实际的电动机用图 20.4-6 的换向器（两个彼此绝缘的铜半环 E、F 与电刷 A、B）在线圈刚转过平衡位置时自动改变电流方向，使线圈能平稳、有力地持续转动；转子是能够转动的线圈，定子是固定不动的磁体。',
  inductionCondition:'20.6 实验 探究什么情况下磁可以生电：把导线 AB 放在蹄形磁体的磁场中，用灵敏电流计、开关与导线组成闭合回路，按表格分别让导线静止、上下运动（顺着磁感线）、左右运动（切割磁感线）、斜着运动，以及保持导线不动让磁体运动，观察灵敏电流计指针是否偏转、往哪边偏转；再断开开关重复以上操作。教材结论：闭合电路的一部分导体在磁场中做切割磁感线运动时，导体中就产生电流，这种现象叫电磁感应，产生的电流叫感应电流；感应电流方向跟导体运动方向和磁场方向有关。',
  handGenerator:'20.6 发电机：把手摇发电机和小灯泡用导线连接成闭合电路，转动摇把带动线圈在磁场中转动，灯泡发光；转动速度越快灯泡越亮。取下灯泡换上灵敏电流计，慢慢摇动手柄，观察指针左右摆动；再把两个极性相反并联的发光二极管与发电机串联，转动摇把可观察到两个二极管交替发光，说明发电机发出的电流方向在不断变化。发电机由磁体、线圈、铜环和电刷组成，原理是电磁感应，工作时把机械能转化为电能。'
});
/* 观察提示：只说清「这一组盯住什么、每次只改哪一个条件」，绝不把教材结论印成答案。 */
const EM_RULE=Object.freeze({
  fieldDirection:'每次只换探测位置或对调磁极，盯住小磁针静止时 N 极指向哪里；再用磁感线／铁屑朝向／小磁针阵列三种显示方式互相核对。',
  poleInteraction:'每次只换靠近的两端或只改靠近的距离，盯住悬挂的磁体往哪边偏、偏得大不大。',
  oersted:'每次只改「通电／断电」或「电流方向」一个条件，盯住小磁针有没有偏、往哪边偏。',
  solenoidField:'每次只改电流环绕方向或只改匝数，盯住螺线管一端的小磁针 N 极指向和管内外的磁感线箭头。',
  solenoidDistribution:'按教材四步做：撒铁屑通电轻敲 → 放小磁针看 N 极 → 改变电流方向 → 改变绕线方向；留意铁屑能不能告诉你方向。',
  electromagnet:'用吸起大头针的多少来看磁性强弱（转换法），每次只改电流、匝数、插入的棒三者中的一个。',
  wireForce:'每次只改电流方向或只改磁极，盯住导线 ab 沿导轨往哪边动；两个条件同时改时再看一次。',
  coilTwist:'按图 20.4-5 的甲、乙、丙三个起始位置各做一次，盯住线圈转过多少角度、最后停在哪。',
  motorContinuous:'每种方案都看清线圈能不能连续转、转向朝哪边；把「半周停电」「换向器」「两个滑环」三种办法比一比。',
  inductionCondition:'每次只改开关、磁极或导线运动方式中的一个，盯住灵敏电流计指针偏不偏、往哪边偏。',
  handGenerator:'只改摇动快慢或只改接上的负载，盯住灯泡亮度、电流计指针和两个二极管的发光次序。'
});
const EM_DEMO='画面里的角度、偏转格数、匝数、大头针数、指针偏角、转速与相位都是课堂示意量，不是教材给的实测数据；磁感线是假想曲线，等效磁极只是算方向的数学表示、不代表存在孤立磁荷，也不作场强定量标尺。';
const EM_KINDS=Object.freeze(['fieldDirection','poleInteraction','oersted','solenoidField',
  'solenoidDistribution','electromagnet','wireForce','coilTwist','motorContinuous',
  'inductionCondition','handGenerator']);
const EM_STEPS=Object.freeze({
  fieldDirection:[{k:'place',n:'① 放好条形磁体'},{k:'probe',n:'② 逐点放小磁针'},{k:'flip',n:'③ 对调磁极再探'},{k:'compare',n:'④ 换显示方式对照'}],
  poleInteraction:[{k:'hold',n:'① 悬挂一块磁体'},{k:'near',n:'② 拿另一块靠近'},{k:'change',n:'③ 换一端再靠近'},{k:'compare',n:'④ 改距离比一比'}],
  oersted:[{k:'off',n:'① 断电看磁针'},{k:'on',n:'② 触接通电'},{k:'reverse',n:'③ 对调电源正负极'},{k:'judge',n:'④ 自己归纳'}],
  solenoidField:[{k:'wind',n:'① 绕成螺线管'},{k:'needle',n:'② 放小磁针判极性'},{k:'reverse',n:'③ 改电流环绕方向'},{k:'turns',n:'④ 改匝数看强弱'}],
  solenoidDistribution:[{k:'filings',n:'① 撒铁屑通电轻敲'},{k:'needles',n:'② 放小磁针看 N 极'},{k:'reverse',n:'③ 改变电流方向'},{k:'rewind',n:'④ 改变绕线方向'}],
  electromagnet:[{k:'base',n:'① 基准组'},{k:'current',n:'② 只改电流'},{k:'turns',n:'③ 只改匝数'},{k:'core',n:'④ 只换插入的棒'}],
  wireForce:[{k:'on',n:'① 接通看导线运动'},{k:'reverse',n:'② 只对调电源'},{k:'magnet',n:'③ 只对调磁极'},{k:'both',n:'④ 两个同时改'}],
  coilTwist:[{k:'a',n:'① 甲位置放手'},{k:'b',n:'② 乙位置放手'},{k:'c',n:'③ 丙位置放手'}],
  motorContinuous:[{k:'scrape',n:'① 只刮半周漆皮'},{k:'balance',n:'② 停在平衡位置'},{k:'slips',n:'③ 换成两个滑环'},{k:'commutator',n:'④ 装上换向器'}],
  inductionCondition:[{k:'still',n:'① 导线静止'},{k:'updown',n:'② 顺着磁感线动'},{k:'leftright',n:'③ 左右切割磁感线'},{k:'open',n:'④ 断开开关再动'}],
  handGenerator:[{k:'lamp',n:'① 接小灯泡摇'},{k:'meter',n:'② 换灵敏电流计'},{k:'leds',n:'③ 接两个反向二极管'}]
});
const EM_DURATION=Object.freeze({fieldDirection:3.0,poleInteraction:3.0,oersted:3.0,
  solenoidField:3.2,solenoidDistribution:3.6,electromagnet:3.4,wireForce:3.2,
  coilTwist:4.0,motorContinuous:4.4,inductionCondition:3.6,handGenerator:4.4});
const EM_VIEW=Object.freeze({magnetX:360,magnetY:300,barW:300,barH:56,
  coilX:360,coilY:290,coilW:300,coilH:130,panelX:636,panelY:120,panelW:290,
  guideX:360,guideY:300,cardY:110,stepsY:76});
function emf(n,d){const k=Math.pow(10,d==null?1:d);return Math.round(Number(n)*k)/k}
function emcl(n,a,b){return Math.max(a,Math.min(b,Number(n)))}
function emLerp(a,b,t){return a+(b-a)*emcl(t,0,1)}
function emHas(o,k){return Object.prototype.hasOwnProperty.call(o||{},k)}
function emSteps(kind){return EM_STEPS[kind]||[]}
function emMotionDuration(kind){return EM_DURATION[kind]||3.2}
/* 两端等效磁极的外部方向近似：只用来画小磁针 N 极该朝哪边，不给场强、不给数值标尺。 */
function emDipoleAngle(x,y,flip){
  const d=1.35,N=(flip?-1:1);
  const nx=d*N,ny=0,sx=-d*N,sy=0;
  const r1=Math.pow(Math.hypot(x-nx,y-ny),3)||1e-6,r2=Math.pow(Math.hypot(x-sx,y-sy),3)||1e-6;
  const bx=(x-nx)/r1-(x-sx)/r2,by=(y-ny)/r1-(y-sy)/r2;
  return emf(Math.atan2(by,bx)*180/Math.PI,1);
}
const EM_PROBES=Object.freeze({A:[0,1.25],B:[-2.1,0],C:[2.1,0],D:[-0.95,0.85],E:[0.95,-0.85]});
function emParams(kind,p){
  const q=Object.assign({},p||{});
  const one=(key,list,d)=>q[key]=list.includes(q[key])?q[key]:d;
  switch(kind){
    /* 第一百零九节：探测点不再只有 5 个固定点，允许 x/y 任意点（拖拽／方向键／链接参数）。
     * 净化与防插磁体由 em109Clean/em109Relocate 做，仍走同一份 emFrame。 */
    case 'fieldDirection':one('probe',Object.keys(EM_PROBES),'A');one('show',['field','filings','needles'],'field');one('pole',['normal','flipped'],'normal');one('step',['place','probe','flip','compare'],'probe');
      /* 第一百一十节：条形／蹄形／地磁场三场景，默认条形，旧行为一字不变。 */
      one('scene',EM109_EXPLORE.scenes,'bar');
      q.x=Number.isFinite(Number(q.x))?emcl(Number(q.x),EM109_EXPLORE.xMin,EM109_EXPLORE.xMax):0;
      q.y=q.y===undefined||q.y===null||q.y===''?1.25:emcl(Number(q.y)||0,EM109_EXPLORE.yMin,EM109_EXPLORE.yMax);break;
    case 'poleInteraction':one('pair',['NN','SS','NS','SN'],'NN');one('gap',['far','near'],'near');one('step',['hold','near','change','compare'],'near');break;
    /* 第一百一十节：奥斯特页两装置场景、叠加地磁／显示装置磁感线复选、全画面拖磁针探测。 */
    case 'oersted':one('power',['off','on'],'on');one('direction',['north','south'],'north');one('step',['off','on','reverse','judge'],'on');
      one('device',EM109_EXPLORE.devices,'wire');one('geomag',['on','off'],'on');one('showField',['on','off'],'on');
      /* 放大复核修正：探针默认放在导线下方空白，别让青蓝装置场虚线穿过左上角的装置标题。 */
      q.x=q.x===undefined||q.x===null||q.x===''?-1.0:emcl(Number(q.x)||0,EM109_EXPLORE.xMin,EM109_EXPLORE.xMax);
      /* 第一百一十七节：三条下拉改宿主原生进度条，内核按范围净化连续量；
       * 深链若仍带旧的 small/middle/large、far/middle/near、below/above 也落回等价数值。 */
      const RG=EM115_OERSTED.ranges,LG=EM115_OERSTED.legacy,
        CUR=LG.current,DIS=LG.distance,SIDE=LG.needleSide;
      q.current=emcl(Number(CUR[q.current]!==undefined?CUR[q.current]:q.current)||RG.current.def,RG.current.min,RG.current.max);
      q.distance=emcl(Number(DIS[q.distance]!==undefined?DIS[q.distance]:q.distance)||RG.distance.def,RG.distance.min,RG.distance.max);
      q.needleSide=(Number(SIDE[q.needleSide]!==undefined?SIDE[q.needleSide]:q.needleSide)||0)>=0.5
        ?RG.needleSide.max:RG.needleSide.min;
      q.y=q.y===undefined||q.y===null||q.y===''?-0.8:emcl(Number(q.y)||0,EM109_EXPLORE.yMin,EM109_EXPLORE.yMax);break;
    case 'solenoidField':one('current',['cw','ccw'],'ccw');one('show',['filings','needles'],'needles');one('step',['wind','needle','reverse','turns'],'needle');
      /* 第一百一十八节：匝数改有范围的进度条，并接通电/断、电流档、铁棒、探针预设、画面标注；
       * 旧深链 turns=8/16 与 currentLevel=small/middle/large 仍落回等价数值。 */
      const R118=EM118_SOLENOID.ranges,LG118=EM118_SOLENOID.legacy;
      q.turns=Math.round(emcl(Number(q.turns)||R118.turns.def,R118.turns.min,R118.turns.max));
      q.currentLevel=emcl(Number(LG118.currentLevel[q.currentLevel]!==undefined?LG118.currentLevel[q.currentLevel]:q.currentLevel)||R118.currentLevel.def,
        R118.currentLevel.min,R118.currentLevel.max);
      one('power',['on','off'],'on');one('core',['air','iron'],'air');
      one('marks',EM118_SOLENOID.marks,'all');
      one('probeKey',['custom','right','left','above','inside'],'custom');
      one('geomag',['on','off'],'off');one('showField',['on','off'],'on');
      /* 审核修正（第一百一十节全量回归 3.8）：这一课画着「螺线管（各匝磁场叠加）」说明文字，
       * 默认探针不能沿用奥斯特的 (-1.0,-0.8)，否则磁针的 N 字正好压在这行字上。 */
      q.x=q.x===undefined||q.x===null||q.x===''?-1.6:emcl(Number(q.x)||0,EM109_EXPLORE.xMin,EM109_EXPLORE.xMax);
      q.y=q.y===undefined||q.y===null||q.y===''?-1.5:emcl(Number(q.y)||0,EM109_EXPLORE.yMin,EM109_EXPLORE.yMax);break;
    case 'solenoidDistribution':one('step',['filings','needles','reverse','rewind'],'filings');one('winding',['a','b'],'a');one('current',['cw','ccw'],'ccw');break;
    case 'electromagnet':one('step',['base','current','turns','core'],'base');one('current',['small','large'],'small');one('turns',['few','many'],'few');one('core',['wood','copper','iron'],'iron');break;
    case 'wireForce':one('current',['a','b'],'a');one('field',['Nup','Sup'],'Nup');one('power',['on','off'],'on');one('level',['weak','strong'],'weak');one('step',['on','reverse','magnet','both'],'on');break;
    case 'coilTwist':one('start',['a','b','c'],'a');one('power',['on','off'],'on');
      /* 第一百一十六节：参考页「显示复选」与拖画面改角度，默认 null＝仍按教材逐帧播放，
       * 旧判据（三位置终态 90°、甲乙丙现象、读数）逐字不变。 */
      one('marks',EM116_TWIST.marks,'all');
      q.angle=q.angle===undefined||q.angle===null||q.angle===''?null
        :emcl(Number(q.angle)||0,EM116_TWIST.angleMin,EM116_TWIST.angleMax);break;
    case 'motorContinuous':one('mode',['scrape','commutator','slips','balance'],'commutator');one('current',['a','b'],'a');one('field',['Nup','Sup'],'Nup');one('level',['weak','strong'],'weak');one('nudge',['yes','no'],'yes');
      /* 第一百一十一节：参考站 electric-motor 页三场景与「显示」复选，按配置净化。 */
      one('scene',EM109_EXPLORE.scenesMotor,'motor');one('marks',EM109_EXPLORE.marks,'all');break;
    /* 第一百零九节回补：教材「感应电流方向跟导体运动方向和磁场方向有关」，
     * left/right 是同一种切割方式的两个方向；旧版只有 leftright 一个，做不出「只改运动方向」。 */
    case 'inductionCondition':one('switch',['closed','open'],'closed');one('pole',['Nup','Sup'],'Nup');one('motion',['still','updown','leftright','left','right','diagonal','magnet'],'leftright');
      /* 第一百一十一节：参考站 electromagnetic-induction 页两场景与「画面标注」复选。 */
      one('scene',EM109_EXPLORE.scenesInduct,'cut');one('marks',EM109_EXPLORE.marks,'all');break;
    case 'handGenerator':one('speed',['slow','fast'],'slow');one('load',['lamp','meter','leds'],'lamp');one('step',['lamp','meter','leds'],'lamp');
      /* 第一百一十三节：可拖摇柄的相位、示意角速度档、曲线采样，以及教材里的对照条件。 */
      one('closed',['closed','open'],'closed');one('pole',['Nup','Sup'],'Nup');
      one('direction',['cw','ccw'],'cw');one('freeze',EM113_CRANK.freeze,'none');
      q.crank=Number.isFinite(Number(q.crank))?emcl(Number(q.crank),0,360):0;
      q.omega=[0,1,2].indexOf(Number(q.omega))>=0?Number(q.omega):0;
      q.trace=em113CleanTrace(q.trace);break;
  }
  return q;
}
/* 每课一份终态 rig：所有画面、读数、状态栏、记录表都只读这一份，不各算一套。 */
function emPhysics(kind,q){
  const R={kind:kind,step:q.step||'',canRun:true,show:q.show||'',note:EM_RULE[kind]};
  switch(kind){
    case 'fieldDirection':{
      /* 第一百零九节：任意点探测由同一份场矢量给方向，5 个教材探测点仍保留为快捷入口。 */
      const xy=EM_PROBES[q.probe],p=(q.x!==undefined&&q.x!==0)||(q.y!==undefined&&q.y!==1.25)
        ?em109Relocate({x:q.x,y:q.y},q.scene):{x:xy[0],y:xy[1]};
      R.probe=q.probe;R.x=p.x;R.y=p.y;R.pole=q.pole;R.scene=q.scene;
      /* 第一百一十节：条形／蹄形／地磁场都用同一份场矢量算方向；默认条形仍等于旧 em109ProbeAngle。 */
      R.angle=emf(em109SceneAngle(q.scene,p.x,p.y,q.pole==='flipped'),1);
      R.flipped=q.pole==='flipped';R.needleAngle=R.angle;
      R.shapeSame=true;R.canShowDirection=q.show!=='filings';
      /* 磁针能拖到任意点后，状态栏也写当前坐标，别还只报快捷点 A。 */
      R.statusText=`在 ${q.probe} 点或当前 (${p.x.toFixed(2)}, ${p.y.toFixed(2)}) 放小磁针：静止时 N 极指向 ${R.angle}°（课堂示意方向）。`
        +`用「${q.show==='field'?'磁感线':q.show==='filings'?'铁屑朝向':'小磁针阵列'}」看磁场；`
        +`小磁针静止时 N 极所指的方向就是该点磁场的方向，换个位置或对调磁极再做一组。`
        +`场景：${({bar:'条形磁体',horseshoe:'蹄形磁体',earth:'地磁场（定性拓展，不是教材演示实验）'})[q.scene]}。`;
      break;}
    case 'poleInteraction':{
      const same=(q.pair==='NN'||q.pair==='SS'),near=q.gap==='near';
      R.pair=q.pair;R.gap=q.gap;R.same=same;
      R.action=same?'相互排斥':'相互吸引';
      R.force=emf((same?-1:1)*(near?1:0.45),2);
      R.swing=emf((same?-1:1)*(near?28:12),1);
      R.statusText=`把 ${q.pair[0]} 极靠近 ${q.pair[1]} 极，${near?'距离较近':'距离较远'}：`
        +`悬挂的磁体${R.action}（示意偏角 ${R.swing}°）。每次只换一端或只改距离，再看一次。`;
      break;}
    case 'oersted':{
      const on=q.power==='on';
      R.power=q.power;R.direction=q.direction;R.on=on;
      R.current=q.current;R.distance=q.distance;R.needleSide=q.needleSide;
      R.angle=em115Deflection(q);
      R.deflect=R.angle===0?'不偏转':(R.angle<0?'向西偏':'向东偏');
      R.statusText=`小磁针上方与小磁针平行的直导线${on?'触接通电':'断电'}，电流${on?q.direction==='north'?'向北':'向南':'无'}：`
        +`磁针${R.deflect}（示意偏角 ${R.angle}°）。断开、通电、对调电源各记一组，自己归纳电流方向跟磁场方向的关系。`;
      break;}
    case 'solenoidField':{
      R.turns=Number(q.turns);R.current=q.current;R.show=q.show;
      R.poleR=q.current==='ccw'?'N':'S';R.poleL=q.current==='ccw'?'S':'N';
      R.needleAngle=q.current==='ccw'?0:180;
      R.strength=emf(R.turns/8,2);
      R.statusText=`从右端看电流环绕方向为${q.current==='ccw'?'逆时针':'顺时针'}、${R.turns} 匝：`
        +`用安培定则先判断两端极性，再盯住小磁针 N 极的指向（管内 S→N、管外 N→S）。匝数只用来看强弱示意，不作定量标尺。`;
      break;}
    case 'solenoidDistribution':{
      R.winding=q.winding;R.current=q.current;
      R.poleR=((q.winding==='a')===(q.current==='ccw'))?'N':'S';
      R.poleL=R.poleR==='N'?'S':'N';
      R.needleAngle=R.poleR==='N'?0:180;
      R.filingsShape=true;R.filingsDirection=false;
      R.statusText=`教材第${({filings:'一',needles:'二',reverse:'三',rewind:'四'})[q.step]}步：`
        +`${q.step==='filings'?'均匀撒铁屑、通电后轻敲玻璃板，看铁屑排成什么形状':
           q.step==='needles'?'在螺线管一端放小磁针，看 N 极指向哪边':
           q.step==='reverse'?'只改变螺线管中电流的方向，再判断两端极性':'只改变绕线方向，再判断两端极性'}。`
        +`铁屑能显出分布形状，但没有 N/S 标记，单凭铁屑定不了方向。`;
      break;}
    case 'electromagnet':{
      const I=q.current==='large'?2:1,N=q.turns==='many'?2:1,C=q.core==='iron'?3:1;
      R.current=q.current;R.turns=q.turns;R.core=q.core;
      /* 转换法示意量：教材不给公式、不给实测数据，只让用吸起大头针多少比较强弱。 */
      R.pins=Math.round(4*I*N*C);R.magnet=emf(I*N*C,2);
      /* 第一百零九节回补：画面按 F.pins 最多画 24 枚，读数不许给到 48 造成「读数画面不同源」。 */
      R.pins=emcl(R.pins,0,24);
      R.statusText=`电流${q.current==='large'?'大':'小'}、匝数${q.turns==='many'?'多':'少'}、插入${({wood:'木棒',copper:'铜棒',iron:'铁棒'})[q.core]}：`
        +`吸起大头针 ${R.pins} 枚（课堂示意量，用来比较磁性强弱）。每次只改电流、匝数、插入的棒三者中的一个。`;
      break;}
    case 'wireForce':{
      const on=q.power==='on',pos=(q.current==='a')===(q.field==='Nup');
      R.current=q.current;R.field=q.field;R.power=q.power;R.level=q.level;
      R.dir=on?(pos?1:-1):0;R.force=emf(R.dir*(q.level==='strong'?2:1),2);
      R.move=on?(R.dir>0?'向右':'向左'):'不动';
      R.statusText=`蹄形磁体${q.field==='Nup'?'N 极在上':'S 极在上'}、电流${q.current==='a'?'由 a 到 b':'由 b 到 a'}`
        +`、${on?'接通':'断开'}电源：导线 ab ${R.move}（示意受力 ${R.force}）。`
        +`只对调电源、只对调磁极、两个同时对调各记一组，自己看力的方向跟谁有关。`;
      break;}
    case 'coilTwist':{
      R.start=q.start;R.power=q.power;
      R.startAngle=q.start==='a'?0:q.start==='b'?90:150;
      /* 乙位置也要能「跑完一组」并记下来：教材图 20.4-5 要求甲乙丙三组齐，
       * 若把乙判成不能动，学生就永远记不满结论闸门要求的三组。 */
      R.equilibrium=90;R.canRun=q.power==='on';
      R.finalAngle=90;R.turn=q.start==='a'?'顺时针转过一个角度':q.start==='b'?'不动（平衡位置）':'逆时针转回平衡位置';
      R.statusText=`图 20.4-5 ${({a:'甲',b:'乙',c:'丙'})[q.start]}位置闭合开关：线圈${R.turn}，`
        +`最后停在平衡位置附近。线框能转过一个角度，但不能持续转动；把三个位置各记一组。`;
      break;}
    case 'motorContinuous':{
      R.mode=q.mode;R.current=q.current;R.field=q.field;R.level=q.level;R.nudge=q.nudge;
      R.spin=((q.current==='a')===(q.field==='Nup'))?1:-1;
      /* 第一百零九节回补：教材「给线圈通电并用手轻推一下」——只刮半周漆皮的线圈停在
   * 绝缘半周时也不会自己起动；nudge 控件之前只对 balance 生效。 */
  const stuck=(q.mode==='balance'||q.mode==='scrape')&&q.nudge==='no';
      R.continuous=(q.mode==='commutator'||q.mode==='scrape')&&!stuck;
      R.canRun=R.continuous||q.mode==='slips'||stuck;
      R.rate=emf((q.level==='strong'?2:1)*(R.continuous?1:0.35),2);
      R.modeName=({scrape:'一端漆皮只刮半周（半周供电）',commutator:'换向器（两个铜半环＋电刷）',
        slips:'两个滑环（没有换向器）',balance:'停在平衡位置'})[q.mode];
      R.statusText=`${R.modeName}${stuck?'，没有用手轻推一下':''}：线圈`
        +`${R.continuous?'能连续转动，转向'+(R.spin>0?'顺时针':'逆时针'):'不能连续转动，在平衡位置附近摆动后停下'}`
        +`（转速为示意量）。换向器在刚转过平衡位置时自动改变线圈中的电流方向，转子是线圈、定子是磁体。`;
      break;}
    case 'inductionCondition':{
      const cut=['leftright','left','right','diagonal','magnet'].includes(q.motion),closed=q.switch==='closed';
      R.switch=q.switch;R.pole=q.pole;R.motion=q.motion;R.cut=cut;R.closed=closed;
      R.hasCurrent=cut&&closed;
      /* 方向由两个自变量共同决定：只改磁极或只改运动方向都反向，两个同时改不变。
       * sense: 向左切割 = -1，向右／左右往复／斜切／磁体动 = +1。 */
      const sense=q.motion==='left'?-1:1;
      R.deflect=R.hasCurrent?(((q.pole==='Nup')===(q.motion!=='magnet'&&sense>0))?1:-1):0;
      R.sense=sense;
      R.deflectName=!R.hasCurrent?'不偏转':R.deflect>0?'向右偏':'向左偏';
      R.statusText=`${closed?'闭合':'断开'}电路、${q.pole==='Nup'?'N 极在上':'S 极在上'}、导线`
        +`${({still:'静止',updown:'顺着磁感线上下动',leftright:'左右切割磁感线',left:'向左切割磁感线',right:'向右切割磁感线',diagonal:'斜着切割磁感线',magnet:'不动、让磁体动'})[q.motion]}：`
        +`灵敏电流计指针${R.deflectName}。静止／顺着磁感线／断开开关各做一组，再换磁极或运动方向看偏转方向。`;
      break;}
    case 'handGenerator':{
      R.speed=q.speed;R.load=q.load;
      R.rotations=q.speed==='fast'?2:1;
      R.brightness=emf(q.speed==='fast'?0.9:0.45,2);
      R.loadName=({lamp:'小灯泡',meter:'灵敏电流计',leds:'两个反向并联的发光二极管'})[q.load];
      R.closed=q.closed==='closed';R.pole=q.pole;R.direction=q.direction;R.freeze=q.freeze;
      R.statusText=`摇动${q.speed==='fast'?'快':'慢'}、接${R.loadName}：`
        +`${q.load==='lamp'?'小灯泡发光，转得越快越亮':q.load==='meter'?'电流计指针左右摆动，说明电流方向在变':'两个二极管交替发光，说明电流方向不断变化'}。`
        +`线圈在磁场中转动切割磁感线产生感应电流，发电机把机械能转化为电能。转速与亮度是示意量。`;
      if(!R.closed)R.statusText+=`断开电路后线圈仍在切割，但电路里没有感应电流。`;
      if(R.pole==='Sup')R.statusText+=`对调磁极后电流方向反过来。`;
      if(R.direction==='ccw')R.statusText+=`反向摇动，换向次序也跟着反过来。`;
      break;}
  }
  R.statusText=R.statusText||'';
  return R;
}
/* 一份时间轴：静止帧 = ph 1；过程帧 u∈[0,T] 由 ph 插值，跑到 T 与静止帧画法逐字同态。 */
function emFrame(kind,p,u){
  const q=emParams(kind,p),R=emPhysics(kind,q),T=emMotionDuration(kind);
  const ph=(u==null||u<0)?1:emcl(u/T,0,1);
  const F={kind:kind,rig:R,geom:EM_VIEW,params:q,u:emf(u==null?T:u,3),phase:emf(ph,4),
    duration:T,statusText:R.statusText,motion:ph<1?{phase:emf(ph,4),rig:R}:null};
  switch(kind){
    case 'fieldDirection':F.needleAngle=emf(emLerp(R.angle-55,R.angle,ph),2);break;
    case 'poleInteraction':F.swing=emf(emLerp(0,R.swing,ph),2);break;
    case 'oersted':F.needleAngle=emf(emLerp(0,R.angle,ph),2);break;
    case 'solenoidField':F.needleAngle=emf(emLerp(180-R.needleAngle,R.needleAngle,ph),2);break;
    case 'solenoidDistribution':F.needleAngle=emf(emLerp(180-R.needleAngle,R.needleAngle,ph),2);
      F.filingsU=emf(ph,3);break;
    case 'electromagnet':F.pins=Math.round(R.pins*ph);break;
    case 'wireForce':F.abX=emf(emLerp(0,R.dir*74*(R.level==='strong'?1.5:1),ph),2);break;
    case 'coilTwist':F.coilAngle=emf(emLerp(R.startAngle,R.finalAngle,ph)
      +(R.canRun?18*Math.sin(ph*Math.PI*2)*(1-ph):0),2);break;
    case 'motorContinuous':F.coilAngle=R.continuous
      ?emf(R.spin*360*R.rate*ph,2)
      :emf(90+62*Math.cos(ph*Math.PI*2)*(1-ph),2);break;
    case 'inductionCondition':{
      const travel=ph*Math.PI*2*(q.motion==='magnet'?1:1);
      F.abX=emf((R.cut&&q.motion!=='magnet')?26*Math.sin(travel):0,2);
      F.magnetX=emf(q.motion==='magnet'?26*Math.sin(travel):0,2);
      F.meterAngle=emf(R.deflect*22*Math.sin(travel),2);break;}
    case 'handGenerator':{
      /* 第一百一十三节：真人拖摇柄写进 q.crank，与自动播放的相位合成同一份转角。
       * 旧判据（u=0.55 正、u=1.65 负、灯亮度不随相位闪）在 q.crank=0 时逐字不变。 */
      const th=360*R.rotations*ph+(q.crank||0)*(R.direction==='ccw'?-1:1);
      F.coilAngle=emf(th,2);
      F.current=emf((R.closed===false?0:1)*(R.pole==='Sup'?-1:1)*Math.sin(th*Math.PI/180)*R.brightness,3);
      /* 第一百零九节回补：交流电的瞬时值仍给电流计／二极管换向用，但灯泡亮度按热惯性后的
       * 平均效果给，不随相位剧烈闪烁；教材只说「转得越快越亮」。 */
      F.lampRatio=emf(Math.min(1,R.brightness*1.2),3);break;}
  }
  /* 第一百零九节：参考站「计算与 DOM 分离」的同一份帧，把磁感线点列／铁屑朝向／
   * 受力方向等画法数值在内核算好，元件层只读不算。 */
  if(typeof em109Augment==='function')em109Augment(kind,q,R,F);
  if(typeof em113Augment==='function')em113Augment(kind,q,R,F);
  if(typeof em115Augment==='function')em115Augment(kind,q,R,F);
  if(typeof em116Augment==='function')em116Augment(kind,q,R,F);
  if(typeof em118Augment==='function')em118Augment(kind,q,R,F);
  F.readout=emReadout(kind,R,F);
  return F;
}
function emReadout(kind,R,F){
  switch(kind){
    case 'fieldDirection':return {'N 极指向 / °（示意）':F.needleAngle,'探测点 x':R.x,'探测点 y':R.y};
    case 'poleInteraction':return {'偏转角 / °（示意）':F.swing,'同名为 1':R.same?1:0,'靠近为 1':R.gap==='near'?1:0};
    case 'oersted':return {'磁针偏角 / °（示意）':F.needleAngle,'通电为 1':R.on?1:0,'电流向北为 1':R.direction==='north'?1:0};
    case 'solenoidField':return {'N 极指向 / °（示意）':F.needleAngle,'匝数':R.turns,'强弱 / 示意':R.strength};
    case 'solenoidDistribution':return {'N 极指向 / °（示意）':F.needleAngle,'铁屑成形为 1':1,'铁屑能定方向为 1':0};
    case 'electromagnet':return {'吸起大头针 / 枚（示意）':F.pins,'磁性强弱 / 示意':R.magnet,'插铁棒为 1':R.core==='iron'?1:0};
    case 'wireForce':return {'导线位移 / 示意':F.abX,'受力 / 示意':R.force,'通电为 1':R.power==='on'?1:0};
    case 'coilTwist':return {'线圈转角 / °（示意）':F.coilAngle,'平衡位置 / °':90,'能持续转为 1':0};
    case 'motorContinuous':return {'线圈转角 / °（示意）':F.coilAngle,'能连续转为 1':R.continuous?1:0,'转向 / 示意':R.spin};
    case 'inductionCondition':return {'指针偏角 / °（示意）':F.meterAngle,'有感应电流为 1':R.hasCurrent?1:0,'切割磁感线为 1':R.cut?1:0};
    case 'handGenerator':return {'线圈转角 / °（示意）':F.coilAngle,'此刻电流 / 示意':F.current,'灯泡亮度 / 示意':F.lampRatio};
  }
  return {};
}
/* 记录行：列名就是中文键，EXP_KINDS 自动从它生成宽表；kind 由骨架过滤掉。 */
function emRecord(kind,F){
  const R=F.rig,q=F.params;
  switch(kind){
    case 'fieldDirection':return {kind,探测点:R.probe,'N 极指向':R.angle+'°（示意）',
      显示方式:({field:'磁感线',filings:'铁屑朝向',needles:'小磁针阵列'})[R.show],磁极:R.pole==='flipped'?'对调后':'原来',
      probe:R.probe,pole:R.pole,show:R.show};
    case 'poleInteraction':return {kind,靠近的两端:R.pair,现象:R.action,距离:R.gap==='near'?'较近':'较远',
      pair:R.pair,gap:R.gap};
    case 'oersted':return {kind,电路:R.on?'通电':'断电','电流方向':R.on?(R.direction==='north'?'向北':'向南'):'无',
      磁针:R.deflect,power:R.power,direction:R.direction};
    case 'solenoidField':return {kind,'环绕电流':R.current==='ccw'?'逆时针':'顺时针',右端极性:R.poleR,
      匝数:R.turns,显示方式:R.show==='needles'?'小磁针':'铁屑',current:R.current,turns:R.turns};
    case 'solenoidDistribution':return {kind,步骤:({filings:'撒铁屑轻敲',needles:'放小磁针',reverse:'改电流方向',rewind:'改绕线方向'})[q.step],
      铁屑排列:'与条形磁体相似',右端极性:R.poleR,'小磁针 N 极':R.needleAngle+'°（示意）',step:q.step};
    case 'electromagnet':return {kind,只改了:{base:'基准',current:'电流',turns:'匝数',core:'插入的棒'}[q.step],
      电流:R.current==='large'?'大':'小',匝数:R.turns==='many'?'多':'少',
      插入的棒:({wood:'木棒',copper:'铜棒',iron:'铁棒'})[R.core],'吸起大头针 / 示意':R.pins,
      step:q.step,current:R.current,turns:R.turns,core:R.core};
    case 'wireForce':return {kind,'电流方向':R.current==='a'?'a→b':'b→a',磁感线方向:R.field==='Nup'?'N 极在上':'S 极在上',
      导线运动:R.move,current:R.current,field:R.field,power:R.power};
    case 'coilTwist':return {kind,起始位置:({a:'图甲',b:'图乙',c:'图丙'})[R.start],观察到的现象:R.turn,
      最后位置:'平衡位置附近',start:R.start};
    case 'motorContinuous':return {kind,方案:({scrape:'只刮半周漆皮',commutator:'换向器',slips:'两个滑环',balance:'平衡位置'})[R.mode],
      能不能连续转:R.continuous?'能':'不能',转向:R.continuous?(R.spin>0?'顺时针':'逆时针'):'—',
      mode:R.mode,continuous:R.continuous};
    case 'inductionCondition':return {kind,电路:R.closed?'闭合':'断开',磁场方向:R.pole==='Nup'?'N 极在上':'S 极在上',
      导体运动:({still:'静止',updown:'顺着磁感线上下',leftright:'左右切割',left:'向左切割',right:'向右切割',diagonal:'斜着切割',magnet:'不动、磁体动'})[R.motion],
      指针:R.deflectName,sw:R.switch,pole:R.pole,motion:R.motion,cut:R.cut};
    case 'handGenerator':return {kind,转速:R.speed==='fast'?'快':'慢',负载:R.loadName,
      观察到的现象:R.load==='lamp'?'小灯泡发光':R.load==='meter'?'指针左右摆动':'两个二极管交替发光',
      speed:R.speed,load:R.load};
  }
  return {kind};
}
function emSolve(kind,p){
  const F=emFrame(kind,p,null);
  return {values:emRecord(kind,F),text:F.statusText,verdict:'',ok:true,frame:F};
}
/* 结论闸门：按每课教材要求给尺，不写成「记满两组」一笔带过。 */
function emConclusionReady(kind,rows){
  const rs=(rows||[]).filter(r=>r&&r.kind===kind);
  const set=k=>new Set(rs.map(r=>r[k]));
  switch(kind){
    case 'fieldDirection':{
      const pts=set('probe'),by={};
      rs.forEach(r=>{by[r.probe]=by[r.probe]||new Set();by[r.probe].add(r.pole)});
      return pts.size>=3&&Object.values(by).some(v=>v.size>=2);}
    case 'poleInteraction':{
      const ps=set('pair');
      return [...ps].some(x=>x==='NN'||x==='SS')&&[...ps].some(x=>x==='NS'||x==='SN');}
    case 'oersted':return set('power').has('off')&&rs.some(r=>r.power==='on'&&r.direction==='north')
      &&rs.some(r=>r.power==='on'&&r.direction==='south');
    case 'solenoidField':return set('current').size>=2&&set('turns').size>=2;
    case 'solenoidDistribution':return set('step').size>=4;
    case 'electromagnet':{
      const st=set('step');
      return st.has('base')&&['current','turns','core'].filter(x=>st.has(x)).length>=2;}
    case 'wireForce':{
      const cs=new Set(rs.map(r=>r.current+'/'+r.field));
      return cs.size>=3&&rs.some(r=>r.power==='on');}
    case 'coilTwist':return set('start').size>=3;
    case 'motorContinuous':{
      const ms=set('mode');
      return ms.has('commutator')&&rs.some(r=>r.continuous)&&rs.some(r=>!r.continuous);}
    case 'inductionCondition':{
      const mot=set('motion'),po=set('pole');
      return rs.some(r=>r.cut&&r.sw==='closed')&&rs.some(r=>!r.cut&&r.sw==='closed')
        &&rs.some(r=>r.cut&&r.sw==='open')&&mot.size>=2&&po.size>=2;}
    case 'handGenerator':return set('speed').size>=2&&set('load').size>=2;
  }
  return rs.length>=2;
}
/* ---- 第一百零九节：参考站功能骨架迁移（生成侧·内核纯函数，不碰 DOM）----
 * ken哥 给四个 seesciencelab.com 页面，要求「内容 表现 功能代码都参考」重构对应实验。
 * 〔厂商作品源码·seesciencelab.com/magnetic-field/js/field.js、/oersted-solenoid/js/field.js、
 *   /electric-motor/js/motor.js、/electromagnetic-induction/js/induct.js，经验总结，中〕
 * 借的是**代码骨架与交互模式**，不是它的定量物理：
 *   field.js 的 clean/inside/relocate/field/trace/lines 纯函数分层、中点法沿场方向积分画磁感线、
 *   对称撒种双向追踪、防止探针插进磁体；main.js 的 state→solve→update 单向数据流、
 *   pointerdown/move + 方向键等效操作、显示复选、记录同一点对比、URL 链接参数、window.__model；
 *   motor.js/induct.js 的「计算与 DOM 分离」「状态params + 一份step推进」「判断练习题库与答案解释」结构。
 * 〔教材规范性·人教版 2024 九全 20.1/20.2/20.4/20.6，强〕仍是初中定性结论。
 * 〔本项目工程判断·弱〕下面的坐标、步长、种子数、弧长、网格都是课堂示意单位；
 *   两端等效磁极只作「算方向的数学表示」，不代表存在孤立磁荷，也不给场强定量标尺。
 * 🔴 明确不搬：B=μ₀I/(2πr)、E=BLv、Φ-t/楞次定律、μT/T/A 数值、3D OrbitControls、
 *   磁铁插线圈与地磁场场景、力矩积分与练习里的高中题型。参考站自己写明「偶极场公式与积分
 *   为拓展内容，不要求初中学生掌握」；这些定量内容只作为「拓展说明」出现在文字里，
 *   不进教材结论、不进学生记录表、不进结论闸门（沿用第九十七节硬规矩）。
 */
const EM109_EXPLORE=Object.freeze({
  /* 拖拽任意点探测取代原来的 5 个固定探测点；方向键步长与命中半径参考 main.js 的键盘等效操作。 */
  /* 第一百一十一节：交互骨架（工具条／记录／链接／说明）扩到第二十章 8 课；
   * probeKinds 仍只有三课能拖探针，别给导轨／线圈课凭空加一个可拖磁针。 */
  kinds:['fieldDirection','oersted','solenoidField','wireForce','coilTwist',
    'motorContinuous','inductionCondition','handGenerator'],
  probeKinds:['fieldDirection','oersted','solenoidField'],
  step:0.1,xMin:-2.8,xMax:2.8,yMin:-2.3,yMax:2.3,
  probeR:0.26,barHalfX:1.12,barHalfY:0.26,pad:0.06,
  /* 第一百一十节：参考站 magnetic-field 的三个可切换场景与 oersted-solenoid 的两个装置场景。
   * 〔厂商作品页面·中〕蹄形磁铁「间隙从上臂 N 到下臂 S」、地磁场「赤道附近 N 端向上、
   * 地理北极上方 N 端朝向地球」；〔本项目工程判断·弱〕极点和半径是课堂示意量。 */
  scenes:['bar','horseshoe','earth'],devices:['wire','solenoid'],
  /* 第一百一十一节〔厂商作品页面·electric-motor／electromagnetic-induction，中〕：
   * 电动机页三场景 wire/motor/quiz、显示复选 field/force/current/labels；
   * 电磁感应页两场景 cut/coil、画面标注复选。这里只搬场景与标注骨架，
   * 三场景对应本课已有的三条教材实验；第二场景用教材已有的「磁体运动」定性结论，
   * 不搬磁通量／楞次定律／匝数场强数值（参考站自述那是高中内容）。 */
  scenesMotor:['wire','coil','motor'],scenesInduct:['cut','magnet'],
  marks:['all','field','force','none'],
  display:['field','filings','needles'],recordsMax:6,
  linkKeys:['step','probe','x','y','pole','show','flip','scene','device','geomag','showField','marks','current','distance','needleSide','power','direction','marks','angle','start','currentLevel','turns','core','probeKey'],
  evidence:'〔厂商作品源码·中〕拖拽／方向键／显示复选／同点记录／链接参数；〔本项目工程判断·弱〕步长与命中范围'
});
/* 参数净化：参考 field.js 的 clean()，坏值一律回默认，不让 URL／拖拽把画面带出边界。 */
function em109Clean(q){
  const C=EM109_EXPLORE,num=(v,d,a,b)=>(v===null||v===''||!Number.isFinite(Number(v)))?d:emcl(Number(v),a,b);
  return {x:num(q&&q.x,0,C.xMin,C.xMax),y:num(q&&q.y,1.25,C.yMin,C.yMax),
    pole:(q&&q.pole)==='flipped'?'flipped':'normal',
    show:C.display.includes(q&&q.show)?q.show:'field',
    scene:C.scenes.includes(q&&q.scene)?q.scene:'bar',
    device:C.devices.includes(q&&q.device)?q.device:'wire',
    geomag:(q&&q.geomag)!=='off'?'on':'off',
    showField:(q&&q.showField)!=='off'?'on':'off'};
}
/* 两端等效磁极的外部方向近似：与第九十七节 emDipoleAngle 同源，这次补出矢量供追踪磁感线用。
 * 只算方向，不给场强数值，也不作场强定量标尺。 */
function em109FieldVector(x,y,flip){
  /* 与第九十七节 emDipoleAngle 逐字同源：flip 只互换等效极点位置，
   * 绝不再额外乘一次符号，否则对调磁极会多转 180°。 */
  const d=1.35,N=flip?-1:1,nx=d*N,sx=-d*N;
  const r1=Math.max(1e-6,Math.pow(Math.hypot(x-nx,y),3)),r2=Math.max(1e-6,Math.pow(Math.hypot(x-sx,y),3));
  const bx=(x-nx)/r1-(x-sx)/r2,by=y/r1-y/r2;
  return {x:emf(bx,4),y:emf(by,4),m:emf(Math.hypot(bx,by),4)};
}
/* 角度约定必须与 emDipoleAngle 一致（atan2(by,bx)、[-180,180]），旧判据与画法全按它写。 */
function em109ProbeAngle(x,y,flip){
  const v=em109FieldVector(x,y,flip);
  return emf(Math.atan2(v.y,v.x)*180/Math.PI,1);
}
/* ---- 第一百一十节：三场景场方向与轮廓（全部只算方向，不给场强数值）----
 * bar 沿用 em109FieldVector（与第九十七节 emDipoleAngle 逐字同源），旧判据零退化。
 * horseshoe：U 形开口朝右，两极面在 (0.5, ±0.72)，上 N 下 S；间隙里场竖直向下，
 *   与参考站「间隙是从上臂 N 极到下臂 S 极，不是沿 U 形实体轮廓走」一致。
 * earth：磁轴与地轴重合的理想偶极剖面，m=(0,-1)，赤道处场向上、地理北极上方场朝向地球；
 *   只作定性拓展场景，不给 μT、不作导航指南针（参考站自己写的模型边界）。
 */
function em109SceneVector(scene,x,y,flip){
  if(scene==='horseshoe'){
    const N=flip?-1:1,nx=0.5,ny=0.72*N;
    const r1=Math.max(1e-6,Math.pow(Math.hypot(x-nx,y-ny),3)),
      r2=Math.max(1e-6,Math.pow(Math.hypot(x-nx,y+ny),3));
    const bx=(x-nx)/r1-(x-nx)/r2,by=(y-ny)/r1-(y+ny)/r2;
    return {x:emf(bx,4),y:emf(by,4),m:emf(Math.hypot(bx,by),4)};
  }
  if(scene==='earth'){
    const r=Math.max(1e-6,Math.hypot(x,y)),md=-y/r;
    const bx=3*md*x/r,by=3*md*y/r+1;
    return {x:emf(bx,4),y:emf(by,4),m:emf(Math.hypot(bx,by),4)};
  }
  return em109FieldVector(x,y,flip);
}
function em109SceneAngle(scene,x,y,flip){
  const v=em109SceneVector(scene,x,y,flip);
  return emf(Math.atan2(v.y,v.x)*180/Math.PI,1);
}
function em109SceneInside(scene,x,y,pad){
  const C=EM109_EXPLORE,p=pad===undefined?C.pad:pad;
  if(scene==='horseshoe'){
    /* U 形实体：左侧竖背 + 上下两臂；磁极间的间隙可以探测。 */
    return (x>-1.5-p&&x<-0.4+p&&Math.abs(y)<0.95+p)
      ||(x>=-0.4-p&&x<0.55+p&&Math.abs(y)>0.55-p&&Math.abs(y)<0.95+p);
  }
  if(scene==='earth')return Math.hypot(x,y)<1.02+p;
  return Math.abs(x)<C.barHalfX+p&&Math.abs(y)<C.barHalfY+p;
}
/* 装置场（奥斯特／螺线管）：定性方向，不给 B=μ₀I/(2πr) 或 μT 数值。
 * 直导线南北放置，电流向北时导线下方装置场向西；反接向东（参考站规律总表）。
 * 螺线管内部沿轴、外部反向，方向由电流环绕方向决定。 */
function em109DeviceVector(device,x,y,q){
  const on=q&&q.power!=='off';
  if(!on)return {x:0,y:0,m:0};
  if(device==='solenoid'){
    const inside=Math.abs(y)<0.62&&Math.abs(x)<1.25;
    const s=(q.current==='cw'?-1:1)*(inside?1:-1);
    const w=emf(1/(1+Math.abs(y)*0.7),3)*(q.turns==='16'?1.35:1);
    return {x:emf(s*w,4),y:0,m:emf(w,4)};
  }
  const s=(q.direction==='north'?-1:1);
  const w=emf(1/(1+Math.abs(x)*0.45),3);
  return {x:emf(s*w,4),y:0,m:emf(w,4)};
}
/* 磁针按「装置场 + 可选地磁」的合场定向（参考站：叠加地磁后磁针不必与蓝色曲线完全同向）。 */
function em109NeedleAngle(device,x,y,q,geomag){
  const v=em109DeviceVector(device,x,y,q),g=geomag==='on'?0.9:0;
  if(!v.m&&!g)return null;  /* 关地磁又断电＝没有确定方向，磁针针尖隐藏，不表示磁针消失 */
  return emf(Math.atan2(v.y+g,v.x)*180/Math.PI,1);
}
/* 磁体内部不可探测：参考 field.js 的 inside/relocate，用同一份轮廓，不另算一套。 */
function em109Inside(x,y,pad){
  const C=EM109_EXPLORE,p=pad===undefined?C.pad:pad;
  return Math.abs(x)<C.barHalfX+p&&Math.abs(y)<C.barHalfY+p;
}
function em109Relocate(p,scene){
  if(!em109SceneInside(scene||'bar',p.x,p.y,0.06))return p;
  const C=EM109_EXPLORE;let best=null,d=Infinity;
  for(let x=C.xMin;x<=C.xMax;x+=0.06)for(let y=C.yMin;y<=C.yMax;y+=0.06){
    const d2=(x-p.x)**2+(y-p.y)**2;
    if(d2<d&&!em109SceneInside(scene||'bar',x,y,0.13)){best={x:emf(x,2),y:emf(y,2)};d=d2}
  }
  return best||{x:0,y:1.25};
}
/* 中点法沿场方向积分（参考 field.js 的 trace）：固定小弧长推进，不表示粒子轨迹或运动速度。 */
function em109Trace(x,y,flip,sign,scene){
  const pts=[[emf(x,2),emf(y,2)]],h=0.06*(sign||1),sc=scene||'bar';
  for(let i=0;i<420;i++){
    const b=em109SceneVector(sc,x,y,flip);if(b.m<1e-8)break;
    const mx=x+h*(b.x/b.m)/2,my=y+h*(b.y/b.m)/2,mid=em109SceneVector(sc,mx,my,flip);
    x+=h*mid.x/(mid.m||1);y+=h*mid.y/(mid.m||1);
    if(Math.abs(x)>3.1||Math.abs(y)>2.45||em109SceneInside(sc,x,y,0.005))break;
    pts.push([emf(x,2),emf(y,2)]);
  }
  return pts;
}
/* 对称撒种、双向追踪（参考 field.js 的 lines）：避免只在一端撒种造成视觉不对称。
 * scene 默认 bar，旧判据 em109FieldLines(false) 仍是 12 条，逐字零退化。 */
function em109FieldLines(flip,scene){
  const sc=scene||'bar',T=(x,y,s)=>em109Trace(x,y,flip,s,sc),out=[];
  if(sc==='horseshoe'){
    /* 从间隙与两臂外侧对称撒种，沿场方向双向追踪。 */
    for(const sy of [0.18,0.42,0.68])for(const s of [1,-1]){
      out.push(T(0.85,s*sy,-1).reverse().concat(T(0.85,s*sy,1).slice(1)));}
    for(const x of [-1.9,1.9])out.push(T(x,0.2,-1).reverse().concat(T(x,0.2,1).slice(1)));
    return out;
  }
  if(sc==='earth'){
    for(const sx of [1.25,1.6,2.0,2.45])for(const s of [1,-1]){
      out.push(T(s*sx,0,-1).reverse().concat(T(s*sx,0,1).slice(1)));}
    for(const sy of [1.25,1.8])for(const s of [1,-1])out.push(T(0,s*sy,-1).reverse().concat(T(0,s*sy,1).slice(1)));
    return out;
  }
  for(const sy of [0.42,0.78,1.22,1.75,2.3])for(const s of [1,-1]){
    const back=T(0,s*sy,-1).reverse();
    out.push(back.concat(T(0,s*sy,1).slice(1)));
  }
  for(const x of [-1.45,1.45])out.push(
    T(x,0.32,-1).reverse().concat(T(x,0.32,1).slice(1)));
  return out;
}
/* 铁屑／小磁针阵列的朝向：固定网格上取同一份场矢量的方向（元件层不自算物理）。 */
function em109Grid(flip,cols,rows,dx,dy,x0,y0,scene){
  const sc=scene||'bar',a=[];
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
    const x=x0+i*dx,y=y0+j*dy;
    a.push({x:emf(x,1),y:emf(y,1),a:em109SceneAngle(sc,(x-360)/72,(300-y)/72,flip)});
  }
  return a;
}
/* 一份帧的过程量：全部由内核算好，元件层只读不算（第一百零一节硬规矩）。 */
function em109Augment(kind,q,R,F){
  F.em109={lines:[],grid:[],forceSide:0,probe:null,deviceLines:[],geomag:'off',showField:'off'};
  if(kind==='fieldDirection'){
    /* 第一百一十节：三场景共用一份「场矢量 → 探针角度／追踪线／格点朝向」，
     * 条形场景仍走旧的 em109FieldVector，旧判据零退化。 */
    const c=em109Clean({x:q.x,y:q.y,pole:q.pole,show:q.show,scene:q.scene});
    const p=em109Relocate({x:c.x,y:c.y},c.scene);
    F.em109.probe={x:p.x,y:p.y,scene:c.scene,
      angle:em109SceneAngle(c.scene,p.x,p.y,c.pole==='flipped'),
      flip:c.pole==='flipped',show:c.show,inside:em109SceneInside(c.scene,p.x,p.y,0.035)};
    if(c.show==='field')F.em109.lines=em109FieldLines(c.pole==='flipped',c.scene);
    if(c.show==='filings'||c.show==='needles')
      F.em109.grid=em109Grid(c.pole==='flipped',7,5,68,58,150,190,c.scene);
  }
  if(kind==='oersted'||kind==='solenoidField'){
    /* 第一百一十节：参考站「直接拖动磁针，探索不同位置的磁场」「叠加地磁」「显示装置磁感线」。
     * 装置场与地磁都只给方向，不给 B=μ₀I/(2πr)、20 μT、3 A 这类数值，也不进记录表。 */
    const c=em109Clean({x:q.x,y:q.y,device:q.device,geomag:q.geomag,showField:q.showField});
    /* solenoidField 本来就是通电螺线管那一课，装置场景由课决定，不再给它一个直导线选项。 */
    const dev=kind==='solenoidField'?'solenoid':c.device,p={x:c.x,y:c.y};
    F.em109.probe={x:p.x,y:p.y,device:dev,
      deviceAngle:(()=>{const v=em109DeviceVector(dev,p.x,p.y,q);
        return v.m?emf(Math.atan2(v.y,v.x)*180/Math.PI,1):null})(),
      angle:em109NeedleAngle(dev,p.x,p.y,q,c.geomag)};
    F.em109.geomag=c.geomag;F.em109.showField=c.showField;F.em109.device=dev;
    if(c.showField==='on'){
      /* 青蓝色装置磁感线：与探针的装置场方向同源，沿方向积分追踪，不另画一套装饰曲线。 */
      const v=em109DeviceVector(dev,p.x,p.y,q);
      if(v.m){
        const a=Math.atan2(v.y,v.x)*180/Math.PI;
        F.em109.deviceLines=[{x:p.x,y:p.y,a:emf(a,1),device:dev}];
      }
    }
  }
  if(kind==='solenoidDistribution'){
    /* 铁屑按「与条形磁体相似」的场方向排列，不再用到中心的方位角 ×0.4 那种放射状螺旋。 */
    F.em109.grid=em109Grid(R.poleR==='S',10,5,44,44,150,205);
    F.em109.lines=em109FieldLines(R.poleR==='S');
  }
  if(kind==='coilTwist'){
    /* 教材图 20.4-5：甲顺时针、乙平衡位置无力矩、丙受力阻碍继续转；断电不受力。 */
    F.em109.forceSide=R.power==='off'?0:(q.start==='a'?1:q.start==='b'?0:-1);
  }
  if(kind==='motorContinuous'){
    F.em109.kickNeeded=(q.mode==='scrape'||q.mode==='balance')&&q.nudge==='no';
    F.em109.fieldShown=q.field;
  }
  if(kind==='inductionCondition'){
    F.em109.motionSense=q.motion==='right'?1:q.motion==='left'?-1:0;
    F.em109.hasSource=false;  /* 教材回路只有灵敏电流计＋开关＋导线，没有电源。 */
  }
  if(kind==='handGenerator'){
    F.em109.steadyBrightness=R.brightness;
  }
  /* 第一百一十一节：参考站两页的「场景切换」与「画面标注」骨架，注入同一份帧。
   * 〔厂商作品页面·中〕motor 页显示复选 field/force/current/labels、induct 页画面标注复选；
   * 〔本项目工程判断·弱〕四档标注只是显隐组合，不给 I/B/v 数值，也不改教材结论。 */
  const SC=EM109_EXPLORE,mk=SC.marks.indexOf(q.marks)>=0?q.marks:'all';
  F.em111={scene:'',marks:mk,fieldShown:mk==='all'||mk==='field',
    forceShown:mk==='all'||mk==='force',currentShown:mk==='all'||mk==='force',
    labelsShown:mk==='all'};
  if(kind==='motorContinuous')F.em111.scene=SC.scenesMotor.indexOf(q.scene)>=0?q.scene:'motor';
  if(kind==='inductionCondition')F.em111.scene=SC.scenesInduct.indexOf(q.scene)>=0?q.scene:'cut';
}
/* 判断练习：借 motor.js/induct.js 的「题库＋选项＋答案＋解释＋展示态」结构，
 * 题目全部是教材定性结论，不给数值、不出高中题型，不进记录表与结论闸门。 */
const EM109_QUIZ=Object.freeze([
  {id:'field',q:'小磁针静止时，哪一端所指的方向规定为该点的磁场方向？',
   o:['N 极','S 极','整根磁针的指向'],a:0,
   e:'教材规定：小磁针静止时 N 极所指的方向就是该点磁场的方向。铁屑能显形状，但没有 N/S 标记，定不了方向。'},
  {id:'oersted',q:'奥斯特实验里，只把电源正负极对调，小磁针会怎样？',
   o:['偏转方向反过来','偏转消失','偏转方向不变'],a:0,
   e:'电流方向改变，电流周围的磁场方向也改变，所以磁针偏转方向反过来。'},
  {id:'wire1',q:'通电导线在磁场中，只对调电源正负极，导线运动方向怎样变？',
   o:['不变','反向','先停一下再同向'],a:1,
   e:'受力方向跟电流方向、磁感线方向都有关系；只改其中一个，受力方向相反。'},
  {id:'wire2',q:'同时对调电源正负极和磁极上下位置，导线运动方向怎样变？',
   o:['反向','不变','不受力'],a:1,
   e:'两个条件同时改变，受力方向不变。'},
  {id:'motor',q:'换向器的作用是什么？',
   o:['增大电流','在线圈刚转过平衡位置时改变电流方向','把磁体固定住'],a:1,
   e:'换向器让线圈刚转过平衡位置就换一次电流方向，才可能持续朝同一方向转动。'},
  {id:'balance',q:'线圈停在平衡位置时通电也不转，为什么？',
   o:['没有电流','两边受力大小相等方向相反且在同一直线上','磁体没磁性'],a:1,
   e:'平衡位置是线圈平面与磁感线垂直的位置，两边受力彼此平衡；用手拨一下离开这个位置才转得起来。'},
  {id:'induce1',q:'下列哪一组能产生感应电流？',
   o:['开关断开、导体左右切割','开关闭合、导体顺着磁感线上下动','开关闭合、导体左右切割磁感线'],a:2,
   e:'要同时满足「闭合电路」和「一部分导体做切割磁感线运动」两个条件。'},
  {id:'induce2',q:'只把磁极上下对调，感应电流方向怎样变？',
   o:['不变','反向','变成没有电流'],a:1,
   e:'感应电流方向跟导体运动方向和磁场方向有关；只改其中一个，电流方向反向。'},
  {id:'generator',q:'手摇发电机工作时的主要能量转化是？',
   o:['电能→机械能','机械能→电能','化学能→电能'],a:1,
   e:'发电机靠电磁感应，转动线圈切割磁感线产生电流，把机械能转化为电能。'},
  {id:'sceneHorse',q:'蹄形磁铁两臂间的间隙里，磁感线方向大致是？',
   o:['沿 U 形实体轮廓绕过去','从上臂 N 极指向下臂 S 极','从下臂 S 极指向上臂 N 极'],a:1,
   e:'磁体外部磁感线从 N 极出发回到 S 极；间隙里是从上臂 N 极到下臂 S 极，不是沿着 U 形实体的轮廓走。'},
  {id:'sceneEarth',q:'把地球看成理想磁偶极子时，赤道附近磁针 N 端大致指向哪里？（拓展场景）',
   o:['朝上','朝下','指向地理北极'],a:0,
   e:'在磁轴与地轴重合的理想模型里，赤道附近外部磁场方向向上，地理北极附近磁场指向地球；这只是定性拓展，不等于真实地磁场。'},
  {id:'oerstedGeomag',q:'奥斯特实验里关掉叠加的地磁、又断开开关，磁针会怎样？（示意模型）',
   o:['一定指北','没有确定方向，针尖隐藏','指向东西'],a:1,
   e:'关掉地磁又断电，水平方向没有可定向的场；示意模型把针尖隐藏表示没有确定方向，不表示磁针真的消失。'}
]);
function em109Quiz(id){return EM109_QUIZ.find(x=>x.id===id)||null}
/* ---- 第一百一十三节：手摇发电机「抓住摇柄转一转」的内核纯函数 ----
 * 证据分级：
 * 〔教材规范性·人教版 2024 九全 20.6，强〕把手摇发电机和小灯泡连成闭合电路，转动摇把
 *   带动线圈在磁场中转动，灯泡发光；转得越快越亮；换灵敏电流计慢慢摇，指针左右摆动；
 *   两个极性相反并联的发光二极管交替发光，说明电流方向不断变化；机械能转化为电能。
 * 〔教材配套课件/教学设计·中偏强〕演示四问＝看构造（蹄形磁体、线圈经电刷接负载、
 *   摇把经皮带带动线圈）、看转速对亮度、看能量转化、用二极管/电流计检验电流方向变化；
 *   讲授要点＝线圈两边 ab、cd 切割方向不同，转过 180° 后方向相反，转一周电流方向变两次，
 *   即交变电流（交流，50 Hz）；转子与定子。
 * 〔外部作品源码·用户提供的《手摇切割磁感应线发电实验.html》，中〕可拖摇柄（捕获相位＋
 *   角差推进）、电流随时间曲线、五段因果链、开关／对调磁极／反向摇动／定格两个位置、
 *   三次观察任务与判断练习；本课件只搬「功能骨架 + 定性表现」，不搬它的页面排版与数值。
 * 〔拓展，不要求初中掌握〕e = NBAω sinθ、Φ = BA cosθ、i = e/R、B(T)、N(匝)、R(Ω)、
 *   mWb、r/min、中性面、磁通量变化率、转矩与能量定量一律不搬，也不进教材结论、
 *   学生记录表与结论闸门；曲线只画方向正负，不给电流单位与刻度数值。
 * 〔本项目工程判断·弱〕摇柄相位、示意角速度档、曲线采样点数与几何全是课堂示意量。
 * 内核只给一帧一份的过程量；元件层与独立交互块只读不算物理。 */
const EM113_CRANK=Object.freeze({
  cx:312,cy:428,r:40,hitR:24,
  chain:['手摇','切割','电动势','有电流','灯亮'],
  traceN:48,trace:{x:648,y:312,w:270,h:120},
  freeze:['none','zero','max'],
  evidence:'〔教材规范性·强〕〔教材配套教学设计·中偏强〕〔外部作品源码·中〕〔本项目工程判断·弱〕'
});
/* 第一百一十四节：把参考作品《手摇切割磁感应线发电实验.html》的「表现」搬成 SVG 几何。
 * 〔厂商/用户作品源码·中〕labGeometry()/coilPoints()/drawMagnet()/drawCoil() 的两块磁极板、
 * 水平磁场线、透视铜色线圈、转轴集流环、摇柄轨迹与配色；〔本项目工程判断·弱〕
 * 所有像素按本课件 930×560 画布重排、磁感线按教材配套规矩改虚线，物理仍只读 emFrame 的同一份帧。
 * 线圈 A/B 有效边的立体投影由内核算好给元件层，画法自己不算物理。 */
const EM113_RIG=Object.freeze({
  cx:312,cy:248,a:76,halfH:72,depthX:22,depthY:11,
  magnets:{left:{x:30,y:150,w:64,h:190},right:{x:530,y:150,w:64,h:190}},
  field:{x1:100,x2:524,gap:32,n:5},
  shaft:{top:328,bottom:386},ringY:[336,348],
  load:{x:540,y:415},sw:440,
  palette:Object.freeze({paper:'#fffef9',ink:'#193b38',muted:'#62736f',teal:'#27776c',
    peach:'#f2b48c',red:'#d85e55',blue:'#3979b9',field:'#75a99c',
    copper:'#9a653e',copperLight:'#efbd78',shaft:'#71837d',
    nFill:'#f9ddd4',sFill:'#dceafa',track:'#b5c2ba'})
});
function em113CoilPoints(deg,g){
  const q=g||EM113_RIG,t=Number(deg||0)*Math.PI/180,s=Math.sin(t),c=Math.cos(t),
    r=n=>Math.round(n*100)/100;
  const A={x:q.cx+q.a*s+q.depthX*c,y:q.cy-q.depthY*c},
        B={x:q.cx-q.a*s-q.depthX*c,y:q.cy+q.depthY*c};
  return {A:{x:r(A.x),y:r(A.y),top:r(A.y-q.halfH),bottom:r(A.y+q.halfH)},
          B:{x:r(B.x),y:r(B.y),top:r(B.y-q.halfH),bottom:r(B.y+q.halfH)}};
}
/* 曲线采样只留 [-1,1] 的示意值，坏值丢掉、最多 48 点，防止把链接或控件状态撑爆。 */
function em113CleanTrace(t){
  if(!Array.isArray(t))return [];
  const out=[];
  for(let i=0;i<t.length&&out.length<EM113_CRANK.traceN;i++){
    const v=Number(t[i]);if(!Number.isFinite(v))continue;
    out.push(emf(Math.max(-1,Math.min(1,v)),3));}
  return out;
}
/* 内核纯函数：把示意采样值换成 SVG 折线点串，元件层不自己插值。 */
function em113TracePoints(vals,g){
  const b=g||EM113_CRANK.trace,x=b.x+12,y=b.y+34,w=b.w-24,h=b.h-52,mid=y+h/2;
  if(!vals||!vals.length)return '';
  return vals.map((v,i)=>emf(x+w*(vals.length===1?1:i/(vals.length-1)),1)+' '
    +emf(mid-v*h/2,1)).join(' ');
}
/* 一帧一份：所有新观察量都由同一份 emFrame 注入，元件层与交互块都读 F.em113。 */
function em113Augment(kind,q,R,F){
  if(kind!=='handGenerator')return;
  const cur=F.current,cut=Math.abs(Math.sin(F.coilAngle*Math.PI/180))>0.1,
    /* 定格＝把「摇到这一瞬间」的位置停住看，不是停着还在发电；因果链按这一瞬间完整点亮。 */
    frozen=(q.freeze||'none')!=='none',
    moving=(q.omega||0)>0||!!F.motion||frozen,closed=R.closed!==false,
    dir=cur>0.02?1:cur<-0.02?-1:0;
  const g=EM113_CRANK.trace;
  F.em113={
    crank:q.crank||0,omega:q.omega||0,direction:R.direction,closed:closed,pole:R.pole,
    freeze:q.freeze||'none',current:cur,dir:dir,cut:cut,moving:moving,
    /* 定性位置标签，不用「中性面／磁通量」这些高中词。 */
    phaseTag:frozen?(q.freeze==='zero'?'定格：电流为 0、即将换向':'定格：电流接近最大')
      :!moving?'摇柄已停':!cut?'电流为 0，即将换向':Math.abs(cur)>0.35?'电流接近最大':'正在转动',
    chain:{motion:moving,cut:moving&&cut,emf:moving&&cut,current:closed&&Math.abs(cur)>0.02,
      output:closed&&Math.abs(cur)>0.02},
    traceN:(q.trace||[]).length,tracePoints:em113TracePoints(q.trace,g),
    traceZero:emf(g.y+34+(g.h-52)/2,1),traceX:g.x+12,traceW:g.w-24,
    /* 第一百一十四节：立体线圈的四个角由同一帧的线圈转角算好，元件层只照着画。 */
    coil:em113CoilPoints(F.coilAngle,EM113_RIG),rig:EM113_RIG
  };
}
/* ---- 第一百一十五节：奥斯特实验重构（参考《电与磁奥斯特实验.html》）----
 * 〔外部作品源码·用户提供的《电与磁奥斯特实验.html》，中〕`solveOersted()`／`drawField()`／
 *   `drawCompass()`／`syncPanel()`：纯函数内核 + state→solve→update 单向数据流、
 *   「① 横截面看磁场环绕 + ② 俯视看磁针偏转」两幅图、深色实时观察栏、四段因果链、
 *   右手定则 SVG、三次对照观察与判断练习、纸白底＋深蓝墨字＋青绿磁场＋铜色电流的配色层级。
 * 〔教材规范性·人教版 2024 九全 20.2，强〕演示装置是「小磁针上方与小磁针平行的直导线」，
 *   触接短时通电，断电／通电／对调电源正负极各做一组；结论只到「电流周围存在磁场，
 *   磁场方向跟电流方向有关」，右手定则只作定性判断。
 * 〔教材配套课件/教学设计·人教版 20.1，中偏强〕磁感线是假想的、用虚线画、每条画一方向箭头；
 *   参考页的绿色圆环是实线/短虚线动画，这里仍按教材规矩画虚线并明写「磁感线（虚线，假想）」。
 * 〔拓展，不要求初中掌握〕参考页的 `B=μ₀I/(2πr)`、`tan α=B导线/B地`、50 μT 地磁、
 *   A/cm/μT 数值读数与偏角公式一律不搬：本课件改作「电流大小／竖直距离／磁针位置」三档
 *   定性示意，不进教材结论、学生记录表与结论闸门。
 * 〔本项目工程判断·弱〕环半径、箭长、偏角基数 38°、三档权重全是课堂示意量；
 *   像素按本课件 960×600 SVG 且右栏已有观察卡重排，由内核配置表给，元件层只读不算。 */
const EM115_OERSTED=Object.freeze({
  palette:Object.freeze({paper:'#f4f3ef',surface:'#fffefa',ink:'#082d4f',muted:'#65737c',
    line:'#dcded9',navy:'#123f63',teal:'#267b78',mint:'#dcebe4',copper:'#c87845',
    copperSoft:'#f5e2d3',red:'#cf574f',blue:'#3979b9',gold:'#e8bd55',green:'#16a34a'}),
  /* 两幅图共用一套版式：左横截面、右俯视，右侧 x≥636 仍是通用观察卡。 */
  layout:Object.freeze({
    left:Object.freeze({x:24,y:112,w:292,h:356,cx:170,cy:288,maxR:104,wireR:18,rings:[0.36,0.65,0.92]}),
    right:Object.freeze({x:326,y:112,w:294,h:356,cx:472,cy:258,R:88,top:136,
      battery:420,switchY:372,ret:602,resistorY:276})
  }),
  /* 第一百一十七节：三条定性下拉改「有范围的进度条」，范围与步长由这一张表给，
   * 宿主 EXPS 的 min/max/step、内核 emParams 的净化、判据的范围核对读同一份口径。 */
  ranges:Object.freeze({
    current:Object.freeze({min:0.5,max:1.5,step:0.1,def:1}),
    distance:Object.freeze({min:0.6,max:1.4,step:0.1,def:1}),
    needleSide:Object.freeze({min:0,max:1,step:1,def:0})
  }),
  /* 深链兼容：旧定性枚举仍可分享／复原，落到范围内等价数值（不进画面读数）。 */
  legacy:Object.freeze({
    current:Object.freeze({small:0.7,middle:1,large:1.3}),
    distance:Object.freeze({near:0.7,middle:1,far:1.3}),
    needleSide:Object.freeze({below:0,above:1})
  }),
  baseAngle:38,
  chain:Object.freeze(['闭合电路','导线中有电流','电流周围产生磁场','小磁针发生偏转']),
  rule:Object.freeze(['右手握住通电直导线，拇指指向电流方向。',
    '弯曲的四指所指方向，就是导线周围磁感线环绕方向。',
    '磁针 N 极沿该处磁场方向受力，因此发生偏转。']),
  tasks:Object.freeze([
    {key:'power',num:'观察 01',title:'通电，看磁针偏转',text:'导线沿南北放置，磁针在导线下方。闭合开关，看 N 极偏向哪边。',label:'闭合开关观察'},
    {key:'reverse',num:'观察 02',title:'换向，看偏转反转',text:'只调换电源正负极，比较电流箭头、磁场环绕和磁针方向。',label:'换向观察'},
    {key:'near',num:'观察 03',title:'靠近，看偏转增大',text:'保持电流不变，把磁针靠近导线，比较偏转角的变化。',label:'靠近导线观察'}
  ]),
  quiz:Object.freeze([
    {id:'q1',q:'1. 奥斯特实验直接说明什么？',o:['只有磁铁周围才有磁场','通电导线周围存在磁场','小磁针能产生持续电流'],a:'b',
     good:'正确。小磁针偏转说明通电导线周围存在磁场，这就是电流的磁效应。',
     bad:'本实验的关键不是磁针有磁性，而是通电导线也能产生磁场。闭合开关再观察。',ret:'闭合开关观察'},
    {id:'q2',q:'2. 只调换电源正负极，其他条件不变，会出现什么现象？',o:['电流方向、磁场方向和磁针偏转方向都反转','磁场方向不变，只有电流变大','磁针一定不再偏转'],a:'a',
     good:'正确。调换正负极会反转电流方向，磁场环绕方向随之反转，磁针偏转也反转。',
     bad:'调换正负极改变的是电流方向。看左侧绿色环绕箭头，再判断磁场方向。',ret:'换向观察'},
    {id:'q3',q:'3. 断开开关后，小磁针为什么会恢复南北指向？',o:['导线仍在产生同样的磁场','磁针失去了所有磁性','电流产生的磁场消失，磁针主要受地磁场作用'],a:'c',
     good:'正确。断电后电流产生的磁场消失，但地磁场仍存在，所以磁针恢复近似南北指向。',
     bad:'磁针的磁性没有消失，地磁场也没有消失。断电只是让电流产生的磁场消失。',ret:'断电观察'}
  ])
});
/* 定性偏角：电流越大、离导线越近偏转越大；磁针移到导线上方时偏转反向；断电归零。
 * 默认三档 middle/middle/below 与旧内核逐字相同（向北 −38°、向南 +38°），旧判据零退化。 */
/* 第一百一十七节：电流／距离两条滑杆是连续示意量（有范围），不再是三档枚举。
 * 距离数值越大＝离导线越远，合场越弱，所以按 1/d 进定性偏角；默认 1/1 仍是 −38°/+38°。 */
function em115Deflection(q){
  if(q.power!=='on')return 0;
  const O=EM115_OERSTED;
  const cur=emcl(Number(q.current)||O.ranges.current.def,O.ranges.current.min,O.ranges.current.max),
    /* 这里的 0.6..1.7 是 1/距离 之后的「合场权重」示意范围，不是滑杆的距离范围。 */
    dist=emcl(1/(Number(q.distance)||O.ranges.distance.def),0.6,1.7);
  const dir=q.direction==='north'?-1:1,side=Number(q.needleSide)>=0.5?-1:1;
  return emf(emcl(O.baseAngle*cur*dist,5,62)*dir*side,1);
}
function em115CurrentTag(v){const x=Number(v)||1;return x<0.85?'较小':x>1.15?'较大':'中等'}
function em115DistanceTag(v){const x=Number(v)||1;return x<0.85?'较近':x>1.15?'较远':'中等'}
function em115Observation(q,R,ew){
  if(q.power!=='on')return '电路断开：导线中没有电流，周围没有电流产生的磁场；小磁针在地磁场作用下指向南北。';
  const side=ew<0?'西':'东',place=Number(q.needleSide)>=0.5?'上方':'下方';
  return `导线${place}的磁场沿东西方向，与地磁场叠加，小磁针 N 极向${side}偏转。`
    +`改变电流方向，偏转也会反转（定性示意）。`;
}
/* 一帧一份：两幅图、深色观察栏、四段因果链、右手定则与观察任务全读 F.em115。 */
function em115Augment(kind,q,R,F){
  if(kind!=='oersted')return;
  const O=EM115_OERSTED,L=O.layout,closed=q.power==='on',inwards=q.direction==='north';
  const ew=!closed||R.angle===0?0:(R.angle<0?-1:1),sgn=inwards?1:-1;
  const hasField=closed,deflection=Math.abs(R.angle);
  const chain=[closed,closed,closed,closed&&R.angle!==0];
  /* 横截面：三圈虚线磁感线，每圈四个切向箭头；角度与箭头全部由内核算好。 */
  const rings=L.left.rings.map((k,i)=>{
    const rad=emf(L.left.maxR*k,1);
    const arrows=[0,1,2,3].map(n=>{
      const a=n*Math.PI/2+(i%2)*Math.PI/4;
      return {x:emf(L.left.cx+rad*Math.cos(a),1),y:emf(L.left.cy+rad*Math.sin(a),1),
        tx:emf(-Math.sin(a)*sgn,3),ty:emf(Math.cos(a)*sgn,3)};
    });
    return {r:rad,arrows:arrows};
  });
  /* 俯视：N 极红针尖沿合场偏转（0°＝正北），B导线 箭长随示意偏角变。 */
  const compass={angle:emf(90-F.needleAngle,1),
    fieldLen:emf(emcl(18+deflection*0.85,18,70),1),
    northX:L.right.cx,northY:emf(L.right.cy-L.right.R*0.58,1)};
  F.em115={
    power:q.power,closed:closed,direction:q.direction,current:q.current,distance:q.distance,
    /* 第一百一十七节：数值给观察卡/滑杆，定性词给中文标签，位置仍给元件层旧的 below/above。 */
    currentTag:em115CurrentTag(q.current),distanceTag:em115DistanceTag(q.distance),
    needleSideNum:Number(q.needleSide)||0,
    needleSide:Number(q.needleSide)>=0.5?'above':'below',
    geomag:q.geomag,showField:q.showField,device:q.device,
    deflection:R.angle,deflectionDeg:deflection,eastWest:ew,
    sideText:ew<0?'西':ew>0?'东':'北',hasField:hasField,inwards:inwards,
    chain:chain,chainOn:chain.filter(Boolean).length,
    observation:em115Observation(q,R,ew),
    currentLabel:!closed?'无电流':inwards?'电流向北 · 垂直纸面向内':'电流向南 · 垂直纸面向外',
    needleLabel:Number(q.needleSide)>=0.5?'磁针在导线上方':'磁针在导线下方',
    title:!closed?'断电，磁针指南北':`通电，N 极向${ew<0?'西':ew>0?'东':'北'}偏转`,
    rings:rings,compass:compass,
    ringRadius:emf(40+emcl(Number(q.distance)||1,0.6,1.4)*24,1),
    quiz:O.quiz,tasks:O.tasks,rule:O.rule,layout:L,palette:O.palette
  };
}
/* ---- 第一百一十六节：通电线圈在磁场中扭转，参考《通电线圈在磁场中的扭动实验.html》----
 * 〔外部作品源码·用户提供的《通电线圈在磁场中的扭动实验.html》，中〕`drawStage()` 的
 *   3D 斜投影 `P(x,y,z)=(cx+scale*(x+.43z), cy-scale*(y-.25z))`、立体 N/S 磁极箱、
 *   匀强磁场线、随角度变的透视铜色线圈四角 A/B/C/D 与绕线纹、固定转轴与支点、
 *   沿四边的电流方向箭头、两条黄色安培力箭头、力矩弯箭头；`drawTopView()` 的顶视图小窗
 *   （俯视线圈、× 流入／· 流出、两力不共线形成力偶）；`stage.pointermove` 拖动画面改角度。
 * 〔教材规范性·人教版 2024 九全 20.4 演示 图 20.4-2/20.4-5，强〕甲乙丙三个起始位置、
 *   平衡位置、靠惯性越过平衡位置后受力阻碍继续转、线框能转过一个角度但不能持续转动，
 *   一句不丢；教材结论、记录表与结论闸门一个字不改。
 * 〔教材配套课件/教学设计·人教版 20.1，中偏强〕磁感线是假想的、用虚线画、每条画一方向箭头；
 *   参考页 15 条实线磁场线这里仍按教材规矩与本项目第一百一十一节统一画 5 条虚线并明写标注。
 * 〔拓展，不要求初中掌握〕参考页 `J/DAMPING/TURNS/LENGTH/AREA`、`force=NBI L`、
 *   `torque=k cos φ`、`α=τ/J−DAMPINGω/J`、N·m/rad·s⁻¹/A/T 数值读数与「中性面」一律不搬，
 *   本项目改作甲乙丙定性观察档，不进教材结论、学生记录表与结论闸门。
 * 〔本项目工程判断·弱〕像素按本课件 930×560 SVG 且右栏已有观察卡重排，
 *   几何由 EM116_TWIST 给、四角由 em116CoilPoints() 算好，元件层只读不算。 */
const EM116_TWIST=Object.freeze({
  palette:Object.freeze({paper:'#f4f3ef',surface:'#fffefa',ink:'#082d4f',muted:'#65737c',
    line:'#dcded9',navy:'#123f63',teal:'#267b78',mint:'#dcebe4',field:'#0e7490',
    nFront:'#c97a80',nSide:'#8d4b55',nTop:'#e8b0b2',nLine:'#a75f68',
    sFront:'#5f8fc4',sSide:'#31567e',sTop:'#a6c6e5',sLine:'#4e84b4',
    copper:'#f6a94a',copperDark:'#a87437',copperSoft:'#fff0b8',coilFill:'#f6a94a',
    force:'#fbbf24',forceInk:'#b7791f',turn:'#16a34a',axle:'#b8c8d5',gold:'#e8bd55'}),
  /* 左主画板（3D 斜投影）、右上顶视小窗、右下「此刻状态」卡，右侧 x≥636 仍是通用观察卡。 */
  stage:Object.freeze({x:24,y:112,w:446,h:344,cx:247,cy:282,scale:62,axleY:1.75,turnY:1.98}),
  /* 审核修正：R=42 时顶视两端的 ×／· 符号会压到小窗顶部图例与底部说明，收到 34。 */
  top:Object.freeze({x:480,y:112,w:140,h:140,cx:550,cy:182,R:34}),
  note:Object.freeze({x:480,y:262,w:140,h:194}),
  coil:Object.freeze({a:1.35,b:1.25}),
  marks:Object.freeze(['all','field','force','none']),
  angleMin:0,angleMax:180,
  /* 参考页的 display 复选（forces/field/current）改作与第一百一十一节同款的四档「画面标注」。 */
  markText:Object.freeze({all:'全部（磁感线／受力／电流／部件名称）',field:'只看磁感线（虚线）',
    force:'只看受力与电流流向',none:'都不标，只留装置'})
});
function em116Project(x,y,z,g){
  return {x:emf(g.cx+g.scale*(x+0.43*z),1),y:emf(g.cy-g.scale*(y-0.25*z),1)};
}
/* 透视铜色线圈：与参考页 `A=P(-a·c,b,-a·s)` 等同，只把 scale/cx/cy 换成本课件画板。
 * deg=0 对应图 20.4-5 甲（线圈平面与磁感线平行），deg=90 对应乙（平衡位置）。 */
function em116CoilPoints(deg,g,c){
  const t=(Number(deg)||0)*Math.PI/180,cs=Math.cos(t),sn=Math.sin(t),a=c.a,b=c.b;
  const P=(x,y,z)=>em116Project(x,y,z,g);
  const A=P(-a*cs,b,-a*sn),B=P(a*cs,b,a*sn),C=P(a*cs,-b,a*sn),D=P(-a*cs,-b,-a*sn);
  const mid=(p,q)=>({x:emf((p.x+q.x)/2,1),y:emf((p.y+q.y)/2,1)});
  return Object.freeze({
    A:A,B:B,C:C,D:D,cos:emf(cs,3),sin:emf(sn,3),
    rightMid:mid(B,C),leftMid:mid(D,A),
    /* 参考页按 sin(angle) 给右/左竖边的前后深浅，让铜色线圈读出立体感。 */
    edgeDepth:[0,sn,-0,0-sn],
    axleTop:P(0,g.axleY,0),axleBottom:P(0,-g.axleY,0),
    turnAt:P(0,g.turnY,0),
    supports:[P(0,1.56,0),P(0,-1.56,0)]
  });
}
/* 立体磁极箱：参考页 `box()` 的 8 个顶点与 3 个可见面，顶点全在内核算好。 */
function em116BoxPoints(x,y,z,dx,dy,dz,g){
  const P=(a,b,d)=>em116Project(a,b,d,g);
  return Object.freeze([
    P(x-dx/2,y-dy/2,z-dz/2),P(x+dx/2,y-dy/2,z-dz/2),
    P(x+dx/2,y+dy/2,z-dz/2),P(x-dx/2,y+dy/2,z-dz/2),
    P(x-dx/2,y-dy/2,z+dz/2),P(x+dx/2,y-dy/2,z+dz/2),
    P(x+dx/2,y+dy/2,z+dz/2),P(x-dx/2,y+dy/2,z+dz/2),
    P(x,y,z+dz/2+0.01)
  ]);
}
/* 5 条水平磁感线（教材规矩：虚线＋每条一个方向箭头），端点同样由内核给。 */
function em116FieldLinePoints(g){
  return Object.freeze([-1.15,-0.58,0,0.58,1.15].map(y=>{
    const a=em116Project(-2.18,y,0,g),b=em116Project(2.18,y,0,g);
    return Object.freeze({a:a,b:b,m:{x:emf((a.x+b.x)/2,1),y:emf((a.y+b.y)/2,1)}});
  }));
}
/* 顶视图：从上往下看线圈只是一条线段，两端是 × 流入／· 流出；两力不共线即形成力偶。 */
function em116TopPoints(deg,t){
  const a=(Number(deg)||0)*Math.PI/180,cs=Math.cos(a),sn=Math.sin(a),R=t.R;
  return Object.freeze({
    right:{x:emf(t.cx+cs*R,1),y:emf(t.cy+sn*R,1)},
    left:{x:emf(t.cx-cs*R,1),y:emf(t.cy-sn*R,1)},
    center:{x:t.cx,y:t.cy},cos:emf(cs,3),sin:emf(sn,3),R:R
  });
}
/* 参考页 `drawStageBadge()` 的「此刻状态」改作定性中文，不出现 N·m／rad·s⁻¹／A／T 数值。
 * 审核修正（第一百一十六节逐格诊断）：静止帧的 deg 恒为 90°（三位置都收敛到平衡位置），
 * 若按 deg 反推甲乙丙，进课甲会写「乙：平衡位置」却画着甲的两条受力箭头，画面与教材
 * 结论打架。状态卡因此按 R.start 给「这一组的教材现象」，deg 只作为「此刻角」反馈拖动。 */
function em116Observation(q,R,deg){
  const now='此刻 '+deg+'°（示意）';
  if(R.power==='off')return Object.freeze({title:'断电：线圈不受力',
    lines:['电路断开，两条竖边','都没有力的作用',now]});
  if(R.start==='b')return Object.freeze({title:'乙：平衡位置',
    lines:['两条竖边仍受力','但两力共线，不扭转',now]});
  if(R.start==='a')return Object.freeze({title:'甲：顺时针扭动',
    lines:['两条竖边电流相反','受力也相反，形成力偶',now]});
  return Object.freeze({title:'丙：越过平衡位置',
    lines:['靠惯性冲过乙位置','所受力阻碍它继续转',now]});
}
function em116Augment(kind,q,R,F){
  if(kind!=='coilTwist')return;
  const G=EM116_TWIST,marks=G.marks.indexOf(q.marks)>=0?q.marks:'all';
  /* 真人拖铜色线圈时 q.angle 是「手动观察角」；覆盖后 F.coilAngle 仍是画面／读数／状态栏
   * 唯一一份真相。旧判据不带 angle（净化为 null）时逐帧播放结果逐字不变。 */
  if(q.angle!==undefined&&q.angle!==null&&q.angle!=='')
    F.coilAngle=emf(emcl(Number(q.angle)||0,G.angleMin,G.angleMax),2);
  const deg=emf(F.coilAngle,2),forceSide=(F.em109||{}).forceSide||0;
  F.em116=Object.freeze({
    deg:deg,start:R.start,power:R.power,marks:marks,forceSide:forceSide,
    fieldShown:marks==='all'||marks==='field',
    forceShown:marks==='all'||marks==='force',
    currentShown:marks==='all'||marks==='force',
    labelsShown:marks==='all',
    coil:em116CoilPoints(deg,G.stage,G.coil),
    top:em116TopPoints(deg,G.top),
    poleBoxes:Object.freeze({N:em116BoxPoints(-2.72,0,0,0.88,3.35,1.9,G.stage),
      S:em116BoxPoints(2.72,0,0,0.88,3.35,1.9,G.stage)}),
    fieldLines:em116FieldLinePoints(G.stage),
    observation:em116Observation(q,R,deg),
    geom:G,palette:G.palette,
    /* 参考页的 flowSign 由电流方向决定；本课教材没有换向器，通电时四边电流方向固定。 */
    flowSign:R.power==='on'?1:0,
    nearBalance:Math.abs(Math.cos(deg*Math.PI/180))<0.035
  });
}
/* ---- 第一百一十八节：通电螺线管磁场表现层（参考《通电螺线管的磁场实验.html》）----
 * 〔教材规范性·人教版 2024 九全 20.2 演示／实验，强〕演示在螺线管两端各放一个小磁针、
 *   硬纸板均匀撒铁屑，通电后看小磁针指向、轻敲纸板看铁屑排列，改变电流方向再观察一次；
 *   分组实验「探究通电螺线管外部的磁场分布」要求把小磁针放到螺线管四周不同位置、
 *   在图上记录小磁针 N 极的方向（这个方向就是该点磁场方向）；教材原文明写
 *   「为使磁场加强，可以在螺线管中插入一根铁棒」，并要求「找出螺线管导线跟电源连接的位置，
 *   弄清螺线管导线中电流方向」；安培定则原文：用右手握住螺线管，让四指指向螺线管中电流
 *   的方向，则大拇指所指的那端就是螺线管的 N 极；结论只到「外部磁场与条形磁体相似、
 *   两端相当于两个磁极、极性与电流方向有关」。
 * 〔教材配套课件/教学设计·人教版 20.1/20.2，中偏强〕磁感线是假想曲线，用虚线画、
 *   每条画一方向箭头，画面明写「磁感线（虚线，假想）」；外部 N→S、内部 S→N；
 *   教学设计建议在管内、管外、两端等有代表性的位置放 4 个以上小磁针。
 * 〔外部作品源码·用户提供的《通电螺线管的磁场实验.html》，中〕`drawSolenoid()` 的
 *   N 匝椭圆（后半透明／前半实线）、每 3 匝电流箭头、空气芯/铁芯变色，
 *   `drawFieldLines()` 的 4 层上下对称闭合虚线＋方向箭头＋内部水平线，
 *   `drawCircuit()` 的完整供电回路（保护电阻／开关／直流电源／铜色电流箭头），
 *   `compassItems()`／`drawCompass()` 的 4 个固定位置小磁针＋金色可拖探针，
 *   `rule-layout` 右手螺旋定则图与 `field-table` 四处磁针 N 极方向对照。
 * 〔厂商作品页面·seesciencelab oersted-solenoid，中〕「切换旋转视角从端面看，朝观察者
 *   一侧为逆时针电流的端面是 N 极；判断时先确定观察的是哪一端」——据此补端面小窗。
 * 〔拓展，不要求初中掌握〕参考页 `solenoidField()` 的偶极场 `m(3x²/r⁵−1/r³)`、
 *   `EARTH_FIELD=.06`、`solveSolenoid()` 的 `strength=current*(turns/12)*(iron?3:1)`、
 *   A 数值读数、磁场相对强度 0.00、长螺线管近似、磁饱和与 `stepNeedle()` 指数趋近
 *   一律不搬：本项目只给「较小／中等／较大」「匝数变多／变少」定性示意，
 *   不进教材结论、学生记录表与结论闸门。
 * 〔本项目工程判断·弱〕像素版式、4 层间距、示意电流档、端面小窗半径全是课堂示意量；
 *   全部由本冻结配置表与下面纯函数算好，元件层只读 F.em118，不另算物理。 */
const EM118_SOLENOID=Object.freeze({
  palette:Object.freeze({paper:'#f4f3ef',surface:'#fffefa',ink:'#082d4f',muted:'#65737c',
    line:'#dcded9',navy:'#123f63',teal:'#267b78',mint:'#dcebe4',copper:'#c87845',
    copperSoft:'#f5e2d3',red:'#cf574f',blue:'#3979b9',gold:'#e8bd55',
    iron:'#aebdc3',ironLine:'#617983',air:'#f4f5ef',airLine:'#b7c1bb'}),
  /* 主画板 x=24..620、y=112..470；右侧 x=636..926 仍是通用观察卡与安培定则卡。 */
  layout:Object.freeze({
    cx:322,cy:236,L:140,R:38,scale:44,
    layers:Object.freeze([20,40,60,80]),
    circuit:Object.freeze({left:182,right:462,topY:374,bottomY:452,
      resistorX:172,switchX:462,batteryX:322,resistorY:413}),
    card:Object.freeze({x:636,y:392,w:290,h:86}),
    end:Object.freeze({cx:556,cy:158,r:30}),
    probe:Object.freeze({x:-1.6,y:-1.5})
  }),
  ranges:Object.freeze({
    currentLevel:Object.freeze({min:0.5,max:1.5,step:0.1,def:1}),
    turns:Object.freeze({min:6,max:18,step:1,def:8})
  }),
  marks:Object.freeze(['all','field','current','none']),
  /* 教材「四周不同位置记录 N 极方向」的四个代表点；dir 是右端为 N 极时 N 极角（0＝向右）。 */
  probes:Object.freeze([
    Object.freeze({key:'right',label:'右端外',x:3.5,y:0,dir:0,line:'磁感线从 N 极出来'}),
    Object.freeze({key:'left',label:'左端外',x:-3.5,y:0,dir:0,line:'磁感线进入 S 极'}),
    Object.freeze({key:'above',label:'正上方',x:0,y:2.05,dir:180,line:'外部由 N 极回到 S 极'}),
    Object.freeze({key:'inside',label:'内部',x:0,y:0,dir:0,line:'内部由 S 极指向 N 极'})
  ]),
  rule:Object.freeze([
    '用右手握住螺线管',
    '四指顺着各匝电流方向',
    '拇指所指那端就是 N 极'
  ]),
  chain:Object.freeze(['闭合电路','线圈中有电流','周围产生磁场','小磁针发生偏转']),
  /* 旧枚举深链兼容（117 节同款）：定性词落回范围内等价数值，不进画面读数。 */
  legacy:Object.freeze({currentLevel:Object.freeze({small:0.7,middle:1,large:1.3})})
});
function em118World(x,y,L){
  const G=L.layout;return {x:emf(G.cx+x*G.scale,1),y:emf(G.cy-y*G.scale,1)};
}
function em118CurrentTag(v){const x=Number(v)||1;return x<0.85?'较小':x>1.15?'较大':'中等'}
/* 4 层上下对称闭合磁感线：每层上下各一条两段二次贝塞尔，端点都在两端极面上，
 * 与参考页 drawFieldLines 同形态；箭头方向按教材「外部 N→S、内部 S→N」。 */
function em118FieldLines(dir,level,show){
  const O=EM118_SOLENOID,G=O.layout,lines=[];
  if(!show)return lines;
  const alpha=emf(emcl(0.38+level*0.16,0.38,0.72),2);
  O.layout.layers.forEach((sp,i)=>{
    const top=G.cy-G.R-sp,bottom=G.cy+G.R+sp,
      iw=emf(1.5+level*0.5,1);
    ['top','bottom'].forEach(side=>{
      const y=side==='top'?top:bottom;
      const d=`M ${G.circuit.right} ${G.cy} Q ${G.cx+G.L+52} ${y} ${G.cx} ${y}`
        +` Q ${G.cx-G.L-52} ${y} ${G.circuit.left} ${G.cy}`;
      /* 外部由 N（右，dir>0）回到 S（左）：箭头在顶端水平线上向左；dir<0 反向。 */
      const a=dir>0?28:-28;
      lines.push({d:d,layer:i,side:side,alpha:alpha,width:iw,
        arrow:{x1:emf(G.cx+a,1),y1:y,x2:emf(G.cx-a,1),y2:y}});
    });
  });
  return lines;
}
/* 立体螺线管：N 匝椭圆的前半实线／后半淡线、每 3 匝一个正面导线电流箭头。 */
function em118Coil(turns,dir,core){
  const O=EM118_SOLENOID,G=O.layout,
    n=Math.round(emcl(Number(turns)||O.ranges.turns.def,O.ranges.turns.min,O.ranges.turns.max)),
    left=G.cx-G.L,step=G.L*2/(n-1),rx=Math.min(11,G.L*2/n*0.38);
  const turnsArr=[];
  for(let i=0;i<n;i++){
    const x=emf(left+i*step,1),front=dir>0?13:-13;
    turnsArr.push({x:x,rx:emf(rx,1),ry:G.R,
      arrow:(i%3===1||n<=8&&i%2===0)
        ?{x:emf(x+rx,1),y1:emf(G.cy-front,1),y2:emf(G.cy+front,1)}:null});
  }
  return {n:n,left:left,right:G.cx+G.L,turns:turnsArr,core:!!core,
    fill:core?O.palette.iron:O.palette.air,stroke:core?O.palette.ironLine:O.palette.airLine,
    body:{x:emf(left-4,1),y:emf(G.cy-G.R*0.55,1),w:emf(G.L*2+8,1),h:emf(G.R*1.1,1)}};
}
/* 四处小磁针：右端为 N 极时右端外/左端外/内部都向右、正上方向左；换向全反；断电指北。 */
function em118Needles(q,dir,closed){
  const O=EM118_SOLENOID,G=O.layout;
  return O.probes.map(p=>{
    const w=em118World(p.x,p.y,O),angle=!closed?90:(dir>0?p.dir:(p.dir+180)%360);
    return {key:p.key,label:p.label,line:p.line,x:w.x,y:w.y,angle:angle,
      note:!closed?'指北（地磁）':(angle===0?'N 极向右':'N 极向左')};
  });
}
/* 完整供电回路：两端引出线、保护电阻、开关、直流电源＋－、铜色电流箭头。 */
function em118Circuit(q,dir,closed){
  const O=EM118_SOLENOID,G=O.layout,C=G.circuit;
  return {left:C.left,right:C.right,topY:C.topY,bottomY:C.bottomY,
    resistorX:C.resistorX,resistorY:C.resistorY,batteryX:C.batteryX,
    closed:closed,dir:dir,plusRight:dir>0,
    arrows:closed?[
      {x1:C.batteryX+45-dir*32,y1:C.bottomY,x2:C.batteryX+45+dir*32,y2:C.bottomY},
      {x1:C.batteryX-45-dir*32,y1:C.bottomY,x2:C.batteryX-45+dir*32,y2:C.bottomY},
      {x1:C.right,y1:C.resistorY+60+dir*16,x2:C.right,y2:C.resistorY+60-dir*16},
      {x1:C.left,y1:C.resistorY-60-dir*16,x2:C.left,y2:C.resistorY-60+dir*16}
    ]:[]};
}
/* 从右端看：逆时针电流那一端是 N 极（seesciencelab 页「旋转视角从端面看」）。 */
function em118EndView(q,dir,closed){
  const O=EM118_SOLENOID,G=O.layout.end;
  return {cx:G.cx,cy:G.cy,r:G.r,dir:dir,closed:closed,
    pole:!closed?'':(dir>0?'N 极':'S 极'),
    winding:dir>0?'逆时针':'顺时针'};
}
function em118Observation(q,dir,closed,core,tag){
  if(!closed)return '断电后螺线管磁场消失，小磁针主要受地磁场作用，指向南北；两端暂不标 N、S 极。';
  return `从右端看电流${dir>0?'逆时针':'顺时针'}，右端为 ${dir>0?'N':'S'} 极、左端为 ${dir>0?'S':'N'} 极；`
    +`电流${tag}${core?'，管内插有铁棒（教材：为使磁场加强）':''}。`
    +`把小磁针放到四周不同位置，记下各处 N 极方向，再看外部磁感线由 N 回到 S、内部由 S 指向 N。`;
}
/* 一帧一份：装置、场线、磁针、回路、端面、安培定则与观察卡全读 F.em118。 */
function em118Augment(kind,q,R,F){
  if(kind!=='solenoidField')return;
  const O=EM118_SOLENOID,closed=q.power!=='off',dir=q.current==='ccw'?1:-1,
    level=emcl(Number(q.currentLevel)||O.ranges.currentLevel.def,
      O.ranges.currentLevel.min,O.ranges.currentLevel.max),
    core=q.core==='iron',turns=Number(q.turns)||O.ranges.turns.def,
    showField=q.showField!=='off',marks=q.marks||'all',tag=em118CurrentTag(level);
  const field=em118FieldLines(dir,level,showField&&closed),
    inner={x1:emf(O.layout.cx-dir*30,1),x2:emf(O.layout.cx+dir*30,1),y:O.layout.cy,
      show:showField&&closed};
  const chain=[closed,closed,closed&&level>0,closed];
  F.em118={
    closed:closed,dir:dir,power:q.power,current:q.current,currentLevel:level,currentTag:tag,
    turns:turns,core:core,marks:marks,showField:showField,
    poleR:dir>0?'N':'S',poleL:dir>0?'S':'N',
    geomag:q.geomag,step:q.step,show:q.show,probeKey:q.probeKey||'custom',
    field:field,inner:inner,coil:em118Coil(turns,dir,core),
    needles:em118Needles(q,dir,closed),circuit:em118Circuit(q,dir,closed),
    endView:em118EndView(q,dir,closed),
    rule:O.rule,chain:chain,chainOn:chain.filter(Boolean).length,
    observation:em118Observation(q,dir,closed,core,tag),
    title:!closed?'断电，没有螺线管磁场':`通电，右端为 ${dir>0?'N':'S'} 极`,
    layout:O.layout,palette:O.palette,ranges:O.ranges
  };
}
