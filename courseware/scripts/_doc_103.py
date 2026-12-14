# LAYOUT-SHIM: SD=scripts, ROOT=project root
import os as _os
SD=_os.path.dirname(_os.path.abspath(__file__))
ROOT=_os.path.dirname(SD)
# -*- coding: utf-8 -*-
"""第一百零三节四份文档同步（追加式，newline='' 保持 LF）。"""
import io, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PATHS = {
 'SKILL': r'C:/Users/kenzheng/.workbuddy/skills/interactive-courseware-builder/SKILL.md',
 'ARCH': r'C:/Users/kenzheng/.workbuddy/skills/interactive-courseware-builder/references/custom-sim-architecture.md',
 'NOTE': os.path.join(ROOT,'courseware','力学实验台-教师讲稿.md'),
 'LOG': os.path.join(ROOT,'.workbuddy','memory','2026-12-10.md'),
}
MARK = '第一百零三节'

SKILL_TEXT = r'''
**ken哥 发截图（红框圈住 21.1 五步教材步骤条、当前高亮「④ 反复摩擦」）说「这些步骤都没动画 演示看不懂 是不是」时按第一百零三节**：改的是**生成侧（产线）**为主，判据侧新建专项、截图、反例与回归；判断是对的，而且比「没动画」更糟——**激起电磁波的波纹一张都没画出来**。① **一节课的具体例子**：改前用 `_diag_103_steps.cjs` 在真人 `webdriver=false` 下逐格量，点「② 只碰一次」「③ 稳定接通」「④ 反复摩擦」「⑤ 写结论」，默认接触档下画面一律是「火花半径 10／导线间隙恒 246／声响弧线恒 1／波纹 0 张／状态栏一字不变」，连「▸ 连播」按钮都没有；点「▶ 开始实验」3.2 秒里只有火花从 4.7 单调涨到 10、导线端点在 236~248 小幅抖，看不出「时断时续」。改后点「② 只碰一次」自动带出「碰一下」：一次「咔」声 + 4 圈蓝色波纹（18/44/70/96）+ 一次火花；点「③ 稳定接通」自动带出「按住不动」：没有火花、没有波纹、没有声音，「开始实验」按钮也收起（教材这一组本来就没过程动画）；点「④ 反复摩擦」自动带出「反复摩擦」：接通那一拍导线端点贴到正极、火花闪、波纹一圈圈从 0 涨到 96、写「接通」，断开那一拍端点拉到 236 左右、火花与波纹消失、写「断开」，收音机旁声响弧线按「咔」的节拍 1→2→3 递增。顶部多一颗「▶ 连播五步」，按 ①调收音机→②只碰一次→③稳定接通→④反复摩擦→⑤写结论 每 1.8 秒推进，步骤条／下拉框／状态栏／读数同源，中途「■ 停止连播」。② **差在哪**：`i100Frame()` 这一课的 `anim` 只有单调增的 `front/wave/spark`；`i100GenerationRigPaint()` 把 `R.changing`（1／2）当成 `i100Wave()` 的半径上限传进去，`r=Math.min(cap,(18+i*26)*...)` 全被夹到 2 像素以内、`if(r<6)continue` 四圈全跳过；声响弧线读静态 `R.soundLevel`；步骤条 `step` 与接触档 `contact` 是两套独立参数，点第③步不会自动切到「按住不动」，所以教材三次观察变成三张一样的图。③ **依据**：〔教材规范性·人教版 2024 九全 21.1「问题」栏，强〕三次观察顺序＝刚接通电流从无到有 → 接通后电流稳定 → 反复摩擦时断时续，只有最后一种能听到连续「咔咔」声，得「迅速变化的电流在周围产生电磁波」；〔第九十五节本项目连播做法·弱〕每阶段 1.8 秒为课堂示意时长，不是教材给的时长；〔本项目工程判断·弱〕一秒里三次通断的节奏、波纹圈数、端点行程、声响弧线条数全是课堂示意量。④ **改法**：`_100_engine_block.js` 给 `i100Frame()` 加 `anim.rub`（线性往复，不用 `Math.sin` 避免被旧判据「内核不许塞高中公式」静态检查误伤）、`anim.pulse`（通断拍）、`anim.clack`（咔声节拍）、`anim.waveCycle`（波纹重发），`ph=1` 静止帧回到 `rub=0/pulse=1/clack=本档声响次数/waveCycle=1`；`R.canRun` 收成 `R.ready&&step!=='judge'&&R.changing>0`，杜绝「按钮亮着却空转」；`_100_elements_block.js` 的画法改读过程量、波纹 `cap` 改 96、导线端点画成会动的圆并给 `data-i103-tip-x` 等锚点；`_100_host_block.js` 给 `emWaveGeneration` 加 `stepContact:{once:'tap',steady:'hold',rub:'rub'}`、`i100MakeExp()` 复制它，`renderControls()` 的 select 回调按配置联动（宿主不写实验名）；`_103_chain_block.js` 独立 script 块接「连播五步」，复用宿主原有 `recalc()`／`startLabMotion()`，不改 `labTick`／`paintStep`／`InquiryCore`；`_wire_103.py` 幂等接线并调 `_sync_100.py` + 13 份重打包。⑤ **硬规矩**：过程量只给画法用，课本读数／状态栏／记录行仍读静态 `R`；跑满帧与静止帧 SVG 逐字相同；元件层不许调用内核函数（第一百零一节教训）；写文件一律 `newline=''`，不许把分层源码 LF 改成 CRLF（第一百零二节回归审核修正）；放大复核抓到「接通／断开」压住「导线另一端」标签与波纹，移到 (160,286) 并反补静态判据。⑥ **判据侧**：`_test_physics_ch21_steps.cjs` **25 PASS / 0 FAIL**（帧四量、同态、波纹 cap、逐帧往复、canRun 两组、配置化联动、独立块零侵入、真人点五步、逐帧动画、连播顺序与停止、四条反例、13 份交付、0 页面错误）；12 张 `shots/e103-*.png` 12/12 唯一、0 页面错误；三个诊断脚本 `_diag_103_steps.cjs`／`_diag_103_play.cjs`／`_diag_103_err.cjs` 实证。⑦ **审核修正**：新画法变量 `rub` 与原布尔 `rub` 重名致 `Identifier 'rub' has already been declared`、整个元件层挂掉，改名 `rubMotion`；`Math.sin` 误伤第一百节 1.2 判据改三角波；新专项两条判据时机写错（9 帧 340ms 采完动画还没跑满、连播 9 秒已结束还点「停止」），按真值改后 25 PASS；标注压字放大复核反补 1.5b。**最终回归**：干净统一口径 **105 套通过 / 0 套失败**（`/tmp/reg_103_final/`，新增 `_test_physics_ch21_steps.cjs` 后 104→105 套）。

- 21.1 五步教材步骤条的动画与连播（第一百零三节）：`courseware/_103_chain_block.js`（配置化连播）、`courseware/_wire_103.py`（幂等接线）、`courseware/_100_engine_block.js` 的 `anim.rub|pulse|clack|waveCycle` 与 `R.canRun`、`courseware/_100_elements_block.js` 的 `i100GenerationRigPaint()`、`courseware/_100_host_block.js` 的 `stepContact`、`courseware/_test_physics_ch21_steps.cjs`（**25 条判据**）、`courseware/_shots_physics_ch21_steps.cjs`（12 张 `shots/e103-*.png`）、`courseware/_diag_103_steps.cjs`／`_diag_103_play.cjs`／`_diag_103_err.cjs`；对应讲稿第一百零三节与架构规范第一百零三节 7 条。
'''

