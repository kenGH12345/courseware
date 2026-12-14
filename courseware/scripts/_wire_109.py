# LAYOUT-SHIM: SD=scripts, ROOT=project root
import os as _os
SD=_os.path.dirname(_os.path.abspath(__file__))
ROOT=_os.path.dirname(SD)
# -*- coding: utf-8 -*-
"""第一百零九节幂等接线：参考站功能骨架源块 → 三份正式文件 + 独立交互块 + 13 份重打包。
写文件一律 newline=''，保持分层源码 LF（第一百零二节回归审核修正）。"""
import io, os, sys, subprocess
HERE=ROOT
def rd(n):return io.open(os.path.join(HERE,n),encoding='utf-8',newline='').read()
def wr(n,s):io.open(os.path.join(HERE,n),'w',encoding='utf-8',newline='').write(s)
SRC='力学实验台-分层源码.html';BLOCK='_109_explore_block.js'
MARK='<!-- 第一百零九节：参考站交互骨架（拖拽探测／记录对比／判断练习／拓展边界） -->'
DELIVERIES=['力学实验台.html','力学-力与测量.html','力学-运动与力.html','力学-压强.html',
  '力学-浮力.html','力学-简单机械.html','物理-物态变化.html','物理-内能.html',
  '物理-长度与时间.html','物理-质量与密度.html','物理-热机.html','物理-电与磁.html',
  '物理-电磁波与通信.html']

# 0. 先把追加内核块并进第九十七节源块（幂等）
ENGINE='_97_engine_block.js';ADD='_109_engine_block.js'
s=rd(ENGINE);add=rd(ADD).rstrip('\n')
if '/* ---- 第一百零九节：参考站功能骨架迁移' in s:
    a=s.index('/* ---- 第一百零九节：参考站功能骨架迁移')
    if s[a:]!=add+'\n':wr(ENGINE,s[:a]+add+'\n');print('sync 109 engine addon')
    else:print('skip 109 engine addon (already synced)')
else:
    wr(ENGINE,s.rstrip('\n')+'\n'+add+'\n');print('wire 109 engine addon')
assert 'function em109Augment' in rd(ENGINE) and 'EM109_QUIZ' in rd(ENGINE)

# 1. 三份源块 → 正式文件（按语义边界替换，不改其它块）
JOBS=[('mechanics-engine.js',ENGINE,
       '/* ---- 第九十七节：人教版 2024 九全第二十章《电与磁》11 条教材实验 ----',
       'Object.assign(MechanicsEngine,{EM_TEXTBOOK'),
      ('mechanics-elements.js','_97_elements_block.js',
       '/* ---- 第九十七节续接：九全第二十章 11 套教材装置画法 ----',
       # 审核修正：右边界必须是紧邻的第九十九节块开头，不是第一百节块开头或
       # const MechanicsElements；否则 _sync_100.py 之外的这一刀会把第九十九节块一起吃掉。
       '/* ---- 第九十九节：八下第十章三条教材实验的装置画法 ----'),
      # 审核修正：右边界必须是第一百节块的「紧邻上一块」开头，不能是 const EXP_IDS，
      # 否则会把第九十七节之后、第一百节之前的中间宿主块一并删掉。
      (SRC,'_97_host_block.js',
       '/* ---- 第九十七节续接：第二十章 11 课宿主配置化接线 ----',
       '/* ---- 第九十九节：八下第十章三课宿主配置化接线 ----')]
for name,block_name,a_mark,b_mark in JOBS:
    t=rd(name);a=t.index(a_mark);b=t.index(b_mark,a);blk=rd(block_name).rstrip('\n')
    # 审核修正（第一百零九节回归）：右边界必须紧邻本源块的结尾。第一次跑时选了更靠后的
    # 标记，把第九十九节／第一百节的中间块一起吃掉了（b99Frame / B99_GUESS_TABLE 未定义）。
    # 这里对将被替换的区间做硬检查：中间不许出现任何别的「第 N 节」块头或配置表定义。
    seg=t[a:b]
    for guard in ('/* ---- 第九十九节','/* ---- 第一百节','const B99_GUESS_TABLE=',
                  'const I100_DEF=','function b99Frame(','function i100Frame('):
        assert guard not in seg,'区间过宽，会误删别的块: '+name+' / '+guard
    if seg!=blk+'\n':wr(name,t[:a]+blk+'\n'+t[b:]);print('patched',name)
    else:print('same',name)

