/* ---- 第一百一十五节交互骨架（第一百一十七节精简）----
 * ken哥「右边观察，判断练习这些非做中学的去掉」：撤掉右栏深色「此刻观察」栏、
 *   四段因果链、三次对照任务、判断练习与六个附加按钮，右栏只留原来的「做中学 · 三步」。
 * 右手定则图已按「这放观察与记录下面」搬进 SVG 画面（_115_rig_block.js 的 em117RuleCard）。
 * 三个定性档改成「有范围的进度条」后，这里只做滑杆数值→中文的回显，以及沿用同一份
 * E.emFrame('oersted',state.p) 的 __EM115__ API；不改 labTick／paintStep／InquiryCore，
 * 不改教材结论、记录表与结论闸门，不给 μT／A／cm 数值读数。 */
(function(){
  const C=(typeof E!=='undefined'&&E.EM115_OERSTED)||null;
  const btn=id=>document.getElementById(id);
  const mine=()=>(typeof state!=='undefined')&&!!C&&state.exp==='oersted';
  const frame=()=>{
    const F=(typeof E!=='undefined'&&E.emFrame)?E.emFrame('oersted',state.p,null):null;
    return F&&F.em115;
  };
  const answered=new Set();
  function syncSelect(k,v){
    const n=document.querySelector('#controls [data-key="'+k+'"]');
    if(n)if(n.tagName==='SELECT')n.value=v;else n.value=Number(v);
  }
  /* 第一百一十七节：宿主原生 range 控件的 <b id="v-key"> 只写数字，
   * 补一句定性中文，让「电流大小」「与导线距离」「磁针位置」三条滑杆看得懂。 */
  function sync(){
    if(!mine())return;
    const A=frame();if(!A)return;
    ['power','direction','device','geomag','showField'].forEach(k=>syncSelect(k,A[k]));
    syncSelect('current',A.current);syncSelect('distance',A.distance);
    syncSelect('needleSide',A.needleSide==='above'?1:0);
    const tag=(id,v)=>{const n=btn(id);if(n)n.textContent=v};
    const cur=Number(A.current)||1,dist=Number(A.distance)||1;
    tag('v-current',cur.toFixed(1)+' · '+(cur<0.85?'较小':cur>1.15?'较大':'中等'));
    tag('v-distance',dist.toFixed(1)+' · '+(dist<0.85?'较近':dist>1.15?'较远':'中等'));
    tag('v-needleSide',A.needleSide==='above'?'导线上方':'导线下方');
  }
  function set(k,v){
    if(!mine())return;
    state.p[k]=v;syncSelect(k,v==='above'?1:v==='below'?0:v);
    if(typeof recalc==='function')recalc();
    sync();
  }
  /* 保留「做三次对照」的等价动作，供深链/判据调用；右栏不再放这些按钮。 */
  function task(kind){
    if(!mine())return;
    if(kind==='power'){
      set('power','on');set('direction','north');set('needleSide',0);
      set('current',1);set('distance',1);
    }else if(kind==='reverse')set('direction',state.p.direction==='south'?'north':'south');
    else if(kind==='near'){set('power','on');set('distance',0.7)}
    sync();
  }
  function boot(){
    if(!C)return;
    const ctl=btn('controls');
    if(ctl)ctl.addEventListener('input',e=>{
      if(!mine()||!e.target||!e.target.dataset||!e.target.dataset.key)return;
      /* 冒泡到 #controls 时宿主的 oninput 已写完数字，这里再补中文。 */
      setTimeout(sync,0);
    });
    document.addEventListener('click',e=>{
      if(e.target&&e.target.closest&&(e.target.closest('[data-exp]')||e.target.closest('#btnReset')))
        setTimeout(sync,90);
    },true);
    sync();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
  window.__EM115__={state:()=>({exp:typeof state!=='undefined'?state.exp:'',p:Object.assign({},state.p),
    answered:Array.from(answered)}),
    frame,sync,set,task,config:()=>C};
})();
