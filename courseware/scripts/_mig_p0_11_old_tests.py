# LAYOUT-SHIM: SD=scripts, ROOT=project root
import os as _os
SD=_os.path.dirname(_os.path.abspath(__file__))
ROOT=_os.path.dirname(SD)
# -*- coding: utf-8 -*-
"""P0 判据侧等价迁移：旧电路专项从「工具条直接点按钮」改为「点开对应步骤再点真按钮」。

幂等：重复执行字节不变。只改 _test_*.cjs 里的按钮点击调用，不改产品 HTML、物理内核和断言内容。
"""
import io, os, re, sys
HERE =ROOT
FILES = [
    '_test_guessVerify.cjs', '_test_inquiry.cjs', '_test_power.cjs',
    '_test_report.cjs', '_test_resistanceFactors.cjs', '_test_staticLinks.cjs',
    '_test_measureR.cjs',
]
IMPORT = "const uiClick=require('./_bridge_p0step.cjs');\n"
PAT = re.compile(r"await (page|m)\.click\('(#[a-zA-Z]+)'\)")
ALLOW = {'#recBtn', '#recClear', '#reportBtn'}
report = []
for name in FILES:
    p = os.path.join(HERE, name)
    src = io.open(p, encoding='utf-8').read()
    out = src
    if IMPORT not in out:
        lines = out.splitlines(True)
        # 放在 const path = require('path'); 之后，保证 require 可用
        at = next((i + 1 for i, l in enumerate(lines)
                   if "const path = require('path')" in l), None)
        assert at is not None, name + ' 找不到插入位置'
        lines.insert(at, IMPORT)
        out = ''.join(lines)
    n = [0]

    def rep(mo):
        page, sel = mo.group(1), mo.group(2)
        if sel not in ALLOW:
            return mo.group(0)
        n[0] += 1
        return "await uiClick(%s,'%s')" % (page, sel)

    out = PAT.sub(rep, out)
    if out != src:
        io.open(p, 'w', encoding='utf-8', newline='').write(out)
    report.append('%s: %d 处按钮点击已迁移' % (name, n[0]))
print('\n'.join(report))
