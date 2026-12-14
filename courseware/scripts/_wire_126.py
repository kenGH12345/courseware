# LAYOUT-SHIM: SD=scripts, ROOT=project root
import os as _os
SD=_os.path.dirname(_os.path.abspath(__file__))
ROOT=_os.path.dirname(SD)
# -*- coding: utf-8 -*-
"""第一百二十六节幂等接线：所有实验统一交互（生成侧）。

ken哥 两张截图：
 ①「这个还有实验没清理完」＝实验面板里还排着「重置实验／记录这组读数／清空记录／生成实验报告」；
 ②「这个步骤统一放在实验面板左上角」＝「这节课按 4 步做 · 每步只改一个条件」步骤条。
要求「这些都做完统一的交互」，不是只修声学一课。

统一口径（对齐第 123 节已被接受的力学系）：
  · 实验面板右上角 = .panel-head 里唯一的「重置实验」；
  · 「记录这组读数」「清空记录」→ 做中学第 ② 步卡，「生成实验报告」→ 第 ③ 步卡；
  · 步骤条 → 实验面板最上面（面板头下面、画布上面），靠左；
  · 自由搭建页（无做中学闭环）按力学系参照保持不动；
  · 「自己搭一套」入口第 123 节已去掉，本脚本只做守卫断言，不再造新按钮。

复用第 123 节的骨架机制：inquiry-core.js 的 renderSteps() 重画前按 C.actionIds
把真按钮停回 #inquiryActionPark，重画后调 C.mountStepActions(host) 挂回去。
本节的挂载块 _126_ui_block.js 按 data-i126-step 分档，移动的是同一个 DOM 节点，
宿主与 InquiryCore 绑的 onclick 都不丢。

顺序：先走 _wire_125.py 全链（把已改的 inquiry-core.js 刷进 13 份打包），
再改三套独立课件，最后回读断言。重跑幂等。
"""
import os, sys, re, subprocess
B =ROOT
def rd(p):
    with open(os.path.join(B, p), 'r', encoding='utf-8', newline='') as f: return f.read()

def wr(p, s):
    with open(os.path.join(B, p), 'w', encoding='utf-8', newline='') as f: f.write(s.replace('\r\n', '\n'))

def once(s, old, new, label):
    assert old in s, '锚点找不到：' + label
    assert s.count(old) == 1, '锚点不唯一：' + label
    return s.replace(old, new, 1)

def must(cond, msg):
    if not cond: raise AssertionError(msg)

# ── 0. 全链：把 inquiry-core.js 的 126 节停靠名单刷进 13 份打包产物 ──
subprocess.check_call([sys.executable, os.path.join(SD,'_wire_125.py')], cwd=ROOT)

# ── 1. 三套独立课件统一内联挂载块 ──
BLOCK = rd('_126_ui_block.js').replace('\r\n', '\n').rstrip('\n')
INLINE = '<script id="i126-ui-block">\n' + BLOCK + '\n</script>'
INLINE_RE = re.compile(r'<script id="i126-ui-block">[\s\S]*?</script>')
ANCHOR = '<script src="inquiry-core.js"></script>'
CIR, ACO, OPT = '串并联电路-实验台.html', '声学实验台.html', '光学实验台.html'
def core_anchor(s, f):
    """单文件化后 inquiry-core.js 已内联，原来的 <script src> 锚点没了。
    用 data-inline 块当等价锚点，挂载块仍插在骨架之后，执行顺序不变。"""
    if ANCHOR in s: return ANCHOR
    m = re.search(r'<script data-inline="inquiry-core\.js">[\s\S]*?</script>', s)
    must(m, f + ' 单文件化后找不到 inquiry-core 内联块作锚点')
    return m.group(0)
for f in (CIR, ACO, OPT):
    s = rd(f)
    if INLINE_RE.search(s):
        if INLINE_RE.search(s).group(0) != INLINE:
            wr(f, INLINE_RE.sub(lambda m: INLINE, s, count=1)); print('wire 126 block refresh', f)
        else: print('skip 126 block', f)
    else:
        tag = core_anchor(s, f)
        wr(f, once(s, tag, tag + '\n' + INLINE, f + ' block anchor'))
        print('wire 126 block', f)

