# LAYOUT-SHIM: SD=scripts, ROOT=project root
import os as _os
SD=_os.path.dirname(_os.path.abspath(__file__))
ROOT=_os.path.dirname(SD)
# -*- coding: utf-8 -*-
"""第一百节源块 → 正式文件同步（幂等）。改 _100_*_block.js 之后跑一次，再跑 node _build_mechanics.js。
_wire_100.py 只在第一次注入，之后不再替换已注入内容；本脚本负责把源块改动同步进三个正式文件。
"""
import io, os
HERE =ROOT
def rd(n): return io.open(os.path.join(HERE,n),encoding='utf-8',newline='').read()
def wr(n,s): io.open(os.path.join(HERE,n),'w',encoding='utf-8',newline='').write(s)

JOBS = [
    ('mechanics-engine.js', '_100_engine_block.js',
     '/* ---- 第一百节', 'Object.assign(MechanicsEngine,{I100_TEXTBOOK'),
    ('mechanics-elements.js', '_100_elements_block.js',
     '/* ---- 第一百节', 'const MechanicsElements={TYPES,PAINTERS,ICONS,'),
    ('力学实验台-分层源码.html', '_100_host_block.js',
     '/* ---- 第一百节：九全第二十一章四课宿主配置化接线', "const EXP_IDS=ACTIVE_TOPIC==='all'?"),
]
for name, block_name, start_mark, end_mark in JOBS:
    s = rd(name)
    start = s.index(start_mark)
    end = s.index(end_mark, start)
    block = rd(block_name).rstrip('\n')
    changed = s[start:end] != block + '\n'
    s = s[:start] + block + '\n' + s[end:]
    wr(name, s)
    print(('patched ' if changed else 'same ') + name, len(block), 'bytes')
print('SYNC 100 DONE')
