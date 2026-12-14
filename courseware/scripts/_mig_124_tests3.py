# LAYOUT-SHIM: SD=scripts, ROOT=project root
import os as _os
SD=_os.path.dirname(_os.path.abspath(__file__))
ROOT=_os.path.dirname(SD)
# -*- coding: utf-8 -*-
"""第一百二十四节判据侧等价迁移第三波：旧断言还在数页签／读 .tab.on／判页签顺序。
统一改成「0 个页签按钮 + 默认仍落实验台页（读同一份 .view.on）」，
并把 123 节「只留页签入口」的说法改成「页签入口也统一去掉」。
不改任何物理/教材/做中学判据，也不把断言改成恒真。"""
import io,os
B=ROOT
def rd(n):return io.open(os.path.join(B,n),encoding='utf-8',newline='').read()
def wr(n,s):io.open(os.path.join(B,n),'w',encoding='utf-8',newline='').write(s.replace('\r\n','\n'))
def once(s,old,new,n):
    c=s.count(old);assert c==1,(n,c,old[:90]);return s.replace(old,new,1)

# ── 1. entry 专项：页签顺序/高亮/入口 → 0 页签 + .view.on 同源 ──
n='_test_physics_entry.cjs';s=rd(n)
s=once(s,"""  order: [...document.querySelectorAll('.tabs .tab')].map(x => x.dataset.view),
  active: [...document.querySelectorAll('.tab')].find(x => x.classList.contains('on'))?.dataset.view,
  activeView: [...document.querySelectorAll('.view')].find(x => x.classList.contains('on'))?.id,
  home: document.querySelector('#view-home')?.classList.contains('on'),
  toBuild: !document.querySelector('#labToBuild'),
  toBuildVisible: (() => { const b = document.querySelector('.tabs .tab[data-view="build"]');
    return !!b && b.getBoundingClientRect().width > 0; })(),""",
"""  /* 第一百二十四节：顶部页签统一去掉；当前页仍读同一份 .view.on。 */
  noTabs: document.querySelectorAll('.tab').length === 0 && !document.querySelector('.tabs'),
  active: (document.querySelector('.view.on')?.id || '').replace('view-', ''),
  activeView: [...document.querySelectorAll('.view')].find(x => x.classList.contains('on'))?.id,
  home: document.querySelector('#view-home')?.classList.contains('on'),
  toBuild: !document.querySelector('#labToBuild'),""",n)
s=once(s,"""        labFirst: h.includes('<button class="tab on" data-view="lab">'),
        buildLast: /<button class="tab" data-view="build">自由搭建<\\/button>\\s*<\\/div>/.test(h),
        btn: !h.includes('id="labToBuild"') && h.includes('class="tab" data-view="build"'),""",
"""        noTabs: !h.includes('<button class="tab') && !h.includes('<div class="tabs">'),
        noBuildBtn: !h.includes('id="labToBuild"'),""",n)
s=once(s,"""    ok('1.1 七个交付 HTML 同一份改动：默认 lab 高亮、自由搭建最后一个、「自己搭一套」入口统一去掉、0 外链',
      rows.length === 7 && rows.every(r => r.ext === 0 && r.labFirst && r.buildLast
        && r.btn && r.direct && r.guide), JSON.stringify(rows));""",
"""    ok('1.1 七个交付 HTML 同一份改动：顶部页签统一去掉、「自己搭一套」入口也没有、0 外链',
      rows.length === 7 && rows.every(r => r.ext === 0 && r.noTabs && r.noBuildBtn
        && r.direct && r.guide), JSON.stringify(rows));""",n)
s=s.replace("页签顺序 lab/doc/quest/build、页签入口可见","顶部页签统一去掉，仍默认落实验台页")
s=s.replace("&& s.order.join(',') === 'lab,doc,quest,build' && s.toBuildVisible","&& s.noTabs")
s=s.replace("'2.3 「自己搭一套」只留页签入口，面板右上角的重置实验不折行/不溢出'",
            "'2.3 页签与「自己搭一套」入口都去掉，面板右上角的重置实验不折行/不溢出'")
s=s.replace("'2.1 最后一个页签「自由搭建」仍可点、画布与读数都还在（不隐藏不禁用）'",
            "'2.1 自由搭建页仍可由同一个切页入口打开、画布与读数都还在（不隐藏不禁用）'")
wr(n,s);print('entry migrated')

