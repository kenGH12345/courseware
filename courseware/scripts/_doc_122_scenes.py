# LAYOUT-SHIM: SD=scripts, ROOT=project root
import os as _os
SD=_os.path.dirname(_os.path.abspath(__file__))
ROOT=_os.path.dirname(SD)
# -*- coding: utf-8 -*-
"""第一百二十二节追问补做（ken哥「这两个没优化啊」）四份文档同步。
追加式、幂等；回归真值直接读指定目录汇总，不手填、不改 122 节历史数字。"""
import io, os, glob, sys
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REG_DIR=sys.argv[1] if len(sys.argv)>1 else r'C:/Users/kenzheng/AppData/Local/Temp/reg_122_scenes_final2'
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
REG_TEXT=('**%d 套通过 / %d 套失败**（`/tmp/reg_122_scenes_final2/`，122 专项由 31 条补到 37 条后仍 %d 套；'
          '%d rc 全 0、0 行 `^FAIL`、0 node 异常、%d 条行首 `^PASS `）'
          %(len(rcs)-len(badrc),len(badrc),len(rcs),len(rcs),passes)) if not badrc and not fails and not errs else \
         ('**回归未完成/未全绿**：rc=%d badrc=%s FAIL=%d errs=%s'%(len(rcs),badrc[:6],len(fails),errs[:6]))

PATHS={
 'SKILL':r'C:/Users/kenzheng/.workbuddy/skills/interactive-courseware-builder/SKILL.md',
 'ARCH':r'C:/Users/kenzheng/.workbuddy/skills/interactive-courseware-builder/references/custom-sim-architecture.md',
 'NOTE':os.path.join(ROOT,'courseware','力学实验台-教师讲稿.md'),
 'LOG':os.path.join(ROOT,'.workbuddy','memory','2026-12-11.md'),
}

EXAMPLE=r'''**一节课的具体例子（改前产物长什么样 vs 改后产物长什么样）**：九全 20.4《如何让通电线圈连续转动下去》里点开「01 通电导线受力」这个场景。改前（实测 `_diag_122_scenes.cjs`）：画面是一个深灰 U 形蹄形框，两条灰色横线当导轨，一根橙色竖线当导线 ab，一个红色「受力 F」箭头，左下角一个画着电池的小方框，全屏 25 个文字、1 个箭头；**0 个立体磁极箱、0 个三画板、0 个可点开关、0 个完整供电回路、0 个可拖命中**，右上小窗和右下「此刻状态」卡都不存在，状态栏却写着「换向器（两个铜半环＋电刷）：线圈能连续转动，转向顺时针」——讲的是第三个场景的事。改后同一场景：三块纸白画板——「① 立体装置 · 两根导轨、导线 ab 与供电回路」里是 3D 斜投影的红色 N／蓝色 S 磁极箱、5 条水平虚线磁感线各带一个方向箭头、两根金属导轨与铜色导线 ab（a、b 两端标好）、红色「受力 F」箭头、一整圈棕色供电回路（左边「电路开关／闭合」可点框、底边电池两竖线、下方两个硬金属丝支架）、金色可拖手柄；右上「② 俯视 · 看受力方向」小窗画两条导轨与红色受力箭头、写「受力 F 向右（示意）」；右下「③ 此刻状态」卡写「场景：01 通电导线受力（20.4 演示）／电路：闭合（点开关可断开）／此刻：导线 ab 受磁场力向右」，底部提示「拖画面可移动 ab」。点画面开关，框变「断开」、回路变灰、受力箭头消失、状态卡与状态栏一起写「电路断开：导线 ab 中没有电流，没有磁场力」；拖金色手柄，导线 ab 沿导轨左右移动。**「02 通电线圈扭转」同样从旧深灰蹄形框换成了这套三画板 + 透视铜线圈 + 平衡位置虚线 + 顶视「两力不共线」小窗 + 完整回路**；只有「03 直流电动机」才多出两个铜半环换向器与电刷。三场景的教材装置仍各不相同，没有把课本演示换成自创装置。'''

