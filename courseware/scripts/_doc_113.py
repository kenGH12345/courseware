# LAYOUT-SHIM: SD=scripts, ROOT=project root
import os as _os
SD=_os.path.dirname(_os.path.abspath(__file__))
ROOT=_os.path.dirname(SD)
# -*- coding: utf-8 -*-
"""第一百一十三节四份文档同步（追加式，newline='' 保持 LF）。
回归真值不手填：直接读 /tmp/reg_113_final 的 .rc/.log 汇总成口径。"""
import io, os, glob, tempfile
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REG_DIR=os.path.join(tempfile.gettempdir(),'reg_113_final')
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
REG_TEXT=('**%d 套通过 / %d 套失败**（`/tmp/reg_113_final/`，新增 `_test_physics_ch20_em113.cjs` 后 114→%d 套；'
          '%d rc 全 0、0 行 `^FAIL`、0 node 异常、%d 条行首 `^PASS `）'
          %(len(rcs)-len(badrc),len(badrc),len(rcs),len(rcs),passes)) if not badrc and not fails and not errs else \
         ('**回归未完成/未全绿**：rc=%d badrc=%s FAIL=%d errs=%s'%(len(rcs),badrc[:6],len(fails),errs[:6]))

PATHS={
 'SKILL':r'C:/Users/kenzheng/.workbuddy/skills/interactive-courseware-builder/SKILL.md',
 'ARCH':r'C:/Users/kenzheng/.workbuddy/skills/interactive-courseware-builder/references/custom-sim-architecture.md',
 'NOTE':os.path.join(ROOT,'courseware','力学实验台-教师讲稿.md'),
 'LOG':os.path.join(ROOT,'.workbuddy','memory','2026-12-11.md'),
}

SKILL_TEXT=r'''
**ken哥 说「研究手摇发电机实验 参考这个 手摇切割磁感应线发电实验.html」时按第一百一十三节**：改的是**生成侧（内核帧、元件画法、宿主配置、独立交互块）＋判据侧（改前/改后诊断、29 条专项、14 张截图、2 倍放大复核、全量回归）**。① **一节课的具体例子**：九全 20.6《研究手摇发电机》改前只有 3 个下拉、必须点「▶ 开始实验」才会转、摇柄碰不动，换「接上什么＝灵敏电流计」时教材步骤条还停在①；改后按住橙色摇柄从右侧拖到上方，摇柄相位 0°→90°、线圈转角 360°→450°、电流方向 0→正向、示意曲线 0→26 点、五段因果链 0→5 段亮、两侧有效边电流箭头同时出现，松手摇柄与电流一起回零、曲线留下正负完整波形。② **证据分级**：〔教材规范性·人教版 2024 九全 20.6，强〕四问演示（看构造／转速与亮度／能量转化／用二极管或电流计检验电流方向变化）；〔教材配套教学设计·中偏强〕线圈两边 ab、cd 切割方向不同、转一周电流方向变两次；〔外部作品源码·用户提供的 HTML，中〕可拖摇柄、电流曲线、五段因果链、开关／对调磁极／反向摇动／定格两个位置；〔本项目工程判断·弱〕相位、采样点数、几何全是课堂示意量。**只搬功能骨架＋定性表现，不搬** `e = NBAω sinθ`、`Φ = BA cosθ`、`i = e/R`、T/Ω/mWb/rpm、中性面等高中定量内容，也不进教材结论、学生记录表与结论闸门。③ **同源要求**：摇柄相位、线圈转角、电流方向、曲线点、因果链五处全读同一份内核 `F.em113`；`repaint()` 必须 `computeStep()` 再 `paintStep()`，只调 `paintStep()` 会一直画缓存的旧帧（实测拖不动、曲线不涨）；控件联动挂 `change` 捕获阶段，慢一格会被抓到；松手／清空／换条件／方向键超时一律回零位，不能出现「摇柄已停却报有电流」的假现象。④ **定格语义**：定格＝把「摇到这一瞬间」的位置停住看，工具条明写「定格：电流为 0、即将换向／电流接近最大」，链按这一瞬间完整点亮，不是停着还在发电。⑤ **放大复核**：磁场虚线标注从磁体下臂粗描边处移到上方留白，皮带标签抬出摇柄虚线圆与磁体左臂，铜环标签缩到竖臂描边与小灯泡标签之间；专项 3.15/3.16 用 `getBBox()` 锁住 0 相压、标注只一条。⑥ **判据侧**：`_test_physics_ch20_em113.cjs` **29 PASS / 0 FAIL**、14 张 `shots/e113-*.png` 14/14 唯一、0 页面错误；旧专项 34／31／24／20／19 全绿、物理审核 23 符合 / 0 需修。**最终回归**：干净统一口径 REG113_PLACEHOLDER。

- 手摇发电机可拖摇柄与电流方向曲线（第一百一十三节）：新增 `courseware/_113_engine_block.js`／`_113_crank_block.js`／`_wire_113.py`／`_diag_113_gap.cjs`／`_diag_113_after.cjs`／`_zoom_113.cjs`，升级 `_97_engine_block.js`／`_97_elements_block.js`／`_97_host_block.js`／`_109_engine_block.js`；新增 `courseware/_test_physics_ch20_em113.cjs`（**29 条判据**）、`courseware/_shots_physics_ch20_em113.cjs`（14 张 `shots/e113-*.png`）、`courseware/_doc_113.py`；对应讲稿第一百一十三节与架构规范第一百一十三节 6 条。
'''

