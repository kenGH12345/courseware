# LAYOUT-SHIM: SD=scripts, ROOT=project root
import os as _os
SD=_os.path.dirname(_os.path.abspath(__file__))
ROOT=_os.path.dirname(SD)
# -*- coding: utf-8 -*-
"""第一百一十七节四份文档同步（追加式，newline='' 保持 LF）。
回归真值不手填：直接读 /tmp/reg_117_final 的 .rc/.log 汇总成口径。"""
import io, os, glob, sys
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REG_DIR=sys.argv[1] if len(sys.argv)>1 else r'C:/Users/kenzheng/AppData/Local/Temp/reg_117_final'
rcs=sorted(glob.glob(os.path.join(REG_DIR,'*.rc')))
logs=sorted(glob.glob(os.path.join(REG_DIR,'*.log')))
badrc=[os.path.basename(x)[:-3] for x in rcs
       if io.open(x,encoding='utf-8').read().strip()!='0']
fails=[];passes=0;errs=[]
for x in logs:
    t=io.open(x,encoding='utf-8',errors='replace').read()
    for ln in t.splitlines():
        if ln.startswith('FAIL'):fails.append(os.path.basename(x)[:-4]+': '+ln[:160])
        if ln.startswith('PASS '):passes+=1
    if any(z in t for z in ('Error:','Unhandled','node:internal')):errs.append(os.path.basename(x)[:-4])
assert len(rcs)==len(logs) and len(rcs)>0,'回归目录还没跑完或不完整'
REG_TEXT=('**%d 套通过 / %d 套失败**（`/tmp/reg_117_final/`，新增 `_test_physics_ch20_em117.cjs` 后 118→%d 套；'
          '%d rc 全 0、0 行 `^FAIL`、0 node 异常、%d 条行首 `^PASS `）'
          %(len(rcs)-len(badrc),len(badrc),len(rcs),len(rcs),passes)) if not badrc and not fails and not errs else \
         ('**回归未完成/未全绿**：rc=%d badrc=%s FAIL=%d errs=%s'%(len(rcs),badrc[:6],len(fails),errs[:6]))

PATHS={
 'SKILL':r'C:/Users/kenzheng/.workbuddy/skills/interactive-courseware-builder/SKILL.md',
 'ARCH':r'C:/Users/kenzheng/.workbuddy/skills/interactive-courseware-builder/references/custom-sim-architecture.md',
 'NOTE':os.path.join(ROOT,'courseware','力学实验台-教师讲稿.md'),
 'LOG':os.path.join(ROOT,'.workbuddy','memory','2026-12-11.md'),
}

EXAMPLE=r'''**一节课的具体例子（改前产物长什么样 vs 改后产物长什么样）**：九全 20.2《奥斯特实验》，`_diag_117_gap.cjs` 改前实测：画面右侧「观察与记录」蓝卡在 `x=736,y=486,w=321,h=290`，它下面是一整块空白；深蓝色「右手定则：四指绕向就是磁场方向」白卡却挂在右栏 `y=948`，右栏 `#em115Panel` 高 **1955px**，里头塞了「此刻观察」4 个读数、四段因果链、三次对照 3 个按钮、判断练习 3 题、6 个附加按钮；「电流大小」「与导线距离」「磁针位置」是三条三档下拉，选项分别是 `middle/small/large`、`middle/far/near`、`below/above`。改后：右手定则白卡（蓝色拇指箭头＝电流、青绿虚线环绕圈＝磁场、橙色导线截面、右侧三条内核说明）被画进 SVG 里 `x=636,y=390,w=290,h=166`，屏幕矩形 `x=736,y=784,w=321,h=184`，正好落在观察与记录卡底部 `y=776` 下方 8px 的那块空白；右栏收回成 391px 的「做中学 · 三步」（先猜／记录／写结论＋数据面板），深色观察栏、因果链、三次对照、判断练习、6 个按钮全没了；三条下拉变成有范围的进度条：`0.5..1.5 步长 0.1`、`0.6..1.4 步长 0.1`、`0..1 步长 1`，拖动时 `<b id="v-current">` 显示 `1.3 · 较大`、观察卡写「电流大小：较大（1.3）」、状态栏写「示意偏角 62°」，三处读同一份帧。'''