SKILL_TEXT=EXAMPLE+r'''

**ken哥 拿截图指出「这两个没优化啊」时按第一百二十二节追问补做**：改的是**生成侧（122 帧注入加 ① 导轨几何、⑨ 元件画法三场景分发、状态栏按场景写、深链补 field 键、接线断言锁三场景）＋判据侧（专项由 31 条补到 37 条、改前/改后场景诊断、24 组相压扫描、27 张截图、28 张 2 倍放大、全量回归与四份文档）**。① **先认边界错，不是补内容**：上一轮我自己把「只优化默认第 ③ 场景」写成「三场景零退化」当验收优点，那是我划的边界，不是他要的。改前实证：① ② 两个场景 0 个立体磁极箱／0 个三画板／0 个可点开关／0 个完整回路，只有旧深灰蹄形框和 1/2 个箭头，25 个文字；参考课 coilTwist 有 2 个磁极箱、顶视窗、可拖命中、8 个箭头、41 个文字。② **真同源**：三场景一律走 `em122StageParts(O)+em122TopParts(O,lb)+em122NoteParts(O)`，同一份 `F.em122` 帧里按 `scene` 分发装置——`em122WireBody`（① 导轨＋导线 ab）、`em122CoilBody`（② ③ 透视铜线圈，② 多平衡位置虚线、③ 多力矩弯箭头）、`em122TopWire／em122TopCoil／em122TopParts` 三种小窗；`em122CircuitParts` 只在 ③ 画换向器，① ② 画教材的两个硬金属丝支架，不冒出铜半环；`em122Observation` 给三套状态卡文字；工具条提示也按场景写，不再叫人去点铜半环。③ **判据侧跟着升级，不许再把「零退化」当优化**：3.9 从「三场景零退化」改成「三场景都按参考作品优化」，真人格检查每个场景的三画板／2 磁极箱／公共开关／完整回路／拖手柄／5 虚线／状态卡／0 相压；新增 2.7 状态栏不串课、3.16 ① ② 点开关真断电、3.17 ① ② 拖画面真的动、3.18／3.19 磁极调换与默认态一一对应；3.14 旧判据假定「①② 没有开关（swOn===null）」正是没优化时的形态，改为三场景一律 `closed===swOn`。④ **放大复核抓到五处真脱节（已修）**：「两根金属导轨」标签与导线 a 的字母相压 → 抬到 yT-30；`field=Sup` 只把箭头与标注反向、立体磁极箱仍写左 N 右 S → 箱体字母与配色一起换；箭头 tip 正负写反 → 改成 S2N 时向左；标注「水平方向 S → N」容易读反 → 改成「左 S 右 N，磁场向左」这种讲人话的写法；支架／换向器标签原先居中在电刷竖线正中被导线穿过 → 挪到左下空白，并用 3.20 的 bbox 扫描判据锁住三场景。⑤ **顺手补的结构缺口**：`field` 此前不在 `linkKeys`，磁极调换无法通过 URL 还原；插在键表中间而不改尾部 `'probeKey'],`，118/120/121 前段接线断言仍成立；状态栏按 `q.scene` 写，① 讲导线 ab 受力、② 讲平衡位置、③ 才讲换向器与连续转动；`_wire_122.py` 加断言 `em122StageParts(O)+...` 恰好出现 3 次，把「三场景都优化」锁进接线。⑥ **全量回归抓到两处连带问题（已修）**：`_test_physics_ch20_em109.cjs` 2.5 还认旧 `em97Horseshoe` 画法 → 等价迁移为「立体磁极箱读同一份 `O.field`，箱体字母配色／虚线箭头／画面标注一起反向」，并要求 `F.em122.field` 与控件同源，物理要求不降反升；`linkKeys` 补 `field` 后 `?exp=wireForce&field=Sup` 第一次真还原，暴露 111 节 3.10 的 ov4 格旧相压（「两根金属导轨」与导线 a 的字母）→ 标签抬到 y=196，两个磁极态都不撞。⑦ 判据侧：`_test_physics_ch20_em122.cjs` **37 PASS / 0 FAIL**；27 张 `shots/e122-*.png` 27/27 唯一、0 页面错误；28 张 2 倍放大；24 组（3 场景 × 2 通断 × 2 办法 × 2 标注档）0 文字相压；**最终回归**：REG122S_PLACEHOLDER。

- 三场景同源优化（第一百二十二节追问）：升级 `_122_engine_block.js`（`wire` 几何与 `abX` 帧注入、`em122Observation` 三场景）、`_122_rig_block.js`（`em122WireBody/CoilBody/TopWire/TopCoil` 分发、磁极箱随 field 换、状态卡场景锚点）、`_122_lab_block.js`（工具条按场景）、`_97_engine_block.js`（状态栏按场景）、`_109_engine_block.js`（linkKeys 补 `field`）、`_wire_122.py`（幂等接线终态守卫与三场景断言）、`_test_physics_ch20_em122.cjs`／`_shots_physics_ch20_em122.cjs`／`_zoom_122.cjs`；新增 `_diag_122_scenes.cjs`／`_diag_122_scene_ov.cjs`／`_doc_122_scenes.py`。
'''

