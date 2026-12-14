# LAYOUT-SHIM: SD=scripts, ROOT=project root
import os as _os
SD=_os.path.dirname(_os.path.abspath(__file__))
ROOT=_os.path.dirname(SD)
# -*- coding: utf-8 -*-
"""第一百零九节审核闭环补充：同一份物理规律审核从 15/8 到 23/0（追加式、幂等）。"""
import io, os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PATHS={
 'SKILL':r'C:/Users/kenzheng/.workbuddy/skills/interactive-courseware-builder/SKILL.md',
 'ARCH':r'C:/Users/kenzheng/.workbuddy/skills/interactive-courseware-builder/references/custom-sim-architecture.md',
 'NOTE':os.path.join(ROOT,'courseware','力学实验台-教师讲稿.md'),
 'LOG':os.path.join(ROOT,'.workbuddy','memory','2026-12-10.md'),
}
MARK='第一百零九节审核闭环'
TEXT=r'''**第一百零九节审核闭环**（回补到本轮记录）：上一轮 ken哥 问「电与磁 11 个实验现象 表现是否符合物理学规律」时，`_audit_em97_physics.cjs` 只读审核给的是 **15 条符合 / 8 条需修**；这一轮把 8 处全部改完后再跑同一份审核，得 **23 条符合 / 0 条需修**（11 课覆盖 11 课）。其中 2 条判据是审核脚本自己没跟上新实现：⑧ 拿 `em97Arrow(...)` 的**源码正则**去查渲染后的 SVG（画面里没有这个函数名，恒判不符合），⑩ 把五个旧运动选项写死在数组里、新加的 `left/right` 根本没进检查范围。等价迁移后⑧改查画面 `data-em109-force` 与 `F` 箭头数并补「断电不画箭头」反例，⑩改成直接量内核两组 `deflect` 相反并核宿主控件真有这两个选项，**要求比原来更严，不是放宽**。'''
for key,path in PATHS.items():
    old=io.open(path,encoding='utf-8').read()
    if MARK in old:
        print('skip',key);continue
    with io.open(path,'a',encoding='utf-8',newline='') as f:
        f.write('\n'+TEXT.strip()+'\n')
    print('append',key)
print('DOC 109 AUDIT DONE')
