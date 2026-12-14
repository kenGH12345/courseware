/* =========================================================
 * InquiryCore — 初中物理"做中学"通用骨架
 * ---------------------------------------------------------
 * 负责：猜想选择 → 记录数据 → 画图 → 写结论 → 生成报告 → 闯关判定
 * 不负责：具体实验的物理模型、取数、器材描述（这些由宿主 config 提供）
 *
 * 用法：
 *   InquiryCore.init({
 *     state,                    // 宿主的 state 对象（必须有 records/conclusion/guesses/done）
 *     container: {              // DOM 节点选择器
 *       dataPanel:'#dataPanel', reportHost:'#reportHost',
 *       quests:'#quests', status:'#status',
 *       recBtn:'#recBtn', recClear:'#recClear', reportBtn:'#reportBtn',
 *       steps:'#inquirySteps'  // 可选：实验台右侧「先猜→记录→写结论」三步栏
 *     },
 *     guess: GUESSES,           // {qid:{q, options:[], answer}}
 *     quests: QUESTS,           // [{id,title,desc,preset,test(a)}]
 *     kinds: EXP_KINDS,         // {kind:{name, cols:[{t,v}], summary(rec)}}
 *     detectKind: ()=>kind,     // 当前实验类型
 *     readSample: ()=>({U,I,R,P,kind,...}),  // 取一组读数
 *     gearList: ()=>['...'],    // 器材清单文本行
 *     chart: {x:'I', y:'U', xLabel:'I / A', yLabel:'U / V', xUnit:'A', yUnit:'V'},
 *     prompt: (kind,rec)=>'...',// 结论引导问题
 *     onRecord: ()=>{},         // 记录后的额外动作（如 recalc）
 *     onGuessLoad: (qid)=>{},   // 选完猜想载入电路（宿主实现）
 *     toast: (msg)=>{},         // 状态提示
 *     loadPreset: (name)=>{},   // 载入预设（宿主实现）
 *     switchView: (v)=>{},      // 切页签（宿主实现，可选）
 *     verify: {},               // {key:{preset,tip,view}} 讲解页验证按钮
 *     questForKind: kind=>qid,  // 可选：实验类型 → 猜想题 id（三步栏用）
 *     stepHint: kind=>'...',    // 可选：第 2 步「什么时候能记」的实验专属提示
 *     stepPrompt: kind=>'...',  // 可选：第 3 步卡片里的短提示（报告里仍用完整 prompt）
 *     stepRecordReady: (kind,rec)=>bool, // 可选：「第 2 步算做完了」的实验专属尺
 *     autoStep: false,          // 可选：关掉「做完一步自动切下一步」（默认开）
 *     neutralGuessNote: true 或 qid=>bool, // 可选：猜完不立刻判对错；传函数可只给指定课开
 *   // InquiryCore.focusStep(n,'reject')：宿主把某一步亮出来讲原因，不写数据
 *     format: {                 // 可选：数值格式
 *       x: v=>v.toFixed(2), y: v=>v.toFixed(2)
 *     }
 *   });
 * ========================================================= */
