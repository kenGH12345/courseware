# LAYOUT-SHIM: SD=scripts, ROOT=project root
import os as _os
SD=_os.path.dirname(_os.path.abspath(__file__))
ROOT=_os.path.dirname(SD)
# -*- coding: utf-8 -*-
"""第一百零六节四份文档同步（追加式，newline='' 保持 LF）。"""
import io, os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PATHS={
 'SKILL':r'C:/Users/kenzheng/.workbuddy/skills/interactive-courseware-builder/SKILL.md',
 'ARCH':r'C:/Users/kenzheng/.workbuddy/skills/interactive-courseware-builder/references/custom-sim-architecture.md',
 'NOTE':os.path.join(ROOT,'courseware','力学实验台-教师讲稿.md'),
 'LOG':os.path.join(ROOT,'.workbuddy','memory','2026-12-10.md'),
}
REG_MARK='REG106_PLACEHOLDER'
REG_TEXT=r'**108 套通过 / 0 套失败**（`/tmp/reg_106_final/`，新增 `_test_physics_ch21_auto.cjs` 后 107→108 套；108 rc 全 0、0 行 `^FAIL`、0 node 异常、4306 条 PASS）'

SKILL_TEXT=r'''
**ken哥 发 21.1 五步步骤条截图说「状态切换完就自动一直播就可以了 不用点开始 也不用停下来 除非真的是一次的」时按第一百零六节**：改的是**生成侧（播放接线与配置）**，判据侧等价迁移六套旧专项、新建专项、截图与回归。① **一节课的具体例子**：《电磁波的海洋》第一课，改前用 `_diag_106_auto.cjs` 真人切到「④ 反复摩擦」后等 4.6 秒，相位恒 1、开关恒闭合、按钮一直写「▶ 开始实验」，画面一点不动；点了以后 3.2 秒跑完就停、按钮变「↻ 再做一次」。改后切到④不用点：相位 0.06→0.19→0.38→0.69→0.07（归零重播）→0.45 一直循环，开关一合一断、火花闪灭、波纹重发；运动条里「开始／停止」按钮整个收起，只剩倍速条与「按教材这一步要一直时断时续：画面自己反复演示，不用点开始，也不会停；随时可以记这一组」。②「除非真的是一次的」按教材分档：② 只碰一次切到就自动播一次、跑完停在静止帧按钮回到「↻ 再做一次」；③ 稳定接通本就是静态对照，不播也不亮按钮；真空传播／发射接收／水流导光三课**保持手动**，因为教材与第一百零二节查到的配套教学设计都要求「先预测，再看结果」，一进就自动演完会吃掉预测环节。③ **差在哪**：`EXPS[k].motion` 只有 `duration/hint/enabled`，动画全靠点按钮 `startLabMotion()`；`labTick` 的 `endless` 分支本就支持 `replayAt` 归零重播，但只给机械能实验用布尔 `true`；`leverRecordGate()` 用 `labMotion.done` 卡「跑完才让记」，一直播就没有 done，会把学生永远卡在记录闸门外。④ **改法**：`_100_host_block.js` 加 `I100_AUTO`（只有 21.1 第一课）与 `I100_LOOP`（只有 `emWaveGeneration` 的 `rub` 步）两张配置表、`i100Auto()`／`i100Loop()`，`i100MakeExp()` 的 `motion` 加 `endless:p=>i100Loop(k,p)` 与 `replayAt`；`labTick` 把 `if(cfg.endless)` 改成可动态判（旧布尔路径一行不退）；`leverRecordGate()` 的 I100 分支让循环态直接放行、一次性态仍要跑完才记；`_106_auto_block.js` 末尾独立 script 监听 `#controls` change 与首次进入自动 `startLabMotion()`、用 `setInterval` 兜底接上断掉的循环、用 CSS `!important` 压住 `updateMotionBar()` 每帧写回的按钮；循环态提示由 `motion.hint` 配置给（别在独立块里定时抢写，会被下一帧覆盖）。⑤ **硬规矩**：不改 `labTick` 的循环体／`paintStep`／`InquiryCore`；配置化声明不写实验名硬编码；课本读数与状态栏全程不动；写文件 `newline=''` 保持 LF。⑥ **判据侧**：`_test_physics_ch21_auto.cjs` **18 PASS / 0 FAIL**（配置表、endless 动态判、记录闸门、独立块零侵入、真人 12 帧自动循环、按钮收起、循环态能记、一次性的播完停、静态对照不播、其它三课手动、连播零退化、两条反例、0 页面错误）；10 张 `shots/e106-*.png` 10/10 唯一、0 页面错误；三格验证含 3 次复跑同一专项排除采样抖动。⑦ **审核修正**：范围先被我做宽到四课，导致真空课静止帧与「先猜」链被吃掉、5 条判据失败，按教材收窄回第一课；`motion.hint` 抢写被 `updateMotionBar()` 覆盖，改由配置给；首版新专项 16 PASS / 2 FAIL 是判据自身把注释里的 `InquiryCore` 当代码、`endless:true` 写死 3 处；六套旧专项按新播放真值等价迁移（不放宽判据）；整页截图把固定顶栏重复拼进页面中间，统一改拍首屏并先回到页首。**最终回归**：干净统一口径 REG106_PLACEHOLDER。

- 21.1 切状态即自动播、反复摩擦一直播（第一百零六节）：`courseware/_100_host_block.js` 的 `I100_AUTO`／`I100_LOOP`／`motion.endless`／`motion.hint`、`courseware/力学实验台-分层源码.html` 的 `labTick` 动态 endless 与 `leverRecordGate()` 放行、`courseware/_106_auto_block.js`（独立自动播块）、`courseware/_wire_106.py`（幂等接线）、`courseware/_test_physics_ch21_auto.cjs`（**18 条判据**）、`courseware/_shots_physics_ch21_auto.cjs`（10 张 `shots/e106-*.png`）、`courseware/_diag_106_auto.cjs`／`_diag_106_walk.cjs`；对应讲稿第一百零六节与架构规范第一百零六节 6 条。
'''

