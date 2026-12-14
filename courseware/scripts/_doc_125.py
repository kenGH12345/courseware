# LAYOUT-SHIM: SD=scripts, ROOT=project root
import os as _os
SD=_os.path.dirname(_os.path.abspath(__file__))
ROOT=_os.path.dirname(SD)
# -*- coding: utf-8 -*-
"""第一百二十五节四份文档同步（追加式、幂等；回归真值读指定目录，不手填）。
ken哥 原话：「@"C:/Users/kenzheng/Downloads/电学四项演示实验.html" 参考并优化对应的四个实验 交互 功能 体验 都要参考」。"""
import io, os, glob, sys, re
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REG_NAME='reg_125_final4'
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
    REG_TEXT=('**%d 套通过 / %d 套失败**（`/tmp/%s/`，新增 `_test_physics_ch18_power125.cjs` 45 条后共 %d 套；'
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
EXAMPLE=r'''**一节课的具体例子（改前产物长什么样 vs 改后产物长什么样）**：打开九全 18.1《电能 电功》里那张「谁的铝盘转得快？」卡。改前：目录里是灰卡「还没做」，点开只有一段说明文字；把 `?exp=meterDiscCompare` 贴进电路课件，网址被当成无效参数，回退到第十五章《电荷间的相互作用》，画面写「用丝绸摩擦过的玻璃棒靠近另一根被吊起的玻璃棒，会怎样？」，跟电能表一点关系都没有。改后：点这张卡直接落「课本实验」页，画面是**机械式电能表＋铝盘红色标记＋24 W 节能灯＋500 W 电吹风＋可点的开关**，右上角徽标写「24 W 节能灯 · 未通电 · 先预测再观察」，读数卡写「本次计时 0.0 s／铝盘转数 0.00 r／消耗电能 0 J／转速 0.0 r/min」，四步教材步骤条「① 观察电能表与铝盘 → ② 只接 24 W 节能灯通电 → ③ 换 500 W 电吹风通电 → ④ 相同时间比转数，自己写结论」。点画面里的电吹风换负载、点画面底部的开关通电，铝盘红标记真的转、计时/转数/电能一起长；也可以点工具条「▶ 自动对照：各通电 30 s」，两组各 30 s 跑完自动记进做中学记录表，下面「30 s 对照记录」柱长成节能灯 4.8 r / 电吹风 100 r，第 ③ 步写结论的闸门随之放行。**控件区 0 个下拉**——换用电器、换电压档、通断开关全在画面上点，不另做一套 UI。'''

SKILL_TEXT=EXAMPLE+r'''

**ken哥 说「参考并优化对应的四个实验，交互 功能 体验 都要参考」时按第一百二十五节落地**：改的是**生成侧（电路课件 MVC 链新增四课：内核帧／元件注册／宿主配置／末尾独立交互块／目录归位）＋判据侧（专项 45 条、20 份旧判据等价迁移、18 张截图、18 张放大、全量回归与四份文档）**。① **先查教材再借作品**：〔教材规范性·强〕人教版 2024 九全 18.2 两个演示（24 W 节能灯与 500 W 电吹风比电能表铝盘转得快；「36 V 25 W」灯泡接 24／36／40 V）与 18.4 焦耳定律演示器甲图（5 Ω 与 10 Ω 串联）、乙图（容器外并 5 Ω 分流使 I₁=2I₂）；〔用户提供的外部作品源码·中〕《电学四项演示实验.html》的四个 canvas 实验页、`switchExperiment`、记录表、`teacherDrawer` 与 footer 模型边界；〔本项目工程判断·弱〕表常数 1200 r/(kW·h)、非线性 I–U 指数 0.65、等效热容 12 J/℃、Δh 换算 18 J/格、忽略散热、时钟倍率全是课堂示意量。**只借交互／功能／体验，不照搬**它的四个 canvas 页签、温度计＋单容器自创装置、12 W/800 W 与 2.5 V/0.30 A 数值、220 V 理想模型表述；装置与数值按教材。② **能直接在画面里操作的，不做第二套 UI**：`TB125_CTLS=Object.freeze([])`，四课控件区 0 个下拉；所有可点实物统一 `data-e125-hit`，在 `#tbBoard` 捕获阶段委托（点用电器、点 24/36/40 V 档、点开关、点电流档、回车断合电路），步骤条联动不撤下拉也能带出条件。③ **参考作品那套课堂体验真落地**：画面内点实物换条件、自动对照各通电 30 s／各加热 60 s、1×/5×/10× 演示时钟加速、先预测、状态徽标、LIVE 读数、对照柱、到时自动走公共做中学 `InquiryCore.recordReading()` 记录、换组恢复相同初温、教师讲解式提示、模型边界自述；自动对照、加速、复位放 `#tbMotion` 工具条，不新增控件区；对照柱 `syncBars()` 只读 `state.records` 的真记录，不另存假数据。④ **MVC 与组件化**：`circuit-engine.js` 四份一帧同源纯函数（`meterDiscFrame`／`bulbVoltageFrame`／`jouleHeatRFrame`／`jouleHeatIFrame`），`circuit-elements.js` 四行一行注册 `E125_RIGS`，`_94_host_block.js` 四行 `EXPS125` 配置＋四道结论闸门＋四条猜想，末尾独立块只写 `TB94.p` 再调 `TB94.renderFrame()`；课件仍只有 `inquiry-core.js` 一个外链，124 节去掉的顶部页签没有被接线链带回来。⑤ **判据侧等价迁移不放宽尺子**：新增 `_test_physics_ch18_power125.cjs` **45 PASS / 0 FAIL**；20 份旧判据里的目录数量口径按实测改（已做 102→106、待补 23→19、电路组 21→25、课本实验页 12→16 张卡、深链遍历 84→106 条），比较符一律不变；两份深链判据不再抄 12 个课本实验键名单，改成从课件 `window.__TB94__.exps()` 读。历史证据句「第 99–102 个已做实验」保持原样（那是第一百节那四课的编号，不是目录总数）。⑥ **审核修正（放大复核前自查抓到）**：灯泡那课画面式子原先写「P = UI = 24 × 0.534 = 12.81 W」，用四舍五入后的 I 去乘却贴未四舍五入的 P，学生一算得 12.82，与读数/状态栏对不上；改成只给同一份帧的 P（24 V 档「P = UI = 12.81 W（示意量；U = 24 V，I ≈ 0.534 A）」），并补 4.6-b 三档逐格判据。放大复核又抓到四课底部「课堂提示」压住「模型边界」约 6233 px²、开关标签与操作提示三处相压，改成底部分区＋去掉重复状态字，补 4.13 用 `getBBox()` 逐对扫描四课 0 相压。⑦ 收尾：18 张 `shots/e125-*.png` 18/18 唯一、0 页面错误；18 张 2 倍放大；**最终回归**：REG125_PLACEHOLDER。

- 第十八章四条电学演示（第一百二十五节）：新增 `_125_engine_block.js`／`_125_elements_block.js`／`_125_host_block.js`／`_125_lab_block.js`／`_wire_125.py`／`_mig_125_tests.py`／`_test_physics_ch18_power125.cjs`／`_shots_physics_ch18_power125.cjs`／`_zoom_125.cjs`／`_doc_125.py` 与 7 份 `_diag_125_*.cjs`；改 `circuit-engine.js`、`circuit-elements.js`、`_94_host_block.js`、`串并联电路-实验台.html`、`初中物理实验室.html`（E 表四课、18.1／18.2／18.4 归位、徽标 106、页脚 125 证据分级），并把 124 守卫写进 `_wire_94_host.py`。
'''

ARCH_TEXT=r'''## 第一百二十五节 · 四条电学演示按参考作品的交互／功能／体验落地

1. **先定改的是哪一侧**：内核帧／元件注册／宿主配置／末尾交互块／目录 E 表与页脚是**生成侧**；专项 45 条、20 份旧判据等价迁移、18 张截图、18 张放大、全量回归是**判据侧**。123 节归位的四颗按钮、124 节去掉的顶部页签、右栏只做中学三步、公共 `InquiryCore` 一字未动。
2. **教材依据与「不照搬」边界**：四条演示分别是 18.2 电能表铝盘对照（目录卡挂 18.1）、18.2 不同电压发光、18.4 甲图 5 Ω 与 10 Ω 串联、18.4 乙图外并 5 Ω 分流。教材给的是演示原文、装置、器材、操作步骤、观察现象与「转换法／控制变量法」；表常数、I–U 指数、等效热容、Δh 换算、忽略散热、时钟倍率都由本项目工程判断给出，画面／状态栏／读数三处标明「课堂示意量，不是教材给的实测数据」，不进教材结论与结论闸门。参考作品的四个 canvas 页签、温度计＋单容器装置、12 W/800 W 与 2.5 V/0.30 A、220 V 理想模型表述明确列为不照搬。
3. **MVC 一帧只算一份**：`F125_KEYS` 四键 → `F125_FRAMES` 并入 `FRAMES` → `solve(kind,p,u)` 同源；帧里带 `rig`（画法只读）、`statusText`、`ruleText`、`stepName` 与教材读数。元件层 `E125_RIGS` 四行注册，`paintRig()` 加 `||E125_RIGS[kind]`；宿主 `EXPS125` 四行配置，`TB94.renderControls`／`renderFrame` 只做包装补教材依据与规律文字；末尾独立块只动 `TB94.p` 再 `TB94.renderFrame()`。
4. **画面内操作与控件区纯净**：`TB125_CTLS=[]`，可点实物全带 `data-e125-hit`（用电器／电压档／电流档／开关），捕获阶段挂在 `#tbBoard` 上，重画 `innerHTML` 不丢事件；回车/空格等于点开关；教材步骤条 `STEP_LINKS` 带出这一步的条件。自动对照、1×/5×/10× 加速、复位放 `#tbMotion`；`AUTO` 阶段表只列「换哪个条件」，计时读同一份 `TB94.p.t`。
5. **记录与对照柱同源**：到时 `stageDone()` 先让读数停在整 30／60 s，再调公共做中学 `recordReading()` 真记一组；`syncBars()` 从 `state.records` 里按课取对照柱，不另存一份假数据；自动对照第二组恢复相同初温（`t=0`、换条件、开关重合）；`TB.setExp` 包装成换课先停计时器。
6. **判据侧等价迁移的两处细节**：① 两份深链判据原先各抄一份 12 键名单，新四课落「课本实验」页却不在这名单里，被误按「闯关页 c1–c10」判；改成从课件 `window.__TB94__.exps()` 读，以后加课不再坏。② 全局口径替换会误伤历史证据句（第一百节「第 99–102 个已做实验」），迁移脚本加了特例与回读守卫。
7. **审核修正**：式子区原先显示「P = UI = 24 × 0.534 = 12.81 W」——四舍五入后的 I 乘出来是 12.82，与读数／状态栏的 12.81 对不上；改成只给帧里的 `F.P.toFixed(2)` 并把 U、I 作为近似标注，补 4.6-b 三档逐格判据锁住。另外放大复核抓到「课堂提示」压在「模型边界」上（约 6233 px²）与开关标签三处相压：`e125Tail` 改成底部两行分区、专用 `e125Footer` 保持 `data-e94-demo` 锚点不变，`e125Switch` 去掉重复的状态字、操作提示统一 y=440；补 4.13 对四课做 `getBBox()` 逐对相压扫描，0 相压。
8. **接线与回归**：`_wire_125.py` 顺序为内核块 → 元件块 → 宿主配置块 → `_wire_94_host.py` 刷新课件内联 → 末尾独立交互块 → 目录 E/gap/徽标/页脚证据 → `_wire_124.py` 全链（页签守卫）→ 逐份回读断言。
9. **审核修正 3（接线链幂等）**：`_wire_94_host.py` 在 Windows 上按默认换行写 CRLF、本链 `wr()` 统一写 LF，且刷新宿主块时每次多留一个空行 —— 重跑一次课件就变一次字节。`_wire_125.py` 第 5 步先把整份课件归一成 LF，`_wire_94_host.py` 的刷新正则改成 `\n+` 吃掉块前累积空行；实测连续两次重跑课件 md5 完全一致。

**收尾口径**：`_test_physics_ch18_power125.cjs` **45 PASS / 0 FAIL**；18 张 `shots/e125-*.png` 18/18 唯一、0 页面错误；18 张 2 倍放大；目录 106 个已做／19 条待补；最终干净统一口径全量回归 REG125_PLACEHOLDER。
'''

NOTE_TEXT=r'''## 第一百二十五节 · 第十八章四条电学演示

'''+EXAMPLE+r'''

**改的是哪一侧**：生成侧（四课内核帧、元件注册、宿主配置、画面内交互、目录归位）＋判据侧（专项 45 条、20 份旧判据等价迁移、截图放大、全量回归、四份文档）；公共做中学骨架与 123／124 节的交互归位一字未动。

**给老师讲课时怎么说**：这四课的重点是「同样时间比快慢」和「只换一个条件」。电能表那课先让学生猜哪个铝盘转得快，再用「自动对照」把 24 W 节能灯和 500 W 电吹风各通电 30 s，记录表的两根柱子自己长出来；灯泡那课点画面上的 24／36／40 V 电源档，逐档读 U、I、P 各记一组，再让学生自己说为什么 36 V 下的 25 W 才叫额定功率；焦耳定律甲图 5 Ω 与 10 Ω 串联、乙图外并 5 Ω 分流，都是点画面里的开关通电 60 s，看 U 形管液面高度差。要提醒学生：表常数、Δh 与焦耳的换算、辉光与流动光点都是课堂示意量，不是教材给的实测数据；**市电有危险，不可自行拆接**。

**验收**：`_test_physics_ch18_power125.cjs` **45 PASS / 0 FAIL**；18 张截图 18/18 唯一、0 页面错误；18 张 2 倍放大；目录 106 个已做实验／19 条待补；最终干净统一口径全量回归 REG125_PLACEHOLDER。
'''

LOG_TEXT=r'''
## 第一百二十五节（参考《电学四项演示实验》优化第十八章四课）

- 用户要求：`@"C:/Users/kenzheng/Downloads/电学四项演示实验.html" 参考并优化对应的四个实验 交互 功能 体验 都要参考`。
- 改前实证（`_diag_125_gap.cjs`）：参考作品四课 meter/lamp/heatR/heatI；现有目录 102 个已做／23 条待补，电路课件课本实验页 12 张卡；`?exp=meterDiscCompare` 回退 `chargeInteraction`。
- 生成侧：四课按教材装置落地（24 W 节能灯/500 W 电吹风、36 V 25 W 灯泡、焦耳定律演示器甲乙图），MVC 链新增四帧/四行元件注册/四行宿主配置/四道闸门/四条猜想；画面内 `data-e125-hit` 捕获阶段委托、`TB125_CTLS=[]`；自动对照、时钟倍率、复位放 `#tbMotion`；到时走 `InquiryCore.recordReading()`，对照柱读 `state.records`；目录 18.1/18.2/18.4 归位、徽标 106、页脚 125 证据分级。
- 判据侧：专项 45 PASS/0 FAIL；`_mig_125_tests.py` 迁移 20 份旧判据口径（102→106、23→19、21→25、12→16、84→106），两份深链判据改从 `window.__TB94__.exps()` 读键；历史证据句「第 99–102 个已做实验」加守卫不误改。
- 审核修正：灯泡式子「24 × 0.534 = 12.81」是假乘法（应为 12.82），改成只给帧内 `F.P.toFixed(2)`，三档与读数/状态栏同源，补 4.6-b 判据。
- 审核修正 2（2 倍放大复核抓到）：四课画面「课堂提示」压在「模型边界」上约 6233 px²、开关标签与操作提示三处相压；底部改分区（提示 y=530、免责 y=546 起 5 行×10px）、开关去掉重复状态字、提示下移 y=440，getBBox 逐对扫描 4 课 0 相压，补 4.13 判据。
- 验收：18 张 e125 截图 18/18 唯一、0 页面错误；18 张 2 倍放大；摸底 30 FAIL + 20 rc!=0 → 最终 /tmp/reg_125_final4 REG125_PLACEHOLDER。
'''

TEXTS={'SKILL':SKILL_TEXT,'ARCH':ARCH_TEXT,'NOTE':NOTE_TEXT,'LOG':LOG_TEXT}
TAG='<!-- DOC125 -->'
for k,fp in PATHS.items():
    old=io.open(fp,encoding='utf-8').read() if os.path.exists(fp) else ''
    t=TAG+'\n\n'+TEXTS[k].replace('REG125_PLACEHOLDER',REG_TEXT)
    if TAG in old:
        new=re.sub(r'\*\*\d+ 套通过 / \d+ 套失败\*\*（`/tmp/reg_125[^`]*/`[^\n]*',REG_TEXT,old,count=1)
        if new!=old:io.open(fp,'w',encoding='utf-8',newline='').write(new)
        print('update',k)
    else:
        with io.open(fp,'a',encoding='utf-8',newline='') as f:f.write('\n\n'+t)
        print('append',k)
    now=io.open(fp,encoding='utf-8').read()
    assert '第一百二十五节' in now and REG_TEXT.split('**')[1] in now,(k,'回读核对失败')
print('DOC 125 DONE |',REG_TEXT)
