# LAYOUT-SHIM: SD=scripts, ROOT=project root
import os as _os
SD=_os.path.dirname(_os.path.abspath(__file__))
ROOT=_os.path.dirname(SD)
# -*- coding: utf-8 -*-
"""第九十九节产线：把五块分层源码幂等注入正式文件，并归位目录与打包表。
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
    # 幂等：改过之后 old 已经不在，先认新值再断言 old，重复跑产线不该炸。
    if new in s:
        print('skip replace', name, old[:40])
        return s
    assert old in s, 'old missing in ' + name + ': ' + old[:80]
    s = s.replace(old, new, 1)
    wr(name, s)
    print('replaced', name, old[:46])
    return s

ENGINE = rd('_99_engine_block.js')
ELEMENTS = rd('_99_elements_block.js')
HOST = rd('_99_host_block.js')
TAIL = rd('_99_host_tail.js')
KINDS = rd('_99_host_kinds.js')

# ---------- 1. 力学内核 ----------
ENGINE_EXPORT = ('Object.assign(MechanicsEngine,{B99_TEXTBOOK,B99_RULE,B99_DEMO,B99_KINDS,'
       'B99_LIQ,B99_OBJ,B99_G,B99_BUCKET,B99_STEPS,B99_DURATION,B99_VIEW,'
       'b99f,b99cl,b99Lerp,b99Has,b99Steps,b99MotionDuration,b99Params,b99Physics,'
       'b99Status,b99Frame,b99Readout,b99Record,b99ConclusionReady,b99Solve});')
inject('mechanics-engine.js', 'const B99_TEXTBOOK=Object.freeze(',
       'global.MechanicsEngine=MechanicsEngine;', ENGINE + '\n' + ENGINE_EXPORT)
replace('mechanics-engine.js',
        "  if(EM_KINDS.includes(kind))return emSolve(kind,p);",
        "  if(EM_KINDS.includes(kind))return emSolve(kind,p);\n"
        "  /* 第九十九节：第十章三课走同一份 b99Frame，不在大 switch 里再堆 3 个 case。 */\n"
        "  if(B99_KINDS.includes(kind))return b99Solve(kind,p);")

# ---------- 2. 元件层 ----------
inject('mechanics-elements.js', 'function b99Frame(',
       'const MechanicsElements={TYPES,PAINTERS,ICONS,', ELEMENTS)
ELEMENTS_EXPORT = ('Object.assign(MechanicsElements,{b99Frame,b99T,b99Shell,b99Meter,b99Cup,'
       'b99Bucket,b99Block,b99Arrow,b99Forces,b99WeighRigPaint,b99FactorsRigPaint,'
       'b99ArchimedesRigPaint});')
inject('mechanics-elements.js', 'Object.assign(MechanicsElements,{b99Frame',
       'global.MechanicsElements=MechanicsElements;', ELEMENTS_EXPORT)

# ---------- 3. 分层源码宿主 ----------
inject('力学实验台-分层源码.html', 'const B99_KEYS=E.B99_KINDS.slice();',
       "const EXP_IDS=ACTIVE_TOPIC==='all'?Object.keys(EXPS):topicExps(ACTIVE_TOPIC);", HOST)
inject('力学实验台-分层源码.html', 'Object.assign(GUESSES,B99_GUESS_TABLE);',
       'let QUESTS=[];', TAIL)
inject('力学实验台-分层源码.html', "EXP_KINDS[k]={name:B99_DEF[k].name,",
       'InquiryCore.init({', KINDS)
# 跑完才让记：不能跑的静态步骤（甲空气中／测空桶／测物重）不该被拦死，
# 所以在闸门前先看这一组到底有没有「开始实验」按钮。
replace('力学实验台-分层源码.html', 'function leverRecordGate(){\n',
        'function leverRecordGate(){\n'
        '  /* 第九十九节：第十章三课能跑的步骤要跑完才记；没有过程动画的静态步骤直接让记，\n'
        '     免得「甲 空气中读重力」「甲 测空桶重」被一句「先点开始实验」永远卡住。 */\n'
        '  if(E.B99_KINDS&&E.B99_KINDS.includes(state.exp)){\n'
        '    if(motionCfg()&&!labMotion.done)return {ok:false,msg:"先点「▶ 开始实验」，等这一组过程走完，再记这一组。"};\n'
        '    return {ok:true};\n'
        '  }\n')
replace('力学实验台-分层源码.html', 'function stepRecordReady(kind,rec){\n',
        'function stepRecordReady(kind,rec){\n'
        '  /* 第九十九节：三课的结论闸门分别读教材要求，统一走内核同一份判定。 */\n'
        '  if(E.B99_KINDS&&E.B99_KINDS.includes(kind))return E.b99ConclusionReady(kind,rec);\n')
replace('力学实验台-分层源码.html',
        "return M[kind]||EM97_PROMPTS[kind]||'请根据记录的数据写出你的结论。';",
        "return M[kind]||EM97_PROMPTS[kind]||B99_PROMPTS[kind]||'请根据记录的数据写出你的结论。';")
replace('力学实验台-分层源码.html',
        "return M[kind]||EM97_HINTS[kind]||'至少记 2 组，才好从数据里找规律。';",
        "return M[kind]||EM97_HINTS[kind]||B99_HINTS[kind]||'至少记 2 组，才好从数据里找规律。';")
# 右侧关系图：不给这三课配专属图就会落到兜底的「重力 G — 质量 m」，画的是别人的实验。
# 图只画学生记下的点，标题只说横纵轴是谁，不把 F浮=G排 等规律印上去。
CHART_OLD = ("    stopwatchMeasure:{x:'t',y:'secShown',xLabel:'按停时刻 / s（课堂示意）',"
  "yLabel:'大表盘秒针读数 / s',\n"
  "      xUnit:'s',yUnit:'s',title:'大盘读数 — 按停时刻 '+tail}};")
CHART_NEW = ("    stopwatchMeasure:{x:'t',y:'secShown',xLabel:'按停时刻 / s（课堂示意）',"
  "yLabel:'大表盘秒针读数 / s',\n"
  "      xUnit:'s',yUnit:'s',title:'大盘读数 — 按停时刻 '+tail},\n"
  "    /* 第九十九节：第十章三课各配一张教材对应的关系图，不再串到重力那张。 */\n"
  "    weighBuoyancy:{x:'测力计示数 F拉 / N',y:'浮力 F浮 / N',"
  "xLabel:'测力计示数 F拉 / N',yLabel:'浮力 F浮 / N',xUnit:'N',yUnit:'N',"
  "title:'浮力 F浮 — 测力计示数 F拉 '+tail},\n"
  "    buoyancyFactors:{x:'vNum',y:'浮力 F浮 / N',"
  "xLabel:'浸入体积（相对档位 · 课堂示意）',yLabel:'浮力 F浮 / N',xUnit:'',yUnit:'N',"
  "title:'浮力 F浮 — 浸入体积档位 '+tail},\n"
  "    archimedes:{x:'排开水重 G排 / N',y:'浮力 F浮 / N',"
  "xLabel:'排开水重 G排 / N',yLabel:'浮力 F浮 / N',xUnit:'N',yUnit:'N',"
  "title:'浮力 F浮 — 排开水重 G排 '+tail}};")
replace('力学实验台-分层源码.html', CHART_OLD, CHART_NEW)

# ---------- 4. 打包表：不新建主题单文件，浮力那份从 1 个实验变 4 个 ----------
replace('_build_mechanics.js',
        "desc:'总复习版（默认全部 52 个实验、全部 61 种器材）'",
        "desc:'总复习版（默认全部 55 个实验、全部 64 种器材）'")
replace('_build_mechanics.js',
        "desc:'浮力 · 1 个实验'", "desc:'浮力 · 4 个实验'")

# ---------- 5. 目录归位 ----------
TOC = '初中物理实验室.html'
NEWE = """
  /* ===== 第九十九节·人教版 2024 八下第十章《浮力》10.1／10.2 三条教材实验 =====
   * f:'mech' 走力学分层源码已有的浮力主题，d 是 ?exp= 稳定键；三条按教材顺序接在 10.3 之前。 */
  weighBuoyancy:{n:'测量铝块在水中所受浮力（称重法）',f:'mech',k:'10.1 演示',d:'weighBuoyancy',
    g:'弹簧测力计、铝块、烧杯、水、细线',w:'按图 10.1-3 甲读空气中重力、乙浸没读示数、丙只改浸没深度再读；盯住示数变小多少，由 G 与 F拉 自己算浮力',tag:'教材要求先测重力再浸水，顺序颠倒会因铝块沾水使测出的重力偏大；示数是课堂示意量'},
  buoyancyFactors:{n:'探究浮力大小跟哪些因素有关',f:'mech',k:'10.1 实验',d:'buoyancyFactors',
    g:'弹簧测力计、铝块、铁块、铜块、水、浓盐水、酒精、烧杯',w:'用控制变量法：一次只改浸入体积、液体密度、物体材料或浸没深度中的一个，各记一组再自己写结论',tag:'教材只给定性结论；物块密度、液体密度与示数是课堂示意量，不冒充实测数据'},
  archimedes:{n:'探究浮力大小跟排开液体所受重力的关系',f:'mech',k:'10.2 实验',d:'archimedes',
    g:'弹簧测力计、物块、溢水杯、小桶、水、细线',w:'按图 10.2-2 甲测空桶、乙测物重、丙浸没并用小桶接排开的水、丁称桶和水，把教材表格那几列记齐，多测两次再自己写结论',tag:'教材要求水面与溢水口相平、物体要浸没；没装满的一组只作误差对照，不算有效组'}
