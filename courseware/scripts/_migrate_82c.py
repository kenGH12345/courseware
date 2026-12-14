# LAYOUT-SHIM: SD=scripts, ROOT=project root
import os as _os
SD=_os.path.dirname(_os.path.abspath(__file__))
ROOT=_os.path.dirname(SD)
# -*- coding: utf-8 -*-
"""第八十二节第三批：全量回归后半程才跑到的 8 套旧判据，补最后一批数量语义等价迁移。
只把期望值改成 32 实验／39 器材／60 已做／65 待补／9 主题，历史编号与无关数字不动。"""
import io, os

D =ROOT
R = [
 ('_test_mechanics_engine.js', "&&Object.keys(T).filter(k=>!k.startsWith('test')).length===37",
  "&&Object.keys(T).filter(k=>!k.startsWith('test')).length===39"),

 ('_test_physics_phase_demos.cjs', "Object.keys(EL.TYPES).length === 37 && !!EL.TYPES.phaseRig",
  "Object.keys(EL.TYPES).length === 39 && !!EL.TYPES.phaseRig"),
 ('_test_physics_phase_demos.cjs', "注册表 37 种", "注册表 39 种"),
 ('_test_physics_phase_demos.cjs', "、标识 58'", "、标识 60'"),
 ('_test_physics_phase_demos.cjs', "toc.n === 58 && toc.badge.includes('58') && /课本演示还没做\\s*67\\s*条/",
  "toc.n === 60 && toc.badge.includes('60') && /课本演示还没做\\s*65\\s*条/"),

 ('_test_physics_pressure_ext.cjs', "}) && Object.keys(EL.TYPES).length === 37,",
  "}) && Object.keys(EL.TYPES).length === 39,"),

 ('_test_physics_single_lesson.cjs', "plain.expKeys.length === 30 && plain.topicBtns === 8 && plain.quests === 30",
  "plain.expKeys.length === 32 && plain.topicBtns === 9 && plain.quests === 32"),
 ('_test_physics_single_lesson.cjs', "&& plain.docCards === 30", "&& plain.docCards === 32"),
 ('_test_physics_single_lesson.cjs', "bogus.expKeys.length === 30", "bogus.expKeys.length === 32"),

 ('_test_physics_sound_energy.cjs', "tocState.stats.includes('58') && tocState.badge.includes('58')",
  "tocState.stats.includes('60') && tocState.badge.includes('60')"),
 ('_test_physics_sound_energy.cjs', "/课本演示还没做\\s*67\\s*条/", "/课本演示还没做\\s*65\\s*条/"),

 ('_test_physics_sublimation.cjs', "Object.keys(El.TYPES).length === 37 && El.TYPES.sublimationRig",
  "Object.keys(El.TYPES).length === 39 && El.TYPES.sublimationRig"),
 ('_test_physics_sublimation.cjs', "Object.keys(EXPS).length === 30", "Object.keys(EXPS).length === 32"),
 ('_test_physics_sublimation.cjs', "&& Object.keys(EL.TYPES).length === 37", "&& Object.keys(EL.TYPES).length === 39"),

 ('_test_physics_two_new.cjs', "&& Object.keys(EL.TYPES).length === 37, Object.keys(EL.TYPES).length);",
  "&& Object.keys(EL.TYPES).length === 39, Object.keys(EL.TYPES).length);"),
 ('_test_physics_two_new.cjs', "totals.exps === 30 && totals.elems === 37", "totals.exps === 32 && totals.elems === 39"),
]
cache = {}
for f, old, new in R:
    if f not in cache:
        cache[f] = io.open(os.path.join(D, f), encoding='utf-8', newline='').read()
    c = cache[f].replace('\r\n', '\n').count(old)
    assert c == 1, 'ANCHOR %s x%d: %r' % (f, c, old[:70])
print('预检 OK：%d 处锚点全部唯一命中' % len(R))
for f in cache:
    s = cache[f]
    crlf = '\r\n' in s
    body = s.replace('\r\n', '\n')
    n = 0
    for g, old, new in R:
        if g == f:
            body = body.replace(old, new); n += 1
    io.open(os.path.join(D, f), 'w', encoding='utf-8', newline='').write(body.replace('\n', '\r\n') if crlf else body)
    print(f, n)
print('TOTAL', len(R), 'migrations in', len(cache), 'judge files')
