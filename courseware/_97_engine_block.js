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
    case 'solenoidDistribution':one('step',['filings','needles','reverse','rewind'],'filings');one('winding',['a','b'],'a');one('current',['cw','ccw'],'ccw');
      /* 第一百二十节：参考页的通断／磁感线／铁屑显示开关与四个探针预设；
       * 教材顺序是先看铁屑与小磁针，故磁感线默认不显示。 */
      one('power',['on','off'],'on');one('showLines',['on','off'],'off');
      one('showFilings',['on','off'],'on');
      one('probeKey',['right','left','above','inside','custom'],'right');
      q.x=q.x===undefined||q.x===null||q.x===''?1.93:emcl(Number(q.x)||0,EM109_EXPLORE.xMin,EM109_EXPLORE.xMax);
      q.y=q.y===undefined||q.y===null||q.y===''?0:emcl(Number(q.y)||0,EM109_EXPLORE.yMin,EM109_EXPLORE.yMax);break;
    case 'electromagnet':one('step',['base','current','turns','core'],'base');one('current',['small','large'],'small');one('turns',['few','many'],'few');one('core',['wood','copper','iron'],'iron');
      /* 第一百二十节：A／B 同时通断电与三个快捷对照（控制变量法），旧四步一字未动。 */
      one('power',['on','off'],'on');one('preset',['same','current','turns','core'],'same');break;
    case 'wireForce':one('current',['a','b'],'a');one('field',['Nup','Sup'],'Nup');one('power',['on','off'],'on');one('level',['weak','strong'],'weak');one('step',['on','reverse','magnet','both'],'on');break;
    case 'coilTwist':one('start',['a','b','c'],'a');one('power',['on','off'],'on');
      /* 第一百一十六节：参考页「显示复选」与拖画面改角度，默认 null＝仍按教材逐帧播放，
       * 旧判据（三位置终态 90°、甲乙丙现象、读数）逐字不变。 */
      one('marks',EM116_TWIST.marks,'all');
      q.angle=q.angle===undefined||q.angle===null||q.angle===''?null
        :emcl(Number(q.angle)||0,EM116_TWIST.angleMin,EM116_TWIST.angleMax);break;
    case 'motorContinuous':one('mode',['scrape','commutator','slips','balance'],'commutator');one('current',['a','b'],'a');one('field',['Nup','Sup'],'Nup');one('level',['weak','strong'],'weak');one('nudge',['yes','no'],'yes');
      /* 第一百一十一节：参考站 electric-motor 页三场景与「显示」复选，按配置净化。 */
      one('scene',EM109_EXPLORE.scenesMotor,'motor');one('marks',EM109_EXPLORE.marks,'all');
      /* 第一百二十二节：教材「给线圈通电」「闭合开关」的通断由画面里的公共开关元件写，
       * 下方控件区不新增电源下拉；q.angle 与 116 节同款是手动观察角，不进记录表。 */
      one('power',['on','off'],'on');
      q.angle=q.angle===undefined||q.angle===null||q.angle===''||!Number.isFinite(Number(q.angle))?null
        :emcl(Number(q.angle)||0,EM122_MOTOR.angleMin,EM122_MOTOR.angleMax);break;
    /* 第一百零九节回补：教材「感应电流方向跟导体运动方向和磁场方向有关」，
     * left/right 是同一种切割方式的两个方向；旧版只有 leftright 一个，做不出「只改运动方向」。 */
    case 'inductionCondition':one('switch',['closed','open'],'closed');one('pole',['Nup','Sup'],'Nup');one('motion',['still','updown','leftright','left','right','diagonal','magnet'],'leftright');
      /* 第一百二十一节：教材记录表七组快捷对照、手动移动导线 ab 的滑杆／拖拽，
       * 以及电流方向示意曲线；三个教材自变量枚举一字不动。 */
      one('row',['','r1','r2','r3','r4','r5','r6','r7'],'');
      q.drag=emcl(Number(q.drag)||0,-1,1);break;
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
      /* 第一百二十三节：画面里那只电源开关能直接点，状态栏不能还一律写「闭合开关」。 */
      R.statusText=`图 20.4-5 ${({a:'甲',b:'乙',c:'丙'})[q.start]}位置`
        +(q.power==='off'?'断开开关：线圈中没有电流，不受磁场力，不会转动。合上画面里的电源开关再做甲乙丙三组。'
          :`闭合开关：线圈${R.turn}，最后停在平衡位置附近。线框能转过一个角度，但不能持续转动；把三个位置各记一组。`);
      break;}
    case 'motorContinuous':{
      R.mode=q.mode;R.current=q.current;R.field=q.field;R.level=q.level;R.nudge=q.nudge;
      R.spin=((q.current==='a')===(q.field==='Nup'))?1:-1;
      /* 第一百零九节回补：教材「给线圈通电并用手轻推一下」——只刮半周漆皮的线圈停在
   * 绝缘半周时也不会自己起动；nudge 控件之前只对 balance 生效。 */
  const stuck=(q.mode==='balance'||q.mode==='scrape')&&q.nudge==='no';
      /* 第一百二十二节：断开电路＝线圈中没有电流、不受力，不能连续转动；
       * 画面、观察卡、状态栏、读数、记录表仍读同一份 R，不各算一套。 */
      R.closed=q.power!=='off';R.power=q.power;
      R.continuous=R.closed&&(q.mode==='commutator'||q.mode==='scrape')&&!stuck;
      R.canRun=R.closed&&(R.continuous||q.mode==='slips'||stuck);
      R.rate=R.closed?emf((q.level==='strong'?2:1)*(R.continuous?1:0.35),2):0;
      R.modeName=({scrape:'一端漆皮只刮半周（半周供电）',commutator:'换向器（两个铜半环＋电刷）',
        slips:'两个滑环（没有换向器）',balance:'停在平衡位置'})[q.mode];
      R.statusText=R.closed?(q.scene==='wire'
        ?'通电导线受力：导线 ab 中的电流方向或磁感线方向只改一个，受力方向就反过来（教材 20.4 演示）。'
        :q.scene==='coil'
          ?'通电线圈扭转：线圈两边电流方向相反、受力也相反，转到平衡位置就不转了（图 20.4-5）。'
          :`${R.modeName}${stuck?'，没有用手轻推一下':''}：线圈`
            +`${R.continuous?'能连续转动，转向'+(R.spin>0?'顺时针':'逆时针'):'不能连续转动，在平衡位置附近摆动后停下'}`
            +`（转速为示意量）。换向器在刚转过平衡位置时自动改变线圈中的电流方向，转子是线圈、定子是磁体。`)
        :'电路断开：'+(q.scene==='wire'?'导线 ab 中':'线圈中')+'没有电流，'
          +(q.scene==='motor'?'不能连续转动':'没有磁场力')+'（点画面里的电路开关合上）。';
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
  if(typeof em120Augment==='function')em120Augment(kind,q,R,F);
  if(typeof em121Augment==='function')em121Augment(kind,q,R,F);
  if(typeof em122Augment==='function')em122Augment(kind,q,R,F);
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
    /* 第一百二十节放大复核：A/B 并排后每侧最多画 18 枚，旧的单组读数还写 24 枚，
     * 画面与读数不同源；改成三张卡分别读本帧的 A 枚数、B 枚数与是否插铁棒。 */
    case 'electromagnet':return {'A 吸起 / 枚（示意）':F.em120?F.em120.pinsA:0,
      'B 吸起 / 枚（示意）':F.em120?F.em120.pinsB:Math.round(emcl(F.pins||0,0,18)),
      '插铁棒为 1':R.core==='iron'?1:0};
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
      插入的棒:({wood:'木棒',copper:'铜棒',iron:'铁棒'})[R.core],
      '吸起大头针 / 示意':F.em120?F.em120.pinsB:R.pins,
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
  linkKeys:['mode','switch','motion','row','drag','step','probe','x','y','pole','show','flip','scene','device','geomag','showField','marks','current','distance','needleSide','power','direction','marks','angle','start','currentLevel','turns','core','field','showLines','showFilings','preset','probeKey'],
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
    /* 中等档仍是改前那 4 层 [20,40,60,80]；最外层到 80 就到头，
     * 强弱只在同一片区域里改「疏密」，不把磁场的范围画大画小。 */
    layers:Object.freeze([20,40,60,80]),layerMax:80,
    circuit:Object.freeze({left:182,right:462,topY:374,bottomY:452,
      resistorX:172,switchX:462,batteryX:322,resistorY:413}),
    card:Object.freeze({x:636,y:392,w:290,h:86}),
    end:Object.freeze({cx:556,cy:158,r:30}),
    probe:Object.freeze({x:-1.6,y:-1.5}),
    /* 公共可拖磁针用 109 的 ±2.8／±2.3 世界坐标，118 画面用 44px 一档；
     * 这个比例把 109 的四个预设正好折回教材「右端外 3.5／正上方 2.05」两处。 */
    probeK:3.5/1.93
  }),
  ranges:Object.freeze({
    currentLevel:Object.freeze({min:0.5,max:1.5,step:0.1,def:1}),
    turns:Object.freeze({min:6,max:18,step:1,def:8})
  }),
  marks:Object.freeze(['all','field','current','none']),
  /* 课堂示意的「磁场强弱」分档：电流档、匝数、铁芯三项只给等级，不给 B／μT／相对强度数值。
   * 〔教材规范性·人教版 2024 九全 20.2 实验，强〕「为使磁场加强，可以在螺线管中插入一根铁棒」；
   * 〔教材规范性·人教社《5.3 磁场 磁感应强度》教学设计／人教版 20.1 配套提纲，强〕
   *   「磁感线的相对疏密程度表示磁场的强弱」「磁场强的地方曲线密集一些，较弱的地方稀疏一些」
   *   「磁感线是假想曲线，用虚线画，每条一方向箭头，任何两条不相交，一般对称地画一些」；
   * 〔本章复习提纲·中〕增强通电螺线管磁场的三种办法：插入铁芯、增加匝数、增大电流。
   * 〔科普文章·科普中国，经验总结，弱于教材〕「磁感线画几条，没有标准答案……图的条数是人定的，
   *   磁场的强弱大小跟画多画少毫无关系——数铁屑图上的线，数不出磁场强度来」。
   *   据此用同一片区域里 2/4/6 层等间距虚线表示「疏→密」，最外层恒在 80px 处，
   *   并在画面明写「条数不是实测数据」，不让学生把数线当成量场强。
   * 默认 (1,8,空气芯) 落在中等档，4 层 [20,40,60,80] 与改前完全一致，旧判据零退化。 */
  strength:Object.freeze({
    /* 权重取到「任一控件单独拉满或拉到最小都能看出一档变化」，默认档仍是中等。 */
    base:0.30,wCurrent:0.50,wTurns:0.34,wCore:0.30,low:0.25,high:0.55,
    /* layers＝上下各几层（每层上下各 1 条，故条数＝layers×2）：较弱 4 条、中等 8 条、较强 12 条。 */
    grades:Object.freeze([
      Object.freeze({tag:'较弱',layers:2,width:1.5,alpha:0.34,bars:1}),
      Object.freeze({tag:'中等',layers:4,width:2,alpha:0.54,bars:2}),
      Object.freeze({tag:'较强',layers:6,width:3.2,alpha:0.9,bars:3})
    ])
  }),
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
/* 综合强弱示意：三项归一到 0..1 再按课堂示意权重合成，只分三档不量化。
 * 〔本项目工程判断·弱〕base/权重/阈值全是示意量，不是教材给的实测数据。 */