ARCH_TEXT=r'''
## 第一百一十三节 · 外部作品只搬功能骨架，画面／控件／内核帧必须同源

1. **先定内容边界再动代码**：〔教材规范性·人教版 2024 九全 20.6，强〕演示四问＝看构造、转速对亮度、能量转化、用二极管/灵敏电流计检验电流方向变化；〔教材配套教学设计·中偏强〕ab、cd 两边切割方向不同、转一周换两次方向、机械能→电能。〔外部作品源码·用户提供的《手摇切割磁感应线发电实验.html》，中〕可拖摇柄、电流随时间曲线、五段因果链、开关／对调磁极／反向摇动／定格两个位置、三次观察任务。本课件只搬「功能骨架＋定性表现」；`e = NBAω sinθ`、`Φ = BA cosθ`、`i = e/R`、T/Ω/mWb/rpm、中性面一律标〔拓展，不要求初中掌握〕，不进 `EM_TEXTBOOK`、`emRecord` 与 `emConclusionReady`。
2. **一帧一份，元件层与交互块只读不算物理**：`em113Augment(kind,q,R,F)` 由 `emFrame()` 统一注入 `F.em113`（crank／omega／dir／cut／moving／phaseTag／chain／tracePoints），`EM113_CRANK` 是唯一配置表；`em113CleanTrace` 净化坏采样值、上限 48 点，`em113TracePoints` 把示意值换成 SVG 折线点串。`q.crank` 与自动播放相位 `360*R.rotations*ph` 合成同一份 `F.coilAngle`，旧判据（`{speed:'fast'}` 下 u=0.55 正、u=1.65 负、灯亮度不随相位闪）逐字不变。
3. **画面读的是缓存的 solution，不是当前 state**：宿主 `paintStep()` 用 `exp.viewOf(...,frame||solution.frame||emFrame(k,p,null))`，逐帧运动又由 `frameOf()` 给。独立交互块里只调 `paintStep()` 会一直画 `recalc()` 那一刻的旧帧，实测「真人拖了摇柄，曲线、手柄、链全不动」。修正为 `computeStep()` 再 `paintStep()`；不能用 `recalcKeepMotion()`（内部 `recalc()` 会 `resetLabMotion()` 打断自动播放）。
4. **控件联动抢在宿主 recalc 之前**：宿主 `#controls` 的 `change` 会 `state.p[k]=v; recalc()`。教材步骤条→负载的联动若挂冒泡阶段，宿主先算完旧帧，画面与状态栏慢一格（实测选②时画面仍是小灯泡、状态栏仍写「接小灯泡」）。改捕获阶段 `addEventListener('change',fn,true)`，同一格里 `step`、`load`、装置、状态栏、下拉框全同源。
5. **「停」与「定格」是两件事，不许出现假现象**：`finish()` 松手、`em113Clear` 清空、换条件（非定格态）、方向键超时都把 `state.p.crank=0`，否则停在 90° 却报「摇柄已停；电流方向：正向」。定格则由 `F.em113.frozen` 显式标注「把摇到这一瞬间的位置停住看」，工具条写「定格：电流为 0、即将换向／电流接近最大」，链按这一瞬间完整点亮。清空后「上一次采样值」记 0，静止时不再凭空补一个曲线点。
6. **放大复核要量文字与实物的边界，不只量文字之间**：`磁感线（虚线，假想）：竖直方向 N → S` 原挤在蹄形粗描边与底部说明之间 → 由 `em97Horseshoe(...,labelY)` 移到磁体上方留白；`皮带带动线圈` 被摇柄虚线圆穿过、又被磁体左臂描边吃掉 → 移到 (150,215)；`铜环与电刷` 左半被磁体右臂描边盖住 → 缩成 `铜环·电刷` 放在 (468,338)。专项 3.15 扫 `getBBox()` 文字互压（0 处），3.16 锁三个文字盒边界（标注底 <173、皮带底 <236、皮带右 <197、铜环左 >443）。

**第一百一十三节收尾口径**：`_diag_113_gap.cjs`（改前）／`_diag_113_after.cjs`（改后逐格）实测；`_test_physics_ch20_em113.cjs` **29 PASS / 0 FAIL**；14 张 `e113-*.png` 14/14 唯一、0 页面错误；2 倍局部放大 3 张；旧专项 34／31／24／20／19 全绿、物理审核 23 符合 / 0 需修；13 份交付重打包、分层源码仍 LF；最终干净统一口径全量回归 REG113_PLACEHOLDER。
**第一百一十三节审核修正**：① 蹄形画法自带磁场标注，元件层又写一遍 → 删重复行；② 拖摇柄只 `paintStep()` 画面不动 → 补 `computeStep()`；③ 步骤条联动慢一格 → 改捕获阶段；④ 定格时链只亮后两段且工具条写「摇柄已停却报有电流」 → 内核 `frozen` 语义＋四路径回零；⑤ 清空后立刻补 0 点 → `lastVal=0` 且波形从零线起步；⑥ 三处文字压实物 → 移标注、缩标签并写进 3.16。
'''

