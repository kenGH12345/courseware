# LAYOUT-SHIM: SD=scripts, ROOT=project root
import os as _os
SD=_os.path.dirname(_os.path.abspath(__file__))
ROOT=_os.path.dirname(SD)
# -*- coding: utf-8 -*-
"""第一百二十三节幂等接线：交互归位 + 画面内实物操作（按钮位置／做中学挂载／
教材步骤下拉统一去掉／电路通断改成点画面里的开关）。
顺序：先走 _wire_122.py 全链（内含 121→109→13 份重打包），
再把 123 内核配置表挂在 122 之后并走 _wire_109.py 同步三份正式文件，
再改 inquiry-core.js 与分层源码、追加两个末尾独立交互块，最后重打包 13 份。
改的是交互层，教材装置、物理内核、记录表与结论闸门不动。"""
import os,sys,subprocess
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

subprocess.check_call([sys.executable,os.path.join(SD,'_wire_122.py')],cwd=ROOT)

# ── 0. 内核追加块：123 配置表（挂在 122 之后，尾部） ──
ADD,ENGINE_ADD,MARK='_123_engine_block.js','_109_engine_block.js','/* ---- 第一百二十三节'
add=rd(ADD).rstrip('\n');s=rd(ENGINE_ADD)
if MARK in s:
    a=s.index(MARK)
    if s[a:]!=add+'\n':wr(ENGINE_ADD,s[:a]+add+'\n');print('sync 123 engine addon')
    else:print('skip 123 engine addon')
else:wr(ENGINE_ADD,s.rstrip('\n')+'\n'+add+'\n');print('wire 123 engine addon')
must('function em123HideControl' in rd(ENGINE_ADD),'123 内核追加块')
# 审核修正：_wire_114.py 不在 115→122 的接线链里（115 只调 113），
# 而 _wire_113.py 会把内核追加块截到 113 为止，不能在这里补调 114。
# 因此只按 114 自己的语义边界把 ⑪ 段从源块同步进元件源块，不跑它的链。
ELE='_97_elements_block.js';e=rd(ELE)
A='/* ⑪ 研究手摇发电机';BM='/* 十一行一行注册'
a=e.index(A);bm=e.index(BM,a);rig=rd('_114_rig_block.js').rstrip('\n')
if e[a:bm].strip()!=rig.strip():wr(ELE,e[:a]+rig+'\n'+e[bm:]);print('sync 114 rig from 123')
else:print('skip 114 rig from 123')
# 源块（97 宿主／97 元件／115、118、114、120 元件源块）已就地改好，
# 走一次 109 全链把它们同步进 mechanics-engine.js / mechanics-elements.js / 分层源码。
subprocess.check_call([sys.executable,os.path.join(SD,'_wire_109.py')],cwd=ROOT)

# ── 1. 做中学骨架：给第 ②／③ 步卡留按钮挂载位，重画后调宿主钩子 ──
# inquiry-core.js 是历史 CRLF 文件，统一按 LF 做锚点匹配（打包内联不认换行风格）。
CORE='inquiry-core.js';c=rd(CORE).replace('\r\n','\n')
OLD="""    +card(2,'② 记录数据',`<div class="tip-small">${twoNote||'点左边「记录这组读数」'}</div>`
      +`<div class="tip-small">已记 <b data-step-count>0</b> 组。${hint}</div>`
      +autoSlots)"""
NEW="""    /* 第一百二十三节：宿主声明 mountStepActions 时，把「记录这组读数」真实按钮
     * 挂进第 ② 步卡；没声明的课件仍是原来那句提示，DOM 与旧版一致。 */
    +card(2,'② 记录数据',(C.mountStepActions?'<div data-step-action="2"></div>':'')
      /* 说明文字与按钮并存：宿主给的「跑完自动记／不合格写明原因」是课标要求的
       * 数据判断提示，不能因为按钮搬进卡片就把这行说明删掉。 */
      +(twoNote?`<div class="tip-small">${twoNote}</div>`
        :`<div class="tip-small">${C.mountStepActions?'点上面这个按钮记一组':'点左边「记录这组读数」'}</div>`)
      +`<div class="tip-small">已记 <b data-step-count>0</b> 组。${hint}</div>`
      +autoSlots)"""