(function(global){
'use strict';

const DEFAULT={
  chart:{x:'I',y:'U',xLabel:'I / A',yLabel:'U / V'},
  format:{}
};

let C=null; // 当前配置
const $=s=>document.querySelector(s);

function fmtX(v){return C.format.x?C.format.x(v):Number(v).toFixed(2)}
function fmtY(v){return C.format.y?C.format.y(v):Number(v).toFixed(2)}

/* ---------- 图像：通用二维折线图 ---------- */
function drawCurve(rec){
  if(!rec||!rec.length)return '';
  const ch=C.chart,W=264,H=150,x0=42,y0=124,pw=W-x0-14,ph=y0-24;
  const xs=rec.map(r=>Math.abs(Number(r[ch.x])||0));
  const ys=rec.map(r=>Math.abs(Number(r[ch.y])||0));
  const maxX=Math.max(...xs,0.01)*1.15, maxY=Math.max(...ys,0.01)*1.15;
  const X=v=>x0+Math.abs(v)/maxX*pw, Y=v=>y0-Math.abs(v)/maxY*ph;
  const pts=rec.map((r,i)=>({x:X(xs[i]),y:Y(ys[i]),i:i+1}));
  const line=pts.length>1?`<polyline id="curveLine" points="${pts.map(p=>p.x.toFixed(1)+','+p.y.toFixed(1)).join(' ')}" fill="none" stroke="#2563eb" stroke-width="2"/>`:'';
  /* data-curve-i 给宿主「点图上的点＝回看那一组记录」用；只是定位下标，
   * 不改 DOM 结构、不算物理、不印结论。没配 hoverTime 的课件读不到这个钩子。 */
  const dots=pts.map(p=>`<circle class="curve-pt" data-curve-i="${p.i-1}" cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4" fill="#fff" stroke="#c62828" stroke-width="2"/><text x="${(p.x+6).toFixed(1)}" y="${(p.y-6).toFixed(1)}" font-size="9" fill="#61708f">${p.i}</text>`).join('');
  const grid=[0.25,0.5,0.75,1].map(t=>`<line x1="${x0}" y1="${(y0-t*ph).toFixed(1)}" x2="${(x0+pw).toFixed(1)}" y2="${(y0-t*ph).toFixed(1)}" stroke="#e8edf5" stroke-width="1"/><line x1="${(x0+t*pw).toFixed(1)}" y1="${y0-ph}" x2="${(x0+t*pw).toFixed(1)}" y2="${y0}" stroke="#e8edf5" stroke-width="1"/>`).join('');
  return `<div style="margin-top:10px"><div class="tip-small">${ch.title||('关系图（横轴 '+ch.xLabel+'，纵轴 '+ch.yLabel+'，数字对应上表次数）')}</div>
    <svg id="curveSvg" viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;background:#fff;border:1px solid var(--line);border-radius:6px">
      ${grid}
      <line x1="${x0}" y1="${y0}" x2="${x0+pw}" y2="${y0}" stroke="#17233d" stroke-width="1.4"/>
      <line x1="${x0}" y1="${y0}" x2="${x0}" y2="${y0-ph}" stroke="#17233d" stroke-width="1.4"/>
      <text x="${x0-9}" y="${y0-ph/2}" font-size="10" fill="#61708f" text-anchor="middle" transform="rotate(-90 ${x0-9} ${y0-ph/2})">${ch.yLabel}</text>
      <text x="${x0+pw/2}" y="${y0+17}" font-size="10" fill="#61708f" text-anchor="middle">${ch.xLabel}</text>
      <text x="${x0-5}" y="${y0+11}" font-size="9" fill="#61708f" text-anchor="end">0</text>
      <text x="${x0+pw}" y="${y0+11}" font-size="9" fill="#61708f" text-anchor="end">${fmtX(maxX)}</text>
      <text x="${x0-5}" y="${y0-ph+8}" font-size="9" fill="#61708f" text-anchor="end">${fmtY(maxY)}</text>
      ${line}${dots}
    </svg></div>`;
}

/* ---------- 记录表 ---------- */
function recordKind(rec){return (rec[0]&&rec[0].kind)||'generic'}
/* 一条记录都还没有时也要能打开报告（只写结论、先看提示）。
 * 有些宿主只登记了本课件用到的实验类型，没有 generic 这一项；
 * 以前这里直接读 def.name 会抛错，报告弹窗整块打不开。 */
const GENERIC_KIND={name:'本实验',cols:[]};
function kindDef(kind){return C.kinds[kind]||C.kinds.generic||GENERIC_KIND}
/* 结论提示要跟着「现在做的是哪个实验」，不是「记录表最后一行是哪个实验」。
 * 一条记录都还没有、或换了实验但旧记录还在时，用 recordKind 会串到别的实验。 */
function promptKind(rec){
  if(C.detectKind){const k=C.detectKind();if(k)return k}
  return recordKind(rec);
}
function recordsHTML(){
  const rec=C.state.records||[];
  if(!rec.length){
    /* 宿主可给空表一句自己的提示（如动能实验「跑完会自动记」）。
     * 没声明、或声明了却返回空的课件，仍是原来那句，DOM 不变。 */
    const note=C.emptyRecordsNote&&C.emptyRecordsNote();
    const defNote=C.mountStepActions
      ?'还没有记录。调好条件后，在做中学第 ② 步里点「记录这组读数」，测几组取平均值。'
      :'还没有记录。调好条件后点「记录这组读数」，测几组取平均值。';
    return `<p class="tip-small">${note||defNote}</p>`;
  }
  const kind=recordKind(rec),def=kindDef(kind);
  const cols=def.cols;
  /* 宽表（8 列以上或宿主标 wide:true）在 270px 右栏里要横向滑动看全，
   * 单元格必须不折行：否则浏览器把短表头列压到 33px，「教材步骤」「25.94 cm」
   * 会被挤成两行竖排字，横滑也读不成一行一组。只给宽表加，旧窄表 DOM 一字不变。 */
  const wide=cols.length>=8||def.wide===true;
  const td='padding:2px 4px;border-bottom:1px solid var(--line);text-align:center'
    +(wide?';white-space:nowrap':'');
  const rows=rec.map((r,i)=>`<tr><td style="${td}">${i+1}</td>${cols.map(c=>`<td style="${td}">${c.v(r)}</td>`).join('')}</tr>`).join('');
  const summary=def.summary?def.summary(rec):'';
  const showChart=def.chart!==false;
  /* 300px 右栏里列数一多，「接触面」「W有/J」这些表头会被挤成一列竖排字，
   * 最右几列还直接看不见。只给 8 列以上的宽表包一层可横向滑动的容器；
   * 列数少的旧课件 HTML 一个字符都不变（未声明宽表的课件行为不变）。 */
  /* 8 列以上是老规矩；宿主也可以在 EXP_KINDS 里显式标 wide:true，
   * 避免为了给某一课加一列就去改全局阈值、把别的课件一起带变形。 */
  const thStyle=wide?' style="white-space:nowrap;padding:2px 4px"':'';
  const table=`<table style="width:100%;${wide?`min-width:${(cols.length+1)*54}px;`:''}border-collapse:collapse;font-size:12px;margin-top:6px"><tr style="color:#61708f"><th${thStyle}>次</th>${cols.map(c=>`<th${thStyle}>${c.t}</th>`).join('')}</tr>${rows}</table>`;
  const tablePart=wide
    ?`<div class="tip-small" data-rec-scroll-tip="1" style="margin:6px 0 0">这组的量较多，表格可左右滑动看全 ${cols.length} 列</div>
      <div data-rec-scroll="1" data-rec-cols="${cols.length}" style="overflow-x:auto;max-width:100%;-webkit-overflow-scrolling:touch">${table}</div>`
    :table;
  return `<div class="tip-small" style="margin:0 0 2px">实验：${def.name}</div>
    ${tablePart}
    ${summary?`<div class="kv"${wide?' style="display:block"':''}><span>结果</span><b>${summary}</b></div>`:''}${showChart?drawCurve(rec):''}`;
}

/* ---------- 报告拼装 ---------- */
function buildReport(){
  const rec=C.state.records||[],L=[],kind=recordKind(rec),def=kindDef(kind);
  L.push(C.reportTitle||('实验报告'));
  L.push('生成时间：'+new Date().toLocaleString('zh-CN'));
  L.push('');
  L.push('一、实验与器材');
  (C.gearList?C.gearList():[]).forEach(x=>L.push('· '+x));
  L.push('');
  const allPicked=Object.keys(C.state.guesses||{}).filter(k=>C.state.guesses[k]!=null&&C.guess[k]);
  const kindQuest=(C.kindQuest||{})[kind];
  const picked=kindQuest?(allPicked.includes(kindQuest)?[kindQuest]:[]):allPicked.slice(-1);
  if(picked.length){
    L.push('实验前的猜想：');
    picked.forEach(k=>{
      const g=C.guess[k],q=(C.quests||[]).find(x=>x.id===k);
      L.push('· ['+(q?q.title:k)+'] 我猜：'+g.options[C.state.guesses[k]]);
    });
    L.push('');
  }
  L.push('二、测量数据（'+(rec.length?def.name:kindDef(promptKind(rec)).name)+'）');
  if(!rec.length)L.push(C.mountStepActions
    ?'（还没有记录。在做中学第 ② 步里点「记录这组读数」记录。）'
    :'（还没有记录。用画布上方的「记录这组读数」记录。）');
  else{
    const cols=def.cols;
    /* 宿主可给窄栏实验一份「一行一组」的报告格式：300px 右栏里按 9 字符
     * padEnd 拼的表格会被中文挤成逐字竖排。没声明的课件仍是原来的表格。 */
    const custom=C.reportRows?C.reportRows(kind,rec):null;
    if(custom&&custom.length)custom.forEach(x=>L.push(x));
    else{
      L.push('次数    '+cols.map(c=>c.t.padEnd(9)).join(''));
      rec.forEach((r,i)=>L.push(String(i+1).padEnd(6)+' '+cols.map(c=>String(c.v(r)).padEnd(9)).join('')));
    }
    if(def.summary)L.push(def.summary(rec));
  }
  L.push('');
  L.push('三、结论（学生填写）');
  L.push('【提示】'+(C.prompt?C.prompt(promptKind(rec),rec):'请根据数据写出你的结论。'));
  L.push('我的结论：'+(C.state.conclusion&&C.state.conclusion.trim()?C.state.conclusion.trim():'（请在这里写下你的结论）'));
  /* 宿主可选：给老师讲评用的证据组清单，不改学生原文、不打分。
   * 未声明的课件报告一字不变。 */
  const ev=C.reportEvidence?C.reportEvidence(promptKind(rec),rec,C.state.conclusion):null;
  if(ev&&ev.length)ev.forEach(x=>L.push(x));
  return L.join('\n');
}

/* ---------- 数据面板 ---------- */
function renderDataPanel(){
  const host=$(C.container.dataPanel);if(!host)return;
  const reportId=(C.container.reportHost||'#reportHost').replace('#','');
  host.innerHTML=`<div class="tip-small" style="margin-bottom:6px">${C.mountStepActions
    ?'记录、清空、生成报告都在做中学第 ②／③ 步里':'记录、清空、生成报告都在工具栏里'}，不用选中任何东西就能用。</div>
    ${recordsHTML()}
    <div id="${reportId}"></div>`;
  syncSteps();
}
// 多工作区切换：把数据面板/报告宿主指向另一组容器
function setDataHost(dataSel,reportSel){
  C.container.dataPanel=dataSel;C.container.reportHost=reportSel;
  renderDataPanel();
}

/* ---------- 报告弹窗 ---------- */
function openReport(){
  const box=$(C.container.reportHost);if(!box)return;
  box.innerHTML='';
  const rec=C.state.records||[];
  const kind=recordKind(rec),pk=promptKind(rec);
  const def=kindDef(kind);
  const hint=document.createElement('div');hint.className='tip-small';hint.style.cssText='margin:8px 0 4px';
  hint.innerHTML='<b>先写你的结论</b>（'+(rec.length?def.name:kindDef(pk).name)+'）：'
    +(C.prompt?C.prompt(pk,rec):'');
  const ct=document.createElement('textarea');
  ct.id='conclusionText';ct.value=C.state.conclusion||'';
  ct.placeholder=C.conclusionPlaceholder||'请根据记录的数据写下你的结论。';
  ct.style.cssText='width:100%;box-sizing:border-box;min-height:88px;padding:8px;font:13px/1.6 inherit;color:#17233d;background:#fff;border:1px solid var(--line);border-radius:6px;resize:vertical';
  const ta=document.createElement('textarea');
  ta.id='reportText';ta.readOnly=true;ta.value=buildReport();
  ta.style.cssText='width:100%;box-sizing:border-box;margin-top:8px;padding:8px;font:12px/1.6 monospace;color:#17233d;background:#fff;border:1px solid var(--line);border-radius:6px';
  const fit=()=>{const lines=ta.value.split('\n').reduce((n,s)=>n+Math.max(1,Math.ceil(s.length/24)),0);ta.style.height=Math.min(760,Math.max(260,lines*19+24))+'px'};
  fit();
  ct.oninput=()=>{
    C.state.conclusion=ct.value;
    ta.value=buildReport();fit();
    syncSteps();checkQuests();
  };
  const bar=document.createElement('div');bar.style.cssText='display:flex;gap:6px;flex-wrap:wrap;margin-top:6px';
  const cb=document.createElement('button');cb.className='btn';cb.id='reportCopy';cb.textContent='复制报告';
  cb.onclick=async()=>{
    let done=false;
    try{if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(ta.value);done=true}}catch(e){}
    if(!done){ta.focus();ta.select();done=document.execCommand('copy')}
    C.toast(done?'实验报告已复制到剪贴板。':'复制失败，请手动选中文本复制。');
  };
  const db=document.createElement('button');db.className='btn';db.id='reportDl';db.textContent='下载 .txt';
  db.onclick=()=>{
    const blob=new Blob([ta.value],{type:'text/plain;charset=utf-8'}),url=URL.createObjectURL(blob);
    const a=document.createElement('a');a.href=url;a.download=(C.reportFile||'实验报告')+'.txt';document.body.appendChild(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),2000);
    C.toast('实验报告已下载为文本文件。');
  };
  bar.append(cb,db);box.append(hint,ct,ta,bar);
}

