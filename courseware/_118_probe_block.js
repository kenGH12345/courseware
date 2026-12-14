/* ---- 第一百一十八节：通电螺线管四个观察位置的等价动作与滑杆中文回显 ----
 * 教材「把小磁针放到螺线管的四周不同位置、在图上记录小磁针 N 极的方向」：
 * 点画面里四个固定小磁针之一，109 节的金色可拖磁针就放到该位置并显示该处方向。
 * 右栏仍只保留做中学三步（第一百一十七节规矩），这里不注入任何面板、任务或练习。 */
(function(){
  const C=(typeof E!=='undefined'&&E.EM118_SOLENOID)||null;
  const btn=id=>document.getElementById(id);
  const mine=()=>(typeof state!=='undefined')&&!!C&&state.exp==='solenoidField';
  const frame=()=>{
    const F=(typeof E!=='undefined'&&E.emFrame)?E.emFrame('solenoidField',state.p,null):null;
    return F&&F.em118;
  };
  /* 118 画面世界坐标按 0.55 折回 109 探针的 ±2.8／±2.3 范围。 */
  const PRESETS={right:[1.93,0],left:[-1.93,0],above:[0,1.13],inside:[0,0]};
  function syncSelect(k,v){
    const n=document.querySelector('#controls [data-key="'+k+'"]');
    if(n)if(n.tagName==='SELECT')n.value=v;else n.value=Number(v);
  }
  function tag(id,v){const n=btn(id);if(n)n.textContent=v}
  function sync(){
    if(!mine())return;
    const A=frame();if(!A)return;
    syncSelect('currentLevel',A.currentLevel);syncSelect('turns',A.turns);
    /* 深链复原只把参数写进 state.p，不会回显下拉；这里按 state.p 补回显，
     * 让 ?exp=solenoidField&power=off&core=iron&current=cw&marks=field 的控件与画面同源。 */
    ['current','power','core','marks'].forEach(k=>syncSelect(k,state.p[k]));
    const lv=Number(A.currentLevel)||1;
    tag('v-currentLevel',lv.toFixed(1)+' · '+A.currentTag);
    tag('v-turns',A.turns+' 匝（示意）');
  }
  function set(k,v){
    if(!mine())return;
    state.p[k]=v;syncSelect(k,v);
    if(typeof recalc==='function')recalc();
    sync();
  }
  /* 三次对照的等价动作：通电／换向／插铁棒，每次只动一个条件。 */
  function task(kind){
    if(!mine())return;
    if(kind==='power'){set('power','on');set('current','ccw');set('currentLevel',1);set('core','air')}
    else if(kind==='reverse')set('current',state.p.current==='cw'?'ccw':'cw');
    else if(kind==='iron'){set('power','on');set('core','iron')}
    sync();
  }
  function boot(){
    if(!C)return;
    const ctl=btn('controls');
    if(ctl)ctl.addEventListener('input',e=>{
      if(!mine()||!e.target||!e.target.dataset||!e.target.dataset.key)return;
      setTimeout(sync,0);
    });
    /* 捕获阶段：宿主的 .comp onpointerdown 会 stopPropagation，
     * 点四个小磁针的监听必须挂在 #board 捕获阶段才能接管（第一百一十二节同款）。 */
    const board=btn('board');
    if(board)board.addEventListener('pointerdown',e=>{
      if(!mine()||!e.target||!e.target.closest)return;
      const t=e.target.closest('[data-em118-needle]');
      if(!t)return;
      const key=t.getAttribute('data-em118-needle'),p=PRESETS[key];
      if(!p)return;
      e.preventDefault();e.stopPropagation();
      state.p.x=p[0];state.p.y=p[1];state.p.probeKey=key;
      if(typeof recalc==='function')recalc();
      sync();
    },true);
    document.addEventListener('click',e=>{
      if(e.target&&e.target.closest&&(e.target.closest('[data-exp]')||e.target.closest('#btnReset')))
        setTimeout(sync,90);
    },true);
    sync();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
  window.__EM118__={state:()=>({exp:typeof state!=='undefined'?state.exp:'',p:Object.assign({},state.p)}),
    frame,sync,set,task,presets:()=>PRESETS,config:()=>C};
})();
