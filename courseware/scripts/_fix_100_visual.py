# LAYOUT-SHIM: SD=scripts, ROOT=project root
import os as _os
SD=_os.path.dirname(_os.path.abspath(__file__))
ROOT=_os.path.dirname(SD)
# -*- coding: utf-8 -*-
"""第一百节人工放大复核修正：把 _100_elements_block.js 的画法同步回正式元件层。
抓到的两个真缺口（自动判据量不到「图形压文字」和「链路末端器材挂错位置」）：
  1) 21.2 发射波纹原来从天线顶 (226,120) 长到 y=24，穿过「② 天线发射」步骤条与「发射天线」标签；
     改从天线中部 (226,190) 扩散并夹住半径 56，「已选到同一档」文字下移到 y=300。
  2) 21.2 扬声器原来在发射端话筒上方 (132,200)，教材链路里它在解调之后；
     移到接收端 (540,200) 并补一条从调谐解调到扬声器的连线。
顺手把「弯弯的水流」标签从水流线上挪到上方空白；i100Wave 的 cap 参数防止波纹再长进步骤条。
"""
import io, os
HERE =ROOT
def rd(n): return io.open(os.path.join(HERE,n),encoding='utf-8',newline='').read()
def wr(n,s): io.open(os.path.join(HERE,n),'w',encoding='utf-8',newline='').write(s)

name = 'mechanics-elements.js'
s = rd(name)
start = s.index('/* ---- 第一百节')
end = s.index('const MechanicsElements={TYPES,PAINTERS,ICONS,', start)
block = rd('_100_elements_block.js').rstrip('\n')
s = s[:start] + block + '\n\n' + s[end:]
wr(name, s)
print('SYNC 100 ELEMENTS OK', len(block), 'bytes')
