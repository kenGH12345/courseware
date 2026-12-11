/* ---- 第一百一十三节：手摇发电机交互骨架（生成侧·末尾独立 script）----
 * 借用户提供的《手摇切割磁感应线发电实验.html》main.js 的「抓住摇柄转一转、state→solve→update」
 * 骨架，以及第一百一十二节修好的捕获阶段拖法；不改 labTick／paintStep／InquiryCore，
 * 不改内核物理与教材结论。曲线、像素、相位、示意角速度档全是课堂示意量。
 * 〔拓展，不要求初中掌握〕参考页的 e=NBAω sinθ、Φ=BA cosθ、T/Ω/mWb/rpm、中性面一律不搬。 */
(function(){
  const C=(typeof E!=='undefined'&&E.EM113_CRANK)||null;
  const btn=id=>document.getElementById(id);
  const mine=()=>(typeof state!=='undefined')&&!!C&&state.exp==='handGenerator';
  const STEP_LOAD=Object.freeze({lamp:'lamp',meter:'meter',leds:'leds'});
  /* 上一次采样记 0：进课还没摇时不凭空冒出一个点；第一次真摇时波形从零线起步。 */
  let dragging=false,lastAngle=0,lastT=0,history=[],lastVal=0,keyTimer=0;
  const n3=v=>Math.round(Math.max(-1,Math.min(1,Number(v)||0))*1000)/1000;
  const frame=u=>(typeof E!=='undefined'&&E.emFrame)?E.emFrame('handGenerator',state.p,u):null;
  function push(v){
    const x=n3(v);if(lastVal!==null&&x===lastVal)return false;
    if(!history.length&&x!==0)history.push(0);
    history.push(x);lastVal=x;
    if(history.length>C.traceN)history.shift();
    state.p.trace=history.slice();return true;
  }
  /* 画面读的是 computeStep() 缓存的 solution.frame；只调 paintStep() 会一直画旧帧，
   * 摇柄、曲线、因果链看着「拖不动」。重算 solution 不碰 labMotion，播动画时不会被打断。 */
  function repaint(){
    if(typeof computeStep==='function')computeStep();
    if(typeof paintStep==='function')paintStep();
  }
  function sample(u){
    const f=frame(u);if(!f)return;
    if(push(f.current))repaint();
  }
  function toBoard(e){
    const svg=btn('board');if(!svg||!svg.createSVGPoint)return null;
    const pt=svg.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;
    const m=svg.getScreenCTM();if(!m)return null;
    return pt.matrixTransform(m.inverse());
  }
  function pointerAngle(e){
    const p=toBoard(e);if(!p)return null;
    return Math.atan2(C.cy-p.y,p.x-C.cx)*180/Math.PI;
  }
  function delta(a,b){let d=a-b;while(d>180)d-=360;while(d<-180)d+=360;return d}
  function setCrank(deg,omega){
    state.p.crank=Math.round(((deg%360)+360)%360*10)/10;
    state.p.omega=omega||0;
    sample(null);
    if(typeof recalc==='function')recalc();
  }
  function finish(){
    if(!dragging)return;
    dragging=false;state.p.omega=0;
    /* 松手回零：停在某个角度却报「摇柄已停、电流正向」是假现象；要看某一瞬间用定格按钮。 */
    state.p.crank=0;
    if(history.length)push(0);
    if(typeof recalc==='function')recalc();
    syncBar();
  }
  function syncBar(){
    const box=btn('em113Box');if(box)box.style.display=mine()?'':'none';
    const t=btn('em113Read');if(!t||!mine())return;
    const f=frame(typeof labMotion!=='undefined'&&labMotion.running?labMotion.u:null);
    const A=f&&f.em113;
    t.textContent=A?`抓住橙色摇柄转一转（也可按 ← →）：${A.phaseTag}；电流方向：${A.dir>0?'正向':A.dir<0?'反向':'为 0'}（示意）`
      :'抓住橙色摇柄转一转';
  }
  function boot(){
    const bar=btn('motionBar');if(!bar)return;
    if(!btn('em113Box')){
      const box=document.createElement('div');box.id='em113Box';
      box.style.cssText='display:flex;flex-wrap:wrap;gap:8px;align-items:center;width:100%;margin-top:4px';
      box.innerHTML='<span class="tip-small" id="em113Read" style="font-size:11px">抓住橙色摇柄转一转</span>'
        +'<button class="btn" id="em113FreezeZero" style="font-size:11px;padding:3px 8px">定格：电流为 0</button>'
        +'<button class="btn" id="em113FreezeMax" style="font-size:11px;padding:3px 8px">定格：电流最大</button>'
        +'<button class="btn" id="em113Clear" style="font-size:11px;padding:3px 8px">清空曲线</button>';
      bar.appendChild(box);
      btn('em113FreezeZero').onclick=()=>{state.p.freeze='zero';setCrank(0,0);syncSelect('freeze','zero')};
      btn('em113FreezeMax').onclick=()=>{state.p.freeze='max';setCrank(90,0);syncSelect('freeze','max')};
      /* 清空后把「上一次采样值」记作 0：静止时不再立刻补一个 0 点，曲线真的是空的。 */
      btn('em113Clear').onclick=()=>{history.length=0;lastVal=0;state.p.trace=[];
        state.p.freeze='none';state.p.crank=0;state.p.omega=0;
        syncSelect('freeze','none');if(typeof recalc==='function')recalc()};
    }
    function syncSelect(k,v){const s=document.querySelector('#controls select[data-key="'+k+'"]');if(s)s.value=v}
    /* 捕获阶段：宿主「整件拖动」的 .comp 会 stopPropagation（第一百一十二节实证）。 */
    const board=btn('board');
    if(board){
      board.addEventListener('pointerdown',e=>{
        if(!mine())return;
        const p=toBoard(e),a=pointerAngle(e);if(!p||a===null)return;
        const onHandle=e.target&&e.target.closest&&e.target.closest('[data-em113-hit]');
        const near=Math.hypot(p.x-C.cx,p.y-C.cy)<C.r+C.hitR;
        if(!onHandle&&!near)return;
        e.preventDefault();e.stopPropagation();
        dragging=true;lastAngle=a;lastT=performance.now();
        try{board.focus&&board.focus();board.setPointerCapture&&board.setPointerCapture(e.pointerId)}catch(_){}
        state.p.freeze='none';syncSelect('freeze','none');syncBar();
      },true);
      board.addEventListener('pointermove',e=>{
        if(!mine())return;
        const p=toBoard(e);if(!p)return;
        const near=Math.hypot(p.x-C.cx,p.y-C.cy)<C.r+C.hitR;
        board.style.cursor=dragging?'grabbing':near?'grab':'';
        if(!dragging)return;
        const a=pointerAngle(e);if(a===null)return;
        const now=performance.now(),d=delta(a,lastAngle),dt=(now-lastT)/1000;
        if(dt<0.004)return;
        const rate=Math.min(2,Math.max(1,Math.abs(d/dt)>90?2:1));
        state.p.crank=Math.round(((Number(state.p.crank||0)+d)%360+360)%360*10)/10;
        state.p.omega=rate;
        lastAngle=a;lastT=now;
        sample(null);repaint();syncBar();
      },true);
      ['pointerup','pointercancel'].forEach(n=>board.addEventListener(n,finish,true));
      window.addEventListener('blur',finish);
      board.tabIndex=board.tabIndex>=0?board.tabIndex:0;
      board.addEventListener('keydown',e=>{
        if(!mine()||(e.key!=='ArrowLeft'&&e.key!=='ArrowRight'))return;
        e.preventDefault();clearTimeout(keyTimer);
        const d=e.key==='ArrowRight'?14:-14;
        state.p.crank=Math.round(((Number(state.p.crank||0)+d)%360+360)%360*10)/10;
        state.p.omega=1;sample(null);repaint();syncBar();
        /* 键盘松手也回零位，别留下 14° 的摇柄却说「摇柄已停」。 */
        keyTimer=setTimeout(()=>{state.p.omega=0;state.p.crank=0;push(0);repaint();syncBar()},150);
      });
    }
    /* 教材步骤条与「接上什么」联动：选②换灵敏电流计，负载与步骤条同时到位。
     * 捕获阶段：宿主的 change 会先 recalc()，若等冒泡才改 state.p.load，画面与状态栏要慢一格。 */
    const ctl=btn('controls');
    if(ctl)ctl.addEventListener('change',e=>{
      if(!mine())return;
      const k=e.target&&e.target.dataset?e.target.dataset.key:null,v=e.target&&e.target.value;
      if(k==='step'&&STEP_LOAD[v]&&state.p.load!==v){
        state.p.load=v;syncSelect('load',v);
      }else if(k==='load'&&STEP_LOAD[v]&&state.p.step!==v){
        state.p.step=v;syncSelect('step',v);
      }
      if(k==='freeze'){
        if(v==='zero')setCrank(0,0);
        else if(v==='max')setCrank(90,0);
        else{state.p.freeze='none'}
      }
      if(k==='load'||k==='speed'||k==='closed'||k==='pole'||k==='direction'){
        history.length=0;lastVal=0;state.p.trace=[];
        /* 换条件做对照时从同一个零位开始，除非正用「定格」看某一瞬间。 */
        if(state.p.freeze==='none'){state.p.crank=0;state.p.omega=0}
      }
      setTimeout(()=>{repaint();syncBar()},40);
    },true);
    document.addEventListener('click',e=>{if(e.target&&e.target.closest&&e.target.closest('[data-exp]'))
      setTimeout(()=>{history.length=0;lastVal=0;state.p.trace=[];syncBar()},80)},true);
    /* 第一百一十四节：定格态点「开始实验」要先解除定格，否则工具条还写「定格」而画面已经在播。 */
    document.addEventListener('click',e=>{
      if(!mine()||!e.target||!e.target.closest||!e.target.closest('#motionBtn'))return;
      if(state.p.freeze==='none')return;
      state.p.freeze='none';state.p.crank=0;state.p.omega=0;
      syncSelect('freeze','none');
    },true);
    /* 自动播放时也采样同一份 emFrame，静止时不重复写，避免和 labTick 抢画面。 */
    setInterval(()=>{
      if(!mine()||dragging)return;
      const u=(typeof labMotion!=='undefined'&&labMotion.running&&labMotion.exp===state.exp)?labMotion.u:null;
      sample(u);syncBar();
    },120);
    syncBar();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
  window.__EM113__={state:()=>({exp:typeof state!=='undefined'?state.exp:'',crank:state.p.crank,
    omega:state.p.omega,freeze:state.p.freeze,dragging,history:history.slice(),lastVal}),
    setCrank,finish,sample,syncBar,config:()=>C};
})();