NOTE_TEXT=r'''
## 第一百一十三节 ·「研究手摇发电机实验 参考这个 手摇切割磁感应线发电实验.html」

**改的是哪一侧**：生成侧（内核帧、元件画法、宿主配置、独立交互块）＋判据侧（改前/改后诊断、29 条专项、14 张截图、2 倍放大复核、全量回归）。**教材结论、学生记录表、结论闸门一字未动**。

### 一节课的具体例子（改前产物 vs 改后产物）

九全 20.6《研究手摇发电机》，下面是真人界面逐格量出来的原文片段：

```
改前（_diag_113_gap.cjs 实测）：
  控件     step / speed / load 三个下拉
  运动条   ▶ 开始实验（必须点一下才会转）
  画面     没有 data-em113-crank / trace / chain 锚点
  换「接上什么＝灵敏电流计」后，教材步骤条仍停在 ① 接小灯泡摇
  点开始后线圈转角 50.9 → 116.4 → 200.9 → 430，但橙色摇柄碰不动

改后（_diag_113_after.cjs / 专项真人鼠标实测）：
  控件     7 个：多了电路状态／磁极／摇动方向／定格一个位置
  工具条   抓住橙色摇柄转一转（也可按 ← →）：摇柄已停；电流方向：为 0（示意）
  按住橙柄从 (166,290) 拖到 (120,244)：
           摇柄相位 0°→90°，线圈转角 360°→450°，电流方向 0→正向，
           示意曲线 0→26 点，五段因果链 0→5 段亮，两侧有效边电流箭头出现
  松手     摇柄与电流一起回零，曲线留下正负完整波形（0.45 → −0.45）
  定格     「定格：电流接近最大；电流方向：正向（示意）」
  选②      同一格里画面换成灵敏电流计、状态栏换成「接灵敏电流计」、
           负载下拉也到 meter（不再慢一格）
  断开开关 自动播放仍在转但电流为 0、曲线不涨；闭合后曲线点数真的增加
```

### 内容边界与证据分级

| 依据 | 级别 | 说法 |
| --- | --- | --- |
| 人教版 2024 九全 20.6 演示 | 强（教材规范性） | 手摇发电机接小灯泡成闭合电路，摇把带动线圈在磁场中转动，灯泡发光；越快越亮；换灵敏电流计慢慢摇看指针左右摆动；两个反向并联二极管交替发光说明电流方向不断变化；机械能转化为电能 |
| 教材配套教学设计 | 中偏强 | 演示四问（构造／转速与亮度／能量转化／检验方向变化）；线圈两边 ab、cd 切割方向不同，转一周方向变两次 |
| 用户提供的《手摇切割磁感应线发电实验.html》源码 | 中（外部作品） | 可拖摇柄、电流随时间曲线、五段因果链、开关／对调磁极／反向摇动、定格两个位置、观察任务 |
| 本项目工程判断 | 弱 | 相位、示意角速度档、采样点数、几何全是课堂示意量；曲线只画方向正负，不给电流单位与刻度数值 |

**不搬**：`e = NBAω sinθ`、`Φ = BA cosθ`、`i = e/R`、T/Ω/mWb/rpm、中性面、磁通量变化率、转矩与能量定量，全部标〔拓展，不要求初中掌握〕，只写在说明里，不进教材结论／记录表／结论闸门。

### 三处同源与一处语义

1. **画面读的是缓存帧**：宿主 `paintStep()` 用 `solution.frame`，只调它不会读刚改的 `state.p.trace`；独立交互块改为 `computeStep()` 再 `paintStep()`，摇柄、曲线、因果链才真的跟着手指动。
2. **控件联动抢在宿主前面**：宿主 `change` 会立刻 `recalc()`，冒泡阶段的联动永远慢一格；改捕获阶段后同一格里步骤条、负载下拉、装置、状态栏同源。
3. **停与定格分开**：松手／清空／换条件／方向键超时一律回零位，否则「摇柄已停；电流方向：正向」是假现象；定格则明写「把摇到这一瞬间的位置停住看」，链按这一瞬间完整点亮。
4. **旧内核零退化**：`q.crank` 与自动播放相位合成同一份线圈转角，`{speed:'fast'}` 下 u=0.55 正、u=1.65 负、灯亮度按稳态不随相位闪，旧专项 34 条与物理审核 23 条逐字通过。

### 放大复核

2 倍局部放大发现三处文字压实物：磁场虚线标注挤在蹄形下臂粗描边与底部说明之间；「皮带带动线圈」被摇柄虚线圆穿过、又被磁体左臂描边吃掉半行；「铜环与电刷」左半被磁体右臂竖描边盖住。分别改为「标注移到磁体上方留白／皮带标签移到 (150,215)／缩成 `铜环·电刷` 放 (468,338)」。专项 3.15 扫 `getBBox()` 文字互压 0 处、3.16 锁三个文字盒边界。

### 修改清单（放在最后说）

| 文件 → 位置 | 改前 → 改后 | 为什么 |
| --- | --- | --- |
| `_113_engine_block.js`（新建） | 无 → `EM113_CRANK`／`em113CleanTrace`／`em113TracePoints`／`em113Augment`、四级证据分级 | 一帧一份的过程量，元件层只读不算 |
| `_97_engine_block.js` → `emParams`／`emFrame`／`em109Augment` 后 | 3 控件 → 净化 `closed/pole/direction/freeze/crank/omega/trace`；`q.crank` 与相位合成 `F.coilAngle`；末尾调 `em113Augment()` | 摇柄相位与自动播放同源，旧判据逐字不变 |
| `_113_crank_block.js`（新建） | 无 → 捕获阶段拖摇柄、`state→solve→update`、曲线采样、定格/清空、方向键、步骤联动、自动播放采样、`__EM113__` | 借参考站功能骨架，不改 `labTick`／`paintStep`／`InquiryCore` |
| `_113_crank_block.js` → `repaint()`（审核修正） | 只 `paintStep()` → `computeStep()` 再 `paintStep()` | 否则画缓存旧帧，拖不动 |
| `_113_crank_block.js` → `change`／`finish`／清空／键盘（审核修正） | 冒泡联动、松手停在半圈 → 捕获阶段、四路径回零、`lastVal=0`、波形从零线起步 | 不慢一格、不留假现象、不凭空补点 |
| `_97_elements_block.js` → `em97HandGeneratorRigPaint` | 静态装置 → 可拖橙柄、皮带、铜环电刷、开关、两有效边电流箭头、曲线、五段链、`data-em113-*` | 教材装置按课本器材画，外部作品只给功能骨架 |
| `_97_elements_block.js` → `em97Horseshoe`／三处标签（审核修正） | 重复标注、压字 → `labelY` 参数、标注移上方、皮带/铜环标签移开描边 | 2 倍放大复核 0 相压 |
| `_97_host_block.js` → `handGenerator` 配置 | 3 控件 → 7 控件＋hint 说明松手回零与曲线示意 | 教材对照条件全按配置净化 |
| `_wire_113.py`（新建） | 无 → 幂等同步内核追加块、正式导出表、末尾独立 script，调 `_wire_109.py` 重打包 13 份 | 13 份交付同源、分层源码仍 LF |
| `_diag_113_gap.cjs`／`_diag_113_after.cjs`／`_zoom_113.cjs`／`_shots_physics_ch20_em113.cjs`／`_test_physics_ch20_em113.cjs`／`_doc_113.py`（新建） | 无 → 改前/改后逐格实证、2 倍放大、14 张截图、29 条判据、文档同步 | 判据侧补上真人拖拽与放大复核两格 |

### 验收与评分

**验收**：`_test_physics_ch20_em113.cjs` **29 PASS / 0 FAIL**；14 张 `shots/e113-*.png` 14/14 唯一、0 页面错误；2 倍局部放大 3 张；旧专项 34／31／24／20／19 全绿、物理审核 23 符合 / 0 需修；13 份交付重打包、分层源码仍 LF；最终干净统一口径全量回归 REG113_PLACEHOLDER。

**质量评分 9.1 / 10（±0.2）**：功能骨架迁移完整、五处同源、假现象与慢一格都被实证抓出并修掉是加分；扣分在触屏摇柄未单独验、参考站「三次观察任务／判断练习」未搬进右栏、以及曲线快慢档仍按固定 120ms 采样（转速只改转角不改波形疏密）。

| 优先级 | 具体改法 | 状态 |
| --- | --- | --- |
| P0 | 在 `_113_crank_block.js` 补 `pointerType==='touch'` 实测，给手机端摇柄加触屏专项 | 未做 |
| P1 | 把参考站「三次观察任务／判断练习」按 `EM109_QUIZ` 结构补进本课右栏，不进记录表/闸门 | 未做 |
| P1 | 曲线采样间隔按 `R.rotations` 分档，让「快摇波形更密」在画面上真的看得出来 | 未做 |
| P2 | 旧遗留：3D 视角、`em109Relocate` 暴力搜索、`geomag` 定性档位、真人课堂试用 | 未做 |
'''

