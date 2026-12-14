# LAYOUT-SHIM: SD=scripts, ROOT=project root
import os as _os
SD=_os.path.dirname(_os.path.abspath(__file__))
ROOT=_os.path.dirname(SD)
# -*- coding: utf-8 -*-
"""第一百零五节幂等接线：开关状态示意（元件源块）＋章内链外部证据回补（102 块）→ 同步 → 13 份重打包。
写文件一律 newline=''，保持分层源码 LF（第一百零二节回归审核修正）。"""
import io, os, sys, subprocess
HERE=ROOT
def rd(n):return io.open(os.path.join(HERE,n),encoding='utf-8',newline='').read()
SRC='力学实验台-分层源码.html'
DELIVERIES=['力学实验台.html','力学-力与测量.html','力学-运动与力.html','力学-压强.html',
  '力学-浮力.html','力学-简单机械.html','物理-物态变化.html','物理-内能.html',
  '物理-长度与时间.html','物理-质量与密度.html','物理-热机.html','物理-电与磁.html',
  '物理-电磁波与通信.html']

assert 'data-i105-switch' in rd('_100_elements_block.js'),'元件源块缺开关示意'
assert '打开或关闭电灯' in rd('_102_chain_block.js'),'章内链源块缺外部证据回补'
# 102 块是分层源码末尾的独立 script，源块改了要重新同步
subprocess.check_call([sys.executable,os.path.join(SD,'_wire_102.py')],cwd=ROOT)
# 103 脚本内已含 _sync_100.py（同步元件源块到 mechanics-elements.js）与 13 份重打包
subprocess.check_call([sys.executable,os.path.join(SD,'_wire_103.py')],cwd=ROOT)
s=rd(SRC)
# 分层源码用 <script src="mechanics-elements.js"> 外链元件层，开关示意不在源码正文里；
# 章内链是源码末尾的独立 script，才该在这里查。初版自检把两处混在一起，属判据自身写错。
assert '打开或关闭电灯' in s
assert 'data-i105-switch' in rd('mechanics-elements.js')
assert '\r\n' not in s,'分层源码被写成 CRLF'
assert len(DELIVERIES)==13
for n in DELIVERIES:
    t=rd(n)
    assert 'data-i105-switch' in t and '打开或关闭电灯' in t,'交付未同步: '+n
print('WIRE 105 DONE: 13 份交付同源，分层源码仍 LF')
