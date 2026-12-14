# LAYOUT-SHIM: SD=scripts, ROOT=project root
import os as _os
SD=_os.path.dirname(_os.path.abspath(__file__))
ROOT=_os.path.dirname(SD)
# -*- coding: utf-8 -*-
import io,os
HERE=ROOT
def rd(n):return io.open(os.path.join(HERE,n),encoding='utf-8').read()
def wr(n,s):io.open(os.path.join(HERE,n),'w',encoding='utf-8',newline='').write(s)
OLD_BAR="""function em97BarMagnet(x,y,w,h,flip,label){
  const nL=flip?'S':'N',nR=flip?'N':'S';
  return `<g data-em97-magnet="1" data-em97-flip="${flip?1:0}">`
    +`<rect x="${x-w/2}" y="${y-h/2}" width="${w/2}" height="${h}" rx="3" fill="#ef4444" stroke="#991b1b" stroke-width="1.4"/>`
    +`<rect x="${x}" y="${y-h/2}" width="${w/2}" height="${h}" rx="3" fill="#3b82f6" stroke="#1e3a8a" stroke-width="1.4"/>`"""
NEW_BAR="""function em97BarMagnet(x,y,w,h,flip,label){
  /* 与内核 emDipoleAngle 同源：默认等效 N 极在 +x（画面右）、S 极在 -x（画面左）。
     对调磁极只互换两端，绝不另给一套方向，否则磁针指向与磁体标注反着来。 */
  const nL=flip?'N':'S',nR=flip?'S':'N';
  const cL=nL==='N'?'#ef4444':'#3b82f6',bL=nL==='N'?'#991b1b':'#1e3a8a';
  const cR=nR==='N'?'#ef4444':'#3b82f6',bR=nR==='N'?'#991b1b':'#1e3a8a';
  return `<g data-em97-magnet="1" data-em97-flip="${flip?1:0}">`
    +`<rect x="${x-w/2}" y="${y-h/2}" width="${w/2}" height="${h}" rx="3" fill="${cL}" stroke="${bL}" stroke-width="1.4"/>`
    +`<rect x="${x}" y="${y-h/2}" width="${w/2}" height="${h}" rx="3" fill="${cR}" stroke="${bR}" stroke-width="1.4"/>`"""
OLD_ARROW='s+=`<polygon points="${x},${y+off*1.2} ${x-8*dir},${y+off*1.2-5} ${x-8*dir},${y+off*1.2+5}" fill="#0e7490" opacity="0.85"/>`;'
NEW_ARROW='s+=`<polygon points="${x-9*dir},${y+off*1.2} ${x+9*dir},${y+off*1.2-5} ${x+9*dir},${y+off*1.2+5}" fill="#0e7490" opacity="0.85"/>`;'
for n in ['_97_elements_block.js','mechanics-elements.js']:
    s=rd(n);o=s
    if OLD_BAR in s:s=s.replace(OLD_BAR,NEW_BAR,1)
    if OLD_ARROW in s:s=s.replace(OLD_ARROW,NEW_ARROW,1)
    if s!=o:wr(n,s);print('patched',n)
    else:print('skip',n)
