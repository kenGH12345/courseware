# LAYOUT-SHIM: SD=scripts, ROOT=project root
import os as _os
SD=_os.path.dirname(_os.path.abspath(__file__))
ROOT=_os.path.dirname(SD)
# -*- coding: utf-8 -*-
"""第九十六节：给元件源块补 16.3 探究影响电阻大小因素的教材装置画法与一行注册。
幂等：靠 MARK 判断；改完运行 _wire_95_elements.py 刷进 circuit-elements.js。
"""
import io, os
D =ROOT
P = os.path.join(D, '_95_elements_block.js')
s = io.open(P, encoding='utf-8').read()
MARK = '/* ---- 第九十六节续接：16.3 四段合金丝与教材装置 ---- */'
if MARK in s:
    print('elements block already extended')
    raise SystemExit(0)

def sub(old, new):
    global s
    assert s.count(old) == 1, ('anchor', old[:90], s.count(old))
    s = s.replace(old, new, 1)

PAINT = MARK + r'''
/* 当前接入的那一根合金丝：长度、粗细、颜色由内核帧给的规格决定，画法不自己判材料。 */
function sampleWireH(x,y,w,R){
  const copper=w.mat==='锰铜';
  const half=20+18*w.L,thick=3+3*w.S;
  return `<g data-e96-sample="1" data-e96-sample-key="${esc(w.key)}" data-e96-sample-r="${f(w.R,3)}" data-e96-sample-l="${w.L}" data-e96-sample-s="${w.S}">
    <line x1="${f(x-40)}" y1="${y}" x2="${f(x-half)}" y2="${y}" stroke="${INK}" stroke-width="2.6"/>
    <line x1="${f(x+half)}" y1="${y}" x2="${f(x+40)}" y2="${y}" stroke="${INK}" stroke-width="2.6"/>
    <line data-e96-alloy="1" x1="${f(x-half)}" y1="${y}" x2="${f(x+half)}" y2="${y}"
      stroke="${copper?'#b45309':'#64748b'}" stroke-width="${thick}" stroke-linecap="round"/>
    ${txt(x,y+30,w.name+'（'+w.spec+'）',11,'middle',MUTED)}
    ${txt(x,y-18,'A、B 间接入的合金丝',10,'middle',MUTED)}</g>`;
}
function resistanceFactorsRigPaint(F){
  const R=F.rig||{},L=320,T=800,TY=190,BY=410;
  const W=E.F96_SAMPLES[R.sample]||E.F96_SAMPLES.B;
  let s=e95Head('resistanceFactors',F,'16.3 实验 · 探究影响导体电阻大小的因素',
    '用同一个电源、只换一段合金丝；看电流表示数与小灯泡亮度，间接比较电阻大小（转换法＋控制变量法）');
  const flow=[{x:L,y:BY},{x:L,y:TY},{x:T,y:TY},{x:T,y:BY},{x:L,y:BY}];
  s+=wire(flow,INK,2.6);
  s+=batteryV(L,300,'两节干电池 3 V');
  s+=lampH(470,TY,R.closed,'小灯泡',R.ratio);
  s+=sampleWireH(660,TY,W,R);
  s+=ammeterH(T,300,R.I,'电流表');
  s+=switchH(580,BY,R.closed,{above:true});
  s+=e95Flow(flow,R);
  s+=e95Steps(['① 断开开关，按电路图接好器材；','② 长度、横截面积相同，只换材料；',
    '③ 材料、横截面积相同，只换长度；','④ 材料、长度相同，只换横截面积；','⑤ 记录数据，自己写结论。']);
  s+=card(24,250,250,132,'四段合金丝（示意量）',[
    'A 锰铜：L=1，S=1','B 镍铬：L=1，S=1',
    'C 镍铬：L=1，S=2','D 镍铬：L=2，S=1'],{tag:'tb2',size:11,lh:16});
  const g=E.F96_GROUPS;
  s+=card(300,80,330,95,'控制变量：三组对照',[
    '① 材料：A 与 B（L、S 相同）',
    '② 长度：B 与 D（材料、S 相同）',
    '③ 横截面积：B 与 C（材料、L 相同）'],{tag:'groups',size:11,lh:15});
  return s+e95Tail(F,[
    '接入：'+W.name+'（'+W.mat+'）',
    '长度 L = '+W.L+' · 横截面积 S = '+W.S,
    '该段电阻 R = '+fmt95(R.R)+' Ω',
    '电流 I = '+fmt95(R.I)+' A',
    '灯泡亮度比例 = '+fmt95(R.ratio)],
    '只换一个条件　·　看电流表示数怎么变',
    '显示：'+E.F94_FLOW_MODES[R.flowMode||'current']+' · 只换一个条件、其余不变；四段丝阻值是示意量，教材只给定性结论');
}

'''
sub('/* ===================== 一行注册：六课各一行 ===================== */',
    PAINT + '/* ===================== 一行注册：六课 + 第九十六节一课 ===================== */')

sub("  pencilDimmer:{name:'用铅笔芯控制小灯泡的亮度（16.4 图 16.4-1）',\n"
    "    gear:['自动铅笔芯','两个夹子','小灯泡','电流表','电源','开关'],paint:pencilDimmerRigPaint}\n});",
    "  pencilDimmer:{name:'用铅笔芯控制小灯泡的亮度（16.4 图 16.4-1）',\n"
    "    gear:['自动铅笔芯','两个夹子','小灯泡','电流表','电源','开关'],paint:pencilDimmerRigPaint},\n"
    "  resistanceFactors:{name:'探究影响导体电阻大小的因素（16.3）',\n"
    "    gear:['规格不同的镍铬合金丝与锰铜合金丝','电流表','小灯泡','电源','开关','导线'],\n"
    "    paint:resistanceFactorsRigPaint}\n});")

sub('  compareBulbRigPaint,useRheostatRigPaint,pencilDimmerRigPaint,',
    '  compareBulbRigPaint,useRheostatRigPaint,pencilDimmerRigPaint,resistanceFactorsRigPaint,sampleWireH,')

io.open(P, 'w', encoding='utf-8', newline='').write(s)
print('elements block extended:', len(s), 'chars')
