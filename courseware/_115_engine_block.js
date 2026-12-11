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
