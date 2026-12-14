# LAYOUT-SHIM: SD=scripts, ROOT=project root
import os as _os
SD=_os.path.dirname(_os.path.abspath(__file__))
ROOT=_os.path.dirname(SD)
# -*- coding: utf-8 -*-
"""第一百二十六节四份文档同步（追加式、幂等；回归真值读指定目录，不手填）。
ken哥 原话：「这个还有实验没清理完 … 这些都做完统一的交互」。"""
import io, os, glob, sys, re
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REG_NAME=os.path.basename(sys.argv[1].rstrip('/')) if len(sys.argv)>1 else 'reg_126_final2'
REG_DIR=sys.argv[1] if len(sys.argv)>1 else r'C:/Users/kenzheng/AppData/Local/Temp/'+REG_NAME
rcs=sorted(glob.glob(os.path.join(REG_DIR,'*.rc')))
logs=sorted(glob.glob(os.path.join(REG_DIR,'*.log')))
badrc=[os.path.basename(x)[:-3] for x in rcs if io.open(x,encoding='utf-8').read().strip()!='0']
fails=[];passes=0;errs=[]
for x in logs:
    t=io.open(x,encoding='utf-8',errors='replace').read()
    for ln in t.splitlines():
        if ln.startswith('FAIL'):fails.append(os.path.basename(x)[:-4]+': '+ln[:160])
        if ln.startswith('PASS '):passes+=1
    if any(z in t for z in ('Error:','Unhandled','node:internal')):errs.append(os.path.basename(x)[:-4])
assert len(rcs)==len(logs) and len(rcs)>0,'回归目录还没跑完或不完整'
if not badrc and not fails and not errs:
    REG_TEXT=('**%d 套通过 / %d 套失败**（`/tmp/%s/`，新增 `_test_physics_ui126.cjs` 35 条后共 %d 套；'
              '%d rc 全 0、0 行 `^FAIL`、0 node 异常、%d 条行首 `^PASS `）'
              %(len(rcs),len(badrc),REG_NAME,len(rcs),len(rcs),passes))
else:
    REG_TEXT=('**回归未完成/未全绿**：rc=%d badrc=%s FAIL=%d errs=%s'
              %(len(rcs),badrc[:6],len(fails),errs[:6]))
PATHS={
 'SKILL':r'C:/Users/kenzheng/.workbuddy/skills/interactive-courseware-builder/SKILL.md',
 'ARCH':r'C:/Users/kenzheng/.workbuddy/skills/interactive-courseware-builder/references/custom-sim-architecture.md',
 'NOTE':os.path.join(ROOT,'courseware','力学实验台-教师讲稿.md'),
 'LOG':os.path.join(ROOT,'.workbuddy','memory','2026-12-11.md'),
}
EXAMPLE=r'''**一节课的具体例子（改前产物长什么样 vs 改后产物长什么样）**：打开八上《声音的传播需要介质》（声学课件 `?exp=medium`）。**改前**：实验面板顶上只有「实验操作」四个字；「这节课按 4 步做 · 每步只改一个条件（控制变量法）」加「① 罩内有空气 / ② 抽出空气 / ③ 缓慢放回空气 / ④ 暂停声源（对照）」在画面**下面** y=1113；再往下 y=1200 才是一排四颗按钮「重置实验 / 记录这组读数 / 清空记录 / 生成实验报告」；右栏第 ② 步卡里写「点左边『记录这组读数』」，数据记录区又写「记录、清空、生成报告都在工具栏里，不用选中任何东西就能用。」**改后**：面板头「实验操作」的**右上角**只有一颗「重置实验」（x=1031, y=196）；那条「这节课按 4 步做」步骤条上移到面板**左上角** y=227（画布从 y=305 才起），靠左 x=31；右栏第 ② 步「记录数据」卡里放的是**两颗真按钮**「记录这组读数」「清空记录」，第 ③ 步「自己写结论」卡里放「生成实验报告」；数据记录区改「记录、清空、生成报告都在做中学第 ②／③ 步里」，空表提示改「先点面板左上角条件链的第 ① 步，看读数和画面变了，再做中学第 ② 步里点『记录这组读数』」。学生不用再在画面下面找按钮，也不会被一句话指到已经没有按钮的工具栏。'''

