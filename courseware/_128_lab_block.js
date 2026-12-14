/* =========================================================================
 * 第一百二十八节 · 三条电学实验的画面内交互（末尾独立块）
 * 只改 TB94.p 这一份状态；电学计算仍在内核，装置仍在元件层，记录仍走公共做中学。
 * 关键门槛：换电阻必须断电；tuned 只能由真实拖滑片建立；熔断必须逐帧看到。
 * ========================================================================= */
(function(){
'use strict';
const CE=window.CircuitEngine,TB=window.__TB94__,IC=window.InquiryCore;
if(!CE||!TB||!IC||!CE.F128_KEYS)return;
const KEYS=CE.F128_KEYS,$=s=>document.querySelector(s);
const is128=()=>KEYS.indexOf(TB.exp)>=0&&TB.active;
const explore=()=>TB.exp==='currentVoltage'||TB.exp==='currentResistance';
const toast=s=>{if(typeof window.showToast==='function')window.showToast(s)};
let drag=null,raf=0,last=0,lastPaint=0;
function render(){TB.recalcKeepMotion()}
function setParams(o){Object.assign(TB.p,o);render();syncHeat()}
function stopHeat(){if(raf){cancelAnimationFrame(raf);raf=0}last=0}
function switchExplore(){
  if(TB.p.on){setParams({on:false,step:TB.exp==='currentVoltage'?'safe':'change'});return}
  if(!TB.p.safe&&Number(TB.p.slide)<.999){
    toast('闭合前先把滑片拖到最大阻值处，再点开关。');return;
  }
  const o={on:true,safe:true};
  if(TB.exp==='currentVoltage')o.step='measure';
  else o.step=TB.p.tuned?'measure':'adjust';
  setParams(o);
}
function switchFuse(){setParams({on:!TB.p.on,step:TB.p.blown?'blown':(TB.p.load==='overload'?'overload':'normal')})}
function changeResistor(R){
  if(TB.exp!=='currentResistance'||CE.F128_RESISTORS.indexOf(R)<0)return;
  if(TB.p.on){toast('更换定值电阻前必须先点开关断电。');return}
  if(TB.p.R===R){toast('当前已经接入 '+R+' Ω；可以点另一种电阻卡。');return}
  setParams({R,on:false,tuned:false,step:'change'});
  toast('已换 '+R+' Ω：闭合开关后还要重新拖滑片，调回同一控制电压。');
}
function cycleResistor(){
  const a=CE.F128_RESISTORS,i=a.indexOf(Number(TB.p.R));
  changeResistor(a[(i+1+a.length)%a.length]);
}
function changeLoad(load){
  if(TB.exp!=='fuseAction')return;
  if(TB.p.blown){
    if(load!=='normal'){toast('保险丝已熔断，先断电并排除故障。');return}
    if(TB.p.on){toast('先点开关断电，再撤掉故障负载。');return}
    setParams({load:'normal',step:'clear'});toast('故障负载已撤掉；现在可以点保险丝更换。');return;
  }
  setParams({load,heat:load==='normal'?0:TB.p.heat,step:load==='normal'?'normal':'overload'});
}
function replaceFuse(){
  if(TB.exp!=='fuseAction')return;
  if(!TB.p.blown){toast('保险丝还没熔断，不需要更换。');return}
  if(TB.p.on){toast('更换保险丝前必须先断电。');return}
  if(TB.p.load!=='normal'){toast('先撤掉造成过流的故障负载，再更换。');return}
  setParams({heat:0,blown:false,observedBlown:false,replaced:true,on:false,step:'normal'});
  toast('新保险丝已装好，故障也已排除；可以重新闭合开关。');
}
function hit(name){
  if(!is128())return;
  if(name==='switch'){explore()?switchExplore():switchFuse();return}
  if(name==='fuse'){replaceFuse();return}
  if(name==='cycleR'){cycleResistor();return}
  const a=name.split(':');
  if(a[0]==='R')changeResistor(Number(a[1]));
  if(a[0]==='load')changeLoad(a[1]);
}
/* 直接拖 SVG 滑片。重画后命中节点会换，所以移动与松手统一挂 window；
 * tuned 只有指针真的移动过且当前帧到控制电压时才置真，不能由终态反推。 */
function slideTo(clientX){
  if(!drag||!explore())return;
  if(Math.abs(clientX-drag.x)>2)drag.moved=true;
  const track=$('#tbBoard [data-e128-slide-track]');if(!track)return;
  const r=track.getBoundingClientRect(),slide=Math.max(0,Math.min(1,(clientX-r.left)/r.width));
  TB.p.slide=Math.round(slide*100)/100;
  TB.p.step=TB.exp==='currentVoltage'?'measure':'adjust';
  if(TB.exp==='currentResistance'&&TB.p.on&&drag.moved){
    const F=CE.currentResistanceFrame(TB.p);if(F.atTarget)TB.p.tuned=true;
  }
  render();
}
const board=$('#tbBoard');
if(board)board.addEventListener('pointerdown',e=>{
  if(!is128())return;
  const t=e.target&&e.target.closest?e.target.closest('[data-e128-hit],[data-e125-hit]'):null;if(!t)return;
  const name=t.dataset.e128Hit||t.dataset.e125Hit;
  if(name==='slide'){
    e.preventDefault();e.stopImmediatePropagation();
    drag={x:e.clientX,y:e.clientY,moved:false,id:e.pointerId};return;
  }
  e.preventDefault();e.stopImmediatePropagation();hit(name);
},true);
window.addEventListener('pointermove',e=>{if(drag&&e.pointerId===drag.id){e.preventDefault();slideTo(e.clientX)}},true);
window.addEventListener('pointerup',e=>{
  if(!drag||e.pointerId!==drag.id)return;
  const moved=drag.moved;drag=null;
  if(moved&&TB.exp==='currentResistance'){
    const F=CE.currentResistanceFrame(TB.p);
    toast(F.atTarget?'电压已调回控制值，可以记这一组。':'还没调回控制电压，继续拖滑片。');
  }
},true);
window.addEventListener('pointercancel',()=>{drag=null},true);
window.addEventListener('blur',()=>{drag=null});
/* 保险丝发热逐帧推进。只有这一帧确实过流才计时；断电或撤故障会停下。 */
function heatTick(ts){
  if(!is128()||TB.exp!=='fuseAction'||!TB.p.on||TB.p.blown||TB.p.load!=='overload'){raf=0;last=0;return}
  const F=CE.fuseActionFrame(TB.p);if(!F.over){raf=0;last=0;return}
  if(!last)last=ts;const dt=Math.min(.08,(ts-last)/1000);last=ts;
  TB.p.heat=Math.min(1,Number(TB.p.heat||0)+dt*CE.F128_SUPPLY.fuseHeatRate);
  if(TB.p.heat>=1){
    TB.p.blown=true;TB.p.observedBlown=true;TB.p.step='blown';
    raf=0;last=0;render();toast('保险丝熔断：电路切断，电流为 0，用电器停止工作。');return;
  }
  if(ts-lastPaint>70){lastPaint=ts;render()}
  raf=requestAnimationFrame(heatTick);
}
function syncHeat(){
  if(!is128()||TB.exp!=='fuseAction'){stopHeat();return}
  const F=CE.fuseActionFrame(TB.p);
  if(F.over&&!F.blown){if(!raf){last=0;lastPaint=0;raf=requestAnimationFrame(heatTick)}}else stopHeat();
}
/* 步骤条只恢复到可操作状态，不直接伪造“已调压／已熔断”。 */
const steps=$('#tbSteps');
if(steps)steps.addEventListener('click',e=>{
  if(!is128())return;
  const t=e.target&&e.target.closest?e.target.closest('[data-tb94-step]'):null;if(!t)return;
  e.preventDefault();e.stopImmediatePropagation();
  const s=t.dataset.tb94Step,k=TB.exp;
  if(k==='currentVoltage'){
    if(s==='safe')setParams({step:'safe',on:false,slide:1,safe:false});
    else if(s==='measure')setParams({step:'measure'});
    else setParams({step:'judge',on:false});
  }else if(k==='currentResistance'){
    if(s==='safe')setParams({step:'safe',on:false,slide:1,safe:false,tuned:false});
    else if(s==='change')setParams({step:'change',on:false,tuned:false});
    else if(s==='judge')setParams({step:'judge',on:false});
    else setParams({step:s});
  }else{
    if(s==='normal'&&!TB.p.blown)setParams({step:'normal',load:'normal',heat:0,on:false});
    else if(s==='overload'&&!TB.p.blown)setParams({step:'overload',load:'overload'});
    else if(s==='clear'&&TB.p.blown)setParams({step:'clear',on:false});
    else if(s==='judge')setParams({step:'judge',on:false});
    else toast('这一步要靠实际观察完成，不能直接跳到熔断终态。');
  }
},true);
const SET_EXP_BASE=TB.setExp;
TB.setExp=function(k){stopHeat();drag=null;SET_EXP_BASE(k);syncHeat()};
window.__I128__={is128,hit,changeResistor,changeLoad,replaceFuse,syncHeat,stopHeat,
  dragging:()=>drag,heating:()=>!!raf};
if(is128())syncHeat();
})();