# 2. 内核导出表追加第一百零九节新增函数（幂等）
t=rd('mechanics-engine.js')
OLD='emDipoleAngle,emParams,emPhysics,emFrame,emReadout,emRecord,emSolve,emConclusionReady});'
NEW=('emDipoleAngle,emParams,emPhysics,emFrame,emReadout,emRecord,emSolve,emConclusionReady,\n'
     'EM109_EXPLORE,EM109_QUIZ,em109Clean,em109FieldVector,em109ProbeAngle,em109Inside,'
     'em109Relocate,em109Trace,em109FieldLines,em109Grid,em109Augment,em109Quiz});')
if 'EM109_EXPLORE,EM109_QUIZ' in t:print('skip engine export')
else:
    assert OLD in t,'找不到内核导出表'
    wr('mechanics-engine.js',t.replace(OLD,NEW,1));print('wire engine export')
# 第一百一十节：三场景与装置场的纯函数也要挂到 E 上，交互块才能通过 E.* 调用。
t=rd('mechanics-engine.js')
OLDS='em109Augment,em109Quiz});'
NEWS=('em109Augment,em109Quiz,\n'
      'em109SceneVector,em109SceneAngle,em109SceneInside,em109DeviceVector,em109NeedleAngle});')
if 'em109SceneVector,em109SceneAngle' in t:print('skip scene engine export')
else:
    assert OLDS in t,'找不到第一百零九节导出表末行'
    wr('mechanics-engine.js',t.replace(OLDS,NEWS,1));print('wire scene engine export')
t=rd('mechanics-elements.js')
OLD_LINE_HEAD='Object.assign(MechanicsElements,{em97Shell,'
if OLD_LINE_HEAD not in t:raise AssertionError('找不到元件层导出表')
i=t.index(OLD_LINE_HEAD);j=t.index('\n',i);line=t[i:j]
if 'em97TracedLines,em97GridDisplay' in line:print('skip elements export')
else:
    # 审核修正：不能拿 'em97HandGeneratorRigPaint});' 做 replace(...,1)，
    # 它在 registerElement('emHandGeneratorRig'...) 里先出现，会把导出函数写成元件配置字段。
    assert line.endswith('em97HandGeneratorRigPaint});'),'元件层导出表末行不是预期形态'
    newline=line.replace('em97HandGeneratorRigPaint});',
                         'em97HandGeneratorRigPaint,em97TracedLines,em97GridDisplay});')
    wr('mechanics-elements.js',t[:i]+newline+t[j:]);print('wire elements export')
# 第一百一十节：三场景实物形象与拖磁针/复选零件也要导出（判据与交互块按 E.* 核对）。
t=rd('mechanics-elements.js')
OLDE2='em97TracedLines,em97GridDisplay});'
NEWE2=('em97TracedLines,em97GridDisplay,em97HorseshoeScene,em97EarthScene,'
       'em97ProbeParts,em97DeviceFieldParts});')
if 'em97HorseshoeScene,em97EarthScene' in t:print('skip scene elements export')
else:
    assert OLDE2 in t,'找不到第一百零九节元件导出末行'
    wr('mechanics-elements.js',t.replace(OLDE2,NEWE2,1));print('wire scene elements export')

# 3. 独立交互块（源块改了要能重新同步）
s=rd(SRC);blk=rd(BLOCK).rstrip('\n')
if MARK in s:
    a=s.index(MARK);b=s.index('</script>',a)+len('</script>')
    new=MARK+'\n<script>\n'+blk+'\n</script>'
    if s[a:b]==new:print('skip i109 explore block (already synced)')
    else:wr(SRC,s[:a]+new+s[b:]);print('sync i109 explore block')
else:
    pos=s.rfind('</script>');assert pos>0
    cut=pos+len('</script>')
    wr(SRC,s[:cut]+'\n'+MARK+'\n<script>\n'+blk+'\n</script>\n'+s[cut:])
    print('wire i109 explore block')
s=rd(SRC)
assert s.count(MARK)==1 and s.index(MARK)>s.index('InquiryCore.init({')
assert s.index(MARK)>s.index('<!-- 第一百零七节：21.2 发射到接收四段连播 -->')
assert '__EM109__' in s and 'data-em109-record' in s and '\r\n' not in s,'分层源码被写成 CRLF'

# 4. 重打包 13 份（_wire_103.py 内含 _sync_100.py 与 node _build_mechanics.js，自身幂等）
subprocess.check_call([sys.executable,os.path.join(SD,'_wire_103.py')],cwd=ROOT)
s=rd(SRC)
assert '__EM109__' in s and 'EM109_EXPLORE' in rd('mechanics-engine.js')
assert 'F.em109=' in rd('mechanics-engine.js') and 'data-em109-lines' in rd('mechanics-elements.js')
for n in DELIVERIES:
    t=rd(n)
    assert '__EM109__' in t and 'EM109_QUIZ' in t and 'data-em109-lines' in t,'交付未同步: '+n
print('WIRE 109 DONE: 13 份交付同源，分层源码仍 LF')