ARCH_TEXT=r'''## 第一百二十二节追问 · 三个场景都优化，而不是只改默认那一屏

1. **先定改的是哪一侧**：122 帧注入、`wire` 几何、⑨ 元件三场景分发、状态栏按场景、`linkKeys` 补 `field`、接线断言是**生成侧**；专项 31→37 条、改前/改后诊断、24 组相压扫描、27 张截图、28 张放大、全量回归是**判据侧**。教材装置、教材结论、做中学记录表闸门、右栏只做中学三步一字未动。
2. **边界错要认**：上一轮把「三场景零退化」写进报告，实际只重画了默认 ③。改前诊断（`_diag_122_scenes.cjs`）：① ② 的 `stage/top/note/boxes/sw/circuit/dragHit` 全是 0/false，只有旧 `em97Horseshoe` 与 `em97GapFieldLines`；改后三场景一律 `stage/top/note=true、boxes=2、sw/circuit/dragHit=true、lines=5`，文字 40/41/39，箭头 7/12/11，0 页面错误。
3. **一份帧、按场景分发装置**：`em122Augment()` 在 `F.em122` 里加 `wire={x1,x2,yTop,yBottom,abX}`，`abX` 随手动观察角算好，元件层只读不算；`em122StageParts(O)` 按 `O.scene` 调 `em122WireBody`（①）或 `em122CoilBody`（② ③），三场景共用 `em116FieldLinePoints` 五条虚线、`em116BoxPoints` 立体磁极箱、`em122CircuitParts` 完整回路、`em122-hit` 拖手柄；`em122TopParts` 分发三种小窗；`em122NoteParts` 带 `data-em122-note-scene`。`em122CircuitParts` 用 `O.scene` 判断，只有 ③ 画两个铜半环，① ② 画教材的「两个硬金属丝支架」。
4. **接线把边界锁住**：`_wire_122.py` 生成侧断言 `ele.count('em122StageParts(O)+em122TopParts(O,lb)+em122NoteParts(O)')==3`，并验 `function em122WireBody/CoilBody/TopWire/TopCoil` 与 `wire:Object.freeze`、`abX:emf(` 都在；`_test_physics_ch20_em122.cjs` 1.4 同样验这 3 次调用。以后再有人只改默认场景，接线或回归会直接红。
5. **放大复核抓到五处真脱节（已修）**：① `wire` 场景「两根金属导轨」标签与导线 a 字母相压 6.4×6.5px → 标签抬到 `yT-30`；② `field=Sup` 时虚线箭头/标注反向但立体磁极箱仍左 N 右 S，画面自相矛盾 → `em122Box3D` 的字母与配色随 `dir` 一起换；③ `tip` 正负写反，调换态箭头仍向右 → `dir==='S2N'?-1:1`；④ 「水平方向 S → N」字面与箭头方向相反、容易读反 → 改「左 S 右 N，磁场向左」／「左 N 右 S，磁场向右」。⑤ 支架／换向器标签居中在 `hub.x=247`，被 x=230/264 两根电刷竖线穿过 → 挪到左下空白 x=96，并在 3.20 用 `[data-em122-circuit] text` 的 bbox 与回路 polyline 的 x 做扫描，三场景都不许再被导线穿字。新增 `data-em122-field-tip` 与 `data-em122-pole`，让 3.18／3.19 能判箭头与箱体一一对应。
6. **结构缺口顺手补**：`field` 不在 `linkKeys` 导致磁极调换无法用 URL 还原（111 节一直用下拉切换，没暴露）→ 插在 `'core'` 与 `'showLines'` 之间，保留 118/120/121 认的尾部 `'probeKey'],`；`R.statusText` 按 `q.scene` 给三套文字，① 讲导线 ab 受力、② 讲平衡位置、③ 才讲换向器与连续转动，断电文字也按场景区分；coil 观察卡补「磁极：N 上／S 上」一行，与另两场景同源；`_122_lab_block.js` 的 `syncBar` 按场景写，① ② 不叫人去点铜半环。
7. **幂等接线的一个坑（已修）**：`_wire_121.py` 全链有时会把内核重置回原始版，122 状态栏补丁若只认「第一版」形态会 FAIL。改为终态守卫 `q.scene==='wire'` + 第一版守卫 `R.statusText=R.closed`，两种旧形态都能收敛到终态。
8. **全量回归抓到两处旧口径的连带问题（已修）**：① 109 节 2.5 仍认 `em97Horseshoe(344,286,R.field,170)` 这个旧画法锚点 → 等价迁移成 `em122Box3D` 读同一份 `O.field`、留 `data-em109-field`／`data-em122-field-dir` 锚点，并验 `F.em122.field` 与控件同源；② `linkKeys` 补 `field` 让 `?exp=wireForce&field=Sup` 第一次真还原，导线 ab 左移时 111 节 3.10 的 ov4 格出现「两根金属导轨」× `a` 相压 → `_97_elements_block.js` ⑦ 的标签从 y=222 抬到 196，`_wire_122.py` 加幂等守卫与断言。**补结构缺口会暴露原来测不到的隐藏 bug，这正是「逐帧可验证」的价值**。

**追问补做收尾口径**：`_test_physics_ch20_em122.cjs` **37 PASS / 0 FAIL**；27 张 `shots/e122-*.png` 27/27 唯一、0 页面错误；28 张 2 倍放大；24 组全相位 0 文字相压；13 份交付重打包、分层源码仍 LF；最终干净统一口径全量回归 REG122S_PLACEHOLDER。
'''

