# LAYOUT-SHIM: SD=scripts, ROOT=project root
import os as _os
SD=_os.path.dirname(_os.path.abspath(__file__))
ROOT=_os.path.dirname(SD)
# -*- coding: utf-8 -*-
"""第九十四节旧判据语义等价迁移：73→78 已做、52→47 待补、电路分组 10→15。
只改数量与新增第五个页签后的定位方式，不放宽任何比较符、不删断言、不改历史证据文字。"""
import io, os, glob
D=ROOT
files=sorted(glob.glob(os.path.join(D,'_test_*.cjs'))+glob.glob(os.path.join(D,'_test_*.js')))
PAIRS=[
 ('73 个实验','78 个实验'),
 ('73 个已做实验','78 个已做实验'),
 ("includes('73')","includes('78')"),
 ('tocInfo.count === 73','tocInfo.count === 78'),
 ('tocState.n === 73','tocState.n === 78'),
 ('tocState.stats.includes(\'73\')','tocState.stats.includes(\'78\')'),
 ('map.length === 73','map.length === 78'),
 ('/课本演示还没做\\s*52\\s*条/','/课本演示还没做\\s*47\\s*条/'),
 ('/52 条/.test(t.stats)','/47 条/.test(t.stats)'),
 ('/还没做 52 条/','/还没做 47 条/'),
 ('待补 52 条','待补 47 条'),
 ('待补演示 52 条','待补演示 47 条'),
 ('groups.cir.length === 10','groups.cir.length === 15'),
 ("['cir', '电路 10']","['cir', '电路 15']"),
 ('1.2-cir','1.2-cir'),
]
changed=[]
for fp in files:
    s=io.open(fp,encoding='utf-8').read();o=s
    for a,b in PAIRS:
        if a!=b:s=s.replace(a,b)
    if s!=o:
        io.open(fp,'w',encoding='utf-8').write(s)
        changed.append(os.path.basename(fp)+' ('+str(len(o))+'->'+str(len(s))+')')
print('changed files:',len(changed))
for c in changed:print(' ',c)

# deeplink：五课深链落在课本实验页，probe 与 good 按新真值判定
f=os.path.join(D,'_test_physics_deeplink.cjs');s=io.open(f,encoding='utf-8').read()
if 'tbKey:' not in s:
    a="""        loadBtn: !!document.querySelector('#q-q7 [data-load]'),
        guessBox: !!document.querySelector('#q-q7 .guess-box')"""
    b="""        loadBtn: !!document.querySelector('#q-q7 [data-load]'),
        guessBox: !!document.querySelector('#q-q7 .guess-box'),
        tbKey: (document.querySelector('[data-tb94-exp].on') || {}).dataset?.tb94Exp || '',
        tbCards: document.querySelectorAll('[data-tb94-exp]').length"""
    assert s.count(a)==1;s=s.replace(a,b,1)
    a2="""  const good = (r, x) => x.group === 'cir'
    ? r.views.includes('view-quest') && r.back && r.questId === 'q-q' + x.deep.slice(1)
    : r.views.includes('view-lab') && r.back && r.tabKey === x.deep && r.targetKeys.includes(x.deep);"""
    b2="""  /* 第九十四节：电路课件里 c1–c10 仍落在闯关页，五个课本实验键落在新增的课本实验页。
   * 比较符不放宽：两条路都要求「那一课被选中 + 回目录横条在」，新路另验单课模式只留一课。 */
  const TB94_KEYS = ['chargeInteraction','chargeInMetal','ledDirection','seriesCurrent','parallelCurrent'];
  const good = (r, x) => TB94_KEYS.includes(x.deep)
    ? r.views.includes('view-textbook') && r.back && r.tbKey === x.deep && r.tbCards === 1
    : x.group === 'cir'
      ? r.views.includes('view-quest') && r.back && r.questId === 'q-q' + x.deep.slice(1)
      : r.views.includes('view-lab') && r.back && r.tabKey === x.deep && r.targetKeys.includes(x.deep);"""
    assert s.count(a2)==1;s=s.replace(a2,b2,1)
    io.open(f,'w',encoding='utf-8').write(s)
    print('deeplink probe/good 已按新真值等价迁移')

# step_tabs 8.2：电路课件现在声明 steps，但只给课本实验页
f=os.path.join(D,'_test_physics_step_tabs.cjs');s=io.open(f,encoding='utf-8').read()
if '8.2 没声明 steps 的电路单文件' in s:
    a="""  ok('8.2 没声明 steps 的电路单文件：没有 tab / 三步栏，闯关页照旧，无报错', await c.evaluate(() =>
    !document.querySelector('#inquirySteps') && !document.querySelector('[data-step-tab]')
    && document.querySelectorAll('#quests .quest').length > 0) && ce.length === 0, ce.join(';'));"""
    b="""  /* 第九十四节起电路课件声明 steps 容器，但只在新增的「课本实验」页用：
   * 旧实验台／闯关页行为不变，三步栏挂在隐藏的 view-textbook 里，默认首页仍看不到。 */
  ok('8.2 电路单文件：三步栏只挂在课本实验页，闯关页照旧，无报错', await c.evaluate(() =>
    document.querySelector('#view-textbook #inquirySteps')
    && document.querySelectorAll('#inquirySteps [data-step-tab]').length === 3
    && !document.querySelector('.view.on #inquirySteps')
    && document.querySelectorAll('#quests .quest').length > 0) && ce.length === 0, ce.join(';'));"""
    assert s.count(a)==1;s=s.replace(a,b,1)
    io.open(f,'w',encoding='utf-8').write(s)
    print('step_tabs 8.2 已按新真值等价迁移')

# inquiry_p0 9.6
f=os.path.join(D,'_test_physics_inquiry_p0.cjs');s=io.open(f,encoding='utf-8').read()
if "9.6 电路课件没声明 steps 容器" in s:
    a="""  ok('9.6 电路课件没声明 steps 容器：旧行为不变，闯关页照常渲染',
    (await c.locator('#inquirySteps').count()) === 0 && (await c.locator('#quests .quest').count()) > 0);"""
    b="""  /* 第九十四节：电路课件新增课本实验页并声明 steps；旧实验台页行为不变。 */
  ok('9.6 电路课件三步栏只给课本实验页：旧行为不变，闯关页照常渲染',
    (await c.locator('#view-textbook #inquirySteps').count()) === 1
    && (await c.locator('#inquirySteps [data-step-tab]').count()) === 3
    && (await c.locator('#quests .quest').count()) > 0);"""
    assert s.count(a)==1;s=s.replace(a,b,1)
    io.open(f,'w',encoding='utf-8').write(s)
    print('inquiry_p0 9.6 已按新真值等价迁移')
