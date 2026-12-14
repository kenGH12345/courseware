# LAYOUT-SHIM: SD=scripts, ROOT=project root
import os as _os
SD=_os.path.dirname(_os.path.abspath(__file__))
ROOT=_os.path.dirname(SD)
# -*- coding: utf-8 -*-
"""第一百一十八节幂等接线：通电螺线管磁场表现层与元件实现（参考用户给的 HTML 作品）。
顺序：先走 _wire_116.py（内含 115→113→109 全链与 13 份重打包），再追加 118 内核块、
改内核/宿主/元件三份源块与导出表、追加末尾独立交互块、补深链键，
最后再走一遍 _wire_109.py 重打包 13 份。
注意：_wire_116.py 第 1 步会把 _109_engine_block.js 从 116 MARK 起截断到文件尾，
所以 118 内核块必须由本脚本在 116 之后每次幂等追加回来。"""
import os,sys,subprocess
B=ROOT
def rd(p):
    with open(os.path.join(B,p),'r',encoding='utf-8',newline='') as f:return f.read()
def wr(p,s):
    with open(os.path.join(B,p),'w',encoding='utf-8',newline='') as f:f.write(s.replace('\r\n','\n'))
def must(cond,msg):
    if not cond:raise SystemExit('FAIL '+msg)

subprocess.check_call([sys.executable,os.path.join(SD,'_wire_116.py')],cwd=ROOT)

# ── 1. 内核追加块：118 配置表与几何/场线/磁针/回路纯函数（挂在 116 之后） ──
ADD,ENGINE_ADD,MARK='_118_engine_block.js','_109_engine_block.js','/* ---- 第一百一十八节'
add=rd(ADD).rstrip('\n');s=rd(ENGINE_ADD)
if MARK in s:
    a=s.index(MARK)
    if s[a:]!=add+'\n':wr(ENGINE_ADD,s[:a]+add+'\n');print('sync 118 engine addon')
    else:print('skip 118 engine addon')
else:wr(ENGINE_ADD,s.rstrip('\n')+'\n'+add+'\n');print('wire 118 engine addon')
must('function em118Augment' in rd(ENGINE_ADD),'118 内核追加块')

# ── 2. 深链参数：匝数/电流档/通断/铁棒/画面标注/探针预设可分享复原 ──
s=rd(ENGINE_ADD)
_lk=[l for l in s.splitlines() if 'linkKeys:' in l]
must(bool(_lk),'linkKeys 行')
if "'probeKey'" not in _lk[0]:
    must(_lk[0].rstrip().endswith("],"),'linkKeys 形态')
    s=s.replace(_lk[0],_lk[0].rstrip()[:-2]+",'currentLevel','turns','core','probeKey'],",1)
    wr(ENGINE_ADD,s)

# ── 3. 内核本体：参数净化 + emFrame 末尾接 em118Augment ──
ENG='_97_engine_block.js';eng=rd(ENG)
OLD="""    case 'solenoidField':one('turns',['8','16'],'8');one('current',['cw','ccw'],'ccw');one('show',['filings','needles'],'needles');one('step',['wind','needle','reverse','turns'],'needle');"""
NEW="""    case 'solenoidField':one('current',['cw','ccw'],'ccw');one('show',['filings','needles'],'needles');one('step',['wind','needle','reverse','turns'],'needle');
      /* 第一百一十八节：匝数改有范围的进度条，并接通电/断、电流档、铁棒、探针预设、画面标注；
       * 旧深链 turns=8/16 与 currentLevel=small/middle/large 仍落回等价数值。 */
      const R118=EM118_SOLENOID.ranges,LG118=EM118_SOLENOID.legacy;
      q.turns=Math.round(emcl(Number(q.turns)||R118.turns.def,R118.turns.min,R118.turns.max));
      q.currentLevel=emcl(Number(LG118.currentLevel[q.currentLevel]!==undefined?LG118.currentLevel[q.currentLevel]:q.currentLevel)||R118.currentLevel.def,
        R118.currentLevel.min,R118.currentLevel.max);
      one('power',['on','off'],'on');one('core',['air','iron'],'air');
      one('marks',EM118_SOLENOID.marks,'all');
      one('probeKey',['custom','right','left','above','inside'],'custom');"""
if 'const R118=EM118_SOLENOID.ranges' not in eng:
    must(OLD in eng,'内核 solenoidField 参数净化锚点');eng=eng.replace(OLD,NEW,1)
