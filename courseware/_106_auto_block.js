/* 第一百零六节：状态切换完就自动播，不用点开始；教材里只有「反复摩擦」一直播。
 * 独立 script：不改 labTick／paintStep／InquiryCore 的公共调度，只做配置化接线与兜底。
 * 循环本身复用宿主已验证的 motion.endless／replayAt（第一百零六节 host block 配置）。 */
(function(){
  const KEYS=(typeof I100_KEYS!=='undefined')?I100_KEYS.slice():[];
  const mine=()=>KEYS.indexOf(state.exp)>=0;
  const looping=()=>mine()&&typeof i100Loop==='function'&&i100Loop(state.exp,state.p);
  /* 只在配置了自动播的那一课起播：别的课仍要「先猜 → 点开始实验 → 记录」。 */
  const playable=()=>mine()&&typeof i100Auto==='function'&&i100Auto(state.exp,state.p)
    &&typeof motionCfg==='function'&&!!motionCfg();
  function autoStart(){
    if(!playable())return;
    if(labMotion.running&&labMotion.exp===state.exp)return;
    if(typeof startLabMotion==='function')startLabMotion();
  }
  /* updateMotionBar() 每帧把按钮写回 display:'' 和「■ 停止」；
   * 用 !important 压住它，循环态学生看不到「开始／停止」，只看提示语。 */
  const css=document.createElement('style');
  css.textContent='body.i106-loop #motionBtn{display:none!important}';
  document.head.appendChild(css);
  function sync(){
    const on=!!looping();
    document.body.classList.toggle('i106-loop',on);
    /* 提示文案由 motion.hint 配置给（updateMotionBar 每帧读），这里不抢写。 */
    /* 兜底：切实验／连播／页面异常让循环断了，就接回来；
     * 一次性的步骤只在「换了实验、动画被 recalc 清掉」时自动起播一次，跑完不重播。 */
    if(on&&playable()&&!labMotion.running)autoStart();
    else if(!on&&playable()&&!labMotion.running&&labMotion.exp!==state.exp)autoStart();
  }
  /* 宿主 select 回调先跑完 recalcKeepMotion()，再自动起播 */
  const ctl=document.querySelector('#controls');
  if(ctl)ctl.addEventListener('change',()=>{setTimeout(()=>{sync();autoStart()},0)});
  /* 目录／深链刚进实验台时也要自动起播（宿主初始化后再跑） */
  setTimeout(()=>{sync();autoStart()},420);
  setInterval(sync,240);
  window.i106Auto={loop:()=>!!looping(),autoStart:()=>autoStart()};
})();
