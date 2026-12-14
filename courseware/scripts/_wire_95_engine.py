# LAYOUT-SHIM: SD=scripts, ROOT=project root
import os as _os
SD=_os.path.dirname(_os.path.abspath(__file__))
ROOT=_os.path.dirname(SD)
# -*- coding: utf-8 -*-
"""幂等刷新 circuit-engine.js 里的第九十五节内核块。"""
import io, os
D =ROOT
P = os.path.join(D, 'circuit-engine.js')
s = io.open(P, encoding='utf-8').read()
blk = io.open(os.path.join(D, '_95_engine_block.js'), encoding='utf-8').read()
HEAD = '/* ==========================================================================\n * 第九十五节'
TAIL = 'const CircuitEngine={f,clamp,num,pick,...F95_API,'
assert s.count(TAIL) == 1, 'export anchor'
if HEAD in s:
    a = s.index(HEAD)
    b = s.index(TAIL)
    assert a < b
    s = s[:a] + blk + '\n' + s[b:]
else:
    a = s.index('const CircuitEngine={f,clamp,num,pick,')
    s = s[:a] + blk + '\n' + s[a:].replace(
        'const CircuitEngine={f,clamp,num,pick,', TAIL, 1)
io.open(P, 'w', encoding='utf-8', newline='').write(s)
print('wired engine block:', len(s), 'bytes')
