# LAYOUT-SHIM: SD=scripts, ROOT=project root
import os as _os
SD=_os.path.dirname(_os.path.abspath(__file__))
ROOT=_os.path.dirname(SD)
# -*- coding: utf-8 -*-
"""第一百零四节四份文档同步（追加式，newline='' 保持 LF）。"""
import io, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PATHS = {
 'SKILL': r'C:/Users/kenzheng/.workbuddy/skills/interactive-courseware-builder/SKILL.md',
 'ARCH': r'C:/Users/kenzheng/.workbuddy/skills/interactive-courseware-builder/references/custom-sim-architecture.md',
 'NOTE': os.path.join(ROOT,'courseware','力学实验台-教师讲稿.md'),
 'LOG': os.path.join(ROOT,'.workbuddy','memory','2026-12-10.md'),
}
MARK = '第一百零四节'
REG_MARK = 'REG104_PLACEHOLDER'
REG_TEXT = r'**106 套通过 / 0 套失败**（`/tmp/reg_104_final/`，新增 `_test_physics_ch21_diff.cjs` 后 105→106 套；106 rc 全 0、0 行 `^FAIL`、0 node 异常、4269 条 PASS）'

SKILL_TEXT = r'''
**ken哥 发两张截图说「只碰一次跟反复摩擦动画没区别」「没动画」时按第一百零四节**：改的是**生成侧（产线）**为主，判据侧新建专项、截图、反例与回归；两个判断都对。① **一节课的具体例子**：《电磁波的海洋》第一课，改前用 `_diag_104_diff.cjs` 逐帧量「② 只碰一次」和「④ 反复摩擦」，两档都是通断拍 1→0→1、咔声 1→2→3、波纹三次重发、导线端点 236~248 来回刮、画面交替写「接通／断开」，学生看不出教材说的「一次『喀喀』声」和「不断的『喀喀』声」差在哪；改后「② 只碰一次」通断拍恒接通、端点钉在 246、火花一直在、波纹从 3 圈涨到 4 圈不闪灭、咔声恒 1 条、不写「接通／断开」，「④ 反复摩擦」才有接通拍端点贴到 248／断开拍拉到 237、火花闪灭、波纹 0→96 三次重发、咔声 1→2→3。第二课《电磁波可以在真空中传播吗》改前一进实验台控件停在「不呼叫」，四步都不能播放、「▶ 开始实验」按钮隐藏、状态栏写「还没呼叫」，点步骤条画面不动；改后一进就是「用另一部手机呼叫」，按钮出现，点「③ 抽空再呼叫」再点开始实验，罩内空气点 6→5→3→2→0、抽气机活塞 523→478.6 逐帧动，状态栏一字不变。② **差在哪**：第一百零三节把三个通断周期套给了所有 `changing>0` 的组，没按教材「只在接通瞬间变化」与「迅速变化（反复）」分档；真空传播课的 `defaults.call='off'` 与教材「用另一部手机呼叫它」相反，`step` 又不主控 `call`，所以默认态就是静态死图。③ **依据**：〔教材规范性·人教版 2024 九全 21.1，强〕刚接通电流从无到有听到一次「喀喀」声、接通后电流稳定、反复摩擦时断时续听到不断的「喀喀」声；真空传播实验本来就要「用另一部手机呼叫」，抽气前后对比铃声与屏幕闪烁；〔本项目工程判断·弱〕三拍节奏、波纹圈数、空气点数、活塞行程全是课堂示意量。④ **改法**：`_100_engine_block.js` 的 `i100Frame()` 用 `const repeat=R.changing===2` 分档，`cyc=repeat?3:0`，`rub`／`pulse`／`clack`／`waveCycle` 四式按档给值；`_100_host_block.js` 给 `emWaveVacuum` 加 `stepCall:{air:'on',pump:'on',vacuum:'on'}`、`defaults.call` 改 `on`、`i100MakeExp()` 复制 `stepCall`；`力学实验台-分层源码.html` 的 select 回调按配置联动 `#controls select[data-key="call"]`，宿主不写实验名；`_wire_104.py` 幂等接线并调 `_wire_103.py` → `_sync_100.py` → 13 份重打包。⑤ **硬规矩**：过程量只给画法用，课本读数／状态栏／记录行仍读静态 `R`；跑满帧与静止帧 SVG 逐字相同；没有过程动画的静态对照不许亮按钮；**产线幂等不能拿整行精确匹配**，后续接线脚本会扩充同一行／同一回调，要按语义标志判幂等（这次 `_wire_103.py` 两个锚点被 `_wire_104.py` 撑开，改成按 `stepContact:D.stepContact` 与 `cfg.stepContact&&...` 判幂等、只在 `state.p[key]=val;` 后插入）。⑥ **判据侧**：`_test_physics_ch21_diff.cjs` **21 PASS / 0 FAIL**（内核分档、两档画法与逐帧差异、帧同态、课本读数与状态栏不动、步骤条主控呼叫、真人两课逐帧、静态对照反例、13 份交付、0 页面错误）；13 张 `shots/e104-*.png` 13/13 唯一、0 页面错误；`_diag_104_diff.cjs` 改前／改后逐帧实证。⑦ **审核修正**：`_wire_103.py` 两个精确整行／整段锚点被 104 接线撑开，改按语义标志判幂等；首轮漏改 `defaults.call`，复跑诊断 B 仍 `call:off`，补 `_wire_104.py` 第 1b 步；`_test_physics_info_transmission.cjs` 3.7 与 `_test_physics_ch21_steps.cjs` 1.1 按新默认值／新写法更新；新专项初版 17 PASS / 3 FAIL 全是判据自身写错（波纹涨满 3→4 被写死 `every===4`、第二十章锚点是 `data-em97-rig`、章内链按设计只在深链单课出现），按实测真值改后 21 PASS。**最终回归**：干净统一口径 REG104_PLACEHOLDER。

- 21.1 两次动画分档与真空呼叫（第一百零四节）：`courseware/_100_engine_block.js` 的 `repeat=R.changing===2`、`courseware/_100_host_block.js` 的 `stepCall` 与 `defaults.call='on'`、`courseware/_wire_104.py`（幂等接线）、`courseware/_test_physics_ch21_diff.cjs`（**21 条判据**）、`courseware/_shots_physics_ch21_diff.cjs`（13 张 `shots/e104-*.png`）、`courseware/_diag_104_diff.cjs`；对应讲稿第一百零四节与架构规范第一百零四节 6 条。
'''

