# LAYOUT-SHIM: SD=scripts, ROOT=project root
import os as _os
SD=_os.path.dirname(_os.path.abspath(__file__))
ROOT=_os.path.dirname(SD)
# -*- coding: utf-8 -*-
"""第一百二十四节幂等接线：顶部四个页签统一所有实验都不要了。
ken哥 指着截图「这几个按钮统一所有实验都不要了 作为统一的交互优化」。
做法：只改分层源码的入口层 DOM／CSS／点击绑定（生成侧），switchView 作为
程序化入口保留；然后走 _wire_123.py 全链（内含 109→122→123 与 13 份重打包），
最后回读 13 份数一遍，确认页签一个不剩、默认仍落实验台页。"""
import os,sys,subprocess
B=ROOT
def rd(p):
    with open(os.path.join(B,p),'r',encoding='utf-8',newline='') as f:return f.read()
def wr(p,s):
    with open(os.path.join(B,p),'w',encoding='utf-8',newline='') as f:f.write(s.replace('\r\n','\n'))
SRC='力学实验台-分层源码.html'
OLD="""  <div class="tabs">
    <button class="tab on" data-view="lab">力学实验台</button>
    <button class="tab" data-view="doc">力学与规律</button>
    <button class="tab" data-view="quest">动手闯关</button>
    <!-- 自由搭建是进阶入口，挪到最后：打开先看到「这一课做什么」，
         想自己搭器材的学生随时点进来（不隐藏、不禁用）。 -->
    <button class="tab" data-view="build">自由搭建</button>
  </div>"""
NEW="""  <!-- 第一百二十四节：顶部那排页签（力学实验台／力学与规律／动手闯关／自由搭建）
       统一所有实验都不要了，59 课一视同仁。默认仍直接落「力学实验台」页；
       switchView 作为程序化入口保留（选课进平台、返回首页、深链与判据仍用它），
       学生面前不再有一排要选的按钮。 -->"""
s=rd(SRC)
if OLD in s:
    wr(SRC,s.replace(OLD,NEW,1));print('wire 124 tab DOM')
else:print('skip 124 tab DOM')
s=rd(SRC)
for old,new,label in [
 (".tabs{display:flex;gap:8px;flex-wrap:wrap;margin-left:auto}\n"
  ".tab{border:1px solid var(--line);background:#fff;color:var(--muted);border-radius:999px;padding:7px 16px;font-size:14px;cursor:pointer}\n"
  ".tab.on{background:var(--primary);border-color:var(--primary);color:#fff;font-weight:700}\n",'','124 tab css'),
 ('#buildReadout{grid-template-columns:1fr}.tabs{width:100%;margin-left:0}}',
  '#buildReadout{grid-template-columns:1fr}}','124 tab css mobile'),
 ("""/* ---------- 选课首页：进实验平台之前先选一课 ----------
 * 首页时把四个页签收起来，平台还没「进」；进入后由 JS 去掉 body.home-mode。 */
body.home-mode .tabs{display:none}
body.home-mode #homeBack{display:none}
/* 不用 .tab 类：通用的页签点击绑定会把所有 .tab 都接成「切视图」，
 * 「换主题」是回首页，不是切页签，必须自己绑一次。 */""",
  """/* ---------- 选课首页：进实验平台之前先选一课 ---------- */
body.home-mode #homeBack{display:none}
/* 第一百二十四节：页签按钮统一去掉后没有「通用页签点击绑定」了；
 * 「换主题」是回首页，本来就要自己绑一次。 */""",'124 tab home css'),
 ("""/* ===================== 初始化 ===================== */
document.querySelectorAll('.tab').forEach(b=>b.onclick=()=>switchView(b.dataset.view));
/* 第一百二十三节：「自己搭一套」按钮统一去掉，切到搭装置页只留页签入口。
 * 只切显示，不重置任何实验数据（switchView 里已按「切页不算重做」接回）。 */""",
  """/* ===================== 初始化 ===================== */
/* 第一百二十四节：页签按钮统一去掉，绑定也一起撤。切视图仍由 switchView 统一负责：
 * enterPlatform 选完课进实验台页、goHome 回选课首页、深链与自动化判据调同一个函数，
 * 不再有第二套「点按钮切页」。只切显示，不重置任何实验数据
 * （switchView 里已按「切页不算重做」接回）。 */""",'124 tab binding')]:
    if old in s:s=s.replace(old,new,1);print('wire',label)
    else:print('skip',label)