# 审核修正：117 节在 switch 的 oersted case 里已声明 const LG，118 首版也用 LG，
# 同一 switch 块作用域重复声明会让整页脚本解析失败（Identifier 'LG' has already been declared）。
# 已写坏的历史形态做幂等收敛，避免「脚本改对了但正式内核没同步」。
if 'LG=EM118_SOLENOID.legacy' in eng or 'LG.currentLevel[q.currentLevel]' in eng:
    eng=eng.replace('LG=EM118_SOLENOID.legacy','LG118=EM118_SOLENOID.legacy',1)
    eng=eng.replace('LG.currentLevel[q.currentLevel]','LG118.currentLevel[q.currentLevel]')
    print('fix 118 LG name collision')
OLD="""  if(typeof em116Augment==='function')em116Augment(kind,q,R,F);"""
NEW="""  if(typeof em116Augment==='function')em116Augment(kind,q,R,F);
  if(typeof em118Augment==='function')em118Augment(kind,q,R,F);"""
if 'em118Augment(kind,q,R,F)' not in eng:
    must(OLD in eng,'内核 emFrame 追加锚点');eng=eng.replace(OLD,NEW,1)
wr(ENG,eng)

# ── 4. 宿主：defaults 与控件配置化 ──
HOST='_97_host_block.js';h=rd(HOST)
OLD="""    defaults:{turns:'8',current:'ccw',show:'needles',step:'needle',geomag:'off',showField:'on'},"""
NEW="""    defaults:{turns:8,current:'ccw',show:'needles',step:'needle',geomag:'off',showField:'on',
      power:'on',currentLevel:1,core:'air',marks:'all',probeKey:'custom'},"""
if "power:'on',currentLevel:1,core:'air'" not in h:
    must(OLD in h,'宿主 solenoidField defaults 锚点');h=h.replace(OLD,NEW,1)
OLD="""      {key:'turns',label:'线圈匝数（只作强弱示意）',options:[['8','8 匝'],['16','16 匝']]},"""
NEW="""      /* 第一百一十八节：参考页电流/匝数两条滑杆按第一百一十七节同款原生 range 接进来，
       * min/max/step 就是允许调整的范围，内核 emParams 再净化一次。 */
      {key:'turns',label:'线圈匝数（示意，滑杆）',min:6,max:18,step:1},
      {key:'power',label:'电路（教材用开关短时通电）',options:[['on','闭合开关'],['off','断开开关']]},
      {key:'currentLevel',label:'电流大小（示意，滑杆）',min:0.5,max:1.5,step:0.1},
      {key:'core',label:'管内（教材：为使磁场加强，可插入铁棒）',options:[['air','空气芯'],['iron','插入铁棒']]},
      {key:'marks',label:'画面标注',options:[['all','全部（磁感线／电流／磁针标签／部件名称）'],
        ['field','只看磁感线（虚线）'],['current','只看电流流向与绕线'],['none','都不标，只留装置']]},"""
if "key:'turns',label:'线圈匝数（示意，滑杆）'" not in h:
    must(OLD in h,'宿主 solenoidField 匝数控件锚点');h=h.replace(OLD,NEW,1)
OLD="""    hint:'通电螺线管：两种电流环绕方向与两种匝数各记一组；用安培定则判两端极性，再核对小磁针 N 极。'},"""
NEW="""    hint:'通电螺线管：点画面里四个小磁针之一，金色磁针就放到那个位置看方向；用安培定则判两端极性，再核对各处 N 极。电流大小和匝数都能拖滑杆在一定范围内调，插入铁棒只为加强磁场（教材）；画面标注可分档收起。'},"""
if '点画面里四个小磁针之一' not in h:
    must(OLD in h,'宿主 solenoidField hint 锚点');h=h.replace(OLD,NEW,1)
wr(HOST,h)

# ── 5. 元件层：④ 段整段换成参考作品的立体表现 ──
ELE='_97_elements_block.js';el=rd(ELE)
A='/* ④ 观察通电螺线管的磁场';Bm='/* ⑤ 探究通电螺线管外部的磁场分布'
a=el.index(A);b=el.index(Bm,a);rig=rd('_118_rig_block.js').rstrip('\n')
if el[a:b].strip()!=rig.strip():wr(ELE,el[:a]+rig+'\n'+el[b:]);print('sync 118 rig')
else:print('skip 118 rig')

