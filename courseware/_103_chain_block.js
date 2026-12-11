/* ---- 第一百零三节：21.1 五步教材步骤条的连播（生成侧，独立块）----
 * ken哥 截图「这些步骤都没动画 演示看不懂 是不是」：红框圈住 ①调收音机／②只碰一次／
 * ③稳定接通／④反复摩擦／⑤写结论，当前高亮 ④，画面却是静态死图。
 * 实证 `_diag_103_steps.cjs`：五步在默认接触档下火花恒 10、导线间隙恒 246、声响弧线恒 1、
 * 波纹一张都没有、状态栏一字不变；点「开始实验」也只有火花单调变大；没有任何连播按钮。
 *
 * 这一块只做「按教材顺序把五步连起来播」：每一步先把该步该看的接触方式一起带出来，
 * 再让宿主原有的「开始实验」逐帧层跑一段，参数／下拉框／步骤条／状态栏／读数同源推进。
 * 不改 labTick、不改 paintStep、不改 InquiryCore、不改内核物理与元件画法。
 * 依据：〔教材规范性·人教版 2024 九全 21.1「问题」栏，强〕三次观察的顺序
 *   刚接通（电流从无到有）→ 接通后电流稳定 → 反复摩擦时断时续；
 * 〔第九十五节本项目连播做法·弱〕每阶段 1.8 秒为课堂示意时长，不是教材给的时长。
 */
(function(){
  const K='emWaveGeneration';
  const STEPS=(typeof E!=='undefined'&&E.I100_STEPS&&E.I100_STEPS[K])?E.I100_STEPS[K]:[];
  /* 教材三次观察各自对应的接触方式：步骤条是主控，接触档只是该步的装置状态。 */
  const CONTACT={once:'tap',steady:'hold',rub:'rub'};
  const DUR=1.8;
  let play=null;
  const btn=()=>document.getElementById('i103PlayBtn');
  const note=()=>document.getElementById('i103PlayNote');
  const active=()=>(typeof state!=='undefined')&&state.exp===K;
  function sync(){
    const b=btn(),n=note();if(!b)return;
    b.style.display=active()?'':'none';
    b.textContent=play?'■ 停止连播':'▶ 连播五步';
    if(n)n.textContent=play?`连播第 ${play.i+1} / ${STEPS.length} 步：${STEPS[play.i].n}`
      :(active()?'按教材三次观察连起来播一遍，中途可停':'');
  }
  function stop(){
    if(play&&play.timer)clearInterval(play.timer);
    play=null;
    if(typeof labMotion!=='undefined'&&labMotion.handle){
      cancelAnimationFrame(labMotion.handle);labMotion.handle=null;
      labMotion.running=false;
    }
    sync();
  }
  function goto(i){
    const st=STEPS[i];if(!st)return;
    state.p.step=st.k;
    if(CONTACT[st.k])state.p.contact=CONTACT[st.k];
    const s1=document.querySelector('#controls select[data-key="step"]');
    const s2=document.querySelector('#controls select[data-key="contact"]');
    if(s1)s1.value=state.p.step;
    if(s2)s2.value=state.p.contact;
    if(typeof recalc==='function')recalc();
    /* 这一步有过程动画就真的播一段；静态步骤（调收音机／写结论）只停一下让学生看清。 */
    const cfg=(typeof motionCfg==='function')?motionCfg():null;
    if(cfg&&cfg.enabled&&cfg.enabled(state.p)&&typeof startLabMotion==='function')startLabMotion();
    if(play)play.i=i;
    sync();
  }
  function boot(){
    const bar=document.getElementById('motionBar');if(!bar)return;
    if(!btn()){
      const b=document.createElement('button');b.className='btn';b.id='i103PlayBtn';
      b.setAttribute('data-i103-play','1');
      const n=document.createElement('span');n.className='tip-small';n.id='i103PlayNote';
      n.style.cssText='flex:0 1 auto;align-self:center;white-space:nowrap;font-size:11px';
      bar.appendChild(b);bar.appendChild(n);
      b.onclick=()=>{
        if(play){stop();return}
        if(!active()||!STEPS.length)return;
        play={i:0,timer:null};
        goto(0);
        play.timer=setInterval(()=>{
          if(!play)return;
          const next=play.i+1;
          if(next>=STEPS.length){stop();return}
          goto(next);
        },DUR*1000);
        sync();
      };
    }
    sync();
    /* 换实验时连播自动停，不在别的课留下定时器。 */
    document.addEventListener('click',e=>{
      if(play&&e.target&&e.target.closest&&e.target.closest('[data-exp]'))stop();
    },true);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);
  else boot();
  window.__I103_PLAY__={STEPS,CONTACT,DUR,sync,stop,goto,state:()=>play};
})();
