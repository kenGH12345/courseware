/* =========================================================
 * AcousticsEngine — 初中声学实验的物理计算（纯函数，不碰 DOM）
 * 覆盖：振动频率 / 音调、振幅与响度、介质与声速、真空罩衰减、
 *       回声测距、人耳听觉范围、音色波形。
 * 数值按中学教材定性规律给出，用于课堂观察，不作精密声学测量。
 * ========================================================= */
(function(global){
'use strict';

const MEDIA={
  air:{name:'空气',v:340,color:'#2563eb'},
  water:{name:'水',v:1500,color:'#0891b2'},
  steel:{name:'钢铁',v:5200,color:'#64748b'},
  vacuum:{name:'真空',v:0,color:'#c62828'}
};

// 钢尺悬臂基频：f ∝ 1/L²。L 为伸出桌面的长度（cm），
// 取 L=10cm 时约 220Hz（A3），于是 f = 220·(10/L)²
function rulerFrequency(L){
  const len=Math.max(1,Number(L)||10);
  return 220*Math.pow(10/len,2);
}
// 频率 → 音调描述与听觉范围
function pitchOf(f){
  if(f<20)return {level:'次声波',audible:false,tone:'人耳听不到（低于 20 Hz）'};
  if(f>20000)return {level:'超声波',audible:false,tone:'人耳听不到（高于 20000 Hz）'};
  if(f<250)return {level:'低音',audible:true,tone:'音调低'};
  if(f<800)return {level:'中音',audible:true,tone:'音调中'};
  if(f<2500)return {level:'高音',audible:true,tone:'音调高'};
  return {level:'很高',audible:true,tone:'音调很高'};
}
// 振幅 → 相对声强（∝ A²）；A 取 0~1 的归一化拨动幅度
function intensityOf(amplitude){
  const a=Math.max(0,Math.min(1,Number(amplitude)||0));
  return a*a;
}
// 距离衰减：点声源声强 ∝ 1/r²
function distanceFactor(r){
  const d=Math.max(0.1,Number(r)||1);
  return 1/(d*d);
}
// 声强 → 分贝（以参考声强 I0 为 0 dB）
function decibels(intensity){
  const I=Math.max(1e-12,Number(intensity)||0);
  return 10*Math.log10(I/1e-12);
}
// 真空罩：气压比例 p(0~1) 决定能传出来的声强比例，线性近似
function vacuumTransmission(pressure){
  const p=Math.max(0,Math.min(1,Number(pressure)||0));
  return p;
}
// 回声：往返时间 = 2d / v，v=0（真空）时不可听
function echo(distance,medium){
  const m=MEDIA[medium]||MEDIA.air, d=Math.max(0,Number(distance)||0);
  if(!m.v)return {time:null,audible:false,reason:'真空不能传声，没有回声'};
  const t=2*d/m.v;
  return {time:t,audible:t>0.1,reason:t>0.1?'耳能分辨原声与回声':'间隔不大于 0.1 s，原声与回声混在一起'};
}
// 声音从声源到接收者的完整链路：介质声速 + 真空衰减 + 距离衰减 + 振幅
function propagate(source,listener,medium,pressure){
  const m=MEDIA[medium]||MEDIA.air;
  const dx=(listener.x||0)-(source.x||0),dy=(listener.y||0)-(source.y||0);
  const r=Math.max(1,Math.hypot(dx,dy)/40); // 画布 40px 视作 1 m
  const amp=Math.max(0,Math.min(1,Number(source.amplitude)||0));
  const base=intensityOf(amp);
  const trans=m.v===0?0:vacuumTransmission(pressure);
  const I=base*distanceFactor(r)*trans;
  const f=Number(source.frequency)||440,p=pitchOf(f);
  return {
    intensity:I, dB:trans===0?null:decibels(I),
    distance:r, medium:m.name, speed:m.v,
    frequency:f, pitch:p,
    audible:trans>0&&I>1e-6&&p.audible,
    reason:trans===0?'真空不能传声':(!p.audible?p.tone:(I<=1e-6?'距离太远，声音太弱':'能听到'))
  };
}
// 音色波形：同频率不同形状，形状决定音色
function waveform(shape,f,phase,amp){
  const a=Math.max(0,Math.min(1,Number(amp)||1)),t=Number(phase)||0;
  const x=(2*Math.PI*(Number(f)||440)*t)% (2*Math.PI);
  if(shape==='square')return a*(Math.sin(x)>=0?1:-1);
  if(shape==='saw')return a*(2*((x/(2*Math.PI))%1)-1);
  if(shape==='triangle')return a*(2/Math.PI)*Math.asin(Math.sin(x));
  return a*Math.sin(x); // sine
}

/* =========================================================
 * 《听觉范围》可视化一帧：物理判定和动画节奏都由同一份频率算出，宿主只画不算。
 * 为什么要放进内核：skill 架构规范第九节要求「画法函数必须能从绘制状态拿到
 * 求解结果」，不能只读元件自己的参数；把节奏收进纯函数才能被单测直接验证。
 *
 * 🔴 诚实边界：屏幕不可能按 20 kHz 振动。ringDur / coneDur / scrollDur / cycles
 * 是按 log10(f) 单调压缩后的「课堂慢放示意」，只保证频率越高 → 波纹越快、
 * 锥盆越快、波形越密、滚动越快，方向与教材定性规律一致；数值不是真实周期，
 * 不许当测量值读。静止态、真空态另由 pitch.audible 决定，不靠动画造假。
 * ========================================================= */
const HEARING_AXIS={x0:120,x1:840,logMin:0,logMax:4.5,lo:20,hi:20000};
const clampH=(v,a,b)=>Math.max(a,Math.min(b,v));
function hearingAxisX(f){
  const u=Math.log10(Math.max(1,Number(f)||440));
  const A=HEARING_AXIS;
  return A.x0+(clampH(u,A.logMin,A.logMax)-A.logMin)/(A.logMax-A.logMin)*(A.x1-A.x0);
}
function hearingFrame(f){
  const freq=Math.max(1,Number(f)||440),p=pitchOf(freq);
  const u=clampH(Math.log10(freq),HEARING_AXIS.logMin,HEARING_AXIS.logMax);
  return {
    f:freq,pitch:p,audible:p.audible,level:p.level,tone:p.tone,
    x:hearingAxisX(freq),loX:hearingAxisX(HEARING_AXIS.lo),hiX:hearingAxisX(HEARING_AXIS.hi),
    cycles:Math.max(2,Math.min(12,Math.round(2+u*2))),
    ringDur:clampH(2.4-u*0.42,0.75,2.1),      // 与自由搭建扩散圈共用同一公式
    coneDur:clampH(1.2-u*0.19,0.35,1.1),
    scrollDur:clampH(3.8-u*0.62,0.9,3.6),
    /* 次声／超声也是声波，仍在传播：波纹照画，只是耳朵不回应。
     * 把「听不到」画成「没有波」是零伪造视觉明令禁止的假画面。 */
    waves:true
  };
}

/* =========================================================
 * 《声的利用·发声扬声器旁的蜡烛》可视化一帧。
 * 人教版八上 2.3 演示：在发声的扬声器前放一支点燃的蜡烛，调大扬声器的音量，
 * 观察火焰摇动；现象说明声波传递了能量，烛焰晃动是「转换法」把看不见的
 * 能量传递变成看得见的运动。教案还要求「音量足够大、距离要适当」两条控制条件。
 *
 * 物理层只复用已验证的定性关系：相对声强 ∝ A²（intensityOf）、
 * 点声源 ∝ 1/r²（distanceFactor）；声源停 ⇒ 到达的能量为 0 ⇒ 烛焰不晃。
 * 🔴 诚实边界：swing / period / waves 是按到达烛焰的相对声能压缩后的
 * 「课堂摆幅示意」，不是烛焰流体力学的测量值，也没有单位换算成真实位移；
 * 真实实验里音量过大甚至会吹灭烛焰，本页不做熄灭判定，不伪造阈值。
 * 一份帧同时供实验台画布、读数卡、记录表、自由搭建的元件画法与判据使用。
 * ========================================================= */
const SOUND_ENERGY_RULE={
  volumeMin:0.1,volumeMax:1,
  distMin:0.5,distMax:3,
  swingMax:40,swingScale:40,
  periodMin:0.45,periodMax:1.5,
  wavesMax:5,
  note:'烛焰摆幅是按到达烛焰的相对声能压缩后的课堂示意量，不是测量值'
};
function soundEnergyFrame(opts){
  const o=opts||{},R=SOUND_ENERGY_RULE;
  const volume=clampH(Number(o.volume==null?0.3:o.volume),0,1);
  const distance=clampH(Number(o.distance==null?1:o.distance),R.distMin,R.distMax);
  const playing=o.playing!==false&&volume>0;
  const I=playing?intensityOf(volume)*distanceFactor(distance):0;
  const energy=Math.sqrt(I);
  const swing=playing?clampH(energy*R.swingScale,0,R.swingMax):0;
  const period=playing?clampH(R.periodMax-energy*0.9,R.periodMin,R.periodMax):0;
  const waves=playing?Math.max(2,Math.min(R.wavesMax,Math.round(2+energy*R.wavesMax))):0;
  return {volume,distance,playing,
    I:Number(I.toFixed(4)),energy:Number(energy.toFixed(4)),
    swing:Number(swing.toFixed(1)),period:Number(period.toFixed(2)),waves,
    audible:playing&&I>1e-6,note:R.note};
}

/* =========================================================
 * 《探究乐器声音的波形图》一帧：人教版八上 2.2 演示
 * 「将音叉、钢琴与长笛发出的声音分别输送到计算机（或示波器）中，观察声音的波形图」。
 * 物理层只用真实声学里「音色由谐波成分决定」这一条：不同发声体的谐波幅度表
 * 不同，归一化后基频与峰值都相同 ⇒ 教材要求的「疏密相同、振幅相同、形状不同」。
 * 🔴 诚实边界：谐波表是典型成分构造的课堂示意波形，不是真实乐器采样；
 * 时间窗与屏幕滚动速度是慢放示意，不许当测量值读。
 * ========================================================= */
const INSTRUMENT_WAVE_RULE={
  window:0.01,samples:240,
  instruments:{
    fork:{name:'音叉',harmonics:[1,0.02]},
    piano:{name:'钢琴',harmonics:[1,0.45,0.28,0.12]},
    flute:{name:'长笛',harmonics:[1,0.18,0.06]}
  },
  fMin:110,fMax:1760,fDefault:440,
  note:'按典型谐波成分构造的课堂示意波形，不是真实乐器采样；时间窗与滚动速度是屏幕慢放示意'
};
function instrumentWaveFrame(opts){
  const o=opts||{},R=INSTRUMENT_WAVE_RULE;
  const inst=R.instruments[o.instrument]?o.instrument:'fork';
  const f=clampH(Number(o.frequency==null?R.fDefault:o.frequency),R.fMin,R.fMax);
  const amp=clampH(Number(o.amplitude==null?0.7:o.amplitude),0,1);
  const playing=o.playing!==false&&amp>0;
  const harmonics=R.instruments[inst].harmonics.slice();
  const cycles=Math.max(2,Math.round(f*R.window));
  const span=cycles/f;
  const raw=[];let rawPeak=0;
  for(let i=0;i<=R.samples;i++){
    const t=(i/R.samples)*span;
    let v=0;
    for(let k=0;k<harmonics.length;k++)v+=harmonics[k]*Math.sin(2*Math.PI*(k+1)*f*t);
    raw.push(v);rawPeak=Math.max(rawPeak,Math.abs(v));
  }
  const norm=rawPeak||1,a=playing?amp:0;
  /* 归一化后三种乐器的峰值相同（教材：振幅相同 → 响度相同），只有形状不同 */
  const samples=raw.map(v=>Number((v/norm*a).toFixed(4)));
  const energy=harmonics.reduce((s,x)=>s+x*x,0);
  const upper=harmonics.slice(1).reduce((s,x)=>s+x*x,0);
  return {
    instrument:inst,name:R.instruments[inst].name,
    frequency:f,amplitude:amp,playing,
    harmonics,cycles,span:Number(span.toFixed(6)),
    peak:Number(a.toFixed(3)),
    timbreIndex:Number(Math.sqrt(upper/energy).toFixed(3)),
    samples,scroll:Number((8/cycles).toFixed(3)),
    regular:true,note:R.note
  };
}

const AcousticsEngine={MEDIA,rulerFrequency,pitchOf,intensityOf,distanceFactor,decibels,
  vacuumTransmission,echo,propagate,waveform,HEARING_AXIS,hearingAxisX,hearingFrame,
  SOUND_ENERGY_RULE,soundEnergyFrame,INSTRUMENT_WAVE_RULE,instrumentWaveFrame};
global.AcousticsEngine=AcousticsEngine;
if(typeof module!=='undefined'&&module.exports)module.exports=AcousticsEngine;
})(typeof window!=='undefined'?window:globalThis);
