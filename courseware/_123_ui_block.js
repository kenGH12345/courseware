/* ---- 第一百二十三节：交互归位（生成侧·末尾独立 script）----
 * ken哥「重置实验放到实验面板右上角，记录数据／生成报告放到做中学对应的位置，
 * 自己搭一套去掉；『教材做到哪一步』这个统一不要；能在实验中直接操作的不要做成 ui，
 * 例如电路的开关闭环」。
 * 这一块只给一份配置化规则与两个钩子，不另造按钮、不另算物理：
 *  - hideControl()：能在实验画面里直接点的参数一律不进 #controls 下拉区
 *    （step 全课统一；电路通断按 EM123_OPS 的逐课配置，加热功率 W 不误撤）；
 *  - setStep()：画面内教材步骤条、章内连播、深链与判据共用同一份换步动作，
 *    换步时按宿主配置带出 stepContact/stepCall/stepLoad，再走宿主 recalc()，
 *    画面／状态栏／读数／步骤条高亮同源；
 *  - mountStepActions()：把左栏原来那两个「记录这组读数／生成实验报告」真实按钮节点
 *    搬进做中学第 ②／③ 步卡，事件绑定不丢，右栏仍只做中学三步。
 * 〔本项目工程判断·弱〕按钮位置与过滤键表；〔本项目实测·最强〕_diag_123_ui.cjs。 */
(function(){
  const cfg=()=>(typeof EXPS!=='undefined'&&typeof state!=='undefined')?EXPS[state.exp]:null;
  const OPS=(typeof E!=='undefined'&&E.EM123_OPS)||(window.MechanicsEngine||{}).EM123_OPS||null;
  function hideControl(c){
    if(OPS&&typeof E!=='undefined'&&typeof E.em123HideControl==='function')
      return E.em123HideControl(state.exp,c);
    return c.key==='step';
  }
  /* 第一百二十三节审核修正：原来只写 state.p.step 再 recalc()，绕过了宿主
   * onchange 里由配置声明的三处联动，真人点画面 21.1「④ 反复摩擦」仍停在「碰一下」、
   * 手摇发电机点「② 换灵敏电流计」仍接着小灯泡。这里按同一份配置表补回，不写实验名。 */
  const syncSel=(k,v)=>{
    const n=document.querySelector('#controls select[data-key="'+k+'"]');
    if(n)n.value=v;
  };
  function stepLinks(k,p,ex){
    if(ex.stepContact&&ex.stepContact[k]){p.contact=ex.stepContact[k];syncSel('contact',p.contact)}
    if(ex.stepCall&&ex.stepCall[k]){p.call=ex.stepCall[k];syncSel('call',p.call)}
    if(ex.stepLoad&&ex.stepLoad[k]){p.load=ex.stepLoad[k];syncSel('load',p.load)}
    if(ex.normalize)ex.normalize(p);
  }
  /* 第一百二十三节审核修正之二：撤掉下拉后，挂在 #controls 捕获阶段／document 捕获阶段的
   * 老联动收不到 change：113 节「换条件清曲线」、107/108 节「自己回看某一段＝退出连播」、
   * 115/118 节 range 的中文定性回显，都随下拉一起失效了。
   * 这里用一个瞬时隐藏元素把同一条 input/change 信号发回 #controls：老联动仍读
   * e.target.dataset.key / getAttribute('data-key')，规则一份不复制，宿主不写实验名，
   * 也不新增第二个 UI 控件（发完立刻移除）。
   * 〔本项目实测·最强〕/tmp/reg_123_now：em114 3.9 曲线不断、chain_auto 2.8 停不了播、
   *   em117 3.3 中文回显被重画冲掉、ch21_diff 2.5 呼叫档不回补。 */
  function signal(k,v,types){
    const box=document.getElementById('controls');if(!box)return;
    const ghost=document.createElement('select');
    ghost.setAttribute('data-key',k);ghost.style.display='none';
    const opt=document.createElement('option');
    opt.value=String(v);opt.textContent=String(v);ghost.appendChild(opt);ghost.value=String(v);
    box.appendChild(ghost);
    try{
      (types||['input','change']).forEach(t=>ghost.dispatchEvent(new Event(t,{bubbles:true})));
    }finally{if(ghost.parentNode===box)box.removeChild(ghost)}
  }
  function setStep(k){
    if(typeof state==='undefined'||typeof EXPS==='undefined'||!EXPS[state.exp])return false;
    const ex=EXPS[state.exp],cfgC=(ex.controls||[]).find(c=>c.key==='step');
    if(!cfgC)return false;
    const opts=typeof cfgC.options==='function'?cfgC.options(state.p):cfgC.options;
    if(opts&&!opts.some(o=>o[0]===k))return false;
    if(state.p.step===k)return true;
    state.p.step=k;
    stepLinks(k,state.p,ex);
    /* 别的课件若还留着同源下拉，值一起跟着走；这里已经没有了，判空即可。 */
    const sel=document.querySelector('#controls select[data-key="step"]');
    if(sel)sel.value=k;
    signal('step',k);
    if(typeof recalc==='function')recalc();
    else if(typeof computeStep==='function'){computeStep();if(typeof paintStep==='function')paintStep()}
    if(typeof updateMotionBar==='function')updateMotionBar();
    return true;
  }
  function mountStepActions(host){
    if(!host)return;
    const a=host.querySelector('[data-step-action="2"]'),
      b=host.querySelector('[data-step-action="3"]'),
      rec=document.getElementById('labRec'),rep=document.getElementById('labReport');
    /* 移动真实 DOM 节点，不 clone、不新建：宿主和 InquiryCore 绑的 onclick 都还在。 */
    if(a&&rec&&rec.parentNode!==a)a.appendChild(rec);
    if(b&&rep&&rep.parentNode!==b)b.appendChild(rep);
  }
  window.__I123__={setStep,mountStepActions,hideControl,signal,
    keys:()=>(OPS?OPS.boardKeys.slice():['step']),
    state:()=>({step:typeof state!=='undefined'?state.p.step:null,
      reset:!!document.querySelector('#btnReset'),
      rec:document.getElementById('labRec')?.closest('[data-step-action]')?.dataset.stepAction||'',
      report:document.getElementById('labReport')?.closest('[data-step-action]')?.dataset.stepAction||''})};
  function boot(){
    /* 主内联脚本初始化 InquiryCore／renderControls 时本块还没执行，
     * 主动重画一次控件区（把画面内操作的键过滤掉）与三步栏（把按钮挂进去）。 */
    if(typeof renderControls==='function')renderControls();
    if(typeof InquiryCore!=='undefined'&&InquiryCore.renderSteps)InquiryCore.renderSteps();
    /* 重画控件区把 <b id="v-*"> 冲回纯数字，补一条 input 信号让 115/118 节
     * 同源的中文回显块重新写一遍（不发 change，避免首屏被误判成「换过条件」）。 */
    signal('__i123_boot',typeof state!=='undefined'?(state.p.step||''):'',['input']);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