NOTE_TEXT=r'''## 第一百二十二节追问 · ken哥「这两个没优化啊」

'''+EXAMPLE+r'''

**改的是哪一侧**：生成侧（122 帧注入加 ① 导轨几何、⑨ 三场景分发、状态栏按场景、`linkKeys` 补 `field`、接线断言）＋判据侧（专项 31→37 条、改前/改后诊断、24 组相压扫描、27 张截图、28 张放大、全量回归、四份文档）；教材装置、结论、记录表闸门、右栏只做中学三步一字未动。

**先认边界错**：上一轮把「只优化默认第 ③ 场景」写成「三场景零退化」，是我自己划的边界。`_diag_122_scenes.cjs` 改前实测 ① ② 全无立体磁极箱／三画板／可点开关／完整回路，只有旧深灰蹄形框；改后三场景 `stage/top/note=true、boxes=2、sw/circuit/dragHit=true、lines=5`，文字 40/41/39、箭头 7/12/11、0 页面错误。

| 文件 | 位置 | 改前 | 改后 | 为什么 |
| --- | --- | --- | --- | --- |
| `_122_engine_block.js` | `EM122_MOTOR.wire`／`em122Augment()`／`em122Observation()` | 只有 `coil` 几何；状态卡只按 motor 写 | 加 `wire={x1,x2,yTop,yBottom,drag}` 与帧内 `abX`；三套状态卡文字 | ① 的导轨与 ab 也由内核算好挂同一份帧，不另算物理 |
| `_122_rig_block.js` | `em122WireBody/CoilBody/TopWire/TopCoil`、`em122StageParts`、`em122NoteParts`、`em97MotorContinuousRigPaint` | ① ② 分支是 `em97Horseshoe`＋`em97GapFieldLines`；只有 ③ 走三画板 | 三场景都走 `em122StageParts+em122TopParts+em122NoteParts`，按 `O.scene` 分发装置与小窗 | 用户要的是三个场景都按参考作品优化 |
| `_122_rig_block.js` | 磁极箱／虚线／底部标注 | 箱体恒左 N 右 S；标注写「水平方向 N → S」；调换态箭头 tip 写反 | 箱体字母配色随 `field` 换；tip 正负修正；标注改「左 N 右 S，磁场向右」／「左 S 右 N，磁场向左」 | 放大复核抓到画面自相矛盾与容易读反的写法 |
| `_97_engine_block.js` | `emPhysics('motorContinuous')` 状态栏 | 三场景都写「换向器…能连续转动」；断电都写「线圈中没有电流」 | 按 `q.scene` 给三套：① 导线 ab 受力、② 平衡位置、③ 换向器与连续转动 | 不串课 |
| `_109_engine_block.js` | `linkKeys` | 没有 `field` | 插在 `'core'` 与 `'showLines'` 之间 | 磁极调换可用 URL 还原，且不破坏前段接线认的尾部连写 |
| `_122_lab_block.js` | `syncBar()` | 工具条一律「点铜半环换接换向器」 | 按场景写：① 拖手柄移动导线 ab、② 拖手柄转线圈、③ 才提铜半环 | ① ② 根本没有换向器 |
| `_wire_122.py` | 状态栏幂等守卫／生成侧断言 | 只认第一版形态；无三场景断言 | 终态守卫＋两种旧形态收敛；断言三画板调用恰好 3 次 | 接线本身锁住「三场景都优化」 |
| `_test_physics_ch20_em122.cjs` | 1.4／1.7／2.7／3.9／3.14／3.16–3.19 | 3.9 叫「三场景零退化」；3.14 假定 ① ② 无开关 | 3.9 判三场景同源表现；新增状态栏不串课、① ② 点开关／拖画面、磁极调换一一对应；37 条 | 判据不能把「没优化」的形态当基准 |
| `_shots_physics_ch20_em122.cjs`／`_zoom_122.cjs` | 场景截图与放大 | 19 张截图、16 张放大 | 27 张截图、28 张放大，含 ① ② 断电、拖动、磁极调换 | 逐帧可验证 |
| `_97_elements_block.js` | ⑦ `em97WireForceRigPaint` | 「两根金属导轨」标签在 y=222 | y=196 | `field=Sup` 深链真还原后导线 ab 左移会与 `a` 字母相压（111 节 3.10 ov4 格） |
| `_test_physics_ch20_em109.cjs` | 2.5 | 认旧 `em97Horseshoe` 画法 | 等价迁移为 `em122Box3D` 读 `O.field` + 三个锚点 + `F.em122.field` 同源 | 画法换了，物理要求不降反升 |
| `_diag_122_scenes.cjs`／`_diag_122_scene_ov.cjs` | 新增 | 无 | 改前/改后三场景清点；24 组全相位文字相压扫描 | 先钉死改前输出、期望输出与差距 |

**审核修正（与首次改动区分）**：① 「两根金属导轨」与导线 a 字母相压 6.4×6.5px → 标签抬到 `yT-30`；② `field=Sup` 时箱体 N/S 没跟着反向 → 字母与配色一起换；③ 调换态箭头 tip 正负写反 → 改为向左；④ 标注「S → N」与箭头方向字面相反 → 改讲人话的写法；⑤ 状态栏在 ① ② 串课讲换向器 → 按场景写三套；⑥ 工具条在 ① ② 叫人点铜半环 → 按场景写；⑦ `field` 深链键缺失 → 补进键表中间；⑧ `_wire_122.py` 幂等守卫在内核被前段全链重置时 FAIL → 改终态守卫；⑨ 109 节 2.5 仍认旧蹄形画法 → 等价迁移为立体磁极箱同源判据；⑩ `field` 深链真还原后 111 节 ov4 格暴露「两根金属导轨」× `a` 相压 → 标签抬到 y=196；⑪ 放大复核发现支架／换向器标签被两根电刷竖线穿过 → 挪到左下空白 x=96 并加 3.20 判据。

### 验收与评分

**验收**：`_test_physics_ch20_em122.cjs` **37 PASS / 0 FAIL**（含三场景同源表现、① ② 点开关与拖画面、磁极调换、16 组网格、反例课）；24 组全相位 0 文字相压、0 页面错误；27 张 `shots/e122-*.png` 27/27 唯一，28 张 2 倍放大；13 份同源、分层源码 LF；最终干净统一口径全量回归 REG122S_PLACEHOLDER。

**质量评分 9.4 / 10（±0.2，精度到不了 0.1）**：认了边界错并把 ① ② 真正重画成参考作品同源表现，装置仍按各自教材分发，接线与判据都把「三场景都优化」锁住，放大复核又抓修四处矛盾，是加分。扣分在：① 画面底部操作提示与状态栏文字仍有少量内容重复；② ① 的顶视小窗只给受力方向、没给电流方向的俯视符号；③ 390px 窄屏仍只拍一张默认图、未逐格验；④ 真人课堂试用未做。

**优化点（带具体改法／优先级／状态）**：① **P2** 底部操作提示收成纯操作短句、与状态栏分工——改 `_122_rig_block.js` 的 `em97T(24,474,...)`，状态「部分做（本轮已把结论句改成操作句，仍有少量重复）」；② **P2** ① 顶视小窗补「× 流入／· 流出」——改 `_122_rig_block.js` 的 `em122TopWire`，复用 116 节 `em116TopPoints`，状态「未做」；③ **P2** 窄屏逐格验——`_shots_physics_ch20_em122.cjs` 补手机三场景点开关与拖动，状态「只一张默认窄屏」；④ **P3** 真人课堂试用，状态「未做」。
'''

