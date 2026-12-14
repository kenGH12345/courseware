/* ==========================================================================
 * 第一百二十五节 · 九全第十八章《电功率》四条课本演示（内核层，纯函数）
 * --------------------------------------------------------------------------
 * 教材依据：〔教材规范性·人教版 2024 九全 18.1／18.2／18.4 电子课本演示原文、
 * 教材配套课件／教案／学案多来源一致，强〕
 *   18.2 演示「电功率」（图 18.2-1）：分别把一只 24 W 节能灯和一只 500 W 电吹风
 *     接在同样的电路里，比较电能表铝盘转动的快慢；转得快说明电流做功快，
 *     物理学里用电功率表示电流做功的快慢。目录灰卡把这一条挂在 18.1 节。
 *   18.2 演示「额定电压 额定功率」：取一个标有「36 V 25 W」的灯泡，接在 36 V
 *     电路中正常发光、24 V 发光较暗、40 V 发光强烈；在不同电压下同一个用电器的
 *     电功率不一样大，实际功率随它两端电压改变。灯泡亮度由实际功率决定（转换法）。
 *   18.4 演示「焦耳定律演示器」：两个透明容器内密封等量空气，各接 U 形管，
 *     液面高度差反映密闭空气温度变化（转换法）；甲图 5 Ω 与 10 Ω 串联，
 *     电流与通电时间相同，比较两侧 Δh；乙图两容器内电阻相同（5 Ω），
 *     在其中一个容器外并联一个 5 Ω 电阻分流，使 I₁=2I₂，比较两侧 Δh。
 *     控制变量法；结论：电流、时间相同时电阻越大产热越多，电阻、时间相同时
 *     电流越大产热越多。教材只给 Δh 大小关系，不给 Δh 与焦耳的换算系数。
 * 参考对标：〔用户提供的外部作品源码·《电学四项演示实验.html》，中〕
 *   只借交互、功能与课堂体验：画面内点开关断合电路、点用电器换负载、
 *   「自动对照：各通电 30 s／各加热 60 s」、演示时钟 1×/5×/10× 加速、
 *   先预测、状态徽标、实时读数、对照柱、实验记录表、到时自动记录、
 *   换组恢复相同初温、教师讲解、模型边界与免责；不照搬它的 canvas 四实验结构、
 *   四个实验页签、温度计＋单个容器的自创装置、12 W/800 W 与 2.5 V/0.30 A 数值。
 * 〔本项目工程判断·弱〕1200 r/(kW·h)、220 V、非线性 I–U 指数 0.65、
 *   等效热容 12 J/℃、Δh 换算系数 18 J/格、忽略散热、流动光点与辉光、
 *   时钟倍率与自动对照时长全是课堂示意量，画面／状态栏／读数如实标注，
 *   不是教材给的实测数据，也不进教材结论与结论闸门。
 * ========================================================================== */