ARCH_TEXT = r'''
## 第一百零四节 · 动画分档与主控参数：一节课里「一次」和「反复」不是同一个节奏

1. **上节修完「有没有动画」，这节修「动画是不是教材那回事」**：`_diag_104_diff.cjs` A 部分逐帧比 `tap` 与 `rub`，量到两档都给 3 个通断周期（`pulse` 1/0、`clack` 1→3、`waveCycle` 三次重发），差别只剩端点是否移动与是否写「接通／断开」。教材 21.1 三次观察要靠「一次喀喀」与「不断喀喀」分档，不是靠标注文字分档。
2. **一个布尔在内核里分档，画法一行不改**：`i100Frame()` 加 `const repeat=R.changing===2`、`const cyc=repeat?3:0`，四式改成 `rub=repeat&&ph<1?...:0`、`pulse=repeat&&ph<1?(local<0.55?1:0):1`、`clack=ph<1?(repeat?Math.floor(t)+1:1):(changing===2?3:changing===1?1:0)`、`waveCycle=ph<1?(repeat?i100f(local,4):i100f(ph,4)):1`。`changing===1` 只给一次火花、波纹单调涨满一圈、一次声响、端点不刮；`ph=1` 静止帧与跑满帧仍逐字相同，课本读数与状态栏全程不动。
3. **「没动画」未必是画法坏了，可能是主控参数没跟着步骤条走**：B 部分真人深链量到 `emWaveVacuum` 的 `call` 默认 `off`，`air/pump/vacuum/judge` 全部 `canRun=0`、`#motionBtn hidden`、状态栏写「还没呼叫」；只有手动把 `call` 设 `on` 后动画才跑。教材这一步本来是「用另一部手机呼叫」，初始态写反了，整个演示链从第一帧就断。
4. **主控参数进配置表，宿主仍然不写实验名**：`emWaveVacuum` 声明 `stepCall:{air:'on',pump:'on',vacuum:'on'}`、`defaults.call='on'`，`i100MakeExp()` 把 `stepCall` 复制进 EXPS，`renderControls()` 的 select 回调按 `cfg.stepCall[val]` 同步 `state.p.call` 与 `#controls select[data-key="call"]`。`judge` 不在映射里，写结论那步保持上一次设定；手动选「不呼叫」仍是教材外的静态对照，换步骤后步骤条把呼叫带回来。
5. **产线幂等按语义标志判，别锁整行**：`_wire_104.py` 先给 `i100MakeExp()` 返回行补 `stepCall:D.stepCall`、给 select 回调补 `stepCall` 联动，再调 `_wire_103.py` 时，103 的两个精确整行／整段锚点先后失效。改成 `if 'stepContact:D.stepContact' in s`、`if 'cfg.stepContact&&cfg.stepContact[val]' in s` 判幂等，插入只锚 `state.p[key]=val;\n`。**后接线脚本会扩充同一行／同一回调**是配置化产线的常态，锚点必须能容纳它。
6. **判据侧也要跟着主控参数改**：`_test_physics_info_transmission.cjs` 3.7 原本点 `call='on'` 验控件改变画面，默认改成 `on` 后等于把同一个值再选一次，判据自身失败；改点 `'off'`。`_test_physics_ch21_steps.cjs` 1.1 的静态正则锁了旧四式写法，按 `repeat&&ph<1` 放行并正向断言第一百零四节注释。新专项初版 17 PASS / 3 FAIL 全是判据自身写错（波纹涨满 3→4 被写死 `every===4`、第二十章锚点是 `data-em97-rig`、章内链按设计只在深链单课出现），按实测真值改后 21 PASS。

**第一百零四节收尾口径**：`_test_physics_ch21_diff.cjs` **21 PASS / 0 FAIL**；13 张 `shots/e104-*.png` 13/13 唯一、0 页面错误；`_diag_104_diff.cjs` 复跑实证两处都改好；13 份交付重打包；四份文档同步；最终干净统一口径全量回归 REG104_PLACEHOLDER。
**第一百零四节收尾核对（审核修正）**：① `_wire_103.py` 两处锚点失效，改语义幂等；② 真空课 `defaults.call` 首次接线漏改，复跑诊断 B 仍 `call:off`，补 `_wire_104.py` 第 1b 步；③ 两份旧专项按新默认值／新写法更新；④ 新专项 3 条 FAIL 全是判据时机或锚点笔误，不是产物问题。
'''

