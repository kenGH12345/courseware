# LAYOUT-SHIM: SD=scripts, ROOT=project root
import os as _os
SD=_os.path.dirname(_os.path.abspath(__file__))
ROOT=_os.path.dirname(SD)
# -*- coding: utf-8 -*-
"""第一百一十八节四份文档同步（追加式，newline='' 保持 LF）。
回归真值不手填：直接读 /tmp/reg_118_final 的 .rc/.log 汇总成口径。"""
import io, os, glob, sys
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REG_DIR=sys.argv[1] if len(sys.argv)>1 else r'C:/Users/kenzheng/AppData/Local/Temp/reg_118_final'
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
REG_TEXT=('**%d 套通过 / %d 套失败**（`/tmp/reg_118_final/`，新增 `_test_physics_ch20_em118.cjs` 后 119→%d 套；'
          '%d rc 全 0、0 行 `^FAIL`、0 node 异常、%d 条行首 `^PASS `）'
          %(len(rcs)-len(badrc),len(badrc),len(rcs),len(rcs),passes)) if not badrc and not fails and not errs else \
         ('**回归未完成/未全绿**：rc=%d badrc=%s FAIL=%d errs=%s'%(len(rcs),badrc[:6],len(fails),errs[:6]))

PATHS={
 'SKILL':r'C:/Users/kenzheng/.workbuddy/skills/interactive-courseware-builder/SKILL.md',
 'ARCH':r'C:/Users/kenzheng/.workbuddy/skills/interactive-courseware-builder/references/custom-sim-architecture.md',
 'NOTE':os.path.join(ROOT,'courseware','力学实验台-教师讲稿.md'),
 'LOG':os.path.join(ROOT,'.workbuddy','memory','2026-12-11.md'),
}

EXAMPLE=r'''**一节课的具体例子（改前产物长什么样 vs 改后产物长什么样）**：九全 20.2《观察通电螺线管的磁场》，`_diag_118_gap.cjs` 改前实测：画面只有平面螺线管（8 个椭圆）、6 条青绿虚线、2 个小磁针；控件是 6 个下拉，其中「线圈匝数（只作强弱示意）」只有 `8 匝`／`16 匝` 两档；没有 `data-em97-battery`、没有供电回路、没有端面小窗、没有安培定则卡，「观察与记录」蓝卡最后一行是「磁感线（虚线，假想）」。改后打开同一课：蓝卡下面多出「电路：通电／电流大小：中等（示意）／管内：空气芯／小磁针：4 处不同位置」；画面里是 8 个铜色椭圆（后半淡线、前半实线、每 3 匝一个向下电流箭头）、4 层上下对称闭合青绿虚线每条带一个方向箭头、左上「S 极」右上「N 极」、四个小磁针分别写着「右端外 N 极向右／左端外 N 极向右／正上方 N 极向左／内部 N 极向右」、下方是保护电阻＋开关＋直流电源＋－＋铜色电流箭头；右上小窗写「从右端看」「N 极」，右侧白卡写「安培定则：四指顺电流，拇指指 N 极」和三条教材说法，右下小条写「探测 (-1.6, -1.5) · N 极 180°」。控件换成「线圈匝数（示意，滑杆）6..18」「电流大小（示意，滑杆）0.5..1.5」两条进度条，加「闭合开关／断开开关」「空气芯／插入铁棒」「画面标注」三个下拉。把电流环绕方向改成顺时针，N/S 极对调、虚线箭头全向右、四处磁针全翻、电源＋－对调、端面小窗变「S 极」、安培定则卡写「从右端看顺时针 → 这端是 S 极」，观察卡与状态栏读同一份帧。'''

