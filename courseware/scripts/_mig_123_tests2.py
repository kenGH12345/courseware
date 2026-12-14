# LAYOUT-SHIM: SD=scripts, ROOT=project root
import os as _os
SD=_os.path.dirname(_os.path.abspath(__file__))
ROOT=_os.path.dirname(SD)
# -*- coding: utf-8 -*-
"""第一百二十三节判据侧等价迁移第二波（一次性、幂等）：
① 记录/报告按钮搬进做中学 ②③ 步卡 → 真人判据先切对应 tab；
② 「自己搭一套」按钮统一去掉 → 入口判据改判页签与归位后的重置按钮；
③ 撤掉 step／通断下拉 → 判据读同一份 state.p 或画面内步骤条高亮，不再读不存在的 select。"""
import os,re,io,glob
B=ROOT
def rd(n):return io.open(os.path.join(B,n),encoding='utf-8',newline='').read()
def wr(n,s):io.open(os.path.join(B,n),'w',encoding='utf-8',newline='').write(s.replace('\r\n','\n'))
def once(s,old,new,n):
    assert s.count(old)==1,(n,'锚点',s.count(old),old[:80])
    return s.replace(old,new,1)

# ── 1. 所有 page.click('#labRec'/'#labReport') 前先切 tab ──
CLICK_FILES=sorted(set(glob.glob(os.path.join(B,'_test_*.cjs'))+glob.glob(os.path.join(B,'_test_*.js'))))
touched=[]
for fn in CLICK_FILES:
    n=os.path.basename(fn);s=rd(n)
    if '#labRec' not in s and '#labReport' not in s:continue
    if '第一百二十三节等价迁移' in s and '#stepTab2' in s:pass
    orig=s
    def rep(m):
        obj,btn=m.group(2),m.group(3)
        tab='#stepTab2' if btn=='#labRec' else '#stepTab3'
        if '.locator(' in m.group(0):
            pre="await %s.locator('%s').click(); "%(obj,tab)
        else:
            pre="await %s.click('%s'); await %s.waitForTimeout(120); "%(obj,tab,obj)
        return pre+m.group(0)
    # await xxx.click('#labRec')  / xxx.locator('#labRec').click()
    s=re.sub(r"(?<![\w.])(await\s+)([A-Za-z_$][\w$]*)\.click\('(#labRec|#labReport)'\)",rep,s)
    s=re.sub(r"(?<![\w.])(await\s+)([A-Za-z_$][\w$.]*)\.locator\('(#labRec|#labReport)'\)\.click\(\)",rep,s)
    if s!=orig:
        if '第一百二十三节等价迁移' not in s:s=s.replace('/* ', '/* 第一百二十三节等价迁移：记录/报告按钮在做中学 ②③ 步卡，真人判据先切 tab。\n * ',1)
        wr(n,s);touched.append(n)
print('tab clicks',len(touched),', '.join(touched))

# ── 2. entry 专项：入口按钮统一去掉，改判页签与面板头重置 ──
n='_test_physics_entry.cjs';s=rd(n)
if 'id="labToBuild"' in s and '!h.includes(\'id="labToBuild"\')' not in s:
    s=s.replace("        btn: h.includes('id=\"labToBuild\"'),",
      "        btn: !h.includes('id=\"labToBuild\"') && h.includes('class=\"tab\" data-view=\"build\"'),",1)
    s=s.replace("  toBuild: !!document.querySelector('#labToBuild'),",
      "  toBuild: !document.querySelector('#labToBuild'),",1)
    s=s.replace("  toBuildVisible: (() => { const b = document.querySelector('#labToBuild');\n    return !!b && b.getBoundingClientRect().width > 0; })(),",
      "  toBuildVisible: (() => { const b = document.querySelector('.tabs .tab[data-view=\"build\"]');\n    return !!b && b.getBoundingClientRect().width > 0; })(),",1)
    s=once(s,"    ok('1.1 七个交付 HTML 同一份改动：默认 lab 高亮、自由搭建最后一个、入口按钮、0 外链',",
      "    ok('1.1 七个交付 HTML 同一份改动：默认 lab 高亮、自由搭建最后一个、「自己搭一套」入口统一去掉、0 外链',",n)
    s=s.replace("ok('1.2 真人 ' + f + ' 默认落实验台页、页签顺序 lab/doc/quest/build、入口按钮可见',",
      "ok('1.2 真人 ' + f + ' 默认落实验台页、页签顺序 lab/doc/quest/build、页签入口可见',",1)
    s=once(s,"      const b = document.querySelector('#labToBuild');\n      const r = b.getBoundingClientRect();",
      "      const b = document.querySelector('#btnReset');\n      const r = b.getBoundingClientRect();",n)
    s=once(s,"    await p.click('#labToBuild'); await p.waitForTimeout(240);",
      "    await p.click('.tab[data-view=\"build\"]'); await p.waitForTimeout(240);",n)
    s=once(s,"    ok('2.3 「自己搭一套 →」按钮真的能切到自由搭建页，且按钮本身不折行/不溢出',\n      s3.active === 'build' && btnGeo.h <= 40 && btnGeo.w >= 90 && btnGeo.lines === 1,",
      "    ok('2.3 「自己搭一套」只留页签入口，面板右上角的重置实验不折行/不溢出',\n      s3.active === 'build' && btnGeo.h <= 40 && btnGeo.w >= 40 && btnGeo.lines === 1,",n)
    wr(n,s);print('entry migrated')

