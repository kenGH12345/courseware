# LAYOUT-SHIM: SD=scripts, ROOT=project root
import os as _os
SD=_os.path.dirname(_os.path.abspath(__file__))
ROOT=_os.path.dirname(SD)
# -*- coding: utf-8 -*-
"""第一百一十六节幂等接线：通电线圈扭转的表现层与元件实现（参考用户给的 HTML 作品）。
顺序：先走 _wire_115.py（内部含 113 → 109 全链与 13 份重打包），再追加 116 内核块、
改三份源块与导出表、追加末尾独立交互块，最后再走一遍 _wire_109.py 重打包 13 份。"""
import os,sys,subprocess
B=ROOT
def rd(p):
    with open(os.path.join(B,p),'r',encoding='utf-8',newline='') as f:return f.read()
def wr(p,s):
    with open(os.path.join(B,p),'w',encoding='utf-8',newline='') as f:f.write(s.replace('\r\n','\n'))
def must(cond,msg):
    if not cond:raise SystemExit('FAIL '+msg)

subprocess.check_call([sys.executable,os.path.join(SD,'_wire_115.py')],cwd=ROOT)

# ── 1. 内核追加块：几何纯函数与 F.em116 帧注入（挂在 115 追加块之后） ──
ADD,ENGINE_ADD,MARK='_116_engine_block.js','_109_engine_block.js','/* ---- 第一百一十六节'
add=rd(ADD).rstrip('\n');s=rd(ENGINE_ADD)
if MARK in s:
    a=s.index(MARK)
    if s[a:]!=add+'\n':wr(ENGINE_ADD,s[:a]+add+'\n');print('sync 116 engine addon')
    else:print('skip 116 engine addon')
else:wr(ENGINE_ADD,s.rstrip('\n')+'\n'+add+'\n');print('wire 116 engine addon')
must('function em116Augment' in rd(ENGINE_ADD),'116 内核追加块')

# ── 2. 深链参数：手动观察角与画面标注可分享／复原 ──
s=rd(ENGINE_ADD)
# 第一百一十八节：linkKeys 行尾后来又挂了别的键，判定改成「只看这一行里有没有 angle/start」，
# 别再拿 '],' 当锚点，否则每次接线都在 FAIL linkKeys 锚点。
_lk=[l for l in s.splitlines() if 'linkKeys:' in l]
must(bool(_lk),'linkKeys 行')
_lkline=_lk[0]
if "'angle','start'" not in _lkline:
    if "'marks','angle']," in _lkline:
        newline=_lkline.replace("'marks','angle'],","'marks','angle','start'],",1)
    else:
        OLD="'needleSide','power','direction'],"
        must(OLD in _lkline,'linkKeys 锚点')
        newline=_lkline.replace(OLD,"'needleSide','power','direction','marks','angle','start'],",1)
    wr(ENGINE_ADD,s.replace(_lkline,newline,1))

# ── 3. 内核本体：参数净化 + emFrame 末尾接 em116Augment ──
ENG='_97_engine_block.js';eng=rd(ENG)
OLD="""    case 'coilTwist':one('start',['a','b','c'],'a');one('power',['on','off'],'on');break;"""
NEW="""    case 'coilTwist':one('start',['a','b','c'],'a');one('power',['on','off'],'on');
      /* 第一百一十六节：参考页「显示复选」与拖画面改角度，默认 null＝仍按教材逐帧播放，
       * 旧判据（三位置终态 90°、甲乙丙现象、读数）逐字不变。 */
      one('marks',EM116_TWIST.marks,'all');
      q.angle=q.angle===undefined||q.angle===null||q.angle===''?null
        :emcl(Number(q.angle)||0,EM116_TWIST.angleMin,EM116_TWIST.angleMax);break;"""
if "one('marks',EM116_TWIST.marks,'all')" not in eng:
    must(OLD in eng,'内核 coilTwist 参数净化锚点');eng=eng.replace(OLD,NEW,1)
OLD="""  if(typeof em115Augment==='function')em115Augment(kind,q,R,F);"""
NEW="""  if(typeof em115Augment==='function')em115Augment(kind,q,R,F);
  if(typeof em116Augment==='function')em116Augment(kind,q,R,F);"""
if 'em116Augment(kind,q,R,F)' not in eng:
    must(OLD in eng,'内核 emFrame 追加锚点');eng=eng.replace(OLD,NEW,1)
wr(ENG,eng)

# ── 4. 宿主：画面标注下拉与拖拽提示 ──
HOST='_97_host_block.js';h=rd(HOST)
OLD="""    defaults:{start:'a',power:'on'},"""
NEW="""    defaults:{start:'a',power:'on',marks:'all'},"""
if "defaults:{start:'a',power:'on',marks:'all'}" not in h:
    must(OLD in h,'宿主 coilTwist defaults 锚点');h=h.replace(OLD,NEW,1)
OLD="""      {key:'power',label:'电源',options:[['on','接通'],['off','断开']]}],
    cols:['起始位置','观察到的现象','最后位置'],"""
NEW="""      {key:'power',label:'电源',options:[['on','接通'],['off','断开']]},
      /* 第一百一十六节：参考页 display 复选按第一百一十一节同款四档「画面标注」接进来。 */
      {key:'marks',label:'画面标注',options:[['all','全部（磁感线／受力／电流／部件名称）'],
        ['field','只看磁感线（虚线）'],['force','只看受力与电流流向'],['none','都不标，只留装置']]}],
    cols:['起始位置','观察到的现象','最后位置'],"""
