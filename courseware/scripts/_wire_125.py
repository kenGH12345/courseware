# LAYOUT-SHIM: SD=scripts, ROOT=project root
import os as _os
SD=_os.path.dirname(_os.path.abspath(__file__))
ROOT=_os.path.dirname(SD)
# -*- coding: utf-8 -*-
"""第一百二十五节幂等接线：第十八章四条课本演示按参考作品的交互／功能／体验落地。
顺序：内核块 → 元件块 → 宿主配置块 → 电路课件内联 → 末尾独立交互块
      → 目录页 E／gap／徽标／页脚证据 → 124 守卫与 13 份交付同一口径。
改的是生成侧（新增四课），判据侧由 _test_physics_ch18_power125.cjs 等专项负责。"""
import io, os, re, sys, subprocess
B=ROOT
def rd(p):
    with open(os.path.join(B,p),'r',encoding='utf-8',newline='') as f:return f.read()
def wr(p,s):
    with open(os.path.join(B,p),'w',encoding='utf-8',newline='') as f:f.write(s.replace('\r\n','\n'))
def must(c,m):
    if not c:raise SystemExit('FAIL '+m)
def once(s,old,new,label):
    must(s.count(old)==1,label+' 锚点数量 %d'%s.count(old))
    return s.replace(old,new,1)

# ── 0. 第九十四节接线脚本的 124 守卫：页签按钮统一去掉后不能再被接线链加回来 ──
W94=rd(os.path.join(SD,'_wire_94_host.py'))
if "'data-view=\"textbook\"' not in s and" not in W94:
    W94=once(W94,"if 'data-view=\"textbook\"' not in s:",
      "if 'data-view=\"textbook\"' not in s and '<button class=\"tab\" data-view=\"quest\">动手闯关</button>' in s:",
      '94 host 124 guard')
    wr(os.path.join(SD,'_wire_94_host.py'),W94);print('wire 94 host 124 guard')

# ── 1. 内核：第一百二十五节块挂在导出表之前 ──
ENG='circuit-engine.js';s=rd(ENG);blk=rd('_125_engine_block.js').rstrip('\n')
HEAD='/* ==========================================================================\n * 第一百二十五节'
H128='/* ==========================================================================\n * 第一百二十八节'
TAIL='const CircuitEngine={f,clamp,num,pick,'
must(s.count(TAIL)==1,'内核导出锚点')
if HEAD in s:
    a=s.index(HEAD);b=s.find(H128,a)
    if b<0:b=s.index(TAIL)
    if s[a:b]!=blk+'\n':s=s[:a]+blk+'\n'+s[b:];print('sync 125 engine block')
    else:print('skip 125 engine block')
else:
    s=s[:s.index(TAIL)]+blk+'\n'+s[s.index(TAIL):];print('wire 125 engine block')
if '...F125_API,' not in s:
    s=once(s,'const CircuitEngine={f,clamp,num,pick,','const CircuitEngine={f,clamp,num,pick,...F125_API,','125 engine export')
wr(ENG,s)

# ── 2. 元件：第一百二十五节块挂在「一行注册」锚点之前 ──
ELE='circuit-elements.js';s=rd(ELE);blk=rd('_125_elements_block.js').rstrip('\n')
ANCHOR='/* ===================== 一行注册：新增实验只补这一行 ===================== */'
must(s.count(ANCHOR)==1,'元件注册锚点')
if HEAD in s:
    a=s.index(HEAD);b=s.find(H128,a)
    if b<0:b=s.index(ANCHOR)
    if s[a:b]!=blk+'\n':s=s[:a]+blk+'\n'+s[b:];print('sync 125 elements block')
    else:print('skip 125 elements block')
else:
    s=s[:s.index(ANCHOR)]+blk+'\n'+s[s.index(ANCHOR):];print('wire 125 elements block')
