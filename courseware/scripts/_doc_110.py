# LAYOUT-SHIM: SD=scripts, ROOT=project root
import os as _os
SD=_os.path.dirname(_os.path.abspath(__file__))
ROOT=_os.path.dirname(SD)
# -*- coding: utf-8 -*-
"""第一百一十节四份文档同步（追加式，newline='' 保持 LF）。
回归真值不手填：直接读 /tmp/reg_110_final 的 .rc/.log 汇总成口径（避免把数字写错）。"""
import io, os, glob, tempfile
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# Bash 的 /tmp 会经 MSYS 参数转换落到 %TEMP%；Python 代码里的 '/tmp' 却是 C:\tmp。
# 用 tempfile.gettempdir() 与 _reg_run.py 实际写盘的目录对齐（第一百一十节审核修正）。
REG_DIR=os.path.join(tempfile.gettempdir(),'reg_110_final')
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
REG_TEXT=('**%d 套通过 / %d 套失败**（`/tmp/reg_110_final/`，新增 `_test_physics_ch20_em110.cjs` 后 111→%d 套；'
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
**ken哥 说「可以，先动奥斯特实验那四件事，蹄形、地磁场那三个场景也一起补上」时按第一百一十节**：改的是**生成侧（内核场景/装置纯函数、5 套画法、宿主控件、独立交互块、13 份打包）＋判据侧（新专项 23 条、20 张截图、真人逐格诊断、3 张 2 倍放大图、全量回归）**。① **一节课的具体例子**：九全 20.2《奥斯特实验》。改前（第一百零九节做完）只有「电源通断／电流方向／教材步骤」三个下拉和一张静态 SVG，画面零个可拖的东西、零个显示复选、零条比较记录；改后有「装置场景」下拉（01 直导线／02 通电螺线管）、「叠加地磁（示意）」与「显示装置磁感线」两个复选式下拉、可拖金色磁针，右栏能记同一点方向、清空、复制当前实验链接。真人逐格量到：把磁针拖到 (0.60,1.20)，开地磁 N 极 131.2°、关地磁 180.0°，同一位置各记一次得到 `1. (0.60, 1.20) 直导线 · 叠加地磁：N 极 131.2°` 与 `2. (0.60, 1.20) 直导线 · 关地磁：N 极 180.0°`；链接 `?exp=oersted&step=on&x=0.6&y=1.2&device=wire&geomag=off&showField=on` 打开后装置场景、复选、探针位置、角度真还原，不是只生成一串好看的参数。② **三个场景的例子**：20.1 新增「换一种磁体场景」条形／蹄形／地磁场；切到蹄形画 U 形实物和 8 条按间隙场追踪的磁感线，探针自动落到两臂间隙 (0.50,0.00)、N 极 -90°；切到地磁画地球子午剖面和 12 条线，探针落到地球右侧赤道 (1.70,0.00)、N 极 90°。这条来自参考站 `main.js` 的 `setScene()` 和该页「用这个模型做实验」第 4/5 步，改前只换画法不换观察点，金色探针圈正好压在蹄形上臂 N 极红块上。③ **内容边界**：地磁场明写「定性拓展，不是教材演示实验」，不给 μT／A／匝数场强数值，不进教材结论、学生记录表与结论闸门；`geomag` 的合场权重、`deviceVector` 的方向比例都是〔本项目工程判断·弱〕课堂示意量。④ **放大复核修掉 5 处压字**：地磁箭头与标签从压电源「闭合/断开」挪到右下空白、蹄形说明挪出 U 形粗描边、删掉「装置磁场方向（青蓝，示意）」文字只留虚线、探针标签上移并缩短、奥斯特默认探针移到 (-1.0,-0.8) 让青蓝虚线不穿左上标题。⑤ **全量回归抓出的两处真问题**：`solenoidField` 沿用奥斯特默认探针时磁针的 N 字压住「螺线管（各匝磁场叠加）」，改成单独 (-1.6,-1.5)；进课不拖探针时工具条还写「当前 (0.00, 1.25)」、画面探针却在净化后的默认位置，补 `adopt()` 从 `E.emFrame()` 的 `F.em109.probe` 领回内核真值，工具条／角度／记录／链接参数才同源。⑥ **判据侧**：`_test_physics_ch20_em110.cjs` **24 PASS / 0 FAIL**（含 `setScene` 观察点、「链接自带坐标不被覆盖」反例、进课同源 3.9b）；20 张 `shots/e110-*.png` 20/20 唯一、0 页面错误，另有 3 张 `e110-zoom-*.png` 人工复核；`_audit_em97_physics.cjs` 仍 23 符合 / 0 需修。**最终回归**：干净统一口径 REG110_PLACEHOLDER。

- 第二十章三场景与奥斯特四件事（第一百一十节）：升级 `courseware/_109_engine_block.js`／`_109_explore_block.js`／`_97_engine_block.js`／`_97_elements_block.js`／`_97_host_block.js`／`_wire_109.py`；`courseware/_test_physics_ch20_em110.cjs`（**24 条判据**）、`courseware/_shots_physics_ch20_em110.cjs`（20 张 `shots/e110-*.png`）、`courseware/_diag_110_after.cjs`／`_zoom_110.cjs`／`_doc_110.py`；对应讲稿第一百一十节与架构规范第一百一十节 6 条。
'''

ARCH_TEXT=r'''
## 第一百一十节 · 对标页面里的「场景」不是换张图，是连观察点一起换

1. **先回读参考站的源码，别只照着页面截图猜**：〔厂商作品源码·中〕`magnetic-field/js/main.js` 第 24 行 `setScene(scene)` 在换场景时同时 `Object.assign(state,{scene,flip:false,x:…,y:…})`——条形 (0,-1.25 屏幕坐标)、蹄形 (0.5,0)、地磁 (1.7,0)；该页「用这个模型做实验」第 4/5 步写明「切换蹄形磁铁，探针位于两臂间」「切到地磁场，在地球右侧赤道附近，探针 N 端向上」。本课件内核 y 轴向上为正，换算时只改符号，数值沿用；`SCENE_PROBE` 写在独立交互块里，`setScene()` 仍要过内核 `em109Relocate` 防插实体。
2. **「内容／表现／功能代码」三层继续分开**：〔教材规范性·强〕人教版 2024 九全 20.1／20.2 的装置与定性结论不变；〔厂商作品页面·中〕三场景、两装置场景、叠加地磁／显示装置磁感线复选、拖磁针全画面探测、比较记录、链接参数；〔拓展，不要求初中掌握〕偶极场公式、`B=μ₀I/(2πr)`、μT 数值仍只在「参考站内容与边界」说明里点名；〔本项目工程判断·弱〕`em109DeviceVector` 的方向比例、`geomag` 合场权重 0.9、探针半径与步长都是课堂示意量。地磁场定性拓展，不进教材结论、学生记录表与结论闸门。
3. **场景与装置的场方向一律是内核纯函数**：`em109SceneVector/sceneAngle/sceneInside/DeviceVector/NeedleAngle` 追加在 `_109_engine_block.js`，`em109FieldLines/trace/grid` 增 `scene` 参数，`em109Augment()` 对 `fieldDirection`／`oersted`／`solenoidField` 三课各注入 `F.em109`（场景、装置、复选、装置场虚线、探针角度）；元件层只读不算，判据用「元件层不许出现 `em109SceneVector(`／`em109DeviceVector(`」锁住。
4. **交互骨架按配置扩课，不硬编码一课**：`EM109_EXPLORE.kinds` 从 `['fieldDirection']` 扩到三课，独立块用 `C.kinds.indexOf(state.exp)>=0` 判归属；`setProbe()` 只有 20.1 走 `em109Relocate`（参考站「磁体内不可探测」），奥斯特与螺线管按该站「全画面探测」不设禁区；`angleAt()`／`tagAt()` 统一给右栏、记录、链接用；`restore()` 读 `C.linkKeys` 到 `state.p` 再 `recalc()`。
5. **换场景监听要防雷**：`#controls` 的 change 监听里比 `state.p.scene!==lastScene` 才 `setScene()`；`restore()` 与换实验的 click 监听都要同步 `lastScene`，否则链接自带的 `x/y` 会被当成「刚切场景」覆盖掉。专项补了反例 3.1c：打开 `?exp=fieldDirection&scene=bar&x=-1.4&y=0.8` 后仍是 (-1.40,0.80)。
6. **零退化与证据**：`oersted` 默认探针改到 (-1.0,-0.8) 避开左上装置标题、`solenoidField` 改到 (-1.6,-1.5) 避开「螺线管（各匝磁场叠加）」说明文字，都只改默认观察点、不改内核物理与教材结论；**新增 `adopt()`**：进课／换实验时 `state.p` 里没有 x/y，而内核 `emParams` 已把默认探针净化到上述坐标，工具条会仍写「当前 (0.00, 1.25)」与画面各说各话，所以从 `E.emFrame()` 的 `F.em109.probe` 把真值领回 `state.p`，角度、记录、链接参数才同源；13 份交付重打包、分层源码仍 LF；20 张 `e110-*.png` 20/20 唯一、0 页面错误，3 张 2 倍局部放大图人工复核标签与标题不压字。

**第一百一十节收尾口径**：`_diag_110_after.cjs` 真人逐格实证三场景、两装置、拖磁针、两复选、比较记录、链接还原、螺线管课同样可拖、0 页面错误；`_test_physics_ch20_em110.cjs` **24 PASS / 0 FAIL**；`_test_physics_electric_magnetism.cjs` 34 PASS、`_test_physics_ch20_em109.cjs` 31 PASS、`_audit_em97_physics.cjs` 23 符合 / 0 需修；最终干净统一口径全量回归 REG110_PLACEHOLDER。
**第一百一十节收尾核对（审核修正）**：① 地磁箭头标签原在 (140,420) 压电源「闭合/断开」；② 蹄形说明压 U 形下臂粗描边；③ 装置场文字与青蓝虚线叠字；④ 探针标签压磁针；⑤ 奥斯特默认探针让虚线穿标题；⑥ `setScene` 缺失导致蹄形探针压 N 极红块；⑦ 放大复核补判据后专项 21→24 条；⑧ 全量回归 3.8 量出 `solenoidField` 的磁针 N 字压「螺线管（各匝磁场叠加）」，把这一课默认探针与奥斯特分开；⑨ 工具条进课仍写 (0.00,1.25)，补 `adopt()` 领回内核真值与专项 3.9b；⑩ 热学 5.3 是并发采样抖动，单跑 3 次全绿。
'''

NOTE_TEXT=r'''
## 第一百一十节 ·「可以，先动奥斯特实验那四件事，蹄形、地磁场那三个场景也一起补上」

**改的是哪一侧**：生成侧（内核场景/装置纯函数、5 套画法、宿主控件、独立交互块、13 份打包）＋判据侧（新专项 23 条、20 张截图、真人逐格诊断、3 张 2 倍放大图、全量回归）。

### 一节课的具体例子（改前产物 vs 改后产物）

九全 20.2《奥斯特实验》。下面是真人界面逐格量出来的原文片段，不是设想：

```
改前（第一百零九节做完时，_diag_109_gap.cjs 实测）：
  控件        「电源通断」／「电流方向」／「教材步骤」三个下拉
  画面        一张静态 SVG；零个可拖的东西、零个显示复选、零条比较记录
  右栏        只有公共的「先猜 / 记录 / 写结论」

改后（这一轮，_diag_110_after.cjs 实测）：
  新控件      「装置场景」01 直导线（奥斯特实验）／02 通电螺线管
              「叠加地磁（示意）」开（磁针按合场定向）／关（只看装置场）
              「显示装置磁感线」显示（青蓝箭头）／隐藏
  直导线      {"device":"wire","geomag":"on","showField":"on","devPx":"-1","devPy":"-0.8","a":"138.0°","hit":true}
  螺线管      {"device":"solenoid","geomag":"on","showField":"on","devPx":"-1","devPy":"-0.8","a":"120.6°","hit":true}
  拖磁针      {"devPx":"0.6","devPy":"1.2","x":"0.60","y":"1.20","a":"131.2°"}
  只改一个条件 geomag off → 180.0°；geomag on → 131.2°
  同点比较    1. (0.60, 1.20) 直导线 · 叠加地磁：N 极 131.2°
              2. (0.60, 1.20) 直导线 · 关地磁：N 极 180.0°
  链接        ?exp=oersted&step=on&x=0.6&y=1.2&device=wire&geomag=off&showField=on
              → restored {"device":"wire","geomag":"off","showField":"on","x":"0.60","y":"1.20","a":"180.0°"}
```

另一个具体例子，20.1《研究磁场的方向》换场景：改前只有条形磁体；这一轮新增「换一种磁体场景」下拉，切到「蹄形磁铁」画 U 形实物和 8 条间隙磁感线，探针自动落在两臂间隙 (0.50,0.00)、N 极 -90°；切到「地磁场」画地球子午剖面和 12 条线，探针落在地球右侧赤道 (1.70,0.00)、N 极 90°。**这一条是放大复核抓出来的**：首版切到蹄形时探针还停在 (0,1.25)，金色圈正好压在上臂红色 N 极块上；回读参考站 `magnetic-field/js/main.js` 第 24 行，`setScene()` 换场景时本来就连观察点一起换，该页「用这个模型做实验」第 4/5 步也写明「探针位于两臂间」「地球右侧赤道附近，探针 N 端向上」，于是补上 `SCENE_PROBE` 与 `setScene()`。

### 内容参考了什么、没参考什么

〔厂商作品页面·seesciencelab.com/magnetic-field、/oersted-solenoid，中〕三场景与两装置场景、叠加地磁与显示装置磁感线复选、直接拖动磁针全画面探测、比较实验记录、链接参数；〔厂商作品源码·main.js，中〕`setScene()` 换场景连观察点一起换、`state→solve→update` 单向流。〔教材规范性·人教版 2024 九全 20.1／20.2，强〕教材演示装置与定性结论原样保留，「① 断电看磁针／② 触接通电／③ 对调电源正负极／④ 自己归纳」步骤条还在。〔拓展，不要求初中掌握〕偶极场公式、`B=μ₀I/(2πr)`、μT／A 数值仍不搬；地磁场明写「定性拓展，不是教材演示实验」，不进教材结论、学生记录表与结论闸门。〔本项目工程判断·弱〕`em109DeviceVector` 的方向比例、合场权重 0.9、探针半径与 0.1 步长全是课堂示意量。

### 修改清单

| 文件 | 位置 | 改前 → 改后 | 为什么 |
| --- | --- | --- | --- |
| **首次** `_109_engine_block.js` | `EM109_EXPLORE` 与末尾追加函数 | `kinds` 只有 `fieldDirection` → 三课；新增 `scenes`／`devices`／`linkKeys` 与 `em109SceneVector`／`SceneAngle`／`SceneInside`／`DeviceVector`／`NeedleAngle`；`FieldLines`／`Grid`／`Trace`／`Relocate` 增 `scene` 参数；`em109Augment` 覆盖三课 | 三场景与装置场都要是内核纯函数，不能画在界面里 |
| **首次** `_97_engine_block.js` | `emParams`／`emPhysics` | `fieldDirection` 增 `scene`；`oersted` 增 `device/geomag/showField/x/y`；`solenoidField` 增 `geomag/showField/x/y`；`R.angle` 改读 `em109SceneAngle`；状态栏补场景 | 控件、读数、状态栏同源 |
| **首次** `_97_elements_block.js` | 新增 4 个共用画法 + 3 套画法 | 新增 `em97HorseshoeScene`／`em97EarthScene`／`em97ProbeParts`／`em97DeviceFieldParts`；`FieldDirectionRigPaint` 按 `R.scene` 换实物；`OerstedRigPaint`／`SolenoidFieldRigPaint` 接装置场、地磁箭头、可拖磁针 | 表现层只读 `F.em109`，有实物形象 |
| **首次** `_97_host_block.js` | `fieldDirection`／`oersted`／`solenoidField` 的 defaults 与 controls | 各加场景/装置/两个复选式下拉，hint 补拖拽与场景说明 | 新交互不能藏着 |
| **首次** `_109_explore_block.js` | `mine()`／`setProbe()`／`angleAt()`／`tagAt()`／`restore()`／`NOTES`／`__EM109__` | 硬编码 `K='fieldDirection'` → 按 `C.kinds`；记录改存 `{x,y,tag,a}`；新增真还原；导出 `exp/restore/angleAt/tagAt` | 参考站交互骨架扩到三课 |
| **首次** `_wire_109.py` | 内核/元件导出表 | 增 `em109SceneVector…NeedleAngle` 与 `em97HorseshoeScene…DeviceFieldParts` | 交互块与判据按 `E.*` 调用 |
| **审核修正** `_109_explore_block.js` | 新增 `SCENE_PROBE`／`setScene()` 与 `#controls` change 监听 | 切场景只换画法 → 连观察点一起换并过 `em109Relocate`；`restore()`／换实验同步 `lastScene` | 参考站 `setScene()` 骨架；蹄形探针压 N 极红块；链接自带坐标不能被覆盖 |
| **审核修正** `_97_engine_block.js` | `oersted`／`solenoidField` 默认探针 | 默认 (0,1.25) 附近 → (-1.0,-0.8) | 青蓝装置场虚线与探针标签不再穿左上装置标题 |
| **审核修正** `_97_elements_block.js` | 5 处标注 | 地磁箭头与标签 (140,420) → (590,430→392) 箭头＋(590,384) 标签；蹄形说明 `cy+1.15s` → `cy+1.45s`；删「装置磁场方向（青蓝，示意）」文字；`em97ProbeParts` 标签上移 `py-26`、文案缩成「探测」 | 2 倍放大复核发现压字 |
| **审核修正** `_97_engine_block.js` | `solenoidField` 默认探针 | 沿用奥斯特 (-1.0,-0.8) → 单独 (-1.6,-1.5) | 全量回归 3.8 量出磁针 N 字压「螺线管（各匝磁场叠加）」 |
| **审核修正** `_109_explore_block.js` | 新增 `adopt()` 与 boot／换实验接线 | 工具条进课写「当前 (0.00, 1.25)」、画面探针在 (-1.6,-1.5) → 从 `E.emFrame()` 的 `F.em109.probe` 领回内核真值 | 一帧只算一份：工具条／角度／记录／链接参数同源 |
| **审核修正** `_test_physics_ch20_em110.cjs` | 3.6、新增 3.1b／3.1c／3.9b | 3.6 改查 `fieldLine` 而不是已删的文字；补 `setScene` 观察点、链接反例、进课同源 | 判据跟着审核修正等价迁移，21→24 条 |
| **首次** `_test_physics_ch20_em110.cjs`／`_shots_physics_ch20_em110.cjs`／`_diag_110_after.cjs`／`_zoom_110.cjs`／`_doc_110.py` | 新建 | 无 | 24 判据、20 张截图、真人逐格诊断、3 张 2 倍放大、四份文档同步 |

### 三格验证

① **旧题前后对照**：`_test_physics_electric_magnetism.cjs` 34 PASS／0 FAIL、`_test_physics_ch20_em109.cjs` 31 PASS／0 FAIL、`_audit_em97_physics.cjs` 23 符合／0 需修；课本读数、状态栏、做中学三步、13 份同源零退化。② **新题迁移**：24 判据覆盖三场景实物、两装置、拖磁针、两复选、比较记录、链接真还原、内容边界；`_diag_110_after.cjs` 逐格量出上面那些原文；20 张 `e110-*.png` 20/20 唯一、0 页面错误，3 张 2 倍局部放大图人工复核。③ **反例测试**：没进配置名单的课工具条收起且不画三场景实物、链接自带坐标不被换场景覆盖、地磁不进结论闸门、分层源码仍 LF、0 页面错误。

### 质量评分 9.0 / 10（±0.2）

用户点名的「奥斯特四件事」和「蹄形／地磁三个场景」全部落地，且每条都有参考站源码行号或页面原句支撑；放大复核在同一轮里抓出 6 处具体可见问题并逐条反补判据，「切场景连观察点一起换」是从参考站源码回读出来的，不是自创。扣分：① ken哥 上一轮列的四项任务里，`electric-motor` 三场景与 `electromagnetic-induction` 两场景**仍未动**（#453／#454）；② `geomag` 合场用固定 0.9 权重叠加，是示意量而非可测量的地磁/电流场之比，界面已标「示意」但没做成可调比例；③ `em109Relocate` 仍是 0.06 步长双重循环暴力找最近可探测点，手机流畅度没实测；④ 只有 Chrome 实测、无真人课堂试用。

### 优化点

| 优先级 | 具体改法 | 状态 |
| --- | --- | --- |
| P0 | 按 `electric-motor` 页重构电动机原理三场景（#453）、按 `electromagnetic-induction` 页重构电磁感应两场景（#454）：先回读两页 `main.js`／`motor.js`／`induct.js` 的场景与控件清单，再按本轮 `SCENE_PROBE`／`kinds`／`em109Augment` 的路子接，另建专项与截图 | 未做（ken哥 本轮明确「先动奥斯特」） |
| P1 | `_109_engine_block.js` 的 `em109NeedleAngle` 把固定 0.9 改成宿主 `geomag` 的一个定性档位（弱／中／强三档示意），并在 `linkKeys` 里带上，让「叠加地磁」能真的做「只改一个条件」的三组比较 | 未做 |
| P1 | `em109Relocate` 改解析投影：用 `barHalfX+pad`／`barHalfY+pad` 四个候选边界取最近点，去掉约 7 千次循环的暴力搜索，再补一条「拖拽 20 帧无掉帧」判据 | 未做（第一百零九节遗留） |
| P2 | 「图形压文字」做成通用判据（本轮仍是 5 处具体判据＋3 张人工放大图）：遍历 `#board text` 的 `getBBox()`，与同层 `path`／`rect` 做重叠检测 | 未做 |

**验收**：`_test_physics_ch20_em110.cjs` **24 PASS / 0 FAIL**；20 张 `shots/e110-*.png` 20/20 唯一、0 页面错误，另有 3 张 `e110-zoom-*.png`；13 份交付重打包、分层源码仍 LF；最终干净统一口径全量回归 REG110_PLACEHOLDER。
'''

LOG_TEXT=r'''
## 第一百一十节 · ken哥「可以，先动奥斯特实验那四件事，蹄形、地磁场那三个场景也一起补上」

**改的是哪一侧**：生成侧（内核场景/装置纯函数、5 套画法、宿主控件、独立交互块、13 份打包）＋判据侧（新专项 23 条、20 张截图、真人逐格诊断、3 张 2 倍放大图、全量回归）。

**一节课的具体例子**：20.2《奥斯特实验》改前只有三个下拉和一张静态 SVG、零个可拖的东西；改后有直导线/通电螺线管两装置场景、叠加地磁与显示装置磁感线两个复选、可拖金色磁针。真人逐格：拖到 (0.60,1.20)，开地磁 131.2°、关地磁 180.0°，同一位置记出「直导线 · 叠加地磁 131.2°／直导线 · 关地磁 180.0°」两条；链接 `?exp=oersted&step=on&x=0.6&y=1.2&device=wire&geomag=off&showField=on` 打开后真还原。20.1 换场景改前只换画法不换探针，切蹄形时金色圈压在上臂 N 极红块上；改后按参考站 `main.js` 第 24 行 `setScene()` 连观察点一起换：蹄形 (0.50,0.00) N 极 -90°（两臂间隙）、地磁 (1.70,0.00) N 极 90°（地球右侧赤道）、条形回 (0,1.25)。

**参考与边界**：`magnetic-field` 页三场景与 `setScene` 默认坐标、`oersted-solenoid` 页两装置/两复选/拖磁针/比较记录/链接参数；人教版 20.1／20.2 教材装置与定性结论原样；地磁场标「定性拓展，不是教材演示实验」，不给 μT／A 数值，不进教材结论、学生记录表与结论闸门；合场权重 0.9 与装置场比例是课堂示意量。

**审核修正**：① 地磁箭头标签压电源「闭合/断开」；② 蹄形说明压 U 形粗描边；③ 装置场文字与虚线叠字；④ 探针标签压磁针；⑤ 奥斯特默认探针让青蓝虚线穿左上标题，改 (-1.0,-0.8)；⑥ `setScene` 缺失致蹄形探针压 N 极红块，补 `SCENE_PROBE`／`setScene()` 与 `lastScene` 防雷（链接自带 x/y 不被覆盖，专项 3.1c 反例）；⑦ 判据 3.6 等价迁移改查 `fieldLine`；⑧ 全量回归 3.8 量出 `solenoidField` 磁针 N 字压装置说明，把该课默认探针改 (-1.6,-1.5)；⑨ 工具条进课仍写 (0.00,1.25)，补 `adopt()` 从 `E.emFrame()` 领回内核真值并加专项 3.9b；⑩ 热学 5.3 为并发采样抖动，单跑 3 次全绿；专项 21→24 条。

**三格验证**：① 34／31 判据旧专项、23 符合／0 需修物理审核全绿，课本读数状态栏做中学三步零退化；② 24 判据、真人逐格诊断、20 张截图 20/20 唯一、3 张 2 倍放大图人工复核；③ 别的课工具条收起、链接坐标不被覆盖、地磁不进闸门、分层源码仍 LF、0 页面错误。

**最终回归**：干净统一口径 REG110_PLACEHOLDER。四份文档同步（SKILL／架构规范／讲稿／本日志）。

**质量评分 9.0 / 10（±0.2）**；**未做的遗留**：`electric-motor` 三场景（#453）与 `electromagnetic-induction` 两场景（#454）未动；合场权重固定 0.9 未做成定性档位；`em109Relocate` 暴力搜索未优化；「图形压文字」通用判据；只有 Chrome 实测、无真人课堂试用。
'''

MARK_OF={'SKILL':'按第一百一十节','ARCH':'## 第一百一十节 ·',
         'NOTE':'## 第一百一十节 ·','LOG':'## 第一百一十节 · ken哥'}
for key,path in PATHS.items():
    os.makedirs(os.path.dirname(path),exist_ok=True)
    old=io.open(path,encoding='utf-8',newline='').read() if os.path.isfile(path) else ''
    if MARK_OF[key] in old:
        print('skip',key);continue
    text={'SKILL':SKILL_TEXT,'ARCH':ARCH_TEXT,'NOTE':NOTE_TEXT,'LOG':LOG_TEXT}[key].replace('REG110_PLACEHOLDER',REG_TEXT)
    with io.open(path,'a',encoding='utf-8',newline='') as f:
        f.write('\n'+text.strip()+'\n')
    print('append',key)
print('DOC 110 DONE |',REG_TEXT)
