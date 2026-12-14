# LAYOUT-SHIM: SD=scripts, ROOT=project root
import os as _os
SD=_os.path.dirname(_os.path.abspath(__file__))
ROOT=_os.path.dirname(SD)
# -*- coding: utf-8 -*-
"""第一百二十二节幂等接线：让通电线圈连续转动下去，参考通电线圈扭转的同源表现。
顺序：先走 _wire_121.py（内含 120→118→116→115→113→109 全链与 13 份重打包），
再把 122 内核块接在 121 之后、改参数净化/物理/帧/宿主/元件/公共开关/独立块/导出表，
最后再走 _wire_109.py 重打包 13 份。教材装置与结论一字不动。"""
import os,sys,subprocess
B=ROOT
def rd(p):
    with open(os.path.join(B,p),'r',encoding='utf-8',newline='') as f:return f.read()
def wr(p,s):
    with open(os.path.join(B,p),'w',encoding='utf-8',newline='') as f:f.write(s.replace('\r\n','\n'))
def must(cond,msg):
    if not cond:raise SystemExit('FAIL '+msg)

subprocess.check_call([sys.executable,os.path.join(SD,'_wire_121.py')],cwd=ROOT)

# ── 1. 内核追加块：122 配置表与纯函数（挂在 121 之后，文件末尾） ──
ADD,ENGINE_ADD,MARK='_122_engine_block.js','_109_engine_block.js','/* ---- 第一百二十二节'
add=rd(ADD).rstrip('\n');s=rd(ENGINE_ADD)
if MARK in s:
    a=s.index(MARK)
    # 第一百二十三节审核修正：122 不再是文件最后一块，后面还挂着 123 的内核块；
    # 同步 122 时只替换 122 那一段，不能把后续追加块一刀切掉。
    e=s.find('/* ---- 第一百二十三节',a)
    if e<0:e=len(s)
    if s[a:e]!=add+'\n':wr(ENGINE_ADD,s[:a]+add+'\n'+s[e:]);print('sync 122 engine addon')
    else:print('skip 122 engine addon')
else:wr(ENGINE_ADD,s.rstrip('\n')+'\n'+add+'\n');print('wire 122 engine addon')
must('function em122Augment' in rd(ENGINE_ADD),'122 内核追加块')

# ── 2. 深链键：mode 让「换向器/两个滑环」也能还原；不破坏 120/121 判据认的连写 ──
s=rd(ENGINE_ADD)
_lk=[l for l in s.splitlines() if 'linkKeys:' in l]
must(bool(_lk),'linkKeys 行')
if "'mode','switch','motion'" not in _lk[0]:
    old=_lk[0]
    new=old.replace("linkKeys:['switch','motion'","linkKeys:['mode','switch','motion'",1)
    must(new!=old,'linkKeys 行首形态')
    s=s.replace(old,new,1);wr(ENGINE_ADD,s);print('wire 122 linkKeys')
else:print('skip 122 linkKeys')
# 追问补做：磁极上下调换（field=Sup）此前不在深链键里，导致三场景画面标注与虚线方向
# 无法通过 URL 还原；插在行中不改尾部 'probeKey'], 形态，前段 118/120/121 接线的断言仍成立。
s=rd(ENGINE_ADD);_lk=[l for l in s.splitlines() if 'linkKeys:' in l]
if "'core','field','showLines'" not in _lk[0]:
    old=_lk[0];new=old.replace("'core','showLines'","'core','field','showLines'",1)
    must(new!=old,'linkKeys field 插入锚点')
    s=s.replace(old,new,1);wr(ENGINE_ADD,s);print('wire 122 linkKeys field')
else:print('skip 122 linkKeys field')

# ── 3. 内核本体：参数净化 + 通断物理 + 帧末尾接 em122Augment ──
ENG='_97_engine_block.js';eng=rd(ENG)
OLD="""      one('scene',EM109_EXPLORE.scenesMotor,'motor');one('marks',EM109_EXPLORE.marks,'all');break;"""
NEW="""      one('scene',EM109_EXPLORE.scenesMotor,'motor');one('marks',EM109_EXPLORE.marks,'all');
      /* 第一百二十二节：教材「给线圈通电」「闭合开关」的通断由画面里的公共开关元件写，
       * 下方控件区不新增电源下拉；q.angle 与 116 节同款是手动观察角，不进记录表。 */
      one('power',['on','off'],'on');
      q.angle=q.angle===undefined||q.angle===null||q.angle===''?null
        :emcl(Number(q.angle)||0,EM122_MOTOR.angleMin,EM122_MOTOR.angleMax);break;"""
if "EM122_MOTOR.angleMin" not in eng:
    must(OLD in eng,'内核 motorContinuous 参数锚点');eng=eng.replace(OLD,NEW,1)

