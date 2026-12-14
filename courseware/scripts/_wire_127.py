# LAYOUT-SHIM: SD=scripts, ROOT=project root
import os as _os
SD=_os.path.dirname(_os.path.abspath(__file__))
ROOT=_os.path.dirname(SD)
# -*- coding: utf-8 -*-
"""第一百二十七节：先接第126节全链，再幂等接入15条力学/热学课本演示。
本脚本只接线；物理规则、画法、宿主与交互分别在 _127_*_block.js。
"""
import os, re, sys, subprocess
B=ROOT
def rd(p):
    with open(os.path.join(B,p),'r',encoding='utf-8',newline='') as f:return f.read()
def wr(p,s):
    with open(os.path.join(B,p),'w',encoding='utf-8',newline='') as f:f.write(s.replace('\r\n','\n'))
def block(name,payload,anchor,before=True):
    s=rd(name);begin='/* F127_'+payload[0]+'_BEGIN */';end='/* F127_'+payload[0]+'_END */'
    text=begin+'\n'+payload[1].rstrip('\n')+'\n'+end
    pat=re.compile(re.escape(begin)+r'[\s\S]*?'+re.escape(end))
    if pat.search(s):
        s2=pat.sub(lambda m:text,s,count=1)
        if s2!=s:wr(name,s2);print('refresh',name,payload[0])
        else:print('skip',name,payload[0])
        return s2
    assert anchor in s,'anchor missing '+name+' '+anchor[:80]
    s2=s.replace(anchor,(text+'\n'+anchor) if before else (anchor+'\n'+text),1)
    wr(name,s2);print('wire',name,payload[0]);return s2
def replace_once(name,old,new,label,equiv=()):
    """equiv 是同一处接线在产品演进后出现的等价形态；命中即视为已接好。
    只放宽「认不认得已接好」，不改判据语义、不放宽 old 的唯一性与存在性断言。"""
    s=rd(name)
    if new in s or any(e in s for e in equiv):print('skip',label);return
    assert old in s,'missing '+label
    assert s.count(old)==1,'not unique '+label
    wr(name,s.replace(old,new,1));print('wire',label)

subprocess.check_call([sys.executable,os.path.join(SD,'_wire_126.py')],cwd=ROOT)

engine=rd('_127_engine_block.js')+'\nObject.assign(MechanicsEngine,{F127_KINDS,F127_PRESSURE,F127_THERMAL,F127_PUMP_MAX,F127_PUMP_MIN,F127_PUMP_RATIO,F127_STEPS,F127_DURATION,F127_SENSOR_MODEL,F127_FLOW_MODEL,F127_TEXTBOOK,F127_DEMO,f127Duration,f127Params,f127Physics,f127JetState,f127SensorHistory,f127BoatState,f127Frame,f127Record,f127ConclusionReady,f127Solve});'
block('mechanics-engine.js',('ENGINE',engine),'global.MechanicsEngine=MechanicsEngine;')
replace_once('mechanics-engine.js',
    '  if(I100_KINDS.includes(kind))return i100Solve(kind,p);',
    '  if(I100_KINDS.includes(kind))return i100Solve(kind,p);\n  /* 第一百二十七节：15 课统一读 f127Frame，不在 switch 另算。 */\n  if(F127_KINDS.includes(kind))return f127Solve(kind,p);',
    'engine solve 127')

elements=rd('_127_elements_block.js')
block('mechanics-elements.js',('ELEMENTS',elements),'const MechanicsElements={TYPES,PAINTERS,ICONS,')
block('mechanics-elements.js',('EXPORT','Object.assign(MechanicsElements,{f127T,f127Hit,f127Drag,f127Arrow,f127Shell,f127Main,f127Lines,f127RigPaint});'),'global.MechanicsElements=MechanicsElements;')

block('力学实验台-分层源码.html',('HOST',rd('_127_host_block.js')),"const EXP_IDS=ACTIVE_TOPIC==='all'?Object.keys(EXPS):topicExps(ACTIVE_TOPIC);")
block('力学实验台-分层源码.html',('TAIL',rd('_127_host_tail.js')),'let QUESTS=[];')
block('力学实验台-分层源码.html',('KINDS',rd('_127_host_kinds.js')),'InquiryCore.init({')

