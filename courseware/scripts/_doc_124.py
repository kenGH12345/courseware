# LAYOUT-SHIM: SD=scripts, ROOT=project root
import os as _os
SD=_os.path.dirname(_os.path.abspath(__file__))
ROOT=_os.path.dirname(SD)
# -*- coding: utf-8 -*-
"""第一百二十四节四份文档同步（追加式、幂等；回归真值读指定目录，不手填）。
ken哥 原话：「这几个按钮统一所有实验都不要了 作为统一的交互优化」（截图指向顶部四颗页签）。"""
import io, os, glob, sys, re
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REG_NAME='reg_124_final'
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
    REG_TEXT=('**%d 套通过 / %d 套失败**（`/tmp/%s/`，新增 `_test_physics_ui124.cjs` 13 条；'
              '%d rc 全 0、0 行 `^FAIL`、0 node 异常、%d 条行首 `^PASS `）'
              %(len(rcs),len(badrc),REG_NAME,len(rcs),passes))
else:
    REG_TEXT=('**回归未完成/未全绿**：rc=%d badrc=%s FAIL=%d errs=%s'
              %(len(rcs),badrc[:6],len(fails),errs[:6]))
PATHS={
 'SKILL':r'C:/Users/kenzheng/.workbuddy/skills/interactive-courseware-builder/SKILL.md',
 'ARCH':r'C:/Users/kenzheng/.workbuddy/skills/interactive-courseware-builder/references/custom-sim-architecture.md',
 'NOTE':os.path.join(ROOT,'courseware','力学实验台-教师讲稿.md'),
 'LOG':os.path.join(ROOT,'.workbuddy','memory','2026-12-11.md'),
}
EXAMPLE=r'''**一节课的具体例子（改前产物长什么样 vs 改后产物长什么样）**：打开九全 20.2《观察通电螺线管的磁场》。改前（实测 `_diag_124_tabs.cjs`，首屏 y=67）：顶部右边一排四颗圆角按钮——蓝底高亮的「力学实验台」，后面「力学与规律」「动手闯关」「自由搭建」；学生进课件第一眼要先认这排按钮，想换页还得点它。改后：顶部只剩一条淡蓝横条「← 回初中物理实验室｜当前这一课：观察通电螺线管的磁场」，下面是品牌「初中物理实验台」，紧接着就是「实验操作」面板（右上角「重置实验」）和实验画面，**那四颗按钮一个都没有了**；做中学第 ② 步卡里点「记录这组读数」，画面里直接点「开关闭合」断电。要进自由搭建／讲解／闯关页时，课件自己的切页入口照样能打开，页面没被删，只是不再让学生面对一排导航按钮。声学实验台、光学实验台、串并联电路-实验台三套课件顶部同类页签也一起去掉，13 份按课时/主题发的交付、59 个实验一视同仁。'''

