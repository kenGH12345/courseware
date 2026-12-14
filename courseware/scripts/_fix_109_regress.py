# LAYOUT-SHIM: SD=scripts, ROOT=project root
import os as _os
SD=_os.path.dirname(_os.path.abspath(__file__))
ROOT=_os.path.dirname(SD)
# -*- coding: utf-8 -*-
"""第一百零九节审核修正：恢复 _wire_109.py 右边界过宽误删的第九十九节两块，
并修元件层导出表被 replace(...,1) 打在 registerElement 上的污染。
只做恢复与局部修正，不动第一百零九节新增内容；可重复运行。
写文件一律 newline=''，保持分层源码 LF（第一百零二节回归审核修正）。"""
import io, os
HERE =ROOT
def rd(n): return io.open(os.path.join(HERE, n), encoding='utf-8', newline='').read()
def wr(n, s): io.open(os.path.join(HERE, n), 'w', encoding='utf-8', newline='').write(s)

# 1. 元件层：第九十九节三套教材装置画法（b99Frame 等）被删，只剩一条导出表引用
E = 'mechanics-elements.js'
s = rd(E)
# 原产线顺序是「第九十七节块 → 第九十九节块 → 第一百节块 → const MechanicsElements」；
# 不能插在 const MechanicsElements 之前，因为 _sync_100.py 的替换区间是
# 「第一百节块开头 → const MechanicsElements」，会把第九十九节块一起吃掉。
ANCHOR_E = '/* ---- 第一百节：九全第二十一章四条教材实验的装置画法 ----'
MARK_E = 'function b99Frame('
if MARK_E in s:
    print('skip ninth-nine elements (already present)')
else:
    assert ANCHOR_E in s, '元件层找不到注入锚点'
    s = s.replace(ANCHOR_E, rd('_99_elements_block.js').rstrip('\n') + '\n' + ANCHOR_E, 1)
    wr(E, s)
    print('restore ninth-nine elements', len(rd('_99_elements_block.js')), 'bytes')

# 2. 分层源码宿主：第九十九节配置表与 B99_GUESS_TABLE 被删，只剩引用
S = '力学实验台-分层源码.html'
s = rd(S)
# 同理：_sync_100.py 的宿主替换区间是「第一百节宿主块开头 → const EXP_IDS」。
ANCHOR_S = '/* ---- 第一百节：九全第二十一章四课宿主配置化接线 ----'
MARK_S = 'const B99_KEYS=E.B99_KINDS.slice();'
if MARK_S in s:
    print('skip ninth-nine host (already present)')
else:
    assert ANCHOR_S in s, '分层源码找不到注入锚点'
    s = s.replace(ANCHOR_S, rd('_99_host_block.js').rstrip('\n') + '\n' + ANCHOR_S, 1)
    wr(S, s)
    print('restore ninth-nine host', len(rd('_99_host_block.js')), 'bytes')

# 3. 元件层导出表污染：replace(...,1) 打在 registerElement('emHandGeneratorRig'...) 上
s = rd(E)
BAD = "paint:em97HandGeneratorRigPaint,em97TracedLines,em97GridDisplay});"
if BAD in s:
    s = s.replace(BAD, "paint:em97HandGeneratorRigPaint});", 1)
    wr(E, s)
    print('clean registerElement pollution')
else:
    print('skip registerElement pollution')
s = rd(E)
OLDEXP = 'Object.assign(MechanicsElements,{em97Shell,'
i = s.index(OLDEXP)
j = s.index('\n', i)
line = s[i:j]
if 'em97TracedLines,em97GridDisplay' not in line:
    assert line.endswith('em97HandGeneratorRigPaint});'), '导出表末行不是预期形态: ' + line[-60:]
    newline = line.replace('em97HandGeneratorRigPaint});',
                           'em97HandGeneratorRigPaint,em97TracedLines,em97GridDisplay});')
    wr(E, s[:i] + newline + s[j:])
    print('fix elements export table')
else:
    print('skip elements export table')

# 4. 自检：三份正式文件都得同时有第九十九节与第一百零九节的东西
s = rd(E)
assert 'function b99Frame(' in s and 'data-em109-lines' in s
assert s.count('em97TracedLines,em97GridDisplay') == 1
s = rd(S)
assert 'const B99_GUESS_TABLE=' in s and '__EM109__' in s and '\r\n' not in s
assert rd('mechanics-engine.js').count('const B99_TEXTBOOK=') == 1
assert 'EM109_EXPLORE' in rd('mechanics-engine.js')
print('FIX 109 REGRESS DONE: 第九十九节两块已归位，元件导出表已修，分层源码仍 LF')
