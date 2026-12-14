# LAYOUT-SHIM: SD=scripts, ROOT=project root
import os as _os
SD=_os.path.dirname(_os.path.abspath(__file__))
ROOT=_os.path.dirname(SD)
# -*- coding: utf-8 -*-
"""第九十九节放大复核第二轮：把「浸没」画面与内核同一份几何对齐。
第一轮只修了文字相压；这次放大看装置，发现「乙 浸没」的铝块只浸了半截、
溢水口不跟着「装满时的水面」，画面与 F浮=ρ液gV排 的读数不同源。
只改元件画法坐标，不改内核规则、不改读数。
"""
import io, os
HERE =ROOT
def rd(n): return io.open(os.path.join(HERE,n),encoding='utf-8').read()
def wr(n,s): io.open(os.path.join(HERE,n),'w',encoding='utf-8',newline='').write(s)

PAIRS = [
# 溢水口固定在「装满时的水面」高度，没装满时水面明显低一截
("""  if(fill) {
    s+=`<line x1="${x+w}" y1="${y+34}" x2="${x+w+26}" y2="${y+34}" stroke="#475569" stroke-width="3"/>`;
    s+=`<path d="M${x+w+26} ${y+34} l10 10" stroke="#475569" stroke-width="2"/>`;
  }""",
 """  if(fill) {
    /* 溢水口是杯子固定结构，位置按「装满时的水面」给；没装满时水面低于它，
       才看得见教材说的「水面与溢水口相平」这一条要求。 */
    const sy=y+h-(h-8)*(spoutLevel===undefined?level:spoutLevel);
    s+=`<line x1="${x+w}" y1="${sy}" x2="${x+w+26}" y2="${sy}" stroke="#475569" stroke-width="3"/>`;
    s+=`<path d="M${x+w+26} ${sy} l10 10" stroke="#475569" stroke-width="2"/>`;
  }"""),
("function b99Cup(x,y,w,h,liquid,level,fill){",
 "function b99Cup(x,y,w,h,liquid,level,fill,spoutLevel){"),
# 称重法：终态物块顶面落到水面，蓝色浸水比例按真实水下深度算
("const dip=f.anim.dip,mx=290,my=140,bx=mx-24,by=225+dip*72;",
 "const dip=f.anim.dip,mx=290,my=140,bx=mx-24,wy=270+180-172*0.72,\n"
 "      by=225+(wy-225)*dip;"),
("    s+=b99Block(bx,by,48,52,dip,R.obj);\n    if(R.immersed)s+=b99Forces(bx+170,by+26,R);",
 "    s+=b99Block(bx,by,48,52,Math.max(0,Math.min(1,(by+52-wy)/52)),R.obj);\n"
 "    if(R.immersed)s+=b99Forces(bx+254,by+26,R);"),
# 探究因素：块底从水面依次下沉 1/3、2/3、全部，蓝色高度与水下深度同一份数
("const dip=f.anim.dip,mx=290,my=140,bx=mx-24,by=270-(part*dip*52);",
 "const dip=f.anim.dip,mx=290,my=140,bx=mx-24,wy=270+180-172*0.72,\n"
 "      by=wy-52+52*part*dip;"),
("    s+=b99Forces(bx+170,by+26,R);\n    s+=b99T(24,452,'控制变量",
 "    s+=b99Forces(bx+254,by+26,R);\n    s+=b99T(24,452,'控制变量"),
# 阿基米德：物块终态顶面齐水面；溢水口按装满档给；水滴从溢水口落到小桶
("const dip=f.anim.dip,ov=f.anim.overflow,mx=290,my=132,bx=mx-24,by=240+dip*60;",
 "const level=q.fill==='low'?0.58:0.78,wy=262+180-172*level,spoutY=262+180-172*0.78;\n"
 "    const dip=f.anim.dip,ov=f.anim.overflow,mx=290,my=132,bx=mx-24,\n"
 "      by=240+(wy-240)*dip;"),
("      s+=b99Block(bx,by,48,52,inCup?dip:0,R.obj);",
 "      s+=b99Block(bx,by,48,52,inCup?Math.max(0,Math.min(1,(by+52-wy)/52)):0,R.obj);"),
("    s+=b99Cup(210,262,160,180,q.liq.name,R.fill==='low'?0.58:0.78,true);",
 "    s+=b99Cup(210,262,160,180,q.liq.name,level,true,0.78);"),
("      for(let i=0;i<4;i++)s+=`<circle cx=\"${372+i*5}\" cy=\"${296+ov*48+i*7}\" r=\"3\" fill=\"#3b82f6\" opacity=\"${0.35+ov*0.5}\"/>`;",
 "      for(let i=0;i<4;i++)s+=`<circle cx=\"${372+i*5}\" cy=\"${spoutY+10+ov*40+i*7}\" r=\"3\" fill=\"#3b82f6\" opacity=\"${0.35+ov*0.5}\"/>`;"),
("    if(R.immersed)s+=b99Forces(bx+170,by+26,R);",
 "    if(R.immersed)s+=b99Forces(bx+254,by+26,R);"),
]
for name in ('_99_elements_block.js','mechanics-elements.js'):
    s = rd(name); n = 0
    for old,new in PAIRS:
        if old in s:
            s = s.replace(old,new,1); n += 1
    assert n >= 7, (name,n)
    wr(name,s)
    print('fixed',name,'replacements',n)
print('FIX 99 VISUAL2 DONE')
