# LAYOUT-SHIM: SD=scripts, ROOT=project root
import os as _os
SD=_os.path.dirname(_os.path.abspath(__file__))
ROOT=_os.path.dirname(SD)
# -*- coding: utf-8 -*-
"""幂等刷新宿主配置块里的第九十五节六课配置。"""
import io, os
D =ROOT
P = os.path.join(D, '_94_host_block.js')
s = io.open(P, encoding='utf-8').read()
blk = io.open(os.path.join(D, '_95_host_block.js'), encoding='utf-8').read()
HEAD = '/* =========================================================================\n * 第九十五节'
LATER = ['/* =========================================================================\n * 第一百二十五节',
         '/* =========================================================================\n * 第一百二十八节']
ANCHOR = '/* 不带 ?exp= 直接打开课件时，课本实验页也能用；默认落第一课的静止帧。 */'
assert s.count(ANCHOR) == 1, 'init anchor'
if HEAD in s:
    a = s.index(HEAD)
    later = [s.find(h, a) for h in LATER]
    later = [x for x in later if x >= 0]
    b = min(later) if later else s.index(ANCHOR)
    assert a < b
    s = s[:a] + blk + '\n' + s[b:]
else:
    a = s.index(ANCHOR)
    s = s[:a] + blk + '\n' + s[a:]
io.open(P, 'w', encoding='utf-8', newline='').write(s)
print('wired host block:', len(s), 'bytes')
