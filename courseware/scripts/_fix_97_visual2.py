# LAYOUT-SHIM: SD=scripts, ROOT=project root
import os as _os
SD=_os.path.dirname(_os.path.abspath(__file__))
ROOT=_os.path.dirname(SD)
# -*- coding: utf-8 -*-
import io,os
HERE=ROOT
def rd(n):return io.open(os.path.join(HERE,n),encoding='utf-8').read()
def wr(n,s):io.open(os.path.join(HERE,n),'w',encoding='utf-8',newline='').write(s)
PAIRS=[
# 1. 小磁针阵列可选不画 N 字母（避免与螺线管电流符号压字），阵列收进左侧装置区
("function em97NeedleArray(x0,y0,cols,rows,dx,dy,angle){",
 "function em97NeedleArray(x0,y0,cols,rows,dx,dy,angle,showPole){"),
("  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++)s+=em97Needle(x0+i*dx,y0+j*dy,angle,9,true);",
 "  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++)s+=em97Needle(x0+i*dx,y0+j*dy,angle,9,showPole!==false);"),
("    if(R.show==='needles')s+=em97NeedleArray(160,180,9,5,70,62,R.angle);\n    if(R.show==='filings')s+=em97Filings(170,190,9,5,70,62,1,(i,j)=>R.angle+(i-4)*8);",
 "    if(R.show==='needles')s+=em97NeedleArray(150,190,6,5,78,58,R.angle);\n    if(R.show==='filings')s+=em97Filings(150,190,7,5,68,58,1,(i,j)=>R.angle+(i-3)*8);"),
# 2. 悬挂磁体的标签移出旋转组，避免旋转后压在磁极字母上
("    s+=`<g transform=\"rotate(${em97P(F.swing)} ${cx} ${V.magnetY})\">`\n      +em97BarMagnet(cx,V.magnetY,150,44,R.pair[1]==='S',`悬挂磁体：${R.pair[1]} 极朝向来的一块`)+`</g>`;",
 "    s+=`<g transform=\"rotate(${em97P(F.swing)} ${cx} ${V.magnetY})\">`\n      +em97BarMagnet(cx,V.magnetY,150,44,R.pair[1]==='S','')+`</g>`;\n    s+=em97T(cx,380,`悬挂磁体：${R.pair[1]} 极朝向来的一块`,10.5,'#64748b','middle');"),
# 3. 奥斯特导线说明挪离电流箭头标签
("    s+=em97T(150,V.magnetY-18,'直导线（与小磁针平行，南北放置）',10.5,'#92400e');",
 "    s+=em97T(150,232,'直导线（与小磁针平行，南北放置）',10.5,'#92400e');"),
# 4. 螺线管分布课的小磁针阵列不画 N 字母（红蓝两色仍区分 N/S），避开 ⊙⊗ 符号
("    else s+=em97NeedleArray(150,205,10,5,44,44,F.needleAngle);",
 "    else s+=em97NeedleArray(150,205,10,5,44,44,F.needleAngle,false);"),
]
for n in ['_97_elements_block.js','mechanics-elements.js']:
    s=rd(n);o=s;missing=[]
    for a,b in PAIRS:
        if a in s:s=s.replace(a,b,1)
        else:missing.append(a[:52])
    if s!=o:wr(n,s)
    print(n,'patched',len(PAIRS)-len(missing),'of',len(PAIRS),'missing',missing)