/* ---------- 记录一组读数 ---------- */
function recordReading(opts){
  /* 宿主可声明 canRecord()：教材要求「杠杆水平平衡后才能记录数据」这类闸门。
   * 没声明的课件行为不变（电路/光学/声学照旧随时可记）。 */
  const gate=C.canRecord&&C.canRecord();
  if(gate&&!gate.ok){C.toast(gate.msg||'现在还不能记录这组数据。');return}
  const sample=C.readSample();
  if(!sample){C.toast('暂时没有读数，先让实验有反应再记录。');return}
  C.state.records=C.state.records||[];
  C.state.records.push(sample);
  /* skipOnRecord：跑完自动记这一组时跳过宿主的 onRecord（本项目是重算整页）。
   * 重算会 resetLabMotion()，把刚跑完的 done 抹掉，等于「跑完又变回没跑」。
   * 不传这个标记的手动记录路径照旧。 */
  if(!(opts&&opts.skipOnRecord))C.onRecord&&C.onRecord();
  renderDataPanel();
}

/* ---------- 闯关 ---------- */
function checkQuests(){
  if(C.shouldCheck&&!C.shouldCheck())return;
  C.state.done=C.state.done||{};
  (C.quests||[]).forEach(q=>{if(!C.state.done[q.id]&&q.test(C.questContext?C.questContext():C.lastStatus&&C.lastStatus()))C.state.done[q.id]=true});
  renderQuests();
}
function renderQuests(){
  const host=$(C.container.quests);if(!host)return;
  host.innerHTML=(C.quests||[]).map((q,i)=>{
    const g=C.guess&&C.guess[q.id],picked=C.state.guesses&&C.state.guesses[q.id];
    const neutral=typeof C.neutralGuessNote==='function'?C.neutralGuessNote(q.id):C.neutralGuessNote;
    const guessHTML=g?`<div class="guess-box" data-guess-for="${q.id}">
      <div class="guess-q"><b>先猜一下：</b>${g.q}</div>
      ${g.options.map((o,j)=>`<label class="guess-opt ${picked===j?'on':''}"><input type="radio" name="g-${q.id}" value="${j}" ${picked===j?'checked':''}>${o}</label>`).join('')}
      <div class="guess-note">${neutral
        ?(picked==null?'先选一个，再载入实验；别急着看对错。':'你选了「'+g.options[picked]+'」。先别改，跑完实验用记录的数据检验它。')
        :(picked==null?'选一个再载入实验；猜错没关系，实验后看对不对。':(picked===g.answer?'✓ 你猜的符合规律，等实验验证。':'你选了一个猜想，等实验用数据检验它。'))}</div>
    </div>`:'';
    return `<div class="quest ${C.state.done&&C.state.done[q.id]?'done':''}" id="q-${q.id}">
      <div class="qnum">${i+1}</div><div style="flex:1"><h4>${q.title}</h4><p>${q.desc}</p>
      ${guessHTML}
      <div class="qtools"><button class="btn" data-load="${q.preset}" data-quest="${q.id}">载入起始实验</button></div></div>
      <div class="state">${C.state.done&&C.state.done[q.id]?'✓ 已完成':'未完成'}</div></div>`;
  }).join('');
  host.querySelectorAll('[name^="g-"]').forEach(r=>r.onchange=()=>{
    C.state.guesses[r.name.slice(2)]=Number(r.value);
    // 闯关页和右侧三步栏是同一份 state.guesses：在任一处选了猜想，
    // 另一处的选中态也要跟着变，否则学生会以为自己没选过。
    renderQuests();renderSteps();
  });
  host.querySelectorAll('[data-load]').forEach(b=>b.onclick=()=>{
    const qid=b.dataset.quest;
    if(C.guess&&C.guess[qid]&&C.state.guesses[qid]==null){
      const box=b.closest('.quest').querySelector('.guess-box');
      if(box){box.classList.remove('shake');void box.offsetWidth;box.classList.add('shake')}
      C.toast('先选一个猜想，再载入实验。');
      return;
    }
    const load=()=>{
      C.loadPreset(b.dataset.load);
      const g=C.guess&&C.guess[qid];
      if(g)setTimeout(()=>C.toast('先猜了「'+g.options[C.state.guesses[qid]]+'」，现在用实验数据检验它。'),60);
    };
    if(C.switchView)C.switchView('lab');
    load();
  });
  syncSteps();
}