function em118Strength(level,turns,core){
  const O=EM118_SOLENOID,S=O.strength,R=O.ranges,
    a=emcl((emcl(Number(level)||R.currentLevel.def,R.currentLevel.min,R.currentLevel.max)
      -R.currentLevel.min)/(R.currentLevel.max-R.currentLevel.min),0,1),
    t=emcl((Math.round(emcl(Number(turns)||R.turns.def,R.turns.min,R.turns.max))
      -R.turns.min)/(R.turns.max-R.turns.min),0,1),
    i=core?1:0,
    a0=(R.currentLevel.def-R.currentLevel.min)/(R.currentLevel.max-R.currentLevel.min),
    t0=(R.turns.def-R.turns.min)/(R.turns.max-R.turns.min),
    s=emf(emcl(S.base+S.wCurrent*(a-a0)+S.wTurns*(t-t0)+S.wCore*i,0,1),2),
    g=s<S.low?0:s<S.high?1:2;
  return Object.freeze({s:s,grade:g,tag:S.grades[g].tag,layers:S.grades[g].layers,
    width:S.grades[g].width,alpha:S.grades[g].alpha,bars:S.grades[g].bars});
}
/* 同一片区域里等间距排 n 层：最强只到 layerMax，档位只改疏密、不改磁场范围。
 * 中等 4 层正好回到改前 [20,40,60,80]，上下对称且任意两条不相交（教材配套规矩）。 */
function em118LayerOffsets(strength){
  const O=EM118_SOLENOID,G=O.layout,
    n=Math.round(emcl((strength&&strength.layers)||G.layers.length,1,8)),out=[];
  for(let i=1;i<=n;i++)out.push(emf(G.layerMax*i/n,1));
  return Object.freeze(out);
}
/* 随强弱示意档增减「上下对称闭合磁感线」的层数：每层上下各一条两段二次贝塞尔，
 * 端点都在两端极面上，与参考页 drawFieldLines 同形态；
 * 箭头方向按教材「外部 N→S、内部 S→N」，疏密/深浅只作定性示意。 */