SKILL_TEXT=EXAMPLE+r'''

**ken哥 说「这个还有实验没清理完 … 这些都做完统一的交互」时按第一百二十六节落地**：改的是**生成侧（16 份课件的按钮 DOM/CSS/绑定与步骤条摆放）＋判据侧（专项 35 条、15 份旧判据等价迁移、14 张截图、14 张放大、全量回归与四份文档）**；物理内核、教材装置、元件画法、目录数据一字未动。① **先实证清点再动手**：三份 `_diag_126_*.cjs` 实测出「没清完」的只有声学、光学、电路课本实验页三套；力学系 13 份第 123 节已归位；自由搭建页没有做中学闭环，按力学系参照保持不动。② **统一口径**：实验面板右上角＝`.panel-head` 里唯一一颗「重置实验」；「记录这组读数」「清空记录」→ 做中学第 ② 步卡，「生成实验报告」→ 第 ③ 步卡；步骤条（声学 `#lessonChain`、电路 `#tbSteps`）→ 面板头正下方、画布上方、靠左；「自己搭一套」按钮入口第 123 节已去掉，本节只做守卫断言。③ **复用公共骨架，不新造一套**：`inquiry-core.js` 的 `renderSteps()` 停靠名单由写死两个 id 改成 `C.actionIds||['labRec','labReport']`；`_126_ui_block.js` 按 `data-i126-step` 把 `#inquiryActionPark` 里的**真实 DOM 节点**搬进对应步卡（不 clone、不新建，宿主与骨架的 `onclick` 都不丢），13 份打包产物由接线链同步同一份骨架。④ **三套课件各自的缺口**：声学补 `#labClear` 绑定；光学以前没给 `InquiryCore.init` 传 `steps`，右栏整块没有做中学三步栏，补 `#inquirySteps`＋挂载位＋统一样式；电路课本实验页以前根本没有「重置实验」，补 `#tbResetTextbook` 绑到 `TB94.setExp(TB94.exp)`＋停 125 节自动对照。⑤ **审核修正（放大复核抓到）**：按钮搬走后右栏三句指路话术还在说「工具栏里」「画布上方的『记录这组读数』」，会把学生指到空处，改成按 `C.mountStepActions` 分支说「做中学第 ②／③ 步里」；放大图还抓到光学三个步骤标签折成两行、电路每个标签内「① 先猜」「待做」上下折行，补上与力学／声学同一份 `#inquirySteps` 样式并覆盖电路旧的 `.step-tab span{display:block}`。⑥ **判据侧等价迁移不放宽尺子**：15 份旧判据点按钮前先切对应 tab（电路自由搭建页三份判据一份不动）；`_test_physics_sound_energy.cjs`／`_test_physics_sound_two.cjs` 切到 ② 步卡后还要点第 ① 步的猜想单选，补回 `#stepTab1`；空表提示判据跟着新话术改等价口径；可见性判据改判「按钮真的挂在 ② 步卡里」。⑦ 收尾：`_test_physics_ui126.cjs` **35 PASS / 0 FAIL**；14 张 `shots/e126-*.png` 14/14 唯一、0 页面错误；14 张 2 倍放大；**最终回归**：REG126_PLACEHOLDER。

- 统一交互（第一百二十六节）：新增 `_126_ui_block.js`／`_wire_126.py`／`_mig_126_tests.py`／`_test_physics_ui126.cjs`／`_shots_physics_ui126.cjs`／`_zoom_126.cjs`／`_doc_126.py` 与 4 份 `_diag_126_*.cjs`；改 `inquiry-core.js`（停靠名单配置化 + 三句指路话术）、`声学实验台.html`、`光学实验台.html`、`串并联电路-实验台.html`，13 份打包产物按接线链同步。
'''