if 'data-step-action="2"' not in c:c=once(c,OLD,NEW,'core card2');print('wire 123 core card2')
else:print('skip 123 core card2')
OLD="""      +`<textarea id="stepConclusion" placeholder="别抄课件上的数字，写一条能解释你记下的几组数据的规律。" style="width:100%;box-sizing:border-box;min-height:52px;padding:6px;font:12px/1.5 inherit;color:#17233d;background:#fff;border:1px solid #dfe7f3;border-radius:6px;resize:vertical"></textarea>`);"""
NEW="""      +`<textarea id="stepConclusion" placeholder="别抄课件上的数字，写一条能解释你记下的几组数据的规律。" style="width:100%;box-sizing:border-box;min-height:52px;padding:6px;font:12px/1.5 inherit;color:#17233d;background:#fff;border:1px solid #dfe7f3;border-radius:6px;resize:vertical"></textarea>`
      +(C.mountStepActions?'<div data-step-action="3" style="margin-top:5px"></div>':''));"""
if 'data-step-action="3"' not in c:c=once(c,OLD,NEW,'core card3');print('wire 123 core card3')
else:print('skip 123 core card3')
OLD="""  host.innerHTML=`<div class="step-tabs" role="tablist" aria-label="做中学三步" data-step-tabs>${tabs}</div>`"""
NEW="""  /* 第一百二十三节审核修正：卡片里的按钮是真实 DOM 节点，host.innerHTML= 会把它们
   * 连同步卡一起销毁，重画后就再也找不到 #labRec / #labReport。重画前先把两个
   * 节点停回骨架容器外的 #inquiryActionPark，重画后由 mountStepActions 挂回去，
   * 宿主与 InquiryCore 绑的 onclick 仍不丢。没声明钩子的课件这一段是空操作。 */
  if(C.mountStepActions){
    const park=document.getElementById('inquiryActionPark');
    if(park)['labRec','labReport'].forEach(id=>{
      const n=document.getElementById(id);
      if(n&&n.parentNode!==park)park.appendChild(n);
    });
  }
  host.innerHTML=`<div class="step-tabs" role="tablist" aria-label="做中学三步" data-step-tabs>${tabs}</div>`"""
if 'inquiryActionPark' not in c:c=once(c,OLD,NEW,'core park guard');print('wire 123 core park guard')
else:print('skip 123 core park guard')
OLD="""  host.querySelectorAll('[data-step-tab]').forEach(btn=>btn.onclick=()=>{"""
NEW="""  /* 每重画一次三步栏都把真实按钮节点搬回对应步骤卡，事件绑定不丢。 */
  if(C.mountStepActions)C.mountStepActions(host);
  host.querySelectorAll('[data-step-tab]').forEach(btn=>btn.onclick=()=>{"""
if 'if(C.mountStepActions)C.mountStepActions(host);' not in c:
    c=once(c,OLD,NEW,'core mount');print('wire 123 core mount')
else:print('skip 123 core mount')
wr(CORE,c)

# ── 2. 分层源码：面板头／按钮 park／去入口／控件过滤／步骤条直改 ──
SRC='力学实验台-分层源码.html';s=rd(SRC)
CSS=""".panel-head{display:flex;align-items:center;justify-content:space-between;gap:8px}
.panel-head h3{margin:0}
.panel-head .btn{margin-left:auto;font-size:11px;padding:3px 9px;white-space:nowrap}
"""
if '.panel-head{' not in s:
    s=once(s,'</style>',CSS+'</style>','src css');print('wire 123 css')
else:print('skip 123 css')
OLD="""        <h3>实验操作</h3>"""
NEW="""        <div class="panel-head"><h3>实验操作</h3><button class="btn" id="btnReset">重置实验</button></div>"""
if 'class="panel-head"' not in s:
    s=once(s,OLD,NEW,'src panel head');print('wire 123 panel head')
else:print('skip 123 panel head')
OLD="""        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:10px">
          <button class="btn" id="btnReset">重置实验</button>
          <!-- 自动记录只在动能实验页出现；关掉后回到「自己点按钮记一组」，
               让老师能练课标要求的「正确读取和记录实验数据」。 -->
          <button class="btn" id="autoRecToggle" aria-pressed="true" style="display:none">自动记录：开</button>
          <button class="btn" id="labRec">记录这组读数</button>
          <button class="btn" id="labReport">生成实验报告</button>
          <button class="btn" id="labToBuild">自己搭一套 →</button>
        </div>"""