ARCH_TEXT=r'''
## 第一百零六节 · 切状态即自动播：一直播的那一步没有「跑完」，记录闸门要跟着改

1. **先把「不用点开始」和「不用停下来」拆成两件事**：前者是自动起播，后者是循环不停。`_diag_106_auto.cjs` 实测改前切到④后 4.6 秒相位恒 1、按钮写「▶ 开始实验」；点了 3.2 秒跑完就停。新行为：切状态后由独立块自动 `startLabMotion()`；`④ 反复摩擦` 走 `motion.endless/replayAt` 归零重播，相位归零过、`running` 常 true、`done` 常 false。
2. **循环复用已有分支，不新写调度**：`labTick` 的 `if(cfg.endless)` 改成 `typeof cfg.endless==='function'?cfg.endless(state.p,labMotion):cfg.endless`，旧机械能实验的 `endless:true` 布尔路径一字不退。`_100_host_block.js` 给 I100 配 `endless:p=>i100Loop(k,p)`、`replayAt:p=>E.i100MotionDuration(k)`，`i100Loop` 只认 `emWaveGeneration` 的 `rub` 步。独立 script 不改 `labTick` 循环体／`paintStep`／`InquiryCore`。
3. **「一直播」与「跑完才让记」天然冲突**：`leverRecordGate()` 的 I100 分支原来 `if(motionCfg()&&!labMotion.done) return 拦下`，循环态没有 done，学生永远记不了这一组。改成 `if(i100Loop(state.exp,state.p)) return {ok:true}`：循环画面随时是教材现象，随时可记；一次性态仍要等过程自己走完才记，做中学闭环不破。
4. **「除非真的是一次的」要有教材依据，别一刀切**：`I100_AUTO` 只给 21.1 第一课——这一课的「状态切换」就是教材三次观察本身；`I100_LOOP` 只给「反复摩擦」（教材说电流不断变化、收音机不断「咔咔」）。② 只碰一次自动播一次后停在静止帧，③ 稳定接通是静态对照不播。真空传播／发射接收／水流导光**保持手动**，因为教材与第一百零二节查到的配套教学设计要求「先预测，再看结果」；首版把自动播做宽到四课，真空课首屏直接演完抽气，5 条判据失败，按教材收窄才对。
5. **UI 与配置同源**：循环态用 `body.i106-loop #motionBtn{display:none!important}` 压住 `updateMotionBar()` 每帧写回的 `display:''` 与「■ 停止」；倍速条保留。提示文案由 `motion.hint` 配置按 `i100Loop` 返回，**不能**在 `setInterval` 里抢写 `#motionHint`——下一帧就被 `updateMotionBar()` 覆盖，学生看不到。独立块还负责首次进入、控件 change 后自动起播，以及每 240ms 兜底把断掉的循环接回来。
6. **判据等价迁移，不是放宽**：六套相关旧专项按新真值改（去掉隐藏按钮的 `click('#motionBtn')`、把「跑完回静止帧」改成「一直还在跑」、② 波纹 3→4 圈涨满都算、rub 多帧取并集、循环态点记录应放行），并三次复跑 `_test_physics_ch21_steps.cjs` 排除采样抖动；旧的静止帧同态仍由内核帧判据守住。整页截图在有固定顶栏时会把顶栏重复拼进页面中间，统一改拍首屏视口并先 `scrollTo(0,0)`。

**第一百零六节收尾口径**：`_test_physics_ch21_auto.cjs` **18 PASS / 0 FAIL**；10 张 `shots/e106-*.png` 10/10 唯一、0 页面错误；六套相关旧专项 32／23／22／25／21／17 判据全绿；13 份交付重打包；四份文档同步；最终干净统一口径全量回归 REG106_PLACEHOLDER。
**第一百零六节收尾核对（审核修正）**：① 自动播范围先做宽到四课，破坏真空课「先预测」，收窄回 21.1 第一课；② 循环提示被 `updateMotionBar()` 覆盖，改由 `motion.hint` 配置给；③ 新专项初版 16 PASS / 2 FAIL 全是判据自身写错（注释里的 `InquiryCore`、`endless:true` 写死 3 处）；④ `_test_physics_ch21_steps.cjs` 2.3 初版把采样留在⑤写结论步，切回④后三次复跑稳定 25 PASS；⑤ 整页截图固定顶栏重复拼接与页面滚动，改首屏视口 + 回页首。
'''

