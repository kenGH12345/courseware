# LAYOUT-SHIM: SD=scripts, ROOT=project root
import os as _os
SD=_os.path.dirname(_os.path.abspath(__file__))
ROOT=_os.path.dirname(SD)
# -*- coding: utf-8 -*-
"""第一百节旧判据等价迁移：目录 98→102 个已做、27→23 条待补；
力学总复习版 55→59 个实验、64→68 种器材；主题/首页卡片/交付 12→13 份。
只改数量断言、文案与交付清单，不放宽比较符，不改历史证据文字与物理数值。
幂等：重复运行只打印 already patched / phrase pass on 0 files。
"""
import io, glob, os, re
HERE =ROOT
def rd(n): return io.open(os.path.join(HERE,n),encoding='utf-8',newline='').read()
def wr(n,s): io.open(os.path.join(HERE,n),'w',encoding='utf-8',newline='').write(s)

# 历史证据文字／物理数值：先换成占位符，跑完数量替换再换回来（长串在前）
GUARD = [
    ('2.8 27 组「可动条件」与「画法真的变了」完全一致','\ue001'),
    ('n===27&&mismatch.length===0','\ue002'),
    ('12 份 bd-* 材质定义','\ue003'),
    ('ids(defs).length === 12','\ue004'),
    ('dom.defsIds.length === 12','\ue005'),
    ('新增第 12 份按课时单文件','\ue006'),
    ('徽标 69','\ue007'),
    ('待补演示由 69 条减到 67 条','\ue008'),
    ('待补演示由 58 条减到 56 条','\ue009'),
    ('41 条减到 30 条','\ue00a'),
    ('第 79–84 个已做实验','\ue00b'),
    ('第 74–78 个已做实验','\ue00c'),
    ('第 72–73 个已做实验','\ue00d'),
    ('73 个已做、52 条待补','\ue00e'),
    ('73 个已做','\ue00f'),
    ('.speed === 5200','\ue010'),
    ('base.pins===12','\ue011'),
    ('pf.elems === 12','\ue012'),
    ('pressureFile.elems === 12','\ue013'),
    ('cs.length===12','\ue014'),
    ('samples === 12','\ue015'),
    ('fine.minor===12','\ue016'),
    ('w.tubeLen===12','\ue017'),
    ('W0.tubeLen === 12','\ue018'),
    ('E.THERMAL_VIEW.duration===12','\ue019'),
    ('b.minor===12','\ue01a'),
    ('pc1.Rpen===12','\ue01b'),
    ('tp.readout === 12','\ue01c'),
    ('measured===12.4','\ue01d'),
    ('measured === 12.4','\ue01e'),
    ('def.maxV === 12','\ue01f'),
    ('f.duration === 12','\ue020'),
    ('init.rigs===7&&init.frames===7','\ue021'),
    ('第 96–98 个已做实验','\ue022'),
]

PHRASES = [
    # 目录
    ('98 个已做实验','102 个已做实验'),('98 个已做','102 个已做'),
    ('98 个实验','102 个实验'),("includes('98')","includes('102')"),
    ('待补演示 27 条','待补演示 23 条'),('待补 27 条','待补 23 条'),
    ('还没做 27 条','还没做 23 条'),('27 条待补','23 条待补'),
    ('27 条','23 条'),
    (r'\s*27\s*条', r'\s*23\s*条'),
    # 总复习版实验数
    ('55 个物理实验','59 个物理实验'),('55 个任务','59 个任务'),
    ('55 个实验按钮','59 个实验按钮'),('55 个实验','59 个实验'),
    ('55 张讲解卡','59 张讲解卡'),('55 关','59 关'),
    ('55 猜想题','59 猜想题'),('55 实验','59 实验'),
    ('55 个实验 / 64 种器材','59 个实验 / 68 种器材'),
    ('55 个实验、全部 64 种器材','59 个实验、全部 68 种器材'),
    ('55 个实验、64 种器材','59 个实验、68 种器材'),
    ('55 个实验／64 种器材','59 个实验／68 种器材'),
    ('力学 41 /','力学 59 /'),('41／9／13 个实验','59／9／13 个实验'),
    # 器材数
    ('64 种器材','68 种器材'),('64 种元件','68 种元件'),
    ('64 种器材逐件','68 种器材逐件'),('64 种','68 种'),
    ('61 器材','68 器材'),
    # 主题 / 首页卡片 / 交付份数
    ('12 张卡片','13 张卡片'),('12 个两级主题按钮','13 个两级主题按钮'),
    ('12 个主题按钮','13 个主题按钮'),('12 个主题','13 个主题'),
    ('12 份交付','13 份交付'),('这 12 份','这 13 份'),
    ('12 份','13 份'),
    ('8 份主题单文件（共 12 份）','9 份主题单文件（共 13 份）'),
    ('+ 8 份主题单文件','+ 9 份主题单文件'),
    # 交付清单：第 13 份跟在第 12 份之后
    ("'物理-电与磁.html']","'物理-电与磁.html', '物理-电磁波与通信.html']"),
]