old='  const r=E94_RIGS[kind]||E95_RIGS[kind];if(!r)return \'\';'
new='  const r=E94_RIGS[kind]||E95_RIGS[kind]||E125_RIGS[kind];if(!r)return \'\';'
new128=new.replace("||E125_RIGS[kind];","||E125_RIGS[kind]||E128_RIGS[kind];")
if old in s:s=once(s,old,new,'paintRig 125')
elif new in s:print('skip paintRig 125')
else:must(s.count(new128)==1,'paintRig 125／128 已同步')
if '...E125_API,' not in s:
    s=once(s,'const CircuitElements={E94_RIGS,paintRig,','const CircuitElements={E94_RIGS,paintRig,...E125_API,','125 elements export')
wr(ELE,s)

# ── 3. 宿主配置块：挂在「不带 ?exp= 直接打开」初始化句之前 ──
HOST='_94_host_block.js';s=rd(HOST);blk=rd('_125_host_block.js').rstrip('\n')
ANCHOR2='/* 不带 ?exp= 直接打开课件时，课本实验页也能用；默认落第一课的静止帧。 */'
must(s.count(ANCHOR2)==1,'宿主初始化锚点')
H='/* =========================================================================\n * 第一百二十五节'
H128_HOST='/* =========================================================================\n * 第一百二十八节'
if H in s:
    a=s.index(H);b=s.find(H128_HOST,a)
    if b<0:b=s.index(ANCHOR2)
    if s[a:b]!=blk+'\n':s=s[:a]+blk+'\n'+s[b:];print('sync 125 host block')
    else:print('skip 125 host block')
else:
    s=s[:s.index(ANCHOR2)]+blk+'\n'+s[s.index(ANCHOR2):];print('wire 125 host block')
wr(HOST,s)

# ── 4. 内联进电路课件（_wire_94_host.py 已加 124 守卫，不会把页签带回来）──
subprocess.check_call([sys.executable,os.path.join(SD,'_wire_94_host.py')],cwd=ROOT)

# ── 5. 末尾独立交互块（幂等）──
# 第九十四节接线用 io.open(...,'w') 在 Windows 上按默认换行写出 CRLF，
# 本链的 wr() 统一按 LF 交付。先归一化，否则每次重跑课件在 CRLF/LF 之间来回刷文件。
CIR='串并联电路-实验台.html'
wr(CIR,rd(CIR))
s=rd(CIR)
MARK='<!-- 第一百二十五节：四条电学演示的画面内交互 -->'
js=rd('_125_lab_block.js').rstrip('\n')
block=MARK+'\n<script>\n'+js+'\n</script>'
if MARK in s:
    a=s.index(MARK);b=s.index('</script>',a)+len('</script>')
    if s[a:b]!=block:wr(CIR,s[:a]+block+s[b:]);print('sync 125 lab block')
    else:print('skip 125 lab block')
else:
    i=s.rfind('</script>');must(i>=0,'电路课件末尾 script')
    j=s.index('\n',i)+1
    wr(CIR,s[:j]+block+'\n'+s[j:]);print('wire 125 lab block')