SKILL_TEXT=EXAMPLE+r'''

**ken哥 说「这放观察与记录下面／右边观察，判断练习这些非做中学的去掉／改成进度条 在一定范围内调整大小」时按第一百一十七节**：改的是**生成侧（元件层画法、内核范围净化与配置表、宿主控件、末尾独立块、13 份打包）＋判据侧（22 条新专项、24 条旧 115 专项等价迁移、12 张截图＋4 张 2 倍放大、64 组全范围网格、全量回归与四份文档）**。① **右栏纯净性是一条硬规矩**：右栏只允许公共做中学骨架（先猜／记录／写结论）；参考作品里的实时观察栏、因果链、对照任务、判断练习属于表现/内容，应放进 SVG 画面或宿主控件，不能挤进右栏。搬走时保留等价动作：`__EM115__.task('power'/'reverse'/'near')` 仍能一次性设好该组条件，判据照样验「每次只改一个条件」。② **表现搬进画面空白，不是新增一张漂浮卡**：`em117RuleCard(P,O)` 用与 `e85card` 对齐的 `x=636,w=290`、紧接蓝卡下方 `y=390,h=166`，标题／拇指箭头／青绿虚线环绕圈／橙色导线截面／三条说明全读 `F.em115.rule` 与 `F.em115.direction`，换向时 `data-em117-rule-dir` 跟着翻；卡底不压 `e85status`/`e85notice`（放大复核 + `getBBox()` 网格锁住）。③ **进度条必须真有范围且一帧一份**：宿主 `renderControls()` 遇到没有 `options` 的控件生成 `<input type=range min max step>`；`EM115_OERSTED.ranges` 冻结配置表给 `min/max/step/def`，`emParams('oersted')` 按同一范围净化，`EM115_OERSTED.legacy` 只用来把旧深链 `large/near/above` 落到等价数值；`em115Deflection()` 改连续量（电流越大、距离越远偏转越小），`F.em115` 给 `currentTag/distanceTag/needleSideNum`，观察卡、滑杆中文回显、状态栏、右手定则方向全读它。④ **审核修正**：`_wire_115.py` 第 2 步曾按 `const CUR=` 认新形态，改成 `const RG=EM115_OERSTED.ranges` 后接线把旧三档净化插回内核，造成 `current='middle'`、观察卡「中等（NaN）」、滑杆拖了没反应；修法是认两种形态 + 幂等删掉旧三档，并在判据里加「不出现 NaN」与真人拖 5 档单调性。⑤ **判据侧**：`_test_physics_ch20_em117.cjs` **22 PASS / 0 FAIL**，旧 115 专项等价迁移后 **24 PASS / 0 FAIL**，`_test_physics_ch20_em110.cjs` 1.2 与 `_test_physics_electric_magnetism.cjs` 1.2 等价迁移（物理要求不降）；12 张 `shots/e117-*.png` 12/12 唯一、0 页面错误，2 倍按元素包围盒放大 4 张；**最终回归**：干净统一口径 REG117_PLACEHOLDER。

- 三件事落地版（第一百一十七节）：新增 `courseware/_diag_117_gap.cjs`／`_diag_117_after.cjs`／`_diag_117_slide.cjs`／`_test_physics_ch20_em117.cjs`（**22 条判据**）／`_zoom_117.cjs`／`_doc_117.py`；升级 `_115_rig_block.js`（`em117RuleCard`）／`_115_oersted_block.js`（整段精简）／`_115_engine_block.js`（`ranges`/`legacy`、`em115CurrentTag`／`em115DistanceTag`）／`_97_engine_block.js`（范围净化）／`_97_host_block.js`（三条 range）／`_wire_115.py`（幂等收敛）；等价迁移 `_test_physics_ch20_em115.cjs`／`_shots_physics_ch20_em115.cjs`／`_test_physics_ch20_em110.cjs`。接线入口仍是 `_wire_116.py`（内含 115 → 113 → 109 全链与 13 份重打包）。
'''

