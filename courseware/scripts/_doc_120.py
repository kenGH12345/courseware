# LAYOUT-SHIM: SD=scripts, ROOT=project root
import os as _os
SD=_os.path.dirname(_os.path.abspath(__file__))
ROOT=_os.path.dirname(SD)
# -*- coding: utf-8 -*-
"""第一百二十节四份文档同步（ken哥「视觉 功能都要参考」）。
追加式、幂等；回归真值直接读 /tmp/reg_120_final 汇总，不手填、不改 119 节历史数字。"""
import io, os, glob, sys
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REG_DIR=sys.argv[1] if len(sys.argv)>1 else r'C:/Users/kenzheng/AppData/Local/Temp/reg_120_final'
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
REG_TEXT=('**%d 套通过 / %d 套失败**（`/tmp/reg_120_final/`，新增 `_test_physics_ch20_em120.cjs` 38 条后 '
          '由 120 套变 %d 套；%d rc 全 0、0 行 `^FAIL`、0 node 异常、%d 条行首 `^PASS `）'
          %(len(rcs)-len(badrc),len(badrc),len(rcs),len(rcs),passes)) if not badrc and not fails and not errs else \
         ('**回归未完成/未全绿**：rc=%d badrc=%s FAIL=%d errs=%s'%(len(rcs),badrc[:6],len(fails),errs[:6]))

PATHS={
 'SKILL':r'C:/Users/kenzheng/.workbuddy/skills/interactive-courseware-builder/SKILL.md',
 'ARCH':r'C:/Users/kenzheng/.workbuddy/skills/interactive-courseware-builder/references/custom-sim-architecture.md',
 'NOTE':os.path.join(ROOT,'courseware','力学实验台-教师讲稿.md'),
 'LOG':os.path.join(ROOT,'.workbuddy','memory','2026-12-11.md'),
}

EXAMPLE=r'''**一节课的具体例子（改前产物长什么样 vs 改后产物长什么样）**：九全 20.2《探究通电螺线管外部的磁场分布》，教材第一步「在螺线管两端各放一根小磁针，在有机玻璃板上均匀撒铁屑，通电后轻敲玻璃板，观察铁屑的排列」。改前：画面只有 8 个平面椭圆当线圈，控件只有 3 个下拉（教材步骤／绕线方向／电流方向），观察卡写「铁屑排列：与条形磁体相似」「铁屑能定方向为 1：不能」——学生看不见铁屑、看不见电源开关、也没法把小磁针挪到别处。改后同一屏：有机玻璃板里铺 129 粒短铁屑线（通电沿磁感线方向排、断电杂乱但同一帧稳定），铜色立体螺线管接完整电池/开关/保护电阻回路，四个位置各放一支固定小磁针，另有一支可拖的金色探针，右侧写「教材顺序：先铁屑显形状 → 放小磁针看方向 → 再打开磁感线核对（虚线、假想，不是实验长出来的）」，控件多出通断、磁感线/铁屑显示开关、四个探针预设；点「磁感线开／关」才出现 8 条闭合虚线加管内 1 条。九全 20.3《探究电磁铁磁性强弱与什么因素有关》改前同样只有 4 个下拉和 8 个平面椭圆；改后是 A、B 两台并排的竖立铁芯与椭圆绕线、每侧 18 枚回形针、相对强弱示意条和判定卡，点「只改电流」后 A 吸起 12 枚、B 吸起 18 枚，判定卡写「控制变量法 · 只改变了电流：B 更强」，状态栏与读数卡也从旧的「吸起大头针 24 枚」改成「A（教材基准组）吸起 12 枚、B（当前组）吸起 18 枚」，做中学记录表记的也是 18 枚。'''