/* ---------- 实验台右侧「做中学三步」 ----------
 * 以前猜想要切到「动手闯关」页、记录按钮在左栏、写结论要点「生成实验报告」
 * 才出现，学生常常记完数据就走，漏掉最后一步。这里把三步收进同一栏。
 * 三张卡一次全展开时右栏最高 831px，记录表与推导都被顶到首屏外；改成 tab 后
 * 一次只展开一步，但**三块面板都留在 DOM 里**：选过的猜想、写过的结论、记过的数据
 * 切换时都不清空；记录表本来就在 #dataPanel 常显，不进 tab。
 * 只说「该做什么、做到哪一步」，**不显示答案、不判猜想对错、不替学生做决定**。
 * 未声明 container.steps 的课件行为不变（电路/光学/声学旧单文件不受影响）。 */
function stepsHost(){return C&&C.container.steps?$(C.container.steps):null}
function currentQuestId(){
  const kind=C.detectKind?C.detectKind():null;
  if(C.questForKind&&kind){const q=C.questForKind(kind);if(q)return q}
  const q=(C.quests||[]).find(x=>x.preset==='p'+kind);
  return q?q.id:((C.quests||[])[0]||{}).id||null;
}
/* 界面状态只放这一处。activeStep＝当前展开哪一步；prevDone 认「刚完成」这一步
 * （只在 false→true 时自动切）；lastQuestKey 认「换了实验」（换实验回到第 1 步）。 */
