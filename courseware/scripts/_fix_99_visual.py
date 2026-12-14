# LAYOUT-SHIM: SD=scripts, ROOT=project root
import os as _os
SD=_os.path.dirname(_os.path.abspath(__file__))
ROOT=_os.path.dirname(SD)
# -*- coding: utf-8 -*-
"""第九十九节放大复核修正：同步改源块与正式元件层。
两处都是画面坐标，不改内核规则与读数：
1. 三力示意整组右移，F拉 标签不再压到弹簧测力计 0–10 N 刻度数字；
2. 杯名移到杯内底部，不再与画面底部两行教材步骤说明相压。
"""
import io, os
HERE =ROOT
def rd(n): return io.open(os.path.join(HERE,n),encoding='utf-8').read()
def wr(n,s): io.open(os.path.join(HERE,n),'w',encoding='utf-8',newline='').write(s)

PAIRS = [
  ("s+=b99T(x+w/2,y+h+30,liquid,10,'#475569','middle');",
   "s+=b99T(x+w/2,y+h-14,liquid,10,'#475569','middle');"),
  ("if(R.immersed)s+=b99Forces(bx+70,by+26,R);",
   "if(R.immersed)s+=b99Forces(bx+170,by+26,R);"),
  ("s+=b99Forces(bx+80,by+26,R);",
   "s+=b99Forces(bx+170,by+26,R);"),
  ("if(R.immersed)s+=b99Forces(bx+80,by+26,R);",
   "if(R.immersed)s+=b99Forces(bx+170,by+26,R);"),
]
for name in ('_99_elements_block.js','mechanics-elements.js'):
    s = rd(name); n = 0
    for old,new in PAIRS:
        if old in s:
            s = s.replace(old,new); n += 1
    assert n >= 3, (name,n)
    wr(name,s)
    print('fixed',name,'replacements',n)
print('FIX 99 VISUAL DONE')