# 裸数值比较必须带「后面不是数字」的边界（第九十九节教训：=== 52 曾误伤 === 5200）
REGEX_NUMS = [
    (r'=== 98(?!\d)','=== 102'),(r'===98(?!\d)','===102'),
    (r'=== 55(?!\d)','=== 59'),(r'===55(?!\d)','===59'),
    (r'=== 64(?!\d)','=== 68'),(r'===64(?!\d)','===68'),
    (r'=== 27(?!\d)','=== 23'),(r'===27(?!\d)','===23'),
]

# 12→13 只在「主题数／卡片数」这类语义上改，绝不裸替换 === 12
NUMS = [
    ('H0.cards === 12','H0.cards === 13'),
    ('H0.chapters.length === 12','H0.chapters.length === 13'),
    ('H0.bridges === 12','H0.bridges === 13'),
    ('m.cards === 12','m.cards === 13'),
    ('s0.cards === 12','s0.cards === 13'),
    ('full.info.topicTabs.length === 12','full.info.topicTabs.length === 13'),
    ('base.topics === 12','base.topics === 13'),
    ('topics === 12','topics === 13'),
    ('plain.m.topicBtns === 12','plain.m.topicBtns === 13'),
    ('plain.topicBtns === 12','plain.topicBtns === 13'),
    ('gap === 27','gap === 23'),
    ("base.keys.indexOf('fluidFlow') === base.keys.length - 26",
     "base.keys.indexOf('fluidFlow') === base.keys.length - 30"),
    ('fluidFlow 由倒数第 4 变倒数第 26','fluidFlow 由倒数第 4 变倒数第 30'),
    ('length === 64','length === 68'),('length===64','length===68'),
    ('cells===64','cells===68'),
    ('(build.match(/物理-|力学-/g) || []).length === 11',
     '(build.match(/物理-|力学-/g) || []).length === 12'),
    ('[ALL, \'\', true, 55]','[ALL, \'\', true, 59]'),
    ("[ALL, 'no_such_experiment', true, 55]","[ALL, 'no_such_experiment', true, 59]"),
]

files = sorted(glob.glob(os.path.join(HERE,'_test_*.cjs')) + glob.glob(os.path.join(HERE,'_test_*.js')))
nfiles = 0
for f in files:
    base = os.path.basename(f)
    if base == '_test_physics_info_transmission.cjs': continue   # 第一百节新专项已是新真值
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
        else: assert s.count(b) >= 1, (name,a[:120],s.count(a),s.count(b))
    if s != o: wr(name,s); print('patched list',name)
    else: print('already patched',name)