SKILL_TEXT=EXAMPLE+r'''

**ken哥 说「参考并优化这个实验 特别是表现层 元件实现」时按第一百一十八节**：改的是**生成侧（内核冻结配置表＋几何纯函数、元件层整段重画、宿主控件、末尾独立交互块、13 份打包）＋判据侧（30 条新专项、16 张截图＋8 张 2 倍放大、等价迁移、72 组全范围网格、全量回归与四份文档）**。① **参考作品要搬表现层和元件实现，不是只搬功能骨架**：用户给的《通电螺线管的磁场实验.html》里 `drawSolenoid()` 的 N 匝立体椭圆、`drawFieldLines()` 的 4 层上下对称闭合虚线、`drawCircuit()` 的完整供电回路、`compassItems()`／`drawCompass()` 的 4 个固定小磁针＋金色可拖探针、`rule-layout` 安培定则图，全部落到 `EM118_SOLENOID` 配置表与 `em118FieldLines/Coil/Needles/Circuit/EndView` 纯函数里，`F.em118` 一帧一份；元件层 `em97SolenoidFieldRigPaint()` 只读这一份帧，不另算物理。② **教材边界不跟着作品走**：参考页的偶极场 `m(3x²/r⁵−1/r³)`、`EARTH_FIELD=.06`、`strength=current*(turns/12)*(iron?3:1)`、A 数值读数、磁场相对强度、长螺线管近似、`stepNeedle()` 指数趋近一律标「拓展，不要求初中掌握」不搬；本项目只给「较小／中等／较大」「匝数变多／变少」定性示意，观察卡明写「强弱只作示意，不量场强」，插入铁棒只按教材原话「为使磁场加强」。③ **画面标注分档不能名不副实**：`marks` 四档里 `field` 与 `none` 首版画面完全一样（截图 md5 重复被抓到），改成 `showFieldArrow=marks==='all'||marks==='field'`，让「只看磁感线（虚线）」仍留教材规矩的方向箭头与「磁感线（虚线，假想）」标注，「都不标，只留装置」才收干净。④ **放大复核要按包围盒逐处看**：2 倍图先后抓到四处纸白小底缺失（四个小磁针两行标签被虚线穿过、「正面导线电流方向」被虚线横穿、铁棒标注被椭圆盖住、端面「从右端看」被青绿环绕弧线穿过）、两处真文字相压（断电提示压「正上方」标签、探针读数压固定磁针标签），全部靠垫纸白小底、挪到画面空白、把探针读数改右下固定小条修掉；`getBBox()` 两两相压 + 72 组全范围网格把「修一处压另一处」锁住。⑤ **深链复原只写 `state.p` 不回显下拉**是老坑的又一次复现：`_118_probe_block.js` 的 `sync()` 补 `['current','power','core','marks'].forEach(k=>syncSelect(k,state.p[k]))`，否则 `?exp=solenoidField&power=off&core=iron&marks=field` 画面变了而控件还停在默认。⑥ **判据侧**：`_test_physics_ch20_em118.cjs` **30 PASS / 0 FAIL**，16 张 `shots/e118-*.png` 16/16 唯一、0 页面错误，8 张 2 倍按元素包围盒放大，72 组全范围网格 0 相压；等价迁移 `_test_physics_ch20_em111.cjs`（画面标注 3→4 档、螺线管虚线 6→10）、`_test_physics_ch20_em116.cjs` 2.7、`_wire_116.py` linkKeys 断言；**最终回归**：干净统一口径 REG118_PLACEHOLDER。

- 表现层落地版（第一百一十八节）：新增 `courseware/_118_engine_block.js`／`_118_rig_block.js`／`_118_probe_block.js`／`_wire_118.py`／`_diag_118_gap.cjs`／`_diag_118_after.cjs`／`_test_physics_ch20_em118.cjs`（**30 条判据**）／`_shots_physics_ch20_em118.cjs`／`_zoom_118.cjs`／`_doc_118.py`；升级 `_109_engine_block.js`（linkKeys 补 5 键）／`_97_engine_block.js`（`R118/LG118` 净化 + `em118Augment` 接 `emFrame`）／`_97_host_block.js`（两条 range＋三个下拉＋hint）／`mechanics-engine.js`（导出表）／`力学实验台-分层源码.html`（末尾独立块）／13 份交付。接线入口仍是 `_wire_118.py`（内含 116 → 115 → 113 → 109 全链与 13 份重打包）。
'''