SKILL_TEXT=EXAMPLE+r'''

**ken哥 拿截图说「这几个按钮统一所有实验都不要了 作为统一的交互优化」时按第一百二十四节落地**：改的是**生成侧（16 份正式课件的顶部栏 DOM／CSS／点击绑定）＋判据侧（专项 13 条、三波等价迁移、16 张截图、12 张放大、全量回归与四份文档）**。① **范围按「统一」钉死**：改前实证 13 份交付 + 分层源码各 1 个 `.tabs` 容器、4 个 `.tab` 按钮，另有声学／光学／串并联电路三套正式实验台课件也有同一类页签；目录页 `初中物理实验室.html` 本来就没有，备份文件 `串并联电路-实验台.backup.html` 不在交付范围。共 **16 份正式课件统一去掉**，59 课逐格验收顶部 0 页签、默认仍落实验台页。② **真删不假藏**：页签 DOM、`.tabs/.tab/.tab.on` 三条 CSS、media 里的窄屏规则、`document.querySelectorAll('.tab').forEach(b=>b.onclick=...)` 绑定一起撤；`switchView` 作为程序化入口保留（选课进平台、`goHome` 回首页、深链、判据、电路课件「去验证」都走它），不搞 0×0 透明假按钮。③ **判据侧三波等价迁移，不把尺子搬空**：第一波 `_mig_124_tests.py` 把 31 份判据的 55 处 `.tab[data-view]` 点击改成同一个 `switchView` 桥；第二波 `_mig_124_tests2.py` 再收 23 份 64 处 `[data-view=...]` 点击；第三波 `_mig_124_tests3.py` 把「页签顺序 lab/doc/quest/build」「默认 tab 高亮」「页签入口可见」「4 个页签」等断言改成「**0 个页签按钮 + 默认仍落实验台页（读同一份 `.view.on`）**」，并把 123 节「『自己搭一套』只留页签入口」的说法改成「页签入口也统一去掉」。判据验的仍是「换页会不会摆回别的实验」「切页不算重做实验」，只是触发方式换了。④ **放大复核抓到一处真回归（已修）**：删页签后课件顶栏变矮，390px 窄屏全屏态第 9 档滚动时目录页返回键与课件面板头「重置实验」临界相交 8 px² → `初中物理实验室.html` 窄屏返回条/iframe 从 44px 加高到 48px，两者彻底分离；宽屏几何判据不变。⑤ 收尾：`_test_physics_ui124.cjs` **13 PASS / 0 FAIL**；16 张 `shots/e124-*.png` 16/16 唯一、0 页面错误；12 张 2 倍放大；**最终回归**：REG124_PLACEHOLDER。

- 统一交互优化（第一百二十四节）：新增 `_wire_124.py`（16 份幂等接线与回读核对）、`_diag_124_tabs.cjs`、`_test_i124_bridge.cjs`、三波判据迁移脚本 `_mig_124_tests{,2,3}.py`、`_test_physics_ui124.cjs`、`_shots_physics_ui124.cjs`／`_zoom_124.cjs`／`_doc_124.py`；改 `力学实验台-分层源码.html`、`声学实验台.html`、`光学实验台.html`、`串并联电路-实验台.html`、`初中物理实验室.html`，并在 `_wire_123.py` 加守卫防止接线链把页签带回来。
'''

ARCH_TEXT=r'''## 第一百二十四节 · 顶部页签统一去掉（16 份实验台课件）

1. **先定改的是哪一侧**：顶部栏 DOM／CSS／点击绑定、目录页窄屏返回条是**生成侧**；专项 13 条、三波等价迁移、截图放大、全量回归是**判据侧**。物理内核、教材装置、记录表与结论闸门、右栏只做中学三步、123 节归位的四颗按钮一字未动。
2. **范围**：13 份按课时/主题交付 + `力学实验台-分层源码.html` 走打包链；`声学实验台.html`、`光学实验台.html`、`串并联电路-实验台.html` 是独立 HTML，各有一套同类顶部页签和各自的 `switchView`。「统一所有实验」＝这 16 份正式课件全部去掉；`初中物理实验室.html`（目录页）本来无页签，`.backup.html` 不是交付不动。
3. **真删不假藏**：连同 `.tabs{...}` / `.tab{...}` / `.tab.on{...}`、media 里的 `.tabs/.tab` 窄屏规则、初始化时的页签点击绑定一起删。`showPlatformDirect()` 和 `switchView()` 里对 `.tab` 的 `classList.toggle` 留着是空集合操作，切 `.view` 的那份逻辑不动；`enterPlatform` 仍调 `switchView('lab')`，`goHome` 仍调 `switchView('home')`，电路课件的「去验证」、教材页、闯关页仍由 `switchView` 打开。
4. **撤按钮最容易丢的是判据的触发路径**：52 份判据含页签相关字样、69 处片段，其中 119 处是「点 `.tab` / 点 `[data-view]` 换页」或「数页签」。三波等价迁移统一走 `_test_i124_bridge.cjs`（`p.evaluate(v=>switchView(v),v)`），只换触发方式；断言改成「0 个页签 + 默认页读同一份 `.view.on`」，没有把「换页会不会摆回别的实验」「切页不算重做实验」这些判据删掉。`frameLocator` 没有 `evaluate`，那一处改用 `fbB.locator('body').evaluate(()=>switchView('build'))`。
5. **审核修正两处漏项**：① 迁移脚本第一版拼出 `await await I124(...)`（29 份），已全局修掉并同步脚本幂等；② `_test_mechanics_home.cjs` 把 `tabs` 字段从 display 字符串改成数字后，残留 `s.tabs !== 'none'` 变成恒真、`back.tabs === 'none'` 恒假 —— 前者会把判据判空，已全改成 `s.tabBtns === 0` / `back.tabBtns === 0`。
6. **放大复核抓到的真回归**：页签占 35px，删掉后课件顶栏变矮；390px 窄屏全屏态（iframe 从 44px 起、返回键 t=7/b=39）在第 9 档滚动时与课件面板头 `#btnReset` 临界相交 8 px²。目录页窄屏返回条与 iframe 一起加高到 48px，`fb.b <= frameTop` 的几何判据仍成立，宽屏完全不动。
7. **接线守住范围**：`_wire_124.py` 先改三套独立课件与分层源码，再走 `_wire_123.py` 全链（109→122→123 + 13 份重打包），最后逐份回读 16 份课件断言「无 `<button class="tab`、无 `.tabs` 容器、有 `switchView`、有 124 注释」；`_wire_123.py` 末尾加守卫，任何旧接线链重跑都不能把页签按钮带回源里。

**收尾口径**：`_test_physics_ui124.cjs` **13 PASS / 0 FAIL**；16 张 `shots/e124-*.png` 16/16 唯一、0 页面错误；12 张 2 倍放大；59 课逐格 0 页签；最终干净统一口径全量回归 REG124_PLACEHOLDER。
'''

