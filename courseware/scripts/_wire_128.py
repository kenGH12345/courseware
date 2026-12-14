# LAYOUT-SHIM: SD=scripts, ROOT=project root
import os as _os
SD=_os.path.dirname(_os.path.abspath(__file__))
ROOT=_os.path.dirname(SD)
# -*- coding: utf-8 -*-
"""第一百二十八节幂等接线：17.1 两条探究与 19.1 保险丝作用。
顺序：内核 → 元件 → 宿主配置 → 电路课件内联 → 独立画面交互 → 124 守卫。
目录灰卡不在本脚本撤除：必须先通过真人路径专项，再由目录接线脚本归位。"""
import os,re,sys,subprocess
B=ROOT
def rd(p):
    with open(os.path.join(B,p),'r',encoding='utf-8',newline='') as f:return f.read()
def wr(p,s):
    with open(os.path.join(B,p),'w',encoding='utf-8',newline='') as f:f.write(s.replace('\r\n','\n'))
def must(c,m):
    if not c:raise SystemExit('FAIL '+m)
def once(s,old,new,label):
    must(s.count(old)==1,label+' 锚点数量 %d'%s.count(old))
    return s.replace(old,new,1)
HEAD='/* ==========================================================================\n * 第一百二十八节'

# 1. 内核块与导出
ENG='circuit-engine.js';s=rd(ENG);blk=rd('_128_engine_block.js').rstrip('\n')
TAIL='const CircuitEngine={f,clamp,num,pick,'
must(s.count(TAIL)==1,'内核导出锚点')
if HEAD in s:
    a=s.index(HEAD);b=s.index(TAIL);s=s[:a]+blk+'\n'+s[b:];print('sync 128 engine')
else:
    i=s.index(TAIL);s=s[:i]+blk+'\n'+s[i:];print('wire 128 engine')
if '...F128_API,' not in s:
    s=once(s,TAIL,'const CircuitEngine={f,clamp,num,pick,...F128_API,','128 engine export')
wr(ENG,s)

# 2. 元件块、注册分发与导出
ELE='circuit-elements.js';s=rd(ELE);blk=rd('_128_elements_block.js').rstrip('\n')
ANCHOR='/* ===================== 一行注册：新增实验只补这一行 ===================== */'
must(s.count(ANCHOR)==1,'元件注册锚点')
if HEAD in s:
    a=s.index(HEAD);b=s.index(ANCHOR);s=s[:a]+blk+'\n'+s[b:];print('sync 128 elements')
else:
    i=s.index(ANCHOR);s=s[:i]+blk+'\n'+s[i:];print('wire 128 elements')
old='  const r=E94_RIGS[kind]||E95_RIGS[kind]||E125_RIGS[kind];if(!r)return \'\';'
new='  const r=E94_RIGS[kind]||E95_RIGS[kind]||E125_RIGS[kind]||E128_RIGS[kind];if(!r)return \'\';'
if old in s:s=once(s,old,new,'paintRig 128')
else:must(s.count(new)==1,'paintRig 128 已同步')
if '...E128_API,' not in s:
    s=once(s,'const CircuitElements={E94_RIGS,paintRig,','const CircuitElements={E94_RIGS,paintRig,...E128_API,','128 elements export')
wr(ELE,s)

# 3. 宿主配置块
HOST='_94_host_block.js';s=rd(HOST);blk=rd('_128_host_block.js').rstrip('\n')
ANCHOR2='/* 不带 ?exp= 直接打开课件时，课本实验页也能用；默认落第一课的静止帧。 */'
must(s.count(ANCHOR2)==1,'宿主初始化锚点')
H='/* =========================================================================\n * 第一百二十八节'
if H in s:
    a=s.index(H);b=s.index(ANCHOR2);s=s[:a]+blk+'\n'+s[b:];print('sync 128 host')
else:
    i=s.index(ANCHOR2);s=s[:i]+blk+'\n'+s[i:];print('wire 128 host')
wr(HOST,s)

# 4. 内联内核、元件和宿主；保持第 124 节“顶部页签不复活”的守卫
subprocess.check_call([sys.executable,os.path.join(SD,'_wire_94_host.py')],cwd=ROOT)

# 5. 独立画面交互块
CIR='串并联电路-实验台.html';wr(CIR,rd(CIR));s=rd(CIR)
MARK='<!-- 第一百二十八节：两条电学探究与保险丝的画面内交互 -->'
js=rd('_128_lab_block.js').rstrip('\n');block=MARK+'\n<script>\n'+js+'\n</script>'
if MARK in s:
    a=s.index(MARK);b=s.index('</script>',a)+len('</script>');s=s[:a]+block+s[b:];print('sync 128 lab')
else:
    i=s.rfind('</script>');must(i>=0,'电路课件末尾 script');j=s.index('\n',i)+1
    s=s[:j]+block+'\n'+s[j:];print('wire 128 lab')
wr(CIR,s)
subprocess.check_call([sys.executable,os.path.join(SD,'_wire_124.py')],cwd=ROOT)

# 6. 回读核对：只证明接线完成，不把未跑的真人路径写成已验收
eng=rd(ENG);ele=rd(ELE);host=rd(HOST);cir=rd(CIR)
must('const F128_TEXTBOOK=' in eng and 'Object.assign(FRAMES,F128_FRAMES);' in eng,'内核块未同步')
must('...F128_API,' in eng,'内核导出未同步')
must('const E128_RIGS=' in ele and '||E128_RIGS[kind]' in ele,'元件分发未同步')
must('const EXPS128=' in host and 'Object.assign(EXPS94,EXPS128);' in host,'宿主配置未同步')
must("$('#tbResetTextbook').onclick" in host and "$('#tbResetTextbook').onclick" in cir,'重置按钮事件未随宿主源块保留')
must('id="tbChapter"' in cir and 'id="tbChapterNote"' in cir,'动态章节锚点未同步')
must('TB94.renderLessonMeta();TB94.renderTabs()' in host and 'TB94.renderLessonMeta();TB94.renderTabs()' in cir,'当前课章节说明未随宿主更新')
must('这五课按人教版 2024 九全 15.1／15.2／15.5' not in cir,'旧第十五章固定说明仍残留')
must('const E128_RIGS=' in cir and 'const F128_FRAMES=' in cir,'课件内联未同步')
must('__I128__' in cir and MARK in cir,'画面交互块未同步')
must('<button class="tab' not in cir,'第124节页签被接线链带回来')
for k in ['currentVoltage','currentResistance','fuseAction']:
    must((k+':{name:') in ele and (k+':{') in host,k+' 配置未齐')
print('OK 第一百二十八节生成侧已接线；目录灰卡保留，等待真人路径专项')