ARCH_TEXT = r'''
## 第一百零三节 · 步骤条没动画：过程量要演出教材节奏，步骤条必须是主控

1. **先量「哪些量根本没出来」，别只补一个连播按钮**：`_diag_103_steps.cjs` 逐格量到五步在默认接触档下火花恒 10、间隙恒 246、声响弧线恒 1、波纹 0 张、状态栏一字不变；点「开始实验」也只有火花单调变大。根因是 `i100Wave(248,248,f.anim.wave,R.changing,'#2563eb')` 把 `R.changing`（1／2）当成半径上限，`r<6` 把四圈全跳过。**图形压文字的判据量不到「图形根本没画」**，这类缺口只能靠逐帧数值探针抓。
2. **教材的关键不是「有个动画」，是「时断时续」这个节奏**：`i100Frame()` 给 `emWaveGeneration` 加 `anim.rub`（线性往复三角波）、`anim.pulse`（通断拍）、`anim.clack`（咔声节拍）、`anim.waveCycle`（波纹一圈圈重发）；画法让导线端点在正极上一来一回、火花只在接通拍闪、波纹只在接通拍发、声响弧线按节拍 1→2→3 递增。`ph=1` 时 `rub=0/pulse=1/clack=本档声响次数/waveCycle=1`，跑满帧与静止帧 SVG 逐字相同，状态栏与 `readout` 全程不动。
3. **步骤条是主控，接触档只是该步的装置状态**：原来 `step` 与 `contact` 两套独立参数，点「③ 稳定接通」仍停在「碰一下」，教材三次观察变成三张一样的图。`_100_host_block.js` 给这一课声明 `stepContact:{once:'tap',steady:'hold',rub:'rub'}`，`i100MakeExp()` 复制进 EXPS，`renderControls()` 的 select 回调按 `cfg.stepContact` 联动并同步下拉框；宿主一行不写实验名。
4. **没有过程动画的那一步不许亮按钮**：`R.canRun` 收成 `R.ready&&q.step!=='judge'&&R.changing>0`。教材「接通后电流稳定、没有声音」本来就是静态对照，亮着「▶ 开始实验」却只让相位空转是第一百节就立过的硬规矩；顺带让「跑完才让记」闸门对这一组走静态直接放行。
5. **连播做成独立 script，不碰公共逐帧调度**：`_103_chain_block.js` 按 `I100_STEPS.emWaveGeneration` 顺序，每 1.8 秒把 `state.p.step` 与对应 `contact` 一起设好、同步两个 select、调 `recalc()`，这一步有 `motionCfg().enabled` 才调 `startLabMotion()`；参数／控件／步骤条／状态栏／读数全靠宿主原有链路同源推进。`labTick`／`paintStep`／`InquiryCore`／打包脚本清单都不改，换实验自动停定时器。
6. **元件层与产线的两条老坑**：新过程量变量 `rub` 与画法里原有的布尔 `rub` 重名，直接 `Identifier 'rub' has already been declared` 让整个元件层挂掉；`Math.sin` 会命中第一百节 1.2「内核不许塞高中公式」的静态检查，改用线性三角波更贴「来回刮」。写文件一律 `newline=''`，保持分层源码 LF（第一百零二节回归审核修正）。
7. **放大复核仍要人看**：接通拍的「接通／断开」原写在 (300,270)，压住「导线另一端」标签与波纹右半圆；移到导线水平段下方空白 (160,286) 并反补静态判据 1.5b。自动判据与人工放大是两格，不能互相替代。

**第一百零三节收尾口径**：`_test_physics_ch21_steps.cjs` **25 PASS / 0 FAIL**；12 张 `shots/e103-*.png` 12/12 唯一、0 页面错误；三个诊断脚本实证；13 份交付重打包；四份文档同步；最终干净统一口径全量回归 **105 套通过 / 0 套失败**（`/tmp/reg_103_final/`）。
**第一百零三节收尾核对（审核修正）**：① 变量重名致元件层整体报错，改 `rubMotion`；② `Math.sin` 误伤旧判据，改三角波；③ 新专项初版 22 PASS / 2 FAIL 是判据时机（9 帧 340ms 后动画还差半秒跑满；连播 9 秒已结束还点「停止」），按真值改后 25 PASS；④ 12 张截图一度 12/11 唯一，两张都拍了 rub 静止帧，改拍「① 调收音机」，重拍 12/12；⑤ 放大复核修标注位置并反补判据。
'''

