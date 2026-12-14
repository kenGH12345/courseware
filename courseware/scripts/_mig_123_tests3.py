# LAYOUT-SHIM: SD=scripts, ROOT=project root
import os as _os
SD=_os.path.dirname(_os.path.abspath(__file__))
ROOT=_os.path.dirname(SD)
# -*- coding: utf-8 -*-
"""第一百二十三节判据侧等价迁移第三波（一次性、幂等）：
撤掉「教材做到哪一步」下拉、通断下拉、挪走两个流程按钮之后，旧判据还在
① 数旧控件数目；② 读已经不存在的 select；③ 直接在实验台页找按钮。
这一波把尺子改成等价的新口径：撤掉的下拉改读同一份 state.p，控件数按
_diag_123_counts.cjs 实测真值，并补「画面内步骤条／画面开关」判据把强度补回来。
真值来源：node _diag_123_counts.cjs（本课实测，不是猜的）。
不做的事：不改生成侧、不删物理判据、不把断言改成恒真。"""
import io,os
B=ROOT
def rd(n):return io.open(os.path.join(B,n),encoding='utf-8',newline='').read()
def wr(n,s):io.open(os.path.join(B,n),'w',encoding='utf-8',newline='').write(s.replace('\r\n','\n'))
def once(s,old,new,label,n=''):
    c=s.count(old)
    assert c==1,(n,label,'锚点数量',c,old[:100])
    return s.replace(old,new,1)
def note(s):
    if '第一百二十三节等价迁移：撤下拉' not in s:
        s=s.replace('/* ','/* 第一百二十三节等价迁移：撤下拉／按钮归位后，判据读同一份 state.p 与画面锚点。\n * ',1)
    return s

# ── 1. 三份快照：power 下拉已搬进画面，改读同一份 state.p.power，并补画面开关文字 ──
SNAP_OLD="""      selects:Object.fromEntries([...document.querySelectorAll('#controls select[data-key]')]
        .map(n=>[n.dataset.key,n.value])),"""
SNAP_115="""      selects:Object.fromEntries([...document.querySelectorAll('#controls select[data-key]')]
        .map(x=>[x.dataset.key,x.value])),"""
SNAP_NEW="""      selects:Object.assign(Object.fromEntries([...document.querySelectorAll('#controls select[data-key]')]
        .map(n=>[n.dataset.key,n.value])),
        /* 123 节：通断下拉搬进画面，值仍写同一份 state.p；画面开关文字一起验同源。 */
        {power:state.p.power,sw:(q('#board [data-em97-switch-hit]')?.textContent||'').replace(/\\s+/g,' ').trim()}),"""
SNAP_NEW_X=SNAP_NEW.replace('.map(n=>[n.dataset.key,n.value])),\n        /* 123','.map(x=>[x.dataset.key,x.value])),\n        /* 123')
for n,old,new in [('_test_physics_ch20_em115.cjs',SNAP_115,SNAP_NEW_X),
                  ('_test_physics_ch20_em117.cjs',SNAP_OLD,SNAP_NEW),
                  ('_test_physics_ch20_em118.cjs',SNAP_OLD,SNAP_NEW)]:
    s=rd(n)
    if 'power:state.p.power' not in s:
        s=note(once(s,old,new,'selects 快照',n));wr(n,s);print('snap',n)
    else:print('skip snap',n)

# 三条关键断据顺带验「画面开关文字与 state.p 同源」，不只验参数（强度不降）
for n,old,new in [
 ('_test_physics_ch20_em115.cjs',
  "&&off.selects.power==='off'&&off.compassAngle===90",
  "&&off.selects.power==='off'&&/开关断开/.test(off.selects.sw)&&off.compassAngle===90"),
 ('_test_physics_ch20_em117.cjs',
  "&&s.selects.power==='off'&&s.selects.direction==='south'",
  "&&s.selects.power==='off'&&/开关断开/.test(s.selects.sw)&&s.selects.direction==='south'")]:
    s=rd(n)
    if old in s:wr(n,once(s,old,new,'画面开关同源',n));print('sw assert',n)

