/* 第一百二十七节：第九章与第十三章 15 条课本演示的配置化宿主。
 * 只装配内核帧、元件和公共做中学；物理不在宿主重算，步骤不另造下拉。 */
const F127_KEYS=E.F127_KINDS.slice();
const F127_DEF={
  plasticBagWater:{name:'塑料袋装水会胀起来',chapter:'9.2 液体的压强',guess:'f127g01',
    gear:['密封塑料袋','方形冰块','水'],cols:['教材步骤','袋中物质','侧面外鼓 / %'],
    prompt:'比较冰块与熔化后的水：袋子侧面形状有什么不同？这一现象能说明水对容器哪个方向有压强？',
    hint:'先记方形冰块在袋中的样子，再点塑料袋让冰熔化，过程结束后记第二组。'},
  sideHoleJets:{name:'侧壁不同高度小孔喷水',chapter:'9.2 液体的压强',guess:'f127g02',
    gear:['侧壁三孔塑料瓶','孔塞','水','接水盘','刻度尺'],cols:['时间 / s','液面 / m','上孔水深 / m','上孔流速 / (m/s)','上孔落点 / m','中孔水深 / m','中孔流速 / (m/s)','中孔落点 / m','下孔水深 / m','下孔流速 / (m/s)','下孔落点 / m'],
    prompt:'先用同一时刻的三孔数据比较水深与孔口初速，再比较同一孔前后两次记录。落点除了水深还受什么高度影响？结论不要超出这套装置。',
    hint:'点孔塞开始放水；放水中可记一个时刻，再继续到结束记第二个时刻。两次记录要能看到液面与同一孔读数的变化。'},
  magdeburg:{name:'马德堡半球实验',chapter:'9.3 大气压强',guess:'f127g03',
    gear:['马德堡半球','抽气机','进气阀','右拉环'],cols:['教材步骤','抽气次数 / 次','内部压强 / kPa','压强差 / kPa','大气压力估算 / N','右拉环拉力 / N','是否拉开'],
    prompt:'比较抽气后未拉开与开阀进气后容易分开的两组：内外压强差怎样变？大气压在这里起了什么作用？',
    hint:'连续点抽气泵，逐次看内压下降；拖右拉环试拉并记录；再点进气阀，等内外压强接近后重新拖右拉环并记录。',
    defaults:{pumpStrokes:0,pull:0,valve:'off',ventFrom:101,opened:false}},
  suctionCup:{name:'吸盘扎孔后自动脱落',chapter:'9.3 大气压强',guess:'f127g04',
    gear:['吸盘挂钩','光滑板','细针','钩码'],cols:['教材步骤','钩码质量 / g','内部压强 / kPa','内外压强差 / kPa','压紧力 / N','总重 / N','吸盘状态'],
    prompt:'比较挂码后仍压附与扎孔后脱落的两组：压紧力和总重各怎样变？是谁把吸盘压在板上？',
    hint:'先点钩码挂上负载并记录，再用细针扎孔；看空气进入、压紧力变小，直到不足以承担总重后再记录。',
    defaults:{mass:0}},
  testTubeRise:{name:'小试管在大试管里上升',chapter:'9.3 大气压强',guess:'f127g05',
    gear:['大试管','小试管','水','旋转手柄'],cols:['教材步骤','插入深度 / mm','小试管位置变化 / mm','管口滑出 / mm','运动方向','水下流 / %'],
    prompt:'比较深插爬升与浅插未爬升的两组：水向哪里流，小试管向哪里运动？这条定性演示不能代替受力定量计算。',
    hint:'先拖小试管调深度，点旋转手柄倒置，再点小试管松手；深插记一组后回第一步改浅插，再做一组对照。',
    defaults:{depth:45,inverted:false}},
  bottleCollapse:{name:'热水瓶倒掉后旋紧瓶盖变瘪',chapter:'9.3 大气压强',guess:'f127g06',
    gear:['可形变塑料瓶','热水杯','瓶盖'],cols:['教材步骤','瓶内温度 / ℃','瓶内压强 / kPa','瓶壁凹陷 / %','瓶盖状态','操作阶段'],
    prompt:'比较旋紧未冷却、冷却变瘪、开盖恢复三组：瓶内压强和瓶壁形状怎样变？为什么瓶壁向内凹又能恢复？',
    hint:'按画面顺序点热水杯、瓶身、瓶盖；旋紧先记一组，点瓶身冷却后记第二组，最后点瓶盖通气，恢复后记第三组。',
    defaults:{hot:false,emptied:false,capped:false,cooled:false,open:false}}, 
  paperBlow:{name:'向竖直放置的两张纸中间吹气',chapter:'9.5 流体压强与流速的关系',guess:'f127g07',
    gear:['两张纸','支架','吹气口'],cols:['教材步骤','吹气口','中间风速 / (m/s)','两纸间距 / mm','纸的运动'],
    prompt:'比较吹气靠拢与停吹恢复两组：纸向哪边运动？用中间与外侧空气的流速、压强差异解释。',
    hint:'先点吹气口并记靠拢的一组，再点同一吹气口停止，等纸恢复后记第二组。',
    defaults:{on:false,restore:false}},
  funnelPingpong:{name:'倒置漏斗吹乒乓球',chapter:'9.5 流体压强与流速的关系',guess:'f127g08',
    gear:['倒置漏斗','乒乓球','托球的手','吹气口'],cols:['教材步骤','托球的手','气流速度 / (m/s)','球的高度变化 / mm','球是否被托住'],
    prompt:'手松开后，无风、风速不足与气流足够时乒乓球分别怎样运动？手托与气流托住是不是同一种作用？',
    hint:'点吹气口切换无风、弱风、强风，点托球的手松开；三种气流都在松手后各记一组，比较球是否下落。12 m/s 只是课件演示分界。',
    defaults:{flow:'off',hand:true}},
  wingLift:{name:'机翼升力模型',chapter:'9.5 流体压强与流速的关系',guess:'f127g09',
    gear:['机翼模型','支架','风机','黄色迎角手柄'],cols:['教材步骤','迎角 / °','来流速度 / (m/s)','上方流速 / (m/s)','下方流速 / (m/s)','上下压强差 / Pa','升力 / N','机翼升高 / mm'],
    prompt:'比较无风与有风，再改变迎角：流线、上下压强差、升力与机翼位置怎样同步变化？这些示意数值能说明到哪一步？',
    hint:'先记无风组；点风机并看完记第一组，再拖黄色手柄换一个迎角，重新看完记第二组。比较两个有风组的流线、压强差和升力。',
    defaults:{on:false,angle:8}},
  boatsSpray:{name:'向两只小船中间喷水',chapter:'9.5 流体压强与流速的关系',guess:'f127g10',
    gear:['两只小船','水槽','喷水器'],cols:['教材步骤','中间喷水速度 / (m/s)','初始中心距 / mm','当前中心距 / mm','船速 / (mm/s)','过程'],
    prompt:'向两船中间喷水后，它们怎样加速、减速并相碰？运动过程中的力与速度各怎样变化？',
    hint:'拖动任一只船调初始中心距，先记静止组；点喷水器，看加速、停喷后的减速与相碰，结束后再记一组。若停喷前已相碰，回第一步调大间距重做。',
    defaults:{gap:260}},
  inkDiffusion:{name:'墨水在不同温度的两杯水中的扩散',chapter:'13.2 分子动理论的初步知识',guess:'f127g11',
    gear:['等量冷水与热水','红墨水','两支滴管'],cols:['扩散时间 / s','冷水温 / ℃','热水温 / ℃','冷水扩散半径 / mm','热水扩散半径 / mm','是否搅拌'],
    prompt:'只比较同一时刻、不搅拌的两杯：扩散范围有什么不同？温度与分子无规则运动剧烈程度有什么关系？',
    hint:'点任一滴管，两杯会同时各滴一滴并同步计时；等 30 s 课堂演示结束再记录。'},
  leadBond:{name:'两块铅块的结合',chapter:'13.2 分子动理论的初步知识',guess:'f127g12',
    gear:['两块铅','刮刀','钩码'],cols:['教材步骤','接触面处理','钩码质量 / g','是否保持结合'],
    prompt:'处理与未处理接触面的两组结果有什么不同？哪一组支持分子间存在引力？为什么不能把未处理组也归纳成同一结论？',
    hint:'点刮刀处理接触面，再点铅块压紧、点钩码检验；回到第一步，不点刮刀直接压紧并挂码，留一组对照。'},
  compressionIgnition:{name:'空气被压缩时内能增大（压缩点火）',chapter:'13.3 内能',guess:'f127g13',
    gear:['厚壁玻璃筒','活塞','疏松干燥脱脂棉'],cols:['教材步骤','压缩方式','体积比 V0/V','估算末温 / ℃','脱脂棉'],
    prompt:'快压与慢压两组的估算末温和脱脂棉现象有什么不同？外界对气体做功与散热各起什么作用？',
    hint:'先选迅速压下，点活塞并观察、记录；回到第一步改缓慢压下再做一组。由教师按安全规范做真实演示。'},
  airExpansionWork:{name:'空气推动瓶塞时内能减少',chapter:'13.3 内能',guess:'f127g14',
    gear:['广口瓶','少量水','瓶塞','打气筒'],cols:['教材步骤','打气增加气压 / kPa','瓶塞是否跳起','气体温度 / ℃','瓶口现象'],
    prompt:'瓶塞跳起前后，气体温度与瓶口现象怎样变？气体对谁做功？白雾是不是水蒸气本身？',
    hint:'点打气筒两次，先记打气后的状态；再点瓶塞让它跳起，观察白雾后记第二组。'},
  sensorSpecificHeat:{name:'用传感器比较不同物质的比热容',chapter:'13.1 热量 比热容',guess:'f127g15',
    gear:['两支试管：等质量水与食用油','铁架台与铁夹','双温度探头','数据采集器与计算机','同一红外加热器'],cols:['采集时间 / s','装置','计算机记录','质量 / kg','初温 / ℃','水温 / ℃','油温 / ℃','水升温 / ℃','油升温 / ℃','同步采样点 / 个'],
    prompt:'等质量、同初温、相同加热条件与相同时间下，两支试管的温升有何不同？据此怎样比较吸热本领？实验控制了哪些量？',
    hint:'先点计算机开始记录，再点同一红外加热器；等 60 s 课堂演示结束，记录完整曲线对应的这一组。',
    defaults:{recording:false}},
};
function f127MakeExp(k,D){
  const defaults=()=>Object.assign({step:E.F127_STEPS[k][0][0],pace:'fast',prepared:false,gauge:0},D.defaults||{});
  return {name:D.name,gear:D.gear,solveKind:k,defaults:defaults(),
    controls:[{key:'step',label:D.chapter+' · 教材步骤',options:E.F127_STEPS[k]}],
    solve:p=>E.f127Solve(k,p),sample:(p,r)=>r.values,
    liveSample:(p,r,m,f)=>E.f127Record(k,f),
    scene:()=>[{id:'f127rig',type:'f127Rig',x:0,y:0}],
    viewOf:(p,sol,m,frame)=>({f127rig:{frame:frame||(sol&&sol.frame)||E.f127Frame(k,p,null)}}),
    frameOf:(p,m)=>m?E.f127Frame(k,p,m.u):E.f127Frame(k,p,null),
    liveValues:(p,sol,m,f)=>f.readout,
    readoutValues:p=>E.f127Frame(k,p||defaults(),null).readout,
    motion:{duration:p=>E.f127Duration(k,p||defaults()),resume:'▶ 继续',
      enabled:p=>E.f127Frame(k,p||defaults(),null).rig.canRun,
      hint:p=>'直接点画面里的器材完成这一步；再点同一器材可暂停或继续。'},
    status:r=>r.text,aux:()=>''};
}
const EXPS127={};
F127_KEYS.forEach(k=>{EXPS127[k]=f127MakeExp(k,F127_DEF[k])});
Object.assign(EXPS,EXPS127);
(function(){
  const orders={pressure:['pressure','plasticBagWater','liquidPressure','sideHoleJets','waterTricks','fluidFlow','magdeburg','suctionCup','testTubeRise','bottleCollapse','atmosPressure','paperBlow','funnelPingpong','wingLift','boatsSpray'],
    innerEnergy:['sensorSpecificHeat','specificHeat','inkDiffusion','leadBond','thermalMotion','compressionIgnition','airExpansionWork']};
  Object.keys(orders).forEach(key=>{const t=TOPICS.find(x=>x.key===key);if(!t)return;
    t.exps=orders[key].filter(k=>EXPS[k]);
    t.elements=['f127Rig'].concat((t.elements||[]).filter(x=>x!=='f127Rig'));
  });
})();
function f127Chart(k,tail){
  const M={
    plasticBagWater:{x:'melt',y:'侧面外鼓 / %',xLabel:'熔化进度（0—1）',yLabel:'侧面外鼓 / %',title:'侧面外鼓 — 熔化进度 '+tail},
    sideHoleJets:{x:'t',y:'range',xLabel:'放水时间 t / s',yLabel:'下孔落点 R / m',xUnit:'s',yUnit:'m',title:'下孔落点 — 放水时间 '+tail},
    magdeburg:{x:'pInside',y:'大气压力估算 / N',xLabel:'内部压强 / kPa',yLabel:'大气压力估算 / N',xUnit:'kPa',yUnit:'N',title:'大气压力估算 — 内部压强 '+tail},
    suctionCup:{x:'内外压强差 / kPa',y:'value',xLabel:'内外压强差 / kPa',yLabel:'压附为 1、脱落为 0',xUnit:'kPa',yUnit:'',title:'吸盘状态 — 内外压强差 '+tail},
    testTubeRise:{x:'num',y:'rise',xLabel:'本步位置变化量 / mm',yLabel:'已观察位置变化 / mm',xUnit:'mm',yUnit:'mm',title:'小试管位置变化记录 '+tail},
    bottleCollapse:{x:'瓶内压强 / kPa',y:'dent',xLabel:'瓶内压强 / kPa',yLabel:'瓶壁凹陷 / %',xUnit:'kPa',yUnit:'%',title:'瓶壁凹陷 — 瓶内压强 '+tail},
    paperBlow:{x:'speed',y:'gap',xLabel:'中间风速 / (m/s)',yLabel:'两纸间距 / mm',xUnit:'m/s',yUnit:'mm',title:'两纸间距 — 中间风速 '+tail},
    funnelPingpong:{x:'speed',y:'球的高度变化 / mm',xLabel:'气流速度 / (m/s)',yLabel:'球的高度变化 / mm',xUnit:'m/s',yUnit:'mm',title:'球的高度变化 — 气流速度 '+tail},
    wingLift:{x:'speed',y:'lift',xLabel:'来流速度 / (m/s)',yLabel:'升力 / N',xUnit:'m/s',yUnit:'N',title:'升力 — 来流速度 '+tail},
    boatsSpray:{x:'speed',y:'gap',xLabel:'中间喷水速度 / (m/s)',yLabel:'两船当前中心距 / mm',xUnit:'m/s',yUnit:'mm',title:'两船当前中心距 — 中间喷水速度 '+tail},
    inkDiffusion:{x:'t',y:'hot',xLabel:'扩散时间 / s',yLabel:'热水扩散半径 / mm',xUnit:'s',yUnit:'mm',title:'热水扩散半径 — 时间 '+tail},
    leadBond:{x:'num',y:'value',xLabel:'接触面处理为 1、未处理为 0',yLabel:'保持结合的钩码质量 / g',xUnit:'',yUnit:'g',title:'钩码检验 — 接触面处理 '+tail},
    compressionIgnition:{x:'估算末温 / ℃',y:'burn',xLabel:'估算末温 / ℃',yLabel:'脱脂棉燃烧为 1',xUnit:'℃',yUnit:'',title:'脱脂棉现象 — 估算末温 '+tail},
    airExpansionWork:{x:'gauge',y:'fog',xLabel:'打气增加气压 / kPa',yLabel:'白雾出现为 1',xUnit:'kPa',yUnit:'',title:'瓶口现象 — 打气增加气压 '+tail},
    sensorSpecificHeat:{x:'t',y:'waterT',xLabel:'采集时间 / s',yLabel:'水温 / ℃',xUnit:'s',yUnit:'℃',title:'水温 — 采集时间 '+tail}
  };
  return M[k]||M.plasticBagWater;
}
const F127_GUESS_TABLE={
  f127g01:{q:'袋中的方形冰熔化成水后，袋子侧面会…',options:['向外鼓起','保持原样','向里缩'],answer:0},
  f127g02:{q:'同一时刻，下孔上方的水深比上孔大，下孔处水流初速会…',options:['更大','更小','相同'],answer:0},
  f127g03:{q:'两半球内部抽气后，再向外拉会…',options:['更难拉开','更容易拉开','没有变化'],answer:0},
  f127g04:{q:'给压附在板上的吸盘扎一个小孔，吸盘会…',options:['脱落','压得更牢','一直不动'],answer:0},
  f127g05:{q:'大小试管倒置后松开小试管，小试管会…',options:['向上运动','向下运动','停在原处'],answer:0},
  f127g06:{q:'热水倒出后旋紧瓶盖，瓶子冷却时会…',options:['向内变瘪','向外鼓起','形状不变'],answer:0},
  f127g07:{q:'向两张竖直纸的中间吹气，两张纸会…',options:['相互靠近','相互分开','保持不动'],answer:0},
  f127g08:{q:'倒置漏斗中从管口向下吹气，乒乓球会…',options:['被托在漏斗口','一定立刻下落','熔化'],answer:0},
  f127g09:{q:'气流通过机翼模型后，模型会…',options:['向上运动','向下运动','保持不动'],answer:0},
  f127g10:{q:'向两只并排小船中间喷水，两船会…',options:['相互靠近','相互远离','保持不动'],answer:0},
  f127g11:{q:'等量冷热水同时各滴一滴墨水且不搅拌，热水中扩散会…',options:['更快','更慢','一样快'],answer:0},
  f127g12:{q:'两块铅的接触面刮平清洁、压紧并稍旋转后挂钩码，铅块会…',options:['保持结合','一定马上脱开','先熔化'],answer:0},
  f127g13:{q:'迅速压下活塞时，筒内气体温度会…',options:['升高','降低','不变'],answer:0},
  f127g14:{q:'瓶内气体推动瓶塞跳起后，气体内能会…',options:['减少','增大','不变'],answer:0},
  f127g15:{q:'等质量、同初温的水和食用油在相同加热条件下加热相同时间，食用油温升会…',options:['更大','更小','相同'],answer:0}
};
const F127_PROMPTS={},F127_HINTS={};
F127_KEYS.forEach(k=>{F127_PROMPTS[k]=F127_DEF[k].prompt;F127_HINTS[k]=F127_DEF[k].hint});
Object.assign(GUESS_OF_EXP,Object.fromEntries(F127_KEYS.map(k=>[k,F127_DEF[k].guess])));
Object.assign(PRESET_TOPIC,Object.fromEntries(F127_KEYS.map(k=>[k,E.F127_PRESSURE.includes(k)?'pressure':'innerEnergy'])));
