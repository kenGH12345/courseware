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
