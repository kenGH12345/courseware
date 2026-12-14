# LAYOUT-SHIM: SD=scripts, ROOT=project root
import os as _os
SD=_os.path.dirname(_os.path.abspath(__file__))
ROOT=_os.path.dirname(SD)
# -*- coding: utf-8 -*-
"""第一百二十一节幂等接线：电磁感应条件实验参考手摇发电机的同源表现与交互。
顺序：先走 _wire_120.py（内含 118→116→115→113→109 全链与 13 份重打包），
再把 121 内核块接在 120 之后、改参数净化/帧/宿主/元件/独立块/导出表，
最后再走 _wire_109.py 重打包 13 份。教材装置与结论一字不动。"""
import os,sys,subprocess
B=ROOT
def rd(p):
    with open(os.path.join(B,p),'r',encoding='utf-8',newline='') as f:return f.read()
def wr(p,s):
    with open(os.path.join(B,p),'w',encoding='utf-8',newline='') as f:f.write(s.replace('\r\n','\n'))
def must(cond,msg):
    if not cond:raise SystemExit('FAIL '+msg)

subprocess.check_call([sys.executable,os.path.join(SD,'_wire_120.py')],cwd=ROOT)

# ── 1. 内核追加块：121 配置表与纯函数（挂在 120 之后） ──
ADD,ENGINE_ADD,MARK='_121_engine_block.js','_109_engine_block.js','/* ---- 第一百二十一节'
add=rd(ADD).rstrip('\n');s=rd(ENGINE_ADD)
if MARK in s:
    a=s.index(MARK)
    # 第一百二十三节审核修正：121 后面还挂着 122／123 的内核追加块，
    # 同步 121 时只替换自己那一段，不能把后续追加块一刀切掉。
    e=s.find('/* ---- 第一百二十二节',a)
    if e<0:e=len(s)
    if s[a:e]!=add+'\n':wr(ENGINE_ADD,s[:a]+add+'\n'+s[e:]);print('sync 121 engine addon')
    else:print('skip 121 engine addon')
else:wr(ENGINE_ADD,s.rstrip('\n')+'\n'+add+'\n');print('wire 121 engine addon')
must('function em121Augment' in rd(ENGINE_ADD),'121 内核追加块')

# ── 2. 深链键：加在行首附近，保持 120 判据认的末尾四键连写 ──
s=rd(ENGINE_ADD)
_lk=[l for l in s.splitlines() if 'linkKeys:' in l]
must(bool(_lk),'linkKeys 行')
if "'switch','motion','row','drag'" not in _lk[0]:
    old=_lk[0]
    new=old.replace("linkKeys:['switch','row','drag',",
                    "linkKeys:['switch','motion','row','drag',",1)
    if new==old:new=old.replace("linkKeys:['step','probe',",
                                "linkKeys:['switch','motion','row','drag','step','probe',",1)
    must(new!=old,'linkKeys 行首形态')
    s=s.replace(old,new,1);wr(ENGINE_ADD,s);print('wire 121 linkKeys')

# ── 3. 内核本体：inductionCondition 参数净化 + emFrame 末尾接 em121Augment ──
ENG='_97_engine_block.js';eng=rd(ENG)
OLD="""    case 'inductionCondition':one('switch',['closed','open'],'closed');one('pole',['Nup','Sup'],'Nup');one('motion',['still','updown','leftright','left','right','diagonal','magnet'],'leftright');"""
NEW="""    case 'inductionCondition':one('switch',['closed','open'],'closed');one('pole',['Nup','Sup'],'Nup');one('motion',['still','updown','leftright','left','right','diagonal','magnet'],'leftright');
      /* 第一百二十一节：教材记录表七组快捷对照、手动移动导线 ab 的滑杆／拖拽，
       * 以及电流方向示意曲线；三个教材自变量枚举一字不动。 */
      one('row',['','r1','r2','r3','r4','r5','r6','r7'],'');
      q.drag=emcl(Number(q.drag)||0,-1,1);break;"""
if "one('row',['','r1'" not in eng:
    must(OLD in eng,'内核 inductionCondition 参数锚点');eng=eng.replace(OLD,NEW,1)
OLD="""  if(typeof em120Augment==='function')em120Augment(kind,q,R,F);"""
NEW="""  if(typeof em120Augment==='function')em120Augment(kind,q,R,F);
  if(typeof em121Augment==='function')em121Augment(kind,q,R,F);"""
if 'em121Augment(kind,q,R,F)' not in eng:
    must(OLD in eng,'内核 emFrame 追加锚点');eng=eng.replace(OLD,NEW,1)
wr(ENG,eng)

# ── 4. 宿主：defaults 与控件配置化（只追加，不撤教材自变量与旧场景/标注四档） ──
HOST='_97_host_block.js';h=rd(HOST)
OLD="""    defaults:{switch:'closed',pole:'Nup',motion:'leftright',scene:'cut',marks:'all'},"""
NEW="""    defaults:{switch:'closed',pole:'Nup',motion:'leftright',scene:'cut',marks:'all',row:'',drag:0},"""
if "defaults:{switch:'closed'" not in h:raise SystemExit('FAIL 宿主 defaults 行缺失')
if "row:'',drag:0" not in h:
    must(OLD in h,'宿主 inductionCondition defaults 锚点');h=h.replace(OLD,NEW,1)
