# LAYOUT-SHIM: SD=scripts, ROOT=project root
import os as _os
SD=_os.path.dirname(_os.path.abspath(__file__))
ROOT=_os.path.dirname(SD)
# -*- coding: utf-8 -*-
"""第一百零七节幂等接线：21.2 四段信号链连播独立块 + 源块同步 + 13 份重打包。
写文件一律 newline=''，保持分层源码 LF（第一百零二节回归审核修正）。"""
import io, os, sys, subprocess
HERE =ROOT
def rd(n): return io.open(os.path.join(HERE, n), encoding='utf-8', newline='').read()
def wr(n, s): io.open(os.path.join(HERE, n), 'w', encoding='utf-8', newline='').write(s)

SRC = '力学实验台-分层源码.html'
BLOCK = '_107_chain_block.js'
MARK = '<!-- 第一百零七节：21.2 发射到接收四段连播 -->'
DELIVERIES = ['力学实验台.html','力学-力与测量.html','力学-运动与力.html','力学-压强.html',
  '力学-浮力.html','力学-简单机械.html','物理-物态变化.html','物理-内能.html',
  '物理-长度与时间.html','物理-质量与密度.html','物理-热机.html','物理-电与磁.html',
  '物理-电磁波与通信.html']

# 0. 源块改动先自检，避免把没改的源块同步下去
assert 'F.anim.chain=' in rd('_100_engine_block.js'), '内核源块缺第一百零七节过程量'
assert 'data-i107-link' in rd('_100_elements_block.js'), '元件源块缺连贯链路画法'
assert "const ALL=(typeof E!=='undefined'" in rd(BLOCK), '连播块内容不完整'

# 1. 独立连播块（源块改了要能重新同步）
s = rd(SRC); block = rd(BLOCK).rstrip('\n')
if MARK in s:
    a = s.index(MARK); b = s.index('</script>', a) + len('</script>')
    new = MARK + '\n<script>\n' + block + '\n</script>'
    if s[a:b] == new: print('skip i107 play block (already synced)')
    else: wr(SRC, s[:a] + new + s[b:]); print('sync i107 play block')
else:
    pos = s.rfind('</script>'); assert pos > 0
    cut = pos + len('</script>')
    wr(SRC, s[:cut] + '\n' + MARK + '\n<script>\n' + block + '\n</script>\n' + s[cut:])
    print('wire i107 play block')

s = rd(SRC)
assert s.count(MARK) == 1
assert s.index(MARK) > s.index('InquiryCore.init({')
assert s.index(MARK) > s.index('<!-- 第一百零六节：切换即自动播，反复摩擦一直播 -->')
assert 'data-i107-play' in s and '__I107_PLAY__' in s
assert '\r\n' not in s, '分层源码被写成 CRLF'

# 2. 源块 → 正式内核／元件／宿主，再重打包 13 份
#    _wire_103.py 内含 _sync_100.py 与 node _build_mechanics.js，且自身幂等
subprocess.check_call([sys.executable, os.path.join(SD,'_wire_103.py')], cwd=ROOT)

s = rd(SRC)
assert 'data-i107-play' in s and '__I107_PLAY__' in s and '\r\n' not in s
assert 'F.anim.chain=' in rd('mechanics-engine.js')
assert 'data-i107-link' in rd('mechanics-elements.js')
for n in DELIVERIES:
    t = rd(n)
    assert '__I107_PLAY__' in t and 'data-i107-link' in t and 'F.anim.chain=' in t, '交付未同步: ' + n
print('WIRE 107 DONE: 13 份交付同源，分层源码仍 LF')