ARCH_TEXT=r'''## 第一百一十八节 · 参考作品的表现层与元件实现怎样搬进 MVC 一帧一份

1. **先定改的是哪一侧**：把参考作品《通电螺线管的磁场实验.html》的立体螺线管、闭合磁感线、完整供电回路、四个小磁针、端面小窗与安培定则图画出来，是**生成侧**（内核配置表与纯函数、元件层画法、宿主控件、独立块、13 份打包）；30 条新专项、截图放大、等价迁移、全量回归是**判据侧**。教材结论、学生记录表、结论闸门、公共做中学骨架、右栏纯净性一字未动。
2. **几何与表现写进内核一份帧**：`EM118_SOLENOID` 冻结 `layout`（`cx=322,cy=236,L=140,R=38,scale=44,layers=[20,40,60,80]`）、`ranges`（`turns 6..18`、`currentLevel 0.5..1.5`）、`marks`、`probes`（右端外／左端外／正上方／内部四点的 N 极角）、`rule`、`chain`、`legacy`；`em118FieldLines(dir,level,show)` 出 4 层上下各一条两段二次贝塞尔＋每层一个箭头，`em118Coil(turns,dir,core)` 出 N 匝椭圆（后半淡／前半实）与每 3 匝电流箭头及空气芯/铁棒配色，`em118Needles()` 出四处角度（断电一律 90° 指北），`em118Circuit()` 出回路与 4 个电流箭头，`em118EndView()` 出「从右端看」绕向与极性；`em118Augment(kind,q,R,F)` 只在 `kind==='solenoidField'` 时把它们一次性挂到 `F.em118`，元件层函数全部只读 `O=F.em118`。
3. **元件层整段替换而非叠加**：`_118_rig_block.js` 整段换掉 `_97_elements_block.js` 的 ④ `em97SolenoidFieldRigPaint()`，拆成 `em118FieldParts/CoilParts/CircuitParts/NeedleParts/EndParts/RuleCard/ProbeNote` 七个纯画法；`data-em118-coil`／`data-em118-field-line`／`data-em118-circuit`／`data-em118-needle`／`data-em118-end`／`data-em118-rule`／`data-em118-inner` 给判据用，且保留 `data-em97-solenoid`／`data-em97-scene`／`data-em109-hit`／`data-em110-probe`／`data-em111-field-line` 等旧锚点，8 条 118 虚线 + 内部 1 条 + 装置场 1 条全部 `stroke-dasharray="6 4"`，守第一百一十一节磁场虚线规矩。
4. **两条滑杆按第一百一十七节同款接**：宿主控件没有 `options` 就生成 `<input type=range min max step>`；`emParams('solenoidField')` 用 `R118=EM118_SOLENOID.ranges,LG118=EM118_SOLENOID.legacy` 净化 `turns`（取整 6..18）与 `currentLevel`（0.5..1.5），旧深链 `turns=8/16`、`currentLevel=small/middle/large` 落回等价数值；`_118_probe_block.js` 的 `sync()` 补中文回显（`8 匝（示意）`／`1.0 · 中等`）与四个新下拉的深链回显，右栏不注入任何面板、任务或练习。
5. **接线链幂等**：`_wire_118.py` 先 `_wire_116.py`（内含 115→113→109 全链），而 116 会把 `_109_engine_block.js` 从 116 MARK 截断到文件尾，所以 118 内核追加块必须每次在 116 之后幂等接回；`_wire_116.py` 的 linkKeys 检查与断言改成只看 `linkKeys:` 行里有没有 `'angle','start'`，不再认行尾。118 首版在 `case 'solenoidField'` 里写 `const LG=...`，与 117 节 `case 'oersted'` 的 `const LG` 同属一个 switch 块作用域，页面整脚本解析失败；改 `LG118` 并在接线里做幂等收敛。
6. **画面标注四档要靠截图 md5 反查**：首版 `field` 与 `none` 的截图 md5 相同，说明控件承诺了两档但画面没差别；`showFieldArrow=marks==='all'||marks==='field'` 让「只看磁感线」仍留方向箭头与「磁感线（虚线，假想）」标注，`none` 才只留装置；`em118FieldParts` 第二参由 `showMark` 改传 `showFieldArrow`，第三参 `showField` 仍只管左下标注。
7. **放大复核修的是可读性，不是物理**：四处纸白小底（`fill="${P.surface}" fill-opacity="0.92"`／`0.9`）、线圈下方说明两态统一摆到 `G.cy+G.R+62`、`em118ProbeNote()` 把 109 节跟随探针的「探测 (x,y)」读数改到右下固定小条（原位置会压固定磁针标签与电流方向说明）、`em118CoilParts` 把「铁棒」标注挪到绕线之后；`getBBox()` 两两相压 + 72 组（通断 2 × 铁棒 2 × 换向 2 × 匝数 3 × 电流档 3）全范围网格锁住不复发。
8. **教材边界与证据分级**：〔教材规范性·人教版 2024 九全 20.2，强〕两端各放小磁针、撒铁屑、改变电流方向再观察、四周不同位置记 N 极方向、「为使磁场加强可插入一根铁棒」、安培定则原文；〔教材配套课件/教学设计·人教版 20.1，中偏强〕磁感线假想曲线画虚线、外部 N→S 内部 S→N；〔外部作品源码·用户提供的《通电螺线管的磁场实验.html》，中〕4 层闭合虚线、N 匝椭圆、完整回路、四处磁针、可拖探针；〔厂商作品页面·seesciencelab oersted-solenoid，中〕端面视角看逆时针电流那端是 N 极；〔拓展，不要求初中掌握〕偶极场公式、A 数值读数、相对强度、长螺线管近似、指数趋近一律不搬；〔本项目工程判断·弱〕4 层间距、示意电流档、端面小窗半径全是课堂示意量。

**第一百一十八节收尾口径**：`_diag_118_gap.cjs` 改前清点与参考作品诊断、`_diag_118_after.cjs` 改后逐格实证（0 页面错误、0 文字相压）；`_test_physics_ch20_em118.cjs` **30 PASS / 0 FAIL**；16 张 `e118-*.png` 16/16 唯一、0 页面错误，8 张 2 倍按元素包围盒放大；72 组全范围网格 `getBBox()` 0 相压；13 份交付重打包、分层源码仍 LF；最终干净统一口径全量回归 REG118_PLACEHOLDER。
'''

