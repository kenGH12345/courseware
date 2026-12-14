/* ==========================================================================
 * 第一百二十五节 · 第十八章四条课本演示的器材化画法（V 层）
 * 只画不算：装置状态全部来自内核帧 F.rig；画法不知道「现在是第几阶段」。
 * 装置按教材：机械式电能表＋两只用电器／「36 V 25 W」灯泡接三档电源／
 * 焦耳定律演示器（两个透明容器＋U 形管液面高度差），不照搬参考作品的温度计装置。
 * 画面内的可点实物统一带 data-e125-hit，交互块只按这个锚点改同一份 TB94.p。
 * ========================================================================== */
function e125Head(kind,F,title,sub){
  return `<g data-e125-rig="${kind}" data-e125-step="${esc(F.step)}">`
    +`<rect x="0" y="0" width="960" height="600" fill="#fff"/>`
    +txt(24,34,title,18,'start',INK,'700')+txt(24,56,sub,12,'start',MUTED);
}
function e125Steps(kind,F){
  const S=E.F125_STEPS[kind]||{};
  const lines=Object.keys(S).map(k=>(k===F.step?'▶ ':'　')+S[k]);
  return card(24,80,250,150,'教材实验步骤',lines,{tag:'e125-steps',size:11,lh:19});
}
function e125Badge(text,good){
  return `<g data-e125-badge="1"><rect x="290" y="82" width="400" height="30" rx="15"`
    +` fill="${good?'#e8f7ee':'#f1f5fb'}" stroke="${good?'#86cfa5':'#c9dcff'}" stroke-width="1.2"/>`
    +txt(490,102,text,12,'middle',good?'#16794f':PRI,'700')+'</g>';
}
/* 画面内可点的实物：透明命中框 + 文字/图形由调用方给，光标与轮廓只做「这里能点」的提示。 */
function e125Hit(hit,x,y,w,h,body){
  return `<g data-e125-hit="${esc(hit)}" style="cursor:pointer">`
    +`<rect data-e125-hit-pad="1" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"`
    +` fill="transparent" stroke="none"/>`+body+'</g>';
}
function e125Read(lines,title){
  return card(700,80,236,190,title||'本次测量（示意量）',lines,{tag:'e125-live',size:11,lh:19});
}
function e125Bars(title,rows){
  let s=card(700,285,236,190,title,[],{tag:'e125-compare'});
  rows.forEach((r,i)=>{
    const y=330+i*44;
    s+=txt(712,y,r.label,10.5,'start',MUTED);
    s+=`<rect data-e125-bar-track="1" x="712" y="${y+8}" width="180" height="12" rx="6" fill="#e8eef8"/>`;
    s+=`<rect data-e125-bar="${esc(r.key)}" data-e125-bar-width="${f(r.pct,1)}" x="712" y="${y+8}"`
      +` width="${f(180*clamp(r.pct,0,100)/100,1)}" height="12" rx="6" fill="${r.color||PRI}"/>`;
    s+=txt(925,y+18,r.value,10.5,'end',INK,'700');
  });
  return s;
}
/* 画面底部两行分区：课堂提示（y=530）与模型边界（y=546 起，5 行 ×10px）
 * 各自留空，不再像公共 footer() 那样从第 528 行起把 5 行铺到 y=580 压住课堂提示。
 * 锚点 data-e94-demo 保持同名同文字，判据与免责说明都不用改。 */