NOTE_TEXT = r'''
## 第一百零三节 ·「这些步骤都没动画 演示看不懂 是不是」：判断对了，而且波纹一张都没画

**改的是哪一侧**：生成侧（内核过程量、元件画法、步骤条主控、连播块、13 份打包）＋判据侧（新专项、截图、反例、回归）。

### 一节课的具体例子（改前产物 vs 改后产物）

`_diag_103_steps.cjs` 在真人 `webdriver=false` 下逐格量 21.1 五步教材步骤条。改前点「② 只碰一次」「③ 稳定接通」「④ 反复摩擦」「⑤ 写结论」，默认接触档下画面一律是：

```
火花半径 10 ／ 导线间隙恒 246 ／ 声响弧线恒 1 ／ 波纹 0 张 ／ 状态栏一字不变
点「▶ 开始实验」3.2 秒：火花 4.7→10 单调涨，导线端点 236~248 小幅抖
```

截图里红框圈着五步、高亮「④ 反复摩擦」，学生看到的却是一张静态死图；也没有任何「连播」按钮。改后同样五步：

```
② 只碰一次 → 自动「碰一下」：一次「咔」声 + 4 圈蓝色波纹（18/44/70/96）+ 一次火花
③ 稳定接通 → 自动「按住不动」：无火花／无波纹／无声音，「开始实验」按钮收起
④ 反复摩擦 → 自动「反复摩擦」：接通拍端点贴正极、火花闪、波纹 0→96、写「接通」；
             断开拍端点拉到 236、火花波纹消失、写「断开」；声响弧线 1→2→3
顶部「▶ 连播五步」按教材顺序每 1.8 秒推进，中途可「■ 停止连播」
```

### 差在哪（实证，不是感觉）

`i100Frame()` 这一课的 `anim` 只有单调增的 `front/wave/spark`；`i100GenerationRigPaint()` 把 `R.changing`（1／2）当成 `i100Wave()` 的半径上限传进去，`r=Math.min(cap,(18+i*26)*...)` 全被夹到 2 像素以内、`if(r<6)continue` 四圈全跳过；声响弧线读静态 `R.soundLevel`；`step` 与 `contact` 是两套独立参数，点第③步不会自动切到「按住不动」。所以教材三次观察变成三张一样的图，且「激起电磁波」这个最该看见的东西根本没画。

**依据分级**：〔教材规范性·人教版 2024 九全 21.1「问题」栏，强〕三次观察顺序＝刚接通电流从无到有 → 接通后电流稳定 → 反复摩擦时断时续，只有最后一种能听到连续「咔咔」声；〔第九十五节本项目连播做法·弱〕每阶段 1.8 秒为课堂示意时长，不是教材给的时长；〔本项目工程判断·弱〕三次通断节奏、波纹圈数、端点行程、声响弧线条数全是课堂示意量。

### 修改清单

| 文件 | 位置 | 改前 → 改后 | 为什么 |
| --- | --- | --- | --- |
| `_100_engine_block.js` → `mechanics-engine.js` | `i100Frame()` 的 `F.anim` 后 | 只有单调增的 `front/wave/spark` → 加 `anim.rub`（线性往复）、`pulse`（通断拍）、`clack`（咔声节拍）、`waveCycle`（波纹重发） | 教材的关键是「时断时续」这个节奏；`ph=1` 回静态值保证跑满帧同态 |
| 同上 | `i100Physics()` 的 `canRun` | `R.ready&&step!=='judge'` → 再加 `R.changing>0` | 「接通后电流稳定」没有过程动画，不许亮着按钮空转 |
| `_100_elements_block.js` → `mechanics-elements.js` | `i100GenerationRigPaint()` | 波纹 `cap` 误传 `R.changing`（半径被夹到 2 像素、四圈全跳过）；声响读静态 `R.soundLevel`；导线间隙只是小幅抖 | `cap=96`、波纹读 `waveCycle`、火花只在 `pulse` 拍闪、端点随 `rub` 往复、声响读 `clack`；加 `data-i103-*` 锚点 |
| `_100_host_block.js`／`力学实验台-分层源码.html` | `I100_DEF.emWaveGeneration` 与 `renderControls()` | 步骤条与接触档两套独立参数 | 加 `stepContact` 配置，宿主按配置联动下拉框，不写实验名 |
| `_103_chain_block.js`（新建）→ 分层源码末尾独立 script | 运动条 | 没有连播入口 | 「▶ 连播五步」按教材顺序推进，复用 `recalc()`／`startLabMotion()`，不改 `labTick`／`paintStep`／`InquiryCore` |
| `_wire_103.py`（新建） | 幂等产线 | 无 | 接线 + 调 `_sync_100.py` + 13 份重打包，写文件一律 `newline=''` |
| `_test_physics_ch21_steps.cjs`／`_shots_physics_ch21_steps.cjs`／三个 `_diag_103_*.cjs` | 新建 | 无 | 25 判据、12 张截图、逐格实证 |
| **审核修正** | `_100_elements_block.js` 新变量名 | `rub` 与原布尔 `rub` 重名 → `Identifier 'rub' has already been declared`、元件层整体挂掉 | 改 `rubMotion`；靠 `pageerror` 诊断抓到 |
| **审核修正** | `_100_engine_block.js` 往复量 | `Math.sin` 命中第一百节 1.2「内核不许塞高中公式」静态检查 | 改线性三角波，更像「来回刮」 |
| **审核修正** | `_100_elements_block.js` 的「接通／断开」标注 | 写在 (300,270)，压住「导线另一端」标签与波纹右半圆 | 移到 (160,286) 空白并反补判据 1.5b |

### 三格验证

① **旧题前后对照**：`_test_physics_info_transmission.cjs` 32 判据、`_test_physics_ch21_anim.cjs` 23 判据、`_test_physics_ch21_chain.cjs` 22 判据全绿；原装置／控件／读数／做中学三步／第一百零二节章内链一个不少、无 NaN；其它三课不显示连播、不受步骤条联动影响。② **新题迁移**：25 判据覆盖帧四量、同态、波纹 cap、逐帧往复、真人点五步、逐帧动画、连播顺序与停止、四条反例、13 份交付、0 页面错误；12 张截图 12/12 唯一，人工放大复核接通／断开拍、连播中、手机端。③ **反例测试**：③ 稳定接通不亮「开始实验」；第一／第五步没有动画按钮；第二课、第二十章深链、不带 `?exp=` 的首课都不空转；跑满帧与静止帧 SVG 逐字相同、状态栏与读数全程不动；分层源码仍是 LF。

### 质量评分 9.1 / 10（±0.2）

从「五步静态死图 + 波纹根本没画」变成「按教材三次观察一步一现象 + 连播五步」，且守住了帧同态、课本读数与状态栏不被动画改、静态步骤不空转、元件层不调内核函数、产线不写 CRLF 五条硬规矩；`pageerror` 先量到变量重名再修，放大复核又抓到标注压字并反补判据。扣分：连播只做在 21.1 第一课，其它三课还没有；一秒三次通断的节奏与波纹圈数是示意量（教材不给次数／时长）；只有 Chrome 实测，无真人课堂试用。

### 优化点

| 优先级 | 具体改法 | 状态 |
| --- | --- | --- |
| P1 | 把 `_103_chain_block.js` 的连播按各自 `I100_STEPS` 推广到真空传播／发射接收／水流导光三课（`CONTACT` 换成各课该步的控件映射） | 未做 |
| P1 | 修 `chartFor()` 的 `return M[kind]||M.gravity;` 与 `InquiryCore.setChart()` 的 `Object.assign` 不清空 | 未做 |
| P2 | 补钢锯条＋胶带＋小灯泡＋电流表的「电流可见证据」，让「电流迅速变化」不只有火花／波纹示意（第一百零二节查到的最高价值缺口） | 未做 |

**验收**：`_test_physics_ch21_steps.cjs` **25 PASS / 0 FAIL**；12 张 `shots/e103-*.png` 12/12 唯一、0 页面错误；13 份交付重打包；最终干净统一口径全量回归 **105 套通过 / 0 套失败**（`/tmp/reg_103_final/`，新增 `_test_physics_ch21_steps.cjs` 后 104→105 套）。
**第一百零三节收尾核对（审核修正）**：① 变量重名致元件层整体报错，改 `rubMotion`；② `Math.sin` 误伤旧判据，改三角波；③ 新专项初版 22 PASS / 2 FAIL 是判据时机写错（9 帧 340ms 采完动画还差半秒跑满；连播 9 秒已结束还点「停止」），按真值改后 25 PASS；④ 12 张截图一度 12 张只有 11 个 md5（两张都拍 rub 静止帧），改拍「① 调收音机」后 12/12；⑤ 放大复核修标注位置并反补 1.5b。
'''