if "key:'marks',label:'画面标注',options:[['all','全部（磁感线／受力／电流／部件名称）']" not in h:
    must(OLD in h,'宿主 coilTwist 控件锚点');h=h.replace(OLD,NEW,1)
OLD="""    hint:'通电线圈扭转：图 20.4-5 甲、乙、丙三个起始位置各做一组；盯住线圈最终停在哪。'},"""
NEW="""    hint:'通电线圈扭转：图 20.4-5 甲乙丙三个位置各做一组；拖画面或按 ← → 手动看不同角度，盯住线圈最终停在哪；磁感线（虚线，假想）与受力、电流、顶视图可在「画面标注」里分档看。'},"""
if '拖画面或按 ← →' not in h:
    must(OLD in h,'宿主 coilTwist hint 锚点');h=h.replace(OLD,NEW,1)
wr(HOST,h)

# ── 5. 元件层：⑧ 段整段换成参考作品的 3D 表现画法 ──
ELE='_97_elements_block.js';el=rd(ELE)
A='/* ⑧ 通电线圈在磁场中扭转';Bm='/* ⑨ 如何让通电线圈连续转动下去'
a=el.index(A);b=el.index(Bm,a);rig=rd('_116_rig_block.js').rstrip('\n')
if el[a:b].strip()!=rig.strip():wr(ELE,el[:a]+rig+'\n'+el[b:]);print('sync 116 rig')
else:print('skip 116 rig')

# ── 6. 末尾独立交互块：拖画面／方向键／回到教材位置 ──
SRC='力学实验台-分层源码.html';src=rd(SRC);MARK2='<!-- 第一百一十六节：通电线圈扭转拖动与画面标注 -->'
js=rd('_116_twist_block.js').rstrip('\n');blk=MARK2+'\n<script>\n'+js+'\n</script>'
if MARK2 in src:
    a=src.index(MARK2);b=src.index('</script>',a)+len('</script>')
    if src[a:b]!=blk:wr(SRC,src[:a]+blk+src[b:]);print('sync 116 twist block')
    else:print('skip 116 twist block')
else:
    i=src.rfind('</script>');must(i>=0,'SRC 末尾 script')
    j=src.index('\n',i)+1
    wr(SRC,src[:j]+blk+'\n'+src[j:]);print('wire 116 twist block')

# ── 7. 正式内核导出表：116 配置与几何函数给独立交互块／判据用 ──
OF='mechanics-engine.js';o=rd(OF)
OLD='EM115_OERSTED,em115Deflection,em115Observation,em115Augment});'
NEW=('EM115_OERSTED,em115Deflection,em115Observation,em115Augment,\n'
     'EM116_TWIST,em116Project,em116BoxPoints,em116FieldLinePoints,'
     'em116CoilPoints,em116TopPoints,em116Observation,em116Augment});')
if 'EM116_TWIST,em116Project' not in o:
    must(OLD in o,'内核导出锚点');o=o.replace(OLD,NEW,1);wr(OF,o);print('wire 116 engine export')
else:print('skip 116 engine export')

# ── 8. 三份源块同步 + 13 份课件重打包 ──
subprocess.check_call([sys.executable,os.path.join(SD,'_wire_109.py')],cwd=ROOT)

# ── 9. 生成侧断言（回读文件数一遍，不以「编辑成功」为准） ──
eng=rd(OF);ele=rd('_97_elements_block.js');host=rd(HOST);src=rd(SRC)
addon=rd(ENGINE_ADD)
assert 'EM116_TWIST' in addon and 'em116Augment' in addon and 'em116CoilPoints' in addon
assert "one('marks',EM116_TWIST.marks,'all')" in rd(ENG) and 'em116Augment(kind,q,R,F)' in rd(ENG)
# 第一百一十八节：linkKeys 后面又挂了 118 的键，断言只认三个键都在，不认行尾。
assert "'marks','angle','start'" in addon
assert 'data-em116-coil' in ele and 'data-em116-top' in ele and 'data-em116-pole-box' in ele
assert ele.count('function em97CoilTwistRigPaint')==1
assert "key:'marks',label:'画面标注'" in host and "marks:'all'" in host
assert '__EM116__' in src and 'EM116_TWIST' in eng and 'data-em116-hit' in src
DELIVERIES=['力学实验台.html','力学-力与测量.html','力学-运动与力.html','力学-压强.html',
  '力学-浮力.html','力学-简单机械.html','物理-物态变化.html','物理-内能.html',
  '物理-长度与时间.html','物理-质量与密度.html','物理-热机.html','物理-电与磁.html',
  '物理-电磁波与通信.html']
for n in DELIVERIES:
    t=rd(n)
    assert '__EM116__' in t and 'EM116_TWIST' in t and 'data-em116-coil' in t,'交付未同步: '+n
assert 'data-em116-coil' in rd('mechanics-elements.js')
assert '\r\n' not in src,'分层源码被写成 CRLF'
print('OK 第一百一十六节生成侧：内核/元件/宿主/独立块/导出/13份课件 已同步')