function e125Footer(s){
  const parts=[];let buf='';
  for(const ch of String(s||'')){
    buf+=ch;
    if('；，、'.indexOf(ch)>=0&&buf.length>=28){parts.push(buf);buf=''}
  }
  if(buf)parts.push(buf);
  const lines=parts.length?parts:[String(s||'')];
  return `<text data-e94-demo="1" x="24" y="546" font-size="9.5" text-anchor="start" fill="#94a3b8">`
    +lines.map((t,i)=>`<tspan data-e94-demo-line="1" x="24" dy="${i?10:0}">${esc(t)}</tspan>`).join('')+'</text>';
}
function e125Tail(F,equation,note){
  let s=statusLines(String(F.statusText||'').replace('（示意量）',''),490,462,54,11);
  if(equation)s+=`<text data-e125-equation="1" x="490" y="510" font-size="16" text-anchor="middle"`
    +` font-weight="700" fill="${PRI}">${esc(equation)}</text>`;
  s+=txt(24,530,note,10,'start',MUTED);
  s+=e125Footer(E.F125_DEMO);
  return s+'</g>';
}
function e125Flow(pts,R){
  return flowDots(pts,Number(R.flowU)||0,R.flowMode||'current',14,'e125-flow-dot');
}
/* 教材图里的机械式电能表：表壳、铝盘、红色标记、计度器与接线。 */
function e125MeterDevice(x,y,angle,on){
  const deg=f(angle*180/Math.PI,2),mx=x+62,my=y+62;
  return `<g data-e125-meter="1" data-e125-meter-angle="${f(angle,3)}">`
    +`<rect x="${x}" y="${y}" width="124" height="124" rx="10" fill="#fbfdff" stroke="${INK}" stroke-width="2.2"/>`
    +`<rect x="${x+16}" y="${y+12}" width="92" height="24" rx="4" fill="#e8eef8" stroke="${MUTED}" stroke-width="1.2"/>`
    +txt(x+62,y+29,'kW·h',11,'middle',INK,'700')
    +`<circle cx="${mx}" cy="${my}" r="36" fill="${on?'#e2e8f0':'#eef2f7'}" stroke="${INK}" stroke-width="2"/>`
    +`<g data-e125-disc="1" transform="rotate(${deg} ${mx} ${my})">`
    +`<circle cx="${mx}" cy="${my}" r="31" fill="#cbd5e1" stroke="#94a3b8" stroke-width="1.4"/>`
    +`<circle data-e125-disc-mark="1" cx="${mx}" cy="${my-24}" r="6" fill="${RED}"/></g>`
    +txt(x+62,y+138,'机械式电能表（铝盘红色标记）',11,'middle',MUTED)+'</g>';
}
/* 教材 18.4 的焦耳定律演示器：透明容器 + 电阻丝 + U 形管液面高度差。 */
function e125Chamber(cx,top,w,h,label,ohm,glow,attr){
  const cw=w,ch=h,left=cx-cw/2,right=cx+cw/2;
  return `<g data-e125-chamber="${esc(attr)}" data-e125-chamber-ohm="${ohm}">`
    +`<rect x="${left}" y="${top}" width="${cw}" height="${ch}" rx="10"`
    +` fill="rgba(219,238,255,.42)" stroke="#7ba7cf" stroke-width="2"/>`
    +`<rect x="${left+5}" y="${top+5}" width="${cw-10}" height="${ch-10}" rx="8"`
    +` fill="rgba(255,255,255,.35)" stroke="#d3e4f5" stroke-width="1"/>`
    +`<path d="M${left+18} ${top+ch*0.62} H${right-18}" stroke="${INK}" stroke-width="2"/>`
    +Array.from({length:7},(_,i)=>`<path d="M${left+22+i*(cw-44)/6} ${top+ch*0.62}`
      +` q6 -8 12 0" fill="none" stroke="${glow>0?'#e07a3f':'#94a3b8'}" stroke-width="3" opacity="${glow>0?f(0.35+0.6*glow,2):0.5}"/>`).join('')
    +`<circle cx="${left+18}" cy="${top+ch*0.62}" r="4" fill="#fff" stroke="${INK}" stroke-width="1.6"/>`
    +`<circle cx="${right-18}" cy="${top+ch*0.62}" r="4" fill="#fff" stroke="${INK}" stroke-width="1.6"/>`
    +txt(cx,top-12,label+'　'+ohm+' Ω',11,'middle',INK,'700')
    +txt(cx,top+ch+18,'密封等量空气',10,'middle',MUTED)+'</g>';
}
/* U 形管：液面高度差由内核帧给（格数），画法只按比例画，不自己算焦耳。 */
function e125UTube(x,top,h,dh,label){
  const w=46,armH=96,base=top+armH,half=Math.min(dh*3.2,34);
  const yL=base-46+half,yR=base-46-half;
  return `<g data-e125-utube="${esc(label)}" data-e125-dh="${f(dh,2)}">`
    +`<path d="M${x} ${top} V${base} H${x+w} V${top}" fill="none" stroke="#8aa8c8" stroke-width="3"/>`
    +`<path d="M${x+3} ${f(yL)} V${base} H${x+w-3} V${f(yR)}" fill="none"`
    +` stroke="#3b82c4" stroke-width="7" stroke-linecap="butt"/>`
    +`<line x1="${x-4}" y1="${f(yL)}" x2="${x+4}" y2="${f(yL)}" stroke="${PRI}" stroke-width="2"/>`
    +`<line x1="${x+w-4}" y1="${f(yR)}" x2="${x+w+4}" y2="${f(yR)}" stroke="${PRI}" stroke-width="2"/>`
    +txt(x+w/2,top-10,'U 形管',10,'middle',MUTED)
    +txt(x+w/2,base+18,label+' Δh '+f(dh,2)+' 格',10.5,'middle',PRI,'700')+'</g>';
}
/* 画面内可点的电路开关（沿用公共开关画法，外面包一层命中锚点）。 */
function e125Switch(x,y,on,hit){
  return e125Hit(hit,x-34,y-30,68,64,
    `<rect x="${x-30}" y="${y-26}" width="60" height="52" rx="8"`
    +` fill="${on?'#e8f7ee':'#f4f6fa'}" stroke="${on?GREEN:'#c9d4e6'}" stroke-width="1.4"/>`
    /* 公共开关画法已经写了「开关 S（闭合／断开）」，不再叠第二行状态字；
     * 操作提示统一放到 y=440，状态栏字从 y=462 起，三处各占一行不互压。 */
    +switchH(x,y-6,on,{above:false}));
}

