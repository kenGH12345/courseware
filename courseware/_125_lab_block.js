/* =========================================================================
 * 第一百二十五节 · 四条电学演示的画面内交互与课堂体验（末尾独立块）
 * 只改 TB94.p 这一份状态再调 TB94.renderFrame()，物理规则全在 circuit-engine.js，
 * 画法全在 circuit-elements.js；这里不复制公式、不复制装置、不写实验名判断表。
 * 参考《电学四项演示实验.html》的交互／功能／体验：点画面实物、自动对照、
 * 演示时钟加速、到时自动记录、换组恢复相同初温、对照柱、模型边界提示。
 * ========================================================================= */
(function(){
'use strict';
const CE=window.CircuitEngine,TB=window.__TB94__,IC=window.InquiryCore;
if(!CE||!TB||!IC||!CE.F125_KEYS)return;
const KEYS=CE.F125_KEYS,HEAT=CE.F125_HEAT,METER=CE.F125_METER,LAMP=CE.F125_LAMP;
const $=s=>document.querySelector(s);
const is125=()=>KEYS.indexOf(TB.exp)>=0&&TB.active;
const endT=k=>(k==='meterDiscCompare'?METER.compareTime
  :k==='bulbVoltageBrightness'?0:HEAT.tEnd);
/* 自动对照的阶段表：只列「换哪个条件」，教材步骤与读数仍由同一份内核帧给。 */
const AUTO=Object.freeze({
  meterDiscCompare:Object.freeze([{appliance:'led',step:'led'},{appliance:'dryer',step:'dryer'}]),
  jouleHeatR:Object.freeze([{current:0.6,step:'heat'},{current:0.3,step:'compare'}]),
  jouleHeatI:Object.freeze([{current:0.3,step:'heat'},{current:0.6,step:'compare'}])
});
const AUTO_LABEL=Object.freeze({meterDiscCompare:'自动对照：各通电 30 s',
  jouleHeatR:'自动对照：各加热 60 s',jouleHeatI:'自动对照：各加热 60 s'});
let auto=null,raf=0,last=0,lastPaint=0;
const toast=s=>{if(typeof window.showToast==='function')window.showToast(s)};
/* 对照柱只读「学生真正记下的那几组」，不另存一份假数据。 */
function syncBars(){
  if(!is125())return;
  const k=TB.exp,rs=(typeof state!=='undefined'&&Array.isArray(state.records))
    ?state.records.filter(r=>r&&r.kind===k):[],b={};
  if(k==='meterDiscCompare'){
    rs.forEach(r=>{if(r.appliance==='led')b.led=Math.max(b.led||0,Number(r.revs)||0);
      if(r.appliance==='dryer')b.dryer=Math.max(b.dryer||0,Number(r.revs)||0)});
  }else if(k==='bulbVoltageBrightness'){
    rs.forEach(r=>{b[String(r.U)]=Math.max(b[String(r.U)]||0,Number(r.P)||0)});
  }else if(k==='jouleHeatR'){
    const r=rs[rs.length-1];if(r){b.a=Number(r.hA)||0;b.b=Number(r.hB)||0}
  }else if(k==='jouleHeatI'){
    rs.forEach(r=>{const key=Number(r.I)<=HEAT.currents[0]?'low':'high';
      b[key]=Math.max(b[key]||0,Number(r.Q1)||0)});
  }
  TB.p.bars=b;
}
const RENDER_FRAME_BASE=TB.renderFrame;
TB.renderFrame=function(){syncBars();RENDER_FRAME_BASE()};
/* 参考作品的三件工具：自动对照、演示时钟加速、复位；都放在画面下方的工具条里，
 * 不另起一套控件区下拉。学生能直接在画面里操作的开关／档位仍画在 SVG 上。 */
const MOTION_BASE=TB.renderMotion;
TB.renderMotion=function(S){
  if(!is125())return MOTION_BASE(S);
  const k=TB.exp,host=$('#tbMotion');if(!host)return;
  const scale=Number(TB.p.timeScale)||10,scales=CE.F125_SCALES;
  let s='';
  if(AUTO[k])s+=`<button class="btn pri" data-i125="auto" id="i125Auto">`
    +`${auto?'■ 停止自动对照':'▶ '+AUTO_LABEL[k]}</button>`;
  if(k!=='bulbVoltageBrightness')
    s+=scales.map(x=>`<button class="btn${x===scale?' on':''}" data-i125="scale" data-i125-scale="${x}">`
      +`${x}×</button>`).join('');
  s+=`<button class="btn" data-i125="reset" id="i125Reset">复位</button>`;
  s+=`<span class="tb-motion-txt" data-i125-hint="1">${hintText()}</span>`;
  host.innerHTML=s;
};
function hintText(){
  const k=TB.exp;
  if(auto)return '自动对照第 '+(auto.idx+1)+'/'+AUTO[k].length+' 组 · '
    +(TB.p.on?'计时中':'已暂停，再闭合画面开关继续这一组');
  if(k==='meterDiscCompare')return '点画面里的用电器和开关，或用自动对照各通电 30 s；时钟加速只缩短等待。';
  if(k==='bulbVoltageBrightness')return '点画面上的 24／36／40 V 电源档位或开关，逐档读 U、I、P 并各记一组。';
  if(k==='jouleHeatR')return '点两容器之间的开关通电 60 s，或换电流再做一组；Δh 是课堂示意量。';
  return '点容器左侧的开关通电 60 s，或用自动对照各加热 60 s；第二组恢复相同初温。';
}
function setParams(o){Object.assign(TB.p,o);TB.renderFrame()}
function stopAuto(){auto=null;stopTick()}
function resetSession(keep){
  const d=Object.assign({},CE.F125_DEFAULTS[TB.exp]);
  if(keep)Object.keys(keep).forEach(k=>{d[k]=keep[k]});
  setParams(d);
}
function switchHit(){
  if(!is125())return;
  const k=TB.exp,T=endT(k);
  /* 到时再点开关＝重新做一组；参考作品也是「本次计时与转数归零」。 */
  if(T&&Number(TB.p.t)>=T-1e-6)setParams({t:0,on:true});
  else setParams({on:!TB.p.on});
  /* 手动通电与自动对照共用同一条计时循环：只写 TB94.p.t 再重画同一份帧。 */
  if(TB.p.on&&T)startTick();else stopTick();
}
function hit(name){
  if(!is125())return;
  const k=TB.exp,parts=name.split(':'),a=parts[0],v=parts[1];
  if(a==='switch'){switchHit();return}
  if(a==='appliance'&&k==='meterDiscCompare'&&CE.F125_APPLIANCE[v]){
    stopAuto();setParams({appliance:v,t:0,on:false,step:v==='led'?'led':'dryer'});return}
  if(a==='volt'&&k==='bulbVoltageBrightness'&&LAMP.volts.indexOf(Number(v))>=0){
    const U=Number(v);setParams({U,on:true,t:0,
      step:({24:'low',36:'rated',40:'high'})[String(U)]});return}
  if(a==='current'&&(k==='jouleHeatR'||k==='jouleHeatI')&&HEAT.currents.indexOf(Number(v))>=0){
    stopAuto();setParams({current:Number(v),t:0,on:false,step:'check'});return}
}
/* 画面内操作：挂在 SVG 本身的捕获阶段委托，重画 innerHTML 不丢事件。 */
const board=$('#tbBoard');
if(board)board.addEventListener('pointerdown',e=>{
  if(!is125())return;
  const t=e.target&&e.target.closest?e.target.closest('[data-e125-hit]'):null;
  if(!t)return;
  e.preventDefault();e.stopImmediatePropagation();hit(t.dataset.e125Hit);
},true);
/* 参考作品支持回车断合电路：不在输入框里时，Enter/空格等于点画面开关。 */
document.addEventListener('keydown',e=>{
  if(!is125()||e.repeat)return;
  const n=e.target&&e.target.tagName;
  if(n==='INPUT'||n==='TEXTAREA'||n==='SELECT')return;
  if(e.key==='Enter'||e.key===' '){e.preventDefault();switchHit()}
});
/* 教材步骤条点一步，带出这一步对应的条件（撤下拉后仍同源，不另建第二套 UI）。 */
const steps=$('#tbSteps');
const STEP_LINKS=Object.freeze({
  meterDiscCompare:Object.freeze({observe:{appliance:'led',t:0,on:false},
    led:{appliance:'led',on:false},dryer:{appliance:'dryer',on:false},judge:{on:false}}),
  bulbVoltageBrightness:Object.freeze({low:{U:24,on:true},rated:{U:36,on:true},
    high:{U:40,on:true},judge:{on:true}}),
  jouleHeatR:Object.freeze({check:{t:0,on:false},heat:{on:false},compare:{on:false},judge:{on:false}}),
  jouleHeatI:Object.freeze({check:{t:0,on:false},heat:{on:false},compare:{on:false},judge:{on:false}})
});
if(steps)steps.addEventListener('click',e=>{
  if(!is125())return;
  const t=e.target&&e.target.closest?e.target.closest('[data-tb94-step]'):null;if(!t)return;
  stopAuto();
  const L=STEP_LINKS[TB.exp]||{},o=L[t.dataset.tb94Step];
  if(o)Object.assign(TB.p,o);
},true);
/* 工具条：自动对照／时钟倍率／复位 */
const motion=$('#tbMotion');
if(motion)motion.addEventListener('click',e=>{
  const t=e.target&&e.target.closest?e.target.closest('[data-i125]'):null;
  if(!t||!is125())return;
  const a=t.dataset.i125;
  if(a==='scale'){setParams({timeScale:Number(t.dataset.i125Scale)});return}
  if(a==='reset'){stopAuto();resetSession();toast('已复位：计时与读数归零，记录表保留');return}
  if(a==='auto'){if(auto)stopAuto();else startAuto();TB.renderFrame()}
});
function startAuto(){
  const k=TB.exp,A=AUTO[k];if(!A)return;
  state.records=[];state.conclusion='';
  IC.renderDataPanel();
  auto={idx:0};
  Object.assign(TB.p,CE.F125_DEFAULTS[k],A[0],{t:0,on:true,bars:{}});
  TB.renderFrame();startTick();
  toast(AUTO_LABEL[k]+'：第一组开始');
}
/* 到时自动记一组：走公共做中学的真人记录路径，不自己往表格塞数据。 */
function recordNow(){
  const before=(state.records||[]).length;
  IC.recordReading();
  return (state.records||[]).length>before;
}
function stageDone(){
  const k=TB.exp,T=endT(k);
  TB.p.t=T;TB.p.on=false;
  TB.renderFrame();          /* 先让读数停在整 30 / 60 s，再交给记录闸门 */
  const ok=recordNow();
  if(!ok)toast('这一组没能记进表格：请先满足记录条件');
  if(!auto){TB.renderFrame();return}
  const A=AUTO[k],i=auto.idx+1;
  if(i>=A.length){auto=null;toast('两组对照完成：比较相同时间的读数');TB.renderFrame();return}
  auto.idx=i;
  /* 第二组恢复相同初温：t 归零、条件换、开关重合，读数与柱一起重画。 */
  Object.assign(TB.p,A[i],{t:0,on:true});
  TB.renderFrame();startTick();
  toast('第一组已记录，条件已归位，第二组开始');
}
function tick(ts){
  if(!TB.p.on||!is125()||!endT(TB.exp)){raf=0;last=0;return}
  if(!last)last=ts;
  const dt=Math.min(0.1,(ts-last)/1000);last=ts;
  const T=endT(TB.exp),scale=Number(TB.p.timeScale)||1;
  TB.p.t=Math.min(T,Number(TB.p.t||0)+dt*scale);
  if(ts-lastPaint>80){lastPaint=ts;TB.renderFrame()}
  if(TB.p.t>=T-1e-6){raf=0;last=0;stageDone();return}
  raf=requestAnimationFrame(tick);
}
function startTick(){stopTick();last=0;lastPaint=0;raf=requestAnimationFrame(tick)}
function stopTick(){if(raf){cancelAnimationFrame(raf);raf=0}last=0}
/* 换课／换视图：自动对照停下，不留上一课在跑的计时器。 */
const SET_EXP_BASE=TB.setExp;
TB.setExp=function(k){stopAuto();SET_EXP_BASE(k);TB.renderFrame()};
window.__I125__={config:()=>({AUTO,AUTO_LABEL,STEP_LINKS}),hit,startAuto,resetSession,
  syncBars,is125,auto:()=>auto,recordNow,stopAuto};
/* 独立块在宿主之后执行：把首帧按 125 的工具条与对照柱重画一次。 */
if(is125())TB.renderFrame();
})();