# ── 2. 控件数：按实测真值改口径，并补画面内步骤条／画面开关判据 ──
# 统一给 intact / t0 / r 快照补 boardSteps（画面内教材步骤条数量）
BS="    boardSteps:document.querySelectorAll('#board [data-e85-step],[data-lr-step]').length,\n"
def add_board_steps(n,anchor):
    s=rd(n)
    if 'boardSteps:document.querySelectorAll' in s:return
    s=once(s,anchor,anchor.replace('\n','\n')+BS,'boardSteps',n)
    wr(n,s);print('boardSteps',n)
for n in ['_test_physics_buoyancy_three.cjs','_test_physics_info_transmission.cjs',
          '_test_physics_ch21_auto.cjs','_test_physics_ch21_chain.cjs',
          '_test_physics_ch21_diff.cjs','_test_physics_ch21_steps.cjs',
          '_test_physics_ch21_switch.cjs']:
    s=rd(n)
    a="    ctl:document.querySelectorAll('#controls [data-key]').length,\n"
    if s.count(a)>=1:
        s=s.replace(a,a+"    boardSteps:document.querySelectorAll('#board [data-e85-step],[data-lr-step]').length,\n")
        wr(n,s);print('boardSteps',n,s.count(a))

REPS={
 '_test_physics_buoyancy_three.cjs':[
   ("t0.ctl===3&&t0.ro===3","t0.ctl===2&&t0.boardSteps===4&&t0.ro===3"),
   ("r.ctl>=3&&r.ro===3&&!r.nan","r.ctl>=2&&r.boardSteps>=4&&r.ro===3&&!r.nan")],
 '_test_physics_info_transmission.cjs':[
   ("t0.ctl===2&&t0.ro===3","t0.ctl===0&&t0.boardSteps===5&&t0.ro===3"),
   ("r.ctl>=2&&r.ro===3&&!r.nan","r.ctl>=0&&r.boardSteps>=4&&r.ro===3&&!r.nan")],
 '_test_physics_ch21_auto.cjs':[
   ("intact.ctl===2&&intact.ro===3","intact.ctl===0&&intact.boardSteps===5&&intact.ro===3")],
 '_test_physics_ch21_switch.cjs':[
   ("intact.ctl===2&&intact.ro===3","intact.ctl===0&&intact.boardSteps===5&&intact.ro===3")],
 '_test_physics_ch21_steps.cjs':[
   ("intact.ctl===2&&intact.ro===3","intact.ctl===0&&intact.boardSteps===5&&intact.ro===3")],
 '_test_physics_ch21_diff.cjs':[
   ("intact.ctl===2&&intact.ro===3","intact.ctl===0&&intact.boardSteps===5&&intact.ro===3")],
 '_test_physics_ch21_chain.cjs':[
   ("intact.ctl===3&&intact.ro===3","intact.ctl===2&&intact.boardSteps===4&&intact.ro===3")],
 '_test_physics_ch20_em113.cjs':[
   ("s.controls.length===7&&s.crank===0","s.controls.length===5&&s.crank===0"),
   ("'3.1 进课是静止零位：7 个控件","'3.1 进课是静止零位：5 个控件（步骤条与开关在画面里）")],
 '_test_physics_ch20_em116.cjs':[
   ("&&a0.ctl.join(',')==='start,power,marks'&&a0.bar.disp!=='none'",
    "&&a0.ctl.join(',')==='start,marks'&&await p.evaluate(()=>document.querySelectorAll('#board [data-em97-switch-hit]').length===1)&&a0.bar.disp!=='none'")],
 '_test_physics_ch20_em122.cjs':[
   ("    def.controls.length===8&&!def.controls.includes('power')\n    &&def.controls.join(',')==='step,scene,marks,mode,nudge,current,field,level');",
    "    def.controls.length===7&&!def.controls.includes('power')\n    &&def.controls.join(',')==='scene,marks,mode,nudge,current,field,level'\n    &&await p.evaluate(()=>document.querySelectorAll('#board [data-e85-step]').length===4\n      &&document.querySelectorAll('#board [data-em97-switch-hit]').length===1));"),
   ("'3.2 开关只在下方控件区之外：8 个教材下拉一个不少，且没有电源/开关下拉'",
    "'3.2 开关与教材步骤条都在画面里：7 个教材下拉一个不少，没有电源/开关/步骤下拉'")],
 '_test_physics_five_measure.cjs':[
   ("&& (await page.locator('#controls [data-key]').count()) >= 6);",
    "&& (await page.locator('#controls [data-key]').count()) >= 3\n    && (await page.locator('#board [data-e85-step]').count()) >= 5);"),
   ("&& await page.locator('#controls select,#controls input').count() === 5);",
    "&& await page.locator('#controls select,#controls input').count() === 4\n    && await page.locator('#board [data-e85-step]').count() === 7);"),
   ("&& await page.locator('#controls select,#controls input').count() === 7\n    && await page.locator('#labRec').isVisible()",
    "&& await page.locator('#controls select,#controls input').count() === 7\n    && await (async()=>{await page.click('#stepTab2');await page.waitForTimeout(120);\n      return page.locator('#labRec').isVisible()})()")],
 '_test_physics_length_time.cjs':[
   ("await page.locator('#controls select,#controls input').count() === 8","await page.locator('#controls select,#controls input').count() === 7"),
   ("await m.locator('#controls select,#controls input').count() === 8","await m.locator('#controls select,#controls input').count() === 7"),
   ("'5.1 八个控件","'5.1 七个控件（教材步骤条在画面里）"),
   ("'7.1 按课时单文件深链：只 1 个实验页签、8 控件","'7.1 按课时单文件深链：只 1 个实验页签、7 控件")],
 '_test_physics_heat_engine_two.cjs':[
   ("&&g.ctl.join(',')==='water,heat,step'&&/装水/","&&g.ctl.join(',')==='water,heat'&&g.steps.length===4&&/装水/"),
   ("&&g.ctl.join(',')==='model,rpm,step'&&/吸气冲程/","&&g.ctl.join(',')==='model,rpm'&&g.steps.length===4&&/吸气冲程/")],
}
for n,reps in REPS.items():
    s=rd(n);ch=0
    for old,new in reps:
        if old in s:s=s.replace(old,new,1);ch+=1
    if ch:s=note(s);wr(n,s)
    print('ctl',n,ch)

