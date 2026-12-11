/* =========================================================
 * OpticsElements — 光学元件的画法层（MVC 的 V）
 * ---------------------------------------------------------
 * 物理规则全在 optics-engine.js 的 eyeFrame() 一帧里，本文件只把这一帧画出来。
 * 实验台页与自由搭建元件库共用同一份 icon()；新增元件只要 registerElement 一行。
 * 坐标是 960×520 画布的示意位置，不代表真实眼球尺寸，画面上必须标「示意」。
 * ========================================================= */
(function(global){
'use strict';

const TYPES={};
function registerElement(key,def){TYPES[key]=Object.assign({key},def);return TYPES[key]}
const f=n=>Number(n).toFixed(1);
function seg(x1,y1,x2,y2,color,width,dash,flow){
  return `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="${color}" stroke-width="${width||2}"`
    +`${dash?' stroke-dasharray="'+dash+'"':''}${flow?' class="ray-flow"':''}/>`;
}
function arrow(x1,y1,x2,y2,color,t){
  const dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy);
  if(L<24)return '';
  const ux=dx/L,uy=dy/L,px=-uy,py=ux,k=t==null?0.55:t;
  const mx=x1+dx*k,my=y1+dy*k;
  const p=[[mx+ux*9,my+uy*9],[mx-ux*7+px*5,my-uy*7+py*5],[mx-ux*7-px*5,my-uy*7-py*5]];
  return `<polygon data-ray-arrow="1" points="${p.map(a=>f(a[0])+','+f(a[1])).join(' ')}" fill="${color}" opacity=".95"/>`;
}
function text(x,y,s,color,size,anchor,weight){
  return `<text x="${f(x)}" y="${f(y)}" font-size="${size||13}" fill="${color||'#61708f'}"`
    +` text-anchor="${anchor||'middle'}"${weight?' font-weight="'+weight+'"':''}>${s}</text>`;
}
/* 结构名称：从器材锚点引一条细线到文字，教材眼睛构造图的标法 */
function tagLine(str,ax,ay,tx,ty,anchor){
  return seg(ax,ay,tx,ty,'#94a3b8',1)+text(tx+(anchor==='end'?-4:4),ty+4,str,'#475569',12,anchor||'start');
}

/* ---------- 眼球剖面 + 光路（第 1 种光学元件） ---------- */
/* 视网膜弧顶点与 retinaX 必须是同一个 x：否则「清晰的像」会画到眼球外面 */
const G={cy:260,objX:110,glassX:300,lensX:430,globeX:650,globeRX:208,globeRY:150,retinaX:858,pupilH:46};
function eyeVisionIcon(){
  return `<g><ellipse cx="46" cy="34" rx="30" ry="24" fill="#f8fafc" stroke="#64748b" stroke-width="2"/>`
    +`<path d="M22 34 Q30 16 30 34 Q30 52 22 34 Z" fill="#bfdbfe" stroke="#2563eb" stroke-width="2"/>`
    +`<path d="M72 16 Q88 34 72 52" fill="none" stroke="#dc2626" stroke-width="2.4"/>`
    +`<line x1="4" y1="34" x2="16" y2="34" stroke="#dc2626" stroke-width="2"/></g>`;
}
function eyeVisionPaint(F){
  const cy=G.cy,retinaX=G.retinaX,lensX=G.lensX,glassX=G.glassX;
  const objX=G.objX;
  // 焦点在视网膜前／上／后，只由内核的离焦量决定（像素偏移是课堂示意，不是实测毫米数）
  const shift=Math.max(-78,Math.min(78,F.dV*18));
  const focusX=retinaX-shift;
  const onRetina=F.where==='on';
  const blurPx=Math.max(0,Math.min(4.5,F.blur*0.42));
  let h='';

  h+=`<defs>
    <linearGradient id="ev-sclera" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#e2e8f0"/></linearGradient>
    <radialGradient id="ev-vitreous" cx="55%" cy="50%" r="65%"><stop offset="0" stop-color="#eef6ff"/><stop offset="1" stop-color="#dbeafe"/></radialGradient>
    <linearGradient id="ev-lens" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#bfdbfe"/><stop offset="1" stop-color="#93c5fd"/></linearGradient>
    <linearGradient id="ev-retina" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fca5a5"/><stop offset="1" stop-color="#ef4444"/></linearGradient>
    <filter id="ev-blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${f(blurPx)}"/></filter>
  </defs>`;
  h+=`<rect x="0" y="0" width="960" height="520" fill="#ffffff"/>`;
  h+=`<g data-eye-rig="1">`;

  /* 光轴与刻度 */
  h+=seg(70,cy,930,cy,'#cbd5e1',1,'5 6');
  h+=text(924,cy-8,'主光轴','#94a3b8',11,'end');

  /* 物体：E 字视力表（教材说「来自远处某点的光」「来自近处一点的光」） */
  h+=`<g data-eye-chart="1"><rect x="${objX-34}" y="${cy-96}" width="68" height="192" rx="5" fill="#f8fafc" stroke="#475569" stroke-width="2"/></g>`;
  for(let i=0;i<5;i++){
    const sz=30-i*4,y=cy-78+i*36;
    h+=`<text x="${objX}" y="${y+sz*0.75}" font-size="${sz}" font-weight="700" fill="#1e293b" text-anchor="middle">E</text>`;
  }
  h+=text(objX,cy+122,'物体（E 字表）','#475569',12);
  h+=text(objX,cy+140,isFinite(F.u)?(F.u>=1?F.u.toFixed(1)+' m':Math.round(F.u*100)+' cm'):'远处 ∞','#dc2626',13,'middle','700');
  const objPy=cy; // 教材说「来自远处某点的光」，光从主光轴上的同一物点发出
  h+=`<circle cx="${objX+34}" cy="${f(objPy)}" r="4" fill="#dc2626"/>`;

  /* 眼球：巩膜、玻璃体、视网膜、视神经、角膜、虹膜、睫状体、晶状体 */
  h+=`<ellipse data-eye-vitreous="1" cx="${G.globeX}" cy="${cy}" rx="${G.globeRX}" ry="${G.globeRY}" fill="url(#ev-vitreous)" stroke="url(#ev-sclera)" stroke-width="8"/>`;
  h+=`<path data-eye-retina="1" data-eye-retina-x="${retinaX}" d="M${G.globeX-40} ${cy-G.globeRY+3} Q${retinaX} ${cy-95} ${retinaX} ${cy} Q${retinaX} ${cy+95} ${G.globeX-40} ${cy+G.globeRY-3}" fill="none" stroke="url(#ev-retina)" stroke-width="9" stroke-linecap="round"/>`;
  h+=`<path data-eye-nerve="1" d="M${G.globeX+205} ${cy+34} Q${G.globeX+250} ${cy+42} ${G.globeX+270} ${cy+30}" fill="none" stroke="#fca5a5" stroke-width="12" stroke-linecap="round"/>`;
  h+=`<path data-eye-cornea="1" d="M${lensX-14} ${cy-72} Q${lensX-52} ${cy} ${lensX-14} ${cy+72}" fill="#e0f2fe" fill-opacity=".72" stroke="#0284c7" stroke-width="3"/>`;
  // 睫状体：调节时收缩画得更鼓，晶状体靠自身弹性变厚
  const cw=10+F.A*2.4;
  h+=`<path data-eye-ciliary="1" data-eye-ciliary-w="${f(cw)}" d="M${lensX-2} ${cy-84} q${cw} -8 ${cw} 12 l0 12 q0 20 ${-cw} 12" fill="#fbcfe8" stroke="#db2777" stroke-width="2"/>`;
  h+=`<path d="M${lensX-2} ${cy+84} q${cw} 8 ${cw} -12 l0 -12 q0 -20 ${-cw} -12" fill="#fbcfe8" stroke="#db2777" stroke-width="2"/>`;
  h+=`<path data-eye-iris="1" d="M${lensX+2} ${cy-78} L${lensX+2} ${cy-G.pupilH} M${lensX+2} ${cy+G.pupilH} L${lensX+2} ${cy+78}" stroke="#7c3aed" stroke-width="9" stroke-linecap="round"/>`;
  // 晶状体双凸：厚度随调节量 A 变（教材：放松变薄、收缩变厚）
  const lw=15+F.lensThick*17;
  h+=`<path data-eye-lens="1" data-eye-lens-thick="${f(F.lensThick)}" d="M${lensX} ${cy-66} Q${lensX+lw} ${cy} ${lensX} ${cy+66} Q${lensX-lw} ${cy} ${lensX} ${cy-66} Z" fill="url(#ev-lens)" stroke="#2563eb" stroke-width="3"/>`;
  h+=`<line x1="${lensX+lw*0.3}" y1="${cy-44}" x2="${lensX+lw*0.6}" y2="${cy-10}" stroke="#fff" stroke-width="3" opacity=".8" stroke-linecap="round"/>`;

  /* 眼镜：凹透镜中间薄、凸透镜中间厚，都画在眼睛前面 */
  if(F.glass!=='none'){
    const concave=F.glass==='concave';
    const d=concave
      ? `M${glassX-9} ${cy-52} Q${glassX+9} ${cy} ${glassX-9} ${cy+52} L${glassX+9} ${cy+52} Q${glassX-9} ${cy} ${glassX+9} ${cy-52} Z`
      : `M${glassX} ${cy-52} Q${glassX+17} ${cy} ${glassX} ${cy+52} Q${glassX-17} ${cy} ${glassX} ${cy-52} Z`;
    h+=`<path data-eye-glass="1" data-eye-glass-kind="${F.glass}" d="${d}" fill="#bae6fd" fill-opacity=".8" stroke="#0284c7" stroke-width="2.6"/>`;
    h+=`<path d="M${glassX-26} ${cy-52} L${glassX-9} ${cy-52} M${glassX-26} ${cy+52} L${glassX-9} ${cy+52}" stroke="#475569" stroke-width="3"/>`;
    h+=text(glassX,cy+96,F.glass==='concave'?'凹透镜 −'+Math.abs(F.glassDeg)+' 度':'凸透镜 +'+F.glassDeg+' 度','#0284c7',13,'middle','700');
  }else{
    h+=`<g data-eye-glass="none" data-eye-glass-kind="none"></g>`;
    h+=text(glassX,cy+96,'不戴眼镜','#94a3b8',12);
  }

  /* 光路：物点 → 眼镜 → 晶状体 → 会聚点／视网膜；光线箭头 + 流动 class */
  const h0=G.pupilH;
  const k=1+Math.abs(F.glassPower)*0.18;
  const gScale=F.glassPower<0?1/k:F.glassPower>0?k:1; // 凹透镜入射高度小、凸透镜入射高度大
  const yL=[-h0,0,h0],yG=yL.map(v=>v*gScale);
  const ratio=(retinaX-lensX)/(focusX-lensX);
  const yR=yL.map(v=>v*(1-ratio));
  h+=`<g data-eye-rays="1" data-eye-focus-where="${F.where}">`;
  for(let i=0;i<3;i++){
    const a=[objX+34,objPy],b=[glassX,cy+yG[i]],c=[lensX,cy+yL[i]];
    h+=seg(a[0],a[1],b[0],b[1],'#dc2626',2,null,true)+arrow(a[0],a[1],b[0],b[1],'#dc2626',0.55);
    h+=seg(b[0],b[1],c[0],c[1],'#f59e0b',2,null,true)+arrow(b[0],b[1],c[0],c[1],'#f59e0b',0.55);
    const endX=F.where==='behind'?retinaX:focusX;
    const endY=F.where==='behind'?cy+yR[i]:cy;
    h+=seg(c[0],c[1],endX,endY,'#2563eb',2,null,true)+arrow(c[0],c[1],endX,endY,'#2563eb',0.58);
    if(F.where==='front'){
      // 焦点后继续发散到视网膜，教材说「到达视网膜时已经不是一点而是模糊光斑」
      h+=seg(focusX,cy,retinaX,cy+yR[i],'#2563eb',1.6);
    }
    if(F.where==='behind'){
      // 光还没会聚成一点就到了视网膜，之后只画辅助延长线（教材原句的可视化）
      h+=seg(retinaX,cy+yR[i],focusX,cy,'#2563eb',1.4,'5 5');
    }
  }
  h+='</g>';
  // 只有凹透镜（发散）才把折射后光线的反向延长线收回物侧表观点；凸透镜不画，避免物理误导
  if(F.glass==='concave'){
    const appX=glassX-112,yA=h0*gScale*0.34;
    h+=`<g data-eye-extension="1">`
      +seg(glassX,cy-h0*gScale,appX,cy-yA,'#94a3b8',1.2,'4 5')
      +seg(glassX,cy+h0*gScale,appX,cy+yA,'#94a3b8',1.2,'4 5')
      +`<circle cx="${appX}" cy="${cy}" r="3" fill="none" stroke="#94a3b8" stroke-width="1.2"/>`
      +text(appX-4,cy-100,'辅助线（反向延长）· 示意','#94a3b8',10,'end')+`</g>`;
  }

  /* 会聚点与视网膜上的光斑 */
  h+=`<circle data-eye-focus="1" data-eye-focus-x="${f(focusX)}" cx="${f(focusX)}" cy="${cy}" r="${onRetina?7:5}" fill="${onRetina?'#16a34a':'#f59e0b'}" stroke="#fff" stroke-width="2"/>`;
  const spot=Math.min(46,Math.abs(yR[0]));
  if(onRetina){
    h+=`<g data-eye-blur-spot="1" data-eye-blur-dots="0"><circle cx="${retinaX}" cy="${cy}" r="6" fill="#16a34a"/></g>`;
  }else{
    let dots='';
    for(let i=-2;i<=2;i++)dots+=`<circle cx="${f(retinaX+2)}" cy="${f(cy+i*spot/2)}" r="3.4" fill="#dc2626" opacity=".8"/>`;
    h+=`<g data-eye-blur-spot="1" data-eye-blur-dots="5" data-eye-blur-h="${f(spot)}">${dots}</g>`;
    h+=`<rect x="${retinaX-10}" y="${f(cy-spot-6)}" width="20" height="${f(spot*2+12)}" rx="8" fill="#dc2626" opacity=".13"/>`;
  }
  /* 现象文字统一放画布顶部空白区，不压光线、器材与标注；措辞用教材原句 */
  h+=`<g data-eye-phenomenon="1" data-eye-phenomenon-where="${F.where}">`
    +text(480,40,F.where==='on'?'像正好成在视网膜上 · 看得清'
      :F.where==='front'?'像成在视网膜前 · 到达视网膜时是一个模糊的光斑'
      :'光还没有会聚成一点就到达视网膜 · 形成模糊光斑',
      F.clear?'#16a34a':'#dc2626',15,'middle','700')
    +text(480,62,'会聚点在视网膜'+(F.where==='on'?'上':F.where==='front'?'前':'后')
      +'　凹透镜使光线发散、凸透镜使光线会聚（像素位置为课堂示意）','#64748b',11)
    +`</g>`;

  /* 教材构造图的六个结构名称，从锚点引线到文字 */
  h+=`<g data-eye-labels="1">`
    +tagLine('角膜',lensX-46,cy-70,250,120,'end')
    +tagLine('晶状体',lensX+lw,cy-6,500,116,'start')
    +tagLine('睫状体',lensX+cw,cy-84,500,148,'start')
    +tagLine('虹膜／瞳孔',lensX+2,cy-G.pupilH,500,180,'start')
    +tagLine('视网膜',retinaX-6,cy-G.globeRY*0.72,760,62,'start')
    +tagLine('视神经',G.globeX+250,cy+36,830,392,'start')
    +tagLine('玻璃体',G.globeX+70,cy+96,700,404,'start')
    +`</g>`;

  /* 右下「眼中所见」：教材说到达视网膜时是模糊的光斑，这里给看得见的结果 */
  const vx=20,vy=60;
  h+=`<g data-eye-view="1"><rect x="${vx}" y="${vy-32}" width="170" height="62" rx="8" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/>`
    +text(vx+8,vy-14,F.clear?'眼中所见 · 清晰':'眼中所见 · 模糊',F.clear?'#16a34a':'#dc2626',12,'start','700')
    +`<g filter="url(#ev-blur)"><text x="${vx+85}" y="${vy+22}" font-size="34" font-weight="700" fill="#1e293b" text-anchor="middle">E</text></g>`
    +`<text data-eye-view-blur="${f(blurPx)}" x="${vx+162}" y="${vy+22}" font-size="10" fill="#94a3b8" text-anchor="end">示意</text></g>`;

  h+=`<text data-eye-notice="1" x="20" y="506" font-size="11" fill="#94a3b8">${F.demo}</text>`;
  h+='</g>';
  return h;
}

registerElement('eyeVision',{
  name:'眼睛与眼镜（眼球剖面）',
  icon:eyeVisionIcon,
  paint:eyeVisionPaint,
  hit:{w:960,h:520}
});

/* 实验台页只认这一个画法入口：按元件注册表里的 paint 分发，宿主不写画法分支 */
function paintBoard(F,kind){
  const t=TYPES[kind||'eyeVision'];
  return t&&t.paint?t.paint(F):eyeVisionPaint(F);
}
function icon(key,ns){
  const t=TYPES[key];if(!t||!t.icon)return '';
  const s=t.icon();
  return ns&&ns!=='ev'?s.replace(/id="ev-/g,'id="'+ns+'-').replace(/url\(#ev-/g,'url(#'+ns+'-'):s;
}

/* ---------- 5.1 演示：两种透镜对光的作用（第 2 种光学元件） ---------- */
const LA={cy:270,srcX:110,lensX:430,h:62};
function lensActionIcon(){
  return `<g><line x1="2" y1="12" x2="28" y2="12" stroke="#dc2626" stroke-width="2"/>`
    +`<line x1="2" y1="24" x2="28" y2="24" stroke="#dc2626" stroke-width="2"/>`
    +`<line x1="2" y1="36" x2="28" y2="36" stroke="#dc2626" stroke-width="2"/>`
    +`<path d="M32 6 Q44 24 32 42 Q20 24 32 6 Z" fill="#bfdbfe" stroke="#2563eb" stroke-width="2"/>`
    +`<line x1="44" y1="24" x2="72" y2="24" stroke="#2563eb" stroke-width="2"/>`
    +`<circle cx="68" cy="24" r="3.5" fill="#f59e0b"/></g>`;
}
function lensActionPaint(F){
  const cy=LA.cy,lx=LA.lensX,h=LA.h;
  const convex=F.lens==='convex';
  let s='';
  s+=`<defs><linearGradient id="la-glass" x1="0" y1="0" x2="1" y2="1">`
    +`<stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#bfdbfe"/><stop offset="1" stop-color="#93c5fd"/>`
    +`</linearGradient><radialGradient id="la-spot"><stop offset="0" stop-color="#fff7c2"/><stop offset="1" stop-color="#fbbf24"/></radialGradient></defs>`;
  s+=`<rect x="0" y="0" width="960" height="520" fill="#fff"/>`;
  s+=`<g data-la-rig="1" data-la-lens="${F.lens}" data-la-focus="${F.focusKind}">`;
  // 主光轴（虚线，不是真实光线，不带流动）
  s+=seg(50,cy,920,cy,'#cbd5e1',1.4,'6 6')+text(912,cy-9,'主光轴','#94a3b8',11,'end');
  // 平行光源／太阳光（想想做做）
  s+=`<g data-la-source="1"><rect x="40" y="${cy-h-22}" width="62" height="${h*2+44}" rx="6" fill="#f1f5f9" stroke="#64748b" stroke-width="2"/></g>`;
  if(F.ray==='parallel')[-h,0,h].forEach(y=>s+=`<circle cx="${LA.srcX}" cy="${cy+y}" r="3.5" fill="#dc2626"/>`);
  const srcName=F.sun?'太阳光（平行光）':(F.ray==='parallel'?'平行光源':'光源');
  const srcNote=F.sun?'想想做做：粗测焦距'
    :F.ray==='parallel'?'几束平行于主光轴的光'
    :F.ray==='center'?'过光心的光':(convex?'过物侧焦点的光':'射向虚焦点的光');
  s+=text(71,cy+h+46,srcName,'#475569',12);
  s+=text(71,cy+h+64,srcNote,'#94a3b8',10);
  // 透镜：中间厚／中间薄
  const lw=26;
  const lensPath=convex
    ? `M${lx} ${cy-h-24} Q${lx+lw} ${cy} ${lx} ${cy+h+24} Q${lx-lw} ${cy} ${lx} ${cy-h-24} Z`
    : `M${lx-lw} ${cy-h-24} Q${lx+2} ${cy} ${lx-lw} ${cy+h+24} L${lx+lw} ${cy+h+24} Q${lx-2} ${cy} ${lx+lw} ${cy-h-24} Z`;
  s+=`<path data-la-lens-body="1" data-la-shape="${convex?'convex':'concave'}" d="${lensPath}" fill="url(#la-glass)" stroke="#2563eb" stroke-width="3"/>`;
  s+=`<circle cx="${lx}" cy="${cy}" r="3.5" fill="#475569"/>`;
  s+=text(lx,cy+h+52,convex?'凸透镜（中间厚、边缘薄）':'凹透镜（中间薄、边缘厚）','#2563eb',12,'middle','700');
  s+=text(lx-14,cy-14,'O','#475569',13,'end');
  // 焦点与焦距（凸：实焦点在像侧；凹：虚焦点在物侧）
  /* 焦点标记要在光屏／白纸之后画：想想做做里焦点正落在白纸上，先画会被纸盖住 */
  const focusMark=`<g data-la-focus-mark="1" data-la-focus-x="${F.focusX}">`
    +`<circle cx="${F.focusX}" cy="${cy}" r="${convex?6:5}" fill="${convex?'#f59e0b':'none'}" stroke="${convex?'#b45309':'#94a3b8'}" stroke-width="2"/>`
    +text(F.screen==='focus'?F.focusX-14:F.focusX,cy-16,convex?'F（焦点）':'F（虚焦点）',
      convex?'#b45309':'#94a3b8',12,F.screen==='focus'?'end':'middle')
    +`</g>`;
  if(convex&&F.screen==='none'){
    s+=seg(lx+4,cy+h+72,F.focusX,cy+h+72,'#0284c7',1.4)
      +seg(lx+4,cy+h+66,lx+4,cy+h+78,'#0284c7',1.4)
      +seg(F.focusX,cy+h+66,F.focusX,cy+h+78,'#0284c7',1.4)
      +text((lx+F.focusX)/2,cy+h+66,'焦距 f（示意）','#0284c7',11);
  }
  // 光线全部来自内核帧；primary 带箭头与流动，extension 只画虚线
  s+=`<g data-la-rays="1" data-la-ray-mode="${F.ray}">`;
  F.rays.forEach(r=>{
    const [x1,y1]=r.from,[x2,y2]=r.to;
    if(r.kind==='extension')s+=seg(x1,y1,x2,y2,'#94a3b8',1.4,'5 5');
    else{
      const col=y1<cy-1?'#dc2626':y1>cy+1?'#2563eb':'#f59e0b';
      s+=seg(x1,y1,x2,y2,col,2,null,true)+arrow(x1,y1,x2,y2,col,0.55);
    }
  });
  s+='</g>';
  // 光屏／白纸：想做做里找最小最亮光斑
  if(F.screen!=='none'){
    s+=`<g data-la-screen="1" data-la-screen-x="${F.screenX}" data-la-min-bright="${F.minBright?1:0}">`
      +`<rect x="${F.screenX-8}" y="${cy-110}" width="16" height="220" rx="2" fill="#f8fafc" stroke="#475569" stroke-width="2"/>`
      +`<rect x="${F.screenX-4}" y="${cy-104}" width="8" height="208" fill="#cbd5e1" opacity=".7"/>`
      +`<circle cx="${F.screenX+2}" cy="${cy}" r="${F.spotR}" fill="url(#la-spot)" opacity="${F.minBright?1:.55}"/>`
      +text(F.screenX,cy-124,F.sun?'白纸':'光屏','#475569',12)
      +text(F.screenX,cy+138,F.minBright?'很小、很亮的光斑（焦点）':'光斑比焦点处大、不够亮','#b45309',11)
      +`</g>`;
  }else s+=`<g data-la-screen="none"></g>`;
  s+=focusMark;
  /* 课本：凸透镜两侧各有一个焦点、两侧焦距相等；「过焦点的光」用的是物侧那个 */
  if(F.needOtherFocus)s+=`<g data-la-focus-other="1" data-la-focus-other-x="${F.otherFocusX}">`
    +`<circle cx="${F.otherFocusX}" cy="${cy}" r="5" fill="none" stroke="#b45309" stroke-width="2"/>`
    +text(F.otherFocusX,cy+30,'F（物侧焦点，两侧焦距相等）','#b45309',11)
    +`</g>`;
  // 现象文字用教材原句
  s+=`<g data-la-phenomenon="1">`
    +text(480,40,convex?'凸透镜对光有会聚作用，又叫会聚透镜':'凹透镜对光有发散作用，又叫发散透镜',
      convex?'#b45309':'#0284c7',15,'middle','700')
    +text(480,62,convex?`焦点 F · 焦距 f · ${F.specName} · 焦距越小，会聚作用越强`
      :'发散光的反向延长线相交于主光轴上的虚焦点 F（虚线是辅助线，不是真实光线）','#64748b',11)
    +`</g>`;
  s+=`<g data-la-labels="1">`
    +tagLine('光心 O',lx,cy,lx-90,cy-118,'end')
    +(convex?tagLine('焦点 F',F.focusX,cy-8,F.focusX+40,cy-70,'start'):'')
    +tagLine('透镜',lx+lw,cy-40,560,100,'start')
    +`</g>`;
  s+=`<text data-la-notice="1" x="20" y="506" font-size="11" fill="#94a3b8">${F.demo}</text>`;
  s+='</g>';
  return s;
}
registerElement('lensAction',{name:'平行光与两种透镜演示装置',icon:lensActionIcon,paint:lensActionPaint});

/* ---------- 5.2 演示：观察投影仪（第 3 种光学元件） ---------- */
function projectorIcon(){
  return `<g><rect x="18" y="30" width="30" height="6" fill="#fbbf24" stroke="#b45309"/>`
    +`<path d="M24 20 Q33 12 42 20 Q33 28 24 20" fill="#bfdbfe" stroke="#2563eb" stroke-width="2"/>`
    +`<line x1="33" y1="12" x2="33" y2="4" stroke="#0284c7" stroke-width="2"/>`
    +`<line x1="33" y1="4" x2="52" y2="4" stroke="#0284c7" stroke-width="2" transform="rotate(45 33 4)"/>`
    +`<rect x="58" y="6" width="8" height="28" fill="#e2e8f0" stroke="#475569"/></g>`;
}
function projectorPaint(F){
  const ax=330,filmY=430,mirrorY=150;
  let s='';
  s+=`<defs><linearGradient id="pj-lens" x1="0" y1="0" x2="1" y2="0">`
    +`<stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#bfdbfe"/><stop offset="1" stop-color="#93c5fd"/>`
    +`</linearGradient><linearGradient id="pj-screen" x1="0" y1="0" x2="1" y2="0">`
    +`<stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#e2e8f0"/></linearGradient></defs>`;
  s+=`<rect x="0" y="0" width="960" height="520" fill="#fff"/>`;
  s+=`<g data-pj-rig="1" data-pj-mirror="${F.mirror}" data-pj-film="${F.film}" data-pj-lens-dist="${F.lensDist}">`;
  // 教材现象文字：取下平面镜的第一步不该还写着「平面镜改变光的传播方向」
  s+=`<g data-pj-phenomenon="1" data-pj-step="${F.mirror==='on'?'mirror':'ceiling'}">`
    +text(480,38,F.mirror==='on'
      ?'投影片经凸透镜成倒立、放大的实像，平面镜改变光的传播方向'
      :'取下平面镜：投影片经凸透镜在天花板上成倒立、放大的实像','#b45309',15,'middle','700')
    +text(480,60,`${F.filmName} · ${F.lensName} · 放大 ${F.m} 倍 · 像距 ${F.v}（示意）`,'#64748b',11)
    +`</g>`;
  // 装置：光源 → 凹面镜 → 螺纹透镜（聚光）→ 载物台投影片 → 凸透镜镜头
  s+=`<g data-pj-device="1">`;
  s+=`<ellipse cx="${ax}" cy="468" rx="70" ry="10" fill="#fde68a" opacity=".8"/>`;
  s+=`<path d="M${ax-64} 462 Q${ax} 486 ${ax+64} 462" fill="none" stroke="#f59e0b" stroke-width="3"/>`;
  s+=text(ax+82,474,'凹面镜（增强照在投影片上的光）','#b45309',11,'start');
  s+=`<rect x="${ax-70}" y="448" width="140" height="10" rx="3" fill="#e0f2fe" stroke="#0284c7" stroke-width="1.6"/>`;
  [-40,-20,0,20,40].forEach(o=>s+=`<path d="M${ax+o-5} 448 Q${ax+o} 440 ${ax+o+5} 448" fill="none" stroke="#0284c7" stroke-width="1.2"/>`);
  s+=text(ax+82,456,'螺纹透镜（聚光）','#0284c7',11,'start');
  s+=`<rect x="${ax-72}" y="${filmY}" width="144" height="9" rx="2" fill="#cbd5e1" stroke="#475569" stroke-width="1.6"/>`;
  s+=text(ax-84,filmY+6,'载物台','#475569',11,'end');
  s+=`</g>`;
  // 投影片：正放／倒放的箭头，倒放时屏幕上的像才正立
  const up=F.film==='inverted'?-1:1;
  /* 倒放只是把投影片翻个面，箭头仍在载物台上方，不能画到螺纹透镜里去 */
  const inv=up<0,tip=inv?filmY:filmY-30,shoulder=inv?filmY-16:filmY-14,tail=inv?filmY-30:filmY;
  s+=`<g data-pj-film-mark="1" data-pj-film-dir="${up}">`
    +`<path d="M${ax} ${tip} L${ax-13} ${shoulder} L${ax-5} ${shoulder} L${ax-5} ${tail} L${ax+5} ${tail} L${ax+5} ${shoulder} L${ax+13} ${shoulder} Z" fill="#dc2626" stroke="#991b1b" stroke-width="1.5"/>`
    +text(ax+84,filmY-8,F.filmName,'#dc2626',12,'start','700')
    +`</g>`;
  // 凸透镜镜头（上下伸缩真的改物距）
  s+=`<g data-pj-lens="1" data-pj-lens-y="${F.lensY}">`
    +`<path d="M${ax-58} ${F.lensY} Q${ax} ${F.lensY-16} ${ax+58} ${F.lensY} Q${ax} ${F.lensY+16} ${ax-58} ${F.lensY} Z" fill="url(#pj-lens)" stroke="#2563eb" stroke-width="2.6"/>`
    +text(ax-70,F.lensY+4,'凸透镜（镜头）','#2563eb',11,'end')
    +`</g>`;
  // 光路全部来自内核帧：三个物点各两条孔径光线，按 band 分色，反射前后连成一条折线
  const tone=['#dc2626','#f59e0b','#2563eb'];
  s+=`<g data-pj-rays="1" data-pj-out-rays="${F.mirrorRays}" data-pj-ceiling-rays="${F.ceilingRays}">`;
  F.rays.forEach(r=>{
    const [x1,y1]=r.from,[x2,y2]=r.to;
    const col=r.stage==='source'?'#f59e0b':tone[r.band+1];
    /* 多路光线若沿用 8 14 的碎虚线，19 段会糊成一片；这里把流动段拉长成「长线＋短间隔」，
     * 方向箭头只给射向像面的那一段，避免每个折点都插一个箭头。 */
    s+=`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="${r.stage==='out'?2:1.5}"`
      +` class="ray-flow" style="stroke-dasharray:20 9"/>`
      +(r.stage==='out'||r.stage==='ceiling'?arrow(x1,y1,x2,y2,col,0.62):'');
  });
  s+='</g>';
  // 45° 平面镜：装回时折向屏幕，取下时露出天花板
  if(F.mirror==='on'){
    s+=`<g data-pj-mirror="1">`
      +`<line x1="${ax-44}" y1="${mirrorY+44}" x2="${ax+44}" y2="${mirrorY-44}" stroke="#64748b" stroke-width="7" stroke-linecap="round"/>`
      +`<line x1="${ax-44}" y1="${mirrorY+44}" x2="${ax+44}" y2="${mirrorY-44}" stroke="#e2e8f0" stroke-width="2.5"/>`
      +text(ax+62,mirrorY-52,'平面镜（改变光的传播方向）','#475569',11,'start')
      +`</g>`;
    // 屏幕（相当于光屏）随像距左右移动
    s+=`<g data-pj-screen="1" data-pj-screen-x="${F.screenX}" data-pj-screen-rays="${F.mirrorRays}">`
      +`<rect x="${F.screenX}" y="50" width="16" height="340" rx="2" fill="url(#pj-screen)" stroke="#475569" stroke-width="2"/>`
      +text(F.screenX+26,96,'屏幕','#475569',11,'start')
      +`</g>`;
    // 屏幕上的像：中心就是反射后的水平光轴，半高与三组会聚点的分布同源
    const iUp=F.screenUpright?1:-1;   // 屏幕竖直，箭头朝上为「正立」
    const cyImg=F.imageY,hh=F.imageH/2;
    s+=`<g data-pj-image="1" data-pj-image-h="${F.imageH}" data-pj-image-y="${cyImg}" data-pj-image-upright="${F.screenUpright?1:0}">`
      +`<path d="M${F.screenX-14} ${cyImg-hh*iUp} L${F.screenX-30} ${cyImg-hh*0.55*iUp} L${F.screenX-21} ${cyImg-hh*0.55*iUp} L${F.screenX-21} ${cyImg+hh*iUp} L${F.screenX-7} ${cyImg+hh*iUp} L${F.screenX-7} ${cyImg-hh*0.55*iUp} L${F.screenX+2} ${cyImg-hh*0.55*iUp} Z" fill="#ea580c" stroke="#fff" stroke-width="2" opacity=".95"/>`
      +text(F.screenX-14,cyImg+hh+26,F.screenUpright?'屏幕上的像：正立、放大':'屏幕上的像：倒立、放大','#b45309',11,'middle','700')
      +`</g>`;
  }else{
    const ceilY=OpticsEngine.PROJECTOR_VIEW.ceilingY;
    s+=`<g data-pj-ceiling="1" data-pj-ceiling-y="${ceilY}"><line x1="120" y1="${ceilY}" x2="620" y2="${ceilY}" stroke="#94a3b8" stroke-width="5"/>`
      +text(370,ceilY-10,'天花板（取下平面镜后像落在这里）','#475569',12)
      +`<rect x="${ax-F.imageH/2}" y="${ceilY+6}" width="${F.imageH}" height="${Math.max(30,F.imageH*0.6)}" rx="4" fill="#fef3c7" stroke="#f59e0b" stroke-width="2"/>`
      +text(ax+F.imageH/2+14,ceilY+6+F.imageH*0.35,'清晰的像：观察像的大小、正倒','#b45309',11,'start')
      +`</g>`;
  }
  /* 三色会聚点最后画，压在屏幕白边／橙色像箭头／天花板像框之上，
   * 学生才看得见「每组两条光线各自会聚成一个像点」，不是贴在光路上的装饰。 */
  s+=`<g data-pj-focus-points="1">`+F.imagePoints.map(pt=>
    `<circle data-pj-focus-point="${pt.band}" cx="${pt.x}" cy="${pt.y}" r="4.5" fill="${tone[pt.band+1]}" stroke="#fff" stroke-width="1.5"/>`).join('')+`</g>`;
  s+=`<g data-pj-labels="1">`
    +tagLine('镜头相当于凸透镜',ax+58,F.lensY,520,F.lensY+46,'start')
    +`</g>`;
  /* 示意说明按两行写，长句不会被右边界裁掉 */
  const nd=F.demo,n1=nd.slice(0,60),n2=nd.slice(60);
  s+=`<g data-pj-notice="1">`+text(20,500,n1,'#94a3b8',11,'start')+text(20,514,n2,'#94a3b8',11,'start')+`</g>`;
  s+='</g>';
  return s;
}
registerElement('projector',{name:'投影仪成像原理演示装置',icon:projectorIcon,paint:projectorPaint});


/* ---------- 第八十三节：第四章三套教材装置（MVC 的 V 层） ----------
 * 只画 optics-engine.js 给的那一帧：光线、器材、遮挡、虚像都由帧里的数值决定。
 * 三行 registerElement；实验台页和自由搭建元件库共用同一份 paint()/icon()。 */

function stIcon(){
  return `<g><rect x="6" y="10" width="60" height="44" rx="3" fill="#dbeafe" stroke="#64748b" stroke-width="2"/>`
    +`<line x1="6" y1="10" x2="66" y2="10" stroke="#2563eb" stroke-width="2"/>`
    +`<line x1="2" y1="22" x2="70" y2="22" stroke="#dc2626" stroke-width="2"/>`
    +`<line x1="2" y1="34" x2="70" y2="34" stroke="#dc2626" stroke-width="2"/>`
    +`<line x1="2" y1="46" x2="70" y2="46" stroke="#dc2626" stroke-width="2"/></g>`;
}
function stArrowOn(pts,color){
  const k=Math.max(1,Math.floor(pts.length*0.55));
  return arrow(pts[k-1][0],pts[k-1][1],pts[k][0],pts[k][1],color,0.5);
}
function straightLinePaint(F){
  const V=OpticsEngine.STRAIGHT_VIEW;
  const side=F.sideEntry,glass=F.medium==='glass';
  const fill=glass?'url(#st-glass)':(F.medium==='sugarUneven'?'url(#st-sugar)':'url(#st-water)');
  let s=`<g data-st-rig="1" data-st-uniform="${F.uniform?1:0}" data-st-step="${F.step}"`
    +` data-st-medium="${F.medium}" data-st-bend="${F.bend}" data-st-angle="${F.angle}"`
    +` data-st-air-rays="${F.airRays.length}" data-st-medium-rays="${F.mediumRays.length}"`
    +` data-st-ref-rays="${F.referenceRays.length}" data-st-exit-rays="${F.exitRays.length}"`
    +` data-st-refract="${F.refractAngle}">`;
  s+=`<defs>`
    +`<linearGradient id="st-water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eff6ff"/><stop offset="1" stop-color="#bfdbfe"/></linearGradient>`
    +`<linearGradient id="st-glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="0.5" stop-color="#e0f2fe"/><stop offset="1" stop-color="#bae6fd"/></linearGradient>`
    +`<linearGradient id="st-sugar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eff6ff"/><stop offset="1" stop-color="#fcd34d"/></linearGradient>`
    +`<linearGradient id="st-metal" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#94a3b8"/><stop offset="1" stop-color="#475569"/></linearGradient>`
    +`</defs>`;
  s+=text(24,32,'想想做做 探究光的直线传播 · 人教版 2024 八上 4.1','#1e293b',16,'start','700');
  s+=text(24,54,F.stepName+'；'+F.mediumName+'；激光'+(side?'从侧壁水平照射':'从上方斜射，入射 '+F.angle+'°'),'#64748b',11,'start');
  /* 器材：玻璃水槽／玻璃砖 */
  if(glass){
    s+=`<rect x="280" y="170" width="380" height="170" rx="4" fill="${fill}" stroke="#64748b" stroke-width="3"/>`;
    s+=text(690,152,'玻璃砖（磨砂面让光路看得见）','#475569',11,'start');
    s+=seg(280,340,660,340,'#64748b',3);
    s+=text(655,358,'下表面','#64748b',11,'end');
  }else{
    s+=`<rect x="${V.tankX}" y="${V.surfaceY}" width="${V.tankW}" height="${V.bottomY-V.surfaceY}" rx="3" fill="${fill}" stroke="#64748b" stroke-width="3"/>`;
    s+=seg(V.tankX,V.surfaceY,V.tankX+V.tankW,V.surfaceY,'#2563eb',2);
    s+=text(V.tankX+8,V.surfaceY-8,'介质表面','#2563eb',11,'start');
    if(F.medium==='sugarUneven'){
      for(let k=1;k<6;k++){
        const y=V.surfaceY+(V.bottomY-V.surfaceY)*k/6;
        s+=seg(V.tankX+3,y,V.tankX+V.tankW-3,y,'#b45309',1,'4 6');
      }
      s+=text(V.tankX+V.tankW-10,V.bottomY-12,'下层浓、上层淡（没搅匀）','#92400e',11,'end');
    }
    s+=text(V.tankX+V.tankW/2,V.bottomY+24,'玻璃水槽','#475569',12);
  }
  /* 空气中入射段 + 激光笔 */
  F.airRays.forEach(r=>{
    s+=seg(r.from[0],r.from[1],r.to[0],r.to[1],'#f59e0b',2.5,null,true)
      +arrow(r.from[0],r.from[1],r.to[0],r.to[1],'#f59e0b',0.62);
    s+=`<rect x="${r.from[0]-5}" y="${r.from[1]-9}" width="26" height="9" rx="2" fill="url(#st-metal)" stroke="#334155" stroke-width="1"/>`;
  });
  if(side){
    V.sideY.forEach(y=>{
      s+=`<rect x="${V.tankX-26}" y="${y-5}" width="26" height="10" rx="2" fill="url(#st-metal)" stroke="#334155" stroke-width="1"/>`;
    });
    s+=text(V.tankX-6,212,'激光笔（侧壁水平照射）','#475569',11,'end');
  }
  /* 对照：如果介质均匀，本该走这条直线 */
  F.referenceRays.forEach(r=>{
    s+=seg(r.from[0],r.from[1],r.to[0],r.to[1],'#94a3b8',1.5,'6 6');
  });
  if(F.referenceRays.length)s+=text(740,200,'灰虚线：若均匀的直线（对照）','#94a3b8',10.5,'start');
  /* 介质内部真实径迹：按射线方程／Snell 逐段推进的折线 */
  F.mediumRays.forEach(r=>{
    const pts=r.points.map(p=>f(p[0])+','+f(p[1])).join(' ');
    s+=`<polyline data-st-ray="${r.band}" data-st-ray-bend="${r.bend}" points="${pts}" fill="none"`
      +` stroke="#dc2626" stroke-width="2.6" class="ray-flow" style="stroke-dasharray:20 9"/>`;
    s+=stArrowOn(r.points,'#dc2626');
    s+=`<circle cx="${f(r.points[r.points.length-1][0])}" cy="${f(r.points[r.points.length-1][1])}" r="3" fill="#dc2626"/>`;
  });
  F.exitRays.forEach(r=>{
    s+=seg(r.from[0],r.from[1],r.to[0],r.to[1],'#2563eb',2.5,null,true)
      +arrow(r.from[0],r.from[1],r.to[0],r.to[1],'#2563eb',0.6);
  });
  if(glass)s+=text(930,452,'出射光与入射光平行','#2563eb',11,'end');
  /* 法线、入射角／折射角只在上方斜射时标注 */
  if(!side){
    const x=V.centerX;
    s+=seg(x,V.surfaceY-58,x,V.surfaceY+58,'#64748b',1.2,'5 5');
    s+=text(x+8,V.surfaceY-48,'法线','#64748b',11,'start');
    s+=text(x-58,V.surfaceY-22,'i = '+F.angle+'°','#b45309',12,'end');
    s+=text(x+58,V.surfaceY+40,'r = '+F.refractAngle+'°','#dc2626',12,'start');
  }
  /* 现象卡：直／弯与教材结论分开写，不印成学生要抄的答案 */
  s+=`<rect x="700" y="410" width="238" height="100" rx="8" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/>`;
  s+=text(714,430,'这一步看到什么','#334155',12,'start','700');
  s+=text(714,452,F.uniform?'三束光的径迹都是直的':'三束水平光的径迹弯了','#dc2626',12,'start','700');
  s+=text(714,474,'末端偏离直线 '+F.bend+' 像素（示意）','#475569',11,'start');
  s+=text(714,496,'i '+F.angle+'° → r '+F.refractAngle+'°（Snell）','#475569',11,'start');
  const d=F.demo,n1=d.slice(0,58),n2=d.slice(58,116),n3=d.slice(116);
  s+=`<g data-st-notice="1">`+text(20,486,n1,'#94a3b8',11,'start')+text(20,502,n2,'#94a3b8',11,'start')
    +text(20,516,n3,'#94a3b8',11,'start')+`</g>`;
  return s+'</g>';
}
registerElement('straightLine',{name:'光的直线传播演示装置（水槽／玻璃砖／浓糖水）',icon:stIcon,paint:straightLinePaint,hit:{w:960,h:520}});

function dfIcon(){
  return `<g><line x1="6" y1="46" x2="72" y2="46" stroke="#64748b" stroke-width="3"/>`
    +`<line x1="16" y1="8" x2="42" y2="46" stroke="#f59e0b" stroke-width="2"/>`
    +`<line x1="34" y1="8" x2="60" y2="46" stroke="#f59e0b" stroke-width="2"/>`
    +`<line x1="42" y1="46" x2="68" y2="8" stroke="#dc2626" stroke-width="2"/>`
    +`<line x1="60" y1="46" x2="86" y2="8" stroke="#dc2626" stroke-width="2"/></g>`;
}
function dfEye(x,y,on,label,anchor){
  return `<g${on?' data-df-eye-on="1"':''} opacity="${on?1:0.45}">`
    +`<ellipse cx="${f(x)}" cy="${f(y)}" rx="15" ry="9" fill="#fff" stroke="#334155" stroke-width="1.8"/>`
    +`<circle cx="${f(x)}" cy="${f(y)}" r="4" fill="${on?'#2563eb':'#94a3b8'}"/>`
    +`<rect x="${f(x-52)}" y="${f(y-29)}" width="104" height="18" rx="3" fill="#fff"/>`
    +text(x,y-16,label,on?'#1d4ed8':'#94a3b8',11,anchor||'middle',on?'700':'400')+`</g>`;
}
function diffusePaint(F){
  const V=OpticsEngine.DIFFUSE_VIEW;
  let s=`<g data-df-rig="1" data-df-surface="${F.surface}" data-df-rough="${F.rough?1:0}"`
    +` data-df-view="${F.view}" data-df-angle="${F.angle}" data-df-in-rays="${F.incidentRays.length}"`
    +` data-df-out-rays="${F.reflectedRays.length}" data-df-spread="${F.spread}"`
    +` data-df-law="${F.lawOK?1:0}" data-df-glare="${F.glare?1:0}" data-df-dark="${F.dark?1:0}"`
    +` data-df-seen-from-all="${F.seenFromAll?1:0}">`;
  s+=`<defs><linearGradient id="df-body" x1="0" y1="0" x2="0" y2="1">`
    +`<stop offset="0" stop-color="#e2e8f0"/><stop offset="1" stop-color="#94a3b8"/></linearGradient>`
    +`<linearGradient id="df-paper" x1="0" y1="0" x2="0" y2="1">`
    +`<stop offset="0" stop-color="#fffbeb"/><stop offset="1" stop-color="#fde68a"/></linearGradient></defs>`;
  s+=text(24,32,'镜面反射和漫反射 · 人教版 2024 八上 4.2','#1e293b',16,'start','700');
  s+=text(24,54,F.surfaceName+'；'+F.viewName+'；入射角 '+F.angle+'°','#64748b',11,'start');
  /* 器材：表面本体与微观凹凸 */
  const L=V.left-40,R=V.right+40,path=F.facets.map((fc,i)=>(i?'L':'M')+f(fc.a[0])+' '+f(fc.a[1])).join(' ')
    +' L'+f(F.facets[F.facets.length-1].b[0])+' '+f(F.facets[F.facets.length-1].b[1]);
  s+=`<path d="${path} L${R} 420 L${L} 420 Z" fill="${F.rough?'url(#df-paper)':'url(#df-body)'}" stroke="none"/>`;
  s+=`<path data-df-surface-line="1" d="${path}" fill="none" stroke="${F.rough?'#b45309':'#475569'}"`
    +` stroke-width="${F.rough?2.6:5}" stroke-linejoin="round"/>`;
  if(!F.rough){
    for(let x=L+8;x<R;x+=22)s+=seg(x,V.surfaceY-1,x-9,V.surfaceY-11,'#94a3b8',1);
    s+=text(L+14,V.surfaceY+34,'平整光滑（各点法线平行）','#475569',11,'start');
  }else{
    s+=text(L+14,V.surfaceY+34,'显微镜下凹凸不平（各点法线方向不同）','#92400e',11,'start');
  }
  /* 每束入射光与反射光；短虚线是入射点的局部法线 */
  F.incidentRays.forEach((r,i)=>{
    s+=seg(r.from[0],r.from[1],r.to[0],r.to[1],'#f59e0b',2.3,null,true)
      +arrow(r.from[0],r.from[1],r.to[0],r.to[1],'#f59e0b',0.62);
    const out=F.reflectedRays[i];
    if(!out)return;
    const col=F.rough?'#dc2626':'#2563eb';
    s+=`<line data-df-out-ray="${i}" data-df-angle-in="${r.angleIn}" data-df-angle-out="${out.angleOut}"`
      +` x1="${f(out.from[0])}" y1="${f(out.from[1])}" x2="${f(out.to[0])}" y2="${f(out.to[1])}"`
      +` stroke="${col}" stroke-width="2.3" class="ray-flow" style="stroke-dasharray:20 9"/>`;
    s+=arrow(out.from[0],out.from[1],out.to[0],out.to[1],col,0.58);
    const fc=F.facets[out.facet];
    if(fc){
      const n=fc.n;
      s+=`<line data-df-normal="${i}" x1="${f(out.from[0])}" y1="${f(out.from[1])}"`
        +` x2="${f(out.from[0]-n[0]*34)}" y2="${f(out.from[1]-n[1]*34)}"`
        +` stroke="#64748b" stroke-width="1.1" stroke-dasharray="4 4"/>`;
      if(i===2)s+=text(out.from[0]-n[0]*40,out.from[1]-n[1]*40-4,'法线 n','#64748b',10,'middle');
    }
  });
  s+=`<g data-df-normals="1" data-df-normal-count="${F.incidentRays.length}"></g>`;
  /* 观察者：迎着反射光／侧面／各方向 */
  s+=dfEye(F.observers.toward[0],F.observers.toward[1],F.view==='toward','迎着反射光');
  s+=dfEye(F.observers.side[0],F.observers.side[1],F.view==='side','从侧面');
  F.aroundPts.forEach((p,i)=>{
    s+=`<circle data-df-around="${i}" cx="${f(p[0])}" cy="${f(p[1])}" r="${F.view==='around'?5:3}"`
      +` fill="${F.view==='around'?'#2563eb':'#cbd5e1'}" stroke="#64748b" stroke-width="1"/>`;
  });
  if(F.view==='around')s+=text(480,66,'从各个方向看（五个观察点）','#1d4ed8',11,'middle','700');
  /* 现象卡：只写观察结果，不把结论句印成答案 */
  s+=`<rect x="700" y="428" width="238" height="88" rx="8" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/>`;
  s+=text(714,448,'这一步看到什么','#334155',12,'start','700');
  const feel=F.glare?'迎着反射光很刺眼':F.dark?'从侧面看比较暗':F.rough?'各方向都被照亮，不刺眼':'只在反射方向看得见';
  s+=text(714,470,feel,F.glare?'#dc2626':'#1d4ed8',12,'start','700');
  s+=text(714,490,'反射方向分布 '+F.spread+'°（示意）','#475569',11,'start');
  s+=text(714,508,'入射＝反射：误差 '+F.maxLawError+'°','#475569',11,'start');
  const d=F.demo,n1=d.slice(0,58),n2=d.slice(58);
  s+=`<g data-df-notice="1">`+text(20,486,n1,'#94a3b8',11,'start')+text(20,502,n2,'#94a3b8',11,'start')+`</g>`;
  return s+'</g>';
}
registerElement('diffuse',{name:'镜面反射与漫反射演示装置（平行光／微面／观察方向）',icon:dfIcon,paint:diffusePaint,hit:{w:960,h:520}});

function crIcon(){
  return `<g><path d="M8 14 L64 14 L56 48 L16 48 Z" fill="#f1f5f9" stroke="#64748b" stroke-width="2"/>`
    +`<rect x="8" y="26" width="56" height="22" fill="#bfdbfe"/>`
    +`<ellipse cx="28" cy="44" rx="7" ry="3" fill="#f59e0b" stroke="#b45309"/>`
    +`<line x1="28" y1="44" x2="60" y2="26" stroke="#dc2626" stroke-width="2"/>`
    +`<line x1="60" y1="26" x2="86" y2="8" stroke="#2563eb" stroke-width="2"/></g>`;
}
function coinPaint(F){
  const V=OpticsEngine.COIN_VIEW,c=V.coin,e=V.eye;
  const bowl=`M${V.left} ${V.rimY} L${V.bottomLeft} ${V.bottomY} L${V.bottomRight} ${V.bottomY} L${V.right} ${V.rimY}`;
  let s=`<g data-cr-rig="1" data-cr-water="${F.water}" data-cr-eye="${F.eye}"`
    +` data-cr-visible="${F.visible?1:0}" data-cr-blocked="${F.blockedByRim?1:0}"`
    +` data-cr-rise="${F.rise}" data-cr-i="${F.iDeg==null?'':F.iDeg}" data-cr-r="${F.rDeg==null?'':F.rDeg}"`
    +` data-cr-water-y="${F.waterY}" data-cr-virtual="${F.dashedBack?1:0}">`;
  s+=`<defs>`
    +`<linearGradient id="cr-bowl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#cbd5e1"/></linearGradient>`
    +`<linearGradient id="cr-water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dbeafe"/><stop offset="1" stop-color="#93c5fd"/></linearGradient>`
    +`<radialGradient id="cr-coin"><stop offset="0" stop-color="#fde68a"/><stop offset="1" stop-color="#d97706"/></radialGradient>`
    +`<clipPath id="cr-bowl-clip"><path d="${bowl} Z"/></clipPath>`
    +`</defs>`;
  s+=text(24,32,'问题 让硬币出现（想想议议 茶碗藏硬币）· 人教版 2024 八上 4.4','#1e293b',16,'start','700');
  s+=text(24,54,F.eyeName+'；水位 '+F.water+'%；（眼睛与杯子的位置保持不变）','#64748b',11,'start');
  /* 碗：碗沿＋碗壁 */
  s+=`<path d="${bowl} Z" fill="url(#cr-bowl)" stroke="#475569" stroke-width="3"/>`;
  s+=seg(V.left-12,V.rimY,V.right+12,V.rimY,'#475569',4);
  s+=text(V.left-16,V.rimY-8,'碗沿','#475569',12,'end');
  /* 水：只画在碗内（clipPath），水位由内核一帧给出 */
  if(F.water>0){
    s+=`<g clip-path="url(#cr-bowl-clip)">`
      +`<rect x="${V.left-10}" y="${f(F.waterY)}" width="${V.right-V.left+20}" height="${V.bottomY-F.waterY+4}" fill="url(#cr-water)" opacity=".78"/>`
      +`</g>`;
    s+=`<line data-cr-surface="1" x1="${V.bottomLeft}" y1="${f(F.waterY)}" x2="${V.bottomRight}" y2="${f(F.waterY)}"`
      +` stroke="#2563eb" stroke-width="2"/>`;
    s+=text(V.right+16,F.waterY-6,'水面','#2563eb',11,'start');
  }
  /* 硬币与它的虚像 */
  s+=`<ellipse cx="${c.x}" cy="${c.y}" rx="${c.r}" ry="5" fill="url(#cr-coin)" stroke="#b45309" stroke-width="1.5"/>`;
  s+=text(c.x-26,c.y+20,'硬币','#b45309',11,'end');
  if(F.dashedBack&&F.visible){
    s+=`<ellipse data-cr-virtual-coin="1" cx="${c.x}" cy="${f(F.virtualY)}" rx="${c.r}" ry="5"`
      +` fill="none" stroke="#2563eb" stroke-width="2" stroke-dasharray="5 4"/>`;
    s+=text(c.x-26,F.virtualY+4,'看起来变浅的虚像','#2563eb',11,'end');
  }
  /* 眼睛 */
  s+=`<g data-cr-eye-icon="1"><ellipse cx="${e.x}" cy="${F.eyeY}" rx="19" ry="11" fill="#fff" stroke="#334155" stroke-width="2"/>`
    +`<circle cx="${e.x-4}" cy="${F.eyeY}" r="5" fill="#2563eb"/></g>`;
  s+=text(e.x,F.eyeY-20,'眼睛（保持位置不变）','#334155',11,'middle');
  /* 空碗或水位不够：直线被碗沿挡住 */
  if(!F.visible){
    const A=F.directLine.from,B=F.directLine.to;
    s+=`<line data-cr-direct="1" x1="${f(A[0])}" y1="${f(A[1])}" x2="${f(B[0])}" y2="${f(B[1])}"`
      +` stroke="#94a3b8" stroke-width="2" stroke-dasharray="8 6"/>`;
    const hitY=F.directAtRim;
    s+=`<g data-cr-block="1"><circle cx="${V.right}" cy="${f(hitY)}" r="8" fill="none" stroke="#dc2626" stroke-width="2"/>`
      +seg(V.right-6,hitY-6,V.right+6,hitY+6,'#dc2626',2)
      +seg(V.right-6,hitY+6,V.right+6,hitY-6,'#dc2626',2)+`</g>`;
    s+=text(V.right+16,hitY+20,'被碗沿挡住（光沿直线传播）','#dc2626',11,'start');
  }
  /* 真实折射光路：水中段 → 水面折射段 → 反向延长虚线 */
  if(F.waterSegment){
    const a=F.waterSegment;
    s+=`<line data-cr-water-seg="1" x1="${f(a.from[0])}" y1="${f(a.from[1])}" x2="${f(a.to[0])}" y2="${f(a.to[1])}"`
      +` stroke="#dc2626" stroke-width="2.8" class="ray-flow" style="stroke-dasharray:20 9"/>`;
    s+=arrow(a.from[0],a.from[1],a.to[0],a.to[1],'#dc2626',0.6);
  }
  if(F.airSegment){
    const a=F.airSegment;
    s+=`<line data-cr-air-seg="1" x1="${f(a.from[0])}" y1="${f(a.from[1])}" x2="${f(a.to[0])}" y2="${f(a.to[1])}"`
      +` stroke="#2563eb" stroke-width="2.8" class="ray-flow" style="stroke-dasharray:20 9"/>`;
    s+=arrow(a.from[0],a.from[1],a.to[0],a.to[1],'#2563eb',0.6);
  }
  if(F.dashedBack){
    const a=F.dashedBack;
    s+=`<line data-cr-back="1" x1="${f(a.from[0])}" y1="${f(a.from[1])}" x2="${f(a.to[0])}" y2="${f(a.to[1])}"`
      +` stroke="#2563eb" stroke-width="1.6" stroke-dasharray="6 5"/>`;
  }
  if(F.sol){
    const xs=F.sol.xs;
    s+=seg(xs,F.waterY-48,xs,F.waterY+48,'#64748b',1.2,'5 5');
    s+=text(xs-10,F.waterY-56,'法线','#64748b',10,'end');
    s+=`<g data-cr-angles="1"><rect x="${f(xs-14)}" y="${f(F.waterY-54)}" width="152" height="22" rx="4"`
      +` fill="#fff" stroke="#e2e8f0" stroke-width="1"/>`
      +text(xs-6,F.waterY-38,'i '+F.iDeg+'° → r '+F.rDeg+'°','#334155',11,'start')+`</g>`;
    s+=text(xs,F.waterY+70,'水面出射点','#475569',10,'middle');
  }
  /* 现象卡 */
  s+=`<rect x="700" y="330" width="238" height="106" rx="8" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/>`;
  s+=text(714,352,'这一步看到什么','#334155',12,'start','700');
  s+=text(714,376,F.visible?(F.directVisible?'站着能直接看见硬币':'又看见硬币了'):'硬币还看不见','#1d4ed8',12,'start','700');
  s+=text(714,398,F.sol?'i = '+F.iDeg+'° → r = '+F.rDeg+'°（r > i）':'光沿直线被碗沿挡住','#475569',11,'start');
  s+=text(714,418,F.visible?'虚像升高 '+F.rise+' 像素（示意）':'临界角约 '+F.critical+'°','#475569',11,'start');
  const d=F.demo,n1=d.slice(0,58),n2=d.slice(58);
  s+=`<g data-cr-notice="1">`+text(20,486,n1,'#94a3b8',11,'start')+text(20,502,n2,'#94a3b8',11,'start')+`</g>`;
  return s+'</g>';
}
registerElement('coinReappear',{name:'让硬币出现演示装置（茶碗／倒水／碗沿遮挡／折射虚像）',icon:crIcon,paint:coinPaint,hit:{w:960,h:520}});

/* ================= 第八十四节：四套教材装置的画法（MVC 的 V） =================
 * 全部读 optics-engine.js 的同一帧；几何锚点 data-sc-* / data-rl-* / data-mi-* / data-ph-*
 * 供判据量。像素与颜色深浅都是课堂示意，画面底部两行如实写明。
 */
function f84card(x,y,w,hh,title,lines,tone){
  const col=tone==='warn'?'#fff7ed':tone==='blue'?'#eff6ff':'#f8fafc';
  const bd=tone==='warn'?'#fdba74':tone==='blue'?'#93c5fd':'#cbd5e1';
  let s=`<g data-f84-card="1"><rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(hh)}" rx="8" fill="${col}" stroke="${bd}" stroke-width="1.4"/>`;
  s+=text(x+12,y+21,title,'#1e293b',12,'start','700');
  (lines||[]).forEach((ln,i)=>{s+=text(x+12,y+42+i*18,ln,'#475569',11,'start')});
  return s+'</g>';
}
function f84notice(demo,extra){
  const a=(extra||'')+' '+demo;
  return `<g data-f84-notice="1">`+text(20,486,a.slice(0,72),'#94a3b8',11,'start')
    +text(20,502,a.slice(72,150),'#94a3b8',11,'start')+`</g>`;
}
function f84eye(x,y,label,on,labelDy){
  return `<g${on?' data-f84-eye-on="1"':''} opacity="${on?1:0.4}">`
    +`<ellipse cx="${f(x)}" cy="${f(y)}" rx="15" ry="9" fill="#fff" stroke="#475569" stroke-width="1.6"/>`
    +`<circle cx="${f(x)}" cy="${f(y)}" r="4.4" fill="#1e293b"/>`
    +text(x,y+(labelDy==null?26:labelDy),label,'#475569',11,'middle')+`</g>`;
}

/* ---------- 4.1 光的散射：清水／滴牛奶／烟雾／白纸衬底 ---------- */
function scIcon(){
  return `<g><rect x="8" y="12" width="62" height="44" rx="3" fill="#e0f2fe" stroke="#0284c7" stroke-width="1.6"/>`
    +`<line x1="2" y1="34" x2="22" y2="34" stroke="#dc2626" stroke-width="2.4"/>`
    +`<circle cx="34" cy="27" r="2.4" fill="#64748b"/><circle cx="48" cy="41" r="2.4" fill="#64748b"/>`
    +`<circle cx="57" cy="22" r="2.4" fill="#64748b"/></g>`;
}
function scatterPaint(F){
  const V=OpticsEngine.SCATTER_VIEW,T=V.tank;
  let s=`<g data-sc-rig="1" data-sc-step="${F.step}" data-sc-visible="${F.visible?1:0}">`;
  s+=`<rect x="0" y="0" width="960" height="520" fill="#f8fafc"/>`;
  /* 水槽与水面；清水里没有微粒，主光束也不「显形」 */
  s+=`<rect x="${f(T.x)}" y="${f(T.y)}" width="${f(T.w)}" height="${f(T.h)}" rx="6" fill="#e0f2fe" fill-opacity="${F.step==='smoke'?'0.18':'0.72'}" stroke="#7dd3fc" stroke-width="2"/>`;
  if(F.step==='smoke'){
    s+=`<rect x="${f(T.x)}" y="${f(T.y)}" width="${f(T.w)}" height="${f(T.h)}" rx="6" fill="#f1f5f9" fill-opacity=".55"/>`;
    s+=text(T.x+14,T.y+22,'换成有烟雾的空气','#475569',12,'start');
  }else{
    s+=seg(T.x,T.y+14,T.x+T.w,T.y+14,'#38bdf8',1.5);
    s+=text(T.x+14,T.y+30,F.step==='pure'?'清水':F.step==='milk'?'滴了几滴牛奶并搅匀的水（胶体）':'白纸衬底','#0369a1',12,'start');
  }
  if(F.step==='paper'){
    s+=`<rect x="${f(T.x+8)}" y="${f(T.y+34)}" width="${f(T.w-16)}" height="${f(T.h-46)}" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.4"/>`;
  }
  /* 激光笔与主光束：有微粒才画出可见径迹，清水里只留一条极淡的参照虚线 */
  s+=`<rect x="60" y="${f(V.laser.y-13)}" width="52" height="26" rx="4" fill="#334155" stroke="#1e293b" stroke-width="1.6"/>`;
  s+=`<rect x="110" y="${f(V.laser.y-7)}" width="9" height="14" rx="2" fill="#fca5a5"/>`;
  s+=text(86,V.laser.y-24,'激光笔','#334155',12,'middle');
  if(F.hasParticles){
    s+=seg(F.beam.x1,F.beam.y1,F.beam.x2,F.beam.y2,'#fde68a',7,'',true);
    s+=seg(F.beam.x1,F.beam.y1,F.beam.x2,F.beam.y2,F.side?'#60a5fa':'#fb923c',3,'',true);
    s+=arrow(F.beam.x1,F.beam.y1,F.beam.x2,F.beam.y2,'#dc2626',0.75);
  }else{
    s+=seg(F.beam.x1,F.beam.y1,F.beam.x2,F.beam.y2,'#cbd5e1',1.6,'6 8');
  }
  F.rays.forEach(r=>{s+=seg(r.x1,r.y1,r.x2,r.y2,r.band%2?'#93c5fd':'#c4b5fd',1.2)});
  F.dots.forEach((d,i)=>{
    s+=`<circle data-sc-dot="${i}" cx="${f(d.x)}" cy="${f(d.y)}" r="${f(d.r)}" fill="${d.band%2?'#60a5fa':'#a78bfa'}" opacity=".9"/>`;
  });
  s+=f84eye(T.x+T.w-38,T.y+T.h+38,'从侧面看',F.side&&F.visible,-20);
  s+=text(T.x+T.w-38,V.beamY+30,F.side?'':'迎着光看透过来的光','#475569',11,'end');
  /* 现象卡放右下空白，不压水槽 */
  s+=f84card(738,352,206,112,'这一步看到什么',[],'blue');
  s+=text(750,392,F.stepName.slice(0,18),'#1e293b',11,'start','700');
  s+=text(750,412,F.hasParticles?'侧面：'+F.sideColor.slice(0,12):'侧面看不见光路','#475569',11,'start');
  s+=text(750,430,F.hasParticles?'透过：'+F.throughColor.slice(0,12):'透过仍是白光','#475569',11,'start');
  s+=text(750,448,'蓝/红散射比 '+f(F.blueRel)+' : 1（示意）','#94a3b8',10,'start');
  s+=f84notice(F.demo,OpticsEngine.SCATTER_TEXTBOOK.law.slice(0,52));
  return s+'</g>';
}
registerElement('scatter',{name:'光的散射演示装置（水槽／牛奶／烟雾／白纸衬底）',icon:scIcon,paint:scatterPaint,hit:{w:960,h:520}});

/* ---------- 4.2 实验 探究光的反射定律：纸板 ENF、量角器、多色笔迹 ---------- */
function rlIcon(){
  return `<g><line x1="4" y1="52" x2="74" y2="52" stroke="#94a3b8" stroke-width="3"/>`
    +`<line x1="16" y1="10" x2="39" y2="52" stroke="#dc2626" stroke-width="2"/>`
    +`<line x1="39" y1="52" x2="62" y2="10" stroke="#2563eb" stroke-width="2"/>`
    +`<line x1="39" y1="8" x2="39" y2="52" stroke="#64748b" stroke-width="1.2" stroke-dasharray="3 3"/></g>`;
}
function reflectionPaint(F){
  const V=OpticsEngine.REFLECTION_VIEW,O=V.O,M=V.mirror;
  let s=`<g data-rl-rig="1" data-rl-board="${F.board}" data-rl-see="${F.seeReflected?1:0}" data-rl-reverse="${F.reverse?1:0}">`;
  s+=`<rect x="0" y="0" width="960" height="520" fill="#f8fafc"/>`;
  /* 水平平面镜与纸板 ENF（两块：EON 常驻，NOF 折起时画成歪的平行四边形） */
  s+=`<rect x="${f(M.x1)}" y="${f(M.y)}" width="${f(M.x2-M.x1)}" height="10" fill="#cbd5e1" stroke="#64748b" stroke-width="1.4"/>`;
  for(let x=M.x1+10;x<M.x2;x+=18)s+=seg(x,M.y+10,x-7,M.y+19,'#94a3b8',1);
  s+=text(M.x1+8,M.y+36,'平面镜（水平放在桌面上）','#64748b',12,'start');
  const top=M.y-V.normalLen-30;
  s+=`<rect data-rl-eon="1" x="${f(M.x1+40)}" y="${f(top)}" width="${f(O.x-M.x1-40)}" height="${f(M.y-top)}" fill="#fef3c7" fill-opacity=".62" stroke="#d6b37a" stroke-width="1.4"/>`;
  if(F.folded){
    const dir=F.board==='foldFront'?1:-1;
    s+=`<polygon data-rl-nof-folded="1" points="${f(O.x)},${f(top)} ${f(O.x+dir*150)},${f(top+dir*46)} ${f(O.x+dir*150)},${f(M.y+dir*46)} ${f(O.x)},${f(M.y)}" fill="#fed7aa" fill-opacity=".8" stroke="#ea580c" stroke-width="1.6"/>`;
    s+=text(O.x+dir*82,top+dir*46+22,'NOF 折起','#c2410c',12,'middle','700');
  }else{
    s+=`<rect data-rl-nof="1" x="${f(O.x)}" y="${f(top)}" width="${f(M.x2-O.x-40)}" height="${f(M.y-top)}" fill="#fef3c7" fill-opacity=".62" stroke="#d6b37a" stroke-width="1.4"/>`;
  }
  s+=text(M.x1+52,top+18,'纸板 ENF（竖直立在镜面上）','#92400e',12,'start');
  /* 法线 ON 与量角器半圆 */
  s+=seg(F.normal.x1,F.normal.y1,F.normal.x2,F.normal.y2,'#64748b',1.5,'5 5');
  s+=text(O.x+10,top+34,'法线 ON','#475569',12,'start');
  s+=`<path d="M ${f(O.x-110)} ${f(O.y)} A 110 110 0 0 1 ${f(O.x+110)} ${f(O.y)}" fill="none" stroke="#cbd5e1" stroke-width="1.2"/>`;
  for(let a=0;a<=180;a+=15){const r=a*Math.PI/180;
    s+=seg(O.x-Math.cos(r)*104,O.y-Math.sin(r)*104,O.x-Math.cos(r)*110,O.y-Math.sin(r)*110,'#94a3b8',1);}
  /* 教材要求换不同颜色的笔记录每次径迹 */
  F.traces.forEach((t,i)=>{
    s+=`<g data-rl-trace="${i}" data-rl-trace-i="${t.i}">`
      +seg(t.e.x,t.e.y,O.x,O.y,t.color,1.6)
      +seg(O.x,O.y,t.f.x,t.f.y,t.color,1.6)+`</g>`;
  });
  /* 当前这一束 EO / OF：折起纸板后就不画反射光（纸板上看不到，不是光消失了） */
  const inC=F.reverse?'#2563eb':'#dc2626',outC=F.reverse?'#dc2626':'#2563eb';
  s+=seg(F.E.x,F.E.y,O.x,O.y,inC,3,'',true)+arrow(F.E.x,F.E.y,O.x,O.y,inC,0.62);
  if(F.seeReflected){
    s+=seg(O.x,O.y,F.F.x,F.F.y,outC,3,'',true)+arrow(O.x,O.y,F.F.x,F.F.y,outC,0.62);
  }
  s+=text(F.E.x-6,F.E.y-8,'E','#334155',13,'end','700');
  if(F.seeReflected)s+=text(F.F.x+6,F.F.y-8,'F','#334155',13,'start','700');
  s+=text(O.x-8,O.y+16,'O','#334155',13,'end','700');
  s+=text(O.x-96,O.y-72,'∠i = '+F.i+'°','#dc2626',13,'end','700');
  if(F.seeReflected)s+=text(O.x+96,O.y-72,'∠r = '+F.r+'°','#2563eb',13,'start','700');
  s+=f84card(738,352,206,112,'教材这一步','',F.folded?'warn':'blue');
  s+=text(750,392,F.folded?'折起 NOF：看不到反射光':(F.reverse?'逆着 OF 入射':'纸板铺平：描下 EO 与 OF'),'#1e293b',11,'start','700');
  s+=text(750,412,F.folded?'⇒ 三线在同一平面内':(F.reverse?'⇒ 沿 OE 射出，光路可逆':'r = i = '+F.r+'°，两线分居'),'#475569',11,'start');
  s+=text(750,430,'多色笔迹 '+F.traces.length+' 组（教材要求）','#475569',11,'start');
  s+=text(750,448,'角度来自同一帧，长度是示意','#94a3b8',10,'start');
  s+=f84notice(F.demo,OpticsEngine.REFLECTION_TEXTBOOK.law.slice(0,46));
  return s+'</g>';
}
registerElement('reflect',{name:'探究光的反射定律装置（平面镜／纸板 ENF／量角器／多色笔迹）',icon:rlIcon,paint:reflectionPaint,hit:{w:960,h:520}});

/* ---------- 4.3 实验 探究平面镜成像的特点：薄玻璃板／双蜡烛／光屏 ---------- */
function miIcon(){
  return `<g><line x1="38" y1="4" x2="38" y2="62" stroke="#7dd3fc" stroke-width="4"/>`
    +`<rect x="12" y="30" width="8" height="26" fill="#fbbf24" stroke="#b45309"/>`
    +`<path d="M16 30 Q20 22 16 18 Q12 22 16 30" fill="#f97316"/>`
    +`<rect x="56" y="30" width="8" height="26" fill="none" stroke="#2563eb" stroke-dasharray="3 2"/></g>`;
}
function f84candle(x,base,h,lit,dashed){
  const st=dashed?' stroke-dasharray="5 4"':'';
  let s=`<rect x="${f(x-9)}" y="${f(base-h)}" width="18" height="${f(h)}" rx="2" fill="${lit?'#fef3c7':dashed?'#eff6ff':'#f1f5f9'}" stroke="${dashed?'#2563eb':'#b45309'}" stroke-width="1.6"${st}/>`;
  if(lit)s+=`<path d="M ${f(x)} ${f(base-h-26)} Q ${f(x+11)} ${f(base-h-12)} ${f(x)} ${f(base-h)} Q ${f(x-11)} ${f(base-h-12)} ${f(x)} ${f(base-h-26)} Z" fill="#fbbf24" stroke="#d97706" stroke-width="1.2"/>`;
  return s;
}
function mirrorPaint(F){
  const V=OpticsEngine.MIRROR_VIEW,gx=V.glassX,by=V.baseY;
  let s=`<g data-mi-rig="1" data-mi-step="${F.step}" data-mi-match="${F.matchOK?1:0}" data-mi-screen="${F.screenCatch?1:0}">`;
  s+=`<rect x="0" y="0" width="960" height="520" fill="#f8fafc"/>`;
  /* 白纸与对折线、刻度尺 */
  s+=`<rect x="110" y="${f(by)}" width="740" height="34" rx="3" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.4"/>`;
  s+=seg(gx,by,gx,by+34,'#94a3b8',1.2,'4 4');
  for(let k=-7;k<=7;k++){
    const x=gx+k*V.pxPerCm*5;s+=seg(x,by+22,x,by+30,'#cbd5e1',1);
  }
  s+=text(126,by+22,'白纸 · 对折线处竖玻璃板','#64748b',11,'start');
  /* 玻璃板：竖直 / 倾斜（错误对照） */
  const tilt=F.tilted?' transform="rotate(-9 '+f(gx)+' '+f(by)+')"':'';
  s+=`<g data-mi-glass="1"${tilt}><rect x="${f(gx-5)}" y="${f(by-330)}" width="10" height="330" fill="#7dd3fc" fill-opacity=".55" stroke="#0284c7" stroke-width="1.6"/>`
    +seg(gx-3,by-320,gx-3,by-30,'#ffffff',2)+`</g>`;
  s+=text(gx+14,by-316,'薄玻璃板'+(F.tilted?'（没竖直）':''),'#0369a1',12,'start');
  /* 点燃的 A 与未点燃的 B、虚像 */
  s+=f84candle(F.obj.x,by,F.h,true,false);
  s+=text(F.obj.x,by+52,'A（点燃）','#b45309',12,'middle');
  const showB=F.step!=='screen';
  if(showB){
    s+=f84candle(F.img.x,by,F.h,false,false);
    s+=text(F.img.x,by+52,'B（未点燃）','#64748b',12,'middle');
  }
  if(F.step==='screen'){
    s+=`<rect data-mi-screen-board="1" x="${f(F.img.x-10)}" y="${f(by-F.h-30)}" width="20" height="${f(F.h+30)}" fill="#ffffff" stroke="#475569" stroke-width="2"/>`;
    s+=text(F.img.x,by-F.h-46,'光屏上接不到像','#b91c1c',12,'middle','700');
  }else{
    s+=`<g data-mi-image="1">`+f84candle(F.img.x,by,F.imageH,false,true)+`</g>`;
    if(F.twoImages)s+=`<g data-mi-image2="1" opacity=".7">`+f84candle(F.img.x+F.glassGap,by,F.imageH,false,true)+`</g>`;
    s+=text(F.img.x,by-F.imageH-16,F.twoImages?'两个错开的像':'虚像（蓝色虚线）','#2563eb',12,'middle');
  }
  /* A 发出的两条光经玻璃板反射进眼睛，反向延长交于像点 */
  F.rays.forEach((r,i)=>{
    s+=`<g data-mi-ray="${i}">`+seg(r.in.x1,r.in.y1,r.in.x2,r.in.y2,'#dc2626',2,'',true)
      +arrow(r.in.x1,r.in.y1,r.in.x2,r.in.y2,'#dc2626',0.7)
      +seg(r.out.x1,r.out.y1,r.out.x2,r.out.y2,'#f97316',2,'',true)
      +arrow(r.out.x1,r.out.y1,r.out.x2,r.out.y2,'#f97316',0.7)
      +`<line data-mi-back="${i}" x1="${f(r.back.x1)}" y1="${f(r.back.y1)}" x2="${f(r.back.x2)}" y2="${f(r.back.y2)}" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="5 5"/>`+`</g>`;
  });
  s+=f84eye(F.observer.x,F.observer.y,'眼睛（在 A 这一侧看）',true,-20);
  /* 标记物点像点与量距 */
  if(F.step==='mark'||F.step==='match'){
    s+=`<circle data-mi-object-point="1" cx="${f(F.obj.x)}" cy="${f(by+8)}" r="4" fill="#b45309"/>`;
    s+=`<circle data-mi-image-point="1" cx="${f(F.img.x)}" cy="${f(by+8)}" r="4" fill="#2563eb"/>`;
    s+=text((F.obj.x+gx)/2,by-18,'u = '+F.u+' cm','#b45309',12,'middle');
    s+=text((gx+F.img.x)/2,by-18,'v = '+F.v+' cm','#2563eb',12,'middle');
    s+=seg(F.obj.x,by-6,F.img.x,by-6,'#94a3b8',1);
  }
  s+=f84card(738,352,206,112,'这一步看到什么','',F.bad?'warn':'blue');
  s+=text(750,392,F.stepShort+'（'+F.candleName+'）','#1e293b',11,'start','700');
  s+=text(750,412,F.bad?'B 与像不能完全重合 / 出现重影':'像距 '+F.v+' cm = 物距 '+F.u+' cm','#475569',11,'start');
  s+=text(750,430,F.step==='screen'?'光屏接不到 ⇒ 虚像':'像与物等大，连线垂直镜面','#475569',11,'start');
  s+=text(750,448,'等效替代法；尺寸为示意','#94a3b8',10,'start');
  s+=f84notice(F.demo,OpticsEngine.MIRROR_TEXTBOOK.law.slice(0,44));
  return s+'</g>';
}
registerElement('mirror',{name:'探究平面镜成像装置（薄玻璃板／双蜡烛／光屏／刻度尺）',icon:miIcon,paint:mirrorPaint,hit:{w:960,h:520}});

/* ---------- 4.1 想想做做 小孔成像：空罐、半透明膜、逐点光线 ---------- */
function phIcon(){
  return `<g><rect x="30" y="16" width="44" height="40" rx="3" fill="none" stroke="#475569" stroke-width="2"/>`
    +`<line x1="30" y1="36" x2="30" y2="36" stroke="#dc2626" stroke-width="4"/>`
    +`<rect x="70" y="12" width="5" height="48" fill="#cbd5e1" stroke="#64748b"/>`
    +`<path d="M8 24 Q14 18 8 12 Q2 18 8 24" fill="#fb923c"/></g>`;
}
function pinholePaint(F){
  const V=OpticsEngine.PINHOLE_VIEW,hx=V.hole.x,ay=V.hole.y,sx=F.screenX;
  let s=`<g data-ph-rig="1" data-ph-shape="${F.shape}" data-ph-forms-image="${F.formsImage?1:0}">`;
  s+=`<rect x="0" y="0" width="960" height="520" fill="#f8fafc"/>`;
  /* 烛焰（物）与逐点光线 */
  const top=ay-F.objH/2,bot=ay+F.objH/2;
  s+=`<rect x="${f(V.objX-20)}" y="${f(bot+6)}" width="40" height="26" rx="3" fill="#fef3c7" stroke="#b45309" stroke-width="1.6"/>`;
  s+=`<path d="M ${f(V.objX)} ${f(top)} Q ${f(V.objX+28)} ${f(ay-6)} ${f(V.objX)} ${f(bot)} Q ${f(V.objX-28)} ${f(ay-6)} ${f(V.objX)} ${f(top)} Z" fill="#fb923c" stroke="#ea580c" stroke-width="1.6"/>`;
  s+=text(V.objX,top-14,'烛焰（物体）','#b45309',12,'middle');
  /* 空罐：左端小孔板，右端半透明膜，罐身用上下两条线表示 */
  s+=`<rect x="${f(hx)}" y="${f(ay-118)}" width="${f(sx-hx)}" height="236" fill="#f1f5f9" fill-opacity=".7" stroke="#94a3b8" stroke-width="1.4"/>`;
  s+=text((hx+sx)/2,ay-130,'空罐（底部中央打小孔，罐口蒙半透明塑料膜）','#475569',12,'middle');
  /* 小孔板与孔形 */
  s+=`<rect data-ph-hole-plate="1" x="${f(hx-9)}" y="${f(ay-100)}" width="18" height="200" fill="#334155"/>`;
  const holeR=F.shape==='big'?22:6;
  if(F.shape==='triangle'||F.shape==='square'){
    const d=F.shape==='triangle'?`${f(hx)},${f(ay-9)} ${f(hx-9)},${f(ay+7)} ${f(hx+9)},${f(ay+7)}`
      :`${f(hx-7)},${f(ay-7)} ${f(hx+7)},${f(ay-7)} ${f(hx+7)},${f(ay+7)} ${f(hx-7)},${f(ay+7)}`;
    s+=`<polygon data-ph-hole="1" points="${d}" fill="#f8fafc"/>`;
  }else{
    s+=`<circle data-ph-hole="1" cx="${f(hx)}" cy="${f(ay)}" r="${holeR}" fill="#f8fafc"/>`;
  }
  s+=text(hx,ay+120,F.shapeName,'#334155',12,'middle');
  /* 半透明膜（光屏） */
  s+=`<rect data-ph-film="1" x="${f(sx-8)}" y="${f(ay-118)}" width="16" height="236" fill="#e2e8f0" fill-opacity=".8" stroke="#64748b" stroke-width="1.6"/>`;
  s+=text(sx,ay+142,'半透明膜','#475569',12,'middle');
  /* 逐点光线：物点 → 小孔 → 膜上倒立点 */
  if(F.showRays){
    F.spots.forEach((sp,i)=>{
      const c=i===1?'#f59e0b':i===0?'#dc2626':'#2563eb';
      s+=`<g data-ph-ray="${i}">`+seg(sp.in.x1,sp.in.y1,sp.in.x2,sp.in.y2,c,1.8,'',true)
        +arrow(sp.in.x1,sp.in.y1,sp.in.x2,sp.in.y2,c,0.68)
        +seg(sp.out.x1,sp.out.y1,sp.out.x2,sp.out.y2,c,1.8,'',true)
        +arrow(sp.out.x1,sp.out.y1,sp.out.x2,sp.out.y2,c,0.68)+`</g>`;
    });
  }
  /* 膜上的像：孔小才成烛焰的倒立实像，孔大只剩光斑 */
  if(F.formsImage){
    const ih=F.imageH,iy1=ay+ih/2,iy2=ay-ih/2;
    s+=`<g data-ph-image="1"><path d="M ${f(sx+10)} ${f(iy2)} Q ${f(sx+26)} ${f(ay)} ${f(sx+10)} ${f(iy1)} Q ${f(sx-6)} ${f(ay)} ${f(sx+10)} ${f(iy2)} Z" fill="#fb923c" fill-opacity=".72" stroke="#ea580c" stroke-width="1.4"/></g>`;
    s+=text(sx+10,iy2-12,'倒立实像','#b45309',12,'middle');
    s+=text(sx+10,iy1+24,'像高 '+f(F.imageH)+'（示意）','#475569',11,'middle');
  }else{
    s+=`<circle data-ph-blob="1" cx="${f(sx+10)}" cy="${f(ay)}" r="58" fill="#fde68a" fill-opacity=".85" stroke="#f59e0b" stroke-width="1.4"/>`;
    s+=text(sx+10,ay+78,'只剩一个亮光斑','#b45309',12,'middle');
  }
  s+=seg(hx,ay+170,sx,ay+170,'#94a3b8',1.2);
  s+=text((hx+sx)/2,ay+186,'孔到膜 '+F.hole+'（示意）','#475569',11,'middle');
  s+=f84card(20,20,206,112,'这一步看到什么','',F.formsImage?'blue':'warn');
  s+=text(32,60,F.shapeName+' · m = '+f(F.m),'#1e293b',11,'start','700');
  s+=text(32,80,F.formsImage?'倒立实像，能呈在膜上':'孔太大，不再成像','#475569',11,'start');
  s+=text(32,98,'像的形状由烛焰决定','#475569',11,'start');
  s+=text(32,116,'物距／像距／像高都是示意','#94a3b8',10,'start');
  s+=f84notice(F.demo,OpticsEngine.PINHOLE_TEXTBOOK.law.slice(0,44));
  return s+'</g>';
}
registerElement('pinhole',{name:'小孔成像装置（空罐／小孔板／半透明膜／逐点光线）',icon:phIcon,paint:pinholePaint,hit:{w:960,h:520}});

global.OpticsElements={TYPES,registerElement,paintBoard,icon,eyeVisionPaint,eyeVisionIcon,
  lensActionPaint,lensActionIcon,projectorPaint,projectorIcon,G,
  straightLinePaint,stIcon,diffusePaint,dfIcon,coinPaint,crIcon,
  scatterPaint,scIcon,reflectionPaint,rlIcon,mirrorPaint,miIcon,pinholePaint,phIcon,f84card,f84notice};
})(window);