const F125_TEXTBOOK=Object.freeze({
  meterDiscCompare:'18.2《电功率》演示「电功率」（图 18.2-1，目录灰卡挂在 18.1）：'
    +'分别把一只 24 W 节能灯和一只 500 W 电吹风接在同样的电路里，比较电能表铝盘转动的快慢；'
    +'铝盘转得快，说明电流做功快，转得慢说明电流做功慢。电流做功除了有多少之分，还有快慢之分，'
    +'物理学里用电功率表示电流做功的快慢，电功与时间之比叫电功率。'
    +'教材只给「比较铝盘转动快慢」的定性演示与两只用电器的额定功率，不给电能表表常数与实测转数。'
    +'真实市电实验只由教师按规范演示，学生不自行拆接 220 V 电路。',
  bulbVoltageBrightness:'18.2《电功率》演示「额定电压 额定功率」：'
    +'取一个标有「36 V 25 W」的灯泡，把它接在 36 V 的电路中正常发光；接在 24 V 的电路中发光较暗；'
    +'接在 40 V 的电路中发光强烈。实验表明，在不同电压下同一个用电器的电功率不一样大，'
    +'用电器实际的电功率随着它两端的电压而改变。用电器正常工作时的电压叫额定电压，'
    +'在额定电压下工作时的电功率叫额定电功率；灯泡亮度由实际功率决定，用亮度间接判断功率属转换法。'
    +'不同电压下的三次实际功率不能求平均值当作额定功率；高于额定电压只作短时观察。',
  jouleHeatR:'18.4《焦耳定律》演示「探究电热与电阻的关系」（焦耳定律演示器甲图）：'
    +'两个透明容器中密封着等量的空气，U 形管中液面高度的变化反映密闭空气温度的变化；'
    +'两容器中分别有 5 Ω 与 10 Ω 的电阻丝，把它们串联起来接到电源两端，通过两段电阻丝的电流相同，'
    +'通电相同时间，比较两个 U 形管中液面高度差 Δh。Δh 越大说明这一侧电阻丝产生的热量越多（转换法）；'
    +'改变滑动变阻器可换电流多做几次（控制变量法）。结论：在电流和通电时间相同的情况下，电阻越大，'
    +'这段电阻产生的热量越多。教材不给 Δh 与焦耳的换算系数。',
  jouleHeatI:'18.4《焦耳定律》演示「探究电热与电流的关系」（焦耳定律演示器乙图）：'
    +'两个透明容器中密封等量空气、各接 U 形管，两容器内的电阻丝阻值一样大（5 Ω）；'
    +'在其中一个容器的外部，将一个 5 Ω 电阻与这个容器内的电阻并联，因分流作用，'
    +'通过两容器中电阻丝的电流不同（I₁=2I₂）。在通电时间相同的情况下比较两个 U 形管液面高度差。'
    +'结论：在电阻和通电时间相同的情况下，通过一个电阻的电流越大，这个电阻产生的热量越多。'
    +'焦耳定律 Q=I²Rt 由焦耳经大量实验得出，电流变为 2 倍、其它条件不变时热量变为 4 倍，不是 2 倍。'
});
const F125_RULE=Object.freeze({
  meterDiscCompare:'电功率表示电流做功的快慢，等于电功与时间之比 P=W/t；相同时间内电能表铝盘转得越多，'
    +'说明消耗的电能越多、电流做功越快，用电器的电功率越大。比较「做功快慢」必须先规定相同时间。'
    +'电功（消耗电能多少）与电功率（消耗电能快慢）不是同一个物理量。',
  bulbVoltageBrightness:'在不同电压下同一个用电器的实际电功率不一样大，实际功率随它两端电压改变；'
    +'U实=U额时 P实=P额，正常发光；U实<U额时灯较暗；U实>U额时发光强烈且可能损坏。'
    +'灯泡亮度由实际功率决定，用亮度判断实际功率是转换法。额定功率只有一个，不能把三次实际功率求平均。',
  jouleHeatR:'电流通过导体产生的热量跟电流、电阻和通电时间都有关；在电流与通电时间相同时，'
    +'电阻越大产生的热量越多。用 U 形管液面高度差反映产热多少是转换法，只改变一个条件的是控制变量法。'
    +'焦耳定律 Q=I²Rt（电流做功全部转化为内能时 Q=W=UIt）。',
  jouleHeatI:'在电阻与通电时间相同时，通过电阻的电流越大，这个电阻产生的热量越多。'
    +'焦耳定律 Q=I²Rt：电流变为 2 倍，热量变为 4 倍；本页乙图一次通电就同时给出 I₁=2I₂ 的对照，'
    +'改变干路电流再跑一组，仍只改变电流。比较的是热量（或 Δh），不把末温度直接代入 Q=I²Rt。'
});
const F125_DEMO='模型边界：电能表表常数 1200 r/(kW·h)、220 V、灯泡非线性 I–U 示意模型、'
  +'等效热容 12 J/℃、Δh 换算 18 J/格、忽略散热、转数／功率／热量／液面格数与流动光点全是课堂示意量，'
  +'不是教材给的实测数据；演示时钟加速只缩短等待，不改变 Q=I²Rt 与 P=W/t；'
  +'亮度与辉光只是视觉映射，流动光点不是电子或空气分子的真实运动。仿真不替代真实实验与安全规范。';