# ── 6. 末尾独立交互块：四个观察位置的等价动作与滑杆中文回显 ──
SRC='力学实验台-分层源码.html';src=rd(SRC);MARK2='<!-- 第一百一十八节：通电螺线管四个观察位置与滑杆回显 -->'
js=rd('_118_probe_block.js').rstrip('\n');blk=MARK2+'\n<script>\n'+js+'\n</script>'
if MARK2 in src:
    a=src.index(MARK2);b=src.index('</script>',a)+len('</script>')
    if src[a:b]!=blk:wr(SRC,src[:a]+blk+src[b:]);print('sync 118 probe block')
    else:print('skip 118 probe block')
else:
    i=src.rfind('</script>');must(i>=0,'SRC 末尾 script')
    j=src.index('\n',i)+1
    wr(SRC,src[:j]+blk+'\n'+src[j:]);print('wire 118 probe block')

# ── 7. 正式内核导出表：118 配置与纯函数给独立块／判据用 ──
OF='mechanics-engine.js';o=rd(OF)
OLD='em116CoilPoints,em116TopPoints,em116Observation,em116Augment});'
NEW=('em116CoilPoints,em116TopPoints,em116Observation,em116Augment,\n'
     'EM118_SOLENOID,em118World,em118FieldLines,em118Coil,em118Needles,'
     'em118Circuit,em118EndView,em118Observation,em118FieldGeometry,em118FieldDirection,'
     'em118Strength,em118LayerOffsets,em118Augment});')
if 'EM118_SOLENOID,em118World' not in o:
    must(OLD in o,'内核导出锚点');o=o.replace(OLD,NEW,1);wr(OF,o);print('wire 118 engine export')
elif any(k not in o for k in ('em118FieldDirection','em118Strength')):
    o=o.replace('em118Observation,em118FieldGeometry,em118FieldDirection,em118Augment});',
                'em118Observation,em118FieldGeometry,em118FieldDirection,em118Strength,em118Augment});',1)
    o=o.replace('em118Observation,em118Augment});',
                'em118Observation,em118FieldGeometry,em118FieldDirection,em118Strength,em118Augment});',1)
    wr(OF,o);print('sync 118 strength export')
else:print('skip 118 engine export')
# 第一百一十九节（ken哥「加磁场线的数量代表强弱」）：层距纯函数也要导出，给判据与独立块读同一份。
if 'em118LayerOffsets' not in rd(OF):
    o=rd(OF)
    must('em118Strength,em118Augment});' in o,'内核导出：层距锚点')
    o=o.replace('em118Strength,em118Augment});','em118Strength,em118LayerOffsets,em118Augment});',1)
    wr(OF,o);print('wire 118 layer offsets export')

# ── 8. 三份源块同步 + 13 份课件重打包 ──
subprocess.check_call([sys.executable,os.path.join(SD,'_wire_109.py')],cwd=ROOT)

# ── 9. 生成侧断言（回读文件数一遍，不以「编辑成功」为准） ──
eng=rd(OF);ele=rd('_97_elements_block.js');host=rd(HOST);src=rd(SRC);addon=rd(ENGINE_ADD)
assert 'EM118_SOLENOID' in addon and 'em118Augment' in addon and 'em118FieldLines' in addon
assert 'function em118LayerOffsets' in addon and 'em118LayerOffsets' in eng
assert 'const R118=EM118_SOLENOID.ranges' in rd(ENG) and 'em118Augment(kind,q,R,F)' in rd(ENG)
assert "'probeKey']," in [l for l in addon.splitlines() if 'linkKeys:' in l][0]
assert 'data-em118-coil' in ele and 'data-em118-rule' in ele and 'data-em118-end' in ele
assert ele.count('function em97SolenoidFieldRigPaint')==1
assert "key:'turns',label:'线圈匝数（示意，滑杆）'" in host and "core:'air'" in host
assert '__EM118__' in src and 'EM118_SOLENOID' in eng and 'data-em118-needle' in rd('mechanics-elements.js')
DELIVERIES=['力学实验台.html','力学-力与测量.html','力学-运动与力.html','力学-压强.html',
  '力学-浮力.html','力学-简单机械.html','物理-物态变化.html','物理-内能.html',
  '物理-长度与时间.html','物理-质量与密度.html','物理-热机.html','物理-电与磁.html',
  '物理-电磁波与通信.html']
for n in DELIVERIES:
    t=rd(n)
    assert '__EM118__' in t and 'EM118_SOLENOID' in t and 'data-em118-coil' in t,'交付未同步: '+n
assert '\r\n' not in src,'分层源码被写成 CRLF'
print('OK 第一百一十八节生成侧：内核/元件/宿主/独立块/导出/13份课件 已同步')
