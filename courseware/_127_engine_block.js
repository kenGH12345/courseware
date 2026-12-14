/* 第一百二十七节：第九章与第十三章 15 条课本演示的物理内核。
 * 教材装置与结论边界见人教版 2024 八下 9.2/9.3/9.5、九全 13.1/13.2/13.3；
 * 配套教学设计只作操作参考。像素、演示时钟、粒子数与未标教材的数据均为课堂示意。
 * 本块不碰 DOM：同一份帧同时供器材画法、读数、状态栏、记录表和结论闸门使用。 */
const F127_KINDS=Object.freeze(['plasticBagWater','sideHoleJets','magdeburg','suctionCup',
  'testTubeRise','bottleCollapse','paperBlow','funnelPingpong','wingLift','boatsSpray',
  'inkDiffusion','leadBond','compressionIgnition','airExpansionWork','sensorSpecificHeat']);
const F127_PRESSURE=Object.freeze(['plasticBagWater','sideHoleJets','magdeburg','suctionCup',
  'testTubeRise','bottleCollapse','paperBlow','funnelPingpong','wingLift','boatsSpray']);
const F127_THERMAL=Object.freeze(['inkDiffusion','leadBond','compressionIgnition','airExpansionWork','sensorSpecificHeat']);
/* 马德堡抽气演示只有这一份量程：9 次才由公式触及 18 kPa 下限。 */
const F127_PUMP_MAX=9,F127_PUMP_MIN=18,F127_PUMP_RATIO=0.82;
const F127_STEPS=Object.freeze({
  plasticBagWater:[['ice','① 方形冰块装袋'],['melt','② 冰熔化成水（课堂加速）'],['judge','③ 自己写结论']],
  sideHoleJets:[['sealed','① 三孔堵住、瓶里装水'],['flow','② 拔塞放水、看落点变化'],['judge','③ 自己写结论']],
  magdeburg:[['air','① 合拢并试拉'],['vacuum','② 连续点泵抽气'],['pull','③ 拖右拉环'],['vent','④ 开阀进气再拉'],['judge','⑤ 自己写结论']],
  suctionCup:[['sealed','① 压紧吸盘'],['loaded','② 挂钩码'],['pierced','③ 细针扎孔'],['judge','④ 自己写结论']],
  testTubeRise:[['ready','① 拖小试管调深度'],['inverted','② 点手柄倒置'],['release','③ 看水流与爬升'],['judge','④ 自己写结论']],
  bottleCollapse:[['empty','① 准备空瓶'],['rinse','② 热水涮瓶'],['pour','③ 倒出热水'],['cap','④ 旋紧瓶盖'],['cool','⑤ 冷却观察'],['vent','⑥ 开盖对照'],['judge','⑦ 自己写结论']],
  paperBlow:[['still','① 两张纸自然竖直下垂'],['blow','② 向两纸中间吹气'],['judge','③ 自己写结论']],
  funnelPingpong:[['still','① 漏斗倒置、松手看球'],['blow','② 从漏斗管向下吹气'],['judge','③ 自己写结论']],
  wingLift:[['still','① 无风时机翼模型静止'],['wind','② 打开风源吹向机翼'],['judge','③ 自己写结论']],
  boatsSpray:[['still','① 两船并排静在水面'],['spray','② 向两船中间喷水'],['judge','③ 自己写结论']],
  inkDiffusion:[['ready','① 等量冷热水、各滴一滴墨水'],['diffuse','② 同时静置、不搅拌'],['judge','③ 自己写结论']],
  leadBond:[['scrape','① 刮平并清洁接触面'],['press','② 压紧并稍旋转'],['load','③ 挂钩码检验'],['judge','④ 自己写结论']],
  compressionIgnition:[['ready','① 疏松干燥脱脂棉放入厚壁筒'],['compress','② 压下活塞（快／慢对照）'],['judge','③ 自己写结论']],
  airExpansionWork:[['ready','① 瓶内少量水、塞紧瓶塞'],['pump','② 向瓶内打气'],['release','③ 瓶塞跳起、看瓶口'],['judge','④ 自己写结论']],
  sensorSpecificHeat:[['prepare','① 等质量同初温、插双探头'],['record','② 计算机开始记录'],['heat','③ 开红外加热器、同步采集'],['judge','④ 自己写结论']]
});
const F127_SENSOR_MODEL=Object.freeze({mass:0.05,initial:20,cWater:4200,cOil:2000,effectivePower:20,duration:60});
/* 四项流体演示的课堂模型只此一份。漏斗 12 m/s 是本课件的演示分界，不是教材临界值；
 * 两船的加速、减速与阻力只用于表现过程，不把示意积分当成真实测量。 */
const F127_FLOW_MODEL=Object.freeze({paperSpeed:12,funnelWeak:6,funnelStrong:15,funnelSupport:12,
  wingSpeed:14,boatJetSpeed:5,boatMinGap:100,boatSprayTime:1.8,boatAccel:70,boatDrag:30});
const F127_DURATION=Object.freeze({plasticBagWater:3,sideHoleJets:5,magdeburg:3,suctionCup:3,
  testTubeRise:3,bottleCollapse:4,paperBlow:2.5,funnelPingpong:2.5,wingLift:3,boatsSpray:5,
  inkDiffusion:5,leadBond:2.5,compressionIgnition:2.5,airExpansionWork:3,sensorSpecificHeat:6});