OLD="""      R.continuous=(q.mode==='commutator'||q.mode==='scrape')&&!stuck;
      R.canRun=R.continuous||q.mode==='slips'||stuck;
      R.rate=emf((q.level==='strong'?2:1)*(R.continuous?1:0.35),2);"""
NEW="""      /* 第一百二十二节：断开电路＝线圈中没有电流、不受力，不能连续转动；
       * 画面、观察卡、状态栏、读数、记录表仍读同一份 R，不各算一套。 */
      R.closed=q.power!=='off';R.power=q.power;
      R.continuous=R.closed&&(q.mode==='commutator'||q.mode==='scrape')&&!stuck;
      R.canRun=R.closed&&(R.continuous||q.mode==='slips'||stuck);
      R.rate=R.closed?emf((q.level==='strong'?2:1)*(R.continuous?1:0.35),2):0;"""
if 'R.closed=q.power' not in eng:
    must(OLD in eng,'内核 motorContinuous 物理锚点');eng=eng.replace(OLD,NEW,1)

OLD="""      R.statusText=`${R.modeName}${stuck?'，没有用手轻推一下':''}：线圈`
        +`${R.continuous?'能连续转动，转向'+(R.spin>0?'顺时针':'逆时针'):'不能连续转动，在平衡位置附近摆动后停下'}`
        +`（转速为示意量）。换向器在刚转过平衡位置时自动改变线圈中的电流方向，转子是线圈、定子是磁体。`;"""
NEW="""      R.statusText=R.closed?(`
        `+`${R.modeName}${stuck?'，没有用手轻推一下':''}：线圈`
        +`${R.continuous?'能连续转动，转向'+(R.spin>0?'顺时针':'逆时针'):'不能连续转动，在平衡位置附近摆动后停下'}`
        +`（转速为示意量）。换向器在刚转过平衡位置时自动改变线圈中的电流方向，转子是线圈、定子是磁体。`)
        :'电路断开：线圈中没有电流、也不受力，不能连续转动（点画面里的电路开关合上）。';"""
# 幂等：已到第二版（q.scene==='wire'）或仍是第一版（R.statusText=R.closed）都跳过第一版补丁，
# 交给下面的终态修正；只有 _wire_121.py 全链把内核重置回原始版时才打第一版。
if "q.scene==='wire'" not in eng and "R.statusText=R.closed" not in eng:
    must(OLD in eng,'内核 motorContinuous 状态栏锚点');eng=eng.replace(OLD,NEW,1)

OLD="""  if(typeof em121Augment==='function')em121Augment(kind,q,R,F);"""
NEW="""  if(typeof em121Augment==='function')em121Augment(kind,q,R,F);
  if(typeof em122Augment==='function')em122Augment(kind,q,R,F);"""
if 'em122Augment(kind,q,R,F)' not in eng:
    must(OLD in eng,'内核 emFrame 追加锚点');eng=eng.replace(OLD,NEW,1)
# 审核修正：angle='x' 要被 Number.isFinite 挡住才回 null，否则 0° 冒充「没拖过」，
# 画面与读数会停在手动观察角而不是教材逐帧播放。
OLD="""      q.angle=q.angle===undefined||q.angle===null||q.angle===''?null
        :emcl(Number(q.angle)||0,EM122_MOTOR.angleMin,EM122_MOTOR.angleMax);break;"""
NEW="""      q.angle=q.angle===undefined||q.angle===null||q.angle===''||!Number.isFinite(Number(q.angle))?null
        :emcl(Number(q.angle)||0,EM122_MOTOR.angleMin,EM122_MOTOR.angleMax);break;"""
if OLD in eng:eng=eng.replace(OLD,NEW,1);print('fix 122 angle clean')
# 审核修正（追问补做）：①② 场景状态栏不能还讲「换向器／能连续转动」，断电文字也不能说「线圈中」。
OLD2="""      R.statusText=R.closed?(`
        `+`${R.modeName}${stuck?'，没有用手轻推一下':''}：线圈`
        +`${R.continuous?'能连续转动，转向'+(R.spin>0?'顺时针':'逆时针'):'不能连续转动，在平衡位置附近摆动后停下'}`
        +`（转速为示意量）。换向器在刚转过平衡位置时自动改变线圈中的电流方向，转子是线圈、定子是磁体。`)
        :'电路断开：线圈中没有电流、也不受力，不能连续转动（点画面里的电路开关合上）。';"""
