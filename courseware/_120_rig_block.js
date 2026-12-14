/* ⑤ 探究通电螺线管外部的磁场分布（第一百二十节整段重画）
 * 参考作品《探究通电螺线管磁场与电磁铁磁性强弱.html》实验一：
 *   有机玻璃板＋铁屑短线阵列、3~4 层上下对称闭合青绿虚线磁感线、N 匝立体铜色椭圆、
 *   完整供电回路（保护电阻／开关／低压直流电源＋－）、四个教材代表位置小磁针＋金色可拖探针。
 * 复用第一百一十八节已被放大复核过的 em118*Parts 与内核纯函数，元件层只读 F.em120，不另算物理。
 * 教材顺序〔配套教学设计，中偏强〕：先看铁屑显形状、放小磁针看方向，再打开磁感线核对；
 *   故默认「铁屑显示、磁感线不显示」，画面明写磁感线是假想的虚线，不是实验里长出来的。 */
function em120FilingsParts(O){
  let s=`<g data-em120-filings="1" data-em120-filings-n="${O.filings.length}"`
    +` data-em120-filings-closed="${O.closed?1:0}">`;
  O.filings.forEach(f=>{
    const rad=f.a*Math.PI/180,dx=Math.cos(rad)*f.len/2,dy=-Math.sin(rad)*f.len/2;
    s+=`<line x1="${em97P(f.x-dx)}" y1="${em97P(f.y+dy)}" x2="${em97P(f.x+dx)}" y2="${em97P(f.y-dy)}"`
      +` stroke="${O.closed?'#6a817d':'#aab4af'}" stroke-width="${O.closed?1.35:1}"`
      +` stroke-linecap="round" data-em120-filing="1" data-em120-filing-a="${em97P(f.a)}"/>`;
  });
  return s+`</g>`;
}
function em120GlassParts(O,showMark){
  const P=O.palette;
  let s=`<g data-em120-glass="1"><rect x="112" y="112" width="420" height="256" rx="10"`
    +` fill="#fbfcf9" stroke="${P.line}" stroke-width="1.4" stroke-dasharray="7 5"/>`;
  /* 放大复核：这行原长 30 字且压在铁屑网格里，短线会从字中间穿过；
   * 收短后垫一块纸白小底，与第一百一十八节磁针标签同款处理。 */
  if(showMark){
    s+=`<rect x="118" y="118" width="230" height="17" rx="4" fill="${P.surface}" fill-opacity="0.92"/>`;
    s+=em118T(122,130,'有机玻璃板 · 均匀撒铁屑，通电后轻敲',10,P.muted,'','600');
  }
  return s+`</g>`;
}
function em120ReadoutParts(O,showMark){
  const P=O.palette,A=O.probe;
  let s=`<g data-em120-readout="1" data-em120-pole-r="${O.poleR}" data-em120-pole-l="${O.poleL}"`
    +` data-em120-probe-n="${A.angle===null?'无确定方向':A.angle+'°'}">`;
  /* 放大复核：x=436,y=398 会压回路的「开关闭合」，改到右侧观察卡下方空白（与 118 定则卡同位）。 */
  s+=em118Box(636,438,290,40,5,P.surface,P.line,1);
  if(showMark){
    s+=em118T(646,456,'右端 '+(O.closed?O.poleR+' 极':'无极性')+'　左端 '+(O.closed?O.poleL+' 极':'无极性'),9,P.ink,'','700');
    s+=em118T(646,472,'探针 N 极：'+(A.angle===null?'无确定方向':A.angle+'°（示意）'),9,'#92400e','','600');
  }
  return s+`</g>`;
}
function em120OrderParts(O,showMark){
  if(!showMark)return '';
  const P=O.palette;
  /* 放大复核：x=24,y=398 会压回路的「保护电阻」，改到右侧观察卡下方空白。 */
  let s=`<g data-em120-order="1">`+em118Box(636,392,290,40,5,P.surface,P.line,1);
  s+=em118T(646,410,'教材顺序：先铁屑显形状 → 放小磁针看方向',9,P.teal,'','700');
  s+=em118T(646,426,'再打开磁感线核对（虚线、假想，不是实验长出来的）',9,P.muted,'','600');
  return s+`</g>`;
}
function em97SolenoidDistributionRigPaint(c,view){
  const F=em97Frame('solenoidDistribution',c,view),R=F.rig,V=F.geom,
    O=F.em120||{},P=O.palette||EM118_SOLENOID.palette,G=O.layout||EM118_SOLENOID.layout,
    A=F.em109||{probe:null},Pr=A.probe||{x:0,y:0,angle:null};
  const marks='all',showCurrent=true,showMark=true,
    showFieldArrow=O.showLines!==false,showField=O.showLines!==false;
  return em97Shell('solenoidDistribution',F,f=>{
    let s=`<g data-em97-scene="solenoidDistribution" data-em97-step="${R.step}"`
      +` data-em97-pole-r="${R.poleR}" data-em97-winding="${R.winding}"`
      +` data-em120-closed="${O.closed?1:0}" data-em120-show-lines="${O.showLines?1:0}"`
      +` data-em120-show-filings="${O.showFilings?1:0}" data-em120-dir="${O.dir}"`
      +` data-em120-probe-key="${O.probeKey||'right'}"`
      +` data-em110-device="solenoidDistribution" data-em110-probe-x="${em97P(Pr.x)}"`
      +` data-em110-probe-y="${em97P(Pr.y)}">`;
    /* 玻璃板与铁屑在最下层：教材第一步就是「均匀撒铁屑、通电后轻敲」。 */
    s+=em120GlassParts(O,showMark);
    s+=em120FilingsParts(O);
    /* 本课磁感线只是「画出来核对方向」，不表达强弱；118 课那句「越密＝越强」不能串过来。 */
    s+=em118FieldParts(O,showFieldArrow,showField,'磁感线（虚线，假想）· 外部 N→S');
    s+=em118CircuitParts(O,showCurrent,showMark);
    s+=em118CoilParts(O,showCurrent,showMark,O.closed);
    s+=em118NeedleParts(O,showMark);
    /* 109/110/111/112 节公共锚点：装置场青蓝虚线、金色可拖磁针（本课接 F.em120.probe）。 */
    s+=em97DeviceFieldParts(F,G.cx,G.cy,G.scale);
    const PROBE=O.probe||null,
      px=em97P(PROBE?PROBE.pix.x:V.magnetX+Pr.x*72),
      py=em97P(PROBE?PROBE.pix.y:V.magnetY-Pr.y*72),
      pa=PROBE?PROBE.angle:Pr.angle;
    s+=em120OrderParts(O,showMark);
    s+=em120ReadoutParts(O,showMark);
    s+=em97ProbeParts(px,py,pa,'');
    return s+`</g>`;
  },'观察与记录',['步骤：'+({filings:'撒铁屑通电轻敲',needles:'放小磁针看 N 极',
    reverse:'改变电流方向',rewind:'改变绕线方向'})[R.step],
    '铁屑排列：与条形磁体相似','右端极性：'+(O.closed?R.poleR:'断电不标'),
    '绕线方向：'+R.winding,'小磁针 N 极：'+(O.probe?O.probe.angle+'°（示意）':'无确定方向'),
    '铁屑能定方向吗：不能','磁感线：虚线，假想',
    '磁感线显示：'+(O.showLines?'已打开':'未打开')]);
}