/* ---------------- ① 电能表铝盘 ---------------- */
function meterDiscRigPaint(F){
  const R=F.rig||{},a=E.F125_APPLIANCE[R.appliance]||E.F125_APPLIANCE.led;
  let s=e125Head('meterDiscCompare',F,'18.2 演示 · 谁的铝盘转得快？（目录卡：18.1 电能 电功）',
    '同一电能表、同一电路，分别接 24 W 节能灯与 500 W 电吹风，比较铝盘转动的快慢')
    +e125Steps('meterDiscCompare',F)
    +e125Badge(a.name+' · '+(R.on?R.rpm.toFixed(1)+' r/min · 通电计时中':'未通电 · 先预测再观察'),!!R.on)
    +e125Read(['用电器：'+a.name,'本次计时：'+R.t.toFixed(1)+' s',
      '铝盘本次转数：'+R.revs.toFixed(2)+' r','本次消耗电能：'+R.energy.toFixed(0)+' J',
      '当前转速：'+(R.on?R.rpm.toFixed(1):'0.0')+' r/min','对照时长：'+R.tEnd+' s（相同时间）'])
    +e125Bars('30 s 对照记录（转数 / r）',[
      {key:'led',label:'24 W 节能灯',pct:R.barLed,value:R.bars.led?R.bars.led.toFixed(2)+' r':'待测',color:GREEN},
      {key:'dryer',label:'500 W 电吹风',pct:R.barDryer,value:R.bars.dryer?R.bars.dryer.toFixed(2)+' r':'待测',color:RED}]);
  /* 导线：电能表 → 用电器 → 底部开关 → 回到电能表 */
  s+=wire([{x:330,y:250},{x:330,y:400},{x:650,y:400},{x:650,y:250}],INK,2.6);
  s+=e125MeterDevice(300,130,R.discAngle,!!R.on);
  /* 两只用电器画成实物，直接点画面切换（不做下拉）。 */
  [['led',540,180,'节能灯','24 W'],['dryer',610,300,'电吹风','500 W']].forEach(v=>{
    const on=R.appliance===v[0],x=v[1],y=v[2];
    s+=e125Hit('appliance:'+v[0],x-46,y-56,92,112,
      `<rect x="${x-42}" y="${y-50}" width="84" height="100" rx="9"`
      +` fill="${on?'#fff5db':'#f4f6fa'}" stroke="${on?AMBER:'#c9d4e6'}" stroke-width="${on?2.6:1.4}"/>`
      +(v[0]==='led'
        ?`<path d="M${x-20} ${y-24} q20 -16 40 0 q-8 20 -20 20 q-12 0 -20 -20 Z" fill="${on?'#ffe9a3':'#e6ebf2'}" stroke="${INK}" stroke-width="1.6"/>`
         +`<rect x="${x-8}" y="${y+2}" width="16" height="24" rx="3" fill="#cbd5e1" stroke="${INK}" stroke-width="1.4"/>`
        :`<rect x="${x-26}" y="${y-24}" width="52" height="34" rx="10" fill="${on?'#ffd9a8':'#e6ebf2'}" stroke="${INK}" stroke-width="1.8"/>`
         +`<rect x="${x-6}" y="${y+10}" width="12" height="26" rx="4" fill="#94a3b8" stroke="${INK}" stroke-width="1.4"/>`
         +`<path d="M${x+22} ${y-12} h14" stroke="${INK}" stroke-width="2"/>`)
      +txt(x,y+42,v[3]+' '+v[4],11,'middle',on?INK:MUTED,'700')
      +(on?txt(x,y-62,'● 已接入',10,'middle',PRI,'700'):''));
  });
  s+=e125Switch(490,400,!!R.on,'switch');
  s+=e125Flow([{x:330,y:250},{x:330,y:400},{x:490,y:400},{x:610,y:400},
    {x:610,y:300},{x:540,y:180},{x:650,y:250}],R);
  s+=txt(490,440,'点画面底部开关通断电 · 点用电器换负载（同一电能表、相同时间）',10.5,'middle',MUTED);
  return s+e125Tail(F,'n = P·t × 1200 r/(kW·h) ÷ 3.6×10⁶ J（示意常数）',
    '课堂提示：相同时间比转数，就是在比消耗电能的快慢；表常数与转数是课堂示意量，市电有危险，不可自行拆接。');
}