NEW="""        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:10px">
          <!-- 第一百二十三节：重置实验在实验面板右上角；记录这组读数／生成实验报告
               在做中学第 ②／③ 步卡里；「自己搭一套 →」入口统一去掉，只留页签。
               这里只剩动能页的自动记录开关。 -->
          <button class="btn" id="autoRecToggle" aria-pressed="true" style="display:none">自动记录：开</button>
        </div>"""
if 'id="labToBuild"' in s:
    s=once(s,OLD,NEW,'src button row');print('wire 123 button row')
else:print('skip 123 button row')
OLD="""        <h3>做中学 · 三步</h3>"""
NEW="""        <h3>做中学 · 三步</h3>
        <!-- 第一百二十三节：按钮本体先停在这里，由 InquiryCore 的挂载钩子搬进第 ②／③ 步卡；
             移动的是同一个 DOM 节点，宿主绑的 onclick 不会丢。 -->
        <div id="inquiryActionPark" style="display:none">
          <button class="btn" id="labRec">记录这组读数</button>
          <button class="btn" id="labReport">生成实验报告</button>
        </div>"""
if 'id="inquiryActionPark"' not in s:
    s=once(s,OLD,NEW,'src park');print('wire 123 park')
else:print('skip 123 park')
OLD="""/* 实验台页也给一条明确的「自己搭」入口：页签是入口，按钮也是入口。
 * 只切显示，不重置任何实验数据（switchView 里已按「切页不算重做」接回）。 */
$('#labToBuild').onclick=()=>switchView('build');"""
NEW="""/* 第一百二十三节：「自己搭一套」按钮统一去掉，切到搭装置页只留页签入口。
 * 只切显示，不重置任何实验数据（switchView 里已按「切页不算重做」接回）。 */"""
if "$('#labToBuild').onclick" in s:
    s=once(s,OLD,NEW,'src build entry');print('wire 123 build entry')
else:print('skip 123 build entry')
OLD="""  $('#controls').innerHTML=exp.controls.filter(c=>!c.showIf||c.showIf(state.p)).map(c=>{"""
NEW="""  /* 第一百二十三节：能在实验画面里直接操作的参数一律不进 UI 控件区，
   * 键表由内核 EM123_OPS 与末尾独立块的 __I123__.hideControl 给，宿主不写实验名。 */
  $('#controls').innerHTML=exp.controls.filter(c=>!c.showIf||c.showIf(state.p))
    .filter(c=>!(window.__I123__&&window.__I123__.hideControl(c))).map(c=>{"""
if 'window.__I123__.hideControl(c)' not in s:
    s=once(s,OLD,NEW,'src renderControls');print('wire 123 renderControls')
else:print('skip 123 renderControls')
OLD="""      const k=n.getAttribute('data-e85-step'),sel=$('#controls select[data-key="step"]');
      if(!sel||sel.value===k)return;
      sel.value=k;sel.dispatchEvent(new Event('change',{bubbles:true}));
      updateMotionBar();"""
NEW="""      const k=n.getAttribute('data-e85-step');
      /* 第一百二十三节：步骤条本来就在实验画面里，直接改同一份 state.p.step，
       * 不再借下拉框的 onchange 转发；setStep 会按配置带出 contact/call/load，
       * recalc 再重画画面／读数／状态栏／步骤条高亮。 */
      if(window.__I123__&&window.__I123__.setStep(k))return;
      const sel=$('#controls select[data-key="step"]');
      if(!sel||sel.value===k)return;
      sel.value=k;sel.dispatchEvent(new Event('change',{bubbles:true}));
      updateMotionBar();"""
if 'window.__I123__.setStep(k)' not in s:
    s=once(s,OLD,NEW,'src bindLabProbes');print('wire 123 bindLabProbes')
else:print('skip 123 bindLabProbes')
OLD="""  stepHint,stepPrompt,stepRecordReady,neutralGuessNote:true,recordStepNote,onStepsSync,"""
NEW="""  stepHint,stepPrompt,stepRecordReady,neutralGuessNote:true,recordStepNote,onStepsSync,
  mountStepActions:host=>window.__I123__&&window.__I123__.mountStepActions(host),"""