NOTE_TEXT=r'''
## 第一百零六节 ·「状态切换完就自动一直播，不用点开始，也不用停下来，除非真的是一次的」

**改的是哪一侧**：生成侧（播放接线、循环配置、记录闸门、13 份打包）＋判据侧（新专项、10 张截图、六套旧专项等价迁移、全量回归）。

### 一节课的具体例子（改前产物 vs 改后产物）

九全 21.1《电磁波的海洋》第一课，真人只切「④ 反复摩擦」，不点任何按钮，`_diag_106_auto.cjs` 逐秒量：

```
改前：t=0.2 / 0.6 / 1.2 / 2.2 / 3.4 / 4.6 秒
      相位恒 1，开关恒「闭合」，按钮一直写「▶ 开始实验」，画面一点不动
      点「▶ 开始实验」后：3.2 秒跑完就停，按钮变「↻ 再做一次」

改后：切到④不用点
      相位 0.06 → 0.19 → 0.38 → 0.69 → 0.07（归零重播）→ 0.45，一直循环
      开关一合一断、火花闪灭、波纹一圈圈重发、咔声 1→2→3
      运动条里「开始／停止」按钮整个收起，只剩倍速条，提示写：
      「按教材这一步要一直时断时续：画面自己反复演示，不用点开始，
        也不会停；随时可以记这一组。」
      ② 只碰一次：切到就自动播一次，跑完停在静止帧、按钮回到「↻ 再做一次」
      ③ 稳定接通：静态对照，不播也不亮按钮
```

### 差在哪 / 范围怎么定

`EXPS[k].motion` 只有 `duration/hint/enabled`，动画全靠点按钮起 `startLabMotion()`；`labTick` 本就有 `endless + replayAt` 的归零重播分支，只给机械能实验用布尔 `true`；`leverRecordGate()` 又用 `labMotion.done` 卡「跑完才让记」，一直播就没有 done，学生会被永远卡在记录闸门外。

**范围按教材定，不是按「所有状态」一刀切**：自动播只给 21.1 第一课（这一课的「状态切换」就是教材三次观察本身），一直播只给「反复摩擦」（教材说电流不断变化、收音机不断「咔咔」）。真空传播／发射接收／水流导光**保持手动**——教材与第一百零二节查到的配套教学设计都要求「先预测，再看结果」，一进就自动抽完气、演完链路，预测环节就没了。首版我把自动播做宽到四课，真空课静止帧判据立刻失败 5 条，按教材收窄才对。

**依据分级**：〔教材规范性·人教版 2024 九全 21.1，强〕三次观察顺序＝刚接通一次喀喀、接通后电流稳定、反复摩擦不断喀喀；〔教材配套教学设计·中〕「先预测，再看结果」的 POE 式衔接（第一百零二节查证）；〔本项目工程判断·弱〕循环一轮 3.2 秒、兜底检查 240ms、按钮收起方式都是界面示意，不是教材给的时长。

### 修改清单

| 文件 | 位置 | 改前 → 改后 | 为什么 |
| --- | --- | --- | --- |
| **首次** `_100_host_block.js` → 分层源码 | `I100_DEF` 后、`i100MakeExp()` | 无循环／自动播配置 → 加 `I100_AUTO`（只第一课）、`I100_LOOP`（只 rub）、`i100Auto()`／`i100Loop()`；`motion` 加 `endless`／`replayAt`；`hint` 改按循环态给文案 | 配置化声明，宿主不写实验名硬编码 |
| **首次** `力学实验台-分层源码.html` | `labTick()` | `if(cfg.endless)` 只认布尔 → 可动态判（旧 `endless:true` 路径一行不退） | 复用已验证的归零重播，不新写调度 |
| **首次** 同上 | `leverRecordGate()` I100 分支 | 一律 `!labMotion.done` 就拦 → 循环态直接放行、一次性态仍等过程走完，提示改「过程会自己走完」 | 一直播没有 done，不能把学生卡在记录闸门外 |
| **首次** `_106_auto_block.js`（新建）→ 末尾独立 script | 播放接线 | 必须点按钮 → 监听控件 change 与首次进入自动起播、`setInterval` 兜底接循环、CSS 收起开始／停止按钮 | 不用点开始、也不用停下来 |
| **首次** `_wire_106.py`（新建） | 幂等产线 | 无 | 自检 + 同步 host 源块 + 13 份重打包 |
| **审核修正** 范围 | `I100_AUTO` | 首版四课都自动播，真空课首屏演完抽气、5 条判据失败 | 按「先预测再看结果」收窄回 21.1 第一课 |
| **审核修正** 提示文案 | `motion.hint` | 独立块定时写 `#motionHint`，被 `updateMotionBar()` 下一帧覆盖 | 改由配置给，每帧读到同一句 |
| **审核修正** 六套旧专项 | 判据真值 | 点隐藏按钮超时、断言跑完回静止帧、rub 单帧取闭合拍 | 等价迁移到自动播／循环新真值，不放宽判据 |
| **审核修正** `_shots_physics_ch21_auto.cjs` | 截图方式 | 整页截图把固定顶栏重复拼进页面中间；点记录后页面滚动导致首屏裁切 | 改拍首屏视口、每次先回到页首 |
| **首次** `_diag_106_auto.cjs`／`_diag_106_walk.cjs`／`_test_physics_ch21_auto.cjs`／`_shots_physics_ch21_auto.cjs` | 新建 | 无 | 改前实证、18 判据、10 张截图 |

### 三格验证

① **旧题前后对照**：六套相关旧专项 32／23／22／25／21／17 判据全绿，连播五步、章内链、开关示意、装置控件读数做中学三步一个不少、无 NaN；其它三课的「先猜 → 点开始实验 → 记录」原样保留。② **新题迁移**：18 判据覆盖配置表、endless 动态判、记录闸门、独立块零侵入、真人 12 帧自动循环、按钮收起、循环态能记、一次性的播完停、静态对照不播、其它三课手动、连播零退化、两条反例、0 页面错误；10 张 `e106-*.png` 10/10 唯一，人工放大复核自动播首帧、一次播完静止帧、手机端；`_test_physics_ch21_steps.cjs` 三次复跑均 25 PASS 排除采样抖动。③ **反例测试**：第二十章深链不受自动播影响；③ 稳定接通不亮按钮；循环态状态栏一字不改；课本读数与内核分档一行没动；分层源码仍是 LF。

### 质量评分 9.0 / 10（±0.2）

两句话都落到了真机制上：自动起播、循环不停、按钮收起、记录闸门放行，一次性的与静态对照照教材分档；复用 `endless/replayAt` 而不是另写调度，独立块不碰 `labTick` 循环体／`paintStep`／`InquiryCore`；范围收窄有教材与配套教学设计的依据，不是为过判据而收窄。扣分：循环一轮 3.2 秒与 240ms 兜底是界面示意，教材不给时长；其它三课仍要手动点开始（这是按「先预测」有意保留，但 ken哥 若想要全章自动，需再定哪些环节允许跳过预测）；只有 Chrome 实测、无真人课堂试用。

### 优化点

| 优先级 | 具体改法 | 状态 |
| --- | --- | --- |
| P1 | 若要推广到其它三课：先在 `_102_chain_block.js` 的过渡提问里加一道「先猜」闸（学生答完才允许自动播），再把 `I100_AUTO` 扩到相应课，避免吃掉预测环节 | 未做（要不要全章自动，你定） |
| P1 | 把「一次／反复」判定从 `I100_LOOP` 的 `p.step==='rub'` 换成读内核 `R.changing===2`，让配置与物理分档同源 | 未做 |
| P2 | 给独立块的自动起播补一条「页面隐藏时暂停循环」的可见性判断，省掉后台空转 | 未做 |

**验收**：`_test_physics_ch21_auto.cjs` **18 PASS / 0 FAIL**；10 张 `shots/e106-*.png` 10/10 唯一、0 页面错误；13 份交付重打包；最终干净统一口径全量回归 REG106_PLACEHOLDER。
**第一百零六节收尾核对（审核修正）**：① 自动播范围先做宽到四课，破坏真空课「先预测」，收窄回 21.1 第一课；② 循环提示被 `updateMotionBar()` 覆盖，改由 `motion.hint` 配置给；③ 新专项初版 16 PASS / 2 FAIL 全是判据自身写错；④ `_test_physics_ch21_steps.cjs` 2.3 采样留在⑤写结论步，切回④后三次复跑稳定 25 PASS；⑤ 整页截图拼接与页面滚动，改首屏视口 + 回页首。
'''