SKILL_TEXT=EXAMPLE+r'''

**ken哥 说「视觉 功能都要参考」时按第一百二十节**：改的是**生成侧（120 内核配置表与两套纯函数帧注入、⑤⑥ 元件画法整段重画、宿主控件与独立交互块、导出表、13 份打包）＋判据侧（38 条新专项、2 条放大复核收口、20 张截图、17 张 2 倍放大、全量回归与四份文档）**。① **他给的方向成立，但规格不等于完备方案**：先按他说的把参考页《探究通电螺线管磁场与电磁铁磁性强弱.html》的视觉和功能搬过来，再查外部证据回补——〔教材规范性·人教版 2024 九全 20.2 实验／20.3 探究，强〕教材顺序是「撒铁屑轻敲 → 看铁屑排列 → 放小磁针记 N 极方向 → 改电流方向」，探究磁性强弱用**转换法（吸起大头针/曲别针多少）**和**控制变量法（每次只改一个条件）**；〔教材配套课件/教学设计·中偏强〕磁感线是假想曲线，应先看铁屑与小磁针再打开磁感线核对；〔外部作品源码·用户提供的 HTML，中〕给出铁屑显影＋闭合磁感线＋立体线圈＋完整回路＋金色可拖探针，以及 A/B 并排＋回形针＋快捷对照＋记录表。所以实现为**磁感线默认不显示、铁屑默认显示**，三个快捷对照分别只改电流／只改匝数／只改插入的棒，同时改多项时判定卡写「不能仅据此判断」。② **教材边界**：参考页里的 `EARTH_FIELD=.06`、偶极场公式、`tan α`、`strength=current*(turns/12)*(iron?3:1)`、`0.00` 相对强度、`stepAngle/stepValue` 指数趋近、A 数值读数、深色右栏/判断练习/教师提示**一律不搬**；A/B 并排标为「对照示意，不是教材原装置照片」，教材匝数对照原装置是把不同匝数电磁铁串联保证电流相等，只写在讲稿里不改成课本结论。③ **放大复核抓到一处真脱节**：只改电流时画面 A 12 枚、B 18 枚，下方状态栏与三张读数卡却还是旧单组的「吸起大头针 24 枚」（旧示意量未封顶），做中学记录表也会记 24 枚；把状态栏文本、读数卡、记录行全改成读同一帧的 A/B 枚数，并补 2.8／3.10b 两条判据锁住。④ **判据侧**：`_test_physics_ch20_em120.cjs` **38 PASS / 0 FAIL**；`_test_physics_ch20_em109.cjs` 2.7 等价迁移后 31 PASS / 0 FAIL；20 张 `shots/e120-*.png` 20/20 唯一、0 页面错误，17 张 2 倍放大；**最终回归**：干净统一口径 REG120_PLACEHOLDER。

- 两个探究实验参考作品迁移版（第一百二十节）：新增 `_120_engine_block.js`／`_120_rig_block.js`／`_120_strength_block.js`／`_120_lab_block.js`／`_wire_120.py`／`_diag_120_gap.cjs`／`_diag_120_after.cjs`／`_test_physics_ch20_em120.cjs`／`_shots_physics_ch20_em120.cjs`／`_zoom_120.cjs`／`_doc_120.py`；升级 `_97_engine_block.js`／`_97_host_block.js`／`_97_elements_block.js`／`_109_engine_block.js`（linkKeys）／`_test_physics_ch20_em109.cjs`（等价迁移）／`_wire_120.py`（幂等断言）。唯一接线入口仍是 `_wire_120.py`（内含 `_wire_118.py` 全链与 `_wire_109.py` 重打包）。
'''