const F127_TEXTBOOK=Object.freeze({
  plasticBagWater:'9.2 液体的压强：方形冰块在袋中时侧面不明显外鼓；冰熔化成水后，塑料袋被撑鼓，用来感受液体向侧壁也有压强。课件不把这个引入冒充液体压强公式实验。',
  sideHoleJets:'9.2 液体的压强：同一塑料瓶侧壁不同高度开小孔，孔上方水深越大，孔口水流初速越大；本装置的落水高度也已固定标出，可比较落点。放水时液面下降，同一孔的初速与射程跟着变化。换成别的装置时，落点还受孔到接水面的高度影响，不能脱离装置笼统说“越深一定射得越远”。',
  magdeburg:'9.3 大气压强：两半球合拢抽气后，外界大气压把半球紧压在一起；让空气重新进入，内外压强差消失，就容易分开。拉力与截面积是课堂示意量。',
  suctionCup:'9.3 大气压强：吸盘压住后内部压强较小，外界大气压把它压在光滑板上；扎孔进气后内外压强趋于相等，吸盘脱落。',
  testTubeRise:'9.3 大气压强配套演示：大试管装水并放入小试管，倒置后小试管向上运动。只作大气压作用的定性观察，不给小试管的运动定律定量结论。',
  bottleCollapse:'9.3 大气压强配套演示：热水使瓶内空气和水蒸气受热，倒水旋紧后冷却，瓶内压强减小，外界大气压使可形变瓶变瘪。白雾与液化不在这里混作固体压强。',
  paperBlow:'9.5 流体压强与流速的关系：向竖直下垂的两张纸中间吹气，中间空气流速大、压强小，外侧较大的压强把纸压向中间。',
  funnelPingpong:'9.5 流体压强与流速的关系：倒置漏斗里的乒乓球在从漏斗管吹气时不落下；球上方气流快、压强小，下方较大的压强把球托起。',
  wingLift:'9.5 流体压强与流速的关系：气流经过机翼模型，机翼上下表面的流速与压强不同，形成向上的升力。流线与升力数值均为示意，不引入高中环量公式。',
  boatsSpray:'9.5 流体压强与流速的关系：向两只并排小船中间喷水，中间水流速大、压强小，两船在外侧较大压强作用下靠近。',
  inkDiffusion:'13.2 分子动理论的初步知识：等量冷、热水中同时各滴一滴红墨水，不搅拌；热水中扩散更快，说明温度越高，分子无规则运动越剧烈。',
  leadBond:'13.2 分子动理论的初步知识：把两块铅的接触面刮平、清洁，压紧并稍旋转，再挂钩码，铅块可保持结合，说明分子间存在引力；未处理接触面的对照不能同样归纳。',
  compressionIgnition:'13.3 内能：厚壁玻璃筒内放疏松干燥脱脂棉，迅速压下活塞，对筒内气体做功，气体内能增大、温度升高，脱脂棉可燃烧；缓慢压缩作散热对照。',
  airExpansionWork:'13.3 内能：瓶内装少量水并打气，瓶塞跳起时气体对外做功、内能减少、温度降低，水蒸气液化成小水滴形成白雾；白雾不是水蒸气本身。',
  sensorSpecificHeat:'13.1 热量 比热容：两支试管分别盛等质量、同初温的水和食用油，用铁夹固定在铁架台上；双温度探头与液体接触良好，经数据采集器连接计算机。先开始记录，再同时打开同一红外加热器，比较两条温度—时间曲线。'
});
const F127_DEMO='模型边界：演示时钟均为课堂加速；装置尺寸、像素、粒子数、流线、未注明教材实测的压强／力／温度与射程都是示意量，仿真不替代真实实验。双试管用 30 mm 插入深度区分课堂演示的两种结果，不是教材给出的临界值。热学实验注意防烫，压缩点火与打气演示须由教师按规范操作。';
const f127f=(x,n=3)=>Number((Number(x)||0).toFixed(n));
const f127cl=(x,a,b)=>Math.max(a,Math.min(b,x));
function f127Step(k,s){const A=F127_STEPS[k]||[];return A.some(x=>x[0]===s)?s:(A[0]&&A[0][0])}
function f127Duration(k,q){
  if(k==='magdeburg')return q.step==='vacuum'?0.55:q.step==='vent'?1.2:3;
  if(k==='suctionCup')return 1.4;
  if(k==='testTubeRise')return q.step==='inverted'?1.1:3;
  if(k==='bottleCollapse')return ({rinse:0.9,pour:1,cap:0.7,cool:4,vent:1.2})[q.step]||4;
  if(k==='compressionIgnition')return q.pace==='fast'?0.8:3.2;
  if(k==='airExpansionWork'&&q.step==='pump')return 0.7;
  return F127_DURATION[k]||3;
}
function f127Params(k,p){p=p||{};const q={step:f127Step(k,p.step),pace:p.pace==='slow'?'slow':'fast',
  prepared:!!p.prepared,gauge:f127cl(Number(p.gauge)||0,0,80),on:!!p.on,restore:!!p.restore,
  pumpStrokes:Math.round(f127cl(Number(p.pumpStrokes)||0,0,F127_PUMP_MAX)),pull:f127cl(Number(p.pull)||0,0,4000),
  valve:p.valve==='on',ventFrom:f127cl(p.ventFrom==null?101:Number(p.ventFrom)||101,F127_PUMP_MIN,101),opened:!!p.opened,
  mass:f127cl(Number(p.mass)||0,0,1000),depth:f127cl(p.depth==null?45:Number(p.depth)||45,10,70),inverted:!!p.inverted,
  hot:!!p.hot,emptied:!!p.emptied,capped:!!p.capped,cooled:!!p.cooled,open:!!p.open,recording:!!p.recording,
  flow:['off','weak','strong'].includes(p.flow)?p.flow:'off',hand:p.hand==null?true:!!p.hand,
  angle:f127cl(p.angle==null?8:Number(p.angle)||0,0,12),
  gap:f127cl(p.gap==null?260:Number(p.gap)||260,140,360)};return q}
function f127Base(k,q){return {kind:k,step:q.step,stepName:(F127_STEPS[k].find(x=>x[0]===q.step)||[])[1],
  canRun:false,ruleText:F127_TEXTBOOK[k],demo:F127_DEMO,num:0,value:0}}
