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
