# LAYOUT-SHIM: SD=scripts, ROOT=project root
import os as _os
SD=_os.path.dirname(_os.path.abspath(__file__))
ROOT=_os.path.dirname(SD)
# -*- coding: utf-8 -*-
"""第一百一十六节四份文档同步（追加式，newline='' 保持 LF）。
回归真值不手填：直接读 /tmp/reg_116_final 的 .rc/.log 汇总成口径。"""
import io, os, glob, sys
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REG_DIR=sys.argv[1] if len(sys.argv)>1 else r'C:/Users/kenzheng/AppData/Local/Temp/reg_116_final'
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
REG_TEXT=('**%d 套通过 / %d 套失败**（`/tmp/reg_116_final/`，新增 `_test_physics_ch20_em116.cjs` 后 117→%d 套；'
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
**ken哥 说「参考并优化这个实验 特别是表现层 元件实现」时按第一百一十六节**：改的是**生成侧（内核配置与 3D 几何纯函数、元件层 ⑧ 画法整段重画、宿主控件、末尾独立交互块、13 份打包）＋判据侧（27 条新专项、20 张截图、全相位放大复核、等价迁移两处旧判据、全量回归）**。① **一节课的具体例子**：九全 20.4《通电线圈在磁场中扭转》改前是深灰 U 形磁体＋5 条竖直青虚线＋宽度伸缩的橙色矩形线圈＋两条 F 箭头＋几行灰小字；改后按用户给的《通电线圈在磁场中的扭动实验.html》把表现搬过来——立体 N/S 磁极箱（顶/侧/正三面配色）、5 条水平青虚线各带方向箭头、透视铜色线圈四角随角度真变并有绕线纹与前后边深浅、固定转轴虚线与两支点、沿四边的深铜色电流箭头、两条黄色 F 箭头、绿色转动力矩弯箭头、顶视受力小窗（× 流入／· 流出、两力不共线 → 形成力偶）、右下「此刻状态」卡。拖橙色把手或主画板空白处（也可按 ← →）手动看不同角度，四档「画面标注」分档收起磁感线／受力／电流／部件名称，「↺ 回到教材位置」复位。② **只搬表现与元件实现，不搬高中定量内容**：〔外部作品源码·中〕`drawStage()` 的 3D 斜投影 `P(x,y,z)=(cx+scale*(x+.43z), cy-scale*(y-.25z))`、`box()` 八顶点、`edges`/绕线纹/`segmentArrow()`、`drawTopView()`、`stage.pointermove` 拖角度与 display 复选；参考页 `J/DAMPING/TURNS/LENGTH/AREA`、`force=NBI L`、`torque=k cos φ`、N·m/rad·s⁻¹/A/T 数值读数与「中性面」一律标〔拓展，不要求初中掌握〕，不进教材结论、学生记录表与结论闸门。〔教材配套课件/教学设计·人教版 20.1，中偏强〕磁感线仍是 5 条虚线、每条一个方向箭头、明写「磁感线（虚线，假想）：由 N 指向 S」，不照搬参考页 15 条实线。③ **几何同源**：`EM116_TWIST` 冻结配置表 + `em116Project()`／`em116BoxPoints()`／`em116FieldLinePoints()`／`em116CoilPoints()`／`em116TopPoints()`／`em116Observation()`／`em116Augment()` 把 `F.em116={coil,top,poleBoxes,fieldLines,marks,observation,...}` 注入同一帧；元件层只读 `O=F.em116`，独立块只读 `E.emFrame('coilTwist',state.p,null)`；`q.angle` 手动观察角默认 null，覆盖同一份 `F.coilAngle`，所以三位置静止帧 90°、甲乙丙现象、读数与结论闸门逐字不变。④ **审核修正**：状态卡不能拿静止帧恒为 90° 的 deg 反推甲乙丙（否则进课甲写「乙：平衡位置」却画着甲的两条 F 箭头），改按 `R.start` 给教材现象、deg 只作「此刻角」反馈；全相位 0°→180° 每 10° 扫描修 N/S 大字、F 标签、竖边标签三类压字；参考页深色底用的亮黄白电流箭头在纸白底上不可见，改深铜色。⑤ **判据侧**：`_test_physics_ch20_em116.cjs` **27 PASS / 0 FAIL**；20 张 `shots/e116-*.png` 20/20 唯一、0 页面错误，2 倍按元素包围盒放大 2 张；**最终回归**：干净统一口径 REG116_PLACEHOLDER。

- 通电线圈扭转表现版（第一百一十六节）：新增 `courseware/_116_engine_block.js`／`_116_rig_block.js`／`_116_twist_block.js`／`_wire_116.py`／`_test_physics_ch20_em116.cjs`（**27 条判据**）／`_shots_physics_ch20_em116.cjs`（20 张）／`_zoom_116.cjs`／`_diag_116_after.cjs`／`_doc_116.py`；升级 `_97_engine_block.js`／`_97_host_block.js`／`_97_elements_block.js`／`_109_engine_block.js`／`_wire_115.py`／`力学实验台-分层源码.html`／`mechanics-engine.js` 导出表；等价迁移 `_test_physics_ch20_em109.cjs` 2.4 与 `_test_physics_ch20_em111.cjs` 1.2（物理要求不降，只跟生成侧新形态对齐）。接线入口是 `_wire_116.py`（先 `_wire_115.py`，再追加 116 内核块与独立块，最后 `_wire_109.py` 重建 13 份）。
'''

ARCH_TEXT=r'''
## 第一百一十六节 · 3D 表现搬过来时，几何必须收进内核一份帧

1. **先分清「表现/元件实现」和「定量物理模型」**：用户给的《通电线圈在磁场中的扭动实验.html》最有价值的是 `drawStage()` 的斜投影 `P(x,y,z)=(cx+scale*(x+.43z), cy-scale*(y-.25z))`、`box()` 的立体 N/S 磁极箱、`edges`+绕线纹的透视铜色线圈、`segmentArrow()` 沿四边的电流箭头、黄色 F 与绿色 τ 弯箭头、`drawTopView()` 的顶视小窗、以及 `stage.pointermove` 拖画面改角度与 display 复选。这些可以搬；`Physics.snapshot()` 的 `J=0.018/DAMPING/TURNS/LENGTH/AREA`、`force=NBI L`、`torque=k cos φ`、`α=τ/J−DAMPINGω/J` 与 N·m/rad·s⁻¹/A/T 读数是**高中定量内容**，只标〔拓展，不要求初中掌握〕，不进教材结论/记录表/闸门。
2. **磁感线规矩优先于参考页实线**：参考页画 3 深度 × 5 高度＝15 条实线带箭头；本项目仍按第一百一十一节与〔教材配套课件·人教版 20.1〕画 5 条 `stroke-dasharray="6 4"` 虚线、每条一个方向箭头、挂 `data-em111-field-line`，并写「磁感线（虚线，假想）：由 N 指向 S」。顶视小窗里另画 3 条淡青虚线但**不挂**该锚点，因此 111 节「八课 12/2/6/5/5/5/5/5 条虚线」判据仍全绿。
3. **一帧一份、元件层只读不算**：`EM116_TWIST` 冻结配置给主画板（cx=247,cy=282,scale=62）、顶视小窗（cx=550,cy=182,R=34）、状态卡、配色、四档标注；`em116Project()`／`em116BoxPoints()`／`em116FieldLinePoints()`／`em116CoilPoints()`／`em116TopPoints()` 全在内核算好 8 顶点+标签点、5 条线端点、线圈四角与两竖边中点、顶视两点；`em116Augment(kind,q,R,F)` 注入 `F.em116`。`em97CoilTwistRigPaint` 只读 `O=F.em116` 拼 SVG，`_116_twist_block.js` 只读 `E.emFrame('coilTwist',state.p,null)`；元件层里保留的 `Math.cos/sin` 只用于箭头三角头与弯箭头端点，不是物理计算。
4. **手动观察角不能变成第二份真相**：`emParams('coilTwist')` 把 `q.angle` 净化为 0..180 或 null；`em116Augment` 在 `q.angle` 非空时用 `emf(emcl(...),2)` 覆盖同一份 `F.coilAngle`，因此画面、`emReadout` 的「线圈转角 / °（示意）」、状态栏、工具条是同一个数。默认 null 时逐帧播放结果逐字不变，`emFrame('coilTwist',{start:'a'|'b'|'c'})` 静止帧仍收敛 90°、结论闸门仍要甲乙丙三组齐。换起始位置/电源/标注（捕获阶段）、点「开始实验」（捕获阶段）、「↺ 回到教材位置」都会清掉手动角，避免拖出来的角度污染教材那一组。
5. **状态卡不能按 deg 反推甲乙丙**：静止帧三位置的 `F.coilAngle` 都等于 90°（教材终态＝平衡位置）。第一版 `em116Observation()` 按 `|cos(deg)|<0.035` 判定，导致进课甲写「乙：平衡位置」却画着甲的两条 F 箭头与力矩弯箭头；改成按 `R.start` 给「这一组的教材现象」，第三行只写「此刻 xx°（示意）」反馈拖动。顶视小窗底部结论同样按 `fs`（源自 `F.em109.forceSide`）给，不按 `nearBalance(deg)`。
6. **接线链与幂等边界**：`_wire_109.py` 从 109 MARK 起截断 `_97_engine_block.js` 尾部同步 `_109_engine_block.js`，`_wire_113.py` 又从 113 MARK 起截断该追加块，`_wire_115.py` 再接 115 追加块。116 块挂在最后，因此必须同时给 `_wire_115.py` 的替换区间加 116 边界、并在 115 重加分支把 116 块接回来，且 `_wire_115.py` 的 linkKeys 步骤改为只看 linkKeys 行；`_wire_116.py` 是唯一入口（先 115、再 116、最后 109 重打包 13 份），连跑两次全部 `skip 116 ...`。
7. **放大复核是判据，不是走过场**：2 倍按元素包围盒放大抓到「左竖边」标签压红色 N 箱、亮黄白电流箭头在纸白底不可见、竖边标签被青色虚线穿过，分别改成朝线圈内侧写+纸白小底、深铜色加粗、白底；再用 0°→180° 每 10° × 甲乙丙＝38 组全相位扫描和 3×2×4＝24 组画面网格把 `getBBox()` 文字盒 0 相压锁进专项 3.9b／3.9。

**第一百一十六节收尾口径**：`_diag_116_after.cjs` 改后逐格实证（0 页面错误、0 相压）；`_test_physics_ch20_em116.cjs` **27 PASS / 0 FAIL**；20 张 `e116-*.png` 20/20 唯一、0 页面错误，2 倍放大 2 张；13 份交付重打包、分层源码仍 LF；最终干净统一口径全量回归 REG116_PLACEHOLDER。
'''

NOTE_TEXT=r'''
## 第一百一十六节 ·「参考并优化这个实验 特别是表现层 元件实现」

**改的是哪一侧**：生成侧（内核配置/3D 几何纯函数、元件层 ⑧ 画法整段重画、宿主控件、末尾独立交互块、13 份打包）＋判据侧（27 条新专项、20 张截图、全相位放大复核、等价迁移两处旧判据、全量回归）。**教材结论、学生记录表、结论闸门、旧内核判据一字未动**。

### 一节课的具体例子（改前产物 vs 改后产物）

九全 20.4《通电线圈在磁场中扭转》，按截图与 DOM 锚点逐格量出来：

```
改前（115 节画面）：
  深灰 U 形磁体 + 5 条竖直青虚线 + 宽度随角度伸缩的橙色矩形线圈
  + 两条红色 F 箭头 + 「图 20.4-5 甲：顺时针转过一个角度」等几行灰小字
  控件只有「起始位置」「电源」，画面不能拖，线圈只是变宽变窄

改后（116 节画面）：
  ① 立体视图：纸白画板里两块立体 N/S 磁极箱（顶/侧/正三面配色）、
     5 条水平青虚线磁感线各带一个方向箭头、
     透视铜色线圈四角随角度真变（45° 斜四边形 → 90° 平行四边形 → 135° 反向），
     带绕线纹与前后边深浅、固定转轴虚线与两个支点、
     沿四边的深铜色电流箭头、两条黄色 F 箭头、绿色转动力矩弯箭头，
     底写「磁感线（虚线，假想）：由 N 指向 S」
  ② 顶视小窗：铜色线圈线段、× 流入／· 流出、两个黄色受力箭头、
     「两力不共线 → 形成力偶」／「两力共线 → 不扭转」
  ③ 「此刻状态」卡：甲：顺时针扭动／乙：平衡位置／丙：越过平衡位置／断电：线圈不受力
     + 三行定性说明 + 「此刻 xx°（示意）」 + 拖拽提示
  交互：拖橙色把手或主画板空白处（也可按 ← →）手动看不同角度；
        四档「画面标注」分档收起磁感线／受力／电流／部件名称；
        「↺ 回到教材位置」复位
```

### 修改清单

| 文件 | 位置 | 改前 → 改后 | 为什么 |
| --- | --- | --- | --- |
| `_116_engine_block.js`（新建） | 全文 | 无 → `EM116_TWIST` + `em116Project/BoxPoints/FieldLinePoints/CoilPoints/TopPoints/Observation/Augment` | 3D 几何、5 条磁场线端点、顶视两点、状态卡全收进内核一份 `F.em116` |
| `_116_rig_block.js`（新建） | 全文 | 无 → 替换 `em97CoilTwistRigPaint()` | 把参考页的 3D 磁极箱／透视铜线圈／电流箭头／受力／力矩／顶视表现真画出来，旧锚点全保留 |
| `_116_twist_block.js`（新建） | 全文 | 无 → 捕获阶段拖画面、方向键、四档让位、回位按钮、工具条 | 参考页「拖动画面改角度」与「显示复选」的交互骨架 |
| `_wire_116.py`（新建） | 全文 | 无 → 幂等接线（115 → 116 追加 → 109 重打包） | 13 份交付同源、分层源码 LF、接线入口唯一 |
| `_97_engine_block.js` | `emParams('coilTwist')`／`emFrame` 末尾 | 只有 start/power → 加 `marks` 与 `q.angle` 净化；末尾加 `em116Augment` | 手动观察角与画面标注走同一份帧，不带 angle 时旧判据逐字不变 |
| `_97_host_block.js` | `coilTwist` 配置 | 2 控件 → 3 控件（加「画面标注」），defaults 加 `marks:'all'`，hint 补拖拽与虚线说明 | 参考页 display 复选按 111 节同款四档接进来 |
| `_97_elements_block.js` | ⑧ 段 | 旧 U 形画法 → `_116_rig_block.js` | 表现层与元件实现整体替换 |
| `_109_engine_block.js` | 末尾追加块／`linkKeys` | 追加 `_116_engine_block.js`；linkKeys 加 `marks/angle/start` | 深链能还原「丙＋只看磁感线＋45°」这一组 |
| `_wire_115.py` | 步骤 1／4 | 截断边界停在 116 块开头；linkKeys 只看 linkKeys 行；115 重加时接回 116 块 | 修接线链吞块与 `FAIL 链接参数锚点` |
| `_test_physics_ch20_em109.cjs` | 2.4 | 旧 `F.em109||{forceSide:0}` 源码正则 → `const fs=Number(O.forceSide||0)` + `data-em109-force="${fs}"` | 等价迁移，物理要求（1/0/-1、断电 0）不降 |
| `_test_physics_ch20_em111.cjs` | 1.2 | `画面标注` 计数 2 → 3 | 等价迁移，第三处就是本课 |
| `_test_physics_ch20_em116.cjs`／`_shots_physics_ch20_em116.cjs`／`_zoom_116.cjs`／`_diag_116_after.cjs`／`_doc_116.py`（新建） | 无 → 27 条判据、20 张截图、2 倍放大、改后逐格诊断、四份文档同步 | 判据侧锁住表现、内容边界与放大复核 |

**审核修正（6 处）**：① `em116Project` 少传 `g` 导致 `Cannot read properties of undefined (reading 'cx')`、整页空白 → 改局部箭头函数带上 `g`；② `_wire_115.py` 的 linkKeys 步骤与截断边界吞 116 块 → 如上；③ 状态卡按静止帧 deg=90 反推「乙」与教材甲/丙及两条 F 箭头打架 → 按 `R.start` 给教材现象、deg 只作「此刻角」；④ 顶视 R 42→34、N/S 大字上移、F 标签上下错开并往内移、竖边标签内移，全相位 38 组 0 相压；⑤ 参考页亮黄白电流箭头在纸白底不可见 → 深铜色加粗；竖边标签被青虚线穿过 → 垫纸白小底；⑥ 两处旧判据等价迁移，物理要求不降。

### 验收与评分

**验收**：`_test_physics_ch20_em116.cjs` **27 PASS / 0 FAIL**；34／31／24／20／19／29／24／24 等旧专项与物理审核 23 符合 / 0 需修全绿；20 张 `shots/e116-*.png` 20/20 唯一、0 页面错误，2 倍放大 2 张；38 组全相位 + 24 组画面网格 0 相压；13 份交付重打包、分层源码仍 LF；最终干净统一口径全量回归 REG116_PLACEHOLDER。

**质量评分 9.3 / 10（±0.2）**：3D 磁极箱与透视铜线圈把「线框为什么转而不是平动」讲直观，拖角度、顶视力偶、四档标注都真能用，且虚线规矩、高中内容边界、旧判据、13 份同源全守住是加分；扣分在参考页的连续转动物理模型没有搬（本课教材只要求「不能持续转动」，播放仍是教材插值帧）、电流箭头为静态示意不是流动动画、触屏端拖动未单独验、真人课堂试用未做。
'''

LOG_TEXT=r'''
## 第一百一十六节 · ken哥「参考并优化这个实验 特别是表现层 元件实现」

**改的是哪一侧**：生成侧（内核配置/3D 几何纯函数、元件层 ⑧ 画法整段重画、宿主控件、末尾独立交互块、13 份打包）＋判据侧（27 条新专项、20 张截图、全相位放大复核、等价迁移两处旧判据、全量回归）；教材结论、记录表、闸门与旧内核判据一字未动。

**一节课的具体例子**：九全 20.4《通电线圈在磁场中扭转》改前是深灰 U 形磁体＋5 条竖直青虚线＋宽度伸缩的橙色矩形线圈＋两条 F 箭头；改后按用户给的《通电线圈在磁场中的扭动实验.html》把表现搬过来——立体 N/S 磁极箱、5 条水平青虚线各带方向箭头、透视铜色线圈四角随角度真变并带绕线纹、固定转轴、四边深铜色电流箭头、两条黄色 F 箭头、绿色力矩弯箭头、顶视受力小窗（× 流入／· 流出、两力不共线 → 形成力偶）、右下「此刻状态」卡；拖橙色把手或主画板空白处／按 ← → 手动看不同角度，四档「画面标注」分档收起，「↺ 回到教材位置」复位。

**证据分级与边界**：〔外部作品源码·中〕`drawStage()` 的 3D 斜投影与 `box()`/`edges`/`segmentArrow()`、`drawTopView()` 顶视受力图、`stage.pointermove` 拖角度与 display 复选；〔教材规范性·人教版 2024 九全 20.4 图 20.4-2/20.4-5，强〕甲乙丙、平衡位置、靠惯性越过平衡位置后受力阻碍继续转、不能持续转动；〔教材配套课件/教学设计·人教版 20.1，中偏强〕磁感线仍画 5 条虚线、每条一箭头、明写「假想」；〔本项目工程判断·弱〕`EM116_TWIST` + 六个纯函数给几何与定性状态。**不搬** `J/DAMPING/TURNS/LENGTH/AREA`、`force=NBI L`、`torque=k cos φ`、N·m/rad·s⁻¹/A/T 数值读数与「中性面」，不进教材结论/记录表/闸门。

**审核修正**：① `em116Project` 少传 `g` 导致整页空白 → 补局部箭头函数；② `_wire_115.py` 吞 116 块与 linkKeys 锚点报错 → 截断边界停在 116 开头、115 重加时接回 tail、linkKeys 只看本行；③ 状态卡按静止帧 deg=90 反推「乙」与教材甲/丙打架 → 按 `R.start` 给现象、deg 只作「此刻角」；④ 全相位扫描修 N/S 大字、F 标签、竖边标签三类压字（顶视 R 42→34、标签内移＋纸白小底）；⑤ 亮黄白电流箭头在纸白底不可见 → 深铜色加粗；⑥ 等价迁移 109 的 2.4 与 111 的 1.2，物理要求不降。

**三格验证**：① 旧专项 34／31／24／20／19／29／24／24 与物理审核 23 符合 / 0 需修全绿，三位置静止帧 90°、甲乙丙现象、读数与结论闸门逐字不变；② 新专项 27 PASS、20 张截图 20/20 唯一、0 页面错误、38 组全相位 + 24 组网格 0 相压、2 倍放大 2 张；③ 反例课不出现 3D 画板/顶视/状态卡/工具条、13 份同源、分层源码仍 LF。

**最终回归**：干净统一口径 REG116_PLACEHOLDER。四份文档同步（SKILL／架构规范／讲稿／本日志）。

**质量评分 9.3 / 10（±0.2）**；**未做的遗留**：参考页连续转动物理模型未搬（教材只要求「不能持续转动」）、电流箭头是静态示意不是流动动画、触屏端拖动未单独验、真人课堂试用。
'''

MARK_OF={'SKILL':'按第一百一十六节','ARCH':'## 第一百一十六节 ·',
         'NOTE':'## 第一百一十六节 ·','LOG':'## 第一百一十六节 · ken哥'}
for key,path in PATHS.items():
    os.makedirs(os.path.dirname(path),exist_ok=True)
    old=io.open(path,encoding='utf-8',newline='').read() if os.path.isfile(path) else ''
    if MARK_OF[key] in old:
        print('skip',key);continue
    text={'SKILL':SKILL_TEXT,'ARCH':ARCH_TEXT,'NOTE':NOTE_TEXT,'LOG':LOG_TEXT}[key].replace('REG116_PLACEHOLDER',REG_TEXT)
    with io.open(path,'a',encoding='utf-8',newline='') as f:
        f.write('\n'+text.strip()+'\n')
    print('append',key)
print('DOC 116 DONE |',REG_TEXT)
