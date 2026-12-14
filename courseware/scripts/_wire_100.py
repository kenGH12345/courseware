# LAYOUT-SHIM: SD=scripts, ROOT=project root
import os as _os
SD=_os.path.dirname(_os.path.abspath(__file__))
ROOT=_os.path.dirname(SD)
# -*- coding: utf-8 -*-
"""第一百节产线：把分层源码块幂等注入正式文件，并归位目录与打包表。
只做注入/接线，不在这里写物理规则或画法；重复运行不会重复插入。
"""
import io, os

HERE =ROOT
def rd(name):
    return io.open(os.path.join(HERE, name), encoding='utf-8').read()
def wr(name, s):
    io.open(os.path.join(HERE, name), 'w', encoding='utf-8', newline='').write(s)
def inject(name, mark, anchor, text, before=True):
    s = rd(name)
    if mark in s:
        print('skip', name, mark[:46])
        return s
    assert anchor in s, 'anchor missing in ' + name + ': ' + anchor[:70]
    s = s.replace(anchor, (text + '\n' + anchor) if before else (anchor + '\n' + text), 1)
    wr(name, s)
    print('patched', name, len(text), 'bytes')
    return s
def replace(name, old, new):
    s = rd(name)
    if new in s:
        print('skip replace', name, old[:40])
        return s
    assert old in s, 'old missing in ' + name + ': ' + old[:90]
    s = s.replace(old, new, 1)
    wr(name, s)
    print('replaced', name, old[:46])
    return s

ENGINE = rd('_100_engine_block.js')
ELEMENTS = rd('_100_elements_block.js')
HOST = rd('_100_host_block.js')
TAIL = rd('_100_host_tail.js')
KINDS = rd('_100_host_kinds.js')

# ---------- 1. 力学内核 ----------
ENGINE_EXPORT = ('Object.assign(MechanicsEngine,{I100_TEXTBOOK,I100_RULE,I100_DEMO,I100_KINDS,'
       'I100_OPT,I100_NAME,I100_STEPS,I100_DURATION,I100_VIEW,'
       'i100f,i100cl,i100Has,i100Steps,i100MotionDuration,i100Name,i100Params,i100Physics,'
       'i100Status,i100Frame,i100Readout,i100Record,i100ConclusionReady,i100Solve});')
inject('mechanics-engine.js', 'const I100_TEXTBOOK=Object.freeze(',
       'global.MechanicsEngine=MechanicsEngine;', ENGINE + '\n' + ENGINE_EXPORT)
replace('mechanics-engine.js',
        "  if(B99_KINDS.includes(kind))return b99Solve(kind,p);",
        "  if(B99_KINDS.includes(kind))return b99Solve(kind,p);\n"
        "  /* 第一百节：第二十一章四课走同一份 i100Frame，不在大 switch 里再堆 4 个 case。 */\n"
        "  if(I100_KINDS.includes(kind))return i100Solve(kind,p);")

# ---------- 2. 元件层 ----------
inject('mechanics-elements.js', 'function i100Frame(',
       'const MechanicsElements={TYPES,PAINTERS,ICONS,', ELEMENTS)
ELEMENTS_EXPORT = ('Object.assign(MechanicsElements,{i100Frame,i100T,i100Shell,i100Wave,i100Bell,'
       'i100ScreenWave,i100GenerationRigPaint,i100VacuumRigPaint,i100TxRxRigPaint,i100WaterGuideRigPaint});')
inject('mechanics-elements.js', 'Object.assign(MechanicsElements,{i100Frame',
       'global.MechanicsElements=MechanicsElements;', ELEMENTS_EXPORT)

# ---------- 3. 分层源码宿主 ----------
inject('力学实验台-分层源码.html', 'const I100_KEYS=E.I100_KINDS.slice();',
       "const EXP_IDS=ACTIVE_TOPIC==='all'?Object.keys(EXPS):topicExps(ACTIVE_TOPIC);", HOST)
inject('力学实验台-分层源码.html', 'Object.assign(GUESSES,I100_GUESS_TABLE);',
       'let QUESTS=[];', TAIL)
inject('力学实验台-分层源码.html', "EXP_KINDS[k]={name:I100_DEF[k].name,",
       'InquiryCore.init({', KINDS)
