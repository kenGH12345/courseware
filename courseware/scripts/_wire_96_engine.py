# LAYOUT-SHIM: SD=scripts, ROOT=project root
import os as _os
SD=_os.path.dirname(_os.path.abspath(__file__))
ROOT=_os.path.dirname(SD)
# -*- coding: utf-8 -*-
"""第九十六节：把「探究影响导体电阻大小的因素」扩进第九十五节的电路内核源块。
幂等：靠 MARK 判断，已扩过就不重复。改完运行 _wire_95_engine.py 刷进 circuit-engine.js。
"""
import io, os
D =ROOT
P = os.path.join(D, '_95_engine_block.js')
s = io.open(P, encoding='utf-8').read()
MARK = '/* ---- 第九十六节续接：16.3 探究影响导体电阻大小的因素 ---- */'
if MARK in s:
    print('engine block already extended')
    raise SystemExit(0)

def sub(old, new):
    global s
    assert s.count(old) == 1, ('anchor', old[:90], s.count(old))
    s = s.replace(old, new, 1)

sub(" * 〔本项目工程判断·弱〕电池内阻、灯丝电阻、铜丝／镍铬合金丝／铅笔芯／变阻器\n * 的阻值、电表指针角、小点密度、动画时长均为课堂示意量，不是教材给的实测数据。",
    " * 〔本项目工程判断·弱〕电池内阻、灯丝电阻、铜丝／镍铬合金丝／铅笔芯／变阻器\n"
    " * 的阻值、电表指针角、小点密度、动画时长均为课堂示意量，不是教材给的实测数据。\n"
    " * 第九十六节续接 16.3「探究影响导体电阻大小的因素」：〔教材规范性·人教版 2024 九全\n"
    " * 16.3 教材配套课件／教案／教学设计多来源一致，强〕四段合金丝按控制变量分三组对照，\n"
    " * 用电流表示数（或小灯泡亮度）间接判断电阻大小属转换法，教材只给定性结论、不给公式；\n"
    " * 〔本项目工程判断·弱〕四段丝的电阻由 R∝L/S 的示意模型算，不是教材给的实测数据。")

sub("});\nconst F95_RULE=Object.freeze({",
    "  ,\n"
    "  resistanceFactors:'16.3《电阻》探究「影响导体电阻大小的因素」：器材有电源、开关、电流表、'\n"
    "    +'小灯泡、导线和规格不同的镍铬合金丝与锰铜合金丝；用同一个电源保持导体两端电压不变，'\n"
    "    +'通过观察电流表的示数（转换法）间接比较电阻大小，再用控制变量法逐组研究：① 控制长度和'\n"
    "    +'横截面积相同、只换材料；② 控制材料和横截面积相同、只换长度；③ 控制材料和长度相同、'\n"
    "    +'只换横截面积。把每次接入的导线、长度、横截面积与电流记入表格，由数据自己分析论证。'\n"
    "});\nconst F95_RULE=Object.freeze({")

sub("    +'改变接入导体的长度就能改变电阻，进而改变电流，这正是滑动变阻器的原理。'\n});",
    "    +'改变接入导体的长度就能改变电阻，进而改变电流，这正是滑动变阻器的原理。',\n"
    "  resistanceFactors:'电阻是导体本身的一种性质，与材料、长度、横截面积有关：材料和横截面积相同时，'\n"
    "    +'导体越长电阻越大；材料和长度相同时，横截面积越大电阻越小；长度和横截面积相同时，'\n"
    "    +'材料不同电阻不同。用电流表示数或小灯泡亮度间接比较电阻是转换法，逐组研究用控制变量法；'\n"
    "    +'用同一个电源是为了保持导体两端电压不变。教材只给定性结论，不给电阻定律公式与实测数据。'\n"
    "});")