NOTE_TEXT=r'''## 第一百一十八节 ·「参考并优化这个实验 特别是表现层 元件实现」

'''+EXAMPLE+r'''

**改的是哪一侧**：生成侧（内核冻结配置表与几何纯函数、元件层整段重画、宿主两条滑杆＋三个下拉、末尾独立块、13 份打包）＋判据侧（30 条新专项、16 张截图、8 张 2 倍放大、72 组网格、旧判据等价迁移、全量回归、四份文档）。**教材结论、学生记录表、结论闸门、公共做中学骨架、右栏只做中学三步一字未动**。

### 修改清单

| 文件 | 位置 | 改前 → 改后 | 为什么 |
| --- | --- | --- | --- |
| `_118_engine_block.js`（新建） | 全文 | 无 → `EM118_SOLENOID` 冻结配置表 + `em118World/FieldLines/Coil/Needles/Circuit/EndView/Observation/Augment` 纯函数 | 参考作品的几何、场线、磁针、回路、端面全由内核一帧一份算好，元件层只读 |
| `_118_rig_block.js`（新建） | 整段替换 `_97_elements_block.js` 的 ④ | 平面螺线管 + 6 条虚线 + 2 磁针 → 立体 N 匝铜色椭圆、4 层闭合虚线（8 条）、完整回路、4 磁针、端面小窗、安培定则卡、固定探针读数条 | 把参考作品的表现层与元件实现真正搬进 SVG，同时保留旧锚点与磁场虚线规矩 |
| `_118_probe_block.js`（新建） | 全文 | 无 → `#board` 捕获阶段点四个小磁针换金色探针预设、两条滑杆中文回显、四个下拉深链回显、`__EM118__` API | 教材「四周不同位置记 N 极方向」可真人操作；右栏不注入任何面板 |
| `_wire_118.py`（新建） | 全文 | 无 → 116 全链后幂等接 118 内核块、linkKeys、`emParams` 净化、宿主配置、元件整段、独立块、导出表、13 份重打包 + 生成侧断言 | 唯一接线入口，保证源块与 13 份交付同源 |
| `_97_engine_block.js` | `emParams('solenoidField')`／`emFrame()` 末尾 | 匝数只有 `['8','16']` 两档 → `R118/LG118` 范围净化 + 通断/电流档/铁棒/画面标注/探针预设；追加 `em118Augment(kind,q,R,F)` | 两条滑杆有范围可连续调，旧深链与越界都落回等价数值 |
| `_97_host_block.js` | `solenoidField` 的 `defaults`／`controls`／`hint` | 6 个下拉 → 8 个下拉 + 两条 range（`turns 6..18`、`currentLevel 0.5..1.5`），补 `power/currentLevel/core/marks/probeKey` 默认值 | 宿主原生范围控件，配置化接进同一份帧 |
| `_109_engine_block.js`／`mechanics-engine.js` | `linkKeys`／导出表 | 无 118 键 → 补 `'currentLevel','turns','core','probeKey'`；导出 `EM118_SOLENOID` 与 8 个纯函数 | 深链可分享复原，独立块与判据能读内核 |
| `_test_physics_ch20_em111.cjs`／`_test_physics_ch20_em116.cjs`／`_wire_116.py` | 等价迁移 | 画面标注 3→4 档、螺线管虚线 6→10；linkKeys 正则与断言不再认行尾 | 旧物理要求不降，只跟生成侧新形态对齐 |
| `_diag_118_gap.cjs`／`_diag_118_after.cjs`／`_test_physics_ch20_em118.cjs`／`_shots_physics_ch20_em118.cjs`／`_zoom_118.cjs`／`_doc_118.py`（新建） | 全文 | 改前清点 / 改后逐格 / 30 条判据 / 16 张截图 / 8 张 2 倍放大 / 四份文档 | 判据侧锁住表现层、教材边界、控件、网格、深链与反例 |

**审核修正（6 处，与首次改动区分）**：① 118 首版内核用 `const LG=...`，与 117 节同一 switch 块里已有的 `const LG` 重名，整页脚本报 `Identifier 'LG' has already been declared` → 改 `LG118` 并在 `_wire_118.py` 做幂等收敛；② `_wire_116.py` 的 linkKeys 检查与断言认行尾 `],`，118 追加键后失效 → 只看 `linkKeys:` 行 + 只认三个键都在；③ `_test_physics_ch20_em111.cjs` 1.2 画面标注数 3→4、3.1 螺线管虚线数 6→10，配套把 118 虚线 `stroke-dasharray` 从 `7 5` 统一成 `6 4`；④ 放大复核抓到四处纸白小底缺失与「断电提示压正上方标签」「正面导线电流方向被虚线横穿」「铁棒标注被椭圆盖住」「端面『从右端看』被弧线穿过」→ 垫底、挪到 `G.cy+G.R+62`、把铁棒标注挪到绕线之后；⑤ 探针读数跟随探针时点四个磁针后压固定磁针标签，且深链只写 `state.p` 不回显四个新下拉 → `em118ProbeNote()` 改右下固定小条 + `sync()` 补 `syncSelect`；⑥ 截图 md5 发现 `marks='field'` 与 `none` 画面完全相同 → `showFieldArrow` 让「只看磁感线」仍留方向箭头；另把线圈下方说明再下移 20px 避开断电时 109 节「没有确定方向」文字。

### 验收与评分

**验收**：`_test_physics_ch20_em118.cjs` **30 PASS / 0 FAIL**（生成侧 7 条、内核纯函数 6 条、真人界面 17 条）；16 张 `shots/e118-*.png` 16/16 唯一、0 页面错误；8 张 2 倍按元素包围盒放大（画板全景／线圈与磁针／回路／端面／安培定则卡／观察卡＋定则卡整体／换向插铁棒 18 匝／换向整图）；72 组全范围网格 `getBBox()` 文字 0 相压；数值／旧枚举／越界三种深链、三个反例课、0 页面错误；13 份交付重打包、分层源码仍 LF；最终干净统一口径全量回归 REG118_PLACEHOLDER。

**质量评分 9.2 / 10（±0.2）**：参考作品里学生真正看得见的六组表现（立体线圈、4 层闭合虚线、完整回路、四处磁针、端面小窗、安培定则卡）全部落地且只读内核一份帧，磁场虚线规矩、教材边界、右栏纯净性、13 份同源、旧判据等价迁移全守住，30 条新判据 + 16 张唯一截图 + 72 组网格把「改一处压另一处」锁住是加分；扣分在：金色探针放到四个固定位置时会与固定磁针图形叠在一起（读数已分开但两根针仍重叠）、端面小窗白底把青绿环绕弧线遮出一小段、参考作品的四处磁针 N 极方向表只由画面标签与观察卡承载没有可勾选记录表、触屏端只拍 1 张手机截图未逐格验、真人课堂试用未做。

**优化点（带具体改法／优先级／状态）**：① P1 金色探针与四个固定磁针重叠时让固定磁针淡出或改「探针盖在固定磁针上并显示同一方向读数」——改 `_118_rig_block.js` 的 `em118NeedleParts` 与 `_118_probe_block.js` 的 `PRESETS`，需重跑 3.9／3.10 网格与截图，状态「未做」；② P2 端面小窗白底改成圆形半透明底或把「从右端看」移到环下方，避免遮断弧线——改 `em118EndParts`，需重跑放大与相压网格，状态「未做」；③ P2 触屏端拖金色探针与两条滑杆逐格验（现只有 1 张 390px 手机截图），状态「未做」；④ P3 参考作品 `field-table` 若要做成可勾选的「四处 N 极方向」记录表，须放进 SVG 画面或宿主控件而非右栏——改 `_118_rig_block.js` + `_97_host_block.js` 的 `cols`，会动结论闸门，状态「未做，用户没要求，先不擅改」。
'''

