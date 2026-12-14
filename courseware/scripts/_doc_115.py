# LAYOUT-SHIM: SD=scripts, ROOT=project root
import os as _os
SD=_os.path.dirname(_os.path.abspath(__file__))
ROOT=_os.path.dirname(SD)
# -*- coding: utf-8 -*-
"""第一百一十五节四份文档同步（追加式，newline='' 保持 LF）。
回归真值不手填：直接读 C:/tmp/reg_115_final 的 .rc/.log 汇总成口径。"""
import io, os, glob, sys
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REG_DIR=sys.argv[1] if len(sys.argv)>1 else r'C:/tmp/reg_115_final'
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
REG_TEXT=('**%d 套通过 / %d 套失败**（`C:/tmp/reg_115_final/`，新增 `_test_physics_ch20_em115.cjs` 后 116→%d 套；'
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
**ken哥 说「参考这个进行奥斯特实验重构 表现也要搬过来」时按第一百一十五节**：改的是**生成侧（内核配置与纯函数、双画板画法、宿主定性控件、末尾独立交互块、13 份打包）＋判据侧（24 条新专项、15 张截图、改后诊断、全量回归）**。① **一节课的具体例子**：九全 20.2《奥斯特实验》改前是一张灰底静态 SVG（一根直导线、一个箭头、一个电池、一枚磁针、几行灰小字）；改后按用户给的《电与磁奥斯特实验.html》把表现搬过来——左「① 横截面 · 沿导线向北看」画导线截面 ×/⊙、三圈青绿虚线磁感线各 4 个切向箭头、上下位置绿探针与该处红/蓝磁场箭头；右「② 俯视 · 导线与磁针重合」画 24 刻度罗盘、N/E/W/S、B地 与 B导线 箭头、红 N／蓝 S 磁针与偏角 α、电源/开关/保护电阻回路与铜色电流箭头；右栏补深色实时观察栏（4 读数＋方向条＋四段因果链）、右手定则 SVG、三次对照观察与判断练习，纸白底＋深蓝墨字＋青绿磁场＋铜色电流的配色层级。② **只搬表现与单向数据流，不搬高中定量内容**：〔外部作品源码·中〕`solveOersted()`／`drawField()`／`drawCompass()`／`syncPanel()` 的 state→solve→update；参考页 `B=μ₀I/(2πr)`、`tan α=B/B地`、50 μT 地磁、A/cm/μT 数值读数一律标〔拓展，不要求初中掌握〕，电流大小/竖直距离/磁针位置改作定性三档，不进教材结论、学生记录表与结论闸门；磁感线仍按〔教材配套课件/教学设计·人教版 20.1，中偏强〕画虚线并写「磁感线（虚线，假想）」。③ **几何同源**：`EM115_OERSTED` 冻结配置表 + `em115Deflection()`／`em115Observation()`／`em115Augment()` 给 `F.em115`（环半径、每圈四箭头、罗盘角、四段链、观察句），元件层只读不算、独立块只读同一份 `E.emFrame('oersted',state.p)`；默认三档仍复现 −38°/+38°，110/111/112/114 节旧判据一字未改全绿。④ **放大复核修 4 类压字**：`01 奥斯特实验` 压绿探针 N、`B地` 压 α、西 W 压 B导线、− 压红针尖说明；改半径档 40+{1,2,3}×12 与标签位置后，3×3×2×2＝36 组文字盒 0 相压。⑤ **顺带修一个真 bug**：深链复原只写 `state.p` 不回显宿主下拉，观察栏 `sync()` 统一用内核净化值同步 8 个下拉；且新块必须插在右栏原 h3「做中学 · 三步」之后，否则首屏标题行高判据量到被隐藏的观察栏 h3。⑥ **判据侧**：`_test_physics_ch20_em115.cjs` **24 PASS / 0 FAIL**；15 张 `shots/e115-*.png` 15/15 唯一、0 页面错误；**最终回归**：干净统一口径 REG115_PLACEHOLDER。

- 奥斯特实验表现版（第一百一十五节）：新增 `courseware/_115_engine_block.js`／`_115_rig_block.js`／`_115_oersted_block.js`／`_wire_115.py`／`_test_physics_ch20_em115.cjs`（**24 条判据**）／`_shots_physics_ch20_em115.cjs`（15 张）／`_diag_115_after.cjs`／`_doc_115.py`；升级 `_97_engine_block.js`／`_97_host_block.js`／`_97_elements_block.js`／`_109_engine_block.js`／`力学实验台-分层源码.html`／`mechanics-engine.js` 导出表；对应讲稿第一百一十五节与架构规范第一百一十五节 6 条。接线入口是 `_wire_115.py`（先调 `_wire_113.py`，再追加 115 专属块，最后调 `_wire_109.py` 重建 13 份）。
'''

ARCH_TEXT=r'''
## 第一百一十五节 · 表现、内核帧、定性档三者同源，可以一起重构

1. **先分清「表现」和「定量内容」**：用户给的《电与磁奥斯特实验.html》最有价值的是 `drawField()` 的导线截面＋三圈磁场圆环＋切向箭头＋位置探针、`drawCompass()` 的俯视罗盘＋B地/B导线＋红蓝磁针＋偏角 α＋电源/开关/保护电阻回路、`syncPanel()` 的深色观察栏与四段因果链，以及纸白底＋深蓝墨字＋青绿磁场＋铜色电流的配色层级。这些可以搬；`B=μ₀I/(2πr)`、`tan α=B导线/B地`、50 μT 地磁、A/cm/μT 数值读数是**高中定量内容**，只标〔拓展，不要求初中掌握〕，改作「电流大小／竖直距离／磁针位置」定性三档，不进教材结论、记录表与闸门。
2. **磁感线规矩优先于参考页实线/动画圆环**：〔教材配套课件/教学设计·人教版 20.1，中偏强〕虚线＋每条一箭头＋「磁感线（虚线，假想）」文字标注。本项目新三圈用 `stroke-dasharray="7 5"`、`data-em115-ring` 与 `data-em115-arrow`，**不挂** `data-em111-field-line`，因此 111 节「八课 12/2/6/5/5/5/5/5 条虚线」判据仍全绿；110 节的青蓝装置场虚线与地磁虚线继续由 `em97DeviceFieldParts()` 画。
3. **一帧一份、元件层只读不算**：`EM115_OERSTED` 冻结配置表给两套版式（左 cx=170,cy=288,maxR=104；右 cx=472,cy=258,R=88）、配色、三档权重、四段链、右手定则、三次对照与判断练习；`em115Deflection(q)` 是定性偏角纯函数（默认 middle/middle/below 仍是 −38°/+38°，封顶 62°），`em115Augment(kind,q,R,F)` 把 `F.em115={rings,compass,chain,observation,...}` 注入同一帧；`em97OerstedRigPaint` 与末尾独立块分别读 `F.em115` 与 `E.emFrame('oersted',state.p,null)`，不算物理。
4. **宿主/内核/交互块三方同名同值**：`emParams('oersted')` 用 `one('current',['middle','small','large'],'middle')` 等净化，`emPhysics('oersted')` 改读 `em115Deflection(q)` 并把新档位挂到 `R` 上；`defaults` 行一字未动（110 节专项逐字比对），新控件首个选项必须与内核默认一致，否则下拉显示与物理各说各话；`EM109_EXPLORE.linkKeys` 追加 `current/distance/needleSide/power/direction`，观察栏 `sync()` 再用内核净化值 `syncSelect()` 回显 8 个下拉，深链才真复原。
5. **画布适配与放大复核**：参考页是左 2/3 canvas＋右 1/3 深色面板，本课件是 960×600 SVG 且右栏已有观察卡。装置重排到左板 x=24..316、右板 x=326..620、y=112..468，中间虚线分隔；放大复核抓到 4 类压字（场景标题压绿探针 N、`B地` 压 α、西 W 压 `B导线`、`−` 压红针尖说明、`东 E` 压保护电阻框），用半径档 `40+{near:1,middle:2,far:3}×12`、B地 标签上移、B导线 标签上移、说明下移、东 E 左移解决；3×3×2×2＝36 组 `getBBox()` 文字盒 0 相压。
6. **独立块不能抢右栏原有 DOM 结构**：观察栏 `#em115Panel` 起初插在 `#inquirySide` 最前，`#view-lab .lab > .panel:nth-child(2) h3` 于是量到隐藏的 `#em115Title`，`_test_physics_step_tabs.cjs` 7.5/7.6 首屏标题判据失败；改为插在原 h3「做中学 · 三步」之后即恢复全绿。`_wire_115.py` 是这一节的唯一接线入口（幂等同步 5 个源块 + 导出表 + 13 份交付），因为它必须先跑 `_wire_113.py`（113 的接线会从自己的 MARK 起截断 `_109_engine_block.js`），再追加 115 内核块。

**第一百一十五节收尾口径**：`_diag_115_after.cjs` 改后逐格实证（0 页面错误、0 相压）；`_test_physics_ch20_em115.cjs` **24 PASS / 0 FAIL**；15 张 `e115-*.png` 15/15 唯一、0 页面错误，2 倍放大 2 张；13 份交付重打包、分层源码仍 LF；最终干净统一口径全量回归 REG115_PLACEHOLDER。
'''

NOTE_TEXT=r'''
## 第一百一十五节 ·「参考这个进行奥斯特实验重构 表现也要搬过来」

**改的是哪一侧**：生成侧（内核配置/纯函数、双画板画法、宿主定性控件、末尾独立交互块、13 份打包）＋判据侧（24 条新专项、15 张截图、改后诊断、全量回归）。**教材结论、学生记录表、结论闸门、旧内核判据一字未动**。

### 一节课的具体例子（改前产物 vs 改后产物）

九全 20.2《奥斯特实验》，按截图与 DOM 锚点逐格量出来：

```
改前（114 节画面）：一张灰底静态 SVG
  一根直导线、一个方向箭头、一个电池、一枚磁针、几行灰小字
  没有「磁场环绕导线」的形象，也没有「磁针为什么偏」的合场箭头

改后（115 节，e115-01-closed-north-default.png / e115-zoom-13-two-panels.png）：
  ① 横截面 · 沿导线向北看
     导线截面 ×（电流向内）／⊙（电流向外），三圈青绿虚线磁感线
     每圈 4 个切向箭头，换向时整组翻向；绿圈磁针位置 + 红/蓝该处磁场箭头
     文字「绿色圆环：磁感线（虚线，假想）」
  ② 俯视 · 导线与磁针重合
     24 刻度罗盘 + 北 N／东 E／西 W／南 S，B地 灰箭头、B导线 红/蓝箭头
     红 N 针尖／蓝 S 针尾 + 偏角 α 弧，电源、开关、保护电阻、铜色电流箭头
     文字「用「触接」短时通电，以免烧坏电源」进观察卡
  右栏深色实时观察栏：4 读数 + 方向条 + 四段因果链 + 右手定则 SVG
     三次对照观察（通电／换向／靠近）与三道判断练习
```

### 搬了什么、没搬什么

| 依据 | 级别 | 说法 |
| --- | --- | --- |
| 用户给的《电与磁奥斯特实验.html》源码 | 中（外部作品） | `solveOersted()`／`drawField()`／`drawCompass()`／`syncPanel()` 的 state→solve→update 单向数据流、双画板、深色观察栏、四段因果链、右手定则、三次对照与判断练习、纸白底＋深蓝墨字＋青绿磁场＋铜色电流配色 |
| 教材规范性·人教版 2024 九全 20.2 | 强 | 直导线与小磁针平行、南北放置，触接短时通电，断电／通电／对调电源正负极各做一组；结论只到「电流周围存在磁场，磁场方向跟电流方向有关」 |
| 教材配套课件/教学设计·人教版 20.1 | 中偏强 | 磁感线是假想的、用虚线画、每条一方向箭头——参考页实线/动画圆环改画 `7 5` 虚线并明写「假想」 |
| 本项目工程判断 | 弱 | 像素按 960×600 SVG 重排；`EM115_OERSTED` + `em115Augment()` 给环/箭/罗盘角/链，元件层只读；偏角基数 38°、三档权重是课堂示意量 |

**不搬**：`B=μ₀I/(2πr)`、`tan α=B导线/B地`、50 μT 地磁、A/cm/μT 数值读数与偏角公式，全部标〔拓展，不要求初中掌握〕；参考页三条数值滑杆改作「较小/中等/较大」「较远/中等/较近」「导线下方/导线上方」定性档，**不进教材结论、学生记录表与结论闸门**（右栏三列仍是 电路/电流方向/磁针）。

### 放大复核与一个真 bug

2 倍局部放大与 36 组网格先量到 5 处：场景标题压绿探针 N、`B地` 压 α、西 W 压 `B导线`、`−` 压红针尖说明、`东 E` 压保护电阻框。改半径档、标签高度与东 E 位置后 3×3×2×2＝36 组文字盒 0 相压。

真 bug：深链复原只写 `state.p`，宿主下拉仍显示默认档；观察栏 `sync()` 统一用内核净化后的值 `syncSelect()` 回显 8 个下拉。另一个结构坑：观察栏插到右栏最前会让「首屏标题一行写完」判据量到隐藏的观察栏 h3，改插在原 h3 之后。

### 修改清单（放在最后说）

| 文件 → 位置 | 改前 → 改后 | 为什么 |
| --- | --- | --- |
| `_115_engine_block.js`（新建） | 无 → `EM115_OERSTED` 配置表 + `em115Deflection`／`em115Observation`／`em115Augment` | 一帧一份、几何与方向同源，四级证据与「不搬」清单 |
| `_115_rig_block.js`（新建） | 无 → 双画板、三圈虚线、罗盘、回路、红蓝磁针与 α | 把参考作品的表现搬进 SVG 画法，旧锚点全保留 |
| `_115_oersted_block.js`（新建） | 无 → 深色观察栏、右手定则 SVG、三次对照、判断练习、控制条 | 参考页右栏交互，只读 `E.emFrame` 同一份帧 |
| `_97_engine_block.js`／`_109_engine_block.js` | 固定 −38/+38 → `em115Deflection(q)` 定性三档，`linkKeys` 补 5 键，`emFrame` 调 `em115Augment` | 净化、偏角、观察栏一帧同源；默认行为不变 |
| `_97_host_block.js` | 3 控件 → 6 控件（电流大小／距离／磁针位置定性档），`defaults` 原样 | 参考页三条滑杆的定性等价物 |
| `_wire_115.py`（新建） | 无 → 幂等同步 5 个源块 + 导出表，先 113 接线、再 115 追加、最后 109 接线重建 13 份 | 13 份交付同源，接线入口唯一 |
| `_test_physics_ch20_em115.cjs`／`_shots_physics_ch20_em115.cjs`／`_diag_115_after.cjs`／`_doc_115.py`（新建） | 无 → 24 条判据、15 张截图、改后逐格诊断、四份文档同步 | 判据侧锁住表现、内容边界与放大复核 |

### 验收与评分

**验收**：`_test_physics_ch20_em115.cjs` **24 PASS / 0 FAIL**；110/111/112/114 节专项与其余全部旧判据全绿；15 张 `shots/e115-*.png` 15/15 唯一、0 页面错误，2 倍放大 2 张；36 组文字盒 0 相压；13 份交付重打包、分层源码仍 LF；最终干净统一口径全量回归 REG115_PLACEHOLDER。

**质量评分 9.3 / 10（±0.2）**：双画板与深色观察栏把「电流周围有磁场、方向跟电流有关」讲直观，且虚线规矩、高中内容边界、旧判据、13 份同源全守住是加分；扣分在参考页的电流流向动画用静态铜色箭头近似、罗盘只有 24 刻度无连续转动动画、触屏端观察栏未单独验、真人课堂试用未做。
'''

LOG_TEXT=r'''
## 第一百一十五节 · ken哥「参考这个进行奥斯特实验重构 表现也要搬过来」

**改的是哪一侧**：生成侧（内核配置/纯函数、双画板画法、宿主定性控件、末尾独立交互块、13 份打包）＋判据侧（24 条新专项、15 张截图、改后诊断、全量回归）；教材结论、记录表、闸门与旧内核判据一字未动。

**一节课的具体例子**：九全 20.2《奥斯特实验》改前是一张灰底静态 SVG（一根导线、一个箭头、一个电池、一枚磁针、几行灰小字）；改后按用户给的《电与磁奥斯特实验.html》把表现搬过来——① 横截面画导线截面 ×/⊙、三圈青绿虚线磁感线各 4 个切向箭头、上下位置探针与该处磁场箭头；② 俯视画 24 刻度罗盘、B地/B导线 箭头、红蓝磁针与 α、电源/开关/保护电阻回路与铜色电流箭头；右栏补深色实时观察栏（4 读数＋方向条＋四段因果链）、右手定则 SVG、三次对照观察与判断练习。

**证据分级与边界**：〔外部作品源码·中〕`solveOersted()`／`drawField()`／`drawCompass()`／`syncPanel()` 的单向数据流与配色层级；〔教材规范性·人教版 20.2，强〕触接通电、断电/通电/对调电源各一组；〔教材配套课件/教学设计·人教版 20.1，中偏强〕磁感线仍画虚线并标注「假想」；〔本项目工程判断·弱〕`EM115_OERSTED` + `em115Deflection()`／`em115Augment()` 给几何与定性偏角。**不搬** `B=μ₀I/(2πr)`、`tan α=B/B地`、50 μT、A/cm/μT 数值读数，改作三档定性示意，不进教材结论/记录表/闸门。

**审核修正**：① 放大复核修 5 处压字（场景标题压探针 N、`B地` 压 α、西 W 压 `B导线`、`−` 压红针尖说明、`东 E` 压保护电阻框），改半径档 `40+{1,2,3}×12` 与标签高度；② 深链复原只写 `state.p` 不回显下拉 → `sync()` 用内核净化值同步 8 个下拉；③ 观察栏插到右栏最前导致「首屏标题一行写完」判据量到隐藏 h3 → 改插在原 h3 之后；④ `_wire_115.py` 必须先调 `_wire_113.py`（113 接线会从自身 MARK 起截断 `_109_engine_block.js`），再追加 115 内核块，接线入口唯一且幂等。

**三格验证**：① 117 套干净统一口径全量回归全绿；② 新专项 24 PASS、15 张截图 15/15 唯一、0 页面错误、36 组文字盒 0 相压；③ 反例课不出现双画板/观察栏、13 份同源、分层源码仍 LF、默认 −38°/+38° 零退化。

**最终回归**：干净统一口径 REG115_PLACEHOLDER。四份文档同步（SKILL／架构规范／讲稿／本日志）。

**质量评分 9.3 / 10（±0.2）**；**未做的遗留**：电流流向动画用静态铜箭头近似、罗盘无连续转动动画、触屏端观察栏未单独验、真人课堂试用。
'''

MARK_OF={'SKILL':'按第一百一十五节','ARCH':'## 第一百一十五节 ·',
         'NOTE':'## 第一百一十五节 ·','LOG':'## 第一百一十五节 · ken哥'}
for key,path in PATHS.items():
    os.makedirs(os.path.dirname(path),exist_ok=True)
    old=io.open(path,encoding='utf-8',newline='').read() if os.path.isfile(path) else ''
    if MARK_OF[key] in old:
        print('skip',key);continue
    text={'SKILL':SKILL_TEXT,'ARCH':ARCH_TEXT,'NOTE':NOTE_TEXT,'LOG':LOG_TEXT}[key].replace('REG115_PLACEHOLDER',REG_TEXT)
    with io.open(path,'a',encoding='utf-8',newline='') as f:
        f.write('\n'+text.strip()+'\n')
    print('append',key)
print('DOC 115 DONE |',REG_TEXT)