ARCH_TEXT=r'''## 第一百二十节 · 两个教材探究实验：参考作品的视觉与功能同时落地

1. **先定改的是哪一侧**：两套元件画法整段重画、120 内核配置表与纯函数、宿主控件与独立交互块、13 份打包是**生成侧**；38 条专项、20 张截图、17 张 2 倍放大、旧判据等价迁移、全量回归是**判据侧**。教材结论、做中学结论闸门、公共做中学骨架、右栏只做中学三步一字未动。
2. **先按用户方向搭，再查外部证据回补差距**：用户说「视觉 功能都要参考」。参考页源码有 `drawFilings/drawFieldLines/drawCircuit1/drawSolenoid1/compassItems/positionProbe/draw1`（实验一）与 `strengthLayout/drawPaperclip/drawElectromagnet/draw2/compareNow/renderRecords`（实验二），控件含通断、换向、复位、磁感线/铁屑开关、电流 range、四个探针预设、A/B 同时通电、恢复相同条件、记录/清空、三个快捷对照。改前实测两课各只有 3~4 个下拉、8 个平面椭圆、0 磁感线虚线、0 可拖探针、0 A/B 对照、0 记录判定。差距按教材顺序补齐〔人教版 2024 九全 20.2 实验／20.3 探究，强〕：先铁屑显形状 → 放小磁针看方向 → 再打开磁感线核对（虚线、假想，不是实验长出来的）；用转换法（吸起多少）与控制变量法（每次只改一个条件）。
3. **同章三课共用一套装置表现**：实验一直接复用 118 节已放大复核过的 `em118FieldParts/CircuitParts/CoilParts/NeedleParts` 与 `em118FieldLines/Coil/Circuit/Needles/FieldDirection`，再加 `em120FilingsParts/em120GlassParts/em120ReadoutParts/em120OrderParts`；铁屑角度由 `em118FieldDirection(...)` 给，断电用 `em120Hash(seed)*2π` 给无规则但同帧稳定的方向。参数净化新增 `power/showLines/showFilings/probeKey/x/y` 与 `power/preset`，`em120Augment()` 把 `field/inner/filings/coil/circuit/needles/probe` 与 `a/b/compare/pinsA/pinsB` 挂到 `F.em120`，元件层只读不算。
4. **教材边界靠配置与判据双重隔离**：`EM120_EXPLORE` 冻结配色、铁屑网格、四个探针预设、A/B 布局、教材基准组与三条快捷对照；`em120Compare()` 只返回 `same`／单变量／`multi` 三种判定，`em120Pins()` 与 `emPhysics('electromagnet')` 同一份示意算法 `4*I*N*C` 且封顶 `maxPins=18`。参考页的高中定量式、A 数值读数、相对强度 `0.00`、指数趋近动画、深色右栏与判断练习不进画面、不进记录表、不进结论闸门；1.6 判据剥掉注释后逐项扫描这些词。
5. **放大复核抓到一处真脱节（已修）**：只改电流时画面 A 12 枚、B 18 枚，但状态栏和三张读数卡仍是旧单组 `R.pins=24`（109 节封顶到 24，120 节画面每侧最多 18），`emRecord` 也会记 24 枚。修法是 `em120Augment()` 末尾覆盖本帧 `F.statusText`，`emReadout('electromagnet')` 改成三张卡分别读 `F.em120.pinsA/pinsB` 与是否插铁棒，`emRecord` 的「吸起大头针 / 示意」改读 `F.em120.pinsB`；因 `em120Augment` 在 `F.readout=emReadout()` 之前执行，同一帧的 A/B 枚数能一路贯通到 `emSolve()` 的 `r.text`。2.8 与 3.10b 两条判据分别从内核与真人界面锁住。
6. **接线与深链**：`_wire_120.py` 先走 `_wire_118.py` 全链、再把 `_120_engine_block.js` 幂等接回 `_109_engine_block.js` 的 120 标记之后，改 `_97_engine_block.js` 参数净化/读数/记录、`_97_host_block.js` defaults 与 controls、整段替换 `_97_elements_block.js` ⑤⑥、追加 `_120_lab_block.js`、补导出表，最后 `_wire_109.py` 重打包 13 份。109 节的 `restore()` 只服务 `EM109_EXPLORE.kinds` 的 8 课，这两课不在其中，所以 `_120_lab_block.js` 自带 `restore()`，只补自己的 12 个键，且只给 `probeKey`/`preset` 时会按预设补齐坐标或 B 条件。
7. **证据分级**：〔教材规范性·人教版 2024 九全 20.2 实验／20.3 探究，强〕撒铁屑轻敲、四个位置记 N 极方向、改电流方向、转换法与控制变量法；〔教材配套课件/教学设计·中偏强〕双显影顺序、磁感线是假想曲线用虚线画；〔外部作品源码·用户提供的 HTML，中〕两套表现层与交互清单；〔本项目工程判断·弱〕铁屑步长 `.36/.34`、129 粒、`maxPins=18`、A/B 并排排版都是课堂示意量；〔本项目实测·最强〕`_diag_120_gap.cjs` 改前清点、`_diag_120_after.cjs` 改后逐格、38 条专项与 121 套回归。

**第一百二十节收尾口径**：`_test_physics_ch20_em120.cjs` **38 PASS / 0 FAIL**；20 张 `shots/e120-*.png` 20/20 唯一、0 页面错误；17 张 2 倍放大；0 文字相压、0 页面错误；13 份交付重打包、分层源码仍 LF；最终干净统一口径全量回归 REG120_PLACEHOLDER。
'''

