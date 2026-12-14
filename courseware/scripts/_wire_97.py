# LAYOUT-SHIM: SD=scripts, ROOT=project root
import os as _os
SD=_os.path.dirname(_os.path.abspath(__file__))
ROOT=_os.path.dirname(SD)
# -*- coding: utf-8 -*-
"""第九十七节产线：把三块分层源码幂等注入正式文件，并归位目录与打包表。
只做注入/接线，不在这里写物理规则或画法；重复运行不会重复插入。
"""
import io, os, sys

HERE =ROOT
def rd(name):
    return io.open(os.path.join(HERE, name), encoding='utf-8').read()
def wr(name, s):
    io.open(os.path.join(HERE, name), 'w', encoding='utf-8', newline='').write(s)
def inject(name, mark, anchor, text, before=True):
    s = rd(name)
    if mark in s:
        print('skip', name, mark[:42])
        return s
    assert anchor in s, 'anchor missing in ' + name + ': ' + anchor[:60]
    s = s.replace(anchor, (text + '\n' + anchor) if before else (anchor + '\n' + text), 1)
    wr(name, s)
    print('patched', name, len(text), 'bytes')
    return s
def replace(name, old, new):
    s = rd(name)
    assert old in s, 'old missing in ' + name + ': ' + old[:70]
    if new in s:
        print('skip replace', name)
        return s
    s = s.replace(old, new, 1)
    wr(name, s)
    print('replaced', name)
    return s

ENGINE = rd('_97_engine_block.js')
ELEMENTS = rd('_97_elements_block.js')
HOST = rd('_97_host_block.js')
TAIL = rd('_97_host_tail.js')
KINDS = rd('_97_host_kinds.js')

# ---------- 1. 力学内核 ----------
ENGINE_EXPORT = ('Object.assign(MechanicsEngine,{EM_TEXTBOOK,EM_RULE,EM_DEMO,EM_KINDS,EM_STEPS,'
       'EM_DURATION,EM_VIEW,EM_PROBES,emf,emcl,emLerp,emHas,emSteps,emMotionDuration,'
       'emDipoleAngle,emParams,emPhysics,emFrame,emReadout,emRecord,emSolve,emConclusionReady});')
inject('mechanics-engine.js', 'const EM_TEXTBOOK=Object.freeze(',
       'global.MechanicsEngine=MechanicsEngine;', ENGINE + '\n' + ENGINE_EXPORT)
replace('mechanics-engine.js', 'function solve(kind,p){\n  p=p||{};',
        'function solve(kind,p){\n  p=p||{};\n'
        '  /* 第九十七节：第二十章 11 课走同一份 emFrame，不在这个大 switch 里再堆 11 个 case。 */\n'
        "  if(EM_KINDS.includes(kind))return emSolve(kind,p);")

# ---------- 2. 元件层 ----------
inject('mechanics-elements.js', 'function em97Frame(',
       'const MechanicsElements={TYPES,PAINTERS,ICONS,', ELEMENTS)
ELEMENTS_EXPORT = ('Object.assign(MechanicsElements,{em97Shell,em97Frame,em97BarMagnet,'
       'em97Needle,em97FieldLines,em97Filings,em97NeedleArray,em97Solenoid,em97Horseshoe,'
       'em97Meter,em97Battery,em97Lamp,em97Arrow,em97FieldDirectionRigPaint,'
       'em97PoleInteractionRigPaint,em97OerstedRigPaint,em97SolenoidFieldRigPaint,'
       'em97SolenoidDistributionRigPaint,em97ElectromagnetRigPaint,em97WireForceRigPaint,'
       'em97CoilTwistRigPaint,em97MotorContinuousRigPaint,em97InductionRigPaint,'
       'em97HandGeneratorRigPaint});')
inject('mechanics-elements.js', 'Object.assign(MechanicsElements,{em97Shell',
       'global.MechanicsElements=MechanicsElements;', ELEMENTS_EXPORT)

