# LAYOUT-SHIM: SD=scripts, ROOT=project root
import os as _os
SD=_os.path.dirname(_os.path.abspath(__file__))
ROOT=_os.path.dirname(SD)
# -*- coding: utf-8 -*-
"""第九十四节：把五课配置化接线写进电路课件（幂等，可重复运行）。"""
import io, os, re, sys
D =ROOT
P = os.path.join(D, '串并联电路-实验台.html')
s = io.open(P, encoding='utf-8').read()
orig = s

def once(anchor, repl, label):
    global s
    n = s.count(anchor)
    assert n == 1, 'anchor count %d != 1: %s | %s' % (n, label, anchor[:70])
    s = s.replace(anchor, repl, 1)
    print('wired:', label)

def block(name):
    return io.open(os.path.join(D, name), encoding='utf-8').read()

def core_tag():
    """单文件化后 inquiry-core.js 已内联；历史接线链按 data-inline 块找等价锚点。"""
    if '<script src="inquiry-core.js"></script>' in s:
        return '<script src="inquiry-core.js"></script>'
    m = re.search(r'<script data-inline="inquiry-core\.js">[\s\S]*?</script>', s)
    assert m, '单文件化后找不到 inquiry-core 内联块作锚点'
    return m.group(0)

css = block('_94_host_css.txt')
tab = block('_94_host_html.txt')
section = block('_94_host_section.txt')
js = block('_94_host_block.js')
engine = io.open(os.path.join(D, 'circuit-engine.js'), encoding='utf-8').read()
elements = io.open(os.path.join(D, 'circuit-elements.js'), encoding='utf-8').read()

# 1) CSS 追加到原有 </style> 前
if '第九十四节：课本实验页' not in s:
    once('</style>', css + '</style>', 'CSS')

# 2) 页签按钮
if 'data-view="textbook"' not in s and '<button class="tab" data-view="quest">动手闯关</button>' in s:
    once('<button class="tab" data-view="quest">动手闯关</button>',
         '<button class="tab" data-view="quest">动手闯关</button>' + tab, '页签按钮')

# 3) 课本实验页 section：插到 view-quest 之后、wrap 结束 </div> 之前
if 'id="view-textbook"' not in s:
    tag = core_tag()
    anchor = '</section>\n</div>\n\n' + tag
    once(anchor, '</section>\n' + section + '</div>\n\n' + tag, '课本实验页')

# 3b) 左侧章节说明不能钉死第十五章：稳定锚点由 TB94.renderLessonMeta() 按当前课更新。
# 已有课件只迁移这两行，不整段替换 section，保留第 126 节的按钮与步骤条归位。
old_chapter = '<h3>课本实验 · 第十五章</h3>'
new_chapter = '<h3 id="tbChapter">课本实验</h3>'
old_note = '<p class="tip-small">这五课按人教版 2024 九全 15.1／15.2／15.5 的教材演示与实验做，点卡片换课；从课本目录进来只显示这一课。</p>'
new_note = '<p class="tip-small" id="tbChapterNote"></p>'
if old_chapter in s:
    once(old_chapter, new_chapter, '动态章节标题锚点')
else:
    assert s.count(new_chapter) == 1, '动态章节标题锚点缺失'
if old_note in s:
    once(old_note, new_note, '动态章节说明锚点')
else:
    assert s.count(new_note) == 1, '动态章节说明锚点缺失'

# 4) 两份分层源码内联进交付（外链数量保持 1，不新增外链）
engine_tag = '<script id="circuit-engine-inline">\n' + engine + '\n</script>'
elements_tag = '<script id="circuit-elements-inline">\n' + elements + '\n</script>'
if 'circuit-engine-inline' not in s:
    tag = core_tag()
    once(tag, tag + '\n' + engine_tag + '\n' + elements_tag,
         '内联内核与元件层')
else:
    s = re.sub(r'<script id="circuit-engine-inline">[\s\S]*?</script>', lambda m: engine_tag, s, count=1)
    s = re.sub(r'<script id="circuit-elements-inline">[\s\S]*?</script>', lambda m: elements_tag, s, count=1)
    print('wired: 内联源码已刷新')

# 5) currentExperiment() 优先认课本实验页
if 'window.__TB94__&&window.__TB94__.active' not in s:
    once('function currentExperiment(){\n',
         'function currentExperiment(){\n'
         '  /* 第九十四节：课本实验页的五种记录表由 currentExperiment 告诉公共骨架 */\n'
         '  if(window.__TB94__&&window.__TB94__.active)return window.__TB94__.expOf();\n',
         'currentExperiment 分支')