const F125_STEPS=Object.freeze({
  meterDiscCompare:Object.freeze({observe:'① 观察电能表与铝盘',led:'② 只接 24 W 节能灯通电',
    dryer:'③ 换 500 W 电吹风通电',judge:'④ 相同时间比转数，自己写结论'}),
  bulbVoltageBrightness:Object.freeze({low:'① 接 24 V，看发光较暗',rated:'② 接 36 V，正常发光',
    high:'③ 接 40 V，发光强烈',judge:'④ 读三组 U、I、P，自己写结论'}),
  jouleHeatR:Object.freeze({check:'① 检查液面相平，5 Ω 与 10 Ω 串联',
    heat:'② 闭合开关，通电 60 s',compare:'③ 比较两侧 U 形管 Δh',judge:'④ 换电流再记一组，自己写结论'}),
  jouleHeatI:Object.freeze({check:'① 看清乙图：外并 5 Ω 分流，I₁=2I₂',
    heat:'② 闭合开关，通电 60 s',compare:'③ 比较两侧 U 形管 Δh',judge:'④ 换干路电流再记一组，自己写结论'})
});
const F125_KEYS=Object.freeze(['meterDiscCompare','bulbVoltageBrightness','jouleHeatR','jouleHeatI']);
const F125_APPLIANCE=Object.freeze({
  led:Object.freeze({key:'led',name:'24 W 节能灯',short:'节能灯',power:24}),
  dryer:Object.freeze({key:'dryer',name:'500 W 电吹风',short:'电吹风',power:500})
});
const F125_METER=Object.freeze({constant:1200,joulePerKWh:3600000,voltage:220,compareTime:30});
const F125_LAMP=Object.freeze({ratedU:36,ratedP:25,volts:Object.freeze([24,36,40]),
  word:Object.freeze({'24':'发光较暗','36':'正常发光','40':'发光强烈'})});
const F125_HEAT=Object.freeze({tEnd:60,capacity:12,initial:20,RA:5,RB:10,Rsame:5,
  dhPerJoule:1/18,currents:Object.freeze([0.3,0.6])});
