/* 第一百二十七节：15 课画面内器材操作。
 * 只改宿主同一份 state.p，复用 __I123__.setStep / recalc / startLabMotion；
 * 不新建物理时钟、不直接写 records、不复制内核公式。 */
(function(){
'use strict';
const E=window.MechanicsEngine,$=s=>document.querySelector(s);
if(!E||!E.F127_KINDS)return;
const is127=()=>typeof state!=='undefined'&&E.F127_KINDS.includes(state.exp);
const toast=s=>{if(typeof window.showToast==='function')window.showToast(s)};
const firstStep=k=>E.F127_STEPS[k][0][0];
function pauseOrResume(){
  if(!is127())return false;
  if(labMotion.running){
    labMotion.running=false;if(labMotion.handle){cancelAnimationFrame(labMotion.handle);labMotion.handle=null}
    updateMotionBar();panelsStep();return true;
  }
  if(labMotion.exp===state.exp&&labMotion.u>0&&!labMotion.done&&motionCfg()){
    startLabMotion();return true;
  }
  return false;
}
function runStep(step){
  if(!is127())return;
  if(state.p.step===step&&pauseOrResume())return;
  if(state.p.step!==step)window.__I123__.setStep(step);
  if(motionCfg())startLabMotion();else{recalc();toast('这一步已摆好，按画面提示继续操作器材。')}
}
function setParams(o,step){
  Object.assign(state.p,o);
  if(step&&state.p.step!==step)window.__I123__.setStep(step);else recalc();
}
function hit(name){
  if(!is127())return;
  const k=state.exp,a=String(name||'');
  if(a==='pace:fast'||a==='pace:slow'){
    if(k!=='compressionIgnition')return;
    if(state.p.step!=='ready'){toast('先点步骤①回到准备，再更换压缩方式。');return}
    setParams({pace:a.split(':')[1]});toast(a.endsWith('fast')?'已选迅速压下：点活塞开始。':'已选缓慢压下：点活塞开始。');return;
  }
  if(k==='plasticBagWater'&&a==='melt')return runStep('melt');
  if(k==='sideHoleJets'&&a==='flow')return runStep('flow');
  if(k==='magdeburg'){
    if(a==='pump'){
      if(state.p.valve==='on')return toast('进气阀已打开；要重新抽气，请先点步骤①合拢重做。');
      if(labMotion.running)return toast('这次抽气正在进行，看完内压变化再点下一次。');
      const n=Number(state.p.pumpStrokes)||0;
      if(n>=E.F127_PUMP_MAX)return toast('已到本课件演示下限 '+E.F127_PUMP_MIN+' kPa；请拖右拉环，再开阀做对照。');
      if(state.p.step==='air')window.__I123__.setStep('vacuum');
      setParams({pumpStrokes:n+1,pull:0,opened:false},'vacuum');
      startLabMotion();toast('第 '+(n+1)+' 次抽气：看内部压强逐次下降。');return;
    }
    if(a==='vent'){
      if(state.p.valve==='on')return toast('阀门已经打开；等内压稳定后拖右拉环。');
      if(!(Number(state.p.pumpStrokes)>0))return toast('先连续点泵抽气，再开阀做前后对照。');
      const before=E.f127Frame(k,state.p,null).rig.pInside;
      setParams({valve:'on',ventFrom:before,pull:0,opened:false},'vent');
      startLabMotion();toast('进气阀已开：看内压回升，再拖右拉环。');return;
    }
    if(a==='pull')return toast('请按住右拉环向右拖，拉力由真实拖动距离决定。');
  }
  if(k==='suctionCup'){
    if(a==='weight'){
      if(state.p.step==='pierced')return toast('已扎孔；点步骤①换一只吸盘重做。');
      const mass=Math.min(1000,(Number(state.p.mass)||0)+200);
      setParams({mass},'loaded');toast('已挂 '+mass+' g 钩码；先记录压附组，再点细针扎孔。');return;
    }
    if(a==='pierce'){
      if(!(Number(state.p.mass)>0))return toast('先点钩码挂上负载，再用细针扎孔。');
      return runStep('pierced');
    }
  }
  if(k==='testTubeRise'){
    if(a==='invert')return runStep('inverted');
    if(a==='release'){
      if(state.p.step==='ready')return toast('先点右侧旋转手柄，把装置倒置。');
      return runStep('release');
    }
  }
  if(k==='bottleCollapse'){
    if(a==='hotCup'){
      if(state.p.hot)return toast('热水已涮瓶；接着点瓶身倒出热水。');
      setParams({hot:true},'rinse');startLabMotion();return;
    }
    if(a==='pour'){
      if(!state.p.hot)return toast('先点热水杯涮瓶。');
      setParams({emptied:true},'pour');startLabMotion();return;
    }
    if(a==='cap'){
      if(!state.p.emptied)return toast('先倒出热水，再旋紧瓶盖。');
      setParams({capped:true},'cap');startLabMotion();return;
    }
    if(a==='cool'){
      if(!state.p.capped)return toast('瓶盖还没旋紧，不能作为密闭冷却组。');
      setParams({cooled:true},'cool');startLabMotion();return;
    }
    if(a==='vent'){
      if(!state.p.cooled)return toast('先完成旋紧冷却观察，再开盖对照。');
      setParams({open:true},'vent');startLabMotion();return;
    }
  }
  if(k==='paperBlow'&&a==='blow'){
    const start=!(state.p.step==='blow'&&state.p.on);stopMotion();
    if(start)setParams({on:true,restore:false},'blow');
    else{
      /* 停吹是本组内的物理过程，不是学生点“回第一步重做”，不能触发起重做清理。 */
      Object.assign(state.p,{on:false,restore:true,step:'still'});recalc();
    }
    if(motionCfg())startLabMotion();
    toast(start?'正在吹气：两纸靠拢；再点同一吹气口停止。':'已停止吹气：观察两纸从靠拢位置恢复自然下垂。');return;
  }
  if(k==='funnelPingpong'){
    if(a==='blow'){
      const order=['off','weak','strong'],now=order.includes(state.p.flow)?state.p.flow:'off',
        next=order[(order.indexOf(now)+1)%order.length],wasHand=state.p.hand;stopMotion();
      /* 换气流就是换一组条件：若球已落下，先由手重新托住，再让学生主动松手观察。 */
      setParams({flow:next,hand:true},'blow');
      toast((wasHand?'':'已重新托球；')+(next==='off'?'已切到无风；点托球的手松开观察。':next==='weak'?'弱风：点托球的手松开，看气流是否足够。':'强风：点托球的手松开，看球是否仍被托住。'));return;
    }
    if(a==='hand'){
      const hand=!state.p.hand;stopMotion();setParams({hand},'blow');
      if(motionCfg())startLabMotion();
      toast(hand?'手重新托住乒乓球。':'手已松开：观察当前气流能否把球托住。');return;
    }
  }
  if(k==='wingLift'&&a==='wind'){
    const start=!(state.p.step==='wind'&&state.p.on);stopMotion();
    setParams({on:start},start?'wind':'still');
    if(start){startLabMotion();toast('风机已开：拖黄色手柄改变迎角。')}
    else toast('风机已关：流线、压强差和升力归零。');return;
  }
  if(k==='boatsSpray'&&a==='spray')return runStep('spray');
  if(k==='inkDiffusion'&&a==='diffuse')return runStep('diffuse');
  if(k==='leadBond'){
    if(a==='scrape'){
      if(state.p.step!=='scrape')return toast('先点步骤①，再做接触面处理。');
      setParams({prepared:true});toast('接触面已刮平清洁；接着点铅块压紧并稍旋转。');return;
    }
    if(a==='press'){
      if(state.p.step==='load')return toast('回到步骤①可再做一组未处理接触面的对照。');
      setParams({},'press');toast(state.p.prepared?'已压紧处理过的接触面；点钩码检验。':'未刮平清洁，已直接压紧作对照；点钩码检验。');return;
    }
    if(a==='load'){
      if(state.p.step!=='press'&&state.p.step!=='load')return toast('先点铅块压紧，再挂钩码。');
      return runStep('load');
    }
  }
  if(k==='compressionIgnition'&&a==='compress')return runStep('compress');
  if(k==='airExpansionWork'){
    if(a==='pump'){
      if(state.p.step==='release')return toast('瓶塞已跳起；回到步骤①重新打气。');
      if(labMotion.running)return toast('这次打气还没完成，看完手柄与气压变化再打下一次。');
      const gauge=Math.min(80,Number(state.p.gauge||0)+20);
      setParams({gauge},'pump');startLabMotion();
      toast(gauge<40?'正在打第一次；再点一次打气筒。':'正在打第二次；看完后可以点瓶塞。');return;
    }
    if(a==='release'){
      if(Number(state.p.gauge||0)<40)return toast('先点打气筒两次，再让瓶塞跳起。');
      return runStep('release');
    }
  }
  if(k==='sensorSpecificHeat'){
    if(a==='record'){
      if(state.p.recording)return toast('计算机已经开始记录；接着点红外加热器。');
      setParams({recording:true},'record');toast('计算机开始同步记录；现在点红外加热器。');return;
    }
    if(a==='heat'){
      if(!state.p.recording)return toast('先点计算机开始记录，再打开红外加热器。');
      return runStep('heat');
    }
  }
}
function stopMotion(){
  labMotion.running=false;
  if(labMotion.handle){cancelAnimationFrame(labMotion.handle);labMotion.handle=null}
}
/* 直接拖器材会触发重画。只保留拖拽前已经真实看完的过程标记；
 * 没看完就拖仍是 done=false，记录闸门不会因此放行。 */
function recalcDirect(preserve=true){
  const observed=preserve&&labMotion.exp===state.exp&&labMotion.done?{u:labMotion.u}:null;
  recalc();
  if(observed){
    labMotion.exp=state.exp;labMotion.u=observed.u;labMotion.done=true;labMotion.running=false;
    paintStep();updateMotionBar();panelsStep();
  }
}
function applyPull(value){
  state.p.pull=Math.max(0,Math.min(4000,Math.round(value)));
  const F=E.f127Frame('magdeburg',state.p,null);
  if(F.rig.separated)state.p.opened=true;
  recalcDirect();
}
function beginDrag(t,e){
  if(!is127())return false;
  const id=t.dataset.f127Drag,k=state.exp,
    valid=(id==='pull'&&k==='magdeburg')||(id==='depth'&&k==='testTubeRise')
      ||(id==='angle'&&k==='wingLift')||((id==='boatA'||id==='boatB')&&k==='boatsSpray');
  if(!valid)return false;
  e.preventDefault();e.stopImmediatePropagation();stopMotion();
  if(id==='pull'){
    if(!['air','vacuum','pull','vent'].includes(state.p.step)){toast('点步骤①重做，或按步骤完成当前对照。');return true}
    if(state.p.step==='vacuum'&&!(Number(state.p.pumpStrokes)>0)){toast('先点抽气泵至少一次，再拖拉环。');return true}
    if(state.p.step==='vacuum')window.__I123__.setStep('pull');
  }else if(id==='depth'&&state.p.step!=='ready'){
    toast('点步骤①重新调整插入深度。');return true;
  }else if((id==='boatA'||id==='boatB')&&state.p.step!=='still'){
    toast('点步骤①回到静止组，再拖动船体调整初始中心距。');return true;
  }
  const board=$('#board'),r=board.getBoundingClientRect(),sx=e.clientX,sy=e.clientY,
    start=id==='pull'?Number(state.p.pull)||0:id==='depth'?Number(state.p.depth)||45
      :id==='angle'?Number(state.p.angle)||0:Number(state.p.gap)||260;
  const move=ev=>{
    const dx=(ev.clientX-sx)*960/Math.max(1,r.width),dy=(ev.clientY-sy)*600/Math.max(1,r.height);
    if(id==='pull'){
      applyPull(start+dx*4000/220);
    }else if(id==='depth'){
      const depth=Math.max(10,Math.min(70,Math.round(start+dy/1.8)));
      if(state.p.depth===depth)return;
      state.p.depth=depth;recalcDirect();
    }else if(id==='angle'){
      const angle=Math.max(0,Math.min(12,Math.round(start-dy/12)));
      if(state.p.angle===angle)return;
      /* 拖动中显示新迎角对应的同源读数；松手后重新播放，未看完前仍不能记录。 */
      state.p.angle=angle;recalcDirect();
    }else{
      const gap=Math.max(140,Math.min(360,Math.round(start+(id==='boatB'?dx:-dx)/1.2)));
      if(state.p.gap===gap)return;
      state.p.gap=gap;recalcDirect(false);
    }
  };
  const up=()=>{
    window.removeEventListener('pointermove',move);
    window.removeEventListener('pointerup',up);
    window.removeEventListener('pointercancel',up);
    if(id==='angle'){
      recalcDirect(false);if(state.p.on&&motionCfg())startLabMotion();
    }else recalcDirect(id!=='boatA'&&id!=='boatB');
    if(!is127())return;
    const msg=id==='pull'?'右拉环拉力 '+state.p.pull+' N；先记录当前结果，再做对照。'
      :id==='depth'?'插入深度 '+state.p.depth+' mm；点旋转手柄倒置。'
      :id==='angle'?'迎角 '+state.p.angle+'°；'+(state.p.on?'正在按新迎角重新观察，看完再记录。':'点风机后观察这一迎角。')
      :'初始中心距 '+state.p.gap+' mm；先记静止组，再点喷水器。';
    toast(msg);
  };
  window.addEventListener('pointermove',move);
  window.addEventListener('pointerup',up);
  window.addEventListener('pointercancel',up);
  return true;
}
const board=$('#board');
if(board)board.addEventListener('pointerdown',e=>{
  if(!is127())return;
  const d=e.target&&e.target.closest?e.target.closest('[data-f127-drag]'):null;
  if(d&&beginDrag(d,e))return;
  const t=e.target&&e.target.closest?e.target.closest('[data-f127-hit]'):null;if(!t)return;
  e.preventDefault();e.stopImmediatePropagation();hit(t.dataset.f127Hit);
},true);
document.addEventListener('keydown',e=>{
  if(!is127()||e.repeat)return;
  const d=e.target&&e.target.closest?e.target.closest('[data-f127-drag]'):null;
  if(d&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){
    e.preventDefault();e.stopImmediatePropagation();
    const id=d.dataset.f127Drag,delta=(e.key==='ArrowRight'||e.key==='ArrowUp')?1:-1;
    if(id==='pull'){
      if(state.p.step==='vacuum')window.__I123__.setStep('pull');
      applyPull((Number(state.p.pull)||0)+delta*20);
    }else if(id==='depth'){
      state.p.depth=Math.max(10,Math.min(70,(Number(state.p.depth)||45)+delta));recalcDirect();
    }else if(id==='angle'){
      state.p.angle=Math.max(0,Math.min(12,(Number(state.p.angle)||0)+delta));recalcDirect(false);
      if(state.p.on&&motionCfg())startLabMotion();
    }else if(id==='boatA'||id==='boatB'){
      if(state.p.step!=='still')toast('点步骤①回到静止组，再调整初始中心距。');
      else{
        const sign=id==='boatB'?1:-1;
        state.p.gap=Math.max(140,Math.min(360,(Number(state.p.gap)||260)+sign*delta*5));recalcDirect(false);
      }
    }
    const next=document.querySelector('#board [data-f127-drag="'+id+'"]');if(next)next.focus();
    return;
  }
  if(e.key!=='Enter'&&e.key!==' ')return;
  const st=e.target&&e.target.closest?e.target.closest('[data-e85-step]'):null;
  if(st){e.preventDefault();window.__I123__.setStep(st.dataset.e85Step);return}
  const t=e.target&&e.target.closest?e.target.closest('[data-f127-hit]'):null;if(!t)return;
  e.preventDefault();hit(t.dataset.f127Hit);
});
/* 回到教材第一步就是换一套器材重做本组：只重置本课条件，不清记录表。 */
const SET_STEP_BASE=window.__I123__&&window.__I123__.setStep;
if(SET_STEP_BASE)window.__I123__.setStep=function(s){
  let changed=false,before='';
  if(is127()){
    before=state.p.step;
    if(s===firstStep(state.exp)){
      if(state.exp==='leadBond'&&state.p.prepared){state.p.prepared=false;changed=true}
      if(state.exp==='airExpansionWork'&&state.p.gauge){state.p.gauge=0;changed=true}
      if(state.exp==='sensorSpecificHeat'&&state.p.recording){state.p.recording=false;changed=true}
      if(state.exp==='magdeburg'){
        Object.assign(state.p,{pumpStrokes:0,pull:0,valve:'off',ventFrom:101,opened:false});changed=true;
      }
      if(state.exp==='suctionCup'){state.p.mass=0;changed=true}
      if(state.exp==='testTubeRise'){
        Object.assign(state.p,{depth:45,inverted:false});changed=true;
      }
      if(state.exp==='bottleCollapse'){
        Object.assign(state.p,{hot:false,emptied:false,capped:false,cooled:false,open:false});changed=true;
      }
      if(state.exp==='paperBlow'){
        Object.assign(state.p,{on:false,restore:false});changed=true;
      }
      if(state.exp==='funnelPingpong'){
        Object.assign(state.p,{flow:'off',hand:true});changed=true;
      }
      if(state.exp==='wingLift'){
        Object.assign(state.p,{on:false,angle:8});changed=true;
      }
      if(state.exp==='boatsSpray'){
        state.p.gap=260;changed=true;
      }
    }
  }
  const ret=SET_STEP_BASE(s);
  if(changed&&before===s)recalc();
  return ret;
};
/* 直接点器材就是开始／暂停／继续，不再显示一个重复的「开始实验」按钮。 */
const UPDATE_MOTION_BASE=updateMotionBar;
updateMotionBar=function(){
  UPDATE_MOTION_BASE();
  if(!is127())return;
  const btn=$('#motionBtn'),hint=$('#motionHint');if(btn)btn.style.display='none';
  if(!hint)return;
  if(!motionCfg())hint.textContent='按左上角步骤与画面提示直接操作器材；能动的步骤会自动播完。';
  else if(labMotion.running)hint.textContent='器材正在运动：再点同一器材可暂停；读数与画面同步变化。';
  else if(labMotion.done)hint.textContent='这一步已看完：到做中学记这一组，或点步骤做对照。';
  else if(labMotion.u>0)hint.textContent='已暂停：再点同一器材从这一帧继续。';
  else hint.textContent='点画面里的器材开始这一步，不另设重复的开始按钮。';
};
window.__I127__={hit,is127,runStep,pauseOrResume,
  state:()=>is127()?{kind:state.exp,step:state.p.step,u:labMotion.u,done:labMotion.done,running:labMotion.running}:null};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>{if(is127())updateMotionBar()});
else if(is127())updateMotionBar();
})();