"""
# E 表最后一个条目结尾要补逗号（第九十七节已经补过，这里幂等跳过）
if "不是教材给的实测数据'}\n};" in rd(TOC):
    replace(TOC, "不是教材给的实测数据'}\n};", "不是教材给的实测数据'},\n};")
else:
    print('skip E-table trailing comma (already patched by wire 97)')
# 第九十七节的 handGenerator 当时是 E 表最后一项、没写尾逗号；这一轮要接三项在它后面
if "不冒充 50 Hz 实测与磁通量公式'}\n" in rd(TOC):
    replace(TOC, "不冒充 50 Hz 实测与磁通量公式'}\n", "不冒充 50 Hz 实测与磁通量公式'},\n")
else:
    print('skip handGenerator trailing comma')
replace(TOC, "\n};\n\n/* ============ 二、课本目录",
        NEWE + "\n};\n\n/* ============ 二、课本目录")

SEC_OLD = """{b:'8b',no:'第十章',name:'浮力',fix:'力学实验台-分层源码.html',s:[
  {no:'10.1',n:'浮力',e:[],gap:['测量铝块在水中所受浮力（称重法）','探究浮力大小跟哪些因素有关']},
  {no:'10.2',n:'阿基米德原理',e:[],gap:['探究浮力大小跟排开液体所受重力的关系']},
  {no:'10.3',n:'物体的浮沉条件及应用',e:['buoyancy'],gap:[]},
  {no:'10.4',n:'跨学科实践：制作微型密度计',newOnly:true,e:[],gap:[],p:['制作微型密度计']}
 ]},"""
SEC_NEW = """{b:'8b',no:'第十章',name:'浮力',fix:'力学实验台-分层源码.html',s:[
  {no:'10.1',n:'浮力',e:['weighBuoyancy','buoyancyFactors'],gap:[]},
  {no:'10.2',n:'阿基米德原理',e:['archimedes'],gap:[]},
  {no:'10.3',n:'物体的浮沉条件及应用',e:['buoyancy'],gap:[]},
  {no:'10.4',n:'跨学科实践：制作微型密度计',newOnly:true,e:[],gap:[],p:['制作微型密度计']}
 ]},"""
replace(TOC, SEC_OLD, SEC_NEW)
replace(TOC, '95 个实验 · 点目录直接进实验台', '98 个实验 · 点目录直接进实验台')

# ---------- 6. 隐藏页脚证据分级 ----------
EV = (" **〔教材规范性·人教版 2024 八下 10.1 演示／10.1 实验／10.2 实验，电子课本原文与配套课件教案多来源一致，强〕**"
 "10.1 演示「测量浸没在水中的铝块所受的浮力」按图 10.1-3 甲乙丙：甲在弹簧测力计下悬挂铝块、静止时读出示数即重力；乙把铝块浸没水中看示数变化、算变化了多少；丙改变浸没深度再看示数；教材由此给 F浮 = G − F拉 与「浸没在水中的铝块所受浮力跟深度没有关系」，并要求先测重力再浸水、顺序颠倒会因铝块沾水使测出的重力偏大。"
 "10.1 实验「探究浮力的大小与哪些因素有关」给空矿泉水瓶压入水中的猜想 1 与液体密度的猜想 2，写明「每次只探究与其中一个量的关系，其他量保持不变」的控制变量法，过程 1 逐渐增大浸在液体中的体积（图 10.1-5）、过程 2 把同一个物体浸没在不同液体中测量，结论与浸在液体中的体积、液体密度有关，与浸没深度、物体本身的密度无关。"
 "10.2 实验「探究浮力的大小与排开液体所受重力的关系」要求先想怎样用称重法测浮力、怎样测排开液体所受重力、怎样设计操作顺序减小误差；按图 10.2-2 甲测空桶重、乙测物重、丙浸没并用小桶收集排开的水（教材标注「水面与溢水口相平」「物体要浸没在液体中」）、丁称桶和水，把数据记进含「次数／G桶／G物／F1／G总／G排／F浮」的表格并多次测量避免偶然性；结论即阿基米德原理 F浮 = G排 = m排 g = ρ液 V排 g，V排 不一定等于物体体积。"
 "〔厂商作品页面·seesciencelab.com/buoyancy，经验总结，中〕页面自述适用课程为人教版八下第十章 10.1／10.2／10.3，只借「称重法三步、F-h 图像、控制变量、溢水杯没装满导致 G排 偏小、挂钩位置不随示数变化、运动过程放慢」这些动作与模型边界自述；不照搬它的 g=10 N/kg 以外数值、空桶重 0.4 N、溢水杯尺寸、浮沉条件实验室与题库，也不把它的示例读数印成教材数据。"
 "〔本项目工程判断·弱〕物块体积与密度、液体密度、空桶重、测力计示数、溢水杯尺寸、溢出水量、没装满时的 0.6 示意折扣、像素与逐帧时长全是课堂示意量；教材只给 F浮 = G − F拉 与 F浮 = G排 = ρ液 g V排 两条公式与三力平衡，不塞入高中内容。"
 "〔第九十九节·本项目实测〕本轮把第十章 10.1／10.2 三条「还没做」灰卡按教材顺序做成第 96–98 个已做实验，待补演示由 30 条减到 27 条；力学内核新增一份 b99Frame 时间轴与三份教材规则、元件层三行注册三套教材装置、宿主一份 b99MakeExp 装配器＋3 行配置表接三课，不新建主题单文件（浮力主题由 1 个实验变 4 个）；公共做中学骨架给每课一道猜想、一张中文宽记录表、一道按教材给的结论闸门与「能跑的步骤跑完才让记」闸门；点 10.1／10.2 节直接进本节第一个实验，同节其它实验一键换。仿真不替代动手实验。")
s = rd(TOC)
if '〔第九十九节·本项目实测〕' not in s:
    f = s.find('<div class="footer"'); i = s.find('</div>', f)
    assert i > f > 0
    s = s[:i] + EV + s[i:]
    wr(TOC, s)
    print('patched TOC footer evidence')
else:
    print('skip TOC footer evidence')

print('WIRE 99 DONE')