function f127Physics(k,q){
  const R=f127Base(k,q),action=F127_STEPS[k][1]&&F127_STEPS[k][1][0];
  R.actionStep=action;R.canRun=q.step===action;
  if(k==='plasticBagWater'){
    R.melt=q.step==='ice'?0:1;R.bulge=R.melt*38;R.num=R.melt;R.value=R.bulge;
    R.status=R.melt?'冰已熔化成水：袋子侧面向外鼓起，水对底部和侧壁都有压强。':'方形冰块在袋中：侧面没有明显被撑开，准备观察熔化后的变化。';
  }else if(k==='sideHoleJets'){
    R.canRun=q.step==='flow';R.duration=8;R.num=0;R.value=0;
    R.status=q.step==='sealed'?'上、中、下三个孔都堵住，瓶内水面相同；先比较三个孔上方的水深。':'拔塞后液面不断下降，三条水柱的初速和落点随当前水深改变；要同时看“不同孔”和“同一孔后来”。';
  }else if(k==='magdeburg'){
    R.pumpStrokes=q.pumpStrokes;R.valve=q.valve;
    R.pInside=f127f(q.valve?101:Math.max(F127_PUMP_MIN,101*Math.pow(F127_PUMP_RATIO,q.pumpStrokes)),1);
    R.dp=f127f(101-R.pInside,1);R.area=Math.PI*0.11*0.11;
    R.force=R.dp*1000*R.area;R.pull=f127f(q.pull,1);
    R.separated=!!q.opened||(R.pull>=40&&R.pull>=R.force);
    R.num=R.pInside;R.value=R.force;
    R.canRun=(q.step==='vacuum'&&!q.valve&&q.pumpStrokes>0)||(q.step==='vent'&&q.valve);
    R.status=q.valve?'进气阀已打开，内外压强趋于相等；拖右拉环做同一套装置的前后对照。'
      :R.separated?'右拉环拉力达到当前分离条件，两半球已经分开；回到第一步可重做。'
      :q.step==='air'?'两半球内有空气，压强差很小；先拖右拉环试拉，再连续点抽气泵。'
      :q.step==='vacuum'?'已抽气 '+q.pumpStrokes+' 次，内部 '+R.pInside+' kPa（示意）；继续点泵会逐次降低内压。'
      :'右拉环拉力 '+R.pull.toFixed(0)+' N，大气压力估算 '+R.force.toFixed(0)+' N（示意）；再开阀进气对照。';
  }else if(k==='suctionCup'){
    R.mass=q.mass;R.area=Math.PI*0.025*0.025;
    R.pInside=q.step==='pierced'?101:35;R.dp=f127f(101-R.pInside,1);
    R.holdForce=R.dp*1000*R.area;R.weight=(q.mass+20)/1000*9.8;
    R.detached=q.step==='pierced'&&R.holdForce<R.weight;
    R.num=R.pInside;R.value=R.detached?0:1;R.canRun=q.step==='pierced';
    R.status=R.detached?'空气沿针孔进入，压紧力已小于吸盘与钩码总重，吸盘脱落。'
      :q.step==='loaded'?'已挂 '+q.mass+' g 钩码：压紧力约 '+R.holdForce.toFixed(1)+' N，大于总重约 '+R.weight.toFixed(1)+' N（示意），仍能压附。'
      :'吸盘已压紧，先点钩码挂上负载，再用细针扎孔；不要还没挂码就看下落。';
  }else if(k==='testTubeRise'){
    R.depth=q.depth;R.deepEnough=q.depth>=30;R.inverted=q.inverted||q.step!=='ready';
    R.rise=q.step==='release'&&R.deepEnough?q.depth:0;
    R.slip=q.step==='release'&&!R.deepEnough?18:0;R.flow=q.step==='release'?1:0;
    R.outcome=q.step!=='release'?'准备':R.deepEnough?'向上爬升':'浅插对照：未爬升';
    R.num=R.depth;R.value=R.rise;R.canRun=q.step==='inverted'||q.step==='release';
    R.status=q.step==='ready'?'上下拖小试管调整插入深度；当前 '+q.depth+' mm（课堂示意），再点旋转手柄倒置。'
      :q.step==='inverted'?'装置已倒置，大试管口朝下；点小试管松手，观察水向下流时它怎样运动。'
      :R.deepEnough?'水向下流，小试管向上爬升 '+R.rise+' mm（示意）；只作大气压作用的定性观察。'
      :'浅插对照中水向下流，小试管没有向上爬升而向管口滑出；30 mm 只是本课件的演示分界。';
  }else if(k==='bottleCollapse'){
    R.hot=q.hot;R.emptied=q.emptied;R.capped=q.capped;R.cooled=q.cooled;R.open=q.open;
    R.operation=q.open?'vent':q.cooled?'cool':q.capped?'cap':q.emptied?'pour':q.hot?'rinse':'empty';
    R.temperature=q.hot?(q.cooled?25:80):25;
    R.pInside=q.open?101:(q.cooled&&q.capped?72:101);R.dent=q.cooled&&q.capped&&!q.open?42:0;
    R.num=R.temperature;R.value=R.dent;
    R.canRun=(q.step==='cool'&&q.capped&&q.cooled&&!q.open)||(q.step==='vent'&&q.open)
      ||(q.step==='rinse'&&q.hot)||(q.step==='pour'&&q.emptied)||(q.step==='cap'&&q.capped);
    R.status=q.open?'瓶盖已打开，空气进入，瓶内外压强恢复一致，瓶壁形状恢复；与旋紧冷却组对照。'
      :q.cooled?'旋紧后冷却，瓶内压强降到 '+R.pInside+' kPa（示意），外界大气压把瓶壁压瘪。'
      :q.capped?'热水已倒出并旋紧瓶盖，瓶壁尚未变瘪；点瓶身开始冷却，之后还要开盖做对照。'
      :q.emptied?'热水已经倒出，瓶盖还开着；点瓶盖旋紧，不能把未封口的瓶子直接冷却成密闭组。'
      :q.hot?'热水已涮瓶，瓶内空气和水蒸气受热；点瓶身把热水倒出。'
      :'先点热水杯把热水倒入瓶内涮瓶，再依次点瓶身倒水、点瓶盖旋紧。';
  }else if(k==='paperBlow'){
    R.on=q.step==='blow'&&q.on;R.restore=q.step==='still'&&q.restore;
    R.speed=R.on?F127_FLOW_MODEL.paperSpeed:0;R.gap=R.on?18:86;
    R.num=R.speed;R.value=R.gap;R.canRun=R.on||R.restore;
    R.status=R.on?'正在向两纸中间吹气：两纸向中间靠拢；再点吹气口停止，观察它们恢复。'
      :R.restore?'吹气口已关闭：两纸从靠拢位置恢复自然下垂。'
      :'两纸自然下垂；点吹气口开始，停吹后还要观察恢复。';
  }else if(k==='funnelPingpong'){
    const M=F127_FLOW_MODEL;R.flow=q.flow;R.hand=q.hand;
    R.speed=q.step==='still'?0:q.flow==='strong'?M.funnelStrong:q.flow==='weak'?M.funnelWeak:0;
    R.airSupported=R.speed>=M.funnelSupport;R.supported=q.hand||R.airSupported;
    R.height=R.supported?0:-70;R.num=R.speed;R.value=R.height;
    R.canRun=q.step==='blow'&&!q.hand;
    R.status=q.hand?'手正在托球；先点吹气口选气流，再点托球的手松开，比较球是否下落。'
      :R.airSupported?'手已松开，强气流把乒乓球托在漏斗口；12 m/s 只是本课件的演示分界。'
      :'手已松开，'+(R.speed?'弱气流不足以托住球，乒乓球下落。':'没有气流，乒乓球在重力作用下下落。');
  }else if(k==='wingLift'){
    const factor=q.angle/8;R.on=q.step==='wind'&&q.on;R.angle=q.angle;
    R.speed=R.on?F127_FLOW_MODEL.wingSpeed:0;R.flowFactor=f127f(factor,3);
    R.upper=R.speed*(1+0.25*factor);R.lower=R.speed*(1-0.18*factor);
    R.dp=R.speed?180*factor:0;R.lift=R.speed?2.4*factor:0;R.rise=R.lift?28*factor:0;
    R.num=R.speed;R.value=R.lift;R.canRun=R.on;
    R.status=R.on?'风机已开；拖黄色手柄改迎角，流线、上下压强差与升力同步变化（均为示意）。'
      :'风源未开，机翼模型静止；点风机送风，再拖黄色手柄改变迎角。';
  }else if(k==='boatsSpray'){
    const B=f127BoatState(q.gap,q.step==='spray'?F127_DURATION.boatsSpray:0);
    R.initialGap=q.gap;R.gap=B.gap;R.clearGap=B.clearGap;R.boatSpeed=B.speed;R.stage=B.stage;R.collided=B.collided;
    R.speed=q.step==='spray'?F127_FLOW_MODEL.boatJetSpeed:0;R.num=R.speed;R.value=R.gap;R.canRun=q.step==='spray';
    R.status=q.step==='still'?'拖动任一只船调初始间距，再点中间喷水器；观察加速、减速和是否相碰。'
      :'喷水结束后两船在阻力下减速；当前间距 '+R.gap.toFixed(1)+' mm（示意），'+(R.collided?'已经相碰。':'尚未相碰。');
  }else if(k==='inkDiffusion'){
    R.duration=30;R.coldT=10;R.hotT=60;R.num=0;R.value=0;R.canRun=q.step==='diffuse';
    R.status='两杯水等量、墨水各一滴、同时开始、全程不搅拌；比较同一时刻两杯的扩散范围。';
  }else if(k==='leadBond'){
    R.prepared=q.prepared;R.load=q.step==='load'?500:0;R.held=q.step==='load'&&q.prepared;
    R.dropped=q.step==='load'&&!q.prepared;R.contactGap=q.step==='scrape'?18:0;
    R.num=q.prepared?1:0;R.value=R.held?R.load:0;R.canRun=q.step==='load';
    R.status=q.step==='scrape'?'先把两个接触面刮平、刮亮并清洁；也可以跳过处理直接压紧，留作对照。':q.step==='press'?(q.prepared?'接触面已处理，压紧并稍旋转，让两面充分接触。':'接触面没有刮平清洁，仍压紧一次，作为对照。'):q.step==='load'?(R.held?'挂上 500 g 钩码，铅块仍保持结合。':'挂上 500 g 钩码，未处理接触面的下铅块与钩码一起脱开。'):'比较处理与未处理接触面的两组，结论只能归纳分子间存在引力。';
  }else if(k==='compressionIgnition'){
    R.pace=q.pace;R.ratio=10;R.currentRatio=q.step==='compress'?R.ratio:1;
    R.temperature=q.step==='compress'?(q.pace==='fast'?f127f(293*Math.pow(R.ratio,0.4)-273,1):24):20;
    R.ignited=q.step==='compress'&&q.pace==='fast';R.num=R.currentRatio;R.value=R.temperature;R.canRun=q.step==='compress';
    R.status=q.step==='ready'?'把一小团疏松、干燥的脱脂棉放在筒底；先选快压或慢压，再点活塞。':q.pace==='fast'?'迅速压下活塞，外界对气体做功；气体温度估算到约 '+R.temperature.toFixed(0)+' ℃（绝热示意），脱脂棉达到着火条件。':'缓慢压下时热量有时间散出，最终温度接近室温，脱脂棉不燃烧；这是散热对照。';
  }else if(k==='airExpansionWork'){
    R.gauge=q.gauge;R.released=q.step==='release';R.temperature=R.released?12:20;R.fog=R.released?1:0;
    R.num=R.gauge;R.value=R.fog;R.canRun=(q.step==='pump'&&q.gauge>0)||q.step==='release';
    R.status=q.step==='pump'?'已打入空气，瓶内气压增加 '+R.gauge+' kPa（示意）；再点瓶塞让它跳起。':R.released?'瓶塞跳起，气体对外做功，温度降到约 '+R.temperature+' ℃（示意）；瓶口白雾是水蒸气液化成的小水滴。':'瓶内只有少量水，瓶塞塞紧；点打气筒两次增加瓶内气压。';
  }else if(k==='sensorSpecificHeat'){
    const M=F127_SENSOR_MODEL;R.mass=M.mass;R.initial=M.initial;R.cWater=M.cWater;R.cOil=M.cOil;R.duration=M.duration;
    R.recording=q.recording;R.num=0;R.value=0;R.canRun=q.step==='heat'&&q.recording;
    R.status=q.step==='prepare'?'两支试管装等质量、同初温的水和食用油，探头与液体接触良好；先点计算机开始记录。'
      :q.step==='record'?'计算机已开始同步记录，两支探头都接好了；再点同一红外加热器开始加热。'
      :q.step==='heat'&&q.recording?'同一红外加热器同时加热两支试管，计算机每秒同步采集；有效吸热功率 '+M.effectivePower+' W 仅为课堂模型。'
      :'等 60 s 课堂演示结束，比较两条已经采集的温度—时间曲线，结论由自己写。';
  }
  R.statusText=R.status+' '+F127_DEMO;
  return R;
}
function f127JetState(t){
  /* Torricelli v=sqrt(2gh)，落点 x=v*sqrt(2H/g)。液面随三个孔排水下降；
   * 数值用欧拉小步积分，当前液面、孔深、流速、射程共用同一时刻。 */
  const holes=[{name:'上孔',y0:0.30,H:0.52},{name:'中孔',y0:0.20,H:0.42},{name:'下孔',y0:0.10,H:0.32}],
    surface0=0.42,A=0.012,a=0.000012,dt=Math.max(0,t)/60;let surface=surface0;
  for(let i=0;i<60;i++){
    const speeds=holes.map(h=>Math.sqrt(Math.max(0,2*10*(surface-h.y0))));
    const areaFlow=a*speeds.reduce((s,v)=>s+v,0);surface=Math.max(0.10,surface-areaFlow/A*dt);
  }
  const jets=holes.map(h=>{const depth=Math.max(0,surface-h.y0),v=Math.sqrt(2*10*depth),
    range=v*Math.sqrt(2*h.H/10);return Object.assign({},h,{depth:f127f(depth),v:f127f(v),range:f127f(range)})});
  return {t:f127f(t,2),surface:f127f(surface),jets};
}
function f127SensorHistory(t){
  const out=[],steps=Math.max(1,Math.ceil(t)),M=F127_SENSOR_MODEL;
  for(let i=0;i<=steps;i++){const sec=t*i/steps,Q=M.effectivePower*sec;
    out.push({t:f127f(sec,1),water:f127f(M.initial+Q/(M.mass*M.cWater),2),oil:f127f(M.initial+Q/(M.mass*M.cOil),2)});}
  return out;
}
function f127BoatState(initial,t){
  const M=F127_FLOW_MODEL,min=M.boatMinGap,T=Math.max(0,Number(t)||0),dt=1/120;
  let gap=f127cl(Number(initial)||260,140,360),v=0,collided=gap<=min,time=0,stage=collided?'相碰':'静止',
    accelerated=false,decelerated=false;
  const steps=Math.ceil(T/dt);
  for(let i=0;i<steps&&!collided;i++){
    const h=Math.min(dt,T-time);if(h<=0)break;
    const spraying=time<M.boatSprayTime;
    const a=(spraying?M.boatAccel:0)-(v>0?M.boatDrag:0);
    v=Math.max(0,v+a*h);
    const next=gap-2*v*h;
    if(next<=min){gap=min;v=0;collided=true;stage='相碰';break}
    gap=next;time+=h;stage=spraying?'加速靠近':v>0?'减速靠近':'停止';
    if(stage==='加速靠近')accelerated=true;
    if(stage==='减速靠近')decelerated=true;
  }
  if(T>=M.boatSprayTime&&!collided)stage=v>0?'减速靠近':'停止';
  if(collided){v=0;stage='相碰'}
  return {t:f127f(T,3),gap:f127f(gap,2),clearGap:f127f(Math.max(0,gap-min),2),speed:f127f(v,2),
    collided,stage,accelerated,decelerated,spraying:!collided&&T<M.boatSprayTime&&T>0};
}
function f127Frame(k,p,u){
  const q=f127Params(k,p),R=f127Physics(k,q),T=f127Duration(k,q),
    ph=(u==null||u<0)?1:f127cl(u/T,0,1),F={kind:k,rig:R,params:q,u:f127f(u==null?T:u),phase:f127f(ph,4),
    duration:T,statusText:R.statusText,motion:ph<1?{phase:ph,rig:R}:null,geom:{W:960,H:600,panelX:690}};
  F.anim={progress:R.canRun?ph:0};
  if(k==='plasticBagWater')F.anim.melt=R.melt*ph;
  if(k==='sideHoleJets'){
    const sec=R.canRun?ph*8:0;Object.assign(F,f127JetState(sec));F.anim.flow=ph;
    F.readout={'当前液面 / m':F.surface,'下孔流速 / (m/s)':F.jets[2].v,'下孔落点 / m':F.jets[2].range};
  }else if(k==='inkDiffusion'){
    const drop=R.canRun?f127cl(ph/0.18,0,1):0,spread=R.canRun?f127cl((ph-0.18)/0.82,0,1):0,
      sec=spread*30,kC=0.75,kH=1.65;
    F.time=f127f(sec,2);F.coldRadius=f127f(kC*Math.sqrt(sec),2);F.hotRadius=f127f(kH*Math.sqrt(sec),2);
    F.anim.drop=drop;F.anim.hot=F.hotRadius;F.anim.cold=F.coldRadius;
    F.readout={'扩散时间 / s':F.time,'冷水扩散半径 / mm':F.coldRadius,'热水扩散半径 / mm':F.hotRadius};
  }else if(k==='sensorSpecificHeat'){
    const sec=R.canRun?ph*F127_SENSOR_MODEL.duration:0;F.time=f127f(sec,2);F.history=f127SensorHistory(sec);
    const last=F.history[F.history.length-1];F.waterT=last.water;F.oilT=last.oil;
    F.anim.heater=q.step==='heat'&&q.recording?1:0;F.anim.scan=R.canRun&&ph<1?ph:0;
    F.readout={'采集时间 / s':F.time,'水温 / ℃':F.waterT,'油温 / ℃':F.oilT,'计算机记录':q.recording?'已开始':'未开始'};
  }else{
    F.anim.action=R.canRun?ph:(q.step==='judge'?1:0);
    F.readout={'自变量 / 示意':R.num,'观察量 / 示意':R.value,'过程进度 / %':f127f(F.anim.action*100,1)};
  }
  if(k==='paperBlow'){
    F.anim.action=R.on?ph:R.restore?1-ph:0;
    F.readout={'吹气口':R.on?'开启':'关闭','中间风速 / (m/s)':R.speed,'两纸间距 / mm':f127f(86+(R.gap-86)*F.anim.action,1)};
    F.statusText=(R.on?(ph<1?'气流进入两纸中间，纸的下端正向中间摆动。':'两纸已靠拢；再点吹气口停止，观察恢复。')
      :R.restore&&ph<1?'吹气口已关闭，两纸正在恢复自然下垂。'
      :R.restore?'停吹恢复过程已看完，两纸自然下垂。':'两纸自然下垂；点吹气口开始。')+' '+F127_DEMO;
  }
  if(k==='funnelPingpong'){
    F.anim.action=R.canRun?ph:(R.supported?1:0);
    F.readout={'托球的手':q.hand?'托住':'已松开','气流速度 / (m/s)':R.speed,'球的状态':R.supported?'仍在漏斗口':'下落'};
    F.statusText=(q.hand?'手托着球，先比较气流档位，再点手松开。':R.airSupported?'强气流足够时，松手后球仍被托在漏斗口。':R.speed?'弱风不足以托球，松手后球下落。':'无风且已松手，球在重力作用下下落。')+' '+F127_DEMO;
  }
  if(k==='wingLift'){
    F.anim.stream=R.on?ph:0;
    F.readout={'迎角 / °':q.angle,'来流速度 / (m/s)':R.speed,'上下压强差 / Pa':f127f(R.dp*F.anim.action,1),'升力 / N':f127f(R.lift*F.anim.action,2)};
    F.statusText=(R.on?(R.lift?'迎角 '+q.angle+'°：流线、压强差和升力同帧变化；继续拖黄色手柄做对照。':'迎角为 0°，本课堂模型的升力为 0；拖黄色手柄增大迎角。'):'风机已关闭，流线与升力都归零；黄色手柄仍可调整下一次观察的迎角。')+' '+F127_DEMO;
  }
  if(k==='boatsSpray'){
    const B=f127BoatState(q.gap,R.canRun?ph*T:0);F.boats=B;
    R.gap=B.gap;R.clearGap=B.clearGap;R.boatSpeed=B.speed;R.stage=B.stage;R.collided=B.collided;
    R.accelerated=B.accelerated;R.decelerated=B.decelerated;R.value=B.gap;
    F.anim.action=R.canRun?ph:0;
    F.readout={'初始中心距 / mm':q.gap,'当前中心距 / mm':B.gap,'船速 / (mm/s)':B.speed,'过程':B.stage};
    F.statusText=(q.step==='still'?'两船静止，中心距 '+q.gap+' mm；拖动船体调距，再点喷水器。'
      :B.stage==='加速靠近'?'正在向中间喷水：两船受指向中间的力，加速靠近。'
      :B.stage==='减速靠近'?'喷水器已停：两船因阻力减速，但仍有向前的速度。'
      :B.stage==='相碰'?(B.decelerated?'两船已经相碰，速度归零；加速、停喷减速与相碰都已呈现。':'两船在停喷前已经相碰；回第一步调大初始间距，才能观察停喷后的减速。')
      :'喷水与运动都已停止，两船尚未相碰。')+' '+F127_DEMO;
  }
  if(k==='leadBond'){
    F.anim.press=q.step==='scrape'?0:1;
    F.anim.drop=q.step==='load'&&R.dropped?ph:0;
  }
  if(k==='compressionIgnition'){
    const active=q.step==='compress',fast=q.pace==='fast',
      press=active?(fast?(ph<0.58?Math.pow(ph/0.58,2):1):ph*ph*(3-2*ph)):0,
      heat=active?(fast?f127cl((press-0.18)/0.82,0,1):press):0,
      finalT=fast?f127f(293*Math.pow(R.ratio,0.4)-273,1):24;
    R.currentRatio=f127f(1+(R.ratio-1)*press,2);R.temperature=f127f(20+(finalT-20)*heat,1);
    R.ignited=active&&fast&&ph>=0.58;R.burned=active&&fast&&ph>=0.82;
    R.num=R.currentRatio;R.value=R.temperature;
    F.anim.press=press;F.anim.gasHeat=heat;F.anim.burn=R.burned?1:0;
    F.anim.flash=active&&fast?(ph<0.48?0:ph<0.62?(ph-0.48)/0.14:ph<0.88?1-(ph-0.62)/0.26:0):0;
    F.statusText=(!active?'脱脂棉已放好，先选压缩方式，再点活塞。':fast?(R.burned?'快压结束：脱脂棉已经燃烧，活塞压到低位。':R.ignited?'筒内出现瞬时火光，脱脂棉开始燃烧。':'活塞快速下移，气体空间缩小、温度上升。'):'活塞缓慢下移，压缩的同时向外界散热。')+' '+F127_DEMO;
    F.readout={'当前体积比 V0/V':R.currentRatio,'当前估算温度 / ℃':R.temperature,'瞬时火光':F.anim.flash>0?'有':'无'};
  }
  if(k==='airExpansionWork'){
    F.anim.pump=0;F.anim.fog=0;F.anim.plugX=0;F.anim.plugY=0;F.anim.plugAngle=0;
    if(q.step==='pump'){
      R.gauge=f127f(Math.max(0,q.gauge-20)+20*ph,1);R.num=R.gauge;F.anim.pump=ph;
      F.readout={'本次打气后增加气压 / kPa':R.gauge,'瓶塞':'仍塞紧','瓶内少量水':'可见'};
    }else if(q.step==='release'){
      const fog=f127cl((ph-0.35)/0.65,0,1);F.anim.plugX=150*ph;F.anim.plugY=-120*ph+180*ph*ph;
      F.anim.plugAngle=460*ph;F.anim.fog=fog;R.temperature=f127f(20+(12-20)*fog,1);R.fog=fog>0?1:0;
      F.statusText=(ph<0.35?'瓶内气体推动瓶塞斜向上飞出，气体对外做功。':fog<1?'瓶口出现白雾，温度正在下降；白雾是液态小水滴。':'瓶塞已飞出，瓶口白雾清楚可见；温度降到约 12 ℃（示意）。')+' '+F127_DEMO;
      F.readout={'打气增加气压 / kPa':q.gauge,'气体温度 / ℃':R.temperature,'瓶口白雾':fog>0?'已出现':'尚未出现'};
    }
  }
  if(k==='magdeburg'){
    if(q.step==='vacuum'&&R.canRun){
      const from=Math.max(F127_PUMP_MIN,101*Math.pow(F127_PUMP_RATIO,Math.max(0,q.pumpStrokes-1))),
        to=Math.max(F127_PUMP_MIN,101*Math.pow(F127_PUMP_RATIO,q.pumpStrokes));
      R.pInside=f127f(from+(to-from)*ph,1);
    }else if(q.step==='vent'&&q.valve)R.pInside=f127f(q.ventFrom+(101-q.ventFrom)*ph,1);
    R.dp=f127f(101-R.pInside,1);R.force=R.dp*1000*R.area;
    R.separated=!!q.opened||(R.pull>=40&&R.pull>=R.force);R.num=R.pInside;R.value=R.force;
    F.anim.pump=q.step==='vacuum'?ph:1;F.anim.vent=q.step==='vent'?ph:0;
    F.statusText=(q.step==='vacuum'?'第 '+q.pumpStrokes+' 次抽气：内部压强 '+R.pInside.toFixed(1)+' kPa，继续点泵可再降。'
      :q.step==='vent'?(ph>=1?'进气完成：内部压强 '+R.pInside.toFixed(1)+' kPa，内外压强差已降为 0；可拖右拉环做对照。':'正在进气：内部压强 '+R.pInside.toFixed(1)+' kPa，内外压强差正在缩小。')
      :'右拉环拉力 '+R.pull.toFixed(0)+' N，大气压力估算 '+R.force.toFixed(0)+' N；'+(R.separated?'半球已分开。':'半球尚未分开。'))+' '+F127_DEMO;
    F.readout={'抽气次数 / 次':q.pumpStrokes,'内部压强 / kPa':R.pInside,'大气压力估算 / N':f127f(R.force,1),'右拉环拉力 / N':R.pull};
  }else if(k==='suctionCup'){
    if(q.step==='pierced'){
      R.pInside=f127f(35+(101-35)*ph,1);R.dp=f127f(101-R.pInside,1);
      R.holdForce=R.dp*1000*R.area;R.detached=R.holdForce<R.weight;R.num=R.pInside;R.value=R.detached?0:1;
      F.statusText=(ph>=1?'针孔进气完成：内外压强相等，'+(R.detached?'吸盘与钩码已脱落。':'吸盘仍压附。'):'针孔进气中：内部 '+R.pInside.toFixed(1)+' kPa，压紧力 '+R.holdForce.toFixed(1)+' N，总重 '+R.weight.toFixed(1)+' N（示意）。')+' '+F127_DEMO;
    }
    const dpAtDrop=R.weight/(R.area*1000),pAtDrop=101-dpAtDrop,
      dropStart=f127cl((pAtDrop-35)/66,0,1);
    F.anim.drop=R.detached?f127cl((ph-dropStart)/Math.max(.001,1-dropStart),0,1):0;
    F.readout={'内部压强 / kPa':R.pInside,'压紧力 / N':f127f(R.holdForce,1),'钩码质量 / g':q.mass,'总重 / N':f127f(R.weight,2)};
  }else if(k==='testTubeRise'){
    F.anim.invert=q.step==='inverted'?ph:(R.inverted?1:0);
    F.anim.rise=q.step==='release'?ph:0;F.anim.flow=q.step==='release'?ph:0;
    F.readout={'插入深度 / mm':q.depth,'位置变化 / mm':f127f(R.rise*F.anim.rise,1),'水向下流 / %':f127f(F.anim.flow*100,1)};
  }else if(k==='bottleCollapse'){
    if(q.step==='cool'&&q.capped&&!q.open){
      R.temperature=f127f(80+(25-80)*ph,1);R.pInside=f127f(101+(72-101)*ph,1);R.dent=f127f(42*ph,1);
    }else if(q.step==='vent'&&q.open){
      R.temperature=25;R.pInside=f127f(72+(101-72)*ph,1);R.dent=f127f(42*(1-ph),1);
    }
    R.num=R.temperature;R.value=R.dent;F.anim.dent=R.dent;
    F.readout={'瓶内温度 / ℃':R.temperature,'瓶内压强 / kPa':R.pInside,'瓶壁凹陷 / %':R.dent,'瓶盖':q.open?'已开盖通气':'旋紧或未封盖'};
  }
  return F;
}
function f127Record(k,F){
  const R=F.rig,q=F.params,base={kind:k,'教材步骤':R.stepName,step:q.step,num:R.num,value:R.value};
  if(k==='plasticBagWater')return Object.assign(base,{'袋中物质':F.anim.melt>0.5?'水':'方形冰块','侧面外鼓 / %':f127f(F.anim.melt*38,1),melt:F.anim.melt});
  if(k==='sideHoleJets'){
    const J=F.jets,o={'时间 / s':F.t,'液面 / m':F.surface};
    J.forEach(j=>{o[j.name+'水深 / m']=j.depth;o[j.name+'流速 / (m/s)']=j.v;o[j.name+'落点 / m']=j.range;o[j.name+'落水高度 / m']=j.H});
    return Object.assign(base,o,{'孔位':'上 / 中 / 下同帧比较',t:F.t,depth:J[2].depth,range:J[2].range,
      topDepth:J[0].depth,bottomDepth:J[2].depth,topV:J[0].v,bottomV:J[2].v,
      topRange:J[0].range,bottomRange:J[2].range});
  }
  if(k==='magdeburg')return Object.assign(base,{'抽气次数 / 次':q.pumpStrokes,'内部压强 / kPa':R.pInside,'压强差 / kPa':R.dp,'大气压力估算 / N':f127f(R.force,0),'右拉环拉力 / N':f127f(R.pull,0),'是否拉开':R.separated?'是':'否',pInside:R.pInside,separated:R.separated,valve:q.valve});
  if(k==='suctionCup')return Object.assign(base,{'钩码质量 / g':q.mass,'内部压强 / kPa':R.pInside,'内外压强差 / kPa':R.dp,'压紧力 / N':f127f(R.holdForce,1),'总重 / N':f127f(R.weight,2),'吸盘状态':R.detached?'脱落':'压附',detached:R.detached,holdForce:R.holdForce,weight:R.weight});
  if(k==='testTubeRise')return Object.assign(base,{'插入深度 / mm':q.depth,'小试管位置变化 / mm':f127f(F.anim.rise*R.rise,1),'管口滑出 / mm':f127f(F.anim.rise*R.slip,1),'运动方向':R.rise>0&&F.anim.rise>0?'向上':R.slip>0?'向管口滑出':'尚未放手','水下流 / %':f127f(F.anim.flow*100,1),rise:F.anim.rise*R.rise,slip:F.anim.rise*R.slip,depth:q.depth});
  if(k==='bottleCollapse')return Object.assign(base,{'瓶内温度 / ℃':R.temperature,'瓶内压强 / kPa':R.pInside,'瓶壁凹陷 / %':R.dent,'瓶盖状态':R.open?'开盖通气':R.capped?'旋紧':'未旋紧','操作阶段':R.operation,dent:R.dent,open:R.open,capped:R.capped});
  if(k==='paperBlow')return Object.assign(base,{'吹气口':R.on?'开启':'关闭','中间风速 / (m/s)':R.speed,'两纸间距 / mm':f127f(86+(R.gap-86)*F.anim.action,1),'纸的运动':R.on?'靠拢':R.restore?'停吹后恢复':'自然下垂',speed:R.speed,gap:86+(R.gap-86)*F.anim.action,on:R.on,restored:R.restore});
  if(k==='funnelPingpong')return Object.assign(base,{'托球的手':q.hand?'托住':'已松开','气流速度 / (m/s)':R.speed,'球的高度变化 / mm':f127f(F.anim.action*R.height,1),'球是否被托住':R.supported&&F.anim.action>0.8?'是':'否',speed:R.speed,supported:R.supported,hand:q.hand,airSupported:R.airSupported});
  if(k==='wingLift')return Object.assign(base,{'迎角 / °':q.angle,'来流速度 / (m/s)':R.speed,'上方流速 / (m/s)':f127f(R.upper,2),'下方流速 / (m/s)':f127f(R.lower,2),'上下压强差 / Pa':f127f(F.anim.action*R.dp,1),'升力 / N':f127f(F.anim.action*R.lift,2),'机翼升高 / mm':f127f(F.anim.action*R.rise,1),speed:R.speed,lift:F.anim.action*R.lift,angle:q.angle,dp:F.anim.action*R.dp});
  if(k==='boatsSpray')return Object.assign(base,{'中间喷水速度 / (m/s)':R.speed,'初始中心距 / mm':q.gap,'当前中心距 / mm':R.gap,'船速 / (mm/s)':R.boatSpeed,'过程':R.stage,'船的运动':R.collided?'相碰':R.stage,speed:R.speed,gap:R.gap,initialGap:q.gap,boatSpeed:R.boatSpeed,collided:R.collided,stage:R.stage,accelerated:R.accelerated,decelerated:R.decelerated});
  if(k==='inkDiffusion')return Object.assign(base,{'扩散时间 / s':F.time,'冷水温 / ℃':10,'热水温 / ℃':60,'冷水扩散半径 / mm':F.coldRadius,'热水扩散半径 / mm':F.hotRadius,'是否搅拌':'否',t:F.time,cold:F.coldRadius,hot:F.hotRadius});
  if(k==='leadBond')return Object.assign(base,{'接触面处理':q.prepared?'刮平清洁':'未处理（对照）','钩码质量 / g':R.load,'是否保持结合':R.held?'是':R.dropped?'否（钩码下落）':'尚未检验',prepared:q.prepared,held:R.held,dropped:R.dropped});
  if(k==='compressionIgnition')return Object.assign(base,{'压缩方式':q.pace==='fast'?'迅速压下':'缓慢压下','体积比 V0/V':R.ratio,'估算末温 / ℃':R.temperature,'脱脂棉':R.ignited?'燃烧':'不燃烧',pace:q.pace,ignited:R.ignited,burn:R.ignited?1:0});
  if(k==='airExpansionWork')return Object.assign(base,{'打气增加气压 / kPa':R.gauge,'瓶塞是否跳起':R.released?'是':'否','气体温度 / ℃':R.temperature,'瓶口现象':R.fog?'有白雾':'无白雾',gauge:R.gauge,released:R.released,fog:R.fog});
  if(k==='sensorSpecificHeat')return Object.assign(base,{'采集时间 / s':F.time,'装置':'双试管＋同一红外加热器','计算机记录':q.recording?'已开始':'未开始','质量 / kg':F127_SENSOR_MODEL.mass,'初温 / ℃':F127_SENSOR_MODEL.initial,'水温 / ℃':F.waterT,'油温 / ℃':F.oilT,'水升温 / ℃':f127f(F.waterT-F127_SENSOR_MODEL.initial,2),'油升温 / ℃':f127f(F.oilT-F127_SENSOR_MODEL.initial,2),'同步采样点 / 个':F.history.length,t:F.time,waterT:F.waterT,oilT:F.oilT,historyN:F.history.length});
  return base;
}
function f127ConclusionReady(k,rows){
  const rs=(rows||[]).filter(r=>r&&r.kind===k),has=f=>rs.some(f);
  if(k==='plasticBagWater')return has(r=>r.melt<0.5)&&has(r=>r.melt>=0.5);
  if(k==='sideHoleJets')return new Set(rs.map(r=>f127f(r.t,1))).size>=2
    &&has(r=>r.t>0&&r.bottomDepth>r.topDepth&&r.bottomV>r.topV)
    &&new Set(rs.map(r=>r.depth)).size>=2&&new Set(rs.map(r=>r.range)).size>=2;
  if(k==='magdeburg')return has(r=>r.pInside<30&&!r.separated)&&has(r=>r.pInside>=100&&r.separated&&r.valve);
  if(k==='suctionCup')return has(r=>!r.detached&&r['钩码质量 / g']>0&&r.holdForce>r.weight)&&has(r=>r.detached);
  if(k==='testTubeRise')return has(r=>r.rise>20&&r.depth>=30)&&has(r=>r.rise===0&&r.slip>0&&r.depth<30);
  if(k==='bottleCollapse')return has(r=>r.capped&&!r.open&&r.dent===0)&&has(r=>r.dent>20&&r['瓶内压强 / kPa']<80)
    &&has(r=>r.open&&r.dent===0&&r['瓶内压强 / kPa']>=100);
  if(k==='paperBlow')return has(r=>r.on&&r.speed>0&&r.gap<40)&&has(r=>!r.on&&r.restored&&r.speed===0&&r.gap>=80);
  if(k==='funnelPingpong')return has(r=>!r.hand&&r.speed===0&&!r.supported)
    &&has(r=>!r.hand&&r.speed>0&&!r.airSupported&&!r.supported)
    &&has(r=>!r.hand&&r.airSupported&&r.supported);
  if(k==='wingLift'){
    const windy=rs.filter(r=>r.speed>0&&r.lift>0&&r.dp>0);
    return has(r=>r.speed===0&&r.lift===0)&&new Set(windy.map(r=>r.angle)).size>=2;
  }
  if(k==='boatsSpray')return has(r=>r.speed===0&&r.gap===r.initialGap)
    &&has(r=>r.collided&&r.decelerated&&r.gap===F127_FLOW_MODEL.boatMinGap);
  if(k==='inkDiffusion')return has(r=>r.t>=30&&r.hot>r.cold);
  if(k==='leadBond')return has(r=>r.held)&&has(r=>r.dropped);
  if(k==='compressionIgnition')return has(r=>r.ignited)&&has(r=>!r.ignited&&r.pace==='slow');
  if(k==='airExpansionWork')return has(r=>!r.released&&r.gauge>0)&&has(r=>r.released&&r.fog);
  if(k==='sensorSpecificHeat')return has(r=>r.t>=60&&r.historyN>=4&&r.oilT>r.waterT);
  return rs.length>=2;
}
function f127Solve(k,p){const F=f127Frame(k,p,null);return {values:f127Record(k,F),text:F.statusText,verdict:'',ok:true,frame:F}}
