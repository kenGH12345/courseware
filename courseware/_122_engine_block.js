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
