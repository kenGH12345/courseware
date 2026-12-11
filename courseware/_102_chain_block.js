/* ---- 第一百零二节：第二十一章「章内学习链」配置化横条（生成侧）----
 * ken哥 追问「网上有什么实验可以参考的嘛 感觉各环节很脱节」。
 * 实证：真人深链 ?exp=emWaveGeneration 进来，页面只写「换一课请回初中物理实验室」，
 * 主题 bridge 只在选课首页卡片里出现，四课各自一套「先猜→记录→写结论」，
 * 没有「上一环结论 → 过渡提问 → 下一实验」，也没有跨实验对比表／知识运用。
 *
 * 依据分级（写进界面，不冒充教材原文）：
 *  〔教材规范性·人教版 2024 九全 21.1/21.2/21.3，强〕四条演示的现象与结论；
 *    「声音传播需要介质、电磁波不需要」「宇航员在太空靠电磁波通信」「光在光纤内壁
 *    多次反射把信息传到远方」属教材/配套结论与运用。
 *  〔教材配套教学设计、教案、学案·中，非教材原文〕任务顺序、过渡提问、
 *    「先预测，再看结果」、知识小结对比表、知识运用举例、恒定电流不产生电磁波的强调、
 *    钢锯条＋透明胶带让电流变化看得见的改进实验思路。
 *  〔本项目工程判断·弱〕横条版式、进度节点、用 localStorage 存「每课记过几组」。
 *
 * 边界：不改 InquiryCore、不改内核物理、不改元件画法、不改 99 套旧课件的行为。
 * 只在 SINGLE_LESSON 且属于第二十一章四课时出现；不带 ?exp= 的主题单文件不变。
 */