let activeStep=1,prevDone=null,lastQuestKey=null,stepSwitchWhy='';
function stepDoneFlags(){
  const rec=C.state.records||[],qid=currentQuestId();
  const picked=C.state.guesses&&qid?C.state.guesses[qid]:null;
  const conclusion=(C.state.conclusion||'').trim();
  const kind=C.detectKind?C.detectKind():recordKind(rec);
  /* 宿主可给「第 2 步算不算做完」一条自己的尺（动能要两组对照齐、杠杆要 3 组）。
   * 没声明的课件退回「记满 2 组」，不擅自把「跑了一组」当成做完。 */
  const ready=C.stepRecordReady?C.stepRecordReady(kind,rec):rec.length>=2;
  /* 宿主可按课给第 3 步一条自己的尺（结论要用上记录里的哪几组）；
   * 没声明的课件仍是「写了字就算」，行为与原来完全一样。 */
  const conclusionOK=C.stepConclusionReady
    ?C.stepConclusionReady(kind,rec,conclusion)
    :conclusion.length>0;
  return {1:picked!=null,2:!!ready,3:!!conclusionOK};
}
/* 提示文字由「这次为什么切换」推出来，不写在事件处理里：
 * 选完猜想会连着重绘一次三步栏，事件里直接改文字会被 innerHTML 重建抹掉。 */
/* 四种提示都压在 300px 右栏的一行里：放大截图实测原来的长句会折行，
 * 第二行只剩「都还在。」这种孤尾巴（快捷行上踩过同一个坑）。 */
