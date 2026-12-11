/* ---- 第一百一十六节：通电线圈扭转交互骨架（生成侧·末尾独立 script）----
 * 借用户提供的《通电线圈在磁场中的扭动实验.html》的「stage.pointermove 拖动画面改角度」、
 * 「显示复选」与 `state→solve→update` 单向流；不改 labTick／paintStep／InquiryCore，
 * 不改教材结论、记录表与结论闸门，不给任何高中定量读数。
 * 〔拓展，不要求初中掌握〕参考页 J／DAMPING／TURNS／AREA、力矩公式与 N·m/rad·s⁻¹ 不搬。 */
(function(){
  const C=(typeof E!=='undefined'&&E.EM116_TWIST)||null;
  const btn=id=>document.getElementById(id);
  const mine=()=>(typeof state!=='undefined')&&!!C&&state.exp==='coilTwist';
  const frame=()=>(typeof E!=='undefined'&&E.emFrame)?E.emFrame('coilTwist',state.p,null):null;
  let dragging=false,startPx=0,startDeg=0,keyTimer=0;
  const clampDeg=v=>Math.max(C.angleMin,Math.min(C.angleMax,Math.round(Number(v)||0)));
  /* 画面读 computeStep() 缓存的 solution.frame；只 paintStep() 会一直画旧帧（第一百一十三节实证）。 */
  function repaint(){
    if(typeof computeStep==='function')computeStep();
    if(typeof paintStep==='function')paintStep();
  }
  function toBoard(e){
    const svg=btn('board');if(!svg||!svg.createSVGPoint)return null;
    const pt=svg.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;
    const m=svg.getScreenCTM();if(!m)return null;
    return pt.matrixTransform(m.inverse());
  }
  function setAngle(deg){
    state.p.angle=clampDeg(deg);
    repaint();syncBar();
  }
  function back(){
    state.p.angle=null;
    if(typeof recalc==='function')recalc();else repaint();
    syncBar();
  }
  function syncBar(){
    const box=btn('em116Box');if(box)box.style.display=mine()?'':'none';
    const t=btn('em116Read');if(!t||!mine())return;
    const O=(frame()||{}).em116;
    t.textContent=O?`拖画面转线圈（也可按 ← →）：此刻 ${O.deg}°（示意），${O.observation.title}；甲乙丙各记一组`
      :'拖画面转线圈（也可按 ← →）：甲乙丙各记一组';
  }
  function boot(){
    const bar=btn('motionBar');if(!bar)return;
    if(!btn('em116Box')){
      const box=document.createElement('div');box.id='em116Box';
      box.style.cssText='display:flex;flex-wrap:wrap;gap:8px;align-items:center;width:100%;margin-top:4px';
      box.innerHTML='<span class="tip-small" id="em116Read" style="font-size:11px">拖画面转线圈（也可按 ← →）</span>'
        +'<button class="btn" id="em116Back" style="font-size:11px;padding:3px 8px">↺ 回到教材位置</button>';
      bar.appendChild(box);
      btn('em116Back').onclick=back;
    }
    const board=btn('board');
    if(board){
      /* 捕获阶段：宿主 bindLabDrag() 给 .comp 挂的 onpointerdown 会 stopPropagation
       * （第一百一十二节实证），冒泡阶段收不到拖拽事件。 */
      board.addEventListener('pointerdown',e=>{
        if(!mine())return;
        const p=toBoard(e);if(!p)return;
        const onHandle=e.target&&e.target.closest&&e.target.closest('[data-em116-hit]');
        const onStage=e.target&&e.target.closest&&e.target.closest('[data-em116-stage]');
        if(!onHandle&&!onStage)return;
        e.preventDefault();e.stopPropagation();
        dragging=true;startPx=p.x;startDeg=Number((frame()||{}).coilAngle||0);
        try{board.focus&&board.focus();board.setPointerCapture&&board.setPointerCapture(e.pointerId)}catch(_){}
        syncBar();
      },true);
      board.addEventListener('pointermove',e=>{
        if(!mine())return;
        const p=toBoard(e);if(!p)return;
        const onHandle=e.target&&e.target.closest&&e.target.closest('[data-em116-hit]');
        const onStage=e.target&&e.target.closest&&e.target.closest('[data-em116-stage]');
        board.style.cursor=dragging?'grabbing':(onHandle||onStage)?'grab':'';
        if(!dragging)return;
        /* 0.32°/px 是手动观察用的课堂示意量，不是角速度，也不进记录表。 */
        setAngle(startDeg+(p.x-startPx)*0.32);
      },true);
      ['pointerup','pointercancel'].forEach(n=>board.addEventListener(n,()=>{dragging=false;syncBar()},true));
      window.addEventListener('blur',()=>{dragging=false;syncBar()});
      board.tabIndex=board.tabIndex>=0?board.tabIndex:0;
      board.addEventListener('keydown',e=>{
        if(!mine()||(e.key!=='ArrowLeft'&&e.key!=='ArrowRight'))return;
        e.preventDefault();clearTimeout(keyTimer);
        const d=e.key==='ArrowRight'?5:-5;
        setAngle((Number((frame()||{}).coilAngle)||0)+d);
        keyTimer=setTimeout(syncBar,120);
      });
    }
    /* 换起始位置／电源／画面标注＝重新做教材那一组，手动观察角必须让位，
     * 否则画面停在拖出来的角度，却还写着「图甲顺时针转过一个角度」。捕获阶段才不慢一格。 */
    const ctl=btn('controls');
    if(ctl)ctl.addEventListener('change',()=>{
      if(!mine())return;
      state.p.angle=null;
      setTimeout(()=>{repaint();syncBar()},40);
    },true);
    /* 点「开始实验」也要解除手动观察角，不然播放相位被覆盖，看着像不动。 */
    document.addEventListener('click',e=>{
      if(!mine()||!e.target||!e.target.closest||!e.target.closest('#motionBtn'))return;
      state.p.angle=null;
    },true);
    document.addEventListener('click',e=>{if(e.target&&e.target.closest&&e.target.closest('[data-exp]'))
      setTimeout(syncBar,80)},true);
    /* 自动播放时工具条跟着同一份帧走；手动拖动时不抢画面。 */
    setInterval(()=>{if(!mine()||dragging)return;syncBar()},200);
    syncBar();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
  window.__EM116__={state:()=>({exp:typeof state!=='undefined'?state.exp:'',angle:state.p.angle,
    dragging,marks:state.p.marks}),setAngle,back,syncBar,config:()=>C};
})();