(function(){
  const KEYS=(typeof I100_KEYS!=='undefined')?I100_KEYS.slice():[];
  const ORDER=KEYS;
  /* 一行配置＝一环：从哪来、带着什么问题去看、看完能解释什么。 */
  const CHAIN=[
    {k:'emWaveGeneration',no:'①',title:'让电磁波听得见',
      from:'从天天在用的手机、收音机开始：电磁波看不见摸不着，先想办法让它「听得见」。',
      question:'导线并没有连到收音机，声音是怎么「跑」过去的？为什么只有时断时续地接触时才有「咔咔」声？把刚接通、稳定接通、反复摩擦三组都记下来再回答。',
      /* 第一百零五节「搭完再查外部证据」回补：人教版配套练习里的电灯开关现象，
       * 与北师大版教案用开关做的闭合／断开一瞬间两声咔，正好能把「只在通断瞬间
       * 才有电磁波」讲清；都标成别的版本教材／配套练习，不冒充本课教材装置。 */
      use:'干电池接小灯泡那种稳定电流不会产生电磁波；迅速变化的电流才会。开关电灯时旁边收音机的「喀喀」杂音，就是电路通断发出的电磁波（配套练习里的生活现象）。',
      evidence:'教材「问题」栏演示〔教材规范性·强〕；配套教学设计「任务一：让电磁波听得见」与恒定电流的强调〔配套材料·中〕；人教版配套练习「打开或关闭电灯时收音机喀喀杂音＝电路通断发出的电磁波」〔配套练习·中，非教材原文〕；北师大版 15.1 教案用电池组＋小灯泡＋开关做闭合一瞬间「咔」、持续接通没声、断开一瞬间又「咔」〔别的版本教材教案·中，非本课装置〕'},
    {k:'emWaveVacuum',no:'②',title:'靠什么传播',
      from:'上一环：迅速变化的电流在周围空间激起电磁波。',
      question:'声波和电磁波都是波。声音在真空里传不出来，手机的信号还能传进去吗？请先预测，再看结果：铃声与屏幕闪烁是不是一起消失？',
      use:'宇航员在太空舱外无法直接对话，却能与地面通话；嫦娥探测器在月背仍能与地球通信。',
      evidence:'教材 21.1 真空罩中的手机；配套教学设计「任务二：电磁波靠什么传播」的先预测再看结果'},
    {k:'emWaveTxRx',no:'③',title:'发射与接收',
      from:'上一环：电磁波传播不需要介质，真空里也能走。',
      question:'既然电磁波能把信号送到远方，那声音是怎么「装」上去、又怎么被选出来的？转动发射器旋钮改频率时，屏上的波形会怎么变？',
      use:'收音机调台，就是调谐器在选特定频率的信号；话筒→调制器→天线，天线→调谐器→解调→扬声器。',
      evidence:'教材 21.2 扩展性实验与广播信号发射接收链路；教材配套课件的载波挡／调制挡'},
    {k:'waterLightGuide',no:'④',title:'光沿水流走',
      from:'上一环：话筒→调制器→天线，再到调谐→解调→扬声器。',
      question:'除了往空中发射电磁波，还有别的办法把信息送到远方吗？为什么这次光不沿直线走？',
      use:'光纤通信：携带信息的光在光导纤维内壁多次反射，从另一端射出，把信息传到远方。',
      evidence:'教材 21.3 演示「水流导光」与光导纤维；配套材料的操作要点（非教材原文）'}
  ];
  const STORE='i102_chain_rows_v1';
  const cur=()=>ORDER.find(k=>k===(new URLSearchParams(location.search).get('exp')||''));
  const read=()=>{try{return JSON.parse(localStorage.getItem(STORE)||'{}')||{}}catch(e){return {}}};
  const write=o=>{try{localStorage.setItem(STORE,JSON.stringify(o))}catch(e){}};
  /* 快照只记「这一课自己记了几组 + 最后一组原文」，不替学生写结论、不编数值。
   * 从 #dataPanel 的真实表格行读，避免依赖记录对象的内部键名。 */
  function snapshot(kind){
    if(!kind)return;
    /* 表头也放在 tbody 里：不过滤会把「1 组」记成「2 组」。 */
    const rows=[...document.querySelectorAll('#dataPanel tbody tr')]
      .filter(tr=>!tr.querySelector('th'))
      .map(tr=>[...tr.querySelectorAll('td')].map(td=>(td.textContent||'').trim()).filter(Boolean).join('｜'))
      .filter(Boolean);
    const o=read();o[kind]={n:rows.length,last:rows[rows.length-1]||''};write(o);
  }
  function esc(s){return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}
  const item=k=>CHAIN.find(x=>x.k===k)||{};
  function tableHTML(o,now){
    return '<div class="i102-table" data-i102-table>'
      +'<div class="i102-table-title">全章对比 · 用你自己记下的数据把四环连起来</div>'
      +'<table><thead><tr><th>这一环</th><th>你记了几组</th><th>这一环要回答的问题</th><th>最后一组记下的原文</th></tr></thead><tbody>'
      +ORDER.map(k=>{const c=item(k),d=o[k]||{n:0,last:''};
        return `<tr data-i102-row="${k}"><td>${c.no} ${esc(c.title)}${k===now?'（正在做）':''}</td>`
          +`<td data-i102-n="${d.n}">${d.n} 组</td><td>${esc(c.question)}</td>`
          +`<td>${d.last?esc(d.last):'<span class="i102-none">还没记，去这一课记够组再回来对照</span>'}</td></tr>`}).join('')
      +'</tbody></table>'
      +'<div class="i102-use"><b>知识运用（写完自己的结论再来对照）</b>'
      +ORDER.map(k=>`<div><span>${item(k).no} ${esc(item(k).title)}</span>：${esc(item(k).use)}</div>`).join('')
      +'</div>'
      +'<div class="i102-src">过渡提问、任务顺序、全章对比与知识运用参考教材配套教学设计／教案／学案（中，非教材原文）；'
      +'教材原文只给这四条演示的现象与结论。档位、空气量、反射次数等仍是课堂示意量，不是教材实测数据。</div>'
      +'</div>';
  }
  function render(){
    const host=document.getElementById('i102Chain');if(!host)return;
    const now=cur();
    if(!now||typeof SINGLE_LESSON==='undefined'||!SINGLE_LESSON){host.hidden=true;host.innerHTML='';return}
    const o=read(),c=item(now),i=ORDER.indexOf(now),next=ORDER[i+1]||'';
    host.hidden=false;
    host.innerHTML='<div class="i102-row">'
      +'<span class="i102-kicker">本章这条链</span>'
      +ORDER.map((k,j)=>{const d=item(k),s=o[k]||{n:0};
        return (j?'<span class="i102-arrow" aria-hidden="true">→</span>':'')
          +`<button class="i102-node${k===now?' on':''}${(s.n||0)>0?' done':''}" data-i102-node="${k}"`
          +` data-i102-n="${s.n||0}" title="${esc(d.title)}（已记 ${s.n||0} 组）">${d.no} ${esc(d.title)}</button>`}).join('')
      +'<button class="i102-more" data-i102-toggle>看全章对比 ▾</button></div>'
      +`<div class="i102-from" data-i102-from><b>从上一环到这一环</b>：${esc(c.from)}</div>`
      +`<div class="i102-q" data-i102-question><b>过渡提问</b>：${esc(c.question)}</div>`
      +'<div class="i102-foot">'
      +`<span class="i102-use-now" data-i102-use><b>学完能用它解释</b>：${esc(c.use)}</span>`
      +(next?`<button class="btn i102-next" data-i102-next="${next}">接着做下一课：${esc(item(next).title)} ›</button>`
        :'<button class="btn i102-next" data-i102-toggle data-i102-open-only="1">看全章对比与知识运用 ›</button>')
      +'</div>'+tableHTML(o,now);
    const syncOpen=()=>{
      const tb=host.querySelector('[data-i102-table]');if(tb)tb.hidden=!host.dataset.open;
      host.querySelectorAll('[data-i102-toggle]').forEach(b=>{
        if(b.dataset.i102OpenOnly)return;   // 末环那颗按钮的文案不随开合改
        b.textContent=host.dataset.open?'收起全章对比 ▴':'看全章对比 ▾';
      });
    };
    syncOpen();
    host.querySelectorAll('[data-i102-node]').forEach(b=>b.onclick=()=>{
      if(b.dataset.i102Node!==now)location.href=location.pathname+'?exp='+b.dataset.i102Node;
    });
    host.querySelectorAll('[data-i102-toggle]').forEach(b=>b.onclick=()=>{
      host.dataset.open=host.dataset.open?'':'1';syncOpen();
    });
    const nb=host.querySelector('[data-i102-next]');
    if(nb)nb.onclick=()=>{location.href=location.pathname+'?exp='+nb.dataset.i102Next};
  }
  function boot(){
    const tabs=document.getElementById('expTabs');if(!tabs)return;
    let host=document.getElementById('i102Chain');
    if(!host){
      host=document.createElement('div');host.id='i102Chain';host.className='i102-chain';
      host.setAttribute('data-i102-chain','1');tabs.insertAdjacentElement('afterend',host);
      const css=document.createElement('style');css.textContent=[
        '.i102-chain{border:1px solid var(--line);background:var(--panel);border-radius:12px;',
        'padding:10px 12px;margin:0 0 12px;font-size:12px;line-height:1.6}',
        '.i102-chain[hidden]{display:none}',
        '.i102-row{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-bottom:7px}',
        '.i102-kicker{font-weight:800;color:var(--primary);margin-right:4px;white-space:nowrap}',
        '.i102-arrow{color:var(--muted)}',
        '.i102-node{border:1px solid var(--line);background:#fff;color:var(--muted);border-radius:999px;',
        'padding:4px 11px;font-size:12px;cursor:pointer;white-space:nowrap}',
        '.i102-node.done:not(.on){border-color:var(--ok);color:var(--ok)}',
        '.i102-node.on{background:var(--primary);border-color:var(--primary);color:#fff;font-weight:700;cursor:default}',
        '.i102-more,.i102-next{margin-left:auto;white-space:nowrap}',
        '.i102-from{color:var(--muted);margin-bottom:3px}',
        '.i102-q{background:#fffbeb;border:1px solid #fcd34d;border-radius:8px;padding:6px 9px;',
        'color:#78350f;margin-bottom:6px}',
        '.i102-foot{display:flex;gap:10px;align-items:center;flex-wrap:wrap}',
        '.i102-use-now{flex:1 1 320px;min-width:0;color:var(--muted)}',
        '.i102-table{margin-top:9px;border-top:1px solid var(--line);padding-top:8px}',
        '.i102-table-title{font-weight:800;margin-bottom:5px}',
        '.i102-table table{width:100%;border-collapse:collapse;font-size:12px;background:#fff;table-layout:fixed}',
        '.i102-table th:nth-child(1){width:16%}.i102-table th:nth-child(2){width:9%}',
        '.i102-table th:nth-child(3){width:42%}.i102-table th:nth-child(4){width:33%}',
        '.i102-table th,.i102-table td{border:1px solid var(--line);padding:5px 7px;text-align:left;',
        'vertical-align:top;word-break:break-word}',
        '.i102-table td:nth-child(2){white-space:nowrap}',
        '.i102-table th{background:#eef4ff;color:var(--ink)}',
        '.i102-none{color:var(--muted)}',
        '.i102-use{margin-top:8px;background:#fff;border:1px solid var(--line);border-radius:8px;padding:7px 9px}',
        '.i102-use div{margin-top:3px;color:var(--muted)}.i102-use span{color:var(--ink);font-weight:700}',
        '.i102-src{margin-top:7px;color:var(--muted);font-size:11px}'
      ].join('');document.head.appendChild(css);
    }
    render();
    /* 记录表一变就把「这一课记了几组」写进章内快照，不碰 InquiryCore 的钩子。 */
    const dp=document.getElementById('dataPanel');
    if(dp&&window.MutationObserver){
      new MutationObserver(()=>{snapshot(cur());render()}).observe(dp,{childList:true,subtree:true});
    }
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);
  else boot();
  window.__I102_CHAIN__={ORDER,CHAIN,render,snapshot,read};
})();
