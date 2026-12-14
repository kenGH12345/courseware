# LAYOUT-SHIM: SD=scripts, ROOT=project root
import os as _os
SD=_os.path.dirname(_os.path.abspath(__file__))
ROOT=_os.path.dirname(SD)
# -*- coding: utf-8 -*-
"""第一百二十节幂等接线：两个教材探究实验的参考作品表现层＋功能。
顺序：先走 _wire_118.py（内含 116→115→113→109 全链与 13 份重打包），
再把 120 内核块幂等接回 118 之后（118 会从 118 MARK 截断到文件尾），
改 emParams/emFrame/宿主/元件/独立块/导出表，最后再走 _wire_109.py 重打包 13 份。"""
import os,sys,subprocess
B=ROOT
def rd(p):
    with open(os.path.join(B,p),'r',encoding='utf-8',newline='') as f:return f.read()
def wr(p,s):
    with open(os.path.join(B,p),'w',encoding='utf-8',newline='') as f:f.write(s.replace('\r\n','\n'))
def must(cond,msg):
    if not cond:raise SystemExit('FAIL '+msg)

subprocess.check_call([sys.executable,os.path.join(SD,'_wire_118.py')],cwd=ROOT)

# ── 1. 内核追加块：120 配置表与两个实验的纯函数帧注入（挂在 118 之后） ──
ADD,ENGINE_ADD,MARK='_120_engine_block.js','_109_engine_block.js','/* ---- 第一百二十节'
add=rd(ADD).rstrip('\n');s=rd(ENGINE_ADD)
if MARK in s:
    a=s.index(MARK)
    if s[a:]!=add+'\n':wr(ENGINE_ADD,s[:a]+add+'\n');print('sync 120 engine addon')
    else:print('skip 120 engine addon')
else:wr(ENGINE_ADD,s.rstrip('\n')+'\n'+add+'\n');print('wire 120 engine addon')
must('function em120Augment' in rd(ENGINE_ADD),'120 内核追加块')

# ── 2. 深链键：显示开关与快捷对照插在 probeKey 之前，不改 118 判据认的行尾 ──
s=rd(ENGINE_ADD)
_lk=[l for l in s.splitlines() if 'linkKeys:' in l]
must(bool(_lk),'linkKeys 行')
if "'showFilings'" not in _lk[0]:
    must("'probeKey']," in _lk[0],'linkKeys 尾形态')
    s=s.replace(_lk[0],_lk[0].replace("'probeKey'],","'showLines','showFilings','preset','probeKey'],"),1)
    wr(ENGINE_ADD,s);print('wire 120 linkKeys')

# ── 3. 内核本体：两课参数净化 + emFrame 末尾接 em120Augment ──
ENG='_97_engine_block.js';eng=rd(ENG)
OLD="""    case 'solenoidDistribution':one('step',['filings','needles','reverse','rewind'],'filings');one('winding',['a','b'],'a');one('current',['cw','ccw'],'ccw');break;"""
NEW="""    case 'solenoidDistribution':one('step',['filings','needles','reverse','rewind'],'filings');one('winding',['a','b'],'a');one('current',['cw','ccw'],'ccw');
      /* 第一百二十节：参考页的通断／磁感线／铁屑显示开关与四个探针预设；
       * 教材顺序是先看铁屑与小磁针，故磁感线默认不显示。 */
      one('power',['on','off'],'on');one('showLines',['on','off'],'off');
      one('showFilings',['on','off'],'on');
      one('probeKey',['right','left','above','inside','custom'],'right');
      q.x=q.x===undefined||q.x===null||q.x===''?1.93:emcl(Number(q.x)||0,EM109_EXPLORE.xMin,EM109_EXPLORE.xMax);
      q.y=q.y===undefined||q.y===null||q.y===''?0:emcl(Number(q.y)||0,EM109_EXPLORE.yMin,EM109_EXPLORE.yMax);break;"""
if "one('showFilings',['on','off'],'on')" not in eng:
    must(OLD in eng,'内核 solenoidDistribution 参数锚点');eng=eng.replace(OLD,NEW,1)