ARCH_TEXT=r'''## 第一百一十七节 · 右栏只放做中学；非做中学表现进画面；连续量走原生 range

1. **先定改的是哪一侧**：把右栏深色观察栏搬进 SVG、把右栏多余模块删掉、把三档下拉改有范围的进度条，是**生成侧**（元件画法、内核范围净化、宿主配置、独立块、13 份打包）；改写旧专项与拍放大图是**判据侧**，不改变生成行为。教材结论、学生记录表、结论闸门、公共做中学骨架、旧内核 `emPhysics` 判据一字未动。
2. **右栏纯净性**（〔本项目工程约定·ken哥 明确要求〕）：`#inquirySide` 只保留 `InquiryCore` 的三步与数据面板；实时观察、因果链、对照任务、判断练习、附加按钮一律不进右栏。撤掉 UI 不等于撤掉能力：把三次对照压成 `__EM115__.task()` 的等价动作，把实时读数压进 `em97Shell` 的「观察与记录」卡，把右手定则压进画面空白，`__EM115__.frame()` 仍直接返回 `E.emFrame('oersted',state.p,null).em115`，判据与交互块仍只有一份真相。改前右栏 `#em115Panel` 高 1955px，改后 `#inquirySide` 高 391px。
3. **画面卡片按包围盒对齐，不靠肉眼**：蓝卡由 `e85card(636,120,290,≤330)` 生成，屏幕矩形 `x=736,y=486,w=321,h=290`；新白卡用 `em115Box(636,390,290,166)` 得 `x=736,y=784,w=321,h=184`，两者同 x 同宽、垂直间隔 8px，且卡底 968 ≤ `e85status` 顶 890 的水平不相交区、`e85notice` 顶 968+2。`getBBox()` 文字两两相压扫描 + 2 倍按元素包围盒放大 + 64 组全范围网格三道锁。
4. **连续量用宿主原生 range，范围写进内核配置表**：`renderControls()` 在控件没有 `options` 时生成 `<input type="range" data-key min max step>` 与 `<b id="v-key">`；`EM115_OERSTED.ranges` 给 `current{0.5,1.5,0.1,1}`、`distance{0.6,1.4,0.1,1}`、`needleSide{0,1,1,0}`，`emParams('oersted')` 用 `RG` clamp、`LG=EM115_OERSTED.legacy` 兼容旧深链枚举；`em115Deflection(q)` 用 `cur=clamp(q.current)`、`dist=clamp(1/q.distance,0.6,1.7)`（这是合场权重示意范围，不是距离范围），`baseAngle*cur*dist` 封顶 62°，默认 1/1/0 仍是 −38°/+38°。`F.em115` 输出 `currentTag/current`、`distanceTag/distance`、`needleSideNum` 与给元件层用的 `needleSide:'above'|'below'`，观察卡、中文回显、状态栏、右手定则方向全部同源。
5. **中文回显要补，但不能另写一份物理**：宿主 range 的 `oninput` 只写数字，`_115_oersted_block.js` 的 `sync()` 在 `#controls` 的 `input` 冒泡后 `setTimeout(sync,0)` 把 `<b>` 补成 `1.3 · 较大`／`0.7 · 较近`／`导线上方`；中文定性词来自内核 `em115CurrentTag`/`em115DistanceTag`，独立块不自算偏角、不写死档位表。
6. **接线链的幂等缺口比功能 bug 更隐蔽**：`_wire_115.py` 第 2 步原用 `'const CUR=' in eng` 判定「115 三档净化是否已接」，117 把它改成 `const RG=EM115_OERSTED.ranges,LG=...` 后条件失效，`_wire_115.py` 又把 `one('current',['middle','small','large'],'middle')` 三行插回内核末尾，覆盖范围净化 ⇒ `F.em115.current='middle'`、观察卡「中等（NaN）」、滑杆拖动被 `syncSelect` 写回 1。修法：同时认 `const CUR=`／`const RG=EM115_OERSTED.ranges`，并幂等删除已插回的 `OLD3`；接线入口仍唯一（`_wire_116.py`）。这类「源块对了但交付没同步」只能靠真人拖控件 + 读 DOM 抓到，纯函数判据读的是 `mechanics-engine.js` 同一份，反而会一起错。
7. **判据侧等价迁移不降物理要求**：旧 115 专项里 3.3/3.4/3.5/3.6 的下拉点击改 `pick()`／`slide()`，3.8 的三次对照按钮改 `__EM115__.task()`，3.9/3.9b 的判断练习改「右栏纯净 + 做中学三步仍在」，3.11 的 36 组三档网格改 36 组数值网格，2.1 的旧枚举调用改范围数值并补 62° 封顶；`_test_physics_ch20_em110.cjs` 1.2 的 `defaults` 断言改为「原六项一字不动 + 追加三条数值默认值」；`_test_physics_electric_magnetism.cjs` 1.2 要求画法注释里也不出现高中公式字样，故 `em117RuleCard` 注释改「不给高中定量公式」。

**第一百一十七节收尾口径**：`_diag_117_gap.cjs` 改前清点、`_diag_117_after.cjs` 改后逐格实证（0 页面错误、57 个文字节点 0 相压）；`_test_physics_ch20_em117.cjs` **22 PASS / 0 FAIL**、旧 115 专项 **24 PASS / 0 FAIL**；12 张 `e117-*.png` 12/12 唯一、0 页面错误，2 倍按元素包围盒放大 4 张；64 组全范围网格 + 36 组旧网格 0 相压；13 份交付重打包、分层源码仍 LF；最终干净统一口径全量回归 REG117_PLACEHOLDER。
'''

