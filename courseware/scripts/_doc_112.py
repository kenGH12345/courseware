# LAYOUT-SHIM: SD=scripts, ROOT=project root
import os as _os
SD=_os.path.dirname(_os.path.abspath(__file__))
ROOT=_os.path.dirname(SD)
# -*- coding: utf-8 -*-
"""第一百一十二节四份文档同步（追加式，newline='' 保持 LF）。
回归真值不手填：直接读 /tmp/reg_112_final 的 .rc/.log 汇总成口径。"""
import io, os, glob, tempfile
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REG_DIR=os.path.join(tempfile.gettempdir(),'reg_112_final')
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
REG_TEXT=('**%d 套通过 / %d 套失败**（`/tmp/reg_112_final/`，新增 `_test_physics_ch20_em112.cjs` 后 113→%d 套；'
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
**ken哥 说「蹄形 地磁场 小磁铁的位置动不了 能直接拖动小磁铁吗 交互灵活点」时按第一百一十二节**：改的是**生成侧（事件接线、光标反馈、深链观察点、画面与读数同源）＋判据侧（真人鼠标专项、144 组位置扫描、13 张截图、全量回归）**。① **一节课的具体例子**：九全 20.1《研究磁场的方向》切到蹄形磁体场景。改前真人鼠标按住金色小磁针拖到 (1.40, −1.20)，工具条与画面仍写「当前 (0.00, 1.25)，N 极 137.4°」，实际被拖走的是整幅装置图；改后同样一拖得到「当前 (1.40, −1.20)，N 极 161.6°」，针的圆心、命中圈、观察卡「当前 (1.40, −1.20) · 快捷 A」、状态栏、右栏角度全部跟着变。条形／蹄形／地磁三个场景、奥斯特／螺线管两课都实测能拖；以前的专项只调 `setProbe()` 程序化函数，从没用真人鼠标按下去过，所以这条 bug 一直没被抓到。② **根因**：宿主给每个 `.comp` 组挂了「整件拖动」的 `onpointerdown`，里面先 `e.stopPropagation()`；我们的探针拖拽监听挂在 `#board` 冒泡阶段，根本收不到事件。改到捕获阶段抢在前面，并只在 `canProbe()` 三课生效，别的课整件拖动一字不变。③ **外部回补**：〔厂商作品源码·中〕`magnetic-field/js/main.js` 第 38/39 行把拖拽挂在 canvas 本身，`setPointerCapture`、动态光标（拖中 grabbing／实体里 default／离针 35px 内 grab／其它 crosshair）、拖进实体不更新；本课件按此回补光标反馈与「不硬推到边缘」，并在按下时把焦点交回 `#board`（`preventDefault` 会顺带取消 SVG 聚焦，否则方向键等效操作收不到 keydown）。〔本项目工程判断·弱〕捕获阶段＋`stopPropagation` 是本课件 `.comp` 结构特有的接线。④ **顺带修好两个同源问题**：深链 `?scene=horseshoe/earth` 不再把针留在条形默认 (0,1.25) 压住蹄形上臂，自动落到两臂间隙 (0.50,0.00)／地磁赤道右侧 (1.70,0.00)，链接自带 x/y 时仍尊重链接；观察卡、工具条、状态栏从「探测点：A」「在 A 点放小磁针」改成同一对当前坐标，画面上不再挂跟着拖的文字标签。⑤ **放大复核**：144 组位置（三场景 × 8×7 网格）扫文字盒，先量出长标签压观察卡、短标签压磁体 N 字／地理北极／底部说明；最后改为「坐标与角度只由观察卡＋工具条给、针旁不挂标签、拖到下方说明区收起针尖 N 字」，144 组 0 相压，并写进专项 3.9。⑥ **判据侧**：`_test_physics_ch20_em112.cjs` **19 PASS / 0 FAIL**、13 张 `shots/e112-*.png` 13/13 唯一、0 页面错误；110 节 24、109 节 31、111 节 20、电与磁总专项 34、物理审核 23 符合 / 0 需修、整件拖动专项 23 全绿。**最终回归**：干净统一口径 REG112_PLACEHOLDER。

- 磁场三场景可拖小磁针（第一百一十二节）：升级 `courseware/_109_explore_block.js`／`_97_elements_block.js`／`_97_engine_block.js`；`courseware/_test_physics_ch20_em112.cjs`（**19 条判据**）、`courseware/_shots_physics_ch20_em112.cjs`（13 张 `shots/e112-*.png`）、`courseware/_diag_112_drag.cjs`／`_doc_112.py`；对应讲稿第一百一十二节与架构规范第一百一十二节 6 条。
'''

ARCH_TEXT=r'''
## 第一百一十二节 · 「能拖」要用真人鼠标验，事件层被抢是产品 bug 不是物理 bug

1. **先分清是产物本身缺了什么，还是判据没测到**：内核 `em109SceneInside`／`em109SceneAngle`／`em109Relocate`，元件层的金色磁针与 `data-em109-hit`，工具条「拖动金色探针」都在；缺的是**真人按下鼠标后事件能不能到监听器**。以前所有专项都用 `window.__EM109__.setProbe(x,y)` 直接调函数，绕过了整条事件链，于是「函数能用」被误当成「学生能拖」。新专项一律 `page.mouse.move/down/move/up` 走真人路径。
2. **捕获阶段接线，且只在该生效的课生效**：宿主 `bindLabDrag()` 给每个 `.comp` 组挂 `onpointerdown`，内部 `e.preventDefault(); e.stopPropagation()`；冒泡阶段的 `#board` 监听永远收不到。`_109_explore_block.js` 改为 `board.addEventListener('pointerdown',fn,true)` 捕获阶段，命中后 `stopPropagation` 拦住整件拖动、`setPointerCapture` 接管指针，条件仍是 `canProbe()`（三课）。反例课 `wireForce`／`electromagnet` 拖完 `state.labOffset` 照旧变化，专项 3.8 锁住。
3. **回补参考站 `main.js` 第 38/39 行的四个交互细节**：〔厂商作品源码·中〕出界/实体内不开始拖；`pointermove` 动态光标 `grabbing / default / grab / crosshair`；`state.drag && !inside` 才更新探针（不硬推到边缘）；`setPointerCapture`。〔本项目工程判断·弱〕`e.preventDefault()` 会取消浏览器给 SVG 根的聚焦，所以按下时补 `board.focus()`，否则方向键等效操作收不到 keydown（专项 3.6）。
4. **深链与换下拉必须同源**：`boot()` 里 `restore();adopt();sceneLink()` 之后，若 `state.exp==='fieldDirection'`、`scene!=='bar'` 且链接没带 `x/y`，就走与真人换下拉同一个 `setScene()`，落到 `SCENE_PROBE` 的观察点；链接自带坐标则不覆盖。改前 `?scene=horseshoe` 打开针还在 (0,1.25)，正压在蹄形上臂 N 极红块上。
5. **「能拖到任意点」之后，所有写着位置的字都得改**：观察卡第一行 `探测点：A` → `当前 (x, y) · 快捷 A`；状态栏 `在 A 点放小磁针` → `在 A 点或当前 (x, y) 放小磁针`（保留教材定性结论，旧专项 `/D 点/` 仍过）；工具条提示改「拖金色磁针／点画面空白处放过去／方向键」。三者都读内核同一份 `R.x/R.y`，专项 3.9 在 144 组位置逐点比对。
6. **放大复核别靠一次肉眼**：针旁原来挂一行跟着针走的长标签，拖到右侧压观察卡、翻到左侧压磁体 N 字与「地理北极」、改短标签仍压底部说明。三场景 × 8×7 网格自动扫 `getBBox()`，先量出 18 处相压，最终方案是「坐标与角度只由观察卡＋工具条给，针旁不挂标签，拖到下方说明区（y≤−1.0）收起针尖 N 字」，144 组 0 相压，且信息没丢。

**第一百一十二节收尾口径**：`_diag_112_drag.cjs` 改前/改后逐格实证（三场景 x/y 全部停在 (0,1.25) → 分别拖到 (1.40,−1.20) 与 (−1.70,1.60)）；`_test_physics_ch20_em112.cjs` **19 PASS / 0 FAIL**；13 张 `e112-*.png` 13/13 唯一、0 页面错误；旧专项 24／31／20／34／23／23 全绿；最终干净统一口径全量回归 REG112_PLACEHOLDER。
**第一百一十二节收尾核对（审核修正）**：① 判据 3.1 原以为按下即 grabbing，实测参考站光标是在第一次 move 才变，改为按下时也置 grabbing（更像真人手感）；② 3.3 原断言「拖进实体回到起点」，实测是停在拖线上最后一个合法点，判据改成「不进实体、不跳远」；③ 3.6 方向键失效，补 `board.focus()`；④ 3.8 反例的 `Number(undefined)` 经 Playwright 传回是 NaN 不是 null，判据改 `Number.isFinite`；⑤ 3.9 网格扫描忘了先回到 `fieldDirection`，补 `open()`；⑥ 状态栏与观察卡补当前坐标后重打包 13 份并逐份回读。
'''

NOTE_TEXT=r'''
## 第一百一十二节 ·「蹄形 地磁场 小磁铁的位置动不了 能直接拖动小磁铁吗 交互灵活点」

**改的是哪一侧**：生成侧（事件接线、光标反馈、深链观察点、画面与读数同源）＋判据侧（真人鼠标专项、144 组位置扫描、13 张截图、全量回归）。**内核物理规则一字未动**。

### 一节课的具体例子（改前产物 vs 改后产物）

九全 20.1《研究磁场的方向》切到蹄形磁体场景，下面是真人鼠标逐格量出来的原文片段：

```
改前（这一轮摸底，_diag_112_drag.cjs 实测）：
  起    {"scene":"horseshoe","x":0,"y":1.25,"angle":137.4,"canProbe":true}
  拖到 (1.4,-1.2) 后
       {"scene":"horseshoe","x":0,"y":1.25,"angle":137.4}
  工具条 「拖动金色探针／方向键：当前 (0.00, 1.25)，N 极 137.4°」
  真相   鼠标按住时宿主把整幅装置图拖走了，探针监听压根没收到事件
  条形／地磁两个场景同样「完全拖不动」

改后（这一轮，真人 mouse.move/down/move/up 实测）：
  蹄形  {"x":0.5,"y":0,"angle":-90} 起（深链也自动落到两臂间隙）
        → 拖到 (1.40,-1.20) 后 {"x":1.4,"y":-1.2,"angle":161.6}
  地磁  {"x":1.7,"y":0,"angle":90} → 拖到 (1.40,-1.20) 后 {"x":1.4,"y":-1.2,"angle":-10.3}
  观察卡 当前 (1.50, 1.20) · 快捷 A ／ N 极指向：14.4°（示意）
  工具条 拖金色磁针／点画面空白处放过去／方向键：当前 (1.50, 1.20)，N 极 14.4°
  状态栏 在 A 点或当前 (1.50, 1.20) 放小磁针：静止时 N 极指向 14.4°…
  光标   靠近针 grab、按下与拖中 grabbing、空白 crosshair、实体里 default
  奥斯特／螺线管两课的金色磁针同样能真人拖（原来也是坏的）
```

### 根因与外部回补

**根因**（〔本项目实测·强〕）：宿主给每个 `.comp` 组挂了「整件拖动」的 `onpointerdown`，里面先 `e.stopPropagation()`；我们的探针拖拽监听挂在 `#board` 冒泡阶段，事件到不了。以前所有专项都直接调 `setProbe()` 绕过了事件链，所以「函数能用」被当成「学生能拖」。

| 依据 | 级别 | 说法 |
| --- | --- | --- |
| `magnetic-field/js/main.js` 第 38/39 行 | 中（厂商作品源码） | 拖拽挂在 canvas 本身；出界/实体内不开始拖；`setPointerCapture`；动态光标 grabbing/default/grab/crosshair；`state.drag && !inside` 才更新 |
| 本项目工程判断 | 弱 | 捕获阶段监听＋`stopPropagation` 是本课件 `.comp` 结构特有的接线；`preventDefault` 取消 SVG 聚焦，需补 `board.focus()` 让方向键继续可用 |

顺带修好两个同源问题：深链 `?scene=horseshoe/earth` 现在自动把针放到两臂间隙 (0.50,0.00)／地磁赤道右侧 (1.70,0.00)，链接自带 x/y 时不覆盖；观察卡、状态栏、工具条改读同一对坐标，不再只报快捷点 A。

### 放大复核

针旁原来挂一行跟着磁针走的长标签：拖到右侧压观察卡、翻到左侧压磁体 N 字与「地理北极」、改短标签仍压底部「地磁场子午剖面…」。三场景 × 8×7＝144 组位置自动扫 `getBBox()`，先量出 18 处相压；最终方案是「坐标与角度只由观察卡＋工具条给，针旁不挂标签，拖到下方说明区（y ≤ −1.0）收起针尖 N 字」，**144 组 0 相压**，信息没丢（专项 3.9 锁住）。

### 修改清单（放在最后说）

| 文件 → 位置 | 改前 → 改后 | 为什么 |
| --- | --- | --- |
| `_109_explore_block.js` → 指针监听 | 冒泡阶段、无光标反馈 → 捕获阶段＋`stopPropagation`／`setPointerCapture`／四档光标／实体里不更新 | 抢在整件拖动之前，参考站交互灵活性 |
| `_109_explore_block.js` → `boot()` / 工具条 / NOTES | 深链场景不换观察点；提示写「拖动金色探针」 → 补 `setScene`、改「拖金色磁针／点空白处放过去」、补第 38/39 行证据分级 | 深链与真人同源、学生看得懂、证据强度不混 |
| `_109_explore_block.js` → pointerdown（审核修正） | 无聚焦 → `board.focus()`；按下即 `grabbing` | 方向键等效操作不失效、手感更直接 |
| `_97_elements_block.js` → `em97FieldDirectionRigPaint` | 针旁长标签、观察卡「探测点：A」 → 不挂标签、观察卡「当前 (x, y) · 快捷 A」、下方收起针尖 N 字 | 144 组位置不压字，坐标三处同源 |
| `_97_engine_block.js` → `emPhysics('fieldDirection')` | 状态栏「在 A 点放小磁针」 → 「在 A 点或当前 (x, y) 放小磁针」 | 教材定性结论不变，位置不撒谎 |
| `_test_physics_ch20_em112.cjs` / `_shots_physics_ch20_em112.cjs` / `_diag_112_drag.cjs` / `_doc_112.py` | 新建 19 条真人判据、13 张截图、改前/改后诊断、文档脚本 | 判据侧补上「真人鼠标」这一格 |

### 验收与评分

**验收**：`_test_physics_ch20_em112.cjs` **19 PASS / 0 FAIL**；13 张 `shots/e112-*.png` 13/13 唯一、0 页面错误；144 组位置 0 相压；旧专项 24／31／20／34／23／23 全绿、物理审核 23 符合 / 0 需修；13 份交付重打包、分层源码仍 LF；最终干净统一口径全量回归 REG112_PLACEHOLDER。

**质量评分 9.1 / 10（±0.2）**：根因定位到事件层、真人路径判据补齐、深链与三处读数同源是加分；扣分在触屏（pointerType=touch）只按 Chrome 桌面鼠标实测、以及判断练习与 3D 视角仍未落地。

| 优先级 | 具体改法 | 状态 |
| --- | --- | --- |
| P0 | 补 `pointerType==='touch'` 的手机端拖针专项（现仅 390×844 截图，未验触屏手势） | 未做 |
| P1 | 参考站两页「判断练习」题库按 `EM109_QUIZ` 已有结构补进两课右栏（不进记录表/闸门） | 未做（第一百一十一节遗留） |
| P1 | `em109NeedleAngle` 把固定 0.9 改成 `geomag` 定性档位，`linkKeys` 带上，做三组比较 | 未做（第一百一十节遗留） |
| P2 | `em109Relocate` 改解析投影去掉约 7 千次暴力搜索，补「拖拽 20 帧无掉帧」判据 | 未做（第一百零九节遗留） |
'''

LOG_TEXT=r'''
## 第一百一十二节 · ken哥「蹄形 地磁场 小磁铁的位置动不了 能直接拖动小磁铁吗 交互灵活点」

**改的是哪一侧**：生成侧（事件接线、光标反馈、深链观察点、画面与读数同源）＋判据侧（真人鼠标专项、144 组位置扫描、13 张截图、全量回归）；内核物理规则一字未动。

**一节课的具体例子**：20.1《研究磁场的方向》蹄形场景改前真人鼠标拖到 (1.4,−1.2) 后 x/y 仍停在 (0,1.25)、工具条仍写「当前 (0.00, 1.25)，N 极 137.4°」，实际被拖走的是整幅装置图；条形／地磁同样完全拖不动。改后同样一拖得到「当前 (1.40, −1.20)，N 极 161.6°」，针圆心、观察卡、状态栏、右栏角度全部同源；地磁深链起 (1.70,0.00)，蹄形起 (0.50,0.00)，奥斯特／螺线管两课也能真拖。

**根因与证据**：〔本项目实测·强〕宿主 `.comp` 的「整件拖动」`onpointerdown` 先 `stopPropagation()`，冒泡阶段的探针监听收不到事件；旧专项全用 `setProbe()` 绕过了事件链。改捕获阶段监听＋`setPointerCapture`，只在 `canProbe()` 三课生效。〔厂商作品源码·中〕`magnetic-field/js/main.js` 第 38/39 行回补四档光标、实体里不更新、不硬推到边缘；〔本项目工程判断·弱〕按下补 `board.focus()` 保住方向键。

**审核修正**：① 按下即 grabbing；② 3.3 改判「停在拖线上最后一个合法点」；③ 方向键失效补 `board.focus()`；④ 3.8 反例 NaN 用 `Number.isFinite`；⑤ 3.9 网格扫描先回到 `fieldDirection`；⑥ 针旁长标签压观察卡／磁体 N 字／地理北极／底部说明，144 组扫描先量出 18 处，最终改为「坐标与角度只由观察卡＋工具条给、针旁不挂标签、下方收起针尖 N 字」，144 组 0 相压；⑦ 状态栏与观察卡补当前坐标后重打包 13 份并回读。

**三格验证**：① 旧专项 24／31／20／34／23／23 全绿、物理审核 23 符合 / 0 需修，课本读数与结论闸门零退化；② 新专项 19 PASS、改前/改后真人逐格诊断、13 张截图 13/13 唯一、144 组位置 0 相压；③ 反例课整件拖动照旧、工具条收起、链接自带 x/y 不被覆盖、分层源码仍 LF、0 页面错误。

**最终回归**：干净统一口径 REG112_PLACEHOLDER。四份文档同步（SKILL／架构规范／讲稿／本日志）。

**质量评分 9.1 / 10（±0.2）**；**未做的遗留**：触屏拖针未验；参考站判断练习与 3D 视角未落地；`geomag` 固定 0.9 未做定性档位；`em109Relocate` 暴力搜索未优化；无真人课堂试用。
'''

MARK_OF={'SKILL':'按第一百一十二节','ARCH':'## 第一百一十二节 ·',
         'NOTE':'## 第一百一十二节 ·','LOG':'## 第一百一十二节 · ken哥'}
for key,path in PATHS.items():
    os.makedirs(os.path.dirname(path),exist_ok=True)
    old=io.open(path,encoding='utf-8',newline='').read() if os.path.isfile(path) else ''
    if MARK_OF[key] in old:
        print('skip',key);continue
    text={'SKILL':SKILL_TEXT,'ARCH':ARCH_TEXT,'NOTE':NOTE_TEXT,'LOG':LOG_TEXT}[key].replace('REG112_PLACEHOLDER',REG_TEXT)
    with io.open(path,'a',encoding='utf-8',newline='') as f:
        f.write('\n'+text.strip()+'\n')
    print('append',key)
print('DOC 112 DONE |',REG_TEXT)
