# LAYOUT-SHIM: SD=scripts, ROOT=project root
import os as _os
SD=_os.path.dirname(_os.path.abspath(__file__))
ROOT=_os.path.dirname(SD)
# -*- coding: utf-8 -*-
"""第127/128节与19条目录收尾：四份既有文档追加式、幂等同步；回归真值读日志。"""
import io,os,glob,sys,re
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REG_DIR=sys.argv[1] if len(sys.argv)>1 else '/tmp/reg_128_final'
REG_NAME=os.path.basename(REG_DIR.rstrip('/'))
rcs=sorted(glob.glob(os.path.join(REG_DIR,'*.rc')));logs=sorted(glob.glob(os.path.join(REG_DIR,'*.log')))
badrc=[os.path.basename(x)[:-3] for x in rcs if io.open(x,encoding='utf-8').read().strip()!='0']
fails=[];errs=[];passes=0
for x in logs:
    t=io.open(x,encoding='utf-8',errors='replace').read()
    for ln in t.splitlines():
        if ln.startswith('FAIL'):fails.append(os.path.basename(x)[:-4]+': '+ln[:160])
        if ln.startswith('PASS '):passes+=1
    if any(z in t for z in ('Error:','Unhandled','node:internal')):errs.append(os.path.basename(x)[:-4])
assert len(rcs)==len(logs) and len(rcs)>0,'回归目录未跑完'
assert not badrc and not fails and not errs,'回归未全绿，不写完成口径：%s %s %s'%(badrc[:4],fails[:4],errs[:4])
REG_TEXT=('**%d 套通过 / 0 套失败**（`/tmp/%s/`，%d rc 全 0、0 行 `^FAIL`、0 node 异常、%d 条行首 `^PASS `）'
          %(len(rcs),REG_NAME,len(rcs),passes))
PATHS={
 'SKILL':r'C:/Users/kenzheng/.workbuddy/skills/interactive-courseware-builder/SKILL.md',
 'ARCH':r'C:/Users/kenzheng/.workbuddy/skills/interactive-courseware-builder/references/custom-sim-architecture.md',
 'NOTE':os.path.join(ROOT,'courseware','力学实验台-教师讲稿.md'),
 'LOG':os.path.join(ROOT,'.workbuddy','memory','2026-12-11.md')}