OLD="""      {key:'motion',label:'导线 AB 怎么运动',options:[['still','静止'],['updown','上下（顺着磁感线）'],['leftright','左右往复（切割磁感线）'],['left','向左切割'],['right','向右切割'],['diagonal','斜着切割'],['magnet','导线不动、磁体运动']]}],"""
NEW="""      {key:'motion',label:'导线 AB 怎么运动',options:[['still','静止'],['updown','上下（顺着磁感线）'],['leftright','左右往复（切割磁感线）'],['left','向左切割'],['right','向右切割'],['diagonal','斜着切割'],['magnet','导线不动、磁体运动']]},
      /* 第一百二十一节：与手摇发电机同源的「快捷对照 + 手动拖动」两层交互。 */
      {key:'row',label:'教材记录表快捷对照',options:[['','自己选条件'],
        ['r1','断开 · 上N下S · 向右'],['r2','闭合 · 上N下S · 向右'],
        ['r3','闭合 · 上N下S · 向左'],['r4','闭合 · 上N下S · 顺着磁感线'],
        ['r5','闭合 · 上S下N · 向右'],['r6','闭合 · 上S下N · 向左'],
        ['r7','闭合 · 上N下S · 静止']]},
      {key:'drag',label:'手动移动导线 ab（左右，示意）',min:-1,max:1,step:0.05}],"""
if "key:'drag',label:'手动移动导线 ab" not in h:
    must(OLD in h,'宿主 inductionCondition 控件锚点');h=h.replace(OLD,NEW,1)
wr(HOST,h)

# ── 5. 元件层：⑩ 整段换成同源表现 ──
ELE='_97_elements_block.js';el=rd(ELE)
A='/* ⑩ 探究什么情况下磁可以生电';Bm='/* ⑪ 研究手摇发电机'
a=el.index(A);b=el.index(Bm,a);rig=rd('_121_rig_block.js').rstrip('\n')
if el[a:b].strip()!=rig.strip():el=el[:a]+rig+'\n'+el[b:];print('sync 121 rig')
else:print('skip 121 rig')
wr(ELE,el)

# ── 6. 末尾独立交互块：捕获阶段拖导线、七组快捷对照、曲线采样与深链回显 ──
SRC='力学实验台-分层源码.html';src=rd(SRC);MARK2='<!-- 第一百二十一节：电磁感应条件实验的拖动与快捷对照 -->'
js=rd('_121_drag_block.js').rstrip('\n');blk=MARK2+'\n<script>\n'+js+'\n</script>'
if MARK2 in src:
    a=src.index(MARK2);b=src.index('</script>',a)+len('</script>')
    if src[a:b]!=blk:wr(SRC,src[:a]+blk+src[b:]);print('sync 121 lab block')
    else:print('skip 121 lab block')
else:
    i=src.rfind('</script>');must(i>=0,'SRC 末尾 script')
    j=src.index('\n',i)+1
    wr(SRC,src[:j]+blk+'\n'+src[j:]);print('wire 121 lab block')

# ── 7. 正式内核导出表 ──
OF='mechanics-engine.js';o=rd(OF)
OLD='em120Observation,em120Augment});'
NEW=('em120Observation,em120Augment,\n'
     'EM121_INDUCTION,em121CleanTrace,em121TracePoints,em121RowName,em121Observation,em121Augment});')
if 'EM121_INDUCTION,em121CleanTrace' not in o:
    must(OLD in o,'内核导出锚点');o=o.replace(OLD,NEW,1);wr(OF,o);print('wire 121 engine export')
else:print('skip 121 engine export')

# ── 8. 13 份课件重打包 ──
subprocess.check_call([sys.executable,os.path.join(SD,'_wire_109.py')],cwd=ROOT)

# ── 9. 生成侧断言（回读文件数一遍） ──
eng=rd(OF);ele=rd('_97_elements_block.js');host=rd(HOST);src=rd(SRC);addon=rd(ENGINE_ADD)
assert 'EM121_INDUCTION' in addon and 'function em121Augment' in addon
assert 'em121Augment(kind,q,R,F)' in rd(ENG) and 'EM121_INDUCTION,em121CleanTrace' in eng
assert "'switch','motion','row','drag','step','probe'," in [l for l in addon.splitlines() if 'linkKeys:' in l][0]
assert "'showLines','showFilings','preset','probeKey']," in [l for l in addon.splitlines() if 'linkKeys:' in l][0]
assert 'data-em121-paper' in ele and 'data-em121-hit' in ele and 'data-em121-chain' in ele
assert ele.count('function em97InductionRigPaint')==1
assert "key:'drag',label:'手动移动导线 ab" in host and "row:'',drag:0" in host
assert '__EM121__' in src and 'EM121_INDUCTION' in eng and 'data-em121-rig' in ele
DELIVERIES=['力学实验台.html','力学-力与测量.html','力学-运动与力.html','力学-压强.html',
  '力学-浮力.html','力学-简单机械.html','物理-物态变化.html','物理-内能.html',
  '物理-长度与时间.html','物理-质量与密度.html','物理-热机.html','物理-电与磁.html',
  '物理-电磁波与通信.html']
for n in DELIVERIES:
    t=rd(n)
    assert '__EM121__' in t and 'EM121_INDUCTION' in t and 'data-em121-paper' in t,'交付未同步: '+n
assert '\r\n' not in src,'分层源码被写成 CRLF'
print('OK 第一百二十一节生成侧：内核/元件/宿主/独立块/导出/13份课件 已同步')