ARCH_TEXT=r'''## 第一百二十六节 · 所有实验统一交互（按钮归位 + 步骤条左上角）

1. **先定改的是哪一侧**：面板头 DOM/CSS、按钮停靠与绑定、步骤条摆放、三步栏统一样式、骨架指路话术是**生成侧**；专项 35 条、15 份旧判据等价迁移、截图放大、全量回归、四份文档是**判据侧**。物理内核、教材装置、元件注册表、目录 E 表一字未动。
2. **范围来自实测，不来自文件名**：`_diag_126_ui.cjs` / `_diag_126_lab.cjs` / `_diag_126_deep.cjs` 深链逐页量出 —— 声学四颗按钮 y=1200、步骤条 y=1113；光学四颗在 `board-bar` y=195 且无 `#inquirySteps`；电路课本实验页三颗在 `board-bar` y=131、步骤条在画面下方 y=799；力学系 13 份 `.panel-head` 与 `data-step-action` 已就位。改后实测：三套的重置按钮都在面板头右上（x≈1031/1063, y≈196/131），步骤条在 y=227/165 且 `chain.y < board.y`、`chain.x - panel.x < 40`。
3. **一份骨架、三套宿主配置**：`renderSteps()` 重画前按 `C.actionIds` 把真节点停回 `#inquiryActionPark`，重画后调 `C.mountStepActions(host)`；`_126_ui_block.js` 只看 `data-i126-step`（2→② 卡，3→③ 卡）做 `appendChild`。移动节点而不是重建，宿主绑的 `$('#labRec').onclick`、`InquiryCore.init` 的 `container.recBtn` 绑定、`TB94` 课本实验页的三颗 `onclick` 全部沿用；`renderSteps()` 每次重画都会把按钮挂回原位，专项 4.*-4 / 2.6 锁住这条。
4. **宿主差异用配置收掉，不用改骨架默认值**：声学 `actionIds:['labRec','labClear','labReport']`、光学 `['recBtn','recClear','reportBtn']`、电路课本实验页 `['tbRecBtnTextbook','tbRecClearTextbook','tbReportBtnTextbook']`；力学系不传 `actionIds`，走 `['labRec','labReport']` 默认值，13 份打包产物与 `inquiry-core.js` 同源。
5. **补齐三处真实缺口**：声学 `#labClear` 以前没绑事件（init 的 `recClear` 指向自由搭建页），补成清 `state.records`＋重画数据面板/三步栏＋`recalc()`；光学补 `#inquirySteps` 容器与 `init.container.steps`，右栏第一次出现做中学三步；电路补 `#tbResetTextbook`，绑定先 `stopAuto()` 再 `TB94.setExp(TB94.exp)` 最后 `resetSession()`，与力学/声学/光学的「回默认参数 + 停动画 + 清记录」口径一致。
6. **审核修正 1（话术跟着位置走）**：`renderDataPanel()` 顶部说明、`recordsHTML()` 空表默认提示、`buildReport()` 报告里的无记录说明，都按 `C.mountStepActions` 分支改指「做中学第 ②／③ 步里」；没挂按钮的课件保持原话，DOM 不变。声学 `emptyRecordsNote` 改成「先点面板左上角条件链的第 ① 步 … 再做中学第 ② 步里点『记录这组读数』」。
7. **审核修正 2（放大复核抓到样式不统一）**：光学没有力学/声学那份 `#inquirySteps .step-tab` CSS，三个 tab 折成两行、选中态是灰底；电路旧规则 `.step-tab span{display:block}` 让每个 tab 内「① 先猜」「待做」上下折行。补同一份按 `#inquirySteps` 限定作用域的 CSS＋`span{display:inline}` 覆盖，三套放大图现在都是一行三 tab、选中态蓝色、文字不折行。
8. **判据侧等价迁移**：`_mig_126_tests.py` 只迁移 15 份指向声学／光学／电路课本实验页的判据，点按钮前加 `#stepTab2` / `#stepTab3`；电路自由搭建页的 `_test_inquiry` / `_test_measureR` / `_test_guessVerify` 按钮没搬，一份不动。切 tab 后要点第 ① 步猜想的补 `#stepTab1`；光学可见性判据改判 `#inquirySteps [data-step-action="2"] #recBtn`。首轮回归 14 套 rc≠0（13 套是 `element is not visible` 超时、1 套空格倍速抖动），迁移后逐份复跑全 0 FAIL。
9. **接线幂等**：`_wire_126.py` 先跑 `_wire_125.py` 全链（13 份打包骨架同步）→ 三套内联块/CSS/DOM/init/绑定 → 骨架话术 → 单独重打包 → 逐份回读断言（面板头唯一、重置按钮唯一、13 份内联骨架同源、无「自己搭一套」按钮）。连续重跑输出全 `skip`，课件字节不漂移。

**收尾口径**：`_test_physics_ui126.cjs` **35 PASS / 0 FAIL**；14 张 `shots/e126-*.png` 14/14 唯一、0 页面错误；14 张 2 倍放大；最终干净统一口径全量回归 REG126_PLACEHOLDER。
'''

