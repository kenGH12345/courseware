# LAYOUT-SHIM: SD=scripts, ROOT=project root
import os as _os
SD=_os.path.dirname(_os.path.abspath(__file__))
ROOT=_os.path.dirname(SD)
# -*- coding: utf-8 -*-
"""第128节目录归位：把已验收的19条课本演示接入统一E/C配置。
只改目录配置、入口数量与说明，不改任何物理规则；可重复执行。
"""
import os,re
B=ROOT
P=os.path.join(B,'初中物理实验室.html')
with open(P,'r',encoding='utf-8',newline='') as f:s=f.read()

BEGIN='  /* F128_TOC_19_BEGIN */'
END='  /* F128_TOC_19_END */'
BLOCK=BEGIN+"""
  /* 第一百二十七／一百二十八节：最后19条课本演示。键名与四套正式课件完全一致。 */
  ,noiseWave:{n:'噪声的波形图',f:'ac',k:'noiseWave',g:'音叉、泡沫塑料块、玻璃板、示波器（或计算机）',
    w:'分别点音叉与泡沫塑料块刮玻璃，在同一时间窗和峰值下比较波形有没有规则；再从环境保护角度判断有规则的声音何时也可能是噪声',tag:'波形、频率、重复误差与滚动均为课堂示意，不是真实声学采样'},
  plasticBagWater:{n:'塑料袋装水会胀起来',f:'mech',k:'plasticBagWater',g:'密封塑料袋、方形冰块、水',
    w:'先观察方形冰块在袋中的形状，再点塑料袋让冰熔化，比较侧面形状并判断水对容器哪个方向有压强',tag:'外鼓百分比是课堂示意量'},
  sideHoleJets:{n:'侧壁不同高度小孔喷水',f:'mech',k:'sideHoleJets',g:'侧壁三孔塑料瓶、孔塞、水、接水盘、刻度尺',
    w:'点孔塞放水，比较同一时刻三孔的水深、孔口初速与落点，再比较同一孔前后两个时刻；结论不要超出这套装置',tag:'流速与落点按理想化课堂模型计算，孔高与液面衰减过程同步呈现'},
  magdeburg:{n:'马德堡半球实验',f:'mech',k:'magdeburg',g:'马德堡半球、抽气机、两队拉力模型',
    w:'先观察半球内有空气时能否拉开，再抽气并让两侧队伍拉半球，比较内外压强差与所需拉力',tag:'面积、拉力与压强数值是课堂模型配置'},
  suctionCup:{n:'吸盘扎孔后自动脱落',f:'mech',k:'suctionCup',g:'吸盘挂钩、光滑板、细针',
    w:'先观察吸盘压附，再点中央扎孔，比较扎孔前后的内外压强差和吸盘状态',tag:'压强变化与形变动画是课堂示意'},
  testTubeRise:{n:'小试管在大试管里上升',f:'mech',k:'testTubeRise',g:'大试管、小试管、水',
    w:'先记小试管尚未放手的位置，再点试管倒置并松手，观察小试管实际向哪里运动；本课只作定性观察',tag:'位移与运动时间是课堂示意，不代替受力定量计算'},
  bottleCollapse:{n:'热水瓶倒掉后旋紧瓶盖变瘪',f:'mech',k:'bottleCollapse',g:'可形变塑料瓶、热水、瓶盖',
    w:'热水倒出、旋紧瓶盖后点瓶子冷却，比较瓶内压强和瓶壁形状的变化',tag:'冷却时间、压强与凹陷百分比为课堂示意量'},
  paperBlow:{n:'向竖直放置的两张纸中间吹气',f:'mech',k:'paperBlow',g:'两张纸、支架、气流',
    w:'先记两纸自然下垂的间距，再点两纸中间吹气，观察间距变化并从中间与外侧空气的流速、压强差异解释',tag:'风速、间距与运动幅度是课堂示意量'},
  funnelPingpong:{n:'倒置漏斗吹乒乓球',f:'mech',k:'funnelPingpong',g:'倒置漏斗、乒乓球、气流',
    w:'比较不吹气与从漏斗管向下吹气时乒乓球的运动，观察球能否被托住并解释上下方流速、压强差异',tag:'气流速度、球位移与受力为课堂示意'},
  wingLift:{n:'机翼升力模型',f:'mech',k:'wingLift',g:'机翼模型、支架、风源',
    w:'比较无风与有风时的机翼位置，结合上下表面气流读数判断升力方向',tag:'流线、速度、升力与位移均为课堂示意，不作空气动力学定量测量'},
  boatsSpray:{n:'向两只小船中间喷水',f:'mech',k:'boatsSpray',g:'两只小船、水槽、喷水器',
    w:'先记两船静止的间距，再向中间喷水，观察两船间距变化并从水流与压强差异解释',tag:'喷水速度、船间距和运动幅度为课堂示意量'},
  inkDiffusion:{n:'墨水在不同温度的两杯水中的扩散',f:'mech',k:'inkDiffusion',g:'等量冷水与热水、红墨水、两支滴管',
    w:'点任一滴管让两杯同时各滴一滴并同步计时，不搅拌，比较同一时刻两杯的扩散范围',tag:'扩散半径与课堂加速时间是示意量，粒子画面不是单个分子的真实轨迹'},
  leadBond:{n:'两块铅块的结合',f:'mech',k:'leadBond',g:'两块铅、刮刀、钩码',
    w:'先刮平清洁接触面、压紧并挂码检验；再做一组不处理接触面的对照，比较哪组能保持结合',tag:'钩码质量是课堂模型配置，不模拟分子间作用力的微观数值'},
  compressionIgnition:{n:'空气被压缩时内能增大（压缩点火）',f:'mech',k:'compressionIgnition',g:'厚壁玻璃筒、活塞、疏松干燥脱脂棉',
    w:'分别迅速与缓慢压下活塞，比较估算末温与脱脂棉现象，区分外界做功和散热的作用',tag:'末温按理想化课堂模型估算；真实演示由教师按安全规范操作'},
  airExpansionWork:{n:'空气推动瓶塞时内能减少',f:'mech',k:'airExpansionWork',g:'广口瓶、少量水、瓶塞、打气筒',
    w:'点打气筒两次，再点瓶塞让它跳起，比较瓶塞跳起前后的气体温度和瓶口现象；白雾不要当成水蒸气本身',tag:'气压、温度和白雾动画为课堂示意量'},
  sensorSpecificHeat:{n:'用传感器比较不同物质的比热容',f:'mech',k:'sensorSpecificHeat',g:'两支试管（等质量水与食用油）、铁架台与铁夹、双温度探头、数据采集器与计算机、同一红外加热器',
    w:'先点计算机开始记录，再点同一红外加热器同时加热两支试管；在等质量、同初温、相同加热条件和相同时间下比较温升与曲线',tag:'温度曲线、有效吸热功率和60秒采集过程是课堂示意，不冒充真实传感器数据'},
  currentVoltage:{n:'探究电流与电压的关系',f:'cir',k:'17.1 实验',d:'currentVoltage',g:'学生电源、10 Ω定值电阻、滑动变阻器、电压表、电流表、开关、导线',
    w:'先确认滑片在最大阻值处再闭合；保持定值电阻不变，直接拖滑片改变电压，至少记三组不同电压和电流，再自己归纳关系',tag:'电源、电阻和电表读数采用理想电路课堂模型；曲线只画学生亲手记录的数据'},
  currentResistance:{n:'探究电流与电阻的关系',f:'cir',k:'17.1 实验',d:'currentResistance',g:'学生电源、5／10／15／20 Ω定值电阻、滑动变阻器、电压表、电流表、开关、导线',
    w:'每次先断电换电阻，再闭合并真的拖滑片，把实际电压调回同一控制值后记录；至少比较三种电阻',tag:'3 V控制电压与电路参数是课堂模型配置；没重新调压的记录不能进入结论'},
  fuseAction:{n:'观察保险丝的作用',f:'cir',k:'19.1 演示',d:'fuseAction',g:'12 V低压电源、铅锑合金保险丝、正常负载、故障负载、开关、导线',
    w:'先记正常供电，再并入故障负载观察保险丝逐帧发热、熔断和用电器停止；更换前必须断电并撤掉故障负载',tag:'只用12 V低压模型，不仿真实接220 V市电；1 A熔断参数和发热速度是课堂示意'}
"""+END
pat=re.compile(re.escape(BEGIN)+r'[\s\S]*?'+re.escape(END))
anchor='\n};\n\n/* ============ 二、课本目录：章 → 节 → 实验／还没做的演示 ============ */'
if pat.search(s):s=pat.sub(lambda m:BLOCK,s,count=1)
else:
    assert s.count(anchor)==1,'E表收尾锚点不唯一'
    s=s.replace(anchor,'\n'+BLOCK+anchor,1)