OLD="""    case 'electromagnet':one('step',['base','current','turns','core'],'base');one('current',['small','large'],'small');one('turns',['few','many'],'few');one('core',['wood','copper','iron'],'iron');break;"""
NEW="""    case 'electromagnet':one('step',['base','current','turns','core'],'base');one('current',['small','large'],'small');one('turns',['few','many'],'few');one('core',['wood','copper','iron'],'iron');
      /* 第一百二十节：A／B 同时通断电与三个快捷对照（控制变量法），旧四步一字未动。 */
      one('power',['on','off'],'on');one('preset',['same','current','turns','core'],'same');break;"""
if "one('preset',['same','current','turns','core'],'same')" not in eng:
    must(OLD in eng,'内核 electromagnet 参数锚点');eng=eng.replace(OLD,NEW,1)
OLD="""  if(typeof em118Augment==='function')em118Augment(kind,q,R,F);"""
NEW="""  if(typeof em118Augment==='function')em118Augment(kind,q,R,F);
  if(typeof em120Augment==='function')em120Augment(kind,q,R,F);"""
if 'em120Augment(kind,q,R,F)' not in eng:
    must(OLD in eng,'内核 emFrame 追加锚点');eng=eng.replace(OLD,NEW,1)
wr(ENG,eng)

# ── 4. 宿主：两课 defaults 与控件配置化（只追加，不撤教材四步与旧枚举） ──
HOST='_97_host_block.js';h=rd(HOST)
OLD="""    defaults:{step:'filings',winding:'a',current:'ccw'},"""
NEW="""    defaults:{step:'filings',winding:'a',current:'ccw',power:'on',showLines:'off',
      showFilings:'on',probeKey:'right',x:1.93,y:0},"""
if "showFilings:'on'" not in h:
    must(OLD in h,'宿主 solenoidDistribution defaults 锚点');h=h.replace(OLD,NEW,1)
OLD="""      {key:'current',label:'电流方向',options:[['ccw','正向'],['cw','反接电源']]}],"""
NEW="""      {key:'current',label:'电流方向',options:[['ccw','正向'],['cw','反接电源']]},
      /* 第一百二十节：参考页的开关、磁感线／铁屑显示、四个探针位置 */
      {key:'power',label:'电路（教材用开关短时通电）',options:[['on','闭合开关'],['off','断开开关']]},
      {key:'showLines',label:'磁感线（虚线，假想）',options:[['on','显示'],['off','不显示（先看铁屑）']]},
      {key:'showFilings',label:'铁屑',options:[['on','显示'],['off','隐藏']]},
      {key:'probeKey',label:'小磁针观察位置',options:[['right','右端外'],['left','左端外'],
        ['above','正上方'],['inside','内部对比']]}],"""
if "key:'showLines'" not in h:
    must(OLD in h,'宿主 solenoidDistribution 控件锚点');h=h.replace(OLD,NEW,1)
OLD="""    defaults:{step:'base',current:'small',turns:'few',core:'iron'},"""
NEW="""    defaults:{step:'base',current:'small',turns:'few',core:'iron',power:'on',preset:'same'},"""
if "preset:'same'" not in h:
    must(OLD in h,'宿主 electromagnet defaults 锚点');h=h.replace(OLD,NEW,1)
OLD="""      {key:'core',label:'插入塑料管的棒',options:[['wood','木棒'],['copper','铜棒'],['iron','铁棒']]}],"""
NEW="""      {key:'core',label:'插入塑料管的棒',options:[['wood','木棒'],['copper','铜棒'],['iron','铁棒']]},
      {key:'power',label:'A／B 电路',options:[['on','同时通电'],['off','同时断电']]},
      {key:'preset',label:'快捷对照（控制变量）',options:[['same','恢复相同条件'],
        ['current','只改电流'],['turns','只改匝数'],['core','只改插入的棒']]}],"""
if "key:'preset',label:'快捷对照（控制变量）'" not in h:
    must(OLD in h,'宿主 electromagnet 控件锚点');h=h.replace(OLD,NEW,1)
wr(HOST,h)

