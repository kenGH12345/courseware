# LAYOUT-SHIM: SD=scripts, ROOT=project root
import os as _os
SD=_os.path.dirname(_os.path.abspath(__file__))
ROOT=_os.path.dirname(SD)
# -*- coding: utf-8 -*-
"""第一百一十五节：奥斯特实验重构 + 把《电与磁奥斯特实验.html》的表现搬过来（幂等）。
顺序：先用 _wire_113.py 把 113/114 的最新生成侧同步一遍，再追加 115 专属块，
最后跑 _wire_109.py（内含 _wire_103.py → 13 份课件重建），保证 13 份交付同一份源。"""
import os,sys,subprocess
B=ROOT
def rd(p):
    with open(os.path.join(B,p),'r',encoding='utf-8',newline='') as f:return f.read()
def wr(p,s):
    with open(os.path.join(B,p),'w',encoding='utf-8',newline='') as f:f.write(s.replace('\r\n','\n'))
def must(cond,msg):
    if not cond:raise SystemExit('FAIL '+msg)
subprocess.check_call([sys.executable,os.path.join(SD,'_wire_113.py')],cwd=ROOT)

# ── 1. 内核追加块（放在 _wire_113.py 之后，避免被 113 的「从 MARK 起截断」吃掉） ──
ADD,ENGINE_ADD,MARK='_115_engine_block.js','_109_engine_block.js','/* ---- 第一百一十五节：奥斯特实验重构'
add=rd(ADD).rstrip('\n');s=rd(ENGINE_ADD)
if MARK in s:
    a=s.index(MARK)
    # 第一百一十六节：本块之后还挂了 116 内核追加块，截断边界必须停在 116 块开头，
    # 否则每次接线都会把 116 生成侧吞掉（等价于 115 接线自身的幂等缺口）。
    M116='/* ---- 第一百一十六节'
    b=s.index(M116,a) if M116 in s[a:] else len(s)
    if s[a:b]!=add+'\n':wr(ENGINE_ADD,s[:a]+add+'\n'+s[b:])
else:
    # _wire_113.py 会从 113 MARK 起截断本追加块，连带吞掉挂在后面的 116 追加块；
    # 单独跑 115 接线时把 116 块一并接回来，避免「接线入口不唯一」。
    tail=''
    p116=os.path.join(B,'_116_engine_block.js')
    if os.path.isfile(p116):
        with open(p116,'r',encoding='utf-8',newline='') as f:tail=f.read().rstrip('\n')+'\n'
    wr(ENGINE_ADD,s.rstrip('\n')+'\n'+add+'\n'+tail)

# ── 2. 内核本体：参数净化三档、定性偏角、em115Augment 接入 emFrame ──
ENG='_97_engine_block.js';eng=rd(ENG)
OLD="""      q.y=q.y===undefined||q.y===null||q.y===''?-0.8:emcl(Number(q.y)||0,EM109_EXPLORE.yMin,EM109_EXPLORE.yMax);break;"""
NEW="""      /* 第一百一十五节：参考页的电流大小／竖直距离／磁针位置改作定性三档（示意量）。 */
      one('current',['middle','small','large'],'middle');
      one('distance',['middle','far','near'],'middle');
      one('needleSide',['below','above'],'below');
"""+OLD
must(OLD in eng,'内核 oersted 参数净化锚点')
# 第一百一十七节：三档已改连续进度条。新形态可能是 const CUR= 或 const RG=EM115_OERSTED.ranges，
# 两种都认；历史接线若已把旧三行插回来，先幂等收敛地删掉，别让它们覆盖范围净化。
OLD3="""      /* 第一百一十五节：参考页的电流大小／竖直距离／磁针位置改作定性三档（示意量）。 */
      one('current',['middle','small','large'],'middle');
      one('distance',['middle','far','near'],'middle');
      one('needleSide',['below','above'],'below');
"""
if OLD3 in eng:eng=eng.replace(OLD3,'',1);print('drop 115 legacy three enums')
if "one('needleSide',['below','above'],'below')" not in eng \
   and 'const CUR=' not in eng and 'const RG=EM115_OERSTED.ranges' not in eng:
    eng=eng.replace(OLD,NEW,1)
OLD="""      R.power=q.power;R.direction=q.direction;R.on=on;
      R.angle=on?(q.direction==='north'?-38:38):0;
      R.deflect=on?(q.direction==='north'?'向西偏':'向东偏'):'不偏转';
      R.statusText=`小磁针上方的直导线${on?'触接通电':'断电'}，电流${on?q.direction==='north'?'向北':'向南':'无'}：`
        +`磁针${R.deflect}（示意偏角 ${R.angle}°）。断开、通电、对调电源各记一组，自己归纳电流方向跟磁场方向的关系。`;"""
NEW="""      R.power=q.power;R.direction=q.direction;R.on=on;
      R.current=q.current;R.distance=q.distance;R.needleSide=q.needleSide;
      R.angle=em115Deflection(q);
      R.deflect=R.angle===0?'不偏转':(R.angle<0?'向西偏':'向东偏');
      R.statusText=`小磁针上方与小磁针平行的直导线${on?'触接通电':'断电'}，电流${on?q.direction==='north'?'向北':'向南':'无'}：`
        +`磁针${R.deflect}（示意偏角 ${R.angle}°）。断开、通电、对调电源各记一组，自己归纳电流方向跟磁场方向的关系。`;"""
if 'R.angle=em115Deflection(q)' not in eng:
    must(OLD in eng,'内核 oersted 物理锚点');eng=eng.replace(OLD,NEW,1)