/* ---------------- ② 不同电压下的发光情况 ---------------- */
function bulbVoltageRigPaint(F){
  const R=F.rig||{};
  let s=e125Head('bulbVoltageBrightness',F,'18.2 演示 · 比较灯泡在不同电压下的发光情况',
    '同一只标「36 V 25 W」的灯泡，分别接 24 V、36 V、40 V，观察发光情况并读 U、I、P')
    +e125Steps('bulbVoltageBrightness',F)
    +e125Badge(R.U+' V · '+R.word+(R.on?' · 开关闭合':' · 开关断开'),R.U===36&&!!R.on)
    +e125Read(['灯泡电压 U：'+R.U+' V','通过电流 I：'+R.I.toFixed(3)+' A',
      '实际功率 P：'+R.P.toFixed(2)+' W','额定值：36 V / 25 W',
      '发光情况：'+R.word,'实际/额定功率：'+(R.P/25).toFixed(2)+' 倍'])
    +e125Bars('三档电压的实际功率（W）',[
      {key:'24',label:'24 V 发光较暗',pct:R.bar24,value:R.bars['24']?R.bars['24'].toFixed(2)+' W':'待测',color:GREEN},
      {key:'36',label:'36 V 正常发光',pct:R.bar36,value:R.bars['36']?R.bars['36'].toFixed(2)+' W':'待测',color:PRI},
      {key:'40',label:'40 V 发光强烈',pct:R.bar40,value:R.bars['40']?R.bars['40'].toFixed(2)+' W':'待测',color:RED}]);
  s+=wire([{x:330,y:250},{x:330,y:400},{x:650,y:400},{x:650,y:250}],INK,2.6);
  /* 三档电源直接画在画面上，点档位就换电压。 */
  E.F125_LAMP.volts.forEach((U,i)=>{
    const x=350+i*100,y=140,on=R.U===U;
    s+=e125Hit('volt:'+U,x-42,y-42,84,92,
      `<rect x="${x-38}" y="${y-38}" width="76" height="74" rx="8"`
      +` fill="${on?'#e5f0ff':'#f4f6fa'}" stroke="${on?PRI:'#c9d4e6'}" stroke-width="${on?2.6:1.4}"/>`
      +`<line x1="${x-18}" y1="${y}" x2="${x+18}" y2="${y}" stroke="${INK}" stroke-width="4"/>`
      +`<line x1="${x-10}" y1="${y+12}" x2="${x+10}" y2="${y+12}" stroke="${INK}" stroke-width="4"/>`
      +txt(x,y-16,U+' V',14,'middle',on?PRI:INK,'700')
      +txt(x,y+30,on?'● 当前档位':'点这里换接',10,'middle',on?PRI:MUTED));
  });
  s+=txt(450,208,'教材演示：分别接在 24 V、36 V、40 V 的电路中',10.5,'middle',MUTED);
  s+=`<g data-e125-bulb="1" data-e125-bulb-ratio="${f(R.ratio,3)}">`
    +(R.on?`<circle cx="490" cy="290" r="${f(34+24*R.ratio,1)}" fill="rgba(255,214,80,${f(0.10+0.16*R.ratio,2)})"/>`:'')
    +lampH(490,290,!!R.on,'「36 V 25 W」小灯泡',R.ratio)+'</g>';
  s+=e125Switch(390,400,!!R.on,'switch');
  s+=e125Flow([{x:330,y:250},{x:330,y:400},{x:390,y:400},{x:650,y:400},
    {x:650,y:250},{x:450,y:140}],R);
  s+=txt(490,440,'点画面里的电源档位或开关 · 读 U、I、P 记一组（亮度是视觉映射）',10.5,'middle',MUTED);
  /* 不再写「U × 四舍五入后的 I = 未四舍五入的 P」这种对不上的假乘法：
   * 式子只给公式与同一份帧里的 P，U、I 另以近似值标注，三处读数同源。 */
  return s+e125Tail(F,'P = UI = '+F.P.toFixed(2)+' W（示意量；U = '+R.U
    +' V，I ≈ '+F.I.toFixed(3)+' A）',
    '课堂提示：额定功率只有 36 V 下的 25 W；高于额定电压只作短时观察，I–U 关系与亮度均为课堂示意模型。');
}