sub("const F95_PENCIL=Object.freeze({maxR:12,name:'自动铅笔芯'});",
    "const F95_PENCIL=Object.freeze({maxR:12,name:'自动铅笔芯'});\n"
    + MARK + "\n"
    "/* 四段合金丝：A 锰铜、B/C/D 镍铬；L、S 是相对倍数，R 由 R=ρ·L/S 的示意模型算。\n"
    " * A↔B 只换材料，B↔D 只换长度，B↔C 只换横截面积，正好对上教材三组控制变量。 */\n"
    "const F96_RESIST_NOTE='电源、开关、电流表、小灯泡与待测合金丝串联；连接电路时开关应断开，'\n"
    "  +'每次只换一段合金丝、其余条件保持不变，用同一个电源保持导体两端电压不变。';\n"
    "const F96_SAMPLES=Object.freeze({\n"
    "  A:{name:'A 锰铜',mat:'锰铜',L:1,S:1,rho:0.44},\n"
    "  B:{name:'B 镍铬',mat:'镍铬合金',L:1,S:1,rho:4.4},\n"
    "  C:{name:'C 镍铬',mat:'镍铬合金',L:1,S:2,rho:4.4},\n"
    "  D:{name:'D 镍铬',mat:'镍铬合金',L:2,S:1,rho:4.4}\n"
    "});\n"
    "Object.keys(F96_SAMPLES).forEach(k=>{const w=F96_SAMPLES[k];w.key=k;w.R=f(w.rho*w.L/w.S,3);\n"
    "  w.spec=w.mat+'，L='+w.L+'，S='+w.S;});\n"
    "const F96_GROUPS=Object.freeze({\n"
    "  material:{name:'① 材料',pair:['A','B'],what:'长度、横截面积相同，只换材料'},\n"
    "  length:{name:'② 长度',pair:['B','D'],what:'材料、横截面积相同，只换长度'},\n"
    "  area:{name:'③ 横截面积',pair:['B','C'],what:'材料、长度相同，只换横截面积'}\n"
    "});\n"
    "function f96SampleR(key){return (F96_SAMPLES[key]||F96_SAMPLES.B).R}\n"
    "function f96Chain(sample){\n"
    "  return f95SeriesChain(F94_BATTERY.E,[\n"
    "    {key:'lamp',name:F95_LAMP.name,R:F95_LAMP.R},\n"
    "    {key:'wire',name:F96_SAMPLES[sample].name,R:f96SampleR(sample)}]);\n"
    "}\n"
    "/* 亮度比例用「接 A 时灯的功率」当参照，四段丝共用一把尺，画法只读比例。 */\n"
    "const F96_PMAX=f96Chain('A').parts[0].P;")

sub("  compareBulb:2.8,useRheostat:3.0,pencilDimmer:3.0\n});",
    "  compareBulb:2.8,useRheostat:3.0,pencilDimmer:3.0,resistanceFactors:2.8\n});")

sub("  pencilDimmer:{fix:'① 固定一端夹子',move:'② 移动另一端夹子',\n    judge:'③ 自己写结论'}\n});",
    "  pencilDimmer:{fix:'① 固定一端夹子',move:'② 移动另一端夹子',\n"
    "    judge:'③ 自己写结论'},\n"
    "  resistanceFactors:{design:'① 设计电路、看清四段合金丝',material:'② 只换材料（A 与 B）',\n"
    "    length:'③ 只换长度（B 与 D）',area:'④ 只换横截面积（B 与 C）',\n"
    "    judge:'⑤ 记录数据，自己写结论'}\n});")

sub("  pencilDimmer:[\n    {step:'fix',p:{clip:'1'}},{step:'move',p:{clip:'0.15'}},{step:'judge',p:{clip:'0.15'}}]\n});",
    "  pencilDimmer:[\n"
    "    {step:'fix',p:{clip:'1'}},{step:'move',p:{clip:'0.15'}},{step:'judge',p:{clip:'0.15'}}],\n"
    "  resistanceFactors:[\n"
    "    {step:'design',p:{sample:'A'}},{step:'material',p:{sample:'B'}},\n"
    "    {step:'length',p:{sample:'D'}},{step:'area',p:{sample:'C'}},\n"
    "    {step:'judge',p:{sample:'C'}}]\n});")