const F125_SCALES=Object.freeze([1,5,10]);
const F125_DEFAULTS=Object.freeze({
  meterDiscCompare:Object.freeze({step:'observe',appliance:'led',on:false,t:0,timeScale:10,flowMode:'current',bars:{}}),
  bulbVoltageBrightness:Object.freeze({step:'low',U:24,on:true,t:0,flowMode:'current',bars:{}}),
  jouleHeatR:Object.freeze({step:'check',current:0.6,on:false,t:0,timeScale:10,flowMode:'current',bars:{}}),
  jouleHeatI:Object.freeze({step:'check',current:0.3,on:false,t:0,timeScale:10,flowMode:'current',bars:{}})
});
function f125Params(kind,p){
  p=p||{};const D=F125_DEFAULTS[kind]||{},steps=F125_STEPS[kind]||{};
  const q={step:pick(steps,p.step,Object.keys(steps)[0]),
    on:!!p.on,t:clamp(num(p.t,0),0,F125_METER.compareTime*1e6),
    timeScale:F125_SCALES.indexOf(Number(p.timeScale))>=0?Number(p.timeScale):10,
    flowMode:pick(F94_FLOW_MODES,p.flowMode,'current'),
    bars:p.bars&&typeof p.bars==='object'?p.bars:{}};
  if(kind==='meterDiscCompare')q.appliance=pick(F125_APPLIANCE,p.appliance,'led');
  if(kind==='bulbVoltageBrightness')q.U=clamp(Math.round(num(p.U,F125_LAMP.volts[0])),
    F125_LAMP.volts[0],F125_LAMP.volts[2]);
  if(kind==='jouleHeatR'||kind==='jouleHeatI')
    q.current=F125_HEAT.currents.indexOf(Number(p.current))>=0?Number(p.current)
      :(F125_DEFAULTS[kind]&&F125_DEFAULTS[kind].current)||F125_HEAT.currents[0];
  return Object.assign({},D,q);
}
function f125Common(kind,q,extra){
  return Object.assign({kind,...q,ruleText:F125_RULE[kind],textbook:F125_TEXTBOOK[kind],
    demo:F125_DEMO,stepName:F125_STEPS[kind][q.step],motion:null},extra);
}
/* 电能表：n = P·t·表常数/1 kW·h 的焦耳数；这是课堂示意模型，不是教材给的实测转数。 */
function f125MeterRevs(P,t){return P*t*F125_METER.constant/F125_METER.joulePerKWh}
function f125MeterRps(P){return P*F125_METER.constant/F125_METER.joulePerKWh}
function f125Bars(kind,q,rec){
  const out={};if(!rec||typeof rec!=='object')return out;
  Object.keys(rec).forEach(k=>{out[k]=clamp(num(rec[k],0),0,1e9)});
  return out;
}
function meterDiscFrame(p){
  const q=f125Params('meterDiscCompare',p),a=F125_APPLIANCE[q.appliance],
    tEnd=F125_METER.compareTime,t=clamp(q.t,0,tEnd),
    rps=f125MeterRps(a.power),revs=f125MeterRevs(a.power,t),energy=a.power*t,
    rpm=rps*60,discAngle=revs*2*Math.PI,
    flowU=q.on&&t>0&&t<tEnd?(t/tEnd):0,
    bars=f125Bars('meterDiscCompare',q,q.bars),
    maxBar=Math.max(bars.led||0,bars.dryer||0,1);
  const rig={appliance:q.appliance,applianceName:a.name,short:a.short,power:a.power,
    rps:f(rps,4),rpm:f(rpm,3),revs:f(revs,3),energy:f(energy,1),t:f(t,2),tEnd,
    on:q.on,discAngle:f(discAngle,3),flowU:f(flowU,3),flowMode:q.flowMode,
    bars,barMax:maxBar,barLed:f((bars.led||0)/maxBar*100,1),barDryer:f((bars.dryer||0)/maxBar*100,1),
    timeScale:q.timeScale,canRun:false,from:{}};
  const status=q.step==='observe'
    ?'① 先认同一只机械式电能表和铝盘上的红色标记，别急着通电；两只用电器分别是 24 W 节能灯与 500 W 电吹风。'
    :q.step==='judge'
      ?'④ 看记录表里两次相同时间的转数，比较两组读数，自己写结论。'
      :!q.on
        ?'开关断开，铝盘不转；点画面底部那只开关或「自动对照」开始通电计时（示意量）。'
        :'接入'+a.name+'通电 '+t.toFixed(1)+' s：铝盘转 '+revs.toFixed(2)+' r、转速 '
          +rpm.toFixed(1)+' r/min，消耗电能 '+energy.toFixed(0)+' J（示意量）；保持相同时间再换另一只。';
  return f125Common('meterDiscCompare',q,{rig,statusText:status,
    power:a.power,rps,rpm,revs,energy,t,tEnd,on:q.on});
}
/* 「36 V 25 W」灯泡：额定点 I=P/U，其余电压按近似非线性 I–U 示意模型给，亮度只从 P 推。 */
function f125LampCurrent(U){return (F125_LAMP.ratedP/F125_LAMP.ratedU)*Math.pow(U/F125_LAMP.ratedU,0.65)}
function bulbVoltageFrame(p){
  const q=f125Params('bulbVoltageBrightness',p),U=q.U,on=q.on,
    I=on?f125LampCurrent(U):0,P=U*I,
    ratio=clamp(P/F125_LAMP.ratedP,0,1.45),
    word=on?F125_LAMP.word[String(U)]:'不发光',
    bars=f125Bars('bulbVoltageBrightness',q,q.bars),
    maxBar=Math.max(bars['24']||0,bars['36']||0,bars['40']||0,1);
  const rig={U,I:f(I,3),P:f(P,3),ratedU:F125_LAMP.ratedU,ratedP:F125_LAMP.ratedP,
    ratio:f(ratio,3),word,on,flowU:on?0.55:0,flowMode:q.flowMode,
    bars,barMax:maxBar,
    bar24:f((bars['24']||0)/maxBar*100,1),bar36:f((bars['36']||0)/maxBar*100,1),
    bar40:f((bars['40']||0)/maxBar*100,1),canRun:false,from:{}};
  const status=q.step==='judge'
    ?'④ 三组 U、I、P 记全了再自己写结论：同一灯泡在不同电压下实际功率不一样大；'
      +'36 V 下的 25 W 才是额定功率，三次实际功率不能求平均。'
    :!on?'开关断开：U=I=P=0，灯不发光；点画面里的开关再读表。'
      :'接在 '+U+' V：'+word+'，电流 '+I.toFixed(3)+' A，实际功率 '+P.toFixed(2)
        +' W（P=UI，示意量）；'+(U===36?'等于额定电压，此时就是额定功率 25 W。'
          :U<36?'低于额定电压，实际功率小于额定功率。':'高于额定电压，只作短时观察，可能损坏灯泡。');
  return f125Common('bulbVoltageBrightness',q,{rig,statusText:status,U,I,P,word,on});
}
/* 甲图：5 Ω 与 10 Ω 串联，I、t 相同；Q=I²Rt，Δh 与 Q 成正比只是示意映射。 */
function f125HeatQ(I,R,t){return I*I*R*t}
function jouleHeatRFrame(p){
  const q=f125Params('jouleHeatR',p),H=F125_HEAT,t=clamp(q.t,0,H.tEnd),I=q.current,
    QA=f125HeatQ(I,H.RA,t),QB=f125HeatQ(I,H.RB,t),
    hA=QA*H.dhPerJoule,hB=QB*H.dhPerJoule,
    dTA=QA/H.capacity,dTB=QB/H.capacity,
    tempA=H.initial+dTA,tempB=H.initial+dTB,
    bars=f125Bars('jouleHeatR',q,q.bars),maxBar=Math.max(bars.a||0,bars.b||0,1);
  const rig={I,t:f(t,2),tEnd:H.tEnd,on:q.on,RA:H.RA,RB:H.RB,
    QA:f(QA,1),QB:f(QB,1),hA:f(hA,2),hB:f(hB,2),tempA:f(tempA,1),tempB:f(tempB,1),
    initial:H.initial,flowU:q.on&&t>0&&t<H.tEnd?t/H.tEnd:0,flowMode:q.flowMode,
    bars,barMax:maxBar,barA:f((bars.a||0)/maxBar*100,1),barB:f((bars.b||0)/maxBar*100,1),
    timeScale:q.timeScale,canRun:false,from:{}};
  const status=q.step==='check'
    ?'① 先检查两个 U 形管液面相平，看清 5 Ω 与 10 Ω 串联：通过两电阻丝的电流与通电时间相同（控制变量法）。'
    :q.step==='judge'
      ?'④ 比较记录表里几次 Δh，自己写结论；改变电流再跑一组，结论才更有说服力。'
      :!q.on?'开关断开，计时暂停；点两容器之间的开关或「自动对照」继续通电（示意量）。'
        :'通电 '+t.toFixed(1)+' s，I='+I.toFixed(2)+' A：5 Ω 侧 Δh='+hA.toFixed(2)
          +' 格、10 Ω 侧 Δh='+hB.toFixed(2)+' 格（示意量）；液面差大的一侧产热多。';
  return f125Common('jouleHeatR',q,{rig,statusText:status,I,t,QA,QB,hA,hB,tempA,tempB,on:q.on});
}
/* 乙图：容器内 5 Ω + 容器外并联 5 Ω 分流 ⇒ 左 I₁=I、右 I₂=I/2，一次通电即给出 4 倍对照。 */
function jouleHeatIFrame(p){
  const q=f125Params('jouleHeatI',p),H=F125_HEAT,t=clamp(q.t,0,H.tEnd),I=q.current,
    I1=I,I2=I/2,Q1=f125HeatQ(I1,H.Rsame,t),Q2=f125HeatQ(I2,H.Rsame,t),
    h1=Q1*H.dhPerJoule,h2=Q2*H.dhPerJoule,
    temp=H.initial+Q1/H.capacity,
    bars=f125Bars('jouleHeatI',q,q.bars),maxBar=Math.max(bars.low||0,bars.high||0,1);
  const rig={I,I1,I2,t:f(t,2),tEnd:H.tEnd,on:q.on,R:H.Rsame,
    Q1:f(Q1,1),Q2:f(Q2,1),h1:f(h1,2),h2:f(h2,2),temp:f(temp,1),initial:H.initial,
    flowU:q.on&&t>0&&t<H.tEnd?t/H.tEnd:0,flowMode:q.flowMode,
    bars,barMax:maxBar,barLow:f((bars.low||0)/maxBar*100,1),
    barHigh:f((bars.high||0)/maxBar*100,1),
    timeScale:q.timeScale,canRun:false,from:{}};
  const status=q.step==='check'
    ?'① 看清乙图：右容器外的 5 Ω 电阻分走一半电流，左容器 I₁=2I₂；两容器内电阻相同、通电时间相同。'
    :q.step==='judge'
      ?'④ 比较两组的 Q 与 Δh，自己写结论：电流变为 2 倍，热量变为 4 倍，不是 2 倍。'
      :!q.on?'开关断开，计时暂停；点容器左侧的开关或「自动对照：各加热 60 s」继续（示意量）。'
        :'通电 '+t.toFixed(1)+' s：左容器 '+I1.toFixed(2)+' A 产生 '+Q1.toFixed(0)
          +' J，右容器 '+I2.toFixed(2)+' A 产生 '+Q2.toFixed(0)+' J；左侧 Δh='
          +h1.toFixed(2)+' 格、右侧 '+h2.toFixed(2)+' 格（示意量）。';
  return f125Common('jouleHeatI',q,{rig,statusText:status,I,I1,I2,t,Q1,Q2,h1,h2,temp,on:q.on});
}
const F125_FRAMES=Object.freeze({meterDiscCompare:meterDiscFrame,
  bulbVoltageBrightness:bulbVoltageFrame,jouleHeatR:jouleHeatRFrame,jouleHeatI:jouleHeatIFrame});