# toc_click 专项：iframe 里四颗按钮改成三颗（去「自己搭一套」）+ 页签
n='_test_physics_toc_click.cjs';s=rd(n)
if "fbB.locator('#labToBuild').click()" in s:
    s=once(s,"  await fbB.locator('#labToBuild').click(); await pB.waitForTimeout(180);",
      "  await fbB.locator('.tab[data-view=\"build\"]').click(); await pB.waitForTimeout(180);",n)
    s=s.replace("ok('9.2 四颗按钮真点都有反应，且点「重置实验」不再误收起全屏（旧版点到的是返回键）'",
      "ok('9.2 归位后的三颗入口真点都有反应，且点「重置实验」不再误收起全屏（旧版点到的是返回键）'",1)
    wr(n,s);print('toc_click migrated')

# ── 3. 读 #controls select[data-key="step"] 的判据改读同一份 state.p.step ──
READS={
 '_test_physics_balance_follow.cjs':[
   ("    control:q('#controls select[data-key=\"step\"]')?q('#controls select[data-key=\"step\"]').value:'',",
    "    control:typeof state!=='undefined'?state.p.step:'',")],
 '_test_physics_heat_engine_two.cjs':[
   ("    &&await p.evaluate(()=>document.querySelector('#controls select[data-key=\"step\"]').value==='power'));",
    "    &&await p.evaluate(()=>state.p.step==='power'));")],
 '_test_physics_ch21_diff.cjs':[
   ("      stepSel:document.querySelector('#controls select[data-key=\"step\"]')?.value,",
    "      stepSel:state.p.step,"),
   ("      contact:document.querySelector('#controls select[data-key=\"contact\"]')?.value,",
    "      contact:state.p.contact,")],
 '_test_physics_ch21_steps.cjs':[
   ("    return {step:g?.dataset.i100Step,sel:document.querySelector('#controls select[data-key=\"step\"]')?.value,\n      contact:document.querySelector('#controls select[data-key=\"contact\"]')?.value,",
    "    return {step:g?.dataset.i100Step,sel:state.p.step,\n      contact:state.p.contact,")],
 '_test_physics_density_cube.cjs':[
   ("    ctl:!!document.querySelector('#controls select[data-key=\"step\"]'),",
    "    ctl:!!document.querySelector('#controls [data-key]'),")],
 '_test_physics_pulley_two.cjs':[
   ("    ctl:!!document.querySelector('#controls select[data-key=\"step\"]'),",
    "    ctl:!!document.querySelector('#controls [data-key]'),")],
 '_test_physics_five_measure.cjs':[
   ("    && (await page.locator('#controls select[data-key=\"step\"] option').count()) === 4);",
    "    && (await page.locator('#controls [data-key]').count()) >= 6);")],
}
for n,reps in READS.items():
    s=rd(n);ch=0
    for old,new in reps:
        if old in s:s=s.replace(old,new,1);ch+=1
    if ch:wr(n,s);print('reads',n,ch)

print('MIG 123 TESTS 2 DONE')