NOTE_TEXT=r'''## 第一百一十七节 ·「这放观察与记录下面／右边非做中学的去掉／改成进度条」

'''+EXAMPLE+r'''

**改的是哪一侧**：生成侧（元件层右手定则卡、内核范围净化与配置表、宿主三条 range、末尾独立块整段精简、13 份打包）＋判据侧（22 条新专项、24 条旧专项等价迁移、12 张截图、4 张放大、64 组网格、全量回归、四份文档）。**教材结论、学生记录表、结论闸门、公共做中学骨架、旧内核判据一字未动**。

### 修改清单

| 文件 | 位置 | 改前 → 改后 | 为什么 |
| --- | --- | --- | --- |
| `_115_rig_block.js` | 新增 `em117RuleCard()`；`em97OerstedRigPaint()` 末尾；观察卡文字数组 | 无 → 白卡画在 `636,390,290,166`，标题/拇指箭头/青绿虚线圈/橙截面/三条内核说明；观察卡末三行由「中等／中等／导线下方」改为「中等（1）／中等（1）／导线下方」 | 把右栏右手定则搬进「观察与记录」正下方空白，并显示同一份滑杆净化值 |
| `_115_oersted_block.js` | 全文 | 深色观察栏 CSS + `ruleHtml`／`tasksHtml`／`quizHtml`／`onChoice`／`onReturn` + `#em115Panel` 注入 + 6 个按钮 → 只留 `__EM115__` API、`sync()` 中文回显、`set()`、`task()` | 右栏恢复只保留做中学三步，非做中学模块全撤 |
| `_115_engine_block.js` | `EM115_OERSTED` 配置、`em115Deflection`、`em115Augment` | `current/distance` 三档枚举表 → `ranges`（min/max/step/def）+ `legacy`（旧深链兼容）；偏角由枚举权重 → 连续量 `cur × (1/dist)`；`F.em115` 增 `currentTag/distanceTag/needleSideNum` | 滑杆在一定范围内连续可调，画面/读数/状态栏同源；默认 1/1/0 仍 −38°/+38° |
| `_97_engine_block.js` | `emParams('oersted')` | 写死 `const CUR={...}` + 硬编码 clamp → `const RG=EM115_OERSTED.ranges,LG=...` 读配置表净化 | 范围口径只有一份；越界深链与旧枚举都落回等价数值 |
| `_97_host_block.js` | `oersted` 的 `defaults`/`controls` | 六个 `options` 下拉 → 六下拉 + 三条 `{key,label,min,max,step}`；defaults 追加 `current:1,distance:1,needleSide:0` | 宿主原生 range，范围与步长即允许调整的范围 |
| `_wire_115.py` | 步骤 2／3／9 | 只认 `const CUR=` → 认 `const CUR=`／`const RG=`，并幂等删除已插回的旧三档；宿主控件锚点认新 range；断言不再要求 `em115Panel` | 修接线把旧三档插回内核导致 NaN 与滑杆失效；生成侧断言跟新形态对齐 |
| `_test_physics_ch20_em115.cjs` | 全文等价迁移 | 依赖 `#em115Panel`／task／quiz／按钮／三档 SELECT → 右手定则卡在观察卡下方、右栏纯净、三条 range、数值网格、旧枚举深链 | 旧物理要求（−38°/+38°、断电归零、62° 封顶、36 组 0 相压、结论闸门）不降，只跟生成侧新形态对齐；**24 PASS / 0 FAIL** |
| `_test_physics_ch20_em110.cjs` | 1.2 | `defaults` 断言只认旧六项 → 认「原六项 + 三条数值默认值」并核对 range 范围 | 等价迁移，110 节场景/复选判据不降 |
| `_test_physics_electric_magnetism.cjs` | 1.2（未改，改的是画法注释） | `em117RuleCard` 注释里的 `B=μ₀I/(2πr)` → 「不给高中定量公式」 | 该判据要求画法里连注释都不出现高中公式字样，边界口径不变 |
| `_shots_physics_ch20_em115.cjs`／`_diag_117_*.cjs`／`_test_physics_ch20_em117.cjs`／`_zoom_117.cjs`／`_doc_117.py`（新建或重写） | 全文 | 旧按钮/任务/quiz 点击截图 → 12 张 `e117-*.png`；改前/改后/滑杆根因诊断；22 条新判据；4 张 2 倍按包围盒放大；四份文档 | 判据侧锁住三件事、位置、范围、相压与同源 |

**审核修正（4 处）**：① `_wire_115.py` 认不得新形态导致旧三档净化插回内核，出现 `current='middle'`、观察卡「中等（NaN）」、滑杆拖了没反应 → 认 `const RG=` + 幂等删 `OLD3`，由 `_diag_117_slide.cjs` 真人拖动定位；② 新画法注释里写了高中公式字样，触发 `_test_physics_electric_magnetism.cjs` 1.2 → 改中性措辞；③ 117 专项 3.2 把右栏量成 `#inquirySteps` 的 270px 而非 `#inquirySide` 的 300px（**判据写错，不是产物有病**）→ 改 300px；④ 117 专项 3.5 用带符号偏角判「单调减」，实际向北为负、距离越远越接近 0，且电流 1.5 时最近两档碰 62° 封顶 → 改比绝对值、允许封顶区持平但要求整体下降 >15°。

### 验收与评分

**验收**：`_test_physics_ch20_em117.cjs` **22 PASS / 0 FAIL**、旧 115 专项 **24 PASS / 0 FAIL**、110 节 24 PASS、电与磁总专项 34 PASS；12 张 `shots/e117-*.png` 12/12 唯一、0 页面错误，2 倍按元素包围盒放大 4 张（右手定则卡／观察卡＋下方空白整体／右栏／换向态）；64 组全范围网格 + 36 组旧网格 `getBBox()` 文字 0 相压；13 份交付重打包、分层源码仍 LF；最终干净统一口径全量回归 REG117_PLACEHOLDER。

**质量评分 9.1 / 10（±0.2）**：三件事都按截图位置与范围口径落地，右手定则卡与观察卡同宽同 x、垂直间隔 8px、不压状态栏与免责，右栏从 1955px 收回 391px，三条滑杆每档真改偏角且文字同源，旧判据与教材边界全守住是加分；扣分在：电流 1.5 时距离 0.6/0.8 两档都碰 62° 示意封顶（画面不再增大）、磁针位置用 0/1 两档滑杆表达不如上下切换直观、右手定则卡的三条说明受 166px 卡高限制字号偏小、真人课堂试用未做。

**优化点（带具体改法／优先级／状态）**：① P1 把 62° 硬封顶改为「接近 62° 的压缩曲线」，让封顶区两档仍有可见变化——改 `_115_engine_block.js` 的 `em115Deflection` 与 2.1 判据，状态「未做，会动旧 −62° 判据，需单独一轮」；② P2 磁针位置改两个圆角按钮或带上下图标的二态滑杆——改 `_97_host_block.js` 控件形态与 3.3/3.6 判据，状态「未做，用户只说改进度条，先不擅改」；③ P2 白卡三条说明字号 9→10 并把卡高 166→178，需重跑相压网格与放大复核，状态「未做」；④ P3 触屏端滑杆拖动与 390px 手机布局单独验，状态「仅拍了 1 张手机截图，未做逐格」。
'''