/* ---------------- ③ 电阻对发热（甲图） ---------------- */
function jouleHeatRRigPaint(F){
  const R=F.rig||{},glow=R.on&&R.t>0?clamp(R.t/R.tEnd,0,1):0;
  let s=e125Head('jouleHeatR',F,'18.4 演示 · 两个容器升温一样快吗？（甲图：5 Ω 与 10 Ω 串联）',
    '两个透明容器密封等量空气，U 形管液面高度差反映温度变化；I、t 相同，只换电阻')
    +e125Steps('jouleHeatR',F)
    +e125Badge('I = '+R.I.toFixed(2)+' A · t = '+R.t.toFixed(1)+' / '+R.tEnd+' s · '
      +(R.on?'通电加热中':'开关断开'),!!R.on)
    +e125Read(['串联电流 I：'+R.I.toFixed(2)+' A','通电时间 t：'+R.t.toFixed(1)+' s',
      'A（5 Ω）Δh：'+R.hA.toFixed(2)+' 格','B（10 Ω）Δh：'+R.hB.toFixed(2)+' 格',
      'QA / QB：'+R.QA.toFixed(0)+' / '+R.QB.toFixed(0)+' J',
      'A / B 温升：'+(R.tempA-R.initial).toFixed(1)+' / '+(R.tempB-R.initial).toFixed(1)+' ℃（示意）'])
    +e125Bars('本组液面高度差 Δh（格）',[
      {key:'a',label:'A · 5 Ω',pct:R.barA,value:R.bars.a?R.bars.a.toFixed(2)+' 格':'0.00 格',color:GREEN},
      {key:'b',label:'B · 10 Ω',pct:R.barB,value:R.bars.b?R.bars.b.toFixed(2)+' 格':'0.00 格',color:RED}]);
  s+=wire([{x:320,y:250},{x:320,y:400},{x:660,y:400},{x:660,y:250}],INK,2.6);
  s+=e125Chamber(390,150,140,150,'A 容器',5,glow,'A');
  s+=e125Chamber(590,150,140,150,'B 容器',10,glow,'B');
  s+=e125UTube(300,270,96,R.hA,'A');
  s+=e125UTube(636,270,96,R.hB,'B');
  s+=e125Switch(490,400,!!R.on,'switch');
  /* 两只电流表档位直接画在画面上，点它换电流（参考作品的「串联电流」按钮体验）。 */
  E.F125_HEAT.currents.forEach((I,i)=>{
    const x=420+i*140,y=340,on=R.I===I;
    s+=e125Hit('current:'+I,x-48,y-22,96,44,
      `<rect x="${x-44}" y="${y-20}" width="88" height="38" rx="7"`
      +` fill="${on?'#e5f0ff':'#f4f6fa'}" stroke="${on?PRI:'#c9d4e6'}" stroke-width="${on?2.2:1.2}"/>`
      +txt(x,y+4,I.toFixed(2)+' A',12,'middle',on?PRI:MUTED,'700'));
  });
  s+=e125Flow([{x:320,y:250},{x:320,y:400},{x:490,y:400},{x:660,y:400},
    {x:660,y:250},{x:590,y:250},{x:390,y:250}],R);
  s+=txt(490,440,'点两容器间的开关通断电 · 点电流档换一组（换组恢复相同初温）',10.5,'middle',MUTED);
  return s+e125Tail(F,'Q = I²Rt，I、t 相同 ⇒ QB / QA = 10 / 5 = 2',
    '课堂提示：Δh 越大说明产热越多（转换法）；Δh 与焦耳的换算、温升与热空气运动全是课堂示意量，教材不给实测数据。');
}

