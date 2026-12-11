/* ---- 第一百节：九全第二十一章四条教材实验的装置画法 ----
 * 画法只读内核 i100Frame() 给出的同一份帧，不另算物理、不读全局 state。
 * 每套装置带 data-i100-* 判据锚点；器材按课本画：收音机／旧干电池／导线、手机／真空罩／抽气机、
 * 电磁波发射器／接收器／传感器／计算机屏、塑料瓶／激光笔／水流／光纤。
 * 波前逐帧推进与光点等时间间隔前进借参考站 /mechanical-wave、/refraction 的通用画法，
 * 但不搬它的高中公式与实测数值（见内核注释的证据分级）。 */
function i100Frame(kind,c,view){
  return (view&&view.frame)||M.i100Frame(kind,(c&&c.p)||{},null);
}
function i100T(x,y,s,size,col,anchor,weight){return e85t(x,y,s,size,col,anchor,weight)}
function i100Shell(kind,F,body,cardLines){
  const R=F.rig,V=F.geom,steps=M.i100Steps(kind),cur=R.step||'';
  const title={emWaveGeneration:'21.1 探究电磁波是怎样产生的',
    emWaveVacuum:'21.1 电磁波可以在真空中传播吗',
    emWaveTxRx:'21.2 扩展性实验 电磁波的发射与接收',
    waterLightGuide:'21.3 演示 水流导光'}[kind];
  let s=`<g data-i100-rig="1" data-i100-kind="${kind}" data-i100-step="${cur}"`
    +` data-i100-phase="${F.phase}" data-i100-can-run="${R.canRun?1:0}"`
    +` data-i100-front="${F.anim.front}" data-i100-wave="${F.anim.wave}">`;
  s+=i100T(24,32,'人教版 2024 九全 第二十一章 · '+title,16,'#1e293b','','700');
  s+=i100T(24,54,'按教材步骤一步一步做：先猜 → 记这一组 → 自己写结论；装置按课本器材画',11,'#64748b');
  if(steps.length)s+=e85steps(steps.slice(0,5),cur,V.stepsY);
  s+=body(F);
  s+=e85card(V.panelX,V.panelY,V.panelW,Math.min(330,64+(cardLines||[]).length*18),
    '观察与记录',(cardLines||[]).map(x=>String(x).slice(0,20)),'blue');
  s+=e85status(F)+e85notice(M.I100_DEMO);
  return s+'</g>';
}
/* 弧形波纹：从 (x,y) 向外一圈圈推进，圈数与半径都读同一份 phase（课堂示意） */
function i100Wave(x,y,phase,cap,col,dir){
  let s=`<g data-i100-waves="1" data-i100-waves-phase="${phase}">`;
  for(let i=0;i<4;i++){
    /* cap 管住波纹不能长到步骤条／天线标签上：图形压文字自动判据量不到，靠画法自己夹住。 */
    const r=Math.min(cap||96,(18+i*26)*Math.min(1,phase*1.35+i*0.08));
    if(r<6)continue;
    const op=Math.max(0.12,0.68-i*0.13);
    s+=`<path d="M${x} ${y-r} A${r} ${r} 0 0 ${dir||1} ${x} ${y+r}" fill="none"`
      +` stroke="${col||'#2563eb'}" stroke-width="1.8" opacity="${op}"/>`;
  }
  return s+'</g>';
}
/* 声波弧线：喇叭旁边几条弧，条数由定性声响档位给，不印音量数值 */
function i100Bell(x,y,n,col){
  let s=`<g data-i100-bell="1" data-i100-bell-n="${n}">`;
  for(let i=0;i<n;i++){
    const r=12+i*13;
    s+=`<path d="M${x+r} ${y-r*0.6} Q${x+r+10} ${y} ${x+r} ${y+r*0.6}" fill="none"`
      +` stroke="${col||'#f59e0b'}" stroke-width="2" opacity="${0.8-i*0.15}"/>`;
  }
  return s+'</g>';
}
/* 计算机屏上的正弦波形：cycles 只是示意疏密档，不是频率实测值 */
function i100ScreenWave(x,y,w,h,cycles,phase,mode){
  const amp=18,pts=[];
  for(let i=0;i<=48;i++){
    const t=i/48;
    /* 调制挡画随低频包络起伏的示意波形，载波挡画等幅正弦；包络不是教材给的实测波形。 */
    const env=mode==='modulated'?(0.35+0.65*Math.abs(Math.sin(t*Math.PI*1.5))):1;
    pts.push([x+6+t*(w-12),y+h/2+(cycles>0?-amp*env*Math.sin(t*Math.PI*2*cycles+phase*2):0)]);
  }
  return `<g data-i100-screen="1" data-i100-cycles="${cycles}" data-i100-screen-mode="${mode||'carrier'}">`
    +`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="#0f172a" stroke="#334155" stroke-width="2"/>`
    +`<path d="M${pts.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join(' L')}" fill="none"`
    +` stroke="#4ade80" stroke-width="2"/><line x1="${x+6}" y1="${y+h/2}" x2="${x+w-6}" y2="${y+h/2}"`
    +` stroke="#475569" stroke-width="0.8" stroke-dasharray="4 4"/></g>`;
}
/* ---------- 1. 时断时续的电流能够产生电磁波：收音机 + 旧干电池 + 导线 ---------- */
function i100GenerationRigPaint(c,view){
  const F=i100Frame('emWaveGeneration',c,view),R=F.rig,q=F.params;
  return i100Shell('emWaveGeneration',F,f=>{
    /* 🔴 第一百零三节：过程量只给画法用，课本现象文字与卡片仍读静态 R。
     * 元件层不许调用内核的 i100f()（第一百零一节的教训），要取小数就地 toFixed。 */
    const rubMotion=f.anim.rub||0,pulse=(f.anim.pulse==null?1:f.anim.pulse),
      clack=(f.anim.clack==null?R.soundLevel:f.anim.clack),
      waveCycle=(f.anim.waveCycle==null?f.anim.wave:f.anim.waveCycle);
    let s=`<g data-i100-changing="${R.changing}" data-i100-wave-flag="${R.wave?1:0}"`
      +` data-i100-sound="${R.sound}" data-i100-contact="${q.contact}"`
      +` data-i103-rub="${rubMotion}" data-i103-pulse="${pulse}" data-i103-clack="${clack}"`
      +` data-i103-wave-cycle="${waveCycle}">`;
    /* 收音机：喇叭、调谐刻度、音量旋钮 */
    s+=`<rect x="360" y="180" width="220" height="150" rx="12" fill="#f8fafc" stroke="#334155" stroke-width="2.4"/>`;
    s+=`<circle cx="420" cy="255" r="42" fill="#e2e8f0" stroke="#475569" stroke-width="2"/>`;
    s+=`<circle cx="420" cy="255" r="20" fill="#cbd5e1" stroke="#475569" stroke-width="1.6"/>`;
    s+=`<rect x="490" y="208" width="72" height="44" rx="4" fill="#1e293b"/>`;
    s+=`<line x1="498" y1="230" x2="554" y2="230" stroke="#facc15" stroke-width="1.4"/>`;
    s+=`<circle cx="524" cy="278" r="12" fill="#cbd5e1" stroke="#475569" stroke-width="2"/>`;
    s+=i100T(470,174,'收音机（调到没有电台、音量开大）',11,'#475569','middle');
    /* 声响弧线按「咔」的节拍走；ph=1 时 clack===R.soundLevel，静止帧与跑满帧同态。 */
    if(R.soundLevel>0)s+=i100Bell(578,255,Math.max(1,Math.min(3,Math.round(clack))),'#f59e0b');
    s+=i100T(470,352,R.sound,12,R.wave?'#b45309':'#64748b','middle');
    /* 旧干电池与导线：一端接负极，另一端碰正极／按住／反复摩擦 */
    s+=`<rect x="80" y="330" width="100" height="46" rx="6" fill="#fef3c7" stroke="#92400e" stroke-width="2"/>`;
    s+=i100T(130,358,'旧干电池',11,'#92400e','middle');
    s+=i100T(186,326,'＋',15,'#b45309','middle');s+=i100T(72,326,'－',15,'#b45309','middle');
    s+=`<path d="M80 353 H52 V248 H232" fill="none" stroke="#475569" stroke-width="2.2"/>`;
    const tap=f.anim.spark>0&&q.contact==='tap',rub=q.contact==='rub';
    /* 教材「反复摩擦」＝导线另一端在正极上一来一回地刮，接通那一瞬贴上去、断开时拉开来。
     * 原来 gap=6*(1+sin(spark*12)) 只在 236~248 小幅抖，看不出「时断时续」。 */
    const gap=rub?(pulse>0?0:8+4*Math.abs(rubMotion)):tap?2:0;
    const tipX=Number((248-gap).toFixed(1));
    s+=`<path d="M232 248 L${tipX} 248" fill="none" stroke="#475569" stroke-width="2.2"/>`;
    s+=`<circle cx="248" cy="248" r="5" fill="#b45309"/>`;
    s+=`<circle cx="${tipX}" cy="248" r="4" fill="#f59e0b" data-i103-tip-x="${tipX}"/>`;
    s+=`<path d="M186 330 V290 H252" fill="none" stroke="#475569" stroke-width="2.2"/>`;
    s+=i100T(250,232,'导线另一端',10,'#64748b','middle');
    /* 放大复核：原来把「接通／断开」写在 (300,270)，正好压住「导线另一端」标签
     * 和波纹右半圆；移到导线水平段下方的空白 (160,286)，离摩擦点仍看得见。 */
    if(rub)pulse?s+=i100T(160,286,'接通',10,'#b45309','middle'):s+=i100T(160,286,'断开',10,'#64748b','middle');
    /* 🔴 第一百零五节（ken哥 截图「这样加个开关是不是更好更直观」）：
     * 改前只有 (160,286) 一个 10px 的「接通／断开」小字，真人实测宽 24px、高 15px，
     * 在 960×600 的装置里很容易漏看，学生看不出「导线端点来回刮」＝「电路一通一断」。
     * 这里把导线与正极的「时断时续接触」画成学生学过的开关符号，随通断拍开合、
     * 用 16px 大字写「这一拍是闭合还是断开」。开关只是把已有的接触状态翻译成熟悉符号：
     * 不串进电路、不新增器材、不改内核与课本读数；教材装置仍是旧干电池＋一根导线。
     * 外部证据：北师大版 15.1 教案用「电池组＋小灯泡＋开关」做闭合一瞬间「咔」、
     * 持续接通没声、断开一瞬间又「咔」；人教版配套练习有「打开或关闭电灯时收音机
     * 喀喀杂音是电路通断发出的电磁波」。两处都属别的版本教材／配套练习，不是本课教材装置，
     * 所以只做状态示意与知识运用，不冒充人教版演示实验。 */
    const swOn=q.step==='tune'?false:(rub?pulse>0:true),swLabel=swOn?'闭合':'断开',swCol=swOn?'#b45309':'#64748b';
    s+=`<g data-i105-switch="${swOn?1:0}" data-i105-switch-label="${swLabel}" data-i105-switch-demo="1">`
      +`<rect x="40" y="106" width="182" height="84" rx="8" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.4"/>`
      +i100T(52,126,'把接触画成开关（示意）',10,'#64748b')
      +`<circle cx="64" cy="162" r="4.5" fill="#475569"/><circle cx="116" cy="162" r="4.5" fill="#475569"/>`
      +`<line data-i105-switch-blade="1" x1="64" y1="162" x2="112" y2="${swOn?162:146}"`
      +` stroke="${swCol}" stroke-width="3" stroke-linecap="round"/>`
      +i100T(136,168,swLabel,16,swCol,'','700')
      +i100T(52,184,'接触＝闭合，离开＝断开',9,'#94a3b8')
      +`</g>`;
    /* 火花只在接通那一拍闪；波纹一圈圈向外发（cap 给 96，不再把 1/2 档误当半径上限）。 */
    if(R.changing>0&&f.anim.spark>0&&pulse>0){
      s+=`<g data-i100-spark="1"><circle cx="248" cy="248" r="${4+6*f.anim.spark}" fill="#fde68a" opacity="0.8"/>`
        +`<path d="M248 240 l6 -8 M248 256 l-6 8" stroke="#f59e0b" stroke-width="2"/></g>`;
      s+=i100Wave(248,248,waveCycle,96,'#2563eb');
    }
    s+=i100T(130,410,q.contactName,11,'#475569','middle');
    s+=i100T(130,432,R.wave?'电流迅速变化 → 激起电磁波':'电流稳定 → 不激起电磁波',11,'#475569','middle');
    return s+'</g>';
  },['接触：'+({tap:'碰一下',hold:'按住不动',rub:'反复摩擦'}[q.contact]),
    '电流变化：'+({0:'不变',1:'只在接通瞬间',2:'迅速反复'}[R.changing]),
    '收音机：'+R.sound,'电磁波：'+(R.wave?'产生':'不产生'),
    '三次观察各记一组','只碰一次／按住／摩擦','盯住电流与「咔咔」声']);
}
/* ---------- 2. 电磁波可以在真空中传播吗：手机 + 玻璃罩 + 抽气机 ---------- */
function i100VacuumRigPaint(c,view){
  const F=i100Frame('emWaveVacuum',c,view),R=F.rig,q=F.params;
  return i100Shell('emWaveVacuum',F,f=>{
    let s=`<g data-i100-place="${q.place}" data-i100-air="${R.air}"`
      +` data-i100-signal="${R.signal}" data-i100-flash="${R.flash}" data-i100-call="${q.call}"`
      +` data-i100-air-phase="${f.anim.air}" data-i100-bell-phase="${f.anim.bell}"`
      +` data-i100-pump-phase="${f.anim.pump}">`;
    /* 呼叫用的另一部手机与来电波纹 */
    s+=`<rect x="40" y="300" width="54" height="100" rx="7" fill="#f8fafc" stroke="#334155" stroke-width="2.2"/>`;
    s+=`<rect x="46" y="312" width="42" height="66" rx="3" fill="#cbd5e1"/>`;
    s+=i100T(67,418,'呼叫的手机',10,'#475569','middle');
    if(q.call==='on')s+=i100Wave(100,340,f.anim.wave,96,'#2563eb');
    /* 情境容器：玻璃罩／水槽里的塑料袋／木盒／金属网罩，画面随控件真变 */
    if(q.place==='bag'){
      s+=`<rect x="160" y="250" width="320" height="190" fill="#dbeafe" stroke="#2563eb" stroke-width="2"/>`;
      s+=`<rect x="250" y="220" width="140" height="150" rx="10" fill="#ffffff" opacity="0.55" stroke="#60a5fa" stroke-width="2"/>`;
      s+=i100T(320,430,'水槽里密封的塑料袋',11,'#1d4ed8','middle');
    }else if(q.place==='box'){
      s+=`<rect x="200" y="180" width="240" height="250" rx="8" fill="#fef3c7" stroke="#92400e" stroke-width="2.4"/>`;
      s+=i100T(320,452,'密闭的木盒',11,'#92400e','middle');
    }else{
      s+=`<path d="M200 420 V230 Q200 160 320 160 Q440 160 440 230 V420 Z" fill="#ffffff" opacity="0.65"`
        +` stroke="#475569" stroke-width="2.4"/>`;
      /* 罩名按本组课本读数写，不随动画相位改：抽空／抽气中／有空气三态一眼分清。 */
      s+=i100T(320,452,R.air===0?'透明真空罩（已抽空）':R.air<1?'透明真空罩（抽气中）':'透明玻璃罩（罩内有空气）',11,'#475569','middle');
      /* 「透明真空罩（可抽气）」与「透明玻璃罩」是两套装置：真空罩多一个抽气阀，
       * 换情境时画面要真的不一样，别让学生觉得控件没关联。 */
      if(q.place==='vacuum'){
        s+=`<rect x="398" y="176" width="18" height="14" rx="3" fill="#cbd5e1" stroke="#475569" stroke-width="1.5"`
          +` data-i100-valve="1"/>`;
        s+=i100T(407,170,'抽气阀',9,'#475569','middle');
      }
      if(q.place==='metal'){
        for(let i=0;i<8;i++)s+=`<line x1="${210+i*30}" y1="180" x2="${210+i*30}" y2="420" stroke="#64748b" stroke-width="1" opacity="0.7"/>`;
        for(let i=0;i<7;i++)s+=`<line x1="200" y1="${200+i*32}" x2="440" y2="${200+i*32}" stroke="#64748b" stroke-width="1" opacity="0.7"/>`;
      }
    }
    /* 🔴 罩内空气小点读抽气过程量：点「开始实验」时逐帧减少，不是只在换情境时跳一次。
     * ph=1 静止帧下 f.anim.air===R.air，与课本读数、卡片、记录表同源。 */
    const dots=Math.round(f.anim.air*16);
    s+=`<g data-i100-air-dots="${dots}" data-i100-air-phase="${f.anim.air}">`;
    for(let i=0;i<dots;i++)s+=`<circle cx="${220+(i%4)*52}" cy="${210+Math.floor(i/4)*36}" r="3" fill="#93c5fd" opacity="0.7"/>`;
    s+='</g>';
    /* 罩内手机：屏幕闪烁与铃声弧线分开画，才能看出「铃声没了、信号还在」 */
    const lit=f.anim.flash>0;
    s+=`<rect x="290" y="262" width="60" height="110" rx="8" fill="#f8fafc" stroke="#334155" stroke-width="2.2"/>`;
    s+=`<rect x="296" y="274" width="48" height="78" rx="3" fill="${lit?'#86efac':'#cbd5e1'}"`
      +` stroke="#475569" stroke-width="1.2"/>`;
    if(lit)s+=i100T(320,318,'来电',11,'#166534','middle');
    /* 铃声弧线条数也读过程量：抽气过程中一圈圈变少，抽空后一条不剩。 */
    if(f.anim.bell>0)s+=i100Bell(352,300,Math.max(1,Math.round(f.anim.bell*3)),'#f59e0b');
    /* 抽气机随「逐渐抽气／抽空再呼叫」两步出现，活塞按抽气相位往复，画面真的在抽。 */
    if(f.anim.pump>0){
      s+=`<rect x="470" y="370" width="90" height="52" rx="6" fill="#e2e8f0" stroke="#475569" stroke-width="2"/>`;
      s+=`<line x1="440" y1="400" x2="470" y2="400" stroke="#475569" stroke-width="2"/>`;
      /* 元件层没有内核的 i100f，就地取一位小数，别把画法挂到没导入的函数上。 */
      const piston=Number((478+56*(1-f.anim.pump)).toFixed(1));
      s+=`<rect x="${piston}" y="380" width="10" height="32" rx="2" fill="#94a3b8"`
        +` data-i100-pump-piston="${piston}"/>`;
      s+=i100T(515,447,'抽气机',10,'#475569','middle');
    }
    s+=i100T(320,140,'铃声：'+(R.sound===0?'听不到':R.air<1?'越来越小':'听得到')+'　屏幕：'+(R.flash?'仍闪烁':'不闪'),11,'#475569','middle');
    return s+'</g>';
  },['情境：'+(R.pumpable?((q.place==='vacuum'?'真空罩（接抽气机）·':'玻璃罩·')
      +(R.air===0?'已抽空':R.air<1?'抽气中':'有空气'))
      :({bag:'水槽塑料袋',box:'密闭木盒',metal:'金属网罩'}[q.place])),
    '呼叫：'+(q.call==='on'?'拨打中':'没拨打'),'罩内空气（示意）：'+R.air,
    '铃声（示意）：'+R.sound,'屏幕：'+(R.flash?'闪烁':'不闪烁'),
    '声音与信号分开看','抽气前后各记一组']);
}
/* ---------- 3. 电磁波的发射与接收：发射器／接收器／采集器／计算机屏 ---------- */
function i100TxRxRigPaint(c,view){
  const F=i100Frame('emWaveTxRx',c,view),R=F.rig,q=F.params;
  return i100Shell('emWaveTxRx',F,f=>{
    const on=k=>q.step===k?'#f59e0b':'#475569';
    const chain=f.anim.chain||0,flow=f.anim.flow||0,knob=f.anim.knob||0,
      spk=f.anim.speaker||0,wfront=f.anim.waveFront||0;
    let s=`<g data-i100-band="${q.band}" data-i100-band-num="${R.bandNum}"`
      +` data-i100-tuned="${R.tuned?1:0}" data-i100-screen-level="${R.screen}"`
      +` data-i100-wave="${q.wave}" data-i100-step="${q.step}"`
      +` data-i107-chain="${chain}" data-i107-flow="${flow}" data-i107-real="1">`;
    /* 发射端链路：话筒 → 调制器 → 发射天线 */
    s+=`<rect x="34" y="266" width="52" height="60" rx="8" fill="#f1f5f9" stroke="${on('mic')}" stroke-width="2.4"/>`;
    s+=i100T(60,346,'话筒',10,'#475569','middle');
    s+=`<rect x="106" y="252" width="72" height="64" rx="6" fill="#eff6ff" stroke="${on('mic')}" stroke-width="2"/>`;
    s+=i100T(142,288,'调制器',10,'#1d4ed8','middle');
    s+=`<line x1="86" y1="292" x2="106" y2="292" stroke="#475569" stroke-width="2"/>`;
    s+=`<line x1="178" y1="284" x2="226" y2="220" stroke="#475569" stroke-width="2"/>`;
    s+=`<line x1="226" y1="220" x2="226" y2="130" stroke="${on('tx')}" stroke-width="3"/>`;
    s+=`<path d="M206 130 L226 108 L246 130" fill="none" stroke="${on('tx')}" stroke-width="2.4"/>`;
    /* 标签横着挪到天线箭头左侧，避免被箭头的斜线穿过（图形压文字自动判据量不到）。 */
    s+=i100T(180,118,'发射天线',10,'#475569','middle');
    if(q.step==='tx'||q.step==='rx'||q.step==='out')s+=i100Wave(226,190,f.anim.front,56,'#2563eb');
    /* 接收端链路：接收天线 → 调谐／解调 → 计算机屏 → 扬声器 */
    s+=`<line x1="368" y1="220" x2="368" y2="130" stroke="${on('rx')}" stroke-width="3"/>`;
    s+=`<path d="M348 130 L368 108 L388 130" fill="none" stroke="${on('rx')}" stroke-width="2.4"/>`;
    s+=i100T(320,118,'接收天线',10,'#475569','middle');
    s+=`<line x1="368" y1="220" x2="396" y2="264" stroke="#475569" stroke-width="2"/>`;
    s+=`<rect x="396" y="252" width="72" height="60" rx="6" fill="#eff6ff" stroke="${on('rx')}" stroke-width="2"/>`;
    s+=i100T(432,288,'调谐解调',10,'#1d4ed8','middle');
    s+=i100T(297,300,R.tuned?'已选到同一档':'没选到同一档',11,R.tuned?'#b45309':'#64748b','middle');
    /* 计算机屏上的波形：档位越高越密，没选到就一条平线 */
    const cycles=R.screen;
    s+=i100ScreenWave(430,340,180,110,cycles,f.anim.screen,q.wave);
    s+=i100T(520,468,'计算机屏幕（传感器／采集器输入）',10,'#475569','middle');
    /* 扬声器在解调之后（教材链路末端），不能挂在发射端话筒上方误导成发射器材。 */
    s+=`<line x1="468" y1="276" x2="520" y2="212" stroke="#475569" stroke-width="1.8"/>`;
    s+=`<circle cx="540" cy="200" r="22" fill="#f1f5f9" stroke="${on('out')}" stroke-width="2"/>`;
    s+=i100T(540,240,'扬声器',10,'#475569','middle');
    if(R.out&&f.anim.sound>0)s+=i100Bell(566,200,2,'#f59e0b');
    s+=i100T(226,392,'发射器：'+R.bandName,11,'#475569','middle');
    /* ===== 第一百零七节：把四段画成一条连贯的信号链 + 实物形象 + 流动动画 =====
     * 改前 `_diag_107_txrx.cjs`：五步装置完全一样（矩形恒 11、圆恒 1），只有文字与
     * 波纹数变；点开始实验只有 front 单调涨。教材 21.2 的发射与接收本来就是一条链：
     * 〔教材规范性·人教版 2024 九全 21.2，强〕话筒把声音转成音频电信号 → 调制器把
     * 音频电信号加载到高频电流上 → 天线发射到空中 → 收音机天线接收 → 调谐器选特定
     * 频率 → 解调滤去高频留音频 → 扬声器把音频电信号转成声音；扩展实验另有
     * 接收器 → 传感器 → 采集器 → 计算机屏看波形。〔教材配套课件·中，非教材原文〕
     * 载波挡／调制挡、转动发射器旋钮改频率。〔本项目工程判断·弱〕下面的机箱、
     * 桁架、纸盆、光点行程、每段时间都是课堂示意画法，不是教材器材照片或实测值。
     * 原有方框／连线／标签全部保留，实物细节与流动光点叠加上去，旧判据锚点不丢。 */
    const n2=x=>Number(Number(x).toFixed(1));
    /* 1) 话筒实物：网罩＋握柄＋底座，套在原 (34,266) 方框内 */
    s+=`<g data-i107-part="mic"><ellipse cx="60" cy="282" rx="14" ry="11" fill="#e2e8f0" stroke="#475569" stroke-width="1.5"/>`
      +`<path d="M50 278 H70 M50 282 H70 M50 286 H70" stroke="#94a3b8" stroke-width="0.8"/>`
      +`<rect x="56" y="292" width="8" height="24" rx="3" fill="#64748b"/>`
      +`<line x1="47" y1="318" x2="73" y2="318" stroke="#475569" stroke-width="2.4"/></g>`;
    /* 2) 调制器／发射器机箱：小屏、会转的旋钮（教材「转动发射器上的旋钮」）、指示灯、波形挡 */
    const kx=n2(130+5*knob),ky=n2(298-3*knob);
    s+=`<g data-i107-part="tx-box" data-i107-knob="${knob}">`
      +`<rect x="116" y="260" width="52" height="18" rx="2" fill="#1e293b"/>`
      +`<path d="M120 269 q6 -8 12 0 q6 8 12 0 q6 -8 12 0" fill="none" stroke="#4ade80" stroke-width="1.4"/>`
      +`<circle cx="130" cy="298" r="9" fill="#cbd5e1" stroke="#475569" stroke-width="1.6"/>`
      +`<line x1="130" y1="298" x2="${kx}" y2="${ky}" stroke="#b45309" stroke-width="2" stroke-linecap="round"/>`
      +`<circle cx="160" cy="296" r="3.5" fill="${R.canRun?'#22c55e':'#94a3b8'}"/>`
      +`<rect x="150" y="305" width="18" height="6" rx="3" fill="#94a3b8"/>`
      +`<circle cx="${q.wave==='modulated'?'165':'153'}" cy="308" r="3.4" fill="#f59e0b"/></g>`;
    /* 3) 两座天线塔的桁架，让「天线」有实物形象而不是一根竖线 */
    const tower=(x,lit)=>{
      let t=`<g data-i107-part="antenna" data-i107-lit="${lit?1:0}">`;
      for(let i=0;i<4;i++){const y=140+i*20;
        t+=`<line x1="${x-8}" y1="${y+20}" x2="${x+8}" y2="${y}" stroke="#94a3b8" stroke-width="1"/>`
          +`<line x1="${x+8}" y1="${y+20}" x2="${x-8}" y2="${y}" stroke="#94a3b8" stroke-width="1"/>`;}
      t+=`<line x1="${x-14}" y1="130" x2="${x+14}" y2="130" stroke="#475569" stroke-width="1.6"/>`;
      return t+`</g>`;
    };
    s+=tower(226,chain>=2)+tower(368,chain>=3);
    /* 4) 空中波前：从发射塔一路推进到接收塔（不是只在塔边打转的半圆） */
    if(chain>=2){
      const wx=n2(240+112*wfront);
      s+=`<g data-i107-wave-front="${wx}">`;
      for(let i=0;i<3;i++){
        const x=n2(wx-i*13);if(x<232)continue;
        s+=`<path d="M${x} 162 q11 28 0 56" fill="none" stroke="#2563eb" stroke-width="1.8"`
          +` opacity="${n2(0.75-i*0.2)}"/>`;}
      s+=`</g>`;
    }
    /* 5) 连贯信号链：一条折线串起话筒→调制器→发射塔→空中→接收塔→调谐解调→扬声器；
     *    已走过的段描成橙色，当前段画到流动点，三个光点按 flow 一路往前跑。 */
    const PATH=[[86,292],[178,292],[226,220],[226,150],[368,150],[368,220],[396,282],[468,276],[520,212]];
    const seg=[],cum=[0];let total=0;
    for(let i=1;i<PATH.length;i++){const d=Math.hypot(PATH[i][0]-PATH[i-1][0],PATH[i][1]-PATH[i-1][1]);seg.push(d);total+=d;cum.push(total)}
    const at=u=>{const d=Math.max(0,Math.min(total,u*total));let i=0;
      while(i<seg.length-1&&cum[i+1]<d)i++;
      const t=seg[i]?(d-cum[i])/seg[i]:0;
      return [n2(PATH[i][0]+(PATH[i+1][0]-PATH[i][0])*t),n2(PATH[i][1]+(PATH[i+1][1]-PATH[i][1])*t)];};
    const prog=Math.max(0,Math.min(1,(chain-1+flow)/4));
    s+=`<g data-i107-link="1" data-i107-progress="${n2(prog)}">`;
    for(let i=1;i<PATH.length;i++){
      const a=cum[i-1]/total,b=cum[i]/total;
      if(a>=prog)break;
      const end=at(Math.min(prog,b));
      s+=`<line x1="${PATH[i-1][0]}" y1="${PATH[i-1][1]}" x2="${end[0]}" y2="${end[1]}"`
        +` stroke="#f59e0b" stroke-width="2.6" opacity="0.9" stroke-linecap="round"/>`;}
    for(let j=0;j<3;j++){
      const u=prog-j*0.045;if(u<0)continue;const p=at(u);
      s+=`<circle cx="${p[0]}" cy="${p[1]}" r="${n2(5-j*1.2)}" fill="#fbbf24"`
        +` stroke="#b45309" stroke-width="1" opacity="${n2(1-j*0.25)}"/>`;}
    s+=`</g>`;
    /* 6) 收音机／调谐解调实物：调谐刻度窗＋旋钮＋扬声器网孔，保留原标签 (432,288) */
    s+=`<g data-i107-part="radio">`
      +`<rect x="404" y="258" width="56" height="14" rx="2" fill="#fef3c7" stroke="#92400e" stroke-width="1"/>`
      +`<line x1="${R.tuned?'430':'448'}" y1="260" x2="${R.tuned?'430':'448'}" y2="270" stroke="#b45309" stroke-width="2"/>`
      +`<circle cx="410" cy="299" r="7" fill="#cbd5e1" stroke="#475569" stroke-width="1.4"/>`
      +`<line x1="410" y1="299" x2="${n2(410+4*knob)}" y2="${n2(299-3*knob)}" stroke="#b45309" stroke-width="1.6"/>`
      +`<path d="M446 294 h14 M446 299 h14 M446 304 h14" stroke="#94a3b8" stroke-width="1"/></g>`;
    /* 7) 传感器／采集器小盒与显示器支架（教材扩展实验的数字化设备） */
    s+=`<g data-i107-part="digitizer"><rect x="476" y="304" width="42" height="22" rx="3" fill="#eff6ff" stroke="#1d4ed8" stroke-width="1.4"/>`
      +`<line x1="497" y1="304" x2="497" y2="288" stroke="#1d4ed8" stroke-width="1.2"/>`
      +`<path d="M482 314 h8 m4 0 h8 m4 0 h8" stroke="#1d4ed8" stroke-width="1"/>`
      +`<rect x="424" y="334" width="192" height="122" rx="8" fill="none" stroke="#64748b" stroke-width="1.6"/>`
      /* 显示器支架／底座原画在 y=452/462，正好压住课本标签 (520,468)，放大复核发现后撤掉；
       * 屏幕外框已经给出显示器的实物形象，不为了「像」再叠一层挡字的零件。 */
      +`</g>`;
    /* 8) 扬声器实物：磁铁＋锥形纸盆＋盆口，纸盆按 speaker 小幅振动 */
    const vib=n2(1.6*(spk<0.5?spk*2:2-spk*2));
    s+=`<g data-i107-part="speaker" data-i107-speaker="${spk}" data-i107-vib="${vib}">`
      +`<path d="M528 190 L540 182 L540 218 L528 210 Z" fill="#cbd5e1" stroke="#475569" stroke-width="1.3"/>`
      +`<path d="M540 182 L${n2(556+vib)} 172 L${n2(556+vib)} 228 L540 218 Z" fill="#e2e8f0" stroke="#475569" stroke-width="1.3"/>`
      +`<ellipse cx="${n2(556+vib)}" cy="200" rx="4" ry="28" fill="#94a3b8"/></g>`;
    return s+'</g>';
  },['链路：'+R.stepName,'发射器：'+R.bandName,'波形挡：'+R.waveName,
    '调谐器：'+(R.tuned?'选到同一档':'没选到'),'屏上波形（示意）：'+R.screen,
    '扬声器：'+(R.out?'出声':'不出声'),'换频率／换波形挡各记一组','线路接牢、避开强干扰']);
}
/* ---------- 4. 光沿水流传播（演示 水流导光）：塑料瓶／激光笔／弯水流／光纤 ---------- */
function i100WaterGuideRigPaint(c,view){
  const F=i100Frame('waterLightGuide',c,view),R=F.rig,q=F.params;
  return i100Shell('waterLightGuide',F,f=>{
    let s=`<g data-i100-water="${q.water}" data-i100-laser="${q.laser}"`
      +` data-i100-guide="${R.guide?1:0}" data-i100-reflections="${R.reflections}"`
      +` data-i100-spot="${R.spot}" data-i100-dots="${f.anim.dots}">`;
    /* 塑料瓶：一侧开小孔，瓶内盛水 */
    s+=`<path d="M90 170 H240 V330 Q240 344 226 344 H104 Q90 344 90 330 Z"`
      +` fill="#ffffff" stroke="#475569" stroke-width="2.4"/>`;
    s+=`<rect x="94" y="232" width="142" height="108" fill="#bfdbfe" opacity="0.78"/>`;
    s+=`<line x1="94" y1="232" x2="236" y2="232" stroke="#2563eb" stroke-width="1.6"/>`;
    s+=i100T(165,158,'塑料瓶（一侧开小孔）',11,'#475569','middle');
    s+=`<circle cx="240" cy="290" r="5" fill="#2563eb"/>`;
    /* 激光笔从另一侧水平射向小孔 */
    s+=`<rect x="18" y="278" width="60" height="24" rx="4" fill="#334155"/>`
      +`<rect x="78" y="284" width="12" height="12" fill="#ef4444"/>`;
    s+=i100T(48,322,'激光笔',10,'#475569','middle');
    if(q.laser==='on')s+=`<line x1="90" y1="290" x2="240" y2="290" stroke="#ef4444" stroke-width="2.4"/>`;
    /* 弯弯的水流：只在开小孔放水时画；光点沿水流等时间间隔推进 */
    if(q.water==='on'){
      s+=`<path id="i100flow" d="M240 290 C320 292 350 340 400 380 C440 414 480 436 520 446"`
        +` fill="none" stroke="#7dd3fc" stroke-width="14" opacity="0.72"/>`;
      s+=`<path d="M240 290 C320 292 350 340 400 380 C440 414 480 436 520 446"`
        +` fill="none" stroke="#0284c7" stroke-width="1.6" opacity="0.8"/>`;
      s+=i100T(390,340,'弯弯的水流',10,'#0369a1','middle');
    }
    if(R.guide){
      const pts=[[252,296],[326,312],[392,370],[462,424],[518,444]];
      let d='M'+pts[0].join(' ');
      /* 光点沿水流等时间间隔前进：n 必须夹在折线点内，跑到最后一帧不能越界取 pts[5]。 */
      const n=Math.max(1,Math.min(pts.length-1,Math.floor(f.anim.dots*(pts.length-1))+1));
      for(let i=1;i<=n;i++)d+=' L'+pts[i].join(' ');
      s+=`<path d="${d}" fill="none" stroke="#fde047" stroke-width="3" opacity="0.95"/>`;
      for(let i=1;i<n;i++)s+=`<circle cx="${pts[i][0]}" cy="${pts[i][1]}" r="3.4" fill="#f59e0b"/>`;
      s+=`<circle data-i100-light-dot="1" cx="${pts[n][0]}" cy="${pts[n][1]}" r="5" fill="#ef4444"/>`;
      if(f.anim.spot>0)s+=`<circle cx="520" cy="450" r="${6+8*f.anim.spot}" fill="#fde047" opacity="0.85"/>`;
      s+=i100T(520,478,'地面光斑',10,'#92400e','middle');
    }
    if(q.step==='fiber'){
      s+=`<rect x="266" y="184" width="330" height="44" rx="12" fill="#e0f2fe" stroke="#0284c7" stroke-width="2"/>`;
      s+=`<path d="M276 206 L320 190 L364 222 L408 190 L452 222 L496 190 L586 206"`
        +` fill="none" stroke="#ef4444" stroke-width="2.2"/>`;
      s+=i100T(430,176,'光纤内壁多次反射（对照）',10,'#0369a1','middle');
    }
    s+=i100T(165,378,R.path,11,R.guide?'#b45309':'#64748b','middle');
    s+=i100T(165,400,q.water==='on'?'水从小孔流出':'关水（对照）',10,'#64748b','middle');
    return s+'</g>';
  },['步骤：'+R.stepName,'瓶内水：'+(q.water==='on'?'开孔放水':'不放水'),
    '激光：'+(q.laser==='on'?'水平射向小孔':'关激光'),
    '光走的路径：'+(R.guide?'弯水流内反射':'沿直线'),
    '内壁反射（示意）：'+R.reflections,'地面：'+(R.spot?'有光斑':'无光斑'),
    '关水／关激光留一组对照']);
}
registerElement('i100GenerationRig',{name:'收音机、旧干电池与导线（21.1 探究电磁波的产生）',solveKind:'emWaveGeneration',
  desc:M.I100_TEXTBOOK.emWaveGeneration.slice(0,64),icon:'<rect x="-18" y="-14" width="36" height="28" fill="none" stroke="#475569" stroke-width="3"/><circle cx="-6" cy="0" r="7" fill="none" stroke="#475569" stroke-width="2"/>',
  hitFirst:true,absoluteLayout:true,hit:{w:930,h:560,dx:10,dy:20},paint:i100GenerationRigPaint});