NEW2="""      R.statusText=R.closed?(q.scene==='wire'
        ?'通电导线受力：导线 ab 中的电流方向或磁感线方向只改一个，受力方向就反过来（教材 20.4 演示）。'
        :q.scene==='coil'
          ?'通电线圈扭转：线圈两边电流方向相反、受力也相反，转到平衡位置就不转了（图 20.4-5）。'
          :`${R.modeName}${stuck?'，没有用手轻推一下':''}：线圈`
            +`${R.continuous?'能连续转动，转向'+(R.spin>0?'顺时针':'逆时针'):'不能连续转动，在平衡位置附近摆动后停下'}`
            +`（转速为示意量）。换向器在刚转过平衡位置时自动改变线圈中的电流方向，转子是线圈、定子是磁体。`)
        :'电路断开：'+(q.scene==='wire'?'导线 ab 中':'线圈中')+'没有电流，'
          +(q.scene==='motor'?'不能连续转动':'没有磁场力')+'（点画面里的电路开关合上）。';"""
if "q.scene==='wire'" not in eng:
    must(OLD2 in eng,'内核 122 状态栏旧版');eng=eng.replace(OLD2,NEW2,1);print('fix 122 scene status')
wr(ENG,eng)

# ── 4. 宿主：defaults 与 hint（不新增任何开关/电路下拉） ──
HOST='_97_host_block.js';h=rd(HOST)
OLD="""    defaults:{mode:'commutator',current:'a',field:'Nup',level:'weak',nudge:'yes',step:'a',scene:'motor',marks:'all'},"""
NEW="""    defaults:{mode:'commutator',current:'a',field:'Nup',level:'weak',nudge:'yes',step:'a',scene:'motor',marks:'all',power:'on',angle:null},"""
if "defaults:{mode:'commutator'" not in h:raise SystemExit('FAIL 宿主 defaults 行缺失')
if "power:'on',angle:null" not in h:
    must(OLD in h,'宿主 motorContinuous defaults 锚点');h=h.replace(OLD,NEW,1)
OLD="""    hint:'连续转动：把「半周停电」「换向器」「两个滑环」「停在平衡位置」四种办法各记一组，看线圈能不能连续转、往哪边转。"""
NEW="""    hint:'连续转动：把「半周停电」「换向器」「两个滑环」「停在平衡位置」四种办法各记一组，看线圈能不能连续转、往哪边转；直接点画面里的「电路开关」通断电、点铜半环换接换向器、拖手柄转线圈，开关不必到下面找。"""
if '点画面里的「电路开关」' not in h:
    must(OLD in h,'宿主 motorContinuous hint 锚点');h=h.replace(OLD,NEW,1)
wr(HOST,h)

# ── 5. 元件层：公共开关元件 + ⑨ 整段替换 + 121 课内联开关等价复用 ──
ELE='_97_elements_block.js';el=rd(ELE)
SW='_122_switch_block.js';sw=rd(SW).rstrip('\n')
if 'function em97SwitchParts' not in el:
    anchor='function em97Battery(x,y,on,reverse){'
    must(anchor in el,'元件层公共区锚点');el=el.replace(anchor,sw+'\n'+anchor,1);print('wire 122 switch parts')
else:
    a=el.index('/* ---- 第一百二十二节：开关公共元件');b=el.index('function em97Battery',a)
    if el[a:b].strip()!=sw.strip():el=el[:a]+sw+'\n'+el[b:];print('sync 122 switch parts')
    else:print('skip 122 switch parts')
# 连带修正：linkKeys 补 field 后 `?exp=wireForce&field=Sup` 真还原，导线 ab 左移时
# 'a' 字母会与「两根金属导轨」标签相压（111 节 3.10 的 ov4 格）。抬到 y=196 的空白。
if "em97T(228,222,'两根金属导轨'" in el:
    el=el.replace("em97T(228,222,'两根金属导轨'","em97T(228,196,'两根金属导轨'",1)
    print('fix 122 wireForce label')
A='/* ⑨ 如何让通电线圈连续转动下去';Bm='/* ⑩ 探究什么情况下磁可以生电'
a=el.index(A);b=el.index(Bm,a);rig=rd('_122_rig_block.js').rstrip('\n')
if el[a:b].strip()!=rig.strip():el=el[:a]+rig+'\n'+el[b:];print('sync 122 rig')
else:print('skip 122 rig')
wr(ELE,el)

# 121 课内联开关改用同一份公共元件：两份源文件同步，避免下次 121 接线改回去
for p in ('_121_rig_block.js',ELE):
    t=rd(p)
    OLD="""s+=`<g data-em109-switch="1" data-em109-switch-on="${R.closed?1:0}">`"""
    if OLD in t:
        a=t.index(OLD);b=t.index('</g>`;',a)+len('</g>`;')
        NEW="s+=em97SwitchParts(G.sw.x,G.sw.y,G.sw.w,G.sw.h,R.closed,lb?'开关':'');"
        t=t[:a]+NEW+t[b:];wr(p,t);print('sync 122 switch reuse: '+p)

