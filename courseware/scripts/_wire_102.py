# LAYOUT-SHIM: SD=scripts, ROOT=project root
import os as _os
SD=_os.path.dirname(_os.path.abspath(__file__))
ROOT=_os.path.dirname(SD)
# -*- coding: utf-8 -*-
"""第一百零二节幂等接线：把章内学习链源块作为独立 <script> 追加到分层源码末尾。
不改主脚本任何一行，不改 InquiryCore / 内核 / 元件层；重跑只会打印 skip。"""
import os, io, sys
D =ROOT
SRC = os.path.join(D, '力学实验台-分层源码.html')
BLOCK = os.path.join(D, '_102_chain_block.js')
MARK = '<!-- 第一百零二节：章内学习链 -->'

OLD_NOTE = """  emptyRecordsNote:()=>state.exp==='kinetic'
    ?'还没有记录。点「开始实验」跑完一组，能用的一组会自动记在这里。'
    :null,"""
NEW_NOTE = """  emptyRecordsNote:()=>state.exp==='kinetic'
    ?'还没有记录。点「开始实验」跑完一组，能用的一组会自动记在这里。'
    /* 第一百零二节：本章四条是定性观察，通用话术「测几组取平均值」会把学生
     * 往算平均数上带；空表提示改成「按过渡提问记这一组＋记一组对照」。 */
    :(E.I100_KINDS&&E.I100_KINDS.includes(state.exp)
      ?'还没有记录。按上面「本章这条链」里的过渡提问，把教材这一组观察记下来；对照的那一组也要记，后面自己写结论要用。'
      :null),"""
# 单课条原来写死「换一课请回初中物理实验室」，与新增的「接着做下一课」自相矛盾。
OLD_HINT = """      +'<span class="single-lesson-hint">换一课请回初中物理实验室</span></div>';"""
NEW_HINT = """      +`<span class="single-lesson-hint">${(E.I100_KINDS&&E.I100_KINDS.includes(SINGLE_LESSON))
        ?'本章内点上面「本章这条链」的环切换；其它课回初中物理实验室'
        :'换一课请回初中物理实验室'}</span></div>`;"""

def main():
    html = io.open(SRC, encoding='utf-8').read()
    block = io.open(BLOCK, encoding='utf-8').read()
    if OLD_NOTE in html:
        html = html.replace(OLD_NOTE, NEW_NOTE, 1)
        io.open(SRC, 'w', encoding='utf-8', newline='').write(html)
        print('wire emptyRecordsNote -> 力学实验台-分层源码.html')
    else:
        assert NEW_NOTE in html, '空表提示既不是旧版也不是新版，接线前请核对'
        print('skip emptyRecordsNote (already wired)')
    if OLD_HINT in html:
        html = html.replace(OLD_HINT, NEW_HINT, 1)
        io.open(SRC, 'w', encoding='utf-8', newline='').write(html)
        print('wire single-lesson hint -> 力学实验台-分层源码.html')
    else:
        assert NEW_HINT in html, '单课提示既不是旧版也不是新版，接线前请核对'
        print('skip single-lesson hint (already wired)')
    html = io.open(SRC, encoding='utf-8').read()
    if MARK in html:
        # 源块改了要能重新同步：只替换这一个 script 块的内容。
        a = html.index(MARK)
        b = html.index('</script>', a) + len('</script>')
        new = MARK + '\n<script>\n' + block + '\n</script>'
        if html[a:b] == new:
            print('skip chain block (already synced)')
        else:
            io.open(SRC, 'w', encoding='utf-8', newline='').write(html[:a] + new + html[b:])
            print('sync chain block -> 力学实验台-分层源码.html')
    else:
        # 追加在最后一个 </script> 之后（主脚本已执行完，能读到 I100_KEYS / SINGLE_LESSON）。
        pos = html.rfind('</script>')
        assert pos > 0, '找不到主脚本结尾'
        cut = pos + len('</script>')
        add = '\n' + MARK + '\n<script>\n' + block + '\n</script>\n'
        io.open(SRC, 'w', encoding='utf-8', newline='').write(html[:cut] + add + html[cut:])
        print('wire chain block -> 力学实验台-分层源码.html')
    h = io.open(SRC, encoding='utf-8').read()
    assert h.count(MARK) == 1, '标记重复'
    assert 'data-i102-chain' in h, '横条没进来'
    assert h.index(MARK) > h.index('InquiryCore.init({'), '横条插到了主脚本前面'
    print('WIRE 102 DONE')

if __name__ == '__main__':
    main()