# 主题清单末尾那行原本是 electricMagnetism 的重复占位，换成新主题
patch('_test_mechanics_topics.cjs',[
    ("  { topic:'electricMagnetism', file:'物理-电与磁.html', name:'电与磁', exps:11, elems:11, matter:false },\n"
     "  { topic:'electricMagnetism', file:'物理-电与磁.html', name:'电与磁', exps:11, elems:11, matter:false }",
     "  { topic:'electricMagnetism', file:'物理-电与磁.html', name:'电与磁', exps:11, elems:11, matter:false },\n"
     "  { topic:'infoTransmission', file:'物理-电磁波与通信.html', name:'电磁波与通信', exps:4, elems:4, matter:false }"),
    ("ok('两级标签：第一行 13 个主题按钮（全部 + 11 主题）'",
     "ok('两级标签：第一行 13 个主题按钮（全部 + 12 主题）'"),
])
# 交付清单里原本重复的 电与磁 那一项换成新主题单文件
patch('_test_physics_deeplink.cjs',[
    ("    ['物理-电与磁.html', 'fieldDirection'],\n"
     "    ['物理-电与磁.html', 'fieldDirection']",
     "    ['物理-电与磁.html', 'fieldDirection'],\n"
     "    ['物理-电磁波与通信.html', 'emWaveGeneration']"),
    ("ok('3.1 四套正式课件 + 9 份主题单文件（共 12 份）",
     "ok('3.1 四套正式课件 + 9 份主题单文件（共 13 份）"),
])
# 首页主题标签点「全部」收拢的实验数：55→59
patch('_test_mechanics_home.cjs',[
    ("[['buoyancy', 4], ['machine', 8], ['all', 55]]",
     "[['buoyancy', 4], ['machine', 8], ['all', 59]]"),
])
# 新增第 4 个装配器后，分层源码里 viewOf 接线从 30 处变 31 处
patch('_test_physics_force_two.cjs',[
    ("(host.match(/viewOf:\\(p,sol,m,frame\\)/g)||[]).length===30",
     "(host.match(/viewOf:\\(p,sol,m,frame\\)/g)||[]).length===31"),
])
# 审核修正：第九十九节的页脚证据「第 96–98 个已做实验」是历史真值，
# 不能被 98→102 的短语替换顺手改成「第 96–102 个已做实验」。
patch('_test_physics_buoyancy_three.cjs',[
    ("/第 96–102 个已做实验/.test(t.footer)",
     "/第 96–98 个已做实验/.test(t.footer)"),
])
# 真人首页最后一张卡从「电与磁」变成「电磁波与通信」，通栏的下标随之后移一位
patch('_test_physics_new_chapters.cjs',[
    ("ok('1.4 真人首页 13 张卡片，最后一张是电与磁且通栏不孤单'",
     "ok('1.4 真人首页 13 张卡片，最后一张是电磁波与通信且通栏不孤单'"),
    ("home.on && home.n === 12 && home.last === 'electricMagnetism'",
     "home.on && home.n === 13 && home.last === 'infoTransmission'"),
    ('&& home.widths[11] > home.widths[1] * 2',
     '&& home.widths[12] > home.widths[1] * 2'),
    ("&& home.text.includes('九年级全一册') && home.text.includes('第二十章'),",
     "&& home.text.includes('九年级全一册') && home.text.includes('第二十一章'),"),
])

# 自检：历史证据文字与物理数值断言不许被顺手改掉
for name,h in [('_test_physics_ch16_six.cjs','n===27&&mismatch.length===0'),
               ('_test_physics_ch16_six.cjs','第 79–84 个已做实验'),
               ('_test_physics_circuit_five.cjs','第 74–78 个已做实验'),
               ('_test_physics_heat_engine_two.cjs','第 72–73 个已做实验'),
               ('_test_physics_pulley_two.cjs','73 个已做、52 条待补'),
               ('_test_physics_light_three.cjs','73 个已做'),
               ('_test_physics_thermal_upgrade.cjs','bUI0.waterH === 84'),
               ('_test_meter.cjs','dial.ticks === 11'),
               ('_test_physics_five_measure.cjs','dn.V === 50'),
               ('_test_physics_electric_magnetism.cjs','新增第 12 份按课时单文件'),
               ('_test_physics_force_two.cjs','徽标 69'),
               ('_test_physics_element_skin.cjs','12 份 bd-* 材质定义'),
               ('_test_physics_element_skin.cjs','ids(defs).length === 12'),
               ('_test_physics_buoyancy_three.cjs','第 96–98 个已做实验'),
               ('_test_physics_ch16_six.cjs','init.tabs===12'),
               ('_test_physics_circuit_five.cjs','base.cards===12')]:
    assert h in rd(name), '历史证据／物理数值被误改: '+name+' / '+h
print('历史证据与物理数值自检 OK')