# ---------- 3. 分层源码宿主 ----------
inject('力学实验台-分层源码.html', 'const EM97_KEYS=E.EM_KINDS.slice();',
       "const EXP_IDS=ACTIVE_TOPIC==='all'?Object.keys(EXPS):topicExps(ACTIVE_TOPIC);", HOST)
# 锚点必须是 GUESSES 表之后的 let QUESTS=[]：第一处 refreshQuests() 在 setTopic() 里，
# 把猜想接进去只在「换主题」时生效，首次打开总复习版会少 11 道猜想题。
inject('力学实验台-分层源码.html', 'Object.assign(GUESSES,EM97_GUESS_TABLE);',
       'let QUESTS=[];', TAIL)
inject('力学实验台-分层源码.html', "EXP_KINDS[k]={name:EM97_DEF[k].name,",
       'InquiryCore.init({', KINDS)
replace('力学实验台-分层源码.html', 'function leverRecordGate(){\n',
        'function leverRecordGate(){\n'
        '  /* 第九十七节：11 课都要「先跑完这一组过程，再记这一组」，'
        '不许拿动画中途一帧当结果。 */\n'
        '  if(E.EM_KINDS&&E.EM_KINDS.includes(state.exp)){\n'
        '    if(!labMotion.done)return {ok:false,msg:"先点「▶ 开始实验」，等这一组过程走完，再记这一组。"};\n'
        '    return {ok:true};\n'
        '  }\n')
replace('力学实验台-分层源码.html', 'function stepRecordReady(kind,rec){\n',
        'function stepRecordReady(kind,rec){\n'
        '  /* 第九十七节：结论闸门按每课教材要求给尺，统一读内核同一份判定。 */\n'
        '  if(E.EM_KINDS&&E.EM_KINDS.includes(kind))return E.emConclusionReady(kind,rec);\n')
replace('力学实验台-分层源码.html', "return M[kind]||'请根据记录的数据写出你的结论。';",
        "return M[kind]||EM97_PROMPTS[kind]||'请根据记录的数据写出你的结论。';")
replace('力学实验台-分层源码.html', "return M[kind]||'至少记 2 组，才好从数据里找规律。';",
        "return M[kind]||EM97_HINTS[kind]||'至少记 2 组，才好从数据里找规律。';")

# ---------- 4. 打包表：第 12 份主题单文件 ----------
BUILD_OLD = ("  {topic:'heatEngine', file:'物理-热机.html', scripts:LITE_SCRIPTS, "
  "desc:'九全第十四章 内能的利用 · 2 个实验（14.2 加热橡胶塞封口的试管／汽油机和柴油机模型）'}")
BUILD_NEW = BUILD_OLD + (",\n  {topic:'electricMagnetism', file:'物理-电与磁.html', scripts:LITE_SCRIPTS, "
  "desc:'九全第二十章 电与磁 · 11 个实验（研究磁场的方向／磁极间相互作用／奥斯特实验／观察通电螺线管的磁场／探究通电螺线管外部的磁场分布／探究电磁铁磁性强弱与什么因素有关／通电导线在磁场中受力／通电线圈在磁场中扭转／如何让通电线圈连续转动下去／探究什么情况下磁可以生电／研究手摇发电机）'}")
replace('_build_mechanics.js', BUILD_OLD, BUILD_NEW)