# ── 5. 元件层：⑤ ⑥ 两段整段换成参考作品的 SVG 表现 ──
ELE='_97_elements_block.js';el=rd(ELE)
for A,Bm,blk in [('/* ⑤ 探究通电螺线管外部的磁场分布','/* ⑥ 探究电磁铁磁性强弱','_120_rig_block.js'),
                 ('/* ⑥ 探究电磁铁磁性强弱','/* ⑦ 通电导线在磁场中受力','_120_strength_block.js')]:
    a=el.index(A);b=el.index(Bm,a);rig=rd(blk).rstrip('\n')
    if el[a:b].strip()!=rig.strip():el=el[:a]+rig+'\n'+el[b:];print('sync 120 rig',blk)
    else:print('skip 120 rig',blk)
wr(ELE,el)

# ── 6. 末尾独立交互块：快捷对照／记录表／通断／显示开关／探针预设与深链回显 ──
SRC='力学实验台-分层源码.html';src=rd(SRC);MARK2='<!-- 第一百二十节：两个探究实验的对照功能与回显 -->'
js=rd('_120_lab_block.js').rstrip('\n');blk=MARK2+'\n<script>\n'+js+'\n</script>'
if MARK2 in src:
    a=src.index(MARK2);b=src.index('</script>',a)+len('</script>')
    if src[a:b]!=blk:wr(SRC,src[:a]+blk+src[b:]);print('sync 120 lab block')
    else:print('skip 120 lab block')
else:
    i=src.rfind('</script>');must(i>=0,'SRC 末尾 script')
    j=src.index('\n',i)+1
    wr(SRC,src[:j]+blk+'\n'+src[j:]);print('wire 120 lab block')

# ── 7. 正式内核导出表 ──
OF='mechanics-engine.js';o=rd(OF)
OLD='em118Strength,em118LayerOffsets,em118Augment});'
NEW=('em118Strength,em118LayerOffsets,em118Augment,\n'
     'EM120_EXPLORE,em120Hash,em120Filings,em120Compare,em120Pins,em120Unit,'
     'em120Observation,em120Augment});')
if 'EM120_EXPLORE,em120Hash' not in o:
    must(OLD in o,'内核导出锚点');o=o.replace(OLD,NEW,1);wr(OF,o);print('wire 120 engine export')
else:print('skip 120 engine export')

# ── 8. 13 份课件重打包 ──
subprocess.check_call([sys.executable,os.path.join(SD,'_wire_109.py')],cwd=ROOT)

# ── 9. 生成侧断言（回读文件数一遍） ──
eng=rd(OF);ele=rd('_97_elements_block.js');host=rd(HOST);src=rd(SRC);addon=rd(ENGINE_ADD)
assert 'EM120_EXPLORE' in addon and 'em120Augment' in addon and 'em120Compare' in addon
assert 'em120Augment(kind,q,R,F)' in rd(ENG) and 'EM120_EXPLORE,em120Hash' in eng
# 放大复核收口：状态栏／读数卡／记录表都读本帧 A/B 枚数，不许再冒出旧单组 24 枚
assert "'A 吸起 / 枚（示意）'" in rd(ENG) and 'F.em120?F.em120.pinsB:R.pins' in rd(ENG)
assert 'F.statusText=closed' in addon and "'A 吸起 / 枚（示意）'" in eng and 'F.statusText=closed' in eng
assert "'probeKey']," in [l for l in addon.splitlines() if 'linkKeys:' in l][0]
assert 'data-em120-filings' in ele and 'data-em120-compare' in ele and 'data-em120-unit' in ele
assert ele.count('function em97SolenoidDistributionRigPaint')==1
assert ele.count('function em97ElectromagnetRigPaint')==1
assert "key:'preset',label:'快捷对照（控制变量）'" in host and "showFilings:'on'" in host
assert '__EM120__' in src and 'EM120_EXPLORE' in eng and 'data-em120-deck' in src
DELIVERIES=['力学实验台.html','力学-力与测量.html','力学-运动与力.html','力学-压强.html',
  '力学-浮力.html','力学-简单机械.html','物理-物态变化.html','物理-内能.html',
  '物理-长度与时间.html','物理-质量与密度.html','物理-热机.html','物理-电与磁.html',
  '物理-电磁波与通信.html']
for n in DELIVERIES:
    t=rd(n)
    assert '__EM120__' in t and 'EM120_EXPLORE' in t and 'data-em120-filings' in t,'交付未同步: '+n
assert '\r\n' not in src,'分层源码被写成 CRLF'
print('OK 第一百二十节生成侧：内核/元件/宿主/独立块/导出/13份课件 已同步')
