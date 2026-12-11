/* ---- 第一百零七节：21.2 四段信号链的连播（生成侧，独立块）----
 * ken哥 截图「1,2,3,4 这几个过程应该是连贯的吧 分开好奇怪」：改前五步的装置完全一样
 * （_diag_107_txrx.cjs 量到矩形恒 11、圆恒 1），只有文字与波纹数变，四段各亮各的。
 * 教材 21.2 的发射与接收本来是一条链：话筒→调制器→天线→空中电磁波→接收天线→
 * 调谐器→解调→扬声器；扩展实验另有传感器／采集器→计算机屏。
 * 这一块只做「把 ①②③④ 连起来播」：每一步先把 state.p.step 与该步该看的链路段
 * 一起带出来，再让宿主原有逐帧层播一段，参数／下拉框／步骤条／状态栏／读数同源推进。
 * 不改 labTick、不改 paintStep、不改 InquiryCore、不改内核物理。
 *
 * 🔴 第一百零八节（ken哥 指着四段步骤条问「这几个阶段连起来播不是更好吗 为什么好拆开呢」）：
 * 上一节把连播做成了「步骤条上面另一行的额外按钮」，进课仍是静止帧（_diag_108_play.cjs：
 * phase=1、running=false），要额外点一次；而且连播播完 labMotion.done 没置位，
 * leverRecordGate() 看到 motionCfg()&&!done 一直拦，实测点「记这一组」记录行还是 0。
 * 也就是说「拆开」只剩副作用，没换来它本来该有的好处（每段能停下来记录）。
 * 现在改成：先猜一次 → 四段自己连起来播 → 播完停在 ④ 的静止帧 → 随时能记这一组；
 * 按钮保留为「↻ 再连播一遍」／「■ 停止连播」，下拉框选某一段会自动停播回看。
 * 「先猜」闸不是把连播变回手动：教材与第一百零二节查到的配套教学设计要求
 * 「先预测，再看结果」，猜完即播，不用再点任何播放按钮。
 * 依据：〔教材规范性·人教版 2024 九全 21.2，强〕上述发射与接收链路；
 * 〔教材配套教学设计·中〕POE「先预测，再看结果」；
 * 〔第九十五节／第一百零三节本项目连播做法·弱〕每阶段 1.8 秒为课堂示意时长，不是教材给的时长。
 */