# ── 3. 按钮位置：切到做中学 ②／③ 步卡再判可见与归位 ──
n='_test_physics_five_measure.cjs';s=rd(n)
OLD="""  ok('6.7 五课都有记录按钮与报告按钮，且是实验台页那一对',
    await page.locator('#labRec').isVisible() && await page.locator('#labReport').isVisible());"""
NEW="""  /* 123 节：两颗真按钮搬进做中学 ②③ 步卡，先切 tab 再判可见与挂载位。 */
  await page.click('#stepTab2'); await page.waitForTimeout(120);
  const recBtn=await page.locator('#labRec').isVisible();
  await page.click('#stepTab3'); await page.waitForTimeout(120);
  const repBtn=await page.locator('#labReport').isVisible();
  ok('6.7 五课的记录按钮与报告按钮仍是一对真按钮，分别挂在做中学 ②／③ 步卡',
    recBtn && repBtn
    && await page.evaluate(()=>document.getElementById('labRec')?.closest('[data-step-action]')?.dataset.stepAction==='2'
      &&document.getElementById('labReport')?.closest('[data-step-action]')?.dataset.stepAction==='3'));"""
if OLD in s:wr(n,note(once(s,OLD,NEW,'6.7 按钮归位',n)));print('6.7 migrated')

n='_test_physics_balance_follow.cjs';s=rd(n)
OLD="""    await p.locator('#board [data-e85-step="read"][data-e85-step-on]').click({force:true});
    await p.waitForTimeout(170);
    ok('4.3 390px 手机端：无横向溢出、控件在、步骤条仍能点、游码仍滑到读数位',"""
NEW="""    await p.locator('#board [data-e85-step="read"][data-e85-step-on]').click({force:true});
    await p.waitForTimeout(170);
    /* 123 节：记录按钮在做中学第 ② 步卡，先切 tab 再判可见。 */
    await p.click('#stepTab2'); await p.waitForTimeout(120);
    ok('4.3 390px 手机端：无横向溢出、控件在、步骤条仍能点、游码仍滑到读数位',"""
if OLD in s:wr(n,note(once(s,OLD,NEW,'4.3 tab',n)));print('balance 4.3 migrated')

print('MIG 123 TESTS 3 DONE')
