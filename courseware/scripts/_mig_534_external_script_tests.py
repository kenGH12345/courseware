# LAYOUT-SHIM: SD=scripts, ROOT=project root
import os as _os
SD=_os.path.dirname(_os.path.abspath(__file__))
ROOT=_os.path.dirname(SD)
# -*- coding: utf-8 -*-
"""第 534 项判据等价迁移：三份旧独立课件单文件化后，把「数外链个数」的旧尺
换成更严的尺：零外链 + 必需的内联块都在 + 内联块有真实骨架正文。
不放宽比较符（原来 ===2 / ===3 / ===1，现在 ===0 且多一条内联存在性）。
幂等：每条锚点在文件里唯一，重跑不重复改。"""
import io, os
D =ROOT
def rd(f): return io.open(os.path.join(D, f), encoding='utf-8', newline='').read()
def wr(f, s): io.open(os.path.join(D, f), 'w', encoding='utf-8', newline='').write(s.replace('\r\n', '\n'))
def once(f, old, new, label):
    s = rd(f)
    n = s.count(old)
    assert n == 1, '%s 锚点 %s 数量 %d' % (f, label, n)
    if s.count(new): print('skip', f, label); return
    wr(f, s.replace(old, new, 1)); print('mig', f, label)

CORE = '<script data-inline="inquiry-core.js">'
INLINE_CORE = '/<script data-inline="inquiry-core\\.js">[\\s\\S]*?global\\.InquiryCore=/.test(%s)'

# 1) 电路：第十六章六课
once('_test_physics_ch16_six.cjs',
"""  ok('1.3 元件层七行一行注册（第九十五节六课＋第九十六节一课），六套画法各带判据锚点，交付仍只留 inquiry-core.js 一个外链',""",
"""  ok('1.3 元件层七行一行注册（第九十五节六课＋第九十六节一课），六套画法各带判据锚点，交付已单文件化（零外链、内核内联同源）',""", 'name')
once('_test_physics_ch16_six.cjs',
"    &&(host.match(/<script src=/g)||[]).length===1\n",
"    &&!/<script src=/.test(host)&&" + (INLINE_CORE % 'host') + "\n", 'cond')

# 2) 电路：第十八章四条演示
once('_test_physics_ch18_power125.cjs',
"""  ok('1.3 MVC：规则只在内核纯函数、画法只读帧、宿主只放配置表；课件仍只有 inquiry-core.js 一个外链',""",
"""  ok('1.3 MVC：规则只在内核纯函数、画法只读帧、宿主只放配置表；课件已单文件化（零外链、内核内联同源）',""", 'name')
once('_test_physics_ch18_power125.cjs',
"    &&(cir.match(/<script src=/g)||[]).length===1\n",
"    &&!/<script src=/.test(cir)&&" + (INLINE_CORE % 'cir') + "\n", 'cond')

# 3) 电路：第一百二十八节
once('_test_physics_circuit_128.cjs',
"""  ok('1.3 能在画面直接操作的没有第二套控制 UI；课件仍只有一个公共做中学外链、顶部页签不复活',""",
"""  ok('1.3 能在画面直接操作的没有第二套控制 UI；课件已零外链单文件、顶部页签不复活',""", 'name')
once('_test_physics_circuit_128.cjs',
"    &&(cir.match(/<script src=/g)||[]).length===1&&!cir.includes('<button class=\"tab')\n",
"    &&!/<script src=/.test(cir)&&" + (INLINE_CORE % 'cir') + "&&!cir.includes('<button class=\"tab')\n", 'cond')

# 4) 电路：五课分层源码内联
once('_test_physics_circuit_five.cjs',
"""  ok('1.4 交付仍是单文件分层源码内联、只保留既有 inquiry-core.js 一个外链',
    (host.match(/<script src=/g)||[]).length===1
    &&/<script id="circuit-engine-inline">/.test(host)
    &&/<script id="circuit-elements-inline">/.test(host)
    &&/<script src="inquiry-core\\.js">/.test(host)
    &&!/function InquiryCore/.test(host));""",
"""  /* 等价迁移：单文件化后 inquiry-core.js 也从外链变成同位内联块。
   * 仍要求「没有复制第二份骨架进宿主正文」，改由 data-inline 标记 + 骨架导出验。 */
  ok('1.4 交付仍是单文件分层源码内联；公共做中学骨架也已内联，零外链',
    !/<script src=/.test(host)
    &&/<script id="circuit-engine-inline">/.test(host)
    &&/<script id="circuit-elements-inline">/.test(host)
    &&""" + (INLINE_CORE % 'host') + """
    &&!/function InquiryCore/.test(host));""", 'cond')

