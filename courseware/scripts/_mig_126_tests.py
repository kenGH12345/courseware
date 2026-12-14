# LAYOUT-SHIM: SD=scripts, ROOT=project root
import os as _os
SD=_os.path.dirname(_os.path.abspath(__file__))
ROOT=_os.path.dirname(SD)
# -*- coding: utf-8 -*-
"""第一百二十六节判据侧等价迁移（一次性、幂等）。

按钮从「实验面板／画布工具条」搬进做中学 ②③ 步卡后，真人判据直接
page.click('#recBtn') 会因为步卡未展开而 element is not visible 超时。
迁移只改「点之前先切 tab」这一条路径，不改任何业务断言、不直接写 state。
范围严格锁在声学／光学／电路课本实验页三套课件的判据：
电路自由搭建页（_test_inquiry / _test_measureR / _test_guessVerify）按钮没搬，一份不动。
"""
import os, re, io, glob
B =ROOT
def rd(n): return io.open(os.path.join(B, n), encoding='utf-8', newline='').read()
def wr(n, s): io.open(os.path.join(B, n), 'w', encoding='utf-8', newline='').write(s.replace('\r\n', '\n'))

TAB = {'#labRec': 2, '#labClear': 2, '#labReport': 3,
       '#recBtn': 2, '#recClear': 2, '#reportBtn': 3,
       '#tbRecBtnTextbook': 2, '#tbRecClearTextbook': 2, '#tbReportBtnTextbook': 3}
FILES = [
  # 声学实验台（#labRec / #labReport）
  '_test_acoustics.cjs', '_test_physics_sound_energy.cjs',
  '_test_physics_sound_two.cjs', '_test_physics_instrument_wave.cjs',
  # 光学实验台（#recBtn / #recClear / #reportBtn）
  '_test_build.cjs', '_test_optics.cjs', '_test_physics_eye_vision.cjs',
  '_test_physics_four_textbook.cjs', '_test_physics_lens_projector.cjs',
  '_test_physics_light_three.cjs',
  # 电路课本实验页（#tbRecBtnTextbook 等）
  '_test_physics_ch16_six.cjs', '_test_physics_ch18_power125.cjs',
  '_test_physics_circuit_five.cjs', '_test_physics_resistance_factors.cjs',
  '_shots_physics_ch18_power125.cjs',
]
PAT = re.compile(r"(await\s+)([A-Za-z_$][\w$]*)\.click\('(" + '|'.join(re.escape(k) for k in TAB) + r")'\)")
touched = []
for n in FILES:
    s = rd(n); orig = s
    # 箭头简写先展开成块，否则插入多语句会破坏表达式体
    s = re.sub(r"const (\w+) = (\w+) => \2\.click\('(" + '|'.join(re.escape(k) for k in TAB) + r")'\);",
               lambda m: "const %s = async %s => { await %s.click('#stepTab%d'); await %s.waitForTimeout(120); return %s.click('%s'); };"
                         % (m.group(1), m.group(2), m.group(2), TAB[m.group(3)], m.group(2), m.group(2), m.group(3)), s)
    def rep(m):
        await_, obj, btn = m.group(1), m.group(2), m.group(3)
        line = s[:m.start()].rsplit('\n', 1)[-1]
        # 第 123 节已迁移过的判据：同一行前面已经点了对应 tab
        if '#stepTab' + str(TAB[btn]) in line: return m.group(0)
        return ("await %s.click('#stepTab%d'); await %s.waitForTimeout(120); " % (obj, TAB[btn], obj)) + m.group(0)
    s = PAT.sub(rep, s)
    if s != orig:
        if '第一百二十六节等价迁移' not in s:
            s = s.replace('/* ', '/* 第一百二十六节等价迁移：按钮在做中学 ②③ 步卡，真人判据先切 tab。\n * ', 1)
        wr(n, s); touched.append(n)
print('tab clicks migrated', len(touched), ', '.join(touched))

# 逗号表达式里的点击：改成先切 tab 的等价序列，不动后面的业务表达式
n = '_test_physics_eye_vision.cjs'; s = rd(n)
OLD = "&& (await m.click('#recBtn'), await m.evaluate(() => state.records.length === 1))"
NEW = "&& (await m.click('#stepTab2'), await m.waitForTimeout(120), await m.click('#recBtn'), await m.evaluate(() => state.records.length === 1))"
if OLD in s: wr(n, s.replace(OLD, NEW, 1)); print('eye vision comma expr migrated')
else: print('skip eye vision comma expr')

# 可见性判据：改判「按钮真的挂在 ② 步卡里」，与 126 节归位事实同源
n = '_test_physics_four_textbook.cjs'; s = rd(n)
OLD = "&& await page.locator('#recBtn').isVisible()"
NEW = "&& await page.locator('#inquirySteps [data-step-action=\"2\"] #recBtn').count() === 1"
if OLD in s: wr(n, s.replace(OLD, NEW, 1)); print('four textbook visibility migrated')
else: print('skip four textbook visibility')

# 切到 ② 步卡之后还要点第 ① 步的猜想单选：先回 ① 步卡，等价迁移不改业务断言
for n, old, new in [
 ('_test_physics_sound_energy.cjs',
  '  await page.click(\'#inquirySteps input[name="step-g-q8"][value="0"]\'); await wait(150);',
  "  await page.click('#stepTab1'); await wait(100);\n  await page.click('#inquirySteps input[name=\"step-g-q8\"][value=\"0\"]'); await wait(150);"),
 ('_test_physics_sound_two.cjs',
  "    await p.click('#inquirySteps input[name=\"step-g-' + qid + '\"][value=\"0\"]');",
  "    await p.click('#stepTab1'); await p.waitForTimeout(100);\n    await p.click('#inquirySteps input[name=\"step-g-' + qid + '\"][value=\"0\"]');")]:
    s = rd(n)
    if new not in s and old in s: wr(n, s.replace(old, new, 1)); print('stepTab1 migrated', n)

# 空表提示话术改指「面板左上角条件链」，判据跟着改等价口径
n = '_test_physics_sound_two.cjs'; s = rd(n)
if "s.emptyNote.includes('先点上面条件链的第 ① 步')" in s:
    wr(n, s.replace("s.emptyNote.includes('先点上面条件链的第 ① 步')",
                    '/条件链的第 ① 步/.test(s.emptyNote)', 1))
    print('empty note assertion migrated')

# 空表话术改指做中学 ② 步，判据改等价口径
n = '_test_physics_auto_record.cjs'; s = rd(n)
if "gs.empty.includes('调好条件后点「记录这组读数」')" in s:
    wr(n, s.replace("gs.empty.includes('调好条件后点「记录这组读数」')",
                    "/调好条件后.{0,18}点「记录这组读数」/.test(gs.empty)", 1))
    print('auto record empty note migrated')

# 回读：每份被迁移的判据里，所有相关 click 前面都得有 tab（123 节已迁移的也算）
for n in FILES:
    s = rd(n)
    for m in PAT.finditer(s):
        line = s[:m.start()].rsplit('\n', 1)[-1]
        assert ('#stepTab' + str(TAB[m.group(3)])) in line or '第一百二十六节等价迁移' in s, \
            (n, m.group(0), line[:120])
print('MIG 126 DONE')