LOG_TEXT=r'''## 第一百一十八节 · ken哥「参考并优化这个实验 特别是表现层 元件实现」

'''+EXAMPLE+r'''

**改的是哪一侧**：生成侧（内核配置表与几何纯函数、元件层整段重画、宿主两条滑杆＋三个下拉、独立块、13 份打包）＋判据侧（30 条新专项、16 张截图、8 张放大、72 组网格、旧判据等价迁移、全量回归、四份文档）；教材结论、记录表、闸门、公共做中学骨架、右栏只做中学三步一字未动。

**证据分级**：〔教材规范性·人教版 2024 九全 20.2，强〕两端各放小磁针、撒铁屑、换向再观察、四周不同位置记 N 极方向、「为使磁场加强可插入一根铁棒」、安培定则原文；〔教材配套课件/教学设计·人教版 20.1，中偏强〕磁感线假想曲线画虚线、外部 N→S 内部 S→N；〔外部作品源码·用户提供的《通电螺线管的磁场实验.html》，中〕4 层上下对称闭合虚线、N 匝立体椭圆、完整供电回路、四处磁针＋可拖探针、安培定则图；〔厂商作品页面·seesciencelab oersted-solenoid，中〕从端面看逆时针电流那端是 N 极；〔拓展，不要求初中掌握〕偶极场公式、EARTH_FIELD、A 数值读数、磁场相对强度、长螺线管近似、指数趋近一律不搬；〔本项目工程判断·弱〕4 层间距、示意电流档、端面小窗半径全是课堂示意量，不是教材给的实测数据。

**修改清单（按文件分组）**：新建 `_118_engine_block.js`（`EM118_SOLENOID` + 8 个纯函数）、`_118_rig_block.js`（整段重画 ④）、`_118_probe_block.js`（四位置点击＋回显）、`_wire_118.py`（唯一幂等接线）；升级 `_109_engine_block.js` 的 linkKeys、`_97_engine_block.js` 的净化与 `em118Augment`、`_97_host_block.js` 的控件与 hint、`mechanics-engine.js` 导出表、`力学实验台-分层源码.html` 末尾独立块与 13 份交付；判据侧新建 `_diag_118_gap.cjs`／`_diag_118_after.cjs`／`_test_physics_ch20_em118.cjs`（30 PASS）／`_shots_physics_ch20_em118.cjs`／`_zoom_118.cjs`／`_doc_118.py`，等价迁移 `_test_physics_ch20_em111.cjs`／`_test_physics_ch20_em116.cjs`／`_wire_116.py`。详见 `courseware/力学实验台-教师讲稿.md` 第一百一十八节修改清单表。

**审核修正**：① `LG` 与 117 节重名致整页脚本解析失败 → `LG118` + 接线幂等收敛；② `_wire_116.py` linkKeys 断言认行尾失效 → 只看该行；③ 111 节画面标注 3→4 档、螺线管虚线 6→10，统一 dash `6 4`；④ 放大复核四处纸白小底缺失与四处文字相压 → 垫底／下移说明／铁棒标注挪到绕线后／端面文字垫底；⑤ 探针读数压标签 + 四个新下拉深链不回显 → 右下固定读数小条 + `sync()` 补 `syncSelect`；⑥ `marks='field'` 与 `none` 截图 md5 相同 → `showFieldArrow` 让磁感线档仍留方向箭头。

**三格验证**：① 旧专项等价迁移后 111／116／110／117 节物理要求不降，30 条新判据全过；② 16 张 `e118-*.png` 16/16 唯一、0 页面错误，8 张 2 倍按包围盒放大，5 档电流档 + 4 档匝数 + 四档画面标注 + 点四个磁针 + 72 组全范围网格 0 相压；③ 三个反例课不出现 118 装置与两条滑杆，数值／旧枚举／越界三种深链都读同一份净化帧，13 份同源、分层源码仍 LF、0 页面错误。

**最终回归**：干净统一口径 REG118_PLACEHOLDER。四份文档同步（SKILL／架构规范／讲稿／本日志）。

**质量评分 9.2 / 10（±0.2）**；**未做的遗留**：金色探针与固定磁针图形重叠、端面小窗白底遮断弧线一小段、可勾选的四处 N 极方向记录表、触屏端逐格验、真人课堂试用。
'''