/* ---------------- ④ 电流对发热（乙图） ---------------- */
function jouleHeatIRigPaint(F){
  const R=F.rig||{},glow=R.on&&R.t>0?clamp(R.t/R.tEnd,0,1):0;
  let s=e125Head('jouleHeatI',F,'18.4 演示 · 电流不同，热量相同吗？（乙图：外并 5 Ω 分流）',
    '两容器内都是 5 Ω；右容器外并联一只 5 Ω 电阻分流，使 I₁ = 2 I₂，一次通电即成对照')
    +e125Steps('jouleHeatI',F)
    +e125Badge('干路 I = '+R.I.toFixed(2)+' A · I₁ : I₂ = 2 : 1 · '
      +(R.on?'通电加热中':'开关断开'),!!R.on)
    +e125Read(['干路电流 I：'+R.I.toFixed(2)+' A','左容器 I₁：'+R.I1.toFixed(2)+' A',
      '右容器 I₂：'+R.I2.toFixed(2)+' A','通电时间 t：'+R.t.toFixed(1)+' s',
      'Q₁ / Q₂：'+R.Q1.toFixed(0)+' / '+R.Q2.toFixed(0)+' J',
      'Δh₁ / Δh₂：'+R.h1.toFixed(2)+' / '+R.h2.toFixed(2)+' 格'])
    +e125Bars('两组干路电流的 Q₁（J）',[
      {key:'low',label:'0.30 A 组',pct:R.barLow,value:R.bars.low?R.bars.low.toFixed(0)+' J':'待测',color:GREEN},
      {key:'high',label:'0.60 A 组',pct:R.barHigh,value:R.bars.high?R.bars.high.toFixed(0)+' J':'待测',color:RED}]);
  s+=wire([{x:320,y:250},{x:320,y:400},{x:660,y:400},{x:660,y:250}],INK,2.6);
  s+=e125Chamber(390,150,140,150,'左容器',5,glow,'L');
  s+=e125Chamber(590,150,140,150,'右容器',5,glow,'R');
  s+=e125UTube(300,270,96,R.h1,'左');
  s+=e125UTube(636,270,96,R.h2,'右');
  /* 教材乙图的关键：容器外并联的分流电阻，画在右容器右下，不冒充容器内的电阻丝。 */
  s+=`<g data-e125-shunt="1">`
    +`<path d="M${600} ${320} h56 v34 h-56" fill="none" stroke="${AMBER}" stroke-width="2.2"/>`
    +`<rect x="608" y="338" width="40" height="16" rx="4" fill="#fff1d6" stroke="${AMBER}" stroke-width="1.8"/>`
    +txt(628,368,'外并 5 Ω 分流',10,'middle',MUTED)+'</g>';
  s+=e125Switch(370,400,!!R.on,'switch');
  E.F125_HEAT.currents.forEach((I,i)=>{
    const x=470+i*130,y=400,on=R.I===I;
    s+=e125Hit('current:'+I,x-46,y-22,92,44,
      `<rect x="${x-42}" y="${y-20}" width="84" height="38" rx="7"`
      +` fill="${on?'#e5f0ff':'#f4f6fa'}" stroke="${on?PRI:'#c9d4e6'}" stroke-width="${on?2.2:1.2}"/>`
      +txt(x,y+4,I.toFixed(2)+' A',12,'middle',on?PRI:MUTED,'700'));
  });
  s+=e125Flow([{x:320,y:250},{x:320,y:400},{x:370,y:400},{x:660,y:400},
    {x:660,y:250},{x:590,y:250},{x:390,y:250}],R);
  s+=txt(490,440,'点容器左侧的开关通断电 · 换干路电流再跑一组，第二次恢复相同初温',10.5,'middle',MUTED);
  return s+e125Tail(F,'Q₁ : Q₂ = I₁² : I₂² = 4 : 1（电流 2 倍 ⇒ 热量 4 倍）',
    '课堂提示：乙图一次通电就同时比较两种电流；Q 与 Δh 的换算、辉光与热空气运动只是趋势呈现，不是实测数据。');
}