LOG_TEXT=r'''## 第一百一十七节 · ken哥「这放观察与记录下面／右边非做中学的去掉／改成进度条」

'''+EXAMPLE+r'''

**改的是哪一侧**：生成侧（元件层右手定则卡、内核范围净化与配置表、宿主三条 range、末尾独立块精简、13 份打包）＋判据侧（22 条新专项、24 条旧专项等价迁移、12 张截图、4 张放大、64 组网格、全量回归、四份文档）；教材结论、记录表、闸门、公共做中学骨架、旧内核判据一字未动。

**证据分级**：〔本项目工程约定·ken哥 明确要求，强〕右栏只留做中学三步、右手定则放观察与记录下面、控件改有范围的进度条；〔教材规范性·人教版 2024 九全 20.2，强〕右手定则只作定性判断、断电/通电/反接各一组、结论只到「电流周围存在磁场，方向跟电流方向有关」；〔教材配套课件/教学设计·人教版 20.1，中偏强〕磁感线画虚线并写「假想」；〔外部作品源码·用户提供的《电与磁奥斯特实验.html》，中〕右手定则图拇指＝电流、四指＝磁场环绕方向的三条说明；〔本项目工程判断·弱〕`ranges` 的 0.5..1.5／0.6..1.4、62° 封顶、卡高 166px 全是课堂示意量，不是教材给的实测数据。

**修改清单（按文件分组）**：`_115_rig_block.js` 增 `em117RuleCard()` 并让观察卡显示滑杆值；`_115_oersted_block.js` 整段精简只留 `__EM115__` API 与中文回显；`_115_engine_block.js` 加 `ranges`/`legacy`、`em115CurrentTag`/`em115DistanceTag`，偏角改连续量；`_97_engine_block.js` 用配置表净化；`_97_host_block.js` 三条 range；`_wire_115.py` 幂等收敛；判据侧等价迁移 `_test_physics_ch20_em115.cjs`（24 PASS）、`_shots_physics_ch20_em115.cjs`、`_test_physics_ch20_em110.cjs` 1.2，并新建 `_diag_117_gap.cjs`／`_diag_117_after.cjs`／`_diag_117_slide.cjs`／`_test_physics_ch20_em117.cjs`（22 PASS）／`_zoom_117.cjs`／`_doc_117.py`。详见 `courseware/力学实验台-教师讲稿.md` 第一百一十七节修改清单表。

**审核修正**：① 接线把旧三档净化插回内核导致 NaN 与滑杆失效 → 认 `const RG=` + 幂等删 `OLD3`；② 画法注释里高中公式字样触发旧判据 → 改中性措辞；③ 117 专项 3.2 量错右栏宽度、3.5 用带符号偏角判单调（**两处都是判据写错，不是产物有病**）→ 改 300px 与绝对值/封顶持平。

**三格验证**：① 旧专项等价迁移后 115 节 24 PASS、110 节 24 PASS、电与磁总专项 34 PASS，教材 −38°/+38°、断电归零、62° 封顶、结论闸门逐字不变；② 新专项 22 PASS、12 张截图 12/12 唯一、0 页面错误、4 张 2 倍按包围盒放大、5 档连续拖动单调性、64 组全范围网格 + 36 组旧网格 0 相压；③ 反例课（手摇发电机／通电线圈扭转／研究磁场方向）不出现右手定则卡与三条滑杆、13 份同源、分层源码仍 LF、0 页面错误。

**最终回归**：干净统一口径 REG117_PLACEHOLDER。四份文档同步（SKILL／架构规范／讲稿／本日志）。

**质量评分 9.1 / 10（±0.2）**；**未做的遗留**：电流 1.5 时距离最近两档碰 62° 封顶画面不再变、磁针位置 0/1 滑杆不如上下切换直观、白卡三条说明字号偏小、触屏端滑杆未逐格验、真人课堂试用。
'''

MARK_OF={'SKILL':'按第一百一十七节','ARCH':'## 第一百一十七节 ·',
         'NOTE':'## 第一百一十七节 ·','LOG':'## 第一百一十七节 ·'}
for key,path in PATHS.items():
    os.makedirs(os.path.dirname(path),exist_ok=True)
    old=io.open(path,encoding='utf-8',newline='').read() if os.path.isfile(path) else ''
    if MARK_OF[key] in old:
        print('skip',key);continue
    text={'SKILL':SKILL_TEXT,'ARCH':ARCH_TEXT,'NOTE':NOTE_TEXT,'LOG':LOG_TEXT}[key].replace('REG117_PLACEHOLDER',REG_TEXT)
    with io.open(path,'a',encoding='utf-8',newline='') as f:
        f.write('\n'+text.strip()+'\n')
    print('append',key)
print('DOC 117 DONE |',REG_TEXT)