registerElement('i100VacuumRig',{name:'手机、真空罩与抽气机（21.1 电磁波在真空中传播）',solveKind:'emWaveVacuum',
  desc:M.I100_TEXTBOOK.emWaveVacuum.slice(0,64),icon:'<path d="M-16 16 V-8 Q-16 -20 0 -20 Q16 -20 16 -8 V16 Z" fill="none" stroke="#475569" stroke-width="3"/><rect x="-6" y="-4" width="12" height="18" fill="#93c5fd"/>',
  hitFirst:true,absoluteLayout:true,hit:{w:930,h:560,dx:10,dy:20},paint:i100VacuumRigPaint});
registerElement('i100TxRxRig',{name:'电磁波发射器、接收器与计算机屏（21.2 扩展性实验）',solveKind:'emWaveTxRx',
  desc:M.I100_TEXTBOOK.emWaveTxRx.slice(0,64),icon:'<line x1="0" y1="18" x2="0" y2="-14" stroke="#475569" stroke-width="3"/><path d="M-10 -14 L0 -24 L10 -14" fill="none" stroke="#475569" stroke-width="2"/><rect x="-18" y="4" width="14" height="12" fill="#4ade80"/>',
  hitFirst:true,absoluteLayout:true,hit:{w:930,h:560,dx:10,dy:20},paint:i100TxRxRigPaint});
registerElement('i100WaterGuideRig',{name:'塑料瓶、激光笔与水流（21.3 演示 水流导光）',solveKind:'waterLightGuide',
  desc:M.I100_TEXTBOOK.waterLightGuide.slice(0,64),icon:'<path d="M-16 -18 H14 V16 H-16 Z" fill="none" stroke="#475569" stroke-width="3"/><path d="M14 2 C24 4 26 14 34 18" fill="none" stroke="#0284c7" stroke-width="3"/>',
  hitFirst:true,absoluteLayout:true,hit:{w:930,h:560,dx:10,dy:20},paint:i100WaterGuideRigPaint});