LOG_TEXT=r'''
## 第一百零六节 · ken哥「状态切换完就自动一直播，不用点开始，也不用停下来，除非真的是一次的」

**改的是哪一侧**：生成侧（播放接线、循环配置、记录闸门、13 份打包）＋判据侧（18 判据、10 张截图、六套旧专项等价迁移、全量回归）。

**改前实证**：`_diag_106_auto.cjs` 真人切到④反复摩擦后等 4.6 秒，相位恒 1、按钮写「▶ 开始实验」、画面一点不动；点了 3.2 秒跑完就停。改后切到④不用点，相位归零重播一直循环，开关一合一断、火花闪灭、波纹重发，运动条「开始／停止」按钮整个收起，提示写「画面自己反复演示，不用点开始，也不会停；随时可以记这一组」。② 只碰一次自动播一次后停在静止帧，③ 稳定接通静态对照不播。

**范围按教材定**：`I100_AUTO` 只给 21.1 第一课，`I100_LOOP` 只给 `emWaveGeneration` 的 rub 步；真空传播／发射接收／水流导光保持手动，因为教材与第一百零二节配套教学设计要求「先预测，再看结果」。首版做宽到四课，真空课首屏演完抽气、5 条判据失败，按教材收窄。

**生成侧**：`_100_host_block.js` 加循环／自动播两张配置表，`motion` 加 `endless`／`replayAt` 与按循环态给的 `hint`；`labTick` 的 `if(cfg.endless)` 改成可动态判（旧布尔路径不退）；`leverRecordGate()` 循环态直接放行、一次性态仍等过程走完；`_106_auto_block.js` 末尾独立 script 自动起播 + 兜底接循环 + CSS 收起按钮，不改 `labTick` 循环体／`paintStep`／`InquiryCore`。

**审核修正**：循环提示被 `updateMotionBar()` 每帧覆盖，改由 `motion.hint` 配置给；新专项初版 16 PASS / 2 FAIL 全是判据自身写错（注释里的 `InquiryCore`、`endless:true` 写死 3 处）；`_test_physics_ch21_steps.cjs` 2.3 采样留在⑤写结论步，切回④后三次复跑稳定 25 PASS；整页截图固定顶栏重复拼接、点记录后页面滚动，改首屏视口 + 回页首。

**三格验证**：① 六套相关旧专项 32／23／22／25／21／17 判据全绿，其它三课手动链保留；② 18 判据、真人 12 帧自动循环、循环态能记、10 张截图 10/10 唯一与人工放大复核；③ 反例（第二十章不受影响、静态对照不亮按钮、状态栏与课本读数不动、分层源码仍 LF）。

**最终回归**：干净统一口径 REG106_PLACEHOLDER。四份文档同步（SKILL／架构规范／讲稿／本日志）。

**未做的遗留**：其它三课若要自动播需先加「先猜」闸；`I100_LOOP` 判定尚未改成读内核 `R.changing===2`；钢锯条＋小灯泡＋电流表改进实验未做；只有 Chrome 实测、无真人课堂试用。
'''

for key,path in PATHS.items():
    old=io.open(path,encoding='utf-8').read()
    if '第一百零六节收尾核对' in old or ('第一百零六节' in old and key=='LOG'):
        print('skip',key);continue
    text={'SKILL':SKILL_TEXT,'ARCH':ARCH_TEXT,'NOTE':NOTE_TEXT,'LOG':LOG_TEXT}[key].replace(REG_MARK,REG_TEXT)
    with io.open(path,'a',encoding='utf-8',newline='') as f:
        f.write('\n'+text.strip()+'\n')
    print('append',key)
print('DOC 106 DONE')
