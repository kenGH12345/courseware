# LAYOUT-SHIM: SD=scripts, ROOT=project root
import os as _os
SD=_os.path.dirname(_os.path.abspath(__file__))
ROOT=_os.path.dirname(SD)
# -*- coding: utf-8 -*-
"""幂等刷新 circuit-elements.js 里的第九十五节元件块。"""
import io, os
D =ROOT
P = os.path.join(D, 'circuit-elements.js')
s = io.open(P, encoding='utf-8').read()
blk = io.open(os.path.join(D, '_95_elements_block.js'), encoding='utf-8').read()
HEAD = '/* ==========================================================================\n * 第九十五节'
ANCHOR = '/* ===================== 一行注册：新增实验只补这一行 ===================== */'
TAIL = 'const E95_API={'
assert s.count(ANCHOR) == 1, 'register anchor'
if HEAD in s:
    a = s.index(HEAD)
    b = s.index(ANCHOR)
    assert a < b
    s = s[:a] + blk + '\n' + s[b:]
else:
    a = s.index(ANCHOR)
    s = s[:a] + blk + '\n' + s[a:]
old = '  const r=E94_RIGS[kind];if(!r)return \'\';'
new = '  const r=E94_RIGS[kind]||E95_RIGS[kind];if(!r)return \'\';'
if s.count(old) == 1:
    s = s.replace(old, new, 1)
else:
    assert s.count(new) == 1, 'paintRig anchor'
old2 = 'const CircuitElements={E94_RIGS,paintRig,'
new2 = 'const CircuitElements={E94_RIGS,paintRig,...E95_API,'
if s.count(old2) == 1:
    s = s.replace(old2, new2, 1)
else:
    assert s.count(new2) == 1, 'export anchor'
io.open(P, 'w', encoding='utf-8', newline='').write(s)
print('wired elements block:', len(s), 'bytes')