/* ===================== 一行注册：四条课本演示 ===================== */
const E125_RIGS=Object.freeze({
  meterDiscCompare:{name:'比较电能表铝盘转动快慢（18.2 演示，目录卡挂 18.1）',
    gear:['机械式电能表','24 W 节能灯','500 W 电吹风','开关','导线'],paint:meterDiscRigPaint},
  bulbVoltageBrightness:{name:'比较灯泡在不同电压下的发光情况（18.2 演示）',
    gear:['标「36 V 25 W」的小灯泡','24 V／36 V／40 V 电源','电压表','电流表','开关','导线'],
    paint:bulbVoltageRigPaint},
  jouleHeatR:{name:'探究电热与电阻的关系（18.4 甲图：5 Ω 与 10 Ω 串联）',
    gear:['焦耳定律演示器（两个透明容器、两根 U 形管）','5 Ω 与 10 Ω 电阻丝','学生电源','滑动变阻器','电流表','开关'],
    paint:jouleHeatRRigPaint},
  jouleHeatI:{name:'探究电热与电流的关系（18.4 乙图：外并 5 Ω 分流）',
    gear:['焦耳定律演示器','两个 5 Ω 电阻丝','容器外 5 Ω 分流电阻','学生电源','滑动变阻器','电流表','开关'],
    paint:jouleHeatIRigPaint}
});
const E125_API=Object.freeze({E125_RIGS,meterDiscRigPaint,bulbVoltageRigPaint,
  jouleHeatRRigPaint,jouleHeatIRigPaint,e125Head,e125Hit,e125UTube,e125Chamber,e125MeterDevice});