function stepAutoNote(){
  if(stepSwitchWhy==='reject')return '这组没进表，留在第 ② 步看原因；点标签可回看。';
  if(stepSwitchWhy==='auto'&&activeStep>1)
    return '第 '+(activeStep-1)+' 步做完，自动切到第 '+activeStep+' 步；点标签可回看。';
  if(stepSwitchWhy==='manual')return '点标签可回看，填过的都在。';
  return '做完自动切下一步；点标签可回看，填过的都在。';
}
function applyStep(){
  const host=stepsHost();if(!host)return;
  host.setAttribute('data-active-step',String(activeStep));
  host.setAttribute('data-step-switch',stepSwitchWhy);
  host.querySelectorAll('[data-step-tab]').forEach(btn=>{
    const on=Number(btn.dataset.stepTab)===activeStep;
    btn.classList.toggle('on',on);
    btn.setAttribute('aria-selected',on?'true':'false');
    // ARIA tabs 的 roving tabindex：键盘 Tab 只落在当前那一步，
    // 其余两步用左右方向键切，别让键盘用户连 Tab 三次才走完一栏。
    btn.setAttribute('tabindex',on?'0':'-1');
  });
  host.querySelectorAll('[data-step]').forEach(panel=>{
    const on=Number(panel.dataset.step)===activeStep;
    panel.hidden=!on;
    panel.style.display=on?'':'none';
    if(on)panel.removeAttribute('aria-hidden');else panel.setAttribute('aria-hidden','true');
  });
  const note=host.querySelector('[data-step-auto-note]');
  if(note)note.textContent=stepAutoNote();
  /* 选完猜想会连着重绘一次三步栏，刚聚焦的标签按钮随 innerHTML 一起被删掉；
   * 这时把焦点接回新展开的标签，别让它掉回 body（键盘／读屏用户会迷路）。
   * 学生正在别的输入框打字时焦点没丢，就不抢。 */
  if(stepSwitchWhy==='auto'||stepSwitchWhy==='reject'){
    const a=document.activeElement;
    const lost=!a||a===document.body||!document.contains(a);
    if(lost){const btn=host.querySelector('[data-step-tab="'+activeStep+'"]');if(btn)btn.focus()}
  }
}
/* 宿主可用 focusStep(n) 把某一步亮出来（如「这组数据不合格」要讲原因）；
 * 学生手动点标签也走这里，标 manual，便于专项区分「自己选的」和「自动切的」。 */