# 5) 深链：四套 expected 数量
once('_test_physics_deeplink.cjs',
"""  /* 只有力学总复习版是「分层源码打包出来的零外链单文件」；
   * 声学／光学／电路本来就引用 inquiry-core.js 等外链脚本，这是改动前的既有事实。
   * 判据要验「外链数量没被本轮改多 + 深链代码确实内联在 HTML 本体」，不能把既有事实判成退化。 */
  const fs = require('fs');
  const expected = { '力学实验台.html': 0, '声学实验台.html': 2, '光学实验台.html': 3, '串并联电路-实验台.html': 1 };
  const externals = Object.keys(expected).map(f => {
    const s = fs.readFileSync(path.join(__dirname, f), 'utf8');
    return { f, n: (s.match(/<script src=/g) || []).length, inline: /function tocDeepExp/.test(s) };
  });
  ok('2.8 力学交付仍零外链；四套外链数量与当前口径一致，且四套深链代码都内联在 HTML 本体',
    externals.every(x => x.n === expected[x.f] && x.inline), JSON.stringify(externals));""",
"""  /* 三份旧独立课件已单文件化：四套正式交付一律零外链，运行时脚本同位置内联。
   * 判据验「零外链 + 必需的内联块都在 + 深链代码确实内联在 HTML 本体」。 */
  const fs = require('fs');
  const expected = { '力学实验台.html': 0, '声学实验台.html': 0, '光学实验台.html': 0, '串并联电路-实验台.html': 0 };
  const NEED_INLINE = { '声学实验台.html': ['acoustics-engine.js', 'inquiry-core.js'],
    '光学实验台.html': ['inquiry-core.js', 'optics-engine.js', 'optics-elements.js'],
    '串并联电路-实验台.html': ['inquiry-core.js'] };
  const externals = Object.keys(expected).map(f => {
    const s = fs.readFileSync(path.join(__dirname, f), 'utf8');
    return { f, n: (s.match(/<script src=/g) || []).length, inline: /function tocDeepExp/.test(s),
      blocks: (NEED_INLINE[f] || []).every(j => s.includes('<script data-inline="' + j + '">')) };
  });
  ok('2.8 四套正式交付一律零外链、运行时脚本同位内联，且四套深链代码都内联在 HTML 本体',
    externals.every(x => x.n === expected[x.f] && x.inline && x.blocks), JSON.stringify(externals));""", 'expected')

# 6) 光学：眼睛与视力矫正
once('_test_physics_eye_vision.cjs',
"""  ok('8.3 光学课件两个外链脚本都在、元件画法层与内核分层',
    html.includes('<script src="optics-engine.js"></script>') && html.includes('<script src="optics-elements.js"></script>'));""",
"""  /* 等价迁移：单文件化后两个运行时脚本不再外链，改为同位内联；分层仍是一份源码两块。 */
  ok('8.3 光学课件零外链，元件画法层与内核各自一块内联、分层不变',
    !/<script src=/.test(html)
    && html.includes('<script data-inline="optics-engine.js">')
    && html.includes('<script data-inline="optics-elements.js">')
    && html.includes('<script data-inline="inquiry-core.js">'));""", 'cond')

# 7) 声学：乐器波形
once('_test_physics_instrument_wave.cjs',
"""  ok('0.12 单文件交付仍是零新增外链（声学原本 2 个外链脚本）',
    (ac.match(/<script src=/g) || []).length === 2 && (toc.match(/<script src=/g) || []).length === 0);""",
"""  /* 等价迁移：声学原本 2 个外链脚本已同位内联，尺子从「数量不变」收紧到「零外链 + 两块都在」。 */
  ok('0.12 单文件交付零外链：声学两块运行时脚本同位内联、目录仍零外链',
    !/<script src=/.test(ac) && /<script data-inline="acoustics-engine\\.js">/.test(ac)
    && /<script data-inline="inquiry-core\\.js">/.test(ac) && !/<script src=/.test(toc));""", 'cond')

# 8) 光学：投影片
once('_test_physics_lens_projector.cjs',
"""  ok('8.6 光学课件仍走外链脚本形态，不误套力学 9 份零外链打包口径',
    (html.match(/<script src="/g) || []).length === 3
    && html.includes('src="optics-elements.js"') && html.includes('src="optics-engine.js"')
    && html.includes('src="inquiry-core.js"'));""",
"""  /* 等价迁移：光学课件已单文件化，不再保留 3 个外链；三块运行时脚本同位内联。 */
  ok('8.6 光学课件已单文件化，与力学打包交付同为「零外链 + 运行时脚本内联」口径',
    !/<script src=/.test(html)
    && html.includes('<script data-inline="optics-elements.js">')
    && html.includes('<script data-inline="optics-engine.js">')
    && html.includes('<script data-inline="inquiry-core.js">'));""", 'cond')

# 9) 声学：烛焰
once('_test_physics_sound_energy.cjs',
"""  ok('0.7 单文件交付仍是零新增外链（声学原本 2 个外链脚本）',
    (AC && (ac.match(/<script src=/g) || []).length === 2) && (toc.match(/<script src=/g) || []).length === 0);""",
"""  /* 等价迁移：声学原本 2 个外链脚本已同位内联，尺子从「数量不变」收紧到「零外链 + 两块都在」。 */
  ok('0.7 单文件交付零外链：声学两块运行时脚本同位内联、目录仍零外链',
    AC && !/<script src=/.test(ac) && /<script data-inline="acoustics-engine\\.js">/.test(ac)
    && /<script data-inline="inquiry-core\\.js">/.test(ac) && !/<script src=/.test(toc));""", 'cond')

# 10) 统一交互 126
once('_test_physics_ui126.cjs',
"""  ok('1.2 三套独立课件：真按钮分档、宿主给 actionIds、挂载块内联，不新增外链',""",
"""  ok('1.2 三套独立课件：真按钮分档、宿主给 actionIds、挂载块内联，零外链单文件',""", 'name')
once('_test_physics_ui126.cjs',
"""        &&t.includes('<script src="inquiry-core.js"></script>')
        &&!t.includes('<script src="_126_ui_block.js">')})""",
"""        &&t.includes('<script data-inline="inquiry-core.js">')
        &&!/<script src=/.test(t)
        &&!t.includes('<script src="_126_ui_block.js">')})""", 'cond')

print('MIG 534 DONE')
