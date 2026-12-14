# LAYOUT-SHIM: SD=scripts, ROOT=project root
import os as _os
SD=_os.path.dirname(_os.path.abspath(__file__))
ROOT=_os.path.dirname(SD)
# -*- coding: utf-8 -*-
"""第一百零六节幂等接线：自动播独立块 + 同步 host 源块 + 13 份重打包。
写文件一律 newline=''，保持分层源码 LF。"""
import io, os, sys, subprocess
HERE=ROOT
def rd(n):return io.open(os.path.join(HERE,n),encoding='utf-8',newline='').read()
def wr(n,s):io.open(os.path.join(HERE,n),'w',encoding='utf-8',newline='').write(s)
SRC='力学实验台-分层源码.html';BLOCK='_106_auto_block.js';MARK='<!-- 第一百零六节：切换即自动播，反复摩擦一直播 -->'
DELIVERIES=['力学实验台.html','力学-力与测量.html','力学-运动与力.html','力学-压强.html',
  '力学-浮力.html','力学-简单机械.html','物理-物态变化.html','物理-内能.html',
  '物理-长度与时间.html','物理-质量与密度.html','物理-热机.html','物理-电与磁.html',
  '物理-电磁波与通信.html']

assert 'I100_LOOP' in rd('_100_host_block.js'),'host 源块缺循环配置'
assert "msg:\"这一组过程会自己走完" in rd(SRC),'分层源码缺记录闸门放行'
assert "typeof cfg.endless==='function'" in rd(SRC),'分层源码缺 endless 动态判定'

s=rd(SRC);block=rd(BLOCK).rstrip('\n')
if MARK in s:
    a=s.index(MARK);b=s.index('</script>',a)+len('</script>')
    new=MARK+'\n<script>\n'+block+'\n</script>'
    if s[a:b]!=new:wr(SRC,s[:a]+new+s[b:]);print('sync auto block')
    else:print('skip auto block (already synced)')
else:
    pos=s.rfind('</script>');assert pos>0
    cut=pos+len('</script>')
    wr(SRC,s[:cut]+'\n'+MARK+'\n<script>\n'+block+'\n</script>\n'+s[cut:])
    print('wire auto block')
s=rd(SRC)
assert s.count(MARK)==1 and s.index(MARK)>s.index('InquiryCore.init({')
assert 'i106Auto' in s and '\r\n' not in s,'分层源码被写成 CRLF'

# _wire_103.py 内含 _sync_100.py（host 源块 → 正式分层源码）与 13 份重打包
subprocess.check_call([sys.executable,os.path.join(SD,'_wire_103.py')],cwd=ROOT)
s=rd(SRC)
assert 'i106Auto' in s and 'I100_LOOP' in s and '\r\n' not in s
for n in DELIVERIES:
    t=rd(n)
    assert 'i106Auto' in t and 'I100_LOOP' in t and '这一组过程会自己走完' in t,'交付未同步: '+n
print('WIRE 106 DONE: 13 份交付同源，分层源码仍 LF')