# ── 2. 公共 CSS：面板头（与分层源码第 123 节同一份规则） ──
HEAD_CSS = ('.panel-head{display:flex;align-items:center;justify-content:space-between;gap:8px}\n'
            '.panel-head h3{margin:0}\n'
            '.panel-head .btn{margin-left:auto;font-size:11px;padding:3px 9px;white-space:nowrap}\n')
for f in (CIR, ACO, OPT):
    s = rd(f)
    if '.panel-head{' not in s:
        s2 = re.sub(r'^(\.board-bar\{[^\n]*\}\n)', lambda m: m.group(1) + HEAD_CSS, s, count=1, flags=re.M)
        must(s2 != s, f + ' board-bar css 锚点找不到')
        wr(f, s2); print('wire 126 head css', f)
    else: print('skip 126 head css', f)

# ── 2.5 做中学三步栏样式统一（按钮归位后，右栏不能出现 tab 折行 / 灰底选中） ──
# 改前实测：光学右栏没有这份 CSS，三个 tab 折成两行；电路有旧的
# .step-tab span{display:block}，把「① 先猜」「待做」折成上下两行。
# 与力学系分层源码／声学同一份规则，按 #inquirySteps 限定作用域，不动其它 .step-tab 用法。
STEPS_CSS = ("""/* 第一百二十六节：做中学三步栏与力学／声学同一份样式，按钮归位后不折行。 */
#inquirySteps{margin-bottom:8px}
#inquirySteps .step-tabs{display:flex;gap:4px;margin-bottom:5px}
#inquirySteps .step-tab{flex:1 1 0;min-width:0;display:flex;justify-content:center;align-items:center;gap:4px;
  border:1px solid var(--line);background:#fff;color:#475569;border-radius:7px;
  padding:4px 3px;font-family:inherit;font-size:11px;line-height:1.3;white-space:nowrap;cursor:pointer}
#inquirySteps .step-tab:hover{border-color:var(--primary);background:#f7faff}
#inquirySteps .step-tab.on{border-color:var(--primary);background:#e0edff;color:#1d4ed8;font-weight:700}
#inquirySteps .step-tab [data-step-state]{font-size:10px;font-weight:600;color:#94a3b8}
#inquirySteps .step-tab.on [data-step-state]{color:#1d4ed8}
#inquirySteps [hidden]{display:none!important}
/* 电路旧规则 .step-tab span{display:block} 会把「① 先猜」「待做」折成两行。 */
#inquirySteps .step-tab span{display:inline}
""")
for f in (CIR, OPT):
    s = rd(f)
    if '第一百二十六节：做中学三步栏与力学／声学同一份样式' not in s:
        s2 = re.sub(r'^(\.board-bar\{[^\n]*\}\n)', lambda m: m.group(1) + STEPS_CSS, s, count=1, flags=re.M)
        must(s2 != s, f + ' step css 锚点找不到')
        wr(f, s2); print('wire 126 step css', f)
    else: print('skip 126 step css', f)

# ── 3. 声学实验台：面板头／步骤条左上／三个真按钮停进 park ──
s = rd(ACO)
ACO_OLD = """      <div class="panel col">
        <h3>实验操作</h3>
        <div class="board-box"><svg id="board" viewBox="0 0 960 600"></svg></div>
        <div class="status" id="status"></div>
        <div class="readout" id="readout"></div>
        <div id="controls"></div>
        <div id="lessonChain"></div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:10px">
          <button class="btn" id="btnReset">重置实验</button>
          <button class="btn" id="labRec">记录这组读数</button>
          <button class="btn" id="labClear">清空记录</button>
          <button class="btn" id="labReport">生成实验报告</button>
        </div>
      </div>
      <div class="panel col">
        <h3>做中学 · 先猜 → 记录 → 写结论</h3>
        <div id="inquirySteps"></div>"""