function setActiveStep(n,why,moveFocus){
  if(!stepsHost())return;
  activeStep=Math.max(1,Math.min(3,Number(n)||1));
  stepSwitchWhy=why||'';
  applyStep();
  /* W3C WCAG 3.2.2（A 级）：改变设置自动引起上下文变化，须在使用控件前告知；
   * 官方理解文档还写明「展开选项卡不算上下文变化，除非也改变了焦点」。
   * 我们自动收起旧面板时，焦点还留在那个被隐藏的单选框上，键盘／读屏用户会丢位置。
   * 所以自动切换要把焦点交给新展开的标签（事先告知由栏顶那句 note 承担），
   * 手动点标签时焦点本来就在按钮上，不重复抢。 */
  if(moveFocus!==false&&(why==='auto'||why==='reject')){
    const btn=stepsHost().querySelector('[data-step-tab="'+activeStep+'"]');
    if(btn)btn.focus();
  }
}
function syncSteps(){
  const host=stepsHost();if(!host)return;
  const rec=C.state.records||[],qid=currentQuestId();
  const picked=C.state.guesses&&qid?C.state.guesses[qid]:null;
  const conclusion=(C.state.conclusion||'').trim();
  /* 标签上的徽章只写短状态，具体「已记 N 组」留在第 ② 步卡片里，
   * 免得 300px 的右栏把三个标签挤折行。 */
  const put=(i,txt)=>{const el=host.querySelector('[data-step-state="'+i+'"]');if(el)el.textContent=txt};
  put(1,picked==null?'待做':'已选');
  put(2,rec.length?'已记':'待做');
  put(3,conclusion?'已写':'待做');
  const cnt=host.querySelector('[data-step-count]');if(cnt)cnt.textContent=String(rec.length);
  // 结论可能在报告弹窗那边改过，反向同步回来。但不能抢焦点：
  // 学生每敲一个字都重设 value，光标会跳回开头。
  const sct=host.querySelector('#stepConclusion');
  if(sct&&document.activeElement!==sct)sct.value=C.state.conclusion||'';
  const rct=document.querySelector('#conclusionText');
  if(rct&&document.activeElement!==rct)rct.value=C.state.conclusion||'';
  const rpt=document.querySelector('#reportText');
  if(rpt)rpt.value=buildReport();
  /* 宿主可以在每次同步时刷新第 ② 步里的说明（如自动记录的开关状态、被拦下的那组及原因）。
   * 没声明的课件什么都不多做。 */
  if(C.onStepsSync)C.onStepsSync(host);
  /* 自动切换只在「刚完成这一步、而且学生还停在这一步」时发生。
   * 学生在第 ③ 步打字、手动回看第 ① 步、不合格数据没进表，都不切；
   * 切换只改展开哪块，不写数据、不判对错、不自动记录。 */
  const done=stepDoneFlags();
  if(prevDone&&C.autoStep!==false){
    for(let n=1;n<=2;n++){
      if(done[n]&&!prevDone[n]&&activeStep===n){
        setActiveStep(n+1,'auto');
        break;
      }
    }
  }
  prevDone=done;
  applyStep();
}
function renderSteps(){
  const host=stepsHost();if(!host)return;
  const kind=C.detectKind?C.detectKind():recordKind(C.state.records||[]);
  const qid=currentQuestId(),g=C.guess&&qid?C.guess[qid]:null;
  const picked=C.state.guesses&&qid?C.state.guesses[qid]:null;
  /* 换实验（猜想题换了）回到第 1 步，并清掉上一实验的「刚完成」记忆；
   * 选猜想、切页、切图表这些重画保留当前展开的那一步。 */
  const key=qid||kind;
  if(lastQuestKey!==key){activeStep=1;prevDone=null;stepSwitchWhy='';lastQuestKey=key}
  const hint=C.stepHint?C.stepHint(kind):'';
  /* 卡片里用短提示，报告里仍用完整 prompt：长的引导问题放在报告弹窗里读，
   * 不把右栏撑到屏幕外。 */
  const prompt=C.stepPrompt?C.stepPrompt(kind,C.state.records||[])
    :(C.prompt?C.prompt(kind,C.state.records||[]):'请根据记录的数据写下你的结论。');
  const card=(n,title,body)=>`<div class="step-card" data-step="${n}" role="tabpanel" id="stepPanel${n}" aria-labelledby="stepTab${n}" style="border:1px solid #dfe7f3;background:#fff;border-radius:8px;padding:5px 8px;margin-bottom:4px">`
    +`<div style="display:flex;justify-content:space-between;align-items:center;font-size:12px;font-weight:700;color:#334155">`
    +`<span>${title}</span></div>`
    +`<div style="margin-top:3px">${body}</div></div>`;
  const guessHTML=g?`<div class="step-guess"><div style="font-size:12px;color:#334155;margin-bottom:4px">${g.q}</div>`
      +`<div style="display:flex;gap:6px;flex-wrap:wrap">${g.options.map((o,j)=>`<label style="font-size:12px;display:inline-flex;gap:3px;align-items:center;padding:2px 7px;border:1px solid ${picked===j?'#2563eb':'#dfe7f3'};border-radius:12px;background:${picked===j?'#e0edff':'#fff'};color:${picked===j?'#1d4ed8':'#475569'}"><input type="radio" name="step-g-${qid}" value="${j}" ${picked===j?'checked':''}>${o}</label>`).join('')}</div>`
      +`<div class="tip-small" style="margin-top:2px">选完先别看对错，跑完用记录表的数据检验它。</div></div>`
    :'<div class="tip-small">这一关没有猜想题，直接从第 2 步开始。</div>';
  /* 宿主可给第 ② 步一段自己的说明（如「跑完自动记下能用的一组」）。
   * 没声明的课件保持原来的那句，连下面的说明位都不渲染，DOM 与旧版一致。 */
  const twoNote=C.recordStepNote?C.recordStepNote(kind,C.state.records||[]):null;
  const autoSlots=twoNote
    ?'<div data-auto-hint class="tip-small" style="margin-top:3px"></div>'
      +'<div data-auto-reject class="tip-small" style="margin-top:3px;color:#b45309"></div>':'';
  const tabs=[{n:1,label:'① 先猜'},{n:2,label:'② 记录'},{n:3,label:'③ 写结论'}].map(t=>
    `<button type="button" class="step-tab" role="tab" id="stepTab${t.n}" data-step-tab="${t.n}" aria-controls="stepPanel${t.n}" aria-selected="false">`
    +`<span>${t.label}</span><span data-step-state="${t.n}">待做</span></button>`).join('');
  /* 第一百二十三节审核修正：卡片里的按钮是真实 DOM 节点，host.innerHTML= 会把它们
   * 连同步卡一起销毁，重画后就再也找不到 #labRec / #labReport。重画前先把两个
   * 节点停回骨架容器外的 #inquiryActionPark，重画后由 mountStepActions 挂回去，
   * 宿主与 InquiryCore 绑的 onclick 仍不丢。没声明钩子的课件这一段是空操作。 */
  if(C.mountStepActions){
    /* 第一百二十六节：停靠名单由宿主配置给（actionIds），默认仍是力学系那两个 id。
     * 声学／光学／电路课本实验页用的按钮 id 不同，统一交互时不必为了骨架改名。 */
    const park=document.getElementById('inquiryActionPark');
    if(park)(C.actionIds||['labRec','labReport']).forEach(id=>{
      const n=document.getElementById(id);
      if(n&&n.parentNode!==park)park.appendChild(n);
    });
  }
  host.innerHTML=`<div class="step-tabs" role="tablist" aria-label="做中学三步" data-step-tabs>${tabs}</div>`
    +`<div class="tip-small" data-step-auto-note aria-live="polite" style="margin:0 0 5px">做完自动切下一步；点标签可回看，填过的都在。</div>`
    +card(1,'① 先猜一下',guessHTML)
    /* 分行，别把「自动记什么／已记几组／什么时候能记／留痕」五句话
     * 挤成一段小字墙：收成 tab 后这块是唯一展开的面板，更得一眼读得下去。 */
    /* 第一百二十三节：宿主声明 mountStepActions 时，把「记录这组读数」真实按钮
     * 挂进第 ② 步卡；没声明的课件仍是原来那句提示，DOM 与旧版一致。 */
    +card(2,'② 记录数据',(C.mountStepActions?'<div data-step-action="2"></div>':'')
      /* 说明文字与按钮并存：宿主给的「跑完自动记／不合格写明原因」是课标要求的
       * 数据判断提示，不能因为按钮搬进卡片就把这行说明删掉。 */
      +(twoNote?`<div class="tip-small">${twoNote}</div>`
        :`<div class="tip-small">${C.mountStepActions?'点上面这个按钮记一组':'点左边「记录这组读数」'}</div>`)
      +`<div class="tip-small">已记 <b data-step-count>0</b> 组。${hint}</div>`
      +autoSlots)
    +card(3,'③ 自己写结论',`<div class="tip-small" style="margin-bottom:3px">${prompt}</div>`
      +`<textarea id="stepConclusion" placeholder="别抄课件上的数字，写一条能解释你记下的几组数据的规律。" style="width:100%;box-sizing:border-box;min-height:52px;padding:6px;font:12px/1.5 inherit;color:#17233d;background:#fff;border:1px solid #dfe7f3;border-radius:6px;resize:vertical"></textarea>`
      +(C.mountStepActions?'<div data-step-action="3" style="margin-top:5px"></div>':''));
  /* 每重画一次三步栏都把真实按钮节点搬回对应步骤卡，事件绑定不丢。 */
  if(C.mountStepActions)C.mountStepActions(host);
  host.querySelectorAll('[data-step-tab]').forEach(btn=>btn.onclick=()=>{
    setActiveStep(Number(btn.dataset.stepTab),'manual');syncSteps();
  });
  /* tab 的标准键盘操作：← → 换上一步下一步，Home / End 到首尾。
   * 只收拢显示，焦点跟着走，不改任何数据。 */
  const tablist=host.querySelector('[data-step-tabs]');
  if(tablist)tablist.onkeydown=e=>{
    let next=null;
    if(e.key==='Home')next=1;
    else if(e.key==='End')next=3;
    else if(e.key==='ArrowRight')next=activeStep%3+1;
    else if(e.key==='ArrowLeft')next=(activeStep+1)%3+1;
    if(next==null)return;
    e.preventDefault();
    setActiveStep(next,'manual');
    const btn=host.querySelector('[data-step-tab="'+next+'"]');
    if(btn)btn.focus();
    syncSteps();
  };
  host.querySelectorAll('[name^="step-g-"]').forEach(r=>r.onchange=()=>{
    C.state.guesses[r.name.slice(7)]=Number(r.value);
    renderQuests();renderSteps();
  });
  const sct=host.querySelector('#stepConclusion');
  if(sct)sct.oninput=()=>{C.state.conclusion=sct.value;syncSteps();checkQuests()};
  syncSteps();
}

