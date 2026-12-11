/* =========================================================
 * CircuitElements — 九全第十五章五条课本演示的器材化画法（V 层）
 * ---------------------------------------------------------
 * 只画，不算：所有物理量与器材状态都来自 circuit-engine.js 的 *Frame() 一帧一份。
 * 实验台页与自由搭建页共用同一份器材画法（battery/switch/lamp/led/ammeter 等）。
 * 每套装置带 data-e94-* 锚点，专项判据用 getBBox()/getBoundingClientRect() 量真值，不靠目视。
 * 数值、角度、小点密度都是课堂示意（见 F94_DEMO），不冒充教材实测数据。
 * ========================================================= */
(function(global){
'use strict';
const E=(typeof global!=='undefined'&&global.CircuitEngine)||(typeof require==='function'?require('./circuit-engine.js'):null);
if(!E)throw new Error('circuit-elements.js 需要 circuit-engine.js');
const f=(v,n)=>{const x=Number(v);return Number.isFinite(x)?Number(x.toFixed(n===undefined?2:n)):0};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const INK='#17233d',SOFT='#eef3fb',PRI='#2563eb',RED='#dc2626',GREEN='#16a34a',AMBER='#f59e0b',MUTED='#61708f';
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

/* ---------- 共用器材画法：新增实验只补一行注册，不复制器材 ---------- */
function wire(pts,color,width){
  return `<polyline points="${pts.map(p=>f(p.x)+','+f(p.y)).join(' ')}" fill="none" stroke="${color||INK}" stroke-width="${width||2.6}" stroke-linejoin="round" stroke-linecap="round"/>`;
}
function txt(x,y,s,size,anchor,fill,weight){
  return `<text x="${f(x)}" y="${f(y)}" font-size="${size||13}" text-anchor="${anchor||'middle'}" fill="${fill||INK}"${weight?' font-weight="'+weight+'"':''}>${esc(s)}</text>`;
}
/* 卡片：标题 + 若干行，行宽由 w 决定，中文按字数折行，不拆小数 */
function wrap(s,max){
  const out=[];let line='';
  for(const ch of String(s||'')){
    if((line+ch).length>max){out.push(line);line=ch}else line+=ch;
  }
  if(line)out.push(line);return out;
}
function card(x,y,w,h,title,lines,opt){
  const o=opt||{},bg=o.bg||'#fff',bd=o.bd||'#c9dcff';
  let s=`<rect data-e94-card="${esc(o.tag||title)}" x="${x}" y="${y}" width="${w}" height="${h}" rx="9" fill="${bg}" stroke="${bd}" stroke-width="1.4"/>`;
  s+=`<text x="${x+11}" y="${y+20}" font-size="13" font-weight="700" fill="${o.titleColor||'#1d4ed8'}">${esc(title)}</text>`;
  let yy=y+40;
  /* 第九十五节记录表行数多：可选 size/lh 让文字留在卡片内，旧调用不传时行为不变。 */
  const csize=o.size||12,clh=o.lh||17;
  (lines||[]).forEach(ln=>{
    wrap(ln,Math.floor((w-20)/(csize*1.03))).forEach(w2=>{s+=txt(x+11,yy,w2,csize,'start',o.color||'#334155');yy+=clh});
  });
  return s;
}
/* 沿折线按累计长度插值的小点：u 是相位，n 是点个数；reverse 让自由电子反着走 */
function dotsAlong(pts,u,n,color,r,attr,reverse){
  const P=reverse?pts.slice().reverse():pts;
  const seg=[],all=[];
  for(let i=0;i<P.length-1;i++){
    const L=Math.hypot(P[i+1].x-P[i].x,P[i+1].y-P[i].y);seg.push(L);all.push(L);
  }
  const total=seg.reduce((a,b)=>a+b,0)||1;
  let s='';
  for(let k=0;k<n;k++){
    let d=((clamp(u,0,1)+k/n)%1)*total,idx=0;
    while(idx<seg.length&&d>seg[idx]){d-=seg[idx];idx++}
    if(idx>=seg.length)idx=seg.length-1;
    const t=seg[idx]?d/seg[idx]:0,a=P[idx],b=P[idx+1];
    const x=a.x+(b.x-a.x)*t,y=a.y+(b.y-a.y)*t;
    s+=`<circle data-${attr||'e94-dot'}="1" cx="${f(x)}" cy="${f(y)}" r="${r||4.5}" fill="${color}" opacity=".9"/>`;
  }
  return s;
}
function batteryV(x,y,label){
  return `<g data-e94-battery="1">
    <line x1="${x}" y1="${y-30}" x2="${x}" y2="${y-16}" stroke="${INK}" stroke-width="2.6"/>
    <line x1="${x}" y1="${y+16}" x2="${x}" y2="${y+30}" stroke="${INK}" stroke-width="2.6"/>
    <line x1="${x-16}" y1="${y-16}" x2="${x+16}" y2="${y-16}" stroke="${INK}" stroke-width="4"/>
    <line x1="${x-9}" y1="${y+16}" x2="${x+9}" y2="${y+16}" stroke="${INK}" stroke-width="4"/>
    ${txt(x+30,y-12,'+',13,'middle',RED,'700')}${txt(x+30,y+22,'−',13,'middle',INK)}
    ${txt(x,y+50,label||'两节干电池',11,'middle',MUTED)}</g>`;
}
function switchH(x,y,closed,opt){
  return `<g data-e94-switch="1" data-e94-switch-state="${closed?'closed':'open'}">
    <line x1="${x-26}" y1="${y}" x2="${x-14}" y2="${y}" stroke="${INK}" stroke-width="2.6"/>
    <line x1="${x+14}" y1="${y}" x2="${x+26}" y2="${y}" stroke="${INK}" stroke-width="2.6"/>
    <circle cx="${x-14}" cy="${y}" r="3.4" fill="#fff" stroke="${INK}" stroke-width="2"/>
    <circle cx="${x+14}" cy="${y}" r="3.4" fill="#fff" stroke="${INK}" stroke-width="2"/>
    ${closed?`<line x1="${x-14}" y1="${y}" x2="${x+14}" y2="${y}" stroke="${PRI}" stroke-width="3"/>`
      :`<line x1="${x-14}" y1="${y}" x2="${x+10}" y2="${y-14}" stroke="${PRI}" stroke-width="3"/>`}
    ${txt(x,(opt&&opt.above)?y-16:y+26,closed?'开关 S（闭合）':'开关 S（断开）',11,'middle',MUTED)}</g>`;
}
function lampH(x,y,on,label,ratio){
  /* ratio 由内核按灯泡实际功率算出：画法只读帧里的比例，不自己另算一套亮度。 */
  const lum=ratio===undefined?1:Math.max(0,Math.min(1,Number(ratio)||0));
  const alpha=on?(0.35+0.53*lum).toFixed(2):0;
  const fill=on?`rgba(255,214,80,${alpha})`:'#f2f5fa';
  return `<g data-e94-lamp="1" data-e94-lamp-lit="${on?'1':'0'}" data-e94-lamp-ratio="${lum.toFixed(3)}">`
    +`${on?`<circle cx="${x}" cy="${y}" r="${(21+9*lum).toFixed(1)}" fill="rgba(255,214,80,${(0.10*lum).toFixed(2)})"/>`:''}`
    +`    <line x1="${x-42}" y1="${y}" x2="${x-21}" y2="${y}" stroke="${INK}" stroke-width="2.6"/>
    <line x1="${x+21}" y1="${y}" x2="${x+42}" y2="${y}" stroke="${INK}" stroke-width="2.6"/>
    <circle cx="${x}" cy="${y}" r="21" fill="${fill}" stroke="${INK}" stroke-width="2"/>
    <path d="M${x-12} ${y-12} L${x+12} ${y+12} M${x+12} ${y-12} L${x-12} ${y+12}" stroke="${on?'#d97706':'#9aa7bf'}" stroke-width="2.3"/>
    ${txt(x,y+40,label||'小灯泡',11,'middle',MUTED)}</g>`;
}
/* LED：三角形 + 竖线，长脚（正极）在左边＝正接，在右边＝反接 */
function ledH(x,y,dir,on){
  const forward=dir==='forward';
  const longX=forward?x-34:x+34,shortX=forward?x+34:x-34;
  const fill=on?'rgba(34,160,107,.9)':'#f2f5fa';
  const tri=forward?`M${x-16} ${y-14} L${x-16} ${y+14} L${x+10} ${y} Z`
    :`M${x+16} ${y-14} L${x+16} ${y+14} L${x-10} ${y} Z`;
  const barX=forward?x+10:x-10;
  return `<g data-e94-led="1" data-e94-led-dir="${dir}" data-e94-led-on="${on?'1':'0'}">
    ${on?`<circle cx="${x}" cy="${y}" r="30" fill="rgba(34,197,94,.16)"/>`:''}
    <path d="${tri}" fill="${fill}" stroke="${INK}" stroke-width="2"/>
    <line x1="${barX}" y1="${y-14}" x2="${barX}" y2="${y+14}" stroke="${INK}" stroke-width="2.6"/>
    <line x1="${x-42}" y1="${y}" x2="${x-16}" y2="${y}" stroke="${INK}" stroke-width="2.2"/>
    <line x1="${x+16}" y1="${y}" x2="${x+42}" y2="${y}" stroke="${INK}" stroke-width="2.2"/>
    <line data-e94-led-long="1" x1="${longX}" y1="${y}" x2="${longX}" y2="${y+22}" stroke="${RED}" stroke-width="2"/>
    <line data-e94-led-short="1" x1="${shortX}" y1="${y}" x2="${shortX}" y2="${y+14}" stroke="${INK}" stroke-width="2"/>
    ${txt(longX,y+38,'长脚 +',10,'middle',RED)}${txt(shortX,y+32,'短脚 −',10,'middle',MUTED)}
    ${txt(x,y-26,on?'LED 发光（导通）':'LED 不发光（截止）',11,'middle',on?GREEN:MUTED)}</g>`;
}
/* 电流表：表盘 + 指针，指针角度按 0~0.6A 线性映射（示意），不改课本读数 */
function ammeterH(x,y,I,label){
  const ang=clamp(Number(I||0)/0.6,-1,1)*60;
  return `<g data-e94-ammeter="1" data-e94-ammeter-reading="${f(I,3)}">
    <circle cx="${x}" cy="${y}" r="22" fill="#fff" stroke="${INK}" stroke-width="2.2"/>
    <path d="M${x-14} ${y+8} A18 18 0 0 1 ${x+14} ${y+8}" fill="none" stroke="${MUTED}" stroke-width="1.2"/>
    <line data-e94-am-needle="1" x1="${x}" y1="${y+8}" x2="${x}" y2="${y-13}"
      stroke="${RED}" stroke-width="2" transform="rotate(${f(ang,1)} ${x} ${y+8})"/>
    ${txt(x,y+5,'A',13,'middle',INK,'700')}
    ${txt(x,y-30,label||'电流表',11,'middle',MUTED)}</g>`;
}
function electroscope(x,ballY,foilY,baseY,angle,leafLen,name,charged,tag){
  const L=Math.max(2,Number(leafLen)||0),a=Number(angle)||0;
  return `<g data-e94-scope="${tag}" data-e94-scope-angle="${f(a,1)}">
    <circle cx="${x}" cy="${ballY}" r="17" fill="${charged?'#fde68a':'#e2e8f0'}" stroke="${INK}" stroke-width="2"/>
    <line x1="${x}" y1="${ballY+17}" x2="${x}" y2="${foilY}" stroke="${INK}" stroke-width="3"/>
    <rect x="${x-34}" y="${foilY-6}" width="68" height="10" rx="3" fill="${SOFT}" stroke="${INK}" stroke-width="1.6"/>
    <g data-e94-foil="${tag}" transform="translate(${x} ${foilY})">
      <line data-e94-leaf="1" x1="0" y1="0" x2="${f(-L*Math.sin(a*Math.PI/180))}" y2="${f(L*Math.cos(a*Math.PI/180))}" stroke="${AMBER}" stroke-width="3"/>
      <line data-e94-leaf="1" x1="0" y1="0" x2="${f(L*Math.sin(a*Math.PI/180))}" y2="${f(L*Math.cos(a*Math.PI/180))}" stroke="${AMBER}" stroke-width="3"/>
    </g>
    <line x1="${x-48}" y1="${baseY}" x2="${x+48}" y2="${baseY}" stroke="${INK}" stroke-width="3"/>
    <line x1="${x}" y1="${baseY}" x2="${x}" y2="${baseY-26}" stroke="${INK}" stroke-width="3"/>
    ${txt(x,baseY+22,'验电器 '+name,12,'middle',INK,'700')}</g>`;
}
function rod(x1,x2,y,kind,label){
  const metal=kind==='metal';
  return `<g data-e94-rod="1" data-e94-rod-kind="${metal?'金属棒':'橡胶棒'}">
    <rect x="${x1}" y="${y-8}" width="${x2-x1}" height="16" rx="7" fill="${metal?'#cbd5e1':'#78350f'}" stroke="${INK}" stroke-width="2"/>
    <rect x="${x1-34}" y="${y-14}" width="30" height="28" rx="6" fill="#f1f5f9" stroke="${MUTED}" stroke-width="1.6"/>
    ${txt((x1+x2)/2,y+28,label||(metal?'带绝缘柄的金属棒':'带绝缘柄的橡胶棒'),11,'middle',MUTED)}</g>`;
}
function arrow(x1,y1,x2,y2,color,label){
  const dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L;
  const bx=x2-ux*11,by=y2-uy*11,px=-uy*6,py=ux*6;
  return `<g data-e94-arrow="1"><line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="${color}" stroke-width="2.6"/>
    <path d="M${f(x2)} ${f(y2)} L${f(bx+px)} ${f(by+py)} L${f(bx-px)} ${f(by-py)} Z" fill="${color}"/>
    ${label?txt((x1+x2)/2,(y1+y2)/2-10,label,12,'middle',color,'700'):''}</g>`;
}
function statusLines(s,x,y,max,size){
  /* 按中文标点断行，不把 IA = IB = IC 拆出「= IC」这种孤尾巴，也不拆小数。 */
  const lim=max||50,parts=[];let buf='';
  for(const ch of String(s||'')){
    buf+=ch;
    if('。；，、'.indexOf(ch)>=0){parts.push(buf);buf=''}
  }
  if(buf)parts.push(buf);
  const lines=[];let cur='';
  parts.forEach(t=>{if((cur+t).length>lim&&cur){lines.push(cur);cur=t}else cur+=t});
  if(cur)lines.push(cur);
  return lines.slice(0,2).map((ln,i)=>txt(x,y+i*18,ln,size||11,'middle',MUTED)).join('');
}
function footer(s){
  /* 免责说明变长后按中文标点折行，不把一整句拉出 960×600 画框。 */
  const parts=[];let buf='';
  for(const ch of String(s||'')){
    buf+=ch;
    if('；，、'.indexOf(ch)>=0&&buf.length>=28){parts.push(buf);buf=''}
  }
  if(buf)parts.push(buf);
  const lines=parts.length?parts:[String(s||'')];
  return `<text data-e94-demo="1" x="24" y="${580-(lines.length-1)*13}" font-size="10.5" text-anchor="start" fill="#94a3b8">`
    +lines.map((t,i)=>`<tspan data-e94-demo-line="1" x="24" dy="${i?13:0}">${esc(t)}</tspan>`).join('')+`</text>`;
}
function flowDots(pts,u,mode,n,attr){
  if(!mode||mode==='none'||u<=0)return '';
  const electron=mode==='electron';
  return dotsAlong(pts,u,n||14,electron?'#2563eb':AMBER,4.6,attr||'e94-flow-dot',electron);
}

/* ===================== 1. 摩擦起电与电荷间相互作用（15.1 图 15.1-1） ===================== */
function chargeInteractionRigPaint(F){
  const R=F.rig||{},V=E.CHARGE_VIEW,G=V.geom,rods=V.rods;
  const theta=Number(R.theta)||0,gap=Number(R.gap)||G.gapFar;
  const handX=G.pivotX-gap,hy=G.handY;
  const u=F.motion?F.motion.phase:1;
  let s=`<g data-e94-rig="chargeInteraction" data-e94-step="${esc(F.step)}" data-e94-effect="${esc(R.effect||'')}">`;
  s+=`<rect x="0" y="0" width="960" height="600" fill="#fff"/>`;
  s+=`<text x="24" y="34" font-size="18" font-weight="700" fill="${INK}">15.1 演示 · 电荷间的相互作用（图 15.1-1）</text>`;
  s+=txt(24,56,'用丝绸摩擦两根玻璃棒 / 用毛皮摩擦橡胶棒，手持一根靠近另一根被吊起的棒',12,'start',MUTED);
  /* 支架与横梁 */
  /* 支架立柱放在吊棒右侧，不横在手持棒与吊棒之间（教材图 15.1-1 的铁架台）。 */
  s+=`<line x1="${G.pivotX-140}" y1="${G.threadTop}" x2="${G.pivotX+140}" y2="${G.threadTop}" stroke="${INK}" stroke-width="5"/>`;
  s+=`<line x1="${G.pivotX+140}" y1="${G.threadTop}" x2="${G.pivotX+140}" y2="470" stroke="${INK}" stroke-width="5"/>`;
  s+=`<line x1="${G.pivotX+110}" y1="470" x2="${G.pivotX+170}" y2="470" stroke="${INK}" stroke-width="5"/>`;
  /* 悬吊棒：整组绕支点旋转，角度来自内核一帧一份 rig */
  const hung=rods[R.hungRod]||rods.glass;
  s+=`<g data-e94-hung="1" transform="translate(${G.pivotX} ${G.pivotY}) rotate(${f(theta,1)})">
    <line x1="0" y1="0" x2="0" y2="${G.hangLen}" stroke="${INK}" stroke-width="2"/>
    <rect data-e94-hung-rod="1" x="${-G.rodLen/2}" y="${G.hangLen-11}" width="${G.rodLen}" height="22" rx="10"
      fill="${R.hungRod==='glass'?'#bae6fd':'#78350f'}" stroke="${INK}" stroke-width="2"/>
    ${txt(0,G.hangLen+54,'吊起：'+hung.name,11,'middle',MUTED)}
    ${txt(0,G.hangLen-42,hung.charge,12,'middle',R.hungSign>0?RED:PRI,'700')}
  </g>`;
  /* 手持棒（在左侧，gap 由内核给） */
  const hand=rods[R.handRod]||rods.glass;
  const rubDx=F.step==='rub'?Math.sin(u*Math.PI*4)*18:0;
  s+=`<g data-e94-hand="1" transform="translate(${f(rubDx)} 0)">
    <rect data-e94-hand-rod="1" x="${handX-G.rodLen/2}" y="${hy-11}" width="${G.rodLen}" height="22" rx="10"
      fill="${R.handRod==='glass'?'#bae6fd':'#78350f'}" stroke="${INK}" stroke-width="2"/>
    ${txt(handX,hy+34,'手持：'+hand.name,11,'middle',MUTED)}
    ${txt(handX,hy-20,hand.charge,12,'middle',R.handSign>0?RED:PRI,'700')}
  </g>`;
  /* 摩擦步骤：布 + 电子转移小点（方向由内核 electronFrom 给） */
  if(R.showRub){
    const from=R.electronFrom==='rod'?{x:G.rubX,y:G.rubY}:{x:G.rubX,y:G.clothY};
    const to=R.electronFrom==='rod'?{x:G.rubX,y:G.clothY}:{x:G.rubX,y:G.rubY};
    s+=`<rect data-e94-cloth="1" x="${G.rubX-110}" y="${G.clothY-16}" width="220" height="32" rx="8" fill="#e2e8f0" stroke="${INK}" stroke-width="2"/>`;
    s+=txt(G.rubX,G.clothY+5,hand.cloth,13,'middle',INK,'700');
    s+=`<rect x="${G.rubX-G.rodLen/2+140}" y="${G.rubY-11}" width="${G.rodLen}" height="22" rx="10" fill="${hand.sign>0?'#bae6fd':'#78350f'}" stroke="${INK}" stroke-width="2"/>`;
    s+=txt(G.rubX+140,G.rubY-20,hand.name,11,'middle',MUTED);
    const pts=[from,{x:(from.x+to.x)/2,y:(from.y+to.y)/2},to];
    s+=dotsAlong(pts,F.motion?F.motion.phase:1,6,PRI,5,'e94-electron');
    s+=txt(G.rubX,G.clothY+52,hand.electron+'（摩擦起电不是创造电荷）',12,'middle',PRI,'700');
    s+=card(600,320,330,116,'① 演示原文',['用摩擦的方法使物体带电叫摩擦起电。','摩擦起电的实质是电子的转移，不是创造了电荷。'],{tag:'rub'});
  }
  /* 靠近步骤：作用力箭头与判断（不写结论以外的假数据） */
  if(R.showApproach){
    const repel=R.same;
    const x1=G.pivotX-G.rodLen/2-theta*2,x2=handX+G.rodLen/2;
    if(repel){
      s+=arrow(x1+30,hy-40,x1+92,hy-40,RED,'互相排斥');
      s+=arrow(x2-20,hy-70,x2-80,hy-70,RED,'');
    }else{
      s+=arrow(x1-10,hy-40,x1-84,hy-40,GREEN,'互相吸引');
      s+=arrow(x2+20,hy-70,x2+90,hy-70,GREEN,'');
    }
    s+=`<text data-e94-effect-text="1" x="480" y="520" font-size="17" font-weight="700" text-anchor="middle" fill="${repel?RED:GREEN}">${repel?'同种电荷互相排斥':'异种电荷互相吸引'}</text>`;
    s+=txt(480,544,hand.short+'（'+hand.charge+'） 与 '+hung.short+'（'+hung.charge+'）',12,'middle',MUTED);
  }
  if(R.showJudge){
    s+=card(600,300,330,150,'③ 归纳两种电荷',[
      '自然界只有两种电荷：','丝绸摩擦过的玻璃棒带正电荷；','毛皮摩擦过的橡胶棒带负电荷。',
      '同种电荷互相排斥，异种电荷互相吸引。'],{tag:'judge'});
  }
  s+=card(24,90,250,150,'器材（教材）',[
    '玻璃棒两根、丝绸、毛皮、橡胶棒、','细线、铁架台。',
    '手持：'+hand.short+'；吊起：'+hung.short,'现象：'+(R.effect||'—')],{tag:'gear'});
  s+=footer(E.F94_DEMO);
  return s+'</g>';
}

/* ===================== 2. 电荷在金属棒中的定向移动（15.1） ===================== */
function chargeInMetalRigPaint(F){
  const R=F.rig||{},V=E.METAL_VIEW,G=V.geom;
  let s=`<g data-e94-rig="chargeInMetal" data-e94-step="${esc(F.step)}" data-e94-rod-kind="${esc(R.conductor?'金属棒':'橡胶棒')}">`;
  s+=`<rect x="0" y="0" width="960" height="600" fill="#fff"/>`;
  s+=`<text x="24" y="34" font-size="18" font-weight="700" fill="${INK}">15.1 演示 · 电荷在金属棒中的定向移动</text>`;
  s+=txt(24,56,'使验电器 A 带电、B 不带电，用带绝缘柄的橡胶棒／金属棒连接 A、B',12,'start',MUTED);
  /* 连接棒：先画棒，再画金属球，棒两端贴球 */
  if(R.connected){
    s+=rod(G.ax+18,G.bx-18,G.rodY,R.conductor?'metal':'rubber');
  }else{
    s+=`<g data-e94-rod="1" data-e94-rod-kind="none">${txt(480,G.rodY-26,'尚未连接：用带绝缘柄的棒把 A、B 连起来',12,'middle',MUTED)}</g>`;
  }
  const aA=Number(R.angleA)||0,aB=Number(R.angleB)||0;
  s+=electroscope(G.ax,G.ballY,G.foilY,G.baseY,aA,R.leafA,'A',(Number(R.qA)||0)>0,'a');
  s+=electroscope(G.bx,G.ballY,G.foilY,G.baseY,aB,R.leafB,'B',(Number(R.qB)||0)>0,'b');
  /* 电子沿棒定向移动；电流方向与电子相反（教材规定） */
  const eu=F.motion?F.motion.phase:1;
  if(R.moved){
    const pts=[{x:G.electronFrom,y:G.rodY},{x:G.electronTo,y:G.rodY}];
    s+=dotsAlong(pts,eu,7,PRI,5,'e94-electron');
    s+=arrow(G.bx-60,G.rodY-26,G.ax+60,G.rodY-26,GREEN,'自由电子：A → B');
    s+=arrow(G.ax+60,G.handleY-42,G.bx-60,G.handleY-42,AMBER,'电流方向：B → A');
  }else if(R.connected){
    s+=txt((G.ax+G.bx)/2,G.rodY-30,'电荷在橡胶棒中不能定向移动（绝缘体）',13,'middle',RED,'700');
  }
  s+=card(24,90,220,150,'教材装置',[
    '两个相同的验电器 A、B，','带绝缘柄的橡胶棒、金属棒。',
    'A 先带电（带负电），B 不带电。','用棒连接 A、B 后看金属箔张角。'],{tag:'gear'});
  s+=card(720,90,216,150,'这一帧（示意量）',[
    'A 张角 '+f(aA,1)+'° · 电荷 '+f(R.qA,1),
    'B 张角 '+f(aB,1)+'° · 电荷 '+f(R.qB,1),
    R.moved?'一部分电荷从 A 移到 B':'没有发生定向移动',
    '电流方向：'+(R.moved?'B → A':'没有电流')],{tag:'state'});
  if(R.showJudge){
    s+=card(340,470,300,86,'③ 归纳',[
      '金属能导电：金属中有大量自由电子，','电荷可以定向移动；橡胶棒是绝缘体。'],{tag:'judge'});
  }
  s+=footer(E.F94_DEMO);
  return s+'</g>';
}

/* ===================== 3. LED 判断电流方向 / 小灯泡会熄灭吗（15.2） ===================== */
function ledDirectionRigPaint(F){
  const R=F.rig||{},V=E.LED_VIEW,g=E.LED_VIEW.geom;
  const pts=[{x:g.leftX,y:g.topY},{x:g.ledX-42,y:g.topY},{x:g.ledX+42,y:g.topY},
    {x:g.rightX,y:g.topY},{x:g.rightX,y:g.botY},{x:g.lampX+42,y:g.botY},
    {x:g.lampX-42,y:g.botY},{x:g.swX+26,y:g.botY},{x:g.swX-26,y:g.botY},
    {x:g.leftX,y:g.botY},{x:g.leftX,y:g.topY}];
  let s=`<g data-e94-rig="ledDirection" data-e94-step="${esc(F.step)}" data-e94-led-dir="${esc(R.ledDir)}">`;
  s+=`<rect x="0" y="0" width="960" height="600" fill="#fff"/>`;
  s+=`<text x="24" y="34" font-size="18" font-weight="700" fill="${INK}">15.2 想想做做 · 利用发光二极管判断电流的方向</text>`;
  s+=txt(24,56,'小灯泡、LED、两节干电池、开关组成电路；再用一根导线接在小灯泡两端',12,'start',MUTED);
  s+=wire(pts,INK,2.6);
  s+=batteryV(g.batX,g.batY,'两节干电池 3 V');
  s+=switchH(g.swX,g.swY,!!R.closed);
  s+=ledH(g.ledX,g.ledY,R.ledDir,!!R.ledOn);
  s+=lampH(g.lampX,g.lampY,!!R.lit,'小灯泡');
  /* 短接导线：接在小灯泡两端，位置由灯泡几何推出，电流小点改走它 */
  if(R.shunt==='lamp'){
    const x1=g.lampX-42,x2=g.lampX+42,y=g.botY,sy=g.shuntY;
    const shuntPts=[{x:x1,y},{x:x1,y:sy},{x:x2,y:sy},{x:x2,y}];
    s+=`<polyline data-e94-shunt="1" points="${shuntPts.map(p=>f(p.x)+','+f(p.y)).join(' ')}" fill="none" stroke="${RED}" stroke-width="3.4" stroke-linejoin="round"/>`;
    s+=txt(g.lampX,sy+22,'外加导线（接在小灯泡两端）',11,'middle',RED);
  }
  /* 电流/自由电子小点：按 flowMode 决定颜色与方向；短接时绕过灯泡 */
  const eu=Number(R.flowU)||0;
  if(eu>0&&R.closed&&R.ledOn){
    let flow=pts.slice();
    if(R.shunt==='lamp'){
      const li=flow.findIndex(p=>p.x===g.lampX+42&&p.y===g.botY);
      const shunt=[{x:g.lampX+42,y:g.botY},{x:g.lampX+42,y:g.shuntY},
        {x:g.lampX-42,y:g.shuntY},{x:g.lampX-42,y:g.botY}];
      if(li>=0)flow=flow.slice(0,li+1).concat(shunt,flow.slice(li+1));
    }
    s+=flowDots(flow,eu,R.flowMode,16,'e94-flow-dot');
  }
  s+=card(24,80,250,140,'教材原句',[
    'LED 两根引脚中较长的为正极，','较短的为负极；电流由正极经 LED',
    '流向负极时发光（导通），反之不发光。','据发光与否可判断有无电流及方向。'],{tag:'tb'});
  s+=card(690,80,250,150,'这一帧',[
    'LED：'+V.dirs[R.ledDir].short+' / '+(R.ledOn?'发光':'不发光'),
    '小灯泡：'+(R.lit?'发光':'熄灭'),
    '短接导线：'+(R.shunt==='lamp'?'接在灯泡两端':'没有接'),
    '电流方向：'+(R.ledOn?'正极 → LED':'没有电流'),
    R.ledOn?'经用电器 → 负极':'',
    '显示：'+E.F94_FLOW_MODES[R.flowMode||'current']],{tag:'state'});
  if(R.showConnect)s+=card(340,470,300,86,'① 接线注意',[
    '连接电路时开关应断开；','不能把电池的两端用导线直接连在一起。'],{tag:'connect'});
  if(R.showJudge)s+=card(340,470,300,86,'④ 想一想',[
    '小灯泡熄灭而 LED 还发光，','说明电流经外加导线绕过了小灯泡。'],{tag:'judge'});
  s+=footer(E.F94_DEMO);
  return s+'</g>';
}
/* ===================== 4/5. 串、并联电路中电流的规律（15.5） ===================== */
function currentRigPaint(F,kind){
  const R=F.rig||{},V=kind==='parallelCurrent'?E.PARALLEL_VIEW:E.CURRENT_VIEW,G=V.geom;
  const series=kind==='seriesCurrent';
  const pt=G.points[R.point]||G.points.A;
  const eu=Number(R.flowU)||0;
  let s=`<g data-e94-rig="${kind}" data-e94-step="${esc(F.step)}" data-e94-spec="${esc(R.spec)}" data-e94-point="${esc(R.point)}">`;
  s+=`<rect x="0" y="0" width="960" height="600" fill="#fff"/>`;
  s+=`<text x="24" y="34" font-size="18" font-weight="700" fill="${INK}">${series?'15.5 实验 · 探究串联电路中各处电流的关系':'15.5 实验 · 探究并联电路中干路电流与各支路电流的关系'}</text>`;
  s+=txt(24,56,'在 A、B、C 三点分别接入电流表测量；换上规格不同的小灯泡，再次测量并记录',12,'start',MUTED);
  let flow=[],b1,b2;
  if(series){
    flow=[{x:G.leftX,y:G.botY},{x:G.leftX,y:G.topY},{x:G.rightX,y:G.topY},
      {x:G.rightX,y:G.botY},{x:G.leftX,y:G.botY}];
    s+=wire(flow,INK,2.6);
    s+=batteryV(G.batX,G.batY,'电池 3 V');
    b1={x:G.l1X,y:G.topY};b2={x:G.l2X,y:G.topY};
    s+=lampH(b1.x,b1.y,true,'L1 '+(R.spec==='different'?'2.5 V':'2.5 V'),R.lampRatio1);
    s+=lampH(b2.x,b2.y,true,'L2 '+(R.spec==='different'?'3.8 V':'2.5 V'),R.lampRatio2);
    /* A/B/C 三个测点在同一条路上，电流表只出现在当前测点（教材：分别接入） */
    Object.keys(G.points).forEach(k=>{
      const p=G.points[k];
      s+=`<circle data-e94-point-dot="${k}" cx="${p.x}" cy="${p.y}" r="4" fill="${k===R.point?PRI:'#fff'}" stroke="${PRI}" stroke-width="2"/>`;
      s+=txt(p.x,p.y-16,k+' 点',12,'middle',k===R.point?PRI:MUTED,'700');
    });
    s+=ammeterH(pt.x,pt.y+0,R.IAt,'电流表 @ '+R.point+' 点');
  }else{
    const g=G;
    flow=[{x:g.batX,y:g.topY},{x:g.splitX,y:g.topY},{x:g.splitX,y:g.l1Y},
      {x:g.joinX,y:g.l1Y},{x:g.joinX,y:g.midY},{x:g.joinX,y:g.botY},
      {x:g.batX,y:g.botY},{x:g.batX,y:g.topY}];
    const branch2=[{x:g.splitX,y:g.topY},{x:g.splitX,y:g.l2Y},{x:g.joinX,y:g.l2Y},{x:g.joinX,y:g.midY}];
    s+=wire(flow,INK,2.6);s+=wire(branch2,INK,2.6);
    s+=batteryV(g.batX,g.batY,'电池 3 V');
    s+=lampH(g.l1X,g.l1Y,true,'L1 '+(R.spec==='different'?'2.5 V':'2.5 V'),R.lampRatio1);
    s+=lampH(g.l2X,g.l2Y,true,'L2 '+(R.spec==='different'?'3.8 V':'2.5 V'),R.lampRatio2);
    Object.keys(g.points).forEach(k=>{
      const p=g.points[k];
      s+=`<circle data-e94-point-dot="${k}" cx="${p.x}" cy="${p.y}" r="4" fill="${k===R.point?PRI:'#fff'}" stroke="${PRI}" stroke-width="2"/>`;
      s+=txt(p.x,p.y-16,k+' 点',12,'middle',k===R.point?PRI:MUTED,'700');
    });
    s+=ammeterH(pt.x,pt.y,R.IAt,'电流表 @ '+R.point+' 点');
    s+=txt(g.splitX-16,g.topY-16,'分流点',11,'end',MUTED);
    s+=txt(g.joinX+16,g.midY+6,'汇合点',11,'start',MUTED);
    s+=flowDots(branch2,eu,R.flowMode,7,'e94-branch-dot');
  }
  s+=flowDots(flow,eu,R.flowMode,16,'e94-flow-dot');
  s+=card(24,80,250,132,'教材实验步骤',[
    '① 设计电路图，开关断开连接实物；',
    '② 电流表分别接 A、B、C 三点；',
    '③ 换不同规格灯泡，多次测量；',
    '④ 记录数据，自己写结论。'],{tag:'tb'});
  const fmt=v=>Number(v||0).toFixed(2);
  s+=card(700,420,236,150,'记录表这一行（示意量）',[
    '规格：'+(R.spec==='different'?'2.5 V + 3.8 V':'2.5 V + 2.5 V'),
    'IA = '+fmt(R.IA)+' A','IB = '+fmt(R.IB)+' A','IC = '+fmt(R.IC)+' A',
    series?'IA = IB = IC':'IB + IC = '+fmt(R.sumBC)+' A',
    '当前测点 '+R.point+' → '+fmt(R.IAt)+' A'],{tag:'state'});
  s+=statusLines(F.statusText.replace('（示意量）',''),400,452,50,11);
  s+=`<text data-e94-equation="1" x="480" y="510" font-size="16" font-weight="700" text-anchor="middle" fill="${PRI}">${series?'IA = IB = IC':'IA = IB + IC'}</text>`;
  s+=txt(480,534,'显示：'+E.F94_FLOW_MODES[R.flowMode||'current']+' · 亮度按 P=U²/R 比例示意 · 电表、灯丝电阻按理想模型',11,'middle',MUTED);
  s+=footer(E.F94_DEMO);
  return s+'</g>';
}
function seriesCurrentRigPaint(F){return currentRigPaint(F,'seriesCurrent')}
function parallelCurrentRigPaint(F){return currentRigPaint(F,'parallelCurrent')}

/* ==========================================================================
 * 第九十五节 · 第十六章六条课本演示的器材化画法（V 层）
 * 只画不算：装置状态全部来自内核帧 F.rig；连播时 rig 换成过程帧的 rig，
 * 画法本身不知道「现在是第几阶段」，也不另算一套物理。
 * ========================================================================== */
function e95Head(kind,F,title,sub){
  return `<g data-e95-rig="${kind}" data-e95-step="${esc(F.step)}">`
    +`<rect x="0" y="0" width="960" height="600" fill="#fff"/>`
    +txt(24,34,title,18,'start',INK,'700')
    +txt(24,56,sub,12,'start',MUTED);
}
function e95Tail(F,lines,equation,note){
  let s=statusLines(String(F.statusText||'').replace('（示意量）',''),400,430,50,11);
  s+=card(700,410,236,175,'记录表这一行（示意量）',lines,{tag:'state',size:11,lh:15});
  if(equation)s+=`<text data-e95-equation="1" x="400" y="486" font-size="16" font-weight="700" text-anchor="middle" fill="${PRI}">${esc(equation)}</text>`;
  s+=txt(24,508,note,10,'start',MUTED);
  s+=footer(E.F95_DEMO);
  return s+'</g>';
}
function e95Steps(lines){return card(24,80,250,150,'教材实验步骤',lines,{tag:'tb'})}
function e95Flow(pts,R,attr){
  return flowDots(pts,Number(R.flowU)||0,R.flowMode||'current',16,attr||'e95-flow-dot');
}
/* 一节／两节干电池：每节都是长线（正）＋短线（负），节数由内核帧给。 */
function cellsV(x,y,n,label){
  const N=clamp(Math.round(Number(n)||1),1,3),top=y-26*N;
  let s=`<g data-e95-cells="${N}">`;
  s+=`<line x1="${x}" y1="${top-16}" x2="${x}" y2="${top}" stroke="${INK}" stroke-width="2.6"/>`;
  for(let i=0;i<N;i++){
    const yy=top+i*52;
    s+=`<line data-e95-cell="1" x1="${x-16}" y1="${yy}" x2="${x+16}" y2="${yy}" stroke="${INK}" stroke-width="4"/>`;
    s+=`<line x1="${x-9}" y1="${yy+18}" x2="${x+9}" y2="${yy+18}" stroke="${INK}" stroke-width="4"/>`;
    if(i<N-1)s+=`<line x1="${x}" y1="${yy+18}" x2="${x}" y2="${yy+52}" stroke="${INK}" stroke-width="2.6"/>`;
  }
  s+=`<line x1="${x}" y1="${top+(N-1)*52+18}" x2="${x}" y2="${top+N*52+16}" stroke="${INK}" stroke-width="2.6"/>`;
  s+=txt(x+34,top+4,'+',13,'middle',RED,'700')+txt(x+34,top+N*52+22,'−',13,'middle',INK);
  s+=txt(x,y+26*N+34,label||(N+' 节干电池 '+(N*1.5).toFixed(1)+' V'),11,'middle',MUTED);
  return s+'</g>';
}
/* 电压表：表盘 + 指针，0~4.5 V 映射到 ±60°（示意），不改课本读数。 */
function voltmeterH(x,y,U,label){
  const ang=clamp(Number(U||0)/4.5,-1,1)*60;
  return `<g data-e95-voltmeter="1" data-e95-volt-reading="${f(U,3)}">
    <circle cx="${x}" cy="${y}" r="23" fill="#fff" stroke="${INK}" stroke-width="2.2"/>
    <path d="M${x-15} ${y+8} A19 19 0 0 1 ${x+15} ${y+8}" fill="none" stroke="${MUTED}" stroke-width="1.2"/>
    <line data-e95-volt-needle="1" x1="${x}" y1="${y+8}" x2="${x}" y2="${y-14}"
      stroke="${PRI}" stroke-width="2" transform="rotate(${f(ang,1)} ${x} ${y+8})"/>
    ${txt(x,y+5,'V',13,'middle',INK,'700')}
    ${txt(x,y-32,label||'电压表',11,'middle',MUTED)}</g>`;
}
/* 长短粗细相同的两种金属丝：只换颜色与标注，长度与粗细保持一致（控制变量）。 */
function wireSampleH(x,y,kind){
  const copper=kind==='copper';
  return `<g data-e95-wire-sample="1" data-e95-wire-kind="${copper?'铜丝':'镍铬合金丝'}">
    <line x1="${x-52}" y1="${y}" x2="${x+52}" y2="${y}" stroke="${copper?'#b45309':'#64748b'}" stroke-width="7" stroke-linecap="round"/>
    <circle cx="${x-52}" cy="${y}" r="4" fill="#fff" stroke="${INK}" stroke-width="1.6"/>
    <circle cx="${x+52}" cy="${y}" r="4" fill="#fff" stroke="${INK}" stroke-width="1.6"/>
    ${txt(x-52,y-16,'A',11,'middle',MUTED)}${txt(x+52,y-16,'B',11,'middle',MUTED)}
    ${txt(x,y+30,cupperName(kind)+'（长短、粗细相同）',11,'middle',MUTED)}</g>`;
}
function cupperName(kind){return kind==='copper'?'铜丝':'镍铬合金丝'}
/* 滑动变阻器：瓷筒＋电阻丝＋四个接线柱＋随 slide 移动的滑片 P。 */
function rheostatH(x,y,slide,tagMode){
  const w=220,h=44,left=x-w/2,right=x+w/2;
  const px=left+clamp(Number(slide),0,1)*w;
  return `<g data-e95-rheostat="1" data-e95-slide="${f(slide,3)}">
    <rect x="${left}" y="${y-14}" width="${w}" height="${h-16}" rx="6" fill="#e2e8f0" stroke="${INK}" stroke-width="1.8"/>
    ${Array.from({length:22},(_,i)=>`<line x1="${f(left+7+i*(w-14)/21)}" y1="${y-11}" x2="${f(left+7+i*(w-14)/21)}" y2="${y+13}" stroke="#94a3b8" stroke-width="1.3"/>`).join('')}
    <line x1="${left}" y1="${y-34}" x2="${right}" y2="${y-34}" stroke="${INK}" stroke-width="2.6"/>
    <line data-e95-slider="1" x1="${f(px)}" y1="${y-34}" x2="${f(px)}" y2="${y-8}" stroke="${PRI}" stroke-width="4"/>
    <rect x="${f(px-9)}" y="${y-40}" width="18" height="10" rx="3" fill="${PRI}"/>
    ${[['A',left,y+30],['B',right,y+30],['C',left,y-46],['D',right,y-46]].map(a=>
      `<circle cx="${f(a[1])}" cy="${f(a[2])}" r="4" fill="#fff" stroke="${INK}" stroke-width="1.6"/>`
      +txt(a[1],a[2]+(a[2]<y?0:16),a[0],11,'middle',MUTED)).join('')}
    ${txt(px,y-62,'P',12,'middle',PRI,'700')}
    ${txt(x,y+64,'滑动变阻器（一上一下接入，滑片 P 可移动）',11,'middle',MUTED)}</g>`;
}
/* 自动铅笔芯：左端夹子固定，右端夹子随 clip 沿笔芯移动。 */
function pencilH(x,y,clip){
  const w=230,left=x-w/2,right=x+w/2,cx=left+clamp(Number(clip),0,1)*w;
  return `<g data-e95-pencil="1" data-e95-clip="${f(clip,3)}">
    <rect x="${left}" y="${y-6}" width="${w}" height="12" rx="6" fill="#334155" stroke="${INK}" stroke-width="1.4"/>
    <rect data-e95-pencil-active="1" x="${left}" y="${y-6}" width="${f(cx-left)}" height="12" rx="6" fill="${AMBER}" opacity=".75"/>
    <rect x="${left-6}" y="${y-18}" width="9" height="36" rx="3" fill="#94a3b8" stroke="${INK}" stroke-width="1.4"/>
    <rect data-e95-clip-move="1" x="${f(cx-4)}" y="${y-18}" width="9" height="36" rx="3" fill="${PRI}" stroke="${INK}" stroke-width="1.4"/>
    ${txt(left,y+34,'固定夹',11,'middle',MUTED)}${txt(cx,y-26,'移动夹',11,'middle',PRI)}
    ${txt(x,y+52,'自动铅笔芯：接入越短，电阻越小',11,'middle',MUTED)}</g>`;
}
function resistorBoxH(x,y){
  return `<g data-e95-resistor="1">
    <rect x="${x-30}" y="${y-13}" width="60" height="26" rx="3" fill="#fff" stroke="${INK}" stroke-width="2"/>
    ${txt(x,y+5,'R',13,'middle',INK,'700')}${txt(x,y+34,'定值电阻 10 Ω',11,'middle',MUTED)}</g>`;
}
const fmt95=v=>(Number(v)||0).toFixed(2);

/* ===================== 1. 接一节电池和两节电池，小灯泡亮度一样吗 ===================== */
function batteryCompareRigPaint(F){
  const R=F.rig||{},L=340,T=740,TY=190,BY=410,cx=540;
  let s=e95Head('batteryCompare',F,'16.1 想想做做 · 接一节电池和两节电池，小灯泡亮度一样吗',
    '第一次用一节干电池，第二次用两节干电池串联；观察同一只小灯泡的亮度');
  const flow=[{x:L,y:BY},{x:L,y:TY},{x:T,y:TY},{x:T,y:BY},{x:L,y:BY}];
  s+=wire(flow,INK,2.6);
  s+=cellsV(L,300,R.cells,(R.cells+' 节干电池 '+(R.cells*1.5).toFixed(1)+' V'));
  s+=lampH(cx,TY,true,'小灯泡',R.ratio);
  s+=switchH(cx,BY,true,{above:true});
  if(R.volt){
    s+=`<polyline points="${L-96},${TY} ${L-96},${300} ${L-40},${300}" fill="none" stroke="${PRI}" stroke-width="1.8" stroke-dasharray="4 3"/>`;
    s+=`<polyline points="${L-96},${BY} ${L-96},${300}" fill="none" stroke="${PRI}" stroke-width="1.8" stroke-dasharray="4 3"/>`;
    s+=voltmeterH(L-96,300,R.voltU,'电压表（并联在电源两端）');
  }
  s+=e95Flow(flow,R);
  s+=e95Steps(['① 断开开关，接一节干电池；','② 改接两节串联干电池；',
    '③ 电压表并联测电源两端电压；','④ 记录两组现象，自己写结论。']);
  s+=card(24,250,250,132,'电压与亮度（示意量）',[
    '电源 '+(R.cells*1.5).toFixed(1)+' V（'+R.cells+' 节）',
    '电流 I = '+fmt95(R.I)+' A',
    '灯泡功率 P = '+fmt95(R.P)+' W',
    '亮度按实际功率比例示意'],{tag:'tb2',size:11,lh:16});
  return s+e95Tail(F,[
    '电池：'+R.cells+' 节（'+(R.cells*1.5).toFixed(1)+' V）',
    'I = '+fmt95(R.I)+' A','P = '+fmt95(R.P)+' W',
    '亮度比例 = '+fmt95(R.ratio),
    R.volt?'电压表 U = '+(R.cells*1.5).toFixed(1)+' V':'电压表：还没有接'],
    '一节 1.5 V 暗　→　两节 3 V 亮',
    '显示：'+E.F94_FLOW_MODES[R.flowMode||'current']+' · 亮度按 P=I²R 比例示意 · 理想电表与灯丝电阻不变');
}

/* ===================== 2/3. 串、并联电路中电压的规律 ===================== */
function voltageRigPaint(F,kind){
  const R=F.rig||{},V=kind==='parallelVoltage'?E.PARALLEL_VIEW:E.CURRENT_VIEW,G=V.geom;
  const series=kind==='seriesVoltage';
  const pt=R.point||'u1';
  let s=e95Head(kind,F,
    series?'16.2 实验 · 探究串联电路用电器两端电压与电源电压的关系'
      :'16.2 实验 · 探究并联电路各支路电压与电源电压的关系',
    '电压表分别并联在 L1 两端、L2 两端、电源两端；换不同规格灯泡与电源，多次测量');
  let flow=[],b1,b2,vx,vy,branch2=null;
  if(series){
    flow=[{x:G.leftX,y:G.botY},{x:G.leftX,y:G.topY},{x:G.rightX,y:G.topY},
      {x:G.rightX,y:G.botY},{x:G.leftX,y:G.botY}];
    s+=wire(flow,INK,2.6);
    s+=batteryV(G.batX,G.batY,'电池 '+R.E+' V');
    b1={x:G.l1X,y:G.topY};b2={x:G.l2X,y:G.topY};
    s+=lampH(b1.x,b1.y,true,'L1 '+(R.spec==='different'?'2.5 V':'2.5 V'),1);
    s+=lampH(b2.x,b2.y,true,'L2 '+(R.spec==='different'?'3.8 V':'2.5 V'),
      R.spec==='different'?0.657:1);
    const pos={u1:{x:G.l1X,y:G.topY-62},u2:{x:G.l2X,y:G.topY-62},u:{x:290,y:300}}[pt];
    vx=pos.x;vy=pos.y;
  }else{
    const g=G;
    flow=[{x:g.batX,y:g.topY},{x:g.splitX,y:g.topY},{x:g.splitX,y:g.l1Y},
      {x:g.joinX,y:g.l1Y},{x:g.joinX,y:g.midY},{x:g.joinX,y:g.botY},
      {x:g.batX,y:g.botY},{x:g.batX,y:g.topY}];
    branch2=[{x:g.splitX,y:g.topY},{x:g.splitX,y:g.l2Y},{x:g.joinX,y:g.l2Y},{x:g.joinX,y:g.midY}];
    s+=wire(flow,INK,2.6);s+=wire(branch2,INK,2.6);
    s+=batteryV(g.batX,g.batY,'电池 '+R.E+' V');
    s+=lampH(g.l1X,g.l1Y,true,'L1 '+(R.spec==='different'?'2.5 V':'2.5 V'),1);
    s+=lampH(g.l2X,g.l2Y,true,'L2 '+(R.spec==='different'?'3.8 V':'2.5 V'),1);
    const pos={u1:{x:400,y:292},u2:{x:560,y:308},u:{x:250,y:330}}[pt];
    vx=pos.x;vy=pos.y;
    s+=txt(g.splitX-16,g.topY-16,'分流点',11,'end',MUTED);
    s+=txt(g.joinX+16,g.midY+6,'汇合点',11,'start',MUTED);
  }
  /* 电压表并联在被测那一段：两根虚线表笔从端点引到表，不与导线共线。 */
  const lead=pt==='u'?(series?[{x:G.batX,y:G.batY-30}]:[{x:G.batX,y:G.batY-30}])
    :(series?[{x:pt==='u1'?G.l1X:G.l2X,y:G.topY}]
      :[{x:pt==='u1'?G.l1X:G.l2X,y:pt==='u1'?G.l1Y:G.l2Y}]);
  const a=lead[0];
  s+=`<line data-e95-volt-lead="1" x1="${f(a.x-30)}" y1="${f(a.y)}" x2="${f(vx-23)}" y2="${f(vy+8)}" stroke="${PRI}" stroke-width="1.6" stroke-dasharray="4 3"/>`;
  s+=`<line data-e95-volt-lead="1" x1="${f(a.x+30)}" y1="${f(a.y)}" x2="${f(vx+23)}" y2="${f(vy+8)}" stroke="${PRI}" stroke-width="1.6" stroke-dasharray="4 3"/>`;
  s+=voltmeterH(vx,vy,R.voltU,'电压表 @ '+E.F95_VPOINTS[kind][pt]);
  s+=`<text data-e95-point="1" x="${f(vx)}" y="${f(vy+34)}" font-size="11" text-anchor="middle" fill="${MUTED}">${esc(E.F95_VPOINTS[kind][pt])}</text>`;
  s+=e95Flow(flow,R);
  if(branch2)s+=flowDots(branch2,Number(R.flowU)||0,R.flowMode||'current',7,'e95-branch-dot');
  s+=e95Steps(['① 设计电路，开关断开连接；','② 电压表并联测 L1 两端；',
    '③ 并联测 L2 两端；','④ 并联测电源两端；','⑤ 换规格／换电源再测；','⑥ 记录数据，自己写结论。']);
  return s+e95Tail(F,[
    '电源 '+R.E+' V · 规格'+(R.spec==='different'?'不同':'相同'),
    'U1 = '+fmt95(R.U1)+' V','U2 = '+fmt95(R.U2)+' V','U = '+fmt95(R.U)+' V',
    '测点 '+E.F95_VPOINTS[kind][pt]+' → '+fmt95(R.UAt)+' V',
    series?'U1 + U2 = '+fmt95(R.sumU1U2)+' V':'U1 = U2 = U'],
    R.equation,
    '显示：'+E.F94_FLOW_MODES[R.flowMode||'current']+' · '+E.F95_VOLTMETER_NOTE);
}

/* ===================== 4. 比较小灯泡的亮度（16.3 图 16.3-1） ===================== */
function compareBulbRigPaint(F){
  const R=F.rig||{},L=320,T=800,TY=190,BY=410;
  let s=e95Head('compareBulb',F,'16.3 演示 · 比较小灯泡的亮度（图 16.3-1）',
    '把长短、粗细相同的铜丝和镍铬合金丝分别接入 A、B 之间，闭合开关看灯与电流表');
  const flow=[{x:L,y:BY},{x:L,y:TY},{x:T,y:TY},{x:T,y:BY},{x:L,y:BY}];
  s+=wire(flow,INK,2.6);
  s+=batteryV(L,300,'两节干电池 3 V');
  s+=lampH(480,TY,R.closed,'小灯泡',R.ratio);
  s+=wireSampleH(660,TY,R.wire);
  s+=ammeterH(T,300,R.I,'电流表');
  s+=switchH(560,BY,R.closed,{above:true});
  s+=e95Flow(flow,R);
  s+=e95Steps(['① 断开开关，A、B 间接铜丝；','② 闭合开关看灯与电流表；',
    '③ 换成长短粗细相同的镍铬合金丝；','④ 两次现象对照；','⑤ 记录数据，自己写结论。']);
  s+=card(24,250,250,132,'两次对照（示意量）',[
    '铜丝：阻碍小、电流大、灯亮',
    '镍铬合金丝：阻碍大、电流小、灯暗',
    '用灯的亮度／电流判断电阻＝转换法',
    '电阻是导体本身的性质'],{tag:'tb2'});
  return s+e95Tail(F,[
    '接入：'+R.wireName,
    '该段电阻 R = '+fmt95(R.Rwire)+' Ω',
    '电流 I = '+fmt95(R.I)+' A',
    '灯泡功率 P = '+fmt95(R.P)+' W',
    '亮度比例 = '+fmt95(R.ratio)],
    '同样电压下：铜丝亮　/　镍铬合金丝暗',
    '显示：'+E.F94_FLOW_MODES[R.flowMode||'current']+' · 亮度按 P=I²R 比例示意 · 电阻与电表按理想模型');
}

/* ===================== 5. 练习使用滑动变阻器 ===================== */
function useRheostatRigPaint(F){
  const R=F.rig||{},L=300,T=850,TY=180,BY=410;
  let s=e95Head('useRheostat',F,'16.4 实验 · 练习使用滑动变阻器',
    '观察结构 → 串联接入 → 移滑片改变灯的亮度 → 用滑片控制定值电阻两端电压');
  const flow=[{x:L,y:BY},{x:L,y:TY},{x:T,y:TY},{x:T,y:BY},{x:L,y:BY}];
  s+=wire(flow,INK,2.6);
  s+=batteryV(L,295,'两节干电池 3 V');
  if(R.mode==='resistor')s+=resistorBoxH(470,TY);
  else s+=lampH(470,TY,R.closed,'小灯泡',R.ratio);
  s+=rheostatH(650,TY,R.slide);
  s+=ammeterH(T,295,R.I,'电流表');
  s+=switchH(580,BY,R.closed,{above:true});
  s+=e95Flow(flow,R);
  s+=e95Steps(['① 观察结构：A、B 接电阻丝，C、D 接金属杆；',
    '② 一上一下串联接入，闭合前滑片放阻值最大处；',
    '③ 移滑片，看电流表示数／灯的亮度；',
    '④ 控制定值电阻两端电压；','⑤ 记录数据，自己写结论。']);
  s+=card(24,250,250,132,'这一帧（示意量）',[
    '滑片 R′ = '+fmt95(R.Rvar)+' Ω',
    '电流 I = '+fmt95(R.I)+' A',
    R.mode==='resistor'?'定值电阻电压 U = '+fmt95(R.Ures)+' V':'灯泡功率 P = '+fmt95(R.P)+' W',
    E.F95_RHEO.name],{tag:'tb2'});
  return s+e95Tail(F,[
    '接入电阻 R′ = '+fmt95(R.Rvar)+' Ω',
    '滑片位置 = '+fmt95(R.slide),
    '电流 I = '+fmt95(R.I)+' A',
    R.mode==='resistor'?'定值电阻 U = '+fmt95(R.Ures)+' V':'灯泡 P = '+fmt95(R.P)+' W',
    '亮度比例 = '+fmt95(R.ratio)],
    '滑片使接入电阻变小 → 电流变大 → 灯变亮',
    '显示：'+E.F94_FLOW_MODES[R.flowMode||'current']+' · 一上一下接入，接通前滑片放在阻值最大处');
}

/* ===================== 6. 用铅笔芯控制小灯泡的亮度 ===================== */
function pencilDimmerRigPaint(F){
  const R=F.rig||{},L=300,T=850,TY=180,BY=410;
  let s=e95Head('pencilDimmer',F,'16.4 想想做做 · 用铅笔芯控制小灯泡的亮度（图 16.4-1）',
    '一端夹子固定，移动另一端夹子；接入的铅笔芯越短，电阻越小，小灯泡越亮');
  const flow=[{x:L,y:BY},{x:L,y:TY},{x:T,y:TY},{x:T,y:BY},{x:L,y:BY}];
  s+=wire(flow,INK,2.6);
  s+=batteryV(L,295,'两节干电池 3 V');
  s+=lampH(440,TY,R.closed,'小灯泡',R.ratio);
  s+=pencilH(660,TY,R.clip);
  s+=ammeterH(T,295,R.I,'电流表');
  s+=switchH(580,BY,R.closed,{above:true});
  s+=e95Flow(flow,R);
  s+=e95Steps(['① 一端夹子固定，另一端放远端；',
    '② 移动夹子，观察亮度的连续变化；','③ 记录数据，自己写结论。']);
  s+=card(24,250,250,132,'这一帧（示意量）',[
    '接入长度比例 = '+fmt95(R.clip),
    '笔芯电阻 R = '+fmt95(R.Rpen)+' Ω',
    '电流 I = '+fmt95(R.I)+' A',
    '灯泡功率 P = '+fmt95(R.P)+' W'],{tag:'tb2'});
  return s+e95Tail(F,[
    '夹子位置 = '+fmt95(R.clip),
    '接入电阻 R = '+fmt95(R.Rpen)+' Ω',
    '电流 I = '+fmt95(R.I)+' A',
    '灯泡功率 P = '+fmt95(R.P)+' W',
    '亮度比例 = '+fmt95(R.ratio)],
    '接入笔芯越短 → 电阻越小 → 灯越亮（连续变化）',
    '显示：'+E.F94_FLOW_MODES[R.flowMode||'current']+' · 笔芯阻值与亮度按理想模型示意');
}

/* ---- 第九十六节续接：16.3 四段合金丝与教材装置 ---- */
/* 当前接入的那一根合金丝：长度、粗细、颜色由内核帧给的规格决定，画法不自己判材料。 */
function sampleWireH(x,y,w,R){
  const copper=w.mat==='锰铜';
  const half=20+18*w.L,thick=3+3*w.S;
  return `<g data-e96-sample="1" data-e96-sample-key="${esc(w.key)}" data-e96-sample-r="${f(w.R,3)}" data-e96-sample-l="${w.L}" data-e96-sample-s="${w.S}">
    <line x1="${f(x-40)}" y1="${y}" x2="${f(x-half)}" y2="${y}" stroke="${INK}" stroke-width="2.6"/>
    <line x1="${f(x+half)}" y1="${y}" x2="${f(x+40)}" y2="${y}" stroke="${INK}" stroke-width="2.6"/>
    <line data-e96-alloy="1" x1="${f(x-half)}" y1="${y}" x2="${f(x+half)}" y2="${y}"
      stroke="${copper?'#b45309':'#64748b'}" stroke-width="${thick}" stroke-linecap="round"/>
    ${txt(x,y+30,w.name+'（'+w.spec+'）',11,'middle',MUTED)}
    ${txt(x,y-18,'A、B 间接入的合金丝',10,'middle',MUTED)}</g>`;
}
function resistanceFactorsRigPaint(F){
  const R=F.rig||{},L=320,T=800,TY=190,BY=410;
  const W=E.F96_SAMPLES[R.sample]||E.F96_SAMPLES.B;
  let s=e95Head('resistanceFactors',F,'16.3 实验 · 探究影响导体电阻大小的因素',
    '用同一个电源、只换一段合金丝；看电流表示数与小灯泡亮度，间接比较电阻大小（转换法＋控制变量法）');
  const flow=[{x:L,y:BY},{x:L,y:TY},{x:T,y:TY},{x:T,y:BY},{x:L,y:BY}];
  s+=wire(flow,INK,2.6);
  s+=batteryV(L,300,'两节干电池 3 V');
  s+=lampH(470,TY,R.closed,'小灯泡',R.ratio);
  s+=sampleWireH(660,TY,W,R);
  s+=ammeterH(T,300,R.I,'电流表');
  s+=switchH(580,BY,R.closed,{above:true});
  s+=e95Flow(flow,R);
  s+=e95Steps(['① 断开开关，按电路图接好器材；','② 长度、横截面积相同，只换材料；',
    '③ 材料、横截面积相同，只换长度；','④ 材料、长度相同，只换横截面积；','⑤ 记录数据，自己写结论。']);
  s+=card(24,250,250,132,'四段合金丝（示意量）',[
    'A 锰铜：L=1，S=1','B 镍铬：L=1，S=1',
    'C 镍铬：L=1，S=2','D 镍铬：L=2，S=1'],{tag:'tb2',size:11,lh:16});
  const g=E.F96_GROUPS;
  s+=card(300,80,330,95,'控制变量：三组对照',[
    '① 材料：A 与 B（L、S 相同）',
    '② 长度：B 与 D（材料、S 相同）',
    '③ 横截面积：B 与 C（材料、L 相同）'],{tag:'groups',size:11,lh:15});
  return s+e95Tail(F,[
    '接入：'+W.name+'（'+W.mat+'）',
    '长度 L = '+W.L+' · 横截面积 S = '+W.S,
    '该段电阻 R = '+fmt95(R.R)+' Ω',
    '电流 I = '+fmt95(R.I)+' A',
    '灯泡亮度比例 = '+fmt95(R.ratio)],
    '只换一个条件　·　看电流表示数怎么变',
    '显示：'+E.F94_FLOW_MODES[R.flowMode||'current']+' · 只换一个条件、其余不变；四段丝阻值是示意量，教材只给定性结论');
}

/* ===================== 一行注册：六课 + 第九十六节一课 ===================== */
const E95_RIGS=Object.freeze({
  batteryCompare:{name:'接一节电池和两节电池，小灯泡亮度一样吗（16.1 图 16.1-2）',
    gear:['两节干电池','小灯泡','开关','导线','电压表'],paint:batteryCompareRigPaint},
  seriesVoltage:{name:'探究串联电路用电器两端电压与电源电压的关系（16.2）',
    gear:['规格不同的小灯泡','电压表','电源','开关','导线'],paint:F=>voltageRigPaint(F,'seriesVoltage')},
  parallelVoltage:{name:'探究并联电路各支路电压与电源电压的关系（16.2）',
    gear:['规格不同的小灯泡','电压表','电源','开关','导线'],paint:F=>voltageRigPaint(F,'parallelVoltage')},
  compareBulb:{name:'比较小灯泡的亮度（16.3 图 16.3-1）',
    gear:['长短粗细相同的铜丝','镍铬合金丝','小灯泡','电流表','电源','开关'],paint:compareBulbRigPaint},
  useRheostat:{name:'练习使用滑动变阻器（16.4）',
    gear:['滑动变阻器 20 Ω 1 A','小灯泡','定值电阻','电流表','电源','开关'],paint:useRheostatRigPaint},
  pencilDimmer:{name:'用铅笔芯控制小灯泡的亮度（16.4 图 16.4-1）',
    gear:['自动铅笔芯','两个夹子','小灯泡','电流表','电源','开关'],paint:pencilDimmerRigPaint},
  resistanceFactors:{name:'探究影响导体电阻大小的因素（16.3）',
    gear:['规格不同的镍铬合金丝与锰铜合金丝','电流表','小灯泡','电源','开关','导线'],
    paint:resistanceFactorsRigPaint}
});
const E95_API={E95_RIGS,
  batteryCompareRigPaint,seriesVoltageRigPaint:F=>voltageRigPaint(F,'seriesVoltage'),
  parallelVoltageRigPaint:F=>voltageRigPaint(F,'parallelVoltage'),
  compareBulbRigPaint,useRheostatRigPaint,pencilDimmerRigPaint,resistanceFactorsRigPaint,sampleWireH,
  cellsV,voltmeterH,wireSampleH,rheostatH,pencilH,resistorBoxH};

/* ===================== 一行注册：新增实验只补这一行 ===================== */
const E94_RIGS=Object.freeze({
  chargeInteraction:{name:'摩擦起电与电荷间相互作用（15.1 图 15.1-1）',
    gear:['玻璃棒两根','丝绸','毛皮','橡胶棒','细线','铁架台'],paint:chargeInteractionRigPaint},
  chargeInMetal:{name:'电荷在金属棒中的定向移动（15.1）',
    gear:['验电器 A、B','带绝缘柄的橡胶棒','带绝缘柄的金属棒'],paint:chargeInMetalRigPaint},
  ledDirection:{name:'发光的小灯泡会熄灭吗（15.2 LED 判断电流方向）',
    gear:['小灯泡','LED','两节干电池','开关','导线'],paint:ledDirectionRigPaint},
  seriesCurrent:{name:'探究串联电路中各处电流的关系（15.5）',
    gear:['规格不同的小灯泡','电流表','电源','开关','导线'],paint:seriesCurrentRigPaint},
  parallelCurrent:{name:'探究并联电路中干路电流与各支路电流的关系（15.5）',
    gear:['规格不同的小灯泡','电流表','电源','开关','导线'],paint:parallelCurrentRigPaint}
});
function paintRig(kind,frame){
  const r=E94_RIGS[kind]||E95_RIGS[kind];if(!r)return '';
  return r.paint(frame);
}

const CircuitElements={E94_RIGS,paintRig,...E95_API,...E95_API,...E95_API,...E95_API,...E95_API,...E95_API,...E95_API,
  chargeInteractionRigPaint,chargeInMetalRigPaint,ledDirectionRigPaint,
  seriesCurrentRigPaint,parallelCurrentRigPaint,
  wire,txt,card,dotsAlong,batteryV,switchH,lampH,ledH,ammeterH,electroscope,rod,arrow,footer,flowDots};
global.CircuitElements=CircuitElements;
if(typeof module!=='undefined'&&module.exports)module.exports=CircuitElements;
})(typeof window!=='undefined'?window:globalThis);