# ── 6. 目录：四条灰卡归位、E 卡、徽标、页脚证据 ──
TOC='初中物理实验室.html';s=rd(TOC)
if "meterDiscCompare:{n:'谁的铝盘转得快" not in s:
    E4="""
  /* 第一百二十五节：第十八章四条课本演示。d 是发给电路课件的 ?exp= 稳定键，
   * 也是 EXPS125 与 circuit-engine.js 帧表的键；教材装置与交互见课件课本实验页。 */
  ,meterDiscCompare:{n:'谁的铝盘转得快？（24 W 节能灯与 500 W 电吹风）',f:'cir',k:'18.2 演示（目录卡：18.1）',d:'meterDiscCompare',
    g:'机械式电能表、24 W 节能灯、500 W 电吹风、开关、导线',
    w:'同一电能表、同样的电路，分别接两只用电器，比较铝盘转动的快慢；相同时间内转数越多，说明电流做功越快',
    tag:'教材演示在 18.2 图 18.2-1，目录灰卡挂在 18.1；表常数 1200 r/(kW·h) 与转数是课堂示意量，市电不可自行拆接'},
  bulbVoltageBrightness:{n:'比较灯泡在不同电压下的发光情况',f:'cir',k:'18.2 演示',d:'bulbVoltageBrightness',
    g:'标「36 V 25 W」的小灯泡、24 V／36 V／40 V 电源、电压表、电流表、开关',
    w:'把同一只灯泡分别接在 24 V、36 V、40 V，观察发光较暗／正常／强烈，读 U、I 并用 P=UI 比较实际功率',
    tag:'教材给的是三档电压与定性亮度；I–U 关系、亮度与辉光是课堂示意模型，三次实际功率不能求平均当额定功率'},
  jouleHeatR:{n:'两个容器升温一样快吗？（甲图：5 Ω 与 10 Ω 串联）',f:'cir',k:'18.4 演示甲',d:'jouleHeatR',
    g:'焦耳定律演示器（两个透明容器、两根 U 形管）、5 Ω 与 10 Ω 电阻丝、学生电源、滑动变阻器、电流表',
    w:'检查两 U 形管液面相平，把 5 Ω 与 10 Ω 串联通电 60 s，比较两侧液面高度差；换电流再记一组',
    tag:'教材用 U 形管液面高度差反映产热（转换法）；Δh 与焦耳的换算、温升与热空气运动全是课堂示意量'},
  jouleHeatI:{n:'电流不同，热量相同吗？（乙图：外并 5 Ω 分流）',f:'cir',k:'18.4 演示乙',d:'jouleHeatI',
    g:'焦耳定律演示器、两个 5 Ω 电阻丝、容器外 5 Ω 分流电阻、学生电源、滑动变阻器、电流表',
    w:'看清右容器外的 5 Ω 电阻分流使 I₁=2I₂，通电 60 s 比较两侧液面高度差；换干路电流再做一组',
    tag:'教材乙图一次通电即给出 I₁=2I₂ 的对照；Q 与 Δh 的换算、辉光与热空气运动只是趋势呈现，不是实测数据'}
"""
    i=s.index('/* e=已做实验 id，gap=')
    # E 表在目录配置之前收尾；从这里往前找它的 '\n};'，别误命中后面 const C 的尾部
    j=s.rfind('\n};',0,i)
    must(j>0,'目录 E 表尾')
    s=s[:j]+E4+s[j:]
    s=once(s,"  {no:'18.1',n:'电能 电功',e:[],gap:['节能灯与电吹风接同一电路，比较电能表铝盘转动快慢']},",
      "  {no:'18.1',n:'电能 电功',e:['meterDiscCompare'],gap:[]},",'18.1')
    s=once(s,"  {no:'18.2',n:'电功率',e:['c8'],eOld:[],gap:['比较灯泡在不同电压下的发光情况']},",
      "  {no:'18.2',n:'电功率',e:['c8','bulbVoltageBrightness'],eOld:[],gap:[]},",'18.2')
    s=once(s,"  {no:'18.4',n:'焦耳定律',e:[],gap:['两个密闭容器中空气温度变化的快慢一样吗','电流大小不同，产生热量的多少相同吗']}",
      "  {no:'18.4',n:'焦耳定律',e:['jouleHeatR','jouleHeatI'],gap:[]}",'18.4')
    s=once(s,'>102 个实验 · 点目录直接进实验台<','>106 个实验 · 点目录直接进实验台<','badge')
    ev=(" **〔教材规范性·人教版 2024 九全 18.1／18.2／18.4 电子课本演示原文、教材配套课件／教案／学案多来源一致，强〕**"
      "18.2 演示（目录灰卡挂在 18.1）分别把 24 W 节能灯与 500 W 电吹风接在同样的电路里比较电能表铝盘转动快慢，"
      "转得快说明电流做功快，物理学用电功率表示电流做功的快慢；同节演示取标「36 V 25 W」的灯泡接 36 V 正常发光、"
      "24 V 发光较暗、40 V 发光强烈，得同一用电器在不同电压下实际功率不同，亮度由实际功率决定；"
      "18.4 焦耳定律演示器用两个透明容器密封等量空气、U 形管液面高度差反映温度变化（转换法），"
      "甲图 5 Ω 与 10 Ω 串联（I、t 相同）、乙图在容器外并联 5 Ω 分流使 I₁=2I₂（R、t 相同），"
      "由 Q=I²Rt 得电流变为 2 倍热量变为 4 倍，教材只给 Δh 大小关系、不给换算系数。"
      "〔用户提供的外部作品源码·《电学四项演示实验.html》，中〕只借交互／功能／课堂体验：画面内点开关与实物换条件、"
      "自动对照各通电 30 s／各加热 60 s、演示时钟 1×/5×/10× 加速、先预测、状态徽标、实时读数、对照柱、"
      "到时自动记录、换组恢复相同初温、教师讲解式提示与模型边界自述；**不照搬**它的四个 canvas 实验页签、"
      "温度计＋单个容器的自创装置、12 W/800 W 与 2.5 V/0.30 A 数值、220 V 理想模型表述。"
      "〔本项目工程判断·弱〕1200 r/(kW·h)、非线性 I–U 指数、等效热容 12 J/℃、Δh 换算 18 J/格、忽略散热、"
      "流动光点与辉光、时钟倍率全是课堂示意量，画面／状态栏／读数三处如实标注，不进教材结论与结论闸门。"
      "〔本项目实测·第一百二十五节〕第十八章四条待补演示做成第 103–106 个已做实验，待补演示由 23 条减到 19 条；"
      "电路课件按同一份内核／元件／宿主调度补四套一帧同源的规则帧、四套教材装置画法、四行配置表与四道结论闸门，"
      "画面内交互由一个末尾独立块统一接线，控件区不添第二套 UI。仿真不替代动手实验，市电有危险不可自行拆接。")
    f=s.find('<div class="footer"')
    e=s.find('</div>',f)
    must(e>f>0,'目录页脚尾')
    s=s[:e]+ev+s[e:]
    wr(TOC,s);print('wire 125 toc')