EXAMPLE=r'''**一节课的具体例子（改前产物 vs 改后产物）**：打开九全 17.1《探究电流与电压的关系》。**改前**：目录只有一张灰卡「还没做」，把 `?exp=currentVoltage` 直接贴进电路课件还会退回《电荷间的相互作用》。**改后**：目录卡直接落进真实电路，首屏开关断开、滑片在最大阻值；学生先猜，再点实物开关，电压表／电流表读出 2 V／0.2 A，亲手记第一组；拖滑片到 3 V／0.3 A、6 V／0.6 A 各记一组，同一电压重复记录会被拦住。三组都看完才放行第③步，结论由学生自己写，报告只带真实记录。开关、滑片、电阻卡都在装置上直接操作，没有第二套下拉 UI。'''
VERIFY=r'''**验收真值**：15 课正式真人路径 `_test_physics_mechanics_127.cjs` **61 PASS / 0 FAIL**；噪声 `_test_physics_noise_wave.cjs` **16 PASS / 0 FAIL**；三条电学 `_test_physics_circuit_128.cjs` **48 PASS / 0 FAIL**；19 条目录 `_test_physics_textbook_19_toc.cjs` **26 PASS / 0 FAIL**；125 条深链 **29 PASS / 0 FAIL**；单课模式 **14 PASS / 0 FAIL**；力学主题 **136 PASS / 0 FAIL**；声学 **55 PASS / 0 FAIL**。19 课桌面／390px／2 倍像素共 **69 张截图，69/69 MD5 唯一、0 文字相压、0 窄屏异常、0 页面错误**，视觉资产专项 **40 PASS / 0 FAIL**。`_check_128_idempotence.py` 对 **109 个顶层 HTML/JS** 重跑接线链，字节变化为 0。最终干净全量回归：REG128_PLACEHOLDER。'''
SKILL_TEXT=EXAMPLE+r'''

**补齐课本演示时按第127/128节落地**：改的是**生成侧**（19 条物理帧、装置画法、宿主配置、画面内直接操作、统一目录与打包）＋**判据侧**（真人路径、旧数量等价迁移、深链、截图、全量回归与文档）。① 先按人教版 2024 的章节、器材和结论边界做，不把课堂示意量写成教材实测；② 装置、动画、读数、状态栏、步骤、记录表和结论闸门只读同一份物理帧，没观察完不拿内核终态充数；③ 能在画面里点、拖的器材不复制控制 UI，公共做中学不另起报告系统；④ 新增课必须同步 `E/C` 同一份目录配置，不能只让深链“碰巧能开”；⑤ 数量变化按真实配置迁移：125 个入口、0 条待补演示，力学 74、声学 10＋自由搭建、光学 13、电路 28，元件注册表 69（15 套新装置共用一个 `f127Rig`）；⑥ 旧判据只等价迁移真实数量，不放宽比较符；⑦ 截图必须含真人操作后的状态、390px 与真实高像素图，并查重与文字相压。

'''+VERIFY+r'''

- 本次新增／完善：`_127_engine_block.js`、`_127_elements_block.js`、`_127_host_block.js`、`_127_lab_block.js`、`_128_engine_block.js`、`_128_elements_block.js`、`_128_host_block.js`、`_128_lab_block.js`、`_wire_127.py`、`_wire_128.py`、`_wire_128_toc.py`、`_test_physics_mechanics_127.cjs`、`_test_physics_textbook_19_toc.cjs`、`_test_physics_textbook_19_visual.cjs`、`_shots_physics_textbook_16.cjs`、`_check_128_idempotence.py`；旧数量由 `_mig_128_tests.py` 等价迁移。
'''
ARCH_TEXT=r'''## 第一百二十七／一百二十八节 · 19条课本演示、统一目录与可重复验收

1. **生成侧与判据侧分开**：19 份物理帧、装置、宿主、画面交互、目录和打包属于生成侧；真人路径、目录深链、数量迁移、截图、幂等与全量回归属于判据侧。本轮没有用放宽断言掩盖串课或缺块。
2. **一帧一份物理真值**：力学／热学由 `f127Frame / f127Record / f127ConclusionReady` 同源输出，电学由 `f128ExploreCircuit(q)` 与保险丝逐帧状态同源输出；元件只画帧，宿主只配置，独立交互块只写当前课参数并调度公共渲染。
3. **教材边界**：两张纸归 9.5；墨水扩散、铅块归 13.2；压缩点火、空气推瓶塞归 13.3；温度传感器归 13.1；保险丝归 19.1。三孔水柱同时比较“不同孔同一时刻”和“同孔前后”，不把落点只归因于水深；传感器必须完整同步采样 60 s／61 点；保险丝必须真实看过逐帧熔断才记有效组。
4. **统一交互**：15 课 `data-f127-hit`、电学 `data-e128-hit` 和真实滑片拖动都直接作用于装置；步骤条在面板左上，重置在右上，记录与报告在做中学②③步。三孔与传感器也纳入正式专项，不停留在烟雾诊断。
5. **目录与打包同源**：19 键写入 `E`，10 个受影响节写入 `C`，全部课本演示 `gap=0`；完整力学 74 实验／74 关／74 讲解卡，声学 10 实验＋自由搭建共 11 页签，电路 19 张课本实验卡；压强主题 15 课，内能主题 7 课。
6. **接线审核修正**：刷新旧宿主块时以下一个后续块为终点，避免吞掉 128 宿主；128 宿主块标题单独匹配，防止一个 `=` 的差别导致电学退回默认课；压强主题顺序补回原 `pressure`，避免新增课时弄丢 9.1。
7. **视觉审核修正**：共用壳的标题／说明／步骤条重新排距，热水瓶操作提示移到装置下方空白，11 课相压降为 0；保险丝“更换后”改拍断电安全状态，避免与正常通电视觉重复。最终 69 图全唯一。
8. **数量不是手填**：125＝106＋19，69＝68＋1 个共用元件；所有旧数量由 `_mig_128_tests.py` 等价迁移，浏览器再读实际配置。全量接线按 `_wire_128.py → _wire_127.py → _wire_128_toc.py`，重复执行 109 个 HTML/JS 零字节漂移。

'''+VERIFY
NOTE_TEXT=r'''## 第一百二十七／一百二十八节 · 19条课本演示全部进入正式实验台

'''+EXAMPLE+r'''

**改的是哪一侧**：生成侧补实验、装置、直接操作、目录和打包；判据侧补真人路径、截图、深链、旧数量迁移与全量回归。公共做中学和物理结论边界不另造一套。

**课堂使用**：声学 2.4 比较音叉与刮玻璃的波形；9.2 用塑料袋和三孔喷水观察液体压强；9.3 做马德堡半球、吸盘、大小试管和瓶子变瘪；9.5 做两纸、漏斗乒乓球、机翼和两船；13.1 用双探头比较水与食用油温升；13.2 做墨水扩散和铅块结合；13.3 做压缩点火与气体推动瓶塞；17.1 探究电流与电压、电阻的关系；19.1 观察保险丝正常供电与过流熔断。所有动画时钟、粒子、流线、像素与教材未给数值都按课堂示意讲，不能当成真实测量；热学防烫，压缩点火和打气由教师操作，保险丝实验只讲低压模型，市电不可自行拆接。

**质量评分（自评，精度±0.1）**：物理与教材边界 **9.3**，统一交互 **9.2**，做中学证据闭环 **9.4**，视觉与窄屏 **9.1**，工程可重复性 **9.5**，综合 **9.3**。依据是 19 条均有真实操作与记录闸门、69 张图逐一查重、109 文件接线零漂移及全量回归；扣分在尚无真人课堂试用，像素与部分数值仍是课堂示意。

**优化点与状态**：① 三孔与传感器从诊断脚本补进正式 61 项专项——已完成；② 11 课步骤条／标题相压与热水瓶双行相压——已修并复拍；③ 保险丝更换后截图重复——已改拍断电安全状态；④ 128 宿主被旧接线吞掉、压强主题漏原课——已修并回归；⑤ 真人课堂节奏与教师投影可读性——未做，需真实课堂再验，不用自动测试冒充。

'''+VERIFY
LOG_TEXT=r'''
## 第一百二十七／一百二十八节收尾（19条课本演示全量接入）

- 用户要求：补完19条课本演示，符合教材与技术规范、交互直观且仿真；统一重置／步骤／记录／报告位置，能直接操作器材就不做第二套UI；参考指定作品实现17.1两条欧姆定律探究。
- 生成侧：1条声学＋15条力学/热学＋3条电学全部接入公共做中学；19键进入目录E/C，10个节目录归位，gap=0、入口125；力学74、声学10＋自由搭建、光学13、电路28，元件69；压强15课、内能7课。
- 接线审核：旧块刷新保留下一个后续块，128宿主独立标题匹配，压强主题补回pressure；按128→127→目录顺序重跑，109个顶层HTML/JS零字节漂移。
- 判据侧：15课正式61 PASS、噪声16 PASS、电学48 PASS、19目录26 PASS、125深链29 PASS、单课14 PASS、力学主题136 PASS、声学55 PASS；69张桌面/窄屏/2倍像素图69唯一，0相压、0窄屏异常、0页面错误，视觉资产40 PASS。
- 审核修正：15课共用壳11处相压和热水瓶自身1处相压已修；保险丝更换后改拍断电安全态，20张电学图20唯一。
- 边界：课堂加速、粒子、流线、像素和教材未给数值均为课堂示意；尚无真人课堂试用。
- 最终 /tmp/REG128_NAME_PLACEHOLDER REG128_PLACEHOLDER。
'''
TEXTS={'SKILL':SKILL_TEXT,'ARCH':ARCH_TEXT,'NOTE':NOTE_TEXT,'LOG':LOG_TEXT};TAG='<!-- DOC128 -->'
for k,fp in PATHS.items():
    old=io.open(fp,encoding='utf-8').read() if os.path.exists(fp) else ''
    text=TEXTS[k].replace('REG128_PLACEHOLDER',REG_TEXT).replace('REG128_NAME_PLACEHOLDER',REG_NAME)
    if TAG in old:
        new=re.sub(r'\*\*\d+ 套通过 / \d+ 套失败\*\*（`/tmp/reg_128[^`]*/`[^\n]*',REG_TEXT,old,count=1)
        if new!=old:io.open(fp,'w',encoding='utf-8',newline='').write(new)
        print('update',k)
    else:
        with io.open(fp,'a',encoding='utf-8',newline='') as f:f.write('\n\n'+TAG+'\n\n'+text)
        print('append',k)
    now=io.open(fp,encoding='utf-8').read();assert TAG in now and REG_TEXT in now,(k,'回读失败')
print('DOC 128 DONE |',REG_TEXT)