wr(SRC,s)

# ── 另外三套正式实验台课件：同一类顶部页签，统一优化不留例外 ──
# 它们不在 13 份打包链里，是独立 HTML；switchView 仍是各自的程序化入口。
import re
OTHER=['声学实验台.html','光学实验台.html','串并联电路-实验台.html']
MARK='<!-- 第一百二十四节：顶部页签统一去掉 -->'
TABS_BLOCK=re.compile(r'[ \t]*<(?:div|nav) class="tabs">[\s\S]*?</(?:div|nav)>\n')
for n in OTHER:
    s=rd(n);ch=0
    m=TABS_BLOCK.search(s)
    if m:
        s=s[:m.start()]+'  '+MARK+'\n'+s[m.end():];ch+=1
    # CSS：只删页签专用规则，不动其它样式
    for pat in [r'^\.tabs\{[^\n]*\}\n',r'^\.tab\{[^\n]*\}\n',r'^\.tab\.on\{[^\n]*\}\n']:
        s2=re.sub(pat,'',s,flags=re.M)
        if s2!=s:ch+=1;s=s2
    # media 行里夹着的 .tabs / .tab 规则
    for frag in ['.tabs{width:100%;margin-left:0}','.tab{padding:6px 11px;font-size:13px}']:
        if frag in s:s=s.replace(frag,'',1);ch+=1
    old="document.querySelectorAll('.tab').forEach(b=>b.onclick=()=>switchView(b.dataset.view));"
    if old in s:
        s=s.replace(old,'/* 第一百二十四节：页签按钮统一去掉，绑定一起撤；切视图仍走 switchView。 */',1);ch+=1
    if ch:wr(n,s)
    print(('wire' if ch else 'skip'),'124 other',n,ch)

# ── 目录页窄屏返回条：页签去掉后课件顶栏变矮，临界相交 8 px²，返回条加高 4px ──
TOC='初中物理实验室.html';t=rd(TOC)
old="@media(max-width:600px){body.full-exp #expFrame{inset:44px 0 0 0;height:calc(100vh - 44px)}"
new="@media(max-width:600px){body.full-exp #expFrame{inset:48px 0 0 0;height:calc(100vh - 48px)}"
if old in t:
    t=t.replace(old,new,1)
    t=t.replace("left:0;right:0;top:0;height:44px;","left:0;right:0;top:0;height:48px;",1)
    wr(TOC,t);print('wire 124 toc back bar')
else:print('skip 124 toc back bar')

subprocess.check_call([sys.executable,os.path.join(SD,'_wire_123.py')],cwd=ROOT)

# 回读核对：源与 13 份交付逐份数一遍
src=rd(SRC)
assert '<div class="tabs">' not in src and '<button class="tab' not in src
assert 'document.querySelectorAll(\'.tab\').forEach(b=>b.onclick' not in src
assert 'function switchView(v){' in src and "switchView('lab')" in src
assert '.tabs{' not in src and '.tab{' not in src and '.tab.on{' not in src
assert '第一百二十四节' in src
DELIVERIES=['力学实验台.html','力学-力与测量.html','力学-运动与力.html','力学-压强.html',
  '力学-浮力.html','力学-简单机械.html','物理-物态变化.html','物理-内能.html',
  '物理-长度与时间.html','物理-质量与密度.html','物理-热机.html','物理-电与磁.html',
  '物理-电磁波与通信.html']
for n in DELIVERIES:
    t=rd(n)
    assert '<div class="tabs">' not in t and '<button class="tab' not in t,'交付未同步: '+n
    assert '第一百二十四节' in t,'交付缺 124 注释: '+n
    assert 'function switchView(' in t,'交付丢了 switchView: '+n
for n in OTHER:
    t=rd(n)
    assert '<button class="tab' not in t and 'class="tabs"' not in t,'独立课件未同步: '+n
    assert 'function switchView(' in t and '第一百二十四节' in t,'独立课件丢了入口/注释: '+n
assert 'inset:48px 0 0 0' in rd(TOC),'目录页窄屏返回条未同步'
assert '\r\n' not in src,'分层源码被写成 CRLF'
print('OK 第一百二十四节生成侧：16 份实验台课件顶部页签统一去掉／CSS 与点击绑定一起撤／switchView 保留')
