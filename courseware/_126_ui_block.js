/* =========================================================================
 * 第一百二十六节 · 统一交互：做中学 ②③ 步卡里挂的是「真按钮」
 * ken哥 截图：「这个还有实验没清理完」——第 123 节的按钮归位只做了力学系，
 * 声学／光学／电路课本实验页还把「重置实验／记录这组读数／清空记录／生成实验报告」
 * 排在实验面板里；「这节课按 4 步做」步骤条也散在面板底部。
 * 本块只做一件事：把 #inquiryActionPark 里的真实按钮节点搬进对应步卡。
 * 移动 DOM 节点而不是 clone / 新建，宿主与 InquiryCore 绑的 onclick 都还在；
 * 重画三步栏前由 inquiry-core.js 按 actionIds 把节点停回 park，再挂回来。
 * 〔本项目工程判断·弱〕挂载位与按钮分档；〔本项目实测〕_diag_126_ui.cjs / _diag_126_deep.cjs。
 * ========================================================================= */
(function(){
'use strict';
function mountStepActions(host){
  if(!host)return;
  const park=document.getElementById('inquiryActionPark');if(!park)return;
  const a=host.querySelector('[data-step-action="2"]'),
        b=host.querySelector('[data-step-action="3"]');
  park.querySelectorAll('button[data-i126-step]').forEach(n=>{
    const to=n.dataset.i126Step==='3'?b:a;
    if(to&&n.parentNode!==to)to.appendChild(n);
  });
}
/* 重画三步栏后兜底：少数课件在块执行之后才第一次 renderSteps，
 * 这里只在「挂位空着且 park 里还有按钮」时补挂一次，不改骨架调度。 */
function ensure(){
  const host=document.getElementById('inquirySteps');
  if(host&&host.querySelector('[data-step-action]'))mountStepActions(host);
}
window.__I126__={mountStepActions,ensure,
  /* 判据读的是「真按钮现在挂在哪一步卡里」，不是 park 里还剩几个节点。 */
  buttons:()=>[...document.querySelectorAll('button[data-i126-step]')]
    .map(n=>({id:n.id,step:n.dataset.i126Step,
      inStep:n.closest('[data-step-action]')?.dataset.stepAction||'',
      hidden:getComputedStyle(n).display==='none'})),
  state:()=>({
    park:!!document.getElementById('inquiryActionPark'),
    inStep:window.__I126__.buttons().map(b=>b.id+':'+b.inStep),
    resetInHead:!!document.querySelector('.panel-head button'),
    stepsTop:!!document.querySelector('.panel-head ~ #lessonChain, .panel-head ~ #tbSteps')
  })};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ensure);else ensure();
})();