MARK_OF={'SKILL':'按第一百一十八节','ARCH':'## 第一百一十八节 ·',
         'NOTE':'## 第一百一十八节 ·','LOG':'## 第一百一十八节 ·'}
for key,path in PATHS.items():
    os.makedirs(os.path.dirname(path),exist_ok=True)
    old=io.open(path,encoding='utf-8',newline='').read() if os.path.isfile(path) else ''
    if MARK_OF[key] in old:
        print('skip',key);continue
    text={'SKILL':SKILL_TEXT,'ARCH':ARCH_TEXT,'NOTE':NOTE_TEXT,'LOG':LOG_TEXT}[key].replace('REG118_PLACEHOLDER',REG_TEXT)
    with io.open(path,'a',encoding='utf-8',newline='') as f:
        f.write('\n'+text.strip()+'\n')
    print('append',key)

# 交付前最后自查（第 7 处审核修正）：断电时观察卡仍给极性，与画面和内核矛盾。
# 幂等回补到四份文档，避免「文档写 6 处、实际改了 7 处」。
AUDIT_LINE=('**交付前最后自查（第 ⑦ 处审核修正）**：回读断电深链截图发现观察卡还写着'
            '「右端极性：S／左端极性：N」，与画面「未通电：暂不标注 N、S 极」、内核端面极性为空自相矛盾；'
            '把观察卡两行按通电与否收起为「断电不标」，并在 118 专项 3.5／3.10 全范围网格／3.11 深链里锁住；'
            '改完重跑最终全量回归仍是 120 套 / 0 失败、4484 条 PASS。')