# ---------- 5. 目录归位 ----------
TOC = '初中物理实验室.html'
NEWE = """
  /* ===== 第九十七节·人教版 2024 九全第二十章《电与磁》11 条教材实验 =====
   * f:'mech' 走力学分层源码（已新建 electricMagnetism 主题），d 是 ?exp= 稳定键；
   * 20.5 是黄色跨学科实践卡，不冒充演示实验。 */
  fieldDirection:{n:'研究磁场的方向',f:'mech',k:'20.1 想想做做',d:'fieldDirection',
    g:'条形磁体、小磁针、玻璃板、铁屑',w:'在条形磁体周围不同地方放小磁针，看静止时 N 极指向哪；对调磁极再探一次，用磁感线／铁屑／小磁针阵列三种显示方式互相核对',tag:'方向角是课堂示意量；磁感线是假想曲线，铁屑没有 N/S 标记、定不了方向'},
  poleInteraction:{n:'磁极间相互作用',f:'mech',k:'20.1 磁现象',d:'poleInteraction',
    g:'两块条形磁体、悬线、支架',w:'悬挂一块磁体，用另一块的 N 或 S 极靠近，改一端、改距离各做一组，盯住往哪边偏',tag:'偏角与距离是课堂示意量，不是教材实测'},
  oersted:{n:'奥斯特实验',f:'mech',k:'20.2 演示',d:'oersted',
    g:'直导线、小磁针、电池、开关、导线',w:'在静止的小磁针上方放一根与它平行的直导线，断电、触接通电、对调电源正负极各做一组，看磁针偏不偏、往哪偏',tag:'教材要求「触接」短时通电以免烧坏电源；偏角是示意量'},
  solenoidField:{n:'观察通电螺线管的磁场',f:'mech',k:'20.2 分组实验',d:'solenoidField',
    g:'螺线管、小磁针、电源、开关、导线、铁棒',w:'把小磁针放到螺线管四周不同位置，通电看 N 极指向；在端部放小磁针判 N/S 极，改电流环绕方向、改匝数再各看一次',tag:'匝数只作强弱示意，不作场强定量标尺'},
  solenoidDistribution:{n:'探究通电螺线管外部的磁场分布',f:'mech',k:'20.2 实验',d:'solenoidDistribution',
    g:'螺线管、有机玻璃板、铁屑、小磁针、电源、开关、滑动变阻器、导线',w:'玻璃板上均匀撒铁屑，通电轻敲看排列；放小磁针看 N 极指向；改电流方向、改绕线方向各重复一次',tag:'铁屑只显分布形状、不能定方向；参考站明确这一模型边界'},
  electromagnet:{n:'探究电磁铁磁性强弱与什么因素有关',f:'mech',k:'20.3 实验',d:'electromagnet',
    g:'塑料管上绕的螺线管、木棒、铜棒、铁棒、大头针、电源、开关、滑动变阻器',w:'用吸起大头针多少比较磁性强弱（转换法），以基准组为准每次只改电流／匝数／插入的棒三者中的一个',tag:'教材只给定性结论；吸起针数是课堂示意量，不冒充实测数据'},
  wireForce:{n:'通电导线在磁场中受力',f:'mech',k:'20.4 演示 · 图 20.4-1',d:'wireForce',
    g:'蹄形磁体、导线 ab、两根金属导轨、电源、开关',w:'接通看导线 ab 沿导轨往哪边动；只对调电源、只对调磁极、两个同时改各做一组',tag:'受力大小与位移是课堂示意量；教材不给左手定则公式'},
  coilTwist:{n:'通电线圈在磁场中扭转',f:'mech',k:'20.4 演示 · 图 20.4-2/20.4-5',d:'coilTwist',
    g:'蹄形磁体、矩形线框、电源、开关',w:'按图 20.4-5 甲、乙、丙三个位置各闭合一次开关，盯住线圈转过多少角度、最后停在哪',tag:'转角是阻尼摆动示意；教材明确线框能转过一个角度但不能持续转动'},
  motorContinuous:{n:'如何让通电线圈连续转动下去',f:'mech',k:'20.4 想想做做 · 换向器',d:'motorContinuous',
    g:'粗漆包线矩形线圈、硬金属丝支架、强磁铁、电池、换向器、电刷、两个滑环',w:'把只刮半周漆皮、停在平衡位置、两个滑环、换向器四种办法各做一组，看能不能连续转、往哪边转',tag:'转速与相位是示意量；换向器在刚转过平衡位置时自动改变电流方向'},
  inductionCondition:{n:'探究什么情况下磁可以生电',f:'mech',k:'20.6 实验',d:'inductionCondition',
    g:'蹄形磁体、导线 AB、灵敏电流计、开关、多匝方形线圈',w:'按教材表格让导线静止、顺着磁感线动、切割磁感线动、斜着动、磁体动各做一组，再断开开关重复，看指针偏不偏、往哪偏',tag:'指针偏角是示意量；教材只给「闭合电路＋一部分导体切割磁感线」两个条件，不给 E=BLv'},
  handGenerator:{n:'研究手摇发电机',f:'mech',k:'20.6 发电机',d:'handGenerator',
    g:'手摇发电机模型、小灯泡、灵敏电流计、两个极性相反并联的发光二极管',w:'接小灯泡摇、换灵敏电流计、接两个反向二极管各做一组，再改摇动快慢看灯泡亮度与电流方向变化',tag:'电流相位、转速、亮度是课堂示意量；不冒充 50 Hz 实测与磁通量公式'}
"""
replace(TOC, "不是教材给的实测数据'}\n};", "不是教材给的实测数据'},\n};")
replace(TOC, "\n};\n\n/* ============ 二、课本目录",
        NEWE + "\n};\n\n/* ============ 二、课本目录")

