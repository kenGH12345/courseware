# LAYOUT-SHIM: SD=scripts, ROOT=project root
import os as _os
SD=_os.path.dirname(_os.path.abspath(__file__))
ROOT=_os.path.dirname(SD)
# -*- coding: utf-8 -*-
"""第一百二十五节·判据侧等价迁移（第一波：目录口径与电路课件卡数）。

改的是「尺子」，不是「产线」：把旧判据里写死的目录数量换成本节实测真值，
并把两份深链判据里写死的课本实验页名单换成从课件配置读。
不放宽任何比较符：原来 === 的仍 ===，原来正则逐字匹配的仍逐字匹配。

本节真值（实测 初中物理实验室.html / 串并联电路-实验台.html）：
  已做实验 102 → 106；课本演示还没做 23 → 19；电路组 21 → 25；
  电路课件课本实验页 12 张卡 → 16 张卡；深链遍历 84 → 106 条。
"""
import io, os, re
HERE =ROOT
# 全局口径字面量：只在「数量语境」里换，不碰坐标、物理读数、时长等无关的 102 / 23 / 12
RULES = [
    ('102 个已做实验', '106 个已做实验'),
    ('102 个已做', '106 个已做'),
    ('102 个实验', '106 个实验'),
    ('待补 23 条', '待补 19 条'),
    ('23 条待补', '19 条待补'),
    ('还没做 23 条', '还没做 19 条'),
    ('待补演示 23 条', '待补演示 19 条'),
    (r'课本演示还没做\s*23\s*条', r'课本演示还没做\s*19\s*条'),
    ('gap === 23', 'gap === 19'),
    ('=== 102', '=== 106'),
    ("includes('102')", "includes('106')"),
    ('电路 21', '电路 25'),
    ('groups.cir.length === 21', 'groups.cir.length === 25'),
    ('84 条深链', '106 条深链'),
    ('十二张卡', '十六张卡'),
    ('12 张实验卡', '16 张实验卡'),
]

FILES = [
    '_test_physics_buoyancy_three.cjs', '_test_physics_ch16_six.cjs',
    '_test_physics_circuit_five.cjs', '_test_physics_deeplink.cjs',
    '_test_physics_electric_magnetism.cjs', '_test_physics_eye_vision.cjs',
    '_test_physics_five_measure.cjs', '_test_physics_force_two.cjs',
    '_test_physics_four_textbook.cjs', '_test_physics_heat_engine_two.cjs',
    '_test_physics_info_transmission.cjs', '_test_physics_instrument_wave.cjs',
    '_test_physics_length_time.cjs', '_test_physics_lens_projector.cjs',
    '_test_physics_light_three.cjs', '_test_physics_phase_demos.cjs',
    '_test_physics_pulley_two.cjs', '_test_physics_single_lesson.cjs',
    '_test_physics_sound_energy.cjs', '_test_physics_sublimation.cjs',
]

# 逐文件特例（数值比较符 / 分组标签 / 卡数）
SPECIAL = {
    '_test_physics_ch16_six.cjs': [('init.tabs===12', 'init.tabs===16')],
    '_test_physics_circuit_five.cjs': [('base.cards===12', 'base.cards===16')],
    '_test_physics_deeplink.cjs': [
        ("['mech', '力学 30']", "['mech', '力学 59']"),
        ("['op', '光学 9']", "['op', '光学 13']"),
    ],
    '_test_physics_heat_engine_two.cjs': [('&&/23 条/.test(t.stats)', '&&/19 条/.test(t.stats)')],
    # 历史证据句：第一百节做的是第 99–102 个实验，不能跟着目录总数一起改成 106
    '_test_physics_info_transmission.cjs': [('/第 99–106 个已做实验/', '/第 99–102 个已做实验/')],
    '_test_physics_eye_vision.cjs': [('tocInfo.gap === 23', 'tocInfo.gap === 19')],
    '_test_physics_lens_projector.cjs': [('tocInfo.gap === 23', 'tocInfo.gap === 19')],
    '_test_physics_sound_energy.cjs': [
        ("tocState.stats.includes('102')", "tocState.stats.includes('106')")],
    '_test_physics_pulley_two.cjs': [
        ('73 个已做、52 条待补', '106 个已做、19 条待补'),
        ("tocState.badge.includes('102')", "tocState.badge.includes('106')"),
    ],
    '_test_physics_phase_demos.cjs': [('toc.n === 102', 'toc.n === 106')],
    '_test_physics_instrument_wave.cjs': [('tocState.n === 102', 'tocState.n === 106')],
    '_test_physics_single_lesson.cjs': [('map.length === 102', 'map.length === 106')],
}

changed = []
for name in FILES:
    p = os.path.join(HERE, name)
    s = io.open(p, encoding='utf-8', newline='').read()
    old = s
    for a, b in RULES + SPECIAL.get(name, []):
        s = s.replace(a, b)
    if s != old:
        io.open(p, 'w', encoding='utf-8', newline='').write(s)
        changed.append(name)

# 回读核对：旧口径一个不剩（无关的 102 坐标 / 12 读数等不在这些串里）
stale = []
HISTORY = '第 99–102 个已做实验'   # 第一百节那四课的历史编号，不属目录口径
for name in FILES:
    s = io.open(os.path.join(HERE, name), encoding='utf-8', newline='').read()
    lines = [l for l in s.splitlines() if HISTORY not in l]
    for pat in ('102 个实验', '102 个已做', '=== 102', "includes('102')",
                '还没做 23 条', 'gap === 23', '电路 21', '84 条深链',
                'init.tabs===12', 'base.cards===12', '十二张卡'):
        if any(pat in l for l in lines):
            stale.append((name, pat))
print('迁移文件数', len(changed))
for c in changed: print('  ', c)
print('残留旧口径', stale)
assert not stale, '第一百二十五节：判据里还留着旧目录口径'
# 两份深链判据必须改成读配置，不许再抄名单
for name in ('_test_physics_deeplink.cjs', '_test_physics_single_lesson.cjs'):
    s = io.open(os.path.join(HERE, name), encoding='utf-8', newline='').read()
    assert 'resistanceFactors' not in s, name + ' 还抄着课本实验页名单'
    assert 'Object.keys(window.__TB94__.exps())' in s, name + ' 没从课件配置读键'
print('OK 第一百二十五节判据第一波等价迁移')
