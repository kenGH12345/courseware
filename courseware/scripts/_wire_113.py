# LAYOUT-SHIM: SD=scripts, ROOT=project root
import os as _os
SD=_os.path.dirname(_os.path.abspath(__file__))
ROOT=_os.path.dirname(SD)
# -*- coding: utf-8 -*-
"""第一百一十三节幂等接线：手摇发电机可拖摇柄内核追加块 → 正式文件 + 独立交互块 + 13 份重打包。
写文件一律 newline=''，保持分层源码 LF。"""
import io, os, sys, subprocess
HERE=ROOT
def rd(n):return io.open(os.path.join(HERE,n),encoding='utf-8',newline='').read()
def wr(n,s):io.open(os.path.join(HERE,n),'w',encoding='utf-8',newline='').write(s)
SRC='力学实验台-分层源码.html'
ENGINE_ADD='_109_engine_block.js';ADD113='_113_engine_block.js'
BLOCK='_113_crank_block.js'
MARK_ENGINE='/* ---- 第一百一十三节：手摇发电机'
MARK_SCRIPT='<!-- 第一百一十三节：可拖摇柄与电流方向曲线 -->'
DELIVERIES=['力学实验台.html','力学-力与测量.html','力学-运动与力.html','力学-压强.html',
  '力学-浮力.html','力学-简单机械.html','物理-物态变化.html','物理-内能.html',
  '物理-长度与时间.html','物理-质量与密度.html','物理-热机.html','物理-电与磁.html',
  '物理-电磁波与通信.html']

# 0. 内核追加块并进第一百零九节追加块（幂等；_wire_109.py 会把它同步进 97 源块与正式内核）
s=rd(ENGINE_ADD);add=rd(ADD113).rstrip('\n')
if MARK_ENGINE in s:
    a=s.index(MARK_ENGINE)
    if s[a:]!=add+'\n':wr(ENGINE_ADD,s[:a]+add+'\n');print('sync 113 engine addon')
    else:print('skip 113 engine addon')
else:
    wr(ENGINE_ADD,s.rstrip('\n')+'\n'+add+'\n');print('wire 113 engine addon')
assert 'function em113Augment' in rd(ENGINE_ADD) and 'const EM113_CRANK=' in rd(ENGINE_ADD)

# 1. 正式内核导出表追加（幂等；_wire_109.py 不碰导出表）
t=rd('mechanics-engine.js')
OLD='em109SceneVector,em109SceneAngle,em109SceneInside,em109DeviceVector,em109NeedleAngle});'
NEW=('em109SceneVector,em109SceneAngle,em109SceneInside,em109DeviceVector,em109NeedleAngle,\n'
     'EM113_CRANK,em113CleanTrace,em113TracePoints,em113Augment});')
if 'EM113_CRANK,em113CleanTrace' in t:print('skip 113 engine export')
else:
    assert OLD in t,'找不到第一百一十节导出末行'
    wr('mechanics-engine.js',t.replace(OLD,NEW,1));print('wire 113 engine export')
# 1b. 第一百一十四节：立体线圈几何与配置也进正式内核导出表（幂等）
t=rd('mechanics-engine.js')
OLD114='EM113_CRANK,em113CleanTrace,em113TracePoints,em113Augment});'
NEW114='EM113_CRANK,em113CleanTrace,em113TracePoints,em113Augment,\nEM113_RIG,em113CoilPoints});'
if 'EM113_RIG,em113CoilPoints' in t:print('skip 114 engine export')
else:
    assert OLD114 in t,'找不到第一百一十三节导出末行'
    wr('mechanics-engine.js',t.replace(OLD114,NEW114,1));print('wire 114 engine export')

# 2. 分层源码末尾独立交互块（幂等；与 109 探索块同样的语义边界同步）
s=rd(SRC);blk=rd(BLOCK).rstrip('\n')
if MARK_SCRIPT in s:
    a=s.index(MARK_SCRIPT);b=s.index('</script>',a)+len('</script>')
    new=MARK_SCRIPT+'\n<script>\n'+blk+'\n</script>'
    if s[a:b]==new:print('skip 113 crank block (already synced)')
    else:wr(SRC,s[:a]+new+s[b:]);print('sync 113 crank block')
else:
    pos=s.rfind('</script>');assert pos>0
    cut=pos+len('</script>')
    wr(SRC,s[:cut]+'\n'+MARK_SCRIPT+'\n<script>\n'+blk+'\n</script>\n'+s[cut:])
    print('wire 113 crank block')
s=rd(SRC)
assert s.count(MARK_SCRIPT)==1 and '__EM113__' in s
assert s.index(MARK_SCRIPT)>s.index('<!-- 第一百零九节：参考站交互骨架')
assert '\r\n' not in s,'分层源码被写成 CRLF'

# 3. 同步三份源块与 13 份重打包（内部幂等）
subprocess.check_call([sys.executable,os.path.join(SD,'_wire_109.py')],cwd=ROOT)
s=rd(SRC)
assert '__EM113__' in s and 'EM113_CRANK' in rd('mechanics-engine.js')
assert 'data-em113-hit' in rd('mechanics-elements.js')
for n in DELIVERIES:
    t=rd(n)
    assert '__EM113__' in t and 'EM113_CRANK' in t and 'data-em113-hit' in t,'交付未同步: '+n
print('WIRE 113 DONE: 13 份交付同源，分层源码仍 LF')