NOTE_TEXT=r'''## 第一百二十节 · ken哥「视觉 功能都要参考」

'''+EXAMPLE+r'''

**改的是哪一侧**：生成侧（120 内核配置表与两套纯函数帧注入、⑤⑥ 元件画法整段重画、宿主控件与独立交互块、导出表、13 份打包）＋判据侧（38 条新专项、2 条放大复核收口、20 张截图、17 张 2 倍放大、109 旧判据等价迁移、全量回归、四份文档）。**教材结论、做中学结论闸门、公共做中学骨架、右栏只做中学三步一字未动**。

**外部证据回补（他给的方向成立，但规格不等于完备方案）**：〔教材规范性·人教版 2024 九全 20.2 实验，强〕「在有机玻璃板上均匀撒铁屑，通电后轻敲玻璃板，观察铁屑的排列」「在螺线管两端各放一根小磁针，记下 N 极方向」「改变电流方向，再看」；〔教材规范性·人教版 2024 九全 20.3 探究，强〕用吸起大头针/曲别针多少比较磁性强弱（转换法）、每次只改一个条件（控制变量法），教材匝数对照的原装置是把不同匝数电磁铁串联以保证电流相等；〔教材配套课件/教学设计·人教版 20.1/20.3，中偏强〕先看铁屑与小磁针再打开磁感线核对，磁感线是假想曲线用虚线画、每条一箭头；〔外部作品源码·用户提供的 HTML，中〕铁屑显影＋闭合磁感线＋立体线圈＋完整回路＋金色可拖探针、A/B 并排＋回形针＋相对强弱示意条＋快捷对照＋记录表。据此**磁感线默认不显示、铁屑默认显示**，实验二 A 固定为教材基准组、B 为当前组，并排装置标为「对照示意，不是教材原装置照片」。参考页里的地磁场常数、偶极场公式、`tan α`、A 数值读数、相对强度 `0.00`、指数趋近动画、深色右栏与判断练习一律不搬。

### 修改清单

| 文件 | 位置 | 改前 → 改后 | 为什么 |
| --- | --- | --- | --- |
| `_120_engine_block.js`（新建） | `EM120_EXPLORE` 与 `em120Hash/Filings/Compare/Pins/Unit/Observation/Augment` | 无 → 冻结配置表＋两课帧内过程量 `F.em120` | 一帧一份；画面、读数、判定、观察读同一份纯函数 |
| `_120_rig_block.js`（新建，替换 `_97_elements_block.js` ⑤） | `em97SolenoidDistributionRigPaint` | 8 个平面椭圆 → 玻璃板＋129 粒铁屑＋复用 118 立体线圈/回路/四磁针＋金色可拖探针＋教材顺序卡与读数卡 | 把参考作品实验一的表现层真搬过来，装置不另画一套 |
| `_120_strength_block.js`（新建，替换 ⑥） | `em97ElectromagnetRigPaint` | 8 个平面椭圆 → A/B 两台竖立铁芯＋横向椭圆绕线＋各 18 枚回形针＋示意条＋判定卡 | 转换法的「吸起多少」要能看见、能比较 |
| `_120_lab_block.js`（新建） | 末尾独立交互块 | 无 → 通断／显示开关／四个探针预设／三个快捷对照／记录与清空／深链 `restore()` | 功能骨架落地；右栏 `#inquirySide` 不动 |
| `_97_engine_block.js` | 参数净化、`emFrame` 末尾、`emReadout`、`emRecord` | 3~4 个枚举 → 追加 `power/showLines/showFilings/probeKey/x/y/preset`；读数卡「吸起大头针 / 枚（示意）24」→「A 吸起 12／B 吸起 18」；记录行 24 → B 组同源枚数 | 放大复核抓到的读数与画面脱节 |
| `_97_host_block.js` | 两课 `defaults`／`controls` | 3/4 个下拉 → 追加显示开关、探针位置、同时通断、快捷对照下拉 | 控件配置化，旧教材四步与旧枚举一字不动 |
| `_109_engine_block.js` | `linkKeys` | 末尾 `'probeKey'],` → `'showLines','showFilings','preset','probeKey'],` | 深链键同源，不破坏 118 节旧断言 |
| `_wire_120.py`（新建） | 全文 | 无 → 唯一幂等接线入口＋回读断言（含 A/B 读数同源） | 不吞 118 全链，声称的改动回读核对 |
| `_test_physics_ch20_em120.cjs`（新建） | 38 条 | 无 → 生成侧／内核／真人逐格／24 组网格／深链／反例／0 页面错误 | 把新形态锁住 |
| `_test_physics_ch20_em109.cjs` | 2.7 | 旧 `F.em109.grid` 判据 → 验 `em120FilingsParts/em120Filings/em118FieldDirection` 与 129 粒、8 条线 | 等价迁移，物理要求不降 |
| `_shots_physics_ch20_em120.cjs`／`_zoom_120.cjs`（新建） | 全文 | 无 → 20 张截图、17 张 2 倍放大 | 逐格可目视复核 |
| `_diag_120_gap.cjs`／`_diag_120_after.cjs`／`_doc_120.py`（新建） | 全文 | 无 → 改前清点、改后逐格、四份文档追加 | 判据侧实证与真值同步 |

**审核修正（与首次改动区分）**：① 首次重打包后页面空白，`EM120_EXPLORE is not defined`，因元件层直接引用内核裸常量 → 元件层改为只读帧内 `O.palette/O.layout/O.ranges` 或既有 `EM118_SOLENOID`。② 文字相压两处：教材顺序卡挪到右侧观察卡下方、探针读数卡下移、A/B 标题下移、托盘标签收短并垫纸白小底。③ A/B 对照起点不自洽：`em120Pins()` 用 `3*I*N*C`、正式内核 `R.pins` 用 `4*I*N*C`，改成同一份并给 `pinsB` 封顶 18。④ 铁屑照搬参考页步长到 596px 画板只剩 51 粒，改 `.36/.34` 后 129 粒。⑤ 深链复原失效（109 的 `restore()` 不覆盖这两课），补 `_120_lab_block.js` 自己的 `restore()`。⑥ 放大复核发现状态栏/读数卡/记录表仍是旧单组 24 枚，见上表；补 2.8 与 3.10b 判据。⑦ 放大脚本自身取景框错位：点按钮后左栏变高把画板挤下去，`clip` 落到控件区；改成每次取框前滚到顶、记录表用元素截图。⑧ 专项脚本首版语法错误与三处判据写法（布尔 vs 数字、把时间参数 `u` 当相位、断电却要求针数 >0）属判据侧修正，不是课件 bug。

### 验收与评分

**验收**：`_test_physics_ch20_em120.cjs` **38 PASS / 0 FAIL**；`_test_physics_ch20_em109.cjs` 等价迁移后 31 PASS / 0 FAIL；20 张 `shots/e120-*.png` 20/20 唯一、0 页面错误；17 张 2 倍放大且 17/17 唯一；`getBBox()` 0 文字相压；改前/改后逐格实证（`_diag_120_gap.cjs`／`_diag_120_after.cjs`）；三个反例课、24 组全范围网格、数值与越界深链、13 份同源、分层源码 LF；最终干净统一口径全量回归 REG120_PLACEHOLDER。

**质量评分 9.3 / 10（±0.2）**：用户要的「视觉」与「功能」都真搬了（129 粒铁屑、立体线圈、完整回路、四磁针＋可拖探针；A/B 并排、回形针、示意条、判定卡、快捷对照、记录表），且同章三课复用 118 节同一套装置表现不放飞；教材顺序（先铁屑后磁感线）、控制变量法/转换法、假想虚线规矩、右栏纯净性都守住；放大复核抓到并修掉「画面 A12/B18、状态栏却写 24」的真脱节，38 条判据与 121 套回归全绿是加分。扣分在：金色探针默认落在「右端外」，与那支固定小磁针图形重叠（119 节就标过的遗留）；铁屑是 129 粒静态短线取向，没有「通电轻敲后逐粒转向」的相位动画；390px 窄屏只做了两张默认截图、未逐格验；A/B 并排毕竟是对照示意不是教材原装置照片；真人课堂试用未做。

**优化点（带具体改法／优先级／状态）**：① P1 金色探针与固定磁针重叠时让当前预设对应的那支固定磁针淡出——改 `_120_rig_block.js` 里 `em118NeedleParts` 与 `em97ProbeParts` 的调用处按 `O.probeKey` 判，补 `_zoom_120.cjs` 同框放大与 3.4 网格，状态「未做（119 节遗留）」；② P2 铁屑做成「轻敲后逐粒转向」——`_97_engine_block.js` 的 `emFrame` 已挂 `F.filingsU`，改 `_120_engine_block.js` 的 `em120Filings()` 接相位、`_120_rig_block.js` 插值角度，状态「未做」；③ P2 窄屏逐格验——`_shots_physics_ch20_em120.cjs` 补手机四个探针预设与三个快捷对照，状态「部分做（只做了两张默认窄屏）」；④ P3 教材匝数对照原装置是「不同匝数电磁铁串联保证电流相等」，可在讲稿补一句装置说明，会动教材结论表述，用户没要求，状态「未做，先不擅改」。
'''

