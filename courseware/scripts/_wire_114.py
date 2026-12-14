# LAYOUT-SHIM: SD=scripts, ROOT=project root
import os as _os
SD=_os.path.dirname(_os.path.abspath(__file__))
ROOT=_os.path.dirname(SD)
# -*- coding: utf-8 -*-
"""第一百一十四节幂等接线：把参考作品表现版手摇发电机画法换进元件源块，再走 113 接线重打包 13 份。
写文件一律 newline=''，保持分层源码 LF。"""
import io, os, sys, subprocess
HERE=ROOT
def rd(n):return io.open(os.path.join(HERE,n),encoding='utf-8',newline='').read()
def wr(n,s):io.open(os.path.join(HERE,n),'w',encoding='utf-8',newline='').write(s)
ELE='_97_elements_block.js';RIG='_114_rig_block.js'
A='/* ⑪ 研究手摇发电机';B='/* 十一行一行注册'
MARK='第一百一十四节'
s=rd(ELE);new=rd(RIG).rstrip('\n')
a=s.index(A);b=s.index(B,a)
if MARK in s[a:b] and s[a:b].strip()==new.strip():print('skip 114 rig (already synced)')
else:
    wr(ELE,s[:a]+new+'\n'+s[b:]);print('sync 114 rig')
s=rd(ELE)
a2=s.index(A);b2=s.index(B,a2);seg=s[a2:b2]
assert s.count(MARK)>=1 and 'function em97HandGeneratorRigPaint' in seg
assert 'data-em114-coil' in seg and 'data-em111-field-line' in seg and 'data-em113-hit' in seg
assert 'em97GapFieldLines(320,290' not in seg,'旧蹄形画法还留着'
assert seg.strip()==new.strip(),'新画法与源块不同步'
subprocess.check_call([sys.executable,os.path.join(SD,'_wire_113.py')],cwd=ROOT)
s=rd(ELE)
assert 'EM113_RIG' in rd('mechanics-engine.js')
DELIVERIES=['力学实验台.html','力学-力与测量.html','力学-运动与力.html','力学-压强.html',
  '力学-浮力.html','力学-简单机械.html','物理-物态变化.html','物理-内能.html',
  '物理-长度与时间.html','物理-质量与密度.html','物理-热机.html','物理-电与磁.html',
  '物理-电磁波与通信.html']
for n in DELIVERIES:
    t=rd(n)
    assert 'EM113_RIG' in t and 'data-em114-coil' in t and '__EM113__' in t,'交付未同步: '+n
assert 'data-em114-coil' in rd('mechanics-elements.js')
print('WIRE 114 DONE: 13 份交付同源')