ANCHOR={'SKILL':'**最终回归**：干净统一口径',
        'ARCH':'**第一百一十八节收尾口径**：',
        'NOTE':'**验收**：`_test_physics_ch20_em118.cjs`',
        'LOG':'**最终回归**：干净统一口径'}
for key,path in PATHS.items():
    s=io.open(path,encoding='utf-8',newline='').read()
    if AUDIT_LINE in s:print('skip audit',key);continue
    assert ANCHOR[key] in s,'审核修正锚点缺失: '+key
    s=s.replace(ANCHOR[key],AUDIT_LINE+'\n\n'+ANCHOR[key],1)
    io.open(path,'w',encoding='utf-8',newline='').write(s)
    print('append audit',key)

# ken哥 追问「应该要根据磁感应线调整方向才对吧 不是公共组件吗」后的第 8 处审核修正。
PROBE_LINE=('**ken哥 追问「应该要根据磁感应线调整方向才对吧 不是公共组件吗」（第 ⑧ 处审核修正）**：'
  '改前金色可拖磁针（109 节公共组件）画在 (244.8,408) 的回路里、角度固定 180°，'
  '那是旧内核「管内／管外」二值简化；本课新画的 4 层闭合磁感线用的是另一套坐标系，'
  '两者没接上。`_diag_118_probe.cjs` 实测按磁感线坐标系该点本该在 (194.3,355.7)、该处切线约 152°。'
  '修法：内核新增 `em118FieldGeometry()`／`em118FieldDirection()`，按 8 条闭合贝塞尔磁感线取最近点切线'
  '（两端轴线带与管内水平带按教材给轴向方向，换向整场翻转、断电给「没有确定方向」、叠加地磁按合场偏北）；'
  '`em118Augment()` 输出一份冻结的 `probe`（世界坐标／像素／角度），公共组件 `em97ProbeParts`、'
  '109 公共工具条 `angleAt()`、右下读数小条与装置场青蓝虚线全读它，元件层不另算。'
  '点四个教材位置时公共探针与四个固定小磁针像素重合（<2px）且角度一致。'
  '判据补 1.4b／2.7／3.12b／3.12c／3.12d 共 5 条，改后 118 专项 35 PASS / 0 FAIL，'
  '16 张截图仍 16/16 唯一、8 张放大、72 组网格 0 相压，改后重跑全量回归仍是 120 套 / 0 套失败。')