# 跑完才让记：四课里没有过程动画的静态对照组不该被拦死，先看有没有「开始实验」按钮。
replace('力学实验台-分层源码.html', 'function leverRecordGate(){\n',
        'function leverRecordGate(){\n'
        '  /* 第一百节：第二十一章四课同样「能跑的跑完才记，静态对照直接让记」。 */\n'
        '  if(E.I100_KINDS&&E.I100_KINDS.includes(state.exp)){\n'
        '    if(motionCfg()&&!labMotion.done)return {ok:false,msg:"先点「▶ 开始实验」，等这一组过程走完，再记这一组。"};\n'
        '    return {ok:true};\n'
        '  }\n')
replace('力学实验台-分层源码.html', 'function stepRecordReady(kind,rec){\n',
        'function stepRecordReady(kind,rec){\n'
        '  /* 第一百节：四课的结论闸门分别读教材要求，统一走内核同一份判定。 */\n'
        '  if(E.I100_KINDS&&E.I100_KINDS.includes(kind))return E.i100ConclusionReady(kind,rec);\n')
replace('力学实验台-分层源码.html',
        "return M[kind]||EM97_PROMPTS[kind]||B99_PROMPTS[kind]||'请根据记录的数据写出你的结论。';",
        "return M[kind]||EM97_PROMPTS[kind]||B99_PROMPTS[kind]||I100_PROMPTS[kind]||'请根据记录的数据写出你的结论。';")
replace('力学实验台-分层源码.html',
        "return M[kind]||EM97_HINTS[kind]||B99_HINTS[kind]||'至少记 2 组，才好从数据里找规律。';",
        "return M[kind]||EM97_HINTS[kind]||B99_HINTS[kind]||I100_HINTS[kind]||'至少记 2 组，才好从数据里找规律。';")
# 右侧关系图：不给这四课配专属图就会落到兜底的「重力 G — 质量 m」，画的是别人的实验。
CHART_OLD = ("    archimedes:{x:'排开水重 G排 / N',y:'浮力 F浮 / N',xLabel:'排开水重 G排 / N',"
  "yLabel:'浮力 F浮 / N',xUnit:'N',yUnit:'N',title:'浮力 F浮 — 排开水重 G排 '+tail}};")
CHART_NEW = ("    archimedes:{x:'排开水重 G排 / N',y:'浮力 F浮 / N',xLabel:'排开水重 G排 / N',"
  "yLabel:'浮力 F浮 / N',xUnit:'N',yUnit:'N',title:'浮力 F浮 — 排开水重 G排 '+tail},\n"
  "    /* 第一百节：第二十一章四课各配一张教材对应的关系图，横纵轴只用示意档位与 0/1 标记。 */\n"
  "    emWaveGeneration:{x:'num',y:'激起电磁波为 1',"
  "xLabel:'电流变化（相对档位 · 课堂示意）',yLabel:'激起电磁波为 1',xUnit:'',yUnit:'',"
  "title:'激起电磁波 — 电流变化档位 '+tail},\n"
  "    emWaveVacuum:{x:'num',y:'收到信号为 1',"
  "xLabel:'罩内空气（相对档位 · 课堂示意）',yLabel:'收到信号为 1',xUnit:'',yUnit:'',"
  "title:'收到呼叫信号 — 罩内空气 '+tail},\n"
  "    emWaveTxRx:{x:'num',y:'屏上波形疏密 / 示意',"
  "xLabel:'发射器频率档（相对档位 · 课堂示意）',yLabel:'屏上波形疏密 / 示意',xUnit:'',yUnit:'',"
  "title:'屏上波形疏密 — 发射器频率档 '+tail},\n"
  "    waterLightGuide:{x:'num',y:'地面光斑为 1',"
  "xLabel:'水流内壁反射次数（示意）',yLabel:'地面光斑为 1',xUnit:'',yUnit:'',"
  "title:'地面光斑 — 水流内壁反射次数 '+tail}};")
replace('力学实验台-分层源码.html', CHART_OLD, CHART_NEW)

# ---------- 4. 打包表：第 13 份按课时交付 ----------
replace('_build_mechanics.js',
        "desc:'总复习版（默认全部 55 个实验、全部 64 种器材）'",
        "desc:'总复习版（默认全部 59 个实验、全部 68 种器材）'")
replace('_build_mechanics.js',
        "研究手摇发电机）'}\n];",
        "研究手摇发电机）'},\n"
        "  {topic:'infoTransmission', file:'物理-电磁波与通信.html', scripts:LITE_SCRIPTS, desc:'九全第二十一章 电磁波及其应用 · 4 个实验（时断时续的电流能够产生电磁波／电磁波可以在真空中传播吗／电磁波的发射与接收／光沿水流传播）'}\n];")