# 6) InquiryCore.init 配置化接线
if 'questForKind:kind=>' not in s:
    once("  container:{dataPanel:'#dataPanel',reportHost:'#reportHost',quests:'#quests',status:'#status',recBtn:'#recBtn',recClear:'#recClear',reportBtn:'#reportBtn'},",
         "  container:{dataPanel:'#dataPanel',reportHost:'#reportHost',quests:'#quests',status:'#status',"
         "recBtn:'#recBtn',recClear:'#recClear',reportBtn:'#reportBtn',steps:'#inquirySteps'},",
         'container.steps')
    once('  prompt:conclusionPrompt,\n',
         '  prompt:(kind,rec)=>(window.__TB94__&&window.__TB94__.has(kind))'
         '?window.__TB94__.promptFor(kind,rec):conclusionPrompt(kind,rec),\n'
         '  questForKind:kind=>window.__TB94__?window.__TB94__.questForKind(kind):undefined,\n'
         '  stepRecordReady:(kind,rec)=>window.__TB94__&&window.__TB94__.has(kind)'
         '?window.__TB94__.stepRecordReady(kind,rec):rec.length>=2,\n'
         '  canRecord:()=>window.__TB94__?window.__TB94__.canRecord():null,\n'
         '  stepHint:kind=>window.__TB94__&&window.__TB94__.has(kind)'
         '?\'按教材步骤做一步，再点「记录这组读数」；换规格多做几次。\':\'\',\n',
         '做中学钩子')
    once('  readSample:()=>{\n',
         '  readSample:()=>{\n'
         '    if(window.__TB94__&&window.__TB94__.active)return window.__TB94__.readSample();\n',
         'readSample 分支')
    once('  gearList:()=>{\n',
         '  gearList:()=>{\n'
         '    if(window.__TB94__&&window.__TB94__.active)return window.__TB94__.gearList();\n',
         'gearList 分支')
    once('  onRecord:()=>recalc()\n',
         '  onRecord:()=>{if(window.__TB94__&&window.__TB94__.active)window.__TB94__.renderFrame();else recalc()}\n',
         'onRecord 分支')

# 7) switchView 分支
if "__TB94__.active=(v==='textbook')" not in s:
    once("  if(v==='lab')setTimeout(()=>{render()},0);\n}",
         "  if(v==='lab')setTimeout(()=>{render()},0);\n"
         "  /* 第九十四节：课本实验页与旧实验台共用同一个 InquiryCore，只换数据与图表宿主 */\n"
         "  if(window.__TB94__){\n"
         "    window.__TB94__.active=(v==='textbook');\n"
         "    if(v==='textbook'){\n"
         "      InquiryCore.setDataHost('#dataPanelTextbook','#reportHostTextbook');\n"
         "      const ch=window.__TB94__.chartFor(window.__TB94__.expOf());\n"
         "      if(ch)InquiryCore.setChart(ch);\n"
         "      InquiryCore.renderSteps();\n"
         "      window.__TB94__.renderAll();\n"
         "    }else{\n"
         "      InquiryCore.setDataHost('#dataPanel','#reportHost');\n"
         "      InquiryCore.setChart({x:'I',y:'U',xLabel:'I / A',yLabel:'U / V',"
         "title:'U–I 关系图（横轴 I/A，纵轴 U/V，数字对应上表次数）'});\n"
         "    }\n"
         "  }\n}",
         'switchView 分支')

# 8) 宿主配置块插入到最后一个 </script> 前
if '第九十四节 · 九全第十五章五条课本演示' not in s:
    idx = s.rfind('</script>')
    assert idx > 0
    s = s[:idx] + '\n' + js + '\n' + s[idx:]
    print('wired: 宿主配置块')
else:
    # 第一百二十五节审核修正：\n+ 把块前累积的空行一起吃掉再补回恰好一个，
    # 否则接线链每重跑一次课件就多一个空行，永远不是同一份字节。
    s = re.sub(r'\n+/\* =+\n \* 第九十四节 · 九全第十五章五条课本演示[\s\S]*?\n</script>',
               lambda m: '\n' + js + '\n</script>', s, count=1)
    print('wired: 宿主配置块已刷新')

# TB94.has
if 'TB94.has=' not in s:
    s = s.replace('TB94.expOf=()=>TB94.exp;',
                  'TB94.expOf=()=>TB94.exp;\nTB94.has=k=>Object.prototype.hasOwnProperty.call(EXPS94,k);', 1)

io.open(P, 'w', encoding='utf-8').write(s)
print('host bytes', len(orig), '->', len(s))
