/* ⑥ 探究电磁铁磁性强弱与什么因素有关（第一百二十节整段重画）
 * 参考作品《探究通电螺线管磁场与电磁铁磁性强弱.html》实验二：
 *   A／B 两台并排电磁铁（竖立铁芯＋横向椭圆绕线）、各一盒 18 枚回形针、
 *   通电后回形针被吸到铁芯下端、相对强弱示意条、中间对照分隔线、
 *   「只改一项」控制变量判定与多组对照记录（记录与按钮在宿主控件区，右栏不注入）。
 * 教材边界〔人教版 2024 九全 20.3／配套课件，强〕：转换法（吸起大头针／曲别针多少）、
 *   控制变量法（每次只改一个条件）；A 固定为教材基准组，B 是当前组，并排只是对照示意，
 *   不是教材原装置照片（教材匝数对照是把不同匝数电磁铁串联保证电流相等）。
 * 一枚回形针／一根椭圆绕线／一根铁芯都只读 F.em120，元件层不算物理。 */
function em120Clip(x,y,ang,on){
  return `<g transform="translate(${em97P(x)} ${em97P(y)}) rotate(${em97P(ang)}) scale(0.9)"`
    +` data-em120-pin="${on?1:0}"><path d="M -3 -7 L -3 5 Q -3 9 0 9 Q 4 9 4 5 L 4 -5`
    +` Q 4 -9 1 -9 Q -1 -9 -1 -5 L -1 4" fill="none"`
    +` stroke="${on?'#5d7480':'#687c83'}" stroke-width="1.7" stroke-linecap="round"/></g>`;
}
function em120UnitParts(O,side,U,lift){
  const P=O.palette,L=O.layout,cx=side==='a'?L.a:L.b,
    core=U.core,col=core==='wood'?P.wood:core==='copper'?P.copperBar:P.iron,
    line=core==='wood'?P.woodLine:core==='copper'?P.copperBarLine:P.ironLine,
    n=U.turns==='many'?16:8,closed=O.closed;
  let s=`<g data-em120-unit="${side}" data-em120-unit-current="${U.current}"`
    +` data-em120-unit-turns="${U.turns}" data-em120-unit-core="${U.core}"`
    +` data-em120-unit-pins="${U.pins}">`;
  /* 放大复核：原来 126/146 与顶部标题挤在一行，下移并让条件贴着铁芯上沿。 */
  s+=em118T(cx,136,side.toUpperCase()+' · 吸起 '+U.pins+' 枚（示意）',12,P.ink,'middle','700');
  s+=em118T(cx,152,U.tag,9.5,P.muted,'middle','600');
  /* 竖立铁芯（教材：木棒／铜棒／铁棒插入塑料管），外绕 N 匝铜线。 */
  s+=`<rect x="${cx-L.coreW/2}" y="${L.coreTop}" width="${L.coreW}"`
    +` height="${L.coreBottom-L.coreTop}" rx="6" fill="${col}" stroke="${line}" stroke-width="1.3"`;
  s+=` data-em120-core="${core}"/>`;
  for(let i=0;i<n;i++){
    const y=L.coreTop+22+i*((L.coreBottom-L.coreTop-44)/(n-1));
    s+=`<ellipse cx="${cx}" cy="${em97P(y)}" rx="${L.coilRx}" ry="${L.coilRy}" fill="none"`
      +` stroke="${closed?P.copper:'#9ca9a4'}" stroke-width="2.2" data-em120-turn="1"/>`;
  }
  /* 一盒回形针：通电后前 U.pins 枚从托盘移到铁芯下端（lift 用 F.phase 与吸起动画同源）。 */
  const M=(O.ranges&&O.ranges.maxPins)||18;
  for(let i=0;i<M;i++){
    const bx=cx+(i%9-4)*13,by=L.trayY+Math.floor(i/9)*12,
      ax=cx+(i%6-2.5)*10,ay=L.coreBottom+14+Math.floor(i/6)*16,
      on=i<U.pins;
    s+=em120Clip(bx+(ax-bx)*(on?lift:0),by+(ay-by)*(on?lift:0),
      (i%3-1)*9+(closed?0:12),on);
  }
  s+=`<rect x="${cx-72}" y="${L.trayY+18}" width="144" height="7" rx="3.5" fill="#e6e9e5"/>`;
  /* 放大复核：原来 y=444 与 y=440 的相对强弱示意条重叠，收短上移到 435。 */
  s+=em118T(cx,L.trayY+31,'回形针（教材：大头针／曲别针）',9,P.muted,'middle','600');
  /* 相对强弱只给三格示意，不给数值、不给 B/μT/相对强度读数。 */
  const bars=U.pins===0?0:U.pins<7?1:U.pins<13?2:3;
  s+=`<g data-em120-bars="${side}" data-em120-bars-n="${bars}">`;
  s+=`<rect x="${cx-L.barW/2}" y="${L.barY}" width="${L.barW}" height="8" rx="4" fill="#e5e8e4"/>`;
  for(let i=0;i<3;i++)s+=`<rect x="${cx-L.barW/2+i*46}" y="${L.barY}" width="42" height="8"`
    +` rx="4" fill="${i<bars?(bars===3?P.red:P.teal):'#e5e8e4'}" data-em120-bar="${i<bars?1:0}"/>`;
  s+=`</g>`;
  return s+`</g>`;
}
function em120CompareParts(O){
  const P=O.palette,C=O.compare,valid=C.valid,ok=C.kind!=='multi';
  let s=`<g data-em120-compare="1" data-em120-compare-valid="${valid?1:0}"`
    +` data-em120-compare-kind="${C.kind}" data-em120-compare-diffs="${C.diffs.join('、')}">`;
  s+=em118Box(24,456,596,26,5,ok?P.mint:'#fae6e1',ok?P.teal:P.red,1.4);
  s+=em118T(34,474,(ok?'控制变量法 · ':'不能下结论 · ')+C.text,9.5,
    ok?'#205e59':'#8d4b43','','700');
  return s+`</g>`;
}
function em97ElectromagnetRigPaint(c,view){
  const F=em97Frame('electromagnet',c,view),R=F.rig,V=F.geom,
    O=F.em120||{},P=O.palette||EM118_SOLENOID.palette;
  const lift=em97P(F.phase===undefined?1:F.phase);
  return em97Shell('electromagnet',F,f=>{
    let s=`<g data-em97-scene="electromagnet" data-em97-core="${R.core}" data-em97-pins="${F.pins}"`
      +` data-em120-closed="${O.closed?1:0}" data-em120-compare-kind="${O.compare?O.compare.kind:'same'}"`
      +` data-em120-pins-a="${O.pinsA||0}" data-em120-pins-b="${O.pinsB||0}">`;
    s+=em118T(322,112,'同一盒回形针 · 同时通电 · 直接比数量（A 是教材基准组，B 是当前组）',
      11,P.ink,'middle','700');
    /* 中间虚线把两组条件分开，呼应参考页的 A／B 对照布局。 */
    s+=`<line x1="322" y1="120" x2="322" y2="452" stroke="${P.line}" stroke-width="1"`
      +` stroke-dasharray="4 6" data-em120-divider="1"/>`;
    s+=em120UnitParts(O,'a',O.a||{current:'small',turns:'few',core:'iron',pins:0,tag:''},lift);
    s+=em120UnitParts(O,'b',O.b||{current:'small',turns:'few',core:'iron',pins:0,tag:''},lift);
    if(O.compare)s+=em120CompareParts(O);
    return s+`</g>`;
  },'观察与记录',['只改了：'+({base:'基准组',current:'电流',turns:'匝数',core:'插入的棒'})[F.params.step],
    'A（基准）：'+(O.a?O.a.tag:''),'B（当前）：'+(O.b?O.b.tag:''),
    'A 吸起：'+(O.pinsA||0)+' 枚（示意）','B 吸起：'+(O.pinsB||0)+' 枚（示意）',
    /* 观察卡给学生看，不写内核自带的 same/current 这类代号，翻成教材说法。 */
    '对照判定：'+(O.compare?(O.compare.kind==='multi'?'同时改了多项，不能下结论':
      O.compare.kind==='same'?'条件相同，可作对照起点':'只改'+O.compare.diffs[0]):'—'),
    '方法：转换法＋控制变量法','每次只改一个条件']);
}
