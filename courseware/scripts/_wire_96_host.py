# LAYOUT-SHIM: SD=scripts, ROOT=project root
import os as _os
SD=_os.path.dirname(_os.path.abspath(__file__))
ROOT=_os.path.dirname(SD)
# -*- coding: utf-8 -*-
"""第九十六节：给宿主配置块补 16.3 探究影响电阻大小因素的一行配置化接线。
幂等：靠 MARK 判断；改完运行 _wire_95_host.py 与 _wire_94_host.py。
"""
import io, os
D =ROOT
P = os.path.join(D, '_95_host_block.js')
s = io.open(P, encoding='utf-8').read()
MARK = '/* ---- 第九十六节续接：16.3 探究影响导体电阻大小的因素 ---- */'
if MARK in s:
    print('host block already extended')
    raise SystemExit(0)

def sub(old, new):
    global s
    assert s.count(old) == 1, ('anchor', old[:90], s.count(old))
    s = s.replace(old, new, 1)

sub("Object.assign(EXPS94,EXPS95);", MARK + r'''
/* 四段合金丝只靠一份控件表接进通用 renderControls，调度代码一行不改。 */
const TB96_SAMPLE=Object.keys(CE.F96_SAMPLES).map(k=>({v:k,t:CE.F96_SAMPLES[k].name+'（'+CE.F96_SAMPLES[k].spec+'）'}));
TB95_CTLS.resistanceFactors=[
  {key:'sample',label:'A、B 间接入哪段合金丝',options:TB96_SAMPLE,
    stepTo:p=>({A:'material',B:'material',D:'length',C:'area'}[p.sample]||'material')},
  {key:'flowMode',label:'显示',options:TB94_FLOW.map(x=>({v:x.v||x,t:x.t}))}
];
const EB96=CE.F95_FRAMES;   /* 只为让配置块能按同一份帧表核对，不另写一套物理。 */
EXPS95.resistanceFactors={
  name:'探究影响导体电阻大小的因素',chapter:'16.3 电阻',
  gear:['规格不同的镍铬合金丝与锰铜合金丝','电流表','小灯泡','电源','开关','导线'],guess:'g95g',
  defaults:{sample:'B',step:'material',flowMode:'current'},
  controls:TB95_CTLS.resistanceFactors,steps:()=>CE.F95_STEPS.resistanceFactors,chart:null,
  cols:[{t:'导线（材料）',v:r=>dash95(r.wire)},{t:'长度',v:r=>dash95(r.L)},
    {t:'横截面积',v:r=>dash95(r.S)},{t:'电流/A',v:r=>r.I==null?'—':fmt95h(r.I)}],
  sample:(F,n)=>({kind:'resistanceFactors',n,wire:F.rig.name,L:F.rig.L,S:F.rig.S,
    I:F.I,sample:F.rig.sample}),
  readout:F=>[{k:'接入导线',v:F.rig.name},{k:'材料 · 长度 · 横截面积',v:F.rig.spec},
    {k:'该段电阻 / Ω',v:fmt95h(F.rig.R)},{k:'电流 / A',v:fmt95h(F.I)},
    {k:'灯泡功率 / W',v:fmt95h(F.P)}],
  canRecord:F=>({ok:F.step==='material'||F.step==='length'||F.step==='area',
    msg:'先做②③④三组对照，每次只看电流表示数与灯的亮度，再记这一组。'}),
  stepRecordReady:CE.resistanceFactorsConclusionReady,
  motion:{idleHint:()=>'观察器材和写结论这两步画面不动；点「连播全部阶段」会按教材顺序把 A、B、D、C 依次接入、看电流怎么变。',
    hint:()=>'只换一个条件，其余条件不变；记下电流表示数，把三组放在一起比较（转换法＋控制变量法）。'},
  prompt:()=>'A 与 B、B 与 D、B 与 C 各自只换了什么条件？电流表示数怎样变？把三组数据放在一起，自己写出材料、长度、横截面积对电阻的影响。'
};
Object.assign(EXPS94,EXPS95);
'''.replace('const EB96=CE.F95_FRAMES;   /* 只为让配置块能按同一份帧表核对，不另写一套物理。 */\n', ''))

sub("  g95f:{q:'把铅笔芯上的移动夹往固定夹靠近，小灯泡会怎样？',options:['连续变亮','连续变暗','不变'],answer:0}\n});",
    "  g95f:{q:'把铅笔芯上的移动夹往固定夹靠近，小灯泡会怎样？',options:['连续变亮','连续变暗','不变'],answer:0},\n"
    "  g95g:{q:'其它条件不变，把镍铬合金丝换成更长的，电流表示数会怎样？',options:['变小','变大','不变'],answer:0}\n});")

io.open(P, 'w', encoding='utf-8', newline='').write(s)
print('host block extended:', len(s), 'chars')