NOTE_TEXT=r'''## 第一百二十六节 · 所有实验的按钮和步骤条放在同一个位置

'''+EXAMPLE+r'''

**改的是哪一侧**：生成侧（三套独立课件的面板头、按钮停靠、步骤条位置、三步栏样式与骨架话术）＋判据侧（专项 35 条、15 份旧判据等价迁移、截图放大、全量回归、四份文档）。物理规律、教材装置、器材画法与目录数据都没动，13 份力学系课件只是把同一份公共骨架重新打包了一遍。

**给老师讲课时怎么说**：这一轮不改任何实验内容，只把「进实验后在哪儿点」统一了。以后不管哪一课，进实验面板先看**左上角**那一条「这节课按几步做」或教材步骤条，按步骤做；要重来就点**右上角**的「重置实验」；记数据、清记录、出报告都在**右边做中学的三步栏里**——第 ② 步记录，第 ③ 步写结论。学生不用再记「这一课的按钮在画面下面、那一课的按钮在顶部工具条」。光学课件以前右栏没有做中学三步栏，这次也补上了；电路课本实验页以前没有重置按钮，这次也补上了。

**验收**：`_test_physics_ui126.cjs` **35 PASS / 0 FAIL**；14 张截图 14/14 唯一、0 页面错误；14 张 2 倍放大（面板头、步骤条、②③ 步卡、窄屏）；力学系 13 份与三套独立课件逐份回读核对；最终干净统一口径全量回归 REG126_PLACEHOLDER。
'''

LOG_TEXT=r'''
## 第一百二十六节（统一交互：按钮归位 + 步骤条左上角）

- 用户要求：两张截图 + 「这个还有实验没清理完」「这个步骤统一放在实验面板左上角」「这些都做完统一的交互」。
- 改前实证（`_diag_126_ui.cjs` / `_diag_126_lab.cjs` / `_diag_126_deep.cjs`）：第 123 节归位只做了力学系 13 份；声学四颗按钮 y=1200、步骤条 y=1113；光学四颗在 board-bar y=195 且无 `#inquirySteps`；电路课本实验页三颗在 board-bar y=131、`#tbSteps` 在画面下方 y=799，且没有重置按钮。
- 生成侧：`inquiry-core.js` 停靠名单改 `C.actionIds||[...]`；`_126_ui_block.js` 按 `data-i126-step` 搬真 DOM 节点；三套课件补 `.panel-head`、右上重置、左上步骤条、`#inquiryActionPark` 与 `actionIds`；声学补 `#labClear` 绑定，光学补三步栏挂载位，电路补 `#tbResetTextbook`（stopAuto + setExp + resetSession）；13 份打包产物走 `_wire_125.py` 全链同步骨架。
- 审核修正 1：按钮搬走后右栏还写「记录、清空、生成报告都在工具栏里」，三句指路话术按 `C.mountStepActions` 分支改指做中学 ②③ 步；声学空表提示改指「面板左上角条件链」＋「做中学第 ② 步」。
- 审核修正 2（2 倍放大抓到）：光学三个步骤标签折成两行、选中态灰底；电路 `.step-tab span{display:block}` 让标签内文字上下折行。补力学/声学同款 `#inquirySteps` CSS 与 `span{display:inline}` 覆盖，三套放大图统一为一行三 tab、蓝色选中态。
- 判据侧：`_test_physics_ui126.cjs` 35 PASS/0 FAIL；`_mig_126_tests.py` 等价迁移 15 份旧判据（点按钮前切 tab，电路自由搭建页三份不动），两份声学判据补 `#stepTab1`，空表提示与可见性判据改等价口径；首轮回归 14 套 rc≠0 → 逐份复跑全 0 FAIL。
- 验收：14 张 `e126-*.png` 14/14 唯一、0 页面错误；14 张 2 倍放大；`_wire_126.py` 连续重跑全 skip；最终 /tmp/REG126_NAME_PLACEHOLDER REG126_PLACEHOLDER。
'''

TEXTS={'SKILL':SKILL_TEXT,'ARCH':ARCH_TEXT,'NOTE':NOTE_TEXT,'LOG':LOG_TEXT}
TAG='<!-- DOC126 -->'
for k,fp in PATHS.items():
    old=io.open(fp,encoding='utf-8').read() if os.path.exists(fp) else ''
    t=TAG+'\n\n'+TEXTS[k].replace('REG126_PLACEHOLDER',REG_TEXT).replace('REG126_NAME_PLACEHOLDER',REG_NAME)
    if TAG in old:
        new=re.sub(r'\*\*\d+ 套通过 / \d+ 套失败\*\*（`/tmp/reg_126[^`]*/`[^\n]*',REG_TEXT,old,count=1)
        if new!=old:io.open(fp,'w',encoding='utf-8',newline='').write(new)
        print('update',k)
    else:
        with io.open(fp,'a',encoding='utf-8',newline='') as f:f.write('\n\n'+t)
        print('append',k)
    now=io.open(fp,encoding='utf-8').read()
    assert '第一百二十六节' in now and REG_TEXT.split('**')[1] in now,(k,'回读核对失败')
print('DOC 126 DONE |',REG_TEXT)
