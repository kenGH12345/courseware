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