NOTE_TEXT = r'''
## 第一百零四节 ·「只碰一次跟反复摩擦动画没区别」「没动画」：两个判断都对

**改的是哪一侧**：生成侧（内核分档、宿主配置、步骤条主控、13 份打包）＋判据侧（新专项、截图、两份旧专项按真值更新、全量回归）。

### 一节课的具体例子（改前产物 vs 改后产物）

九全 21.1《电磁波的海洋》第一课「时断时续的电流能够产生电磁波」，`_diag_104_diff.cjs` 逐帧量「② 只碰一次」与「④ 反复摩擦」：

```
改前 · ② 只碰一次：通断拍 1→0→1、咔声 1→2→3、波纹三次重发、
                   导线端点 236~248 来回刮、画面交替写「接通／断开」
改前 · ④ 反复摩擦：通断拍 1→0→1、咔声 1→2→3、波纹三次重发、
                   导线端点 236~248 来回刮、画面交替写「接通／断开」
                   ⇒ 两档几乎一模一样，学生看不出「一次喀喀」和「不断喀喀」的差别

改后 · ② 只碰一次：通断拍恒接通、端点钉在 246 不动、火花一直在、
                   波纹从 3 圈涨到 4 圈不闪灭、咔声恒 1 条、不写「接通／断开」
改后 · ④ 反复摩擦：接通拍端点贴到 248、火花闪、波纹 0→96、写「接通」；
                   断开拍端点拉到 237、火花波纹消失、写「断开」；咔声 1→2→3
```

同一章第二课「电磁波可以在真空中传播吗」，真人深链一进实验台：

```
改前：控件「是否用另一部手机呼叫」＝不呼叫，四步都不能播放、
      「▶ 开始实验」按钮隐藏、状态栏写「还没呼叫」，
      点「① 罩内还有空气 → ② 逐渐抽气 → ③ 抽空后再呼叫」画面不动；
      只有手动把呼叫改成「用另一部手机呼叫」才有动画
改后：一进就是「用另一部手机呼叫」，播放按钮出现；
      点「③ 抽空再呼叫」罩内空气点 0、抽气机活塞出现；
      点开始实验空气点 6→5→3→2→0、活塞 523→511.8→500.9→489.8→478.6 逐帧动，
      状态栏全程一字不变；手动改「不呼叫」仍是静态对照，换步骤后步骤条把呼叫带回来
```

### 差在哪（实证，不是感觉）

上一节给所有「电流在变化」的组都套了三个通断周期，没有按教材「刚接通只在瞬间变化」与「反复摩擦迅速变化」分档；真空传播课的初始参数 `call='off'` 与教材「用另一部手机呼叫它」写反，而步骤条 `step` 又不主控 `call`，所以第一帧起就是静态死图，`canRun` 把播放按钮收起。

**依据分级**：〔教材规范性·人教版 2024 九全 21.1，强〕刚接通电流从无到有听到一次「喀喀」声、接通后电流稳定、反复摩擦时断时续听到不断的「喀喀」声，得「迅速变化的电流在周围产生电磁波」；真空传播实验要用另一部手机呼叫罩内手机，抽气前后对比铃声与屏幕闪烁；〔本项目工程判断·弱〕三拍节奏、波纹圈数、空气点数、活塞行程全是课堂示意量，教材不给次数与时长。

### 修改清单

| 文件 | 位置 | 改前 → 改后 | 为什么 |
| --- | --- | --- | --- |
| **首次** `_100_engine_block.js` → `mechanics-engine.js` | `i100Frame()` 的 `emWaveGeneration` 分支 | 所有 `changing>0` 组都走 `cyc=3` → `const repeat=R.changing===2`、`cyc=repeat?3:0`，四式按档给值 | 教材三次观察要能分出「一次喀喀」与「不断喀喀」 |
| **首次** `_100_host_block.js` → 分层源码 | `I100_DEF.emWaveVacuum` | 无 `stepCall`、`defaults.call:'off'` → `stepCall:{air:'on',pump:'on',vacuum:'on'}`、`defaults.call:'on'` | 教材「抽空再呼叫」这一步必须真的拨出去 |
| **首次** `_100_host_block.js` | `i100MakeExp()` 返回行 | 只复制 `stepContact` → 另复制 `stepCall:D.stepCall` | 配置表声明，装配器一行接线 |
| **首次** `力学实验台-分层源码.html` | `renderControls()` select 回调 | 只联动接触档 → 另按 `cfg.stepCall[val]` 同步 `state.p.call` 与呼叫下拉框 | 步骤条是主控，宿主不写实验名 |
| **首次** `_wire_104.py`（新建） | 幂等产线 | 无 | 上述接线 + 调 `_wire_103.py` → 同步源块 → 13 份重打包 |
| **审核修正** `_wire_103.py` | 两处幂等锚点 | 整行／整段精确匹配，被 104 接线撑开后 `AssertionError` | 改按语义标志判幂等，插入只锚 `state.p[key]=val;` |
| **审核修正** `_wire_104.py` | 第 1b 步 | 首轮只改联动、没改默认值，诊断 B 仍 `call:off` | 补 `defaults.call='on'`，真人一进就有动画 |
| **审核修正** `_test_physics_info_transmission.cjs` | 3.7 控件用例 | `['emWaveVacuum','call','on']` 等于把默认值再选一次 | 改点 `'off'`，判据跟着产线走 |
| **审核修正** `_test_physics_ch21_steps.cjs` | 1.1 静态正则 | 锁了 103 旧四式写法 | 按 `repeat&&ph<1` 放行并正向断言分档注释 |
| **首次** `_diag_104_diff.cjs`／`_test_physics_ch21_diff.cjs`／`_shots_physics_ch21_diff.cjs` | 新建 | 无 | 逐帧实证、21 判据、13 张截图 |

### 三格验证

① **旧题前后对照**：`_test_physics_info_transmission.cjs` 32、`_test_physics_ch21_anim.cjs` 23、`_test_physics_ch21_chain.cjs` 22、`_test_physics_ch21_steps.cjs` 25 判据全绿；连播五步、章内链、原装置／控件／读数／做中学三步一个不少、无 NaN。② **新题迁移**：21 判据覆盖内核分档、两档画法差异、帧同态、课本读数与状态栏不动、步骤条主控呼叫、真人两课逐帧动画、静态对照反例、13 份交付、0 页面错误；13 张截图 13/13 唯一，人工放大复核「接通」拍、真空课入口与手机端。③ **反例测试**：手动选「不呼叫」仍收起按钮、写「还没呼叫」；「④ 自己写结论」不亮按钮；第一课没有呼叫控件、第二十章深链与不带 `?exp=` 的首课不受联动影响；跑满帧与静止帧 SVG 逐字相同；分层源码仍是 LF。

### 质量评分 9.0 / 10（±0.2）

两处都是 ken哥 截图指出的真实缺口，先用逐帧探针复现再修，改后两档动画在数值与画面上都能分开、真空课一进实验台就能播；帧同态、状态栏／读数不动、静态对照反例、配置化不写实验名、13 份同源五条硬规矩守住；还顺手把「后接线脚本撑开旧锚点」这个产线坑修成语义幂等。扣分：连播仍只在 21.1 第一课，其它三课没有同类分档检查；三拍节奏与空气点数仍是示意量；只有 Chrome 实测，无真人课堂试用。

### 优化点

| 优先级 | 具体改法 | 状态 |
| --- | --- | --- |
| P1 | 把「每步该看的参数」从 `stepContact`／`stepCall` 两张表合并成 `_100_host_block.js` 里统一的 `stepParams`，供 `renderControls()` 与 `_103_chain_block.js` 共用，避免以后每加一课改两处 | 未做 |
| P1 | 把 `_103_chain_block.js` 的连播按各自 `I100_STEPS` 推广到真空传播／发射接收／水流导光三课 | 未做 |
| P2 | 给 `_wire_103.py`／`_wire_104.py` 这类接线脚本补一条「跑完必须复跑诊断脚本」的自检，防止源块改了但没同步到正式内核 | 未做 |

**验收**：`_test_physics_ch21_diff.cjs` **21 PASS / 0 FAIL**；13 张 `shots/e104-*.png` 13/13 唯一、0 页面错误；13 份交付重打包；最终干净统一口径全量回归 REG104_PLACEHOLDER。
**第一百零四节收尾核对（审核修正）**：① 产线两处精确锚点被后续接线撑开，改语义幂等；② 首轮漏改 `defaults.call`，复跑诊断 B 仍是 `call:off`，补第 1b 步；③ 两份旧专项按新默认值／新写法更新；④ 新专项初版 17 PASS / 3 FAIL 全是判据自身写错（波纹涨满 3→4 被写死 `every===4`、`data-em-rig` 笔误、章内链按设计只在深链单课出现），按实测真值改后 21 PASS。
'''