# ── 6. 末尾独立交互块：捕获阶段点开关/铜半环、拖手柄 ──
SRC='力学实验台-分层源码.html';src=rd(SRC);MARK2='<!-- 第一百二十二节：实验区域里的开关与拖角度 -->'
js=rd('_122_lab_block.js').rstrip('\n');blk=MARK2+'\n<script>\n'+js+'\n</script>'
if MARK2 in src:
    a=src.index(MARK2);b=src.index('</script>',a)+len('</script>')
    if src[a:b]!=blk:wr(SRC,src[:a]+blk+src[b:]);print('sync 122 lab block')
    else:print('skip 122 lab block')
else:
    i=src.rfind('</script>');must(i>=0,'SRC 末尾 script')
    j=src.index('\n',i)+1
    wr(SRC,src[:j]+blk+'\n'+src[j:]);print('wire 122 lab block')

# ── 7. 正式内核导出表 ──
OF='mechanics-engine.js';o=rd(OF)
OLD='EM121_INDUCTION,em121CleanTrace,em121TracePoints,em121RowName,em121Observation,em121Augment});'
NEW=('EM121_INDUCTION,em121CleanTrace,em121TracePoints,em121RowName,em121Observation,em121Augment,\n'
     'EM122_MOTOR,em122CommutatorPoints,em122CircuitPoints,em122Observation,em122Augment});')
if 'EM122_MOTOR,em122CommutatorPoints' not in o:
    must(OLD in o,'内核导出锚点');o=o.replace(OLD,NEW,1);wr(OF,o);print('wire 122 engine export')
else:print('skip 122 engine export')

# ── 8. 13 份课件重打包 ──
subprocess.check_call([sys.executable,os.path.join(SD,'_wire_109.py')],cwd=ROOT)

# ── 9. 生成侧断言（回读文件数一遍） ──
eng=rd(OF);ele=rd('_97_elements_block.js');host=rd(HOST);src=rd(SRC);addon=rd(ENGINE_ADD)
assert 'EM122_MOTOR' in addon and 'function em122Augment' in addon
assert 'em122Augment(kind,q,R,F)' in rd(ENG) and 'EM122_MOTOR,em122CommutatorPoints' in eng
assert "linkKeys:['mode','switch','motion','row','drag'" in [l for l in addon.splitlines() if 'linkKeys:' in l][0]
assert "'showLines','showFilings','preset','probeKey']," in [l for l in addon.splitlines() if 'linkKeys:' in l][0]
assert "'core','field','showLines'" in [l for l in addon.splitlines() if 'linkKeys:' in l][0]
assert 'function em97SwitchParts' in ele and ele.count('function em97MotorContinuousRigPaint')==1
assert 'data-em122-stage' in ele and 'data-em122-circuit' in ele and 'data-em122-hit' in ele
# 追问补做：三个场景都必须走同一套三画板，不允许只优化默认的 ③ 直流电动机。
assert all(k in ele for k in ('function em122WireBody','function em122CoilBody',
  'function em122TopWire','function em122TopCoil','data-em122-note-scene','data-em122-stage-scene'))
assert ele.count('em122StageParts(O)+em122TopParts(O,lb)+em122NoteParts(O)')==3,\
    '三场景同源画板接线不全'
assert 'wire:Object.freeze' in addon and 'abX:emf(' in addon
assert "em97T(228,196,'两根金属导轨'" in ele
assert 'em97SwitchParts(G.sw.x' in ele and 'em97SwitchParts(G.sw.x' in rd('_121_rig_block.js')
assert "power:'on',angle:null" in host and '点画面里的「电路开关」' in host
assert '__EM122__' in src and 'EM122_MOTOR' in eng and 'data-em122-rig' in ele
assert 'R.closed=q.power' in rd(ENG) and "q.scene==='wire'" in rd(ENG)
DELIVERIES=['力学实验台.html','力学-力与测量.html','力学-运动与力.html','力学-压强.html',
  '力学-浮力.html','力学-简单机械.html','物理-物态变化.html','物理-内能.html',
  '物理-长度与时间.html','物理-质量与密度.html','物理-热机.html','物理-电与磁.html',
  '物理-电磁波与通信.html']
for n in DELIVERIES:
    t=rd(n)
    assert '__EM122__' in t and 'EM122_MOTOR' in t and 'data-em122-stage' in t,'交付未同步: '+n
assert '\r\n' not in src,'分层源码被写成 CRLF'
print('OK 第一百二十二节生成侧：内核/元件/公共开关/宿主/独立块/导出/13份课件 已同步')
