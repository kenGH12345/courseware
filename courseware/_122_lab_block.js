/* ---- 第一百二十二节：让通电线圈连续转动下去，实验区域里的开关与拖角度交互 ----
 * ken哥「开关电路这些不要放下面 就放实验区域 如果有开关直接操作开关」：
 * 本课下方控件区不新增任何通断下拉；画面里的公共开关元件、铜半环与手柄都能直接点/拖，
 * 点完写回同一份 state.p 再走宿主 recalc()，画面、观察卡、状态栏、读数、记录表同源。
 * 〔外部作品源码·中〕参考页 powerToggle / commToggle 两个开关与 stage.pointermove 拖角度；
 * 这里把它们从左侧工具条挪进 SVG 实验区域，符合 ken哥 要求，装置仍是教材那一套。
 * 右栏 #inquirySide 一字不动；教材自变量 mode/current/field/level/nudge 一个不改。 */
(function(){
  const C=(typeof E!=='undefined'&&E.EM122_MOTOR)||null;
  const btn=id=>document.getElementById(id);
  const mine=()=>(typeof state!=='undefined')&&!!C&&state.exp==='motorContinuous';
  const frame=()=>(typeof E!=='undefined'&&E.emFrame)?E.emFrame('motorContinuous',state.p,null):null;
  let dragging=false,startPx=0,startDeg=0,keyTimer=0;
  const clampDeg=v=>Math.max(C.angleMin,Math.min(C.angleMax,Math.round(Number(v)||0)));
  function repaint(){
    if(typeof computeStep==='function')computeStep();
    if(typeof paintStep==='function')paintStep();
  }
  function recalcNow(){
    if(typeof recalc==='function')recalc();else repaint();
    syncBar();
  }
  function toBoard(e){
    const svg=btn('board');if(!svg||!svg.createSVGPoint)return null;
    const pt=svg.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;
    const m=svg.getScreenCTM();if(!m)return null;
    return pt.matrixTransform(m.inverse());
  }
  /* 开关：写教材参数 power（已在上百节深链键里），不另造一套「开关状态」。 */
  function togglePower(){
    if(!mine())return;
    state.p.power=state.p.power==='off'?'on':'off';
    state.p.angle=null;
    recalcNow();
  }
  /* 铜半环：参考页 commToggle 的「换向器 未接入/接入」，对应教材两种办法
   * 「换向器（两个铜半环＋电刷）」与「两个滑环（没有换向器）」，仍是同一个 mode 自变量。 */
  function toggleComm(){
    if(!mine())return;
    const next=state.p.mode==='commutator'?'slips':'commutator';
    state.p.mode=next;state.p.angle=null;
    const sel=document.querySelector('#controls select[data-key="mode"]');
    if(sel)sel.value=next;
    recalcNow();
  }
  function setAngle(deg){
    state.p.angle=clampDeg(deg);
    repaint();syncBar();
  }
  function back(){
    state.p.angle=null;
    recalcNow();
  }
  function syncBar(){
    const box=btn('em122Box');if(box)box.style.display=mine()?'':'none';
    const t=btn('em122Read');if(!t||!mine())return;
    const O=(frame()||{}).em122,sc=O?O.scene:'motor';
    /* 追问补做：① 是导轨＋导线 ab、② 是扭转线圈，都没有换向器，工具条不能还叫人去点铜半环。 */
    const lead=sc==='wire'?'点画面「电路开关」通断电；拖手柄移动导线 ab'
      :sc==='coil'?'点画面「电路开关」通断电；拖手柄转线圈'
      :'点画面「电路开关」通断电；点铜半环换接换向器；拖手柄转线圈';
    t.textContent=O?`${lead}：此刻 ${O.deg}°（示意），电路${O.closed?'闭合':'断开'}，${O.observation.title}`
      :lead;
  }
  function boot(){
    const bar=btn('motionBar');if(!bar)return;
    if(!btn('em122Box')){
      const box=document.createElement('div');box.id='em122Box';
      box.style.cssText='display:flex;flex-wrap:wrap;gap:8px;align-items:center;width:100%;margin-top:4px';
      box.innerHTML='<span class="tip-small" id="em122Read" style="font-size:11px">点画面「电路开关」通断电；点铜半环换接换向器；拖手柄转线圈</span>'
        +'<button class="btn" id="em122Back" style="font-size:11px;padding:3px 8px">↺ 回到教材位置</button>';
      bar.appendChild(box);
      btn('em122Back').onclick=back;
    }
    const board=btn('board');
    if(board){
      /* 捕获阶段：宿主 bindLabDrag() 给 .comp 挂的 onpointerdown 会 stopPropagation
       * （第一百一十二节实证），冒泡阶段收不到点击与拖拽。 */
      board.addEventListener('pointerdown',e=>{
        if(!mine())return;
        const t=e.target&&e.target.closest?e.target.closest(
          '[data-em97-switch-hit],[data-em122-comm-hit],[data-em122-hit],[data-em122-stage]'):null;
        if(!t)return;
        e.preventDefault();e.stopPropagation();
        if(t.hasAttribute('data-em97-switch-hit')){togglePower();return;}
        if(t.hasAttribute('data-em122-comm-hit')){toggleComm();return;}
        const p=toBoard(e);if(!p)return;
        /* 连续转动的静止帧是「转满一圈」的 360°，拿它当手动观察起点会一按就撞到
         * 180° 上限；折回 0..180 的同一周期内，拖多少看多少。 */
        const O=(frame()||{}).em122;
        dragging=true;startPx=p.x;startDeg=Math.round((Number(O&&O.deg)||0)%180);
        try{board.focus&&board.focus();board.setPointerCapture&&board.setPointerCapture(e.pointerId)}catch(_){}
        syncBar();
      },true);
      board.addEventListener('pointermove',e=>{
        if(!mine())return;
        const p=toBoard(e);if(!p)return;
        const t=e.target&&e.target.closest?e.target.closest(
          '[data-em97-switch-hit],[data-em122-comm-hit],[data-em122-hit],[data-em122-stage]'):null;
        board.style.cursor=dragging?'grabbing':t?'grab':'';
        if(!dragging)return;
        /* 0.32°/px 是手动观察的课堂示意量，不是角速度，也不进记录表。 */
        setAngle(startDeg+(p.x-startPx)*0.32);
      },true);
      ['pointerup','pointercancel'].forEach(n=>board.addEventListener(n,()=>{dragging=false;syncBar()},true));
      window.addEventListener('blur',()=>{dragging=false;syncBar()});
      board.tabIndex=board.tabIndex>=0?board.tabIndex:0;
      board.addEventListener('keydown',e=>{
        if(!mine()||(e.key!=='ArrowLeft'&&e.key!=='ArrowRight'))return;
        e.preventDefault();clearTimeout(keyTimer);
        const d=e.key==='ArrowRight'?5:-5,O=(frame()||{}).em122;
        setAngle(Math.round((Number(O&&O.deg)||0)%180)+d);
        keyTimer=setTimeout(syncBar,120);
      });
    }
    /* 换教材自变量＝重新做这一组，手动观察角必须让位，否则画面停在拖出来的角度。 */
    const ctl=btn('controls');
    if(ctl)ctl.addEventListener('change',()=>{
      if(!mine())return;
      state.p.angle=null;
      setTimeout(()=>{repaint();syncBar()},40);
    },true);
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
  window.__EM122__={state:()=>({exp:typeof state!=='undefined'?state.exp:'',power:state.p.power,
    mode:state.p.mode,angle:state.p.angle,dragging}),
    togglePower,toggleComm,setAngle,back,syncBar,config:()=>C};
})();