f127_gate='''  /* 第一百二十七节：静态准备组可直接记；过程组不许拿终态冒充已观察。
   * 三孔喷水例外：要比较不同时刻，允许放水中记当前帧，记完重做跑到终点再记。 */
  if(E.F127_KINDS&&E.F127_KINDS.includes(state.exp)){
    const k=state.exp;
    if(k==='sideHoleJets'){
      if(state.p.step!=='flow')return {ok:false,msg:'先点孔塞放水；孔还堵着时流速与落点不是实测观察。'};
      if(!(labMotion.running||labMotion.done)||labMotion.u<=0)return {ok:false,msg:'先点孔塞开始放水，再在过程中或结束时记两个不同时刻。'};
      return {ok:true};
    }
    if(k==='airExpansionWork'&&state.p.step==='release'&&Number(state.p.gauge||0)<40)
      return {ok:false,msg:'先点打气筒两次，再点瓶塞观察气体对外做功。'};
    if(k==='sensorSpecificHeat'&&state.p.step==='heat'&&!state.p.recording)
      return {ok:false,msg:'先点计算机开始记录，再打开红外加热器；没有采集过程不能记成实验数据。'};
    if(motionCfg()&&!labMotion.done)return {ok:false,msg:'先直接点画面器材，让这一步完整走完再记录。'};
    return {ok:true};
  }
'''
host='力学实验台-分层源码.html'
s=rd(host)
# 旧脚本把同一段闸门重复插在前面，前一段 return 会让传感器禁令失效。
# 先清掉所有无标记旧副本，再由唯一标记块维护；重复执行不会叠加。
s,n=re.subn(r"  /\* 第一百二十七节：静态准备组[\s\S]*?\n  \}\n",'',s)
if n:
    wr(host,s);print('clean legacy record gate 127',n)
block(host,('RECORD_GATE',f127_gate),'function leverRecordGate(){\n',before=False)
replace_once('力学实验台-分层源码.html','function stepRecordReady(kind,rec){\n',
'''function stepRecordReady(kind,rec){
  /* 第一百二十七节：每课按自己的教材对照要求判定，不统一凑两行。 */
  if(E.F127_KINDS&&E.F127_KINDS.includes(kind))return E.f127ConclusionReady(kind,rec);
''','conclusion gate 127')
replace_once('力学实验台-分层源码.html',
    "return M[kind]||EM97_PROMPTS[kind]||B99_PROMPTS[kind]||I100_PROMPTS[kind]||'请根据记录的数据写出你的结论。';",
    "return M[kind]||EM97_PROMPTS[kind]||B99_PROMPTS[kind]||I100_PROMPTS[kind]||F127_PROMPTS[kind]||'请根据记录的数据写出你的结论。';",
    'prompt 127')
replace_once('力学实验台-分层源码.html',
    "return M[kind]||EM97_HINTS[kind]||B99_HINTS[kind]||I100_HINTS[kind]||'至少记 2 组，才好从数据里找规律。';",
    "return M[kind]||EM97_HINTS[kind]||B99_HINTS[kind]||I100_HINTS[kind]||F127_HINTS[kind]||'至少记 2 组，才好从数据里找规律。';",
    'hint 127',
    # 第一百三十二节后，stepHint 改成先取 const base 再拼十课专属尺，
    # F127_HINTS 已经接进 base；这是同一处接线的等价形态，不是漏接。
    equiv=("const base=M[kind]||EM97_HINTS[kind]||B99_HINTS[kind]||I100_HINTS[kind]||F127_HINTS[kind]||'至少记 2 组，才好从数据里找规律。';",))
replace_once('力学实验台-分层源码.html','  return M[kind]||M.gravity;\n}',
    '  if(E.F127_KINDS&&E.F127_KINDS.includes(kind))return f127Chart(kind,tail);\n  return M[kind]||M.gravity;\n}',
    'chart 127')

lab='<script id="f127-lab-block">\n'+rd('_127_lab_block.js').rstrip('\n')+'\n</script>'
s=rd('力学实验台-分层源码.html');pat=re.compile(r'<script id="f127-lab-block">[\s\S]*?</script>')
if pat.search(s):
    s2=pat.sub(lambda m:lab,s,count=1)
    if s2!=s:wr('力学实验台-分层源码.html',s2);print('refresh lab 127')
    else:print('skip lab 127')
else:
    assert '</body>' in s
    wr('力学实验台-分层源码.html',s.replace('</body>',lab+'\n</body>',1));print('wire lab 127')

if '--no-build' not in sys.argv:
    subprocess.check_call(['node',os.path.join(B,'_build_mechanics.js')],cwd=ROOT)
print('WIRE 127 MECHANICS/THERMAL DONE')