if 'mountStepActions:host=>' not in s:
    s=once(s,OLD,NEW,'src init hook');print('wire 123 init hook')
else:print('skip 123 init hook')
wr(SRC,s)

# ── 3. 两个末尾独立块（幂等） ──
def sync_block(filename,mark):
    js=rd(filename).rstrip('\n');blk=mark+'\n<script>\n'+js+'\n</script>'
    t=rd(SRC)
    if mark in t:
        a=t.index(mark);b=t.index('</script>',a)+len('</script>')
        if t[a:b]!=blk:wr(SRC,t[:a]+blk+t[b:]);print('sync',filename)
        else:print('skip',filename)
    else:
        i=t.rfind('</script>');must(i>=0,'SRC 末尾 script')
        j=t.index('\n',i)+1
        wr(SRC,t[:j]+blk+'\n'+t[j:]);print('wire',filename)
sync_block('_123_ui_block.js','<!-- 第一百二十三节：交互归位 -->')
sync_block('_123_ops_block.js','<!-- 第一百二十三节：实验画面里的实物开关 -->')

# ── 4. 13 份交付重打包 ──
subprocess.check_call(['node',os.path.join(B,'_build_mechanics.js')],cwd=ROOT)

# ── 5. 生成侧断言（回读文件数一遍） ──
core=rd(CORE);src=rd(SRC);ui=rd('_123_ui_block.js');ops=rd('_123_ops_block.js')
eng=rd('mechanics-engine.js');ele=rd('mechanics-elements.js');host=rd('_97_host_block.js')
assert 'data-step-action="2"' in core and 'data-step-action="3"' in core
assert 'if(C.mountStepActions)C.mountStepActions(host);' in core
assert 'function setStep(' in ui and 'function stepLinks(' in ui
assert 'function signal(' in ui and "signal('step',k)" in ui and "signal('__i123_boot'" in ui
assert "syncSel('call',p.call)" in ui and "syncSel('contact',p.contact)" in ui
assert 'window.__I123__.signal' in ops
assert 'function mountStepActions(' in ui and 'function hideControl(' in ui
assert 'function toggle(' in ops and "data-em97-switch-hit" in ops
assert '<div class="panel-head"><h3>实验操作</h3><button class="btn" id="btnReset">' in src
assert 'id="inquiryActionPark"' in src and 'id="labToBuild"' not in src
assert 'window.__I123__.hideControl(c)' in src and 'window.__I123__.setStep(k)' in src
assert 'mountStepActions:host=>' in src
assert '<!-- 第一百二十三节：交互归位 -->' in src
assert '<!-- 第一百二十三节：实验画面里的实物开关 -->' in src
assert 'const EM123_OPS=Object.freeze({' in eng and 'em123HideControl});' in eng
assert 'const O123=(M&&M.EM123_OPS)||null' in ele and 'stepLoad:D.stepLoad' in host
assert rd('_118_rig_block.js').count('data-em123-switch')==1
assert rd('_115_rig_block.js').count('data-em123-switch')==1
assert rd('_114_rig_block.js').count('data-em123-switch')==1
assert 'em97SwitchParts(G.sw.x' in rd('_121_rig_block.js')
DELIVERIES=['力学实验台.html','力学-力与测量.html','力学-运动与力.html','力学-压强.html',
  '力学-浮力.html','力学-简单机械.html','物理-物态变化.html','物理-内能.html',
  '物理-长度与时间.html','物理-质量与密度.html','物理-热机.html','物理-电与磁.html',
  '物理-电磁波与通信.html']
for n in DELIVERIES:
    t=rd(n)
    assert '__I123__' in t and '__I123OPS__' in t and 'EM123_OPS' in t
    assert 'data-step-action="2"' in t and 'id="labToBuild"' not in t,\
      '交付未同步: '+n
assert '\r\n' not in src,'分层源码被写成 CRLF'
# 第一百二十四节：顶部页签统一去掉。接线链重跑不能把源里的那排按钮带回来。
assert '<div class="tabs">' not in src and '<button class="tab' not in src,\
  '第一百二十四节：顶部页签按钮被接线链带回源里了'
print('OK 第一百二十三节生成侧：做中学挂载位／面板右上重置／按钮归位／去入口／步骤下拉统一隐藏／画面内实物开关／13份课件 已同步')
