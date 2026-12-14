# LAYOUT-SHIM: SD=scripts, ROOT=project root
import os as _os
SD=_os.path.dirname(_os.path.abspath(__file__))
ROOT=_os.path.dirname(SD)
# -*- coding: utf-8 -*-
"""第九十九节旧判据等价迁移：目录 95→98 个已做、30→27 条待补；
力学总复习版 52→55 个实验、61→64 种器材；浮力主题 1→4 个实验、5→8 种器材。
只改数量断言与主题清单，不放宽比较符，不改历史证据文字（那是当时那轮的真值）。
幂等：重复运行只打印 already patched。
"""
import io, glob, os, re
HERE =ROOT
def rd(n): return io.open(os.path.join(HERE,n),encoding='utf-8',newline='').read()
def wr(n,s): io.open(os.path.join(HERE,n),'w',encoding='utf-8',newline='').write(s)

# 历史证据／物理数值：先换成占位符，跑完数量替换再换回来（长串在前）
GUARD = [
    ('第 79–84 个已做实验','\ue001'),
    ('第 74–78 个已做实验','\ue002'),
    ('第 72–73 个已做实验','\ue003'),
    ('73 个已做、52 条待补','\ue004'),
    ('73 个已做','\ue005'),
    ('bUI0.waterH === 84','\ue006'),
    ('dial.ticks === 11','\ue007'),
    ('dn.V === 50','\ue008'),
    ('52 条待补','\ue009'),
    ('41 条减到 30 条','\ue00a'),
    # 广撒网 `=== 52` 曾把「钢铁声速 5200」的断言改成 5500，物理数值必须护住
    ('.speed === 5200','\ue00b'),
]

PHRASES = [
    ('95 个已做实验','98 个已做实验'),('95 个已做','98 个已做'),
    ('95 个实验','98 个实验'),("includes('95')","includes('98')"),
    ('待补演示 30 条','待补演示 27 条'),('待补 30 条','待补 27 条'),
    ('还没做 30 条','还没做 27 条'),('30 条待补','27 条待补'),
    ('30 条','27 条'),
    ('52 个物理实验','55 个物理实验'),('52 个任务','55 个任务'),
    ('52 个实验','55 个实验'),('52 实验','55 实验'),
    ('52 张讲解卡','55 张讲解卡'),('52 关','55 关'),('52 猜想题','55 猜想题'),
    ('52 个任务','55 个任务'),
    ('37→61 种','37→64 种'),('37→50 种','37→64 种'),
    ('61 种器材','64 种器材'),('61 种元件','64 种元件'),('61 种','64 种'),
    ('52 个实验 / 61 种器材','55 个实验 / 64 种器材'),
    ('52 个实验、61 种器材','55 个实验、64 种器材'),
]

# 裸数值比较必须带「后面不是数字」的边界：否则 `=== 5200` 会被 `=== 52` 命中。
REGEX_NUMS = [
    (r'=== 95(?!\d)','=== 98'),(r'===95(?!\d)','===98'),
    (r'=== 61(?!\d)','=== 64'),(r'===61(?!\d)','===64'),
    (r'=== 52(?!\d)','=== 55'),(r'===52(?!\d)','===55'),
]

NUMS = [
    ('gap === 30','gap === 27'),
    ('length === 61','length === 64'),('length===61','length===64'),
    ('elems === 61','elems === 64'),('types === 61','types === 64'),
    ('cells===61','cells===64'),
    ('[ALL, \'\', true, 52]','[ALL, \'\', true, 55]'),
    ("[ALL, 'no_such_experiment', true, 52]","[ALL, 'no_such_experiment', true, 55]"),
]

SKIP = {'_test_physics_buoyancy_three.cjs'}
files = sorted(glob.glob(os.path.join(HERE,'_test_*.cjs')) + glob.glob(os.path.join(HERE,'_test_*.js')))
nfiles = 0
for f in files:
    base = os.path.basename(f)
    if base in SKIP: continue
    s = o = rd(base)
    for a,b in GUARD: s = s.replace(a,b)
    for group in (PHRASES,NUMS):
        for a,b in group: s = s.replace(a,b)
    for a,b in REGEX_NUMS: s = re.sub(a,b,s)
    for a,b in GUARD: s = s.replace(b,a)
    if s != o:
        wr(base,s); nfiles += 1
        print('patched',base)
print('phrase pass on',nfiles,'files')