Object.assign(FRAMES,F125_FRAMES);
/* 结论闸门：不替学生印答案，但要求真的做过对照，才让「自己写结论」过关。 */
function f125Ready(kind,rec,check){const rs=Array.isArray(rec)?rec:[];return rs.length>=2&&check(rs)}
const F125_READY=Object.freeze({
  meterDiscCompare:rec=>f125Ready('meterDiscCompare',rec,rs=>{
    const a=new Set(rs.map(r=>r.appliance));return a.has('led')&&a.has('dryer')&&a.size===2
      &&rs.some(r=>r.appliance==='led'&&r.t>0)&&rs.some(r=>r.appliance==='dryer'&&r.t>0);
  }),
  bulbVoltageBrightness:rec=>(Array.isArray(rec)?rec:[]).length>=3
    &&new Set((Array.isArray(rec)?rec:[]).map(r=>r.U)).size>=3,
  jouleHeatR:rec=>f125Ready('jouleHeatR',rec,rs=>new Set(rs.map(r=>r.I)).size>=2),
  jouleHeatI:rec=>f125Ready('jouleHeatI',rec,rs=>new Set(rs.map(r=>r.I)).size>=2)
});
const F125_API=Object.freeze({F125_TEXTBOOK,F125_RULE,F125_DEMO,F125_STEPS,F125_KEYS,
  F125_APPLIANCE,F125_METER,F125_LAMP,F125_HEAT,F125_SCALES,F125_DEFAULTS,F125_FRAMES,F125_READY,
  f125Params,f125Common,f125MeterRevs,f125MeterRps,f125LampCurrent,f125HeatQ,f125Bars,
  meterDiscFrame,bulbVoltageFrame,jouleHeatRFrame,jouleHeatIFrame});
