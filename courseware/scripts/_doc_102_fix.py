# LAYOUT-SHIM: SD=scripts, ROOT=project root
import os as _os
SD=_os.path.dirname(_os.path.abspath(__file__))
ROOT=_os.path.dirname(SD)
# -*- coding: utf-8 -*-
"""第一百零二节回归审核修正：产线脚本把分层源码 LF 写成 CRLF，旧判据 \n 锚点失效。"""
import io, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PATHS = [
    r'C:/Users/kenzheng/.workbuddy/skills/interactive-courseware-builder/SKILL.md',
    r'C:/Users/kenzheng/.workbuddy/skills/interactive-courseware-builder/references/custom-sim-architecture.md',
    os.path.join(ROOT, 'courseware', '力学实验台-教师讲稿.md'),
    os.path.join(ROOT, '.workbuddy', 'memory', '2026-12-10.md'),
]
TEXT = r'''
**第一百零二节回归审核修正（换行）**：首轮全量回归跑到 84/104 时出现 1 条 `FAIL 1.8 宿主运动条提示按当前教材步骤给，宿主不写死四步文案`（`_test_physics_density_cube.cjs`），48 PASS / 1 FAIL。原因不在产物、在产线：`_wire_102.py` 用 `io.open(SRC,'w',encoding='utf-8')` 写分层源码，Windows 默认把 LF 换成 CRLF（实测 6729 个 CRLF），旧判据的 `host.includes("p.sample==='stone'\n        ?E.DENSITY_MEASURE_VIEW...")` 锚点因此失效——第九十七节已立过「产线脚本写文件一律 `newline=''`，不许把源码 LF 改成 CRLF」的规矩，本轮新写的产线又踩一次。修法：给 `_wire_102.py` 四处写文件都加 `newline=''`，把分层源码 6729 个 CRLF 全换回 LF，`node _build_mechanics.js` 重打包 13 份，失败专项复跑 **49 PASS / 0 FAIL**；首轮回归快照作废，停掉后重建干净目录。四份文档最终数字以重建后的 `/tmp/reg_102_final/` 为准。
'''
MARK = '第一百零二节回归审核修正（换行）'
for path in PATHS:
    old = io.open(path, encoding='utf-8').read()
    if MARK in old:
        print('skip', os.path.basename(path))
        continue
    with io.open(path, 'a', encoding='utf-8', newline='') as f:
        f.write('\n' + TEXT.strip() + '\n')
    print('append', os.path.basename(path))
print('DOC 102 FIX DONE')