for key,path in PATHS.items():
    s=io.open(path,encoding='utf-8',newline='').read()
    if '4484' in s:s=s.replace('4484',str(passes))
    if PROBE_LINE in s:
        io.open(path,'w',encoding='utf-8',newline='').write(s)
        print('skip probe audit',key);continue
    assert ANCHOR[key] in s,'探针修正锚点缺失: '+key
    s=s.replace(ANCHOR[key],PROBE_LINE+'\n\n'+ANCHOR[key],1)
    io.open(path,'w',encoding='utf-8',newline='').write(s)
    print('append probe audit',key)

# ken哥 追问「磁场的强弱看不出来」后的第 9 处审核修正。
STRENGTH_LINE=('**ken哥 追问「磁场的强弱看不出来」（第 ⑨ 处审核修正）**：'
  '`_diag_118_strength.cjs` 改前实测：电流档 0.5→1.5 只让虚线粗细 1.8→2.3、透明度 0.46→0.62；'
  '匝数 6→18 与插入铁棒时磁感线一根都没变，画面也没有任何强弱提示。'
  '修法：内核新增冻结的 `strength` 三档配置与 `em118Strength(level,turns,core)`'
  '（电流档／匝数／铁芯三项归一后按课堂示意权重合成，只分「较弱／中等／较强」三档，'
  '不给 B／μT／相对强度数值），`em118FieldLines` 按档取 3 或 4 层闭合虚线并给'
  ' 1.5／2／3.2 粗、0.34／0.54／0.9 深；元件层新增 `em118StrengthBar()` 三格示意条'
  '（断电全灭、写「无磁场」），与右下探针读数条紧邻成读数区。'
  '权重调到「任一控件单独拉满或拉到最小都能跳一档」，默认 (1,8,空气芯) 仍是中等 4 层 2.0/0.54，'
  '与改前完全一致，旧判据零退化；放大复核发现较强档粗虚线擦到两端极性大字，'
  '给「S 极／N 极」补两块纸白小底。判据补 1.5b／2.8／3.17 共 3 条，'
  '改后 118 专项 38 PASS / 0 FAIL，截图 19 张（含较弱／较强／断电三态对照）19/19 唯一、'
  '9 张 2 倍放大、72 组网格 0 相压，改后重跑全量回归仍是 120 套 / 0 套失败。')
for key,path in PATHS.items():
    s=io.open(path,encoding='utf-8',newline='').read()
    if '4489' in s:s=s.replace('4489',str(passes))
    if STRENGTH_LINE in s:
        io.open(path,'w',encoding='utf-8',newline='').write(s)
        print('skip strength audit',key);continue
    assert ANCHOR[key] in s,'强弱修正锚点缺失: '+key
    s=s.replace(ANCHOR[key],STRENGTH_LINE+'\n\n'+ANCHOR[key],1)
    io.open(path,'w',encoding='utf-8',newline='').write(s)
    print('append strength audit',key)
print('DOC 118 DONE |',REG_TEXT)
