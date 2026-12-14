# LAYOUT-SHIM: SD=scripts, ROOT=project root
import os as _os
SD=_os.path.dirname(_os.path.abspath(__file__))
ROOT=_os.path.dirname(SD)
# -*- coding: utf-8 -*-
"""第九十七节旧判据等价迁移：目录 84→95 个已做、41→30 条待补；
力学总复习版 41→52 个实验、50→61 种器材；主题/首页/交付 11→12。
只改数量断言与交付清单，不放宽比较符，不改历史证据文字（那是当时那轮的真值）。
幂等：重复运行只打印 already patched。
"""
import io, glob, os
HERE =ROOT
def rd(n): return io.open(os.path.join(HERE, n), encoding='utf-8', newline='').read()
def wr(n, s): io.open(os.path.join(HERE, n), 'w', encoding='utf-8', newline='').write(s)

# 历史证据：先换成占位符，跑完数量替换再换回来（顺序：长串在前）
GUARD = [
    ('第 79–84 个已做实验', '\ue001'),
    ('第 74–78 个已做实验', '\ue002'),
    ('第 72–73 个已做实验', '\ue003'),
    ('73 个已做、52 条待补', '\ue004'),
    ('73 个已做', '\ue005'),
    ('bUI0.waterH === 84', '\ue006'),
]

# 标题/正则/中文口径：都是「当前那轮数量」，按新真值同步
PHRASES = [
    ('11 个两级主题按钮', '12 个两级主题按钮'),
    ('11 个主题按钮', '12 个主题按钮'),
    ('11 个主题', '12 个主题'),
    ('10 个主题', '11 个主题'),
    ('10 主题', '11 主题'),
    ('84 个已做实验', '95 个已做实验'),
    ('84 个已做', '95 个已做'),
    ('84 个实验', '95 个实验'),
    ("includes('84')", "includes('95')"),
    ('41 条待补', '30 条待补'), ('待补演示 41 条', '待补演示 30 条'),
    ('待补 41 条', '待补 30 条'), ('还没做 41 条', '还没做 30 条'),
    ('41 条', '30 条'), (r'\s*41\s*条', r'\s*30\s*条'),
    ('41 个物理实验', '52 个物理实验'),
    ('41 个任务', '52 个任务'),
    ('41 个实验', '52 个实验'),
    ('41 实验', '52 实验'),
    ('41 张讲解卡', '52 张讲解卡'),
    ('41 关', '52 关'),
    ('41 猜想题', '52 猜想题'),
    ('37→50 种', '37→61 种'),
    ('50 种器材', '61 种器材'), ('50 种元件', '61 种元件'),
    ('50 种', '61 种'),
    ('11 份交付', '12 份交付'), ('共 11 份', '共 12 份'), ('11 份', '12 份'),
    ('11 张卡片', '12 张卡片'),
]

# 数值比较：只换成已知是「数量」的上下文，不碰物理量（dial.ticks===11、dn.V===50、waterH===84 等）
NUMS = [
    ('gap === 41', 'gap === 30'),
    ('=== 41', '=== 52'), ('===41', '===52'),
    ('=== 84', '=== 95'), ('===84', '===95'),
    ('length === 50', 'length === 61'), ('length===50', 'length===61'),
    ('elems === 50', 'elems === 61'), ('types === 50', 'types === 61'),
    ('cells===50', 'cells===61'),
    ('H0.cards === 11', 'H0.cards === 12'),
    ('H0.chapters.length === 11', 'H0.chapters.length === 12'),
    ('H0.bridges === 11', 'H0.bridges === 12'),
    ('m.cards === 11', 'm.cards === 12'),
    ('s0.cards === 11', 's0.cards === 12'),
    ('full.info.topicTabs.length === 11', 'full.info.topicTabs.length === 12'),
    ('topicBtns === 11', 'topicBtns === 12'),
    ('base.topics === 11', 'base.topics === 12'),
    ('home.n === 11', 'home.n === 12'),
]

SKIP = {'_test_physics_thermal_upgrade.cjs', '_test_physics_electric_magnetism.cjs'}
files = sorted(glob.glob(os.path.join(HERE, '_test_*.cjs')) + glob.glob(os.path.join(HERE, '_test_*.js')))
nfiles = 0
for f in files:
    base = os.path.basename(f)
    if base in SKIP: continue
    s = o = rd(base)
    for a, b in GUARD: s = s.replace(a, b)
    for group in (PHRASES, NUMS):
        for a, b in group: s = s.replace(a, b)
    for a, b in GUARD: s = s.replace(b, a)
    if s != o:
        wr(base, s); nfiles += 1
        print('patched', base)