# ---------- 5. 目录归位 ----------
TOC = '初中物理实验室.html'
NEWE = """
  /* ===== 第一百节·人教版 2024 九全第二十一章《电磁波及其应用》四条教材实验 =====
   * f:'mech' 走力学分层源码新建的 infoTransmission 主题，d 是 ?exp= 稳定键。 */
  emWaveGeneration:{n:'时断时续的电流能够产生电磁波',f:'mech',k:'21.1 探究',d:'emWaveGeneration',
    g:'收音机、旧干电池、导线',w:'把收音机调到没有电台、音量开大，导线一端接负极，另一端碰一下／按住不动／反复摩擦正极，各记一组听到的声音，自己写迅速变化的电流与电磁波的关系',tag:'教材提示用旧电池；三次观察分别是刚接通响一次、稳定后不响、摩擦时连续响；课件里的电流变化档位是课堂示意量'},
  emWaveVacuum:{n:'电磁波可以在真空中传播吗',f:'mech',k:'21.1 探究',d:'emWaveVacuum',
    g:'手机两部、真空罩、抽气机、塑料袋、水槽、木盒',w:'把手机放进玻璃罩并呼叫，逐渐抽气后再呼叫，盯住铃声与屏幕闪烁是不是一起消失；另记水槽塑料袋、木盒或金属网罩中的一组作对照',tag:'教材只给定性现象、不给实测数据；罩内空气量与铃声强弱是课堂示意，金属网罩屏蔽来自配套习题'},
  emWaveTxRx:{n:'电磁波的发射与接收',f:'mech',k:'21.2 扩展实验',d:'emWaveTxRx',
    g:'电磁波发射器、接收器、传感器、采集器、计算机、天线',w:'把发射器置于载波挡看计算机屏幕上的波形，转动旋钮改频率再看信号变化，再置于调制挡看调制后的波形；调谐器调到与没调到同一档各记一组',tag:'教材扩展性实验只给不同频率／波形变化，不给频率数值；低中高档与波形疏密是课堂示意。载波挡／调制挡与线路接牢、避开强干扰来自教材配套课件与教学设计（中），不是课文原文'},
  waterLightGuide:{n:'光沿水流传播',f:'mech',k:'21.3 演示',d:'waterLightGuide',
    g:'塑料瓶、水、激光笔',w:'在塑料瓶一侧开小孔盛水，让激光从另一侧水平射向小孔；放水时看光随弯弯的水流照到地面产生光斑，再对照光纤内壁多次反射',tag:'教材说光在水流中反复反射前进、模拟激光在光纤内壁多次反射；反射次数是课堂示意，不塞高中临界角公式。小孔不宜过大过小、水要加满、激光正对小孔、较暗环境避紊流来自配套材料与实验改进文章（中）'}
"""
# E 表最后一项 archimedes 当时没写尾逗号；这一轮要接四项在它后面
if "没装满的一组只作误差对照，不算有效组'}\n" in rd(TOC):
    replace(TOC, "没装满的一组只作误差对照，不算有效组'}\n", "没装满的一组只作误差对照，不算有效组'},\n")
else:
    print('skip E-table trailing comma')
replace(TOC, "\n};\n\n/* ============ 二、课本目录",
        NEWE + "\n};\n\n/* ============ 二、课本目录")

SEC_OLD = """{b:'9',no:'第二十一章',name:'电磁波及其应用',oldName:'信息的传递',fix:'力学实验台-分层源码.html（要新建主题）',s:[
  {no:'21.1',n:'电磁波的海洋',old:'现代顺风耳──电话',e:[],gap:['时断时续的电流能够产生电磁波','电磁波可以在真空中传播吗']},
  {no:'21.2',n:'广播、电视和移动通信',e:[],gap:['电磁波的发射与接收']},
  {no:'21.3',n:'卫星通信和光纤通信',old:'越来越宽的信息之路',e:[],gap:['光沿水流传播']}
 ]},"""