(function(){
  const K='emWaveTxRx';
  const ALL=(typeof E!=='undefined'&&E.I100_STEPS&&E.I100_STEPS[K])?E.I100_STEPS[K]:[];
  const STEPS=ALL.slice(0,4);   /* ⑤ 自己写结论不属于「发射到接收」的信号链 */
  const DUR=1.8;
  let play=null,played=false,internal=false;
  const btn=()=>document.getElementById('i107PlayBtn');
  const note=()=>document.getElementById('i107PlayNote');
  const active=()=>(typeof state!=='undefined')&&state.exp===K;
  /* 本课「先猜」题 id 由宿主 GUESS_OF_EXP 声明，不把 g61 硬写进独立块。 */
  const guessId=()=>(typeof GUESS_OF_EXP!=='undefined'&&GUESS_OF_EXP[K])||null;
  const guessed=()=>{const g=guessId();
    return !!(g&&typeof state!=='undefined'&&state.guesses&&state.guesses[g]!=null);};
  function sync(){
    const b=btn(),n=note();if(!b)return;
    b.style.display=active()?'':'none';
    b.textContent=play?'■ 停止连播':(played?'↻ 再连播一遍':'▶ 连播发射到接收');
    if(n)n.textContent=play?`连播第 ${play.i+1} / ${STEPS.length} 段：${STEPS[play.i].n}`
      :(active()?(played
        ?'四段是一条链：话筒→发射→接收→出声；播完停在④，可以记这一组，也能再播一遍'
        :(guessed()?'四段是一条链，正在准备连播':'先在右栏「① 先猜」选一个想法，四段就会自己连起来播'))
        :'');
  }
  function stop(){
    if(play&&play.timer)clearInterval(play.timer);
    play=null;played=true;
    if(typeof labMotion!=='undefined'&&labMotion.handle){
      cancelAnimationFrame(labMotion.handle);labMotion.handle=null;
    }
    /* 回到当前段的静止帧（ph=1），不把画面停在半路；课本读数本来就与动画帧无关。 */
    if(typeof recalc==='function')recalc();
    /* 🔴 记录闸门：连播播完必须算「这一组走完了」，否则 leverRecordGate() 的
     * motionCfg()&&!labMotion.done 会把学生永远卡在记录闸门外（_diag_108_play 实证）。
     * 必须放在 recalc() 之后：recalc 会把 labMotion.done 重置回 false（实测）。 */
    if(typeof labMotion!=='undefined'){labMotion.running=false;labMotion.done=true}
    sync();
  }
  function goto(i){
    const st=STEPS[i];if(!st)return;
    internal=true;
    state.p.step=st.k;
    const s1=document.querySelector('#controls select[data-key="step"]');
    if(s1)s1.value=state.p.step;
    if(typeof recalc==='function')recalc();
    /* 这一课不在 I100_AUTO 里（要「先猜 → 连播 → 记录」），
     * 连播自己按教材顺序把每段的过程动画起起来。 */
    const cfg=(typeof motionCfg==='function')?motionCfg():null;
    if(cfg&&cfg.enabled&&cfg.enabled(state.p)&&typeof startLabMotion==='function')startLabMotion();
    if(play)play.i=i;
    internal=false;
    sync();
  }
  function start(){
    if(!active()||!STEPS.length||play)return;
    play={i:0,timer:null};
    played=true;
    goto(0);
    play.timer=setInterval(()=>{
      if(!play)return;
      const next=play.i+1;
      if(next>=STEPS.length){stop();return}
      goto(next);
    },DUR*1000);
    sync();
  }
  function boot(){
    const bar=document.getElementById('motionBar');if(!bar)return;
    if(!btn()){
      const b=document.createElement('button');b.className='btn';b.id='i107PlayBtn';
      b.setAttribute('data-i107-play','1');
      /* 第一百零八节：让「这是一条链」在按钮上就能看出来，不藏在文字说明里。 */
      b.setAttribute('data-i107-auto','1');
      const n=document.createElement('span');n.className='tip-small';n.id='i107PlayNote';
      n.style.cssText='flex:0 1 auto;align-self:center;white-space:nowrap;font-size:11px';
      bar.appendChild(b);bar.appendChild(n);
      b.onclick=()=>{if(play){stop();return}start()};
    }
    /* 猜完即播：右栏「① 先猜」是 radio。必须走冒泡阶段——InquiryCore 的
     * document change 监听先注册并写 state.guesses，捕获阶段读到的还是空（实测）。 */
    document.addEventListener('change',e=>{
      if(!active()||play||!guessed())return;
      const t=e.target;
      if(t&&t.name&&String(t.name).indexOf('g-')===0)start();
    });
    document.addEventListener('click',e=>{
      if(play&&e.target&&e.target.closest&&e.target.closest('[data-exp]'))stop();
    },true);
    /* 真人自己用下拉框回看某一段 = 主动退出连播，停在那一帧上记录。 */
    document.addEventListener('change',e=>{
      if(internal||!e.target||e.target.getAttribute('data-key')!=='step')return;
      if(play)stop();
      else played=true;
      sync();
    },true);
    sync();
    /* 首次进入／回到本课时：已经猜过就直接接上连播，没猜就等先猜那一下。 */
    setInterval(()=>{
      if(!active()){if(play)stop();sync();return}
      /* 不能用 motionCfg() 当条件：①话筒调制是静态段，cfg 为 null，会把整条链挡在起跑线。 */
      if(!play&&guessed()&&!played)start();
      sync();
    },320);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);
  else boot();
  window.__I107_PLAY__={STEPS,DUR,sync,stop,start,goto,guessed,state:()=>play,played:()=>played};
})();