NOTE_TEXT=r'''## 第一百二十四节 · 顶部页签统一去掉

'''+EXAMPLE+r'''

**改的是哪一侧**：生成侧（16 份课件的顶部栏 DOM／CSS／点击绑定、目录页窄屏返回条）＋判据侧（专项 13 条、三波等价迁移、截图放大、全量回归、四份文档）；物理内核、教材装置、结论闸门一字未动。

**给老师讲课时怎么说**：进课件不用再先认「力学实验台／力学与规律／动手闯关／自由搭建」这排按钮，一进来就是这一课的实验台：右上角「重置实验」，右栏「先猜 → 记录 → 写结论」，画面里的开关、步骤条直接点。讲清「页面没被删，只是不用学生去点导航」——要带学生看讲解页、闯关页或自由搭建时，仍由同一个切页入口打开，实验数据不会因换页被清空。

**验收**：`_test_physics_ui124.cjs` **13 PASS / 0 FAIL**；59 课逐格顶部 0 页签、默认仍落实验台页；16 张截图 16/16 唯一、0 页面错误；12 张 2 倍放大；最终干净统一口径全量回归 REG124_PLACEHOLDER。
'''

LOG_TEXT=r'''
## 第一百二十四节（顶部页签统一去掉）

- 用户要求（截图指向四颗圆角页签）：「这几个按钮统一所有实验都不要了 作为统一的交互优化」。
- 改前实证：13 份交付 + 分层源码各 1 个 .tabs 容器、4 个 .tab 按钮（首屏 y=67）；声学／光学／串并联电路三套正式课件也有同类页签；目录页本来没有；.backup.html 不是交付不动。
- 生成侧：16 份课件真删页签 DOM/CSS/点击绑定，switchView 程序化入口保留；`_wire_124.py` 幂等接线 + `_wire_123.py` 守卫；目录页窄屏返回条 44→48px（修 8 px² 临界相交）。
- 判据侧：三波等价迁移（55+64 处点击 → I124 桥；页签顺序/高亮/数量断言 → 0 页签 + .view.on 同源），修 29 份双 await 与 `_test_mechanics_home.cjs` 恒真漏项。
- 验收：专项 13 PASS / 0 FAIL；16 张 e124 截图 16/16 唯一、0 页面错误；12 张 2 倍放大；摸底 25 FAIL + 17 rc!=0 → 最终 /tmp/reg_124_final REG124_PLACEHOLDER。
'''

TEXTS={'SKILL':SKILL_TEXT,'ARCH':ARCH_TEXT,'NOTE':NOTE_TEXT,'LOG':LOG_TEXT}
TAG='<!-- DOC124 -->'
for k,fp in PATHS.items():
    old=io.open(fp,encoding='utf-8').read() if os.path.exists(fp) else ''
    t=TAG+'\n\n'+TEXTS[k].replace('REG124_PLACEHOLDER',REG_TEXT)
    if TAG in old:
        new=re.sub(r'\*\*\d+ 套通过 / \d+ 套失败\*\*（`/tmp/reg_124[^`]*/`[^\n]*',REG_TEXT,old,count=1)
        if new!=old:io.open(fp,'w',encoding='utf-8',newline='').write(new)
        print('update',k)
    else:
        with io.open(fp,'a',encoding='utf-8',newline='') as f:f.write('\n\n'+t)
        print('append',k)
    now=io.open(fp,encoding='utf-8').read()
    assert '第一百二十四节' in now and REG_TEXT.split('**')[1] in now,(k,'回读核对失败')
print('DOC 124 DONE |',REG_TEXT)