def patch(name,pairs):
    s = o = rd(name)
    for a,b in pairs:
        if s.count(a) == 1: s = s.replace(a,b,1)
        else: assert s.count(b) >= 1, (name,a[:100],s.count(a),s.count(b))
    if s != o: wr(name,s); print('patched list',name)
    else: print('already patched',name)

# 浮力主题从 1 课 5 器材变 4 课 8 器材
patch('_test_mechanics_topics.cjs',[
    ("{ topic:'buoyancy', file:'力学-浮力.html',      name:'浮力',     exps:1, elems:5, matter:false }",
     "{ topic:'buoyancy', file:'力学-浮力.html',      name:'浮力',     exps:4, elems:8, matter:false }"),
    ("b.exps.length === 1 && b.exps[0] === '物体的浮沉条件'",
     "b.exps.length === 4 && b.exps[0] === '测量铝块在水中所受浮力（称重法）' && b.exps[3] === '物体的浮沉条件'"),
    ("b.elems.length === 5 && !b.elems.includes('fixedPulley')",
     "b.elems.length === 8 && !b.elems.includes('fixedPulley')"),
    ("ok('P0：点「浮力」后讲解页只剩 1 张卡片', b.cards === 1, String(b.cards));",
     "ok('P0：点「浮力」后讲解页只剩 4 张卡片', b.cards === 4, String(b.cards));"),
    ("b.guess.length === 1 && b.guess[0].includes('浮力')",
     "b.guess.length === 4 && b.guess.every(x => x.length > 6) && b.guess[0].includes('铝块浸没在水中后')"),
    ("!buoy.info.exps.some(x => /滑轮|杠杆|摩擦|压强|重力/.test(x))",
     "!buoy.info.exps.some(x => /滑轮|杠杆|摩擦|压强|重力与质量/.test(x))"),
    ("&& buoy.info.exps.length === 1 && buoy.errs.length === 0);",
     "&& buoy.info.exps.length === 4 && buoy.errs.length === 0);"),
    ("mInfo.exps === 1 && mInfo.elems === 5 && mInfo.topicName === '浮力'",
     "mInfo.exps === 4 && mInfo.elems === 8 && mInfo.topicName === '浮力'"),
])
patch('_test_mechanics_home.cjs',[
    ("[['buoyancy', 1], ['machine', 8], ['all', 52]]",
     "[['buoyancy', 4], ['machine', 8], ['all', 55]]"),
    ('force: [6, 8], motion: [5, 12], pressure: [5, 12], buoyancy: [1, 5], machine: [8, 16]',
     'force: [6, 8], motion: [5, 12], pressure: [5, 12], buoyancy: [4, 8], machine: [8, 16]'),
])
patch('_test_mechanics_fixes.cjs',[
    ('bInfo.hidden && bInfo.palette === 5','bInfo.hidden && bInfo.palette === 8'),
])
patch('_test_physics_force_two.cjs',[
    ('(host.match(/viewOf:\\(p,sol,m,frame\\)/g)||[]).length===29',
     '(host.match(/viewOf:\\(p,sol,m,frame\\)/g)||[]).length===30'),
])
# 新增 3 个键后 fluidFlow 的倒数位置再后移 3 位
patch('_test_physics_jet_flow.cjs',[
    ("base.keys.indexOf('fluidFlow') === base.keys.length - 23",
     "base.keys.indexOf('fluidFlow') === base.keys.length - 26"),
    ('fluidFlow 由倒数第 4 变倒数第 23','fluidFlow 由倒数第 4 变倒数第 26'),
])

# 自检：历史证据文字与物理数值断言不许被顺手改掉
for name,h in [('_test_physics_ch16_six.cjs','第 79–84 个已做实验'),
               ('_test_physics_circuit_five.cjs','第 74–78 个已做实验'),
               ('_test_physics_heat_engine_two.cjs','第 72–73 个已做实验'),
               ('_test_physics_pulley_two.cjs','73 个已做、52 条待补'),
               ('_test_physics_light_three.cjs','73 个已做'),
               ('_test_physics_thermal_upgrade.cjs','bUI0.waterH === 84'),
               ('_test_meter.cjs','dial.ticks === 11'),
               ('_test_physics_five_measure.cjs','dn.V === 50')]:
    assert h in rd(name), '历史证据／物理数值被误改: '+name+' / '+h
print('历史证据与物理数值自检 OK')