SEC_OLD = """{b:'9',no:'第二十章',name:'电与磁',fix:'力学实验台-分层源码.html（要新建主题）',s:[
  {no:'20.1',n:'磁现象 磁场',e:[],gap:['研究磁场的方向','磁极间相互作用']},
  {no:'20.2',n:'电生磁',e:[],gap:['奥斯特实验','观察通电螺线管的磁场','探究通电螺线管外部的磁场分布']},
  {no:'20.3',n:'电磁铁 电磁继电器',e:[],gap:['探究电磁铁磁性强弱与什么因素有关']},
  {no:'20.4',n:'电动机',e:[],gap:['通电导线在磁场中受力','通电线圈在磁场中扭转','如何让通电线圈连续转动下去']},
  {no:'20.5',n:'跨学科实践：制作简易直流电动机',newOnly:true,e:[],gap:[],p:['制作简易直流电动机']},
  /* 新版把它挪到 20.6，旧版是 20.5；同一节两版只换编号，不换内容 */
  {no:'20.6',noOld:'20.5',n:'磁生电',e:[],gap:['探究什么情况下磁可以生电','研究手摇发电机']}
 ]},"""
SEC_NEW = """{b:'9',no:'第二十章',name:'电与磁',fix:'力学实验台-分层源码.html',s:[
  {no:'20.1',n:'磁现象 磁场',e:['fieldDirection','poleInteraction'],gap:[]},
  {no:'20.2',n:'电生磁',e:['oersted','solenoidField','solenoidDistribution'],gap:[]},
  {no:'20.3',n:'电磁铁 电磁继电器',e:['electromagnet'],gap:[]},
  {no:'20.4',n:'电动机',e:['wireForce','coilTwist','motorContinuous'],gap:[]},
  {no:'20.5',n:'跨学科实践：制作简易直流电动机',newOnly:true,e:[],gap:[],p:['制作简易直流电动机']},
  /* 新版把它挪到 20.6，旧版是 20.5；同一节两版只换编号，不换内容 */
  {no:'20.6',noOld:'20.5',n:'磁生电',e:['inductionCondition','handGenerator'],gap:[]}
 ]},"""
replace(TOC, SEC_OLD, SEC_NEW)

