# LAYOUT-SHIM: SD=scripts, ROOT=project root
import os as _os
SD=_os.path.dirname(_os.path.abspath(__file__))
ROOT=_os.path.dirname(SD)
# -*- coding: utf-8 -*-
"""第128节判据侧等价迁移：只更新当前目录口径，不改物理判据。
106+19=125；19-19=0；力学59+15=74、声学9+1=10、光学13、电路25+3=28。
"""
import glob,io,os
B=ROOT
RULES=[
 ('106 个已做实验','125 个已做实验'),('106 个已做','125 个已做'),
 ('106 个实验','125 个实验'),('106 条深链','125 条深链'),
 ('还没做 19 条','还没做 0 条'),('待补演示 19 条','待补演示 0 条'),
 ('待补 19 条','待补 0 条'),('19 条待补','0 条待补'),
 ('课本演示还没做\\s*19\\s*条','课本演示还没做\\s*0\\s*条'),
 ('gap === 19','gap === 0'),('=== 106','=== 125'),('===106','===125'),
 ("includes('106')","includes('125')"),('/19 条/.test(t.stats)','/0 条/.test(t.stats)'),
 ('groups.mech.length === 59','groups.mech.length === 74'),
 ('groups.ac.length === 9','groups.ac.length === 10'),
 ('groups.cir.length === 25','groups.cir.length === 28'),
 ('力学 59 / 声学 9 / 光学 13 / 电路 25','力学 74 / 声学 10 / 光学 13 / 电路 28'),
 ("['mech', '力学 59']","['mech', '力学 74']"),
 ("['ac', '声学 9']","['ac', '声学 10']"),
 ("['cir', '电路 25']","['cir', '电路 28']"),
 ('待补演示 23→19，18.1/18.2/18.4','待补演示 23→19→0，18.1/18.2/18.4'),
 ('逐条打开 64 个已做实验的 ?exp= 网址','逐条打开目录里全部已做实验的 ?exp= 网址'),
 ('/* 106 条深链逐条：','/* 125 条深链逐条：'),
 ('ok(\'1.2 106 条深链逐条真打开','ok(\'1.2 125 条深链逐条真打开'),
 # 第二波：完整实验台与主题单文件的真实总数，仍由浏览器实测值决定。
 ('59 个实验','74 个实验'),('59 实验','74 实验'),('59 个任务','74 个任务'),
 ('59 关','74 关'),('59 猜想题','74 猜想题'),('59 张讲解卡','74 张讲解卡'),
 ('59／9／13','74／10／13'),('=== 59','=== 74'),('===59','===74'),("['all', 59]","['all', 74]"),
 ('pressure: [5, 12]','pressure: [15, 13]'),
 ("{ topic:'pressure', file:'力学-压强.html',      name:'压强',     exps:5, elems:12, matter:false }",
  "{ topic:'pressure', file:'力学-压强.html',      name:'压强',     exps:15, elems:13, matter:false }"),
 ("{ topic:'innerEnergy', file:'物理-内能.html',    name:'内能',     exps:2, elems:5, matter:false }",
  "{ topic:'innerEnergy', file:'物理-内能.html',    name:'内能',     exps:7, elems:6, matter:false }"),
 ('压强主题 5','压强主题 15'),('pf.exps === 5','pf.exps === 15'),
 ('pressureFile.exps === 5','pressureFile.exps === 15'),
 ('16 张实验卡','19 张实验卡'),('十六张卡','十九张卡'),
 ('init.tabs===16','init.tabs===19'),('base.cards===16','base.cards===19'),
 ('10 个实验入口（9 实验 + 自由搭建）','11 个实验入口（10 实验 + 自由搭建）'),
 ('9 个实验 + 自由搭建','10 个实验 + 自由搭建'),('9 实验 + 自由搭建','10 实验 + 自由搭建'),
 ('9 关带猜想','10 关带猜想'),('完整 9 实验','完整 10 实验'),
 ("await page.locator('#expTabs .exp-tab').count() === 10","await page.locator('#expTabs .exp-tab').count() === 11"),
 ("await page.locator('#quests .quest').count() === 9","await page.locator('#quests .quest').count() === 10"),
 ("await page.locator('.guess-box').count() === 9","await page.locator('.guess-box').count() === 10"),
 ('plain.a.expKeys.length === 10','plain.a.expKeys.length === 11'),
 ('plain.a.quests === 9','plain.a.quests === 10'),
 ("document.querySelectorAll('#quests .quest').length === 9","document.querySelectorAll('#quests .quest').length === 10"),
 ('full.tabs === 10 && full.quests === 9','full.tabs === 11 && full.quests === 10'),
 ('讲解页 9 个验证按钮','讲解页 10 个验证按钮'),
 ("await page.locator('[data-verify]').count() === 9","await page.locator('[data-verify]').count() === 10"),
 # 第127节只新增一个共用元件注册项：68+1=69；不把15套装置误算成15种元件。
 ('68 种器材','69 种器材'),('68 种元件','69 种元件'),('68 器材','69 器材'),
 ('length === 68','length === 69'),('length===68','length===69'),
 ('cells===68','cells===69'),('.types === 68','.types === 69'),('.elems === 68','.elems === 69'),
 # 第三波全量回归补网：仍是同一份真实目录/主题数量与顺序，不改物理判定。
 ("[ALL, '', true, 59], [ALL, 'no_such_experiment', true, 59]","[ALL, '', true, 74], [ALL, 'no_such_experiment', true, 74]"),
 ('(host.match(/viewOf:\\(p,sol,m,frame\\)/g)||[]).length===31','(host.match(/viewOf:\\(p,sol,m,frame\\)/g)||[]).length===32'),
 ("'timbre','instrumentWave','echo'","'timbre','instrumentWave','noiseWave','echo'"),
 ("document.querySelectorAll('#expTabs [data-exp]').length === 10","document.querySelectorAll('#expTabs [data-exp]').length === 11"),
 ('仍是完整 10 实验 + 自由搭建、9 关','11 个入口（10 实验 + 自由搭建）、10 关'),
 ('仍是完整 10 实验 + 自由搭建','11 个入口（10 实验 + 自由搭建）'),
 ('restricted.every(x => x.before === 9','restricted.every(x => x.before === 10'),
 ('sbBefore === 9','sbBefore === 10'),('第二章已做实验卡 8 → 9','第二章已做实验卡 9 → 10'),
 ('pressureFile.exps === 15 && pressureFile.elems === 12','pressureFile.exps === 15 && pressureFile.elems === 13'),
 ('pf.exps === 15 && pf.elems === 12','pf.exps === 15 && pf.elems === 13'),
 ("pf.keys.join(',') === 'pressure,liquidPressure,atmosPressure,waterTricks,fluidFlow'",
  "pf.keys.join(',') === 'pressure,plasticBagWater,liquidPressure,sideHoleJets,waterTricks,fluidFlow,magdeburg,suctionCup,testTubeRise,bottleCollapse,atmosPressure,paperBlow,funnelPingpong,wingLift,boatsSpray'"),
 ("(await tp.locator('.exp-tab').count()) === 5","(await tp.locator('.exp-tab').count()) === 15"),
 ("(await tp.locator('#buildPalette .pcell').count()) === 12","(await tp.locator('#buildPalette .pcell').count()) === 13"),
 ("base.keys.indexOf('fluidFlow') === base.keys.length - 30","base.keys.indexOf('fluidFlow') === base.keys.length - 43"),
 ('压强主题 15 实验 12 器材','压强主题 15 实验 13 器材'),
 ('元件注册表 68 种：','元件注册表 69 种：'),
 ('《力学-压强》单文件 5 实验 / 12 器材','《力学-压强》单文件 15 实验 / 13 器材'),
 ('压强主题换成 9.2 单杯开孔后是 5 个实验 / 12 种器材','压强主题新增课本演示后是 15 个实验 / 13 种器材'),
 ('压强主题单文件 5 个实验 / 12 种器材','压强主题单文件 15 个实验 / 13 种器材'),
]
changed=[]
paths=glob.glob(os.path.join(B,'_test_*.cjs'))+glob.glob(os.path.join(B,'_test_*.js'))
for p in paths:
 with io.open(p,'r',encoding='utf-8',newline='') as f:s=f.read()
 old=s
 for a,b in RULES:s=s.replace(a,b)
 if s!=old:
  with io.open(p,'w',encoding='utf-8',newline='') as f:f.write(s)
  changed.append(os.path.basename(p))
# 回读：当前判据里不许再拿106/19当目录真值；历史23→19的说明允许保留。
stale=[]
for p in paths:
 with io.open(p,'r',encoding='utf-8',newline='') as f:s=f.read()
 for token in ['106 个实验','106 个已做','106 条深链','还没做 19 条','待补演示 19 条',
               '待补 19 条','19 条待补','gap === 19','=== 106','===106',"includes('106')",
               'groups.mech.length === 59','groups.ac.length === 9','groups.cir.length === 25']:
  if token in s:stale.append((os.path.basename(p),token))
print('迁移文件数',len(changed))
for n in changed:print(' ',n)
print('旧口径残留',stale)
assert not stale,'判据侧仍有旧目录口径'
print('OK 第128节判据等价迁移：125个实验、0条待补演示')