print('phrase pass on', nfiles, 'files')

def patch(name, pairs):
    s = o = rd(name)
    for a, b in pairs:
        if s.count(a) == 1: s = s.replace(a, b, 1)
        else: assert s.count(b) >= 1, (name, a[:90], s.count(a), s.count(b))
    if s != o: wr(name, s); print('patched list', name)
    else: print('already patched', name)

# 交付清单：第 12 份按课时单文件《物理-电与磁.html》
patch('_test_mechanics_topics.cjs', [
    ("  { topic:'heatEngine', file:'物理-热机.html', name:'热机', exps:2, elems:4, matter:false }",
     "  { topic:'heatEngine', file:'物理-热机.html', name:'热机', exps:2, elems:4, matter:false },\n"
     "  { topic:'electricMagnetism', file:'物理-电与磁.html', name:'电与磁', exps:11, elems:11, matter:false }"),
])
patch('_test_physics_deeplink.cjs', [
    ("    ['物理-热机.html', 'steamPlug']",
     "    ['物理-热机.html', 'steamPlug'],\n    ['物理-电与磁.html', 'fieldDirection']"),
    ('四套正式课件 + 7 份主题单文件（共 12 份）', '四套正式课件 + 8 份主题单文件（共 12 份）'),
    ("'物理-物态变化.html'].map(f => {", "'物理-物态变化.html', '物理-热机.html', '物理-电与磁.html'].map(f => {"),
])
for name in ['_test_physics_element_skin.cjs', '_test_physics_inquiry_p0.cjs',
             '_test_physics_melting_rig.cjs', '_test_physics_phase_demos.cjs',
             '_test_physics_sublimation.cjs']:
    patch(name, [("'物理-热机.html']", "'物理-热机.html', '物理-电与磁.html']")])
patch('_test_physics_length_time.cjs', [
    ("'物理-质量与密度.html', '物理-热机.html'].every(f", "'物理-质量与密度.html', '物理-热机.html', '物理-电与磁.html'].every(f"),
])
patch('_test_physics_force_two.cjs', [
    ('(host.match(/viewOf:\\(p,sol,m,frame\\)/g)||[]).length===28',
     '(host.match(/viewOf:\\(p,sol,m,frame\\)/g)||[]).length===29'),
])
patch('_test_physics_new_chapters.cjs', [
    ("home.last === 'heatEngine'", "home.last === 'electricMagnetism'"),
    ('home.widths[10]', 'home.widths[11]'),
    ("&& home.text.includes('第十四章')", "&& home.text.includes('第二十章')"),
    ('最后一张是内能且通栏不孤单', '最后一张是电与磁且通栏不孤单'),
])


# 回补：第一轮全量回归抓到的 5 处「数量真值藏在别的写法里」
patch('_test_mechanics_home.cjs', [
    ("['buoyancy', 1], ['machine', 8], ['all', 41]", "['buoyancy', 1], ['machine', 8], ['all', 52]"),
])
patch('_test_physics_five_measure.cjs', [
    ('(build.match(/物理-|力学-/g) || []).length === 10',
     '(build.match(/物理-|力学-/g) || []).length === 11'),
])
patch('_test_physics_jet_flow.cjs', [
    ("'3.1 总复习版 52 实验 / 48 器材 / 52 关 / 52 猜想题 / 11 主题，默认进实验台页'",
     "'3.1 总复习版 52 实验 / 61 器材 / 52 关 / 52 猜想题 / 12 主题，默认进实验台页'"),
    ("base.keys.indexOf('fluidFlow') === base.keys.length - 12",
     "base.keys.indexOf('fluidFlow') === base.keys.length - 23"),
    ('fluidFlow 由倒数第 4 变倒数第 12', 'fluidFlow 由倒数第 4 变倒数第 23'),
])

# 自检：历史证据文字与物理数值断言不许被顺手改掉
for name, h in [('_test_physics_ch16_six.cjs', '第 79–84 个已做实验'),
                ('_test_physics_circuit_five.cjs', '第 74–78 个已做实验'),
                ('_test_physics_heat_engine_two.cjs', '第 72–73 个已做实验'),
                ('_test_physics_pulley_two.cjs', '73 个已做、52 条待补'),
                ('_test_physics_light_three.cjs', '73 个已做'),
                ('_test_physics_thermal_upgrade.cjs', 'bUI0.waterH === 84'),
                ('_test_meter.cjs', 'dial.ticks === 11'),
                ('_test_physics_five_measure.cjs', 'dn.V === 50')]:
    assert h in rd(name), '历史证据／物理数值被误改: ' + name + ' / ' + h
print('历史证据与物理数值自检 OK')