ACO_NEW = """      <div class="panel col">
        <!-- 第一百二十六节：重置实验在实验面板右上角；步骤条在面板左上角
             （面板头正下方、画布上方）；记录／清空／报告三个真按钮停进 park，
             由 __I126__.mountStepActions 挂进做中学第 ②／③ 步卡。 -->
        <div class="panel-head"><h3>实验操作</h3><button class="btn" id="btnReset">重置实验</button></div>
        <div id="lessonChain"></div>
        <div class="board-box"><svg id="board" viewBox="0 0 960 600"></svg></div>
        <div class="status" id="status"></div>
        <div class="readout" id="readout"></div>
        <div id="controls"></div>
      </div>
      <div class="panel col">
        <h3>做中学 · 先猜 → 记录 → 写结论</h3>
        <div id="inquiryActionPark" style="display:none">
          <button class="btn" id="labRec" data-i126-step="2">记录这组读数</button>
          <button class="btn" id="labClear" data-i126-step="2">清空记录</button>
          <button class="btn" id="labReport" data-i126-step="3">生成实验报告</button>
        </div>
        <div id="inquirySteps"></div>"""
if 'data-i126-step="2"' not in s:
    s = once(s, ACO_OLD, ACO_NEW, 'acoustics lab DOM')
else: print('skip 126 acoustics DOM')
# 实验页「清空记录」以前没有绑定（init 的 recClear 指向自由搭建页 #recClear），补上。
ACO_BIND_OLD = "$('#labReport').onclick=()=>{InquiryCore.openReport()};"
ACO_BIND_NEW = (ACO_BIND_OLD + "\n"
    "/* 第一百二十六节：搬进第 ② 步卡的「清空记录」按同一份 state 清表并重画三步栏。 */\n"
    "$('#labClear').onclick=()=>{state.records=[];state.conclusion='';"
    "InquiryCore.renderDataPanel();InquiryCore.renderSteps();recalc()};")
if "$('#labClear').onclick" not in s:
    s = once(s, ACO_BIND_OLD, ACO_BIND_NEW, 'acoustics labClear bind')
else: print('skip 126 acoustics labClear bind')
wr(ACO, s); print('wire 126 acoustics done')

# ── 4. 光学实验台：面板头／右栏补三步栏／三按钮停进 park ──
s = rd(OPT)
OPT_OLD = """    <div class="panel col">
      <div class="board-bar">
        <span class="badge" id="badgeCircuit">待开始</span>
        <span class="badge gray" id="badgeType">—</span>
        <button class="btn" id="recBtn">记录这组读数</button>
        <button class="btn" id="recClear">清空记录</button>
        <button class="btn" id="reportBtn">生成实验报告</button>
        <button class="btn" id="btnReset">重置实验</button>
      </div>
      <div class="board-box"><svg id="board" viewBox="0 0 960 520" aria-label="光学实验画布"></svg></div>"""
OPT_NEW = """    <div class="panel col">
      <!-- 第一百二十六节：与力学／声学一致，重置实验在面板右上角。 -->
      <div class="panel-head"><h3>实验操作</h3><button class="btn" id="btnReset">重置实验</button></div>
      <div class="board-bar">
        <span class="badge" id="badgeCircuit">待开始</span>
        <span class="badge gray" id="badgeType">—</span>
      </div>
      <div class="board-box"><svg id="board" viewBox="0 0 960 520" aria-label="光学实验画布"></svg></div>"""
if 'data-i126-step="2"' not in s:
    s = once(s, OPT_OLD, OPT_NEW, 'optics lab DOM')
OPT_SIDE_OLD = """    <aside class="panel col">
      <h3>数据记录</h3>
      <div id="dataPanel" class="tip-small"></div>"""
OPT_SIDE_NEW = """    <aside class="panel col">
      <!-- 第一百二十六节：光学以前没给 InquiryCore 传 steps，右栏一整块没有做中学三步；
           补上挂载位，记录／清空／报告三个真按钮按 data-i126-step 挂进 ②／③ 步卡。 -->
      <h3>做中学 · 三步</h3>
      <div id="inquiryActionPark" style="display:none">
        <button class="btn" id="recBtn" data-i126-step="2">记录这组读数</button>
        <button class="btn" id="recClear" data-i126-step="2">清空记录</button>
        <button class="btn" id="reportBtn" data-i126-step="3">生成实验报告</button>
      </div>
      <div id="inquirySteps"></div>
      <h3>数据记录</h3>
      <div id="dataPanel" class="tip-small"></div>"""
