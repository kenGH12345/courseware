# LAYOUT-SHIM: SD=scripts, ROOT=project root
import os as _os
SD=_os.path.dirname(_os.path.abspath(__file__))
ROOT=_os.path.dirname(SD)
# -*- coding: utf-8 -*-
"""第一百零九节审核修正：恢复被 _wire_109.py 首次接线误删的分层源码中间宿主块。
首次接线把「第九十七节续接 → const EXP_IDS」整段换成 _97_host_block.js，
连带删掉第一百节等宿主块（_sync_100.py 立刻报 substring not found）。
13 份交付尚未重打包，仍带完整脚本，从总复习版取回中间块。"""
import io,os
HERE=ROOT
def rd(n):return io.open(os.path.join(HERE,n),encoding='utf-8',newline='').read()
def wr(n,s):io.open(os.path.join(HERE,n),'w',encoding='utf-8',newline='').write(s)
SRC='力学实验台-分层源码.html';BACKUP='力学实验台.html'
A='/* ---- 第九十七节续接：第二十章 11 课宿主配置化接线 ----'
B='/* ---- 第一百节：九全第二十一章四课宿主配置化接线'
C="const EXP_IDS=ACTIVE_TOPIC==='all'?"
full=rd(BACKUP)
a=full.index(A);b=full.index(B,a);c=full.index(C,b)
middle=full[b:c]   # 第一百节等中间宿主块，逐字取回
s=rd(SRC);x=s.index(A);y=s.index(C,x)
new=rd('_97_host_block.js').rstrip('\n')+'\n'+middle
if s[x:y]!=new:
    wr(SRC,s[:x]+new+s[y:]);print('restored middle host blocks',len(middle),'bytes')
else:print('skip (already restored)')
s=rd(SRC)
assert B in s and 'I100_AUTO' in s and '第一百零六节' in s
assert s.index(B)>s.index(A) and s.index(B)<s.index(C)
print('FIX 109 SRC DONE')