# 规则帧插在 F95_FRAMES 之前
sub("const F95_FRAMES=Object.freeze({batteryCompare:batteryCompareFrame,",
    "function resistanceFactorsParams(p){\n"
    "  p=p||{};const step=pick(F95_STEPS.resistanceFactors,p.step,'material');\n"
    "  return {step,sample:pick(F96_SAMPLES,p.sample,'B'),flowMode:pick(F94_FLOW_MODES,p.flowMode,'current')};\n"
    "}\n"
    "function resistanceFactorsFrame(p){\n"
    "  const q=resistanceFactorsParams(p),w=F96_SAMPLES[q.sample];\n"
    "  const design=q.step==='design',judge=q.step==='judge';\n"
    "  const c=f96Chain(q.sample),lamp=c.parts[0],wire=c.parts[1];\n"
    "  const ratio=f95LampRatio(lamp.P,F96_PMAX);\n"
    "  const rig={sample:q.sample,name:w.name,mat:w.mat,L:w.L,S:w.S,spec:w.spec,\n"
    "    R:f(w.R,3),I:c.I,P:lamp.P,Uwire:wire.U,ratio,closed:!design,\n"
    "    design,judge,flowU:0,canRun:!design&&!judge,from:{flowU:0}};\n"
    "  const grp={material:'材料',length:'长度',area:'横截面积'}[q.step];\n"
    "  const status=design?'① 设计电路：'+F96_RESIST_NOTE\n"
    "    :judge?'⑤ 先看记录表里几组导线、长度、横截面积与电流，再自己写结论；这轮不印答案。'\n"
    "      :'接入 '+w.name+'（'+w.spec+'）：电流 '+c.I.toFixed(2)+' A，电阻 '+w.R.toFixed(2)+' Ω；'\n"
    "        +(grp?'这一组只换'+grp+'，其余条件不变；':'')+'看电流表示数与灯的亮度（示意量）。';\n"
    "  return f95Common('resistanceFactors',q,{...q,chain:c,Uwire:wire.U,R:w.R,I:c.I,P:lamp.P,\n"
    "    statusText:status,ratio,rig});\n"
    "}\n"
    "const F95_FRAMES=Object.freeze({batteryCompare:batteryCompareFrame,")

sub("  pencilDimmer:pencilDimmerFrame});",
    "  pencilDimmer:pencilDimmerFrame,\n  resistanceFactors:resistanceFactorsFrame});")

sub("function pencilDimmerConclusionReady(rec){\n  return f95ConclusionReady('pencilDimmer',rec,rs=>new Set(rs.map(r=>r.clip)).size>=2);\n}",
    "function pencilDimmerConclusionReady(rec){\n"
    "  return f95ConclusionReady('pencilDimmer',rec,rs=>new Set(rs.map(r=>r.clip)).size>=2);\n"
    "}\n"
    "/* 三组控制变量各要有一组对照：B 是三组共用的基准，另需 A、C、D 里的至少两种。 */\n"
    "function resistanceFactorsConclusionReady(rec){\n"
    "  return f95ConclusionReady('resistanceFactors',rec,rs=>{\n"
    "    const ks=new Set(rs.map(r=>r.sample||r.wire));\n"
    "    return ks.size>=3&&ks.has('B')&&(ks.has('A')+ks.has('C')+ks.has('D'))>=2;\n"
    "  });\n"
    "}")

sub("  pencilDimmer:(rig,F,ph,live)=>{\n    rig.flowU=rig.canRun?live:0;\n    rig.clip=f(num(F.clip,1)+(num(rig.clip,0)-num(F.clip,1))*ph,3);\n    rig.Rpen=f(rig.clip*F95_PENCIL.maxR,3);\n  }\n});",
    "  pencilDimmer:(rig,F,ph,live)=>{\n"
    "    rig.flowU=rig.canRun?live:0;\n"
    "    rig.clip=f(num(F.clip,1)+(num(rig.clip,0)-num(F.clip,1))*ph,3);\n"
    "    rig.Rpen=f(rig.clip*F95_PENCIL.maxR,3);\n"
    "  },\n"
    "  resistanceFactors:(rig,F,ph,live)=>{\n"
    "    rig.flowU=rig.canRun?live:0;\n"
    "    rig.I=f(num(rig.I,0)*ph,3);rig.ratio=f(num(rig.ratio,0)*ph,3);\n"
    "  }\n});")

sub("  pencilDimmerParams,pencilDimmerFrame,pencilDimmerConclusionReady};",
    "  pencilDimmerParams,pencilDimmerFrame,pencilDimmerConclusionReady,\n"
    "  F96_RESIST_NOTE,F96_SAMPLES,F96_GROUPS,f96SampleR,f96Chain,\n"
    "  resistanceFactorsParams,resistanceFactorsFrame,resistanceFactorsConclusionReady};")

io.open(P, 'w', encoding='utf-8', newline='').write(s)
print('engine block extended:', len(s), 'chars')
