# LAYOUT-SHIM: SD=scripts, ROOT=project root
import os as _os
SD=_os.path.dirname(_os.path.abspath(__file__))
ROOT=_os.path.dirname(SD)
# -*- coding: utf-8 -*-
"""第一百二十三节四份文档同步（追加式、幂等；回归真值读指定目录，不手填）。
ken哥 原话：「调整一个交互 重置实验放到实验面板 右上角 记录数据 生成报告 放到做中学
对应的位置 自己搭一套去掉；这个统一不要；能在实验中直接操作的 不要做成 ui 例如电路的开关闭环」。"""
import io, os, glob, sys
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REG_NAME='reg_123_final2'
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
    REG_TEXT=('**%d 套通过 / %d 套失败**（`/tmp/%s/`，新增 `_test_physics_ch20_em123.cjs` 35 条后共 %d 套；'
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

EXAMPLE=r'''**一节课的具体例子（改前产物长什么样 vs 改后产物长什么样）**：九全 20.2《观察通电螺线管的磁场》打开实验台。改前（实测 `_diag_123_ui.cjs` / `_diag_123_ops.cjs`）：画面下方控件区 y≈1256 有一排四颗按钮「重置实验｜记录这组读数｜生成实验报告｜自己搭一套 →」；再往下还有一排下拉，其中「教材做到哪一步」当前写着「③ 换电流方向」，「电源」当前写着「闭合」；画面里那只画在供电回路上的开关只是静态图形，点它没有任何反应——想断电必须到下面找「电源」下拉。改后：实验面板标题「实验操作」的**右上角就是「重置实验」**；右栏做中学第 ② 步「记录数据」卡里是同一颗「记录这组读数」真按钮，第 ③ 步「自己写结论」卡里是同一颗「生成实验报告」真按钮；「自己搭一套 →」不见了，只剩页签入口；控件区只剩「从右端看电流的环绕方向／线圈匝数／电流大小／管内／画面标注／显示／叠加地磁／显示装置磁感线」8 项，**「教材做到哪一步」和「电源」两个下拉一个都没有**；画面里那只开关写着「开关闭合」，直接点它 → 变「开关断开」、回路变灰、状态栏和观察卡一起写断电、中文回显与曲线同步。点画面上的「④ 换电流方向」步骤格，状态栏就切到「改变电流方向」，跟以前选下拉完全一样，但不用离开画面。'''

SKILL_TEXT=EXAMPLE+r'''

**ken哥 拿两张截图要求「调整一个交互」时按第一百二十三节落地**：改的是**生成侧（面板头／做中学挂载位／控件过滤／画面内实物开关／撤下拉后的联动信号）＋判据侧（专项 35 条、三波等价迁移、18 张截图、14 张 2 倍放大、全量回归与四份文档）**。① **四件事按他说的归位**：`#btnReset` 真节点放进 `.panel-head` 右上角；`#labRec`／`#labReport` 两颗**真实 DOM 节点**用 `appendChild` 搬进 `inquiry-core.js` 的 `data-step-action="2"/"3"` 挂载位，不 clone、不新建、不丢宿主与骨架绑的 `onclick`；`#labToBuild` 与它的 onclick 一起删掉；`EM123_OPS.boardKeys=['step','switch','closed','power','contact']` 让 `renderControls()` 过滤掉「教材做到哪一步」和 9 课的通断下拉，但**加热功率 W 这种连续量不误撤**。② **「能在实验中直接操作的不要做成 UI」**：`drawn`（画面已画开关，包公共命中锚点）／`slot`（通用壳在右下空白补公共 `em97SwitchParts`）／`step`（21.1 点②③④就是碰一下／按住／反复摩擦，不再添开关）三类归位由一份冻结配置表说清，画面内开关只有 `_123_ops_block.js` 一套处理代码，写同一份 `state.p` 再 `recalc()`。③ **审核修正抓到三处真回归（不是判据写错）**：撤下拉后挂在 `#controls` 捕获阶段的老联动收不到 `change`——113 节「换条件清曲线」失效（断电后曲线还留 3 个点）、108 节「自己回看某一段＝退出连播」失效、115/118 节 range 的中文定性回显被 `renderControls()` 重画冲成纯数字；加上 `stepLinks` 没同步仍存在的 `call` 下拉，21.1「换步骤带回呼叫档」也卡住。修法不是逐块复制规则，而是 `signal(k,v)` 用一个**瞬时隐藏元素**把同一条 `input`/`change` 信号发回 `#controls`，发完立刻移除，宿主不写实验名、不新增第二个 UI。④ **判据侧三波等价迁移**：第一波 `_mig_123_tests.py` 把 `selectOption` 改成走 `__I123__` 真人路径；第二波 `_mig_123_tests2.py` 把记录/报告点击前补 `#stepTab2/3`、入口按钮改判页签、读 `select[data-key="step"]` 改读同一份 `state.p.step`；第三波 `_mig_123_tests3.py` 按 `_diag_123_counts.cjs` 实测真值改控件数口径，并**补画面内步骤条／画面开关文字判据**（如 `sw` 取自 `#board [data-em97-switch-hit]` 的 textContent），强度不降反升。⑤ 收尾：`_test_physics_ch20_em123.cjs` **35 PASS / 0 FAIL**；18 张 `shots/e123-*.png` 18/18 唯一、0 页面错误；14 张 2 倍放大复核面板头、②③ 步卡、控件区、步骤条与三类画面开关；**最终回归**：REG123_PLACEHOLDER。

- 交互归位（第一百二十三节）：新增 `_123_engine_block.js`（`EM123_OPS` 冻结配置表）、`_123_ui_block.js`（`hideControl/setStep/stepLinks/signal/mountStepActions`）、`_123_ops_block.js`（画面内开关统一交互）、`_wire_123.py`（全链幂等接线）、`_diag_123_ui.cjs`／`_diag_123_step.cjs`／`_diag_123_ops.cjs`／`_diag_123_counts.cjs`、三波判据迁移脚本、`_test_i123_bridge.cjs`、`_test_physics_ch20_em123.cjs`、`_shots_physics_ch20_em123.cjs`／`_zoom_123.cjs`／`_doc_123.py`；改 `inquiry-core.js`（两个挂载位＋重画前 park 保护＋挂载钩子）、`力学实验台-分层源码.html`（面板头 CSS/DOM、按钮 park、控件过滤、步骤条直改）、`_97_elements_block.js`／`_115_rig_block.js`／`_118_rig_block.js`／`_114_rig_block.js`／`_97_host_block.js`／`mechanics-engine.js`。
'''

ARCH_TEXT=r'''## 第一百二十三节 · 交互归位与「画面里能直接操作的不要做 UI」

1. **先定改的是哪一侧**：面板头、做中学挂载位、`EM123_OPS`、`renderControls` 过滤、画面内开关与 `signal()` 是**生成侧**；专项 35 条、三波等价迁移、截图放大、全量回归是**判据侧**。教材装置、物理内核、记录表与结论闸门、右栏只做中学三步一字未动。
2. **真节点迁移，不重建按钮**：`inquiry-core.js` 的第 ②／③ 步卡各留一个 `<div data-step-action>`，`mountStepActions(host)` 用 `appendChild` 把 `#labRec`／`#labReport` 搬进去；`host.innerHTML=` 之前先把两颗节点停回 `#inquiryActionPark`，重画后再挂回，避免真实节点被销毁。`_diag_123_after.cjs` 实测切到 ② 点记录真的加 1 行、切到 ③ 点报告真的出文本、右上角重置真的清空。
3. **一份配置表撤 UI，不写实验名**：`EM123_OPS.ops` 给 9 课的 `key/on/off/via/label`，`via` 分 `drawn`（画面开关已画，包 `data-em97-switch-hit`／`data-em97-switch-pad`）、`slot`（通用壳在 `{x:700,y:380}` 补公共 `em97SwitchParts`）、`step`（教材步骤条已经承载接触方式）三类；`boardKeys` 五键 + `em123HideControl(exp,c)` 决定 `renderControls()` 过滤，`melting/boiling/paperPot/specificHeat` 的 `power` 是酒精灯加热功率（W）连续量，实测 4 课一个不误撤。
4. **撤下拉最容易丢的不是值，是信号**：宿主 `onchange` 写 `state.p` 并 `recalc()`，但 113/107/115/118 节的独立块把联动挂在 `#controls`／`document` 的**捕获阶段**：`_113_crank_block.js` 见 `data-key` 为 `load/speed/closed/pole/direction` 就清曲线、`_107_chain_block.js` 见 `step` 就退出连播、`_115_oersted_block.js`／`_118_probe_block.js` 见 `input` 就补中文回显。下拉一撤，这些块全部静默失效（`/tmp/reg_123_now` 实测 38 行 `^FAIL` 里有 4 处是真回归）。`signal(k,v)` 在 `#controls` 里临时挂一个隐藏 `<select data-key>`、依次派发 `input`/`change`、随即移除；规则仍由原块读 `e.target.dataset.key` / `getAttribute('data-key')` 自己执行，**一份不复制**。`stepLinks()` 再按同一份宿主配置带回 `stepContact/stepCall/stepLoad` 并同步仍存在的可见下拉。
5. **判据侧等价迁移不能把尺子搬空**：第一波把 `selectOption` 换成 `I123(p,k,v)` 走真人路径（"直接写 state.p 把生成侧回归判空" 明确禁止）；第二波补 `#stepTab2/3`、改判页签、读同一份 `state.p.step`；第三波按 `_diag_123_counts.cjs` 实测真值改控件数，并把 `selects.power` 改读 `state.p.power` 的同时补 `sw`（画面开关文字）——例如「断开开关」判据现在还要求画面上真写「开关断开」。38 行 `^FAIL` → 0 行，且新增 5 条审核修正判据锁住 `signal()`。
6. **放大复核**：面板头「实验操作｜重置实验」不折行；② 步卡里「记录这组读数」与「点上面这个按钮记一组」「已记 N 组」并存（课标要求的数据判断提示没被按钮挤掉）；控件区 8 项里没有步骤／电源下拉；画面开关「开关闭合」不被回路竖线穿字；21.1 控件区为空、五步条就是唯一入口。

**收尾口径**：`_test_physics_ch20_em123.cjs` **35 PASS / 0 FAIL**；18 张 `shots/e123-*.png` 18/18 唯一、0 页面错误；14 张 2 倍放大；13 份交付重打包、分层源码仍 LF；最终干净统一口径全量回归 REG123_PLACEHOLDER。
'''

NOTE_TEXT=r'''## 第一百二十三节 · 交互归位：按钮回到该在的位置，开关回到画面里

'''+EXAMPLE+r'''

**改的是哪一侧**：生成侧（面板头、做中学挂载位、控件过滤、画面内开关、撤下拉后的联动信号）＋判据侧（专项 35 条、三波等价迁移、截图放大、全量回归、四份文档）；教材装置、结论、记录表闸门一字未动。

**为什么撤下拉会「看着没变、其实坏了」**：画面里点开关本来写的是同一份参数，但课件里有几处老规矩是靠「下拉框变了」这个信号触发的——换条件要清掉上一组的曲线、自己回看某一段要退出四段连播、滑杆旁要补一句「1.0 · 中等」这种中文说法。下拉一撤，值还在、信号没了：断电后曲线还留着 3 个旧点，连播停不下来，滑杆只剩一个光秃秃的「1」。修法没有给每个实验再写一遍规矩，而是让画面里的操作把「条件换了」这句话原样发回控件区，老规矩照旧生效；顺手把真空传播那课还留着的「是否呼叫」下拉也一起同步。

**验收**：`_test_physics_ch20_em123.cjs` **35 PASS / 0 FAIL**；18 张截图 18/18 唯一、0 页面错误；14 张 2 倍放大；`_diag_123_ops_after.cjs` 9 课画面开关逐个真点；`_diag_123_paint.cjs` 断电前后画面／状态栏／曲线同源；最终干净统一口径全量回归 REG123_PLACEHOLDER。
'''

LOG_TEXT=r'''
## 第一百二十三节（交互归位 + 画面内实物操作）

- 用户要求：重置实验放实验面板右上角；记录数据／生成报告放到做中学对应步骤位置；「自己搭一套 →」统一去掉；「教材做到哪一步」下拉统一不要；能在实验中直接操作的不要做成 UI（例：电路的开关闭环）。
- 改前实测：59 个实验、23 课有 step 下拉、9 课还有通断下拉，四颗流程按钮并排在下控件区 y≈1256，画面里 0 个可点开关（121/122 两课除外）。
- 生成侧：新增 `_123_engine_block.js`（EM123_OPS 冻结配置表，drawn/slot/step 三类）、`_123_ui_block.js`、`_123_ops_block.js`、`_wire_123.py`；改 `inquiry-core.js`、分层源码、`_97_elements_block.js`、三份元件画法块、`_97_host_block.js`、`mechanics-engine.js`；13 份交付重打包。
- 审核修正（真回归，非判据写错）：`signal()` 把撤下拉后丢失的 input/change 信号发回 `#controls`（曲线清空、退出连播、中文回显）；`stepLinks` 同步 call/contact 可见下拉；boot 只发 input 不发 change 避免首屏被误判成换条件。
- 判据侧：三波等价迁移 `_mig_123_tests.py` / `2.py` / `3.py` + `_test_i123_bridge.cjs`；`_diag_123_counts.cjs` 实测控件真值；专项 30→35 PASS；18 张截图、14 张放大。
- 回归：/tmp/reg_123_now 38 行 ^FAIL / 19 个 rc!=0（摸底，含 4 处真回归）→ 修后 /tmp/reg_123_final2 REG123_PLACEHOLDER。
'''

TEXTS={'SKILL':SKILL_TEXT,'ARCH':ARCH_TEXT,'NOTE':NOTE_TEXT,'LOG':LOG_TEXT}
MARK='第一百二十三节'
TAG='<!-- DOC123 -->'
for k,fp in PATHS.items():
    old=io.open(fp,encoding='utf-8').read() if os.path.exists(fp) else ''
    t=TAG+'\n\n'+TEXTS[k].replace('REG123_PLACEHOLDER',REG_TEXT)
    if TAG in old:
        # 脚本重跑：只更新回归口径那一句，不重复追加正文
        import re
        new=re.sub(r'\*\*\d+ 套通过 / \d+ 套失败\*\*（`/tmp/reg_123[^`]*/`[^\n]*',
                   REG_TEXT,old,count=1)
        if new!=old:io.open(fp,'w',encoding='utf-8',newline='').write(new)
        print('update',k)
    else:
        with io.open(fp,'a',encoding='utf-8',newline='') as f:f.write('\n\n'+t)
        print('append',k)
    # 回读核对
    now=io.open(fp,encoding='utf-8').read()
    assert '第一百二十三节' in now and REG_TEXT.split('**')[1] in now,(k,'回读核对失败')
print('DOC 123 DONE |',REG_TEXT)