LOG_TEXT=r'''## 第一百二十二节追问 · ken哥「这两个没优化啊」

'''+EXAMPLE+r'''

**改的是哪一侧**：生成侧（帧注入加 ① 导轨几何、⑨ 三场景分发、状态栏按场景、`linkKeys` 补 `field`、接线断言）＋判据侧（专项 31→37 条、改前/改后诊断、24 组相压扫描、27 张截图、28 张放大、全量回归、四份文档）。

**边界错**：上一轮把「只优化默认 ③」写成「三场景零退化」。改前实测 ① ② 是 0 立体箱／0 三画板／0 可点开关／0 完整回路、25 文字 1 箭头；改后三场景 `stage/top/note=true、boxes=2、sw/circuit/dragHit=true、lines=5`，文字 40/41/39、箭头 7/12/11、0 页面错误。

**修改清单（按文件分组）**：升级 `_122_engine_block.js`（`wire` 几何／`abX` 帧注入／三套状态卡）、`_122_rig_block.js`（`em122WireBody/CoilBody/TopWire/TopCoil` 与三场景分发、磁极箱随 field 换、标注讲人话）、`_122_lab_block.js`（工具条按场景）、`_97_engine_block.js`（状态栏按场景）、`_109_engine_block.js`（linkKeys 补 field）、`_wire_122.py`（终态守卫与三场景断言）、`_test_physics_ch20_em122.cjs`（37 条）、`_shots_physics_ch20_em122.cjs`（27 张）、`_zoom_122.cjs`（28 张）、`_97_elements_block.js` ⑦（wireForce 标签 y=222→196）、`_test_physics_ch20_em109.cjs` 2.5（等价迁移）；新增 `_diag_122_scenes.cjs`／`_diag_122_scene_ov.cjs`／`_doc_122_scenes.py`；13 份交付重打包。详见 `courseware/力学实验台-教师讲稿.md` 追问补做修改清单表。

**审核修正**：导轨标签与 a 字母相压 → 抬到 yT-30；`field=Sup` 箱体没跟着反向 → 字母配色一起换；箭头 tip 写反 → 改为向左；「S → N」标注易读反 → 改「左 S 右 N，磁场向左」；状态栏／工具条在 ① ② 串课 → 按场景写；`field` 深链缺失 → 补键表中间；接线幂等守卫在内核被重置时 FAIL → 终态守卫；109 节 2.5 旧蹄形画法 → 等价迁移；`field` 深链真还原暴露 111 节 ov4 格相压 → wireForce 标签抬到 y=196；支架／换向器标签被电刷竖线穿过 → 挪到左下空白并加 3.20 判据。

**三格验证**：① 旧题前后对照＝`_diag_122_scenes.cjs` 改前清点 vs 改后逐格；② 新题迁移＝3.16／3.17 真人 ① ② 点开关与拖画面、3.18／3.19 磁极调换与默认态；③ 反例测试＝① ② 不冒出换向器与铜半环、参考课与 121 课不串本课装置、24 组全相位 0 相压。

**最终回归**：干净统一口径 REG122S_PLACEHOLDER。四份文档同步（SKILL／架构规范／讲稿／本日志）。

**质量评分 9.4 / 10（±0.2）**；**未做的遗留**：底部提示与状态栏少量重复、① 顶视小窗缺电流方向符号、390px 窄屏未逐格验、真人课堂试用。
'''

MARK='第一百二十二节追问'
for key,path in PATHS.items():
    t=io.open(path,encoding='utf-8').read()
    if MARK in t:
        print('skip',key);continue
    text={'SKILL':SKILL_TEXT,'ARCH':ARCH_TEXT,'NOTE':NOTE_TEXT,'LOG':LOG_TEXT}[key].replace('REG122S_PLACEHOLDER',REG_TEXT)
    with io.open(path,'a',encoding='utf-8',newline='') as f:f.write('\n'+text.rstrip('\n')+'\n')
    print('append',key)
# 回读核对
for key,path in PATHS.items():
    t=io.open(path,encoding='utf-8').read()
    assert MARK in t and REG_TEXT in t,'文档未同步: '+key
print('DOC 122 SCENES DONE |',REG_TEXT)
