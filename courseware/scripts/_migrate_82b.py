# LAYOUT-SHIM: SD=scripts, ROOT=project root
import os as _os
SD=_os.path.dirname(_os.path.abspath(__file__))
ROOT=_os.path.dirname(SD)
# -*- coding: utf-8 -*-
"""第八十二节补漏：15 套旧判据里漏迁的「裸数字表达式」数量语义等价迁移。
只把期望值改成新增两课／两套装置后的真实值，不放宽任何断言、不改无关数字。"""
import io, os

D =ROOT
# (文件, 改前, 改后, 期望出现次数)
R = [
 ('_test_mechanics.cjs', "ok('30 个物理实验', expCount === 30,", "ok('32 个物理实验', expCount === 32,", 1),
 ('_test_mechanics.cjs', "ok('30 个任务', await page.locator('.quest').count() === 30);", "ok('32 个任务', await page.locator('.quest').count() === 32);", 1),
 ('_test_mechanics.cjs', "ok('每关有猜想题（含 g15–g24、g28–g33）', await page.locator('.guess-box').count() === 30);",
  "ok('每关有猜想题（含 g15–g24、g28–g35）', await page.locator('.guess-box').count() === 32);", 1),

 ('_test_mechanics_home.cjs', "[['buoyancy', 1], ['machine', 6], ['all', 30]]", "[['buoyancy', 1], ['machine', 6], ['all', 32]]", 1),
 ('_test_mechanics_home.cjs', "H0.chapters.length === 8", "H0.chapters.length === 9", 1),
 ('_test_mechanics_home.cjs', "H0.bridges === 8", "H0.bridges === 9", 1),
 ('_test_mechanics_home.cjs', "HAll.exps === 30 && HAll.elems === 37 && HAll.doc === 30 && HAll.quests === 30",
  "HAll.exps === 32 && HAll.elems === 39 && HAll.doc === 32 && HAll.quests === 32", 1),
 ('_test_mechanics_home.cjs', "HResume.exps === 30", "HResume.exps === 32", 1),
 ('_test_mechanics_home.cjs', "m.home && m.cards === 8 && m.sw <= m.cw + 1", "m.home && m.cards === 9 && m.sw <= m.cw + 1", 1),
 ('_test_mechanics_home.cjs', "总复习版因此是 37 种、32 个实验", "总复习版因此是 39 种、32 个实验", 1),

 ('_test_mechanics_topics.cjs', "两级标签：第一行 9 个主题按钮（全部 + 7 主题）", "两级标签：第一行 9 个主题按钮（全部 + 8 主题）", 1),
 ('_test_mechanics_topics.cjs', "full.info.topicTabs.length === 8", "full.info.topicTabs.length === 9", 1),

 ('_test_physics_balance_friction.cjs', "s0.expKeys.length === 30 && s0.elems === 37", "s0.expKeys.length === 32 && s0.elems === 39", 1),

 ('_test_physics_deeplink.cjs', "groups.mech.length === 30", "groups.mech.length === 32", 1),
 ('_test_physics_deeplink.cjs', "（30／9／9 个实验、10 关）", "（32／9／9 个实验、10 关）", 1),
 ('_test_physics_deeplink.cjs', "plain.m.expKeys.length === 30 && plain.m.topicBtns === 8 && plain.m.quests === 30",
  "plain.m.expKeys.length === 32 && plain.m.topicBtns === 9 && plain.m.quests === 32", 1),

 ('_test_physics_element_props.cjs', "grid.cells===37", "grid.cells===39", 1),
 ('_test_physics_element_props.cjs', "types.length===37&&bad.length===0", "types.length===39&&bad.length===0", 1),

 ('_test_physics_element_skin.cjs', "filter(k => !k.startsWith('test')).length === 37", "filter(k => !k.startsWith('test')).length === 39", 1),

 ('_test_physics_entry.cjs', "s0.home === true && s0.cards === 8", "s0.home === true && s0.cards === 9", 1),

 ('_test_physics_eye_vision.cjs', "tocInfo.gap === 67", "tocInfo.gap === 65", 1),

 ('_test_physics_incline_eff.cjs', "document.querySelectorAll('[data-exp]').length === 30", "document.querySelectorAll('[data-exp]').length === 32", 1),

 ('_test_physics_inner_energy.cjs', "Object.keys(EXPS).length === 30 && Object.keys(EL.TYPES).length === 37",
  "Object.keys(EXPS).length === 32 && Object.keys(EL.TYPES).length === 39", 1),

 ('_test_physics_instrument_wave.cjs', "tocState.n === 58 && tocState.badge.includes('58') && /课本演示还没做\\s*67\\s*条/",
  "tocState.n === 60 && tocState.badge.includes('60') && /课本演示还没做\\s*65\\s*条/", 1),

 ('_test_physics_jet_flow.cjs', "'3.1 总复习版 30 实验 / 37 器材 / 32 关 / 30 猜想题 / 8 主题",
  "'3.1 总复习版 32 实验 / 39 器材 / 32 关 / 32 猜想题 / 9 主题", 1),
 ('_test_physics_jet_flow.cjs', "base.exps === 30 && base.elems === 37 && base.quests === 30",
  "base.exps === 32 && base.elems === 39 && base.quests === 32", 1),
 ('_test_physics_jet_flow.cjs', "&& base.guesses === 30 && base.topics === 8 &&", "&& base.guesses === 32 && base.topics === 9 &&", 1),
 ('_test_physics_jet_flow.cjs', "由倒数第 4 变倒数第 10", "由倒数第 4 变倒数第 12", 1),
 ('_test_physics_jet_flow.cjs', "base.keys.indexOf('fluidFlow') === base.keys.length - 10", "base.keys.indexOf('fluidFlow') === base.keys.length - 12", 1),

 ('_test_physics_lens_projector.cjs', "tocInfo.gap === 67", "tocInfo.gap === 65", 1),

 ('_test_physics_new_chapters.cjs', "'1.2 总复习版 32 个实验 / 32 关 / 39 种器材 / 8 个两级主题按钮'",
  "'1.2 总复习版 32 个实验 / 32 关 / 39 种器材 / 9 个两级主题按钮'", 1),
 ('_test_physics_new_chapters.cjs', "base.exps === 30 && base.quests === 30 && base.types === 37 && base.topics === 8",
  "base.exps === 32 && base.quests === 32 && base.types === 39 && base.topics === 9", 1),
 ('_test_physics_new_chapters.cjs', "home.on && home.n === 8 && home.last === 'innerEnergy'", "home.on && home.n === 9 && home.last === 'innerEnergy'", 1),
 ('_test_physics_new_chapters.cjs', "home.widths[7] > home.widths[1] * 2", "home.widths[8] > home.widths[1] * 2", 1),
]

# 预检：全部锚点必须唯一命中，避免静默漏改／误改
cache = {}
for f, old, new, n in R:
    if f not in cache:
        cache[f] = io.open(os.path.join(D, f), encoding='utf-8', newline='').read()
    c = cache[f].replace('\r\n', '\n').count(old)
    assert c == n, 'ANCHOR %s x%d expect %d: %r' % (f, c, n, old[:70])
print('预检 OK：%d 处锚点全部唯一命中' % len(R))

total = 0
for f in cache:
    s = cache[f]
    crlf = '\r\n' in s
    body = s.replace('\r\n', '\n')
    for g, old, new, n in R:
        if g == f:
            body = body.replace(old, new)
            total += n
    io.open(os.path.join(D, f), 'w', encoding='utf-8', newline='').write(body.replace('\n', '\r\n') if crlf else body)
    print(f, sum(n for g, o, x, n in R if g == f))
print('TOTAL', total, 'migrations in', len(cache), 'judge files')