# ── 2. 各专项的 defaultTab / tabs 顺序 / 页签数量 ──
REPS={
 '_test_physics_balance_friction.cjs':[
   ("      defaultTab: q('.tab.on')?.dataset.view,",
    "      defaultTab: (document.querySelector('.view.on')?.id || '').replace('view-', ''),"),
   ("      tabs: [...document.querySelectorAll('.tab')].map(x => x.dataset.view),",
    "      tabBtns: document.querySelectorAll('.tab').length,"),
   ("  ok('3.2 两个实验都在实验台，自由搭建仍是最后一个页签',\n    s0.expKeys.includes('balance2') && s0.expKeys.includes('friction')\n    && s0.tabs[s0.tabs.length - 1] === 'build', JSON.stringify(s0.tabs));",
    "  ok('3.2 两个实验都在实验台，顶部页签统一去掉',\n    s0.expKeys.includes('balance2') && s0.expKeys.includes('friction')\n    && s0.tabBtns === 0, JSON.stringify(s0.tabBtns));")],
 '_test_physics_two_new.cjs':[
   ("    defaultTab: document.querySelector('.tab.on')?.dataset.view,\n    tabs: [...document.querySelectorAll('.tab')].map(x => x.dataset.view) }));",
    "    defaultTab: (document.querySelector('.view.on')?.id || '').replace('view-', ''),\n    tabBtns: document.querySelectorAll('.tab').length }));"),
   ("  ok('3.1 总复习版：59 个实验 / 68 种元件；默认仍进实验台页、自由搭建挪到最后一个页签',\n    totals.exps === 59 && totals.elems === 68 && totals.defaultTab === 'lab'\n    && totals.tabs[totals.tabs.length - 1] === 'build', JSON.stringify(totals));",
    "  ok('3.1 总复习版：59 个实验 / 68 种元件；默认仍进实验台页、顶部页签统一去掉',\n    totals.exps === 59 && totals.elems === 68 && totals.defaultTab === 'lab'\n    && totals.tabBtns === 0, JSON.stringify(totals));"),
   ("      home: s.includes('class=\"tab on\" data-view=\"lab\"'),",
    "      noTabs: !s.includes('<button class=\"tab'),"),
   ("    built.every(x => x.ext === 0 && x.demo && x.gravity && x.home && x.readout),",
    "    built.every(x => x.ext === 0 && x.demo && x.gravity && x.noTabs && x.readout),")],
 '_test_physics_jet_flow.cjs':[
   ("    defaultTab: document.querySelector('.tab.on') ? document.querySelector('.tab.on').dataset.view : null,",
    "    defaultTab: (document.querySelector('.view.on')?.id || '').replace('view-', ''),")],
 '_test_mechanics_home.cjs':[
   ("  tabs: getComputedStyle(document.querySelector('.tabs')).display,",
    "  tabBtns: document.querySelectorAll('.tab').length,"),
   ("  ok('真人打开总复习版停在选课首页，四个页签收起来（没选不能进）',\n    H0.home && !H0.build && !H0.lab && H0.tabs === 'none', JSON.stringify(H0));",
    "  ok('真人打开总复习版停在选课首页，顶部页签统一去掉（没选不能进）',\n    H0.home && !H0.build && !H0.lab && H0.tabBtns === 0, JSON.stringify(H0));")],
 '_test_physics_circuit_five.cjs':[
   ("  ok('3.1 默认仍是旧实验台页，新增第四个「课本实验」页签，旧三页不变',\n    await p.evaluate(()=>document.querySelector('.view.on').id==='view-lab'\n      &&[...document.querySelectorAll('.tab')].map(x=>x.dataset.view).join(',')==='lab,learn,quest,textbook'));",
    "  ok('3.1 默认仍是旧实验台页，顶部页签统一去掉，课本实验页仍可由切页入口打开',\n    await p.evaluate(()=>document.querySelector('.view.on').id==='view-lab'\n      &&document.querySelectorAll('.tab').length===0\n      &&typeof switchView==='function'));")],
 '_test_mechanics.cjs':[
   ("  ok('4 个页签', await page.locator('.tab').count() === 4);",
    "  ok('顶部页签统一去掉：0 个页签按钮，默认仍在实验台页',\n    await page.locator('.tab').count() === 0\n    && await page.evaluate(() => document.querySelector('.view.on')?.id === 'view-lab'));")],
 '_test_acoustics.cjs':[
   ("  ok('四个页签', await page.locator('.tab').count() === 4);",
    "  ok('顶部页签统一去掉：0 个页签按钮，默认仍在自由搭建页',\n    await page.locator('.tab').count() === 0\n    && await page.evaluate(() => document.querySelector('.view.on')?.id === 'view-build'));")],
}
for n,reps in REPS.items():
    s=rd(n);ch=0
    for old,new in reps:
        if old in s:s=s.replace(old,new,1);ch+=1
        else:print('  MISS',n,old[:60])
    if ch:wr(n,s)
    print('assert',n,ch)
print('MIG 124 TESTS 3 DONE')
