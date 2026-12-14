# LAYOUT-SHIM: SD=scripts, ROOT=project root
import os as _os
SD=_os.path.dirname(_os.path.abspath(__file__))
ROOT=_os.path.dirname(SD)
# -*- coding: utf-8 -*-
"""第一百一十一节四份文档同步（追加式，newline='' 保持 LF）。
回归真值不手填：直接读 /tmp/reg_111_final 的 .rc/.log 汇总成口径。"""
import io, os, glob, tempfile
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REG_DIR=os.path.join(tempfile.gettempdir(),'reg_111_final')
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
REG_TEXT=('**%d 套通过 / %d 套失败**（`/tmp/reg_111_final/`，新增 `_test_physics_ch20_em111.cjs` 后 112→%d 套；'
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
**ken哥 说「继续，电动机和电磁感应那两课也一起补上；磁场应该用虚线吧，改标磁场的都标出来」时按第一百一十一节**：改的是**生成侧（内核场景与标注配置、8 套画法、两课宿主控件、独立交互块、13 份打包）＋判据侧（新专项、23 张截图、文字盒子相压扫描、放大复核、全量回归）**。① **一节课的具体例子**：九全 20.4《如何让通电线圈连续转动下去》。改前只有「换向器／半周停电／平衡位置／换上换向器」四个教材步骤和一张换向器静态 SVG，参考站 `electric-motor` 页的三场景、「显示」复选一点没进来；改后多两个下拉：「换一个观察场景」＝01 通电导线受力（两根金属导轨＋可动导线 ab＋受力 F）／02 通电线圈扭转（矩形线圈＋平衡位置虚线＋两支反向 F）／03 直流电动机（本课换向器），「画面标注」＝全部／只看磁感线（虚线）／只看受力 F 与电流流向／都不标。真人量到：`scene=wire` 时 `data-em111-motor-scene="wire"`、观察卡写「场景：01 通电导线受力」、5 条青色虚线；`scene=coil` 时出现 `data-em111-balance-line`；四档标注下虚线条数依次 5/5/0/0，部件名称 1/0/1/0。② **第二个例子（虚线本身）**：20.4《通电导线在磁场中受力》改前画面根本没有磁感线，只有一行灰字「磁感线：竖直方向（N → S）」；改后画出 5 条 `stroke-dasharray="6 4"` 的青色虚线、每条一个方向箭头，蹄形下方标「磁感线（虚线，假想）：竖直方向 N → S」，把磁极控件换成 S 在上，虚线箭头与文字一起变成 `S2N`／「竖直方向 S → N」。八课合计 12/2/6/5/5/5/5/5 条虚线，全部有方向箭头、全部有文字标注。③ **内容边界**：〔教材配套课件/教学设计·人教版 20.1，中偏强〕「磁感线是假想的，实际并不存在，磁感线用虚线画」「每一条磁感线上画一箭头表示方向」；参考站 `draw2d.js` 用实线带箭头，属〔厂商作品源码·中〕，**这一处以教材配套规矩与 ken哥 要求为准，不照搬参考站实线**。参考站两页的磁通量 Φ-t 曲线、楞次定律、E=BLv、匝数场强数值仍标〔拓展，不要求初中掌握〕，不进教材结论／学生记录表／结论闸门。④ **不伪造探针**：交互骨架按 `kinds` 扩到八课，但 `probeKinds` 仍是 `fieldDirection/oersted/solenoidField` 三课；另外五课右栏显示「当前组合」，记录只存 `{tag,probe:false}`，不写一对假坐标和假角度。⑤ **联动与还原**：电磁感应切到 `magnet` 场景会带出教材自变量 `motion:'magnet'` 并显示「磁体运动 v」与相对运动说明，切回 `cut` 只在仍为磁体档时复位 `leftright`；`#controls` change、换实验 click、`restore()`／`boot()` 都走同一段 `sceneLink()`，深链 `?exp=motorContinuous&scene=wire&marks=none` 打开就是那一组。⑥ **放大复核修掉两处相压**：电动机 wire 场景红色「受力 F」压在磁体下臂蓝色 S 字上、20.4 通电导线受力页红字与「磁感线（虚线，假想）」只差 1.6px；两处受力箭头都改画在导线 ab 高度 `y=290`，并新增 3.10 用 `getBBox()` 扫 21 组场景的文字相压（阈值 1px，2px 会漏掉后者）。⑦ **判据侧**：`_test_physics_ch20_em111.cjs` **20 PASS / 0 FAIL**；23 张 `shots/e111-*.png` 23/23 唯一、0 页面错误；`_audit_em97_physics.cjs` 等价迁移第 ⑨ 条（蹄形画法多一个显隐参数）后仍 **23 符合 / 0 需修**；110 节 24 PASS、109 节 31 PASS、电与磁总专项 34 PASS 全绿。**最终回归**：干净统一口径 REG111_PLACEHOLDER。

- 第二十章三场景／两场景与磁场虚线（第一百一十一节）：升级 `courseware/_109_engine_block.js`／`_109_explore_block.js`／`_97_engine_block.js`／`_97_elements_block.js`／`_97_host_block.js`／`_wire_109.py`；`courseware/_test_physics_ch20_em111.cjs`（**20 条判据**）、`courseware/_shots_physics_ch20_em111.cjs`（23 张 `shots/e111-*.png`）、`courseware/_diag_111_gap.cjs`／`_diag_111_after.cjs`／`_diag_111_overlap.cjs`／`_doc_111.py`；对应讲稿第一百一十一节与架构规范第一百一十一节 6 条。
'''

ARCH_TEXT=r'''
## 第一百一十一节 · 磁场画虚线是教材规矩，凡画磁场处都要标出来

1. **参考站不是最高的尺子**：〔教材配套课件/教学设计·人教版 20.1，中偏强〕「磁感线是假想的，实际并不存在，磁感线用虚线画」「每一条磁感线上画一箭头表示方向，磁体外部 N 极出、S 极进」；〔厂商作品源码·中〕`seesciencelab.com` 两页的 `draw2d.js` 反而用实线带箭头。这一处按教材配套规矩与用户要求统一 `stroke-dasharray="6 4"`，不照搬参考站实线；证据级别与分歧要写进 `_109_explore_block.js` 的 NOTES，不能只写「改成虚线」。
2. **三条绘制路径共用一份规矩**：`em97GapFieldLines(x,y,h,poleUp)` 五个蹄形装置课、背景层五条虚线＋方向箭头＋`data-em111-field-line`/`data-em111-dir`；`em97TracedLines()` 的 12 条追踪磁感线；`em97FieldLines()` 与 `em97DeviceFieldParts()` 的装置场/地磁箭头。全部挂同一个 `data-em111-field="1"`，判据按锚点数与 `stroke-dasharray` 锁住，不靠目视。
3. **标注跟着自变量变**：`em97Horseshoe()` 增 `showLabel`，文案按 `poleUp` 写「竖直方向 N → S / S → N」，可被「画面标注」复选一起收起；`fieldDirection` 三场景底部 note、`oersted` 观察卡「装置磁场：青蓝虚线（示意）」、`solenoidField` 底部提示都补「磁感线（虚线，假想）」；地磁箭头保留「地磁（示意，指北）」。箭头只表示方向，不表示磁场在流动，也不作场强定量标尺。
4. **场景与标注是配置，不是八套 if**：`EM109_EXPLORE` 增 `scenesMotor:['wire','coil','motor']`、`scenesInduct:['cut','magnet']`、`marks:['all','field','force','none']`，`linkKeys` 增 `marks`；`em109Augment()` 末尾统一注入 `F.em111={scene,marks,fieldShown,forceShown,currentShown,labelsShown}`，`motorContinuous`／`inductionCondition` 的 `emParams` 各补两行 `one(...)` 净化，坏值回默认；元件层只读 `F.em111`，不算物理、不改 `labTick`／`paintStep`／`InquiryCore.init`。
5. **扩课时别把能力一起扩出去**：`kinds` 从 3 课扩到 8 课，另立 `probeKinds` 只保留三课能拖探针；`canProbe()` 管住 `setProbe()`／`adopt()`／`angleAt()`，非探针课工具条写「当前组合」、`tagAt()` 不给坐标、`record()` 只存 `{tag,probe:false}`、`renderRecords()` 分两种文本。`SCENE_LINK` 与 `sceneLink()` 让下拉换场景、换实验、`restore()`／`boot()` 走同一段联动，深链还原与真人切场景同源。
6. **「图形压文字」判据要取 1px 阈值**：本轮放大复核发现两处相压——电动机 wire 场景「受力 F」压住磁体 S 字（重叠 8.4×8.5px），20.4 通电导线受力页红字与「磁感线（虚线，假想）」只压 1.6px；取 2px 阈值会漏掉后者。两处受力箭头都挪到导线 ab 高度 `y=290`，新增 `_diag_111_overlap.cjs` 扫 21 组场景、专项 3.10 扫 4 组并断言箭头 `y1=290`。

**第一百一十一节收尾口径**：`_diag_111_gap.cjs` 改前清点（12 条实线／5 课只有灰字无画面虚线），`_diag_111_after.cjs` 改后逐格实证虚线、标注、三场景、两场景、四档标注、自变量联动、深链还原、记录链接、0 页面错误；`_test_physics_ch20_em111.cjs` **20 PASS / 0 FAIL**；23 张 `e111-*.png` 23/23 唯一、0 页面错误；`_test_physics_ch20_em110.cjs` 24 PASS、`_test_physics_ch20_em109.cjs` 31 PASS、`_test_physics_electric_magnetism.cjs` 34 PASS、`_audit_em97_physics.cjs` 23 符合 / 0 需修；最终干净统一口径全量回归 REG111_PLACEHOLDER。
**第一百一十一节收尾核对（审核修正）**：① 蹄形画法多接 `fd` 显隐参数，物理审核第 ⑨ 条正则从 `em97Horseshoe(344,286,R.field,170)` 放宽到 `(?:,[^)]*)?\)`，画面 `data-em97-pole` 仍随 `R.field` 输出 Nup/Sup，属判据等价迁移不是改物理；② 文字相压阈值 2px→1px 才量出第二处；③ 两处受力箭头挪到 `y=290` 后重打包 13 份，逐份回读含 `em97Arrow(350,290,350+F.abX,290`。
'''

NOTE_TEXT=r'''
## 第一百一十一节 ·「继续，电动机和电磁感应那两课也一起补上；磁场应该用虚线吧，改标磁场的都标出来」

**改的是哪一侧**：生成侧（内核场景与标注配置、8 套画法、两课宿主控件、独立交互块、13 份打包）＋判据侧（新专项、23 张截图、文字相压扫描、放大复核、全量回归）。

### 一节课的具体例子（改前产物 vs 改后产物）

九全 20.4《如何让通电线圈连续转动下去》，下面是逐格量出来的原文片段，不是设想：

```
改前（第一百一十节做完时，_diag_111_gap.cjs 实测）：
  控件      换向器/半周停电/平衡位置/换上换向器 四个教材步骤，无场景、无标注下拉
  画面      一张换向器静态 SVG；磁感线只有一行灰字「磁感线：竖直方向（N → S）」，画面没有线
  参考站    electric-motor 页三场景（通电导线受力/直流电动机/判断练习）与「显示」复选，一点没进来

改后（这一轮，_diag_111_after.cjs / _test_physics_ch20_em111.cjs 实测）：
  新控件    「换一个观察场景」01 通电导线受力／02 通电线圈扭转／03 直流电动机（本课）
            「画面标注」全部／只看磁感线（虚线）／只看受力 F 与电流流向／都不标
  01 wire  data-em111-motor-scene="wire"，两根金属导轨、导线 ab、受力 F 箭头，观察卡「场景：01 通电导线受力」
  02 coil  data-em111-motor-scene="coil"，矩形线圈、data-em111-balance-line 平衡位置虚线、两支反向 F
  03 motor 原来的换向器／滑环／电池／转向箭头，默认仍是本课教材装置
  四档标注 虚线条数 5 / 5 / 0 / 0；「换向器（两个铜半环）」部件名 1 / 0 / 1 / 0
  磁感线   5 条 stroke-dasharray="6 4" 的青色虚线，每条一个方向箭头
           蹄形下方「磁感线（虚线，假想）：竖直方向 N → S」
  磁极反向 field=Sup 后箭头 data-em111-dir="S2N"，文字改「竖直方向 S → N」
  深链     ?exp=motorContinuous&scene=wire&marks=none 打开就是 wire/none，虚线 0 条
```

第二十章 20.6《探究什么情况下磁可以生电》同步补两场景：01 导体切割磁感线、02 导线不动磁体运动。切到 `magnet` 会带出教材自变量 `motion:'magnet'`，画面出现「磁体运动 v」与「导体与磁体相对运动，同样切割磁感线（教材 20.6 定性结论）」，切回只在仍为磁体档时复位 `leftright`。

### 为什么是虚线，标在哪里

| 依据 | 级别 | 说法 |
| --- | --- | --- |
| 人教版 20.1 配套课件／教学设计 | 中偏强 | 「磁感线是假想的，实际并不存在，磁感线用虚线画」「每一条磁感线上画一箭头表示方向」 |
| `seesciencelab.com` 两页 `draw2d.js` | 中（厂商作品源码） | 用**实线**带箭头，本轮不照搬 |
| 本项目工程判断 | 弱 | 虚线密度、五条间隙线、四档标注只是显隐组合、三场景对应本课已有三条教材实验 |

八课虚线条数实测 12 / 2 / 6 / 5 / 5 / 5 / 5 / 5，每条有方向箭头，凡画磁场处都有文字标注；地磁箭头仍保留「地磁（示意，指北）」，奥斯特观察卡补「装置磁场：青蓝虚线（示意）」。参考站的磁通量 Φ-t 曲线、楞次定律、E=BLv、匝数场强数值标〔拓展，不要求初中掌握〕，不进教材结论／学生记录表／结论闸门。

### 放大复核修掉两处相压

| 位置 | 改前 | 改后 |
| --- | --- | --- |
| 电动机 `scene=wire` | 红色「受力 F」与磁体下臂蓝色「S」重叠 8.4×8.5px | 箭头改画在导线 ab 高度 `y=290`，21 组场景文字相压 0 |
| 20.4 通电导线受力 | 红字与「磁感线（虚线，假想）」只压 1.6px，2px 阈值会漏 | 同样挪到 `y=290`，专项 3.10 用 1px 阈值扫四组并断言 `y1=290` |

### 修改清单（放在最后说）

| 文件 → 位置 | 改前 → 改后 | 为什么 |
| --- | --- | --- |
| `_109_engine_block.js` → `EM109_EXPLORE` | kinds 3 课 → 8 课，新增 `probeKinds`／`scenesMotor`／`scenesInduct`／`marks`，`linkKeys` 增 `marks` | 场景与标注配置化；可拖探针不能跟着扩出去 |
| `_109_engine_block.js` → `em109Augment()` 末尾 | 无 `F.em111` → 注入场景/标注显隐过程量 | 一帧一份，元件层只读不算 |
| `_97_engine_block.js` → `emParams` 两课 | 无 scene/marks → 各两行 `one(...)`，坏值回默认 | 不改教材结论、状态栏、读数、闸门 |
| `_97_elements_block.js` → 共用画法 | 12 条实线、5 课只有灰字 → `em97GapFieldLines()`、`em97TracedLines()` 虚线、`em97Horseshoe(...,fd)` 标注 | 磁场虚线＋凡画磁场处都标 |
| `_97_elements_block.js` → 两课画法 | 单一换向器/感应回路 → `wire/coil/motor`、`cut/magnet` 五套实物与 `data-em111-*` 锚点 | 参考站场景骨架落到已有教材实验 |
| `_97_host_block.js` → 两课 defaults/controls/hint | 无场景与标注控件 → 各两个下拉＋说明 | 真人能换场景、能收起标注 |
| `_109_explore_block.js` | `mine()` 按 `kinds`、新增 `canProbe()`／`sceneLink()`／`SCENE_LINK`、工具条「当前组合」、记录 `{tag,probe:false}`、`restore()` 同源 | 不伪造坐标、深链与真人同源 |
| `_97_elements_block.js` → 两处 `em97Arrow`（审核修正） | `y=410` → `y=290` | 放大复核两处相压 |
| `_audit_em97_physics.cjs` ⑨（审核修正） | 精确正则 → 放行第 5 个显隐参数 | 判据等价迁移，物理没变 |
| `_test_physics_ch20_em110.cjs`／`_test_physics_ch20_em109.cjs` | kinds 覆盖八课、反例改 `electromagnet`、3.8 改查「当前组合」、2.5 放行 `fd` | 旧专项等价迁移，仍 24／31 PASS |

### 验收与评分

**验收**：`_test_physics_ch20_em111.cjs` **20 PASS / 0 FAIL**；23 张 `shots/e111-*.png` 23/23 唯一、0 页面错误；`_diag_111_overlap.cjs` 21 组场景 0 相压；`_audit_em97_physics.cjs` 23 符合 / 0 需修；三份旧专项 24／31／34 PASS；13 份交付重打包、分层源码仍 LF；最终干净统一口径全量回归 REG111_PLACEHOLDER。

**质量评分 9.0 / 10（±0.2）**：内容边界（不搬高中定量）与教材规矩（虚线）给足、8 课同源、旧产物零退化是加分项；扣分在参考站两页的「判断练习」与 3D 视角仍未落地、以及只有 Chrome 实测无真人课堂试用。

| 优先级 | 具体改法 | 状态 |
| --- | --- | --- |
| P0 | 参考站 `electric-motor`／`electromagnetic-induction` 两页的「判断练习」题库与答案解释，按 `EM109_QUIZ` 已有结构补进两课右栏（不进记录表/闸门） | 未做 |
| P1 | `_109_engine_block.js` 的 `em109NeedleAngle` 把固定 0.9 改成宿主 `geomag` 的定性档位（弱／中／强示意），`linkKeys` 带上，做三组「只改一个条件」比较 | 未做（第一百一十节遗留） |
| P1 | 「图形压文字」从 111 节的文字盒扫描扩到同层 `path`／`rect` 重叠检测，并入 `_test_physics_electric_magnetism.cjs` 的 29 组放大复核 | 部分做（文字盒 21 组已进专项，图形未做） |
| P2 | `em109Relocate` 改解析投影去掉约 7 千次暴力搜索，补「拖拽 20 帧无掉帧」判据 | 未做（第一百零九节遗留） |
'''

LOG_TEXT=r'''
## 第一百一十一节 · ken哥「继续，电动机和电磁感应那两课也一起补上；磁场应该用虚线吧，改标磁场的都标出来」

**改的是哪一侧**：生成侧（内核场景与标注配置、8 套画法、两课宿主控件、独立交互块、13 份打包）＋判据侧（新专项、23 张截图、文字相压扫描、放大复核、全量回归）。

**一节课的具体例子**：20.4《如何让通电线圈连续转动下去》改前只有四个教材步骤下拉和一张换向器静态 SVG，画面里磁感线只是灰字「磁感线：竖直方向（N → S）」；改后有「换一个观察场景」01 通电导线受力／02 通电线圈扭转／03 直流电动机，和「画面标注」四档；`scene=wire` 画两根金属导轨、导线 ab、受力 F，`scene=coil` 多一条平衡位置虚线，四档标注下虚线 5/5/0/0 条、部件名 1/0/1/0。20.6 同步补 01 导体切割／02 导线不动磁体运动两场景，切到磁体档会带出教材自变量 `motion:'magnet'` 与「磁体运动 v」。

**教材规矩与边界**：〔教材配套课件/教学设计·人教版 20.1，中偏强〕「磁感线是假想的，实际并不存在，磁感线用虚线画」「每一条磁感线上画一箭头表示方向」；参考站两页 `draw2d.js` 用实线带箭头〔厂商作品源码·中〕，本轮按教材配套规矩与 ken哥 要求统一 `stroke-dasharray="6 4"`，不照搬。八课虚线 12/2/6/5/5/5/5/5 条，全部有方向箭头和文字标注；磁极反向时 `data-em111-dir` 与「N → S / S → N」一起变。参考站磁通量 Φ-t、楞次定律、E=BLv、匝数场强数值仍标〔拓展，不要求初中掌握〕，不进教材结论/记录表/闸门。

**审核修正**：① 电动机 wire 场景「受力 F」压住磁体 S 字（8.4×8.5px）；② 20.4 通电导线受力页红字与「磁感线（虚线，假想）」只压 1.6px，相压阈值 2px→1px 才量出；两处受力箭头都改 `y=290`，新增 `_diag_111_overlap.cjs` 扫 21 组与专项 3.10；③ 蹄形画法多接 `fd` 显隐参数，物理审核 ⑨ 正则等价迁移后仍 23 符合 / 0 需修；④ 重打包 13 份并逐份回读新箭头坐标。

**三格验证**：① 旧专项 24（110 节）／31（109 节）／34（电与磁总专项）PASS、物理审核 23/0，课本读数状态栏做中学三步零退化；② 新专项 20 PASS、真人逐格诊断、23 张截图 23/23 唯一、21 组文字相压 0、2 张放大图人工复核；③ 非探针课不伪造坐标、没进名单的课工具条收起、深链 `?exp=motorContinuous&scene=wire&marks=none` 真还原、分层源码仍 LF、0 页面错误。

**最终回归**：干净统一口径 REG111_PLACEHOLDER。四份文档同步（SKILL／架构规范／讲稿／本日志）。

**质量评分 9.0 / 10（±0.2）**；**未做的遗留**：参考站两页判断练习与 3D 视角未落地；`geomag` 固定 0.9 未做定性档位；`em109Relocate` 暴力搜索未优化；「图形压文字」只做文字盒、未做图形；只有 Chrome 实测、无真人课堂试用。
'''

MARK_OF={'SKILL':'按第一百一十一节','ARCH':'## 第一百一十一节 ·',
         'NOTE':'## 第一百一十一节 ·','LOG':'## 第一百一十一节 · ken哥'}
for key,path in PATHS.items():
    os.makedirs(os.path.dirname(path),exist_ok=True)
    old=io.open(path,encoding='utf-8',newline='').read() if os.path.isfile(path) else ''
    if MARK_OF[key] in old:
        print('skip',key);continue
    text={'SKILL':SKILL_TEXT,'ARCH':ARCH_TEXT,'NOTE':NOTE_TEXT,'LOG':LOG_TEXT}[key].replace('REG111_PLACEHOLDER',REG_TEXT)
    with io.open(path,'a',encoding='utf-8',newline='') as f:
        f.write('\n'+text.strip()+'\n')
    print('append',key)
print('DOC 111 DONE |',REG_TEXT)
