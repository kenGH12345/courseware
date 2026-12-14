# LAYOUT-SHIM: SD=scripts, ROOT=project root
import os as _os
SD=_os.path.dirname(_os.path.abspath(__file__))
ROOT=_os.path.dirname(SD)
# -*- coding: utf-8 -*-
"""第九十五节旧判据数量语义等价迁移：73→78 那轮的 78→84、47→41、电路 15→21。
比较符一律不放宽；历史证据文字（第 74–78 个、第 72–73 个）不动，跑完自检。"""
import io, glob, os
D =ROOT
PAIRS = [
    ('78 个实验', '84 个实验'),
    ('78 条深链', '84 条深链'),
    ('67 条深链', '84 条深链'),
    ('=== 78', '=== 84'),
    ('gap === 47', 'gap === 41'),
    ('\\s*47\\s*条', '\\s*41\\s*条'),
    ('47 条', '41 条'),
    ('cir.length === 15', 'cir.length === 21'),
    ("'电路 15'", "'电路 21'"),
    ("includes('78')", "includes('84')"),
]
files = sorted(glob.glob(os.path.join(D, '_test_*.cjs')) + glob.glob(os.path.join(D, '_test_*.js')))
changed = []
for f in files:
    if os.path.basename(f) == '_test_physics_ch16_six.cjs':
        continue
    s = io.open(f, encoding='utf-8').read()
    o = s
    for a, b in PAIRS:
        s = s.replace(a, b)
    if s != o:
        io.open(f, 'w', encoding='utf-8', newline='').write(s)
        changed.append(os.path.basename(f))
print('数量迁移', len(changed), '份')
print(' '.join(changed))

NEW6 = "'batteryCompare','seriesVoltage','parallelVoltage','compareBulb','useRheostat','pencilDimmer'"
def patch(name, pairs):
    """幂等：锚点还在就迁移一次；已迁移过（b 在、a 不在）就跳过，重复运行不报错。"""
    p = os.path.join(D, name)
    s = io.open(p, encoding='utf-8').read()
    o = s
    for a, b in pairs:
        if s.count(a) == 1:
            s = s.replace(a, b, 1)
        else:
            assert s.count(b) >= 1, (name, a[:70], s.count(a), s.count(b))
    if s != o:
        io.open(p, 'w', encoding='utf-8', newline='').write(s)
        print('patched', name)
    else:
        print('already patched', name)

patch('_test_physics_deeplink.cjs', [
    ("const TB94_KEYS = ['chargeInteraction','chargeInMetal','ledDirection','seriesCurrent','parallelCurrent'];",
     "const TB94_KEYS = ['chargeInteraction','chargeInMetal','ledDirection','seriesCurrent','parallelCurrent'," + NEW6 + "];"),
    ('五个课本实验键落在新增的课本实验页', '十一个课本实验键落在新增的课本实验页'),
])
patch('_test_physics_single_lesson.cjs', [
    ("    const TB94 = ['chargeInteraction','chargeInMetal','ledDirection','seriesCurrent','parallelCurrent'];",
     "    const TB94 = ['chargeInteraction','chargeInMetal','ledDirection','seriesCurrent','parallelCurrent'," + NEW6 + "];"),
    ('电路课件五个课本实验键落在新增的课本实验页', '电路课件十一个课本实验键落在新增的课本实验页'),
])

# 历史证据编号是当时那一轮的真值，不许被数量替换顺手改掉；跑完自检一次。
toc = io.open(os.path.join(D, '初中物理实验室.html'), encoding='utf-8').read()
for h in ['第 72–73 个已做实验', '第 74–78 个已做实验', '第 79–84 个已做实验']:
    assert h in toc, '历史证据文字被误改: ' + h
t94 = io.open(os.path.join(D, '_test_physics_circuit_five.cjs'), encoding='utf-8').read()
assert '/第 74–78 个已做实验/' in t94, '第九十四节专项历史证据被误改'
print('历史证据自检 OK')