LOG_TEXT=r'''
## 第一百一十三节 · ken哥「研究手摇发电机实验 参考这个 手摇切割磁感应线发电实验.html」

**改的是哪一侧**：生成侧（内核帧、元件画法、宿主配置、独立交互块）＋判据侧（改前/改后诊断、29 条专项、14 张截图、2 倍放大复核、全量回归）；教材结论、记录表与结论闸门一字未动。

**一节课的具体例子**：九全 20.6《研究手摇发电机》改前只有 step/speed/load 三个下拉、必须点「▶ 开始实验」、摇柄碰不动、换负载时教材步骤条慢一格；改后按住橙柄从 (166,290) 拖到 (120,244)，摇柄相位 0°→90°、线圈转角 360°→450°、电流方向 0→正向、曲线 0→26 点、五段因果链 0→5 段亮、两侧有效边电流箭头出现，松手回零并留下正负完整波形；选②换灵敏电流计在同一格里画面、状态栏、负载下拉全到位。

**证据分级**：〔教材规范性·人教版 2024 九全 20.6，强〕演示四问；〔教材配套教学设计·中偏强〕ab/cd 两边切割方向不同、转一周换两次方向；〔外部作品源码·中〕可拖摇柄、曲线、五段因果链、开关／对调磁极／反向摇动／定格；〔本项目工程判断·弱〕相位与采样全是课堂示意量。高中定量内容（`e=NBAω sinθ`、`Φ=BA cosθ`、`i=e/R`、T/Ω/mWb/rpm、中性面）只标〔拓展，不要求初中掌握〕，不进教材结论/记录表/闸门。

**审核修正（6 处）**：① 蹄形画法自带磁场标注，元件层又写一遍 → 删重复；② 拖摇柄只 `paintStep()` 画缓存旧帧 → 补 `computeStep()`；③ 步骤条联动挂冒泡慢一格 → 改捕获阶段；④ 定格时链只亮后两段、松手停半圈报有电流 → 内核 `frozen` 语义＋松手/清空/换条件/键盘四路径回零；⑤ 清空后凭空补 0 点 → `lastVal=0`、波形从零线起步；⑥ 2 倍放大发现磁感线标注、皮带标签、铜环标签压实物 → 移标注、缩标签，写进专项 3.16。

**三格验证**：① 旧专项 34／31／24／20／19 全绿、物理审核 23 符合 / 0 需修，`{speed:'fast'}` 下 u=0.55 正、u=1.65 负、灯亮度稳态逐字不变；② 新专项 29 PASS、改前/改后逐格诊断、14 张截图 14/14 唯一、2 倍放大 3 张、0 页面错误；③ 反例课工具条收起、无摇柄命中圈与曲线，`em113Box` 隐藏，分层源码仍 LF。

**最终回归**：干净统一口径 REG113_PLACEHOLDER。四份文档同步（SKILL／架构规范／讲稿／本日志）。

**质量评分 9.1 / 10（±0.2）**；**未做的遗留**：触屏摇柄未单独验；参考站观察任务/判断练习未进右栏；曲线采样仍固定 120ms，快摇波形不更密；3D 视角、`em109Relocate` 暴力搜索、`geomag` 定性档位、真人课堂试用。
'''

MARK_OF={'SKILL':'按第一百一十三节','ARCH':'## 第一百一十三节 ·',
         'NOTE':'## 第一百一十三节 ·','LOG':'## 第一百一十三节 · ken哥'}
for key,path in PATHS.items():
    os.makedirs(os.path.dirname(path),exist_ok=True)
    old=io.open(path,encoding='utf-8',newline='').read() if os.path.isfile(path) else ''
    if MARK_OF[key] in old:
        print('skip',key);continue
    text={'SKILL':SKILL_TEXT,'ARCH':ARCH_TEXT,'NOTE':NOTE_TEXT,'LOG':LOG_TEXT}[key].replace('REG113_PLACEHOLDER',REG_TEXT)
    with io.open(path,'a',encoding='utf-8',newline='') as f:
        f.write('\n'+text.strip()+'\n')
    print('append',key)
print('DOC 113 DONE |',REG_TEXT)