if '<div id="inquirySteps"></div>' not in s:
    s = once(s, OPT_SIDE_OLD, OPT_SIDE_NEW, 'optics inquiry side DOM')
OPT_INIT_OLD = "  container:{dataPanel:'#dataPanel',reportHost:'#reportHost',quests:'#quests',status:'#status',recBtn:'#recBtn',recClear:'#recClear',reportBtn:'#reportBtn'},"
OPT_INIT_NEW = ("  container:{dataPanel:'#dataPanel',reportHost:'#reportHost',quests:'#quests',status:'#status',"
                "recBtn:'#recBtn',recClear:'#recClear',reportBtn:'#reportBtn',steps:'#inquirySteps'},\n"
                "  mountStepActions:host=>window.__I126__&&window.__I126__.mountStepActions(host),\n"
                "  actionIds:['recBtn','recClear','reportBtn'],")
if 'actionIds:' not in s:
    s = once(s, OPT_INIT_OLD, OPT_INIT_NEW, 'optics init')
else: print('skip 126 optics init')
wr(OPT, s); print('wire 126 optics done')

# ── 5. 电路课本实验页：面板头＋重置／步骤条左上／三按钮停进 park ──
s = rd(CIR)
CIR_OLD = """    <div class="panel col">
      <div class="board-bar">
        <span class="badge" id="tbBadge">课本实验</span>
        <button class="btn" id="tbRecBtnTextbook" title="把这一帧记进实验记录表">记录这组读数</button>
        <button class="btn" id="tbRecClearTextbook">清空记录</button>
        <button class="btn" id="tbReportBtnTextbook">生成实验报告</button>
      </div>
      <div class="board-box">
        <svg id="tbBoard" viewBox="0 0 960 600" aria-label="课本实验装置画布"></svg>
      </div>
      <div class="status" id="tbStatus"></div>
      <div id="tbSteps" class="tb-steps" role="group" aria-label="教材实验步骤（可点）"></div>
      <div id="tbMotion" class="tb-motion"></div>
      <div class="readout" id="tbReadout"></div>
      <div class="tip-small" id="tbRule"></div>
    </div>

    <aside class="panel col inspector">
      <h3>做中学 · 先猜 → 记录 → 写结论</h3>
      <div id="inquirySteps"></div>"""
CIR_NEW = """    <div class="panel col">
      <!-- 第一百二十六节：课本实验页也统一「重置在右上、步骤在左上」；
           记录／清空／报告三个真按钮停到做中学 ②／③ 步卡里。 -->
      <div class="panel-head"><h3>实验操作</h3><button class="btn" id="tbResetTextbook">重置实验</button></div>
      <div id="tbSteps" class="tb-steps" role="group" aria-label="教材实验步骤（可点）"></div>
      <div class="board-bar">
        <span class="badge" id="tbBadge">课本实验</span>
      </div>
      <div class="board-box">
        <svg id="tbBoard" viewBox="0 0 960 600" aria-label="课本实验装置画布"></svg>
      </div>
      <div class="status" id="tbStatus"></div>
      <div id="tbMotion" class="tb-motion"></div>
      <div class="readout" id="tbReadout"></div>
      <div class="tip-small" id="tbRule"></div>
    </div>

    <aside class="panel col inspector">
      <h3>做中学 · 先猜 → 记录 → 写结论</h3>
      <div id="inquiryActionPark" style="display:none">
        <button class="btn" id="tbRecBtnTextbook" data-i126-step="2" title="把这一帧记进实验记录表">记录这组读数</button>
        <button class="btn" id="tbRecClearTextbook" data-i126-step="2">清空记录</button>
        <button class="btn" id="tbReportBtnTextbook" data-i126-step="3">生成实验报告</button>
      </div>
      <div id="inquirySteps"></div>"""
