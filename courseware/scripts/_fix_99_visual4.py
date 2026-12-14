# LAYOUT-SHIM: SD=scripts, ROOT=project root
import os as _os
SD=_os.path.dirname(_os.path.abspath(__file__))
ROOT=_os.path.dirname(SD)
# -*- coding: utf-8 -*-
"""第九十九节放大复核第四轮：底部两行教材说明原来横穿烧杯，改成收进右侧观察卡片。
只挪文案位置，不删任何教材步骤、不改内核与读数。
"""
import io, os
HERE =ROOT
def rd(n): return io.open(os.path.join(HERE,n),encoding='utf-8').read()
def wr(n,s): io.open(os.path.join(HERE,n),'w',encoding='utf-8',newline='').write(s)

CUT = [
  "    s+=b99T(24,452,'甲 空气中读 G → 乙 浸没读 F拉 → 丙 只改深度再读；F浮 = G − F拉',10.5,'#475569');\n",
  "    s+=b99T(24,452,'控制变量：一次只改浸入体积／液体密度／物体材料／浸没深度中的一个',10.5,'#475569');\n",
  "    s+=b99T(24,452,'甲 测空桶 → 乙 测物重 → 丙 浸没并用小桶接水 → 丁 称桶和水；F浮 = G排',10.5,'#475569');\n",
  "    s+=b99T(24,470,q.fill==='low'?'溢水杯没装满：教材指出测得 G排 偏小，这一组留作误差对照':'水面与溢水口相平，物体要浸没在液体中；多次测量避免偶然性',10.5,q.fill==='low'?'#b45309':'#475569');\n",
]
ADD = [
  ("'F浮 = G − F拉：'+R.Fweigh+' N','浸没后再改深度，示数变不变？']);",
   "'F浮 = G − F拉：'+R.Fweigh+' N','浸没后再改深度，示数变不变？',\n"
   "    '甲乙丙：先读 G，再读 F拉，最后只改深度']);"),
  ("'F浮 = G − F：'+R.Fweigh+' N','这一组只改了哪一个条件？']);",
   "'F浮 = G − F：'+R.Fweigh+' N','这一组只改了哪一个条件？',\n"
   "    '控制变量：一次只改一个条件']);"),
  ("'溢水杯：'+(q.fill==='low'?'没装满（误差组）':'水面与溢水口相平'),'比一比 F浮 与 G排']);",
   "'溢水杯：'+(q.fill==='low'?'没装满（误差组）':'水面与溢水口相平'),'比一比 F浮 与 G排',\n"
   "    '甲乙丙丁：空桶→物重→接水→称桶',\n"
   "    q.fill==='low'?'没装满：G排 偏小（误差对照）':'水面与溢水口相平，物体要浸没']);"),
]
for name in ('_99_elements_block.js','mechanics-elements.js'):
    s = rd(name)
    for c in CUT:
        assert c in s, (name,c[:60])
        s = s.replace(c,'',1)
    for old,new in ADD:
        assert old in s, (name,old[:60])
        s = s.replace(old,new,1)
    wr(name,s)
    print('moved bottom notes into cards in',name)
print('FIX 99 VISUAL4 DONE')