LOG_TEXT = r'''
## 第一百零三节 · ken哥 截图「这些步骤都没动画 演示看不懂 是不是」

**改的是哪一侧**：生成侧（内核过程量、元件画法、步骤条主控、连播块、13 份打包）＋判据侧（25 判据、12 张截图、反例、全量回归）。

**判断是对的，而且比「没动画」更糟**：`_diag_103_steps.cjs` 逐格量到五步在默认接触档下火花恒 10、导线间隙恒 246、声响弧线恒 1、波纹 0 张、状态栏一字不变；点「开始实验」3.2 秒只有火花 4.7→10 单调涨、端点 236~248 小幅抖；没有连播按钮。根因是 `i100GenerationRigPaint()` 把 `R.changing`（1／2）当 `i100Wave()` 半径上限，`r<6` 把四圈波纹全跳过 ⇒「激起电磁波」根本没画出来；且 `step` 与 `contact` 两套独立参数，点第③步仍停在「碰一下」。

**产物变化**：改前「④ 反复摩擦」高亮但画面是静态死图；改后 ② 一次「咔」声 + 4 圈波纹，③ 按住不动无火花无波纹无声音且「开始实验」收起，④ 接通拍端点贴正极、火花闪、波纹 0→96、写「接通」，断开拍端点拉到 236、火花波纹消失、写「断开」，声响弧线 1→2→3；顶部「▶ 连播五步」按教材顺序每 1.8 秒推进，中途可停。

**生成侧**：`i100Frame()` 加 `anim.rub|pulse|clack|waveCycle`（`ph=1` 回静态值）；`R.canRun` 加 `R.changing>0`；画法波纹 `cap=96`、火花按通断拍、端点随 `rub` 往复、声响按 `clack`；`stepContact:{once:'tap',steady:'hold',rub:'rub'}` 由配置声明、`renderControls()` 按配置联动；`_103_chain_block.js` 独立 script 复用 `recalc()`／`startLabMotion()` 做连播，不改 `labTick`／`paintStep`／`InquiryCore`。

**审核修正**：新画法变量 `rub` 与原布尔 `rub` 重名致 `Identifier 'rub' has already been declared`、元件层整体挂掉，改 `rubMotion`；`Math.sin` 误伤第一百节 1.2 静态检查，改线性三角波；新专项两条判据时机按真值改；「接通／断开」标注从 (300,270) 移到 (160,286) 避让标签与波纹，反补 1.5b；截图去掉重复静止帧改拍 ① 调收音机后 12/12 唯一。

**三格验证**：① 旧题前后对照（三个相关旧专项 32／23／22 判据全绿、原装置与章内链零退化、其它三课不受联动影响）；② 新题迁移（25 判据、真人点五步、逐帧动画、连播顺序与停止、12 张截图放大复核、手机端）；③ 反例（静态步骤不亮按钮、别的课不显示连播、跑满帧与静止帧 SVG 逐字相同、状态栏与读数不动、分层源码仍 LF）。

**最终回归**：干净统一口径 **105 套通过 / 0 套失败**（`/tmp/reg_103_final/`，新增 `_test_physics_ch21_steps.cjs` 后 104→105 套）。四份文档同步（SKILL／架构规范／讲稿／本日志）。

**未做的遗留**：连播只在 21.1 第一课，其它三课还没有；`chartFor()` 兜底重力图未修；钢锯条改进实验（让电流变化看得见）未做；只有 Chrome 实测、无真人课堂试用。
'''

for key, path in PATHS.items():
    old = io.open(path, encoding='utf-8').read()
    if MARK in old and '第一百零三节收尾核对' in old:
        print('skip', key); continue
    text = {'SKILL':SKILL_TEXT,'ARCH':ARCH_TEXT,'NOTE':NOTE_TEXT,'LOG':LOG_TEXT}[key]
    with io.open(path,'a',encoding='utf-8',newline='') as f:
        f.write('\n'+text.strip()+'\n')
    print('append', key)
print('DOC 103 DONE')
