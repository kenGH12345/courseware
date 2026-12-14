/* ---- 第一百二十三节：画面内实物开关统一交互（生成侧·末尾独立 script）----
 * 只做一件事：点画面里的开关 → 写同一份 state.p 的教材参数 → 走宿主 recalc()。
 * 不新增物理、不新增自变量、不新建装置；命中锚点沿用公共开关元件的
 * data-em97-switch-hit / data-em97-switch-pad，教材装置里原本就画了开关符号的课
 * 也用同一组锚点包一层，所以「点开关」只有一套处理代码。
 * 键表与通断值由内核配置表 EM123_OPS 给，宿主不写实验名。
 * 〔本项目实测·最强〕_diag_123_ops.cjs；捕获阶段拖法见第一百一十二节。 */
(function(){
  const OPS=(typeof E!=='undefined'&&E.EM123_OPS)||(window.MechanicsEngine||{}).EM123_OPS||null;
  const btn=id=>document.getElementById(id);
  const op=()=>OPS&&typeof state!=='undefined'?OPS.ops[state.exp]||null:null;
  const mine=()=>{const o=op();return !!o&&o.via!=='step'};
  function closed(){
    const o=op();return o?state.p[o.key]===o.on:null;
  }
  function syncBar(){
    const box=btn('em123Box');if(box)box.style.display=mine()?'':'none';
    const t=btn('em123Read');if(!t||!mine())return;
    const o=op();
    t.textContent=`点画面里的「${o.label}」通断电：现在${closed()?'闭合':'断开'}（不用到下面找开关）`;
  }
  function toggle(){
    if(!mine())return;
    const o=op();
    state.p[o.key]=closed()?o.off:o.on;
    /* 其它课件若还留着同源下拉，值一起跟着走；这里已经没有了，判空即可。 */
    const sel=document.querySelector('#controls select[data-key="'+o.key+'"]');
    if(sel)sel.value=state.p[o.key];
    /* 点画面里的开关与「下拉框换条件」是同一件事：把 input/change 信号发回控件区，
     * 113 节「换条件清曲线」等老联动照常生效，不另写一套规则（第一百二十三节审核修正）。 */
    if(window.__I123__&&window.__I123__.signal)window.__I123__.signal(o.key,state.p[o.key]);
    if(typeof recalc==='function')recalc();
    else if(typeof computeStep==='function'){computeStep();if(typeof paintStep==='function')paintStep()}
    syncBar();
  }
  function boot(){
    const bar=btn('motionBar');
    if(bar&&!btn('em123Box')){
      const box=document.createElement('div');box.id='em123Box';
      box.style.cssText='display:none;flex-wrap:wrap;gap:8px;align-items:center;width:100%;margin-top:4px';
      box.innerHTML='<span class="tip-small" id="em123Read" style="font-size:11px">点画面里的开关通断电</span>';
      bar.appendChild(box);
    }
    const board=btn('board');
    if(board)board.addEventListener('pointerdown',e=>{
      if(!mine())return;
      const t=e.target&&e.target.closest&&e.target.closest(
        '[data-em97-switch-hit],[data-em97-switch-pad],[data-em123-switch]');
      if(!t)return;
      e.preventDefault();e.stopPropagation();
      toggle();
    },true);
    document.addEventListener('click',e=>{
      if(e.target&&e.target.closest&&e.target.closest('[data-exp]'))setTimeout(syncBar,80);
    },true);
    syncBar();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
  window.__I123OPS__={config:()=>OPS,toggle,syncBar,state:()=>({exp:typeof state!=='undefined'?state.exp:'',
    op:op()?{key:op().key,via:op().via,on:op().on,off:op().off}:null,value:op()&&op().via!=='step'?state.p[op().key]:null,
    closed:closed(),hits:document.querySelectorAll('#board [data-em97-switch-hit]').length})};
})();