if 'data-i126-step="2"' not in s:
    s = once(s, CIR_OLD, CIR_NEW, 'circuit textbook DOM')
else: print('skip 126 circuit DOM')
CIR_INIT_OLD = "  container:{dataPanel:'#dataPanel',reportHost:'#reportHost',quests:'#quests',status:'#status',recBtn:'#recBtn',recClear:'#recClear',reportBtn:'#reportBtn',steps:'#inquirySteps'},"
CIR_INIT_NEW = (CIR_INIT_OLD + "\n"
    "  mountStepActions:host=>window.__I126__&&window.__I126__.mountStepActions(host),\n"
    "  actionIds:['tbRecBtnTextbook','tbRecClearTextbook','tbReportBtnTextbook'],")
if 'actionIds:' not in s:
    s = once(s, CIR_INIT_OLD, CIR_INIT_NEW, 'circuit init')
else: print('skip 126 circuit init')
CIR_BIND_OLD = "$('#tbReportBtnTextbook').onclick=()=>InquiryCore.openReport();"
CIR_BIND_NEW = (CIR_BIND_OLD + "\n"
    "/* 第一百二十六节：课本实验页的「重置实验」＝回到本课默认参数、停下动画与自动对照，\n"
    "   并清掉本课记录；与力学／声学／光学的重置口径一致。 */\n"
    "$('#tbResetTextbook').onclick=()=>{\n"
    "  if(window.__I125__&&window.__I125__.stopAuto)window.__I125__.stopAuto();\n"
    "  TB94.setExp(TB94.exp);\n"
    "  if(window.__I125__&&window.__I125__.resetSession)window.__I125__.resetSession();\n"
    "};")
if "$('#tbResetTextbook').onclick" not in s:
    s = once(s, CIR_BIND_OLD, CIR_BIND_NEW, 'circuit textbook reset bind')
else: print('skip 126 circuit reset bind')
wr(CIR, s); print('wire 126 circuit done')

# ── 6. 声学 init 也补挂载钩子（与光学／电路同一份配置） ──
s = rd(ACO)
ACO_INIT_OLD = "    recBtn:'#recBtn',recClear:'#recClear',reportBtn:'#reportBtn',steps:'#inquirySteps'},"
ACO_INIT_NEW = (ACO_INIT_OLD + "\n"
    "  mountStepActions:host=>window.__I126__&&window.__I126__.mountStepActions(host),\n"
    "  actionIds:['labRec','labClear','labReport'],")
if 'actionIds:' not in s:
    s = once(s, ACO_INIT_OLD, ACO_INIT_NEW, 'acoustics init')
else: print('skip 126 acoustics init')
wr(ACO, s); print('wire 126 acoustics init done')

# ── 6.5 公共做中学骨架的三句指路话术跟着按钮位置走 ──
# 改前右栏写着「记录、清空、生成报告都在工具栏里」「用画布上方的『记录这组读数』记录」，
# 按钮搬进 ②／③ 步卡后这两句会把学生指到空处。没挂按钮的课件仍用原话，DOM 不变。
c = rd('inquiry-core.js')
PAIRS = [
  ("""  host.innerHTML=`<div class="tip-small" style="margin-bottom:6px">记录、清空、生成报告都在工具栏里，不用选中任何东西就能用。</div>""",
   """  host.innerHTML=`<div class="tip-small" style="margin-bottom:6px">${C.mountStepActions
    ?'记录、清空、生成报告都在做中学第 ②／③ 步里':'记录、清空、生成报告都在工具栏里'}，不用选中任何东西就能用。</div>""",
   '126 core data panel hint'),
  ("""    return `<p class="tip-small">${note||'还没有记录。调好条件后点「记录这组读数」，测几组取平均值。'}</p>`;""",
   """    const defNote=C.mountStepActions
      ?'还没有记录。调好条件后，在做中学第 ② 步里点「记录这组读数」，测几组取平均值。'
      :'还没有记录。调好条件后点「记录这组读数」，测几组取平均值。';
    return `<p class="tip-small">${note||defNote}</p>`;""",
   '126 core empty records hint'),
  ("""  if(!rec.length)L.push('（还没有记录。用画布上方的「记录这组读数」记录。）');""",
   """  if(!rec.length)L.push(C.mountStepActions
    ?'（还没有记录。在做中学第 ② 步里点「记录这组读数」记录。）'
    :'（还没有记录。用画布上方的「记录这组读数」记录。）');""",
   '126 core report hint'),
]
for old, new, label in PAIRS:
    if old in c:
        c = once(c, old, new, label); print('wire', label)
    elif new in c: print('skip', label)
    else: raise AssertionError('话术锚点既不是旧版也不是新版：' + label)