LINES={
'2.4':"  {no:'2.4',n:'噪声的危害和控制',e:['noiseWave'],gap:[]},",
'9.2':"  {no:'9.2',n:'液体的压强',e:['liquidPressure','waterTricks','fluidFlow','plasticBagWater','sideHoleJets'],gap:[]},",
'9.3':"  {no:'9.3',n:'大气压强',e:['atmosPressure','magdeburg','suctionCup','testTubeRise','bottleCollapse'],gap:[]},",
'9.4':"  {no:'9.4',n:'跨学科实践：制作简易活塞式抽水机',old:'流体压强与流速的关系',e:[],gap:[]},",
'9.5':"  {no:'9.5',n:'流体压强与流速的关系',newOnly:true,e:['paperBlow','funnelPingpong','wingLift','boatsSpray'],gap:[]}",
'13.1':"  {no:'13.1',n:'热量 比热容',old:'分子热运动',e:['specificHeat','thermalMotion','sensorSpecificHeat'],gap:[]},",
'13.2':"  {no:'13.2',n:'分子动理论的初步知识',old:'内能',e:['inkDiffusion','leadBond'],gap:[]},",
'13.3':"  {no:'13.3',n:'内能',old:'比热容',e:['compressionIgnition','airExpansionWork'],gap:[]}",
'17.1':"  {no:'17.1',n:'电流与电压、电阻的关系',old:'电流与电压和电阻的关系',e:['currentVoltage','currentResistance'],gap:[]},",
'19.1':"  {no:'19.1',n:'安全用电',old:'家庭电路',e:['fuseAction'],gap:[]},"
}
for no,line in LINES.items():
    rx=re.compile(r'^  \{no:\''+re.escape(no)+r"',[^\n]*$",re.M)
    found=rx.findall(s)
    assert len(found)==1,no+'节目录行数量='+str(len(found))
    s=rx.sub(lambda m:line,s,count=1)

s,n=re.subn(r'>\d+ 个实验 · 点目录直接进实验台<','>125 个实验 · 点目录直接进实验台<',s,count=1)
assert n==1,'入口徽标未同步'
s=s.replace('还没做的演示与实践项目仍只有说明页，不假装有实验。','跨学科实践项目仍只有说明页，不假装有实验。')
with open(P,'w',encoding='utf-8',newline='') as f:f.write(s.replace('\r\n','\n'))

with open(P,'r',encoding='utf-8',newline='') as f:t=f.read()
for key in ['noiseWave','plasticBagWater','sideHoleJets','magdeburg','suctionCup','testTubeRise','bottleCollapse','paperBlow','funnelPingpong','wingLift','boatsSpray','inkDiffusion','leadBond','compressionIgnition','airExpansionWork','sensorSpecificHeat','currentVoltage','currentResistance','fuseAction']:
    assert len(re.findall(r'^  ,?'+key+r':\{',t,re.M))==1,key+'目录配置不是恰一份'
for no,line in LINES.items():assert line in t,no+'归位回读失败'
assert '>125 个实验 · 点目录直接进实验台<' in t
print('OK 19条目录配置归位；入口125，待补演示目标0（浏览器专项另验实际统计与深链）')