SEC_NEW = """{b:'9',no:'第二十一章',name:'电磁波及其应用',oldName:'信息的传递',fix:'力学实验台-分层源码.html',s:[
  {no:'21.1',n:'电磁波的海洋',old:'现代顺风耳──电话',e:['emWaveGeneration','emWaveVacuum'],gap:[]},
  {no:'21.2',n:'广播、电视和移动通信',e:['emWaveTxRx'],gap:[]},
  {no:'21.3',n:'卫星通信和光纤通信',old:'越来越宽的信息之路',e:['waterLightGuide'],gap:[]}
 ]},"""
replace(TOC, SEC_OLD, SEC_NEW)
replace(TOC, '98 个实验 · 点目录直接进实验台', '102 个实验 · 点目录直接进实验台')

# ---------- 6. 隐藏页脚证据分级 ----------
EV = (" **〔教材规范性·人教版 2024 九全 21.1《电磁波的海洋》、21.2《广播、电视和移动通信》扩展性实验、"
 "21.3《卫星通信和光纤通信》演示，电子课本原文与配套课件／教学设计多来源一致，强〕**"
 "21.1 探究电磁波的产生：收音机调到没有电台、音量开大，取一节旧干电池和一根导线，导线一端接负极、"
 "另一端与正极相连只听到一次「喀喀」声，之后就没有；把导线一端与电池一极反复摩擦时断时续接触，"
 "能不断听到「喀喀」声；刚接通电流从无到有、接通后电流稳定、摩擦时电流不断变化，结论是迅速变化的电流在周围产生电磁波；"
 "教材提示实验对电池有损害，最好用旧电池。21.1 探究电磁波的传播：手机放进真空罩，另一部手机呼叫，"
 "抽气前能听到铃声并看见屏幕闪烁，随着抽气铃声越来越小而屏幕仍闪烁、呼叫仍联通，得电磁波传播不需要介质、"
 "真空中波速约 3×10⁸ m/s；配套课件还给塑料袋密封放水槽、密闭木盒、金属网罩的对照。"
 "21.2 扩展性实验「电磁波的发射与接收」：发射器可发射不同频率的电磁波，接收器接收后经传感器、采集器输入计算机，"
 "在屏幕上观察波形；把发射器置于某一波形挡看波形，转动旋钮改频率看信号变化；同节还讲广播电台发射"
 "（话筒→调制器→天线）与收音机接收（天线→调谐器→解调→扬声器）。"
 "21.3 演示「水流导光」：塑料瓶一侧开小孔、瓶内盛水，激光从另一侧水平射向小孔，水流出时看到光随弯弯的水流照到地面"
 "并产生光斑；光在水流中反复反射前进，模拟激光在光导纤维内壁多次反射后从另一端射出。"
 "〔厂商作品页面·seesciencelab.com，经验总结，中〕物理 69 个模型里没有第二十一章初中对应页；"
 "只借 /mechanical-wave 的波前逐帧推进与分镜、/refraction 的光点沿路径前进及「全反射对应光纤」、"
 "/electromagnetic-induction 的波形屏画法；这些页面自述适用课程是高中选必一／选择性必修，"
 "v=λf、sin C=1/n、折射率与临界角数值都属高中内容，不搬进本课。"
 "〔本项目工程判断·弱〕电流变化档位、罩内空气量、铃声强弱、发射器频率档、屏上波形疏密、内壁反射次数、"
 "波纹圈数、像素与逐帧时长全是课堂示意量；教材这四条只给定性现象，不给实测数据，也不要求计算。"
 "〔第一百节·本项目实测〕本轮把第二十一章 21.1／21.2／21.3 四条「还没做」灰卡按教材顺序做成第 99–102 个已做实验，"
 "待补演示由 27 条减到 23 条；力学内核新增一份 i100Frame 时间轴与四份教材规则、元件层四行注册四套教材装置、"
 "宿主一份 i100MakeExp 装配器＋4 行配置表接四课，新建 infoTransmission 主题并新增第 13 份按课时交付"
 "《物理-电磁波与通信.html》；公共做中学骨架给每课一道猜想、一张中文宽记录表、一张专属关系图、"
 "一道按教材给的结论闸门与「能跑的步骤跑完才让记」闸门；点 21.1／21.2／21.3 节直接进本节第一个实验。仿真不替代动手实验。")
s = rd(TOC)
if '〔第一百节·本项目实测〕' not in s:
    f = s.find('<div class="footer"'); i = s.find('</div>', f)
    assert i > f > 0
    s = s[:i] + EV + s[i:]
    wr(TOC, s)
    print('patched TOC footer evidence')
else:
    print('skip TOC footer evidence')

print('WIRE 100 DONE')
