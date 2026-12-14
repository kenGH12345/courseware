# LAYOUT-SHIM: SD=scripts, ROOT=project root
import os as _os
SD=_os.path.dirname(_os.path.abspath(__file__))
ROOT=_os.path.dirname(SD)
# -*- coding: utf-8 -*-
"""判据侧：把「25 实验 / 34 器材 / 压强 6 实验 13 器材」的旧数量断言
同步成「24 实验 / 33 器材 / 压强 5 实验 12 器材」。逐条断言 old 唯一。跑完即删。"""
import io

JOBS = {
'_test_mechanics.cjs': [
  ('// 力学实验台专项：共用内核、25 个实验物理', '// 力学实验台专项：共用内核、24 个实验物理'),
  ("ok('25 个物理实验', expCount === 25", "ok('24 个物理实验', expCount === 24"),
  ("ok('25 个任务', await page.locator('.quest').count() === 25)", "ok('24 个任务', await page.locator('.quest').count() === 24)"),
  ("ok('每关有猜想题（含 g15–g25）', await page.locator('.guess-box').count() === 25)", "ok('每关有猜想题（含 g15–g24）', await page.locator('.guess-box').count() === 24)"),
],
'_test_mechanics_home.cjs': [
  ('// 总复习版因此是 34 种、25 个实验；机械主题 6 个实验、14 种器材。', '// 总复习版因此是 33 种、24 个实验；机械主题 6 个实验、14 种器材。'),
  ('pressure: [6, 13]', 'pressure: [5, 12]'),
  ("ok('选「全部实验」恢复 25 个实验 / 34 种器材 / 全部讲解与闯关'", "ok('选「全部实验」恢复 24 个实验 / 33 种器材 / 全部讲解与闯关'"),
  ('HAll.exps === 25 && HAll.elems === 34 && HAll.doc === 25 && HAll.quests === 25', 'HAll.exps === 24 && HAll.elems === 33 && HAll.doc === 24 && HAll.quests === 24'),
  ('// 加进来后全量版是 25 个实验。', '// 加进来后全量版是 24 个实验。'),
  ('!HResume.home && HResume.lab && HResume.exps === 25', '!HResume.home && HResume.lab && HResume.exps === 24'),
],
'_test_mechanics_topics.cjs': [
  ("{ topic:'pressure', file:'力学-压强.html',      name:'压强',     exps:6, elems:13, matter:false }", "{ topic:'pressure', file:'力学-压强.html',      name:'压强',     exps:5, elems:12, matter:false }"),
  ("ok('总复习版默认 25 个实验（含大气压测量＋连通器虹吸覆杯＋斜面效率＋7.3/8.1＋9.2 三杯开孔）', full.info.exps.length === 25", "ok('总复习版默认 24 个实验（含大气压测量＋连通器虹吸覆杯＋斜面效率＋7.3/8.1＋9.2 单杯开孔）', full.info.exps.length === 24"),
  ("ok('总复习版默认 34 种器材（含托里拆利／连通器虹吸覆杯／斜面效率／重力／惯性与牛顿第一定律／三杯开孔装置）', full.info.elems.length === 34", "ok('总复习版默认 33 种器材（含托里拆利／连通器虹吸覆杯／斜面效率／重力／惯性与牛顿第一定律／单杯开孔装置）', full.info.elems.length === 33"),
  ("ok('点「全部」恢复 25 个实验与 34 种器材'", "ok('点「全部」恢复 24 个实验与 33 种器材'"),
  ('back.exps.length === 25 && back.elems.length === 34', 'back.exps.length === 24 && back.elems.length === 33'),
],
'_test_physics_balance_friction.cjs': [
  ("ok('2.1 元件注册表共 34 种，含新装置 balanceRig', types.length === 34", "ok('2.1 元件注册表共 33 种，含新装置 balanceRig', types.length === 33"),
  ("ok('3.1 总复习版 25 个实验 / 34 种器材，默认仍进实验台页'", "ok('3.1 总复习版 24 个实验 / 33 种器材，默认仍进实验台页'"),
  ('s0.expKeys.length === 25 && s0.elems === 34', 's0.expKeys.length === 24 && s0.elems === 33'),
],
'_test_physics_incline_eff.cjs': [
  ("ok('5.3 总复习版 25 个实验、机械主题文件 6 个实验，旧实验顺序没变'", "ok('5.3 总复习版 24 个实验、机械主题文件 6 个实验，旧实验顺序没变'"),
  ("document.querySelectorAll('[data-exp]').length === 25", "document.querySelectorAll('[data-exp]').length === 24"),
],
'_test_physics_energy.cjs': [
  ("ok('2.1 实验台页 25 个实验、两个机械能实验都在', (await p.locator('.exp-tab').count()) === 25", "ok('2.1 实验台页 24 个实验、两个机械能实验都在', (await p.locator('.exp-tab').count()) === 24"),
],
'_test_physics_element_props.cjs': [
  ('① 旧题——34 种器材', '① 旧题——33 种器材'),
  ('限高滚动 + 34 种都能拖出来', '限高滚动 + 33 种都能拖出来'),
  ('grid.cells===34', 'grid.cells===33'),
  ("ok('1.2 1000px 高窗口里 34 种器材逐件都能拖进画布", "ok('1.2 1000px 高窗口里 33 种器材逐件都能拖进画布"),
  ('types.length===34&&bad.length===0', 'types.length===33&&bad.length===0'),
],
'_test_physics_pressure_ext.cjs': [
  ('Object.keys(EL.TYPES).length === 34', 'Object.keys(EL.TYPES).length === 33'),
  ("ok('2.1 全量版 25 个实验、两个新实验都在，压强主题 6 个'", "ok('2.1 全量版 24 个实验、两个新实验都在，压强主题 5 个'"),
  ("(await p.locator('.exp-tab').count()) === 25", "(await p.locator('.exp-tab').count()) === 24"),
  ("ok('2.25 压强主题单文件 6 个实验 / 13 种器材，两个新页都能打开'", "ok('2.25 压强主题单文件 5 个实验 / 12 种器材，两个新页都能打开'"),
  ("(await tp.locator('.exp-tab').count()) === 6", "(await tp.locator('.exp-tab').count()) === 5"),
  ("(await tp.locator('#buildPalette .pcell').count()) === 13", "(await tp.locator('#buildPalette .pcell').count()) === 12"),
],
'_test_physics_two_new.cjs': [
  ('Object.keys(EL.TYPES).length === 34', 'Object.keys(EL.TYPES).length === 33'),
  ("ok('3.1 总复习版：25 个实验 / 34 种元件；默认仍进实验台页、自由搭建挪到最后一个页签'", "ok('3.1 总复习版：24 个实验 / 33 种元件；默认仍进实验台页、自由搭建挪到最后一个页签'"),
  ('totals.exps === 25 && totals.elems === 34', 'totals.exps === 24 && totals.elems === 33'),
],
'_test_physics_inquiry_p0.cjs': [
  ('/* 25 个实验按钮在 1280 宽下比 24 个多占一行余量，画布起点实测从 <400 变 402：', '/* 24 个实验按钮在 1280 宽下比 25 个少占一行余量，画布起点回到 400 以内：'),
],
'_test_mechanics_lab_drag.cjs': [
  ('/* 25 个实验按钮在 390px 窄屏', '/* 24 个实验按钮在 390px 窄屏'),
],
'_test_physics_new_chapters.cjs': [
  ("ok('1.2 总复习版 25 个实验 / 25 关 / 34 种器材 / 7 个两级主题按钮'", "ok('1.2 总复习版 24 个实验 / 24 关 / 33 种器材 / 7 个两级主题按钮'"),
  ('base.exps === 25 && base.quests === 25 && base.types === 34', 'base.exps === 24 && base.quests === 24 && base.types === 33'),
  ("ok('1.6 压强主题补上 9.2 三杯开孔后是 6 个实验 / 13 种器材'", "ok('1.6 压强主题换成 9.2 单杯开孔后是 5 个实验 / 12 种器材'"),
  ('pressureFile.exps === 6 && pressureFile.elems === 13', 'pressureFile.exps === 5 && pressureFile.elems === 12'),
],
}

total = 0
for fname, reps in JOBS.items():
    with io.open(fname, 'r', encoding='utf-8') as f:
        s = f.read()
    for old, new in reps:
        cnt = s.count(old)
        if cnt != 1:
            print('FAIL %s count=%d :: %s' % (fname, cnt, old[:110]))
            raise SystemExit(1)
        s = s.replace(old, new, 1)
        total += 1
    with io.open(fname, 'w', encoding='utf-8') as f:
        f.write(s)
    print('OK', fname, len(reps))
print('total replacements:', total)