function em118FieldLines(dir,level,show,strength){
  const O=EM118_SOLENOID,G=O.layout,lines=[];
  if(!show)return lines;
  const S=strength||em118Strength(level,O.ranges.turns.def,false),
    alpha=S.alpha,iw=S.width;
  em118LayerOffsets(S).forEach((sp,i)=>{
    const top=G.cy-G.R-sp,bottom=G.cy+G.R+sp;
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
/* 画面里真的画出来的那些闭合磁感线（每层上下各两段二次贝塞尔）：
 * 传入当前档的 strength，用与 em118FieldLines 同一份层距，强弱一变线集就跟着变，
 * 公共可拖磁针、装置场虚线与四条规则都读它，不会再出现「画面变了、组件还按旧线」。
 * 不传时回退中等 4 层，旧深链与旧调用形态兼容。 */
function em118FieldGeometry(strength){
  const G=EM118_SOLENOID.layout,segs=[];
  em118LayerOffsets(strength).forEach(sp=>{
    ['top','bottom'].forEach(side=>{
      const y=side==='top'?G.cy-G.R-sp:G.cy+G.R+sp;
      segs.push([[G.circuit.right,G.cy],[G.cx+G.L+52,y],[G.cx,y]]);
      segs.push([[G.cx,y],[G.cx-G.L-52,y],[G.circuit.left,G.cy]]);
    });
  });
  return segs;
}
/* 按磁感线求任一点局部方向（数学角，0＝向右、90＝指北）：
 * 外部取最近贝塞尔采样点的切线，两端轴线带与管内水平带按教材给轴向方向；
 * 断电没有螺线管磁场时返回 null（叠加地磁则指北）；换向整场翻转。
 * 〔本项目工程判断·弱〕这是课堂示意的方向函数，不是 B 的数值计算。 */
function em118FieldDirection(u,v,dir,closed,geomag,strength){
  if(!closed)return geomag==='on'?90:null;
  const O=EM118_SOLENOID,G=O.layout,P=em118World(u,v,O);
  let ang;
  const onAxis=Math.abs(P.y-G.cy)<12&&Math.abs(P.x-G.cx)>G.L-10,
    inner=Math.abs(P.y-G.cy)<G.R*0.6&&Math.abs(P.x-G.cx)<G.L;
  if(onAxis||inner)ang=dir>0?0:180;   /* 两端沿轴、管内 S→N */
  else{
    let best=null,bd=Infinity;
    em118FieldGeometry(strength).forEach(seg=>{
      for(let i=0;i<=120;i++){
        const t=i/120,m=1-t,
          x=m*m*seg[0][0]+2*m*t*seg[1][0]+t*t*seg[2][0],
          y=m*m*seg[0][1]+2*m*t*seg[1][1]+t*t*seg[2][1],
          dx=2*m*(seg[1][0]-seg[0][0])+2*t*(seg[2][0]-seg[1][0]),
          dy=2*m*(seg[1][1]-seg[0][1])+2*t*(seg[2][1]-seg[1][1]),
          d=(x-P.x)**2+(y-P.y)**2;
        if(d<bd){bd=d;best={dx:dx,dy:dy}}
      }
    });
    const s=dir>0?1:-1;
    ang=best?(Math.atan2(-best.dy*s,best.dx*s)*180/Math.PI+360)%360:(dir>0?180:0);
  }
  if(geomag==='on'){
    const r=ang*Math.PI/180;
    ang=(Math.atan2(Math.sin(r)+0.9,Math.cos(r))*180/Math.PI+360)%360;
  }
  return emf(ang,1);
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
  const strength=em118Strength(level,turns,core),
    field=em118FieldLines(dir,level,showField&&closed,strength),
    inner={x1:emf(O.layout.cx-dir*30,1),x2:emf(O.layout.cx+dir*30,1),y:O.layout.cy,
      show:showField&&closed};
  const chain=[closed,closed,closed&&level>0,closed];
  /* 公共可拖磁针（109 节 em97ProbeParts）在这一课的位置与方向：
   * 109 世界坐标按比例折回 118 画面坐标，方向按上面那份磁感线几何算，
   * 全部在这一份帧里定好，元件层与工具条只读不算。 */
  const pk=O.layout.probeK,
    pw={x:emf(emcl(Number(q.x)||0,-2.8,2.8)*pk,2),
      y:emf(emcl(Number(q.y)||0,-2.3,2.3)*pk,2)},
    ppix=em118World(pw.x,pw.y,O),
    pangle=em118FieldDirection(pw.x,pw.y,dir,closed,q.geomag,strength);
  /* 「显示装置磁感线」的青蓝虚线原本按 109 旧坐标系画，会与公共探针脱节；
   * 同帧后处理成同一点、同一方向，仍由 109 的公共画法 em97DeviceFieldParts 画。 */
  if(F.em109&&F.em109.deviceLines&&F.em109.deviceLines.length&&pangle!==null)
    F.em109.deviceLines=[{x:pw.x,y:pw.y,a:pangle,device:'solenoid'}];
  F.em118={
    closed:closed,dir:dir,power:q.power,current:q.current,currentLevel:level,currentTag:tag,
    turns:turns,core:core,marks:marks,showField:showField,strength:strength,
    layerOffsets:em118LayerOffsets(strength),
    poleR:dir>0?'N':'S',poleL:dir>0?'S':'N',
    geomag:q.geomag,step:q.step,show:q.show,probeKey:q.probeKey||'custom',
    field:field,inner:inner,coil:em118Coil(turns,dir,core),
    needles:em118Needles(q,dir,closed),circuit:em118Circuit(q,dir,closed),
    endView:em118EndView(q,dir,closed),
    rule:O.rule,chain:chain,chainOn:chain.filter(Boolean).length,
    probe:Object.freeze({x:pw.x,y:pw.y,k:pk,pix:Object.freeze(ppix),angle:pangle}),
    observation:em118Observation(q,dir,closed,core,tag),
    title:!closed?'断电，没有螺线管磁场':`通电，右端为 ${dir>0?'N':'S'} 极`,
    layout:O.layout,palette:O.palette,ranges:O.ranges
  };
}
/* ---- 第一百二十节：两个教材探究实验的参考作品「表现层＋功能」内核块 ----
 * 参考作品（用户提供的《探究通电螺线管磁场与电磁铁磁性强弱.html》，中）：
 *   实验一 drawFilings/drawFieldLines/drawCircuit1/drawSolenoid1/compassItems/drawCompass1/
 *     probeHandle 拖动与四个预设、磁感线／铁屑显示开关、右端左端极性与探针 N 极读数；
 *   实验二 strengthLayout/drawElectromagnet/drawPaperclip/compareElectromagnets/
 *     三个快捷对照、恢复相同条件、同时通断电、记录本次对照与清空记录、A/B 条件卡。
 * 【教材依据 · 四段对应】
 * ① 教材原文〔人教版 2024 九全 20.2 实验，强〕「探究通电螺线管外部的磁场分布」：
 *    在玻璃板上装好螺线管、板面均匀撒满铁屑，通电后轻敲玻璃板，观察铁屑分布；
 *    在螺线管一端放小磁针判断 N、S 极；改变电流方向、改变绕线方向后重复判断。
 *    〔人教版 2024 九全 20.3／配套课件与教学设计，强〕「探究影响电磁铁磁性强弱的因素」：
 *    实验方法为控制变量法与转换法；根据吸引大头针／曲别针／铁钉的多少判断磁性强弱；
 *    匝数一定时电流越大磁性越强，电流一定时匝数越多磁性越强；器材含学生电源、
 *    电流表、滑动变阻器、开关、导线、大头针；匝数对照时把不同匝数的电磁铁串联保证电流相等。
 *    〔教材配套教学设计·人教版 20.1，中偏强〕「双显影：小磁针定方向，铁屑定形状」，
 *    「照着铁屑排列画带箭头的假想曲线」，「磁感线是假想的、用虚线画、每条一箭头、
 *    不相交、一般对称地画一些」；〔科普/教学设计，中〕先观察铁屑与小磁针再打开磁感线，
 *    避免把画出来的线当成直接实验事实。
 * ② 装置与器材：实验一有机玻璃板＋铁屑＋螺线管＋小磁针＋保护电阻＋开关＋低压直流电源；
 *    实验二 A／B 两台并排电磁铁（竖立铁芯＋横向椭圆绕线）＋一盒回形针（教材的大头针／曲别针）
 *    ＋中间对照分隔线；A 固定为教材基准组，B 为当前组，并排只为方便比数量，
 *    画面明写「并排对照示意，不是教材原装置照片」，教材原装置是串联不同匝数的电磁铁。
 * ③ 控件与记录：实验一保留教材四步／绕线方向／电流方向，补通断、磁感线／铁屑显示、
 *    四个探针预设与拖动；记录表仍是「步骤／铁屑排列／右端极性／小磁针 N 极」四列。
 *    实验二保留基准／只改电流／只改匝数／只换棒四步，补同时通断电、快捷对照、
 *    控制变量判定（差异数 0／1／>1）与画面里的多组对照记录，不给 A／匝数／相对强度数值。
 * ④ 判据：画面锚点、内核纯函数同源、教材边界、真人控件、全范围网格、反例课、0 相压。
 * 【不搬（拓展，不要求初中掌握）】参考作品的 EARTH_FIELD=.06、偶极场 m(3x²/r⁵−1/r³)、
 *   bx/by/magnitude、1.5 A 与 0.00 相对强度读数、strength=current*(turns/10)*(iron?2.5:1)、
 *   pins=round(strength*3)、stepAngle/stepValue 指数趋近、深色右栏与判断练习、教师提示。
 *   右栏只做中学三步，非做中学表现一律进 SVG 画面；磁感线统一 6 4 虚线并标「虚线，假想」。
 * 〔本项目工程判断·弱〕像素版式、铁屑网格抖动、示意针数、相对强弱格数全是课堂示意量。 */
const EM120_EXPLORE=Object.freeze({
  palette:Object.freeze({paper:'#f4f3ef',surface:'#fffefa',ink:'#082d4f',muted:'#65737c',
    line:'#dcded9',navy:'#123f63',teal:'#267b78',mint:'#dcebe4',copper:'#c87845',
    copperSoft:'#f5e2d3',red:'#cf574f',blue:'#3979b9',gold:'#e8bd55',
    iron:'#aebdc3',ironLine:'#617983',air:'#f4f5ef',airLine:'#b7c1bb',
    wood:'#d9b483',woodLine:'#8a6a43',copperBar:'#c87845',copperBarLine:'#8a4f2c'}),
  /* 实验一沿用第一百一十八节那套已被放大复核过的螺线管布局，
   * 这样 em118FieldLines/Coil/Circuit/Needles/FieldDirection 与元件画法可直接复用，
   * 同一章三课（观察磁场／外部磁场分布／电磁铁）的装置表现不会各画一套。 */
  field:Object.freeze({
    showLines:Object.freeze(['on','off']),showFilings:Object.freeze(['on','off']),
    probes:Object.freeze([
      Object.freeze({key:'right',label:'右端外',x:3.5,y:0}),
      Object.freeze({key:'left',label:'左端外',x:-3.5,y:0}),
      Object.freeze({key:'above',label:'正上方',x:0,y:2.05}),
      Object.freeze({key:'inside',label:'内部对比',x:0,y:0})
    ]),
    /* 网格步长按本课 596px 画板收过（参考页 canvas 1048px 用 .55/.52，
     * 直接搬会把大半铁屑切在画板外，只剩 51 粒；这里约 140 粒）。 */
    filings:Object.freeze({ix:8,iy:6,stepX:.36,stepY:.34,lenMin:4,lenMax:9,innerX:1.75,innerY:.58}),
    k:3.5/1.93
  }),
  /* 实验二：A 固定为教材基准组（电流小／匝数少／铁棒），B 是当前组；
   * 三档只是定性示意，不给公式、不给 A 或匝数数值。 */
  strength:Object.freeze({
    base:Object.freeze({current:'small',turns:'few',core:'iron'}),
    presets:Object.freeze(['same','current','turns','core']),
    coreNames:Object.freeze({wood:'木棒',copper:'铜棒',iron:'铁棒'}),
    currentNames:Object.freeze({small:'小',large:'大'}),
    turnsNames:Object.freeze({few:'少',many:'多'}),
    maxPins:18,maxRecords:4,
    layout:Object.freeze({a:190,b:454,mid:322,coreTop:156,coreBottom:330,
      coreW:30,coilRx:44,coilRy:6,trayY:404,barY:440,barW:132})
  })
});
function em120Hash(n){const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)}
/* 铁屑阵列：断电时无规则取向（hash 定角，同一帧稳定），通电后沿该处磁场方向排短线。
 * 角度只由第一百一十八节那份磁感线几何给，元件层不再另算物理。 */
function em120Filings(show,closed,dir,strength){
  const C=EM120_EXPLORE.field.filings,O=EM118_SOLENOID,G=O.layout,out=[];
  if(!show)return out;
  for(let ix=-C.ix;ix<=C.ix;ix++)for(let iy=-C.iy;iy<=C.iy;iy++){
    const x=ix*C.stepX+(em120Hash(ix*31+iy*17)-.5)*.16,
      y=iy*C.stepY+(em120Hash(ix*13-iy*29)-.5)*.14,seed=ix*41+iy*73;
    if(Math.abs(x)<C.innerX&&Math.abs(y)<C.innerY)continue;
    const P=em118World(x*EM120_EXPLORE.field.k,y*EM120_EXPLORE.field.k,O);
    if(P.x<30||P.x>612||P.y<118||P.y>368)continue;
    const a=closed?em118FieldDirection(x*EM120_EXPLORE.field.k,y*EM120_EXPLORE.field.k,
      dir,true,'off',strength):em120Hash(seed)*Math.PI*2;
    const len=C.lenMin+em120Hash(seed+2)*(C.lenMax-C.lenMin);
    out.push(Object.freeze({x:emf(P.x,1),y:emf(P.y,1),a:emf(a,1),len:emf(len,1),seed:seed}));
  }
  return Object.freeze(out);
}
/* 控制变量判定（参考页 compareElectromagnets 的教材化等价）：
 * 只改一项才能据此判断是哪个因素影响磁性；多项同时改要给黄色提示。 */
function em120Compare(a,b,pinsA,pinsB){
  const S=EM120_EXPLORE.strength,diffs=[];
  if(a.current!==b.current)diffs.push('电流');
  if(a.turns!==b.turns)diffs.push('匝数');
  if(a.core!==b.core)diffs.push('插入的棒');
  if(!diffs.length)return Object.freeze({valid:true,diffs:Object.freeze([]),kind:'same',
    text:'A、B 条件完全相同，吸起大头针数量相同，可作为对照起点。'});
  if(diffs.length>1)return Object.freeze({valid:false,diffs:Object.freeze(diffs),kind:'multi',
    text:`当前同时改变了${diffs.join('、')}，不能仅据此判断是哪一个因素影响磁性。`});
  const stronger=pinsA===pinsB?'相同':pinsA>pinsB?'A 更强':'B 更强';
  return Object.freeze({valid:true,diffs:Object.freeze(diffs),kind:diffs[0],
    text:`只改变了${diffs[0]}：${stronger}。比较吸起大头针的数量，判断${diffs[0]}对磁性强弱的影响。`});
}
/* 教材「转换法」示意针数：只给能比较多少的示意枚数，不给公式、不给实测值、不给相对强度。 */
function em120Pins(cur,turns,core){
  /* 与 emPhysics('electromagnet') 的 R.pins 同一份示意算法，否则 A（基准）与 B（当前）
   * 条件完全相同时会出现「9 枚 vs 12 枚」，把对照起点画坏了。 */
  const I=cur==='large'?2:1,N=turns==='many'?2:1,C=core==='iron'?3:core==='copper'?1:1,
    n=Math.round(4*I*N*C);
  return Math.round(emcl(n,0,EM120_EXPLORE.strength.maxPins));
}
function em120Unit(key,cur,turns,core,pins){
  const S=EM120_EXPLORE.strength;
  return Object.freeze({key:key,current:cur,turns:turns,core:core,pins:pins,
    label:`电流${S.currentNames[cur]}／${S.turnsNames[turns]}匝／${S.coreNames[core]}`,
    tag:`${S.currentNames[cur]}电流 · ${S.turnsNames[turns]}匝 · ${S.coreNames[core]}`});
}
function em120Observation(kind,q,R,F,O){
  if(kind==='solenoidDistribution'){
    if(!O.closed)return '断开开关后螺线管磁场消失，铁屑无规则取向；闭合开关并轻敲玻璃板再看形状。';
    return `铁屑沿磁场方向排成曲线，形状与条形磁体相似；铁屑没有 N/S 标记，`
      +`只显形状、定不了方向，要放小磁针看 N 极。右端为 ${R.poleR} 极、左端为 ${R.poleL} 极；`
      +`改变电流方向或绕线方向，两端极性会跟着变。`;
  }
  const A=O.a,B=O.b,C=O.compare;
  return `A（教材基准组）吸起 ${A.pins} 枚、B（当前组）吸起 ${B.pins} 枚（课堂示意量）。`
    +C.text+` 磁性强弱看不见，用吸起大头针的多少来比较（转换法）；每次只改一个条件（控制变量法）。`;
}
/* 一帧一份：两课各自把画面、读数、判定算好挂到 F.em120，元件层与独立块只读不算。 */
function em120Augment(kind,q,R,F){
  if(kind!=='solenoidDistribution'&&kind!=='electromagnet')return;
  const C=EM120_EXPLORE;
  if(kind==='solenoidDistribution'){
    const G=EM118_SOLENOID.layout,O=EM118_SOLENOID,
      closed=q.power!=='off',dir=R.poleR==='N'?1:-1,
      showLines=q.showLines!=='off',showFilings=q.showFilings!=='off',
      strength=em118Strength(1,8,false),
      field=em118FieldLines(dir,1,showLines&&closed,strength),
      filings=em120Filings(showFilings,closed,dir,strength),
      pk=C.field.k,
      px=emf(emcl(Number(q.x)||0,-2.8,2.8)*pk,2),
      py=emf(emcl(Number(q.y)||0,-2.3,2.3)*pk,2),
      ppix=em118World(px,py,O),
      pangle=closed?em118FieldDirection(px,py,dir,true,'off',strength):null,
      inner={x1:emf(G.cx-dir*30,1),x2:emf(G.cx+dir*30,1),y:G.cy,show:showLines&&closed};
    /* 公共可拖磁针（109 节 em97ProbeParts）与画面、工具条、装置场虚线同读这一份帧。 */
    if(F.em109&&F.em109.deviceLines&&F.em109.deviceLines.length&&pangle!==null)
      F.em109.deviceLines=[{x:px,y:py,a:pangle,device:'solenoidDistribution'}];
    F.em120=Object.freeze({
      kind:kind,closed:closed,dir:dir,step:q.step,winding:q.winding,current:q.current,
      poleR:R.poleR,poleL:R.poleL,needleAngle:R.needleAngle,
      showLines:showLines,showFilings:showFilings,probeKey:q.probeKey||'right',
      strength:strength,field:field,inner:inner,filings:filings,
      coil:em118Coil(8,dir,false),circuit:em118Circuit(q,dir,closed),
      needles:em118Needles(q,dir,closed),
      probe:Object.freeze({x:px,y:py,pix:Object.freeze(ppix),angle:pangle}),
      layout:G,palette:C.palette,ranges:C.field,
      observation:em120Observation(kind,q,R,F,{closed:closed}),
      title:closed?'通电：铁屑显出形状，小磁针显出方向':'断电，铁屑取向杂乱'
    });
    return;
  }
  const S=C.strength,closed=q.power!=='off',A=S.base,
    B={current:q.current,turns:q.turns,core:q.core},
    pinsA=closed?em120Pins(A.current,A.turns,A.core):0,
    /* B 的针数沿用 emFrame 的相位动画 F.pins（旧判据依赖 R.pins*ph），不另算一份；
     * 但画面每侧最多画 maxPins 枚，读数必须一起封顶，否则「B 24 枚、画面只亮 18 枚」。 */
    pinsB=closed?Math.round(emcl(Math.round(F.pins||0),0,S.maxPins)):0,
    a=em120Unit('a',A.current,A.turns,A.core,pinsA),
    b=em120Unit('b',B.current,B.turns,B.core,pinsB),
    cmp=em120Compare(A,B,pinsA,pinsB);
  F.em120=Object.freeze({
    kind:kind,closed:closed,step:q.step,preset:q.preset||'same',power:q.power,
    a:a,b:b,compare:cmp,pinsA:pinsA,pinsB:pinsB,
    coreNames:S.coreNames,layout:S.layout,palette:C.palette,ranges:S,
    observation:em120Observation(kind,q,R,F,{a:a,b:b,compare:cmp}),
    title:closed?`A 吸起 ${pinsA} 枚，B 吸起 ${pinsB} 枚`:'同时断电，回形针落下'
  });
  /* 第一百二十节放大复核：旧状态栏是单组 24 枚的示意量，与 A/B 并排画面最多 18 枚不同源。
   * emSolve 读 F.statusText、emRecord 与 emReadout 也读同一帧，这里只覆盖本帧文本。 */
  F.statusText=closed
    ?`A（教材基准组）吸起 ${pinsA} 枚、B（当前组）吸起 ${pinsB} 枚（课堂示意量，用来比较磁性强弱）。每次只改电流、匝数、插入的棒三者中的一个。`
    :'同时断电，A、B 的回形针都落回托盘（课堂示意量）。每次只改电流、匝数、插入的棒三者中的一个。';
}
/* ---- 第一百二十一节：探究什么情况下磁可以生电，参考《研究手摇发电机》同源表现与交互 ----
 * 〔教材规范性·人教版 2024 九全 20.6 实验，强〕导线 ab 水平置于蹄形磁体 N/S 极缝里，
 *   与灵敏电流计、开关组成闭合回路；按表格分别让导线静止、顺着磁感线上下动、左右切割、
 *   斜着动、断开开关再动，以及导线不动让磁体动，记「开关／磁场方向／运动方向／指针偏转」。
 *   结论：闭合电路的一部分导体做切割磁感线运动才产生感应电流；方向与磁场方向、切割方向有关。
 * 〔教材配套教学设计·人教版 20.6，中偏强〕「五动法」与「双反向」，并明确把手摇发电机作为
 *   「从切一下到一直切」的升维环节 —— 两课物理机制同源，但课本装置与探究目的不同。
 * 〔外部作品源码·用户提供的《手摇切割磁感应线发电实验.html》，中〕纸白实验台＋淡粉 N／淡蓝 S
 *   磁极板＋虚线磁场＋铜色导体＋可拖摇柄＋电流方向随时间曲线＋因果链；113/114 节已落地。
 * 〔本项目工程判断·弱〕本课像素、七组快捷对照、拖拽与相位合成方式都是课堂示意量。
 * 〔拓展，不要求初中掌握〕右手定则、磁通量、e=Blv、中性面、B／μT 数值一律不进画面与结论。 */
const EM121_INDUCTION=Object.freeze({
  /* 与 EM113_RIG.palette 同一份纸白／淡粉／淡蓝／墨绿／青绿配色，同章两课不各画一套。 */
  palette:Object.freeze({paper:'#fffef9',ink:'#193b38',muted:'#62736f',teal:'#27776c',
    peach:'#f2b48c',red:'#d85e55',blue:'#3979b9',field:'#75a99c',
    copper:'#9a653e',copperLight:'#efbd78',shaft:'#71837d',
    nFill:'#f9ddd4',sFill:'#dceafa',track:'#b5c2ba',line:'#e6e9df'}),
  layout:Object.freeze({
    paper:Object.freeze({x:20,y:96,w:606,h:390}),
    cx:330,cy:280,gap:130,
    /* 上下两块磁极板＝蹄形磁体的上下两臂；磁感线竖直，教材「上 N 下 S」「磁感线竖直向下」。 */
    magnets:Object.freeze({
      top:Object.freeze({x:190,y:158,w:280,h:40}),
      bottom:Object.freeze({x:190,y:362,w:280,h:40})}),
    frame:Object.freeze({x:150,y:150,w:360,h:260}),
    ab:Object.freeze({half:46,dragMax:26,hitR:30}),
    /* 电流计画在下磁极板右侧之外（板右端 470），不能让表盘压进磁体里。
     * 放大复核：原来 x=510，表盘左沿 448 会盖住下磁极板右上角。 */
    meter:Object.freeze({x:550,y:340}),
    sw:Object.freeze({x:136,y:400,w:56,h:26}),
    trace:Object.freeze({x:648,y:312,w:270,h:120}),
    chain:Object.freeze({x:648,y:442,w:52,h:22,step:56}),
    title:Object.freeze({x:330,y:116})
  }),
  chain:Object.freeze(['闭合电路','切割运动','产生电流','指针偏转']),
  /* 教材实验记录表的四列：开关／磁场方向／导体运动方向／指针偏转。
   * 七组用现有三个自变量枚举组合，不新造教材里没有的档位；指针列读同一份内核判定，
   * 不把外部题目的绝对左右（取决于电流计接线）硬抄成课件结论。 */
  rows:Object.freeze([
    Object.freeze({key:'r1',label:'断开 · 上N下S · 向右',sw:'open',pole:'Nup',motion:'right'}),
    Object.freeze({key:'r2',label:'闭合 · 上N下S · 向右',sw:'closed',pole:'Nup',motion:'right'}),
    Object.freeze({key:'r3',label:'闭合 · 上N下S · 向左',sw:'closed',pole:'Nup',motion:'left'}),
    Object.freeze({key:'r4',label:'闭合 · 上N下S · 顺着磁感线',sw:'closed',pole:'Nup',motion:'updown'}),
    Object.freeze({key:'r5',label:'闭合 · 上S下N · 向右',sw:'closed',pole:'Sup',motion:'right'}),
    Object.freeze({key:'r6',label:'闭合 · 上S下N · 向左',sw:'closed',pole:'Sup',motion:'left'}),
    Object.freeze({key:'r7',label:'闭合 · 上N下S · 静止',sw:'closed',pole:'Nup',motion:'still'})
  ]),
  traceN:48,
  evidence:'〔教材规范性·强〕〔教材配套教学设计·中偏强〕〔外部作品源码·中〕〔本项目工程判断·弱〕'
});
/* 采样只留 [-1,1] 的示意值，与 113 节摇柄曲线同一份净化规矩。 */
function em121CleanTrace(t){
  if(!Array.isArray(t))return [];
  const out=[];
  for(let i=0;i<t.length&&out.length<EM121_INDUCTION.traceN;i++){
    const v=Number(t[i]);if(!Number.isFinite(v))continue;
    out.push(emf(Math.max(-1,Math.min(1,v)),3));}
  return out;
}
/* 内核纯函数：示意采样值 → SVG 折线点串，元件层只照着画，不自己插值。 */
function em121TracePoints(vals){
  const b=EM121_INDUCTION.layout.trace,x=b.x+12,y=b.y+34,w=b.w-24,h=b.h-52,mid=y+h/2;
  if(!vals||!vals.length)return '';
  return vals.map((v,i)=>emf(x+w*(vals.length===1?1:i/(vals.length-1)),1)+' '
    +emf(mid-v*h/2,1)).join(' ');
}
function em121RowName(key){
  const r=EM121_INDUCTION.rows.find(x=>x.key===key);return r?r.label:'—';
}
function em121Observation(q,R,F,O){
  const S=EM121_INDUCTION;
  return `教材记录表：开关${R.closed?'闭合':'断开'}、磁场${q.pole==='Nup'?'上 N 下 S':'上 S 下 N'}、`
    +`导线${({still:'静止',updown:'顺着磁感线上下动',leftright:'左右切割',left:'向左切割',
        right:'向右切割',diagonal:'斜着切割',magnet:'不动、磁体动'})[q.motion]}，`
    +`灵敏电流计指针${R.deflectName}（课堂示意，接法不同左右会互换）。`
    +`当前快捷对照：${em121RowName(O.row)}。只看相对方向：改运动方向或改磁极都反向，两个同时改不变。`;
}
/* 一帧一份：拖拽／滑杆与自动播放合成同一份过程帧，旧帧在 q.drag=0 时逐字不变。 */
function em121Augment(kind,q,R,F){
  if(kind!=='inductionCondition')return;
  const S=EM121_INDUCTION,G=S.layout,
    d=emcl(Number(q.drag)||0,-1,1),manual=Math.abs(d)>0.001,
    travel=F.phase*Math.PI*2,
    /* 拖拽＝把过程帧手动拨到某一瞬间，与 113 节 q.crank 合成转角同一套做法；
     * 不改 R.hasCurrent／R.deflect（教材自变量仍由开关、磁极、运动方式三个下拉决定）。 */
    /* 静止帧给这一组的代表性偏转，画面指针／观察卡／状态栏同源；过程帧仍按相位左右摆。
     * 放大复核：原来静止帧 sin(2π)=0，指针指 0 却写「向右偏」，看着像判定没生效。 */
    wave=manual?d:(F.motion?Math.sin(travel):1),
    abX=emf((R.cut&&q.motion!=='magnet')?G.ab.dragMax*wave:0,2),
    magnetX=emf(q.motion==='magnet'?G.ab.dragMax*wave:0,2),
    meterAngle=emf(R.deflect*22*wave,2),
    A=F.em111||{},trace=em121CleanTrace(q.trace);
  F.abX=abX;F.magnetX=magnetX;F.meterAngle=meterAngle;
  F.em121=Object.freeze({
    kind:kind,drag:d,manual:manual,abX:abX,magnetX:magnetX,meterAngle:meterAngle,
    closed:R.closed,cut:R.cut,hasCurrent:R.hasCurrent,deflect:R.deflect,
    pole:R.pole,motion:q.motion,switch:q.switch,
    scene:A.scene||'cut',marks:A.marks||'all',
    fieldShown:A.fieldShown!==false,forceShown:A.forceShown!==false,labelsShown:A.labelsShown!==false,
    chain:Object.freeze({closed:R.closed,cut:R.cut,current:R.hasCurrent,deflect:!!R.deflect}),
    row:q.row||'',rowName:em121RowName(q.row),
    traceN:trace.length,tracePoints:em121TracePoints(trace),
    traceZero:emf(G.trace.y+34+(G.trace.h-52)/2,1),
    traceX:G.trace.x+12,traceW:G.trace.w-24,
    layout:G,palette:S.palette,chainNames:S.chain,rows:S.rows,
    observation:em121Observation(q,R,F,{row:q.row||''})
  });
}
/* ---- 第一百二十二节：让通电线圈连续转动下去，参考《通电线圈在磁场中的扭动实验》同源表现 ----
 * 〔教材规范性·人教版 2024 九全 20.4「想想做做」与本节正文，强〕粗漆包线绕成 3cm×2cm 矩形
 *   线圈，两端各伸出 3cm；左端漆皮全部刮掉、右端只刮上半周或下半周；硬金属丝做两个支架
 *   固定在硬纸板上，两支架分别与电池两极相连；线圈放在支架上，下面放强磁铁；
 *   「给线圈通电并用手轻推一下，线圈就会不停地转下去」。换向器由两个铜半环 E、F 跟线圈
 *   两端相连、随线圈一起转动，两半环中间断开彼此绝缘；A、B 是电刷，分别跟两个半环接触，
 *   **使电源和线圈组成闭合电路**；「换向器在刚转过平衡位置时自动改变线圈中电流方向」。
 *   ⇒ 电池、开关、导线、电刷、换向器本来就属于本课教材装置的供电回路，
 *   不是下方控件区里的额外开关；ken哥 要求「开关电路这些不要放下面 就放实验区域，
 *   如果有开关直接操作开关」正落在教材这句「闭合电路」上。
 * 〔教材配套教学设计·人教版 20.4 / 沪粤 17.2，中偏强〕「闭合开关，观察线圈能否连续转动」、
 *   刮半周漆皮控制通断、换向器工作三态（a 初始 / b 平衡位置断电靠惯性 / c 越过后电流反向），
 *   电动机模型电路含电源、开关、导线。
 * 〔外部作品源码·用户提供的《通电线圈在磁场中的扭动实验.html》，中〕3D 斜投影立体 N/S 磁极箱、
 *   透视铜色线圈与绕线纹、沿四边电流箭头、两条安培力箭头、力矩弯箭头、顶视小窗、
 *   「电路开关」powerToggle 与「换向器」commToggle 两个可直接点的开关、拖动画面改角度。
 *   ⇒ 表现层与交互层同源；但 ken哥 要求开关画进实验区域，不照搬参考页把它放左侧工具条。
 * 〔教材配套课件/教学设计·人教版 20.1，中偏强〕磁感线是假想曲线，用虚线画、每条一箭头、
 *   画面明写「磁感线（虚线，假想）」；五条线沿用 116 节 em116FieldLinePoints 与 111 节 data-em111-*。
 * 〔拓展，不要求初中掌握〕参考页 J / DAMPING / TURNS / AREA、force=NBI L、torque=k cos φ、
 *   N·m / rad·s⁻¹ / A / T 数值与「中性面」一律不搬，只作定性状态卡。
 * 〔本项目工程判断·弱〕像素版式、外圈回路折线、半周电流换向示意、拖角度 0.32°/px 全是课堂
 *   示意量；全部由本冻结配置表与下面纯函数算好，元件层只读 F.em122，不另算物理。 */
const EM122_MOTOR=Object.freeze({
  palette:Object.freeze({paper:'#f4f3ef',surface:'#fffefa',ink:'#082d4f',muted:'#65737c',
    line:'#dcded9',navy:'#123f63',teal:'#267b78',mint:'#dcebe4',field:'#0e7490',
    nFront:'#c97a80',nSide:'#8d4b55',nTop:'#e8b0b2',nLine:'#a75f68',
    sFront:'#5f8fc4',sSide:'#31567e',sTop:'#a6c6e5',sLine:'#4e84b4',
    copper:'#f6a94a',copperDark:'#a87437',copperSoft:'#fff0b8',coilFill:'#f6a94a',
    force:'#fbbf24',forceInk:'#b7791f',turn:'#16a34a',axle:'#b8c8d5',gold:'#e8bd55',
    wire:'#82634a',wireOff:'#9ca9a4',on:'#dcfce7',off:'#f1f5f9',red:'#cf574f'}),
  /* 与 116 节同样的三画板骨架：左立体主视图、右上换向器小窗、右下此刻状态卡；
   * 右侧 x≥636 仍是通用观察卡。stage 的 scale/cx/cy 由本课配置给，em116Project 等纯函数
   * 本来就收 g 参数，所以两课共用同一套 3D 几何，不另画一套。 */
  stage:Object.freeze({x:24,y:112,w:446,h:344,cx:247,cy:268,scale:50,axleY:1.75,turnY:1.98}),
  top:Object.freeze({x:480,y:112,w:140,h:140,cx:550,cy:182,R:30}),
  note:Object.freeze({x:480,y:262,w:140,h:194}),
  coil:Object.freeze({a:1.35,b:1.25}),
  /* 第一百二十二节追问补做：①「通电导线受力」也用同一套三画板、3D 磁极箱与供电回路，
   * 只是教材装置换成两根金属导轨＋可动导线 ab；导轨与 ab 的几何照样由内核算好挂上帧，
   * 元件层只读不算物理。ab 的左右位置随手动观察角示意移动，不改教材自变量。 */
  wire:Object.freeze({x1:180,x2:316,yTop:230,yBottom:350,drag:36}),
  marks:Object.freeze(['all','field','force','none']),
  angleMin:0,angleMax:180,
  /* 供电回路整圈绕开磁极箱与线圈：左 x=52 在 N 箱左侧，右 x=452 在 S 箱右侧，
   * 上 y=160 在磁极箱顶之上，下 y=432 在换向器之下。开关、电池都在这条回路里。 */
  circuit:Object.freeze({
    left:52,right:452,top:160,bottom:432,
    sw:Object.freeze({x:24,y:286,w:56,h:26}),
    /* 放大复核：电池原先在 x=322，长竖线正好穿过「磁感线（虚线，假想）」标注的 N → S，
     * 挪到 x=400 的空白（底边仍在磁极箱下方），标注与电源互不遮挡。 */
    bat:Object.freeze({x:400,y:432,short:7,long:7}),
    brushA:Object.freeze({x:230,y:376}),brushB:Object.freeze({x:264,y:376}),
    hub:Object.freeze({x:247,y:376,r:18}),
    arrows:Object.freeze([Object.freeze({x1:120,y1:432,x2:150,y2:432}),
      Object.freeze({x1:452,y1:380,x2:452,y2:350}),
      Object.freeze({x1:370,y1:160,x2:340,y2:160}),
      Object.freeze({x1:52,y1:220,x2:52,y2:250})])
  }),
  evidence:'〔教材规范性·人教版 2024 九全 20.4 想想做做，强〕〔教材配套教学设计·中偏强〕〔外部作品源码·中〕〔本项目工程判断·弱〕'
});
/* 换向器小窗：两个铜半环随线圈转、两电刷固定；只给「刚过平衡位置改电流方向」的定性示意，
 * 不给角度伺服、力矩或电流数值。 */
function em122CommutatorPoints(deg,g){
  const rad=(Number(deg)||0)*Math.PI/180,
    flip=Math.cos(rad)>=0?1:-1,
    near=Math.abs(Math.cos(rad))<0.035;
  return Object.freeze({cx:g.cx,cy:g.cy,r:g.R,flip:flip,near:near,
    brushA:Object.freeze({x:g.cx-g.R-12,y:g.cy-5,w:10,h:10}),
    brushB:Object.freeze({x:g.cx+g.R+2,y:g.cy-5,w:10,h:10}),
    flow:flip*(near?0:1)});
}
/* 回路折线：元件层只画不算，通断由 F.em122.closed 决定铜色/灰色。 */
function em122CircuitPoints(C){
  const Q=C.circuit,L=Q.left,R=Q.right,T=Q.top,B=Q.bottom,
    a=Q.brushA,b=Q.brushB,sw=Q.sw,bat=Q.bat;
  return Object.freeze([
    /* 电刷 A → 底边 → 电池左 */
    Object.freeze([Object.freeze({x:a.x,y:a.y}),Object.freeze({x:a.x,y:B}),
      Object.freeze({x:bat.x-11,y:B})]),
    /* 电池右 → 右边 → 顶边 → 电刷 B */
    Object.freeze([Object.freeze({x:bat.x+11,y:B}),Object.freeze({x:R,y:B}),
      Object.freeze({x:R,y:T}),Object.freeze({x:b.x,y:T}),Object.freeze({x:b.x,y:b.y})]),
    /* 电刷 B 侧另一路经开关回到电刷 A 侧（教材：电源和线圈组成闭合电路） */
    Object.freeze([Object.freeze({x:L,y:T}),Object.freeze({x:L,y:sw.y+sw.h/2})]),
    Object.freeze([Object.freeze({x:L,y:sw.y+sw.h/2}),Object.freeze({x:L,y:B}),
      Object.freeze({x:a.x,y:B})])
  ]);
}
function em122Observation(q,R,closed,comm,O){
  const sc=(O&&O.scene)||'motor';
  /* 第一百二十二节追问补做：三场景都给自己的「此刻状态」卡，文字仍按各自教材演示写。 */
  if(sc==='wire')return Object.freeze({title:closed?'电路闭合':'电路断开',
    lines:Object.freeze(['场景：01 通电导线受力（20.4 演示）',
      '电路：'+(closed?'闭合（点开关可断开）':'断开（点开关可闭合）'),
      '此刻：'+(closed?'导线 ab 受磁场力'+(R.spin>0?'向右':'向左'):'没有电流、不受力'),
      '电流：'+(R.current==='a'?'a 向':'b 向')+'　磁极：'+(R.field==='Nup'?'N 上':'S 上'),
      '规律：电流或磁感线只改一个，受力反向',
      '磁感线（虚线，假想）'])});
  if(sc==='coil')return Object.freeze({title:closed?'电路闭合':'电路断开',
    lines:Object.freeze(['场景：02 通电线圈扭转（图 20.4-5）',
      '电路：'+(closed?'闭合（点开关可断开）':'断开（点开关可闭合）'),
      '此刻：'+(closed?'两边受力大小相等、方向相反':'没有电流、不受力'),
      '平衡位置：线圈平面与磁感线垂直',
      '能持续转吗：不能，停在平衡位置',
      '磁感线（虚线，假想）'])});
  const mode=({scrape:'只刮半周漆皮（半周供电）',commutator:'换向器（两个铜半环＋电刷）',
    slips:'两个滑环（没有换向器）',balance:'停在平衡位置'})[R.mode]||R.mode;
  return Object.freeze({title:closed?'电路闭合':'电路断开',
    lines:Object.freeze(['方案：'+mode,
      '电路：'+(closed?'闭合（点开关可断开）':'断开（点开关可闭合）'),
      '此刻：'+(closed?(R.continuous?'能连续转动，'+(R.spin>0?'顺时针':'逆时针'):'不能连续转动，停在平衡位置附近'):'线圈中没有电流、不受力'),
      '电流方向：'+(closed?(comm.flow>0?'a→b→c→d（示意）':comm.flow<0?'d→c→b→a（示意）':'刚过平衡位置，换向中'):'无'),
      '换向器：刚过平衡位置改电流方向',
      '磁感线（虚线，假想）'])});
}
function em122Augment(kind,q,R,F){
  if(kind!=='motorContinuous')return;
  const G=EM122_MOTOR,S=G.stage,Q=G.circuit,
    marks=G.marks.indexOf(q.marks)>=0?q.marks:'all',
    A=F.em111||{},
    /* 与 116 节同款：真人拖铜色线圈时 q.angle 是「手动观察角」，覆盖后 F.coilAngle 仍是
     * 画面／读数／状态栏唯一一份真相；不带 angle 时逐帧播放结果逐字不变。 */
    deg=emf(q.angle!==undefined&&q.angle!==null&&q.angle!==''
      ?emcl(Number(q.angle)||0,G.angleMin,G.angleMax):F.coilAngle,2),
    closed=R.closed!==false,
    comm=em122CommutatorPoints(deg,G.top);
  if(deg!==F.coilAngle)F.coilAngle=deg;
  const O=Object.freeze({
    deg:deg,marks:marks,closed:closed,power:R.power,mode:R.mode,spin:R.spin,
    field:R.field,current:R.current,
    scene:A.scene||'motor',fieldShown:A.fieldShown!==false,
    forceShown:A.forceShown!==false,labelsShown:A.labelsShown!==false,
    currentShown:A.fieldShown!==false||A.forceShown!==false,
    coil:em116CoilPoints(deg,S,G.coil),
    wire:Object.freeze({x1:G.wire.x1,x2:G.wire.x2,yTop:G.wire.yTop,yBottom:G.wire.yBottom,
      abX:emf(S.cx+G.wire.drag*Math.cos(deg*Math.PI/180),2)}),
    poleBoxes:Object.freeze({N:em116BoxPoints(-2.72,0,0,0.88,3.35,1.9,S),
      S:em116BoxPoints(2.72,0,0,0.88,3.35,1.9,S)}),
    fieldLines:em116FieldLinePoints(S),
    top:em116TopPoints(deg,G.top),
    comm:comm,
    circuit:em122CircuitPoints(G),
    arrows:Q.arrows,layout:Q,
    flowSign:closed?comm.flow:0,
    nearBalance:comm.near,
    geom:G,palette:G.palette,
    observation:em122Observation(q,R,closed,comm,{scene:A.scene||'motor'})
  });
  F.em122=O;
}
/* ---- 第一百二十三节：画面里能直接操作的实物，不再做第二套 UI（内核配置表·追加块）----
 * ken哥「能在实验中直接操作的 不要做成 ui 例如电路的开关闭环」：
 * 电路通断本来就在教材装置的供电回路上，画面里那只开关就是操作入口；下方控件区
 * 的「电路／电源／电路状态」下拉只是同一份 state.p 的第二个入口，删掉不丢教材状态。
 * 三类归位方式，一份配置表说清，不在宿主写实验名：
 *   drawn = 本课画面已画出开关符号／公共开关元件，把它变成可点命中（不新增器材）；
 *   slot  = 本课没画开关，通用壳在右下空白补一个公共开关元件（与 122 节同一份画法）；
 *   step  = 教材步骤条已经是操作入口（21.1 点②③④就是碰一下／按住／反复摩擦），
 *           只撤下拉，不再添开关，避免自创装置。
 * 〔教材规范性·人教版 2024 九全 20.2/20.3/20.4/20.6，强〕闭合开关／触接通电／
 *   同时通断电／断开开关再动都是课本演示的操作，不是新自变量。
 * 〔本项目实测·最强〕_diag_123_ops.cjs 清点 10 课控件与画面元件。 */
const EM123_OPS=Object.freeze({
  ops:Object.freeze({
    inductionCondition:Object.freeze({key:'switch',on:'closed',off:'open',via:'drawn',label:'电路开关'}),
    handGenerator:Object.freeze({key:'closed',on:'closed',off:'open',via:'drawn',label:'电路开关'}),
    oersted:Object.freeze({key:'power',on:'on',off:'off',via:'drawn',label:'触接开关'}),
    solenoidField:Object.freeze({key:'power',on:'on',off:'off',via:'drawn',label:'电路开关'}),
    solenoidDistribution:Object.freeze({key:'power',on:'on',off:'off',via:'drawn',label:'电路开关'}),
    electromagnet:Object.freeze({key:'power',on:'on',off:'off',via:'slot',label:'同时通断'}),
    wireForce:Object.freeze({key:'power',on:'on',off:'off',via:'slot',label:'电源开关'}),
    coilTwist:Object.freeze({key:'power',on:'on',off:'off',via:'slot',label:'电源开关'}),
    emWaveGeneration:Object.freeze({key:'contact',via:'step',label:'导线与电池的接触'})
  }),
  /* step 统一由画面内教材步骤条承载；其余键只在本课 ops 里声明了才从控件区撤掉，
   * 例如熔化／沸腾的 power 是酒精灯加热功率（W）连续量，不能一起撤。 */
  boardKeys:Object.freeze(['step','switch','closed','power','contact']),
  slot:Object.freeze({x:700,y:380,w:76,h:30}),
  evidence:'〔教材规范性·人教版 2024 九全第二十章，强〕〔教材配套教学设计·中偏强〕〔本项目工程判断·弱〕〔本项目实测·最强〕'
});
function em123Op(kind){return EM123_OPS.ops[kind]||null}
function em123Closed(kind,q){
  const o=em123Op(kind);
  return o&&o.via!=='step'&&q?q[o.key]===o.on:null;
}
function em123HideControl(exp,c){
  if(EM123_OPS.boardKeys.indexOf(c.key)<0)return false;
  if(c.key==='step')return true;
  const o=em123Op(exp);
  return !!o&&o.key===c.key;
}
Object.assign(MechanicsEngine,{EM123_OPS,em123Op,em123Closed,em123HideControl});