else:print('skip 125 toc')

# ── 7. 124 守卫与 13 份交付同一口径 ──
subprocess.check_call([sys.executable,os.path.join(SD,'_wire_124.py')],cwd=ROOT)

# ── 8. 回读核对 ──
eng=rd(ENG);ele=rd(ELE);host=rd(HOST);cir=rd(CIR);toc=rd(TOC)
must('const F125_TEXTBOOK=' in eng and 'Object.assign(FRAMES,F125_FRAMES);' in eng,'内核块未同步')
must('...F125_API,' in eng,'内核导出未同步')
must('const E125_RIGS=' in ele and '||E125_RIGS[kind]' in ele,'元件块未同步')
must('const EXPS125=' in host and 'Object.assign(EXPS94,EXPS125);' in host,'宿主配置未同步')
must('const E125_RIGS=' in cir and 'const F125_FRAMES=' in cir,'课件内联未同步')
must('__I125__' in cir and MARK in cir,'末尾交互块未同步')
must('<button class="tab' not in cir,'第一百二十四节：页签被接线链带回来了')
must("meterDiscCompare:{n:'谁的铝盘转得快" in toc and '>125 个实验' in toc,'目录卡未同步')
must("e:['jouleHeatR','jouleHeatI'],gap:[]" in toc,'18.4 灰卡没清')
must('第一百二十五节' in toc and '不照搬' in toc,'页脚证据未同步')
for k in ['meterDiscCompare','bulbVoltageBrightness','jouleHeatR','jouleHeatI']:
    must(("  "+k+":{name:") in ele and (k+':{') in host,k+' 配置未齐')
print('OK 第一百二十五节生成侧：内核／元件／宿主／课件内联／画面内交互／目录归位／124 守卫 已同步')