OLD="""  if(typeof em113Augment==='function')em113Augment(kind,q,R,F);"""
NEW="""  if(typeof em113Augment==='function')em113Augment(kind,q,R,F);
  if(typeof em115Augment==='function')em115Augment(kind,q,R,F);"""
if 'em115Augment(kind,q,R,F)' not in eng:
    must(OLD in eng,'内核 emFrame 追加锚点');eng=eng.replace(OLD,NEW,1)
wr(ENG,eng)

# ── 3. 宿主控件：三档定性示意，defaults 行原样不动（旧判据逐字比对） ──
HOST='_97_host_block.js';h=rd(HOST)
OLD="""      {key:'showField',label:'显示装置磁感线',options:[['on','显示（青蓝箭头）'],['off','隐藏']]}],
    cols:['电路','电流方向','磁针'],"""
NEW="""      {key:'showField',label:'显示装置磁感线',options:[['on','显示（青蓝箭头）'],['off','隐藏']]},
      /* 第一百一十五节：参考页三条滑杆改定性档，首个选项与内核默认一致。 */
      {key:'current',label:'电流大小（示意）',options:[['middle','中等'],['small','较小'],['large','较大']]},
      {key:'distance',label:'与导线距离（示意）',options:[['middle','中等'],['far','较远'],['near','较近']]},
      {key:'needleSide',label:'磁针位置',options:[['below','导线下方'],['above','导线上方']]}],
    cols:['电路','电流方向','磁针'],"""
# 第一百一十七节：三条定性下拉已改「有范围的进度条」，新形态以 min/max/step 为准。
RANGE_MARK="{key:'current',label:'电流大小（示意，滑杆）',min:0.5,max:1.5,step:0.1}"
if RANGE_MARK not in h and "key:'current',label:'电流大小（示意）'" not in h:
    must(OLD in h,'宿主 oersted 控件锚点');h=h.replace(OLD,NEW,1)
wr(HOST,h)

# ── 4. 深链参数：新三档可分享/复原 ──
e2=rd(ENGINE_ADD)
_lk=[l for l in e2.splitlines() if 'linkKeys:' in l]
must(bool(_lk),'linkKeys 行')
if "'needleSide','power','direction'" not in _lk[0]:
    OLD="'marks','current','distance','needleSide'],"
    if "'marks','current','distance','needleSide']," not in e2:
        OLD="'scene','device','geomag','showField','marks'],"
        must(OLD in e2,'链接参数锚点')
        e2=e2.replace(OLD,"'scene','device','geomag','showField','marks','current','distance','needleSide'],",1)
    NEW="'marks','current','distance','needleSide','power','direction'],"
    must(OLD in e2,'链接参数锚点');e2=e2.replace(OLD,NEW,1);wr(ENGINE_ADD,e2)

# ── 5. 元件画法：整段换成参考页双画板表现（保留旧锚点） ──
ELE='_97_elements_block.js';el=rd(ELE)
a=el.index('/* ③ 奥斯特实验');b=el.index('/* ④ 观察通电螺线管的磁场')
rig=rd('_115_rig_block.js').rstrip('\n')
el=el[:a]+rig+'\n'+el[b:]
wr(ELE,el)

# ── 6. 末尾独立 script：深色实时观察栏／右手定则／三次对照／判断练习 ──
SRC='力学实验台-分层源码.html';src=rd(SRC);MARK2='<!-- 第一百一十五节：奥斯特实验实时观察栏与对照观察 -->'
js=rd('_115_oersted_block.js').rstrip('\n')
blk=MARK2+'\n<script>\n'+js+'\n</script>'
if MARK2 in src:
    a=src.index(MARK2);b=src.index('</script>',a)+len('</script>')
    if src[a:b]!=blk:wr(SRC,src[:a]+blk+src[b:])
else:
    i=src.rfind('</script>');must(i>=0,'SRC 末尾 script')
    j=src.index('\n',i)+1
    wr(SRC,src[:j]+blk+'\n'+src[j:])

# ── 7. 导出表：F.em115 同源给末尾独立块 ──
OF='mechanics-engine.js';o=rd(OF)
OLD='EM113_RIG,em113CoilPoints});'
if 'EM115_OERSTED,em115Deflection' not in o:
    must(OLD in o,'内核导出锚点')
    o=o.replace(OLD,'EM113_RIG,em113CoilPoints,EM115_OERSTED,em115Deflection,em115Observation,em115Augment});',1)
    wr(OF,o)

# ── 8. 同步官方文件 + 重建 13 份课件 ──
subprocess.check_call([sys.executable,os.path.join(SD,'_wire_109.py')],cwd=ROOT)

# ── 9. 生成侧断言 ──
add=rd(ADD);ele=rd(ELE);host=rd(HOST);src=rd(SRC);eng=rd(OF)
assert 'EM115_OERSTED' in add and 'em115Augment' in add and 'em115Deflection' in add
assert '① 横截面 · 沿导线向北看' in ele and '② 俯视 · 导线与磁针重合' in ele
assert 'data-em115-field' in ele and 'data-em115-compass' in ele and 'data-em115-chain=' in ele
assert 'em97DeviceFieldParts(F,V.magnetX,V.magnetY,72)' in ele
assert "key:'needleSide'" in host and "defaults:{power:'on',direction:'north',step:'on',device:'wire',geomag:'on',showField:'on'" in host
# 第一百一十七节：右栏非做中学模块已撤掉，独立交互块只留滑杆中文回显与 __EM115__ API。
assert '__EM115__' in src and 'em115Augment' in eng and 'EM115_OERSTED' in eng
assert 'μT' not in host and 'B=μ₀I' not in host
print('OK 第一百一十五节生成侧：内核/元件/宿主/独立块/导出/13份课件 已同步')