LOG_TEXT = r'''
## 第一百零四节 · ken哥 两张截图「只碰一次跟反复摩擦动画没区别」「没动画」

**改的是哪一侧**：生成侧（内核分档、宿主配置、步骤条主控、13 份打包）＋判据侧（21 判据、13 张截图、两份旧专项按真值更新、全量回归）。

**两个判断都对，且都有逐帧实证**：`_diag_104_diff.cjs` A 部分量到 `tap` 与 `rub` 都给 3 个通断周期（pulse 1/0、clack 1→3、waveCycle 三次重发），差别只剩端点是否移动与「接通／断开」标注；B 部分真人深链量到 `emWaveVacuum` 默认 `call=off`，四步 `canRun=0`、按钮隐藏、状态栏写「还没呼叫」，只有手动设 `on` 才有动画。

**产物变化**：改前「② 只碰一次」和「④ 反复摩擦」动画几乎一样；改后 ② 恒接通、端点钉在 246、波纹 3→4 圈涨满不闪灭、咔声恒 1，④ 才接通拍贴正极／断开拍拉开、火花闪灭、波纹三次重发、咔声 1→2→3。改前真空课一进实验台是静态死图；改后一进就是「用另一部手机呼叫」、播放按钮出现，点开始实验空气点 6→5→3→2→0、抽气机活塞 523→478.6 逐帧动，状态栏一字不变。

**生成侧**：`i100Frame()` 用 `repeat=R.changing===2` 分档、`cyc=repeat?3:0`；`emWaveVacuum` 加 `stepCall:{air:'on',pump:'on',vacuum:'on'}`、`defaults.call='on'`；`i100MakeExp()` 复制 `stepCall`，`renderControls()` 按配置联动呼叫下拉框，宿主不写实验名；`_wire_104.py` 幂等接线并调 `_wire_103.py` → `_sync_100.py` → 13 份重打包。

**审核修正**：`_wire_103.py` 两个精确锚点被 104 接线撑开，改按语义标志判幂等；首轮漏改 `defaults.call`，复跑诊断仍 `call:off`，补第 1b 步；`_test_physics_info_transmission.cjs` 3.7 与 `_test_physics_ch21_steps.cjs` 1.1 按新默认值／新写法更新；新专项初版 3 条 FAIL 全是判据自身笔误（波纹 3→4 写死 `every===4`、`data-em-rig` 锚点、章内链只在深链单课出现），按真值改后 21 PASS。

**三格验证**：① 旧题前后对照（四个相关旧专项 32／23／22／25 判据全绿，连播五步与章内链零退化）；② 新题迁移（21 判据、真人两课逐帧、13 张截图 13/13 唯一与人工放大复核）；③ 反例（手动「不呼叫」仍收起按钮、写结论步不亮按钮、别的课不受联动、跑满帧与静止帧 SVG 逐字相同、分层源码仍 LF）。

**最终回归**：干净统一口径 REG104_PLACEHOLDER。四份文档同步（SKILL／架构规范／讲稿／本日志）。

**未做的遗留**：`stepContact`／`stepCall` 未合并成统一 `stepParams`；连播仍只在 21.1 第一课；`chartFor()` 兜底重力图未修；钢锯条改进实验（让电流变化看得见）未做；只有 Chrome 实测、无真人课堂试用。
'''

for key, path in PATHS.items():
    old = io.open(path, encoding='utf-8').read()
    if '第一百零四节收尾核对' in old:
        print('skip', key); continue
    text = {'SKILL':SKILL_TEXT,'ARCH':ARCH_TEXT,'NOTE':NOTE_TEXT,'LOG':LOG_TEXT}[key].replace(REG_MARK, REG_TEXT)
    with io.open(path,'a',encoding='utf-8',newline='') as f:
        f.write('\n'+text.strip()+'\n')
    print('append', key)
print('DOC 104 DONE')
