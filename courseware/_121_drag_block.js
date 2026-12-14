/* ---- 第一百二十一节：电磁感应条件实验的拖拽／快捷对照独立块（生成侧·末尾独立 script）----
 * 借 113 节摇柄「捕获阶段拖 + state→solve→update」的同一套骨架，右栏 #inquirySide 不注入。
 * 教材装置与结论不变：拖的是导线 ab 的左右位置，只是把过程帧手动拨到某一瞬间，
 * 有没有感应电流仍由「开关／磁极／运动方式」三个教材自变量决定。 */
(function(){
  const C=(typeof E!=='undefined'&&E.EM121_INDUCTION)||null;
  const btn=id=>document.getElementById(id);
  const mine=()=>(typeof state!=='undefined')&&!!C&&state.exp==='inductionCondition';
  const G=C&&C.layout;
  let dragging=false,history=[],lastVal=0,startX=0;
  const n3=v=>Math.round(Math.max(-1,Math.min(1,Number(v)||0))*1000)/1000;
  const frame=u=>(typeof E!=='undefined'&&E.emFrame)?E.emFrame('inductionCondition',state.p,u):null;
  function push(v){
    const x=n3(v);if(lastVal!==null&&x===lastVal)return false;
    if(!history.length&&x!==0)history.push(0);
    history.push(x);lastVal=x;
    if(history.length>C.traceN)history.shift();
    state.p.trace=history.slice();return true;
  }
  /* 只调 paintStep() 会画缓存旧帧；重算 solution 不碰 labMotion，播动画时不会被打断。 */
  function repaint(){
    if(typeof computeStep==='function')computeStep();
    if(typeof paintStep==='function')paintStep();
  }
  function sample(u){
    /* 与 113 节同款：进课还没拖、没播时不凭空冒出一个点；
     * 本课的静止帧给的是「这一组的代表性偏转」，若静止也采会画成一条上升的假趋势线。 */
    if(u===null&&!state.p.drag)return;
    const f=frame(u);if(!f||!f.em121)return;
    /* 指针偏转方向＝电流方向（示意），与画面电流计、曲线、因果链读同一份帧。 */
    if(push(f.em121.meterAngle/22))repaint();
  }
  function toBoard(e){
    const svg=btn('board');if(!svg||!svg.createSVGPoint)return null;
    const pt=svg.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;
    const m=svg.getScreenCTM();if(!m)return null;
    return pt.matrixTransform(m.inverse());
  }
  function syncSelect(k,v){const s=document.querySelector('#controls select[data-key="'+k+'"]');if(s)s.value=v}
  function syncRange(k,v){const s=document.querySelector('#controls input[type=range][data-key="'+k+'"]');if(s)s.value=String(v)}
  function setDrag(d){
    state.p.drag=Math.round(Math.max(-1,Math.min(1,Number(d)||0))*1000)/1000;
    syncRange('drag',state.p.drag);sample(null);
    if(typeof recalc==='function')recalc();
    syncBar();
  }
  function finish(){
    if(!dragging)return;
    dragging=false;
    /* 松手回中点：停在某个位置却一直报「正在切割」是假现象；要看某一瞬间用滑杆。 */
    state.p.drag=0;syncRange('drag',0);
    if(history.length)push(0);
    if(typeof recalc==='function')recalc();
    syncBar();
  }
  function row(k){
    const r=C.rows.find(x=>x.key===k);if(!r)return;
    state.p.row=k;state.p.switch=r.sw;state.p.pole=r.pole;state.p.motion=r.motion;
    state.p.drag=0;history.length=0;lastVal=0;state.p.trace=[];
    syncSelect('row',k);syncSelect('switch',r.sw);syncSelect('pole',r.pole);
    syncSelect('motion',r.motion);syncRange('drag',0);
    if(typeof recalc==='function')recalc();syncBar();
  }
  function syncBar(){
    const box=btn('em121Box');if(box)box.style.display=mine()?'':'none';
    const t=btn('em121Read');if(!t||!mine())return;
    const f=frame(typeof labMotion!=='undefined'&&labMotion.running?labMotion.u:null),A=f&&f.em121;
    t.textContent=A?`抓住铜色导线 ab 左右拖一拖：指针${f.rig.deflectName}；`
      +`${A.hasCurrent?'正在切割，有感应电流':'没有感应电流'}；快捷对照 ${A.rowName}`
      :'抓住铜色导线 ab 左右拖一拖';
  }
  function restore(){
    if(!mine())return;
    try{
      const u=new URLSearchParams(location.search),rk=u.get('row');
      /* 链接自己带了三个教材自变量时尊重链接，不用快捷对照把它们覆盖回去（120 节同款规矩）。 */
      const hasVar=['switch','pole','motion'].some(k=>u.get(k)!==null);
      if(rk&&!hasVar)row(rk);
      /* 链接自带自变量时把快捷对照标签清空，否则标签写 r5、实际条件却是链接那一组。 */
      else if(hasVar){state.p.row='';syncSelect('row','');}
      const d=u.get('drag');if(d!==null&&d!=='')state.p.drag=n3(d);
      syncRange('drag',state.p.drag);syncBar();
    }catch(_){}
  }
  function boot(){
    const bar=btn('motionBar');if(!bar)return;
    if(!btn('em121Box')){
      const box=document.createElement('div');box.id='em121Box';
      box.style.cssText='display:flex;flex-wrap:wrap;gap:6px;align-items:center;width:100%;margin-top:4px';
      box.innerHTML='<span class="tip-small" id="em121Read" style="font-size:11px">抓住铜色导线 ab 左右拖一拖</span>'
        +C.rows.map(r=>'<button class="btn" type="button" data-em121-row="'+r.key
          +'" style="font-size:11px;padding:3px 8px">'+r.key+' '+r.label+'</button>').join('')
        +'<button class="btn" type="button" data-em121-clear="1" style="font-size:11px;padding:3px 8px">清空曲线</button>';
      bar.appendChild(box);
      box.addEventListener('click',e=>{
        if(!mine()||!e.target||!e.target.closest)return;
        const r=e.target.closest('[data-em121-row]'),cl=e.target.closest('[data-em121-clear]');
        if(r)row(r.getAttribute('data-em121-row'));
        if(cl){history.length=0;lastVal=0;state.p.trace=[];state.p.drag=0;
          syncRange('drag',0);if(typeof recalc==='function')recalc();syncBar();}
      });
    }
    const board=btn('board');
    if(board){
      board.addEventListener('pointerdown',e=>{
        if(!mine())return;
        const p=toBoard(e);if(!p)return;
        const onAb=e.target&&e.target.closest&&e.target.closest('[data-em121-hit]');
        const near=Math.abs(p.x-G.cx)<2*G.ab.dragMax+G.ab.hitR&&Math.abs(p.y-G.cy)<G.ab.hitR;
        if(!onAb&&!near)return;
        e.preventDefault();e.stopPropagation();
        dragging=true;startX=p.x;
        try{board.focus&&board.focus();board.setPointerCapture&&board.setPointerCapture(e.pointerId)}catch(_){}
        syncBar();
      },true);
      board.addEventListener('pointermove',e=>{
        if(!mine())return;
        const p=toBoard(e);if(!p)return;
        const near=Math.abs(p.x-G.cx)<2*G.ab.dragMax+G.ab.hitR&&Math.abs(p.y-G.cy)<G.ab.hitR;
        board.style.cursor=dragging?'grabbing':near?'grab':'';
        if(!dragging)return;
        e.preventDefault();e.stopPropagation();
        setDrag((p.x-startX)/(2*G.ab.dragMax));
      },true);
      for(const ev of ['pointerup','pointercancel','lostpointercapture'])
        board.addEventListener(ev,()=>{if(dragging)finish()},true);
    }
    /* 自动播放时也采样同一份 emFrame，静止时不重复写，避免和 labTick 抢画面。 */
    setInterval(()=>{
      if(!mine()||dragging)return;
      const u=(typeof labMotion!=='undefined'&&labMotion.running&&labMotion.exp===state.exp)?labMotion.u:null;
      sample(u);syncBar();
    },120);
    restore();syncBar();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
  window.__EM121__={state:()=>({exp:typeof state!=='undefined'?state.exp:'',drag:state.p.drag,
    row:state.p.row,dragging,history:history.slice(),lastVal}),
    now:()=>frame(null),setDrag,finish,sample,row,syncBar,config:()=>C};
})();