wr('inquiry-core.js', c)
# 声学空表提示也要指到步卡（条件链已挪到面板左上角，仍叫「上面」没错）
s = rd(ACO)
ACO_NOTE_OLD = "?'还没有记录。先点上面条件链的第 ① 步，看读数和画面变了，再点「记录这组读数」。'"
ACO_NOTE_NEW = "?'还没有记录。先点面板左上角条件链的第 ① 步，看读数和画面变了，再做中学第 ② 步里点「记录这组读数」。'"
if ACO_NOTE_OLD in s:
    wr(ACO, once(s, ACO_NOTE_OLD, ACO_NOTE_NEW, 'acoustics empty note'))
    print('wire 126 acoustics empty note')
else: print('skip 126 acoustics empty note')
# 骨架改了，13 份内联打包产物必须同源（只重打包，不再跑整条接线链）
subprocess.check_call(['node', os.path.join(B, '_build_mechanics.js')], cwd=ROOT)

# ── 7. 回读断言：说了改了什么，就数一遍 ──
core = rd('inquiry-core.js')
must("(C.actionIds||['labRec','labReport'])" in core, '骨架停靠名单未配置化')
must("C.mountStepActions\n    ?'记录、清空、生成报告都在做中学第 ②／③ 步里'" in core
     and "在做中学第 ② 步里点「记录这组读数」记录" in core, '骨架指路话术未跟按钮位置同步')
for f in (CIR, ACO, OPT):
    s = rd(f)
    must('__I126__' in s and 'data-i126-step="2"' in s and 'actionIds:' in s, f + ' 126 未落地')
    # 等价迁移：电路课件后来加了「课本实验页」，两个页各有一个面板头；
    # 旧守卫按「整份恰好一个」判，产品演进后误报。改成按页声明的期望数，仍是严格相等。
    must(s.count('<div class="panel-head">') == (2 if f == CIR else 1), f + ' 面板头数量不对')
    must(s.count('>重置实验</button>') == (2 if f == CIR else 1), f + ' 重置实验按钮数量不对')
    must(not re.search(r'<button[^>]*>[^<]*自己搭一套', s), f + ' 还留着自己搭一套按钮')
must(rd(OPT).count('<div id="inquirySteps"></div>') == 1, '光学三步栏挂载位不唯一')
must(rd(CIR).count('<div id="tbSteps"') == 1, '电路步骤条不唯一')
must(rd(ACO).count('<div id="lessonChain"></div>') == 1, '声学步骤条不唯一')
# 13 份打包产物的内联骨架必须是同一份（含 126 节配置化停靠名单）
PACKED = ['力学实验台.html', '力学-力与测量.html', '力学-压强.html', '力学-浮力.html',
          '力学-简单机械.html', '力学-运动与力.html', '物理-内能.html', '物理-热机.html',
          '物理-物态变化.html', '物理-电与磁.html', '物理-电磁波与通信.html',
          '物理-质量与密度.html', '物理-长度与时间.html']
for f in PACKED:
    must("(C.actionIds||['labRec','labReport'])" in rd(f), f + ' 内联骨架未同步 126')
    must('都在做中学第 ②／③ 步里' in rd(f), f + ' 内联骨架话术未同步')
print('WIRE 126 DONE | 3 套独立课件统一交互 + 13 份打包骨架同步')
