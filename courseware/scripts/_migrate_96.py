# LAYOUT-SHIM: SD=scripts, ROOT=project root
import os as _os
SD=_os.path.dirname(_os.path.abspath(__file__))
ROOT=_os.path.dirname(SD)
# -*- coding: utf-8 -*-
"""第九十六节旧判据等价迁移：电路「课本实验」页从 11 课变 12 课，深链/单课键表加一键。
比较符一律不放宽；历史证据编号不动。
"""
import io, os
D =ROOT
def patch(name, pairs):
    p = os.path.join(D, name)
    s = io.open(p, encoding='utf-8').read()
    o = s
    for a, b in pairs:
        if s.count(a) == 1:
            s = s.replace(a, b, 1)
        else:
            assert s.count(b) >= 1, (name, a[:80], s.count(a), s.count(b))
    if s != o:
        io.open(p, 'w', encoding='utf-8', newline='').write(s)
        print('patched', name)
    else:
        print('already patched', name)

NEW = ",'resistanceFactors'"
patch('_test_physics_ch16_six.cjs', [
    ("ok('3.1 不带参数打开仍是完整实验台：11 张实验卡、6 套内核帧、6 行元件注册',",
     "ok('3.1 不带参数打开仍是完整实验台：12 张实验卡、7 套内核帧、7 行元件注册',"),
    ("init.tabs===11&&init.rigs===6&&init.frames===6", "init.tabs===12&&init.rigs===7&&init.frames===7"),
])
patch('_test_physics_circuit_five.cjs', [
    ("ok('3.2 课本实验页十一张卡", "ok('3.2 课本实验页十二张卡"),
    ("base.cards===11&&", "base.cards===12&&"),
])
patch('_test_physics_deeplink.cjs', [
    ("'pencilDimmer'];", "'pencilDimmer'" + NEW + "];"),
    ('十一个课本实验键落在新增的课本实验页', '十二个课本实验键落在新增的课本实验页'),
])
patch('_test_physics_single_lesson.cjs', [
    ("'pencilDimmer'];", "'pencilDimmer'" + NEW + "];"),
    ('电路课件十一个课本实验键落在新增的课本实验页', '电路课件十二个课本实验键落在新增的课本实验页'),
])

# 历史证据编号自检
toc = io.open(os.path.join(D, '初中物理实验室.html'), encoding='utf-8').read()
for h in ['第 72–73 个已做实验', '第 74–78 个已做实验', '第 79–84 个已做实验']:
    assert h in toc, '历史证据文字被误改: ' + h
print('历史证据自检 OK')