/* ---------- 讲解页验证按钮 ---------- */
function bindVerify(){
  document.querySelectorAll('[data-verify]').forEach(b=>b.onclick=()=>{
    const v=C.verify&&C.verify[b.dataset.verify];if(!v)return;
    if(C.switchView)C.switchView(v.view||'lab');
    C.loadPreset(v.preset);
    setTimeout(()=>C.toast(v.tip),80);
  });
}

/* ---------- 初始化 ---------- */
function init(config){
  C=Object.assign({},DEFAULT,config);
  C.container=Object.assign({dataPanel:'#dataPanel',reportHost:'#reportHost',quests:'#quests',status:'#status',recBtn:'#recBtn',recClear:'#recClear',reportBtn:'#reportBtn'},config.container||{});
  activeStep=1;prevDone=null;lastQuestKey=null;stepSwitchWhy='';
  const rb=$(C.container.recBtn);if(rb)rb.onclick=recordReading;
  const cl=$(C.container.recClear);if(cl)cl.onclick=()=>{C.state.records=[];C.state.conclusion='';C.onRecord&&C.onRecord();renderDataPanel()};
  const rp=$(C.container.reportBtn);if(rp)rp.onclick=openReport;
  bindVerify();
  renderQuests();
  renderDataPanel();
  renderSteps();
}

// 换实验一定会换图表配置：此刻重建三步栏，猜想题和结论提示才跟着换。
function setChart(chart){if(C&&chart){Object.assign(C.chart,chart);renderSteps()}}
global.InquiryCore={init,drawCurve,recordsHTML,renderDataPanel,buildReport,openReport,recordReading,checkQuests,renderQuests,renderSteps,syncSteps,recordKind,bindVerify,setChart,setDataHost,
  focusStep:setActiveStep,stepDoneFlags};
})(window);