LOG_TEXT=r'''## 第一百二十节 · ken哥「视觉 功能都要参考」

'''+EXAMPLE+r'''

**改的是哪一侧**：生成侧（120 内核配置表＋两套纯函数帧注入、⑤⑥ 元件画法整段重画、宿主控件与独立交互块、导出表、13 份打包）＋判据侧（38 条新专项、2 条放大复核收口、20 张截图、17 张 2 倍放大、109 判据等价迁移、全量回归、四份文档）；教材结论、记录表闸门、公共做中学骨架、右栏只做中学三步一字未动。

**证据分级**：〔教材规范性·人教版 2024 九全 20.2 实验／20.3 探究，强〕撒铁屑轻敲、四个位置记 N 极方向、改电流方向、转换法与控制变量法、匝数对照串联保电流相等；〔教材配套课件/教学设计·中偏强〕双显影顺序、磁感线是假想曲线用虚线、每条一箭头；〔外部作品源码·用户提供的 HTML，中〕两套表现层与交互清单；〔本项目工程判断·弱〕铁屑 129 粒、每侧 18 枚回形针、A/B 并排排版都是课堂示意量；〔本项目实测·最强〕改前清点与改后逐格、38 条专项与 121 套回归。参考页的地磁场常数、偶极场公式、`tan α`、A 数值读数、相对强度 `0.00`、指数趋近、深色右栏与判断练习一律不搬。

**修改清单（按文件分组）**：新建 `_120_engine_block.js`／`_120_rig_block.js`／`_120_strength_block.js`／`_120_lab_block.js`／`_wire_120.py`／`_diag_120_gap.cjs`／`_diag_120_after.cjs`／`_test_physics_ch20_em120.cjs`／`_shots_physics_ch20_em120.cjs`／`_zoom_120.cjs`／`_doc_120.py`；升级 `_97_engine_block.js`（参数净化＋读数/记录同源）、`_97_host_block.js`、`_97_elements_block.js` ⑤⑥、`_109_engine_block.js` linkKeys、`_test_physics_ch20_em109.cjs` 2.7 等价迁移；13 份交付重打包。详见 `courseware/力学实验台-教师讲稿.md` 第一百二十节修改清单表。

**审核修正**：页面空白（`EM120_EXPLORE is not defined`）→ 元件层改读帧内配置；两处文字相压 → 顺序卡/读数卡/标题/托盘标签移位收短；A/B 起点不自洽 → 针数算法同源并封顶 18；铁屑只剩 51 粒 → 步长改 `.36/.34` 得 129 粒；深链复原失效 → 独立块自带 `restore()`；放大复核抓到状态栏/读数卡/记录表仍写旧单组 24 枚 → 全改读 `F.em120.pinsA/pinsB` 并补 2.8／3.10b；放大脚本取景框错位 → 取框前滚到顶、记录表用元素截图；专项脚本语法错与三处判据写法修正属判据侧。

**三格验证**：① 旧题前后对照＝`_diag_120_gap.cjs` 改前（3/4 下拉、8 椭圆、0 磁感线/探针/A-B/记录）与 `_diag_120_after.cjs` 改后逐格；② 新题迁移＝四个探针预设、换向、改绕线、断电、三个快捷对照、24 组全范围网格、数值/越界/旧枚举深链都在 38 条判据里；③ 反例测试＝三个反例课不出现 120 装置与控件、同时改多项给「不能仅据此判断」、断电 0 枚 0 条，0 页面错误。

**最终回归**：干净统一口径 REG120_PLACEHOLDER。四份文档同步（SKILL／架构规范／讲稿／本日志）。

**质量评分 9.3 / 10（±0.2）**；**未做的遗留**：金色探针与固定磁针图形重叠、铁屑无逐粒转向动画、390px 窄屏未逐格验、A/B 是对照示意不是教材原装置照片、真人课堂试用。
'''

MARK_OF={'SKILL':'两个探究实验参考作品迁移版（第一百二十节）',
         'ARCH':'## 第一百二十节 ·',
         'NOTE':'## 第一百二十节 ·','LOG':'## 第一百二十节 ·'}
for key,path in PATHS.items():
    os.makedirs(os.path.dirname(path),exist_ok=True)
    old=io.open(path,encoding='utf-8',newline='').read() if os.path.isfile(path) else ''
    if MARK_OF[key] in old:
        print('skip',key);continue
    text={'SKILL':SKILL_TEXT,'ARCH':ARCH_TEXT,'NOTE':NOTE_TEXT,'LOG':LOG_TEXT}[key].replace('REG120_PLACEHOLDER',REG_TEXT)
    with io.open(path,'a',encoding='utf-8',newline='') as f:
        f.write('\n'+text.strip()+'\n')
    print('append',key)
# 回读核对：四份都带新章标记、回归真值字符串一致、119 节历史数字没被改
for key,path in PATHS.items():
    s=io.open(path,encoding='utf-8',newline='').read()
    assert MARK_OF[key] in s,'文档未同步: '+key
    assert REG_TEXT in s,'回归真值不一致: '+key
print('DOC 120 DONE |',REG_TEXT)