EV = (" **〔教材规范性·人教版 2024 九全 20.1／20.2／20.3／20.4／20.6 电子课本原文、教材配套课件教案多来源一致，强〕**"
 "20.1 想想做做「在条形磁体周围的不同地方，小磁针静止时指示着不同的方向。物理学中把小磁针静止时北极所指的方向规定为该点磁场的方向」、磁极间相互作用规律「同名磁极相互排斥，异名磁极相互吸引」；"
 "20.2 奥斯特实验「在静止的小磁针上方放一根与小磁针平行的直导线…把电源的正负极位置对调…再次观察小磁针的偏转情况」，配套教材划重点给「触接」短时通电的注意事项；"
 "20.2 实验「探究通电螺线管外部的磁场分布」给器材（螺线管、电源、开关、导线、有机玻璃板、铁屑、小磁针）与四步操作，结论「通电螺线管外部的磁场和条形磁体的磁场相似」「两端的极性跟螺线管中电流的方向有关」与安培定则；"
 "20.3 教材「用导线在塑料管上绕成一个螺线管…分别将木棒、铜棒和铁棒插入塑料管内，通过吸引小铁钉（或大头针）的数量判断螺线管磁性强弱的变化情况」，配套实验用转换法与控制变量法；"
 "20.4 演示图 20.4-1「把导线 ab 放在磁场里…把电源的正负极对调…把蹄形磁体上下磁极调换」与结论「力的方向跟电流的方向、磁感线的方向都有关系」；"
 "图 20.4-2「通电线框在磁场中可以转过一个角度，但不能持续转动」与图 20.4-5 甲乙丙三位置、平衡位置；想想做做「让线圈转起来」刮半周漆皮、图 20.4-6 换向器（两个彼此绝缘的铜半环与电刷）、转子与定子；"
 "20.6 实验「探究什么情况下磁可以生电」用导线 AB、灵敏电流计与开关按表格做九种情况，结论「闭合电路的一部分导体在磁场中做切割磁感线运动时，导体中就产生电流」；"
 "发电机演示「把手摇发电机和小灯泡用导线连接起来…转动速度越快，灯泡越亮」「两个发光二极管极性相反的并联起来…两个二极管交替发光」。"
 "〔厂商作品页面·seesciencelab.com/magnetic-field、/oersted-solenoid、/electric-motor、/electromagnetic-induction，经验总结，中〕只借「拖动小磁针探测方向／对调磁极／铁屑朝向与小磁针阵列分开显示」「反接电源看磁针偏转、改变匝数」「只对调电源或只对调磁极、平衡位置与换向器、拨一下、调电流和磁场改变转速」「导体切割磁感线时电流计偏转、断开开关、磁体运动、实验表自动填写」这些动作与模型边界自述；"
 "其页面明确写出「等效磁极是数学表示，不表示存在孤立磁荷」「磁感线疏密不作为场强定量标尺」「铁屑没有 N/S 标记、不能分辨正反方向」「数值是理想模型计算，非实验实测」「适用课程：人教版初中物理电与磁，偶极场公式与积分是拓展内容、不要求初中学生掌握」。"
 "不照搬 3D 电动机、Φ-t/e-t 图像、楞次定律、E=BLv 与变压器等高中内容，也不照搬它的记录表自动填写与网址分享。"
 "〔本项目工程判断·弱〕方向角、偏角、匝数、吸起大头针数、指针偏角、转速、相位、像素与逐帧时长全是课堂示意量；教材只给定性结论，不把这些写成教材公式或实测数据。"
 "〔第九十七节·本项目实测〕第二十章 11 条「还没做」灰卡按教材顺序做成第 85–95 个已做实验，待补演示由 41 条减到 30 条；"
 "力学内核新增一份 emFrame 时间轴与 11 份规则、元件层 11 行一行注册 11 套教材装置、宿主一份 em97MakeExp 装配器＋11 行配置表接 11 课，"
 "公共做中学骨架给每课一道猜想、一张中文宽记录表、一道教材结论闸门与「跑完才让记」闸门；按课时交付由 11 份增到 12 份（新增《物理-电与磁.html》）；"
 "点 20.1／20.2／20.3／20.4／20.6 节直接进本节第一个实验，同节其它实验一键换。仿真不替代动手实验。")
s = rd(TOC)
if '〔第九十七节·本项目实测〕' not in s:
    f = s.find('<div class="footer"'); i = s.find('</div>', f)
    assert i > f > 0
    s = s[:i] + EV + s[i:]
    wr(TOC, s)
    print('patched TOC footer evidence')
else:
    print('skip TOC footer evidence')

print('WIRE 97 DONE')
