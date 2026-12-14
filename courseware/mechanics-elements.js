/* =========================================================
 * MechanicsElements — 初中力学元件注册表（带物理特性）
 * ---------------------------------------------------------
 * 每个元件一次登记：名称 / 物理特性参数 / 默认参数 / 画法 / 图标。
 * 实验台页和自由搭建页都从这里取同一份定义，画法不再各写一套。
 * paint(c, view) 只读参数：c 是元件，view 是显式传入的显示状态，
 * 不读全局 state、不读选中态。
 * ========================================================= */
(function(global){
'use strict';
const M=global.MechanicsEngine||(typeof require!=='undefined'?require('./mechanics-engine.js'):null);
const TYPES={},PAINTERS={},ICONS={};
// 透明命中区的默认尺寸。细长元件必须在注册时覆盖它：
// 一刀切 140×180 会让木板头顶多出 90px 的透明区，盖住放在板上的木块，
// 学生点木板会选到木块（实测点中木板 boundingBox 中心，inspector 显示的是「木块」）。
const DEFAULT_HIT={w:140,h:180,dx:-70,dy:-90};
// 量具的分度值要既进文字又进刻度线：把「0.0100」写成「0.01」，并数出它有几位小数。
const trimNum=v=>String(Number(Number(v).toFixed(6)));
const decimalsOf=v=>{const s=trimNum(v),i=s.indexOf('.');return i<0?0:s.length-i-1;};

function registerElement(type,cfg){
  if(!type||!cfg)throw new Error('registerElement 需要 type 和 cfg');
  TYPES[type]={
    name:cfg.name||type,
    props:cfg.props||{},          // 物理特性：参数名 → 单位/含义/范围，供面板生成控件
    def:cfg.def||{},              // 默认参数值
    desc:cfg.desc||'',
    solveKind:cfg.solveKind||null,// 这个元件交给引擎的哪个规则求解
    paint:cfg.paint||PAINTERS.block,
    icon:cfg.icon||'',
    /* 装置里有能单独点／拖的子部件时，透明命中层要先画、器材画在上面，
     * 否则那块大框会截走子部件的 pointerdown。由元件表声明，宿主不写实验名。 */
    hitFirst:!!cfg.hitFirst,
    /* 画法按 960×600 画布绝对坐标排版的整套装置：实验台页要按 labOffset
     * 整体平移一层，否则拖装置时命中框走、画面不动。由元件表声明，宿主不写实验名。 */
    absoluteLayout:!!cfg.absoluteLayout,
    hit:cfg.hit||DEFAULT_HIT     // 点选/拖动范围，跟画法一起登记，别在宿主里硬编码
  };
  PAINTERS[type]=TYPES[type].paint;
  ICONS[type]=TYPES[type].icon;
  return TYPES[type];
}
/* ---------- 共用材质层：36 种元件一次生效，不改画法结构 ----------
 * 对标 seesciencelab 的 draw2d.js：深色底＋金属四级色阶＋玻璃/火焰渐变。
 * 我们不推翻浅色教材风，只把「器材材质色」换成淡渐变，加共用高光与台面阴影。
 * ① 白名单只收器材填充色；文字色、图表线色、测试元件用的 #fef3c7 一律不动。
 * ② 只替换图形标签的 fill 属性，不碰任何 data-* 属性、坐标、尺寸与物理读数。
 * ③ 材质是表现层；器材状态仍由 paint(c,view) 里的同一帧决定，不另起动画。 */
const SKIN_MAP={
  '#e2e8f0':'url(#sk-metal)',
  '#cbd5e1':'url(#sk-metal-soft)',
  '#f8fafc':'url(#sk-panel)',
  '#dbeafe':'url(#sk-glass)',
  '#93c5fd':'url(#sk-water)',
  '#38bdf8':'url(#sk-water-deep)',
  '#fde68a':'url(#sk-warm)',
  '#fbbf6b':'url(#sk-flame)'
};
const SKIN_DEFS=`<defs>`
  +`<linearGradient id="sk-metal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="0.45" stop-color="#e2e8f0"/><stop offset="1" stop-color="#94a3b8"/></linearGradient>`
  +`<linearGradient id="sk-metal-soft" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f8fafc"/><stop offset="1" stop-color="#cbd5e1"/></linearGradient>`
  +`<linearGradient id="sk-panel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#f1f5f9"/></linearGradient>`
  +`<linearGradient id="sk-glass" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#eff6ff" stop-opacity="0.95"/><stop offset="0.35" stop-color="#ffffff" stop-opacity="0.9"/><stop offset="0.72" stop-color="#dbeafe" stop-opacity="0.85"/><stop offset="1" stop-color="#bae6fd" stop-opacity="0.95"/></linearGradient>`
  +`<linearGradient id="sk-water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bae6fd"/><stop offset="0.55" stop-color="#7dd3fc"/><stop offset="1" stop-color="#38bdf8"/></linearGradient>`
  +`<linearGradient id="sk-water-deep" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7dd3fc"/><stop offset="1" stop-color="#0284c7"/></linearGradient>`
  +`<linearGradient id="sk-warm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fef9c3"/><stop offset="1" stop-color="#fde68a"/></linearGradient>`
  +`<linearGradient id="sk-flame" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ea580c"/><stop offset="0.42" stop-color="#fb923c"/><stop offset="0.8" stop-color="#fbbf24"/><stop offset="1" stop-color="#fde68a"/></linearGradient>`
  +`<linearGradient id="sk-flame-core" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#3b82f6" stop-opacity="0.9"/><stop offset="1" stop-color="#93c5fd" stop-opacity="0.2"/></linearGradient>`
  +`<radialGradient id="sk-dot-blue" cx="0.35" cy="0.3" r="0.75"><stop offset="0" stop-color="#dbeafe"/><stop offset="0.45" stop-color="#3b82f6"/><stop offset="1" stop-color="#1e3a8a"/></radialGradient>`
  +`<radialGradient id="sk-dot-gold" cx="0.35" cy="0.3" r="0.75"><stop offset="0" stop-color="#fef3c7"/><stop offset="0.45" stop-color="#f59e0b"/><stop offset="1" stop-color="#92400e"/></radialGradient>`
  +`<filter id="sk-shadow" x="-30%" y="-30%" width="160%" height="180%"><feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#0f172a" flood-opacity="0.18"/></filter>`
  +`</defs>`;
/* 同一个页面有实验台、自由搭建、几十个元件库图标 svg；
 * 同 id 的 defs 会让 url(#...) 解析到别的 svg，器材整个变透明。
 * 每个 svg 取自己的前缀，画法里的 url(#sk-*) 由 skinize 一并换名。 */
function skinDefs(ns){
  if(!ns||ns==='sk')return SKIN_DEFS;
  return SKIN_DEFS.replace(/id="sk-([a-z-]+)"/g,'id="'+ns+'-$1"');
}
/* 玻璃高光与台面阴影只是材质，不带物理量，任何元件一行调用。 */
function skinGlassShine(x,y,w,h){
  return `<path d="M${x+w*0.16} ${y+h*0.08} L${x+w*0.22} ${y+h*0.08} L${x+w*0.16} ${y+h*0.92} L${x+w*0.09} ${y+h*0.92} Z" fill="#ffffff" opacity="0.3" pointer-events="none" data-skin-shine="1"/>`
    +`<path d="M${x+w*0.82} ${y+h*0.1} L${x+w*0.88} ${y+h*0.1} L${x+w*0.75} ${y+h*0.9} L${x+w*0.71} ${y+h*0.9} Z" fill="#ffffff" opacity="0.2" pointer-events="none"/>`;
}
function skinShadowEllipse(cx,cy,rx){
  return `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${Math.max(2,rx*0.075)}" fill="#0f172a" opacity="0.08" pointer-events="none" data-skin-shadow="1"/>`;
}
function skinize(svg,ns){
  const out=String(svg).replace(/(<(?:rect|ellipse|path|circle|polygon)\b[^>]*?)fill="(#[0-9a-fA-F]{6})"/g,
    (m,head,hex)=>SKIN_MAP[hex.toLowerCase()]?head+'fill="'+SKIN_MAP[hex.toLowerCase()]+'"':m);
  return ns&&ns!=='sk'?out.replace(/url\(#sk-/g,'url(#'+ns+'-'):out;
}
function paint(c,view,ns){
  const p=PAINTERS[c&&c.type]||PAINTERS.block;
  return skinize(p(c,view||{}),ns);
}
function defaultsOf(type){return Object.assign({},(TYPES[type]||{}).def||{})}
// 命中矩形（画布绝对坐标），只读元件，不改入参。
function hitOf(c){
  const h=(TYPES[c&&c.type]||{}).hit||DEFAULT_HIT;
  const n=(v,d)=>Number.isFinite(Number(v))?Number(v):(d||0);
  // 长木板的命中区要跟着板长走，否则 520px 的斜面只有中间 180px 能点中
  if(c&&c.type==='board'&&Number(c.length)>180)
    return {x:n(c.x)-n(c.length)/2,y:n(c.y)-6,w:n(c.length),h:34};
  return {x:n(c&&c.x)+h.dx,y:n(c&&c.y)+h.dy,w:h.w,h:h.h};
}

/* ---------- 1. 钩码：质量决定重力 ---------- */
registerElement('weight',{
  name:'钩码',solveKind:'gravity',
  props:{mass:{unit:'kg',label:'质量',min:0.05,max:5,step:0.05}},
  def:{mass:0.2},
  desc:'标着质量的钩码，重力 G=mg，每个钩码 0.2 kg',
  hit:{w:44,h:60,dx:-22,dy:-28},   // 钩身+顶环+下方读数，不向外扩 90px
  paint(c,view){
    const x=c.x,y=c.y,m=c.mass||0.2,w=M.gravity(m);
    const ang=view&&view.angle!=null?view.angle:0;
    const sz=M.weightSize(m),wdt=sz.w,h=sz.h;
    let h_=`<rect x="${x-wdt/2}" y="${y-h/2}" width="${wdt}" height="${h}" rx="4" fill="#e2e8f0" stroke="#475569" stroke-width="2"/>`;
    // 顶部挂环：圆环套在测力计底钩上，钩码才"挂得住"
    const ring=M.ringOf(c);
    h_+=`<circle cx="${ring.x}" cy="${ring.y}" r="6" fill="#fff" stroke="#475569" stroke-width="2.5"/>`;
    h_+=`<line x1="${x-wdt/2+4}" y1="${y-h/2+6}" x2="${x+wdt/2-4}" y2="${y-h/2+6}" stroke="#94a3b8" stroke-width="1"/>`;
    h_+=`<line x1="${x-wdt/2+4}" y1="${y+h/2-6}" x2="${x+wdt/2-4}" y2="${y+h/2-6}" stroke="#94a3b8" stroke-width="1"/>`;
    /* 8.3 里砝码是逐个叠在木块顶上的：每个都印「0.05kg / G=0.5N」会压到
     * 下面那个砝码和木块自己的质量标签。叠放时只画钩码与挂环，读数由
     * 状态栏和记录表给；单独挂着的钩码仍照旧印质量和重力。 */
    if(!(view&&view.compact)){
      h_+=`<text x="${x}" y="${y+4}" font-size="12" text-anchor="middle" fill="#1e293b">${m}kg</text>`;
      h_+=`<text x="${x}" y="${y+h/2+18}" font-size="11" text-anchor="middle" fill="#64748b">G=${w}N</text>`;
    }
    // 躺在斜板上就跟着板转，别水平悬着一个角点
    return ang?`<g transform="rotate(${ang} ${x} ${y})">${h_}</g>`:h_;
  },
  icon:'<circle cx="0" cy="-16" r="5" fill="#fff" stroke="#475569" stroke-width="2"/><rect x="-14" y="-8" width="28" height="18" rx="3" fill="#e2e8f0" stroke="#475569" stroke-width="2"/><text x="0" y="4" font-size="9" text-anchor="middle" fill="#1e293b">0.2kg</text>'
});

/* ---------- 2. 木块：压力/摩擦/压强三用 ---------- */
registerElement('block',{
  name:'木块',solveKind:'friction',
  props:{mass:{unit:'kg',label:'质量（只改重力）',min:0.05,max:5,step:0.05},
    volume:{unit:'m³',label:'物体体积（决定 V排）',min:0.0002,max:0.004,step:0.0002},
    surface:{unit:'—',label:'接触面材质',options:['wood','cotton','towel','ice']},
    area:{unit:'m²',label:'底面积',min:0.01,max:0.5,step:0.01}},
  def:{mass:0.5,surface:'wood',area:0.1,volume:0.001},
  desc:'质量和体积是两回事：质量定重力 G=mg，体积定浮力 F浮=ρ液gV排；分开调才能做出上浮/悬浮/下沉',
  hit:{w:72,h:48,dx:-36,dy:-24},   // 严格贴着木块本身：底边正好落在板面上，不盖住木板
  paint(c,view){
    /* 8.3 摩擦力实验要验证「与接触面积无关」：平放／侧放必须真的换形状，
     * 不是只改一个数字。其它实验不传 placement，画法与以前一模一样。 */
    const placement=view&&view.placement;
    const w=placement==='side'?40:72,h=placement==='side'?86:48;
    const x=c.x,y=c.y,m=c.mass||0.5;
    const ang=view&&view.angle!=null?view.angle:0;
    const f=view&&view.float;
    // 把「这一帧的浮沉状态」写进 DOM，测试才能断言画面跟物理是同一份数据。
    const mark=f?` data-float="${f.phase}" data-immersion="${Number(f.immersion==null?1:f.immersion).toFixed(2)}"`:'';
    let s=`<rect x="${x-w/2}" y="${y-h/2}" width="${w}" height="${h}" rx="3" fill="#fef3c7" stroke="#b45309" stroke-width="2.5"${mark}/>`;
    s+=`<path d="M${x-w/2+6} ${y-h/2+7} L${x+w/2-6} ${y-h/2+7}" stroke="#d6b37a" stroke-width="1.5"/>`;
    s+=`<path d="M${x-w/2+6} ${y+h/2-7} L${x+w/2-6} ${y+h/2-7}" stroke="#d6b37a" stroke-width="1.5"/>`;
    // 木纹
    for(let i=-1;i<=1;i++)s+=`<path d="M${x-w/2+10} ${y+i*11} Q${x} ${y+i*11-4} ${x+w/2-10} ${y+i*11}" fill="none" stroke="#e7c98a" stroke-width="1"/>`;
    // 浸入比例要看得见：木块下半部按这一帧的 V排/V物 涂蓝、画一条水面虚线。
    // 以前只有运动条写「浸入 5%」，木块上完全看不出排开的是哪部分水，
    // 学生只看到一个方块浮在水面上方，会以为课件根本没算浮力。
    if(f){
      const im=Math.max(0,Math.min(1,Number(f.immersion==null?1:f.immersion)));
      const wet=h*im,wy=y+h/2-wet;
      if(wet>0.3)s+=`<rect x="${x-w/2}" y="${wy}" width="${w}" height="${wet}" fill="#38bdf8" opacity=".38" data-wet="${im.toFixed(2)}"/>`;
      // 只有木块正好跨着液面时才补这条线：此时 wy 就是液面高度。
      // 沉底（im=1）时 wy 会变成木块顶，而真实液面在更高处，画出来就是第二条水面。
      if(im>0.001&&im<0.999)
        s+=`<line x1="${x-w/2-7}" y1="${wy}" x2="${x+w/2+7}" y2="${wy}" stroke="#0284c7" stroke-width="1.2" stroke-dasharray="3 2" data-waterline="1"/>`;
    }
    // 动能实验里这块是「被撞的木块」，写 0.5kg 会让学生误以为木块质量是要研究的变量；
    // 宿主可传 view.tag 覆盖标签，其它实验仍显示自己的质量。
    s+=`<text x="${x}" y="${y+4}" font-size="12" text-anchor="middle" fill="#7c2d12">${view&&view.tag?view.tag:m+'kg'}</text>`;
    // 浮力实验：两根力箭头的长短由真实的 F浮、G 决定（教材 10.3 受力图）。
    // 以前只在状态栏写「物体上浮」，画面上却一根箭头都没有，物体也不动。
    if(f){
      const scale=5,up=Math.max(10,Math.min(90,Number(f.Fb)*scale)),down=Math.max(10,Math.min(90,Number(f.G)*scale));
      const fLabelY=y-up-12;   // F浮 标签跟着箭头顶端走，位置随浮力连续变化
      const ax=x-14,bx=x+14;
      s+=`<line x1="${ax}" y1="${y}" x2="${ax}" y2="${y-up}" stroke="#0284c7" stroke-width="3"/>`;
      s+=`<polygon points="${ax},${y-up-8} ${ax-5},${y-up+2} ${ax+5},${y-up+2}" fill="#0284c7"/>`;
      // 逐帧算出的 F浮 会有小数（露出液面后 8.09N），保留两位再去掉多余的 0；
      // 全浸没时仍是「F浮=10N」，跟教材和旧断言一致。
      const trim=v=>String(Number(Number(v).toFixed(2)));
      // 漂浮时合力约等于 0，别写「↓0.00 N」这种自己跟自己打架的箭头。
      const arrow=Math.abs(Number(f.net))<0.01?'':(f.net>0?'↑':'↓');
      s+=`<text x="${ax-6}" y="${fLabelY}" font-size="10" text-anchor="end" fill="#0284c7">F浮=${trim(f.Fb)}N</text>`;
      s+=`<line x1="${bx}" y1="${y}" x2="${bx}" y2="${y+down}" stroke="#dc2626" stroke-width="3"/>`;
      s+=`<polygon points="${bx},${y+down+8} ${bx-5},${y+down-2} ${bx+5},${y+down-2}" fill="#dc2626"/>`;
      s+=`<text x="${bx+6}" y="${y+down+16}" font-size="10" fill="#dc2626">G=${trim(f.G)}N</text>`;
      // 合力行必须跟着 F浮 标签走，不能钉死在某个 y：F浮 标签的位置是 y−F浮×5−12，
      // 浮力 0.5N 时落在 y−22、8N 时落在 y−52、10N 时落在 y−62。
      // 以前钉死 y−44，只修好了 0.5N 这个极端，浮力约 8N 时两行又挤成一行
      // （这次「改参数从当前位置续动」改出 8.43N 才暴露）。固定高 20px，
      // 连同白描边也留得开，五档浮力实测两两不相交。
      s+=`<text x="${x}" y="${fLabelY-20}" font-size="10" text-anchor="middle" fill="${f.net>0?'#0284c7':f.net<0?'#dc2626':'#16a34a'}"`
        +` stroke="#fff" stroke-width="3" paint-order="stroke">合力 ${arrow}${Math.abs(Number(f.net)).toFixed(2)} N · ${f.phase}</text>`;
      // 运动过程中留一个虚线「起点」框：木块只挪十几像素时，
      // 有这个参照才看得出它真的在动，而不是数字变了图没动。
      if(f.startY!=null&&Math.abs(Number(f.startY)-y)>2)
        s+=`<rect x="${x-w/2}" y="${Number(f.startY)-h/2}" width="${w}" height="${h}" rx="3"`
          +` fill="none" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="4 4" data-float-start="1"/>`;
    }
    // 斜板上的木块要贴合板面，不能水平摆着一个角点顶着斜板
    return ang?`<g transform="rotate(${ang} ${x} ${y})">${s}</g>`:s;
  },
  icon:'<rect x="-20" y="-12" width="40" height="24" rx="3" fill="#fef3c7" stroke="#b45309" stroke-width="2"/><path d="M-14 -4 Q0 -8 14 -4 M-14 5 Q0 1 14 5" fill="none" stroke="#e7c98a"/>'
});

/* ---------- 3. 弹簧测力计：调零、量程、示数 ---------- */
registerElement('springScale',{
  name:'弹簧测力计',solveKind:'reading',
  props:{range:{unit:'N',label:'量程',min:1,max:10,step:1},
    division:{unit:'N',label:'分度值',min:0.1,max:0.5,step:0.1}},
  def:{range:5,division:0.2,reading:0},
  desc:'量程÷分度值＝表盘小格数（5 N / 0.2 N＝25 格）；改分度值刻度真的变密变疏，指针随拉力走，超量程要换表',
  paint(c,view){
    const x=c.x,y=c.y,range=c.range||5,div=Math.max(0.05,Number(c.division)||0.2);
    const reading=view&&view.reading!=null?view.reading:(c.reading||0);
    const over=Math.abs(reading)>range;
    const h=M.scaleBodyHeight(),w=34,top=y-h/2,bottom=y+h/2;
    const horiz=!!(view&&view.horizontal);
    // 人教版八下 7.2：用测力计前要看量程、分度值、调零，示数＝整刻度值＋小格数×分度值。
    // 分度值必须真的决定表盘印多少小格：5 N / 0.2 N = 25 小格，换成 0.5 N 只剩 10 小格。
    // 以前 div 取出来就没再用，刻度永远 10 格，学生改「分度值」表盘纹丝不动，等于注册了个假参数。
    // 小格太密时按像素限到 60 格；读数区会写明限幅后每小格实际代表多少牛，不当成 0.2 N 骗人。
    const ticks=Math.max(5,Math.min(60,Math.round(range/div)));
    const perTick=range/ticks,scaleTop=top+26,scaleH=h-48;
    // 顶部提环：手拿的地方，跟钩码的挂环同一套画法
    let s=`<circle cx="${x}" cy="${top-10}" r="8" fill="#fff" stroke="#334155" stroke-width="2.5"/>`;
    s+=`<line x1="${x}" y1="${top-2}" x2="${x}" y2="${top+4}" stroke="#334155" stroke-width="3"/>`;
    s+=`<rect x="${x-w/2}" y="${top}" width="${w}" height="${h}" rx="6" fill="#f8fafc" stroke="#334155" stroke-width="2.5"/>`;
    s+=`<rect x="${x-w/2+4}" y="${top+22}" width="${w-8}" height="${h-40}" rx="3" fill="#fff" stroke="#94a3b8" stroke-width="1"`
      +` data-ticks="${ticks}" data-division="${trimNum(div)}" data-per-tick="${trimNum(perTick)}"/>`;
    // 刻度窗：竖直刻度尺，凑够 1 N 画长线并标数字，其余按分度值画短线
    for(let i=0;i<=ticks;i++){
      const ty=scaleTop+scaleH*i/ticks,n=i*perTick;
      const big=i===0||i===ticks||Math.abs(n-Math.round(n))<1e-6;
      // 1 N 大格线要真的更长，不是只加粗：放大截图里 25 格和 10 格才都像真表盘。
      s+=`<line x1="${big?x-12:x-6}" y1="${ty}" x2="${x+3}" y2="${ty}" stroke="#475569"`
        +` stroke-width="${big?1.6:(ticks>40?0.5:0.8)}" data-tick="${i}"/>`;
      // 横放时整件要转 90°，刻度数字不能跟着倒下：单独在外面补一组正立的。
      if(big&&!horiz)s+=`<text x="${x-12}" y="${ty+3}" font-size="9" text-anchor="end" fill="#475569">${n.toFixed(1)}</text>`;
    }
    // 指针要指到刻度窗里印着的那个数字：刻度 0 在顶端、量程在底端，
    // 所以位置就是 reading/range。以前写成 (reading+range)/(2range)，
    // 量程 5 N 时 2 N 的表会指到 3.5 N 那一格，读数和指针自己就对不上。
    const t=over?(reading<0?0:1):Math.max(0,Math.min(1,reading/range));
    const py=top+26+(h-48)*t;
    s+=`<polygon points="${x+3},${py} ${x+11},${py-4} ${x+11},${py+4}" fill="${over?'#dc2626':'#dc2626'}"/>`;
    if(over)s+=`<circle cx="${x}" cy="${top+12}" r="5" fill="#dc2626"/>`;
    // 读数移到侧面，别挡住下面挂东西的位置；横放时读数单独写在下方，不跟着转
    if(!horiz)s+=`<text x="${x+w/2+8}" y="${y+4}" font-size="12" fill="${over?'#dc2626':'#1e293b'}">${over?'超量程':reading.toFixed(1)+' N'}</text>`;
    // 底部拉杆 + 弯钩：钩尖朝上，正好接住钩码顶部的圆环
    s+=`<line x1="${x}" y1="${bottom}" x2="${x}" y2="${bottom+26}" stroke="#475569" stroke-width="3"/>`;
    s+=`<path d="M${x} ${bottom+26} Q${x} ${bottom+38} ${x-9} ${bottom+38} Q${x-14} ${bottom+38} ${x-14} ${bottom+29}" fill="none" stroke="#475569" stroke-width="3" stroke-linecap="round"/>`;
    if(horiz){
      /* 🔴 横放测力计必须真的横过来：宿主给所有 <g> 加的 .sway 是 CSS transform，
       * 会覆盖 SVG 的 transform 属性，测力计就变回竖放（实测截图 bf-12）。
       * data-orient="h" 让宿主整件跳过摆动——教材还要读数稳定，本来就不该晃。
       * 下移 HORIZ_HOOK_SHIFT 是为了让转过来的钩尖正好落在绳子所在的水平线上；
       * data-hook-tip 是给绳子和判据共用的接口锚点，坐标来自引擎。 */
      const tip=M.horizontalHookTipOf(c);
      // 刻度数字按旋转后的位置重画成正立文字：原来竖排的 y 变成横排的 x，
      // 0 N 落在拉环一侧、5 N 落在钩子一侧，和指针读的是同一套刻度。
      let nums='';
      for(let i=0;i<=ticks;i++){
        const ty=scaleTop+scaleH*i/ticks,n=i*perTick;
        const big=i===0||i===ticks||Math.abs(n-Math.round(n))<1e-6;
        // 横排每格只有约 20 px，写「5.0」会连成一串；整数刻度写「5」才读得开。
        if(big)nums+=`<text x="${x+y-ty}" y="${y-13}" font-size="9" text-anchor="middle" fill="#475569" data-h-tick="${i}">${Math.round(n)}</text>`;
      }
      return `<g data-orient="h" transform="translate(0 ${M.HORIZ_HOOK_SHIFT}) rotate(90 ${x} ${y})">${s}</g>`
        +nums
        +`<circle cx="${tip.x}" cy="${tip.y}" r="2" fill="transparent" data-hook-tip="1"/>`
        +`<text x="${x}" y="${y+56}" font-size="12" text-anchor="middle" fill="${over?'#dc2626':'#1e293b'}">${over?'超量程':reading.toFixed(1)+' N'}</text>`
        +`<text x="${x}" y="${y+70}" font-size="10" text-anchor="middle" fill="#64748b">匀速拉动时的拉力</text>`;
    }
    return s;
  },
  icon:'<circle cx="0" cy="-24" r="6" fill="#fff" stroke="#334155" stroke-width="2"/><rect x="-10" y="-16" width="20" height="32" rx="3" fill="#f8fafc" stroke="#334155" stroke-width="2"/><path d="M-4 -8 H4 M-4 0 H4 M-4 8 H4" stroke="#475569"/><polygon points="4,0 12,-3 12,3" fill="#dc2626"/><path d="M0 16 V26 Q0 32 -8 32" fill="none" stroke="#475569" stroke-width="2"/>'
});

/* ---------- 4. 弹簧：k 定软硬，x 定伸长 ---------- */
registerElement('spring',{
  name:'弹簧',solveKind:'spring',
  props:{k:{unit:'N/m',label:'劲度系数',min:5,max:100,step:5},
    extension:{unit:'m',label:'伸长量',min:0,max:0.5,step:0.01}},
  def:{k:20,extension:0.1},
  desc:'F=kx；弹簧越长弹力越大，测力计就靠这个原理',
  paint(c,view){
    const x=c.x,y=c.y,k=c.k||20;
    const ext=view&&view.extension!=null?view.extension:(c.extension!=null?c.extension:0.1);
    const seg=7,amp=10,stretch=Math.min(70,ext*220);
    let d=`M${x} ${y-60}`;
    for(let i=0;i<seg;i++){
      const yy=y-60+(i+0.5)*(72+stretch)/seg;
      d+=` Q${x+(i%2?amp:-amp)} ${yy} ${x} ${y-60+(i+1)*(72+stretch)/seg}`;
    }
    let s=`<line x1="${x}" y1="${y-78}" x2="${x}" y2="${y-60}" stroke="#475569" stroke-width="3"/>`;
    s+=`<path d="${d}" fill="none" stroke="#64748b" stroke-width="2.5"/>`;
    s+=`<line x1="${x}" y1="${y+12+stretch}" x2="${x}" y2="${y+30+stretch}" stroke="#475569" stroke-width="3"/>`;
    s+=`<text x="${x}" y="${y+48+stretch}" font-size="11" text-anchor="middle" fill="#64748b">k=${k} x=${ext}m F=${M.springForce(k,ext)}N</text>`;
    return s;
  },
  icon:'<path d="M0 -14 Q8 -10 0 -6 Q-8 -2 0 2 Q8 6 0 10" fill="none" stroke="#64748b" stroke-width="2"/>'
});

/* ---------- 5. 小车：牛顿第一定律/动能 ---------- */
registerElement('cart',{
  name:'小车',solveKind:'inertia',
  props:{mass:{unit:'kg',label:'质量',min:0.1,max:3,step:0.1},
    resistance:{unit:'N',label:'阻力',min:0,max:2,step:0.05}},
  def:{mass:0.5,resistance:0.2},
  desc:'放在斜木板上会自动下滑：倾角越大越快，接触面越粗糙越慢；牛顿第一定律实验用水平板改阻力',
  hit:{w:60,h:46,dx:-30,dy:-26},   // 车身+轮子，别盖住斜木板
  paint(c,view){
    const x=c.x,y=c.y,ang=view&&view.angle!=null?view.angle:0;
    // 在斜面上就跟着板转，水平面不转
    let body=`<rect x="${x-30}" y="${y-14}" width="60" height="20" rx="4" fill="#bfdbfe" stroke="#1d4ed8" stroke-width="2"/>`;
    body+=`<rect x="${x-20}" y="${y-26}" width="34" height="14" rx="3" fill="#dbeafe" stroke="#1d4ed8" stroke-width="1.5"/>`;
    body+=`<circle cx="${x-18}" cy="${y+10}" r="7" fill="#475569" stroke="#1e293b" stroke-width="2"/>`;
    body+=`<circle cx="${x+18}" cy="${y+10}" r="7" fill="#475569" stroke="#1e293b" stroke-width="2"/>`;
    body+=`<circle cx="${x-18}" cy="${y+10}" r="2" fill="#94a3b8"/><circle cx="${x+18}" cy="${y+10}" r="2" fill="#94a3b8"/>`;
    // 质量以前只挂在属性栏里：改 0.5→2 kg，车还是那辆车，读数区还是「阻力 0.2 N」。
    // 按牛顿第二定律 a=f/m，同样阻力下质量越大减速越慢、滑得越远；
    // 车身上标出 m，读数区给出 a 和滑行距离，质量才真的是这件器材的物理特性。
    body+=`<text x="${x}" y="${y-1}" font-size="9" text-anchor="middle" fill="#1e40af"`
      +` data-cart-mass="${trimNum(c.mass||0.5)}">m=${trimNum(c.mass||0.5)} kg</text>`;
    if(!ang)return body;
    // 绕小车自身中心转，不能绕木板中心，否则滑下去后会歪
    return `<g transform="rotate(${ang} ${x} ${y})">${body}</g>`;
  },
  icon:'<rect x="-18" y="-10" width="36" height="14" rx="3" fill="#bfdbfe" stroke="#1d4ed8"/><circle cx="-12" cy="7" r="5" fill="#475569"/><circle cx="12" cy="7" r="5" fill="#475569"/>'
});

/* ---------- 6. 长木板（接触面）：材质决定阻力 ---------- */
registerElement('board',{
  name:'长木板',solveKind:'friction',
  props:{surface:{unit:'—',label:'表面材质',options:['towel','cotton','wood','ice']},
    angle:{unit:'°',label:'倾角',min:0,max:45,step:1},
    length:{unit:'px',label:'板长',min:180,max:560,step:20}},
  def:{surface:'wood',angle:0,length:180},
  desc:'铺毛巾/棉布/木板改变粗糙程度，用于摩擦和阻力实验',
  // 板面是 (x,y) 起、厚 16 的细长条，命中区只贴着板面，不要向上盖住放在板上的木块
  hit:{w:180,h:34,dx:-90,dy:-6},
  paint(c){
    const x=c.x,y=c.y,a=c.angle||0,rad=a*Math.PI/180,W=Number(c.length)||180,H=16;
    const dx=Math.cos(rad)*W/2,dy=Math.sin(rad)*W/2;
    const fill={towel:'#fca5a5',cotton:'#fcd34d',wood:'#d6b37a',ice:'#a5f3fc'}[c.surface]||'#d6b37a';
    const pts=`${x-dx},${y-dy} ${x+dx},${y+dy} ${x+dx},${y+dy+H} ${x-dx},${y-dy+H}`;
    let s=`<polygon points="${pts}" fill="${fill}" stroke="#475569" stroke-width="2"/>`;
    if(c.surface==='towel')for(let i=-4;i<=4;i++)s+=`<line x1="${x+i*18-4}" y1="${y-6+i*Math.tan(rad)*18}" x2="${x+i*18+4}" y2="${y+6+i*Math.tan(rad)*18}" stroke="#dc2626" stroke-width="1"/>`;
    const name={towel:'毛巾',cotton:'棉布',wood:'木板',ice:'冰面'}[c.surface]||'木板';
    s+=`<text x="${x}" y="${y+34}" font-size="11" text-anchor="middle" fill="#64748b">${name}${a?' · '+a+'°':''}</text>`;
    return s;
  },
  icon:'<polygon points="-20,2 20,2 20,10 -20,10" fill="#d6b37a" stroke="#475569"/>'
});

/* ---------- 7. 天平：测质量 ---------- */
registerElement('balance',{
  name:'天平',solveKind:'density',
  props:{mass:{unit:'kg',label:'左盘物体质量',min:0.01,max:5,step:0.01}},
  def:{mass:0.2},
  desc:'左物右码，测出物体质量，配合量筒测密度',
  paint(c){
    const x=c.x,y=c.y,m=c.mass||0.2;
    let s=`<rect x="${x-4}" y="${y-20}" width="8" height="66" fill="#94a3b8" stroke="#475569" stroke-width="1.5"/>`;
    s+=`<polygon points="${x},${y-62} ${x-34},${y-24} ${x+34},${y-24}" fill="none" stroke="#475569" stroke-width="2"/>`;
    s+=`<path d="M${x-72} ${y-24} L${x+72} ${y-24}" stroke="#475569" stroke-width="3"/>`;
    s+=`<path d="M${x-64} ${y-24} L${x-64} ${y-6} M${x-48} ${y-24} L${x-48} ${y-6} M${x-80} ${y-24} L${x-80} ${y-6} M${x-80} ${y-6} L${x-48} ${y-6}" fill="none" stroke="#64748b" stroke-width="2"/>`;
    s+=`<path d="M${x+64} ${y-24} L${x+64} ${y-6} M${x+48} ${y-24} L${x+48} ${y-6} M${x+80} ${y-24} L${x+80} ${y-6} M${x+48} ${y-6} L${x+80} ${y-6}" fill="none" stroke="#64748b" stroke-width="2"/>`;
    s+=`<rect x="${x-90}" y="${y+46}" width="180" height="10" rx="2" fill="#cbd5e1" stroke="#475569" stroke-width="1.5"/>`;
    s+=`<text x="${x}" y="${y+70}" font-size="11" text-anchor="middle" fill="#64748b">左物 ${m}kg = 右码 ${m}kg</text>`;
    return s;
  },
  icon:'<path d="M-20 -10 L20 -10 M0 -18 L0 14 M-16 -10 L-16 2 M16 -10 L16 2" stroke="#64748b" stroke-width="2"/><path d="M-24 14 L24 14" stroke="#475569" stroke-width="3"/>'
});

/* ---------- 8. 量筒：测体积 ---------- */
registerElement('cylinder',{
  name:'量筒',solveKind:'density',
  props:{volume:{unit:'m³',label:'液体体积',min:0.0001,max:0.01,step:0.0001},
    rho:{unit:'kg/m³',label:'筒内液体密度',min:200,max:2000,step:100}},
  def:{volume:0.002,rho:1000},
  desc:'读液面刻度得到体积；装液体时也是容器，木块浸在里面同样受浮力（ρ液gV排）',
  paint(c){
    const x=c.x,y=c.y,V=c.volume||0.002,h=110,w=44;
    const lv=h*0.75*(Math.min(1,V/0.005));
    let s=`<path d="M${x-w/2} ${y-h/2} L${x-w/2} ${y+h/2} Q${x} ${y+h/2+8} ${x+w/2} ${y+h/2} L${x+w/2} ${y-h/2} Z" fill="#f0f9ff" stroke="#475569" stroke-width="2"/>`;
    s+=`<rect x="${x-w/2+3}" y="${y+h/2-lv}" width="${w-6}" height="${lv}" fill="#bae6fd" opacity=".85"/>`;
    for(let i=1;i<=5;i++)s+=`<line x1="${x+w/2-10}" y1="${y+h/2-i*20}" x2="${x+w/2-2}" y2="${y+h/2-i*20}" stroke="#475569" stroke-width="1"/>`;
    s+=`<path d="M${x+w/2+4} ${y-h/2} L${x+w/2+16} ${y-h/2}" stroke="#475569" stroke-width="2"/>`;
    // 体积标签放左侧：木块浸在量筒里时，正下方会画出 G 箭头标签，
    // 居中写会和「G=8N」叠在一起（实测重叠 9×8px）。白描边保证压到线条也读得清。
    s+=`<text x="${x-w/2-8}" y="${y+h/2+24}" font-size="11" text-anchor="end" fill="#64748b"`
      +` stroke="#fff" stroke-width="3" paint-order="stroke">V=${V} m³</text>`;
    return s;
  },
  icon:'<path d="M-10 -14 L-10 12 L10 12 L10 -14" fill="#f0f9ff" stroke="#475569" stroke-width="2"/><path d="M-8 2 L8 2" stroke="#bae6fd" stroke-width="8"/>'
});

/* ---------- 9. 烧杯（液体）：浮力/液体压强 ---------- */
registerElement('beaker',{
  name:'烧杯',solveKind:'buoyancy',
  props:{rho:{unit:'kg/m³',label:'液体密度 ρ液',min:0,max:2000,step:100},
    depth:{unit:'m',label:'杯中液体总深度',min:0,max:0.5,step:0.01}},
  def:{rho:1000,depth:0.2},
  // 教材 9.2 的 h 是「探头到液面」的距离，在 U 形管压强计上调；
  // 杯里液体总深度只要保证探头浸没，就不进 p=ρ液gh，改它 Δh 不变是对的。
  // 以前 desc 写「深度越大液体压强越大」，反而把这个正确行为说成坏了。
  desc:'装液体的容器：ρ液 决定浮力和液体压强；杯中液体总深度不影响 U 管读数，探头到液面的距离 h 在 U 形管压强计上设',
  paint(c){
    const x=c.x,y=c.y,rho=c.rho||1000,W=110,H=100;
    let s=`<path d="M${x-W/2} ${y-H/2} L${x-W/2} ${y+H/2} Q${x} ${y+H/2+8} ${x+W/2} ${y+H/2} L${x+W/2} ${y-H/2}" fill="#f0f9ff" stroke="#475569" stroke-width="2"/>`;
    s+=`<rect x="${x-W/2+3}" y="${y-H/2+22}" width="${W-6}" height="${H-22}" fill="${rho>1000?'#bae6fd':'#e0f2fe'}" opacity=".85"/>`;
    s+=`<path d="M${x+W/2-2} ${y-H/2+4} L${x+W/2+12} ${y-H/2+4}" stroke="#475569" stroke-width="2"/>`;
    for(let i=1;i<=4;i++)s+=`<line x1="${x-W/2+5}" y1="${y-H/2+i*20}" x2="${x-W/2+17}" y2="${y-H/2+i*20}" stroke="#94a3b8" stroke-width="1"/>`;
    // 烧杯只是装液体的容器：它身上不该同时写「液体压强 p=ρgh」和
    // 「固体压强 p=F/S」，两套公式挤在一张图上会让学生以为小桌浸在水里。
    // 密度标签放烧杯左侧（右对齐），别压在浮块的 G 箭头标签上：
    // 以前写在正下方居中，浮力页实测「ρ=1000 kg/m³ ⟷ G=8N」重叠 14×4px。
    s+=`<text x="${x-W/2-8}" y="${y+H/2+24}" font-size="11" text-anchor="end" fill="#64748b"`
      +` stroke="#fff" stroke-width="3" paint-order="stroke">ρ=${rho} kg/m³</text>`;
    return s;
  },
  icon:'<path d="M-14 -12 L-14 12 L14 12 L14 -12" fill="#e0f2fe" stroke="#475569" stroke-width="2"/><path d="M-12 -2 L12 -2" stroke="#7dd3fc" stroke-width="9"/>'
});

/* ---------- 10. 杠杆：力臂与平衡 ---------- */
registerElement('lever',{
  name:'杠杆',solveKind:'lever',hitFirst:true,
  /* 力臂量程跟教材装置的杆长绑死：杆左右各 8 格 ×5 cm＝0.4 m。
   * 以前这里放到 1 m，实验台页控件却只到 0.4 m，两页量程不一致；
   * 在自由搭建页把 l1 设到 1 m，钩码会画到杆外 240 px，看起来像悬空。 */
  props:{F1:{unit:'N',label:'动力',min:0,max:20,step:0.5},
    l1:{unit:'m',label:'动力臂',min:M.LEVER_SCALE.cellM,max:M.LEVER_SCALE.maxArmM,step:M.LEVER_SCALE.cellM},
    F2:{unit:'N',label:'阻力',min:0,max:20,step:0.5},
    l2:{unit:'m',label:'阻力臂',min:M.LEVER_SCALE.cellM,max:M.LEVER_SCALE.maxArmM,step:M.LEVER_SCALE.cellM}},
  def:{F1:2,l1:0.4,F2:4,l2:0.2},
  desc:'动力×动力臂=阻力×阻力臂，杠杆才平衡',
  paint(c,view){
    /* 教材装置（人教版八下 12.1）：带刻度的均匀杠杆，支点固定在杆中点，
     * 每格 5 cm；两侧钩码挂在不同格上，靠「移动钩码」改变力臂。
     * 旧画法让支点随 l1/(l1+l2) 左右跑，比例对但不是教材那套器材；
     * 对方作品正好是支点居中 + 可拖砝码，这一条按教材改过来。 */
    const x=c.x,y=c.y,S=M.LEVER_SCALE,pxPerM=S.pxPerM;
    const l1=Number(c.l1)||0.4,l2=Number(c.l2)||0.2;
    const F1=Number(c.F1)||2,F2=Number(c.F2)||4;
    const t1=M.leverTorque(F1,l1),t2=M.leverTorque(F2,l2);
    const bal=view&&view.balanced!=null?view.balanced:M.leverBalance(t1,t2);
    const tilt=M.leverTilt(t1,t2);
    const L=2*S.maxArmM*pxPerM;           // 320px，左右各 8 格
    const pivot=x;                         // 支点固定在杆中点
    const lx=x-l1*pxPerM,rx=x+l2*pxPerM;  // 钩码位置＝力臂 × 每米像素
    let s='';
    // 支架与底板不随杆转
    s+=`<rect x="${pivot-44}" y="${y+38}" width="88" height="8" rx="3" fill="#475569"/>`;
    s+=`<polygon points="${pivot},${y+4} ${pivot-18},${y+38} ${pivot+18},${y+38}" fill="#94a3b8" stroke="#475569" stroke-width="2"/>`;
    s+=`<circle cx="${pivot}" cy="${y}" r="4" fill="#fff" stroke="#475569" stroke-width="2"/>`;
    s+=`<g transform="rotate(${tilt} ${pivot} ${y})" data-tilt="${tilt}" data-pivot="${pivot}" data-py="${y}">`;
    s+=`<rect x="${x-L/2}" y="${y-6}" width="${L}" height="12" rx="3" fill="#d6b37a" stroke="#92400e" stroke-width="2"/>`;
    // 两端的平衡螺母：教材要求实验前先调它使杆水平平衡
    [-1,1].forEach(d=>{
      const nx=x+d*(L/2-8);
      s+=`<rect x="${nx-6}" y="${y-10}" width="12" height="20" rx="2" fill="#64748b" stroke="#334155" stroke-width="1.5"/>`;
      s+=`<text data-lever-nut="1" x="${nx+d*14}" y="${y-14}" font-size="9" text-anchor="middle" fill="#64748b">平衡螺母</text>`;
    });
    // 每格 5 cm 的刻度：格数就是力臂，学生能数出两边差几格
    for(let k=-S.maxCell;k<=S.maxCell;k++){
      const tx=x+k*S.cellM*pxPerM,major=k%2===0;
      s+=`<line class="lever-tick" x1="${tx}" y1="${y-6}" x2="${tx}" y2="${y+(major?2:-1)}" stroke="#92400e" stroke-width="${major?1.4:1}"/>`;
      if(major&&k!==0)s+=`<text x="${tx}" y="${y+15}" font-size="9" text-anchor="middle" fill="#92400e">${Math.abs(k)*5}</text>`;
    }
    // 力臂标尺：支点/挂点竖虚线 + 水平标尺线 + 米数与格数（对方 drawArms 的画法）
    const armY=y-46;
    // 两条标签错开一行：杆一歪，旋转后的文字包围盒会变胖，同一 y 会互相压住。
    [[lx,'#dc2626','动力臂 l1',l1,armY-6],[rx,'#2563eb','阻力臂 l2',l2,armY-20]].forEach(([hx,col,label,arm,ly])=>{
      s+=`<line data-arm-line="1" x1="${pivot}" y1="${armY}" x2="${hx}" y2="${armY}" stroke="${col}" stroke-width="1.6"/>`;
      [pivot,hx].forEach(ex=>{
        s+=`<line x1="${ex}" y1="${armY-4}" x2="${ex}" y2="${armY+4}" stroke="${col}" stroke-width="1.6"/>`;
      });
      s+=`<line x1="${hx}" y1="${armY}" x2="${hx}" y2="${y-8}" stroke="${col}" stroke-width="1" stroke-dasharray="3 4" opacity="0.65"/>`;
      if(Math.abs(hx-pivot)>40)
        s+=`<text x="${(pivot+hx)/2}" y="${ly}" font-size="10" text-anchor="middle" fill="${col}" stroke="#fff" stroke-width="3" paint-order="stroke">${label}=${arm.toFixed(2)} m（${Math.round(arm/S.cellM)} 格）</text>`;
    });
    // 教材钩码：圆环挂在杆上、吊线、钩码块写力与质量；整组带命中区可拖
    [[lx,'left','l1',F1,'#dc2626','#7f1d1d'],[rx,'right','l2',F2,'#2563eb','#1e3a8a']].forEach(([hx,side,key,F,col,dark])=>{
      // 块高固定、力与质量都写在块内：以前把质量写在块下方，力一变大
      // 标签就压到下面那行力矩差文字上，放大截图才看得出来。
      const h=42,w=30,top=y+22;
      s+=`<g class="lever-weight" data-lever-weight="${side}" data-lever-arm="${key}" data-cx="${hx}" style="cursor:grab">`;
      s+=`<circle cx="${hx}" cy="${y+8}" r="4" fill="#fff" stroke="${dark}" stroke-width="2"/>`;
      s+=`<line x1="${hx}" y1="${y+12}" x2="${hx}" y2="${top}" stroke="${dark}" stroke-width="2"/>`;
      s+=`<rect x="${hx-w/2}" y="${top}" width="${w}" height="${h}" rx="3" fill="${col}" stroke="${dark}" stroke-width="2"/>`;
      s+=`<text x="${hx}" y="${top+16}" font-size="10" text-anchor="middle" fill="#fff" font-weight="700">${F} N</text>`;
      s+=`<text x="${hx}" y="${top+33}" font-size="9" text-anchor="middle" fill="#e2e8f0">${Math.round(F*100)} g</text>`;
      s+=`<rect x="${hx-24}" y="${y}" width="48" height="${top+h-y+8}" fill="transparent" pointer-events="all"/>`;
      s+=`</g>`;
    });
    s+=`</g>`;
    s+=`<text x="${pivot}" y="${y+56}" font-size="11" text-anchor="middle" fill="#64748b">支点</text>`;
    // 下面四行一律不跟着杆转，而且要留出倾斜时钩码下沉的空间：
    // 14° 时杆端下沉约 39px，钩码块底能到 y+95。以前贴在 y+73～112，
    // 一歪就互相压住（放大截图才看见），现在统一挪到 y+120 以下。
    // 把「为什么歪、歪多少」写在杆下面：改一次力或力臂就能把数字和画面对上
    const d=Number((t1-t2).toFixed(2)),dd=Number(Math.abs(d).toFixed(2));
    const tiltTxt=bal
      ? `两边力矩都是 ${t1} N·m，杠杆水平`
      : `${d>0?'左':'右'}边力矩大 ${dd} N·m（${t1} 对 ${t2}），${d>0?'左':'右'}端下沉 ${Math.abs(tilt)}°（示意）`;
    s+=`<text x="${pivot}" y="${y+120}" font-size="10" text-anchor="middle" fill="${bal?'#16a34a':'#b45309'}" stroke="#fff" stroke-width="3" paint-order="stroke">${tiltTxt}</text>`;
    // 裁判条：哪边更沉／打平了，一眼可见（对标作品中间那块）
    s+=`<text data-lever-judge="1" x="${pivot}" y="${y+140}" font-size="11" text-anchor="middle" font-weight="700" fill="${bal?'#16a34a':'#b45309'}">${bal?'打平了 · F1·l1 = F2·l2':(t1>t2?'左边更沉':'右边更沉')}</text>`;
    s+=`<text data-lever-rule="1" x="${pivot}" y="${y+158}" font-size="9" text-anchor="middle" fill="#64748b">先调平衡螺母让杆水平，才读力臂、才记数据；改力和力臂重复 3 次</text>`;
    // 首次拖动提示也放在不转层：以前它在旋转组里，杆一歪就甩到别处压住规则文字。
    if(!(view&&view.leverDragged))
      s+=`<text data-lever-hint="1" x="${pivot}" y="${y+178}" font-size="10" text-anchor="middle" fill="#b45309">↔ 拖动左右钩码改力臂（每格 5 cm）</text>`;
    // 不再在杆两端另写 F1N／F2N：钩码块里已经标了力和质量，
    // 外侧这两行既重复又会压住「平衡螺母」的文字（放大截图实测相交）。
    return s;
  },
  icon:'<rect x="-22" y="-3" width="44" height="6" fill="#d6b37a" stroke="#92400e"/><polygon points="0,3 -8,16 8,16" fill="#94a3b8"/>'
});

/* ---------- 11. 滑轮：段数定省力 ---------- */
registerElement('pulley',{
  // 这是上一版的单件示意，只为兼容旧的「测力计挂钩码/单滑轮」连接演示；
  // 教材里的滑轮实验请用「铁架台 + 定滑轮 + 动滑轮」三件搭，别拿它当装置。
  name:'滑轮（单件示意）',solveKind:'pulley',
  props:{n:{unit:'段',label:'承重绳段数',min:1,max:5,step:1},
    load:{unit:'N',label:'物重',min:1,max:50,step:1},
    movingWeight:{unit:'N',label:'动滑轮重',min:0,max:10,step:0.5}},
  def:{n:2,load:10,movingWeight:1},
  desc:'单件示意（非教材装置）：教材实验请用铁架台＋定滑轮＋动滑轮',
  paint(c){
    const x=c.x,y=c.y,r=22,n=c.n||2;
    let s=`<circle cx="${x}" cy="${y}" r="${r}" fill="#e2e8f0" stroke="#475569" stroke-width="2.5"/>`;
    s+=`<circle cx="${x}" cy="${y}" r="5" fill="#94a3b8" stroke="#475569" stroke-width="1.5"/>`;
    s+=`<path d="M${x-r} ${y} A${r} ${r} 0 0 1 ${x+r} ${y}" fill="none" stroke="#64748b" stroke-width="2"/>`;
    // 绳子不在这里画：它必须连到上方固定端和下方钩码，由宿主的连接层统一按端口画。
    // 以前这里画 n 条 30px 短竖线，端点悬空，学生问「滑轮怎么连接」问的就是这个。
    s+=`<text x="${x}" y="${y+r+34}" font-size="11" text-anchor="middle" fill="#64748b">${n}段绳承重 · F=${M.pulleyForce(c.load||10,n,c.movingWeight||1)}N</text>`;
    return s;
  },
  icon:'<circle cx="0" cy="0" r="12" fill="#e2e8f0" stroke="#475569" stroke-width="2"/><circle cx="0" cy="0" r="3" fill="#94a3b8"/><path d="M-12 0 A12 12 0 0 1 12 0" fill="none" stroke="#64748b"/>'
});

/* ---------- 11b. 滑轮实验的三件真器材（教材装置，不是示意圈） ----------
 * 以前把整套滑轮组画成「一个轮子 + n 条短红绳」，定滑轮和动滑轮不分、
 * 钩码吊在定滑轮轴上、绳子端点悬空 —— 那不是实验室里的装置。
 * 现在拆成铁架台、定滑轮、动滑轮三件，绳子由连接层按奇动偶定统一绕。
 */
function wheelSVG(x,y,r){
  let s=`<circle cx="${x}" cy="${y}" r="${r+4}" fill="#f1f5f9" stroke="#334155" stroke-width="2"/>`;
  s+=`<circle cx="${x}" cy="${y}" r="${r}" fill="#e2e8f0" stroke="#475569" stroke-width="2"/>`;
  for(let i=0;i<6;i++){
    const a=i*Math.PI/3;
    s+=`<line x1="${x}" y1="${y}" x2="${x+Math.cos(a)*(r-3)}" y2="${y+Math.sin(a)*(r-3)}" stroke="#94a3b8" stroke-width="2"/>`;
  }
  return s+`<circle cx="${x}" cy="${y}" r="4.5" fill="#94a3b8" stroke="#334155" stroke-width="1.5"/>`;
}
registerElement('stand',{
  name:'铁架台',solveKind:null,
  props:{},def:{},
  desc:'底座 + 立柱 + 横梁；横梁用来固定绳端和挂定滑轮',
  hit:{w:38,h:404,dx:-19,dy:-10},
  paint(c){
    const x=c.x,y=c.y;
    // 底座要落在动滑轮和钩码下方（教材装置里器材悬在桌面上方），
    // 否则底座横条会从轮子中间穿过去，压住元件名称。
    let s=`<rect x="${x-58}" y="${y+380}" width="116" height="14" rx="3" fill="#1e293b" stroke="#0f172a" stroke-width="1.5"/>`;
    s+=`<rect x="${x-5}" y="${y}" width="10" height="382" rx="2" fill="#94a3b8" stroke="#475569" stroke-width="1.5"/>`;
    s+=`<rect x="${x-12}" y="${y-7}" width="24" height="13" rx="2" fill="#d6b37a" stroke="#92400e" stroke-width="1.5"/>`;
    s+=`<rect x="${x}" y="${y-4}" width="290" height="8" rx="2" fill="#94a3b8" stroke="#475569" stroke-width="1.5"/>`;
    s+=`<circle cx="${x+290}" cy="${y}" r="5" fill="#d6b37a" stroke="#92400e" stroke-width="1.5"/>`;
    return s;
  },
  icon:'<rect x="-30" y="24" width="60" height="7" fill="#1e293b"/><rect x="-4" y="-28" width="8" height="52" fill="#94a3b8"/><rect x="-4" y="-28" width="42" height="6" fill="#94a3b8"/>'
});
registerElement('fixedPulley',{
  name:'定滑轮',solveKind:null,
  props:{},def:{},
  desc:'轴固定在横梁上，不省力，只改变力的方向（F=G）',
  // 命中区要盖住「整件器材」：吊架在轮子上方 57px、名称文字在轮子左侧约 90px。
  // 以前只框了轮子 ±30，学生点吊架或「定滑轮」三个字就是点在空白 svg 上，拖不动。
  // 左边界 x-120 仍停在铁架台立柱命中区（x-19）右边，不会盖住相邻的铁架台。
  hit:{w:150,h:98,dx:-120,dy:-58},
  paint(c){
    const x=c.x,y=c.y,r=22,idle=!!c.rigIdle;
    let s=`<line x1="${x}" y1="${y-52}" x2="${x}" y2="${y-r-4}" stroke="#475569" stroke-width="4"/>`;
    s+=`<rect x="${x-14}" y="${y-57}" width="28" height="9" rx="2" fill="#d6b37a" stroke="#92400e" stroke-width="1.5"/>`;
    s+=wheelSVG(x,y,r);
    // 删掉一个滑轮后多出来、暂时配不成对的轮子留在画布上，但要画清楚
    // 「没接进绳路」，否则学生会把备用轮也数进 n。
    if(idle){
      s+=`<text x="${x}" y="${y+r+22}" font-size="11" text-anchor="middle" fill="#b45309" font-weight="700" data-rig-idle="1">备用 · 未接入</text>`;
      return `<g opacity="0.55">${s}</g>`;
    }
    // 多对滑轮时相邻轮子只隔 88px，逐个写名称会糊成一团；只留第一个，
    // 其余由宿主的「上排＝定滑轮组」统一标注。单件摆放仍照常显示。
    if(c.label!=='no'){
      s+=`<text x="${x-r-10}" y="${y+4}" font-size="11" text-anchor="end" fill="#475569">定滑轮</text>`;
      s+=`<text x="${x-r-10}" y="${y+18}" font-size="10" text-anchor="end" fill="#94a3b8">固定在上 · 不省力</text>`;
    }
    return s;
  },
  icon:'<rect x="-8" y="-26" width="16" height="6" fill="#d6b37a"/><line x1="0" y1="-20" x2="0" y2="-12" stroke="#475569" stroke-width="3"/><circle cx="0" cy="0" r="12" fill="#e2e8f0" stroke="#475569" stroke-width="2"/><circle cx="0" cy="0" r="3" fill="#94a3b8"/>'
});
registerElement('movingPulley',{
  name:'动滑轮',solveKind:null,
  props:{n:{unit:'—',label:'绳子固定端（2=偶定／3=奇动）',min:2,max:3,step:1},
    movingWeight:{unit:'N',label:'动滑轮自重',min:0,max:10,step:0.5}},
  def:{n:2,movingWeight:1},
  desc:'随钩码一起升降；真正的承重绳段数 n 由动滑轮个数和绕法算出来，不写死在这件器材上',
  // 左侧名称「动滑轮 / 自重 1 N」和轴下挂钩都要能点中；左边界 x-88 刚好停在
  // 铁架台立柱命中区（x-19）右边，下边界 y+60 停在钩码命中区上沿之前，
  // 避免重现「大透明框盖住相邻元件、点 A 却选中 B」的老坑。
  hit:{w:118,h:88,dx:-88,dy:-28},
  paint(c){
    const x=c.x,y=c.y,r=22,idle=!!c.rigIdle;
    let s=wheelSVG(x,y,r);
    s+=`<line x1="${x}" y1="${y+r+4}" x2="${x}" y2="${y+r+16}" stroke="#475569" stroke-width="3"/>`;
    s+=`<path d="M${x-8} ${y+r+16} Q${x} ${y+r+30} ${x+8} ${y+r+16}" fill="none" stroke="#475569" stroke-width="3" stroke-linecap="round"/>`;
    // 备用的动滑轮上方留白，标「未接入」；淡画但器材本身不删、仍能拖能改。
    if(idle){
      s+=`<text x="${x}" y="${y-r-12}" font-size="11" text-anchor="middle" fill="#b45309" font-weight="700" data-rig-idle="1">备用 · 未接入</text>`;
      return `<g opacity="0.55">${s}</g>`;
    }
    // 名称放轮子左侧：钩码挂在正下方，字压在钩码上会看不清。
    // 多对滑轮只给第一个留标签，避免「自重 1 N」在相邻轮子间叠字。
    if(c.label!=='no'){
      s+=`<text x="${x-r-10}" y="${y+4}" font-size="11" text-anchor="end" fill="#475569">动滑轮</text>`;
      s+=`<text x="${x-r-10}" y="${y+18}" font-size="10" text-anchor="end" fill="#94a3b8">自重 ${c.movingWeight||1} N</text>`;
    }
    return s;
  },
  icon:'<circle cx="0" cy="-4" r="12" fill="#e2e8f0" stroke="#475569" stroke-width="2"/><circle cx="0" cy="-4" r="3" fill="#94a3b8"/><path d="M-7 10 Q0 22 7 10" fill="none" stroke="#475569" stroke-width="2"/>'
});

/* ---------- 12. 压强小桌：教材 9.1 的小桌（可正放/翻过来） ----------
 * 人教版八下 9.1：甲 桌腿朝下、乙 桌腿朝下加砝码、丙 桌面朝下加砝码。
 * 小桌只负责摆姿势：桌腿朝下＝四条细腿接触海绵，翻过来＝整块桌面贴海绵。
 * 砝码、海绵各自是独立元件，凹陷深度由压强换算（转换法），不在这件器材里写死。
 */
registerElement('pressureTable',{
  /* 教材 9.1 的规范性器材是「小桌＋砝码＋海绵」，但同一块长方体平放/竖放
   * 是完全等价的常见变式，而且「同一物体、压力不变、只换接触面」更好懂，
   * 也不会被看成一条凳子。默认画长方块，shape 可切回教材小桌。
   * 摆放方式直接决定接触面积：竖放 S、侧放 2S、平放 4S，不再是拍脑袋乘 8。 */
  name:'长方体物块',solveKind:'pressure',
  props:{shape:{unit:'—',label:'器材外形',options:['block','table']},
    placement:{unit:'—',label:'摆放方式（决定接触面积）',options:['up','side','flat']},
    area:{unit:'m²',label:'竖放时的接触面积 S',min:0.005,max:0.1,step:0.005},
    selfWeight:{unit:'N',label:'物块自身重力',min:0.5,max:10,step:0.5}},
  def:{shape:'block',placement:'up',area:0.02,selfWeight:2,force:4,flipped:'no'},
  desc:'教材 9.1 变式：同一长方块竖放/平放改变受力面积；上面加砝码改变压力。总压力 F=物块自重+砝码重，p=F/S',
  hit:{w:190,h:110,dx:-95,dy:-55},
  paint(c,view){
    const x=c.x,y=c.y,shape=c.shape||'block';
    const wood='#d6b37a',edge='#92400e';
    // sink 是「海绵凹陷了多少」，物块要跟着压下去，不能悬在凹陷上方
    const sink=Number(view&&view.sink)||0;
    const wrap=t=>sink?`<g transform="translate(0 ${sink})">${t}</g>`:t;
    let s='';
    if(shape==='table'){
      const flip=String(c.flipped||'no')==='yes';
      if(!flip){
        s+=`<rect x="${x-45}" y="${y-18}" width="90" height="12" rx="2" fill="${wood}" stroke="${edge}" stroke-width="2"/>`;
        s+=`<rect x="${x-45}" y="${y-18}" width="90" height="4" fill="#e7c98a"/>`;
        [[-35,-4],[-25,2],[35,-4],[25,2]].forEach(([dx,w])=>{
          s+=`<rect x="${x+dx-4}" y="${y-6}" width="8" height="26" rx="1" fill="${wood}" stroke="${edge}" stroke-width="1.5" opacity="${w>0?0.65:1}"/>`;
        });
        if(c.label!=='no')s+=`<text x="${x}" y="${y-24}" font-size="10" text-anchor="middle" fill="#64748b">桌腿朝下 · 受力面积小</text>`;
      }else{
        s+=`<rect x="${x-45}" y="${y+8}" width="90" height="12" rx="2" fill="${wood}" stroke="${edge}" stroke-width="2"/>`;
        [[-35,26],[-25,22],[35,26],[25,22]].forEach(([dx,h])=>{
          s+=`<rect x="${x+dx-4}" y="${y+8-h}" width="8" height="${h}" rx="1" fill="${wood}" stroke="${edge}" stroke-width="1.5"/>`;
        });
        if(c.label!=='no')s+=`<text x="${x}" y="${y-28}" font-size="10" text-anchor="middle" fill="#64748b">桌面朝下 · 受力面积大</text>`;
      }
      return wrap(s);
    }
    // 长方块：底边宽度由内核 pressureGeom() 按接触面积 S 算出来（画法和判定同一份），
    // 调面积滑杆时能明显看到物块变宽/变窄，海绵凹口也跟着变。
    const g=M.pressureGeom(c),w=g.w,h=g.h;
    const L=x-w/2,T=y-h/2,d=8;
    s+=`<path d="M${L} ${T} l${d} -${d} h${w} l-${d} ${d} Z" fill="#fde3b0" stroke="${edge}" stroke-width="1.5"/>`;
    s+=`<path d="M${L+w} ${T} l${d} -${d} v${h} l-${d} ${d} Z" fill="#c08a4a" stroke="${edge}" stroke-width="1.5"/>`;
    s+=`<rect data-body="block" x="${L}" y="${T}" width="${w}" height="${h}" rx="2" fill="${wood}" stroke="${edge}" stroke-width="2"/>`;
    s+=`<line x1="${L}" y1="${T+h}" x2="${L+w}" y2="${T+h}" stroke="#7c2d12" stroke-width="3"/>`;
    s+=`<line x1="${L+8}" y1="${T+10}" x2="${L+w-8}" y2="${T+10}" stroke="#e7c98a" stroke-width="1.5"/>`;
    const names={up:'竖放 · 接触面积 S（小）',side:'侧放 · 接触面积 2S',flat:'平放 · 接触面积 4S（大）'};
    // 标签挪到物块右侧：原来写在顶面正上方会压在砝码身上，读不清。
    if(c.label!=='no')s+=`<text x="${x+w/2+10}" y="${T+18}" font-size="10" text-anchor="start" fill="#64748b"`
      +` stroke="#fff" stroke-width="3" paint-order="stroke">${names[c.placement]||names.up}</text>`;
    return wrap(s);
  },
  icon:'<rect x="-22" y="-12" width="44" height="24" rx="2" fill="#d6b37a" stroke="#92400e" stroke-width="2"/><path d="M-22 -12 l6 -6 h44 l-6 6 M22 -12 l6 -6 v24 l-6 6" fill="none" stroke="#92400e" stroke-width="1.5"/>'
});
/* ---------- 12b. 砝码：教材 9.1 放在小桌上的金属砝码 ---------- */
registerElement('weightBlock',{
  // 砝码不是被单独研究的物体：套 gravity 会算出「质量 0 kg 的物体重力 0 N」
  // 这种假读数。它的重力由「砝码＋物块 → 总压力」这条关联链汇总给读数区。
  name:'砝码',solveKind:null,
  props:{newton:{unit:'N',label:'砝码重力',min:0.5,max:20,step:0.5}},
  def:{newton:2},
  desc:'压在长方块上增大压力；甲图不放，乙丙两图放同一个砝码（控制变量）。改这个数，海绵凹陷和 p=F/S 会一起变',
  hit:{w:44,h:34,dx:-22,dy:-20},
  paint(c,view){
    const x=c.x,y=c.y,N=Number(c.newton)||2;
    const sink=Number(view&&view.sink)||0;   // 跟着海绵凹陷一起下沉
    let s=`<path d="M${x-20} ${y+10} L${x-16} ${y-8} Q${x} ${y-12} ${x+16} ${y-8} L${x+20} ${y+10} Z" fill="#cbd5e1" stroke="#475569" stroke-width="2"/>`;
    s+=`<rect x="${x-9}" y="${y-17}" width="18" height="9" rx="2" fill="#94a3b8" stroke="#475569" stroke-width="1.5"/>`;
    s+=`<line x1="${x-14}" y1="${y+2}" x2="${x+14}" y2="${y+2}" stroke="#94a3b8" stroke-width="1"/>`;
    // 文字放砝码上方并加白描边：以前写在 y+24，正好落进下面的长方体块里，
    // 看起来像物块上刻了字，而不是砝码压在上面。
    // 没压在物块顶面上就标红：这 N 牛顿不计入总压力，别让学生以为悬着也压着。
    const loose=!!(view&&view.loose);
    s+=`<text x="${x}" y="${y-22}" font-size="10" text-anchor="middle"`
      +` fill="${loose?'#b91c1c':'#475569'}" stroke="#fff" stroke-width="3" paint-order="stroke"`
      +`>砝码 ${N} N${loose?'（没压上，不计入压力）':''}</text>`;
    return sink?`<g transform="translate(0 ${sink})">${s}</g>`:s;
  },
  icon:'<path d="M-14 10 L-11 -6 Q0 -10 11 -6 L14 10 Z" fill="#cbd5e1" stroke="#475569" stroke-width="2"/><rect x="-6" y="-12" width="12" height="6" fill="#94a3b8"/>'
});
/* ---------- 12c. 海绵：凹陷深浅＝压力作用效果（转换法） ---------- */
registerElement('sponge',{
  name:'海绵',solveKind:'pressure',
  props:{dent:{unit:'px',label:'凹陷深度（由 p 换算）',min:0,max:32,step:1},
    contactW:{unit:'px',label:'接触宽度',min:20,max:120,step:10}},
  def:{dent:0,contactW:70},
  desc:'教材 9.1 的转换法：用海绵凹陷深浅显示压力作用效果，凹陷由 p=F/S 换算（示意）',
  hit:{w:180,h:70,dx:-90,dy:-30},
  paint(c,view){
    const v=view||{};
    // 凹陷和读数由「砝码＋物块 → F/S → p」这条关联链算出，不再读预设写死的 13 和 200 Pa。
    const x=c.x,y=c.y,W=170,H=40;
    // 凹陷上限 14px（海绵厚 40px），物块下沉同量，压到底也不穿出海绵。
    const cap=Number(M.PRESSURE_GEOM?M.PRESSURE_GEOM.maxDent:14);
    const d=Math.max(0,Math.min(cap,Number(v.dent!=null?v.dent:c.dent)||0));
    const cw=Math.max(20,Math.min(W-10,Number(v.cw!=null?v.cw:c.contactW)||70));
    const top=y-H/2;
    // 上表面在接触段中间凹下去；凹陷深度由内核 spongeDent(p) 给，不手写猜
    let s=`<path data-dent="${d}" data-cw="${cw}" d="M${x-W/2} ${top} L${x-cw/2} ${top}`
      +` Q${x-cw/4} ${top+d*1.8} ${x} ${top+d}`
      +` Q${x+cw/4} ${top+d*1.8} ${x+cw/2} ${top}`
      +` L${x+W/2} ${top} L${x+W/2} ${y+H/2} L${x-W/2} ${y+H/2} Z"`
      +` fill="#fef08a" stroke="#ca8a04" stroke-width="2"/>`;
    for(let i=-3;i<=3;i++)for(let j=0;j<2;j++)
      s+=`<circle cx="${x+i*22+(j?8:0)}" cy="${y+6+j*11}" r="1.6" fill="#eab308" opacity=".55"/>`;
    if(c.tag)s+=`<text x="${x}" y="${y+H/2+18}" font-size="12" font-weight="700" text-anchor="middle" fill="#854d0e">${c.tag}</text>`;
    const readout=v.readout||c.readout||'';
    if(readout)s+=`<text x="${x}" y="${y+H/2+34}" font-size="10" text-anchor="middle" fill="#64748b">${readout}</text>`;
    return s;
  },
  icon:'<rect x="-22" y="-4" width="44" height="16" rx="2" fill="#fef08a" stroke="#ca8a04" stroke-width="2"/><path d="M-12 -4 Q0 4 12 -4" fill="none" stroke="#ca8a04"/>'
});
/* ---------- 12d. 液体压强计：U 形管 + 橡胶管 + 探头（教材 9.2） ---------- */
registerElement('manometer',{
  name:'U形管压强计',solveKind:'liquidPressure',
  props:{depth:{unit:'m',label:'探头到液面的深度 h',min:0.05,max:0.5,step:0.05},
    tubeRho:{unit:'kg/m³',label:'U形管内染色水密度 ρ管',min:500,max:2000,step:100},
    direction:{unit:'—',label:'橡皮膜朝向',options:['down','up','left','right']},
    seal:{unit:'—',label:'气密性（实验前先检查）',options:['good','leak']}},
  def:{depth:0.2,tubeRho:1000,direction:'down',seal:'good'},
  desc:'教材 9.2：p=ρ液gh 由烧杯液体和探头深度定；Δh=p/(ρ管g) 由管内染色水定。橡皮膜四个朝向都能测；实验前先查气密性，漏气时液面差会缩小',
  hit:{w:120,h:150,dx:-60,dy:-75},
  paint(c,view){
    const v=view||{};
    const x=c.x,y=c.y;
    // ρ液 从「关联的容器」来，ρ管 是这件器材自己的属性。两者不再混成一个数。
    const rho=Number(v.rho!=null?v.rho:c.rho)||1000;
    const h=Number(v.h!=null?v.h:c.depth)||0.2;
    const tubeRho=Number(c.tubeRho)||1000;
    const dirKey=v.direction||c.direction||'down';
    const dir=M.probeDir(dirKey);
    const seal=v.seal!=null?v.seal:(c.seal||'good');
    const p=Number(v.p!=null?v.p:M.liquidPressure(rho,h));
    const d=Number(v.delta!=null?v.delta:M.manometerDeltaWithSeal(p,tubeRho,seal));
    const bulge=Number(v.bulge!=null?v.bulge:M.probeBulge(p));
    const steps=v.steps||M.liquidPressureSteps(rho,h,tubeRho);
    const px=Number(v.probeX!=null?v.probeX:(c.probeX||330));
    const py=Number(v.probeY!=null?v.probeY:(c.probeY||330));
    const armW=16,gap=46,L=x-gap/2,R=x+gap/2,top=y-70,bot=y+62,mid=y+18;
    // 液柱画到管子顶就封顶，但文字仍写真实 Δh 格数（示意刻度，不是 1:1 比例尺）。
    const shown=Math.min(86,Math.max(3,d));
    let s=`<g data-mano-seal="${seal}" data-mano-dir="${dirKey}" data-mano-bulge="${bulge}">`;
    // 刻度板：带数字的 ±40 / ±20 / 0，教材压强计上就是这种中间为零的刻度
    s+=`<rect x="${x-34}" y="${top-6}" width="68" height="${bot-top+22}" rx="4" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/>`;
    s+=`<path data-delta="${d}" d="M${L} ${top} L${L} ${bot} Q${L} ${bot+14} ${x} ${bot+14} Q${R} ${bot+14} ${R} ${bot} L${R} ${top}" fill="none" stroke="#475569" stroke-width="4"/>`;
    // 左侧受压液面下降、右侧上升；高度差由 Δh=p/(ρ管g) 换算（转换法）
    const lft=mid+shown/2,rgt=mid-shown/2;
    s+=`<rect x="${L-armW/2+2}" y="${lft}" width="${armW-4}" height="${bot-lft+8}" fill="#f43f5e" opacity=".88"/>`;
    s+=`<rect x="${R-armW/2+2}" y="${rgt}" width="${armW-4}" height="${bot-rgt+8}" fill="#f43f5e" opacity=".88"/>`;
    for(let i=-4;i<=4;i++){
      const yy=mid+i*12,maj=i%2===0;
      s+=`<line x1="${x-30}" y1="${yy}" x2="${x-20}" y2="${yy}" stroke="#94a3b8" stroke-width="1"/>`;
      if(maj)s+=`<text x="${x-33}" y="${yy+3}" font-size="8" text-anchor="end" fill="#64748b">${i===0?'0':Math.abs(i)*20}</text>`;
    }
    s+=`<line x1="${L}" y1="${lft}" x2="${R+30}" y2="${lft}" stroke="#dc2626" stroke-width="1" stroke-dasharray="4 3"/>`;
    s+=`<line x1="${L}" y1="${rgt}" x2="${R+30}" y2="${rgt}" stroke="#dc2626" stroke-width="1" stroke-dasharray="4 3"/>`;
    s+=`<line x1="${R+24}" y1="${rgt}" x2="${R+24}" y2="${lft}" stroke="#b45309" stroke-width="1.5"/>`;
    s+=`<text x="${R+28}" y="${mid+3}" font-size="10" text-anchor="start" fill="#b45309">Δh</text>`;
    s+=`<text x="${x}" y="${bot+34}" font-size="11" text-anchor="middle" fill="#475569">液面差 ${Math.round(d)} 格（1格=1cm 示意） · p=${p} Pa</text>`;
    s+=`<text x="${x}" y="${bot+54}" font-size="10" text-anchor="middle" fill="#64748b">ρ液=${rho} kg/m³ · ρ管=${tubeRho} kg/m³ · g=${steps.g} N/kg</text>`;
    // 分步代入：读数区、画面、公式卡读的是同一份 steps，不许各写一份数字。
    // 实验台页有独立的「分步代入」卡，器材上就不再把同一组数字印第二遍；
    // 自由搭建页没有卡，这两行照常显示。
    if(!v.compact){
      s+=`<text x="${x}" y="${bot+72}" font-size="10" text-anchor="middle" fill="#0369a1">p=ρ液gh=${steps.rho}×${steps.g}×${steps.h}=${steps.p} Pa</text>`;
      s+=`<text x="${x}" y="${bot+88}" font-size="10" text-anchor="middle" fill="#b45309">Δh=p/(ρ管g)=${steps.dhCm} cm</text>`;
    }
    // 气密性：教材要求实验前先看两侧液面是否相平；漏气时画气泡并标红
    if(seal==='leak'){
      s+=`<circle cx="${L}" cy="${top+12}" r="4" fill="none" stroke="#dc2626" stroke-width="1.5"/>`;
      s+=`<text x="${x}" y="${top-14}" font-size="10" text-anchor="middle" fill="#dc2626">气密性不好：拆下橡皮管重新装</text>`;
    }
    s+=`</g>`;
    /* 橡皮管要真的接在探头「背面」：膜朝 +dir，盒背在 -dir 方向 9px（盒局部 y=-9）。
     * 旧版终点按「px-18-dir*12, py-10-dir*12」写死，实测四个方向都偏 18~23px，
     * 看着像擦边搭上去。四档共用这一份背面几何，控制点也沿背面方向外推，
     * 让软管从背面接出而不是横穿橡皮膜。端点写进 data-* 供判据逐档量。 */
    const bx=px-dir.dx*9,by=py-dir.dy*9;
    /* 控制点沿「背面方向」再外推 40px，软管才从背面接出；
     * 否则膜朝上时管子会从膜上方横穿过去、压住黄色压强箭头。 */
    /* 右偏量 A 必须小于背面外推量 B：否则膜朝右时控制点落在盒右侧（膜那一侧），
     * 软管末端会擦过橡皮膜。水平两档还要把控制点再抬高 25px——采样发现
     * 膜朝右时曲线会在 x≈膜所在竖线处穿过膜的上边缘（间距 0，不是容差误报）。
     * 只对 |dx|=1 加这一项，竖直两档保持「控制点在背面侧」不破。 */
    const c2x=bx+35-dir.dx*40,c2y=by-20-dir.dy*40-Math.abs(dir.dx)*25;
    const hose=`M${L} ${top} C${L-40} ${top-20} ${c2x} ${c2y} ${bx} ${by}`;
    // 橡胶管从 U 形管左臂接到烧杯里的探头（红色软管，跟教材插图一致）
    s+=`<path data-mano-hose="1" data-hose-end="${bx},${by}" d="${hose}" fill="none" stroke="#7f1d1d" stroke-width="6" stroke-linecap="round"/>`;
    s+=`<path d="${hose}" fill="none" stroke="#b91c1c" stroke-width="3.5" stroke-linecap="round"/>`;
    // 探头盒随橡皮膜方向转：膜在哪一侧，盒就朝哪一侧；四个方向共用一份几何
    const ang=Math.atan2(dir.dy,dir.dx)*180/Math.PI-90;
    s+=`<g transform="translate(${px} ${py}) rotate(${ang})" data-probe-dir="${dirKey}">`;
    s+=`<rect x="-15" y="-9" width="30" height="18" rx="3" fill="#e2e8f0" stroke="#475569" stroke-width="2"/>`;
    // 橡皮膜被液体压得往盒内凹：凸量由内换算给出，随 p 单调、封顶
    s+=`<path data-membrane="1" d="M-14 10 Q0 ${10-bulge*2} 14 10 L14 12 L-14 12 Z" fill="#fb7185" stroke="#be123c" stroke-width="1.2"/>`;
    s+=`</g>`;
    // 压强箭头指向橡皮膜（教材：液体内部向各个方向都有压强）。
    // 箭头头部手画三角形，不引用 SVG marker：分层源码里没有 defs，引用会画不出来。
    const ax=px+dir.dx*40,ay=py+dir.dy*40;
    const tx=px+dir.dx*17,ty=py+dir.dy*17;
    const ux=-dir.dx,uy=-dir.dy,vx=-uy,vy=ux;
    s+=`<g data-pressure-arrow="1" data-arrow-dir="${dirKey}">`;
    s+=`<line x1="${ax}" y1="${ay}" x2="${tx}" y2="${ty}" stroke="#fbbf24" stroke-width="2.5"/>`;
    s+=`<polygon points="${tx},${ty} ${tx-ux*9+vx*4},${ty-uy*9+vy*4} ${tx-ux*9-vx*4},${ty-uy*9-vy*4}" fill="#fbbf24"/>`;
    s+=`</g>`;
    s+=`<text x="${px}" y="${py-26}" font-size="10" text-anchor="middle" fill="#475569" stroke="#fff" stroke-width="3" paint-order="stroke">探头 h=${h} m · 膜${dir.name}</text>`;
    return s;
  },
  icon:'<path d="M-12 -14 L-12 10 Q0 18 12 10 L12 -14" fill="none" stroke="#475569" stroke-width="3"/><path d="M-12 -2 H12" stroke="#f43f5e" stroke-width="5"/>'
});

/* ---------- 13. 刻度尺：测长度（课标必做：用刻度尺测长度、用表测时间） ---------- */
registerElement('ruler',{
  name:'刻度尺',solveKind:'length',
  props:{length:{unit:'m',label:'量程',min:0.1,max:2,step:0.1},
    division:{unit:'m',label:'分度值',min:0.001,max:0.01,step:0.001}},
  def:{length:1,division:0.01},
  desc:'人教版八上 1.1：先看量程、分度值、零刻度线；读数估读到分度值下一位。改分度值，尺上小格密度、标签位数、估读位数一起变',
  hit:{w:200,h:44,dx:-100,dy:-14},   // 尺身 200×26，别用 140×180 的大框
  paint(c){
    const x=c.x,y=c.y,W=200,H=26,L=c.length||1;
    const div=Math.max(0.0001,Number(c.division)||0.01);
    // 分度值原来是「只写进文字、不进刻度」的假参数：不管改成 1 mm 还是 1 cm，
    // 尺上永远 10 条线。现在每个大格里的短线数按 (L/10)÷分度值 算。
    // 真实米尺 1 mm 有 1000 小格，画面画不下，每大格最多取 12 条作示意，
    // 并在文字里写明这是示意，读数位数仍按真实分度值走。
    const major=10;
    const realMinor=Math.max(1,Math.round((L/major)/div));
    const minor=Math.min(12,realMinor);
    const labD=Math.min(3,decimalsOf(div)),estD=Math.min(4,labD+1);
    // 估读示例不能超出这把尺的量程（0.1 m 的尺不能拿来读 0.346 m）。
    const sample=Math.min(0.346,L*0.8),unit=div/10;
    const est=(Math.round(sample/unit)*unit).toFixed(estD);
    const gridTxt=realMinor>minor
      ?`一大格应 ${realMinor} 小格，画面 ${minor} 格示意（别按画面数格读数）`
      :`一大格 ${minor} 小格`;
    let s=`<rect x="${x-W/2}" y="${y-H/2}" width="${W}" height="${H}" rx="2" fill="#fef9c3" stroke="#b45309" stroke-width="2"`
      +` data-minor="${minor}" data-real-minor="${realMinor}" data-division="${trimNum(div)}" data-estimate="${est}"/>`;
    for(let j=1;j<major*minor;j++){
      if(j%minor===0)continue;
      const tx=x-W/2+j*W/(major*minor);
      s+=`<line x1="${tx}" y1="${y-H/2}" x2="${tx}" y2="${y-H/2+6}" stroke="#92400e" stroke-width="0.6" data-minor-tick="1"/>`;
    }
    for(let i=0;i<=major;i++){
      const tx=x-W/2+i*W/major,big=i%5===0;
      s+=`<line x1="${tx}" y1="${y-H/2}" x2="${tx}" y2="${y-H/2+12}" stroke="#92400e" stroke-width="${big?1.6:1.1}"/>`;
      if(big)s+=`<text x="${tx}" y="${y-H/2-4}" font-size="9" text-anchor="middle" fill="#92400e">${(L*i/major).toFixed(labD)}</text>`;
    }
    s+=`<text x="${x}" y="${y+H/2+16}" font-size="11" text-anchor="middle" fill="#64748b">量程 ${L}m · 分度值 ${trimNum(div)}m · ${gridTxt} · ${trimNum(sample)}m 记作 ${est}m</text>`;
    return s;
  },
  icon:'<rect x="-22" y="-6" width="44" height="12" fill="#fef9c3" stroke="#b45309"/><path d="M-14 -6 V0 M-6 -6 V0 M2 -6 V0 M10 -6 V0 M18 -6 V0" stroke="#92400e"/>'
});

/* ---------- 14. 停表：测时间 ---------- */
registerElement('stopwatch',{
  name:'停表',solveKind:'time',
  props:{time:{unit:'s',label:'读数',min:0.1,max:60,step:0.1}},
  def:{time:10},
  desc:'人教版八上 1.1：机械停表分度值 0.1 s，读数＝小盘分针＋大盘秒针；配合刻度尺算平均速度',
  paint(c){
    const x=c.x,y=c.y,r=34,t=Number.isFinite(Number(c.time))?Number(c.time):10;
    // 以前只画一根红针，等于把停表画成了钟：教材要求先看量程、分度值，
    // 再「小盘读分＋大盘读秒」。补小盘分针、0.1 s 分度值和可判据的读数属性。
    const minute=Math.floor(t/60),sec=t-minute*60;
    let s=`<circle cx="${x}" cy="${y}" r="${r}" fill="#f8fafc" stroke="#475569" stroke-width="3"`
      +` data-division="0.1" data-minute="${minute}" data-second="${trimNum(sec)}"/>`;
    s+=`<rect x="${x-7}" y="${y-r-12}" width="14" height="9" rx="2" fill="#94a3b8" stroke="#475569"/>`;
    s+=`<path d="M${x-6} ${y-r-12} L${x-4} ${y-r} M${x+6} ${y-r-12} L${x+4} ${y-r}" stroke="#475569" stroke-width="2"/>`;
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6-Math.PI/2;
      s+=`<line x1="${x+Math.cos(a)*(r-5)}" y1="${y+Math.sin(a)*(r-5)}" x2="${x+Math.cos(a)*(r-1)}" y2="${y+Math.sin(a)*(r-1)}" stroke="#64748b" stroke-width="1"/>`;
    }
    // 小盘分针（本课件量程 60 s，最多读 1 分）
    const my=y-14,mr=9;
    s+=`<circle cx="${x}" cy="${my}" r="${mr}" fill="#fff" stroke="#94a3b8" stroke-width="1.5"/>`;
    for(let i=0;i<6;i++){
      const b=i*Math.PI/3-Math.PI/2;
      s+=`<line x1="${x+Math.cos(b)*(mr-3)}" y1="${my+Math.sin(b)*(mr-3)}" x2="${x+Math.cos(b)*(mr-1)}" y2="${my+Math.sin(b)*(mr-1)}" stroke="#94a3b8" stroke-width="0.8"/>`;
    }
    const ma=(minute%30)/30*2*Math.PI-Math.PI/2;
    s+=`<line x1="${x}" y1="${my}" x2="${x+Math.cos(ma)*(mr-4)}" y2="${my+Math.sin(ma)*(mr-4)}" stroke="#475569" stroke-width="1.8"/>`;
    // 大盘秒针
    const a=sec/60*2*Math.PI-Math.PI/2;
    s+=`<line x1="${x}" y1="${y}" x2="${x+Math.cos(a)*(r-10)}" y2="${y+Math.sin(a)*(r-10)}" stroke="#dc2626" stroke-width="2.5"/>`;
    s+=`<circle cx="${x}" cy="${y}" r="3" fill="#dc2626"/>`;
    // 主读数牌必须单独一行写 `t=0s`／`t=2s`：速度实验的实验台页靠这块牌子
    // 判断「停表有没有归零／有没有停在 2 s」，把分秒说明并进主读数会让它读不到。
    s+=`<text x="${x}" y="${y+r+18}" font-size="11" text-anchor="middle" fill="#64748b">t=${trimNum(t)}s</text>`;
    s+=`<text x="${x}" y="${y+r+31}" font-size="10" text-anchor="middle" fill="#64748b">分度值 0.1 s · 小盘读分 + 大盘读秒（${minute}分${trimNum(sec)}秒）</text>`;
    return s;
  },
  icon:'<circle cx="0" cy="0" r="13" fill="#f8fafc" stroke="#475569" stroke-width="2"/><path d="M0 0 L0 -9" stroke="#dc2626" stroke-width="2"/>'
});

/* ---------- 21. 钢球：动能实验的「运动物体」 ---------- */
registerElement('steelBall',{
  name:'钢球',solveKind:'kinetic',
  props:{mass:{unit:'g',label:'钢球质量',min:50,max:200,step:10},
    height:{unit:'cm',label:'斜槽释放高度',min:5,max:30,step:1}},
  def:{mass:100,height:15},
  desc:'不同质量的钢球从斜槽同一高度滚下，到达水平面的速度相同；同一钢球放得越高，到达水平面速度越大',
  hit:{w:38,h:38,dx:-19,dy:-19},
  paint(c,view){
    const N=(v,d)=>Number.isFinite(Number(v))?Number(v):d;
    const x=N(c.x,202),y=N(c.y,345),mg=N(c.mass,100);
    const P=M.kineticParams({mass:mg,height:N(c.height,15),friction:N(c.friction,0.6)});
    const r=N(view.ballR,P.r),roll=N(view.roll,0);
    const ang=Number((roll/r*180/Math.PI).toFixed(1));
    // 自转条纹按「球在材料坐标里滚过的弧长」转（对标作品的 gN3_steel 思路）：
    // 不是给球挂一个匀速 CSS 动画，斜面加速、水平匀速、撞后停下都用同一份 roll。
    let s=`<g data-steel-ball="1" data-mass="${mg}" data-roll="${ang}">`;
    s+=`<circle cx="${x}" cy="${y}" r="${r}" fill="#94a3b8" stroke="#334155" stroke-width="1.5"/>`;
    s+=`<circle cx="${x}" cy="${y}" r="${r-2}" fill="#cbd5e1" stroke="none"/>`;
    s+=`<g transform="rotate(${ang} ${x} ${y})" data-ball-roll="1">`
      +`<path d="M${x-r*0.82} ${y} Q${x} ${y-r*0.36} ${x+r*0.82} ${y}" fill="none" stroke="#64748b" stroke-width="1.2"/>`
      +`<path d="M${x-r*0.82} ${y} Q${x} ${y+r*0.36} ${x+r*0.82} ${y}" fill="none" stroke="#64748b" stroke-width="1.2"/>`
      +`<circle cx="${x+r*0.55}" cy="${y}" r="1.6" fill="#475569"/>`
      +`</g>`;
    // 高光不跟着转，才有金属球的立体感
    s+=`<circle cx="${x-r*0.34}" cy="${y-r*0.38}" r="${r*0.24}" fill="#fff" opacity=".72"/>`;
    s+=`<text x="${x}" y="${y-r-8}" font-size="10" text-anchor="middle" fill="#334155">${mg} g 钢球</text>`;
    s+=`</g>`;
    return s;
  },
  icon:'<circle cx="0" cy="0" r="12" fill="#cbd5e1" stroke="#334155" stroke-width="2"/><circle cx="-4" cy="-4" r="3" fill="#fff"/>'
});

/* ---------- 22. 斜槽与水平轨道：动能实验的教材装置 ---------- */
registerElement('kineticTrack',{
  name:'斜槽与水平轨道',solveKind:'kinetic',hitFirst:true,
  props:{friction:{unit:'N',label:'木块受到的摩擦阻力',min:0.3,max:1.2,step:0.1}},
  def:{friction:0.6},
  desc:'钢球从斜槽滚下，撞水平轨道上的木块；h 尺读释放高度、s 尺读木块被推距离（转换法）。对比实验里阻力必须保持相同',
  hit:{w:280,h:155,dx:-280,dy:-155},   // 只盖斜槽楔形，别盖住球和木块
  paint(c,view){
    const N=(v,d)=>Number.isFinite(Number(v))?Number(v):d;
    const V=M.KINETIC_VIEW,k=V.pxPerM;
    const xb=N(c.x,V.slopeFootX),by=N(c.y,V.groundY);
    const th=V.thetaDeg*Math.PI/180,hi=V.trackHiM*k,run=hi/Math.tan(th);
    const xl=xb-run,rx=xl-26,x0=xb+V.gapM*k;
    const hcm=N(view.releaseH,15),f=N(view.friction,N(c.friction,V.fN));
    const ry=by-hcm/100*k;
    const marks=Array.isArray(view.marks)?view.marks:[];
    const ct=view.contrast||{};
    let s=`<g data-kinetic-track="1" data-friction="${f}" data-release-h="${hcm}">`;
    // 水平轨道 + 地面
    s+=`<rect data-track-top="1" x="${x0-50}" y="${by}" width="${k+130}" height="9" rx="2" fill="#e2e8f0" stroke="#94a3b8" stroke-width="1.5"/>`;
    s+=`<line x1="${x0-50}" y1="${by+9}" x2="${x0+k+80}" y2="${by+9}" stroke="#cbd5e1" stroke-width="2"/>`;
    // 斜槽楔形（教材里的斜面/斜槽），斜边就是钢球滚下来的轨道
    s+=`<polygon points="${xl},${by} ${xl},${by-hi} ${xb},${by}" fill="#dbe3ee" stroke="#64748b" stroke-width="2"/>`;
    s+=`<line x1="${xl}" y1="${by-hi}" x2="${xb}" y2="${by}" stroke="#475569" stroke-width="3"/>`;
    s+=`<text x="${xl+58}" y="${by-46}" font-size="10" fill="#64748b">斜槽 30°</text>`;
    // 高度尺：0–30 cm，每 2 cm 一条细线、每 10 cm 标数字
    s+=`<g data-h-ruler="1"><line x1="${rx}" y1="${by}" x2="${rx}" y2="${by-hi}" stroke="#94a3b8" stroke-width="1.2"/>`;
    for(let cm=0;cm<=30;cm+=2){
      const yy=by-cm/100*k,long=cm%10===0;
      s+=`<line x1="${rx}" y1="${yy}" x2="${rx+(long?9:5)}" y2="${yy}" stroke="#94a3b8" stroke-width="1"/>`;
      if(long)s+=`<text x="${rx-4}" y="${yy+3}" font-size="9" text-anchor="end" fill="#64748b">${cm}</text>`;
    }
    // 四行说明已上移到 y≤220，这个 y=250 的单位标签不会再撞上；
    // 别改成右对齐，x=29 的尺子左边会把「h」裁掉，只剩「/ cm」。
    s+=`<text x="${rx+2}" y="${by-hi-10}" font-size="10" fill="#64748b">h / cm</text></g>`;
    // 释放高度虚线：画到斜边上对应 h 的那一点，学生看得出「高度」是斜槽上的位置
    const releaseX=xb-hcm/100/Math.tan(th)*k;
    s+=`<line data-release-line="1" x1="${rx}" y1="${ry}" x2="${releaseX}" y2="${ry}" stroke="#8b5cf6" stroke-width="1.6" stroke-dasharray="5 4"/>`;
    s+=`<text x="${rx+12}" y="${ry-7}" font-size="11" fill="#7c3aed">h = ${hcm} cm</text>`;
    // 距离尺：0–100 cm，每 2 cm 一条细线、每 20 cm 标数字
    s+=`<g data-s-ruler="1"><line x1="${x0}" y1="${by+22}" x2="${x0+k}" y2="${by+22}" stroke="#94a3b8" stroke-width="1.2"/>`;
    for(let cm=0;cm<=100;cm+=2){
      const xx=x0+cm/100*k,long=cm%20===0;
      s+=`<line x1="${xx}" y1="${by+22}" x2="${xx}" y2="${by+22+(long?9:5)}" stroke="#94a3b8" stroke-width="1"/>`;
      if(long)s+=`<text x="${xx}" y="${by+45}" font-size="9" text-anchor="middle" fill="#64748b">${cm}</text>`;
    }
    // 单位标签原来贴在 x0+k+6、y=by+40，正好和「100」这个刻度数字挤在一起，
    // 放大截图才看见；下移到尺子下方并留一个可测标记。
    s+=`<text data-s-unit="1" x="${x0+k+4}" y="${by+58}" font-size="10" fill="#64748b">s / cm</text></g>`;
    // 前几次实验的停止标记：留在尺上才比得出来（对标作品的 #1/#2 虚线）
    marks.forEach(m=>{
      const xx=x0+Number(m.s)/100*k;
      s+=`<g data-stop-mark="${m.i}"><line x1="${xx}" y1="${by-36}" x2="${xx}" y2="${by}" stroke="#94a3b8" stroke-width="1.2" stroke-dasharray="3 3"/>`
        +`<text x="${xx}" y="${by-41}" font-size="9" text-anchor="middle" fill="#64748b">#${m.i}</text></g>`;
    });
    // 教材规则写在画面上：转换法、控制变量、阻力相同，别只放在讲稿里
    const lines=[
      '转换法：木块被推得越远 → 钢球动能越大',
      '控制变量：同一钢球改高度看速度；同一高度改质量看质量',
      '钢球必须由静止释放（不能用手推）；改高度是为改速度，不是「高度影响动能」',
      `每次木块阻力 f = ${f} N 要相同；水平面绝对光滑（f=0）木块不停，转换法失效`,
      '〔拓展〕v=√(2gh)、s=Ek/f 是理想化估算，初中只用它比较大小'
    ];
    lines.forEach((t,i)=>{
      // 五行整体上移：斜槽顶在 y=260、高度尺单位标签在 y=250，
      // 从 166 起写第五行会压到标尺；从 148 起最后一行在 220，留 30px 空。
      s+=`<text data-kinetic-rule="${i}" x="40" y="${148+i*18}" font-size="10" fill="${i===0?'#b45309':'#475569'}">${t}</text>`;
    });
    // 自动对照结论：从记录表里找出「m 相同 h 不同」「h 相同 m 不同」的两组
    const cy=500;
    s+=`<text data-contrast-speed="1" x="40" y="${cy}" font-size="11" fill="#b45309">${ct.speed||'∅ 速度组：同一钢球，改高度再跑一次'}</text>`;
    s+=`<text data-contrast-mass="1" x="40" y="${cy+20}" font-size="11" fill="#1d4ed8">${ct.mass||'∅ 质量组：同一高度，换钢球质量再跑一次'}</text>`;
    if(ct.blocked||view.overrun)
      s+=`<text data-contrast-warn="1" x="40" y="${cy+40}" font-size="10" fill="#dc2626">有阻力不同或木块滑出轨道的组，不能拿来比较；请保持 f 相同、s 不超过 100 cm。</text>`;
    s+=`</g>`;
    return s;
  },
  icon:'<polygon points="-20,10 -20,-10 4,10" fill="#dbe3ee" stroke="#64748b" stroke-width="1.5"/><line x1="4" y1="10" x2="20" y2="10" stroke="#64748b" stroke-width="2"/>'
});

/* ---------- 23. 滑板轨道：参数化 y(x) 的教材滑道（对标「能量滑板」） ---------- */
registerElement('skateTrack',{
  name:'滑板轨道',solveKind:'energySkate',
  props:{preset:{unit:'—',label:'轨道形状',options:['bowl','long','twin']},
    mu:{unit:'—',label:'摩擦系数 μ',min:M.SKATE_VIEW.muMin,max:M.SKATE_VIEW.muMax,step:M.SKATE_VIEW.muStep}},
  def:{preset:'bowl',mu:0.02},
  desc:'碗形谷／长滑道／双峰滑道三条参数化曲线；高度越低动能越大，摩擦越大越多机械能变成内能',
  hit:{w:760,h:360,dx:-380,dy:-300},
  paint(c,view){
    const N=(v,d)=>Number.isFinite(Number(v))?Number(v):d;
    const preset=M.SKATE_TRACKS[c.preset]?c.preset:'bowl';
    // 轨道坐标全部相对器材自己的 (x,y)：实验台页整架拖动、自由搭建页拖到别处，
    // 画面和滑板者都跟着走，不能画成钉死在画布左上角的背景图。
    const x0=N(c.x,480)-370,x1=N(c.x,480)+370,baseY=N(c.y,470),pxPerM=700;
    const mu=N(view.mu,N(c.mu,0.02)),name=M.SKATE_TRACKS[preset].name;
    let s=`<g data-skate-track="1" data-track-preset="${preset}" data-track-mu="${mu}"`
      +` data-track-x0="${x0}" data-track-x1="${x1}" data-track-base="${baseY}">`;
    // 高度网格：0.1 m 一条，读数网格跟内核的势能零点同一份几何
    for(let cm=0;cm<=30;cm+=10){
      const yy=baseY-cm/100*pxPerM;
      s+=`<line x1="${x0}" y1="${yy}" x2="${x1}" y2="${yy}" stroke="#cbd5e1" stroke-width="1" stroke-dasharray="4 5"/>`
        +`<text x="${x0-8}" y="${yy+3}" font-size="9" text-anchor="end" fill="#94a3b8">${cm} cm</text>`;
    }
    // 轨道曲线：直接采样内核的参数化 y(x)，不在画法里另写一条曲线
    const pts=[];
    for(let i=0;i<=60;i++){
      const t=i/60,xx=x0+(x1-x0)*t,h=M.skateTrackH(preset,t);
      pts.push(`${xx.toFixed(1)},${(baseY-h*pxPerM).toFixed(1)}`);
    }
    s+=`<polygon points="${pts.join(' ')} ${x1},${baseY+52} ${x0},${baseY+52}" fill="#e7edf5" stroke="none"/>`;
    s+=`<polyline points="${pts.join(' ')}" fill="none" stroke="#475569" stroke-width="4" stroke-linejoin="round"/>`;
    s+=`<polyline points="${pts.join(' ')}" fill="none" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="7 5"/>`;
    // 支架：教材里的滑道有立柱，不是一条悬空的线
    [190,370,550,730].forEach(xx=>{
      const t=(xx-x0)/(x1-x0),yy=baseY-M.skateTrackH(preset,t)*pxPerM;
      s+=`<line x1="${xx}" y1="${yy}" x2="${xx}" y2="${baseY+52}" stroke="#94a3b8" stroke-width="2"/>`;
      s+=`<line x1="${xx-13}" y1="${baseY+52}" x2="${xx+13}" y2="${baseY+52}" stroke="#64748b" stroke-width="3"/>`;
    });
    s+=`<line x1="${x0}" y1="${baseY+52}" x2="${x1}" y2="${baseY+52}" stroke="#64748b" stroke-width="3"/>`;
    s+=`<text x="${x0}" y="${baseY+72}" font-size="11" fill="#334155">${name} · 摩擦系数 μ=${mu}（μ=0 时只有动能和势能相互转化，机械能守恒）</text>`;
    // 纵向 700 px/m、横向约 62 px/m：高度被放大了约 11 倍才看得见起伏。
    // 不写清楚就是伪造坡度，教材上的滑道没有这么陡。
    s+=`<text x="${x0}" y="${baseY+90}" font-size="10" fill="#94a3b8">高度方向放大显示（坡度角只作示意），轨道实际长度 ${M.SKATE_VIEW.trackWM} m</text>`;
    s+=`</g>`;
    return s;
  },
  icon:'<path d="M-22,-8 Q0,16 22,-8" fill="none" stroke="#475569" stroke-width="3"/><circle cx="-14" cy="0" r="3" fill="#f59e0b"/>'
});

/* ---------- 24. 滑板者：跟着轨道倾斜的人形器材，不是一个圆点 ---------- */
registerElement('skater',{
  name:'滑板者',solveKind:'energySkate',
  props:{mass:{unit:'kg',label:'滑板者质量',min:M.SKATE_VIEW.massMin,max:M.SKATE_VIEW.massMax,step:10}},
  def:{mass:60},
  desc:'质量和高度决定重力势能；质量只改变能量大小，不改变同一高度下的速度',
  hit:{w:52,h:74,dx:-26,dy:-64},
  paint(c,view){
    const N=(v,d)=>Number.isFinite(Number(v))?Number(v):d;
    const x=N(c.x,150),y=N(c.y,300),mg=N(c.mass,60);
    const tilt=N(view.tilt,0),phase=view.phase||'';
    let s=`<g data-skater="1" data-skater-mass="${mg}" data-skater-phase="${phase}" transform="rotate(${tilt} ${x} ${y})">`;
    // 滑板 + 两个轮子（器材化，不是一根横线）
    s+=`<rect x="${x-24}" y="${y-4}" width="48" height="7" rx="3" fill="#b45309" stroke="#78350f" stroke-width="1.2"/>`;
    s+=`<circle cx="${x-15}" cy="${y+6}" r="4" fill="#334155"/><circle cx="${x+15}" cy="${y+6}" r="4" fill="#334155"/>`;
    // 腿 / 身体 / 手臂 / 头 / 头盔
    s+=`<path d="M${x-7} ${y-6} L${x-11} ${y-24} L${x-3} ${y-38}" fill="none" stroke="#1e293b" stroke-width="4" stroke-linecap="round"/>`;
    s+=`<path d="M${x+8} ${y-6} L${x+12} ${y-24} L${x+4} ${y-38}" fill="none" stroke="#1e293b" stroke-width="4" stroke-linecap="round"/>`;
    s+=`<path d="M${x-3} ${y-38} L${x+4} ${y-38} L${x+5} ${y-58} L${x-6} ${y-58} Z" fill="#2563eb" stroke="#1e3a8a" stroke-width="1.2"/>`;
    s+=`<path d="M${x-6} ${y-54} L${x-22} ${y-46} M${x+5} ${y-54} L${x+20} ${y-60}" fill="none" stroke="#2563eb" stroke-width="4" stroke-linecap="round"/>`;
    s+=`<circle cx="${x-1}" cy="${y-66}" r="8" fill="#fcd9b6" stroke="#92400e" stroke-width="1"/>`;
    s+=`<path d="M${x-10} ${y-69} A10 10 0 0 1 ${x+9} ${y-69} Z" fill="#dc2626" stroke="#7f1d1d" stroke-width="1"/>`;
    // 质量标签反向旋转，人随坡倾斜但字保持水平，不然 60 kg 会斜着写。
    s+=`<g transform="rotate(${-tilt} ${x} ${y-82})"><text x="${x}" y="${y-82}" font-size="10" text-anchor="middle" fill="#334155">${mg} kg</text></g>`;
    s+=`</g>`;
    return s;
  },
  icon:'<circle cx="0" cy="-10" r="5" fill="#fcd9b6" stroke="#92400e"/><path d="M-6,-4 L6,-4 L2,10 L-5,10 Z" fill="#2563eb"/><line x1="-10" y1="12" x2="10" y2="12" stroke="#b45309" stroke-width="3"/>'
});

/* ---------- 25. 竖直弹簧装置：托盘＋螺旋弹簧＋底座＋小球＋四条关键位置线 ---------- */
registerElement('springRig',{
  name:'弹簧与小球装置',solveKind:'springDrop',
  props:{k:{unit:'N/m',label:'劲度系数 k',min:80,max:320,step:20},
    height:{unit:'cm',label:'释放高度 h',min:6,max:34,step:1},
    mass:{unit:'kg',label:'小球质量',min:0.5,max:1.5,step:0.1}},
  def:{k:200,height:25,mass:1},
  desc:'小球由静止下落、压缩弹簧、被弹回；弹簧形变越大弹性势能越大。四个关键位置由内核解析解给出',
  hit:{w:200,h:400,dx:-100,dy:-320},
  paint(c,view){
    const N=(v,d)=>Number.isFinite(Number(v))?Number(v):d;
    const cx=N(c.x,480),contactY=N(c.y,300),pxPerM=600;
    const k=N(c.k,200),hcm=N(view.hCm,N(c.height,25)),mg=N(view.mass,N(c.mass,1));
    const keys=view.keys||{},L0=0.30,r=15;
    /* yRel 是内核给的「球底相对弹簧原长端的高度」，上正下负。
     * 球在空中时弹簧顶停在原长端，只有球压下去（yRel<0）顶端才跟着下沉 ——
     * 旧画法把小球粘在弹簧顶端，等于「自由下落」这一段根本没画出来。 */
    const yRel=N(view.y,hcm/100);
    const x=Math.max(0,-yRel);
    const baseY=contactY+L0*pxPerM;
    const topY=contactY+Math.min(x,L0-0.07)*pxPerM;
    const ballY=contactY-yRel*pxPerM-r;
    const lineY=v=>contactY-N(v,0)*pxPerM; // v 是「相对原长端的高度」，上正下负
    let s=`<g data-spring-rig="1" data-spring-k="${k}" data-spring-x="${x.toFixed(4)}"`
      +` data-spring-y="${yRel.toFixed(4)}" data-spring-h="${hcm}" data-spring-ball-y="${ballY.toFixed(1)}">`;
    // 底座与立柱（教材装置，不是悬空的一根弹簧）
    s+=`<rect x="${cx-70}" y="${baseY}" width="140" height="14" rx="3" fill="#94a3b8" stroke="#475569" stroke-width="1.5"/>`;
    s+=`<line data-spring-post="1" x1="${cx-58}" y1="${baseY}" x2="${cx-58}" y2="${baseY-260}" stroke="#94a3b8" stroke-width="4"/>`;
    s+=`<line x1="${cx-58}" y1="${baseY-260}" x2="${cx+18}" y2="${baseY-260}" stroke="#94a3b8" stroke-width="4"/>`;
    // 螺旋弹簧：从底座一圈圈画到顶端，压缩时圈数不变、圈距变密
    const seg=14,span=baseY-topY;
    let d=`M${cx} ${baseY}`;
    for(let i=1;i<=seg;i++){
      const yy=baseY-span*i/seg,xx=cx+(i%2?26:-26);
      d+=` L${xx} ${yy.toFixed(1)}`;
    }
    s+=`<path d="${d}" fill="none" stroke="#475569" stroke-width="3" stroke-linejoin="round"/>`;
    s+=`<rect x="${cx-30}" y="${topY-8}" width="60" height="9" rx="2" fill="#cbd5e1" stroke="#475569" stroke-width="1.2"/>`;
    // 小球：金属球 + 高光 + 质量标签
    s+=`<g data-spring-ball="1" data-ball-y="${ballY.toFixed(1)}">`
      +`<circle cx="${cx}" cy="${ballY}" r="${r}" fill="#cbd5e1" stroke="#334155" stroke-width="1.6"/>`
      +`<circle cx="${cx-r*0.34}" cy="${ballY-r*0.36}" r="${r*0.26}" fill="#fff" opacity=".8"/></g>`;
    // 四条关键位置线：释放点 / 接触点 / 平衡位置 / 最低点，位置全部来自内核解析解
    const rows=[
      {key:'releaseY',label:`释放点 h=${hcm} cm`,color:'#b45309'},
      {key:'contactY',label:'接触点（弹簧原长端）',color:'#2563eb'},
      {key:'eqY',label:'平衡位置 mg=kx₀',color:'#7c3aed'},
      {key:'lowestY',label:'最低点（最大压缩）',color:'#dc2626'}
    ];
    // 关键线先画，小球与质量标签后画，避免虚线盖在字上
    const lineYs=[];
    rows.forEach(row=>{
      if(keys[row.key]===undefined)return;
      const yy=lineY(keys[row.key]);
      lineYs.push(yy);
      s+=`<g data-key-line="${row.key}" data-key-y="${yy.toFixed(1)}"><line x1="${cx-100}" y1="${yy.toFixed(1)}" x2="${cx+140}" y2="${yy.toFixed(1)}" stroke="${row.color}" stroke-width="1" stroke-dasharray="5 4" opacity=".8"/>`
        +`<text x="${cx+146}" y="${(yy+3).toFixed(1)}" font-size="10" fill="${row.color}">${row.label}</text></g>`;
    });
    /* 压到底时「平衡位置」线几乎穿过球心，旧画法把「1.5 kg 小球」放在球右上
     * y=ballY-8，字被紫色虚线穿过、还和右侧线标签挤在同一行；改到球左侧又
     * 横跨了铁架台立柱。现在按四条线的真实 y 挑一个离得最远的空位，放到球
     * 右侧（右侧线标签从 cx+146 起，不会撞），并加白色描边兜底。 */
    const clearance=y=>lineYs.length?Math.min(...lineYs.map(l=>Math.abs(l-y))):999;
    // 由近到远挑：只要离四条线 ≥9px 就贴着球写（标签要让人一眼看出是标这个球），
    // 实在挤不下才退到离得最远的空位。
    const cands=[ballY+4,ballY-22,ballY+26,ballY-38];
    const labelY=cands.find(y=>clearance(y)>=9)
      ?? cands.reduce((best,y)=>clearance(y)>clearance(best)?y:best,cands[0]);
    s+=`<text data-ball-label="1" data-ball-label-y="${labelY.toFixed(1)}" x="${cx+r+10}" y="${labelY.toFixed(1)}" font-size="10" fill="#334155" paint-order="stroke" stroke="#fff" stroke-width="2.5" stroke-linejoin="round">${mg} kg 小球</text>`;
    s+=`<text x="${cx-100}" y="${baseY+38}" font-size="11" fill="#334155">弹簧压缩 x=${(x*100).toFixed(1)} cm · k=${k} N/m</text>`;
    s+=`</g>`;
    return s;
  },
  icon:'<path d="M-8,-14 L8,-10 L-8,-6 L8,-2 L-8,2 L8,6 L-8,10 L8,14" fill="none" stroke="#475569" stroke-width="2"/><circle cx="0" cy="-19" r="5" fill="#cbd5e1" stroke="#334155"/>'
});

/* ---------- 26. 托里拆利实验装置（人教版八下 9.3 大气压的测量） ----------
 * 器材真实度：1 m 一端封闭玻璃管 + 水银槽 + 竖直刻度尺 + 管顶真空 + p₀ 箭头。
 * 物理全部来自内核 torricelliFrame()：h=p₀/(ρg)、柱长 L=h/cosθ、
 * 管长不够时液柱充满整管、混入空气测值偏小、凿孔后变连通器。
 * 画面把「柱长」和「竖直高度差」分开画两条标注线：这正是教材的易错点。 */
registerElement('torricelliRig',{
  name:'托里拆利实验装置',solveKind:'atmosPressure',hitFirst:true,
  props:{fluid:{unit:'—',label:'管内液体',options:['mercury','water']},
    tilt:{unit:'°',label:'玻璃管倾斜角 θ',min:0,max:M.ATMOS.tiltSliderMax,step:M.ATMOS.tiltStep},
    air:{unit:'—',label:'管顶是否混入空气',options:['off','on']},
    hole:{unit:'—',label:'管顶是否凿孔',options:['off','on']}},
  def:{fluid:'mercury',tilt:0,lift:0,air:'off',hole:'off'},
  desc:'教材 9.3：长约 1 m 玻璃管灌满水银倒插水银槽，管顶真空，竖直高度差 760 mm。倾斜、变粗细、上下移动都不改变竖直高度差；混入空气测值偏小；凿孔后成连通器',
  hit:{w:420,h:430,dx:-210,dy:-215},
  paint(c,view){
    const v=view||{},F=v.frame||M.torricelliFrame(c);
    const x=c.x,y=c.y;
    const water=F.fluid==='water';
    const GY=y+150,ys=GY-30,pvx=x+20,lift=Number(F.lift)||0,
      pvy=ys+M.ATMOS.mouthImmersion-lift;
    const Lt=300,k=Lt/F.tubeLen;                 // 管长 300px，按真实管长换算比例
    const th=F.tilt*Math.PI/180,cos=Math.max(.5,Math.cos(th));
    /* 管内外液面的竖直高度差固定为 h。管身上提时，管内液面仍停在同一水平线上，
     * 从真实管口到该液面的沿管长度随位置改变；不能把整管连同 h 标注一起平移。 */
    const surfaceY=ys-F.h*k,
      cs=Math.max(0,Math.min(Lt-4,(pvy-surfaceY)/cos));
    const tipX=pvx+Math.sin(th)*cs,tipY=pvy-Math.cos(th)*cs;
    let s=`<g data-torricelli="1" data-fluid="${F.fluid}" data-tilt="${F.tilt}" data-lift="${lift}" data-mouth-depth="${F.mouthDepth}"`
      +` data-h="${F.h}" data-col-len="${F.colLen}" data-p="${F.pMeasured}"`
      +` data-full="${F.full?1:0}" data-valid="${F.valid?1:0}" data-hole="${F.hole?1:0}" data-air="${F.air?1:0}">`;
    // 竖直刻度尺：水银按 100 mm 一格，水按 1 m 一格。数字从 0 起往上标。
    const rx=x-150,unitM=water?1:0.1,maxM=F.tubeLen;
    s+=`<rect x="${rx-16}" y="${ys-Lt-16}" width="32" height="${Lt+30}" rx="3" fill="#f1f5f9" stroke="#94a3b8"/>`;
    for(let q=0;q<=maxM+1e-9;q+=unitM){
      const yy=ys-q*k;
      s+=`<line x1="${rx+16}" y1="${yy}" x2="${rx+8}" y2="${yy}" stroke="#64748b" stroke-width="1"/>`;
      s+=`<text x="${rx+5}" y="${yy+3}" font-size="8" text-anchor="end" fill="#475569">${water?Math.round(q):Math.round(q*1000)}</text>`;
    }
    s+=`<text x="${rx}" y="${ys-Lt-22}" font-size="10" text-anchor="middle" fill="#475569">${water?'m':'mm'}</text>`;
    // 水银槽 / 水槽：玻璃壁 + 液面 + p₀ 箭头（大气压压在槽液面上）
    s+=`<rect x="${x-105}" y="${ys}" width="230" height="52" rx="6" fill="#f8fafc" stroke="#475569" stroke-width="2"/>`;
    s+=`<rect x="${x-102}" y="${ys+3}" width="224" height="46" rx="4" fill="${water?'#7dd3fc':'#cbd5e1'}" opacity=".9"/>`;
    s+=`<line x1="${x-102}" y1="${ys+3}" x2="${x+122}" y2="${ys+3}" stroke="${water?'#0284c7':'#f8fafc'}" stroke-width="2"/>`;
    [x-70,x+80].forEach(ax=>{
      s+=`<line x1="${ax}" y1="${ys-42}" x2="${ax}" y2="${ys-6}" stroke="#fbbf24" stroke-width="2"/>`;
      s+=`<polygon points="${ax},${ys-3} ${ax-4},${ys-12} ${ax+4},${ys-12}" fill="#fbbf24"/>`;
      s+=`<text x="${ax+8}" y="${ys-24}" font-size="11" fill="#b45309">p₀</text>`;
    });
    s+=`<text x="${x+60}" y="${ys+42}" font-size="10" fill="#334155">${water?'水槽':'水银槽'}</text>`;
    // 玻璃管：管顶拖动改倾角，管身拖动改升降；两种操作都只写回同一份参数。
    s+=`<g transform="translate(${pvx} ${pvy}) rotate(${F.tilt})" data-tube="1" data-torricelli-lift="1" role="slider" tabindex="0" aria-label="拖动管身升降" aria-valuenow="${lift}" style="cursor:ns-resize">`;
    s+=`<title>上下拖管身：管口保持浸没，竖直高度差 h 不变</title>`;
    s+=`<rect x="-8" y="${-Lt-3}" width="16" height="${Lt+3}" rx="7" fill="rgba(255,255,255,.28)" stroke="#64748b" stroke-width="1.5"/>`;
    if(cs>0){
      s+=`<rect data-liquid-column="1" data-liquid-surface-y="${tipY}" x="-5" y="${-cs}" width="10" height="${cs}" fill="${water?'#38bdf8':'#94a3b8'}" stroke="${water?'#0284c7':'#475569'}" stroke-width="1"/>`;
    }
    if(!F.full&&!F.hole&&cs<Lt-6){
      s+=`<rect x="-5" y="${-Lt}" width="10" height="${Lt-cs-4}" fill="#fff" opacity=".85"/>`;
      s+=`<text x="12" y="${(-Lt-cs)/2}" font-size="10" fill="#7c3aed">真空</text>`;
    }
    if(F.air)s+=`<circle cx="0" cy="${-Lt+16}" r="4" fill="none" stroke="#dc2626" stroke-width="1.5"/>`;
    if(F.hole)s+=`<circle cx="0" cy="${-Lt-3}" r="4" fill="#fff" stroke="#dc2626" stroke-width="2"/>`;
    s+=`<g data-torricelli-tilt="1" role="slider" tabindex="0" aria-label="拖动管顶改变倾斜角" aria-valuemin="0" aria-valuemax="${M.ATMOS.tiltSliderMax}" aria-valuenow="${F.tilt}" style="cursor:grab">`
      +`<rect x="-25" y="${-Lt-30}" width="50" height="62" rx="12" fill="transparent"/>`
      +`<circle cx="0" cy="${-Lt-10}" r="10" fill="#fff7ed" stroke="#b45309" stroke-width="3"/>`
      +`<path d="M-5 ${-Lt-10} H5 M0 ${-Lt-15} V${-Lt-5}" stroke="#b45309" stroke-width="1.5"/>`
      +`<title>抓住管顶拖动：柱长 L 改变，规范操作下竖直高度差 h 不变</title></g>`;
    s+=`</g>`;
    // 竖直高度差（黄虚线，从槽液面到管内液面）——教材要测的是它
    s+=`<line x1="${rx+22}" y1="${ys}" x2="${pvx+18}" y2="${ys}" stroke="#fbbf24" stroke-width="1" stroke-dasharray="4 3"/>`;
    s+=`<line x1="${rx+22}" y1="${tipY}" x2="${tipX}" y2="${tipY}" stroke="#fbbf24" stroke-width="1" stroke-dasharray="4 3"/>`;
    s+=`<line x1="${rx+30}" y1="${ys}" x2="${rx+30}" y2="${tipY}" stroke="#b45309" stroke-width="2"/>`;
    s+=`<polygon points="${rx+30},${ys} ${rx+26},${ys+8} ${rx+34},${ys+8}" fill="#b45309"/>`;
    s+=`<polygon points="${rx+30},${tipY} ${rx+26},${tipY-8} ${rx+34},${tipY-8}" fill="#b45309"/>`;
    s+=`<text data-vertical-h="1" x="${rx+36}" y="${(ys+tipY)/2}" font-size="11" fill="#b45309">h=${water?F.h.toFixed(2)+' m':Math.round(F.h*1000)+' mm'}</text>`;
    // 柱长 L（沿管方向）与竖直高度分开标，避免把 L 当成 h
    if(F.tilt>0){
      s+=`<text data-column-len="1" x="${pvx+Math.sin(th)*cs*0.55+16}" y="${pvy-Math.cos(th)*cs*0.55}" font-size="10" fill="#0369a1">柱长 L=${water?F.colLen.toFixed(2)+' m':Math.round(F.colLen*1000)+' mm'}</text>`;
    }
    // 公式卡：分步代入，数值与读数区同一份 frame
    const qx=x+130,qy=y-190;
    s+=`<rect x="${qx}" y="${qy}" width="212" height="172" rx="6" fill="#fff" stroke="#cbd5e1"/>`;
    s+=`<text x="${qx+10}" y="${qy+20}" font-size="12" font-weight="700" fill="#334155">大气压的测量 · 分步代入</text>`;
    s+=`<text x="${qx+10}" y="${qy+42}" font-size="11" fill="#0369a1">p₀ = ρ${water?'水':'汞'} g h</text>`;
    s+=`<text x="${qx+10}" y="${qy+62}" font-size="10" fill="#64748b">= ${F.rho} × ${F.g} × ${F.h}</text>`;
    s+=`<text x="${qx+10}" y="${qy+82}" font-size="12" font-weight="700" fill="#b45309">= ${F.pMeasured} Pa</text>`;
    s+=`<text x="${qx+10}" y="${qy+104}" font-size="10" fill="#475569">管长 ${F.tubeLen} m · 柱长 L=h/cosθ</text>`;
    s+=`<text x="${qx+10}" y="${qy+122}" font-size="10" fill="#475569">θ=${F.tilt}° · 临界 ${F.tiltMax}°</text>`;
    s+=`<text x="${qx+10}" y="${qy+140}" font-size="9" fill="#64748b">管口浸没 ${F.mouthDepth} px · 升降 ${lift} px</text>`;
    s+=`<text x="${qx+10}" y="${qy+158}" font-size="9" fill="#94a3b8">g=9.8 · 拖管顶倾斜 / 拖管身升降</text>`;
    s+=`<circle data-tube-mouth="1" cx="${pvx}" cy="${pvy}" r="3" fill="#0369a1"/>`;
    s+=`</g>`;
    return s;
  },
  icon:'<rect x="-16" y="-2" width="32" height="14" rx="3" fill="#e2e8f0" stroke="#475569"/><rect x="-4" y="-24" width="8" height="23" fill="#94a3b8" stroke="#475569"/>'
});

/* ---------- 27. 连通器 / 虹吸 / 覆杯 三用装置（教材 9.2 + 9.3 + 拓展） ----------
 * 一件器材按 scene 配置画三种真实装置，不写三套画法、不写三套物理。
 * 水量守恒由内核 waterLevels/waterStep 给；液面高度差决定流向、相平即停、
 * 管口露出液面断流、纸片托水的净向上压强都从内核读。 */
registerElement('waterRig',{
  name:'连通器 · 虹吸 · 覆杯',solveKind:'waterTricks',
  props:{scene:{unit:'—',label:'实验场景',options:['siphon','linked','paper']},
    lift:{unit:'px',label:'左杯抬高（改变液面高度差）',
      min:M.WATER_VIEW.liftMin,max:M.WATER_VIEW.liftMax,step:M.WATER_VIEW.liftStep,
      showIf:c=>c.scene!=='paper'},
    volL:{unit:'—',label:'左杯水量',
      min:M.WATER_VIEW.volMin,max:M.WATER_VIEW.volMax,step:M.WATER_VIEW.volStep,
      showIf:c=>c.scene!=='paper'},
    volR:{unit:'—',label:'右杯水量',
      min:M.WATER_VIEW.volMin,max:M.WATER_VIEW.volMax,step:M.WATER_VIEW.volStep,
      showIf:c=>c.scene!=='paper'},
    paperOn:{unit:'—',label:'纸片是否盖着',options:['on','off'],
      showIf:c=>c.scene==='paper'}},
  def:{scene:'siphon',lift:0,volL:0.72,volR:0.16,paperOn:'on'},
  desc:'教材 9.2 连通器：同种液体静止时各液面相平；9.3 覆杯实验证明大气压存在；〔拓展〕虹吸：管内先装满水、出水口低于上游液面。水量守恒，液面高度差决定流向',
  hit:{w:560,h:400,dx:-280,dy:-200},
  paint(c,view){
    const v=view||{},scene=v.scene||c.scene||'siphon';
    const st=v.st||{volL:Number(c.volL||0.72),volR:Number(c.volR||0.16),
      lift:Number(c.lift||0),paper:{angle:0,vol:0.98,paperOn:(c.paperOn||'on')==='on',
        phase:c.paperPhase||'ready',puddle:0}};
    const V=M.WATER_VIEW,L=M.waterLevels(st);
    const x=c.x,y=c.y;
    // 画布以元件中心为原点：两杯中心在 ±150，桌面在 +150
    const leftCX=x-150,rightCX=x+150,baseY=y+150;
    const cupW=130,cupH=190,innerH=cupH-18;
    const lift=Number(st.lift||0);
    // 液面、杯底直接读内核 waterLevels()：内核坐标系 baseY=430，
    // 整体平移到本元件所在位置即可。画法不再自己按体积重算一遍，
    // 否则元件挪到别的 y 时「读数说相平、画面却还差一截」。
    const dy=baseY-V.baseY;
    const lb=L.leftBottom+dy,surfL=L.surfL+dy,surfR=L.surfR+dy;
    /* 管口是硬管插在杯里的固定位置，跟液面无关；内核 waterLevels 用同一组数判
     * 「管口露出水面就断流」。画法要跟着加 dy 平移，自由搭建页换个 y 也不能错位。 */
    const mouthL=L.endL+dy,mouthR=L.endR+dy;
    // clipPath 的 id 必须带元件 id：自由搭建页能放两套装置，只按坐标命名会撞车
    const uid=String(c.id||'w').replace(/[^A-Za-z0-9_-]/g,'');
    // 覆杯场景只有一只杯子，不该再挂两杯的液面差／断流标记：
    // 换场景是重做一次实验，旧场景的物理量不能留在新画面上。
    let s=`<g data-water-rig="1" data-scene="${scene}" data-lift="${lift}"`
      +(scene==='paper'?'':` data-diff="${L.diff}" data-broken="${L.broken?1:0}"`
        +` data-vol-l="${st.volL}" data-vol-r="${st.volR}"`)+`>`;
    /* 桌面：教材 9.2 点名「保持一个管筒不动，使另一个升高或下降」。台面若是
     * 一整条横线，左杯放低就会穿过桌面，和 U 管接口一起穿帮。连通器页按两个
     * 杯底各画一段，中间留剖面空档给连通管，虚线连着表示台面连续；
     * 虹吸／覆杯没有升降件，仍是整条。 */
    if(scene==='linked'){
      const lx2=leftCX+cupW/2+12,rx1=rightCX-cupW/2-12;
      const tl=lb+4,tr=baseY+4;
      s+=`<rect data-table-left="1" x="${x-280}" y="${tl}" width="${lx2-(x-280)}" height="16" rx="3" fill="#e7c690" stroke="#b98b4e"/>`;
      s+=`<rect data-table-right="1" x="${rx1}" y="${tr}" width="${x+280-rx1}" height="16" rx="3" fill="#e7c690" stroke="#b98b4e"/>`;
      s+=`<line x1="${lx2}" y1="${tl+8}" x2="${rx1}" y2="${tr+8}" stroke="#d8b483" stroke-width="2" stroke-dasharray="6 5"/>`;
    }else{
      s+=`<rect data-table="1" x="${x-280}" y="${baseY+4}" width="560" height="16" rx="3" fill="#e7c690" stroke="#b98b4e"/>`;
    }
    const cupPath=(cx,bottom)=>`M${cx-cupW/2} ${bottom-cupH} L${cx-cupW/2} ${bottom} Q${cx} ${bottom+8} ${cx+cupW/2} ${bottom} L${cx+cupW/2} ${bottom-cupH}`;
    const cup=(cx,bottom,vol,surf,tag)=>{
      const cid=`cup-${uid}-${tag}`;
      let t=`<path d="${cupPath(cx,bottom)}" fill="#f8fafc" stroke="#86bfae" stroke-width="2"/>`;
      t+=`<clipPath id="${cid}"><path d="${cupPath(cx,bottom)}"/></clipPath>`;
      t+=`<g clip-path="url(#${cid})">`;
      t+=`<rect x="${cx-cupW/2}" y="${surf}" width="${cupW}" height="${bottom+8-surf}" fill="#fbbf6b" opacity=".9"/>`;
      t+=`<line x1="${cx-cupW/2}" y1="${surf}" x2="${cx+cupW/2}" y2="${surf}" stroke="#f2703c" stroke-width="2"/>`;
      t+=`</g>`;
      /* 标签贴杯内壁左侧排：竖直管正好在 cx，居中写会被后画的管子吃掉一位数字
       * （实测「16%」看成「6%」）。管子现在画在杯子之后，标签必须避开那条线。 */
      t+=`<text x="${cx-cupW/2+8}" y="${bottom-cupH-10}" font-size="10" text-anchor="start" fill="#475569">水量 ${Math.round(vol*100)}%</text>`;
      return t;
    };
    if(scene==='paper'){
      /* 教材 9.3：硬纸片盖在「杯口」(PAPER_VIEW.top)，杯内装满水排出空气；
       * 整体翻转 180° 后杯口朝下、纸片在下方托住水，杯底在上方。
       * 旧画法把纸片贴在杯底 (y=92)，翻转后纸片跑到水的上面，学生看到的是
       * 「纸片在上、水悬着、杯口在下」，和「大气压向上顶住纸片」自相矛盾。 */
      const PV=M.PAPER_VIEW,P=st.paper||{},ang=Number(P.angle||0)*180/Math.PI;
      const hold=M.paperHold(st);
      const mouthScreenY=y+PV.cupCenterY-PV.top;   // 翻转后杯口／纸片在屏幕上的 y
      const tableTop=y+PV.tableTopOffset;          // 桌面顶
      s+=`<g transform="translate(${x} ${y+PV.cupCenterY}) rotate(${ang})" data-paper-cup="1" data-paper-phase="${P.phase||'held'}" data-paper-held="${hold.held?1:0}">`;
      s+=`<path d="M-65 ${PV.top} L65 ${PV.top} L65 ${PV.bottom} Q0 ${PV.bottom+8} -65 ${PV.bottom} Z" fill="#f8fafc" stroke="#86bfae" stroke-width="2"/>`;
      /* 水从杯口一直填到杯底（vol=0.98 只在杯底留 4px）：教材要求「装满水排出空气」，
       * 旧画法从杯底往上填、杯口那侧空着 23px，翻转后底下看着像一段空气。 */
      s+=`<rect data-paper-water="1" x="${-PV.waterW/2}" y="${PV.top}" width="${PV.waterW}" height="${Math.max(0,(P.vol||0)*PV.waterH)}" fill="#fbbf6b" opacity=".9"/>`;
      if(P.paperOn!==false)s+=`<rect data-paper-sheet="1" x="${-PV.mouthW/2}" y="${PV.top-3.5}" width="${PV.mouthW}" height="7" rx="2" fill="#fde68a" stroke="#b45309" stroke-width="1.5"/>`;
      s+=`</g>`;
      /* 拿走纸片后水真的从杯口落到桌面：一道连着杯口与桌面顶的水柱 + 桌面顶上的水洼。
       * 旧画法只把椭圆画在 y+185（桌面 y+154..170 的下面），水等于穿过桌面「落到地面」，
       * 而且中间那段下落过程整段没有，学生只看到水凭空出现在地上。 */
      const falling=(P.phase==='pouring'||P.phase==='empty')&&(P.puddle||0)>0&&(P.vol||0)>0.02;
      if(falling){
        const half=PV.streamW/2;
        s+=`<path data-paper-stream="1" data-stream-from="${mouthScreenY}" data-stream-to="${tableTop}" d="M${x-half} ${mouthScreenY} L${x+half} ${mouthScreenY} L${x+half-4} ${tableTop} L${x-half+4} ${tableTop} Z" fill="#fbbf6b" opacity=".85"/>`;
      }
      /* 只有「纸片还盖着且已倒置」才画大气压向上顶：准备阶段纸片在上面、
       * 拿走纸片后杯口已经没有纸片可顶，箭头继续指着空处就是假视觉。 */
      if(hold.held){
        s+=`<line x1="${x-100}" y1="${tableTop-4}" x2="${x-100}" y2="${mouthScreenY+10}" stroke="#fbbf24" stroke-width="3"/>`;
        s+=`<polygon points="${x-100},${mouthScreenY+4} ${x-106},${mouthScreenY+16} ${x-94},${mouthScreenY+16}" fill="#fbbf24"/>`;
        s+=`<text x="${x-108}" y="${tableTop+38}" font-size="10" text-anchor="end" fill="#b45309">大气压 p₀=${hold.pUp} Pa</text>`;
      }
      s+=`<text data-paper-pdown="1" x="${x+110}" y="${y+10}" font-size="10" fill="#0369a1">杯内水柱 p↓=${hold.pDown} Pa</text>`;
      s+=`<text x="${x+110}" y="${y+28}" font-size="10" fill="#475569">净向上 ${hold.net} Pa</text>`;
      const paperText=P.phase==='ready'?'杯子装满水，盖上硬纸片（准备倒过来）'
        :P.phase==='flipping'?'正在慢慢把杯子倒过来…'
        :hold.held?'纸片托住了水：大气压向上顶，证明大气压存在'
        :P.phase==='pouring'?'纸片拿走，空气进到杯里，水从杯口落到桌面上'
        :'杯子空了，水都落到桌面上了';
      s+=`<text data-paper-state="1" x="${x}" y="${y-150}" font-size="12" font-weight="700" text-anchor="middle" fill="#334155">${paperText}</text>`;
      if(P.puddle>0)s+=`<ellipse data-paper-puddle="1" cx="${x}" cy="${tableTop-PV.puddleRy}" rx="${40+100*P.puddle}" ry="${PV.puddleRy}" fill="#fbbf6b" opacity=".8"/>`;
    }else{
      // 两杯 + 液面相平参考虚线
      s+=`<line x1="${x-260}" y1="${Math.min(surfL,surfR)}" x2="${x+260}" y2="${Math.min(surfL,surfR)}" stroke="#94a3b8" stroke-width="1" stroke-dasharray="5 4"/>`;
      /* 杯子先画、管子后画：以前管子先画，杯底白底和半透明液体把插入液面的那一截
       * 整段盖掉，学生看到的就是「管子悬在液面上方、没连到液体」。 */
      s+=cup(leftCX,lb,st.volL,surfL,'L');
      s+=cup(rightCX,baseY,st.volR,surfR,'R');
      if(scene==='linked'){
        /* 连通器：下端连通的 U 形管，同种液体静止时液面相平。
         * 两端口各自贴着对应杯底（内核 portL/portR），横管取「更低的杯底再往下 30」
         * （humpY）。旧画法只有左端起点跟着 lb，横管钉死 baseY+30，左杯放低到
         * -30 px 时管口在杯底处折回来，看着就是「管子和杯子没接上」。 */
        const portLy=L.portL+dy,portRy=L.portR+dy,hump=L.humpY+dy,humpBot=L.humpBottom+dy;
        const uPath=`M${leftCX} ${portLy} L${leftCX} ${hump} Q${x} ${humpBot} ${rightCX} ${hump} L${rightCX} ${portRy}`;
        s+=`<path d="${uPath}" fill="none" stroke="#86bfae" stroke-width="12" opacity=".55" data-link-tube="1" data-link-port="${portLy},${portRy}" data-link-hump="${hump}"/>`;
        s+=`<path d="${uPath}" fill="none" stroke="#475569" stroke-width="2"/>`;
        /* 这句原来画在 baseY+66（元件 y=280 时＝画布 y=496），正好压在宿主 aux
         * 的「教材 9.2 连通器：上端开口、下端连通，静止时液面相平」(y=500) 上，
         * 放大截图验出两行叠字。宿主标题已把教材结论写全，元件层不再印第二遍。 */
      }else{
        /* 虹吸：灌满水的弯管跨过两杯。管口读内核的固定 endL/endR，不跟液面跑；
         * 液面降到管口以下时管口自然露出，和内核 broken 判定是同一件事。 */
        const tubeTop=Math.min(lb,baseY)-cupH-30;
        const tubePath=`M${leftCX} ${mouthL} L${leftCX} ${tubeTop}`
          +` Q${leftCX} ${tubeTop-18} ${leftCX+24} ${tubeTop-18}`
          +` L${rightCX-24} ${tubeTop-18} Q${rightCX} ${tubeTop-18} ${rightCX} ${tubeTop}`
          +` L${rightCX} ${mouthR}`;
        // 管子比杯里的水画得深一点、描边加粗，插入液面下的那一截才看得清
        s+=`<path data-siphon-tube="1" data-mouth="${mouthL},${mouthR}" data-mouth-broken="${L.broken?1:0}" d="${tubePath}" fill="none" stroke="#f59e0b" stroke-width="11" stroke-linejoin="round"/>`;
        s+=`<path d="${tubePath}" fill="none" stroke="#b45309" stroke-width="2" stroke-linejoin="round"/>`;
        s+=`<text x="${x}" y="${tubeTop-28}" font-size="10" text-anchor="middle" fill="#475569">管内先装满水，出水口低于上游液面</text>`;
      }
      // 高度差标注（教材讲的是液面高度差，不是杯子里水有多少）
      s+=`<line x1="${x+232}" y1="${surfL}" x2="${x+232}" y2="${surfR}" stroke="#b45309" stroke-width="1.5"/>`;
      s+=`<text data-level-diff="1" x="${x+240}" y="${(surfL+surfR)/2}" font-size="10" fill="#b45309">Δh</text>`;
      // 流向箭头：由内核给的 diff 符号决定，不写死「从左到右」
      const dir=v.dir||(L.diff>0?'L2R':L.diff<0?'R2L':'still');
      if(dir==='L2R'||dir==='R2L'){
        const x1=dir==='L2R'?x-70:x+70,x2=dir==='L2R'?x+70:x-70;
        s+=`<line data-flow-arrow="1" data-flow-dir="${dir}" x1="${x1}" y1="${y-215}" x2="${x2}" y2="${y-215}" stroke="#0284c7" stroke-width="3"/>`;
        s+=`<polygon points="${x2},${y-215} ${x2-(dir==='L2R'?12:-12)},${y-220} ${x2-(dir==='L2R'?12:-12)},${y-210}" fill="#0284c7"/>`;
      }
      s+=`<text data-flow-state="1" x="${x}" y="${y-232}" font-size="11" text-anchor="middle" fill="#334155">${v.phase||(L.broken?'管口露出水面，虹吸断流':Math.abs(L.diff)<V.diffEps?'两边液面相平，水不流动':L.diff>0?'水从左杯流向右杯':'水从右杯流回左杯')}</text>`;
      /* 左杯升高／放低：台面左段已经跟着 lb 一起走，不必再叠一块会穿透桌面的平台。
       * 文字按正负说「抬高」还是「放低」，别把 -30 px 写成「抬高 -30 px」。 */
      if(lift){
        /* 文字原来写在 leftCX 正下方，正好压在 U 管左端竖段上（真屏幕矩形量过，
         * lift=70 也压）。挪到左杯外壁左侧、右对齐，与管子彻底分开。 */
        s+=`<text data-lift-label="1" x="${leftCX-cupW/2-16}" y="${lb+32}" font-size="9" text-anchor="end" fill="#92400e">${lift>0?'抬高':'放低'} ${Math.abs(lift)} px</text>`;
      }
    }
    s+=`</g>`;
    return s;
  },
  icon:'<path d="M-24 -14 L-24 14 L24 14 L24 -14" fill="#f8fafc" stroke="#86bfae" stroke-width="2"/><path d="M-14 -20 L-14 6 Q0 18 14 6 L14 -20" fill="none" stroke="#fbbf6b" stroke-width="4"/><rect x="-24" y="-2" width="48" height="16" fill="#fbbf6b" opacity=".8"/>'
});

/* ---------- 28. 斜面效率装置：长木板＋木垫＋带钩木块＋弹簧测力计＋刻度尺 ----------
 * 人教版八下 12.4 的整套器材只登记一次：实验台页、自由搭建页、读数区都读
 * 同一份 M.inclineEffParams / inclineEffGeometry / inclineEffPoint，画法不写公式。
 * 对标作品只画一条斜线加一个色块；这里四件器材都能看见，木块沿斜面匀速上移，
 * 表盘示数、已走距离、升高高度都从这一帧的内核读数来。
 */
registerElement('inclineRig',{
  name:'斜面效率实验装置',solveKind:'inclineEff',
  props:{grade:{unit:'—',label:'倾斜程度',options:['gentle','medium','steep']},
    surface:{unit:'—',label:'接触面',options:['wood','cotton','towel','ice']},
    G:{unit:'N',label:'木块重力',min:1,max:5,step:0.5},
    pull:{unit:'—',label:'拉动方式',options:['uniform','jerky']},
    run:{unit:'—',label:'拉动进度 0–1（自由搭建里可手动拉）',min:0,max:1,step:0.05}},
  def:{grade:'medium',surface:'wood',G:2,pull:'uniform',run:0.4},
  desc:'同一块 0.50 m 木板换木垫改倾角、铺棉布毛巾改粗糙程度；匀速拉动时测力计示数稳定，s、h 由刻度尺量出',
  hit:{w:620,h:380,dx:-60,dy:-330},
  paint(c,view){
    const V=M.INCLINE_VIEW,q=M.inclineEffParams(c),g=M.inclineEffGeometry(c);
    const N=(v,d)=>Number.isFinite(Number(v))?Number(v):d;
    const frac=Math.max(0,Math.min(1,N(view.frac,N(c.run,0))));
    const pt=M.inclineEffPoint(c,frac);
    const reading=N(view.reading,q.F),stable=view.stable!=null?!!view.stable:q.uniform;
    const phase=view.phase||(q.uniform?'沿斜面匀速拉动中':'忽快忽慢：示数在晃，不能记录');
    const th=g.th,ux=Math.cos(th),uy=-Math.sin(th);
    const f2=v=>Number(Number(v).toFixed(2));
    const gradeName={gentle:'较缓',medium:'较陡',steep:'最陡'}[q.grade]||'较陡';
    const surfName={wood:'木板',cotton:'棉布',towel:'毛巾',ice:'冰面'}[q.surface]||'木板';
    const surfFill={wood:'#d6b37a',cotton:'#fcd34d',towel:'#fca5a5',ice:'#a5f3fc'}[q.surface]||'#d6b37a';
    const bx=g.footX+frac*g.px;                 // 木块中心在板上的局部 x
    const hookX=bx+V.blockW/2,cy=g.footY-V.blockH/2;
    const sx=hookX+V.stringLen;                 // 表身起点
    const ticks=Math.max(5,Math.min(60,Math.round(q.range/0.2)));
    let s=`<g data-incline-rig="1" data-angle="${q.angle}" data-grade="${q.grade}"`
      +` data-surface="${q.surface}" data-pull="${c.pull||'uniform'}"`
      +` data-phase="${phase}" data-stable="${stable?1:0}">`;
    /* 地面与木垫先画，压在木板下面。木垫高度就是 h（同一块木板只换垫高）。 */
    s+=`<line data-incline-ground="1" x1="30" y1="${g.groundY}" x2="940" y2="${g.groundY}" stroke="#94a3b8" stroke-width="2"/>`;
    s+=`<rect data-incline-wedge="1" data-h="${q.h}" x="${f2(g.topX-32)}" y="${f2(g.topY+10)}"`
      +` width="64" height="${f2(g.groundY-g.topY-10)}" rx="3" fill="#f5deb3" stroke="#b45309" stroke-width="2"/>`;
    for(let i=1;i<=4;i++){
      const yy=f2(g.topY+10+(g.groundY-g.topY-10)*i/5);
      s+=`<line x1="${f2(g.topX-30)}" y1="${yy}" x2="${f2(g.topX+30)}" y2="${yy}" stroke="#c98f4b" stroke-width="1"/>`;
    }
    s+=`<text x="${f2(g.topX)}" y="${f2(g.groundY-8)}" font-size="9" text-anchor="middle" fill="#92400e">木垫</text>`;
    /* 高度虚线：量的是竖直升高 h，不是斜面长 s。 */
    const hx=f2(g.topX+42);
    s+=`<line data-incline-height="1" x1="${hx}" y1="${f2(g.topY)}" x2="${hx}" y2="${g.groundY}"`
      +` stroke="#0284c7" stroke-width="1.6" stroke-dasharray="5 4"/>`;
    /* 高度标注写在虚线中段：读数卡已挪到 x≥700，三档 hx 最大只有 585，
     * 不会再压卡；放顶端反而会压住拉到顶端时的测力计表身。 */
    s+=`<text data-incline-h-label="1" x="${f2(hx+8)}" y="${f2((g.topY+g.groundY)/2)}" font-size="11"`
      +` fill="#0284c7" stroke="#fff" stroke-width="3" paint-order="stroke">h = ${q.h} m</text>`;
    /* 斜面本体：绕下端转 −θ，木板、刻度尺、木块、测力计在同一局部坐标里。 */
    s+=`<g data-incline-board="1" data-angle="${q.angle}" transform="rotate(${-q.angle} ${g.footX} ${g.footY})">`;
    s+=`<rect x="${g.footX}" y="${g.footY}" width="${f2(g.px)}" height="${V.boardH}"`
      +` fill="${surfFill}" stroke="#475569" stroke-width="2" rx="2"/>`;
    if(q.surface==='towel'){
      for(let x=g.footX+8;x<g.footX+g.px;x+=14)
        s+=`<line x1="${f2(x-4)}" y1="${g.footY+2}" x2="${f2(x+4)}" y2="${g.footY+V.boardH-2}" stroke="#dc2626" stroke-width="1"/>`;
    }else if(q.surface==='cotton'){
      for(let x=g.footX+8;x<g.footX+g.px;x+=16)
        s+=`<circle cx="${f2(x)}" cy="${g.footY+7}" r="1.6" fill="#b45309"/>`;
    }
    /* 刻度尺：0.05 m 一小格、0.10 m 标数字；蓝色进度条＝这一帧已拉过的 s。 */
    const ry=g.footY+V.boardH+18;
    s+=`<g data-incline-ruler="1" data-s-ticks="10" data-s="${q.s}">`;
    s+=`<line x1="${g.footX}" y1="${ry}" x2="${f2(g.footX+g.px)}" y2="${ry}" stroke="#94a3b8" stroke-width="1.2"/>`;
    for(let i=0;i<=10;i++){
      const xx=f2(g.footX+g.px*i/10),long=i%2===0;
      s+=`<line x1="${xx}" y1="${ry}" x2="${xx}" y2="${f2(ry+(long?9:5))}" stroke="#94a3b8" stroke-width="1"/>`;
      /* 最后一条 0.50 的数字会随板旋转落到木垫顶上（放大首帧实测压字），
       * 斜面全长已由尺身那行说明写清，末端刻度只画线不写数字。 */
      if(long&&i<10)s+=`<text x="${xx}" y="${f2(ry+21)}" font-size="9" text-anchor="middle" fill="#64748b">${(q.s*i/10).toFixed(2)}</text>`;
    }
    s+=`<rect data-incline-progress="1" data-s-now="${pt.sNow}" x="${g.footX}" y="${f2(ry-4)}"`
      +` width="${f2(g.px*frac)}" height="4" rx="2" fill="#2563eb"/></g>`;
    s+=`<text x="${f2(g.footX+g.px/2)}" y="${f2(ry+38)}" font-size="10" text-anchor="middle" fill="#64748b">刻度尺 · 斜面长 s = ${q.s} m</text>`;
    /* 带钩木块坐在板面上，随板一起倾斜，不是水平悬着的色块。 */
    s+=`<g data-incline-block="1" data-frac="${f2(frac)}" data-s-now="${pt.sNow}" data-h-now="${pt.hNow}" data-g="${q.G}">`;
    s+=`<rect x="${f2(bx-V.blockW/2)}" y="${f2(g.footY-V.blockH)}" width="${V.blockW}" height="${V.blockH}"`
      +` rx="3" fill="#fde68a" stroke="#b45309" stroke-width="2"/>`;
    s+=`<text x="${f2(bx)}" y="${f2(g.footY-V.blockH/2+3)}" font-size="9" text-anchor="middle" fill="#78350f">G=${q.G}N</text></g>`;
    /* 细线 + 弹簧测力计：表身与斜面平行，指针按 F/量程走。 */
    s+=`<line data-incline-string="1" x1="${f2(hookX)}" y1="${f2(cy)}" x2="${f2(sx)}" y2="${f2(cy)}" stroke="#475569" stroke-width="2"/>`;
    s+=`<circle cx="${f2(hookX)}" cy="${f2(cy)}" r="3.5" fill="none" stroke="#475569" stroke-width="1.5"/>`;
    s+=`<g data-incline-scale="1" data-reading="${reading}" data-range="${q.range}" data-stable="${stable?1:0}">`;
    s+=`<rect x="${f2(sx)}" y="${f2(cy-V.scaleH/2)}" width="${V.scaleW}" height="${V.scaleH}" rx="5"`
      +` fill="#f8fafc" stroke="#334155" stroke-width="2.5"/>`;
    s+=`<rect x="${f2(sx+5)}" y="${f2(cy-8)}" width="${V.scaleW-10}" height="16" rx="2" fill="#fff" stroke="#94a3b8" stroke-width="1"/>`;
    for(let i=0;i<=ticks;i++){
      const tx=f2(sx+8+(V.scaleW-16)*i/ticks);
      s+=`<line x1="${tx}" y1="${f2(cy-8)}" x2="${tx}" y2="${f2(cy-3)}" stroke="#94a3b8" stroke-width="0.7"/>`;
    }
    const ptr=f2(sx+8+(V.scaleW-16)*Math.max(0,Math.min(1,reading/q.range)));
    s+=`<polygon points="${ptr},${f2(cy+8)} ${f2(Number(ptr)-4)},${f2(cy+3)} ${f2(Number(ptr)+4)},${f2(cy+3)}" fill="#dc2626"/>`;
    s+=`<circle cx="${f2(sx+V.scaleW+8)}" cy="${f2(cy)}" r="7" fill="#fff" stroke="#334155" stroke-width="2.5"/>`;
    s+=`<text x="${f2(sx+V.scaleW/2)}" y="${f2(cy-V.scaleH/2-6)}" font-size="9" text-anchor="middle" fill="#475569">量程 ${q.range} N</text></g>`;
    s+=`</g>`;  // 旋转组结束
    /* 表盘读数写成水平文字，别跟着斜面歪；位置按同一份几何旋转出来。 */
    const ox=V.blockW/2+V.stringLen+V.scaleW/2,oy=-V.blockH/2;
    const lx=f2(g.footX+ox*Math.cos(th)+oy*Math.sin(th)+frac*g.px*ux);
    /* 拉到顶端 + 最陡 35° 时这条读数会跑到 y≈25 压住标题，钳到标题下方。 */
    const ly=Math.max(100,f2(g.footY-ox*Math.sin(th)+oy*Math.cos(th)+frac*g.px*uy-40));
    s+=`<text data-incline-reading="1" x="${lx}" y="${ly}" font-size="12" text-anchor="middle"`
      +` fill="${stable?'#1e293b':'#dc2626'}" stroke="#fff" stroke-width="3" paint-order="stroke">`
      +`F = ${reading} N${stable?'':'（示数在晃）'}</text>`;
    /* 受力图单独放在左上角空白处，别把 F/G/f 三个标签叠在木块和表身上：
     * 放大首帧实测三处文字互相压字、F 标签还盖住表盘。这里画一个小的
     * 「木块受力」插框，四个箭头方向和长度都按同一份内核读数算。 */
    const fx=140,fy=178;
    s+=`<g data-incline-forces="1" data-stable="${stable?1:0}">`;
    s+=`<rect x="30" y="106" width="230" height="140" rx="8" fill="#fff" stroke="#cbd5e1" stroke-width="1.4"/>`;
    /* 忽快忽慢时木块不是匀速运动，不能还写「合力为零」、更不能画一套
     * 理想匀速的受力箭头冒充当前状态（放大截图发现的假话）。 */
    s+=`<text x="40" y="126" font-size="11" font-weight="600" fill="${stable?'#1e293b':'#dc2626'}">`
      +(stable?'木块受力（匀速 → 沿斜面合力为零）':'忽快忽慢：合力不为零')+`</text>`;
    if(stable){
      s+=`<rect x="${f2(fx-22)}" y="${f2(fy-13)}" width="44" height="26" rx="3"`
        +` fill="#fde68a" stroke="#b45309" stroke-width="1.6" transform="rotate(${-q.angle} ${fx} ${fy})"/>`;
      const farrow=(dx,dy,col,label,tag,tx,ty)=>{
        const ex=f2(fx+dx),ey=f2(fy+dy);
        s+=`<line data-incline-force="${tag}" x1="${fx}" y1="${fy}" x2="${ex}" y2="${ey}" stroke="${col}" stroke-width="2.2"/>`;
        s+=`<polygon points="${ex},${ey} ${f2(Number(ex)-(dx>0?7:-7))},${f2(Number(ey)-4)}`
          +` ${f2(Number(ex)-(dx>0?7:-7))},${f2(Number(ey)+4)}" fill="${col}"/>`;
        s+=`<text x="${tx}" y="${ty}" font-size="10" fill="${col}">${label}</text>`;
      };
      farrow(ux*Math.min(50,q.F*16),uy*Math.min(50,q.F*16),'#16a34a',`F=${q.F} N`,'F',196,150);
      farrow(-ux*Math.min(40,q.f*26),-uy*Math.min(40,q.f*26),'#7c3aed',`f=${q.f} N`,'f',40,218);
      farrow(0,Math.min(38,q.G*9),'#dc2626',`G=${q.G} N`,'G',150,236);
      farrow(-Math.sin(th)*Math.min(34,q.G*Math.cos(th)*10),-Math.cos(th)*Math.min(34,q.G*Math.cos(th)*10),
        '#0284c7',`N=${f2(q.G*Math.cos(th))} N`,'N',40,152);
    }else{
      s+=`<text x="40" y="162" font-size="11" fill="#dc2626">教材：必须沿斜面匀速拉动，</text>`;
      s+=`<text x="40" y="182" font-size="11" fill="#dc2626">测力计示数稳定才能读 F。</text>`;
      s+=`<text x="40" y="206" font-size="11" fill="#475569">现在示数在晃，这一组不能记录；</text>`;
      s+=`<text x="40" y="226" font-size="11" fill="#475569">把「拉动方式」改回匀速再做一次。</text>`;
    }
    s+=`</g>`;
    /* 教材步骤与「理想模型」的诚实标注，不印现成结论。 */
    s+=`<text x="30" y="26" font-size="12" font-weight="600" fill="#1e293b">人教版八下 12.4 · 测量斜面的机械效率</text>`;
    s+=`<text data-incline-rule="1" x="30" y="46" font-size="10" fill="#475569">① 先测木块重力 G；② 沿斜面匀速拉动，拉力与斜面平行；③ 量 s 和 h、读 F</text>`;
    s+=`<text x="30" y="64" font-size="10" fill="#475569">η = W有/W总 = Gh/(Fs)　〔拓展·理想化〕F=G·sinθ+μG·cosθ，真实实验要读测力计示数</text>`;
    const stage=frac>=1?'已拉到顶端':frac>0?'拉动中':'待开始';
    s+=`<text data-incline-phase="1" x="30" y="82" font-size="10" fill="#b45309">本组：${gradeName} ${q.angle}° · ${surfName} · ${q.uniform?'匀速拉动':'忽快忽慢（示数不稳）'} · ${stage} · 已走 s=${pt.sNow} m / h=${pt.hNow} m</text>`;
    /* 读数卡固定在右上角 x≥700：斜面长度收到 440 px 后，三档倾角拉到顶端
     * 木块与测力计最远只到 x≈675，不会被这张不透明白卡盖掉。
     * 四个测量量 + 三个由它们算出的量，和读数区、记录表同源。 */
    s+=`<rect x="700" y="100" width="240" height="200" rx="8" fill="#fff" stroke="#cbd5e1" stroke-width="1.5" data-incline-card="1"/>`;
    s+=`<text x="714" y="120" font-size="12" font-weight="600" fill="${stable?'#1e293b':'#dc2626'}">`
      +(stable?'本组读数 · 匀速拉动时':'本组读数 · 忽快忽慢（不能记录）')+`</text>`;
    const rows=[
      ['data-incline-g',`G = ${q.G} N（先测出来）`,140],
      ['data-incline-f',`F = ${q.F} N（测力计）`,159],
      ['data-incline-measure',`s = ${q.s} m  h = ${q.h} m`,178],
      ['data-incline-wh',`W有 = Gh = ${q.Wh} J`,200],
      ['data-incline-wt',`W总 = Fs = ${q.Wt} J`,219],
      ['data-incline-we',`W额 = W总−W有 = ${q.We} J`,238]
    ];
    rows.forEach(([tag,txt,y])=>{
      s+=`<text ${tag}="1" x="714" y="${y}" font-size="11" fill="#334155">${txt}</text>`;
    });
    s+=`<text data-incline-eta="1" x="714" y="264" font-size="15" font-weight="600" fill="#16a34a">η = ${q.eta}%</text>`;
    if(!stable)s+=`<text data-incline-unstable="1" x="714" y="284" font-size="10" fill="#dc2626">示数在晃，这一组不能记录</text>`;
    s+=`</g>`;
    return s;
  },
  icon:'<polygon points="-22,12 -22,4 22,-8 22,2" fill="#d6b37a" stroke="#475569" stroke-width="1.5"/><rect x="-14" y="-2" width="14" height="8" fill="#fde68a" stroke="#b45309"/>'
});


/* ---------- 29. 重力实验装置：铁架台 + 真测力计 + 逐次加挂的钩码串 ----------
 * 画法只读内核 gravityLabParams()：钩码个数、指针位置、弹簧伸长、G/m、
 * 量程／分度值、调零与静止状态一律由同一份参数驱动，不在画面里另算一遍。
 * 对标作品用 THREE.js 做 3D 器材，这里按项目规范用 SVG 分层画，
 * 但「加一个钩码就真的多挂一只、弹簧真的伸长、指针真的下移」这条必须做到。 */
registerElement('gravityStand',{
  name:'重力与质量实验装置',solveKind:'gravityLab',
  props:{count:{unit:'个',label:'钩码个数（每个 50 g）',min:0,max:6,step:1},
    place:{unit:'—',label:'测量地点',options:['earth','moon']},
    zeroed:{unit:'—',label:'测力计已调零',options:[true,false]},
    settled:{unit:'—',label:'钩码已静止',options:[true,false]}},
  def:{count:1,place:'earth',zeroed:true,settled:true},
  desc:'铁架台上挂 0–5 N 弹簧测力计，逐次加挂 50 g 钩码；静止后读示数，自己算 G/m 并描点',
  hit:{w:300,h:340,dx:-70,dy:-40},
  paint(c,view){
    const V=M.GRAVITY_VIEW,q=M.gravityLabParams(c);
    const N=(v,d)=>Number.isFinite(Number(v))?Number(v):d;
    const x=N(c.x,V.x),y=N(c.y,V.y),standH=V.standH;
    const topY=y,baseY=y+standH;
    const sx=x+34,sy=topY+18,scaleW=56,scaleH=132;
    const needleY=sy+18+q.needleFrac*(scaleH-36);
    const springEnd=sy+scaleH+24+q.extension*260;
    let s=`<g data-gravity-stand="1" data-count="${q.count}" data-place="${q.place}"`
      +` data-zeroed="${q.zeroed?1:0}" data-settled="${q.settled?1:0}"`
      +` data-valid="${q.valid?1:0}" data-reading="${q.reading}" data-ratio="${q.ratio==null?'—':q.ratio}">`;
    /* 铁架台：底座、立柱、横梁、夹具 */
    s+=`<rect x="${x-58}" y="${baseY}" width="150" height="14" rx="3" fill="#475569"/>`;
    s+=`<rect x="${x-6}" y="${topY+6}" width="12" height="${standH-6}" fill="#94a3b8" stroke="#475569"/>`;
    s+=`<rect x="${x-6}" y="${topY+6}" width="112" height="12" rx="3" fill="#64748b"/>`;
    s+=`<circle cx="${sx+scaleW/2}" cy="${topY+14}" r="7" fill="none" stroke="#475569" stroke-width="2.5"/>`;
    /* 测力计外壳与 0–5 N 刻度：分度值 0.2 N 真进格数 */
    s+=`<rect x="${sx}" y="${sy}" width="${scaleW}" height="${scaleH}" rx="6" fill="#fff" stroke="#334155" stroke-width="2"/>`;
    const ticks=Math.round(q.range/q.division);
    for(let i=0;i<=ticks;i++){
      const ty=sy+18+i*(scaleH-36)/ticks,major=i%5===0;
      s+=`<line data-gravity-tick="${i}" x1="${sx+6}" y1="${ty}" x2="${sx+(major?22:15)}" y2="${ty}" stroke="#94a3b8" stroke-width="1"/>`;
      if(major)s+=`<text x="${sx+26}" y="${ty+3.5}" font-size="8" fill="#475569">${(i*q.division).toFixed(1)}</text>`;
    }
    s+=`<text x="${sx+scaleW/2}" y="${sy+12}" font-size="9" text-anchor="middle" fill="#64748b">N</text>`;
    /* 指针真的按读数走；弹簧真的按 F/k 伸长 */
    s+=`<line data-gravity-needle="1" x1="${sx+4}" y1="${needleY}" x2="${sx+scaleW-4}" y2="${needleY}" stroke="#dc2626" stroke-width="2.5"/>`;
    s+=`<path data-gravity-spring="1" d="M${sx+scaleW/2} ${sy+scaleH} `
      +`q -9 8 0 16 q 9 8 0 16 q -9 8 0 16 L${sx+scaleW/2} ${springEnd}" fill="none" stroke="#64748b" stroke-width="2"/>`;
    const hookY=springEnd+10;
    s+=`<circle cx="${sx+scaleW/2}" cy="${hookY}" r="5" fill="none" stroke="#475569" stroke-width="2"/>`;
    /* 逐次加挂：每一个钩码都是一只真的 50 g 钩码，串在前一只下面 */
    const hookX=sx+scaleW/2;
    for(let i=0;i<q.count;i++){
      const hy=hookY+14+i*V.hookGap;
      s+=`<g data-gravity-hook="${i+1}">`
        +`<rect x="${hookX-19}" y="${hy}" width="38" height="19" rx="3" fill="#e2e8f0" stroke="#475569" stroke-width="1.6"/>`
        +`<text x="${hookX}" y="${hy+13}" font-size="9" text-anchor="middle" fill="#1e293b">50 g</text>`
        +`<line x1="${hookX}" y1="${hy-14}" x2="${hookX}" y2="${hy}" stroke="#475569" stroke-width="1.5"/>`
        +`</g>`;
    }
    /* 读数卡：只写「本组测到什么」，不写结论、不预先算好 G/m 的答案 */
    const cx=x+150,cy=topY+52;
    s+=`<rect data-gravity-card="1" x="${cx}" y="${cy}" width="218" height="158" rx="8" fill="#f8fafc" stroke="#cbd5e1"/>`;
    s+=`<text x="${cx+12}" y="${cy+22}" font-size="12" font-weight="700" fill="#0f172a">第 ${q.count} 次测量 · ${q.placeName}</text>`;
    const rows=[
      ['data-gravity-m',`钩码总质量 m = ${q.m} kg`],
      ['data-gravity-g',`测力计示数 G = ${q.reading} N`],
      /* 教材要求「自己算 G/m」：画面只给测到的 m 和 G，不印 9.8 这类答案。
       * 0 个钩码时如实写 0/0 不能算，也是教材上的易错点。 */
      ['data-gravity-ratio',q.ratio==null?'G/m 不能算（0/0，先挂钩码）':'自己算 G/m = G ÷ m（答案不印）'],
      ['data-gravity-spec',`量程 0–${q.range} N · 分度值 ${q.division} N`]
    ];
    rows.forEach(([tag,txt],i)=>{
      s+=`<text ${tag}="1" x="${cx+12}" y="${cy+50+i*23}" font-size="11" fill="#334155">${txt}</text>`;
    });
    if(!q.valid)s+=`<text data-gravity-invalid="1" x="${cx+12}" y="${cy+146}" font-size="10" fill="#dc2626">${q.reason}</text>`;
    else s+=`<text data-gravity-hint="1" x="${cx+12}" y="${cy+146}" font-size="10" fill="#16a34a">静止后读稳，点「记录这组读数」</text>`;
    s+=`</g>`;
    return s;
  },
  icon:'<rect x="-16" y="-20" width="8" height="40" fill="#94a3b8"/><rect x="-8" y="-20" width="30" height="8" fill="#64748b"/><rect x="2" y="-12" width="14" height="24" fill="#fff" stroke="#334155"/><rect x="-1" y="14" width="20" height="8" fill="#e2e8f0" stroke="#475569"/>'
});

/* ---------- 30. 惯性实验装置：斜面 + 三种表面 + 小车 + 刻度尺 ----------
 * 主探究画「同一高度滑下、只换表面」；三个经典演示由 inertiaDemoFrame()
 * 给状态，被外力带走的是车／桌布／纸片，物块／杯子／鸡蛋保持原状态。
 * 🔴 相对位移与质量无关（a=μg），质量只进「改变状态需要的力 F=ma」读数，
 * 绝不按质量缩放前冲距离。 */
registerElement('inertiaRig',{
  /* 'inertia' 是小车 a=f/m 的旧 kind，这里指向新实验的规则层，别撞名。 */
  name:'牛顿第一定律实验装置',solveKind:'inertiaLab',
  props:{surface:{unit:'—',label:'水平面材料',options:['towel','cotton','wood']},
    mass:{unit:'kg',label:'小车质量',min:0.1,max:5,step:0.1},
    mode:{unit:'—',label:'主探究 / 惯性演示',options:['lab','demo']},
    scene:{unit:'—',label:'演示场景',options:['start','stop','cloth','egg']},
    run:{unit:'—',label:'运动进度 0–1',min:0,max:1,step:0.05}},
  def:{surface:'wood',mass:0.5,mode:'lab',scene:'start',run:0.4},
  desc:'同一小车从同一斜面同一高度静止滑下，换毛巾／棉布／木板记滑行距离；另含启动急停、抽桌布、鸡蛋落杯三个演示',
  hit:{w:620,h:330,dx:-40,dy:-60},
  paint(c,view){
    const V=M.INERTIA_VIEW;
    const N=(v,d)=>Number.isFinite(Number(v))?Number(v):d;
    const mode=c.mode==='demo'?'demo':'lab';
    const frac=Math.max(0,Math.min(1,N(view.frac,N(c.run,0))));
    const q=M.inertiaParams(c);
    const groundY=N(c.y,V.groundY),x0=N(c.x,V.x0);
    let s=`<g data-inertia-rig="1" data-mode="${mode}" data-surface="${q.surface}"`
      +` data-mass="${q.mass}" data-v0="${q.v0}" data-a="${q.a}"`
      +` data-smax="${q.sMax}" data-force="${q.forceToChange}">`;
    /* ---- 四个经典惯性演示：位置全部读 inertiaDemoFrame() 的这一帧 ----
     * 载体（小车／桌布／纸片）走 carrier，物体走 carried，鸡蛋按 fall 落下。
     * 相对位移 rel 不按质量缩放：这是纠正对标作品假物理的可见证据。 */
    if(mode==='demo'){
      const D=M.inertiaDemoInfo(c.scene);
      const carrier=N(view.carrier,0),carried=N(view.carried,0),rel=N(view.rel,0);
      const fall=Math.max(0,Math.min(1,N(view.fall,0)));
      const force=N(view.forceToChange,q.forceToChange),aa=N(view.a,q.a);
      const keep=String(view.keep||D.tip);
      const baseX=x0+50,topY=groundY-230;
      /* 属性名与按钮的 data-inertia-demo 分开：按钮行只查按钮，不误选到画面组。 */
      s+=`<g data-inertia-demo-rig="1" data-inertia-demo-scene="${D.key}"`
        +` data-inertia-carrier="${carrier}" data-inertia-carried="${carried}"`
        +` data-inertia-rel="${rel}" data-inertia-fall="${fall}"`
        +` data-inertia-force="${force}"`
        +` data-inertia-stage="${String(view.stage||'')}"`
        +` data-inertia-car-v="${N(view.carV,0)}" data-inertia-block-v="${N(view.blockV,0)}"`
        +` data-inertia-together="${view.together?1:0}"`
        +` data-inertia-rel-dir="${String(view.relDir||'same')}"`
        +` data-inertia-rel-word="${String(view.word||'')}"`
        +` data-inertia-rel-text="${String(view.relText||'')}"`
        +` data-inertia-together-note="${String(view.togetherNote||'')}"`
        +` data-inertia-car-w="${M.INERTIA_DEMOS.vehicle.carW}"`
        +` data-inertia-carrier-name="${D.carrier}" data-inertia-kept-name="${D.kept}">`;
      s+=`<text data-inertia-demo-title="1" x="${baseX}" y="${topY}" font-size="14" font-weight="700" fill="#0f172a">惯性演示 · ${D.name}</text>`;
      s+=`<text data-inertia-demo-origin="1" x="${baseX}" y="${topY+20}" font-size="11" fill="#475569">原来：${D.origin}</text>`;
      s+=`<rect x="${baseX-20}" y="${groundY}" width="620" height="12" fill="#d6b37a" stroke="#92400e" stroke-width="2"/>`;
      s+=`<rect x="${baseX+10}" y="${groundY+12}" width="14" height="70" fill="#92400e"/>`;
      s+=`<rect x="${baseX+540}" y="${groundY+12}" width="14" height="70" fill="#92400e"/>`;
      const cx=baseX+carrier;
      let keptX,eggArrowY=null;
      if(D.key==='start'||D.key==='stop'){
        const VV=M.INERTIA_DEMOS.vehicle;
        s+=`<g data-inertia-demo-carrier="1" transform="translate(${cx.toFixed(2)},0)">`
          +`<rect x="0" y="${groundY-36}" width="${VV.carW}" height="34" rx="5" fill="#60a5fa" stroke="#1d4ed8" stroke-width="2"/>`
          +`<circle cx="24" cy="${groundY-2}" r="7" fill="#334155"/><circle cx="${VV.carW-24}" cy="${groundY-2}" r="7" fill="#334155"/>`
          +`<text x="${VV.carW/2}" y="${groundY-14}" font-size="10" text-anchor="middle" fill="#1e293b">${D.carrier}</text>`
          /* 物块「原来在车上的位置」留一个虚线框，滑了多少一眼看得出 */
          +`<rect data-inertia-origin-slot="1" x="${VV.blockX0}" y="${groundY-58}" width="30" height="22" rx="3"`
          +` fill="none" stroke="#94a3b8" stroke-width="1.2" stroke-dasharray="3 2"/></g>`;
        /* 🔴 物块必须始终在车上：相对车坐标 = 车左边缘 + 初始位置 + 有符号相对位移。
         * 旧版写死 baseX+46+carried（绝对坐标），车开走后物块就掉到车外了。 */
        keptX=cx+VV.blockX0+rel;
        s+=`<g data-inertia-demo-kept="1" transform="translate(${keptX.toFixed(2)},0)">`
          +`<rect x="0" y="${groundY-58}" width="30" height="22" rx="3" fill="#fbbf24" stroke="#b45309" stroke-width="1.6"/>`
          +`<text x="15" y="${groundY-43}" font-size="9" text-anchor="middle" fill="#78350f">物块</text></g>`;
      }else if(D.key==='cloth'){
        s+=`<g data-inertia-demo-carrier="1" transform="translate(${cx.toFixed(2)},0)">`
          +`<rect x="0" y="${groundY-12}" width="300" height="10" rx="2" fill="#fca5a5" stroke="#b91c1c" stroke-width="1.5"/>`
          +`<text x="150" y="${groundY-18}" font-size="10" text-anchor="middle" fill="#991b1b">${D.carrier}</text></g>`;
        keptX=baseX+96+carried;
        s+=`<g data-inertia-demo-kept="1" transform="translate(${keptX.toFixed(2)},0)">`
          +`<path d="M0 ${groundY-40} L6 ${groundY-12} L34 ${groundY-12} L40 ${groundY-40} Z" fill="#dbeafe" stroke="#1d4ed8" stroke-width="1.6"/>`
          +`<text x="20" y="${groundY-24}" font-size="9" text-anchor="middle" fill="#1e3a8a">杯子</text></g>`;
      }else{
        /* 🔴 教材实物装置（人教版八下 8.1）：杯底坐桌面、杯里半杯水，
         * 硬纸片盖在杯口且比杯口宽，鸡蛋静止放在纸片上；纸片被水平弹走，
         * 鸡蛋因惯性留在原处，失去支撑后竖直落进杯里。
         * 旧版把纸片画在桌面、杯子悬空、鸡蛋飘在半空，三件器材没接上。 */
        const G=M.inertiaEggGeometry(groundY,baseX+150);
        s+=`<path data-inertia-demo-cup="1" d="M${G.cupX} ${G.mouthY}`
          +` L${G.cupX+G.inset} ${G.bottomY} L${G.cupX+G.cupW-G.inset} ${G.bottomY}`
          +` L${G.cupX+G.cupW} ${G.mouthY} Z" fill="#dbeafe" stroke="#1d4ed8" stroke-width="1.6"/>`;
        /* 半杯水：水面离杯口 waterFromMouth，杯壁收窄处按同一斜率内缩 */
        s+=`<path data-inertia-demo-water="1" d="M${(G.cupX+G.waterInset).toFixed(2)} ${G.waterY}`
          +` L${G.cupX+G.inset} ${G.bottomY} L${G.cupX+G.cupW-G.inset} ${G.bottomY}`
          +` L${(G.cupX+G.cupW-G.waterInset).toFixed(2)} ${G.waterY} Z" fill="#93c5fd" opacity=".55"/>`;
        /* 纸片随 carrier 水平弹走；标签钉在纸片左端外侧，飞过去也不会压到鸡蛋 */
        s+=`<g data-inertia-demo-carrier="1" transform="translate(${carrier.toFixed(2)},0)">`
          +`<rect data-inertia-demo-paper="1" x="${G.paperX}" y="${G.paperTopY}"`
          +` width="${G.paperW}" height="${G.paperH}" rx="1" fill="#e2e8f0" stroke="#64748b" stroke-width="1.2"/>`
          +`<text x="${G.paperX-4}" y="${G.paperTopY-4}" font-size="9" text-anchor="end"`
          +` fill="#475569">${D.carrier}</text></g>`;
        keptX=G.eggX-18;
        /* 鸡蛋 x 只加那一点点摩擦带走的 carried（几乎不动），y 由 ½gt² 的 fall 驱动 */
        const eggCx=(G.eggX+carried).toFixed(2),eggCy=(G.eggRestY+fall*G.dropPx).toFixed(2);
        s+=`<ellipse data-inertia-demo-kept="1" data-egg-cx="${eggCx}"`
          +` data-egg-rest-y="${G.eggRestY}" data-egg-end-y="${G.eggEndY}"`
          +` data-paper-top-y="${G.paperTopY}" data-cup-mouth-y="${G.mouthY}"`
          +` cx="${eggCx}" cy="${eggCy}" rx="${G.eggRx}" ry="${G.eggRy}"`
          +` fill="#fde68a" stroke="#b45309" stroke-width="1.6"/>`;
        /* 箭头抬到鸡蛋上方，别再压在鸡蛋上 */
        eggArrowY=G.mouthY-46;
      }
      /* 🔴 有符号相对位移：突然启动 rel<0（物块落到车上偏后），急刹车 rel>0（偏前）。
       * 箭头从「原来在车上的位置」指向现在的位置，向左／向右由 rel 的符号决定；
       * 旧版把负值截成 0 长度，启动全程看不到箭头，也看不出两个场景方向相反。
       * 抽桌布／弹纸片仍按原来的正向箭头画，旧判据「相对位移 78（与质量无关）」不退化。 */
      const veh=D.key==='start'||D.key==='stop';
      const RW=M.inertiaRelWords(D.key,{rel,together:!!view.together});
      const carV=N(view.carV,0),blockV=N(view.blockV,0),stage=String(view.stage||'');
      const arrowY=eggArrowY==null?groundY-72:eggArrowY;
      let ax,aw,arrowLabel;
      if(veh){
        /* 虚线框是物块「原来在车上的位置」，箭头起点就取它的中心 */
        ax=cx+M.INERTIA_DEMOS.vehicle.blockX0+15;
        aw=Math.max(-190,Math.min(190,rel));
        arrowLabel=RW.dir==='same'?'物块与小车没有相对滑动'
          :`物块相对小车${RW.word} ${Math.abs(rel).toFixed(2)} px`;
      }else{
        ax=keptX+18;aw=Math.max(0,Math.min(190,rel));
        arrowLabel=`相对位移 ${rel}（与质量无关）`;
      }
      const tipX=ax+aw,sign=aw>=0?1:-1;
      s+=`<line data-inertia-demo-arrow="1" data-inertia-arrow-dir="${RW.dir}"`
        +` data-inertia-arrow-rel="${rel}" x1="${ax.toFixed(2)}" y1="${arrowY}"`
        +` x2="${tipX.toFixed(2)}" y2="${arrowY}" stroke="#dc2626" stroke-width="2"/>`;
      if(Math.abs(aw)>0.5){
        s+=`<path data-inertia-arrow-head="1" d="M${tipX.toFixed(2)} ${arrowY-4}`
          +` L${(tipX+8*sign).toFixed(2)} ${arrowY} L${tipX.toFixed(2)} ${arrowY+4} Z" fill="#dc2626"/>`;
      }
      /* 向左的箭头把标签靠左端右对齐，免得小车开到右边后文字压到读数卡上 */
      const labLeft=aw<-0.5,labX=labLeft?tipX:ax;
      s+=`<text data-inertia-arrow-label="1" x="${labX.toFixed(2)}" y="${arrowY-10}"`
        +` font-size="9" text-anchor="${labLeft?'end':'start'}" fill="#b91c1c">${arrowLabel}</text>`;
      if(veh){
        /* 阶段／观察／收敛三行放在左侧空白，别挤进右边读数卡 */
        /* 这三个标签只挂在顶部三行上，不和整组的 data-inertia-stage /
         * data-inertia-together 属性、也不和卡片行同名；否则放大量矩形时
         * 一个选择器会同时选中整组与卡片内部文字，得出「压字」的假结论。 */
        s+=`<text data-inertia-stage-line="1" x="${baseX}" y="${topY+38}" font-size="11" fill="#b45309">阶段：${stage}</text>`;
        s+=`<text data-inertia-keep-line="1" x="${baseX}" y="${topY+56}" font-size="9" fill="#475569">观察：${keep}</text>`;
        s+=`<text data-inertia-together-line="1" data-together="${view.together?1:0}"`
          +` x="${baseX}" y="${topY+74}" font-size="9" fill="#334155">${RW.togetherNote}</text>`;
      }
      /* 🔴 卡片放在画布最右侧空白：启动末帧小车会开到 cx≈500、右边缘≈670，
       * 箭头最右到≈583。旧版卡片从 540 起，末帧直接盖住车头（放大截图验出）。
       * 车／物块／箭头最大都到不了 700，卡片 700–948 全程不相交。 */
      const dx=baseX+520,dy=topY+8,cardH=172;
      s+=`<rect data-inertia-card="1" x="${dx}" y="${dy}" width="248" height="${cardH}" rx="8" fill="#f8fafc" stroke="#cbd5e1"/>`;
      s+=`<text x="${dx+10}" y="${dy+20}" font-size="12" font-weight="700" fill="#0f172a">`
        +`${veh?'车与物块的这一帧（示意）':'先说原来状态，再看谁保持'}</text>`;
      /* 阶段已经在顶部单独一行，卡片里不重复；6 行用 20px 行距收进 172 高，
       * 底边 280 高于车顶 294，卡片不再压到任何器材。 */
      const rows=veh?[
        ['data-inertia-vcar',`小车 v = ${carV} px/s（示意）`],
        ['data-inertia-vblock',`物块 v = ${blockV} px/s（示意）`],
        ['data-inertia-rel',RW.dir==='same'?'物块与小车没有相对滑动':`物块相对小车${RW.relText}`],
        ['data-inertia-force',`改变状态需要 F = ${force} N`],
        ['data-inertia-mass',`物体质量 m = ${q.mass} kg`],
        ['data-inertia-a',`接触面 a = μg = ${aa} m/s²`]
      ]:[
        ['data-inertia-keep',keep],
        ['data-inertia-force',`改变状态需要 F = ${force} N`],
        ['data-inertia-mass',`物体质量 m = ${q.mass} kg`],
        ['data-inertia-rel',`相对位移 ${rel}（与质量无关）`],
        ['data-inertia-a',`接触面 a = μg = ${aa} m/s²`]
      ];
      const gap=veh?20:23;
      rows.forEach(([tag,txt],i)=>{
        s+=`<text ${tag}="1" x="${dx+10}" y="${dy+40+i*gap}" font-size="10" fill="#334155">${txt}</text>`;
      });
      s+=`<text data-inertia-note="1" x="${dx+10}" y="${dy+160}" font-size="9" fill="#b45309">`
        +`${veh?'相对位移与质量无关；惯性只由质量决定':'惯性只由质量决定，不是「越重前冲越远」'}</text>`;
      return s+'</g></g>';
    }
    /* 教材装置：同一斜面同一高度，斜面不变只换水平面材料 */
    s+=`<path d="M${x0-60} ${groundY-V.rampH} L${x0+V.rampW} ${groundY} L${x0-60} ${groundY} Z" fill="#d6b37a" stroke="#92400e" stroke-width="2"/>`;
    s+=`<text x="${x0-52}" y="${groundY-V.rampH-8}" font-size="10" fill="#78350f">同一高度 h 静止释放</text>`;
    const planeX=x0+V.rampW,planeW=460;
    const fill={towel:'#fca5a5',cotton:'#fcd34d',wood:'#d6b37a'}[q.surface];
    s+=`<rect data-inertia-plane="1" x="${planeX}" y="${groundY}" width="${planeW}" height="12" fill="${fill}" stroke="#92400e"/>`;
    /* 表面纹理：毛巾粗点、棉布斜线、木板木纹，让学生看清换了什么 */
    for(let i=0;i<30;i++){
      const tx=planeX+14+i*15;
      if(q.surface==='towel')s+=`<circle cx="${tx}" cy="${groundY+5}" r="1.6" fill="#b91c1c" opacity=".6"/>`;
      else if(q.surface==='cotton')s+=`<line x1="${tx}" y1="${groundY+2}" x2="${tx+5}" y2="${groundY+10}" stroke="#b45309" opacity=".6"/>`;
      else s+=`<line x1="${tx}" y1="${groundY+4}" x2="${tx+9}" y2="${groundY+4}" stroke="#92400e" opacity=".45"/>`;
    }
    s+=`<text x="${planeX+8}" y="${groundY+30}" font-size="11" fill="#78350f">${q.surfaceName}表面</text>`;
    /* 刻度尺：读数由状态积分算出的 s 给，不写死 */
    const sNow=mode==='lab'?N(view.s,q.sMax*frac):0;
    for(let i=0;i<=8;i++){
      const tx=planeX+i*planeW/8;
      s+=`<line x1="${tx}" y1="${groundY+12}" x2="${tx}" y2="${groundY+20}" stroke="#64748b"/>`;
      s+=`<text x="${tx}" y="${groundY+32}" font-size="8" text-anchor="middle" fill="#64748b">${(i*q.range/8).toFixed(1)}</text>`;
    }
    const cartX=planeX+Math.min(planeW-60,(sNow/q.range)*(planeW-60));
    const cartY=groundY-V.cartH;
    s+=`<g data-inertia-cart="1" data-s="${sNow}" transform="translate(${cartX.toFixed(2)},0)">`
      +`<rect x="0" y="${cartY}" width="${V.cartW}" height="${V.cartH}" rx="4" fill="#60a5fa" stroke="#1d4ed8" stroke-width="2"/>`
      +`<circle cx="12" cy="${groundY-2}" r="6" fill="#334155"/><circle cx="${V.cartW-12}" cy="${groundY-2}" r="6" fill="#334155"/>`
      +`</g>`;
    /* 斜面顶端的小车轮廓：提醒「每次都从这里静止释放」 */
    s+=`<rect x="${x0-40}" y="${groundY-V.rampH-10}" width="26" height="12" rx="2" fill="#93c5fd" stroke="#1d4ed8" opacity=".65"/>`;
    /* 读数卡：本组实验条件与测到的量；结论留给学生 */
    const cx=planeX+250,cy=groundY-190;
    s+=`<rect data-inertia-card="1" x="${cx}" y="${cy}" width="210" height="150" rx="8" fill="#f8fafc" stroke="#cbd5e1"/>`;
    s+=`<text x="${cx+10}" y="${cy+20}" font-size="12" font-weight="700" fill="#0f172a">本组条件与读数</text>`;
    const rows=mode==='lab'?[
      ['data-inertia-v0',`到达水平面 v₀ = ${q.v0} m/s`],
      ['data-inertia-a',`减速度 a = μg = ${q.a} m/s²`],
      ['data-inertia-s',`滑行距离 s = ${sNow} m`],
      ['data-inertia-force',`改变状态需要 F = ${q.forceToChange} N`],
      ['data-inertia-mass',`小车质量 m = ${q.mass} kg`]
    ]:[
      ['data-inertia-keep',`${view.keep||'先看原来是什么状态'}`],
      ['data-inertia-force',`改变状态需要 F = ${q.forceToChange} N`],
      ['data-inertia-mass',`物体质量 m = ${q.mass} kg`],
      ['data-inertia-rel',`相对位移 ${N(view.rel,0)}（与质量无关）`]
    ];
    rows.forEach(([tag,txt],i)=>{
      s+=`<text ${tag}="1" x="${cx+10}" y="${cy+43+i*21}" font-size="10" fill="#334155">${txt}</text>`;
    });
    s+=`<text data-inertia-note="1" x="${cx+10}" y="${cy+140}" font-size="9" fill="#b45309">惯性只由质量决定，不是「越重前冲越远」</text>`;
    s+=`</g>`;
    return s;
  },
  icon:'<path d="M-22 12 L-4 -8 L-4 12 Z" fill="#d6b37a" stroke="#92400e"/><rect x="-4" y="12" width="26" height="5" fill="#d6b37a"/><rect x="2" y="4" width="14" height="8" fill="#60a5fa" stroke="#1d4ed8"/>'
});

/* ---------- 31. 二力平衡实验装置（人教版八下 8.2） ----------
 * 一张小卡片 + 两端定滑轮 + 细线 + 钩码。四个控制变量动作都真画出来：
 * 两边钩码数不等、两托盘同侧、卡片扭转、卡片剪成两半。
 * 放手后的位移／转角／分离由内核 balance2Frame() 给，画面不自己算动画。
 */
registerElement('balanceRig',{
  name:'二力平衡实验装置',solveKind:'balance2',
  props:{left:{unit:'个',label:'左边钩码数（每个 50 g）',min:0,max:5,step:1},
    right:{unit:'个',label:'右边钩码数（每个 50 g）',min:0,max:5,step:1},
    sameSide:{unit:'—',label:'两个托盘放同侧',options:[true,false]},
    twist:{unit:'°',label:'把卡片扭转的角度',min:0,max:30,step:5},
    cut:{unit:'—',label:'把卡片从中间剪开',options:[true,false]},
    run:{unit:'—',label:'放手后的运动进度（自由搭建）',min:0,max:1,step:0.05}},
  def:{left:2,right:2,sameSide:false,twist:0,cut:false,run:0.4},
  desc:'轻卡片两端细线绕定滑轮挂钩码；改钩码数、同侧、扭转、剪开四个动作，放手后看卡片还能不能保持静止',
  hit:{w:700,h:330,dx:-350,dy:-60},
  paint(c,view){
    const V=M.BALANCE2_VIEW,q=M.balance2Params(c);
    const U=Number(view&&view.u!=null?view.u:0);
    const F=M.balance2Frame(c,U,q.duration);
    const deskY=390,lx=V.pulleyLX,rx=V.pulleyRX,py=V.pulleyY;
    /* 整架装置跟着元件的 x/y 一起走：实验台页拖动能连支架带滑轮一起挪，
     * 不是只挪中间那张卡片。 */
    const ox=Number(c.x==null?V.cardX:c.x)-V.cardX;
    const oy=Number(c.y==null?V.cardY:c.y)-V.cardY;
    const cx=V.cardX+F.dx,cy=V.cardY,cw=V.cardW,ch=V.cardH;
    let s=`<g transform="translate(${ox} ${oy})" data-balance2="1" data-left="${q.n1}" data-right="${q.n2}"`
      +` data-f1="${q.F1}" data-f2="${q.F2}" data-balanced="${q.balanced?1:0}"`
      +` data-missing="${q.missing.join(',')}" data-broken="${q.broken}"`
      +` data-same-side="${q.sameSide?1:0}" data-twist="${q.twist}" data-cut="${q.cut?1:0}"`
      +` data-card-x="${F.dx}" data-card-rot="${F.rot}" data-separate="${F.sep}"`
      +` data-hooks-left="${q.n1}" data-hooks-right="${q.n2}">`;
    /* 水平桌面：教材要求桌面水平，否则卡片重力会掺进来 */
    s+=`<rect x="70" y="${deskY}" width="760" height="10" rx="2" fill="#d6b37a" stroke="#92400e"/>`;
    s+=`<text x="76" y="${deskY+28}" font-size="10" fill="#92400e">水平桌面 · 用轻卡片减小摩擦</text>`;
    /* 两端支架与定滑轮 */
    for(const px of [lx,rx]){
      s+=`<rect x="${px-5}" y="${py+12}" width="10" height="${deskY-py-12}" fill="#94a3b8"/>`;
      s+=`<circle cx="${px}" cy="${py}" r="${V.pulleyR}" fill="#e2e8f0" stroke="#475569" stroke-width="2"/>`;
      s+=`<circle cx="${px}" cy="${py}" r="3" fill="#475569"/>`;
    }
    /* 细线：卡片端 → 滑轮 → 垂到钩码串。卡片一动端点跟着走。 */
    const cardL=cx-cw/2,cardR=cx+cw/2;
    s+=`<path d="M${cardL} ${cy} L${lx} ${py}" fill="none" stroke="#334155" stroke-width="2" data-line-left="1"/>`;
    s+=`<path d="M${cardR} ${cy} L${rx} ${py}" fill="none" stroke="#334155" stroke-width="2" data-line-right="1"/>`;
    const hookTop=py+V.pulleyR+10;
    const drawHooks=(px,n,dir)=>{
      let h=`<line x1="${px}" y1="${py+V.pulleyR}" x2="${px}" y2="${hookTop}" stroke="#334155" stroke-width="2"/>`;
      for(let i=0;i<n;i++){
        const hy=hookTop+8+i*26;
        h+=`<rect data-hook="${dir}" x="${px-17}" y="${hy}" width="34" height="21" rx="3"`
          +` fill="#cbd5e1" stroke="#475569" stroke-width="1.6"/>`;
        h+=`<text x="${px}" y="${hy+15}" font-size="10" text-anchor="middle" fill="#1e293b">50 g</text>`;
      }
      return h;
    };
    /* 两托盘同侧：右边那一串也挂到左边滑轮下，才真的是「方向相同」 */
    s+=drawHooks(lx,q.n1,'left');
    s+=drawHooks(q.sameSide?lx:rx,q.n2,'right');
    /* 卡片：扭转就真转，剪开就真分成两半并分开 */
    const rot=F.rot?` transform="rotate(${F.rot} ${cx} ${cy})"`:'';
    const half=cw/2,gap=F.sep;
    if(q.cut){
      s+=`<g${rot}>`;
      s+=`<rect x="${cx-half-gap}" y="${cy-ch/2}" width="${half}" height="${ch}" rx="3" fill="#fef3c7" stroke="#b45309" stroke-width="2" data-card-half="left"/>`;
      s+=`<rect x="${cx+gap}" y="${cy-ch/2}" width="${half}" height="${ch}" rx="3" fill="#fef3c7" stroke="#b45309" stroke-width="2" data-card-half="right"/>`;
      s+=`<path d="M${cx-gap} ${cy-ch/2} L${cx-gap} ${cy+ch/2} M${cx+gap} ${cy-ch/2} L${cx+gap} ${cy+ch/2}" stroke="#dc2626" stroke-width="1.5" stroke-dasharray="3 2" data-cut-mark="1"/>`;
      s+=`</g>`;
    }else{
      s+=`<g${rot}><rect x="${cx-half}" y="${cy-ch/2}" width="${cw}" height="${ch}" rx="3"`
        +` fill="#fef3c7" stroke="#b45309" stroke-width="2" data-card-whole="1"/>`
        +`<text x="${cx}" y="${cy+5}" font-size="12" text-anchor="middle" fill="#7c2d12">轻卡片</text></g>`;
    }
    /* 两根力箭头，长短由这一组的 F1/F2 决定 */
    const arrow=(x0,len,dir,tag,label)=>{
      const x1=x0+dir*len;
      return `<line x1="${x0}" y1="${cy-34}" x2="${x1}" y2="${cy-34}" stroke="#dc2626" stroke-width="2.5" ${tag}="1"/>`
        +`<polygon points="${x1},${cy-34} ${x1-dir*8},${cy-39} ${x1-dir*8},${cy-29}" fill="#dc2626"/>`
        +`<text x="${x0+dir*len/2}" y="${cy-42}" font-size="11" text-anchor="middle" fill="#b91c1c">${label}</text>`;
    };
    s+=arrow(cardL,Math.max(16,q.F1*26),-1,'data-force-left',`F1=${q.F1} N`);
    s+=arrow(cardR,Math.max(16,q.F2*26),1,'data-force-right',`F2=${q.F2} N`);
    /* 🔴 记录卡只写「这一组做了什么、放手后看到什么」，四个条件名一个不印：
     * 教材要学生做的正是从这四组对照里自己归纳出那四条，把「同一物体／大小相等／
     * 方向相反／同一直线」逐条列在画面上＝递答案，闯关判「结论里有没有这些词」
     * 也就形同虚设。data-cond / data-cond-ok 仍留着给判据数四行观察，不打勾不打叉。 */
    const by=470;
    s+=`<rect x="96" y="${by}" width="708" height="76" rx="6" fill="#fff" stroke="#cbd5e1"/>`;
    s+=`<text x="108" y="${by+20}" font-size="12" font-weight="700" fill="#334155">本组做了什么 / 放手后看到什么</text>`;
    const checks=[
      [`钩码：左 ${q.n1} / 右 ${q.n2}`,q.equal],
      [`托盘：${q.sameSide?'都在同侧':'一左一右'}`,q.opposite],
      [`卡片：${q.twist?'扭转 '+q.twist+'°':'未扭转'}`,q.collinear],
      [`卡片：${q.cut?'剪成两半':'完整'}`,q.sameBody]
    ];
    checks.forEach(([name,pass],i)=>{
      s+=`<text x="${108+i*172}" y="${by+42}" font-size="11" fill="#334155"`
        +` data-cond="${i}" data-cond-ok="${pass?1:0}">· ${name}</text>`;
    });
    s+=`<text x="108" y="${by+64}" font-size="11" fill="#b45309" data-balance2-motion="1">${F.phase}</text>`;
    s+=`</g>`;
    return s;
  },
  icon:'<circle cx="-24" cy="0" r="6" fill="#e2e8f0" stroke="#475569"/><circle cx="24" cy="0" r="6" fill="#e2e8f0" stroke="#475569"/><rect x="-14" y="-8" width="28" height="16" rx="2" fill="#fef3c7" stroke="#b45309"/><path d="M-24 6 V16 M24 6 V16" stroke="#475569"/>'
});

/* =========================================================================
 * 33：单杯侧壁开孔装置（人教版八下 9.2 液体压强）
 * -------------------------------------------------------------------------
 * 用户点名的《流体压强与流速的关系》这一页用的就是这件器材：一只杯子、
 * 侧壁下方一个孔，孔离桌面高度始终不变，只调杯里的液面高度。
 * 水体高度、孔口、塞子、水流抛物线、桌面刻度尺上的落点，全部只读内核
 * jetFrame() 这一帧；逐帧的 s/drop 在 F.jets[i]，静态 H/h/p/v/R 在
 * F.cups[i]，两处不能混用，否则会画出 NaN 坐标。
 * 杯数由 F.cupCount 决定（交付界面 1 杯），三杯教师版共用同一份画法循环，
 * 不再登记第二件器材、不另写一套公式。
 * 画面不印「液面越高喷得越远」这类结论，落点要学生放完水自己拿尺量。
 * 〔章节归属〕本装置属 9.2 液体压强，教材 9.4 是另一条探究路径，两节别写混。
 * ========================================================================= */
registerElement('flowRig',{
  name:'单杯侧壁开孔装置',solveKind:'fluidFlow',
  props:{
    H:{unit:'m',label:'液面高度（从桌面量）',min:0.10,max:0.40,step:0.02},
    cups:{unit:'—',label:'杯子数（教师版可改 3）',min:1,max:3,step:1}
  },
  def:{H:0.28,cups:1},
  desc:'一只杯子侧壁下方开一个孔，孔高不变、只调液面高度；拔塞放水，用刻度尺量落点',
  hit:{w:880,h:470,dx:-30,dy:-30},
  paint(c,view){
    const F=(view&&view.frame)||M.jetFrame(c,0);
    const N=(v,d)=>Number.isFinite(Number(v))?Number(v):d;
    const x=N(c.x,40),y=N(c.y,80),X=d=>x+d,Y=d=>y+d;
    const ppm=F.pxPerM,g=M.JET_VIEW.g,n=F.cupCount||1;
    const groundY=Y(340),holeY=Y(340-F.holeH*ppm);
    const cupTop=F.cupTop*ppm;
    /* 单杯把杯身画宽、刻度尺画长，学生看得清；物理量仍按同一个 ppm 换算，
     * 杯宽只是画法尺寸，不进任何公式，也不改落点。 */
    const cupW=n===1?150:F.cupW*ppm;
    const rulerLen=n===1?0.40:0.30;
    const col=['#0369a1','#0f766e','#7c3aed'];
    let s=`<g data-jet-rig="1" data-jet-cups="${n}" data-jet-u="${F.u}"`
      +` data-jet-done="${F.done?1:0}" data-jet-fall-t="${F.fallT}"`
      +` data-jet-hole-h="${F.holeH}" data-jet-hole-y="${round2(holeY)}">`;
    s+=`<text x="${X(10)}" y="${Y(14)}" font-size="15" font-weight="700" fill="#1e293b">`
      +`${n===1?'单杯侧壁开孔 · 拔塞放水':'三杯侧壁开孔 · 同时放水'}</text>`;
    s+=`<text x="${X(10)}" y="${Y(34)}" font-size="11" fill="#64748b">${F.observe}</text>`;
    s+=`<text x="${X(10)}" y="${Y(52)}" font-size="10" fill="#64748b">`
      +`孔离桌面都是 ${Math.round(F.holeH*100)} cm，始终不变（控制变量）；`
      +`桌面刻度尺每大格 10 cm；每次只改液面高度。</text>`;
    s+=`<path d="M${X(20)} ${groundY} H${X(870)}" stroke="#475569" stroke-width="3"/>`;
    s+=`<text x="${X(22)}" y="${Y(356)}" font-size="10" fill="#64748b">桌面</text>`;
    F.cups.forEach((cup,i)=>{
      /* 逐帧量只从 F.jets[i] 取；静态量（H/h/p/v/R）才在 cup 里。 */
      const j=F.jets[i]||cup;
      const left=X(n===1?150:50+i*210),right=left+cupW,top=Y(340-cupTop);
      const levelY=Y(340-cup.H*ppm);
      /* data-* 属性一律小写：SVG 里写 data-jet-R 会被压成 data-jet-r，
       * 判据按大写去读会得到 null（Number(null)=0 还会伪装成「射程为 0」）。 */
      s+=`<g data-jet-cup="${cup.i}" data-jet-h="${cup.h}" data-jet-r="${cup.R}"`
        +` data-jet-s="${Number((j.s||0).toFixed(5))}"`
        +` data-jet-drop="${Number((j.drop||0).toFixed(5))}"`
        +` data-jet-level-h="${cup.H}" data-jet-hole-y="${round2(holeY)}">`;
      s+=`<path d="M${left} ${top} V${groundY} H${right} V${top}" fill="none"`
        +` stroke="#94a3b8" stroke-width="2.5"/>`;
      s+=`<path d="M${round2(left-3)} ${round2(top)} H${round2(right+3)}"`
        +` stroke="#94a3b8" stroke-width="3" stroke-linecap="round" fill="none"/>`;
      s+=`<rect x="${round2(left+2)}" y="${round2(levelY)}" width="${round2(cupW-4)}"`
        +` height="${round2(cup.H*ppm-2)}" fill="#93c5fd" opacity=".8"`
        +` data-jet-water="${cup.i}" data-jet-water-h="${round2(cup.H*ppm)}"/>`;
      s+=`<path d="M${left} ${round2(levelY)} H${right}" stroke="#0284c7" stroke-width="2"/> `;
      s+=`<circle cx="${round2(right)}" cy="${round2(holeY)}" r="3.2" fill="#fff"`
        +` stroke="${col[i]}" stroke-width="2" data-jet-hole="${cup.i}"/>`;
      /* 没放水时孔塞着塞子；点「拔塞放水」塞子才拔掉，才有水流。 */
      if(F.U<=0){
        s+=`<rect x="${round2(right-1)}" y="${round2(holeY-6)}" width="9" height="12" rx="2"`
          +` fill="#a16207" data-jet-plug="${cup.i}"/>`;
      }
      s+=`<text x="${round2(left)}" y="${Y(146)}" font-size="11" font-weight="700"`
        +` fill="${col[i]}">${n===1?'液面高度':`第 ${cup.i} 杯 · H=`}`
        +`${Math.round(cup.H*100)} cm</text>`;
      /* 刻度尺是量具，长度固定，不按 R 伸缩 —— 不提前泄露落点。
       * 尺要平放在桌面上、与落点同一条 y，学生才能把落点直接读到尺上。 */
      const rulerY=groundY,rulerEnd=right+rulerLen*ppm;
      s+=`<path d="M${round2(right)} ${rulerY} H${round2(rulerEnd)}" stroke="#cbd5e1"`
        +` stroke-width="1" data-jet-ruler="${cup.i}"/> `;
      const ticks=Math.round(rulerLen/0.10);
      for(let k=0;k<=ticks;k++){
        const tx=right+k*0.10*ppm;
        s+=`<path d="M${round2(tx)} ${round2(groundY-5)} V${round2(groundY+5)}"`
          +` stroke="#94a3b8" stroke-width="1"/> `;
        s+=`<text x="${round2(tx)}" y="${round2(groundY+18)}" font-size="9"`
          +` fill="#64748b" text-anchor="middle">${k*10}</text>`;
      }
      /* 水流：按真实飞行时间积分出的抛物线，tau 到 fallT 时前端正好落地。 */
      if(F.U>0){
        const pts=[];
        for(let k=0;k<=14;k++){
          const t=F.tau*k/14;
          pts.push(`${round2(right+cup.v*t*ppm)},${round2(holeY+0.5*g*t*t*ppm)}`);
        }
        s+=`<polyline points="${pts.join(' ')}" fill="none" stroke="${col[i]}"`
          +` stroke-width="2.5" data-jet-stream="${cup.i}"`
          +` data-jet-stream-s="${round2(j.s*ppm)}"/>`;
        s+=`<circle cx="${round2(right+j.s*ppm)}" cy="${round2(holeY+j.drop*ppm)}"`
          +` r="3.5" fill="${col[i]}" data-jet-front="${cup.i}"/>`;
      }
      if(F.done){
        const landX=right+cup.R*ppm;
        s+=`<circle cx="${round2(landX)}" cy="${groundY}" r="4" fill="${col[i]}"`
          +` data-jet-land="${cup.i}" data-jet-land-x="${round2(landX)}"`
          +` data-jet-land-r="${cup.R}" data-jet-land-y="${round2(groundY)}"/>`;
        s+=`<text x="${round2(landX)}" y="${Y(396)}" font-size="10" font-weight="700"`
          +` fill="${col[i]}" text-anchor="middle">R=${Math.round(cup.R*100)} cm</text>`;
      }
      s+=`</g>`;
    });
    /* 读数卡只列「这一组的条件」；落点是学生要用刻度尺量的那个量，
     * 没放完水就把 R 印出来，等于替学生把记录表填好、把规律递到眼前。 */
    const cardX=X(n===1?560:680),cardW=n===1?290:186;
    s+=`<g data-jet-card-done="${F.done?1:0}">`;
    s+=`<rect x="${cardX}" y="${Y(70)}" width="${cardW}" height="200" rx="8"`
      +` fill="#fff" stroke="#cbd5e1"/>`;
    s+=`<text x="${cardX+12}" y="${Y(92)}" font-size="11" font-weight="700"`
      +` fill="#334155">这一组量什么</text>`;
    if(n===1){
      const cup=F.cups[0];
      const rows=[['液面高度 H',`${Math.round(cup.H*100)} cm`],
        ['孔上方水深 h',`${Math.round(cup.h*100)} cm`],
        ['孔处压强 p',`${cup.press} Pa`],
        ['水流落点 R',F.done?`${Math.round(cup.R*100)} cm`:'放水后量']];
      rows.forEach(([k,val],i)=>{
        s+=`<text x="${cardX+12}" y="${Y(120+i*30)}" font-size="11" fill="#475569">${k}</text>`
          +`<text x="${cardX+cardW-12}" y="${Y(120+i*30)}" font-size="11" text-anchor="end"`
          +` fill="#0f172a" font-weight="700" data-jet-card-row="${i+1}">${val}</text>`;
      });
    }else{
      F.cups.forEach((cup,i)=>{
        s+=`<text x="${cardX+12}" y="${Y(118+i*40)}" font-size="11" fill="${col[i]}">`
          +`第 ${cup.i} 杯 · 水深 ${Math.round(cup.h*100)} cm</text>`;
        s+=`<text x="${cardX+12}" y="${Y(134+i*40)}" font-size="11" fill="#0f172a"`
          +` data-jet-card-row="${cup.i}">`
          +`p ${cup.press} Pa · ${F.done?`落点 ${Math.round(cup.R*100)} cm`:'落点：放水后量'}</text>`;
      });
    }
    s+=`<text x="${cardX+12}" y="${Y(242)}" font-size="10" fill="#64748b">〔理想化示意，不是实测〕</text>`;
    s+=`<text x="${X(10)}" y="${Y(424)}" font-size="10" fill="#64748b">`
      +`本页装置属人教版八下 9.2 液体压强；教材 9.4 是另一条探究路径，两节别写混。</text>`;
    s+=`</g>`;
    s+=`</g>`;
    return s;
  },
  icon:'<rect x="-20" y="-18" width="40" height="36" rx="3" fill="#dbeafe" stroke="#60a5fa"/><path d="M20 0 q18 2 30 12" stroke="#0284c7" stroke-width="3" fill="none"/><circle cx="0" cy="8" r="2.5" fill="#0284c7"/>'
});
function round2(v){return Math.round(Number(v)*100)/100}

registerElement('thermalRig',{
  name:'物态变化实验装置',solveKind:'melting',
  props:{kind:{unit:'—',label:'实验',options:['melting','boiling','evaporation']},
    material:{unit:'—',label:'样品',options:['haibo','paraffin']},
    pressure:{unit:'—',label:'气压',options:['low','normal','high','continuous']},
    pressureKPa:{unit:'kPa',label:'连续气压（拓展·理想化）',min:60,max:101.3,step:0.1},
    lampCut:{unit:'—',label:'撤灯时刻',options:['none','half','late']},
    power:{unit:'W',label:'加热功率',min:6,max:80,step:2},
    temp:{unit:'℃',label:'液体温度',min:10,max:70,step:5}},
  def:{kind:'melting',material:'haibo',pressure:'normal',pressureKPa:101.3,
    lampCut:'none',power:12,temp:25,area:1,wind:0},
  desc:'水浴加热＋温度计＋停表，按分钟记温度与状态；沸腾看气泡，蒸发看三因素',
  hit:{w:880,h:440,dx:-30,dy:-30},hitFirst:true,
  paint(c,view){
    const kind=c.kind||'melting';
    const F=(view&&view.frame)||M.thermalFrame(kind,c,0,M.THERMAL_VIEW.duration);
    const N=(v,d)=>Number.isFinite(Number(v))?Number(v):d;
    const x=N(c.x,40),y=N(c.y,80),X=d=>x+d,Y=d=>y+d;
    /* 属性名一律小写：HTML 会把 data-thermal-T 压成 data-thermal-t，
     * 和「时间」那个属性撞名，温度读数会被时间覆盖。 */
    let s=`<g data-thermal-rig="1" data-thermal-kind="${kind}" data-thermal-t="${F.t}"`
      +` data-thermal-temp="${F.T}" data-thermal-state="${F.state}"`
      +` data-thermal-plateau="${F.plateau?1:0}" data-thermal-boiling="${F.boiling?1:0}"`
      +` data-thermal-lamp-on="${F.lampOn?1:0}" data-thermal-lamp-cut="${F.lampCut}"`
      +` data-thermal-bath="${F.bath==null?'':F.bath}"`
      +` data-thermal-q="${F.Q}" data-thermal-tb="${F.Tb==null?'':F.Tb}"`
      +` data-thermal-bubble-text="${F.bubble}" data-thermal-remaining="${F.remaining==null?'':F.remaining}">`;
    s+=`<text x="${X(10)}" y="${Y(14)}" font-size="15" font-weight="700" fill="#1e293b">`
      +`${kind==='melting'?'探究固体熔化时温度的变化规律':kind==='boiling'?'探究水沸腾时温度变化的特点':'探究影响蒸发快慢的因素'}`
      +` · 第 ${F.t} min</text>`;
    s+=`<text x="${X(10)}" y="${Y(34)}" font-size="11" fill="#64748b">课堂 1 秒代表教材 1 分钟；加热功率与比热是课堂示意取值，不是实测。</text>`;
    if(kind==='evaporation'){
      /* 三块玻璃片：水滴大小随表面积、风扇随表面空气流速、温度计随液温。 */
      const labels=['温度','表面积','表面空气流速'];
      [F.temp,F.area,F.wind].forEach((val,i)=>{
        const gx=X(30+i*180),gy=Y(90),w=150,h=120;
        s+=`<rect x="${gx}" y="${gy}" width="${w}" height="${h}" rx="8" fill="#fff" stroke="#cbd5e1"/>`;
        s+=`<rect x="${gx+14}" y="${gy+62}" width="122" height="10" rx="3" fill="#e2e8f0" stroke="#94a3b8"/>`;
        const rr=Math.max(8,Math.min(34,10+(i===1?val*8:0)+(i===0?(val-20)/6:0)));
        s+=`<ellipse cx="${gx+75}" cy="${gy+56}" rx="${rr}" ry="${rr*0.42}" fill="#7dd3fc" stroke="#0284c7"`
          +` data-evap-drop="${i}" data-evap-drop-rx="${round2(rr)}"/>`;
        s+=`<text x="${gx+10}" y="${gy+22}" font-size="11" fill="#334155">${labels[i]}</text>`;
        s+=`<text x="${gx+10}" y="${gy+40}" font-size="12" font-weight="700" fill="#0f172a">${val}</text>`;
        if(i===2){
          const spin=Math.round(val*30);
          s+=`<g transform="rotate(${spin} ${gx+120} ${gy+22})" data-evap-fan="1">`
            +`<path d="M${gx+120} ${gy+22} l-12 -8 M${gx+120} ${gy+22} l12 -8 M${gx+120} ${gy+22} l0 14" stroke="#2563eb" stroke-width="3"/></g>`;
        }
      });
      s+=`<text x="${X(20)}" y="${Y(250)}" font-size="12" fill="#b45309">`
        +`这一刻剩余液体 ${F.remaining} kg · 液温 ${F.T} ℃ · ${F.state}</text>`;
      s+=`<text x="${X(20)}" y="${Y(274)}" font-size="11" fill="#64748b">每次只改一个量；记下同样时间后剩下的液体和液温。</text>`;
    }else{
      if(kind==='melting'){
      /* 人教版 2024 八上 3.2 实验原文：「在两个分别盛有海波和石蜡的试管中各插入
       * 一支温度计，再将试管放在盛水的烧杯中」；玻璃泡完全浸在颗粒里、不碰管底壁，
       * 烧杯水位高于颗粒表面，陶土网托杯、酒精灯外焰自下而上加热。
       * 状态栏写着「玻璃泡不碰试管底和壁」，画面就得真的做到，不能把温度计画在杯外。
       * 第二支试管由同一份内核帧算，不另起物理状态；两支都在，读哪支由 material 决定。 */
      const other=F.material==='haibo'?'paraffin':'haibo';
      const G=M.thermalFrame('melting',{material:other,power:F.power,mass:F.mass,lampCut:F.lampCut},F.t,F.duration);
      const T1=F.material==='haibo'?F:G, T2=F.material==='haibo'?G:F;
      const TUBES=[{key:'haibo',name:'海波',cx:X(130),f:T1,sel:T1===F},
        {key:'paraffin',name:'石蜡',cx:X(225),f:T2,sel:T2===F}];
      const baseY=Y(350);
      s+=skinShadowEllipse(X(180),baseY+16,110);
      /* 铁架台：底座 → 立杆 → 横杆 → 两只铁夹，从下到上的安装顺序看得见 */
      s+=`<rect x="${X(20)}" y="${baseY}" width="300" height="12" rx="3" fill="url(#sk-metal-soft)" stroke="#475569" filter="url(#sk-shadow)" data-melt-stand="1"/>`;
      s+=`<rect x="${X(50)}" y="${Y(60)}" width="8" height="290" fill="url(#sk-metal-soft)" stroke="#64748b" stroke-width="0.6"/>`;
      s+=`<rect x="${X(50)}" y="${Y(148)}" width="230" height="6" rx="2" fill="url(#sk-metal-soft)" stroke="#64748b" stroke-width="0.6"/>`;
      TUBES.forEach(t=>{
        s+=`<rect x="${t.cx-24}" y="${Y(142)}" width="48" height="16" rx="4" fill="none" stroke="#8693a7" stroke-width="2.4" data-melt-clamp="${t.key}"/>`;
      });
      /* 陶土网：托住烧杯，酒精灯外焰正对网底 */
      s+=`<rect x="${X(80)}" y="${Y(310)}" width="200" height="6" rx="2" fill="url(#sk-metal-soft)" stroke="#64748b" data-melt-gauze="1"/>`;
      for(let i=0;i<12;i++)s+=`<path d="M${X(86+i*16)} ${Y(311)} l8 4" stroke="#94a3b8" stroke-width="0.8" opacity="0.8" pointer-events="none"/>`;
      /* 烧杯：圆角杯壁、水面高于颗粒表面、刻度与玻璃高光 */
      const cupL=X(85),cupR=X(275),cupT=Y(190),cupB=Y(310),waterTop=Y(210);
      s+=`<path d="M${cupL} ${cupT} L${cupL} ${cupB-8} Q${cupL} ${cupB} ${cupL+8} ${cupB}`
        +` L${cupR-8} ${cupB} Q${cupR} ${cupB} ${cupR} ${cupB-8} L${cupR} ${cupT}"`
        +` fill="url(#sk-glass)" fill-opacity="0.5" stroke="#60a5fa" stroke-width="2" data-thermal-bath="1"/>`;
      s+=`<rect x="${cupL+3}" y="${waterTop}" width="${cupR-cupL-6}" height="${cupB-waterTop-3}" fill="url(#sk-water)" opacity="0.55" data-melt-water="1" data-melt-water-top="${waterTop}"/>`;
      s+=`<path d="M${cupL+3} ${waterTop} L${cupR-3} ${waterTop}" stroke="#ffffff" stroke-width="1.4" opacity="0.85" pointer-events="none"/>`;
      s+=skinGlassShine(cupL,cupT,cupR-cupL,cupB-cupT);
      for(let k=0;k<3;k++)s+=`<path d="M${cupR-20} ${cupT+30+k*28} h14" stroke="#60a5fa" stroke-width="1" opacity="0.7" pointer-events="none"/>`;
      /* 两支试管：圆管底 + 颗粒 + 按这一帧 frac 长上来的液体 + 插进颗粒的温度计。
       * 玻璃泡在颗粒中间 y=Y(250)，离管底 Y(292) 与管壁都留距离，不碰底壁。 */
      TUBES.forEach(t=>{
        const l=t.cx-20,r=t.cx+20,top=Y(150),bot=Y(292),grainTop=Y(228);
        s+=`<g data-melt-tube="${t.key}" data-melt-selected="${t.sel?1:0}"`
          +` data-melt-tube-bottom="${bot}" data-melt-tube-left="${l}" data-melt-tube-right="${r}"`
          +` data-melt-grain-top="${grainTop}" style="cursor:pointer">`;
        /* 正在读的那一支要看得出来：蓝色粗描边＋名称变蓝加粗，不写结论。 */
        s+=`<path d="M${l} ${top} L${l} ${bot-16} Q${l} ${bot} ${t.cx} ${bot} Q${r} ${bot} ${r} ${bot-16} L${r} ${top}"`
          +` fill="url(#sk-glass)" fill-opacity="0.72" stroke="${t.sel?'#0284c7':'#94a3b8'}"`
          +` stroke-width="${t.sel?'2.6':'1.8'}" data-melt-tube-glass="${t.key}"/>`;
        /* 未熔化的颗粒：碎粒状小方块，由固定相位算，不用随机数 */
        for(let i=0;i<10;i++){
          const gx=l+5+(i%3)*11,gy=grainTop+6+Math.floor(i/3)*12;
          s+=`<rect x="${round2(gx)}" y="${round2(gy)}" width="7" height="6" rx="1.5"`
            +` fill="${t.key==='haibo'?'#cbd5e1':'#fde68a'}" stroke="#94a3b8" stroke-width="0.5" opacity="0.9"`
            +` data-melt-grain="${t.key}"/>`;
        }
        const lh=Math.round((bot-grainTop-4)*Math.max(0,Math.min(1,t.f.frac)));
        s+=`<rect x="${l+3}" y="${bot-3-lh}" width="34" height="${lh}" fill="url(#sk-warm)" opacity="0.8"`
          +` data-melt-liquid="${t.key}" data-melt-frac="${t.f.frac}"`
          +(t.sel?` data-thermal-liquid="1" data-thermal-frac="${t.f.frac}"`:'')+'/>';
        /* 温度计：玻璃管、刻度、液柱、玻璃泡；液柱高度仍按 T/130*120 与旧判据同源 */
        const tx=t.cx-4,tH=Math.max(0,Math.min(120,(t.f.T/130)*120)),bulb=Y(250);
        s+=`<rect x="${tx}" y="${Y(105)}" width="8" height="${bulb-Y(105)}" rx="4" fill="url(#sk-glass)" stroke="#475569"`
          +(t.sel?` data-thermal-thermometer="1"`:'')+'/>';
        for(let k=0;k<6;k++)s+=`<path d="M${tx+5} ${Y(125)+k*20} h3" stroke="#94a3b8" stroke-width="0.8" pointer-events="none"/>`;
        s+=`<rect x="${tx+2}" y="${bulb-tH}" width="4" height="${tH}" fill="#ef4444"`
          +(t.sel?` data-thermal-column="1" data-thermal-column-h="${round2(tH)}"`:` data-melt-column-2="${round2(tH)}"`)+'/>';
        s+=`<circle cx="${t.cx}" cy="${bulb}" r="6" fill="#ef4444" stroke="#b91c1c" stroke-width="0.8"`
          +` data-melt-bulb="${t.key}" data-melt-bulb-y="${bulb}"/>`;
        s+=`<text x="${t.cx}" y="${Y(98)}" font-size="11" font-weight="700" fill="#0f172a" text-anchor="middle"`
          +` data-melt-t="${t.key}" data-melt-temp="${t.f.T}">${t.f.T} ℃</text>`;
        s+=`<text x="${t.cx}" y="${Y(138)}" font-size="10" text-anchor="middle"`
          +` fill="${t.sel?'#0369a1':'#475569'}" font-weight="${t.sel?'700':'400'}">${t.name}${t.sel?'（读这支）':''}</text>`;
        s+=`</g>`;
      });
      /* 酒精灯：玻璃壶身、酒精、灯帽座、灯芯、外焰＋蓝色内焰；撤灯后不留假火 */
      const lampX=X(180);
      s+=`<path d="M${lampX-10} ${baseY-2} q-13 -2 -13 -12 l0 -3 q0 -5 6 -6 l28 0 q6 1 6 6 l0 3 q0 10 -13 12 Z"`
        +` fill="url(#sk-glass)" stroke="#94a3b8" stroke-width="1.3" pointer-events="none" data-skin-lamp-body="1"/>`;
      s+=`<path d="M${lampX-21} ${baseY-10} l52 0 l0 8 l-52 0 Z" fill="url(#sk-water)" opacity="0.55" pointer-events="none"/>`;
      s+=`<rect x="${lampX-9}" y="${baseY-30}" width="18" height="6" rx="2" fill="url(#sk-metal-soft)" stroke="#64748b"/>`;
      s+=`<path d="M${lampX} ${baseY-30} l0 -6" stroke="#e8dcc0" stroke-width="2.2" pointer-events="none"/>`;
      if(F.lampOn){
        s+=`<path d="M${lampX} ${baseY-4} q-16 -26 0 -44 q16 18 0 44 Z" fill="url(#sk-flame)" stroke="#ea580c"`
          +` style="cursor:ns-resize" data-thermal-flame="1" data-thermal-flame-power="${F.power}"/>`;
        s+=`<path d="M${lampX} ${baseY-9} q-6 -12 0 -22 q6 10 0 22 Z" fill="url(#sk-flame-core)" pointer-events="none"/>`;
      }
      else s+=`<text x="${lampX-24}" y="${baseY-12}" font-size="10" fill="#b45309" data-thermal-lamp-off="1">灯已撤去</text>`;
      /* 器材标注线：名字指向真实器材，不写结论、不标熔点 */
      const notes=[['铁架台',X(20),Y(374),X(54),Y(330)],['陶土网',X(20),Y(300),X(84),Y(313)],
        ['水',X(20),Y(255),X(95),Y(255)],['试管',X(20),Y(170),X(110),Y(170)],
        ['温度计',X(20),Y(120),X(126),Y(110)],['酒精灯',X(292),Y(340),X(198),Y(340)]];
      notes.forEach(([name,nx,ny,ax,ay])=>{
        s+=`<path d="M${nx+(nx<200?34:-4)} ${ny-4} L${ax} ${ay}" stroke="#94a3b8" stroke-width="0.8"`
          +` stroke-dasharray="3 3" fill="none" pointer-events="none"/>`;
        s+=`<text x="${nx}" y="${ny}" font-size="10" fill="#64748b" pointer-events="none">${name}</text>`;
      });
      /* 微观放大圈：虚线连到试管，颗粒由同一帧的 crystal / frac 决定，不印排列规律 */
      [['haibo',Y(160)],['paraffin',Y(265)]].forEach(([key,cy])=>{
        const cx=X(390),rad=46;
        s+=`<circle cx="${cx}" cy="${cy}" r="${rad}" fill="url(#sk-panel)" stroke="#94a3b8" stroke-width="1.4" data-melt-micro="${key}"/>`;
        s+=`<text x="${cx}" y="${cy+rad+14}" font-size="10" fill="#475569" text-anchor="middle">放大看${key==='haibo'?'海波':'石蜡'}里的颗粒</text>`;
        /* 没在读的那一支也别留空圈：静态颗粒只是示意，不带 data-thermal-particle，
         * 判据数的 24 颗仍是「当前读的那一支」由同一帧算出的粒子。 */
        if(key!==F.material){
          for(let r=0;r<6;r++)for(let col=0;col<4;col++){
            const i=r*4+col,jx=key==='haibo'?0:Math.sin(i*3.1)*5,jy=key==='haibo'?0:Math.cos(i*2.7)*5;
            s+=`<circle cx="${round2(cx-21+col*14+(r%2?2:0)+jx)}" cy="${round2(cy-35+r*14+jy)}" r="3.4"`
              +` fill="#cbd5e1" opacity="0.7" pointer-events="none"/>`;
          }
        }
      });
      s+=`<path d="M${X(150)} ${Y(240)} L${X(344)} ${Y(170)} M${X(245)} ${Y(240)} L${X(344)} ${Y(255)}"`
        +` stroke="#94a3b8" stroke-width="0.9" stroke-dasharray="4 4" fill="none" pointer-events="none"/>`;
      /* 当前读的那一支：状态文字按「·」拆行，位置放曲线卡下方不压器材 */
      String(F.state).split('·').map(t=>t.trim()).forEach((part,i)=>{
        s+=`<text x="${X(470)}" y="${Y(320+i*16)}" font-size="10" fill="#b45309"`
          +` data-thermal-state-text="1">${part}</text>`;
      });
      }else{
      /* 铁架台 + 酒精灯 + 石棉网 + 烧杯（水浴）+ 试管（样品）+ 温度计 */
      const standX=X(120),baseY=Y(350);
      /* 材质层：台面投影、金属色阶、玻璃壶身、火焰外焰＋蓝色内焰。
       * 火焰那个 path 的几何与 data 属性一字不动，拖火焰改功率仍命中同一处。 */
      s+=skinShadowEllipse(X(250),baseY+16,110);
      s+=`<rect x="${standX-70}" y="${baseY}" width="250" height="12" rx="3" fill="url(#sk-metal-soft)" stroke="#475569" filter="url(#sk-shadow)"/>`;
      s+=`<rect x="${standX}" y="${Y(60)}" width="8" height="${290}" fill="url(#sk-metal-soft)" stroke="#64748b" stroke-width="0.6"/>`;
      s+=`<rect x="${standX}" y="${Y(150)}" width="150" height="6" fill="url(#sk-metal-soft)"/>`;
      s+=`<path d="M${X(235)} ${baseY-2} q-13 -2 -13 -12 l0 -3 q0 -5 6 -6 l28 0 q6 1 6 6 l0 3 q0 10 -13 12 Z"`
        +` fill="url(#sk-glass)" stroke="#94a3b8" stroke-width="1.3" pointer-events="none" data-skin-lamp-body="1"/>`;
      s+=`<path d="M${X(224)} ${baseY-10} l52 0 l0 8 l-52 0 Z" fill="url(#sk-water)" opacity="0.55" pointer-events="none"/>`;
      /* 酒精灯火焰：撤灯后这一帧灯真的灭了，不画一团「看起来还在烧」的假火 */
      if(F.lampOn){
        s+=`<path d="M${X(250)} ${baseY-4} q-16 -26 0 -44 q16 18 0 44 Z" fill="url(#sk-flame)" stroke="#ea580c"`
          +` style="cursor:ns-resize" data-thermal-flame="1" data-thermal-flame-power="${F.power}"/>`;
        s+=`<path d="M${X(250)} ${baseY-9} q-6 -12 0 -22 q6 10 0 22 Z" fill="url(#sk-flame-core)" pointer-events="none"/>`;
      }
      else s+=`<text x="${X(226)}" y="${baseY-12}" font-size="10" fill="#b45309" data-thermal-lamp-off="1">灯已撤去</text>`;
      s+=`<rect x="${X(226)}" y="${baseY-2}" width="48" height="8" rx="2" fill="url(#sk-metal-soft)" stroke="#475569"/>`;
      s+=`<rect x="${X(190)}" y="${Y(190)}" width="170" height="130" rx="6" fill="#dbeafe" stroke="#60a5fa" data-thermal-bath="1"/>`;
      /* 沸腾页的液面由「这一帧还剩多少水」决定，不是一条画死的水位线；
       * 汽化掉的水不回来，撤火后焓回落液面只停住。 */
      const fullH=84,fracWater=kind==='boiling'&&F.mass
        ?Math.max(0,Math.min(1,F.remaining/F.mass)):1;
      const waterH=Math.max(6,Math.round(fullH*fracWater)),waterTop=Y(232)+(fullH-waterH);
      s+=`<rect x="${X(194)}" y="${waterTop}" width="162" height="${waterH}" fill="url(#sk-water)" opacity=".75"`
        +` data-thermal-water="1" data-thermal-water-h="${waterH}"/>`;
      s+=`<path d="M${X(194)} ${waterTop} L${X(356)} ${waterTop}" stroke="#ffffff" stroke-width="1.4" opacity="0.8" pointer-events="none"/>`;
      s+=skinGlassShine(X(190),Y(190),170,130);
      for(let k=0;k<3;k++)s+=`<path d="M${X(344)} ${Y(212)+k*28} h14" stroke="#60a5fa" stroke-width="1" opacity="0.7" pointer-events="none"/>`;
      /* 样品试管与固液比例：frac 从内核来，不写死动画 */
      s+=`<rect x="${X(250)}" y="${Y(206)}" width="50" height="96" rx="10" fill="url(#sk-glass)" stroke="#94a3b8"/>`;
      const h=Math.round(88*F.frac);
      s+=`<rect x="${X(253)}" y="${Y(299)-h}" width="44" height="${h}" fill="#f59e0b" opacity=".85"`
        +` data-thermal-liquid="1" data-thermal-frac="${F.frac}"/>`;
      /* 温度计：液柱高度按这一帧的 T 线性映射 */
      const tH=Math.max(0,Math.min(120,(F.T/130)*120));
      s+=`<rect x="${X(380)}" y="${Y(150)}" width="18" height="140" rx="9" fill="url(#sk-glass)" stroke="#475569" data-thermal-thermometer="1"/>`;
      s+=`<path d="M${X(383)} ${Y(162)} L${X(383)} ${Y(276)}" stroke="#ffffff" stroke-width="2" opacity="0.65" pointer-events="none"/>`;
      s+=`<rect x="${X(385)}" y="${Y(286)-tH}" width="8" height="${tH}" fill="#ef4444"`
        +` data-thermal-column="1" data-thermal-column-h="${round2(tH)}"/>`;
      s+=`<circle cx="${X(389)}" cy="${Y(296)}" r="9" fill="#ef4444"/>`;
      s+=`<text x="${X(406)}" y="${Y(200)}" font-size="13" font-weight="700" fill="#0f172a">${F.T} ℃</text>`;
      /* 状态按「·」拆行：整句「沸腾中 · 还在吸热」一行会顶到右侧曲线卡，
       * 被卡边裁成「沸腾中 · 还在」。每行只放一个短词，几何上就裁不到。 */
      String(F.state).split('·').map(t=>t.trim()).forEach((part,i)=>{
        s+=`<text x="${X(406)}" y="${Y(216+i*16)}" font-size="10" fill="#b45309"`
          +` data-thermal-state-text="1">${part}</text>`;
      });
      /* 气泡：沸腾前上升变小（上小下大），沸腾时上升变大（上大下小） */
      if(kind==='boiling'){
        /* i=0 是最下面一颗：沸腾前下大上小（上升变小，上层水凉、气遇冷液化），
         * 沸腾时下小上大（上升变大，到水面破裂）。方向别画反。 */
        const up=F.bubbleGrow?[5,8,11]:[11,8,5];
        up.forEach((r,i)=>{
          /* 气泡待在水里：液面降下去时三颗一起跟着降，不浮到水面以上的空气里。 */
          const cy=waterTop+waterH-(i+1)*waterH/4;
          s+=`<circle cx="${X(300+(i-1)*14)}" cy="${cy.toFixed(1)}" r="${r}" fill="none" stroke="#0284c7"`
            +` data-thermal-bubble="${i}" data-thermal-bubble-r="${r}"/>`;
        });
        /* 提示放曲线卡下方的空白，别压在酒精灯火焰与石棉网上。
         * 只给观察任务，不写「沸腾时气泡上升变大」这类结论。 */
        s+=`<text x="${X(470)}" y="${Y(326)}" font-size="11" fill="#0369a1"`
          +` data-thermal-bubble-hint="1">`
          +`水里气泡往上走；自己看每一颗的大小怎么变。</text>`;
      }
      }
      /* 温度—时间曲线：由同一份积分算出的 curve 描线，不画理论直线 */
      const cx=X(470),cy=Y(70),cw=380,ch=230;
      s+=`<rect x="${cx}" y="${cy}" width="${cw}" height="${ch}" rx="8" fill="#fff" stroke="#cbd5e1"/>`;
      s+=`<text x="${cx+12}" y="${cy+20}" font-size="11" font-weight="700" fill="#334155">温度 T — 时间 t（本组加热过程）</text>`;
      const px=t=>cx+30+t/12*(cw-52),py=T=>cy+ch-26-(T-20)/110*(ch-52);
      s+=`<path d="M${px(0)} ${py(20)} H${px(12)} M${px(0)} ${py(20)} V${cy+14}" stroke="#94a3b8" stroke-width="1"/>`;
      const pts=(F.curve||[]).map(q=>`${round2(px(q.t))},${round2(py(q.T))}`).join(' ');
      s+=`<polyline points="${pts}" fill="none" stroke="#2563eb" stroke-width="2.5" data-thermal-curve="1"/>`;
      /* 曲线上每一分钟留一个透明命中点：点它＝把演示停回那一分钟读历史。
       * 位置来自同一帧的 curve，宿主只改时间，不在这里算物理、不写结论。 */
      (F.curve||[]).forEach(q=>{
        s+=`<circle cx="${round2(px(q.t))}" cy="${round2(py(q.T))}" r="7"`
          +` fill="#fff" fill-opacity="0" pointer-events="all" style="cursor:pointer"`
          +` data-thermal-curve-pick="${q.t}"/>`;
      });
      /* 水浴自己的温度也由同一帧的积分给出，画成虚线只作对照，不替学生标熔点。 */
      if(kind==='melting'&&F.bathCurve){
        const bp=F.bathCurve.map(q=>`${round2(px(q.t))},${round2(py(q.bath))}`).join(' ');
        s+=`<polyline points="${bp}" fill="none" stroke="#0ea5e9" stroke-width="1.6"`
          +` stroke-dasharray="5 4" data-thermal-bath-curve="1"/>`;
        s+=`<text x="${cx+12}" y="${cy+36}" font-size="10" fill="#0369a1">蓝实线：样品　浅蓝虚线：水浴（课堂示意，不是实测）</text>`;
      }
      s+=`<circle cx="${round2(px(F.t))}" cy="${round2(py(F.T))}" r="5" fill="#ef4444" data-thermal-curvepoint="1"/> `;
      /* 熔化微观图：晶体规则点阵、非晶体乱点阵；已熔化的那部分粒子按这一帧的
       * 温度抖开，振幅 (T+30)/140 是对标作品的教学示意，位置由固定相位算出，
       * 不用随机数，保证暂停／回看／自由搭建看到的是同一帧。 */
      if(kind==='melting'){
        /* 24 颗微观粒子搬进「放大看这一支里的颗粒」圆圈：画面上不再散在烧杯里
         * 冒充水里的东西。晶体规则点阵、非晶体乱点阵，已熔化的那部分按这一帧的
         * 温度抖开；位置由固定相位算，不用随机数，暂停／回看／自由搭建同一帧。 */
        const amp=Math.max(0.4,Math.min(3.6,(F.T+30)/140*3)),rows=6,cols=4;
        const mcx=X(390),mcy=F.material==='haibo'?Y(160):Y(265);
        for(let r=0;r<rows;r++)for(let col=0;col<cols;col++){
          const i=r*cols+col,free=(i/(rows*cols))<F.frac,loose=free||!F.crystal;
          const bx=mcx-21+col*14+(r%2?2:0)+(F.crystal?0:Math.sin(i*3.1)*5);
          const by=mcy-35+r*14+(F.crystal?0:Math.cos(i*2.7)*5);
          const dx=loose?Math.sin(F.T*0.7+i*2.3)*amp:0;
          const dy=loose?Math.cos(F.T*0.9+i*1.7)*amp:0;
          s+=`<circle cx="${round2(bx+dx)}" cy="${round2(by+dy)}" r="3.4"`
            +` fill="${free?'url(#sk-dot-gold)':'url(#sk-dot-blue)'}" data-thermal-particle="${i}"`
            +` data-thermal-particle-free="${free?1:0}"`
            +` data-thermal-particle-amp="${round2(amp)}"/>`;
        }
      }
      const plateauPts=(F.curve||[]).filter(q=>q.plateau);
      /* 点数只留在 data-* 给判据量，画面上不数给学生看 —— 数出「有几个点温度没变」
       * 等于把「哪一段是水平段」这条观察结论递到眼前。 */
      s+=`<text x="${cx+12}" y="${cy+ch-8}" font-size="10" fill="#94a3b8" data-thermal-plateau-count="${plateauPts.length}">`
        +`这条线由本组每一分钟记下的温度连成；图只画读数，不替你写规律。</text>`;
      s+=`<text x="${X(20)}" y="${Y(390)}" font-size="11" fill="#64748b">`
        +`${kind==='melting'?'水浴加热，玻璃泡完全浸在颗粒里、不碰试管底和壁，烧杯水位高于颗粒表面；':'水浴加热，玻璃泡不碰试管底和壁；'}每隔 1 min 读一次并记下状态。</text>`;
      s+=`<text x="${X(20)}" y="${Y(410)}" font-size="11" fill="#0369a1">`
        +`${kind==='melting'?'点试管换读另一支；':''}点温度曲线上任意一点可回到那一刻；上下拖火焰改加热功率，空格键播放／暂停。</text>`;
    }
    s+=`</g>`;
    return s;
  },
  icon:'<rect x="-18" y="-14" width="36" height="28" rx="3" fill="#dbeafe" stroke="#60a5fa"/><rect x="-4" y="-26" width="8" height="16" fill="#fff" stroke="#475569"/><rect x="-1" y="-24" width="2" height="10" fill="#ef4444"/><path d="M-14 18 q14 -12 28 0" stroke="#fb923c" stroke-width="3"/>'
});


/* ---- 八上 3.3 教材「想想做做」三演示：一件登记过的复合元件，三套画法 ----
 * 画面、读数卡、记录表、判据全读 M.phaseDemoFrame() 的同一帧；
 * 这里只把这一帧翻译成器材与现象，不在这里算物理、不写教材结论。 */
/* 九全 13.1《比较不同物质吸热的情况》：两杯并排、同一帧双温度曲线、
 * 两支温度计可拖（拖动接线在宿主交互层）。液面按质量与密度差异示意，
 * 写明「不能读体积」，不把示意高度当测量值。 */
registerElement('heatRig',{
  name:'比较不同物质吸热的情况装置',solveKind:'specificHeat',
  props:{scene:{unit:'—',label:'对照方式',options:['heat','rise','mass']},
    power:{unit:'W',label:'吸收功率',min:20,max:80,step:5}},
  def:{scene:'heat',power:50,waterMass:0.2,sandMass:0.2},
  desc:'等质量的水与干沙、相同吸收功率；三种对照方式一条内核算两杯',
  hit:{w:880,h:440,dx:-30,dy:-30},hitFirst:true,
  paint(c,view){
    const F=(view&&view.frame)||M.specificHeatFrame(c,0,M.INNER_VIEW.heat.duration);
    const N=(v,d)=>Number.isFinite(Number(v))?Number(v):d;
    const x=N(c.x,40),y=N(c.y,80),X=d=>x+d,Y=d=>y+d;
    let s=`<g data-heat-rig="1" data-heat-t="${F.u}" data-heat-scene="${F.scene}"`
      +` data-heat-q="${F.Q}" data-heat-water-t="${F.waterT}" data-heat-sand-t="${F.sandT}"`
      +` data-heat-curve="${F.curve.length}" data-heat-probe="${c.probe||0}">`;
    s+=`<text x="${X(10)}" y="${Y(14)}" font-size="15" font-weight="700" fill="#1e293b">`
      +`水和干沙 · ${F.sceneName} · 第 ${F.u} 课堂秒</text>`;
    s+=`<text x="${X(10)}" y="${Y(34)}" font-size="11" fill="#64748b">`
      +`人教版九全 13.1；课堂 1 秒＝实验 10 秒，功率是物质实际吸收功率。液面高度是示意，不能读体积。</text>`;
    const cups=[{cx:X(110),name:'水',T:F.waterT,Q:F.cups[0].Q,m:F.waterMass,i:0,
      fill:'#93c5fd',bub:'#2563eb'},
      {cx:X(330),name:'干沙',T:F.sandT,Q:F.cups[1].Q,m:F.sandMass,i:1,
      fill:'#fcd34d',bub:'#b45309'}];
    cups.forEach(cu=>{
      const top=Y(150),h=120,w=140;
      s+=`<rect x="${cu.cx}" y="${top}" width="${w}" height="${h}" rx="6" fill="url(#sk-glass)" stroke="#94a3b8" stroke-width="2" filter="url(#sk-shadow)" data-heat-cup="${cu.i}"/>`;
      const lvl=top+Math.round(28+70*(1-cu.m/0.6));
      s+=`<rect x="${cu.cx+3}" y="${lvl}" width="${w-6}" height="${top+h-lvl-3}" fill="${cu.fill}" opacity=".8"/>`;
      s+=`<path d="M${cu.cx+3} ${lvl} L${cu.cx+w-3} ${lvl}" stroke="#ffffff" stroke-width="1.3" opacity="0.8" pointer-events="none"/>`;
      s+=skinGlassShine(cu.cx,top,w,h);
      for(let k=0;k<3;k++)s+=`<path d="M${cu.cx+w-20} ${top+24+k*28} h14" stroke="#64748b" stroke-width="1" opacity="0.55" pointer-events="none"/>`;
      s+=`<text x="${cu.cx+10}" y="${top-12}" font-size="13" font-weight="700" fill="#0f172a">${cu.name} ${cu.m} kg</text>`;
      /* 酒精炉只示意供热，火焰高低不冒充燃烧效率 */
      s+=`<path d="M${cu.cx+70} ${top+h+34} q-10 -18 0 -30 q10 12 0 30 Z" fill="url(#sk-flame)" data-heat-flame="${cu.i}"/>`;
      s+=`<path d="M${cu.cx+70} ${top+h+30} q-4 -8 0 -15 q4 7 0 15 Z" fill="url(#sk-flame-core)" pointer-events="none"/>`;
      s+=`<rect x="${cu.cx+52}" y="${top+h+34}" width="36" height="7" rx="2" fill="#cbd5e1" stroke="#475569"/>`;
      /* 温度计液柱按这一帧温度线性映射，玻璃泡埋进物质不碰底壁 */
      const tx=cu.cx+112,tH=Math.max(6,Math.min(96,(cu.T-20)/60*96));
      s+=`<rect x="${tx}" y="${top-30}" width="12" height="130" rx="6" fill="url(#sk-glass)" stroke="#475569" data-heat-thermometer="${cu.i}"/>`;
      s+=`<path d="M${tx+2} ${top-20} L${tx+2} ${top+86}" stroke="#ffffff" stroke-width="1.6" opacity="0.6" pointer-events="none"/>`;
      s+=`<rect x="${tx+4}" y="${top+96-tH}" width="4" height="${tH}" fill="#ef4444" data-heat-column="${cu.i}" data-heat-column-h="${round2(tH)}"/>`;
      s+=`<text x="${cu.cx+10}" y="${top+22}" font-size="14" font-weight="700" fill="#0f172a">${cu.T} ℃</text>`;
      s+=`<text x="${cu.cx+10}" y="${top+40}" font-size="11" fill="#475569">吸热 ${cu.Q} J</text>`;
    });
    /* 可拖的探测温度计：两支固定温度计是教材器材，这一支是读数探针，
     * 拖到哪只杯子就报哪只杯子这一帧的温度。读数来自同一个 F，不另算一套。 */
    const probe=Math.max(0,Math.min(1,Number(c.probe||0))),
      pcx=X(110+probe*220),pt=F.cups[probe].T,
      ph=Math.max(6,Math.min(52,(pt-20)/60*52));
    s+=`<g data-heat-probe-thermometer="1" style="cursor:grab">`
      +`<rect x="${pcx+40}" y="${Y(86)}" width="14" height="86" rx="7" fill="url(#sk-glass)" stroke="#0f172a" stroke-width="2"/>`
      +`<rect x="${pcx+45}" y="${Y(164)-ph}" width="4" height="${ph}" fill="#ef4444" data-heat-probe-column="${round2(ph)}"/>`
      +`<circle cx="${pcx+47}" cy="${Y(168)}" r="7" fill="#ef4444"/>`
      +`<text x="${pcx+60}" y="${Y(104)}" font-size="12" font-weight="700" fill="#0f172a"`
      +` data-heat-probe-t="${pt}">探测 ${pt} ℃</text>`
      +`<text x="${pcx+60}" y="${Y(122)}" font-size="10" fill="#64748b">把探针拖到另一只杯子里</text></g>`;
    /* 双温度—时间曲线由同一帧 25 点画出，不是 CSS 假动画、不画理论直线 */
    const gx=X(510),gy=Y(150),gw=320,gh=170;
    s+=`<rect x="${gx}" y="${gy}" width="${gw}" height="${gh}" rx="8" fill="#f8fafc" stroke="#cbd5e1"/>`;
    s+=`<text x="${gx+12}" y="${gy+20}" font-size="12" fill="#334155">这一组的温度变化（课堂示意）</text>`;
    s+=`<line x1="${gx+36}" y1="${gy+gh-24}" x2="${gx+gw-12}" y2="${gy+gh-24}" stroke="#64748b"/>`;
    s+=`<line x1="${gx+36}" y1="${gy+32}" x2="${gx+36}" y2="${gy+gh-24}" stroke="#64748b"/>`;
    const curve=F.curve||[],Xc=t=>gx+36+t/Math.max(1,F.duration)*(gw-52),
      Yc=T=>gy+gh-24-(T-20)/70*(gh-60);
    ['waterT','sandT'].forEach((key,i)=>{
      const col=i?'#b45309':'#2563eb';
      const pts=curve.map(f=>`${Xc(f.t).toFixed(1)},${Yc(f[key]).toFixed(1)}`).join(' ');
      s+=`<polyline points="${pts}" fill="none" stroke="${col}" stroke-width="2" data-heat-line="${i}" data-heat-line-points="${curve.length}"/>`;
    });
    s+=`<text x="${gx+12}" y="${gy+gh-8}" font-size="10" fill="#64748b">蓝：水　棕：干沙　横轴：时间</text>`;
    s+=`<text x="${X(20)}" y="${Y(352)}" font-size="11" fill="#b45309">`
      +`${F.scene==='rise'?'各杯升到 10 ℃ 就分别断热':F.scene==='mass'?'只把水的质量改大，别只凭温升差比物质':'两杯质量、初温、吸收功率都一样'}；`
      +`拖温度计到另一只杯子里探测，读数怎么变自己写。</text>`;
    s+=`<text x="${X(20)}" y="${Y(374)}" font-size="11" fill="#64748b">${F.note}；干沙 840 J/(kg·℃) 是教学选值，不是实测。</text>`;
    return s+'</g>';
  },
  /* 元件库图标与画法同源：两只烧杯 + 两支温度计，不另画一套「像教材」的示意。 */
  icon:'<rect x="-22" y="-10" width="18" height="24" rx="2" fill="#dbeafe" stroke="#2563eb"/><rect x="4" y="-10" width="18" height="24" rx="2" fill="#fef3c7" stroke="#b45309"/><rect x="-15" y="-22" width="3" height="14" fill="#fff" stroke="#475569"/><rect x="11" y="-22" width="3" height="14" fill="#fff" stroke="#475569"/><rect x="-14.4" y="-18" width="2" height="8" fill="#ef4444"/><rect x="11.6" y="-16" width="2" height="6" fill="#ef4444"/>'
});
/* 九全 13.1《分子热运动与扩散》：两组同体积同粒子数、相同随机初态的恒温对照，
 * 粒子位置由内核固定种子重放到这一帧，暂停/回看/自由搭建读同一份。 */
registerElement('motionBox',{
  name:'分子热运动与扩散对照装置',solveKind:'thermalMotion',
  props:{scene:{unit:'—',label:'观察方式',options:['partition','diffusion','mixed']},
    tempA:{unit:'℃',label:'A 组温度',min:0,max:100,step:10},
    tempB:{unit:'℃',label:'B 组温度',min:0,max:100,step:10}},
  def:{scene:'diffusion',tempA:0,tempB:100,trace:'true'},
  desc:'两组气体粒子、隔板、点选粒子追踪；温度只改速率不改运动方向',
  hit:{w:880,h:440,dx:-30,dy:-30},hitFirst:true,
  paint(c,view){
    const F=(view&&view.frame)||M.thermalMotionFrame(c,0,M.INNER_VIEW.motion.duration);
    const N=(v,d)=>Number.isFinite(Number(v))?Number(v):d;
    const x=N(c.x,40),y=N(c.y,80),X=d=>x+d,Y=d=>y+d;
    let s=`<g data-motion-box="1" data-motion-t="${F.u}" data-motion-scene="${F.scene}"`
      +` data-motion-open="${F.open?1:0}" data-motion-count-a="${F.countA}"`
      +` data-motion-count-b="${F.countB}" data-motion-ratio="${F.speedRatio}"`
      +` data-motion-curve="${F.curve.length}" data-motion-particle="${(F.particles[0]||[]).length}">`;
    s+=`<text x="${X(10)}" y="${Y(14)}" font-size="15" font-weight="700" fill="#1e293b">`
      +`两组粒子 · ${F.sceneName} · 演示时间 ${F.u}</text>`;
    s+=`<text x="${X(10)}" y="${Y(34)}" font-size="11" fill="#64748b">`
      +`人教版九全 13.1；二维随机飞行示意，非真实尺度与时间。两组同体积同粒子数、相同随机初态。</text>`;
    const sc=1.0,bw=F.boxW*sc,bh=F.boxH*sc,gap=40;
    [0,1].forEach(g=>{
      const bx=X(20+g*(bw+gap)),by=Y(70);
      s+=`<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="8" fill="url(#sk-panel)" stroke="#475569" stroke-width="2" filter="url(#sk-shadow)" data-motion-frame="${g}"/>`;
      s+=skinGlassShine(bx,by,bw,bh);
      s+=`<line x1="${bx+bw/2}" y1="${by}" x2="${bx+bw/2}" y2="${by+bh}" stroke="#94a3b8" stroke-dasharray="5 4" data-motion-mid="${g}"/>`;
      if(!F.open)s+=`<rect x="${bx+bw/2-3}" y="${by}" width="6" height="${bh}" fill="#64748b" data-motion-gate="${g}"/>`;
      const ps=F.particles[g]||[];
      ps.forEach((z,i)=>{
        s+=`<circle cx="${(bx+z.x*sc).toFixed(1)}" cy="${(by+z.y*sc).toFixed(1)}" r="3.2"`
          +` fill="${z.kind?'url(#sk-dot-blue)':'url(#sk-dot-gold)'}" opacity=".95" style="cursor:pointer"`
          +` data-motion-dot="${g}" data-motion-dot-i="${i}" data-motion-dot-kind="${z.kind}"/>`;
      });
      /* 白圈标出这一组被点选的粒子：下标来自同一帧的 traceIdx，不是固定装饰 */
      const tp=ps[F.traceIdx];
      if(F.trace&&tp)s+=`<circle cx="${(bx+tp.x*sc).toFixed(1)}" cy="${(by+tp.y*sc).toFixed(1)}" r="8"`
        +` fill="none" stroke="#0f172a" stroke-width="1.6" data-motion-trace="${g}"`
        +` data-motion-trace-i="${F.traceIdx}"/>`;
      s+=`<text x="${bx+8}" y="${by-10}" font-size="12" font-weight="700" fill="#0f172a">`
        +`${g?'B':'A'} 组 ${F.temps[g]} ℃ · 右半区金色 ${g?F.countB:F.countA}/${F.goldTotal}</text>`;
    });
    s+=`<text x="${X(20)}" y="${Y(300)}" font-size="12" fill="#b45309">`
      +`${F.open?'隔板已移除，粒子能穿过原来的中线；没有谁指挥它们一起往右走':'隔板挡住混合，挡不住运动；粒子始终留在各自区域'}。</text>`;
    s+=`<text x="${X(20)}" y="${Y(322)}" font-size="11" fill="#64748b">`
      +`代表速率比 B/A＝${F.speedRatio} 倍〔拓展·理想化，同种理想气体 v∝√T〕；初中只要求「温度越高，运动越剧烈」。</text>`;
    s+=`<text x="${X(20)}" y="${Y(344)}" font-size="11" fill="#64748b">${F.note}；混合均匀后粒子仍在运动，不要求每帧两侧数量相等。</text>`;
    /* 两组右侧金色比例曲线，同一帧 25 点 */
    const gx=X(700),gy=Y(70),gw=150,gh=150;
    s+=`<rect x="${gx}" y="${gy}" width="${gw}" height="${gh}" rx="8" fill="#f8fafc" stroke="#cbd5e1"/>`;
    s+=`<text x="${gx+10}" y="${gy+18}" font-size="11" fill="#334155">右半区金色比例</text>`;
    const Xc=t=>gx+20+t/Math.max(1,F.duration)*(gw-30),Yc=v=>gy+gh-18-v*(gh-40);
    ['fracA','fracB'].forEach((k,i)=>{
      const pts=F.curve.map(f=>`${Xc(f.t).toFixed(1)},${Yc(f[k]).toFixed(1)}`).join(' ');
      s+=`<polyline points="${pts}" fill="none" stroke="${i?'#b45309':'#2563eb'}" stroke-width="1.8" data-motion-line="${i}"/>`;
    });
    s+=`<line x1="${gx+16}" y1="${Yc(0.5)}" x2="${gx+gw-8}" y2="${Yc(0.5)}" stroke="#94a3b8" stroke-dasharray="4 3"/>`;
    s+=`<text x="${gx+10}" y="${gy+gh-4}" font-size="10" fill="#64748b">虚线＝一半，横轴＝演示时间</text>`;
    return s+'</g>';
  },
  /* 元件库图标与画法同源：一只隔板 + 两侧粒子，不另画一套「像教材」的示意。 */
  icon:'<rect x="-22" y="-14" width="44" height="28" rx="3" fill="#f8fafc" stroke="#64748b"/><rect x="-2" y="-14" width="4" height="28" fill="#94a3b8"/><circle cx="-13" cy="-6" r="2.4" fill="#2563eb"/><circle cx="-7" cy="6" r="2.4" fill="#2563eb"/><circle cx="10" cy="-5" r="2.4" fill="#f59e0b"/><circle cx="17" cy="7" r="2.4" fill="#f59e0b"/>'
});
registerElement('phaseRig',{
  name:'汽化与液化演示装置',solveKind:'cupDrops',
  props:{kind:{unit:'—',label:'演示',options:['cupDrops','paperPot','alcoholCool']},
    water:{unit:'—',label:'杯里水／纸锅里的水',options:['cold','warm','hot','true','false']},
    plate:{unit:'—',label:'玻璃片',options:['cold','normal','hot']},
    flameHigh:{unit:'—',label:'火苗是否烧到水面以上',options:['false','true']},
    alcohol:{unit:'—',label:'玻璃泡上涂不涂酒精',options:['true','false']},
    fan:{unit:'—',label:'扇不扇',options:['off','on']},
    spread:{unit:'—',label:'酒精涂法',options:['drop','wipe']},
    power:{unit:'W',label:'火力（课堂示意）',min:10,max:80,step:5}},
  def:{kind:'cupDrops',water:'hot',plate:'cold',flameHigh:'false',
    alcohol:'true',fan:'on',spread:'wipe',power:60,mass:0.1},
  desc:'教材三条想想做做：冷热玻璃片看片下水珠、纸锅烧水、酒精涂温度计玻璃泡',
  hit:{w:880,h:440,dx:-30,dy:-30},
  paint(c,view){
    const kind=c.kind||'cupDrops';
    const F=(view&&view.frame)||M.phaseDemoFrame(kind,c,0,M.PHASE_VIEW.duration);
    const N=(v,d)=>Number.isFinite(Number(v))?Number(v):d;
    const x=N(c.x,40),y=N(c.y,80),X=d=>x+d,Y=d=>y+d;
    /* 画布标题只写装置，不写教材要学生自己发现的结论（先猜后揭）。
     * 实验名、目录名、讲稿里可以点名教材条目，首屏画布不提前给答案。 */
    const title={cupDrops:'两个玻璃杯 · 杯口盖玻璃片',paperPot:'厚纸小纸锅 · 装水加热',
      alcoholCool:'温度计玻璃泡上涂酒精'}[kind]||'汽化和液化演示';
    let s=`<g data-phase-rig="1" data-phase-kind="${kind}" data-phase-t="${F.u}"`
      +` data-phase-state="${F.state}" data-phase-curve="${(F.curve||[]).length}">`;
    s+=`<text x="${X(10)}" y="${Y(14)}" font-size="15" font-weight="700" fill="#1e293b">${title} · 第 ${F.u} s</text>`;
    s+=`<text x="${X(10)}" y="${Y(34)}" font-size="11" fill="#64748b">人教版八上 3.3 想想做做；档位与曲线是课堂示意量，不是实测值。</text>`;
    s+=`<line x1="${X(0)}" y1="${Y(360)}" x2="${X(860)}" y2="${Y(360)}" stroke="#94a3b8" stroke-width="3" data-phase-table="1"/>`;
    if(kind==='cupDrops'){
      /* 教材装置：两个同样的玻璃杯、同样多同温的水，杯口分别盖冷／热玻璃片，
       * 看玻璃片「下表面」出现多少小水珠。水蒸气看不见，只画向上的细虚线箭头，
       * 不画一团白雾冒充水蒸气（教材易错点：白气不是水蒸气）。 */
      const cupX=X(230),cupY=Y(150),cupW=240,cupH=210;
      s+=`<rect x="${cupX}" y="${cupY}" width="${cupW}" height="${cupH}" rx="6" fill="#f8fafc" stroke="#64748b" stroke-width="2" data-phase-cup="1"/>`;
      s+=`<rect x="${cupX+4}" y="${Y(220)}" width="${cupW-8}" height="${cupH-74}" fill="#93c5fd" opacity=".8" data-phase-water="1"/>`;
      s+=`<line x1="${cupX+4}" y1="${Y(220)}" x2="${cupX+cupW-4}" y2="${Y(220)}" stroke="#2563eb" stroke-width="2"/>`;
      s+=`<text x="${cupX+12}" y="${Y(280)}" font-size="12" fill="#1e3a8a">${F.waterName} ${F.waterT} ℃</text>`;
      s+=`<text x="${cupX+12}" y="${Y(302)}" font-size="11" fill="#475569">两个杯子的水同样多、温度相同</text>`;
      const pColor=F.plate==='cold'?'#bae6fd':F.plate==='hot'?'#fed7aa':'#e2e8f0';
      s+=`<rect x="${cupX-16}" y="${Y(112)}" width="${cupW+32}" height="18" rx="2" fill="${pColor}" stroke="#475569" stroke-width="2" data-phase-plate="1" data-phase-plate-t="${F.plateT}"/>`;
      s+=`<text x="${cupX+cupW/2}" y="${Y(102)}" font-size="12" fill="#334155" text-anchor="middle">杯口盖${F.plateName} ${F.plateT} ℃</text>`;
      /* 水蒸气是看不见的：只给细虚线箭头与说明，不画白雾 */
      if(F.vapor){
        const step=Math.min(5,Math.max(1,Math.round(F.drops/3)+1));
        for(let i=0;i<step;i++){
          const ax=cupX+40+i*38;
          s+=`<path d="M${ax} ${Y(212)} L${ax} ${Y(150)}" stroke="#94a3b8" stroke-width="1.4" stroke-dasharray="4 4" fill="none" data-phase-vapor="1"/>`;
          s+=`<path d="M${ax-3} ${Y(156)} L${ax} ${Y(148)} L${ax+3} ${Y(156)}" fill="none" stroke="#94a3b8" stroke-width="1.4"/>`;
        }
      }
      s+=`<text x="${X(510)}" y="${Y(190)}" font-size="12" fill="#64748b">向上的细虚线：${M.PHASE_VIEW.cup.vaporNote}</text>`;
      s+=`<text x="${X(510)}" y="${Y(212)}" font-size="12" fill="#b45309">看得见的是片下的小水珠，不是「白气」＝水蒸气</text>`;
      /* 水珠只画在玻璃片下表面，颗数由这一帧给 */
      for(let i=0;i<F.drops;i++){
        const dx=cupX+18+(i%6)*40,dy=Y(136)+Math.floor(i/6)*7;
        s+=`<circle cx="${dx}" cy="${dy}" r="${F.dropR}" fill="#38bdf8" stroke="#0284c7" data-phase-drop="1"/>`;
      }
      s+=`<text x="${X(510)}" y="${Y(260)}" font-size="13" font-weight="700" fill="#0f172a" data-phase-drop-count="${F.drops}">玻璃片下表面：${F.drops} 颗小水珠</text>`;
      s+=`<text x="${X(510)}" y="${Y(282)}" font-size="11" fill="#64748b">水温 − 片温 = ${F.dT} ℃（本组唯一改的条件）</text>`;
      s+=`<text x="${X(20)}" y="${Y(392)}" font-size="12" fill="#b45309" data-phase-note="1">${F.state}；换一块冷热不同的玻璃片再做一组，别的条件都不许动。</text>`;
    }else if(kind==='paperPot'){
      /* 教材装置：光滑厚纸折成小纸锅、装些水、放火上加热；
       * 「注意不要让火苗烧到水面以上的纸」这条注意事项做成可见的火苗位置。 */
      const l=X(250),r=X(470),top=Y(150),bot=Y(320),waterY=Y(220);
      s+=`<path d="M${l} ${top} L${r} ${top} L${r-30} ${bot} L${l+30} ${bot} Z" fill="#fef3c7" stroke="#92400e" stroke-width="2.5" data-phase-pot="1"/>`;
      if(F.water){
        s+=`<path d="M${l+12} ${waterY} L${r-12} ${waterY} L${r-34} ${bot-3} L${l+34} ${bot-3} Z" fill="#93c5fd" opacity=".85" data-phase-pot-water="1"/>`;
        s+=`<line x1="${l+12}" y1="${waterY}" x2="${r-12}" y2="${waterY}" stroke="#2563eb" stroke-width="2"/>`;
      }
      /* 水面以上那一圈纸：火苗烧到这里就到着火点 */
      s+=`<rect x="${l}" y="${top}" width="${r-l}" height="${waterY-top}" fill="none" stroke="${F.flameHigh?'#dc2626':'#94a3b8'}" stroke-width="2" stroke-dasharray="5 4" data-phase-above="1"/>`;
      s+=`<text x="${X(500)}" y="${Y(160)}" font-size="12" fill="${F.flameHigh?'#b91c1c':'#64748b'}">${F.flameHigh?'火苗烧到水面以上的纸（教材提醒要避免）':'火苗只烧到水面以下贴着水的纸'}</text>`;
      /* 温度计插在水里；读数由这一帧给 */
      s+=`<rect x="${X(360)}" y="${Y(100)}" width="10" height="130" rx="4" fill="#fff" stroke="#475569"/>`;
      const colH=Math.max(6,Math.min(110,(F.Tw-20)/100*110));
      s+=`<rect x="${X(362)}" y="${Y(224-colH)}" width="6" height="${colH}" fill="#ef4444" data-phase-thermo="1"/>`;
      s+=`<text x="${X(378)}" y="${Y(120)}" font-size="12" fill="#334155">水温 ${F.Tw} ℃</text>`;
      /* 酒精灯火焰：位置跟着 flameHigh，教材注意事项真的进画面 */
      const fy=F.flameHigh?Y(190):Y(300);
      s+=`<path d="M${X(350)} ${Y(348)} q-16 -30 0 -52 q16 22 0 52 Z" fill="#fb923c" stroke="#ea580c" stroke-width="2" data-phase-flame="1" data-phase-flame-y="${fy}"/>`;
      s+=`<rect x="${X(326)}" y="${Y(344)}" width="48" height="8" rx="2" fill="#cbd5e1" stroke="#475569"/>`;
      if(F.flameHigh)s+=`<path d="M${X(410)} ${Y(346)} q-14 -70 0 -150 q20 76 0 150 Z" fill="#f97316" opacity=".85" data-phase-flame-high="1"/>`;
      s+=`<text x="${X(500)}" y="${Y(220)}" font-size="13" font-weight="700" fill="#0f172a" data-phase-paper-t="${F.paperT}">纸锅最高温 ${F.paperT} ℃</text>`;
      s+=`<text x="${X(500)}" y="${Y(244)}" font-size="11" fill="#64748b">〔教案·中〕纸着火点约 183 ℃、水沸点约 100 ℃</text>`;
      s+=`<text x="${X(500)}" y="${Y(268)}" font-size="11" fill="#64748b">纸温曲线是课堂示意，不是实测</text>`;
      /* 沸腾时气泡由这一帧的 boiling 决定：只在真的达到沸点才画，且上升变大。 */
      if(F.boiling&&F.water){
        for(let i=0;i<5;i++){
          const bx=X(300)+i*32,by=Y(300)-i*22,br=3+i*1.8;
          s+=`<circle cx="${bx}" cy="${by}" r="${br.toFixed(1)}" fill="none" stroke="#2563eb" stroke-width="1.6" data-phase-bubble="1"/>`;
        }
      }
      if(F.burning)s+=`<path d="M${X(470)} ${Y(150)} q18 -26 0 -44 q-16 20 0 44 Z" fill="#dc2626" data-phase-burning="1"/>`;
      s+=`<text x="${X(20)}" y="${Y(392)}" font-size="12" fill="#b45309" data-phase-note="1" data-phase-boiling="${F.boiling?1:0}">${F.state}；改一个条件再做一组，看什么时候会烧起来。</text>`;
    }else{
      /* 教材装置：酒精反复涂在温度计玻璃泡上，用扇子扇；
       * 留一组「不涂酒精也扇」的对照，读数先下降后上升由同一帧的曲线画出。 */
      const tx=X(170),ty=Y(100);
      s+=`<rect x="${tx}" y="${ty}" width="14" height="200" rx="6" fill="#fff" stroke="#475569"/>`;
      const colH=Math.max(8,Math.min(180,(F.T-15)/20*180));
      s+=`<rect x="${tx+4}" y="${ty+194-colH}" width="6" height="${colH}" fill="#ef4444" data-phase-thermo="1"/>`;
      for(const v of [15,20,25,30,35]){
        const gy=ty+194-(v-15)/20*180;
        s+=`<line x1="${tx+14}" y1="${gy}" x2="${tx+22}" y2="${gy}" stroke="#64748b"/>`;
        s+=`<text x="${tx+26}" y="${gy+4}" font-size="10" fill="#64748b">${v}</text>`;
      }
      s+=`<circle cx="${tx+7}" cy="${ty+210}" r="16" fill="#fff" stroke="#475569" stroke-width="2" data-phase-bulb="1"/>`;
      if(F.alcohol)s+=`<ellipse cx="${tx+7}" cy="${ty+210}" rx="19" ry="12" fill="#a5b4fc" opacity=".85" data-phase-alcohol="1"/>`;
      s+=`<text x="${X(90)}" y="${Y(344)}" font-size="12" fill="#334155">${F.alcohol?F.spreadName:'玻璃泡上不涂酒精'} · ${F.fanName}</text>`;
      s+=`<text x="${X(90)}" y="${Y(384)}" font-size="13" font-weight="700" fill="#0f172a" data-phase-t="${F.T}">此刻温度计 ${F.T} ℃</text>`;
      /* 扇子：扇／不扇在画面上看得见，不做成固定装饰动画 */
      const fx=X(300),fy2=Y(220);
      s+=`<circle cx="${fx}" cy="${fy2}" r="26" fill="#e0f2fe" stroke="#0284c7"/>`;
      s+=`<g transform="rotate(${F.wind?28:0} ${fx} ${fy2})" data-phase-fan="1" data-phase-wind="${F.wind}">`
        +`<path d="M${fx} ${fy2} l-16 -12 M${fx} ${fy2} l16 -12 M${fx} ${fy2} l0 18" stroke="#2563eb" stroke-width="3"/></g>`;
      s+=`<text x="${X(270)}" y="${Y(270)}" font-size="11" fill="#64748b">${F.fanName}</text>`;
      /* 这一组的温度—时间曲线：只画内核算出的点，不画理论直线、不印结论 */
      const gx=X(400),gy=Y(110),gw=380,gh=200;
      s+=`<rect x="${gx}" y="${gy}" width="${gw}" height="${gh}" rx="8" fill="#f8fafc" stroke="#cbd5e1" data-phase-chart="1"/>`;
      const cs=F.curve||[],yMin=15,yMax=30;
      let d='';cs.forEach((q,i)=>{const px=gx+20+i/(cs.length-1)*(gw-40),
        py=gy+gh-24-(Math.max(yMin,Math.min(yMax,q.y))-yMin)/(yMax-yMin)*(gh-44);
        d+=(i?' L':'M')+px.toFixed(1)+' '+py.toFixed(1)});
      s+=`<path d="${d}" fill="none" stroke="#2563eb" stroke-width="2.4" data-phase-chart-line="1"/>`;
      s+=`<text x="${gx+14}" y="${gy+18}" font-size="11" fill="#64748b">这一组温度计的读数变化（课堂示意）</text>`;
      s+=`<text x="${gx+14}" y="${gy+gh-8}" font-size="10" fill="#94a3b8">时间 → · 只画本组读数，不替你写规律</text>`;
      s+=`<text x="${X(20)}" y="${Y(414)}" font-size="12" fill="#b45309" data-phase-note="1">${F.state}；再做一组「不涂酒精也扇」的对照，读数怎么变自己写。</text>`;
    }
    s+=`</g>`;
    return s;
  },
  icon:'<rect x="-22" y="-14" width="44" height="28" rx="3" fill="#f8fafc" stroke="#64748b"/><rect x="-26" y="-20" width="52" height="6" fill="#bae6fd" stroke="#475569"/><circle cx="-10" cy="-11" r="2.4" fill="#38bdf8"/><circle cx="0" cy="-11" r="2.4" fill="#38bdf8"/><circle cx="10" cy="-11" r="2.4" fill="#38bdf8"/>'
});

/* ---------- 37. 碘锤（人教版八上 3.4 图 3.4-1 验收实验） ----------
 * 〔教材·强〕密封玻璃容器里先放少量紫黑色固态碘颗粒，放进热水看紫色碘蒸气
 *   充满容器、底部没有液态碘；从热水拿出放进凉水，紫色蒸气消失、内壁出现固态碘。
 * 〔教材练习与应用第 1 题·强〕要能看出「为什么不用酒精灯直接加热」：
 *   所以酒精灯做成第三个可点选的错误对照，火焰 500 ℃ 高于碘熔点 113.7 ℃。
 * 〔教辅题库·中〕碘锤是「密封锤形玻璃泡，两头向内凹陷」：碘粒在下端、
 *   上端内凹处可以滴冷水，析出的碘比容器壁上多。这里按这个形状画，
 *   不拿「烧杯＋玻璃片＋酒精灯」的教案变体顶替教材装置。
 * 画面里的紫气、晶体的颗数由 sublimationFrame() 同一帧给，不另起动画。 */
registerElement('sublimationRig',{
  name:'碘锤与热水／凉水装置',solveKind:'sublimation',
  props:{stage:{unit:'—',label:'教材步骤',options:['hot','cool','lamp']},
    hotT:{unit:'℃',label:'热水温度（低于碘熔点）',min:60,max:98,step:1},
    coolT:{unit:'℃',label:'凉水温度',min:5,max:20,step:1}},
  def:{stage:'hot',hotT:90,coolT:20},
  desc:'教材图3.4-1 碘锤：密封锤形玻璃泡、少量固态碘、热水与凉水、酒精灯错误对照',
  hitFirst:true,
  hit:{w:880,h:440,dx:-30,dy:-30},
  paint(c,view){
    const F=(view&&view.frame)||M.sublimationFrame(c,0,M.SUBLIMATION_VIEW.duration);
    const N=(v,d)=>Number.isFinite(Number(v))?Number(v):d;
    const x=N(c.x,30),y=N(c.y,70),X=d=>x+d,Y=d=>y+d;
    const V=M.SUBLIMATION_VIEW;
    const stage=F.stage||'hot';
    /* 教材顺序看得见：碘锤真的在两只杯子之间换位置；酒精灯那档杯子退到虚线。 */
    const lampOn=stage==='lamp';
    /* 酒精灯对照不用水浴：碘锤抬起 42px，火焰尖正好抵住锤形玻璃泡的下端。 */
    const dy=lampOn?-42:0;
    const cx=stage==='cool'?X(525):X(225),cy=Y(120)+dy;
    const bulbTop=Y(212)+dy,bulbBot=Y(322)+dy,bulbL=cx-52,bulbR=cx+52;
    const glass='#dbeafe',warm='#fde68a',cold='#93c5fd';
    let s=`<g data-sub-rig="1" data-sub-stage="${stage}" data-sub-t="${F.u}"`
      +` data-sub-bath-t="${F.bathT}" data-sub-melt-point="${F.meltPoint}"`
      +` data-sub-lamp-t="${F.lampT}" data-sub-below-melt="${F.belowMelt?1:0}"`
      +` data-sub-vapor="${F.vapor}" data-sub-crystal="${F.crystal}"`
      +` data-sub-grain="${F.grain}" data-sub-liquid="${F.liquid}"`
      +` data-sub-no-liquid="${F.noLiquid?1:0}" data-sub-heat="${F.heat}"`
      +` data-sub-evidence="${F.evidence?1:0}" data-sub-state="${F.state}">`;
    s+=`<text x="${X(10)}" y="${Y(14)}" font-size="15" font-weight="700" fill="#1e293b">碘锤 · 热水 → 凉水 · 第 ${F.u} s</text>`;
    s+=`<text x="${X(10)}" y="${Y(34)}" font-size="11" fill="#64748b">人教版八上 3.4 图 3.4-1 想想做做；蒸气／晶体相对量是课堂示意，不是实测值。</text>`;
    s+=`<line x1="${X(0)}" y1="${Y(360)}" x2="${X(860)}" y2="${Y(360)}" stroke="#94a3b8" stroke-width="3" data-sub-table="1"/>`;
    /* ---------- 两只烧杯：热水与凉水，点一下就把碘锤换过去 ---------- */
    const cups=[{key:'hot',l:X(120),t:sel('hot'),name:'热水',T:F.hotT,water:warm},
      {key:'cool',l:X(420),t:sel('cool'),name:'凉水',T:F.coolT,water:cold}];
    function sel(k){return k===stage}
    for(const u of cups){
      const w=210,h=180,top=Y(180),waterY=Y(212),on=u.t;
      const dim=stage==='lamp';
      s+=`<g data-sub-bath="${u.key}" data-sub-selected="${on?1:0}"`
        +` data-sub-bath-temp="${u.T}" style="cursor:pointer" opacity="${dim?0.34:1}">`;
      s+=`<path d="M${u.l} ${top} L${u.l+10} ${top+h-8} Q${u.l+12} ${top+h} ${u.l+22} ${top+h}`
        +` L${u.l+w-22} ${top+h} Q${u.l+w-12} ${top+h} ${u.l+w-10} ${top+h-8} L${u.l+w} ${top} Z"`
        +` fill="${glass}" fill-opacity="0.5" stroke="${on?'#0284c7':'#64748b'}"`
        +` stroke-width="${on?2.6:1.8}" data-sub-cup="${u.key}"/>`;
      if(!dim){
        s+=`<path d="M${u.l+5} ${waterY} L${u.l+w-5} ${waterY} L${u.l+w-14} ${top+h-4}`
          +` L${u.l+14} ${top+h-4} Z" fill="${u.water}" opacity="0.82" data-sub-water="${u.key}"/>`;
        s+=`<line x1="${u.l+5}" y1="${waterY}" x2="${u.l+w-5}" y2="${waterY}" stroke="#2563eb" stroke-width="1.8"/>`;
      }else{
        s+=`<text x="${u.l+w/2}" y="${Y(270)}" font-size="12" fill="#94a3b8"`
          +` text-anchor="middle">（这一档不用水浴）</text>`;
      }
      /* 热水上画几条细蒸汽线，凉水上不画：只有真的热才冒气 */
      if(u.key==='hot'&&!dim)for(let i=0;i<3;i++){
        const vx=u.l+40+i*54;
        s+=`<path d="M${vx} ${waterY-8} q5 -10 0 -20" fill="none" stroke="#94a3b8" stroke-width="1.4" opacity="0.75"/>`;
      }
      s+=`<text x="${u.l+w/2}" y="${Y(342)}" font-size="12" font-weight="700"`
        +` fill="${on?'#0369a1':'#475569'}" text-anchor="middle">${u.name} ${u.T} ℃${on?' · 碘锤在这里':''}</text>`;
      s+=`</g>`;
    }
    /* 教材第二步的转移方向：从热水拿出，再放入凉水 */
    if(stage==='cool'){
      s+=`<path d="M${X(340)} ${Y(140)} Q${X(425)} ${Y(92)} ${X(510)} ${Y(140)}"`
        +` fill="none" stroke="#0369a1" stroke-width="2" stroke-dasharray="6 5" data-sub-transfer="1"/>`;
      s+=`<path d="M${X(504)} ${Y(132)} L${X(512)} ${Y(142)} L${X(500)} ${Y(142)}" fill="#0369a1"/>`;
      s+=`<text x="${X(425)}" y="${Y(88)}" font-size="11" fill="#0369a1" text-anchor="middle">从热水中拿出，再放入凉水</text>`;
    }
    /* ---------- 碘锤：密封锤形玻璃泡＋细颈＋磨口塞＋两端内凹 ---------- */
    s+=`<g data-sub-hammer="1" data-sub-hammer-x="${cx}" data-sub-sealed="1">`;
    /* 磨口塞（教材「塞紧盖子」） */
    s+=`<rect x="${cx-19}" y="${cy}" width="38" height="18" rx="4" fill="#e2e8f0" stroke="#475569" stroke-width="2" data-sub-stopper="1"/>`;
    s+=`<rect x="${cx-12}" y="${cy+18}" width="24" height="70" rx="8" fill="${glass}" fill-opacity="0.72" stroke="#64748b" stroke-width="2"/>`;
    /* 上端向内凹陷：教辅题库里「上端内凹部分滴冷水」的那个凹面 */
    s+=`<path d="M${cx-16} ${cy} Q${cx} ${cy+13} ${cx+16} ${cy}" fill="none" stroke="#94a3b8" stroke-width="2" data-sub-dimple="1"/>`;
    /* 锤形玻璃泡：中间宽、下端略收，底部再向内凹 */
    s+=`<path d="M${cx-16} ${cy+88} Q${cx-52} ${cy+94} ${bulbL} ${bulbTop+16}`
      +` Q${bulbL-4} ${bulbTop+62} ${bulbL+8} ${bulbBot-12}`
      +` Q${cx} ${bulbBot+13} ${bulbR-8} ${bulbBot-12}`
      +` Q${bulbR+4} ${bulbTop+62} ${bulbR} ${bulbTop+16}`
      +` Q${cx+52} ${cy+94} ${cx+16} ${cy+88} Z"`
      +` fill="${glass}" fill-opacity="0.62" stroke="#475569" stroke-width="2.6" data-sub-bulb="1"/>`;
    s+=`<path d="M${cx-20} ${bulbBot-4} Q${cx} ${bulbBot-22} ${cx+20} ${bulbBot-4}"`
      +` fill="none" stroke="#94a3b8" stroke-width="1.8" data-sub-bottom-dimple="1"/>`;
    /* 玻璃高光：只用材质层，不带物理量 */
    s+=skinGlassShine(bulbL+6,bulbTop+16,18,bulbBot-bulbTop-30);
    /* 紫色碘蒸气：一层淡紫气体＋疏密不同的雾点，都由同一帧的 vapor 给；
     * 不是固定装饰动画，没到这一步就一点紫色都不画。 */
    if(F.vapor>0.01)
      s+=`<ellipse cx="${cx}" cy="${(bulbTop+bulbBot)/2}" rx="44" ry="${(bulbBot-bulbTop)/2-10}"`
        +` fill="#a855f7" opacity="${(0.16*F.vapor).toFixed(3)}" data-sub-vapor-cloud="1"/>`;
    const dots=Math.round(F.vapor*22);
    for(let i=0;i<dots;i++){
      const px=bulbL+14+(i%6)*14+(i%2?3:0),py=bulbTop+26+Math.floor(i/6)*22;
      s+=`<circle cx="${px}" cy="${py}" r="${(4+F.vapor*2.5).toFixed(1)}" fill="#a855f7"`
        +` opacity="${(0.26+0.5*F.vapor).toFixed(2)}" data-sub-vapor-dot="1"/>`;
    }
    s+=`<g data-sub-vapor-dots="${dots}"></g>`;
    /* 紫黑色固态碘颗粒：在下端，随升华变少、不消失（教材「少量碘」） */
    const grains=Math.max(3,Math.round(F.grain*12));
    for(let i=0;i<grains;i++){
      const gx=cx-30+(i%6)*12,gy=bulbBot-16-Math.floor(i/6)*9;
      s+=`<rect x="${gx}" y="${gy}" width="7" height="6" rx="1.6" fill="#4c1d95"`
        +` stroke="#312e81" stroke-width="0.6" data-sub-grain-dot="1"/>`;
    }
    s+=`<g data-sub-grain-dots="${grains}"></g>`;
    /* 错误对照才画液态碘：热水／凉水两档一个液滴都不许出现 */
    const drops=F.liquid?3:0;
    for(let i=0;i<drops;i++){
      s+=`<ellipse cx="${cx-18+i*18}" cy="${bulbBot-9}" rx="9" ry="5" fill="#7e22ce"`
        +` opacity="0.85" data-sub-liquid-drop="1"/>`;
    }
    s+=`<g data-sub-liquid-drops="${drops}"></g>`;
    /* 凝华晶体长在内壁上，上端内凹处更密（〔教辅题库·中〕） */
    const crystals=Math.round(F.crystal*14);
    for(let i=0;i<crystals;i++){
      const upper=i<Math.ceil(crystals*0.45);
      const wx=upper?cx-14+(i%4)*9:((i%2)?bulbL+9:bulbR-9);
      const wy=upper?cy+94+(Math.floor(i/4)%2)*7:bulbTop+30+Math.floor(i/2)*20;
      s+=`<path d="M${wx} ${wy-3} L${wx+3} ${wy} L${wx} ${wy+3} L${wx-3} ${wy} Z"`
        +` fill="#5b21b6" data-sub-crystal-dot="1"/>`;
    }
    s+=`<g data-sub-crystal-dots="${crystals}"></g>`;
    s+=`</g>`;
    /* ---------- 酒精灯错误对照：教材练习 1 要排除的做法，可点选 ----------
     * 控件放在右上空白处，不压在热水杯的温度标签上；选中时火焰真的在碘锤下端。 */
    const lx=X(650),ly=Y(52);
    s+=`<g data-sub-bath="lamp" data-sub-selected="${lampOn?1:0}" style="cursor:pointer">`;
    s+=`<rect x="${lx}" y="${ly}" width="210" height="40" rx="8"`
      +` fill="${lampOn?'#fed7aa':'#f8fafc'}" stroke="${lampOn?'#ea580c':'#cbd5e1'}"`
      +` stroke-width="${lampOn?2.2:1.4}" data-sub-lamp-base="1"/>`;
    s+=`<path d="M${lx+18} ${ly+31} q-8 -12 0 -22 q8 10 0 22 Z" fill="${lampOn?'#fbbf6b':'#cbd5e1'}"/>`;
    s+=`<text x="${lx+34}" y="${ly+25}" font-size="11" fill="${lampOn?'#b91c1c':'#64748b'}">`
      +`酒精灯 ${V.lampT} ℃（练习1对照）</text>`;
    s+=`</g>`;
    if(lampOn){
      s+=`<path d="M${cx} ${Y(336)} q-18 -30 0 -54 q18 24 0 54 Z" fill="#fbbf6b"`
        +` stroke="#ea580c" stroke-width="2" data-sub-lamp-flame="1"/>`;
      s+=`<path d="M${cx} ${Y(334)} q-8 -16 0 -30 q8 14 0 30 Z" fill="#fde68a" opacity="0.85"/>`;
      s+=`<rect x="${cx-26}" y="${Y(336)}" width="52" height="9" rx="2" fill="#cbd5e1" stroke="#475569"/>`;
      s+=`<text x="${cx+34}" y="${Y(330)}" font-size="10" fill="#b91c1c">直接加热碘锤下端</text>`;
    }
    /* ---------- 器材标注：把教材装置逐件指出来 ---------- */
    const labels=[['密封磨口塞',cx-19,cy+9,X(20),Y(66)],
      ['紫色碘蒸气',bulbL+8,bulbTop+30,X(20),Y(92)],
      ['紫黑色固态碘颗粒',cx-24,bulbBot-12,X(20),Y(118)],
      ['碘锤（密封玻璃泡）',bulbR-6,bulbTop+52,X(650),Y(110)]];
    for(const [txt,lx,ly,tx,ty] of labels){
      s+=`<path d="M${lx} ${ly} L${tx+(tx<cx?86:-8)} ${ty-4}" fill="none" stroke="#94a3b8" stroke-width="1" stroke-dasharray="3 3"/>`;
      s+=`<text x="${tx}" y="${ty}" font-size="11" fill="#475569">${txt}</text>`;
    }
    /* ---------- 右侧：条件量、关键一问、放大复核、同一帧曲线 ---------- */
    const px=X(650),py=Y(120),pw=210;
    s+=`<rect x="${px}" y="${py}" width="${pw}" height="220" rx="10" fill="#f8fafc" stroke="#cbd5e1" data-sub-panel="1"/>`;
    s+=`<text x="${px+12}" y="${py+20}" font-size="12" font-weight="700" fill="#1e293b">教材的关键一问</text>`;
    s+=`<text x="${px+12}" y="${py+42}" font-size="11" fill="#334155">底部有没有出现液态碘？</text>`;
    s+=`<text x="${px+12}" y="${py+62}" font-size="14" font-weight="700"`
      +` fill="${F.noLiquid?'#15803d':'#b91c1c'}" data-sub-no-liquid-text="${F.noLiquid?'没有':'有'}">`
      +`${F.noLiquid?'没有 → 固态直接变气态':'有 → 先熔化再汽化'}</text>`;
    s+=`<text x="${px+12}" y="${py+84}" font-size="11" fill="#475569">接触温度 ${F.bathT} ℃ · 碘熔点 ${F.meltPoint} ℃</text>`;
    s+=`<text x="${px+12}" y="${py+102}" font-size="11" fill="#475569">${F.belowMelt?'低于':'高于'}熔点 · ${F.heat}</text>`;
    s+=`<text x="${px+12}" y="${py+122}" font-size="11" fill="#6d28d9">紫色碘蒸气 ${F.vapor} · 内壁固态碘 ${F.crystal}</text>`;
    /* 放大圈：一个看底部有没有液体，一个看内壁有没有晶体 */
    const zy=py+170,zx1=px+52,zx2=px+152;
    s+=`<circle cx="${zx1}" cy="${zy}" r="30" fill="#ffffff" stroke="#94a3b8" stroke-dasharray="3 3" data-sub-zoom-bottom="1"/>`;
    s+=`<circle cx="${zx2}" cy="${zy}" r="30" fill="#ffffff" stroke="#94a3b8" stroke-dasharray="3 3" data-sub-zoom-wall="1"/>`;
    s+=`<text x="${zx1}" y="${zy+4}" font-size="10" fill="#475569" text-anchor="middle">底部放大</text>`;
    s+=`<text x="${zx2}" y="${zy+4}" font-size="10" fill="#475569" text-anchor="middle">内壁放大</text>`;
    for(let i=0;i<(F.liquid?3:0);i++)
      s+=`<circle cx="${zx1-14+i*14}" cy="${zy-9}" r="4" fill="#7e22ce" data-sub-zoom-liquid="1"/>`;
    for(let i=0;i<Math.round(F.crystal*6);i++)
      s+=`<circle cx="${zx2-16+(i%4)*10}" cy="${zy-14+Math.floor(i/4)*9}" r="2.6" fill="#5b21b6" data-sub-zoom-crystal="1"/>`;
    s+=`<text x="${px+12}" y="${py+212}" font-size="10" fill="#64748b">〔教材练习参考答案·中〕113.7 ℃／约 500 ℃／100 ℃</text>`;
    /* 这一组的紫色蒸气—观察窗曲线：只画内核算出的点 */
    const gx=X(650),gw=210;
    const cs=F.curve||[];let d='';
    cs.forEach((q,i)=>{
      const qx=gx+8+i/(cs.length-1)*(gw-16),qy=Y(424)-(Math.max(0,Math.min(1,q.y)))*22;
      d+=(i?' L':'M')+qx.toFixed(1)+' '+qy.toFixed(1);
    });
    s+=`<path d="${d}" fill="none" stroke="#7c3aed" stroke-width="1.8" data-sub-curve-line="1"/>`;
    s+=`<text x="${gx}" y="${Y(442)}" font-size="10" fill="#94a3b8">这一组紫色蒸气相对量（课堂示意，不是实测）</text>`;
    /* -------------------------------------------------------------- */
    s+=`<text x="${X(20)}" y="${Y(388)}" font-size="12" fill="#b45309" data-sub-note="1">`
      +`${F.state}；${F.heat}。点热水／凉水杯或酒精灯换一步，别的条件都不动。</text>`;
    s+=`</g>`;
    return s;
  },
  icon:'<rect x="-12" y="-26" width="24" height="12" rx="3" fill="#e2e8f0" stroke="#475569"/>'
    +'<path d="M-8 -14 Q-26 -8 -26 12 Q-26 28 0 30 Q26 28 26 12 Q26 -8 8 -14 Z" fill="#dbeafe" stroke="#475569" stroke-width="2"/>'
    +'<circle cx="-8" cy="10" r="3" fill="#a855f7"/><circle cx="6" cy="4" r="3" fill="#a855f7"/>'
    +'<rect x="-14" y="22" width="7" height="6" fill="#4c1d95"/><rect x="2" y="22" width="7" height="6" fill="#4c1d95"/>'
});


/* ==================== 八上 1.1 两课教材装置（V 层，一行注册） ====================
 * paint(c,view) 只读 view.frame：画面和读数区、记录表、判据读同一份内核帧。
 * 坐标是 960×600 画布的示意像素，不是教材实物照片，也不是实测数据。
 */
function lrStepBar(F){
  const keys=['choose','place','look','read','record'],lab=['选','放','看','读','记'];
  return keys.map((k,i)=>{
    const on=k===F.step;
    return `<g data-lr-step="${k}" data-lr-step-active="${on?1:0}"`
      +` data-lr-step-click="${k}" style="cursor:pointer"><title>点这里切到「${lab[i]}」这一步</title>`
      +`<rect x="${24+i*181}" y="72" width="172" height="30" rx="6" fill="${on?'#fde68a':'#f1f5f9'}"`
      +` stroke="${on?'#b45309':'#cbd5e1'}" stroke-width="${on?2:1}"/>`
      +`<text x="${34+i*181}" y="92" font-size="10.5" font-weight="${on?'700':'400'}"`
      +` fill="${on?'#92400e':'#64748b'}">${lab[i]} · ${M.RULER_VIEW.stepsBrief[k]}</text></g>`;
  }).join('');
}
registerElement('lengthRig',{
  name:'刻度尺与被测物（教材实验装置）',solveKind:'rulerMeasure',
  props:{object:{unit:'—',label:'测哪个物体',options:['pencil','bookL','bookW','bookT','notebookL','notebookW']},
    division:{unit:'—',label:'分度值',options:['mm','cm']}},
  def:{object:'pencil',division:'mm'},
  desc:'人教版 2024 八上 1.1 实验 用刻度尺测量长度：零刻线、量程、分度值、放／看／读／记五步',
  hitFirst:true,hit:{w:940,h:560,dx:10,dy:20},
  paint(c,view){
    const F=(view&&view.frame)||M.rulerMeasureFrame({});
    const G=F.geom||{x0:150,y0:270,pxPerCm:22,maxCm:30,divCm:0.1,start:0,
      L:8.8,place:'ok',view:'straight',step:'choose',dec:1,estDec:2};
    const x0=120,y0=310,px=22,maxCm=30,W=px*maxCm;
    const startPx=x0+G.start*px,endPx=x0+Number(F.endMark)*px;
    const tilt=G.place==='tilt',gap=G.place==='gap',slant=G.view==='slant';
    const rulerT=(tilt?`rotate(-5 ${x0} ${y0})`:'')+(gap?' translate(0 -16)':'');
    const minor=G.divCm<=0.1?10:2;            // 1 mm→每大格 10 小格示意；1 cm→2 格示意
    let s=`<g data-lr-rig="1" data-lr-step="${F.step}" data-lr-place="${G.place}"`
      +` data-lr-view="${G.view}" data-lr-zero="${F.zero}" data-lr-div="${F.division}"`
      +` data-lr-div-cm="${G.divCm}" data-lr-est-dec="${G.estDec}"`
      +` data-lr-reading="${F.readingText}" data-lr-start="${G.start}"`
      +` data-lr-end="${F.endMark}" data-lr-error="${F.errorKind}"`
      +` data-lr-repeat="${F.repeat}" data-lr-mean="${F.mean}" data-lr-record-ok="${F.recordOk?1:0}">`;
    s+=`<text x="24" y="34" font-size="16" font-weight="700" fill="#1e293b">实验 用刻度尺测量长度 · 人教版 2024 八上 1.1</text>`;
    s+=`<text x="24" y="56" font-size="11" fill="#64748b">${F.objectName} · ${F.divisionName} · ${F.stepName}；量程示意 30 cm，分度值决定估读位数</text>`;
    s+=lrStepBar(F)
    +`<text x="24" y="118" font-size="11" fill="#b45309" data-lr-click-tip="1">点上面的彩色框可切换步骤</text>`;
    /* 被测物：左端对齐起始刻线，右端就是末端读数，宽度＝示意真值×每厘米像素 */
    s+=`<g data-lr-object="1" data-lr-object-x="${startPx}" data-lr-object-w="${round2(endPx-startPx)}">`
      +`<rect x="${startPx}" y="${y0-64}" width="${round2(endPx-startPx)}" height="42" rx="5"`
      +` fill="#fde68a" stroke="#b45309" stroke-width="2"/>`
      /* 短名放左侧空白，不压在窄物体框上（课本厚度只有 0.82 cm 宽）；
       * 完整教材名仍由顶部说明行、状态栏、记录表从同一帧的 objectName 读。 */
      +`<text x="24" y="${y0-36}" font-size="12"`
      +` fill="#92400e" font-weight="700">被测物：${F.objectShort}</text></g>`;
    /* 尺身：歪斜／没紧贴只改这一组的 transform，刻度线本身不伪造 */
    s+=`<g data-lr-ruler="1" transform="${rulerT}">`
      +`<rect x="${x0}" y="${y0}" width="${W}" height="46" rx="3" fill="#fef9c3"`
      +` stroke="#b45309" stroke-width="2"/>`;
    for(let i=0;i<maxCm;i++){
      const tx=x0+i*px;
      s+=`<line x1="${tx}" y1="${y0}" x2="${tx}" y2="${y0+(i%5===0?18:11)}"`
        +` stroke="#92400e" stroke-width="${i%5===0?1.8:1.1}" data-lr-major-tick="1"/>`;
      if(i%5===0)s+=`<text x="${tx}" y="${y0+34}" font-size="10" text-anchor="middle" fill="#92400e">${i}</text>`;
      for(let j=1;j<minor;j++)s+=`<line x1="${round2(tx+j*px/minor)}" y1="${y0}"`
        +` x2="${round2(tx+j*px/minor)}" y2="${y0+6}" stroke="#b45309" stroke-width="0.6"`
        +` data-lr-minor-tick="1"/>`;
    }
    s+=`<text x="${x0+W}" y="${y0+34}" font-size="10" text-anchor="middle" fill="#92400e">30 cm</text>`;
    if(F.zero==='worn')s+=`<path d="M${x0-6} ${y0} L${x0+8} ${y0+12} L${x0+8} ${y0-6}" fill="#fff"`
      +` stroke="#dc2626" stroke-width="2" data-lr-worn="1"/>`
      +`<text x="${x0+14}" y="${y0-12}" font-size="11" fill="#dc2626">零刻度线磨损</text>`;
    s+=`<line x1="${startPx}" y1="${y0-6}" x2="${startPx}" y2="${y0+46}" stroke="#2563eb"`
      +` stroke-width="2" data-lr-start-mark="1"/>`
      +`<line x1="${endPx}" y1="${y0-6}" x2="${endPx}" y2="${y0+46}" stroke="#dc2626"`
      +` stroke-width="2" data-lr-end-mark="1"/></g>`;
    /* 视线：正对时竖直，斜视时从偏右的眼睛斜落，末端读数偏一点 */
    const eyeX=slant?endPx+62:endPx,eyeY=120;
    s+=`<g data-lr-eye="1" data-lr-eye-x="${round2(eyeX)}">`
      +`<circle cx="${round2(eyeX)}" cy="${eyeY}" r="11" fill="#fff" stroke="#2563eb" stroke-width="2"/>`
      +`<circle cx="${round2(eyeX)}" cy="${eyeY}" r="4" fill="#2563eb"/>`
      +`<line x1="${round2(eyeX)}" y1="${eyeY+12}" x2="${endPx}" y2="${y0-6}"`
      +` stroke="#2563eb" stroke-width="1.6" stroke-dasharray="6 5"/></g>`;
    s+=`<text x="${round2(eyeX+18)}" y="${eyeY+4}" font-size="11" fill="#2563eb">`
      +`${slant?'视线没正对（错误）':'视线正对刻度线'}</text>`;
    /* 读数牌：数值＋单位、准确值＋估读值、错误与误差分开 */
    s+=`<g data-lr-reading-card="1"><rect x="24" y="404" width="440" height="112" rx="8"`
      +` fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/>`
      +`<text x="40" y="428" font-size="12" fill="#64748b">这一组记录</text>`
      +`<text x="40" y="460" font-size="24" font-weight="700" fill="#0f172a" data-lr-reading-text="1">${F.readingText}</text>`
      +`<text x="40" y="484" font-size="11" fill="#475569">准确值 ${F.accurate.toFixed(G.dec)} cm ＋ 估读值 ${F.estimate.toFixed(G.estDec)} cm`
      +`；估读到分度值下一位（${G.estDec} 位小数）</text>`
      +`<text x="40" y="504" font-size="11" fill="${F.recordOk?'#15803d':'#b91c1c'}">${F.errorKind}</text></g>`;
    /* 重复测量：多次测量求平均值只能减小误差 */
    s+=`<g data-lr-trials="1" data-lr-trials-n="${F.trials.length}">`
      +`<rect x="480" y="404" width="456" height="112" rx="8" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/>`
      +`<text x="496" y="428" font-size="12" fill="#64748b">重复测量 ${F.repeat} 次（示意抖动，不是实测）</text>`
      +`<text x="496" y="452" font-size="12" fill="#475569">${F.trials.map(v=>v.toFixed(G.estDec)).join('  ')} cm</text>`
      +`<text x="496" y="476" font-size="12" fill="#0f172a" font-weight="700">平均值 ${F.mean.toFixed(G.estDec)} cm`
      +` · 最大差 ${F.spread.toFixed(G.estDec)} cm</text>`
      +`<text x="496" y="500" font-size="11" fill="#64748b">${F.reduceNote}</text></g>`;
    s+=`<g data-lr-notice="1"><text x="24" y="548" font-size="11" fill="#94a3b8">${F.demo.slice(0,72)}</text>`
      +`<text x="24" y="566" font-size="11" fill="#94a3b8">${F.demo.slice(72)}</text></g>`;
    s+=`</g>`;
    return s;
  },
  icon:'<rect x="-24" y="-8" width="48" height="16" rx="2" fill="#fef9c3" stroke="#b45309" stroke-width="2"/>'
    +'<path d="M-16 -8 V-2 M-8 -8 V0 M0 -8 V-2 M8 -8 V0 M16 -8 V-2" stroke="#92400e"/>'
    +'<rect x="-12" y="-26" width="24" height="12" rx="2" fill="#fde68a" stroke="#b45309"/>'
});
function swStepBar(F){
  const keys=['start','stop','read','reset'],lab=['一按 启动','二停 按停','三读 读数','四归零'];
  return keys.map((k,i)=>{
    const on=k===F.action;
    return `<g data-sw-step="${k}" data-sw-step-active="${on?1:0}"`
      +` data-sw-step-click="${k}" style="cursor:pointer"><title>点这里做「${lab[i]}」</title>`
      +`<rect x="${24+i*228}" y="72" width="216" height="30" rx="6" fill="${on?'#dbeafe':'#f1f5f9'}"`
      +` stroke="${on?'#2563eb':'#cbd5e1'}" stroke-width="${on?2:1}"/>`
      +`<text x="${36+i*228}" y="92" font-size="12" font-weight="${on?'700':'400'}"`
      +` fill="${on?'#1d4ed8':'#64748b'}">${lab[i]}</text></g>`;
  }).join('');
}
registerElement('timeRig',{
  name:'机械停表（教材实验装置）',solveKind:'stopwatchMeasure',
  props:{task:{unit:'—',label:'测什么',options:['pulse10','walk20','free']},
    t:{unit:'s',label:'按停时刻（课堂示意）',min:0,max:90,step:0.1}},
  def:{task:'pulse10',t:18.8},
  desc:'人教版 2024 八上 1.1 实验 用秒表测量时间：小圈 15 min／0.5 min，大圈 30 s／0.1 s，不需要估读',
  hitFirst:true,hit:{w:940,h:560,dx:10,dy:20},
  paint(c,view){
    const F=(view&&view.frame)||M.stopwatchMeasureFrame({});
    /* cy=330：表冠按钮落在 y=118~136，与四步动作条（y=72~102）分开；
     * 大圈底 500 与底部说明 548 也留得开，小盘说明落在大圈内不压刻度。 */
    const cx=310,cy=330,r=170,mr=52,my=cy-92;
    const secA=F.geom?F.geom.needleSec/30*360-90:0;
    const minA=F.geom?F.geom.smallHand/15*360-90:0;
    const rad=d=>d*Math.PI/180;
    let s=`<g data-sw-rig="1" data-sw-action="${F.action}" data-sw-task="${F.task}"`
      +` data-sw-display="${F.display}" data-sw-min="${F.minute}" data-sw-sec="${F.secShown}"`
      +` data-sw-half="${F.half?1:0}" data-sw-big-div="${F.bigDivision}"`
      +` data-sw-small-div="${F.smallDivision}" data-sw-no-est="${F.noEstimate?1:0}"`
      +` data-sw-error="${F.errorKind}" data-sw-sec-angle="${round2(secA)}"`
      +` data-sw-min-angle="${round2(minA)}" data-sw-can-read="${F.canRead?1:0}"`
      +` data-sw-show-reading="${F.showReading?1:0}">`;
    s+=`<text x="24" y="34" font-size="16" font-weight="700" fill="#1e293b">实验 用秒表测量时间 · 人教版 2024 八上 1.1</text>`;
    s+=`<text x="24" y="56" font-size="11" fill="#64748b">${F.taskName} · ${F.actionName}；`
      +`小圈 15 min／每小格 0.5 min，大圈 30 s／每小格 0.1 s，不需要估读</text>`;
    s+=swStepBar(F)
    +`<text x="24" y="118" font-size="11" fill="#1d4ed8" data-sw-click-tip="1">点上面的彩色框或表冠按钮可操作</text>`;
    /* 表壳、按钮：四步里只有当前那一步高亮，按钮不是装饰 */
    s+=`<rect x="${cx-7}" y="${cy-r-24}" width="14" height="16" rx="3" fill="#94a3b8" stroke="#475569"/>`
      +`<rect x="${cx-32}" y="${cy-r-42}" width="64" height="18" rx="9" data-sw-crown="toggle"`
      +` style="cursor:pointer" fill="${F.action==='start'||F.action==='stop'?'#bfdbfe':'#e2e8f0'}" stroke="#475569" stroke-width="2"/>`
      +`<text x="${cx}" y="${cy-r-29}" font-size="10" text-anchor="middle" fill="#334155"`
      +` style="pointer-events:none">启动／暂停</text>`
      +`<rect x="${cx+r-6}" y="${cy-70}" width="42" height="18" rx="9" data-sw-crown="reset"`
      +` style="cursor:pointer" fill="${F.action==='reset'?'#bfdbfe':'#e2e8f0'}" stroke="#475569" stroke-width="2"/>`
      +`<text x="${cx+r+15}" y="${cy-57}" font-size="10" text-anchor="middle" fill="#334155"`
      +` style="pointer-events:none">归零</text>`;
    s+=`<circle cx="${cx}" cy="${cy}" r="${r}" fill="#f8fafc" stroke="#475569" stroke-width="4" data-sw-big-dial="1"/>`;
    /* 大圈 30 s 一圈：30 条大刻度，每条 5 小格示意（真实 0.1 s 是 10 小格） */
    for(let i=0;i<30;i++){
      const a=i*Math.PI/15-Math.PI/2;
      s+=`<line x1="${round2(cx+Math.cos(a)*(r-18))}" y1="${round2(cy+Math.sin(a)*(r-18))}"`
        +` x2="${round2(cx+Math.cos(a)*(r-3))}" y2="${round2(cy+Math.sin(a)*(r-3))}"`
        +` stroke="#475569" stroke-width="1.6" data-sw-major-tick="1"/>`;
      if(i%5===0)s+=`<text x="${round2(cx+Math.cos(a)*(r-34))}" y="${round2(cy+Math.sin(a)*(r-34)+4)}"`
        +` font-size="11" text-anchor="middle" fill="#475569">${i}</text>`;
      for(let j=1;j<5;j++){
        const b=a+j*Math.PI/75;
        s+=`<line x1="${round2(cx+Math.cos(b)*(r-9))}" y1="${round2(cy+Math.sin(b)*(r-9))}"`
          +` x2="${round2(cx+Math.cos(b)*(r-3))}" y2="${round2(cy+Math.sin(b)*(r-3))}"`
          +` stroke="#94a3b8" stroke-width="0.7" data-sw-minor-tick="1"/>`;
      }
    }
    /* 小圈 15 min 一圈：30 个半分钟刻度，半分钟判断就看它 */
    s+=`<circle cx="${cx}" cy="${my}" r="${mr}" fill="#fff" stroke="#64748b" stroke-width="2" data-sw-small-dial="1"/>`;
    for(let i=0;i<30;i++){
      const a=i*Math.PI/15-Math.PI/2;
      s+=`<line x1="${round2(cx+Math.cos(a)*(mr-9))}" y1="${round2(my+Math.sin(a)*(mr-9))}"`
        +` x2="${round2(cx+Math.cos(a)*(mr-2))}" y2="${round2(my+Math.sin(a)*(mr-2))}"`
        +` stroke="#94a3b8" stroke-width="${i%2?0.8:1.5}" data-sw-small-tick="1"/>`;
    }
    /* 盘面分度说明放左上空白：原来写在小盘正上方会穿过大圈顶部刻度线 */
    s+=`<text x="24" y="132" font-size="11" fill="#64748b">小盘 min（每小格 0.5 min）</text>`;
    s+=`<line x1="${cx}" y1="${my}" x2="${round2(cx+Math.cos(rad(minA))*(mr-12))}"`
      +` y2="${round2(my+Math.sin(rad(minA))*(mr-12))}" stroke="#475569" stroke-width="2.4" data-sw-min-hand="1"/>`;
    s+=`<line x1="${cx}" y1="${cy}" x2="${round2(cx+Math.cos(rad(secA))*(r-24))}"`
      +` y2="${round2(cy+Math.sin(rad(secA))*(r-24))}" stroke="#dc2626" stroke-width="3" data-sw-sec-hand="1"/>`
      +`<circle cx="${cx}" cy="${cy}" r="5" fill="#dc2626"/>`;
    /* 读数牌：只在第三步亮出完整读数；前两步不提前把答案印出来 */
    s+=`<g data-sw-reading-card="1"><rect x="560" y="160" width="376" height="220" rx="10"`
      +` fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/>`
      +`<text x="578" y="188" font-size="12" fill="#64748b">按停时刻 ${F.t.toFixed(1)} s（课堂示意，不是实测）</text>`
      +`<text x="578" y="230" font-size="26" font-weight="700"`
      +` fill="${F.showReading?'#0f172a':'#94a3b8'}" data-sw-display-text="1">`
      +`${F.showReading?F.display:'按教材顺序：先按停，再读数'}</text>`
      +`<text x="578" y="260" font-size="12" fill="#475569">小盘 ${F.minute} min · ${F.halfText}</text>`
      +`<text x="578" y="284" font-size="12" fill="#475569">大盘 ${F.secShown.toFixed(1)} s · 分度值 ${F.bigDivision} s · 不需要估读</text>`
      +`<text x="578" y="308" font-size="11" fill="${F.recordOk?'#15803d':'#b91c1c'}">${F.errorKind}</text>`
      +`<text x="578" y="336" font-size="12" fill="#0f172a" data-sw-per="1">`
      +`${F.per!==null&&F.per!==undefined?F.perName+' '+F.per.toFixed(2)+' s':''}`
      +`${F.pulseRate?' · 1 min 约 '+F.pulseRate+' 次':''}</text>`
      +`<text x="578" y="362" font-size="11" fill="#64748b">${F.task==='walk20'?'报告册活动 1：测 20 步再除以 20（累积法）':'教材实验：练习使用停表、测量脉搏与迈步时间'}</text></g>`;
    s+=`<g data-sw-notice="1"><text x="24" y="548" font-size="11" fill="#94a3b8">${F.demo.slice(0,72)}</text>`
      +`<text x="24" y="566" font-size="11" fill="#94a3b8">${F.demo.slice(72)}</text></g>`;
    s+=`</g>`;
    return s;
  },
  icon:'<circle cx="0" cy="4" r="20" fill="#f8fafc" stroke="#475569" stroke-width="3"/>'
    +'<rect x="-5" y="-22" width="10" height="9" rx="2" fill="#94a3b8" stroke="#475569"/>'
    +'<circle cx="0" cy="-8" r="7" fill="#fff" stroke="#94a3b8"/>'
    +'<line x1="0" y1="4" x2="10" y2="-8" stroke="#dc2626" stroke-width="2.5"/>'
});

/* ============ 第八十五节 V 层：五套教材测量装置，一行注册一个 ============
 * 实验台页与自由搭建元件库共用同一份 paint()/icon()，画面只读内核那一帧。 */
function e85p(n){return Math.round(Number(n)*10)/10}
function e85cl(n,a,b){return Math.max(a,Math.min(b,Number(n)))}
function e85t(x,y,s,size,col,anchor,weight){
  return `<text x="${e85p(x)}" y="${e85p(y)}" font-size="${size||12}" fill="${col||'#475569'}"`
    +(anchor?` text-anchor="${anchor}"`:'')+(weight?` font-weight="${weight}"`:'')+`>${s}</text>`;
}
function e85card(x,y,w,h,title,lines,tone){
  const col=tone==='warn'?'#fff7ed':tone==='blue'?'#eff6ff':'#f8fafc';
  const bd=tone==='warn'?'#fdba74':tone==='blue'?'#93c5fd':'#cbd5e1';
  let s=`<g data-e85-card="1"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${col}" stroke="${bd}" stroke-width="1.4"/>`;
  s+=e85t(x+12,y+21,title,12,'#1e293b','','700');
  (lines||[]).forEach((ln,i)=>{s+=e85t(x+12,y+42+i*18,String(ln).slice(0,30),11,'#475569')});
  return s+'</g>';
}
/* 第八十五节：状态栏摘要不许 slice(0,86) 截成半句，按 70 字折三行给全。 */
function e85status(F){
  const t=String((F&&F.statusText)||'').replace(/</g,'&lt;');
  const lines=[];let rest=t;
  while(rest.length&&lines.length<3){
    let cut=Math.min(70,rest.length);
    if(cut<rest.length){
      /* 折行不许把 0.24 拆成「0」和「24」：先回退到最近的中文标点后，
         找不到标点再只微调几个字避开连续数字。 */
      let j=cut;while(j>55&&!/[，。；：、）]/.test(rest[j-1]))j--;
      cut=j>55?j:cut;
      while(cut>55&&/[0-9.]/.test(rest[cut])&&/[0-9.]/.test(rest[cut-1]))cut--;
    }
    lines.push(rest.slice(0,cut));rest=rest.slice(cut);
  }
  return lines.map((seg,i)=>`<text data-e85-status="${i}" x="24" y="${496+i*18}" font-size="10.5" fill="#475569">${seg}</text>`).join('');
}
function e85notice(demo){
  return `<g data-e85-notice="1">`+e85t(24,568,String(demo).slice(0,74),11,'#94a3b8')
    +e85t(24,586,String(demo).slice(74,148),11,'#94a3b8')+`</g>`;
}
function e85steps(list,cur,y){
  return list.map((it,i)=>{
    const on=it.k===cur,x=24+i*152;
    return `<g data-e85-step="${it.k}" data-e85-step-on="${on?1:0}">`
      +`<rect x="${x}" y="${y}" width="146" height="28" rx="6" fill="${on?'#fde68a':'#f1f5f9'}"`
      +` stroke="${on?'#b45309':'#cbd5e1'}" stroke-width="${on?2:1}"/>`
      +e85t(x+8,y+18,it.n,10.5,on?'#92400e':'#64748b','',on?'700':'400')+`</g>`;
  }).join('');
}
const E85_TB=M.F85_TEXTBOOK,E85_RULE=M.F85_RULE;

/* ---------- 1.4 实验 测量物体运动的速度 ---------- */
function speedRigPaint(c,view){
  const F=(view&&view.frame)||M.speedMeasureFrame({});
  const x0=140,y0=420,L=560,ang=8*Math.PI/180;
  const x1=x0+L,y1=y0-L*Math.sin(ang);
  const k=F.s2/Math.max(1,F.s1),midX=x0+k*L,midY=y0-k*L*Math.sin(ang);
  const metalX=F.metal==='middle'?midX:x1,metalY=F.metal==='middle'?midY:y1;
  const MO=F.motion||null;
  const carU=e85cl(F.t/Math.max(0.01,F.t1||5),0,1);
  /* 过程帧给的是「这一时刻走了全程的几分之几」，仍用 x0→x1 的同一条斜面几何 */
  const carK=MO?MO.carFrom+(MO.carTo-MO.carFrom)*MO.carU:null;
  const carX=MO?x0+L*carK:x0+(metalX-x0)*carU;
  const carY=MO?y0-L*Math.sin(ang)*carK:y0+(metalY-y0)*carU;
  let s=`<g data-e85-speed="1" data-e85-segment="${F.segment}" data-e85-metal="${F.metal}"`
    +` data-e85-v1="${F.v1}" data-e85-v2="${F.v2}" data-e85-v3="${F.v3}" data-e85-error="${F.error}"`
    +(MO?` data-e85-motion="${MO.phase}" data-e85-car-u="${MO.carU}" data-e85-live-t="${MO.liveT}"`:``)+`>`;
  s+=e85t(24,32,'实验 测量物体运动的速度 · 人教版 2024 八上 1.4',16,'#1e293b','','700');
  s+=e85t(24,54,'坡度较小的斜面让小车慢一点便于计时；金属片放底端或中部，刻度尺量 s、停表量 t',11,'#64748b');
  s+=e85steps([{k:'full',n:'① 全程 s1,t1'},{k:'upper',n:'② 上半段 s2,t2'},
    {k:'lower',n:'③ 下半段 s3,t3'},{k:'error',n:'✗ 计时错误对照'}],F.error==='none'?F.segment:'error',68);
  s+=`<path d="M ${x0} ${y0} L ${x1} ${y1} L ${x1} ${y1+18} L ${x0} ${y0+18} Z"`
    +` fill="#fde68a" stroke="#b45309" stroke-width="2" data-e85-slope="1"/>`;
  s+=`<line x1="${x0}" y1="${y0+34}" x2="${x1}" y2="${y1+34}" stroke="#94a3b8" stroke-width="2" data-e85-ruler="1"/>`;
  for(let i=0;i<=10;i++){
    const tx=x0+i*L/10,ty=y0+34-i*L/10*Math.sin(ang);
    s+=`<line x1="${e85p(tx)}" y1="${e85p(ty)}" x2="${e85p(tx)}" y2="${e85p(ty-9)}" stroke="#64748b" stroke-width="1"/>`;
  }
  s+=e85t(x0+L/2,y0+62,`刻度尺：全程 s1 = ${e85p(F.s1)} cm`,11,'#475569','middle');
  s+=`<rect data-e85-metal-plate="1" x="${e85p(metalX)}" y="${e85p(metalY-30)}" width="7" height="48" rx="2" fill="#334155"/>`;
  s+=e85t(metalX+14,metalY-36,'金属片',11,'#334155');
  s+=`<line x1="${e85p(midX)}" y1="${e85p(midY-52)}" x2="${e85p(midX)}" y2="${e85p(midY+18)}" stroke="#94a3b8" stroke-width="1" stroke-dasharray="4 4"/>`;
  s+=e85t(midX-12,midY-62,`中点 s2 = ${e85p(F.s2)} cm`,11,'#64748b','end');
  s+=`<g data-e85-cart="1"><rect x="${e85p(carX-20)}" y="${e85p(carY-30)}" width="40" height="20" rx="4" fill="#2563eb" stroke="#1e3a8a" stroke-width="1.6"/>`
    +`<circle cx="${e85p(carX-11)}" cy="${e85p(carY-8)}" r="5" fill="#1e293b"/>`
    +`<circle cx="${e85p(carX+11)}" cy="${e85p(carY-8)}" r="5" fill="#1e293b"/></g>`;
  s+=`<circle data-e85-stopwatch="1" cx="810" cy="220" r="50" fill="#f8fafc" stroke="#475569" stroke-width="2"/>`;
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6;
    s+=`<line x1="${e85p(810+42*Math.sin(a))}" y1="${e85p(220-42*Math.cos(a))}"`
      +` x2="${e85p(810+48*Math.sin(a))}" y2="${e85p(220-48*Math.cos(a))}" stroke="#94a3b8" stroke-width="1"/>`;
  }
  const na=((MO?MO.clock:F.t)/30)*2*Math.PI-Math.PI/2;
  s+=`<line x1="810" y1="220" x2="${e85p(810+38*Math.cos(na))}" y2="${e85p(220+38*Math.sin(na))}" stroke="#dc2626" stroke-width="2.4"/>`;
  s+=e85t(810,292,`停表 t = ${e85p(MO?MO.liveT:F.t)} s`,12,'#334155','middle','700');
  s+=e85card(24,110,236,124,'这一段的读数',[
    `全程 v1 = ${F.v1} m/s`,`上半段 v2 = ${F.v2} m/s`,`下半段 v3 = ${F.v3} m/s`,
    F.error==='none'?'s3=s1−s2，t3=t1−t2':F.errorName],F.error==='none'?'blue':'warn');
  s+=e85status(F);
  s+=e85notice(F.demo);
  return s+'</g>';
}
registerElement('speedRig',{
  name:'测量物体运动的速度装置（斜面／金属片／刻度尺／停表）',solveKind:'speedMeasure',
  desc:E85_TB.speed.slice(0,64),
  icon:'<path d="M-52 22 L44 -18" stroke="#b45309" stroke-width="6" fill="none"/>'
    +'<rect x="-16" y="-24" width="24" height="14" rx="3" fill="#2563eb"/>'
    +'<rect x="42" y="-26" width="6" height="36" fill="#64748b"/>',
  hitFirst:true,absoluteLayout:true,hit:{w:930,h:560,dx:10,dy:20},paint:speedRigPaint
});

/* ---------- 3.1 实验 用温度计测量水的温度 ---------- */
function temperatureRigPaint(c,view){
  const F=(view&&view.frame)||M.temperatureMeasureFrame({}),G=F.geom||{};
  const cx=G.cupX||330,cy=G.cupY||150,cw=G.cupW||260,ch=G.cupH||260;
  const sx=G.stemX||460,top=G.scaleTop||90,bot=G.scaleBottom||330;
  /* 液柱高度按读数在量程内线性折算；读数与刻度都由同一帧给 */
  const MO=F.motion||null;
  /* 液柱高度由这一帧的示数折算：等示数稳定的过程看得见，读数卡仍给最终读数 */
  const hh=((MO?MO.liveReadout:F.readout)-(-10))/(110-(-10))*(bot-top);
  const ly=bot-hh;
  const bulbY=F.place==='partial'?cy+40:F.place==='bottom'?cy+ch-18:cy+150;
  const stemX=F.place==='side'?cx+cw-18:F.place==='bottom'?cx+30:sx;
  let s=`<g data-e85-temperature="1" data-e85-water="${F.water}" data-e85-place="${F.place}"`
    +` data-e85-view="${F.view}" data-e85-readout="${F.readout}" data-e85-record-ok="${F.recordOk?1:0}"`
    +(MO?` data-e85-motion="${MO.phase}" data-e85-live-readout="${MO.liveReadout}"`:``)+`>`;
  s+=e85t(24,32,'实验 用温度计测量水的温度 · 人教版 2024 八上 3.1',16,'#1e293b','','700');
  s+=e85t(24,54,'冷水／温水／热水先估测再测量；会估、会认、会放、会读、会记，读数不用估读但不能漏单位',11,'#64748b');
  s+=e85steps([{k:'cold',n:'① 冷水'},{k:'warm',n:'② 温水'},{k:'hot',n:'③ 热水'},
    {k:'bad',n:'✗ 错误做法对照'}],F.recordOk?F.water:'bad',68);
  /* 烧杯与三色水 */
  s+=`<rect data-e85-cup="1" x="${cx}" y="${cy}" width="${cw}" height="${ch}" rx="8"`
    +` fill="#ffffff" fill-opacity=".65" stroke="#64748b" stroke-width="2"/>`;
  s+=`<rect x="${cx+3}" y="${cy+60}" width="${cw-6}" height="${ch-63}" rx="4" fill="${F.color}" fill-opacity=".75"/>`;
  s+=`<line x1="${cx+3}" y1="${cy+60}" x2="${cx+cw-3}" y2="${cy+60}" stroke="#38bdf8" stroke-width="1.6"/>`;
  s+=e85t(cx+16,cy+26,F.waterName+'（估测 '+e85p(F.estimate)+' ℃）',12,'#334155','','700');
  /* 温度计：玻璃管、刻度、液柱、玻璃泡 */
  s+=`<rect data-e85-thermometer="1" x="${stemX-9}" y="${top-30}" width="18" height="${bot-top+56}" rx="9"`
    +` fill="#ffffff" fill-opacity=".9" stroke="#475569" stroke-width="1.6"/>`;
  for(let i=0;i<=12;i++){
    const ty=top+i*(bot-top)/12;
    s+=`<line x1="${stemX+9}" y1="${e85p(ty)}" x2="${stemX+22}" y2="${e85p(ty)}" stroke="#64748b" stroke-width="1"/>`;
  }
  s+=`<rect data-e85-column="1" x="${stemX-3.5}" y="${e85p(ly)}" width="7" height="${e85p(bot-ly+26)}" rx="3" fill="#dc2626"/>`;
  s+=`<circle data-e85-bulb="1" cx="${stemX}" cy="${bulbY}" r="11" fill="#dc2626" stroke="#991b1b" stroke-width="1.4"/>`;
  s+=e85t(stemX+30,top+30,'量程 −10～110 ℃',10.5,'#64748b');
  s+=e85t(stemX+30,top+48,'分度值 1 ℃',10.5,'#64748b');
  /* 视线：平视／俯视／仰视 */
  const ey=F.view==='above'?ly-70:F.view==='below'?ly+70:ly;
  s+=`<line data-e85-sight="1" x1="${stemX+24}" y1="${e85p(ly)}" x2="690" y2="${e85p(ey)}"`
    +` stroke="${F.view==='level'?'#16a34a':'#dc2626'}" stroke-width="1.8" stroke-dasharray="6 4"/>`;
  s+=`<g data-e85-eye="1"><ellipse cx="700" cy="${e85p(ey)}" rx="15" ry="9" fill="#fff" stroke="#475569" stroke-width="1.6"/>`
    +`<circle cx="700" cy="${e85p(ey)}" r="4.4" fill="#1e293b"/></g>`;
  s+=e85t(700,ey+26,F.view==='level'?'视线与液面相平':F.view==='above'?'俯视':'仰视',11,'#475569','middle');
  /* 现象卡 */
  s+=e85card(700,330,236,124,'这一步看到什么',[
    `估测 ${e85p(F.estimate)} ℃`,`测量 ${F.readout} ℃${F.unit==='with'?' ℃':'（漏单位）'}`,
    `估测与示意真值差 ${e85p(F.estimateGap)} ℃`,F.recordOk?'读数规则都做对了':F.errorKind.slice(0,22)],
    F.recordOk?'blue':'warn');
  s+=e85status(F);
  s+=e85notice(F.demo);
  return s+'</g>';
}
registerElement('temperatureRig',{
  name:'用温度计测量水的温度装置（烧杯／冷水温水热水／实验室温度计／视线）',solveKind:'temperatureMeasure',
  desc:E85_TB.temperature.slice(0,64),
  icon:'<rect x="-40" y="-20" width="80" height="56" rx="6" fill="#bae6fd" stroke="#64748b"/>'
    +'<rect x="-5" y="-46" width="10" height="70" rx="5" fill="#fff" stroke="#475569"/>'
    +'<rect x="-2" y="-8" width="4" height="30" fill="#dc2626"/><circle cx="0" cy="26" r="7" fill="#dc2626"/>',
  hitFirst:true,absoluteLayout:true,hit:{w:930,h:560,dx:10,dy:20},paint:temperatureRigPaint
});

/* ---------- 6.1 用天平测量固体和液体的质量 ---------- */
function balanceMeasureRigPaint(c,view){
  const F=(view&&view.frame)||M.balanceMeasureFrame({});
  const cx=470,by=380,py=300,dx=180;
  const MO=F.motion||null;
  /* 🔴 第八十八节：这一帧的器材状态由内核 rig 给（静止帧 F.rig、过程帧 MO.rig），
   * 画法只读不算。盘上物品必须进 data-e85-beam 同一个 rotate 组，才不会悬在半空。 */
  const R=(MO&&MO.rig)||F.rig||{tilt:e85cl(-F.diff*1.6,-12,12),pointer:0,
    riderAt:F.rider,hasObject:true,hasWeights:true,weightCount:Math.max(1,Math.min(4,Math.round(F.weights/20))),
    nut:0,boxOpen:false,label:'',step:F.step};
  const tilt=R.tilt,stepLabel=String(R.label||'');
  let s=`<g data-e85-balance="1" data-e85-object="${F.object}" data-e85-step="${F.step}"`
    +` data-e85-measured="${F.measured}" data-e85-balanced="${F.balanced?1:0}" data-e85-error="${F.error}"`
    +` data-e85-rig-tilt="${e85p(tilt)}" data-e85-rig-load="${R.hasObject?1:0}" data-e85-rig-rider="${e85p(R.riderAt)}"`
    +` data-e85-rig-nut="${e85p(R.nut)}" data-e85-rig-box="${R.boxOpen?1:0}"`
    +(MO?` data-e85-motion="${MO.phase}" data-e85-tilt="${MO.tilt}"`:``)+`>`;
  s+=e85t(24,32,'用天平测量固体和液体的质量 · 人教版 2024 八上 6.1',16,'#1e293b','','700');
  s+=e85t(24,54,'一放、二拨、三调、四称、五读、六整；左物右码，测液体用 m=m2−m1 的差值法',11,'#64748b');
  s+=e85steps([{k:'place',n:'一放 水平'},{k:'zero',n:'二拨 归零'},{k:'adjust',n:'三调 平衡'},
    {k:'weigh',n:'四称 砝码'},{k:'read',n:'五读 加游码'},{k:'tidy',n:'六整 归盒'}],F.step,68);
  /* 天平底座、立柱、横梁（倾斜由这一帧的 rig 给）、指针、分度盘、两托盘 */
  s+=`<rect data-e85-base="1" x="${cx-230}" y="${by}" width="460" height="24" rx="4" fill="#e2e8f0" stroke="#475569" stroke-width="1.6"/>`;
  s+=`<rect x="${cx-9}" y="${py-30}" width="18" height="${by-py+30}" fill="#cbd5e1" stroke="#475569" stroke-width="1.4"/>`;
  /* 🔴 第八十八节：左盘物体、右盘砝码、平衡螺母与横梁／托盘进同一个 rotate 组。
   * 修复前它们画在组外固定坐标，横梁转 -11.7° 时橡皮和砝码一像素都不动，悬在半空。 */
  let beam=`<rect x="${cx-220}" y="${py-6}" width="440" height="12" rx="4" fill="#94a3b8" stroke="#475569" stroke-width="1.6"/>`
    +`<line x1="${cx-dx}" y1="${py}" x2="${cx-dx}" y2="${py+52}" stroke="#64748b" stroke-width="2"/>`
    +`<line x1="${cx+dx}" y1="${py}" x2="${cx+dx}" y2="${py+52}" stroke="#64748b" stroke-width="2"/>`
    +`<ellipse data-e85-pan="left" cx="${cx-dx}" cy="${py+52}" rx="72" ry="12" fill="#e2e8f0" stroke="#475569" stroke-width="1.6"/>`
    +`<ellipse data-e85-pan="right" cx="${cx+dx}" cy="${py+52}" rx="72" ry="12" fill="#e2e8f0" stroke="#475569" stroke-width="1.6"/>`;
  const nutDx=e85p(R.nut*14);
  beam+=`<rect data-e85-nut="0" x="${e85p(cx-224+nutDx)}" y="${py-11}" width="14" height="22" rx="4" fill="#fbbf24" stroke="#b45309" stroke-width="1.4"/>`
    +`<rect data-e85-nut="1" x="${e85p(cx+210-nutDx)}" y="${py-11}" width="14" height="22" rx="4" fill="#fbbf24" stroke="#b45309" stroke-width="1.4"/>`;
  let load='';
  const ox=cx-dx;
  if(R.hasObject){
    if(F.object==='eraser'||F.object==='pencil'){
      load+=`<rect data-e85-object-shape="1" x="${ox-34}" y="${py+14}" width="68" height="26" rx="5"`
        +` fill="${F.object==='eraser'?'#fca5a5':'#fbbf24'}" stroke="#b45309" stroke-width="1.6"/>`;
    }else{
      load+=`<rect data-e85-object-shape="1" x="${ox-36}" y="${py-2}" width="72" height="42" rx="5" fill="#ffffff" fill-opacity=".8" stroke="#64748b" stroke-width="1.6"/>`;
      if(F.object==='beakerWater')
        load+=`<rect x="${ox-33}" y="${py+12}" width="66" height="25" fill="#7dd3fc" fill-opacity=".8"/>`;
    }
  }
  if(R.hasWeights){
    for(let i=0;i<R.weightCount;i++)
      load+=`<rect data-e85-weight="${i}" x="${cx+dx-24+i*14}" y="${py+18-i*5}" width="12" height="${22+i*5}" rx="2" fill="#94a3b8" stroke="#475569" stroke-width="1.2"/>`;
  }
  s+=`<g data-e85-beam="1" transform="rotate(${e85p(tilt)} ${cx} ${py})">`
    +beam+`<g data-e85-pan-load="1" data-e85-load="${R.hasObject?1:0}">`+load+`</g></g>`;
  s+=`<path d="M ${cx-34} ${py-70} Q ${cx} ${py-92} ${cx+34} ${py-70}" fill="none" stroke="#94a3b8" stroke-width="2"/>`;
  s+=`<line data-e85-pointer="1" x1="${cx}" y1="${py-8}" x2="${e85p(cx+R.pointer)}" y2="${py-72}" stroke="#dc2626" stroke-width="2.4"/>`;
  /* 盘下文字是图例，跟着这一步有没有放物体，不随横梁歪斜 */
  if(R.hasObject){
    s+=e85t(ox,by+40,F.objectName.slice(0,14),11,'#334155','middle','700');
    s+=e85t(cx+dx,by+40,`砝码 ${e85p(F.weights)} g`,11,'#334155','middle');
  }
  /* 六整：砝码真的收进砝码盒，不是只把标签改成「归盒」 */
  if(R.boxOpen){
    const wn=Math.max(1,Math.min(4,Math.round(F.weights/20)));
    let box=`<g data-e85-weight-box="1">`
      +e85t(823,132,'六整：砝码归盒（镊子夹取）',10.5,'#0f766e','middle')
      +`<rect x="748" y="140" width="150" height="78" rx="6" fill="#f8fafc" stroke="#64748b" stroke-width="1.4"/>`;
    for(let i=0;i<wn;i++)
      box+=`<rect data-e85-box-weight="${i}" x="${764+i*30}" y="172" width="22" height="26" rx="2" fill="#94a3b8" stroke="#475569" stroke-width="1.2"/>`;
    s+=box+`</g>`;
  }
  /* 标尺与游码：位置读这一帧的 rig.riderAt，课本读数仍由状态栏给 */
  s+=`<rect data-e85-scale="1" x="${cx-120}" y="${by-46}" width="240" height="14" rx="3" fill="#f8fafc" stroke="#64748b" stroke-width="1.4"/>`;
  for(let i=0;i<=10;i++)
    s+=`<line x1="${cx-120+i*24}" y1="${by-46}" x2="${cx-120+i*24}" y2="${by-38}" stroke="#94a3b8" stroke-width="1"/>`;
  s+=`<rect data-e85-rider="1" x="${e85p(cx-120+R.riderAt/5*240-6)}" y="${by-52}" width="12" height="26" rx="2" fill="#f59e0b" stroke="#b45309" stroke-width="1.2"/>`;
  /* 说明移到左侧空白：原来放 (510,260)，横梁一倾斜就被斜梁和右端螺母压住。 */
  s+=e85t(24,278,`游码标尺（感量 0.1 g，称量 100 g）`,11,'#475569');
  /* 这一步用的器材／做的动作示意卡（右上空白，不压标尺、立柱、托盘、底座）。
   * 二拨／四称用镊子，五读是「读游码左端对应质量」，画一小段标尺加红线。 */
  if(R.tool){
    const icon=R.tool.indexOf('镊子')>=0
      ?`<path d="M 772 158 l 6 20 M 790 158 l -6 20 M 778 178 l 6 0" fill="none" stroke="#0f766e" stroke-width="2"/>`
      :`<rect x="768" y="166" width="28" height="10" rx="2" fill="#f8fafc" stroke="#0f766e" stroke-width="1.2"/>`
        +`<rect x="782" y="160" width="7" height="16" rx="1" fill="#f59e0b" stroke="#b45309" stroke-width="1"/>`
        +`<line x1="782" y1="158" x2="782" y2="180" stroke="#dc2626" stroke-width="1.4"/>`;
    s+=`<g data-e85-rig-tool="1" data-e85-tool="${R.tool}" data-e85-tool-note="${R.toolNote||''}">`
      +`<rect x="748" y="140" width="150" height="62" rx="6" fill="#f0fdfa" stroke="#0f766e" stroke-width="1.2"/>`
      +icon+e85t(846,164,R.tool,10,'#0f766e','middle')
      +e85t(823,190,R.toolNote||'',9.5,'#475569','middle')+`</g>`;
  }
  if(stepLabel)s+=`<text data-e85-step-hint="1" x="24" y="258" font-size="11" fill="#0f766e">${stepLabel.slice(0,36)}</text>`;
  /* 现象卡 */
  s+=e85card(24,110,236,124,'这一步看到什么',[
    `${F.objectName.slice(0,14)}`,`砝码＋游码 = ${F.measured} g`,
    F.balanced?'横梁水平平衡':'横梁未平衡',
    F.recordOk?'液体：m2−m1 = '+F.liquidMass+' g':F.errorName.slice(0,20)],F.recordOk?'blue':'warn');
  s+=e85status(F);
  s+=e85notice(F.demo);
  return s+'</g>';
}
registerElement('balanceMeasureRig',{
  name:'用天平测量固体和液体质量装置（托盘天平／砝码／游码／烧杯）',solveKind:'balanceMeasure',
  desc:E85_TB.balance.slice(0,64),
  icon:'<rect x="-46" y="18" width="92" height="10" rx="3" fill="#94a3b8"/>'
    +'<rect x="-44" y="-4" width="88" height="7" rx="3" fill="#cbd5e1"/>'
    +'<ellipse cx="-30" cy="10" rx="14" ry="4" fill="#e2e8f0"/>'
    +'<ellipse cx="30" cy="10" rx="14" ry="4" fill="#e2e8f0"/>',
  hitFirst:true,absoluteLayout:true,hit:{w:930,h:560,dx:10,dy:20},paint:balanceMeasureRigPaint
});

/* ---------- 6.2 探究同种物质的质量与体积的关系 ---------- */
function massVolumeRigPaint(c,view){
  const F=(view&&view.frame)||M.massVolumeFrame({}),MAT=M.MASS_VOLUME_VIEW.materials;
  const gx=110,gy=430,gw=500,gh=300;
  const X=v=>gx+v/50*gw,Y=m=>gy-m/420*gh;
  const MO=F.motion||null;
  let s=`<g data-e85-mass-volume="1" data-e85-material="${F.material}" data-e85-piece="${F.piece}"`
    +` data-e85-v="${F.v}" data-e85-m="${F.m}" data-e85-ratio="${F.ratio}"`
    +(MO?` data-e85-motion="${MO.phase}" data-e85-shown="${MO.shown}"`:``)+`>`;
  s+=e85t(24,32,'探究同种物质的质量与体积的关系 · 人教版 2024 八上 6.2',16,'#1e293b','','700');
  s+=e85t(24,54,'大小不同的规则铝块逐块测 m、用刻度尺量长宽高算 V、算 m/V，再以 V 为横轴 m 为纵轴描点',11,'#64748b');
  /* m-V 坐标系：每种物质一条描点连线，斜率＝该物质密度 */
  s+=`<rect x="${gx}" y="${gy-gh}" width="${gw}" height="${gh}" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.4"/>`;
  for(let i=1;i<=5;i++){
    s+=`<line x1="${gx+i*gw/5}" y1="${gy-gh}" x2="${gx+i*gw/5}" y2="${gy}" stroke="#e2e8f0" stroke-width="1"/>`
      +`<line x1="${gx}" y1="${gy-i*gh/5}" x2="${gx+gw}" y2="${gy-i*gh/5}" stroke="#e2e8f0" stroke-width="1"/>`;
  }
  s+=`<line x1="${gx}" y1="${gy}" x2="${gx+gw}" y2="${gy}" stroke="#475569" stroke-width="2"/>`
    +`<line x1="${gx}" y1="${gy}" x2="${gx}" y2="${gy-gh}" stroke="#475569" stroke-width="2"/>`;
  s+=e85t(gx+gw/2,gy+24,'体积 V / cm³',11,'#475569','middle');
  s+=e85t(gx-14,gy-gh/2,'质量 m / g',11,'#475569','end');
  s+=e85t(gx-8,gy+16,'0',10.5,'#64748b','end');
  Object.keys(MAT).forEach(k=>{
    const o=MAT[k],raw=o.raw||M.MASS_VOLUME_VIEW.volumes.map(v=>[v,Math.round(o.rho*v*10)/10]);
    /* 教材「逐块算 m/V、再描点连线」：过程帧给到第几块，点就出现到第几个，
       连线末端按同一相位插值生长；静止时仍画全套点线，画面一字不变。 */
    const grow=MO&&k===F.material;
    const shown= grow?raw.slice(0,MO.shown):raw;
    let pts=shown.map(([v,m])=>`${e85p(X(v))},${e85p(Y(m))}`).join(' ');
    if(grow&&MO.shown<raw.length){
      const a=shown[shown.length-1],b2=raw[MO.shown];
      const t=e85cl(MO.lineU*raw.length-(MO.shown-1),0,1);
      pts+=` ${e85p(X(a[0]+(b2[0]-a[0])*t))},${e85p(Y(a[1]+(b2[1]-a[1])*t))}`;
    }
    s+=`<polyline data-e85-line="${k}" points="${pts}" fill="none" stroke="${o.color}" stroke-width="${k===F.material?3:1.6}"`
      +` stroke-opacity="${k===F.material?1:.65}"/>`;
    shown.forEach(([v,m],i)=>{
      s+=`<circle data-e85-point="${k}-${i}" cx="${e85p(X(v))}" cy="${e85p(Y(m))}" r="${k===F.material&&F.piece===i?6:3.4}"`
        +` fill="${o.color}" stroke="#475569" stroke-width="1"/>`;
    });
    s+=e85t(gx+gw+8,e85p(Y(o.rho*50))+4,o.name,10.5,'#475569');
  });
  /* 当前这块长方体：体积决定边长，示意不冒充真实尺寸 */
  const side=26+F.v*0.85;
  s+=`<g data-e85-block="1"><rect x="700" y="160" width="${e85p(side)}" height="${e85p(side*0.7)}" rx="4"`
    +` fill="${MAT[F.material].color}" stroke="#475569" stroke-width="1.6"/>`
    +`<line x1="700" y1="160" x2="730" y2="140" stroke="#64748b" stroke-width="1"/>`
    +`<line x1="${e85p(700+side)}" y1="160" x2="${e85p(730+side)}" y2="140" stroke="#64748b" stroke-width="1"/></g>`;
  s+=e85t(700,300,`${F.materialName}${F.pieceName}：V=${F.v} cm³`,12,'#334155','','700');
  s+=e85card(700,330,236,124,'这一步的 m 与 V',[
    `质量 m = ${F.m} g`,`体积 V = ${F.v} cm³`,
    F.ratio==null?'体积为零，不取比值':'m/V = '+F.ratio+' g/cm³',
    '逐块算比值，再描点连线'],'blue');
  s+=e85status(F);
  s+=e85notice(F.demo);
  return s+'</g>';
}
registerElement('massVolumeRig',{
  name:'探究质量与体积关系装置（规则金属块／天平／刻度尺／m-V 描点图）',solveKind:'massVolume',
  desc:E85_TB.massVolume.slice(0,64),
  icon:'<rect x="-36" y="-12" width="72" height="36" rx="3" fill="#93c5fd" stroke="#475569"/>'
    +'<line x1="-40" y1="30" x2="40" y2="30" stroke="#475569"/>'
    +'<line x1="-36" y1="30" x2="36" y2="-18" stroke="#2563eb" stroke-width="2"/>',
  hitFirst:true,absoluteLayout:true,hit:{w:930,h:560,dx:10,dy:20},paint:massVolumeRigPaint
});

/* ---------- 6.3 测量液体和固体的密度 ---------- */
function densityRigPaint(c,view){
  const F=(view&&view.frame)||M.densityMeasureFrame({}),G=F.geom||{};
  const brine=F.sample==='brine';
  const cx=160,cy=180,cw=210,ch=200;
  const gx=760,gy=140,gh=280;
  const MO=F.motion||null;
  /* 🔴 第九十一节：液面只读同一份规则帧。盐水动画读 fill 比例；固体四步
   * 读这一帧的 levelAt（0／V1／V2），静止与动画终态是同一份画面。 */
  const R=(MO&&MO.rig)||F.rig||null;
  const lvNow=brine?(MO?MO.fill*100:(F.V||50)):(R?R.levelAt:(F.V||50));
  const level=gy+gh-lvNow/100*gh;
  const eyeY=F.eye==='above'?level-56:F.eye==='below'?level+56:level;
  let s=`<g data-e85-density="1" data-e85-sample="${F.sample}" data-e85-step="${F.step}"`
    +` data-e85-eye="${F.eye}" data-e85-order="${F.order}" data-e85-rho="${F.rho}" data-e85-record-ok="${F.recordOk?1:0}"`
    +(R&&!brine?` data-e85-stone-u="${e85p(R.stoneU)}" data-e85-level-at="${e85p(R.levelAt)}"`
      +` data-e85-cube-side="${R.cubeSide}"`:``)
    +(MO?` data-e85-motion="${MO.phase}" data-e85-fill="${MO.fill}"`:``)+`>`;
  s+=e85t(24,32,'测量液体和固体的密度 · 人教版 2024 八上 6.3',16,'#1e293b','','700');
  s+=e85t(24,54,brine?'盐水：m1 → 倒出 V → m2，量筒中盐水质量 m=m1−m2，ρ=m/V'
    :'不吸水的小石块（画成规整方形便于看清浸没）：天平先测 m，排水法 V=V2−V1，ρ=m/V',11,'#64748b');
  if(!brine&&R)
    s+=`<g data-e85-rig-label="1">`+e85t(24,118,R.label,11,'#0f766e','','600')+`</g>`;
  s+=e85steps(brine
    ?[{k:'m1',n:'① 称 m1'},{k:'pour',n:'② 倒出读 V'},{k:'m2',n:'③ 称 m2'},{k:'calc',n:'④ 算 ρ'}]
    :[{k:'m',n:'① 称石块 m'},{k:'V1',n:'② 读 V1'},{k:'V2',n:'③ 浸没读 V2'},{k:'calc',n:'④ 算 ρ'}],F.step,68);
  /* 烧杯＋盐水／水 */
  s+=`<rect data-e85-beaker="1" x="${cx}" y="${cy}" width="${cw}" height="${ch}" rx="6" fill="#ffffff" fill-opacity=".7" stroke="#64748b" stroke-width="2"/>`;
  /* 倒进量筒后烧杯里的水要变少，不能一直画成满杯 */
  const waterTop=brine?cy+60
    :(R&&R.step==='m'?cy+60:R&&R.step==='V1'?cy+86:cy+110);
  s+=`<rect data-e85-beaker-water="1" x="${cx+4}" y="${e85p(waterTop)}"`
    +` width="${cw-8}" height="${e85p(cy+ch-4-waterTop)}" rx="3"`
    +` fill="${brine?'#fde68a':'#7dd3fc'}" fill-opacity=".8"/>`;
  s+=e85t(cx+cw/2,cy+34,brine?'烧杯和盐水（m1、m2）'
    :(R&&R.step==='m'?'水（还没倒进量筒）':R&&R.step==='V1'?'正在往量筒里倒水':'水已倒入量筒'),
    11,'#334155','middle','700');
  /* 第九十一节：石块不再从烧杯横飞到量筒，四步位置统一由 rig.stoneU 给。
   * ①称质量这一步给一块托盘，让方形石块真的「放在天平上」而不是悬空。 */
  if(!brine&&R&&R.step==='m')
    s+=`<g data-e85-stone-pan="1">`
      +`<path d="M 522 176 H 598 L 592 188 H 528 Z" fill="#e2e8f0" stroke="#64748b" stroke-width="1.6"/>`
      +`<line x1="560" y1="188" x2="560" y2="198" stroke="#64748b" stroke-width="2"/>`
      +e85t(610,182,'天平左盘',9.5,'#475569')+`</g>`;
  /* 天平示意（读数牌） */
  s+=`<rect data-e85-scale="1" x="440" y="200" width="240" height="96" rx="8" fill="#f8fafc" stroke="#94a3b8" stroke-width="1.6"/>`;
  s+=e85t(560,230,'托盘天平读数',12,'#334155','middle','700');
  s+=e85t(560,258,brine?`m1−m2 = ${F.m} g`:`石块 m = ${F.m} g`,13,'#b45309','middle');
  s+=e85t(560,280,`ρ = m/V = ${F.rho} g/cm³`,11,'#475569','middle');
  /* 量筒＋液面＋刻度＋视线 */
  s+=`<rect data-e85-cylinder="1" x="${gx}" y="${gy}" width="86" height="${gh}" rx="4" fill="#ffffff" fill-opacity=".7" stroke="#475569" stroke-width="2"/>`;
  for(let i=0;i<=10;i++){
    const ty=gy+i*gh/10;
    s+=`<line x1="${gx+60}" y1="${e85p(ty)}" x2="${gx+84}" y2="${e85p(ty)}" stroke="#64748b" stroke-width="1"/>`;
  }
  s+=`<rect data-e85-level="1" x="${gx+3}" y="${e85p(level)}" width="80" height="${e85p(gy+gh-level)}"`
    +` fill="${brine?'#fde68a':'#7dd3fc'}" fill-opacity=".85"/>`;
  s+=`<line x1="${gx+3}" y1="${e85p(level)}" x2="${gx+83}" y2="${e85p(level)}" stroke="#0284c7" stroke-width="2"/>`;
  s+=e85t(gx+43,gy+gh+22,brine?`盐水 V = ${F.V} cm³`:`V2−V1 = ${F.V} cm³`,11,'#334155','middle');
  s+=`<line data-e85-sight="1" x1="${gx+86}" y1="${e85p(level)}" x2="920" y2="${e85p(eyeY)}"`
    +` stroke="${F.eye==='level'?'#16a34a':'#dc2626'}" stroke-width="1.8" stroke-dasharray="6 4"/>`;
  s+=`<g data-e85-eye="1"><ellipse cx="928" cy="${e85p(eyeY)}" rx="14" ry="8" fill="#fff" stroke="#475569" stroke-width="1.6"/>`
    +`<circle cx="928" cy="${e85p(eyeY)}" r="4" fill="#1e293b"/></g>`;
  s+=e85t(928,eyeY+26,F.eye==='level'?'平视':F.eye==='above'?'俯视':'仰视',11,'#475569','middle');
  /* ---------- 第九十一节：小石块四步的器材状态 ----------
   * 石块画成规整方形块（正方体感）便于看清浸没和排开多少水；位置只由
   * rig.stoneU 插值：0 天平上称质量 → 1 量筒外待放入 → 2 细线拴住浸没。
   * 等效边长 a=∛V 是反推的课堂示意对照，教材 6.3 图 6.3-3 用排水法，
   * a 不参与 ρ=m/V 的计算，卡上写明，不许冒充教材实测数据。 */
  if(!brine&&R){
    const v1Y=gy+gh-(R.V1||0)/100*gh;
    if(R.showV1Mark){
      /* 起始液面线画在量筒左沿外，避免虚线穿过水中的方形石块 */
      s+=`<g data-e85-v1-mark="1" data-e85-v1="${R.V1}">`
        +`<line data-e85-v1-line="1" x1="${gx-16}" y1="${e85p(v1Y)}" x2="${gx+3}" y2="${e85p(v1Y)}"`
        +` stroke="#b45309" stroke-width="1.6" stroke-dasharray="5 4"/>`
        +e85t(gx-24,v1Y+4,`V1=${R.V1}`,10.5,'#b45309','end')+`</g>`;
    }
    const u=Math.max(0,Math.min(2,R.stoneU)),mix=(a,b,t)=>a+(b-a)*t;
    const P0=[560,160],P1=[700,240],P2=[803,level+45];
    const A=u<=1?P0:P1,B=u<=1?P1:P2,t=u<=1?u:u-1;
    const px=mix(A[0],B[0],t),py=mix(A[1],B[1],t),side=32,off=8;
    if(R.thread)
      s+=`<g data-e85-thread="1" data-e85-thread-u="${e85p(u)}">`
        +`<line x1="${e85p(px)}" y1="122" x2="${e85p(px)}" y2="${e85p(py-side/2-off)}"`
        +` stroke="#92400e" stroke-width="1.6"/>`
        +`<rect x="${e85p(px-5)}" y="118" width="10" height="8" rx="2" fill="#92400e"/>`
        +e85t(px+10,132,'细线',9.5,'#92400e')+`</g>`;
    s+=`<g data-e85-stone="1" data-e85-cube="1" data-e85-stone-u="${e85p(u)}"`
      +` data-e85-stone-x="${e85p(px)}" data-e85-stone-y="${e85p(py)}"`
      +` data-e85-stone-side="${R.cubeSide}" data-e85-immersed="${u>=1.98?1:0}">`
      +`<path d="M ${e85p(px-side/2)} ${e85p(py-side/2)} l ${off} -${off} h ${side} l -${off} ${off} z"`
      +` fill="#e2e8f0" stroke="#475569" stroke-width="1.4"/>`
      +`<rect x="${e85p(px-side/2)}" y="${e85p(py-side/2)}" width="${side}" height="${side}"`
      +` rx="1" fill="#cbd5e1" stroke="#475569" stroke-width="1.6"/>`
      +`<path d="M ${e85p(px+side/2)} ${e85p(py-side/2)} l ${off} -${off} v ${side} l -${off} ${off} z"`
      +` fill="#94a3b8" stroke="#475569" stroke-width="1.4"/>`
      +e85t(px,py+5,'a',12,'#334155','middle','700')+`</g>`;
    /* ④算 ρ 才把等效边长写出来，前三步不提前给数值；高亮要真的改画面 */
    const hi=!!R.showCube;
    s+=`<g data-e85-cube-card="1" data-e85-cube-hi="${hi?1:0}">`
      +`<rect x="24" y="400" width="400" height="80" rx="8"`
      +` fill="${hi?'#ecfdf5':'#f0fdfa'}" stroke="#0f766e" stroke-width="${hi?2.4:1.4}"/>`
      +e85t(36,424,'方形石块 · 等效边长对照（课堂示意）',11.5,'#0f766e','','700')
      +e85t(36,446,hi?`a = ∛V = ${R.cubeSide} cm，a³ ≈ ${R.cubeV} cm³`
        :'a = ∛V（测出 V 后再对照，先别急着算）',11,'#334155')
      +e85t(36,468,'教材仍用排水法 V=V2−V1，边长只作对照，不参与 ρ=m/V',10.5,'#64748b')+`</g>`;
  }
  /* 现象卡 */
  s+=e85card(440,330,236,124,'这一步看到什么',[
    brine?`m = ${F.m} g，V = ${F.V} cm³`:`m = ${F.m} g，V = ${F.V} cm³`,
    `ρ = ${F.rho} g/cm³`,`按教材顺序得 ${F.base} g/cm³`,
    F.recordOk?'顺序与视线都对':F.errorKind.slice(0,20)],F.recordOk?'blue':'warn');
  s+=e85status(F);
  s+=e85notice(F.demo);
  return s+'</g>';
}
registerElement('densityRig',{
  name:'测量液体和固体密度装置（盐水差值法／小石块排水法／量筒／天平）',solveKind:'densityMeasure',
  desc:E85_TB.density.slice(0,64),
  icon:'<rect x="-30" y="-40" width="46" height="80" rx="3" fill="#fde68a" stroke="#475569"/>'
    +'<rect x="14" y="-44" width="22" height="88" rx="2" fill="#fff" stroke="#475569"/>'
    +'<rect x="16" y="0" width="18" height="42" fill="#7dd3fc"/>',
  hitFirst:true,absoluteLayout:true,hit:{w:930,h:560,dx:10,dy:20},paint:densityRigPaint
});


/* ============ 第八十七节 V 层：人教版 2024 八下 7.1《力》两条教材演示 ============
 * 实验台页与自由搭建元件库共用同一份 paint()/icon()；画法只读内核那一帧，
 * 只有过程帧带 motion 才覆盖动态坐标，静止态与终态是同一份画面。 */
const E87_TB=M.F87_TEXTBOOK,E87_RULE=M.F87_RULE;

/* ---------- 7.1 图 7.1-4 小铁球受到磁体的作用 ---------- */
function magnetBallRigPaint(c,view){
  const F=(view&&view.frame)||M.magnetBallFrame({});
  const G=F.geom||M.MAGNET_BALL_VIEW.geom;
  const MO=F.motion||null;
  const bx=e85cl(MO?MO.x:F.x,30,930),by=e85cl(MO?MO.y:F.y,130,470);
  const trail=(MO?MO.trail:F.trail)||[[bx,by]];
  const sp=MO?MO.finalSpeed:F.speed,turn=MO?MO.finalTurn:F.turn;
  const refX=e85cl(MO?MO.refX:(F.refX||G.x0),30,930);
  const ang=MO?MO.angle:F.angle;
  const fx=MO?MO.fx:F.fx,fy=MO?MO.fy:F.fy;
  const mag=G.mag||null;
  const dx=G.deskX,dw=G.deskW,top=G.y0+14;
  let s=`<g data-f87-magnet-ball="1" data-f87-scene="${F.scene}" data-f87-magnet="${F.magnet}"`
    +` data-f87-ball-x="${e85p(bx)}" data-f87-ball-y="${e85p(by)}" data-f87-trail-n="${trail.length}"`
    +` data-f87-final-speed="${sp}" data-f87-turn="${turn}" data-f87-ref-x="${e85p(refX)}"`
    +` data-f87-magnet-pos="${mag?mag.join(','):'none'}"`
    +(MO?` data-f87-motion="${MO.phase}" data-f87-live-speed="${MO.speed}" data-f87-live-angle="${MO.angle}"`:``)+`>`;
  s+=e85t(24,32,'图 7.1-4 小铁球受到磁体的作用 · 人教版 2024 八下 7.1',16,'#1e293b','','700');
  s+=e85t(24,54,'磁体靠近静止的小铁球／放在运动方向／放在路径侧旁；速度与方向都由同一份 F∝1/r² 逐帧积分给出',11,'#64748b');
  s+=e85steps([{k:'rest',n:'① 静止球＋磁体靠近'},{k:'front',n:'② 正前方放磁体'},
    {k:'side',n:'③ 侧旁放磁体'},{k:'none',n:'✗ 不放磁体对照'}],F.magnet==='none'?'none':F.scene,68);
  /* 教材器材：水平桌面、让球滚下的斜面、小铁球、条形磁体 */
  s+=`<rect data-f87-desk="1" x="${dx}" y="${top}" width="${dw}" height="16" rx="3" fill="#e2e8f0" stroke="#64748b" stroke-width="1.6"/>`;
  s+=`<line x1="${dx+30}" y1="${top+16}" x2="${dx+30}" y2="${top+52}" stroke="#94a3b8" stroke-width="5"/>`;
  s+=`<line x1="${dx+dw-30}" y1="${top+16}" x2="${dx+dw-30}" y2="${top+52}" stroke="#94a3b8" stroke-width="5"/>`;
  for(let i=0;i<=14;i++){
    const tx=dx+i*dw/14;
    s+=`<line x1="${e85p(tx)}" y1="${top}" x2="${e85p(tx)}" y2="${top-7}" stroke="#94a3b8" stroke-width="1"/>`;
  }
  s+=`<path data-f87-slope="1" d="M ${G.slopeX} ${G.slopeY-30} L ${G.x0} ${G.y0} L ${G.x0+12} ${G.y0} L ${G.slopeX+12} ${G.slopeY-30} Z"`
    +` fill="#fde68a" stroke="#b45309" stroke-width="1.6"/>`;
  s+=e85t(24,350,'斜面：教材②让小铁球从斜面上滚下',10.5,'#92400e');
  /* 轨迹与无磁体对照：同一套积分，只差有没有磁体 */
  s+=`<polyline data-f87-trail="1" fill="none" stroke="#2563eb" stroke-width="2.4" stroke-dasharray="7 5"`
    +` points="${trail.map(t=>e85p(t[0])+','+e85p(t[1])).join(' ')}"/>`;
  s+=`<circle data-f87-ref-ball="1" cx="${e85p(refX)}" cy="${G.y0}" r="9" fill="none"`
    +` stroke="#94a3b8" stroke-width="1.8" stroke-dasharray="3 3"/>`;
  s+=e85t(refX,G.y0-22,'无磁体对照',10.5,'#94a3b8','middle');
  /* 条形磁体：放在运动方向或路径侧旁，位置由内核帧给 */
  if(mag){
    const mx=mag[0],my=mag[1],mw=F.scene==='side'?62:G.magnetHalfW*2,mh=F.scene==='side'?40:54;
    s+=`<g data-f87-magnet-rig="1"><rect x="${mx-mw/2}" y="${my-mh/2}" width="${mw}" height="${mh}" rx="4"`
      +` fill="#f8fafc" stroke="#334155" stroke-width="2"/>`;
    s+=`<rect x="${mx-mw/2+2}" y="${my-mh/2+2}" width="${mw/2-2}" height="${mh-4}" fill="#ef4444"/>`;
    s+=`<rect x="${mx+1}" y="${my-mh/2+2}" width="${mw/2-3}" height="${mh-4}" fill="#3b82f6"/>`;
    s+=e85t(mx-mw/4,my+5,'N',13,'#fff','middle','700')+e85t(mx+mw/4,my+5,'S',13,'#fff','middle','700');
    /* 标注上移留出球上方两条矢量箭头的位置，否则文字与 v/F 箭头叠成重影 */
    s+=`</g>`+e85t(mx,my-mh/2-46,F.scene==='side'?'磁体放在路径侧旁':'磁体放在运动方向',11,'#334155','middle');
    if(F.scene==='side')
      s+=`<line x1="${mx}" y1="${my+mh/2}" x2="${mx}" y2="${G.y0-24}" stroke="#94a3b8" stroke-width="1" stroke-dasharray="4 4"/>`;
  }else{
    s+=e85t(720,372,'这一组不放磁体',12,'#94a3b8','middle');
  }
  /* 速度／力箭头画在球上方两条平行位置：贴着球心画会穿过条形磁体，
   * 看起来像磁体上开了个孔。方向、长短仍只由这一帧的 v 与 F 给。 */
  const vn=Math.hypot(fx,fy)||1,vlen=e85cl(Math.sqrt(Math.max(0,MO?MO.speed:sp))*2.1,18,86);
  const ar=ang*Math.PI/180,vy=by-52,fy0=by-34;
  const ex=bx+vlen*Math.cos(ar),ey=vy+vlen*Math.sin(ar);
  s+=`<line data-f87-v-arrow="1" x1="${e85p(bx)}" y1="${vy}" x2="${e85p(ex)}" y2="${e85p(ey)}"`
    +` stroke="#16a34a" stroke-width="2.6"/>`;
  s+=`<circle cx="${e85p(ex)}" cy="${e85p(ey)}" r="3.4" fill="#16a34a"/>`;
  s+=e85t(ex+7,ey-5,'v',11,'#16a34a');
  const flen=e85cl(Math.hypot(fx,fy)/60,0,52);
  if(flen>2){
    const lex=bx+flen*fx/vn,ley=fy0+flen*fy/vn;
    s+=`<line data-f87-f-arrow="1" x1="${e85p(bx)}" y1="${fy0}" x2="${e85p(lex)}" y2="${e85p(ley)}"`
      +` stroke="#dc2626" stroke-width="2"/>`;
    s+=e85t(lex+7,ley-5,'F',11,'#dc2626');
  }
  /* 小铁球：金属高光，位置只来自这一帧 */
  s+=`<g data-f87-ball="1"><circle cx="${e85p(bx)}" cy="${e85p(by)}" r="${G.ballR}" fill="#64748b" stroke="#1e293b" stroke-width="1.8"/>`
    +`<circle cx="${e85p(bx-4)}" cy="${e85p(by-5)}" r="4" fill="#f8fafc" fill-opacity=".85"/></g>`;
  s+=e85card(24,110,236,124,'这一组看到什么',[
    F.sceneName.slice(0,18),F.magnetName,
    `终态速度 ${sp}（示意）`,`方向偏 ${turn}°`,
    `与无磁体对照差 ${MO?MO.finalSpeedUp:F.speedUp}`],F.magnet==='none'?'':(F.scene==='side'?'blue':'blue'));
  s+=e85card(700,110,236,124,'教材这一步',[
    '① 静止球＋磁体靠近','② 运动方向放磁体','③ 路径侧旁放磁体',
    '再放一组「不放磁体」'],'blue');
  s+=e85status(F);
  s+=e85notice(F.demo);
  return s+'</g>';
}
registerElement('magnetBallRig',{
  name:'图 7.1-4 小铁球受到磁体的作用装置（桌面／斜面／小铁球／条形磁体）',solveKind:'magnetBall',
  desc:E87_TB.magnet.slice(0,64),
  icon:'<path d="M-50 22 L48 22" stroke="#94a3b8" stroke-width="5" fill="none"/>'
    +'<circle cx="-24" cy="12" r="10" fill="#64748b" stroke="#1e293b"/>'
    +'<rect x="20" y="-4" width="30" height="26" rx="3" fill="#fff" stroke="#334155"/>'
    +'<rect x="21" y="-3" width="14" height="24" fill="#ef4444"/>'
    +'<rect x="35" y="-3" width="14" height="24" fill="#3b82f6"/>',
  hitFirst:true,absoluteLayout:true,hit:{w:930,h:560,dx:10,dy:20},paint:magnetBallRigPaint
});

/* ---------- 7.1 挤压玻璃瓶看细管液柱（转换法） ---------- */
function bottleDeformRigPaint(c,view){
  const F=(view&&view.frame)||M.bottleDeformFrame({});
  const G=F.geom||M.BOTTLE_DEFORM_VIEW.geom;
  const MO=F.motion||null;
  const hLive=MO?MO.hLive:F.h;
  const squeeze=MO?MO.squeeze:(F.sealed&&F.pv>0?1:0);
  const bx=G.bx,by=G.by,bw=G.bw,bh=G.bh;
  const tx=G.tubeX,tt=G.tubeTop,tb=G.tubeBottom,tw=G.tubeW;
  const levelY=e85cl(tb-hLive,tt,tb);
  const dent=e85cl(12*squeeze,0,12);
  const hx=e85cl(10*squeeze,0,10);
  let s=`<g data-f87-bottle="1" data-f87-press="${F.press}" data-f87-tube="${F.tube}"`
    +` data-f87-seal="${F.seal}" data-f87-column-h="${e85p(hLive)}" data-f87-final-h="${F.h}"`
    +` data-f87-squeeze="${e85p(squeeze)}" data-f87-tube-s="${F.S}" data-f87-record-ok="${F.recordOk?1:0}"`
    +(MO?` data-f87-motion="${MO.phase}"`:``)+`>`;
  s+=e85t(24,32,'挤压玻璃瓶看细管液柱 · 人教版 2024 八下 7.1',16,'#1e293b','','700');
  s+=e85t(24,54,'厚玻璃瓶盛满水，瓶口用带细玻璃管的橡胶塞塞严；用手挤压瓶壁，看细管里水柱的变化',11,'#64748b');
  s+=e85steps([{k:'tight',n:'① 装满水塞严'},{k:'light',n:'② 轻压瓶壁'},
    {k:'hard',n:'③ 用力挤压'},{k:'loose',n:'✗ 没塞严对照'}],F.seal==='loose'?'loose':(F.press==='none'?'tight':F.press),68);
  /* 细玻璃管：刻度按示意格给，液柱高度只由 h=ΔV/S 这一帧决定 */
  s+=`<rect data-f87-tube-glass="1" x="${tx-tw/2}" y="${tt}" width="${tw}" height="${tb-tt}" rx="2"`
    +` fill="#ffffff" fill-opacity=".82" stroke="#64748b" stroke-width="1.8"/>`;
  s+=`<rect data-f87-column="1" x="${tx-tw/2+2}" y="${e85p(levelY)}" width="${tw-4}" height="${e85p(tb-levelY)}"`
    +` fill="#38bdf8" fill-opacity=".9"/>`;
  s+=`<line data-f87-column-top="1" x1="${tx-tw/2+2}" y1="${e85p(levelY)}" x2="${tx+tw/2-2}"`
    +` y2="${e85p(levelY)}" stroke="#0284c7" stroke-width="2"/>`;
  /* 刻度数字放管左侧、说明文字放管右侧：都不压步骤条（68–96），也不互相叠 */
  for(let i=0;i<=6;i++){
    const yy=tb-i*G.hMax/6;
    s+=`<line x1="${tx-tw/2-9}" y1="${e85p(yy)}" x2="${tx-tw/2}" y2="${e85p(yy)}" stroke="#64748b" stroke-width="1"/>`;
    s+=e85t(tx-tw/2-12,yy+3.5,String(Math.round(i*G.hMax/6)),9,'#64748b','end');
  }
  s+=e85t(tx+tw/2+12,tt+12,'液柱 / 示意格',10.5,'#475569');
  s+=e85t(tx+tw/2+12,tt+28,'细玻璃管',10.5,'#475569');
  /* 厚玻璃瓶 + 盛满的水：瓶壁按挤压程度向里凹，形变很小所以只在路径上看得见 */
  const bodyPath=`M ${bx+16} ${by} L ${bx+bw-16} ${by}`
    +` Q ${bx+bw-4} ${by+18} ${bx+bw-4} ${by+40}`
    +` L ${bx+bw-4-dent} ${by+bh-20}`
    +` Q ${bx+bw-4-dent} ${by+bh} ${bx+bw-24} ${by+bh}`
    +` L ${bx+24} ${by+bh} Q ${bx+4+dent} ${by+bh} ${bx+4+dent} ${by+bh-20}`
    +` L ${bx+4} ${by+40} Q ${bx+4} ${by+18} ${bx+16} ${by} Z`;
  s+=`<path data-f87-bottle-body="1" d="${bodyPath}" fill="#ffffff" fill-opacity=".55"`
    +` stroke="#64748b" stroke-width="3"/>`;
  s+=`<rect data-f87-water="1" x="${bx+8+dent}" y="${G.waterTop}" width="${bw-16-2*dent}"`
    +` height="${by+bh-G.waterTop-4}" rx="4" fill="#7dd3fc" fill-opacity=".72"/>`;
  s+=`<line x1="${bx+8+dent}" y1="${G.waterTop}" x2="${bx+bw-8-dent}" y2="${G.waterTop}" stroke="#0284c7" stroke-width="2"/>`;
  s+=e85t(bx+bw/2,G.waterTop+26,'瓶内盛满水',11,'#0369a1','middle');
  /* 橡胶塞：塞严／没塞严由同一帧给，没塞严时画一道缝 */
  s+=`<rect data-f87-stopper="1" x="${tx-26}" y="${by-10}" width="52" height="22" rx="4"`
    +` fill="${F.sealed?'#b45309':'#fdba74'}" stroke="#78350f" stroke-width="1.6"/>`;
  s+=e85t(tx+34,by-16,F.sealed?'橡胶塞塞严':'✗ 橡胶塞没塞严',11,F.sealed?'#78350f':'#b91c1c','','700');
  if(!F.sealed)
    s+=`<line x1="${tx-26}" y1="${by+1}" x2="${tx+26}" y2="${by+1}" stroke="#dc2626" stroke-width="2.4" stroke-dasharray="4 3"/>`;
  /* 两只手：随挤压程度往里收，教材动作看得见 */
  s+=`<g data-f87-hands="1" data-f87-hands-x="${e85p(hx)}">`
    +`<ellipse cx="${bx+4-hx}" cy="${by+110}" rx="24" ry="38" fill="#fde8c8" stroke="#d69e5b" stroke-width="1.6"/>`
    +`<ellipse cx="${bx+bw-4+hx}" cy="${by+110}" rx="24" ry="38" fill="#fde8c8" stroke="#d69e5b" stroke-width="1.6"/>`
    +`</g>`;
  /* 瓶底文字收进瓶内，不能压到底部状态栏（y=496 起） */
  s+=e85t(bx+bw/2,by+bh-14,'用手挤压厚玻璃瓶壁',11,'#92400e','middle');
  s+=e85card(560,180,236,124,'这一步看到什么',[
    F.pressName,F.tubeName,
    `液柱 ${F.h}（示意格）`,
    F.sealed?(F.pv?'塞严，液柱升起':'不挤压，液柱不升'):'✗ 没塞严，液柱不升'],F.recordOk?'blue':'warn');
  s+=e85card(560,320,236,124,'转换法这一步',[
    '瓶子的形变看不清','细管液柱看得见',
    `管截面积 S=${F.S}（示意）`,'液柱 h=ΔV/S'],'blue');
  s+=e85status(F);
  s+=e85notice(F.demo);
  return s+'</g>';
}
registerElement('bottleDeformRig',{
  name:'挤压玻璃瓶看细管液柱装置（厚玻璃瓶／细玻璃管／橡胶塞／水）',solveKind:'bottleDeform',
  desc:E87_TB.bottle.slice(0,64),
  icon:'<rect x="-24" y="-10" width="48" height="54" rx="8" fill="#7dd3fc" fill-opacity=".7" stroke="#64748b"/>'
    +'<rect x="-4" y="-46" width="8" height="36" fill="#fff" stroke="#64748b"/>'
    +'<rect x="-2" y="-42" width="4" height="30" fill="#38bdf8"/>'
    +'<rect x="-12" y="-12" width="24" height="8" fill="#b45309"/>',
  hitFirst:true,absoluteLayout:true,hit:{w:930,h:560,dx:10,dy:20},paint:bottleDeformRigPaint
});

/* ============ 第九十二节 V 层：人教版 2024 八下 12.3／12.4 两条课本演示 ============
 * 实验台页与自由搭建元件库共用同一份 paint()/icon()；画法只读内核那一帧，
 * 只有过程帧带 motion 才覆盖动态坐标，静止态与终态是同一份画面。
 * 教材器材按栏目给：铁架台／定滑轮／动滑轮／细线／钩码／刻度尺／弹簧测力计。 */
const E92_TB=M.F92_TEXTBOOK,E92_RULE=M.F92_RULE;
function e92wheel(cx,cy,r,spin,tag){
  return `<g ${tag||''} transform="rotate(${e85p(spin||0)} ${e85p(cx)} ${e85p(cy)})">`
    +`<circle cx="${e85p(cx)}" cy="${e85p(cy)}" r="${r}" fill="#e2e8f0" stroke="#475569" stroke-width="2"/>`
    +`<circle cx="${e85p(cx)}" cy="${e85p(cy)}" r="4" fill="#64748b"/>`
    +`<line x1="${e85p(cx-r)}" y1="${e85p(cy)}" x2="${e85p(cx+r)}" y2="${e85p(cy)}" stroke="#94a3b8" stroke-width="1"/>`
    +`<line x1="${e85p(cx)}" y1="${e85p(cy-r)}" x2="${e85p(cx)}" y2="${e85p(cy+r)}" stroke="#94a3b8" stroke-width="1"/>`
    +`</g>`;
}
function e92hook(x,y,G){
  return `<g data-e92-hook="1"><rect x="${e85p(x-16)}" y="${e85p(y)}" width="32" height="9" rx="2" fill="#f59e0b" stroke="#92400e" stroke-width="1.2"/>`
    +`<rect x="${e85p(x-13)}" y="${e85p(y+9)}" width="26" height="20" rx="2" fill="#fbbf24" stroke="#92400e" stroke-width="1.4"/>`
    +e85t(x,y+23,String(G)+' N',10,'#78350f','middle','700')+`</g>`;
}
function e92scale(x,y,val){
  return `<g data-e92-scale="1"><rect x="${e85p(x-11)}" y="${e85p(y)}" width="22" height="72" rx="3"`
    +` fill="#f8fafc" stroke="#475569" stroke-width="1.8"/>`
    +`<line x1="${e85p(x)}" y1="${e85p(y+8)}" x2="${e85p(x)}" y2="${e85p(y+58)}" stroke="#dc2626" stroke-width="2"/>`
    +`<rect x="${e85p(x-11)}" y="${e85p(y)}" width="22" height="8" rx="2" fill="#94a3b8"/>`
    +e85t(x+18,y+24,'F',11,'#b91c1c')+e85t(x+18,y+40,`${val} N`,10.5,'#334155')+`</g>`;
}
function e92stand(x,y0,h,beamY){
  return `<g data-e92-stand="1">`
    +`<rect x="${x-40}" y="${y0+h}" width="130" height="12" rx="3" fill="#cbd5e1" stroke="#64748b" stroke-width="1.4"/>`
    +`<rect x="${x}" y="${y0}" width="10" height="${h}" fill="#cbd5e1" stroke="#64748b" stroke-width="1.4"/>`
    +`<rect x="${x}" y="${beamY}" width="330" height="10" rx="2" fill="#cbd5e1" stroke="#64748b" stroke-width="1.4"/>`
    +`</g>`;
}
function e92ruler(x,y,label,px){
  let t=`<g data-e92-ruler="1"><line x1="${x}" y1="${y}" x2="${x}" y2="${y+px}"`
    +` stroke="#0f766e" stroke-width="1.6"/>`;
  for(let i=0;i<=px;i+=px/5)t+=`<line x1="${x-5}" y1="${e85p(y+i)}" x2="${x+5}" y2="${e85p(y+i)}" stroke="#0f766e" stroke-width="1"/>`;
  return t+e85t(x-10,y+px/2,label,10.5,'#0f766e','end')+`</g>`;
}
/* 第九十二节：功计算卡按中文标点折行，不把 0.24 拆成「0」和「24」。 */
function e92wrap(s,max){
  const out=[];let rest=String(s);
  while(rest.length&&out.length<3){
    let cut=Math.min(max,rest.length);
    if(cut<rest.length){
      let j=cut;while(j>max-10&&!/[，。；：、）]/.test(rest[j-1]))j--;
      cut=j>max-10?j:cut;
      while(cut>max-10&&/[0-9.]/.test(rest[cut])&&/[0-9.]/.test(rest[cut-1]))cut--;
    }
    out.push(rest.slice(0,cut));rest=rest.slice(cut);
  }
  return out;
}

/* ---------- 12.3 探究定滑轮和动滑轮的特点 ---------- */
function pulleyFeatureRigPaint(c,view){
  const F=(view&&view.frame)||M.pulleyFeatureFrame({});
  const R=(F.motion&&F.motion.rig)||F.rig||M.pulleyFeatureFrame({}).rig;
  const MO=F.motion||null,G=F.geom||M.PULLEY_FEATURE_VIEW.geom;
  const u=e85cl(R.liftU,0,1),lift=G.liftPx,spin=MO?MO.ropeAng:u*R.sMul*90;
  const mode=R.pulleyMode,r=G.wheelR;
  /* 教材式绕法：定滑轮轮心固定在横梁下；动滑轮轮心随钩码一起升，
   * 绳一端系横梁、绕过轮、另一端由测力计竖直匀速拉。钩码真的挂在轮／绳上，
   * 绳端走 s=n·h（动滑轮 120px＝2×60px），全由同一个 liftU 推出，不各画一套。 */
  const wheelX=420,wheelY=mode==='moving'?320-lift*u:180;
  /* 定滑轮：钩码挂在轮左切点正下方（教材装置），不能让绳在轮心高度横穿一段再插进轮里。
     动滑轮：钩码挂在轮轴下；直接提升：仍用 geom.hookX。 */
  const hookX=mode==='moving'?wheelX:mode==='fixed'?wheelX-r:G.hookX;
  const hookY=mode==='moving'?wheelY+r+26:350-lift*u;
  const scaleX=mode==='direct'?300:wheelX+r;
  const scaleY=mode==='fixed'?250+lift*u:mode==='moving'?230-2*lift*u:190-lift*u;
  const ropeEnd=mode==='fixed'?scaleY:scaleY+72;
  let s=`<g data-e92-feature="1" data-e92-rig="${mode}" data-e92-step="${R.step}"`
    +` data-e92-lift-u="${e85p(u)}" data-e92-g="${R.G}" data-e92-f="${R.F}"`
    +` data-e92-h="${R.h}" data-e92-s="${R.s}" data-e92-n="${R.n}" data-e92-dir="${R.dir}"`
    +(MO?` data-e92-motion="${MO.phase}"`:``)+`>`;
  s+=e85t(24,32,'探究定滑轮和动滑轮的特点 · 人教版 2024 八下 12.3',16,'#1e293b','','700');
  s+=e85t(24,54,'铁架台、定滑轮、动滑轮、细线、钩码、刻度尺、弹簧测力计；竖直匀速拉动，换钩码个数多做几组',11,'#64748b');
  s+=e85steps([{k:'weigh',n:'① 测重力 G'},{k:'lift',n:'② 匀速拉读 F'},
    {k:'distance',n:'③ 量 h 与 s'},{k:'compare',n:'④ 三组对照'}],R.step,68);
  s+=`<g data-e92-rig-label="1">`+e85t(24,118,`${R.tool}｜${F.stepName}`,10.5,'#0f766e','','600')+`</g>`;
  s+=e92stand(G.standX,G.standY,G.standH,G.beamY);
  s+=e85t(150,448,'铁架台',10,'#64748b','middle');
  let rope='';
  if(mode==='direct'){
    rope=`M ${scaleX} ${e85p(scaleY+72)} L ${scaleX} ${e85p(hookY)}`;
  }else if(mode==='fixed'){
    /* 教材式：钩码竖线到轮左切点 → 绕过上半圆 → 右切点竖线下到测力计，无横穿段 */
    rope=`M ${hookX} ${e85p(hookY)} L ${e85p(wheelX-r)} ${wheelY}`
      +` A ${r} ${r} 0 0 1 ${wheelX+r} ${wheelY} L ${scaleX} ${e85p(ropeEnd)}`;
  }else{
    rope=`M ${e85p(wheelX-r)} ${G.beamY+10} L ${e85p(wheelX-r)} ${e85p(wheelY)}`
      +` A ${r} ${r} 0 0 0 ${e85p(wheelX+r)} ${e85p(wheelY)} L ${scaleX} ${e85p(ropeEnd)}`;
  }
  /* 🔴 轮先画、绳后画：绕轮的半圆弧与轮轮廓重合，若轮在绳之后画，
     不透明轮面会把橙弧整段盖掉，看起来像绳插进轮里断开（实测定滑轮正是这个病）。 */
  if(mode==='fixed')s+=e92wheel(wheelX,wheelY,r,spin,'data-e92-wheel="fixed"');
  if(mode==='moving'){
    s+=e92wheel(wheelX,wheelY,r,spin,'data-e92-wheel="moving"');
    s+=`<line data-e92-hook-line="1" x1="${wheelX}" y1="${e85p(wheelY+r)}"`
      +` x2="${hookX}" y2="${e85p(hookY)}" stroke="#64748b" stroke-width="2"/>`;
  }
  s+=`<path data-e92-rope="1" d="${rope}" fill="none" stroke="#b45309" stroke-width="2.2" stroke-linejoin="round"/>`;
  s+=e92hook(hookX,hookY,R.G);
  s+=e92scale(scaleX,scaleY,R.F);
  s+=e85t(scaleX+42,scaleY+80,'弹簧测力计',10,'#475569');
  /* 拉力方向箭头与测力计标注分开画，不再叠成重影。
     向上拉的箭头原本画在测力计正上方（ay=scaleY-14），③步 scaleY=110 时
     箭头 96→66 正好穿过 y=68..96 的步骤条；改到测力计右侧空白处。 */
  const ad=R.dir==='向下'?1:-1;
  const ay=mode==='fixed'?scaleY+86:scaleY+40,ax=mode==='fixed'?scaleX:scaleX+70;
  s+=`<line data-e92-force-arrow="1" x1="${e85p(ax)}" y1="${e85p(ay)}"`
    +` x2="${e85p(ax)}" y2="${e85p(ay+30*ad)}" stroke="#dc2626" stroke-width="2.6"/>`;
  s+=`<circle cx="${e85p(ax)}" cy="${e85p(ay+30*ad)}" r="3.4" fill="#dc2626"/>`;
  s+=e85t(ax+12,ay+16,'拉力 '+R.dir,10.5,'#b91c1c');
  if(R.showScale){
    /* h 尺跟着钩码走，定滑轮钩码移到轮左切点后尺不能还留在原处 */
    s+=e92ruler(hookX-60,350-lift,'h = '+R.h+' cm',lift);
    const sy=mode==='fixed'?250:mode==='moving'?230:190;
    s+=e92ruler(560,sy,'s = '+R.s+' cm',mode==='moving'?2*lift:lift);
    s+=e85t(hookX,hookY-14,'钩码升 h',10,'#0f766e','middle');
  }
  /* 右侧读数牌／工具卡；④换成三组对照表，规律留给学生自己写 */
  if(R.showTable){
    s+=`<g data-e92-table="1"><rect x="620" y="120" width="310" height="330" rx="8" fill="#f8fafc" stroke="#93c5fd" stroke-width="1.6"/>`;
    s+=e85t(636,148,'教材记录表 · 三组对照（示意）',12,'#1e293b','','700');
    s+=e85t(636,170,'装置　　G/N　F/N　h/cm　s/cm　方向',10,'#475569');
    const rows=[['不使用滑轮','direct'],['使用定滑轮','fixed'],['使用动滑轮','moving']];
    rows.forEach((r,i)=>{
      const q=M.pulleyFeatureFrame({rig:r[1],step:'distance',load:R.G});
      s+=e85t(636,196+i*26,`${r[0]}　${q.G}　${q.F}　${q.h}　${q.s}　${q.dir}`,10.5,
        r[1]===mode?'#b45309':'#475569','',r[1]===mode?'700':'400');
    });
    s+=e85t(636,296,'换钩码个数再做几组，把数据记进表里',10.5,'#64748b');
    s+=e85t(636,320,'省不省力？改不改方向？费不费距离？',10.5,'#0f766e');
    s+=e85t(636,344,'三条特点自己写，这里不印答案',10.5,'#0f766e');
    s+=e85t(636,382,'F 略大于理想值：绳与轮摩擦、动滑轮自重',10,'#94a3b8');
    s+=e85t(636,404,'匀速拉动示数才稳定',10,'#94a3b8')+`</g>`;
  }else{
    s+=`<g data-e92-read="1"><rect x="620" y="140" width="310" height="150" rx="8" fill="#eff6ff" stroke="#93c5fd" stroke-width="1.6"/>`;
    s+=e85t(636,168,'这一组测到什么',12,'#1e293b','','700');
    s+=e85t(636,194,`钩码重 G = ${R.G} N，测力计示数 F = ${R.F} N`,11,'#334155');
    s+=e85t(636,216,`拉力方向：${R.dir}；自己比一比 F 与 G`,11,'#334155');
    s+=e85t(636,238,`钩码上升 h = ${R.h} cm；测力计移动 s = ${R.s} cm`,11,'#334155');
    s+=e85t(636,260,`数出 ${R.n} 段承重绳，再比 s 与 h`,11,'#b45309','','700')+`</g>`;
    s+=`<g data-e92-tool-card="1"><rect x="620" y="310" width="310" height="120" rx="8" fill="#f0fdfa" stroke="#0f766e" stroke-width="1.4"/>`;
    s+=e85t(636,338,'这一步用的器材／做的动作',11.5,'#0f766e','','700');
    s+=e85t(636,362,R.tool,11,'#334155');
    s+=e85t(636,386,'竖直匀速拉动，示数稳定再读数',10.5,'#64748b');
    s+=e85t(636,410,'每次只改一个量，换钩码个数重复',10.5,'#64748b')+`</g>`;
  }
  s+=e85status(F);
  s+=e85notice(F.demo);
  return s+'</g>';
}
registerElement('pulleyFeatureRig',{
  name:'探究定滑轮和动滑轮特点装置（铁架台／定滑轮／动滑轮／钩码／测力计／刻度尺）',solveKind:'pulleyFeature',
  desc:E92_TB.feature.slice(0,64),
  icon:'<rect x="-30" y="-40" width="8" height="80" fill="#cbd5e1" stroke="#64748b"/>'
    +'<rect x="-30" y="-40" width="70" height="8" fill="#cbd5e1" stroke="#64748b"/>'
    +'<circle cx="10" cy="-18" r="14" fill="#e2e8f0" stroke="#475569"/>'
    +'<rect x="0" y="20" width="20" height="18" fill="#fbbf24" stroke="#92400e"/>',
  hitFirst:true,absoluteLayout:true,hit:{w:930,h:560,dx:10,dy:20},paint:pulleyFeatureRigPaint
});

/* ---------- 12.4 使用动滑轮是否省功 ---------- */
function workPulleyRigPaint(c,view){
  const F=(view&&view.frame)||M.workPulleyFrame({});
  const R=(F.motion&&F.motion.rig)||F.rig||M.workPulleyFrame({}).rig;
  const MO=F.motion||null,G=F.geom||M.WORK_PULLEY_VIEW.geom;
  const u=e85cl(R.liftU,0,1),lift=G.liftPx,spin=MO?MO.ropeAng:u*180;
  const r=22,ax=G.ax,bx=G.bx;
  /* 甲：测力计直接提升，绳直连钩码；乙：绳一端系横梁，绕过随钩码升的动滑轮，
   * 另一端测力计竖直向上拉，绳端走 s=2h＝120px，钩码只升 60px，同一份 liftU。 */
  const hookA=350-lift*u,scaleA=190-lift*u;
  const wheelB=320-lift*u,hookB=wheelB+r+26;
  const scaleBX=bx+r,scaleB=230-2*lift*u,ropeEndB=scaleB+72;
  let s=`<g data-e92-work="1" data-e92-step="${R.step}" data-e92-mode="${R.mode}"`
    +` data-e92-lift-u="${e85p(u)}" data-e92-w1="${R.W1}" data-e92-w2="${R.W2}"`
    +` data-e92-extra="${R.extra}" data-e92-eta="${R.eta}"`
    +(MO?` data-e92-motion="${MO.phase}"`:``)+`>`;
  s+=e85t(24,32,'使用动滑轮是否省功 · 人教版 2024 八下 12.4',16,'#1e293b','','700');
  s+=e85t(24,54,'甲直接提升 W1=Gh；乙用动滑轮 W2=Fs（s=2h）；两次钩码升高相同的 h',11,'#64748b');
  s+=e85t(600,54,'左：甲 直接提升　｜　右：乙 用动滑轮',11,'#0f766e','','600');
  s+=e85steps([{k:'direct',n:'① 甲 直接提升'},{k:'moving',n:'② 乙 用动滑轮'},
    {k:'calc',n:'③ 算两次功'},{k:'compare',n:'④ 比较省不省功'}],R.step,68);
  s+=`<g data-e92-rig-label="1">`+e85t(24,118,`${R.tool}｜${F.stepName}`,10.2,'#0f766e','','600')+`</g>`;
  const onA=R.mode!=='moving',onB=R.mode!=='direct';
  s+=`<g data-e92-a="1" data-e92-on="${onA?1:0}" opacity="${onA?1:0.45}">`;
  s+=e92stand(ax-90,180,250,180);
  s+=`<path data-e92-a-rope="1" d="M ${ax} ${e85p(scaleA+72)} L ${ax} ${e85p(hookA)}"`
    +` fill="none" stroke="#b45309" stroke-width="2.2"/>`;
  s+=e92scale(ax,scaleA,R.F1);
  s+=e92hook(ax,hookA,R.G);
  s+=e92ruler(ax-56,350-lift,'h = '+R.h+' m',lift);
  s+=e85t(ax,420,`W1 = Gh = ${R.G} × ${R.h} = ${R.W1} J`,11,'#b45309','middle','700')+`</g>`;
  s+=`<g data-e92-b="1" data-e92-on="${onB?1:0}" opacity="${onB?1:0.45}">`;
  s+=e92stand(bx-160,180,250,180);
  const ropeB=`M ${bx-r} 190 L ${bx-r} ${e85p(wheelB)}`
    +` A ${r} ${r} 0 0 0 ${bx+r} ${e85p(wheelB)} L ${scaleBX} ${e85p(ropeEndB)}`;
  s+=`<path data-e92-b-rope="1" d="${ropeB}" fill="none" stroke="#b45309" stroke-width="2.2" stroke-linejoin="round"/>`;
  s+=e92wheel(bx,wheelB,r,spin,'data-e92-b-wheel="1"');
  s+=`<line data-e92-b-hook-line="1" x1="${bx}" y1="${e85p(wheelB+r)}"`
    +` x2="${bx}" y2="${e85p(hookB)}" stroke="#64748b" stroke-width="2"/>`;
  s+=e92hook(bx,hookB,R.G);
  s+=e92scale(scaleBX,scaleB,R.F2);
  if(R.si>=1){
    s+=e92ruler(bx-56,320+48-lift,'h = '+R.h+' m',lift);
    s+=e92ruler(890,230-2*lift,'s = '+R.s+' m',2*lift);
  }
  s+=e85t(bx,420,`W2 = Fs = ${R.F2} × ${R.s} = ${R.W2} J`,11,'#b45309','middle','700')+`</g>`;
  /* 功计算卡按③／④分步出现，终态与静态帧同态 */
  let lines=[];
  if(R.showW1)lines.push(`甲（有用功）W1 = Gh = ${R.W1} J`);
  if(R.showW2)lines.push(`乙（总功）W2 = Fs = ${R.W2} J`);
  if(R.showCalc){
    lines.push(`W额 = W2 − W1 = ${R.extra} J`);
    lines.push(`η = W1/W2 = ${Math.round(R.eta*100)}%`);
    /* ④ 的原因与「使用任何机械都不省功」由状态栏在④给，卡里不重复：
       实测六句折三行时第三行 y=477.2 超出卡底 478 并压状态栏。
       功卡只留与读数区 W1／W2／W额 同源的四个算式。 */
  }
  /* 放大复核：六句话挤一行宽 785.8 px，卡只有 440 px，末尾被右侧提问卡盖住。
     改成按中文标点折两行（不拆 0.24 这类小数），卡与提问卡一起上移到底座与状态栏之间。 */
  const wrap=e92wrap(lines.length?lines.join('；'):'③ 再算两次拉力做的功',52);
  s+=`<g data-e92-work-card="1" data-e92-w1-on="${R.showW1?1:0}" data-e92-w2-on="${R.showW2?1:0}"`
    +` data-e92-calc-on="${R.showCalc?1:0}">`
    +`<rect x="24" y="442" width="440" height="36" rx="6" fill="#f0fdfa" stroke="#0f766e" stroke-width="1.2"/>`
    +wrap.map((ln,i)=>e85t(36,456+i*16,ln,10,'#0f766e')).join('')+`</g>`;
  /* 右侧结论提示只给观察问题，不代学生写答案 */
  s+=`<g data-e92-ask="1"><rect x="620" y="442" width="310" height="36" rx="6" fill="#fff7ed" stroke="#fdba74" stroke-width="1.2"/>`;
  s+=e85t(636,464,'两次钩码升得一样高，拉力做的功一样吗？',10,'#92400e')+`</g>`;
  s+=e85status(F);
  s+=e85notice(F.demo);
  return s+'</g>';
}
registerElement('workPulleyRig',{
  name:'使用动滑轮是否省功装置（甲直接提升／乙动滑轮／测力计／刻度尺）',solveKind:'workPulley',
  desc:E92_TB.work.slice(0,64),
  icon:'<rect x="-32" y="-10" width="14" height="60" fill="#f8fafc" stroke="#475569"/>'
    +'<rect x="16" y="-30" width="14" height="60" fill="#f8fafc" stroke="#475569"/>'
    +'<circle cx="16" cy="0" r="14" fill="#e2e8f0" stroke="#475569"/>'
    +'<rect x="8" y="26" width="16" height="16" fill="#fbbf24" stroke="#92400e"/>',
  hitFirst:true,absoluteLayout:true,hit:{w:930,h:560,dx:10,dy:20},paint:workPulleyRigPaint
});

/* ============ 第九十三节 V 层：人教版 2024 九全 14.2《热机》两条课本演示 ============
 * 实验台页与自由搭建元件库共用同一份 paint()/icon()；画法只读内核那一帧，
 * 只有过程帧带 motion 才覆盖动态坐标，静止态与终态是同一份画面。
 * 〔厂商作品·seesciencelab.com/heat-engine，中〕剖面尺寸、气门升程不按比例，
 *   按教材理想情况画；缸内温度／压强条只示意变化趋势，不当实测读数。 */
const E93_TB=M.F93_TEXTBOOK,E93_RULE=M.F93_RULE;
const E93_BUBBLE=Object.freeze([
  [18,-14,4],[36,10,3.4],[52,-6,4.6],[70,18,3],[86,-18,4.2],[104,4,3.6],
  [120,-10,4.8],[138,16,3.2],[152,0,4],[166,-16,3.6],[180,12,4.4],[196,-4,3.2]
]);
function e93stand(){
  /* 夹子从试管上方伸下来咬住玻璃外壁：横梁不能横穿试管，夹口也不能画进管腔里。
     试管上壁在 (350,314) 附近，夹口底边 316 刚好压在玻璃壁上。 */
  return `<g data-e93-stand="1">`
    +`<rect x="110" y="440" width="130" height="12" rx="3" fill="#cbd5e1" stroke="#64748b" stroke-width="1.4"/>`
    +`<rect x="150" y="120" width="10" height="320" fill="#cbd5e1" stroke="#64748b" stroke-width="1.4"/>`
    +`<rect x="150" y="286" width="206" height="9" rx="2" fill="#cbd5e1" stroke="#64748b" stroke-width="1.4"/>`
    +`<rect data-e93-clamp="1" x="346" y="284" width="16" height="32" rx="3" fill="#94a3b8" stroke="#475569" stroke-width="1.2"/>`
    +e85t(175,464,'铁架台',10,'#64748b','middle')+`</g>`;
}
function e93lamp(h){
  let s=`<g data-e93-lamp="1"><path d="M 274 470 L 296 470 L 292 446 L 278 446 Z"`
    +` fill="#e0f2fe" stroke="#475569" stroke-width="1.6"/>`
    +`<rect x="281" y="440" width="10" height="8" rx="2" fill="#64748b"/>`
    +e85t(285,486,'酒精灯',10,'#64748b','middle');
  if(h>0)s+=`<path data-e93-flame="1" d="M 285 ${e85p(440-h)} C 274 ${e85p(436-h/3)} 278 444 285 440 `
    +`C 292 444 296 ${e85p(436-h/3)} 285 ${e85p(440-h)} Z" fill="#fb923c" stroke="#ea580c" stroke-width="1"/>`
    +`<path d="M 285 ${e85p(439-h/3)} C 281 ${e85p(436-h/5)} 283 441 285 440 `
    +`C 287 441 289 ${e85p(436-h/5)} 285 ${e85p(439-h/3)} Z" fill="#60a5fa"/>`;
  return s+`</g>`;
}
/* 试管沿自身轴线倾斜 28°，塞子、白气、气泡都在同一个局部坐标里，
   这样「塞子沿管口冲出」「白气出现在管口外」是同一份几何，不会各画一套。 */
function steamPlugRigPaint(c,view){
  const F=(view&&view.frame)||M.steamPlugFrame({});
  const R=(F.motion&&F.motion.rig)||F.rig||M.steamPlugFrame({}).rig;
  const MO=F.motion||null,G=F.geom||M.STEAM_PLUG_VIEW.geom;
  const waterLen=({10:70,20:105,30:140})[G.water]||105;
  const n=e85cl(R.bubbles,0,12),mistN=e85cl(R.mist,0,9);
  let s=`<g data-e93-steam="1" data-e93-step="${R.step}" data-e93-water="${R.water}"`
    +` data-e93-heat="${R.heat}" data-e93-heat-u="${e85p(R.heatU)}" data-e93-pop-u="${e85p(R.popU)}"`
    +` data-e93-bubbles="${n}" data-e93-mist="${mistN}" data-e93-chain-on="${R.chainOn}"`
    +(MO?` data-e93-motion="${MO.phase}"`:``)+`>`;
  s+=e85t(24,32,'加热橡胶塞封口的试管 · 人教版 2024 九全 14.2 图 14.2-2',16,'#1e293b','','700');
  s+=e85t(24,54,'试管内装些水，用橡胶塞塞住管口，将水加热一段时间，观察现象并讨论能量怎样转化',11,'#64748b');
  s+=e85steps([{k:'setup',n:'① 装水、塞住管口'},{k:'heat',n:'② 加热一段时间'},
    {k:'pop',n:'③ 塞子冲出、白气'},{k:'energy',n:'④ 讨论能量转化'}],R.step,68);
  s+=`<g data-e93-rig-label="1">`+e85t(24,118,`${R.tool}｜${F.stepName}`,10.5,'#0f766e','','600')+`</g>`;
  s+=e93stand()+e93lamp(R.flameH);
  /* 试管：闭合圆底 ＋ 玻璃壁 ＋ 水 ＋ 气泡 ＋ 水蒸气区。
     液面必须是「世界水平」：试管整体 rotate(-28)，液面组反向 rotate(28)，
     净变换只剩 translate(250 400)，再用试管轮廓裁切，水面就不会歪着贴管壁。 */
  const levelC=e85p(-0.469*waterLen),surf=x=>0.531*(x-waterLen);
  s+=`<defs><clipPath id="e93TubeClip"><path d="M 220 -37 L 37 -37 A 37 37 0 0 0 37 37 L 220 37 Z"/></clipPath></defs>`;
  s+=`<g data-e93-tube="1" transform="translate(250 400) rotate(-28)">`;
  s+=`<path data-e93-tube-glass="1" d="M 220 -37 L 37 -37 A 37 37 0 0 0 37 37 L 220 37 Z"`
    +` fill="#f8fafc" fill-opacity="0.55" stroke="#64748b" stroke-width="2.4"/>`;
  s+=`<g data-e93-fluid="1" clip-path="url(#e93TubeClip)"><g transform="rotate(28)">`
    +`<rect data-e93-water="1" x="-160" y="${levelC}" width="520" height="240"`
    +` fill="#7dd3fc" fill-opacity="0.75"/>`;
  if(R.heatU>0.45)s+=`<rect data-e93-vapor="1" x="-160" y="${e85p(levelC-70)}" width="520" height="70"`
    +` fill="#fff" fill-opacity="${e85p(0.28*R.heatU)}"/>`;
  s+=`<line data-e93-water-line="1" x1="-160" y1="${levelC}" x2="360" y2="${levelC}"`
    +` stroke="#0284c7" stroke-width="1.4"/></g></g>`;
  for(let i=0;i<n;i++){
    const b=E93_BUBBLE[i];
    if(b[1]<surf(b[0])+b[2]+2)continue;   // 气泡只在水面以下，不飘到水蒸气区
    s+=`<circle data-e93-bubble="${i}" cx="${b[0]}" cy="${b[1]}" r="${b[2]}"`
      +` fill="#fff" fill-opacity="0.85" stroke="#0284c7" stroke-width="0.8"/>`;
  }
  s+=`<path data-e93-tube-rim="1" d="M 220 -37 L 220 37" stroke="#475569" stroke-width="3"/>`;
  /* 塞子静止时卡在管口，冲出后沿管轴飞出；白气只在管口外，不画进试管里 */
  const plugX=220+R.plugU*G.plugFly;
  s+=`<rect data-e93-plug="1" x="${e85p(plugX)}" y="-30" width="26" height="60" rx="4"`
    +` fill="#d97706" stroke="#92400e" stroke-width="1.8"/>`;
  s+=`<line x1="${e85p(plugX+13)}" y1="-26" x2="${e85p(plugX+13)}" y2="26" stroke="#fcd34d" stroke-width="2"/>`;
  for(let i=0;i<mistN;i++){
    const mx=238+i*11,my=-46+((i*7)%46)-23;
    s+=`<circle data-e93-mist="${i}" cx="${mx}" cy="${my}" r="${7+(i%3)*2}"`
      +` fill="#fff" fill-opacity="0.9" stroke="#cbd5e1" stroke-width="1"/>`;
  }
  s+=`</g>`;
  /* 橡胶塞标注跟着塞子走；白气说明放在试管与卡片之间的空白里，不压箭头也不进卡片。 */
  const plugLabelX=e85p(250+0.883*plugX-14),plugLabelY=e85p(400-0.469*plugX-46);
  s+=`<g data-e93-plug-label="1">`+e85t(plugLabelX,plugLabelY,'橡胶塞',10.5,'#92400e','middle')+`</g>`;
  if(R.chainOn>=2){
    s+=e85t(470,352,'管口「白气」是',10.2,'#0f766e');
    s+=e85t(470,370,'水蒸气液化的小水滴',10.2,'#0f766e');
  }
  if(R.popU>0)s+=`<line data-e93-pop-arrow="1" x1="452" y1="306" x2="${e85p(452+70*R.popU)}"`
    +` y2="${e85p(306-37*R.popU)}" stroke="#dc2626" stroke-width="2.4"/>`
    +`<circle cx="${e85p(452+70*R.popU)}" cy="${e85p(306-37*R.popU)}" r="3.4" fill="#dc2626"/>`;
  /* 右侧能量链卡：④ 才把三段全摆出来让学生讨论，不提前印「利用内能可以做功」 */
  s+=`<g data-e93-chain-card="1"><rect x="620" y="140" width="310" height="186" rx="8"`
    +` fill="#f0fdfa" stroke="#0f766e" stroke-width="1.6"/>`;
  s+=e85t(636,166,'能量链 · 讨论这个过程中能量怎样转化',11.5,'#0f766e','','700');
  F.chain.forEach((t,i)=>{
    const on=i<R.chainOn;
    s+=`<rect data-e93-chain="${i}" data-e93-chain-on="${on?1:0}" x="636" y="${180+i*44}"`
      +` width="278" height="30" rx="6" fill="${on?'#ccfbf1':'#f8fafc'}"`
      +` stroke="${on?'#0f766e':'#cbd5e1'}" stroke-width="1.2"/>`;
    s+=e85t(646,200+i*44,on?t:'（还没有观察到这一步）',10.8,on?'#115e59':'#94a3b8');
    if(i<2)s+=e85t(775,178+(i+1)*44,'↓',12,'#0f766e','middle','700');
  });
  s+=`</g>`;
  /* 器材／现象与读数同源示意卡：所有量都标「课堂示意」 */
  s+=`<g data-e93-read-card="1"><rect x="620" y="338" width="310" height="140" rx="8"`
    +` fill="#eff6ff" stroke="#93c5fd" stroke-width="1.6"/>`;
  s+=e85t(636,362,'这一组观察什么（课堂示意）',11.5,'#1e293b','','700');
  s+=e85t(636,386,`${R.waterName}；${R.heatName}；相对快慢 ${R.tPop}`,10.5,'#334155');
  s+=e85t(636,408,`气泡 ${n} 颗、水温 ${R.tempC} ℃、气压条 ${R.pRel}（示意）`,10.5,'#334155');
  s+=e85t(636,430,`塞子飞出 ${Math.round(R.popU*100)}%，白气 ${mistN} 团（示意）`,10.5,'#334155');
  s+=e85t(636,452,'试管口不能对着人，塞子不要塞得太紧',10.2,'#b45309');
  s+=e85t(636,470,'热机种类：蒸汽机／内燃机／汽轮机／喷气发动机',10,'#64748b')+`</g>`;
  s+=e85status(F)+e85notice(F.demo);
  return s+'</g>';
}
registerElement('steamPlugRig',{
  name:'加热橡胶塞封口的试管装置（试管／水／橡胶塞／铁架台／酒精灯）',solveKind:'steamPlug',
  desc:E93_TB.steamPlug.slice(0,64),
  icon:'<path d="M -34 -16 L 26 -16 A 16 16 0 0 0 26 16 L -34 16 Z" fill="#e0f2fe" stroke="#475569"/>'
    +'<rect x="-6" y="-16" width="26" height="32" fill="#7dd3fc" stroke="#0284c7"/>'
    +'<rect x="26" y="-12" width="10" height="24" fill="#d97706" stroke="#92400e"/>',
  hitFirst:true,absoluteLayout:true,hit:{w:930,h:560,dx:10,dy:20},paint:steamPlugRigPaint
});

/* ---------- 14.2 汽油机和柴油机模型 ---------- */
function e93valve(x,y,open,label){
  return `<g data-e93-valve="${label}" data-e93-open="${open?1:0}">`
    +`<rect x="${x-16}" y="${y-8}" width="32" height="8" rx="2" fill="#94a3b8" stroke="#475569"/>`
    +`<path d="M ${x-9} ${y} L ${x+9} ${y} L ${x+5} ${e85p(y+(open?14:5))}`
    +` L ${x-5} ${e85p(y+(open?14:5))} Z" fill="${open?'#34d399':'#64748b'}"`
    +` stroke="#334155" stroke-width="1.2"/>`
    +e85t(x,y-14,label+(open?' 打开':' 关闭'),10,open?'#047857':'#64748b','middle')+`</g>`;
}
function heatEngineRigPaint(c,view){
  const F=(view&&view.frame)||M.heatEngineFrame({});
  const R=(F.motion&&F.motion.rig)||F.rig||M.heatEngineFrame({}).rig;
  const MO=F.motion||null,G=F.geom||M.HEAT_ENGINE_VIEW.geom;
  /* 只按同一份曲轴转角算曲柄连杆：活塞销 y = 曲轴中心 y − r·cosθ − √(L²−(r·sinθ)²)，
     所以活塞、连杆、飞轮是从一个量推出来的，不是各画一套动画。 */
  const rad=R.crankAngle*Math.PI/180,cr=G.crankR,L=180;
  const cpx=G.cx+cr*Math.sin(rad),cpy=G.crankY-cr*Math.cos(rad);
  const pinY=cpy-Math.sqrt(Math.max(1,L*L-Math.pow(cr*Math.sin(rad),2)));
  const pistonY=pinY-G.pistonH/2;
  const pistonU=e85cl(Math.round((1-Math.cos(rad))/2*1000)/1000,0,1);
  const showFire=MO?!!MO.rig.showFire:!!(R.spark||R.spray);
  const lift=e85cl(R.valveLift,0,1);
  const gasCol=R.step==='power'?'#f97316':R.step==='compression'?'#fdba74'
    :R.step==='exhaust'?'#cbd5e1':R.model==='petrol'?'#a5d8f5':'#dbeafe';
  let s=`<g data-e93-engine="1" data-e93-step="${R.step}" data-e93-model="${R.model}"`
    +` data-e93-crank="${e85p(R.crankAngle)}" data-e93-piston-u="${e85p(pistonU)}"`
    +` data-e93-in-open="${R.valveIn?1:0}" data-e93-out-open="${R.valveOut?1:0}"`
    +` data-e93-work="${R.work?1:0}" data-e93-rpm="${R.rpm}"`
    +(MO?` data-e93-motion="${MO.phase}"`:``)+`>`;
  s+=e85t(24,32,'汽油机和柴油机模型 · 人教版 2024 九全 14.2',16,'#1e293b','','700');
  s+=e85t(24,54,'按「气阀开闭—活塞方向—能量变化」记录四冲程；一个循环飞轮转 2 圈、对外做功 1 次',11,'#64748b');
  s+=e85steps([{k:'intake',n:'① 吸气冲程'},{k:'compression',n:'② 压缩冲程'},
    {k:'power',n:'③ 做功冲程'},{k:'exhaust',n:'④ 排气冲程'}],R.step,68);
  s+=`<g data-e93-rig-label="1">`+e85t(24,118,`${R.modelName}｜${R.tool}`,10.2,'#0f766e','','600')+`</g>`;
  /* 汽缸剖面：壁、缸内气体、活塞、连杆、曲轴／飞轮 */
  s+=`<g data-e93-cylinder="1">`;
  s+=`<rect x="250" y="146" width="160" height="222" rx="6" fill="#f8fafc"`
    +` fill-opacity="0.5" stroke="#475569" stroke-width="2.4"/>`;
  s+=`<rect data-e93-gas="1" data-e93-gas-t="${e85p(R.gasT)}" x="254" y="150" width="152"`
    +` height="${e85p(Math.max(4,pistonY-150))}" fill="${gasCol}" fill-opacity="0.75"/>`;
  s+=e85t(330,140,'汽缸',10,'#64748b','middle');
  s+=e93valve(282,150,R.valveIn&&lift>0.4,'进气门');
  s+=e93valve(378,150,R.valveOut&&lift>0.4,'排气门');
  /* 顶部：汽油机火花塞、柴油机喷油嘴，机型切换只换这一件，不另画一套汽缸 */
  s+=`<g data-e93-top="${R.top}"><rect x="322" y="120" width="16" height="24" rx="2"`
    +` fill="#cbd5e1" stroke="#475569" stroke-width="1.4"/>`;
  if(R.top==='火花塞')s+=`<path d="M 330 144 L 330 154" stroke="#f59e0b" stroke-width="2"/>`;
  else s+=`<path d="M 330 144 L 326 154 M 330 144 L 334 154" stroke="#0284c7" stroke-width="1.6"/>`;
  s+=e85t(330,114,R.top,10,'#334155','middle')+`</g>`;
  if(showFire){
    s+=`<g data-e93-fire="1" data-e93-fire-kind="${R.spark?'火花塞点火':'喷油嘴喷油自燃'}">`
      +`<path d="M 330 170 l 6 12 12 4 -12 5 -6 12 -6 -12 -12 -5 12 -4 Z"`
      +` fill="#fbbf24" stroke="#ea580c" stroke-width="1.2"/>`
      +e85t(330,216,R.spark?'电火花':'雾状柴油自燃',9.6,'#b45309','middle')+`</g>`;
  }
  s+=`<rect data-e93-piston="1" x="254" y="${e85p(pistonY)}" width="152" height="${G.pistonH}"`
    +` rx="3" fill="#94a3b8" stroke="#334155" stroke-width="2"/>`;
  s+=`<line x1="260" y1="${e85p(pistonY+8)}" x2="400" y2="${e85p(pistonY+8)}" stroke="#e2e8f0" stroke-width="1.4"/>`;
  s+=`<line x1="260" y1="${e85p(pistonY+18)}" x2="400" y2="${e85p(pistonY+18)}" stroke="#e2e8f0" stroke-width="1.4"/>`;
  s+=`<line data-e93-rod="1" x1="${G.cx}" y1="${e85p(pinY)}" x2="${e85p(cpx)}" y2="${e85p(cpy)}"`
    +` stroke="#475569" stroke-width="7" stroke-linecap="round"/>`;
  s+=`<line x1="${G.cx}" y1="${G.crankY}" x2="${e85p(cpx)}" y2="${e85p(cpy)}"`
    +` stroke="#64748b" stroke-width="5" stroke-linecap="round"/>`;
  s+=`<circle cx="${e85p(cpx)}" cy="${e85p(cpy)}" r="5" fill="#fbbf24" stroke="#92400e"/>`;
  /* 飞轮与曲轴同轴同角：一眼看出一个循环飞轮转两圈 */
  s+=`<g data-e93-fly="1" transform="rotate(${e85p(R.flyAngle)} ${G.flyX} ${G.flyY})">`
    +`<circle cx="${G.flyX}" cy="${G.flyY}" r="${G.flyR}" fill="#e2e8f0" stroke="#475569" stroke-width="2.6"/>`
    +`<circle cx="${G.flyX}" cy="${G.flyY}" r="5" fill="#64748b"/>`
    +`<circle cx="${G.flyX}" cy="${G.flyY-G.flyR+9}" r="6" fill="#fbbf24" stroke="#92400e"/>`;
  for(let i=0;i<4;i++){
    const a=i*Math.PI/2;
    s+=`<line x1="${e85p(G.flyX+8*Math.cos(a))}" y1="${e85p(G.flyY+8*Math.sin(a))}"`
      +` x2="${e85p(G.flyX+(G.flyR-4)*Math.cos(a))}" y2="${e85p(G.flyY+(G.flyR-4)*Math.sin(a))}"`
      +` stroke="#94a3b8" stroke-width="2"/>`;
  }
  s+=`</g>`+e85t(G.flyX+54,G.flyY+4,'飞轮／曲轴（同轴）',10,'#64748b');
  s+=e85t(250,466,'连杆',10,'#64748b');
  s+=`</g>`;
  /* 温度／压强示意条：只给趋势，不给温度值与压强值 */
  s+=`<g data-e93-bars="1">`;
  [['温度（示意）',R.gasT,470,'#f97316'],['压强（示意）',R.gasP,510,'#0ea5e9']].forEach(b=>{
    s+=`<rect x="${b[2]}" y="180" width="22" height="110" rx="3" fill="#f1f5f9" stroke="#cbd5e1"/>`;
    s+=`<rect data-e93-bar="${b[0]}" x="${b[2]+3}" y="${e85p(287-104*b[1])}" width="16"`
      +` height="${e85p(104*b[1])}" rx="2" fill="${b[3]}"/>`;
    s+=e85t(b[2]+11,306,b[0].slice(0,2),9.4,'#64748b','middle');
  });
  s+=e85t(462,350,'只示意趋势',9.6,'#94a3b8')+`</g>`;
  s+=`<g data-e93-flow="1"><rect x="536" y="180" width="78" height="150" rx="6"`
    +` fill="#fff7ed" stroke="#fdba74" stroke-width="1.2"/>`;
  s+=e85t(575,200,'气门',10,'#92400e','middle','700');
  s+=e85t(575,220,'活塞',10,'#92400e','middle','700');
  s+=e85t(575,240,R.pistonDir==='向下'?'↓ 向下':'↑ 向上',11,'#b45309','middle','700');
  s+=e85t(575,266,'能量',10,'#92400e','middle','700');
  s+=e85t(575,288,R.energyText.replace(' → ','→'),9,'#334155','middle');
  s+=e85t(575,316,R.work?'对外做功':'靠飞轮惯性',9,'#b45309','middle')+`</g>`;
  /* 教材四冲程表：按「气阀开闭—活塞方向—能量变化」逐行记录，当前行高亮 */
  s+=`<g data-e93-stroke-table="1"><rect x="620" y="140" width="310" height="200" rx="8"`
    +` fill="#f8fafc" stroke="#93c5fd" stroke-width="1.6"/>`;
  s+=e85t(636,164,'教材任务 · 四冲程记录表',11.5,'#1e293b','','700');
  s+=e85t(636,184,'冲程　进气门　排气门　活塞　能量转化',9.6,'#475569');
  M.HEAT_ENGINE_VIEW.order.forEach((k,i)=>{
    const st=M.HEAT_ENGINE_VIEW.strokes[k],on=k===R.step;
    s+=`<rect x="632" y="${190+i*34}" width="286" height="30" rx="4"`
      +` fill="${on?'#dbeafe':'#fff'}" stroke="${on?'#3b82f6':'#e2e8f0'}" stroke-width="1"/>`;
    s+=e85t(638,210+i*34,`${st.name.slice(0,2)}　${st.in}　　${st.out}　　${st.piston==='向下'?'下':'上'}　${st.energy==='—'?'—':st.energy.replace(' → ','→')}`,
      9.8,on?'#1d4ed8':'#475569','',on?'700':'400');
  });
  s+=e85t(636,332,'换机型再做四个冲程，比较哪里不同',9.6,'#64748b')+`</g>`;
  /* 机型对比／转速换算／效率：借参考站的三个表，但只标典型示意值，不冒充实测 */
  s+=`<g data-e93-compare="1"><rect x="620" y="348" width="310" height="130" rx="8"`
    +` fill="#f0fdfa" stroke="#0f766e" stroke-width="1.4"/>`;
  s+=e85t(636,370,`机型对比：${R.modelName}`,11,'#0f766e','','700');
  s+=e85t(636,390,`顶部是${R.top}；吸气吸入${R.intakeName}`,9.8,'#334155');
  s+=e85t(636,408,`${R.compressName}；${R.fireName.slice(0,20)}`,9.4,'#334155');
  s+=e85t(636,428,`${R.rpm} r/min = ${R.rps} r/s：每秒 ${R.strokesPerSec} 个冲程、做功 ${R.workPerSec} 次`,9.6,'#b45309');
  s+=e85t(636,446,'每秒冲程数 = r/s×2；做功次数 = r/s÷2',9.4,'#64748b');
  s+=e85t(636,464,`η = W有/Q放＜100%；${R.etaName}（典型示意值）`,9.4,'#64748b')+`</g>`;
  s+=e85status(F)+e85notice(F.demo);
  return s+'</g>';
}
registerElement('heatEngineRig',{
  name:'汽油机和柴油机模型（汽缸／活塞／连杆／曲轴飞轮／气门／火花塞或喷油嘴）',solveKind:'heatEngine',
  desc:E93_TB.heatEngine.slice(0,64),
  icon:'<rect x="-22" y="-34" width="44" height="64" fill="#f8fafc" stroke="#475569"/>'
    +'<rect x="-20" y="-2" width="40" height="12" fill="#94a3b8" stroke="#334155"/>'
    +'<line x1="0" y1="10" x2="8" y2="30" stroke="#475569" stroke-width="4"/>'
    +'<circle cx="8" cy="30" r="6" fill="#e2e8f0" stroke="#475569"/>',
  hitFirst:true,absoluteLayout:true,hit:{w:930,h:560,dx:10,dy:20},paint:heatEngineRigPaint
});

/* ---- 第九十七节续接：九全第二十章 11 套教材装置画法 ----
 * 画法只读内核 emFrame() 给出的同一份帧，不另算物理、不读全局 state。
 * 每套装置都带 data-em97-* 判据锚点；教材装置按课本器材画，不拿自创示意图顶替。 */
function em97Frame(kind,c,view){
  return (view&&view.frame)||M.emFrame(kind,(c&&c.p)||{},null);
}
function em97Steps(kind){return (M.emSteps&&M.emSteps(kind))||(M.EM_STEPS[kind]||[])}
function em97T(x,y,s,size,col,anchor,weight){return e85t(x,y,s,size,col,anchor,weight)}
function em97P(n){return e85p(n)}
function em97BarMagnet(x,y,w,h,flip,label){
  /* 与内核 emDipoleAngle 同源：默认等效 N 极在 +x（画面右）、S 极在 -x（画面左）。
     对调磁极只互换两端，绝不另给一套方向，否则磁针指向与磁体标注反着来。 */
  const nL=flip?'N':'S',nR=flip?'S':'N';
  const cL=nL==='N'?'#ef4444':'#3b82f6',bL=nL==='N'?'#991b1b':'#1e3a8a';
  const cR=nR==='N'?'#ef4444':'#3b82f6',bR=nR==='N'?'#991b1b':'#1e3a8a';
  return `<g data-em97-magnet="1" data-em97-flip="${flip?1:0}">`
    +`<rect x="${x-w/2}" y="${y-h/2}" width="${w/2}" height="${h}" rx="3" fill="${cL}" stroke="${bL}" stroke-width="1.4"/>`
    +`<rect x="${x}" y="${y-h/2}" width="${w/2}" height="${h}" rx="3" fill="${cR}" stroke="${bR}" stroke-width="1.4"/>`
    +`<text x="${x-w/4}" y="${y+7}" font-size="17" fill="#ffffff" text-anchor="middle" font-weight="700">${nL}</text>`
    +`<text x="${x+w/4}" y="${y+7}" font-size="17" fill="#ffffff" text-anchor="middle" font-weight="700">${nR}</text>`
    +(label?em97T(x,y+h/2+20,label,10.5,'#64748b','middle'):'')+`</g>`;
}
function em97Needle(x,y,angle,r,showPole){
  const rad=(angle||0)*Math.PI/180;
  const nx=x+r*Math.cos(rad),ny=y-r*Math.sin(rad),sx=x-r*Math.cos(rad),sy=y+r*Math.sin(rad);
  return `<g data-em97-needle="1" data-em97-needle-angle="${em97P(angle||0)}">`
    +`<circle cx="${x}" cy="${y}" r="4" fill="#334155"/>`
    +`<line x1="${sx}" y1="${sy}" x2="${nx}" y2="${ny}" stroke="#dc2626" stroke-width="5" stroke-linecap="round"/>`
    +`<line x1="${sx}" y1="${sy}" x2="${x}" y2="${y}" stroke="#1d4ed8" stroke-width="5" stroke-linecap="round"/>`
    +(showPole?em97T(nx+11*Math.cos(rad),ny-11*Math.sin(rad),'N',10,'#b91c1c','middle','700'):'')
    +`</g>`;
}
/* 磁感线：假想曲线，只画方向箭头，不画成物质在流动，也不作场强定量标尺。 */
function em97FieldLines(x,y,w,h,flip){
  const dir=flip?-1:1;let s=`<g data-em97-field-lines="1" data-em97-flip="${flip?1:0}"`
    +` data-em111-field="1" data-em111-lines-n="5">`;
  for(let i=-2;i<=2;i++){
    const off=i*26,endX=x-w/2*dir,startX=x+w/2*dir;
    s+=`<path d="M ${startX} ${y+off*0.35} Q ${x} ${y+off*1.6+ (i%2?18:-18)} ${endX} ${y+off*0.35}"`
      +` fill="none" stroke="#0e7490" stroke-width="1.5" stroke-dasharray="6 4" opacity="0.8"`
      +` data-em111-field-line="1"/>`;
    s+=`<polygon points="${x-9*dir},${y+off*1.2} ${x+9*dir},${y+off*1.2-5} ${x+9*dir},${y+off*1.2+5}" fill="#0e7490" opacity="0.85"/>`;
  }
  return s+`</g>`;
}
function em97Filings(x0,y0,cols,rows,dx,dy,u,angleOf){
  let s=`<g data-em97-filings="1" data-em97-filings-u="${em97P(u==null?1:u)}">`;
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
    const x=x0+i*dx,y=y0+j*dy,a=angleOf(i,j)*(u==null?1:u)+(1-(u==null?1:u))*((i*7+j*13)%90-45);
    const rad=a*Math.PI/180,L=11;
    s+=`<line x1="${em97P(x-L*Math.cos(rad))}" y1="${em97P(y+L*Math.sin(rad))}"`
      +` x2="${em97P(x+L*Math.cos(rad))}" y2="${em97P(y-L*Math.sin(rad))}"`
      +` stroke="#64748b" stroke-width="2" stroke-linecap="round" opacity="0.8"/>`;
  }
  return s+`</g>`;
}
function em97NeedleArray(x0,y0,cols,rows,dx,dy,angle,showPole){
  let s=`<g data-em97-needle-array="1">`;
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++)s+=em97Needle(x0+i*dx,y0+j*dy,angle,9,showPole!==false);
  return s+`</g>`;
}
function em97Solenoid(x,y,w,h,turns,current,label){
  const n=Math.min(16,Math.max(4,turns||8));
  let s=`<g data-em97-solenoid="1" data-em97-turns="${n}" data-em97-current="${current}">`;
  s+=`<rect x="${x-w/2}" y="${y-h/2}" width="${w}" height="${h}" rx="8" fill="#f8fafc" stroke="#94a3b8"/>`;
  for(let i=0;i<n;i++){
    const cx=x-w/2+(i+0.5)*w/n;
    s+=`<ellipse cx="${cx}" cy="${y}" rx="${em97P(w/n*0.42)}" ry="${h/2-6}" fill="none" stroke="#b45309" stroke-width="2.4"/>`;
    s+=`<text x="${cx}" y="${y-h/2-5}" font-size="9" fill="#b45309" text-anchor="middle">${current==='ccw'?'⊙':'⊗'}</text>`;
  }
  if(label)s+=em97T(x,y+h/2+19,label,10.5,'#64748b','middle');
  return s+`</g>`;
}
/* 第一百一十一节：磁感线统一用虚线，且每条线上画一个方向箭头。
 * 〔教材配套课件/教学设计·人教版 20.1，中偏强〕「磁感线是假想的，实际并不存在，
 *  磁感线用虚线画」「磁感线都是从磁体的北极出来，回到南极，每一条磁感线上画一箭头表示方向」。
 * 〔厂商作品源码·seesciencelab.com，中〕参考站反而用实线带箭头，这里按教材配套规矩与 ken哥 要求统一虚线。
 * 五条虚线画在 U 形两臂之间的背景层，真实器材（导线/线圈/换向器）仍画在它上面。 */
function em97GapFieldLines(x,y,h,poleUp){
  const down=poleUp==='Nup',c='#0e7490';
  let s=`<g data-em111-field="1" data-em111-pole="${poleUp}" data-em111-lines-n="5">`;
  for(let i=-2;i<=2;i++){
    const lx=x+i*38,y1=y-h/2+16,y2=y+h/2-16,my=y+(down?18:-18);
    s+=`<line x1="${em97P(lx)}" y1="${em97P(y1)}" x2="${em97P(lx)}" y2="${em97P(y2)}"`
      +` stroke="${c}" stroke-width="1.5" stroke-dasharray="6 4" opacity="0.62"`;
    s+=` data-em111-field-line="1" data-em111-dir="${down?'N2S':'S2N'}"/>`;
    /* 箭头只表示方向，不表示磁场在流动，也不作场强定量标尺。 */
    s+=`<polygon points="${em97P(lx-5)},${em97P(my+(down?-5:5))} ${em97P(lx+5)},${em97P(my+(down?-5:5))} `
      +`${em97P(lx)},${em97P(my+(down?6:-6))}" fill="${c}" opacity="0.8"/>`;
  }
  return s+`</g>`;
}
/* labelY 可让某一课把标注挪到磁体上方空白处，避免挤在粗描边与底部说明之间。 */
function em97Horseshoe(x,y,poleUp,gap,showLabel,labelY){
  const up=poleUp==='Nup'?['N','#ef4444','#991b1b']:['S','#3b82f6','#1e3a8a'];
  const dn=poleUp==='Nup'?['S','#3b82f6','#1e3a8a']:['N','#ef4444','#991b1b'];
  const h=gap||150;
  let s=`<g data-em97-horseshoe="1" data-em97-pole="${poleUp}">`;
  s+=`<path d="M ${x-110} ${y-h/2-34} L ${x+110} ${y-h/2-34} L ${x+110} ${y+h/2+34} L ${x-110} ${y+h/2+34} Z"`
    +` fill="none" stroke="#475569" stroke-width="26" stroke-linejoin="round"/>`;
  s+=`<rect x="${x-84}" y="${y-h/2-30}" width="76" height="24" rx="3" fill="${up[1]}" stroke="${up[2]}"/>`
    +`<text x="${x-46}" y="${y-h/2-12}" font-size="14" fill="#fff" text-anchor="middle" font-weight="700">${up[0]}</text>`;
  s+=`<rect x="${x+8}" y="${y+h/2+6}" width="76" height="24" rx="3" fill="${dn[1]}" stroke="${dn[2]}"/>`
    +`<text x="${x+46}" y="${y+h/2+24}" font-size="14" fill="#fff" text-anchor="middle" font-weight="700">${dn[0]}</text>`;
  /* 第一百一十一节：凡画磁场处都要标出来；方向跟着磁极控件变，不再永远写 N → S。
   * 「画面标注」选「都不标」时，这行字与虚线一起收起（参考站 labels 显示复选）。 */
  if(showLabel!==false)
    s+=em97T(x,labelY||y+h/2+58,`磁感线（虚线，假想）：${poleUp==='Nup'?'竖直方向 N → S':'竖直方向 S → N'}`,
      10,'#64748b','middle');
  return s+`</g>`;
}
function em97Meter(x,y,angle,label){
  let s=`<g data-em97-meter="1" data-em97-meter-angle="${em97P(angle||0)}">`;
  s+=`<rect x="${x-62}" y="${y-58}" width="124" height="82" rx="8" fill="#f8fafc" stroke="#475569" stroke-width="1.6"/>`;
  s+=`<path d="M ${x-46} ${y+8} A 46 46 0 0 1 ${x+46} ${y+8}" fill="none" stroke="#cbd5e1" stroke-width="2"/>`;
  s+=em97T(x,y-6,'0',10,'#64748b','middle')+em97T(x-48,y+4,'−',11,'#64748b','middle')+em97T(x+48,y+4,'+',11,'#64748b','middle');
  const rad=(90-(angle||0))*Math.PI/180;
  s+=`<line x1="${x}" y1="${y+8}" x2="${em97P(x+42*Math.cos(rad))}" y2="${em97P(y+8-42*Math.sin(rad))}"`
    +` stroke="#dc2626" stroke-width="2.6" stroke-linecap="round"/>`;
  s+=`<circle cx="${x}" cy="${y+8}" r="4" fill="#334155"/>`;
  if(label)s+=em97T(x,y+42,label,10.5,'#334155','middle','600');
  return s+`</g>`;
}
/* ---- 第一百二十二节：开关公共元件（抽到元件层公共区，两课共用一份画法）----
 * ken哥「不是本身就有开关公共元件吗」：第一百二十一节与第一百零九节的 data-em109-switch
 * 是同一套开关画法各自内联了一遍，本课把它收成一行可复用的公共元件。
 * 画面锚点 data-em109-switch / data-em109-switch-on 一字不变；新增 data-em97-switch-hit
 * 只是给捕获阶段的点击接管用，不改变任何一课的物理与判据语义。 */
function em97SwitchParts(x,y,w,h,on,label){
  const W=w||56,H=h||26,pad=label?32:12;
  return `<g data-em109-switch="1" data-em109-switch-on="${on?1:0}"`
    +` data-em97-switch-hit="1" style="cursor:pointer">`
    /* 透明命中底：闸刀线与标签之间原本是空隙，正好被回路导线穿过，
     * 真人点开关中心会点到导线而不是开关；铺满整个元件包围盒后才「直接操作开关」。 */
    +`<rect x="${em97P(x)}" y="${em97P(y-pad)}" width="${em97P(W)}" height="${em97P(H+pad)}"`
    +` fill="transparent" data-em97-switch-pad="1"/>`
    +`<rect x="${em97P(x)}" y="${em97P(y)}" width="${em97P(W)}" height="${em97P(H)}" rx="4"`
    +` fill="${on?'#dcfce7':'#e2e8f0'}" stroke="#475569"/>`
    +em97T(x+W/2,y+18,on?'闭合':'断开',11,'#334155','middle','700')
    +`<line x1="${em97P(x+14)}" y1="${em97P(y-10)}"`
    +` x2="${em97P(on?x+42:x+34)}" y2="${em97P(on?y-10:y-22)}"`
    +` stroke="#475569" stroke-width="2.4"/>`
    /* 放大复核：标签正好被回路竖线穿过，垫一小块纸白底再写字，不改开关与回路位置。 */
    +(label?`<rect x="${em97P(x+W/2-24)}" y="${em97P(y-42)}" width="48" height="14" rx="3"`
      +` fill="#fffefa" opacity="0.94"/>`
      +em97T(x+W/2,y-32,label,9.5,'#64748b','middle'):'')+`</g>`;
}
function em97Battery(x,y,on,reverse){
  let s=`<g data-em97-battery="1" data-em97-on="${on?1:0}" data-em97-reverse="${reverse?1:0}">`;
  s+=`<rect x="${x-32}" y="${y-12}" width="64" height="26" rx="4" fill="${on?'#fde68a':'#e2e8f0'}" stroke="#475569"/>`;
  s+=em97T(x,y+6,on?(reverse?'−  +':'+  −'):'电源',11,'#334155','middle','700');
  s+=`<rect x="${x-14}" y="${y-34}" width="28" height="14" rx="3" fill="${on?'#34d399':'#cbd5e1'}" stroke="#334155"/>`;
  s+=em97T(x,y-24,on?'闭合':'断开',9,'#334155','middle');
  return s+`</g>`;
}
function em97Lamp(x,y,ratio){
  const on=ratio>0.08,r=18;
  return `<g data-em97-lamp="1" data-em97-lamp-ratio="${em97P(ratio||0)}">`
    +(on?`<circle cx="${x}" cy="${y}" r="${r+14}" fill="#fde68a" opacity="${em97P(0.25+0.6*(ratio||0))}"/>`:'')
    +`<circle cx="${x}" cy="${y}" r="${r}" fill="${on?'#fde68a':'#f8fafc'}" stroke="#475569" stroke-width="1.6"/>`
    +`<path d="M ${x-8} ${y+8} L ${x+8} ${y-8} M ${x-8} ${y-8} L ${x+8} ${y+8}" stroke="#b45309" stroke-width="2"/>`
    +em97T(x,y+38,'小灯泡',10,'#64748b','middle')+`</g>`;
}
function em97Arrow(x1,y1,x2,y2,col,label){
  const a=Math.atan2(y2-y1,x2-x1),L=9;
  return `<g data-em97-arrow="1"><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"`
    +` stroke="${col}" stroke-width="2.6" stroke-linecap="round"/>`
    +`<polygon points="${x2},${y2} ${x2-L*Math.cos(a-0.5)},${y2-L*Math.sin(a-0.5)}`
    +` ${x2-L*Math.cos(a+0.5)},${y2-L*Math.sin(a+0.5)}" fill="${col}"/>`
    +(label?em97T((x1+x2)/2,(y1+y2)/2-9,label,10.5,col,'middle','600'):'')+`</g>`;
}
/* 通用壳：标题、教材步骤条、装置、右侧观察卡、状态行、示意量免责，十一课共用一份版式。 */
function em97Shell(kind,F,body,cardTitle,cardLines,stepKey){
  const R=F.rig,V=F.geom,steps=em97Steps(kind);
  const cur=stepKey||R.step||'';
  let s=`<g data-em97-rig="1" data-em97-kind="${kind}" data-em97-step="${cur}"`
    +` data-em97-phase="${F.phase}" data-em97-can-run="${R.canRun?1:0}">`;
  s+=em97T(24,32,`人教版 2024 九全 第二十章 · ${({fieldDirection:'20.1 想想做做',poleInteraction:'20.1 磁现象',
    oersted:'20.2 演示',solenoidField:'20.2 分组实验',solenoidDistribution:'20.2 实验',
    electromagnet:'20.3 电磁铁',wireForce:'20.4 演示 图 20.4-1',coilTwist:'20.4 演示 图 20.4-2/20.4-5',
    motorContinuous:'20.4 想想做做/换向器',inductionCondition:'20.6 实验',handGenerator:'20.6 发电机'})[kind]}`,16,'#1e293b','','700');
  s+=em97T(24,54,'按教材步骤一步一步做：先猜 → 记这一组 → 自己写结论；装置按课本器材画',11,'#64748b');
  if(steps.length)s+=e85steps(steps.slice(0,5),cur,66);
  s+=body(F);
  /* 第一百二十三节：本课教材装置的通断若还没画出开关，通用壳在右侧观察卡下方空白
   * 补一个公共开关元件（与 122 节完全同一份 em97SwitchParts 画法与命中锚点）；
   * 由 EM123_OPS 配置表按课声明，壳里不写实验名，也不新增物理参数。 */
  const O123=(M&&M.EM123_OPS)||null;
  if(O123&&O123.ops[kind]&&O123.ops[kind].via==='slot'){
    const sl=O123.slot;
    s+=em97SwitchParts(sl.x,sl.y,sl.w,sl.h,
      M.em123Closed?M.em123Closed(kind,F.params):false,O123.ops[kind].label);
  }
  s+=e85card(V.panelX,V.panelY,V.panelW,Math.min(330,64+(cardLines||[]).length*18),
    cardTitle||'这一组要看什么',(cardLines||[]).map(x=>String(x).slice(0,28)),'blue');
  s+=e85status(F)+e85notice(M.EM_DEMO);
  return s+'</g>';
}
/* ① 研究磁场的方向：条形磁体 + 磁感线／铁屑／小磁针阵列 + 可拖动探测点的小磁针 */
/* 第一百零九节：参考站 field.js 的中点法追踪结果由内核帧给，元件层只把示意坐标换成像素，
 * 不自算场方向。铁屑／小磁针阵列也读同一份 F.em109.grid，两种显示只差有没有 N/S 标记。 */
function em97TracedLines(lines,cx,cy,scale){
  let s=`<g data-em109-lines="1" data-em109-lines-n="${lines.length}" data-em111-field="1"`
    +` data-em111-lines-n="${lines.length}">`;
  lines.forEach(pts=>{if(pts.length<2)return;
    /* 第一百一十一节：教材配套规矩「磁感线用虚线画、每条线画一箭头表示方向」。 */
    s+=`<path d="M${pts.map(p=>em97P(cx+p[0]*scale)+' '+em97P(cy-p[1]*scale)).join(' L')}"`
      +` fill="none" stroke="#0e7490" stroke-width="1.5" stroke-dasharray="6 4" opacity="0.75"`
      +` data-em111-field-line="1"/>`;
    const mid=pts[Math.floor(pts.length/2)]||pts[0],nxt=pts[Math.floor(pts.length/2)+1]||pts[pts.length-1];
    if(mid&&nxt){
      const a=Math.atan2(-(nxt[1]-mid[1]),nxt[0]-mid[0]),mx=cx+mid[0]*scale,my=cy-mid[1]*scale;
      s+=`<polygon points="${em97P(mx+7*Math.cos(a))},${em97P(my+7*Math.sin(a))} `
        +`${em97P(mx-4*Math.cos(a)-4*Math.sin(a))},${em97P(my-4*Math.sin(a)+4*Math.cos(a))} `
        +`${em97P(mx-4*Math.cos(a)+4*Math.sin(a))},${em97P(my-4*Math.sin(a)-4*Math.cos(a))}"`
        +` fill="#0e7490" opacity="0.8"/>`;
    }
  });
  return s+`</g>`;
}
function em97GridDisplay(grid,show){
  let s=`<g data-em109-grid="1" data-em109-grid-n="${grid.length}" data-em109-grid-show="${show}">`;
  grid.forEach(g=>{
    /* 内核给的是数学角（y 向上），画布 y 向下，故取负；短线按固定长度画，不表示场强。 */
    const a=-g.a*Math.PI/180,L=show==='needles'?9:11;
    s+=`<line x1="${em97P(g.x-L*Math.cos(a))}" y1="${em97P(g.y+L*Math.sin(a))}"`
      +` x2="${em97P(g.x+L*Math.cos(a))}" y2="${em97P(g.y-L*Math.sin(a))}"`
      +` stroke="${show==='needles'?'#b91c1c':'#64748b'}" stroke-width="${show==='needles'?2:1.6}"/>`;
    if(show==='needles')s+=`<circle cx="${em97P(g.x+L*Math.cos(a))}" cy="${em97P(g.y-L*Math.sin(a))}" r="2.6" fill="#ef4444"/>`;
  });
  return s+`</g>`;
}
/* ---- 第一百一十节：参考站 magnetic-field 的蹄形磁铁／地磁场两个场景的实物形象 ----
 * 〔厂商作品页面·中〕蹄形间隙「从上臂 N 极到下臂 S 极」、地磁场画子午剖面；
 * 〔本项目工程判断·弱〕轮廓与半径是课堂示意量，地球内虚线只提示磁通闭合方向，
 * 不画成「地球里藏着一根永磁体」，也不给 μT 数值。 */
function em97HorseshoeScene(cx,cy,s,flip){
  const x0=em97P(cx-1.5*s),x1=em97P(cx-0.4*s),x2=em97P(cx+0.55*s);
  const ya=em97P(cy-0.95*s),yb=em97P(cy-0.55*s),yc=em97P(cy+0.55*s),yd=em97P(cy+0.95*s);
  const cN=flip?'#3b82f6':'#ef4444',cS=flip?'#ef4444':'#3b82f6';
  let g=`<g data-em110-scene="horseshoe" data-em110-flip="${flip?1:0}">`;
  g+=`<path d="M${x2} ${ya} L${x0} ${ya} L${x0} ${yd} L${x2} ${yd}" fill="none"`
    +` stroke="#64748b" stroke-width="26" stroke-linejoin="round" stroke-linecap="butt"/>`;
  g+=`<rect x="${em97P(cx+0.15*s)}" y="${em97P(cy-0.95*s-14)}" width="30" height="28" rx="3" fill="${cN}"/>`;
  g+=`<rect x="${em97P(cx+0.15*s)}" y="${em97P(cy+0.95*s-14)}" width="30" height="28" rx="3" fill="${cS}"/>`;
  g+=em97T(cx+0.32*s,cy-0.95*s+7,flip?'S':'N',12,'#fff','middle','700');
  g+=em97T(cx+0.32*s,cy+0.95*s+7,flip?'N':'S',12,'#fff','middle','700');
  /* 第一百一十一节：这条青蓝线表示间隙磁场方向，按教材规矩改虚线＋箭头，
   * 不能和受力 F／电流 I 那些实线箭头混成一类。 */
  const fx=cx+0.55*s,fy1=cy-0.42*s,fy2=cy+0.42*s;
  g+=`<line x1="${em97P(fx)}" y1="${em97P(fy1)}" x2="${em97P(fx)}" y2="${em97P(fy2)}"`
    +` stroke="#0891b2" stroke-width="2.6" stroke-dasharray="6 4" data-em111-field-line="1"/>`
    +`<polygon points="${em97P(fx)},${em97P(fy2)} ${em97P(fx-6)},${em97P(fy2-9)} `
    +`${em97P(fx+6)},${em97P(fy2-9)}" fill="#0891b2"/>`;
  /* 放大复核修正：这行字原在 cy+1.15*s，正好压在 U 形下臂的粗描边上，挪到实体下方空白。 */
  g+=em97T(cx,cy+1.45*s,'蹄形磁体：磁感线（虚线，假想）从上臂 N → 下臂 S',10.5,'#475569','middle');
  return g+`</g>`;
}
function em97EarthScene(cx,cy,s){
  const r=em97P(1.02*s);
  let g=`<g data-em110-scene="earth">`;
  g+=`<circle cx="${em97P(cx)}" cy="${em97P(cy)}" r="${r}" fill="#dbeafe" stroke="#2563eb" stroke-width="2"/>`;
  g+=`<line x1="${em97P(cx)}" y1="${em97P(cy-1.35*s)}" x2="${em97P(cx)}" y2="${em97P(cy+1.35*s)}"`
    +` stroke="#94a3b8" stroke-width="1.4" stroke-dasharray="5 4"/>`;
  g+=`<path d="M${em97P(cx-0.55*s)} ${em97P(cy)} Q${em97P(cx)} ${em97P(cy-0.7*s)} ${em97P(cx+0.55*s)} ${em97P(cy)}"`
    +` fill="none" stroke="#60a5fa" stroke-width="1.6" stroke-dasharray="4 4"/>`;
  g+=em97T(cx,cy-1.42*s,'地理北极',10.5,'#1e3a8b','middle','700');
  g+=em97T(cx,cy+1.48*s,'地理南极',10.5,'#1e3a8b','middle','700');
  g+=em97T(cx,cy+1.78*s,'地磁场子午剖面（定性拓展，不是教材演示实验）',10,'#64748b','middle');
  return g+`</g>`;
}
/* 参考站 oersted-solenoid 的「直接拖动磁针」「叠加地磁」「显示装置磁感线」共用零件。 */
function em97ProbeParts(px,py,angle,label,anchor){
  let g=`<g data-em110-probe="1">`;
  g+=`<circle cx="${px}" cy="${py}" r="22" fill="none" stroke="#f59e0b" stroke-width="2.4"`
    +` data-em109-handle="1" style="cursor:grab"/>`;
  g+=`<circle cx="${px}" cy="${py}" r="22" fill="transparent" data-em109-hit="1"/>`;
  if(angle!==null&&angle!==undefined)g+=em97Needle(px,py,angle,17,true);
  else g+=em97T(px,py+4,'没有确定方向',9,'#b91c1c','middle');
  g+=em97T(px+30,py-26,label,10,'#92400e','','600');
  if(anchor)g+=anchor;
  return g+`</g>`;
}
function em97DeviceFieldParts(F,cx,cy,s){
  const A=F.em109||{},d=(A.deviceLines||[])[0];
  let g=`<g data-em110-device="1" data-em110-geomag="${A.geomag||'off'}"`
    +` data-em110-show-field="${A.showField||'off'}" data-em111-field="1">`;
  if(A.showField==='on'&&d){
    const x=cx+d.x*s,y=cy-d.y*s,a=-d.a*Math.PI/180,L=52;
    /* 放大复核修正：这里原来还写一行「装置磁场方向（青蓝，示意）」，
     * 与探针标签、装置标题挤在同一条线上；箭头本身已是青蓝虚线，观察卡里另有说明。 */
    g+=`<line x1="${em97P(x-L*Math.cos(a))}" y1="${em97P(y+L*Math.sin(a))}"`
      +` x2="${em97P(x+L*Math.cos(a))}" y2="${em97P(y-L*Math.sin(a))}"`
      +` stroke="#0891b2" stroke-width="2.6" stroke-dasharray="6 4"`
      +` data-em110-field-line="1" data-em111-field-line="1"/>`;
  }
  /* 放大复核修正：箭头原在 (140,420)，标签正好压在电源「闭合／断开」上，挪到右下空白。
   * 第一百一十一节：地磁也是磁场，同样改成虚线＋箭头并保留「地磁（示意，指北）」标注。 */
  if(A.geomag==='on')g+=`<line x1="590" y1="430" x2="590" y2="392"`
    +` stroke="#16a34a" stroke-width="2.6" stroke-dasharray="6 4" data-em111-field-line="1"/>`
    +`<polygon points="590,392 585,401 595,401" fill="#16a34a"/>`
    +em97T(590,384,'地磁（示意，指北）',9.5,'#16a34a','middle');
  return g+`</g>`;
}
function em97FieldDirectionRigPaint(c,view){
  const F=em97Frame('fieldDirection',c,view),R=F.rig,V=F.geom,A=F.em109||{lines:[],grid:[],probe:null};
  const px=em97P(V.magnetX+R.x*72),py=em97P(V.magnetY-R.y*72);
  return em97Shell('fieldDirection',F,f=>{
    let s=`<g data-em97-scene="fieldDirection" data-em110-scene="${R.scene||'bar'}"`
      +` data-em109-probe-x="${em97P(R.x)}"`
      +` data-em109-probe-y="${em97P(R.y)}" data-em109-show="${R.show}">`;
    if(R.show==='field')s+=em97TracedLines(A.lines,V.magnetX,V.magnetY,72);
    if(R.show==='filings'||R.show==='needles')s+=em97GridDisplay(A.grid,R.show);
    /* 第一百零九节放大复核：12 条追踪磁感线会经过磁体下沿，原来那行
     * 「条形磁体（可『对调磁极』）」灰字正好被线压住看不清；这一信息在
     * 步骤条「③ 对调磁极再探」和磁极下拉框里都有，不再叠一层字。 */
    /* 第一百一十节：三场景换实物形象，磁感线／格点／探针方向仍全读同一份 F.em109。 */
    if(R.scene==='horseshoe')s+=em97HorseshoeScene(V.magnetX,V.magnetY,72,R.flipped);
    else if(R.scene==='earth')s+=em97EarthScene(V.magnetX,V.magnetY,72);
    else s+=em97BarMagnet(V.magnetX,V.magnetY,V.barW,V.barH,R.flipped,'');
    /* 金色探针 44px 命中范围（参考 main.js 的可拖命中区），磁体内不可探测。 */
    s+=`<circle cx="${px}" cy="${py}" r="22" fill="none" stroke="#f59e0b" stroke-width="2.4" data-em97-probe="${R.probe}"`
      +` data-em109-handle="1" style="cursor:grab"/>`;
    s+=`<circle cx="${px}" cy="${py}" r="22" fill="transparent" data-em109-hit="1"/>`;
    /* 第一百一十二节放大复核：拖到画面下方说明文字一带时，针尖 N 字会压住
     * 「蹄形磁体：磁感线…」「地磁场子午剖面…」；这时候把针尖字母收起。
     * 角度与坐标并没有丢：观察卡「N 极指向」与工具条都读同一份内核帧。 */
    s+=em97Needle(px,py,F.needleAngle,17,R.y>-1.0);
    /* 第一百一十二节：磁针能真人拖到任意点后，别再只写「A 点」；坐标与角度统一由
     * 观察卡「当前 (x, y) · 快捷 A」「N 极指向」与工具条给（同一份 R.x/R.y），
     * 针旁不再挂跟着拖的文字标签——144 组位置扫描里长/短标签都会压到静态说明。 */
    /* 第一百一十一节：三种场景都把「这是磁感线、用虚线画、是假想的」标在画面上。 */
    const note={bar:'磁感线（虚线，假想）：箭头只表示方向，不是磁场在流动',
      horseshoe:'磁感线（虚线，假想）：间隙里从上臂 N 极指向下臂 S 极，不沿 U 形实体轮廓走',
      earth:'磁感线（虚线，假想）：地磁场是定性拓展场景，赤道附近 N 端向上'}[R.scene||'bar'];
    s+=em97T(24,458,R.show==='filings'?'铁屑只显形状、没有 N/S 标记，单凭铁屑定不了方向':note,11,'#0e749e');
    return s+`</g>`;
  },'观察与记录',['当前 ('+Number(R.x).toFixed(2)+', '+Number(R.y).toFixed(2)+') · 快捷 '+R.probe,
    'N 极指向：'+F.needleAngle+'°（示意）',
    '场景：'+({bar:'条形磁体',horseshoe:'蹄形磁体',earth:'地磁场（拓展）'})[R.scene||'bar'],
    '显示：'+({field:'磁感线',filings:'铁屑朝向',needles:'小磁针阵列'})[R.show],
    '磁极：'+(R.flipped?'已对调':'原来'),'每点都可对调磁极再记一组']);
}
/* ② 磁极间相互作用：两块条形磁体，悬挂那块随排斥/吸引偏转 */
function em97PoleInteractionRigPaint(c,view){
  const F=em97Frame('poleInteraction',c,view),R=F.rig,V=F.geom;
  const gap=R.gap==='near'?34:92,cx=V.magnetX+130+gap;
  return em97Shell('poleInteraction',F,f=>{
    let s=`<g data-em97-scene="poleInteraction" data-em97-pair="${R.pair}" data-em97-action="${R.action}">`;
    s+=`<line x1="${cx}" y1="150" x2="${cx}" y2="${V.magnetY-40}" stroke="#94a3b8" stroke-width="2" stroke-dasharray="5 4"/>`;
    s+=em97T(cx-6,146,'悬线',9.5,'#94a3b8','end');
    s+=`<g transform="rotate(${em97P(F.swing)} ${cx} ${V.magnetY})">`
      +em97BarMagnet(cx,V.magnetY,150,44,R.pair[1]==='S','')+`</g>`;
    s+=em97T(cx,380,`悬挂磁体：${R.pair[1]} 极朝向来的一块`,10.5,'#64748b','middle');
    s+=em97BarMagnet(V.magnetX-40,V.magnetY,150,44,R.pair[0]==='S',`手持磁体：${R.pair[0]} 极靠近`);
    s+=em97Arrow(V.magnetX+40,V.magnetY-62,V.magnetX+40+(R.same?-1:1)*58,V.magnetY-62,
      R.same?'#dc2626':'#059669',R.action);
    s+=em97T(24,458,`靠近的两端：${R.pair}　现象：${R.action}　示意偏角：${F.swing}°`,11.5,'#334155');
    return s+`</g>`;
  },'观察与记录',['靠近的两端：'+R.pair,'现象：'+R.action,'距离：'+(R.gap==='near'?'较近':'较远'),
    '示意偏角：'+F.swing+'°','同名／异名各记一组']);
}
/* ③ 奥斯特实验：按用户提供的《电与磁奥斯特实验.html》把「表现」搬过来（第一百一十五节）。
 * 〔外部作品源码·中〕`drawField()` 的导线横截面＋三圈绿色磁感线＋切向箭头＋上下位置探针，
 *   `drawCompass()` 的俯视罗盘＋24 刻度＋N/S/E/W＋B地／B导线箭头＋红蓝磁针＋偏角 α＋
 *   电池／开关／保护电阻回路与电流流向箭头，以及纸白底、深蓝墨字、青绿磁场、铜色电流的配色。
 * 〔教材配套课件/教学设计·人教版 20.1，中偏强〕磁感线仍用虚线且每条有方向箭头，
 *   画面明写「磁感线（虚线，假想）」，不照搬参考页的实线/动画圆环。
 * 〔教材规范性·人教版 20.2，强〕直导线与小磁针平行、南北放置，教材演示装置与「触接」
 *   短时通电的注意事项一句不丢；两幅图方向始终一致（同一份 F.em115）。
 * 〔拓展，不要求初中掌握〕参考页 μT/A/cm 数值读数与公式不进画面；电流、距离改作定性档。
 * 〔本项目工程判断·弱〕像素按 960×600 SVG 重排，几何由 EM115_OERSTED.layout 给，元件层只读不算。
 * 旧判据锚点（data-em97-scene/power/direction、data-em110-*、data-em109-hit、data-em110-field-line）
 * 全数保留，拖金色磁针与两个复选仍由第一百零九／一百一十节交互块接管。 */
function em115Arrow(x1,y1,x2,y2,col,w,head){
  const a=Math.atan2(y2-y1,x2-x1),h=head||7;
  return `<g data-em115-arrow="1"><line x1="${em97P(x1)}" y1="${em97P(y1)}" x2="${em97P(x2)}" y2="${em97P(y2)}"`
    +` stroke="${col}" stroke-width="${w||2}" stroke-linecap="round"/>`
    +`<polygon points="${em97P(x2)},${em97P(y2)} `
    +`${em97P(x2-h*Math.cos(a-Math.PI/6))},${em97P(y2-h*Math.sin(a-Math.PI/6))} `
    +`${em97P(x2-h*Math.cos(a+Math.PI/6))},${em97P(y2-h*Math.sin(a+Math.PI/6))}" fill="${col}"/></g>`;
}
function em115Box(x,y,w,h,r,fill,stroke,lw){
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"`
    +(stroke?` stroke="${stroke}" stroke-width="${lw||1}"`:'')+`/>`;
}
function em97OerstedRigPaint(c,view){
  const F=em97Frame('oersted',c,view),R=F.rig,V=F.geom,A=F.em109||{probe:null},O=F.em115||{};
  const P=O.palette||{paper:'#f4f3ef',surface:'#fffefa',ink:'#082d4f',muted:'#65737c',
    line:'#dcded9',navy:'#123f63',teal:'#267b78',mint:'#dcebe4',copper:'#c87845',
    copperSoft:'#f5e2d3',red:'#cf574f',blue:'#3979b9'};
  const G=O.layout||{left:{x:24,y:112,w:292,h:356,cx:170,cy:288,wireR:18},
    right:{x:326,y:112,w:294,h:356,cx:472,cy:258,R:88,top:136,battery:410,switchY:372,ret:602,resistorY:276}};
  const L=G.left,Q=G.right,dev=A.device||'wire',Pr=A.probe||{x:-1,y:-0.8,angle:null};
  const px=em97P(V.magnetX+Pr.x*72),py=em97P(V.magnetY-Pr.y*72);
  const closed=!!O.closed,ew=Number(O.eastWest||0),deg=Number(O.deflectionDeg||0);
  const comp=O.compass||{angle:90,fieldLen:18},rings=O.rings||[],rad=Number(O.ringRadius||72);
  /* SVG 的 y 向下：磁针在导线上方＝cy−rad，在下方＝cy+rad。 */
  const side=O.needleSide==='above'?-1:1,py2=L.cy+side*rad;
  return em97Shell('oersted',F,f=>{
    let s=`<g data-em97-scene="oersted" data-em97-power="${R.power}"`
      +` data-em97-direction="${R.direction}" data-em110-device="${dev}"`;
    s+=` data-em110-geomag="${A.geomag||'off'}" data-em110-show-field="${A.showField||'off'}"`
      +` data-em110-probe-x="${em97P(Pr.x)}" data-em110-probe-y="${em97P(Pr.y)}"`
      +` data-em115-oersted="1" data-em115-closed="${closed?1:0}"`
      +` data-em115-side="${O.needleSide||'below'}" data-em115-eastwest="${ew}"`
      +` data-em115-deflection="${em97P(O.deflection||0)}" data-em115-chain="${O.chainOn||0}"`;
    /* 纸白双画板：左横截面、右俯视，中间虚线分隔，与参考页 canvas 的两幅图一一对应。 */
    s+=em115Box(L.x,L.y,L.w,L.h,12,P.surface,P.line,1.4);
    s+=em115Box(Q.x,Q.y,Q.w,Q.h,12,P.surface,P.line,1.4);
    s+=`<line x1="321" y1="122" x2="321" y2="458" stroke="${P.line}" stroke-width="1" stroke-dasharray="4 6"/>`;
    s+=em97T(L.cx,130,'① 横截面 · 沿导线向北看',13,P.ink,'middle','800');
    s+=em97T(L.cx,146,'看磁场怎样环绕导线',10,P.muted,'middle');
    s+=em97T(Q.cx,130,'② 俯视 · 导线与磁针重合',13,P.ink,'middle','800');
    s+=em97T(Q.cx,146,'看磁针 N 极偏向哪边',10,P.muted,'middle');
    s+=em97T(L.cx,174,dev==='wire'?'01 奥斯特实验':'02 通电螺线管',11,
      dev==='wire'?P.teal:P.copper,'middle','800');
    /* ① 横截面：三圈青绿虚线磁感线，每圈四个切向箭头；断电时只留导线截面。 */
    s+=`<g data-em115-field="1" data-em115-rings="${rings.length}" data-em115-inwards="${O.inwards?1:0}">`;
    if(O.showField==='on'&&closed)rings.forEach((g,i)=>{
      s+=`<circle cx="${L.cx}" cy="${L.cy}" r="${g.r}" fill="none" stroke="${P.teal}"`
        +` stroke-width="${em97P(2.4-i*0.4)}" stroke-dasharray="7 5" opacity="${em97P(0.92-i*0.18)}"`
        +` data-em115-ring="1"/>`;
      g.arrows.forEach(a=>{
        s+=em115Arrow(em97P(a.x-a.tx*8),em97P(a.y-a.ty*8),
          em97P(a.x+a.tx*8),em97P(a.y+a.ty*8),P.teal,1.7,6);
      });
    });
    s+=`</g>`;
    s+=`<g data-em115-wire="1">`
      +`<circle cx="${L.cx}" cy="${L.cy}" r="${L.wireR}" fill="${closed?P.copperSoft:'#eef0ec'}"`
      +` stroke="${closed?P.copper:'#9ba7a3'}" stroke-width="3"/>`;
    if(closed&&O.inwards){
      s+=`<line x1="${L.cx-8}" y1="${L.cy-8}" x2="${L.cx+8}" y2="${L.cy+8}" stroke="${P.copper}" stroke-width="3"/>`
        +`<line x1="${L.cx-8}" y1="${L.cy+8}" x2="${L.cx+8}" y2="${L.cy-8}" stroke="${P.copper}" stroke-width="3"/>`;
    }else if(closed)s+=`<circle cx="${L.cx}" cy="${L.cy}" r="5" fill="${P.copper}"/>`;
    else s+=em97T(L.cx,L.cy,'0',16,'#87958f','middle','700');
    s+=`</g>`;
    /* 绿色小圈＝磁针所在位置；红/蓝箭头为该处装置场方向，与右侧俯视同一份偏转符号。 */
    s+=`<g data-em115-probe="1" data-em115-probe-side="${O.needleSide||'below'}">`
      +`<circle cx="${L.cx}" cy="${em97P(py2)}" r="10" fill="${P.mint}" stroke="${P.teal}" stroke-width="2"/>`
      +em97T(L.cx,em97P(py2),'N',9,P.teal,'center','800')+`</g>`;
    if(closed&&ew){
      const len=em97P(em97Clamp(22+deg*0.6,25,68)),col=ew<0?P.blue:P.red;
      s+=em115Arrow(L.cx-ew*len/2,em97P(py2),L.cx+ew*len/2,em97P(py2),col,3,9);
    }
    s+=em97T(L.cx,404,`${O.needleLabel||'磁针在导线下方'} · 示意位置`,10.5,P.muted,'middle','600');
    s+=em97T(L.cx,428,O.currentLabel||'无电流',11.5,closed?P.copper:P.muted,'middle','700');
    s+=em97T(L.cx,450,'绿色圆环：磁感线（虚线，假想）',10,P.teal,'middle','600');
    /* ② 俯视：南北向直导线与磁针重合的闭合回路，教材器材一件不少。 */
    const col=closed?P.copper:'#9ca9a4',span=Q.battery-Q.top-80;
    s+=`<g data-em115-circuit="1" data-em115-current="${R.direction}">`
      +`<path d="M${Q.cx} ${Q.top} V${Q.switchY-18} M${Q.cx} ${Q.switchY+18} V${Q.battery-13}`
      +` M${Q.cx} ${Q.battery+13} V${Q.battery+28} H${Q.ret} V${Q.top} H${Q.cx}"`
      +` fill="none" stroke="${col}" stroke-width="2.5" stroke-linejoin="round"/>`
      +em97T(Q.x+12,Q.top+30,'南北向直导线',10,closed?P.copper:P.muted,'','700')
      /* 第一百二十三节：教材用「触接」短时通电，这只画在回路里的开关就是操作入口；
       * 公共开关元件命中锚点包一层，点击由 _123_ops_block.js 统一接管，不新增器材。 */
      +`<g data-em97-switch-hit="1" data-em123-switch="1" style="cursor:pointer">`
      +`<rect x="${Q.cx-14}" y="${Q.switchY-32}" width="132" height="50"`
      +` fill="transparent" data-em97-switch-pad="1"/>`
      +`<line x1="${Q.cx}" y1="${Q.switchY-18}" x2="${Q.cx+(closed?0:25)}"`
      +` y2="${Q.switchY+(closed?18:2)}" stroke="${closed?P.copper:P.muted}" stroke-width="3"/>`
      +em97T(Q.cx+40,Q.switchY-16,closed?'开关闭合':'开关断开',10,closed?P.teal:P.red,'','700')
      +`</g>`
      +`<line x1="${Q.cx-27}" y1="${Q.battery-8}" x2="${Q.cx+27}" y2="${Q.battery-8}" stroke="${P.ink}" stroke-width="3"/>`
      +`<line x1="${Q.cx-15}" y1="${Q.battery+8}" x2="${Q.cx+15}" y2="${Q.battery+8}" stroke="${P.ink}" stroke-width="5"/>`
      +em97T(Q.cx+40,Q.battery-28,'＋',16,P.red,'center','800')
      +em97T(Q.cx+40,Q.battery+24,'−',16,P.blue,'center','800')
      +em97T(Q.cx-40,Q.battery,'电源',10,P.muted,'end','600')
      +em115Box(Q.ret-11,Q.resistorY-26,22,52,3,P.surface,P.ink,1.5)
      +em97T(Q.ret-4,Q.resistorY-38,'保护电阻',9,P.muted,'middle','600')
      +`</g>`;
    if(closed){
      s+=`<g data-em115-flow="1" data-em115-flow-dir="${R.direction}">`;
      [0.18,0.5,0.82].forEach((k,i)=>{
        const y=em97P(O.inwards?Q.battery-40-k*span:Q.top+40+k*span);
        if(y>Q.top+20&&y<Q.battery-30)s+=`<circle cx="${Q.cx}" cy="${y}" r="3.5" fill="${P.copper}" data-em115-current-dot="1"/>`;
      });
      const up=!O.inwards;
      s+=em115Arrow(Q.cx,up?Q.top+70:Q.top+42,Q.cx,up?Q.top+42:Q.top+70,P.copper,2.5,8);
      s+=em115Arrow(Q.cx,up?Q.battery-83:Q.battery-55,Q.cx,up?Q.battery-55:Q.battery-83,P.copper,2.5,8);
      s+=em115Arrow(Q.ret,Q.resistorY+92,Q.ret,Q.resistorY+62,P.copper,2.2,7);
      s+=`</g>`;
    }
    /* 罗盘：24 刻度、N/E/W/S、B地 与 B导线 箭头、红蓝磁针与偏角 α。 */
    s+=`<g data-em115-compass="1" data-em115-compass-angle="${em97P(comp.angle)}">`
      +`<circle cx="${Q.cx}" cy="${Q.cy}" r="${Q.R}" fill="${P.surface}" fill-opacity="0.96"`
      +` stroke="${P.navy}" stroke-width="2"/>`;
    for(let k=0;k<24;k++){
      const a=k*Math.PI/12,inner=Q.R-(k%6===0?13:7);
      s+=`<line x1="${em97P(Q.cx+Math.sin(a)*inner)}" y1="${em97P(Q.cy-Math.cos(a)*inner)}"`
        +` x2="${em97P(Q.cx+Math.sin(a)*(Q.R-3))}" y2="${em97P(Q.cy-Math.cos(a)*(Q.R-3))}"`
        +` stroke="${P.muted}" stroke-width="${k%6===0?1.5:1}"/>`;
    }
    s+=`<line x1="${Q.cx}" y1="${Q.cy-Q.R}" x2="${Q.cx}" y2="${Q.cy+Q.R}"`
      +` stroke="${col}" stroke-width="2.6" opacity="${closed?0.48:0.32}"/>`;
    s+=em97T(Q.cx-18,162,'北 N',12,P.ink,'middle','800');
    s+=em97T(Q.cx+Q.R+16,Q.cy,'东 E',12,P.ink,'middle','800');
    s+=em97T(Q.cx-Q.R-28,Q.cy,'西 W',12,P.ink,'middle','800');
    s+=em97T(Q.cx-18,Q.cy+Q.R+25,'南 S',12,P.ink,'middle','800');
    s+=em115Arrow(Q.cx,Q.cy,Q.cx,comp.northY||(Q.cy-Q.R*0.58),'#8c9b98',1.6,7)
      +em97T(Q.cx+10,Q.cy-Q.R*0.72,'B地',10,'#7b8d88','','600');
    if(closed&&ew){
      const len=comp.fieldLen||18,bc=ew<0?P.blue:P.red;
      s+=em115Arrow(Q.cx,Q.cy,Q.cx+ew*len,Q.cy,bc,2.4,8)
        +em97T(Q.cx+ew*(len+6),Q.cy-24,'B导线',10,bc,ew<0?'end':'start','700');
    }
    const a=(Number(O.deflection||0))*Math.PI/180,r=Q.R*0.72;
    const nx=Q.cx+Math.sin(a)*r,ny=Q.cy-Math.cos(a)*r;
    const sx=Q.cx-Math.sin(a)*r,sy=Q.cy+Math.cos(a)*r;
    s+=`<g data-em97-needle="1" data-em97-needle-angle="${em97P(comp.angle)}" data-em115-needle="1">`
      +`<line x1="${em97P(Q.cx)}" y1="${em97P(Q.cy)}" x2="${em97P(sx)}" y2="${em97P(sy)}" stroke="${P.blue}" stroke-width="7" stroke-linecap="round"/>`
      +`<line x1="${em97P(Q.cx)}" y1="${em97P(Q.cy)}" x2="${em97P(nx)}" y2="${em97P(ny)}" stroke="${P.red}" stroke-width="7" stroke-linecap="round"/>`
      +`<circle cx="${em97P(nx)}" cy="${em97P(ny)}" r="6" fill="${P.red}"/>`
      +`<circle cx="${Q.cx}" cy="${Q.cy}" r="7" fill="${P.navy}"/></g>`;
    if(Math.abs(a)>0.015){
      const ar=Q.R*0.38,ex=Q.cx+Math.sin(a)*ar,ey=Q.cy-Math.cos(a)*ar;
      s+=`<path d="M${Q.cx} ${Q.cy-ar} A${ar} ${ar} 0 0 ${a>0?1:0} ${em97P(ex)} ${em97P(ey)}"`
        +` fill="none" stroke="${P.copper}" stroke-width="1.5" data-em115-alpha="1"/>`
        +em97T(Q.cx+Math.sin(a/2)*Q.R*0.48,Q.cy-Math.cos(a/2)*Q.R*0.48,'α',12,P.copper,'center','800');
    }
    s+=`</g>`;
    s+=em97T(Q.cx,462,`${O.needleLabel||'磁针在导线下方'} · 红色针尖为磁针 N 极`,10,P.muted,'middle','600');
    /* 第一百一十节两个复选与可拖金色磁针：锚点、命中圈、角度全部沿用同一份内核帧。 */
    s+=em97DeviceFieldParts(F,V.magnetX,V.magnetY,72);
    s+=em97ProbeParts(px,py,Pr.angle,`探测 (${em97P(Pr.x)}, ${em97P(Pr.y)})`
      +(Pr.angle===null?'':' · N 极 '+Pr.angle+'°'));
    /* 第一百一十七节：右手定则从右栏搬到「观察与记录」卡正下方那块空白。 */
    s+=em117RuleCard(P,O);
    return s+`</g>`;
  },'观察与记录',['电路：'+(R.on?'通电':'断电'),
    '装置场景：'+(dev==='wire'?'直导线（奥斯特实验）':'通电螺线管'),
    '电流方向：'+(R.on?(R.direction==='north'?'向北':'向南'):'无'),
    '磁针：'+R.deflect,'示意偏角：'+F.needleAngle+'°','断电／通电／反接各一组',
    '用「触接」短时通电，以免烧坏电源',
    '装置磁场：青蓝虚线（示意）',
    /* 第一百一十七节：三个定性档改成有范围的进度条，观察卡也显示同一份净化值。 */
    '电流大小：'+(O.currentTag||'中等')+'（'+em97P(O.current||1)+'）',
    '与导线距离：'+(O.distanceTag||'中等')+'（'+em97P(O.distance||1)+'）',
    '磁针位置：'+(O.needleSide==='above'?'导线上方':'导线下方')]);
}
function em97Clamp(v,a,b){return Math.max(a,Math.min(b,Number(v)||0))}
/* 第一百一十七节：ken哥「这放观察与记录下面」——右手定则从右栏深色观察栏搬进画面，
 * 放在 em97Shell 的「观察与记录」卡（x=636..926,y=120..382）正下方的空白
 * （y=390..556），不碰 y=496/514/532 的状态栏与 y=568/586 的示意量免责。
 * 〔外部作品源码·中〕参考页右手定则图的拇指＝电流、四指＝磁场环绕方向；
 * 〔教材规范性·人教版 2024 九全 20.2，强〕右手定则只作定性判断，不给高中定量公式。 */
function em117RuleCard(P,O){
  const T=(x,y,t,sz,col,anchor,w)=>em97T(x,y,t,sz||10,col||P.muted,anchor||'',w||'');
  let s=`<g data-em117-rule="1" data-em117-rule-dir="${O&&O.direction||'north'}">`;
  s+=em115Box(636,390,290,166,12,P.surface,P.line,1.4);
  s+=T(650,412,'右手定则：四指绕向就是磁场方向',12,P.ink,'','800');
  /* 左侧定性示意图：蓝色拇指箭头、青绿虚线环绕圈、橙色导线截面。 */
  s+=`<g data-em117-rule-figure="1">`
    +`<ellipse cx="706" cy="478" rx="48" ry="22" fill="none" stroke="${P.teal}"`
    +` stroke-width="2.4" stroke-dasharray="6 4" data-em117-rule-ring="1"/>`
    +`<circle cx="706" cy="478" r="13" fill="${P.copperSoft}" stroke="${P.copper}" stroke-width="2.6"/>`
    +em115Arrow(706,536,706,428,P.navy,3,9)
    +em115Arrow(752,464,752,492,P.teal,2,6)
    +T(650,546,'拇指：电流（蓝）',9,P.navy,'','600')
    +`</g>`;
  s+=T(782,546,'四指：磁场环绕（青绿）',9,P.teal,'','600');
  /* 右侧三条说明直接读内核 EM115_OERSTED.rule（参考页右手定则三条），只作定性判断。 */
  const RULES=(O&&O.rule)||[];
  RULES.forEach((t,i)=>{
    const j=t.indexOf('，'),a=j>0?t.slice(0,j+1):t,b=j>0?'　 '+t.slice(j+1):'';
    s+=T(772,440+i*30,a,9.5,P.ink,'','700');
    if(b)s+=T(772,455+i*30,b,9,P.muted);
  });
  return s+`</g>`;
}
/* ④ 观察通电螺线管的磁场（第一百一十八节按《通电螺线管的磁场实验.html》重画表现层）
 * 元件实现：立体铜色螺线管（前后半匝／每 3 匝电流箭头／铁芯变色）、4 层上下对称闭合
 * 青绿虚线磁感线带方向箭头、完整供电回路（电源＋－／开关／保护电阻／铜色电流箭头）、
 * 教材要求的「四周不同位置」4 个小磁针＋109 节金色可拖磁针、从右端看端面小窗、
 * 安培定则卡。全部只读 F.em118（内核一份帧），不另算物理；旧锚点与 em97Shell 观察卡保留。 */
function em118Arrow(x1,y1,x2,y2,col,w,head){
  const a=Math.atan2(y2-y1,x2-x1),h=head||7;
  return `<g data-em118-arrow="1"><line x1="${em97P(x1)}" y1="${em97P(y1)}"`
    +` x2="${em97P(x2)}" y2="${em97P(y2)}" stroke="${col}" stroke-width="${w||2}"`
    +` stroke-linecap="round"/>`
    +`<polygon points="${em97P(x2)},${em97P(y2)} `
    +`${em97P(x2-h*Math.cos(a-Math.PI/6))},${em97P(y2-h*Math.sin(a-Math.PI/6))} `
    +`${em97P(x2-h*Math.cos(a+Math.PI/6))},${em97P(y2-h*Math.sin(a+Math.PI/6))}" fill="${col}"/></g>`;
}
function em118Box(x,y,w,h,r,fill,stroke,lw){
  return `<rect x="${em97P(x)}" y="${em97P(y)}" width="${em97P(w)}" height="${em97P(h)}" rx="${r}"`
    +` fill="${fill}"`+(stroke?` stroke="${stroke}" stroke-width="${lw||1}"`:'')+`/>`;
}
function em118T(x,y,t,sz,col,anchor,w){
  return em97T(x,y,t,sz||10,col||'#65737c',anchor||'',w||'');
}
/* 随强弱档增减层数的上下对称闭合磁感线：教材规矩「虚线＋每条一方向箭头」「疏密示强弱」，
 * 层距由内核 em118LayerOffsets 与场线共用一份，元件层只画不算，全部挂 111 节锚点。 */
/* 第 120 节：探究外部磁场分布那一课没有强弱控件，不能把本课的「越密＝越强」带过去，
 * 故留一个可选的标注文本参数；不传时仍是 119 节放大复核过的原句，旧课零退化。 */
function em118FieldParts(O,showMark,showField,note){
  const P=O.palette,G=O.layout;let s='';
  if(!O.field.length)return s;
  s+=`<g data-em118-field="1" data-em118-field-n="${O.field.length}" data-em111-field="1">`;
  O.field.forEach((L,i)=>{
    s+=`<path d="${L.d}" fill="none" stroke="${P.teal}" stroke-width="${L.width}"`
      +` stroke-dasharray="6 4" opacity="${L.alpha}" data-em111-field-line="1"`
      +` data-em118-field-line="${i}"/>`;
    if(showMark)s+=em118Arrow(L.arrow.x1,L.arrow.y1,L.arrow.x2,L.arrow.y2,P.teal,1.8,7);
  });
  s+=`</g>`;
  if(O.inner.show){
    s+=`<g data-em118-inner="1" data-em118-inner-dir="${O.dir}">`
      +`<line x1="${O.inner.x1}" y1="${O.inner.y}" x2="${O.inner.x2}" y2="${O.inner.y}"`
      +` stroke="${P.teal}" stroke-width="2.2" stroke-dasharray="6 4" data-em111-field-line="1"/>`
      +(showMark?em118Arrow(O.inner.x1,O.inner.y,O.inner.x2,O.inner.y,P.teal,2.2,8):'')
      +`</g>`;
  }
  /* 科普中国明确提醒「磁感线画几条没有标准答案，数线数不出磁场强度」，
   * 所以在画面里写清「越密＝越强」是疏密示意，别把条数读成实测场强。
   * 放大复核（e119-zoom-lines-*）：写到 x>315 会被回路里直流电源的两条竖线穿过，
   * 故这行只留「外部 N→S」，内部 S→N 由观察卡那行与管内虚线箭头承担。 */
  if(showField&&showMark)s+=em118T(24,466,note||'磁感线（虚线，假想）· 越密＝越强（示意）· 外部 N→S',10,P.teal,'','600');
  return s;
}
/* 立体螺线管：底色筒体（空气芯／铁棒变色）、中轴、N 匝椭圆后半淡前半实、绕线电流箭头。 */
function em118CoilParts(O,showCurrent,showMark,closed){
  const P=O.palette,C=O.coil,G=O.layout;
  const col=closed?P.copper:'#9ca9a4';
  let s=`<g data-em118-coil="1" data-em118-turns="${C.n}" data-em118-core="${O.core?'iron':'air'}"`
    +` data-em97-solenoid="1" data-em97-turns="${C.n}" data-em97-current="${O.current}">`;
  s+=em118Box(C.body.x,C.body.y,C.body.w,C.body.h,12,C.fill,C.stroke,1.5);
  s+=`<line x1="${G.cx-G.L-25}" y1="${G.cy}" x2="${G.cx+G.L+25}" y2="${G.cy}"`
    +` stroke="#aab6b2" stroke-width="1" stroke-dasharray="4 6"/>`;
  C.turns.forEach((t,i)=>{
    s+=`<ellipse cx="${t.x}" cy="${G.cy}" rx="${t.rx}" ry="${t.ry}" fill="none"`
      +` stroke="${col}" stroke-width="2" opacity="0.45"/>`;
    s+=`<path d="M ${em97P(t.x+t.rx)} ${G.cy-G.R} A ${t.rx} ${t.ry} 0 0 1 ${em97P(t.x+t.rx)} ${G.cy+G.R}"`
      +` fill="none" stroke="${col}" stroke-width="3"/>`;
    if(showCurrent&&t.arrow)
      s+=em118Arrow(t.arrow.x,t.arrow.y1,t.arrow.x,t.arrow.y2,col,2.2,6);
  });
  /* 放大复核：铁棒标注原本画在椭圆之前被绕线盖住；挪到绕线之后、避开中央「内部」磁针，
   * 垫纸白小底，让「插入铁棒」在画面里也看得见（教材：为使磁场加强可插入铁棒）。 */
  if(O.core){
    s+=`<rect x="${em97P(G.cx-104)}" y="${em97P(G.cy+4)}" width="52" height="18" rx="4"`
      +` fill="${P.surface}" fill-opacity="0.9"/>`;
    s+=em118T(G.cx-78,G.cy+G.R*0.34,'铁棒',10.5,'#405c68','middle','700');
  }
  s+=`<line x1="${C.left}" y1="${G.cy+G.R}" x2="${C.left}" y2="${G.cy+G.R+12}"`
    +` stroke="${col}" stroke-width="2.5"/>`
    +`<line x1="${C.right}" y1="${G.cy+G.R}" x2="${C.right}" y2="${G.cy+G.R+12}"`
    +` stroke="${col}" stroke-width="2.5"/>`;
  if(showMark){
    /* 2 倍放大复核：通电时这行字被第一层下侧闭合磁感线虚线横穿；断电时原来的
     * 「未通电」提示放在上方 y=180 又压住「正上方」磁针标签。统一挪到线圈下方
     * 空白并垫纸白小底（与四个小磁针标签同款），两种状态都不压字也不压线。 */
    s+=`<rect x="${em97P(G.cx-128)}" y="${em97P(G.cy+G.R+49)}" width="256" height="20" rx="5"`
      +` fill="${P.surface}" fill-opacity="0.92"/>`;
    if(closed){
      /* 强弱拉到较强档时虚线变粗变深，两个极性大字会被擦到，垫两块纸白小底。 */
      s+=`<rect x="${em97P(C.left-32)}" y="${em97P(G.cy-G.R-34)}" width="64" height="22" rx="4"`
        +` fill="${P.surface}" fill-opacity="0.92"/>`;
      s+=em118T(C.left,G.cy-G.R-18,O.poleL+' 极',15,O.poleL==='S'?P.blue:P.red,'middle','800');
      s+=`<rect x="${em97P(C.right-32)}" y="${em97P(G.cy-G.R-34)}" width="64" height="22" rx="4"`
        +` fill="${P.surface}" fill-opacity="0.92"/>`;
      s+=em118T(C.right,G.cy-G.R-18,O.poleR+' 极',15,O.poleR==='N'?P.red:P.blue,'middle','800');
      s+=em118T(G.cx,G.cy+G.R+62,
        `正面导线电流向${O.dir>0?'下':'上'} · 右端为 ${O.poleR} 极`,11,P.copper,'middle','700');
    }else s+=em118T(G.cx,G.cy+G.R+62,'未通电：暂不标注 N、S 极',11,P.muted,'middle','650');
  }
  return s+`</g>`;
}
/* 完整供电回路：两端引出线、保护电阻、开关、直流电源＋－、铜色电流箭头。 */
function em118CircuitParts(O,showCurrent,showMark){
  const P=O.palette,Q=O.circuit,G=O.layout;
  const col=O.closed?P.copper:'#9ca9a4';
  let s=`<g data-em118-circuit="1" data-em118-circuit-closed="${O.closed?1:0}">`;
  s+=`<line x1="${Q.left}" y1="${G.cy+G.R+12}" x2="${Q.left}" y2="${Q.bottomY}"`
    +` stroke="${col}" stroke-width="2.5"/>`
    +`<line x1="${Q.right}" y1="${G.cy+G.R+12}" x2="${Q.right}" y2="${Q.resistorY-18}"`
    +` stroke="${col}" stroke-width="2.5"/>`
    +`<line x1="${Q.right}" y1="${Q.resistorY+18}" x2="${Q.right}" y2="${Q.bottomY}"`
    +` stroke="${col}" stroke-width="2.5"/>`
    +`<line x1="${Q.left}" y1="${Q.bottomY}" x2="${Q.batteryX-11}" y2="${Q.bottomY}"`
    +` stroke="${col}" stroke-width="2.5"/>`
    +`<line x1="${Q.batteryX+11}" y1="${Q.bottomY}" x2="${Q.right}" y2="${Q.bottomY}"`
    +` stroke="${col}" stroke-width="2.5"/>`;
  s+=em118Box(Q.resistorX-11,Q.resistorY-26,22,52,3,P.surface,P.ink,1.5);
  if(showMark)s+=em118T(Q.resistorX-18,Q.resistorY,'保护电阻',9.5,P.muted,'end','600');
  /* 开关：闭合时斜线搭回右侧竖线，断开时翘起。
   * 第一百二十三节：ken哥「能在实验中直接操作的不要做成 ui 例如电路的开关闭环」——
   * 这只画在供电回路里的开关就是操作入口，用公共开关元件的命中锚点包一层
   * （data-em97-switch-hit / data-em97-switch-pad），点击由 _123_ops_block.js 统一接管。
   * 不新增器材、不串进电路、不改画法，只多一块透明命中底让开关好点。 */
  s+=`<g data-em97-switch-hit="1" data-em123-switch="1" style="cursor:pointer">`
    +`<rect x="${Q.right-14}" y="${Q.resistorY-28}" width="122" height="46"`
    +` fill="transparent" data-em97-switch-pad="1"/>`
    +`<line x1="${Q.right}" y1="${Q.resistorY-18}"`
    +` x2="${Q.right+(O.closed?0:23)}" y2="${Q.resistorY+(O.closed?18:-3)}"`
    +` stroke="${O.closed?P.copper:P.muted}" stroke-width="3"/>`;
  if(showMark)s+=em118T(Q.right+31,Q.resistorY,O.closed?'开关闭合':'开关断开',9.5,
    O.closed?P.teal:P.red,'','700');
  s+=`</g>`;
  s+=`<line x1="${Q.batteryX-7}" y1="${Q.bottomY-26}" x2="${Q.batteryX-7}" y2="${Q.bottomY+26}"`
    +` stroke="${P.ink}" stroke-width="3"/>`
    +`<line x1="${Q.batteryX+7}" y1="${Q.bottomY-17}" x2="${Q.batteryX+7}" y2="${Q.bottomY+17}"`
    +` stroke="${P.ink}" stroke-width="5"/>`;
  if(showMark){
    s+=em118T(Q.batteryX+24,Q.bottomY-27,Q.plusRight?'＋':'−',16,
      Q.plusRight?P.red:P.blue,'middle','800');
    s+=em118T(Q.batteryX-24,Q.bottomY-27,Q.plusRight?'−':'＋',16,
      Q.plusRight?P.blue:P.red,'middle','800');
    /* 放大复核修正：标签原本在 y=495 压状态栏，改 y=468 又压「磁感线（虚线，假想）」标注，
     * 最后放到电源右上方 y=436 的空白，三处都不压。 */
    s+=em118T(Q.batteryX+62,Q.bottomY-16,'直流电源',10,P.muted,'','600');
  }
  if(showCurrent)Q.arrows.forEach(a=>s+=em118Arrow(a.x1,a.y1,a.x2,a.y2,P.copper,2.2,7));
  return s+`</g>`;
}
/* 四处小磁针：圆片＋红蓝针＋红 N 尖＋位置标签＋教材要记的 N 极方向。 */
function em118NeedleParts(O,showMark){
  const P=O.palette;
  let s=`<g data-em118-needles="1" data-em118-needles-n="${O.needles.length}">`;
  O.needles.forEach(n=>{
    const a=n.angle*Math.PI/180,dx=Math.cos(a),dy=-Math.sin(a),len=10;
    s+=`<g data-em118-needle="${n.key}" data-em118-needle-angle="${n.angle}"`
      +` data-em118-needle-note="${n.note}">`
      +`<circle cx="${n.x}" cy="${n.y}" r="14" fill="${P.surface}" fill-opacity="0.94"`
      +` stroke="#9aacaa" stroke-width="1.4"/>`
      +`<line x1="${em97P(n.x-dx*len)}" y1="${em97P(n.y+dy*len)}" x2="${n.x}" y2="${n.y}"`
      +` stroke="${P.blue}" stroke-width="3.4" stroke-linecap="round"/>`
      +`<line x1="${n.x}" y1="${n.y}" x2="${em97P(n.x+dx*len)}" y2="${em97P(n.y-dy*len)}"`
      +` stroke="${P.red}" stroke-width="3.4" stroke-linecap="round"/>`
      +`<circle cx="${em97P(n.x+dx*len)}" cy="${em97P(n.y-dy*len)}" r="3" fill="${P.red}"/>`
      +`<circle cx="${n.x}" cy="${n.y}" r="2.6" fill="${P.navy}"/>`;
    if(showMark){
      /* 放大复核：两行标签原本被 4 层闭合磁感线虚线与回路引出线穿过，
       * 垫一块半透明纸白小底再写字（第一百一十六节竖边标签同款做法）。 */
      s+=`<rect x="${em97P(n.x-34)}" y="${em97P(n.y+16)}" width="68" height="28" rx="5"`
        +` fill="${P.surface}" fill-opacity="0.92"/>`;
      s+=em118T(n.x,n.y+27,n.label,9.5,P.muted,'middle','700');
      s+=em118T(n.x,n.y+39,n.note,8.5,P.copper,'middle','600');
    }
    s+=`</g>`;
  });
  return s+`</g>`;
}
/* 从右端看：逆时针电流那一端是 N 极（教材安培定则的立体图景）。 */
function em118EndParts(O,showMark){
  const P=O.palette,E=O.endView;
  let s=`<g data-em118-end="1" data-em118-end-dir="${E.dir}" data-em118-end-pole="${E.pole}">`
    +em118Box(E.cx-E.r-8,E.cy-E.r-8,E.r*2+16,E.r*2+28,10,P.surface,P.line,1.3)
    +`<circle cx="${E.cx}" cy="${E.cy}" r="${E.r}" fill="${P.copperSoft}"`
    +` stroke="${P.copper}" stroke-width="2.4" data-em118-end-ring="1"/>`;
  if(showMark){
    /* 端面电流环绕箭头：逆时针＝右端 N 极，顺时针＝右端 S 极。 */
    const a=E.dir>0?-1:1;
    s+=`<path d="M ${E.cx+a*E.r*0.7} ${E.cy-E.r*0.7}`
      +` A ${E.r*0.8} ${E.r*0.8} 0 1 ${a>0?0:1} ${E.cx+a*E.r*0.7} ${E.cy+E.r*0.7}"`
      +` fill="none" stroke="${P.teal}" stroke-width="2.4" data-em118-end-arc="1"/>`
      +em118Arrow(E.cx+a*E.r*0.7,E.cy+E.r*0.7,E.cx+a*E.r*0.7,E.cy+E.r*0.7-a*8,P.teal,2.2,6);
    /* 2 倍放大复核：青绿环绕电流弧线原本横穿「从右端看」四字，垫纸白小底再写。 */
    s+=`<rect x="${em97P(E.cx-32)}" y="${em97P(E.cy-10)}" width="64" height="15" rx="4"`
      +` fill="${P.surface}" fill-opacity="0.92"/>`;
    s+=em118T(E.cx,E.cy,'从右端看',9,P.muted,'middle','700');
    s+=em118T(E.cx,E.cy+E.r+15,E.closed?E.pole:'未通电',10,
      E.pole==='N 极'?P.red:P.blue,'middle','800');
  }
  return s+`</g>`;
}
/* 安培定则卡：放在通用观察卡下方空白（x=636,y=392..478），不压状态栏 y=496。 */
function em118RuleCard(O,showMark){
  const P=O.palette,C=O.layout.card;
  let s=`<g data-em118-rule="1" data-em118-rule-dir="${O.dir}">`;
  s+=em118Box(C.x,C.y,C.w,C.h,10,P.surface,P.line,1.4);
  s+=em118T(C.x+12,C.y+18,'安培定则：四指顺电流，拇指指 N 极',11.5,P.ink,'','800');
  /* 小图：3 个铜色椭圆＋青绿四指弯箭头＋红色拇指向上箭头。 */
  s+=`<g data-em118-rule-figure="1">`;
  [0,1,2].forEach(i=>{
    s+=`<ellipse cx="${C.x+24+i*18}" cy="${C.y+52}" rx="7" ry="20" fill="none"`
      +` stroke="${P.copper}" stroke-width="3"/>`;
  });
  s+=`<path d="M ${C.x+12} ${C.y+72} Q ${C.x+42} ${C.y+82} ${C.x+72} ${C.y+58}"`
    +` fill="none" stroke="${P.teal}" stroke-width="3" stroke-linecap="round"/>`
    +em118Arrow(C.x+72,C.y+58,C.x+76,C.y+52,P.teal,2.4,6)
    +em118Arrow(C.x+46,C.y+70,C.x+46,C.y+30,P.red,3,7)
    +`</g>`;
  if(showMark){
    const RULES=O.rule||[];
    RULES.forEach((t,i)=>s+=em118T(C.x+92,C.y+38+i*14,t,9,P.ink,'','600'));
    s+=em118T(C.x+92,C.y+80,`从右端看${O.endView.winding} → 这端是 ${O.endView.pole||'—'}`,
      8.5,P.muted,'','600');
  }
  return s+`</g>`;
}
/* 金色可拖探针的读数改放右下固定小条：109 节原本把「探测 (x,y)」写在探针右上，
 * 点四个教材位置后这条字会压住固定小磁针标签与电流方向说明。读数与探针仍同源，
 * 只是位置固定，符合教材「在图上记录 N 极方向」的画面记录习惯。 */
function em118ProbeNote(P,label){
  return `<g data-em118-probe-note="1" data-em118-probe-text="${label}">`
    +em118Box(436,450,182,24,5,P.surface,P.line,1)
    +em118T(612,466,label,9,'#92400e','end','600')+`</g>`;
}
/* 磁场强弱示意条：三格只表示「较弱／中等／较强」三档，不给数值，不冒充实测数据；
 * 断电离场，格子全灭。与右下探针读数条紧邻成一组读数区，全部只读 O.strength。 */
function em118StrengthBar(O,showMark){
  const P=O.palette,S=O.strength;
  let s=`<g data-em118-strength="1" data-em118-strength-grade="${S.grade}"`
    +` data-em118-strength-tag="${S.tag}" data-em118-strength-bars="${O.closed?S.bars:0}"`
    +` data-em118-strength-lines="${O.closed?S.layers*2:0}"`
    +` data-em118-strength-note="疏密示意强弱，条数不是实测数据">`;
  s+=em118Box(436,424,182,22,5,P.surface,P.line,1);
  if(showMark){
    s+=em118T(444,439,'磁场强弱：'+(O.closed?S.tag:'无磁场')+'（示意）',9,P.muted,'','700');
    for(let i=0;i<3;i++){
      const on=O.closed&&i<S.bars,
        col=on?(S.grade===2?P.red:P.teal):'#e6e9e5';
      s+=`<rect x="${560+i*18}" y="430" width="14" height="10" rx="2" fill="${col}"`
        +` data-em118-strength-cell="${on?1:0}"/>`;
    }
  }
  return s+`</g>`;
}
function em97SolenoidFieldRigPaint(c,view){
  const F=em97Frame('solenoidField',c,view),R=F.rig,V=F.geom,A=F.em109||{probe:null},O=F.em118||{};
  const P=O.palette||EM118_SOLENOID.palette,G=O.layout||EM118_SOLENOID.layout;
  const Pr=A.probe||{x:G.probe.x,y:G.probe.y,angle:null};
  /* 公共可拖磁针改用 118 那份帧给的位置与方向：位置落在本课真正画出的磁感线上，
   * 方向由该处磁感线切线算（内核 em118FieldDirection），公共组件 em97ProbeParts 不变。 */
  const PROBE=O.probe||null,
    px=em97P(PROBE?PROBE.pix.x:V.magnetX+Pr.x*72),
    py=em97P(PROBE?PROBE.pix.y:V.magnetY-Pr.y*72),
    pa=PROBE?PROBE.angle:Pr.angle;
  const marks=O.marks||'all',showField=O.showField!==false,
    showCurrent=marks==='all'||marks==='current',showMark=marks==='all',
    /* 「只看磁感线（虚线）」这一档仍要留教材规矩的方向箭头；「都不标」才把箭头全收掉。 */
    showFieldArrow=marks==='all'||marks==='field';
  return em97Shell('solenoidField',F,f=>{
    let s=`<g data-em97-scene="solenoidField" data-em97-pole-r="${R.poleR}" data-em97-pole-l="${R.poleL}"`
      +` data-em118-closed="${O.closed?1:0}" data-em118-dir="${O.dir}"`
      +` data-em118-marks="${marks}" data-em118-chain="${O.chainOn||0}"`
      +` data-em110-device="solenoid" data-em110-geomag="${A.geomag||'off'}"`
      +` data-em110-show-field="${A.showField||'off'}"`
      +` data-em110-probe-x="${em97P(Pr.x)}" data-em110-probe-y="${em97P(Pr.y)}">`;
    /* 先画磁感线（在装置下层），再画回路、线圈、磁针、端面与两张卡。 */
    s+=em118FieldParts(O,showFieldArrow,showField);
    s+=em118CircuitParts(O,showCurrent,showMark);
    s+=em118CoilParts(O,showCurrent,showMark,O.closed);
    s+=em118NeedleParts(O,showMark);
    s+=em118EndParts(O,showMark);
    s+=em118RuleCard(O,showMark);
    /* 109/110/111/112 节锚点全部保留：装置场青蓝虚线、地磁虚线、金色可拖磁针。 */
    s+=em97DeviceFieldParts(F,G.cx,G.cy,G.scale);
    s+=em118StrengthBar(O,showMark);
    s+=em118ProbeNote(P,`探测 (${em97P(Pr.x)}, ${em97P(Pr.y)})`
      +(pa===null?'':' · N 极 '+pa+'°'));
    s+=em97ProbeParts(px,py,pa,'');
    return s+`</g>`;
  },'观察与记录',['环绕电流：'+(R.current==='ccw'?'逆时针':'顺时针'),
    /* 断电态内核 em118EndView.pole 为空、画面也写「未通电：暂不标注 N、S 极」；
     * 观察卡两行极性跟着收起，不能还在给「右端极性：N」当实测结论。 */
    '右端极性：'+(O.closed?R.poleR:'断电不标'),'左端极性：'+(O.closed?R.poleL:'断电不标'),'匝数：'+R.turns,
    '管内 S→N、管外 N→S','线越密＝越强（示意，不数条数）','磁感线（虚线，假想）',
    /* 第一百一十八节：观察卡也读同一份 F.em118，不另写一套读数。 */
    '电路：'+(O.closed?'通电':'断电'),
    '电流大小：'+(O.currentTag||'中等')+'（示意）',
    '管内：'+(O.core?'插入铁棒':'空气芯'),
    '小磁针：'+((O.needles||[]).length)+' 处不同位置']);
}
/* ⑤ 探究通电螺线管外部的磁场分布（第一百二十节整段重画）
 * 参考作品《探究通电螺线管磁场与电磁铁磁性强弱.html》实验一：
 *   有机玻璃板＋铁屑短线阵列、3~4 层上下对称闭合青绿虚线磁感线、N 匝立体铜色椭圆、
 *   完整供电回路（保护电阻／开关／低压直流电源＋－）、四个教材代表位置小磁针＋金色可拖探针。
 * 复用第一百一十八节已被放大复核过的 em118*Parts 与内核纯函数，元件层只读 F.em120，不另算物理。
 * 教材顺序〔配套教学设计，中偏强〕：先看铁屑显形状、放小磁针看方向，再打开磁感线核对；
 *   故默认「铁屑显示、磁感线不显示」，画面明写磁感线是假想的虚线，不是实验里长出来的。 */
function em120FilingsParts(O){
  let s=`<g data-em120-filings="1" data-em120-filings-n="${O.filings.length}"`
    +` data-em120-filings-closed="${O.closed?1:0}">`;
  O.filings.forEach(f=>{
    const rad=f.a*Math.PI/180,dx=Math.cos(rad)*f.len/2,dy=-Math.sin(rad)*f.len/2;
    s+=`<line x1="${em97P(f.x-dx)}" y1="${em97P(f.y+dy)}" x2="${em97P(f.x+dx)}" y2="${em97P(f.y-dy)}"`
      +` stroke="${O.closed?'#6a817d':'#aab4af'}" stroke-width="${O.closed?1.35:1}"`
      +` stroke-linecap="round" data-em120-filing="1" data-em120-filing-a="${em97P(f.a)}"/>`;
  });
  return s+`</g>`;
}
function em120GlassParts(O,showMark){
  const P=O.palette;
  let s=`<g data-em120-glass="1"><rect x="112" y="112" width="420" height="256" rx="10"`
    +` fill="#fbfcf9" stroke="${P.line}" stroke-width="1.4" stroke-dasharray="7 5"/>`;
  /* 放大复核：这行原长 30 字且压在铁屑网格里，短线会从字中间穿过；
   * 收短后垫一块纸白小底，与第一百一十八节磁针标签同款处理。 */
  if(showMark){
    s+=`<rect x="118" y="118" width="230" height="17" rx="4" fill="${P.surface}" fill-opacity="0.92"/>`;
    s+=em118T(122,130,'有机玻璃板 · 均匀撒铁屑，通电后轻敲',10,P.muted,'','600');
  }
  return s+`</g>`;
}
function em120ReadoutParts(O,showMark){
  const P=O.palette,A=O.probe;
  let s=`<g data-em120-readout="1" data-em120-pole-r="${O.poleR}" data-em120-pole-l="${O.poleL}"`
    +` data-em120-probe-n="${A.angle===null?'无确定方向':A.angle+'°'}">`;
  /* 放大复核：x=436,y=398 会压回路的「开关闭合」，改到右侧观察卡下方空白（与 118 定则卡同位）。 */
  s+=em118Box(636,438,290,40,5,P.surface,P.line,1);
  if(showMark){
    s+=em118T(646,456,'右端 '+(O.closed?O.poleR+' 极':'无极性')+'　左端 '+(O.closed?O.poleL+' 极':'无极性'),9,P.ink,'','700');
    s+=em118T(646,472,'探针 N 极：'+(A.angle===null?'无确定方向':A.angle+'°（示意）'),9,'#92400e','','600');
  }
  return s+`</g>`;
}
function em120OrderParts(O,showMark){
  if(!showMark)return '';
  const P=O.palette;
  /* 放大复核：x=24,y=398 会压回路的「保护电阻」，改到右侧观察卡下方空白。 */
  let s=`<g data-em120-order="1">`+em118Box(636,392,290,40,5,P.surface,P.line,1);
  s+=em118T(646,410,'教材顺序：先铁屑显形状 → 放小磁针看方向',9,P.teal,'','700');
  s+=em118T(646,426,'再打开磁感线核对（虚线、假想，不是实验长出来的）',9,P.muted,'','600');
  return s+`</g>`;
}
function em97SolenoidDistributionRigPaint(c,view){
  const F=em97Frame('solenoidDistribution',c,view),R=F.rig,V=F.geom,
    O=F.em120||{},P=O.palette||EM118_SOLENOID.palette,G=O.layout||EM118_SOLENOID.layout,
    A=F.em109||{probe:null},Pr=A.probe||{x:0,y:0,angle:null};
  const marks='all',showCurrent=true,showMark=true,
    showFieldArrow=O.showLines!==false,showField=O.showLines!==false;
  return em97Shell('solenoidDistribution',F,f=>{
    let s=`<g data-em97-scene="solenoidDistribution" data-em97-step="${R.step}"`
      +` data-em97-pole-r="${R.poleR}" data-em97-winding="${R.winding}"`
      +` data-em120-closed="${O.closed?1:0}" data-em120-show-lines="${O.showLines?1:0}"`
      +` data-em120-show-filings="${O.showFilings?1:0}" data-em120-dir="${O.dir}"`
      +` data-em120-probe-key="${O.probeKey||'right'}"`
      +` data-em110-device="solenoidDistribution" data-em110-probe-x="${em97P(Pr.x)}"`
      +` data-em110-probe-y="${em97P(Pr.y)}">`;
    /* 玻璃板与铁屑在最下层：教材第一步就是「均匀撒铁屑、通电后轻敲」。 */
    s+=em120GlassParts(O,showMark);
    s+=em120FilingsParts(O);
    /* 本课磁感线只是「画出来核对方向」，不表达强弱；118 课那句「越密＝越强」不能串过来。 */
    s+=em118FieldParts(O,showFieldArrow,showField,'磁感线（虚线，假想）· 外部 N→S');
    s+=em118CircuitParts(O,showCurrent,showMark);
    s+=em118CoilParts(O,showCurrent,showMark,O.closed);
    s+=em118NeedleParts(O,showMark);
    /* 109/110/111/112 节公共锚点：装置场青蓝虚线、金色可拖磁针（本课接 F.em120.probe）。 */
    s+=em97DeviceFieldParts(F,G.cx,G.cy,G.scale);
    const PROBE=O.probe||null,
      px=em97P(PROBE?PROBE.pix.x:V.magnetX+Pr.x*72),
      py=em97P(PROBE?PROBE.pix.y:V.magnetY-Pr.y*72),
      pa=PROBE?PROBE.angle:Pr.angle;
    s+=em120OrderParts(O,showMark);
    s+=em120ReadoutParts(O,showMark);
    s+=em97ProbeParts(px,py,pa,'');
    return s+`</g>`;
  },'观察与记录',['步骤：'+({filings:'撒铁屑通电轻敲',needles:'放小磁针看 N 极',
    reverse:'改变电流方向',rewind:'改变绕线方向'})[R.step],
    '铁屑排列：与条形磁体相似','右端极性：'+(O.closed?R.poleR:'断电不标'),
    '绕线方向：'+R.winding,'小磁针 N 极：'+(O.probe?O.probe.angle+'°（示意）':'无确定方向'),
    '铁屑能定方向吗：不能','磁感线：虚线，假想',
    '磁感线显示：'+(O.showLines?'已打开':'未打开')]);
}
/* ⑥ 探究电磁铁磁性强弱与什么因素有关（第一百二十节整段重画）
 * 参考作品《探究通电螺线管磁场与电磁铁磁性强弱.html》实验二：
 *   A／B 两台并排电磁铁（竖立铁芯＋横向椭圆绕线）、各一盒 18 枚回形针、
 *   通电后回形针被吸到铁芯下端、相对强弱示意条、中间对照分隔线、
 *   「只改一项」控制变量判定与多组对照记录（记录与按钮在宿主控件区，右栏不注入）。
 * 教材边界〔人教版 2024 九全 20.3／配套课件，强〕：转换法（吸起大头针／曲别针多少）、
 *   控制变量法（每次只改一个条件）；A 固定为教材基准组，B 是当前组，并排只是对照示意，
 *   不是教材原装置照片（教材匝数对照是把不同匝数电磁铁串联保证电流相等）。
 * 一枚回形针／一根椭圆绕线／一根铁芯都只读 F.em120，元件层不算物理。 */
function em120Clip(x,y,ang,on){
  return `<g transform="translate(${em97P(x)} ${em97P(y)}) rotate(${em97P(ang)}) scale(0.9)"`
    +` data-em120-pin="${on?1:0}"><path d="M -3 -7 L -3 5 Q -3 9 0 9 Q 4 9 4 5 L 4 -5`
    +` Q 4 -9 1 -9 Q -1 -9 -1 -5 L -1 4" fill="none"`
    +` stroke="${on?'#5d7480':'#687c83'}" stroke-width="1.7" stroke-linecap="round"/></g>`;
}
function em120UnitParts(O,side,U,lift){
  const P=O.palette,L=O.layout,cx=side==='a'?L.a:L.b,
    core=U.core,col=core==='wood'?P.wood:core==='copper'?P.copperBar:P.iron,
    line=core==='wood'?P.woodLine:core==='copper'?P.copperBarLine:P.ironLine,
    n=U.turns==='many'?16:8,closed=O.closed;
  let s=`<g data-em120-unit="${side}" data-em120-unit-current="${U.current}"`
    +` data-em120-unit-turns="${U.turns}" data-em120-unit-core="${U.core}"`
    +` data-em120-unit-pins="${U.pins}">`;
  /* 放大复核：原来 126/146 与顶部标题挤在一行，下移并让条件贴着铁芯上沿。 */
  s+=em118T(cx,136,side.toUpperCase()+' · 吸起 '+U.pins+' 枚（示意）',12,P.ink,'middle','700');
  s+=em118T(cx,152,U.tag,9.5,P.muted,'middle','600');
  /* 竖立铁芯（教材：木棒／铜棒／铁棒插入塑料管），外绕 N 匝铜线。 */
  s+=`<rect x="${cx-L.coreW/2}" y="${L.coreTop}" width="${L.coreW}"`
    +` height="${L.coreBottom-L.coreTop}" rx="6" fill="${col}" stroke="${line}" stroke-width="1.3"`;
  s+=` data-em120-core="${core}"/>`;
  for(let i=0;i<n;i++){
    const y=L.coreTop+22+i*((L.coreBottom-L.coreTop-44)/(n-1));
    s+=`<ellipse cx="${cx}" cy="${em97P(y)}" rx="${L.coilRx}" ry="${L.coilRy}" fill="none"`
      +` stroke="${closed?P.copper:'#9ca9a4'}" stroke-width="2.2" data-em120-turn="1"/>`;
  }
  /* 一盒回形针：通电后前 U.pins 枚从托盘移到铁芯下端（lift 用 F.phase 与吸起动画同源）。 */
  const M=(O.ranges&&O.ranges.maxPins)||18;
  for(let i=0;i<M;i++){
    const bx=cx+(i%9-4)*13,by=L.trayY+Math.floor(i/9)*12,
      ax=cx+(i%6-2.5)*10,ay=L.coreBottom+14+Math.floor(i/6)*16,
      on=i<U.pins;
    s+=em120Clip(bx+(ax-bx)*(on?lift:0),by+(ay-by)*(on?lift:0),
      (i%3-1)*9+(closed?0:12),on);
  }
  s+=`<rect x="${cx-72}" y="${L.trayY+18}" width="144" height="7" rx="3.5" fill="#e6e9e5"/>`;
  /* 放大复核：原来 y=444 与 y=440 的相对强弱示意条重叠，收短上移到 435。 */
  s+=em118T(cx,L.trayY+31,'回形针（教材：大头针／曲别针）',9,P.muted,'middle','600');
  /* 相对强弱只给三格示意，不给数值、不给 B/μT/相对强度读数。 */
  const bars=U.pins===0?0:U.pins<7?1:U.pins<13?2:3;
  s+=`<g data-em120-bars="${side}" data-em120-bars-n="${bars}">`;
  s+=`<rect x="${cx-L.barW/2}" y="${L.barY}" width="${L.barW}" height="8" rx="4" fill="#e5e8e4"/>`;
  for(let i=0;i<3;i++)s+=`<rect x="${cx-L.barW/2+i*46}" y="${L.barY}" width="42" height="8"`
    +` rx="4" fill="${i<bars?(bars===3?P.red:P.teal):'#e5e8e4'}" data-em120-bar="${i<bars?1:0}"/>`;
  s+=`</g>`;
  return s+`</g>`;
}
function em120CompareParts(O){
  const P=O.palette,C=O.compare,valid=C.valid,ok=C.kind!=='multi';
  let s=`<g data-em120-compare="1" data-em120-compare-valid="${valid?1:0}"`
    +` data-em120-compare-kind="${C.kind}" data-em120-compare-diffs="${C.diffs.join('、')}">`;
  s+=em118Box(24,456,596,26,5,ok?P.mint:'#fae6e1',ok?P.teal:P.red,1.4);
  s+=em118T(34,474,(ok?'控制变量法 · ':'不能下结论 · ')+C.text,9.5,
    ok?'#205e59':'#8d4b43','','700');
  return s+`</g>`;
}
function em97ElectromagnetRigPaint(c,view){
  const F=em97Frame('electromagnet',c,view),R=F.rig,V=F.geom,
    O=F.em120||{},P=O.palette||EM118_SOLENOID.palette;
  const lift=em97P(F.phase===undefined?1:F.phase);
  return em97Shell('electromagnet',F,f=>{
    let s=`<g data-em97-scene="electromagnet" data-em97-core="${R.core}" data-em97-pins="${F.pins}"`
      +` data-em120-closed="${O.closed?1:0}" data-em120-compare-kind="${O.compare?O.compare.kind:'same'}"`
      +` data-em120-pins-a="${O.pinsA||0}" data-em120-pins-b="${O.pinsB||0}">`;
    s+=em118T(322,112,'同一盒回形针 · 同时通电 · 直接比数量（A 是教材基准组，B 是当前组）',
      11,P.ink,'middle','700');
    /* 中间虚线把两组条件分开，呼应参考页的 A／B 对照布局。 */
    s+=`<line x1="322" y1="120" x2="322" y2="452" stroke="${P.line}" stroke-width="1"`
      +` stroke-dasharray="4 6" data-em120-divider="1"/>`;
    s+=em120UnitParts(O,'a',O.a||{current:'small',turns:'few',core:'iron',pins:0,tag:''},lift);
    s+=em120UnitParts(O,'b',O.b||{current:'small',turns:'few',core:'iron',pins:0,tag:''},lift);
    if(O.compare)s+=em120CompareParts(O);
    return s+`</g>`;
  },'观察与记录',['只改了：'+({base:'基准组',current:'电流',turns:'匝数',core:'插入的棒'})[F.params.step],
    'A（基准）：'+(O.a?O.a.tag:''),'B（当前）：'+(O.b?O.b.tag:''),
    'A 吸起：'+(O.pinsA||0)+' 枚（示意）','B 吸起：'+(O.pinsB||0)+' 枚（示意）',
    /* 观察卡给学生看，不写内核自带的 same/current 这类代号，翻成教材说法。 */
    '对照判定：'+(O.compare?(O.compare.kind==='multi'?'同时改了多项，不能下结论':
      O.compare.kind==='same'?'条件相同，可作对照起点':'只改'+O.compare.diffs[0]):'—'),
    '方法：转换法＋控制变量法','每次只改一个条件']);
}
/* ⑦ 通电导线在磁场中受力：蹄形磁体、导轨、导线 ab 沿导轨移动 */
function em97WireForceRigPaint(c,view){
  const F=em97Frame('wireForce',c,view),R=F.rig,V=F.geom;
  return em97Shell('wireForce',F,f=>{
    let s=`<g data-em97-scene="wireForce" data-em97-move="${R.move}" data-em97-dir="${R.dir}">`;
    s+=em97GapFieldLines(350,290,130,R.field);
    s+=em97Horseshoe(350,290,R.field,130);
    s+=`<line x1="230" y1="230" x2="520" y2="230" stroke="#64748b" stroke-width="5"/>`;
    s+=`<line x1="230" y1="350" x2="520" y2="350" stroke="#64748b" stroke-width="5"/>`;
    /* 第一百二十二节追问连带修正：linkKeys 补 field 后 `?exp=wireForce&field=Sup` 真还原，
     * 导线 ab 向左移时 'a' 字母会与这条标签相压；抬到 196 的空白，两个磁极态都不撞。 */
    s+=em97T(228,196,'两根金属导轨',9.5,'#64748b');
    const x=350+F.abX;
    s+=`<g data-em97-ab="1" data-em97-ab-x="${em97P(F.abX)}"><line x1="${em97P(x)}" y1="230" x2="${em97P(x)}" y2="350"`
      +` stroke="#b45309" stroke-width="8" stroke-linecap="round"/>`
      +em97T(x-14,224,'a',11,'#92400e','middle','700')+em97T(x-14,368,'b',11,'#92400e','middle','700')+`</g>`;
    /* 第一百一十一节审核修正：受力箭头画在导轨之间、导线 ab 的高度，别和蹄形下方的磁感线标注挤成一行。 */
    if(R.dir)s+=em97Arrow(350,290,350+F.abX,290,'#dc2626','受力 F');
    s+=em97Battery(150,412,R.power==='on',R.current==='b');
    s+=em97T(24,458,`电流${R.current==='a'?'a→b':'b→a'}、磁感线${R.field==='Nup'?'N 极在上':'S 极在上'}：导线 ab ${R.move}`,
      11.5,'#0e749e');
    return s+`</g>`;
  },'观察与记录',['电流方向：'+(R.current==='a'?'a→b':'b→a'),
    '磁感线方向：'+(R.field==='Nup'?'N 极在上':'S 极在上'),
    '导线运动：'+R.move,'电源：'+(R.power==='on'?'接通':'断开'),
    '示意受力：'+R.force,'只对调一个再看一次']);
}
/* ⑧ 通电线圈在磁场中扭转：按用户提供的《通电线圈在磁场中的扭动实验.html》把表现搬过来
 * （第一百一十六节）。〔外部作品源码·中〕`drawStage()` 的 3D 斜投影立体 N/S 磁极箱、
 *   透视铜色线圈与绕线纹、固定转轴与支点、沿四边电流箭头、两条黄色安培力箭头、力矩弯箭头，
 *   `drawTopView()` 的顶视受力小窗，以及纸白底／深蓝墨字／青绿磁场／铜色导线的配色层级。
 * 〔教材规范性·人教版 2024 九全 20.4 图 20.4-2/20.4-5，强〕甲乙丙三个起始位置、平衡位置、
 *   靠惯性越过平衡位置后受力阻碍继续转、能转过一个角度但不能持续转动，一句不丢。
 * 〔教材配套课件/教学设计·人教版 20.1，中偏强〕磁感线仍画虚线、每条一个方向箭头，
 *   明写「磁感线（虚线，假想）」，不照搬参考页的实线磁场。
 * 〔拓展，不要求初中掌握〕参考页 N·m／rad·s⁻¹／A／T 读数与力矩公式不进画面，只作定性状态卡。
 * 〔本项目工程判断·弱〕全部几何由 F.em116 的同一份帧给，元件层只读不算。
 * 旧判据锚点（data-em97-scene/coil/coil-angle/start、data-em109-force 与两个 F 文字、
 * 5 条 data-em111-field-line 虚线与方向箭头）全部保留。 */
function em116Arrow(x1,y1,x2,y2,col,w,head){
  const a=Math.atan2(y2-y1,x2-x1),h=head||7;
  return `<g data-em116-arrow="1"><line x1="${em97P(x1)}" y1="${em97P(y1)}" x2="${em97P(x2)}" y2="${em97P(y2)}"`
    +` stroke="${col}" stroke-width="${w||2}" stroke-linecap="round"/>`
    +`<polygon points="${em97P(x2)},${em97P(y2)} `
    +`${em97P(x2-h*Math.cos(a-Math.PI/6))},${em97P(y2-h*Math.sin(a-Math.PI/6))} `
    +`${em97P(x2-h*Math.cos(a+Math.PI/6))},${em97P(y2-h*Math.sin(a+Math.PI/6))}" fill="${col}"/></g>`;
}
function em116Rect(x,y,w,h,r,fill,stroke,lw){
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"`
    +(stroke?` stroke="${stroke}" stroke-width="${lw||1}"`:'')+`/>`;
}
function em116Poly(pts,fill,stroke,lw){
  return `<polygon points="${pts.map(p=>em97P(p.x)+','+em97P(p.y)).join(' ')}" fill="${fill}"`
    +(stroke?` stroke="${stroke}" stroke-width="${lw||1}"`:'')+`/>`;
}
function em116Box3D(v,P,label,col){
  if(!v||v.length<9)return '';
  return `<g data-em116-pole-box="1" data-em116-pole="${label}">`
    +em116Poly([v[0],v[1],v[5],v[4]],col.side,col.line,1)
    +em116Poly([v[3],v[2],v[6],v[7]],col.top,col.line,1)
    +em116Poly([v[4],v[5],v[6],v[7]],col.front,col.line,1.4)
    /* 审核修正：N/S 大字放磁极箱上部，别和线圈左竖边标签、受力 F 标签挤在箱体中层；
     * 播放相位 0°→90° 时线圈会扫过箱体中部（第一百一十六节专项 3.8 实证）。 */
    +em97T(v[8].x,v[8].y-36,label,22,'#fffefa','middle','800')+`</g>`;
}
function em97CoilTwistRigPaint(c,view){
  const F=em97Frame('coilTwist',c,view),R=F.rig,V=F.geom,O=F.em116||{};
  const G=O.geom||{stage:{x:24,y:112,w:446,h:344,cx:247,cy:282},
    top:{x:480,y:112,w:140,h:140,cx:550,cy:182,R:34},note:{x:480,y:262,w:140,h:194}};
  const P=O.palette||{},S=G.stage,T=G.top,N=G.note;
  const K=O.coil||{A:{x:180,y:210},B:{x:314,y:210},C:{x:314,y:354},D:{x:180,y:354},
    rightMid:{x:314,y:282},leftMid:{x:180,y:282},edgeDepth:[0,0,0,0],
    axleTop:{x:247,y:174},axleBottom:{x:247,y:390},turnAt:{x:247,y:159},supports:[]};
  const fs=Number(O.forceSide||0),shown=!!O.fieldShown,force=!!O.forceShown,
    current=!!O.currentShown,labels=!!O.labelsShown,on=O.power!=='off';
  const obs=O.observation||{title:'',lines:[]};
  const lines=O.fieldLines||[];
  return em97Shell('coilTwist',F,f=>{
    let s=`<g data-em97-scene="coilTwist" data-em97-coil-angle="${em97P(F.coilAngle)}" data-em97-start="${R.start}"`
      +` data-em116-scene="1" data-em116-marks="${O.marks||'all'}" data-em116-deg="${em97P(O.deg||0)}"`
      +` data-em116-field-shown="${shown?1:0}" data-em116-force-shown="${force?1:0}"`
      +` data-em116-current-shown="${current?1:0}">`;
    /* 三块纸白画板：左 3D 主视图、右上顶视小窗、右下「此刻状态」卡。 */
    s+=`<g data-em116-stage="1">`+em116Rect(S.x,S.y,S.w,S.h,12,P.surface,P.line,1.4)+`</g>`;
    s+=em116Rect(T.x,T.y,T.w,T.h,12,P.surface,P.line,1.4);
    s+=em116Rect(N.x,N.y,N.w,N.h,12,P.surface,P.line,1.4);
    s+=em97T(S.cx,104,'① 立体视图 · 线圈在磁场中转动',13,P.ink,'middle','800');
    s+=em97T(T.cx,104,'② 顶视 · 看两力是否共线',11,P.ink,'middle','800');
    /* 5 条水平磁感线：虚线＋每条一个方向箭头，跟着「画面标注」档位收起。 */
    s+=`<g data-em111-field="1" data-em111-pole="Nup" data-em111-lines-n="5" data-em116-field="1">`;
    if(shown)lines.forEach(L=>{
      s+=`<line x1="${em97P(L.a.x)}" y1="${em97P(L.a.y)}" x2="${em97P(L.b.x)}" y2="${em97P(L.b.y)}"`
        +` stroke="${P.field}" stroke-width="1.5" stroke-dasharray="6 4" opacity="0.68"`
        +` data-em111-field-line="1" data-em111-dir="N2S"/>`;
      s+=`<polygon points="${em97P(L.m.x-6)},${em97P(L.m.y-5)} ${em97P(L.m.x+6)},${em97P(L.m.y)}`
        +` ${em97P(L.m.x-6)},${em97P(L.m.y+5)}" fill="${P.field}" opacity="0.85"/>`;
    });
    s+=`</g>`;
    /* 参考页两个立体磁极箱：N 在左、S 在右，正对面写大字 N/S。 */
    s+=em116Box3D((O.poleBoxes||{}).N||[],P,'N',
      {front:P.nFront,side:P.nSide,top:P.nTop,line:P.nLine});
    s+=em116Box3D((O.poleBoxes||{}).S||[],P,'S',
      {front:P.sFront,side:P.sSide,top:P.sTop,line:P.sLine});
    /* 固定转轴（虚线）与两个支点。 */
    s+=`<g data-em116-axle="1"><line x1="${em97P(K.axleTop.x)}" y1="${em97P(K.axleTop.y)}"`
      +` x2="${em97P(K.axleBottom.x)}" y2="${em97P(K.axleBottom.y)}"`
      +` stroke="${P.axle}" stroke-width="1.6" stroke-dasharray="6 6"/>`;
    (K.supports||[]).forEach(q=>{
      s+=`<circle cx="${em97P(q.x)}" cy="${em97P(q.y)}" r="5" fill="${P.axle}"/>`;
    });
    s+=`</g>`;
    if(labels)s+=em97T(K.axleTop.x-14,K.axleTop.y-14,'固定转轴',10,P.muted,'end');
    /* 透视铜色线圈：四角 A/B/C/D 与前后深浅、绕线纹，全部读内核同一份帧。 */
    s+=`<g data-em97-coil="1" data-em116-coil="1" data-em116-deg="${em97P(O.deg||0)}">`;
    s+=em116Poly([K.A,K.B,K.C,K.D],'rgba(246,169,74,.075)','rgba(246,169,74,.32)',1);
    const edges=[[K.A,K.B],[K.B,K.C],[K.C,K.D],[K.D,K.A]];
    edges.forEach((e,i)=>{
      const d=Number((K.edgeDepth||[])[i]||0);
      s+=`<line x1="${em97P(e[0].x)}" y1="${em97P(e[0].y)}" x2="${em97P(e[1].x)}" y2="${em97P(e[1].y)}"`
        +` stroke="${d<-0.15?P.copperDark:P.copper}" stroke-width="${d<-0.15?3:4.5}" stroke-linecap="round"/>`;
    });
    for(let k=-2;k<=2;k++){
      const off=k*3;
      s+=`<line x1="${em97P(K.A.x)}" y1="${em97P(K.A.y+off)}" x2="${em97P(K.B.x)}" y2="${em97P(K.B.y+off)}"`
        +` stroke="rgba(255,197,113,.5)" stroke-width="0.8"/>`;
    }
    /* 沿四边的电流方向箭头（参考页 segmentArrow），通电时才有；本课教材没有换向器。 */
    if(current&&on){
      s+=`<g data-em116-current="1" data-em116-flow="${O.flowSign||0}">`;
      edges.forEach(e=>{
        const mx=(e[0].x+e[1].x)/2,my=(e[0].y+e[1].y)/2,
          dx=(e[1].x-e[0].x)*(O.flowSign||1),dy=(e[1].y-e[0].y)*(O.flowSign||1),
          len=Math.hypot(dx,dy)||1,L=Math.min(24,len*0.3),ux=dx/len,uy=dy/len;
        /* 2 倍放大复核：参考页深色底用的亮黄白箭头，在本项目纸白底上几乎看不见；
         * 改深铜色并加粗，仍是「电流沿线圈四边」这一层表现，不改电流方向语义。 */
        if(len>18)s+=em116Arrow(mx-ux*L/2,my-uy*L/2,mx+ux*L/2,my+uy*L/2,P.copperDark,2.8,8);
      });
      s+=`</g>`;
    }
    s+=`</g>`;
    if(labels){
      /* 审核修正：全相位扫描（0°→180° 每 10°）发现 120°/130° 时这两个标签会压到 F 标签；
       * 下移 20px 仍跟着两条竖边走，不碰画板底部磁场标注与拖动手柄。 */
      /* 2 倍放大复核：标签原先朝线圈外侧写，左竖边会压到红色 N 磁极箱；
       * 改成朝线圈内侧写，不脱离所指的那条竖边，也不盖实物。 */
      /* 2 倍放大复核：斜投影下左右竖边中点高度不同，标签会正好落在某条青色虚线上；
       * 给标签垫一小块纸白底，任何角度都不被虚线穿过，也不改装置与物理表现。 */
      s+=em116Rect(K.rightMid.x-56,K.rightMid.y+52,48,15,3,P.surface);
      s+=em116Rect(K.leftMid.x+8,K.leftMid.y+52,48,15,3,P.surface);
      s+=em97T(K.rightMid.x-10,K.rightMid.y+62,'右竖边',10,P.copperDark,'end');
      s+=em97T(K.leftMid.x+10,K.leftMid.y+62,'左竖边',10,P.copperDark,'start');
    }
    /* 第一百零九节判据锚点：甲乙丙 1/0/-1，两个 F 文字只在受力时画。 */
    s+=`<g data-em109-force="${fs}">`;
    if(force&&fs){
      [[K.rightMid,fs],[K.leftMid,-fs]].forEach(([m,sgn],i)=>{
        const vx=0.43*sgn*58,vy=0.25*sgn*58,tip={x:m.x+vx,y:m.y+vy};
        s+=em116Arrow(m.x,m.y,tip.x,tip.y,P.force,3.2,11);
        /* 审核修正：丙位置两个箭头尖端在透视投影下靠得很近，两个 F 会相压 8.8×7.1px；
         * 上/下错开并沿 x 多让一点，箭头方向仍由 fs 决定。 */
        s+=em97T(tip.x-sgn*14,tip.y+(i===0?-15:19),'F',15,P.forceInk,'middle','800');
      });
    }
    s+=`</g>`;
    /* 力矩弯箭头：只画转向示意，不写 τ，也不给任何定量数值。 */
    if(force&&fs){
      const t=K.turnAt,rx=44,ry=15,ccw=fs>0;
      s+=`<g data-em116-turn="1" data-em116-turn-dir="${fs}">`
        +`<path d="M${em97P(t.x+rx*Math.cos(0.15*Math.PI))} ${em97P(t.y+ry*Math.sin(0.15*Math.PI))}`
        +` A${rx} ${ry} 0 1 ${ccw?0:1}`
        +` ${em97P(t.x+rx*Math.cos(1.6*Math.PI))} ${em97P(t.y+ry*Math.sin(1.6*Math.PI))}"`
        +` fill="none" stroke="${P.turn}" stroke-width="2.4"/></g>`;
      if(labels)s+=em97T(t.x,t.y-24,'转动方向（示意）',10,P.turn,'middle','700');
    }
    /* 拖动手柄：抓它或拖主画板空白处都能改「手动观察角」。 */
    s+=`<g data-em116-hit="1" style="cursor:grab">`
      +`<circle cx="${em97P(S.x+S.w-30)}" cy="${em97P(S.y+S.h-30)}" r="14"`
      +` fill="${P.gold}" stroke="${P.copperDark}" stroke-width="2"/>`
      +em97T(S.x+S.w-30,S.y+S.h-26,'↔',15,P.ink,'middle','800')+`</g>`;
    if(labels)s+=em97T(S.cx,S.y+S.h-14,'磁感线（虚线，假想）：由 N 指向 S',10,P.field,'middle','600');
    /* ② 顶视小窗：俯视线圈是一条铜色线段，两端 × 流入／· 流出；两力不共线即形成力偶。 */
    s+=`<g data-em116-top="1" data-em116-top-deg="${em97P(O.deg||0)}">`;
    const TP=O.top||{right:{x:584,y:182},left:{x:516,y:182},center:{x:550,y:182},R:34};
    if(shown)for(let k=-1;k<=1;k++){
      const yy=T.cy+k*24;
      s+=`<line x1="${T.cx-T.R*1.4}" y1="${yy}" x2="${T.cx+T.R*1.4}" y2="${yy}"`
        +` stroke="${P.field}" stroke-width="1" stroke-dasharray="5 4" opacity="0.5"/>`;
    }
    s+=`<line x1="${em97P(TP.left.x)}" y1="${em97P(TP.left.y)}" x2="${em97P(TP.right.x)}" y2="${em97P(TP.right.y)}"`
      +` stroke="${P.copper}" stroke-width="5" stroke-linecap="round"/>`;
    s+=`<circle cx="${em97P(TP.center.x)}" cy="${em97P(TP.center.y)}" r="4" fill="${P.navy}"/>`;
    if(current&&on)[[TP.right,'×'],[TP.left,'·']].forEach(([q,mark])=>{
      s+=`<circle cx="${em97P(q.x)}" cy="${em97P(q.y)}" r="8" fill="${P.ink}" stroke="#f7fbfc" stroke-width="1.4"/>`
        +em97T(q.x,q.y+4,mark,13,'#fffefa','middle','800');
    });
    if(force&&fs)[[TP.right,fs],[TP.left,-fs]].forEach(([q,sgn])=>{
      s+=em116Arrow(q.x,q.y,q.x,q.y+sgn*22,P.force,2.4,7);
    });
    s+=em97T(T.cx,T.y+20,'× 流入 · 流出',9.5,P.muted,'middle','600');
    /* 审核修正：说明按「这一组的教材现象」给，不拿静止帧恒为 90° 的 deg 反推，
     * 否则甲/丙画着两条受力箭头却写「两力共线 → 不扭转」。 */
    s+=em97T(T.cx,T.y+T.h-12,!on?'断电：没有力的作用'
      :fs?(R.start==='b'?'两力共线 → 不扭转':'两力不共线 → 形成力偶')
      :'两力共线 → 不扭转',9.5,P.teal,'middle','700');
    s+=`</g>`;
    /* ③ 「此刻状态」卡：参考页 drawStageBadge 的定性版，不给任何高中定量读数。 */
    s+=`<g data-em116-note="1" data-em116-state="${obs.title}">`;
    s+=em97T(N.x+12,N.y+24,obs.title,12,P.ink,'','800');
    (obs.lines||[]).forEach((ln,i)=>s+=em97T(N.x+12,N.y+48+i*18,ln,10,P.muted));
    s+=`<line x1="${N.x+12}" y1="${N.y+120}" x2="${N.x+N.w-12}" y2="${N.y+120}" stroke="${P.line}"/>`;
    s+=em97T(N.x+12,N.y+140,'拖 ← → 或拖画面',9.5,P.copperDark);
    s+=em97T(N.x+12,N.y+158,'手动看不同角度',9.5,P.copperDark);
    s+=em97T(N.x+12,N.y+180,'甲乙丙各记一组',9.5,P.teal,'','700');
    s+=`</g>`;
    s+=em97T(24,474,`图 20.4-5 ${({a:'甲',b:'乙',c:'丙'})[R.start]}：${R.turn}；平衡位置＝线圈平面与磁感线垂直`,
      11,'#0e749e');
    return s+`</g>`;
  },'观察与记录',['起始位置：'+({a:'图甲',b:'图乙',c:'图丙'})[R.start],
    '现象：'+R.turn,'此刻转角：'+F.coilAngle+'°（示意）','最后：平衡位置附近',
    '能持续转吗：不能','甲乙丙各记一组',
    '画面标注：'+({all:'全部',field:'只看磁感线',force:'只看受力',none:'都不标'})[O.marks||'all'],
    '此刻：'+(obs.title||'')],'a');
}
/* ⑨ 如何让通电线圈连续转动下去：参考《通电线圈在磁场中的扭动实验》的同源表现重画
 * （第一百二十二节）。〔教材规范性·人教版 2024 九全 20.4 想想做做，强〕教材装置是
 *   粗漆包线矩形线圈＋两个硬金属丝支架＋硬纸板＋强磁铁＋电池，换向器由两个铜半环与
 *   电刷组成「使电源和线圈组成闭合电路」；本画法把电池、可点开关、导线、电刷、铜半环
 *   连成完整回路放在实验区域里，不在下方控件区另设开关下拉。
 * 〔外部作品源码·中〕三画板、3D 斜投影 N/S 磁极箱、透视铜线圈与绕线纹、沿四边电流箭头、
 *   两支安培力、力矩弯箭头、顶视小窗、可拖手柄；与本课几何全部由 F.em122 的同一份帧给。
 * 〔教材配套教学设计·人教版 20.1，中偏强〕磁感线仍画虚线、每条一个方向箭头、明写
 *   「磁感线（虚线，假想）」；五条线沿用 em116FieldLinePoints 与 data-em111-* 锚点，
 *   第一百一十一节三场景与「画面标注」四档行为零退化。
 * 〔本项目实测·第一百二十二节追问，最强〕ken哥 指出「01 通电导线受力」「02 通电线圈扭转」
 *   这两个场景没优化：改前实测 0 个立体磁极箱／0 个三画板／0 个可点开关／0 个完整回路，
 *   只有旧深灰蹄形框和 1/2 个箭头。现在三个场景一律走 em122StageParts+em122TopParts+
 *   em122NoteParts，只是教材装置按场景分发（① 导轨＋导线 ab；②③ 透视铜线圈；
 *   ③ 才有两个铜半环换向器），公共开关、电池、支架、拖手柄与状态卡三场景共用一份画法。 */
function em122Box3D(v,P,label,col){
  if(!v||v.length<9)return '';
  return `<g data-em122-pole-box="1" data-em122-pole="${label}">`
    +em116Poly([v[0],v[1],v[5],v[4]],col.side,col.line,1)
    +em116Poly([v[3],v[2],v[6],v[7]],col.top,col.line,1)
    +em116Poly([v[4],v[5],v[6],v[7]],col.front,col.line,1.4)
    +em97T(v[8].x,v[8].y-34,label,20,'#fffefa','middle','800')+`</g>`;
}
/* 供电回路：外圈绕开磁极箱与线圈，开关与电池都在这一圈里；通断只改铜色/灰色，不伪造电流值。 */
function em122CircuitParts(O,lb){
  const P=O.palette,Q=O.layout,C=O.comm,closed=O.closed,
    col=closed?P.wire:P.wireOff,sw=Q.sw,bat=Q.bat;
  let s=`<g data-em122-circuit="1" data-em122-circuit-closed="${closed?1:0}">`;
  (O.circuit||[]).forEach(seg=>{
    s+=`<polyline points="${seg.map(p=>em97P(p.x)+','+em97P(p.y)).join(' ')}"`
      +` fill="none" stroke="${col}" stroke-width="2.6" stroke-linejoin="round"/>`;
  });
  /* 电池：两竖线长短不等，是教材「两支架分别与电池两极相连」的电源示意。 */
  s+=`<line x1="${bat.x-bat.short}" y1="${bat.y-11}" x2="${bat.x-bat.short}" y2="${bat.y+11}"`
    +` stroke="${P.ink}" stroke-width="2.4"/>`
    +`<line x1="${bat.x+bat.long}" y1="${bat.y-19}" x2="${bat.x+bat.long}" y2="${bat.y+19}"`
    +` stroke="${P.ink}" stroke-width="4.2"/>`;
  if(lb)s+=em97T(bat.x+34,bat.y-24,'电池',10,P.muted,'','600');
  /* 公共开关元件：框内文字与闸刀两态由 em97SwitchParts 一份画法给，点击由独立交互块接管。 */
  s+=em97SwitchParts(sw.x,sw.y,sw.w,sw.h,closed,lb?'电路开关':'');
  /* ③ 教材「换向器：两个铜半环＋电刷」，可点切换接入/不接入；
   * ①② 两个场景是教材 20.4 的演示装置，只有两个硬金属丝支架/接线柱，不冒出换向器。 */
  const hub=Q.hub,half=O.mode==='commutator'||O.mode==='scrape',
    isMotor=(O.scene||'motor')==='motor';
  if(isMotor){
    s+=`<g data-em97-commutator="1" data-em97-half="${half?1:0}"`
      +` data-em122-comm-hit="1" data-em122-comm="${O.mode}" style="cursor:pointer">`;
    /* 透明命中底：两个半圆与电刷之间有空隙，铺满整块元件才好直接点。 */
    s+=`<rect x="${hub.x-hub.r-10}" y="${hub.y-hub.r-6}"`
      +` width="${2*hub.r+20}" height="${2*hub.r+20}" fill="transparent" data-em122-comm-pad="1"/>`;
    if(half){
      /* 教材：两个铜半环中间断开、彼此绝缘——留 3px 纸白缝，别画成一个整圆。 */
      s+=`<path d="M ${hub.x-hub.r} ${hub.y-1.5} A ${hub.r} ${hub.r} 0 0 1 ${hub.x+hub.r} ${hub.y-1.5} Z"`
        +` fill="${P.gold}" stroke="${P.copperDark}" stroke-width="1.2"/>`
        +`<path d="M ${hub.x-hub.r} ${hub.y+1.5} A ${hub.r} ${hub.r} 0 0 0 ${hub.x+hub.r} ${hub.y+1.5} Z"`
        +` fill="${P.copper}" stroke="${P.copperDark}" stroke-width="1.2"/>`;
    }else{
      s+=`<circle cx="${hub.x}" cy="${hub.y}" r="${hub.r}" fill="none"`
        +` stroke="${P.copper}" stroke-width="5"/>`;
    }
    s+=`<rect x="${Q.brushA.x-6}" y="${hub.y-4}" width="12" height="9" rx="2" fill="#475569"/>`
      +`<rect x="${Q.brushB.x-6}" y="${hub.y-4}" width="12" height="9" rx="2" fill="#475569"/>`;
    s+=`</g>`;
    if(lb)s+=em97T(96,hub.y+hub.r+18,
      half?'换向器（两个铜半环）':'两个滑环（没有换向器）',9.5,P.muted,'','600');
  }else{
    s+=`<g data-em122-supports="1">`;
    [Q.brushA.x,Q.brushB.x].forEach(x=>{
      s+=`<rect x="${x-7}" y="${hub.y-16}" width="14" height="30" rx="2"`
        +` fill="${P.axle}" stroke="${P.ink}" stroke-width="1.2"/>`
        +`<circle cx="${x}" cy="${hub.y-16}" r="4" fill="${P.gold}" stroke="${P.copperDark}"/>`;
    });
    s+=`</g>`;
    /* 放大复核：标签原先居中在 hub.x=247，正好被 x=230/264 两根电刷竖线穿过；
     * 挪到左下空白（96..200），三场景都不与回路导线抢字。 */
    if(lb)s+=em97T(96,hub.y+hub.r+18,'两个硬金属丝支架',9.5,P.muted,'','600');
  }
  /* 闭合时沿回路给四个铜色方向箭头（课堂示意，不是电流数值）。 */
  if(closed)(O.arrows||[]).forEach(a=>s+=em116Arrow(a.x1,a.y1,a.x2,a.y2,P.copperDark,2.2,7));
  return s+`</g>`;
}
/* ① 右上小窗：俯视两根导轨与导线 ab 的受力方向（教材 20.4 演示）。 */
function em122TopWire(O,lb){
  const P=O.palette,T=O.geom.top,d=O.spin>0?1:-1;
  let s=`<g data-em122-top="1" data-em122-top-scene="wire">`;
  s+=em116Rect(T.x,T.y,T.w,T.h,12,P.surface,P.line,1.4);
  s+=em97T(T.cx,132,'② 俯视 · 看受力方向',10.5,P.ink,'middle','700');
  [T.cy-26,T.cy+26].forEach(y=>s+=`<line x1="${T.cx-52}" y1="${y}" x2="${T.cx+52}" y2="${y}"`
    +` stroke="${P.axle}" stroke-width="4" stroke-linecap="round"/>`);
  s+=`<circle cx="${T.cx}" cy="${T.cy}" r="8" fill="${P.copper}" stroke="${P.copperDark}"/>`;
  if(O.closed)s+=em116Arrow(T.cx-8*d,T.cy-44,T.cx+34*d,T.cy-44,P.red,2.8,8);
  s+=em97T(T.cx,236,O.closed?'受力 F '+(d>0?'向右':'向左')+'（示意）':'电路断开 · 无受力',
    9.5,O.closed?P.teal:P.red,'middle','700');
  return s+`</g>`;
}
/* ② 右上小窗：顶视两力不共线形成力偶，与 116 节同一份顶视几何。 */
function em122TopCoil(O,lb){
  const P=O.palette,T=O.geom.top,K=O.top||{};
  let s=`<g data-em122-top="1" data-em122-top-scene="coil">`;
  s+=em116Rect(T.x,T.y,T.w,T.h,12,P.surface,P.line,1.4);
  s+=em97T(T.cx,132,'② 顶视 · 两力不共线',10.5,P.ink,'middle','700');
  s+=em97T(T.cx-46,148,'× 流入',9,P.muted,'middle')
    +em97T(T.cx+46,148,'· 流出',9,P.muted,'middle');
  if(K.left&&K.right){
    s+=`<line x1="${em97P(K.left.x)}" y1="${em97P(K.left.y)}"`
      +` x2="${em97P(K.right.x)}" y2="${em97P(K.right.y)}"`
      +` stroke="${P.copper}" stroke-width="4" stroke-linecap="round"/>`
      +`<circle cx="${em97P(K.left.x)}" cy="${em97P(K.left.y)}" r="4" fill="${P.copperDark}"/>`
      +`<circle cx="${em97P(K.right.x)}" cy="${em97P(K.right.y)}" r="4" fill="${P.copperDark}"/>`;
    if(O.closed){
      s+=em116Arrow(K.left.x,K.left.y-14,K.left.x,K.left.y-34,P.force,2.6,7)
        +em116Arrow(K.right.x,K.right.y+14,K.right.x,K.right.y+34,P.force,2.6,7);
    }
  }
  s+=em97T(T.cx,236,O.closed?'两力不共线 → 形成力偶':'电路断开 · 无受力',
    9.5,O.closed?P.teal:P.red,'middle','700');
  return s+`</g>`;
}
/* ③ 右上小窗：两个铜半环与电刷的俯视示意，只表达「刚过平衡位置改电流方向」。 */
function em122TopParts(O,lb){
  const sc=O.scene||'motor';
  if(sc==='wire')return em122TopWire(O,lb);
  if(sc==='coil')return em122TopCoil(O,lb);
  const P=O.palette,T=O.geom.top,C=O.comm;
  let s=`<g data-em122-top="1" data-em122-top-scene="motor"`
    +` data-em122-flip="${C.flip}" data-em122-flow="${C.flow}">`;
  s+=em116Rect(T.x,T.y,T.w,T.h,12,P.surface,P.line,1.4);
  s+=em97T(T.cx,132,'② 换向器 · 半周改电流',10.5,P.ink,'middle','700');
  /* 两半环：上/下各一块铜色半圆，中间留 3px 绝缘缝（教材「两半环中间断开，彼此绝缘」）；
   * 随半周换接只改箭头方向，不给角度伺服与数值。 */
  s+=`<path d="M ${C.cx-C.r} ${C.cy-1.5} A ${C.r} ${C.r} 0 0 1 ${C.cx+C.r} ${C.cy-1.5} Z"`
    +` fill="${P.copperSoft}" stroke="${P.copperDark}" stroke-width="1.4"/>`;
  s+=`<path d="M ${C.cx-C.r} ${C.cy+1.5} A ${C.r} ${C.r} 0 0 0 ${C.cx+C.r} ${C.cy+1.5} Z"`
    +` fill="${P.gold}" stroke="${P.copperDark}" stroke-width="1.4"/>`;
  s+=`<rect x="${C.brushA.x}" y="${C.brushA.y}" width="${C.brushA.w}" height="${C.brushA.h}"`
    +` rx="2" fill="#475569"/>`
    +`<rect x="${C.brushB.x}" y="${C.brushB.y}" width="${C.brushB.w}" height="${C.brushB.h}"`
    +` rx="2" fill="#475569"/>`;
  if(C.flow){
    const d=C.flow>0?1:-1;
    s+=em116Arrow(C.cx-20*d,C.cy-40,C.cx+20*d,C.cy-40,
      O.closed?P.teal:P.muted,2.6,8);
  }
  s+=em97T(T.cx,236,O.closed
    ?(C.flow>0?'电流 a→b→c→d（示意）':C.flow<0?'电流 d→c→b→a（示意）':'刚过平衡位置 · 换向中')
    :'电路断开 · 无电流',9.5,O.closed?P.teal:P.red,'middle','700');
  return s+`</g>`;
}
/* 右下「此刻状态」卡：与观察卡、状态栏、读数同源，不给高中定量读数。 */
function em122NoteParts(O){
  const P=O.palette,N=O.geom.note,ob=O.observation;
  const sc=O.scene||'motor';
  let s=`<g data-em122-note="1" data-em122-note-scene="${sc}"`
    +` data-em122-state="${O.closed?'on':'off'}">`;
  s+=em116Rect(N.x,N.y,N.w,N.h,12,P.surface,P.line,1.4);
  s+=em97T(N.x+10,N.y+22,'③ 此刻状态',11,P.ink,'','700');
  s+=em97T(N.x+10,N.y+40,ob.title,10.5,O.closed?P.teal:P.red,'','700');
  (ob.lines||[]).slice(0,5).forEach((t,i)=>{
    s+=em97T(N.x+10,N.y+62+i*24,String(t).slice(0,22),9.3,P.muted);
  });
  s+=em97T(N.x+10,N.y+N.h-12,
    sc==='wire'?'拖画面可移动 ab（也可按 ← →）':'拖画面可转线圈（也可按 ← →）',9,P.teal,'','600');
  return s+`</g>`;
}
/* 主画板：与第一百一十六节同源的 3D 斜投影装置 + 本课教材的换向器与完整供电回路。 */
/* ① 两根金属导轨＋可动导线 ab（教材 20.4 演示 图 20.4-1）。
 * 受力 F 沿用 em97Arrow 且画在 y=290，第一百一十一节的相压判据不看画法只看这一条线；
 * 拖手柄时 ab 沿导轨左右示意移动，不改教材自变量，也不新增控件。 */
function em122WireBody(O,P,K,cur,fs,lb,shown){
  /* 导轨与 ab 的坐标只从 F.em122.wire 读，和 ②③ 的线圈几何同源（同一份帧）。 */
  const W=O.wire||O.geom.wire,ab=em97P(W.abX),
    x1=W.x1,x2=W.x2,yT=W.yTop,yB=W.yBottom;
  let s=`<g data-em122-wire="1" data-em122-ab-x="${ab}">`;
  [yT,yB].forEach(y=>{
    s+=`<line x1="${x1}" y1="${y-4}" x2="${x2}" y2="${y-4}" stroke="#cbd5e1"`
      +` stroke-width="8" stroke-linecap="round"/>`
      +`<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="#64748b"`
      +` stroke-width="5" stroke-linecap="round"/>`;
  });
  /* 放大复核：标签原在 yT-16，导线 a 的字母随手动观察角移到左侧时会与它相压；
   * 抬到 yT-30 的空白，任何角度都不撞。 */
  if(lb)s+=em97T(x1,yT-30,'两根金属导轨',9.5,P.muted);
  s+=`<g data-em97-ab="1"><line x1="${ab}" y1="${yT}" x2="${ab}" y2="${yB}"`
    +` stroke="${P.copper}" stroke-width="8" stroke-linecap="round"/>`
    +em97T(ab-14,yT-8,'a',11,P.copperDark,'middle','700')
    +em97T(ab-14,yB+22,'b',11,P.copperDark,'middle','700')+`</g>`;
  if(cur&&shown)s+=`<g data-em122-current="1">`
    +em116Arrow(ab,yT+42,ab,yT+72,P.copperDark,2.6,7)+`</g>`;
  if(fs&&shown)s+=em97Arrow(ab,290,ab+(O.spin>0?86:-86),290,'#dc2626','受力 F');
  return s+`</g>`;
}
/* ②③ 透视铜色线圈：四角 A/B/C/D、前后深浅、绕线纹、沿四边电流箭头、两支 F；
 * ② 多一条平衡位置虚线且没有力矩弯箭头（教材图 20.4-5「转到平衡位置就不转了」）。 */
function em122CoilBody(O,P,K,cur,fs,lb,shown){
  const sc=O.scene||'motor';
  let s=`<g data-em97-coil="1" data-em122-coil="1" data-em122-deg="${em97P(O.deg)}">`;
  s+=em116Poly([K.A,K.B,K.C,K.D],'rgba(246,169,74,.075)','rgba(246,169,74,.32)',1);
  const edges=[[K.A,K.B],[K.B,K.C],[K.C,K.D],[K.D,K.A]];
  edges.forEach((e,i)=>{
    const d=Number((K.edgeDepth||[])[i]||0);
    s+=`<line x1="${em97P(e[0].x)}" y1="${em97P(e[0].y)}" x2="${em97P(e[1].x)}" y2="${em97P(e[1].y)}"`
      +` stroke="${d<-0.15?P.copperDark:P.copper}" stroke-width="${d<-0.15?3:4.5}" stroke-linecap="round"/>`;
  });
  for(let k=-2;k<=2;k++){
    const off=k*3;
    s+=`<line x1="${em97P(K.A.x)}" y1="${em97P(K.A.y+off)}" x2="${em97P(K.B.x)}" y2="${em97P(K.B.y+off)}"`
      +` stroke="rgba(255,197,113,.5)" stroke-width="0.8"/>`;
  }
  if(cur&&shown&&O.flowSign){
    s+=`<g data-em122-current="1" data-em122-flow="${O.flowSign}">`;
    edges.forEach(e=>{
      const mx=(e[0].x+e[1].x)/2,my=(e[0].y+e[1].y)/2,
        dx=(e[1].x-e[0].x)*O.flowSign,dy=(e[1].y-e[0].y)*O.flowSign,
        len=Math.hypot(dx,dy)||1,L=Math.min(22,len*0.3),ux=dx/len,uy=dy/len;
      if(len>18)s+=em116Arrow(mx-ux*L/2,my-uy*L/2,mx+ux*L/2,my+uy*L/2,P.copperDark,2.8,7);
    });
    s+=`</g>`;
  }
  s+=`</g>`;
  if(sc==='coil'){
    s+=`<line x1="${em97P(K.axleTop.x)}" y1="${em97P(K.axleTop.y-14)}"`
      +` x2="${em97P(K.axleBottom.x)}" y2="${em97P(K.axleBottom.y+14)}"`
      +` stroke="#94a3b8" stroke-width="1.6" stroke-dasharray="5 4"`
      +` data-em111-balance-line="1"/>`;
    if(lb)s+=em97T(K.axleTop.x+22,K.axleBottom.y+34,'平衡位置',9.5,P.muted,'middle');
  }
  if(fs&&shown){
    const sgn=O.spin>0?1:-1;
    s+=`<g data-em122-force="1">`;
    s+=em116Arrow(K.leftMid.x-12,K.leftMid.y-16,K.leftMid.x-12,K.leftMid.y+22*sgn,P.force,3,9);
    s+=em116Arrow(K.rightMid.x+12,K.rightMid.y+16,K.rightMid.x+12,K.rightMid.y-22*sgn,P.force,3,9);
    s+=em116Rect(K.leftMid.x+12,K.leftMid.y+22,16,15,3,'#fffefa','',0)
      +em97T(K.leftMid.x+20,K.leftMid.y+34,'F',10.5,P.forceInk,'middle','700');
    s+=em116Rect(K.rightMid.x-28,K.rightMid.y-40,16,15,3,'#fffefa','',0)
      +em97T(K.rightMid.x-20,K.rightMid.y-28,'F',10.5,P.forceInk,'middle','700');
    if(sc==='motor'){
      s+=`<path d="M ${em97P(K.turnAt.x-24)} ${em97P(K.turnAt.y)}`
        +` A 24 16 0 0 ${O.spin>0?1:0} ${em97P(K.turnAt.x+24)} ${em97P(K.turnAt.y)}"`
        +` fill="none" stroke="${P.turn}" stroke-width="2.4" data-em122-turn="1"/>`;
    }
    s+=`</g>`;
  }
  return s;
}
function em122StageParts(O){
  const P=O.palette,S=O.geom.stage,K=O.coil,
    fd=O.fieldShown,fs=O.forceShown,cur=O.currentShown,lb=O.labelsShown,
    shown=O.closed,sc=O.scene||'motor',dir=O.field==='Sup'?'S2N':'N2S';
  let s=`<g data-em122-stage="1" data-em122-deg="${em97P(O.deg)}"`
    +` data-em122-stage-scene="${sc}">`;
  s+=em116Rect(S.x,S.y,S.w,S.h,12,P.surface,P.line,1.4);
  s+=em97T(S.cx,104,sc==='wire'?'① 立体装置 · 两根导轨、导线 ab 与供电回路'
    :sc==='coil'?'① 立体装置 · 通电线圈与供电回路'
    :'① 立体装置 · 线圈、换向器与供电回路',12.5,P.ink,'middle','800');
  /* 5 条水平磁感线：虚线＋每条一箭头，跟着「画面标注」档位收起；
   * 审核修正：磁极上下调换（field=Sup）时箭头与标注一起反向，三场景都按同一份 O.field。 */
  const d=dir==='S2N'?'S2N':'N2S',tip=dir==='S2N'?-1:1;
  s+=`<g data-em111-field="1" data-em111-pole="${O.field==='Sup'?'Sup':'Nup'}"`
    +` data-em111-lines-n="5" data-em122-field="1" data-em122-field-dir="${d}"`
    +` data-em122-field-tip="${tip}">`;
  if(fd)(O.fieldLines||[]).forEach(L=>{
    s+=`<line x1="${em97P(L.a.x)}" y1="${em97P(L.a.y)}" x2="${em97P(L.b.x)}" y2="${em97P(L.b.y)}"`
      +` stroke="${P.field}" stroke-width="1.5" stroke-dasharray="6 4" opacity="0.68"`
      +` data-em111-field-line="1" data-em111-dir="${d}"/>`;
    s+=`<polygon points="${em97P(L.m.x-6*tip)},${em97P(L.m.y-5)} ${em97P(L.m.x+6*tip)},${em97P(L.m.y)}`
      +` ${em97P(L.m.x-6*tip)},${em97P(L.m.y+5)}" fill="${P.field}" opacity="0.85"/>`;
  });
  s+=`</g>`;
  /* 放大复核：field=Sup 时虚线箭头与标注会反向，立体磁极箱的 N/S 字母与配色也必须一起换，
   * 否则画面左边写着 N、标注却写 S → N，学生看到的是自相矛盾的磁场。 */
  const nCol={front:P.nFront,side:P.nSide,top:P.nTop,line:P.nLine},
    sCol={front:P.sFront,side:P.sSide,top:P.sTop,line:P.sLine};
  s+=em122Box3D((O.poleBoxes||{}).N||[],P,dir==='S2N'?'S':'N',dir==='S2N'?sCol:nCol);
  s+=em122Box3D((O.poleBoxes||{}).S||[],P,dir==='S2N'?'N':'S',dir==='S2N'?nCol:sCol);
  /* 第一百二十二节追问补做：① 导轨＋导线 ab，②③ 透视铜线圈，都从同一份 F.em122 读几何；
   * 三场景的 3D 磁极箱、5 条虚线、完整供电回路、公共开关、可拖手柄完全同源。 */
  if(sc==='wire'){
    s+=em122WireBody(O,P,K,cur,fs,lb,shown);
  }else{
    /* 固定转轴与支点（虚线），与 116 节同一份几何。 */
    s+=`<g data-em122-axle="1"><line x1="${em97P(K.axleTop.x)}" y1="${em97P(K.axleTop.y)}"`
      +` x2="${em97P(K.axleBottom.x)}" y2="${em97P(K.axleBottom.y)}"`
      +` stroke="${P.axle}" stroke-width="1.6" stroke-dasharray="6 6"/>`;
    (K.supports||[]).forEach(q=>{
      s+=`<circle cx="${em97P(q.x)}" cy="${em97P(q.y)}" r="4.5" fill="${P.axle}"/>`;
    });
    s+=`</g>`;
    s+=em122CoilBody(O,P,K,cur,fs,lb,shown);
  }
  s+=em122CircuitParts(O,lb);
  /* 可拖手柄与 116 节同位置同交互：抓住它或用 ← → 手动看不同角度。 */
  s+=`<circle data-em122-hit="1" cx="${em97P(K.turnAt.x)}" cy="${em97P(K.turnAt.y)}" r="15"`
    +` fill="${P.gold}" stroke="${P.copperDark}" stroke-width="2" style="cursor:grab"/>`;
  /* 讲人话：不写容易读反的「S → N」，直接写磁极怎么摆、磁场朝哪边，和箱体字母与箭头一一对应。 */
  if(fd)s+=em97T(S.cx,452,'磁感线（虚线，假想）：'
    +(dir==='S2N'?'左 S 右 N，磁场向左':'左 N 右 S，磁场向右'),10,P.field,'middle','600');
  return s+`</g>`;
}
function em97MotorContinuousRigPaint(c,view){
  const F=em97Frame('motorContinuous',c,view),R=F.rig,A=F.em111||{},O=F.em122||{};
  const sc=A.scene||'motor',fd=A.fieldShown!==false,fs=A.forceShown!==false,lb=A.labelsShown!==false;
  const closed=R.closed!==false;
  return em97Shell('motorContinuous',F,f=>{
    let s=`<g data-em97-scene="motorContinuous" data-em97-mode="${R.mode}"`
      +` data-em97-continuous="${R.continuous?1:0}" data-em97-coil-angle="${em97P(F.coilAngle)}"`
      +` data-em109-field="${R.field}" data-em111-scene="${sc}" data-em111-marks="${A.marks||'all'}"`
      +` data-em111-field-shown="${fd?1:0}" data-em122-rig="1"`
      +` data-em122-closed="${closed?1:0}" data-em122-flow="${O.flowSign||0}">`;
    if(sc==='wire'){
      /* 第一百二十二节追问补做：① 也换成与参考作品同源的三画板立体表现，
       * 教材装置仍是「两根金属导轨＋可动导线 ab」，开关与供电回路都在画面里可直接点。 */
      s+=`<g data-em111-motor-scene="wire">`;
      s+=em122StageParts(O)+em122TopParts(O,lb)+em122NoteParts(O);
      if(lb)s+=em97T(24,474,
        '01 通电导线受力：点画面「电路开关」通断电，拖手柄让导线 ab 沿导轨移动（教材 20.4 演示）',
        10.5,O.palette.teal,'','600');
      s+=`</g>`;
    }else if(sc==='coil'){
      s+=`<g data-em111-motor-scene="coil">`;
      s+=em122StageParts(O)+em122TopParts(O,lb)+em122NoteParts(O);
      if(lb)s+=em97T(24,474,
        '02 通电线圈扭转：点画面「电路开关」通断电，拖手柄看线圈转到平衡位置（教材图 20.4-5）',
        10.5,O.palette.teal,'','600');
      s+=`</g>`;
    }else{
      s+=`<g data-em111-motor-scene="motor">`;
      /* 第一百二十二节：与《通电线圈在磁场中扭转实验》同源的三画板立体表现，
       * 并把教材「电源和线圈组成闭合电路」的电池／开关／电刷／铜半环整圈画进实验区域。 */
      s+=em122StageParts(O)+em122TopParts(O,lb)+em122NoteParts(O);
      s+=em97T(24,474,`点画面里的「电路开关」通断电；点铜半环换接「换向器／两个滑环」；拖手柄转线圈`,
        10.5,O.palette.teal,'','600');
      s+=`</g>`;
    }
    return s+`</g>`;
  },'观察与记录',(sc==='wire'
    ?['场景：01 通电导线受力','电流：'+(R.current==='a'?'a 向':'b 向'),
      '磁感线：'+(R.field==='Nup'?'N 极在上':'S 极在上'),'受力方向：'+(R.spin>0?'向右':'向左'),
      '规律：只改一个就反向','磁感线（虚线，假想）']
    :sc==='coil'
      ?['场景：02 通电线圈扭转','电流：'+(R.current==='a'?'a 向':'b 向'),
        '两边受力：大小相等、方向相反','平衡位置：线圈平面与磁感线垂直',
        '磁极：'+(R.field==='Nup'?'N 上':'S 上'),
        '能持续转吗：不能','磁感线（虚线，假想）']
      :['方案：'+({scrape:'只刮半周漆皮',commutator:'换向器',slips:'两个滑环',balance:'平衡位置'})[R.mode],
        '电路：'+(closed?'闭合':'断开（线圈中无电流）'),
        '能不能连续转：'+(R.continuous?'能':'不能'),
        '转向：'+(R.continuous?(R.spin>0?'顺时针':'逆时针'):'—'),
        '电流：'+(R.current==='a'?'a 向':'b 向'),'磁极：'+(R.field==='Nup'?'N 上':'S 上'),
        '换向器：刚过平衡位置改电流方向']),'a');
}
/* ⑩ 探究什么情况下磁可以生电：按《研究手摇发电机》同源表现层重画（第一百二十一节）。
 * 教材装置一字不换：蹄形磁体上下两臂（上 N 下 S）、导线 ab 横放在磁极缝里、灵敏电流计、
 * 开关与导线组成的闭合回路；没有电源。同源搬过来的是「纸白实验台＋淡粉/淡蓝磁极板＋
 * 铜色导体＋可拖手柄＋电流方向随时间曲线＋因果链」这一套表现与交互，不是把 rotor 换进来。
 * 〔教材配套课件/教学设计·人教版 20.1，中偏强〕磁感线是假想曲线，用虚线画、每条一箭头、
 * 画面明写「磁感线（虚线，假想）」；五条竖直虚线沿用 111 节的 em97GapFieldLines 与
 * data-em111-* 锚点，旧判据与「画面标注」四档行为零退化。 */
function em121MagnetParts(O,fd,lb){
  const P=O.palette,G=O.layout,pole=O.pole,
    up=pole==='Nup'?['N',P.red,P.nFill]:['S',P.blue,P.sFill],
    dn=pole==='Nup'?['S',P.blue,P.sFill]:['N',P.red,P.nFill],
    plate=(r,t)=>`<g data-em121-pole-plate="${t[0]}">`
      +`<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" rx="8" fill="${t[2]}" stroke="${t[1]}" stroke-width="1.4"/>`
      +em97T(r.x+r.w/2,r.y+r.h/2+8,t[0],24,t[1],'middle','800')
      /* 放大复核：小字原本放在板外侧 x=488，会压到灵敏电流计标签（x=483..538）。 */
      +em97T(r.x+r.w-26,r.y+r.h/2+5,'磁极',10,P.muted,'middle')+`</g>`;
  let s=`<g data-em97-horseshoe="1" data-em97-pole="${pole}" data-em121-magnet="1">`;
  /* 蹄形磁体的 U 形铁轭只描边不填色，两块磁极板才是教材说的 N/S 极面。 */
  s+=`<path d="M ${G.frame.x} ${G.frame.y} H ${G.frame.x+G.frame.w}`
    +` V ${G.frame.y+G.frame.h} H ${G.frame.x}" fill="none" stroke="${P.shaft}"`
    +` stroke-width="16" stroke-linejoin="round" opacity="0.5"/>`;
  s+=plate(G.magnets.top,up)+plate(G.magnets.bottom,dn);
  if(lb)s+=em97T(G.cx,G.frame.y+G.frame.h+22,
    `磁感线（虚线，假想）：竖直方向 ${pole==='Nup'?'N → S':'S → N'}`,10,P.muted,'middle');
  return s+`</g>`;
}
function em121AbParts(O,x,lb){
  const P=O.palette,G=O.layout,h=G.ab.half;
  let s=`<g data-em97-ab="1" data-em97-ab-x="${em97P(O.abX)}">`;
  /* 铜色立体导体 ab：暗铜底＋亮铜高光＋两端圆帽，A/B 大字跟着导线走。 */
  s+=`<line x1="${em97P(x-h)}" y1="${G.cy}" x2="${em97P(x+h)}" y2="${G.cy}"`
    +` stroke="${P.copper}" stroke-width="9" stroke-linecap="round"/>`
    +`<line x1="${em97P(x-h+6)}" y1="${em97P(G.cy-2)}" x2="${em97P(x+h-6)}" y2="${em97P(G.cy-2)}"`
    +` stroke="${P.copperLight}" stroke-width="2.4" stroke-linecap="round" data-em121-ab-highlight="1"/>`;
  if(lb)s+=em97T(x-h-14,G.cy-9,'A',12,P.ink,'middle','800')
    +em97T(x+h+14,G.cy-9,'B',12,P.ink,'middle','800');
  /* 可拖命中圈：与 113 节摇柄同一套捕获阶段拖法，但用 121 自己的锚点，不串课。 */
  s+=`<circle cx="${em97P(x)}" cy="${G.cy}" r="${G.ab.hitR}" fill="transparent"`
    +` data-em121-hit="1" style="cursor:grab"/></g>`;
  return s;
}
function em121TraceParts(O){
  const P=O.palette,T=O.layout.trace,zero=O.traceZero,tx=O.traceX,tw=O.traceW;
  let s=`<g data-em121-trace="1" data-em121-trace-n="${O.traceN}">`
    +`<rect x="${T.x}" y="${T.y}" width="${T.w}" height="${T.h}" rx="8" fill="${P.paper}" stroke="#cbd5e1"/>`
    +em97T(T.x+12,T.y+20,'电流方向随时间变化（示意，不是实测数据）',10,P.ink,'','700')
    +`<line x1="${tx}" y1="${zero}" x2="${tx+tw}" y2="${zero}" stroke="#94a3b8" stroke-width="1.2"/>`
    +em97T(T.x+6,T.y+50,'正',9,P.red)+em97T(T.x+6,T.y+96,'反',9,P.blue);
  if(O.tracePoints)s+=`<polyline points="${O.tracePoints}" fill="none" stroke="${P.teal}"`
    +` stroke-width="2" data-em121-trace-line="1"/>`;
  return s+`</g>`;
}
function em121ChainParts(O){
  const P=O.palette,G=O.layout.chain,C=O.chain,on=[C.closed,C.cut,C.current,C.deflect];
  let s=`<g data-em121-chain="1" data-em121-chain-on="${on.filter(Boolean).length}">`;
  O.chainNames.forEach((t,i)=>{
    const x=G.x+i*G.step;
    s+=`<rect x="${x}" y="${G.y}" width="${G.w}" height="${G.h}" rx="5"`
      +` fill="${on[i]?'#cfe7da':'#f1f5f9'}" stroke="${on[i]?P.teal:'#cbd5e1'}"/>`
      +em97T(x+G.w/2,G.y+15,t,9,on[i]?P.ink:P.muted,'middle','700');
    if(i<on.length-1)s+=em97T(x+G.w+3,G.y+15,'→',10,P.muted,'middle');});
  return s+`</g>`;
}
function em97InductionRigPaint(c,view){
  const F=em97Frame('inductionCondition',c,view),R=F.rig,V=F.geom,O=F.em121,A=F.em111||{};
  const sc=A.scene||'cut',fd=O.fieldShown,fs=O.forceShown,lb=O.labelsShown;
  const P=O.palette,G=O.layout,x=G.cx+O.abX;
  return em97Shell('inductionCondition',F,f=>{
    let s=`<g data-em97-scene="inductionCondition" data-em97-current="${R.hasCurrent?1:0}"`
      +` data-em97-cut="${R.cut?1:0}" data-em97-deflect="${R.deflect}"`
      +` data-em111-scene="${sc}" data-em111-marks="${A.marks||'all'}"`
      +` data-em111-field-shown="${fd?1:0}" data-em121-rig="1"`
      +` data-em121-drag="${em97P(O.drag)}" data-em121-manual="${O.manual?1:0}">`;
    /* 纸白实验台：装置区与右侧观察卡／曲线／因果链分开，配色与手摇发电机同源。 */
    s+=`<rect x="${G.paper.x}" y="${G.paper.y}" width="${G.paper.w}" height="${G.paper.h}"`
      +` rx="12" fill="${P.paper}" stroke="${P.line}" data-em121-paper="1"/>`;
    s+=em97T(G.title.x,G.title.y,'导线 ab 在蹄形磁体的磁场里动一动',15,P.ink,'middle','700');
    s+=em97T(G.title.x,G.title.y+20,'教材记录表：开关 / 磁场方向 / 导体运动方向 / 指针偏转',10.5,P.muted,'middle');
    /* 磁体运动时磁极板、铁轭与磁感线一起平移（同一个 transform），不能留在原地。 */
    s+=`<g transform="translate(${em97P(O.magnetX)} 0)">`
      +em121MagnetParts(O,fd,lb)
      +(fd?em97GapFieldLines(G.cx,G.cy,G.gap,R.pole):'')+`</g>`;
    if(sc==='magnet'&&fs){
      /* 教材定性结论：导体不动、磁体运动，只要有相对运动并切割磁感线同样生电。
       * 〔厂商作品页面·中〕参考站把这一情形列为「谁运动／磁体运动」；这里不搬磁通量定量。 */
      const v=O.magnetX>=0?1:-1;
      s+=em97Arrow(150,190,150+v*96,190,'#7c3aed','磁体运动 v')
        +em97T(G.cx,436,'导体与磁体相对运动，同样切割磁感线（教材 20.6 定性结论）',10.5,'#6d28d9','middle');
    }
    s+=em121AbParts(O,x,lb);
    if(R.cut&&fs)s+=em97Arrow(x-40,330,x+40,330,'#059669','切割磁感线');
    s+=em97Meter(G.meter.x,G.meter.y,O.meterAngle,lb?'灵敏电流计':'');
    s+=`<line x1="${em97P(x+G.ab.half)}" y1="${G.cy}" x2="${G.meter.x}" y2="${G.cy}" stroke="#475569" stroke-width="2"/>`
      +`<line x1="${G.meter.x}" y1="${G.cy}" x2="${G.meter.x}" y2="${em97P(G.cy+2)}" stroke="#475569" stroke-width="2"/>`;
    /* 教材 20.6 的回路只有灵敏电流计＋开关＋导线，没有电源。 */
    s+=em97SwitchParts(G.sw.x,G.sw.y,G.sw.w,G.sw.h,R.closed,lb?'开关':'');
    if(lb)s+=em97T(24,458,`${R.closed?'闭合':'断开'}电路、${({still:'静止',updown:'上下顺着磁感线',
      leftright:'左右切割',left:'向左切割',right:'向右切割',diagonal:'斜着切割',magnet:'磁体运动'})[R.motion]}：指针${R.deflectName}`,11.5,'#0e749e');
    /* 与手摇发电机同源的两块右侧表现：电流方向随时间曲线＋四格因果链。 */
    s+=em121TraceParts(O)+em121ChainParts(O);
    s+=em97T(G.cx,482,'抓住铜色导线 ab 左右拖一拖（也可用下面的滑杆）',11,P.teal,'middle','700');
    return s+`</g>`;
  },'观察与记录',['场景：'+(sc==='magnet'?'02 导线不动、磁体运动':'01 导体切割磁感线'),
    '电路：'+(R.closed?'闭合':'断开'),
    '磁场：'+(R.pole==='Nup'?'N 极在上':'S 极在上'),
    '导体运动：'+({still:'静止',updown:'顺着磁感线',leftright:'左右切割',left:'向左切割',right:'向右切割',diagonal:'斜着切割',magnet:'磁体动'})[R.motion],
    '指针：'+R.deflectName,'有感应电流：'+(R.hasCurrent?'有':'无'),
    '教材记录表：四列一起看']);
}
/* ⑪ 研究手摇发电机：按用户给的作品把「表现」搬过来（第一百一十四节）。
 * 〔外部作品源码·用户提供的《手摇切割磁感应线发电实验.html》，中〕labGeometry()／coilPoints()／
 *   drawMagnet()／drawCoil()／drawShaftAndCrank()：淡粉 N 与淡蓝 S 两块磁极板、五条由左向右的
 *   水平磁场线、随转角透视变化的铜色立体线圈、A/B 两条亮铜有效边、转轴与集流环、虚线摇柄轨迹、
 *   橙色「摇」柄，以及纸白底＋墨绿字＋青绿方向的配色层级。
 * 〔教材配套课件/教学设计·人教版 20.1，中偏强〕磁感线是假想的、用虚线画、每条画一箭头表示方向；
 *   参考作品用实线带箭头，这里按教材配套规矩与 ken哥 要求统一虚线，并明写「磁感线（虚线，假想）」。
 * 〔拓展，不要求初中掌握〕参考页的「B：由左向右」「中性面」「磁通量」「i = 0」「有效边速度 ⊥ B」
 *   一律不搬；方向改写成「由左向右（示意）」，电流换向仍只用教材定性说法。
 * 〔本项目工程判断·弱〕像素按本课件 930×560 画布重排，几何由 EM113_RIG 配置表给、
 *   A/B 四点由内核 em113CoilPoints() 算，画法只读 F.em113，不另算物理。 */
function em97HandGeneratorRigPaint(c,view){
  const F=em97Frame('handGenerator',c,view),R=F.rig,A=F.em113||{};
  const G=M.EM113_CRANK||{},Q=A.rig||M.EM113_RIG||{},P=Q.palette;
  const C=A.coil||M.em113CoilPoints(F.coilAngle,Q);
  const ang=F.coilAngle*Math.PI/180;
  const hx=em97P(G.cx+G.r*Math.cos(ang)),hy=em97P(G.cy-G.r*Math.sin(ang));
  const swapped=A.pole==='Sup',left=swapped?'S':'N',right=swapped?'N':'S';
  const lFill=swapped?P.sFill:P.nFill,rFill=swapped?P.nFill:P.sFill;
  const lInk=swapped?P.blue:P.red,rInk=swapped?P.red:P.blue;
  return em97Shell('handGenerator',F,f=>{
    let s=`<g data-em97-scene="handGenerator" data-em97-load="${R.load}" data-em97-speed="${R.speed}"`
      +` data-em97-coil-angle="${em97P(F.coilAngle)}" data-em113-crank="${em97P(A.crank||0)}"`
      +` data-em113-closed="${A.closed===false?0:1}" data-em113-dir="${A.dir||0}"`
      +` data-em114-rig="1" data-em114-pole="${A.pole||'Nup'}">`;
    /* 纸白实验台：装置区与右栏的观察卡／曲线／因果链分开，不再是一堆灰字压在深灰磁体上。 */
    s+=`<rect x="20" y="96" width="606" height="390" rx="12" fill="${P.paper}" stroke="#e6e9df" data-em114-paper="1"/>`;
    s+=em97T(Q.cx,116,'线圈在磁场中转动',15,P.ink,'middle','700');
    s+=em97T(Q.cx,136,`磁感线（虚线，假想）：${swapped?'由右向左':'由左向右'}`,11,P.muted,'middle');
    /* 两块磁极板：淡粉 N／淡蓝 S，大号磁极字＋「磁极」小字，对调磁极时颜色与字一起换。 */
    const pole=(r,label,ink,fill)=>`<g data-em114-pole-plate="${label}">`
      +`<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" rx="9" fill="${fill}" stroke="${ink}" stroke-width="1.5"/>`
      +em97T(r.x+r.w/2,r.y+r.h/2-4,label,30,ink,'middle','800')
      +em97T(r.x+r.w/2,r.y+r.h/2+30,'磁极',11,P.muted,'middle')+`</g>`;
    s+=pole(Q.magnets.left,left,lInk,lFill)+pole(Q.magnets.right,right,rInk,rFill);
    /* 五条水平磁感线：教材配套规矩用虚线，每条一个方向箭头；方向随磁极对调翻转。 */
    s+=`<g data-em111-field="1" data-em111-pole="${A.pole||'Nup'}" data-em114-field="1">`;
    for(let k=-2;k<=2;k++){
      const y=Q.cy+k*Q.field.gap,x1=Q.field.x1,x2=Q.field.x2;
      s+=`<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="${P.field}" stroke-width="1.6"`
        +` stroke-dasharray="6 4" data-em111-field-line="1" data-em111-dir="${swapped?'S2N':'N2S'}"/>`;
      const ax=swapped?x1+10:x2-10,d=swapped?-1:1;
      s+=`<polygon points="${ax},${y-5} ${ax},${y+5} ${ax+8*d},${y}" fill="${P.field}" opacity="0.9"/>`;
    }
    s+=`</g>`;
    /* 立体铜色线圈：四个角全由内核同一帧的转角算好，粗铜描边＋A/B 两条亮铜有效边。 */
    const a=C.A,b=C.B;
    s+=`<g data-em114-coil="1" data-em114-coil-angle="${em97P(F.coilAngle)}">`
      +`<path d="M${a.x} ${a.top} L${b.x} ${b.top} L${b.x} ${b.bottom} L${a.x} ${a.bottom} Z"`
      +` fill="none" stroke="${P.copper}" stroke-width="6" stroke-linejoin="round"/>`
      +`<path d="M${a.x} ${a.top} L${a.x} ${a.bottom} M${b.x} ${b.top} L${b.x} ${b.bottom}"`
      +` fill="none" stroke="${P.copperLight}" stroke-width="3" data-em114-sides="1"/>`+`</g>`;
    s+=em97T(a.x+(a.x>Q.cx?12:-12),a.top-12,'A',12,P.ink,'middle','800');
    s+=em97T(b.x+(b.x>Q.cx?12:-12),b.bottom+14,'B',12,P.ink,'middle','800');
    /* 〔教材配套教学设计·中偏强〕两条有效边切割方向不同，电流方向每半圈反一次；只标方向不给数值。 */
    if(A.dir){
      const col=A.dir>0?P.red:P.blue;
      s+=em97Arrow(a.x,a.y+(A.dir>0?30:-30),a.x,a.y+(A.dir>0?-30:30),col)
        +em97Arrow(b.x,b.y+(A.dir>0?-30:30),b.x,b.y+(A.dir>0?30:-30),col);
    }
    /* 审核修正：线圈转到最大展开时 B 标注会落到 x≈224，标签左移别和它挤在一行。 */
    s+=em97T(150,352,'线圈有效边 A / B',11,P.muted,'middle','600');
    /* 转轴与集流环：教材装置的「转子经电刷接负载」这一层不能省。 */
    s+=`<g data-em113-shaft="1"><line x1="${Q.cx}" y1="${Q.shaft.top}" x2="${Q.cx}" y2="${Q.shaft.bottom}"`
      +` stroke="${P.shaft}" stroke-width="5"/></g>`;
    s+=`<g data-em113-rings="1">`
      +Q.ringY.map(y=>`<ellipse cx="${Q.cx}" cy="${y}" rx="15" ry="5" fill="none" stroke="#a66f42" stroke-width="4"/>`).join('')
      +`</g>`;
    s+=em97T(Q.cx+22,Q.ringY[0]+4,'转轴与集流环',11,P.muted);
    /* 导线、开关与三种负载：都画在磁极板下方的空白里，不再挤在磁体右臂上。 */
    s+=`<path d="M${Q.cx} ${Q.ringY[1]} H${Q.sw} V410 H508" fill="none" stroke="#94a3b8" stroke-width="2" data-em114-wire="1"/>`;
    const sw=A.closed!==false;
    /* 第一百二十三节：教材装置的开关闭环就在画面里，用公共开关元件命中锚点包一层，
     * 点它直接改 state.p.closed，由 _123_ops_block.js 统一接管；不新增器材、不改画法。 */
    s+=`<g data-em97-switch-hit="1" data-em123-switch="1" style="cursor:pointer">`
      +`<rect x="${Q.sw-14}" y="380" width="74" height="64"`
      +` fill="transparent" data-em97-switch-pad="1"/>`
      +`<line x1="${Q.sw}" y1="400" x2="${Q.sw}" y2="${sw?400:390}" stroke="${sw?P.teal:P.red}" stroke-width="3"/>`
      +em97T(Q.sw,432,sw?'开关闭合':'开关断开',10,sw?P.teal:P.red,'middle','600')
      +`</g>`;
    if(R.load==='lamp')s+=em97Lamp(Q.load.x,Q.load.y,sw?F.lampRatio:0);
    if(R.load==='meter')s+=em97Meter(Q.load.x,Q.load.y,sw?F.current*22:0,'灵敏电流计');
    if(R.load==='leds'){
      s+=`<g data-em97-leds="1">`
        +`<circle cx="510" cy="395" r="13" fill="${sw&&F.current>0.05?'#f87171':'#f8fafc'}" stroke="#991b1b" stroke-width="2"/>`
        +`<circle cx="570" cy="395" r="13" fill="${sw&&F.current<-0.05?'#34d399':'#f8fafc'}" stroke="#065f46" stroke-width="2"/>`
        +em97T(540,435,'两个反向并联的二极管',10,P.muted,'middle')+`</g>`;
    }
    /* 摇柄：虚线轨迹圆、中心轴、可拖橙色「摇」柄；相位与线圈转角同源。 */
    s+=`<g data-em113-crank-group="1" data-em113-crank-angle="${em97P(A.crank||0)}">`
      +`<circle cx="${G.cx}" cy="${G.cy}" r="${G.r}" fill="none" stroke="${P.track}" stroke-width="1.6" stroke-dasharray="5 6"/>`
      +`<line x1="${G.cx}" y1="${G.cy}" x2="${hx}" y2="${hy}" stroke="#516b65" stroke-width="7" stroke-linecap="round"/>`
      +`<circle cx="${G.cx}" cy="${G.cy}" r="10" fill="#37564f"/>`
      +`<circle cx="${hx}" cy="${hy}" r="15" fill="${P.peach}" stroke="#9a633e" stroke-width="2" data-em113-handle="1"/>`
      +em97T(hx,hy+4,'摇',12,'#6d4228','middle','800')
      +`<circle cx="${hx}" cy="${hy}" r="${G.hitR}" fill="transparent" data-em113-hit="1" style="cursor:grab"/></g>`;
    s+=em97T(G.cx,482,'抓住橙色摇柄转一转（也可按 ← →）',11,P.teal,'middle','700');
    /* 〔外部作品源码·中〕电流随时间曲线：只画正负方向，不给 A／s／刻度数值。 */
    const T=G.trace,zero=Number(A.traceZero||380),tx=Number(A.traceX||660),tw=Number(A.traceW||246);
    s+=`<g data-em113-trace="1" data-em113-trace-n="${A.traceN||0}">`
      +`<rect x="${T.x}" y="${T.y}" width="${T.w}" height="${T.h}" rx="8" fill="${P.paper}" stroke="#cbd5e1"/>`
      +em97T(T.x+12,T.y+20,'电流方向随时间变化（示意，不是实测数据）',10,P.ink,'','700')
      +`<line x1="${tx}" y1="${zero}" x2="${tx+tw}" y2="${zero}" stroke="#94a3b8" stroke-width="1.2"/>`
      +em97T(T.x+6,T.y+50,'正',9,P.red)+em97T(T.x+6,T.y+96,'反',9,P.blue)
      +(A.tracePoints?`<polyline points="${A.tracePoints}" fill="none" stroke="${P.teal}" stroke-width="2" data-em113-trace-line="1"/>`:'')
      +`</g>`;
    /* 五段因果链：手摇输入机械能 → 切割 → 产生感应电流 → 灯泡发光/指针摆动。 */
    const ch=A.chain||{},on=G.chain.map((_,i)=>[ch.motion,ch.cut,ch.emf,ch.current,ch.output][i]);
    s+=`<g data-em113-chain="1" data-em113-chain-on="${on.filter(Boolean).length}">`;
    G.chain.forEach((t,i)=>{
      const x=648+i*56;
      s+=`<rect x="${x}" y="442" width="52" height="22" rx="5" fill="${on[i]?'#cfe7da':'#f1f5f9'}" stroke="${on[i]?P.teal:'#cbd5e1'}"/>`
        +em97T(x+26,457,t,9,on[i]?'#16584f':'#94a3b8','middle','600');});
    s+=`</g>`;
    return s+`</g>`;
  },'观察与记录',['转速：'+(R.speed==='fast'?'快':'慢'),'负载：'+R.loadName,
    '现象：'+(R.load==='lamp'?'小灯泡发光':R.load==='meter'?'指针左右摆动':'两个二极管交替发光'),
    '此刻电流（示意）：'+F.current,'能量：机械能 → 电能','每种负载都记一组']);
}
/* 十一行一行注册：新增装置只补一行，画法与命中区一起登记。 */
registerElement('emFieldDirectionRig',{name:'条形磁体与小磁针（研究磁场的方向）',solveKind:'fieldDirection',
  desc:M.EM_TEXTBOOK.fieldDirection.slice(0,64),icon:'<rect x="-30" y="-9" width="60" height="18" fill="#ef4444"/><rect x="0" y="-9" width="30" height="18" fill="#3b82f6"/>',
  hitFirst:true,absoluteLayout:true,hit:{w:930,h:560,dx:10,dy:20},paint:em97FieldDirectionRigPaint});
registerElement('emPoleInteractionRig',{name:'两块条形磁体（磁极间相互作用）',solveKind:'poleInteraction',
  desc:M.EM_TEXTBOOK.poleInteraction.slice(0,64),icon:'<rect x="-30" y="-9" width="28" height="18" fill="#ef4444"/><rect x="2" y="-9" width="28" height="18" fill="#3b82f6"/>',
  hitFirst:true,absoluteLayout:true,hit:{w:930,h:560,dx:10,dy:20},paint:em97PoleInteractionRigPaint});
registerElement('emOerstedRig',{name:'奥斯特实验装置（直导线／小磁针／电源）',solveKind:'oersted',
  desc:M.EM_TEXTBOOK.oersted.slice(0,64),icon:'<line x1="-30" y1="-12" x2="30" y2="-12" stroke="#b45309" stroke-width="4"/><line x1="-14" y1="10" x2="14" y2="10" stroke="#dc2626" stroke-width="4"/>',
  hitFirst:true,absoluteLayout:true,hit:{w:930,h:560,dx:10,dy:20},paint:em97OerstedRigPaint});
registerElement('emSolenoidFieldRig',{name:'通电螺线管与小磁针',solveKind:'solenoidField',
  desc:M.EM_TEXTBOOK.solenoidField.slice(0,64),icon:'<ellipse cx="-14" cy="0" rx="7" ry="18" fill="none" stroke="#b45309" stroke-width="3"/><ellipse cx="0" cy="0" rx="7" ry="18" fill="none" stroke="#b45309" stroke-width="3"/><ellipse cx="14" cy="0" rx="7" ry="18" fill="none" stroke="#b45309" stroke-width="3"/>',
  hitFirst:true,absoluteLayout:true,hit:{w:930,h:560,dx:10,dy:20},paint:em97SolenoidFieldRigPaint});
registerElement('emSolenoidDistributionRig',{name:'玻璃板铁屑与螺线管（探究外部磁场分布）',solveKind:'solenoidDistribution',
  desc:M.EM_TEXTBOOK.solenoidDistribution.slice(0,64),icon:'<rect x="-30" y="-20" width="60" height="40" fill="none" stroke="#94a3b8" stroke-dasharray="4 3"/><line x1="-20" y1="0" x2="20" y2="0" stroke="#64748b" stroke-width="3"/>',
  hitFirst:true,absoluteLayout:true,hit:{w:930,h:560,dx:10,dy:20},paint:em97SolenoidDistributionRigPaint});
registerElement('emElectromagnetRig',{name:'电磁铁与铁钉（转换法、控制变量法）',solveKind:'electromagnet',
  desc:M.EM_TEXTBOOK.electromagnet.slice(0,64),icon:'<rect x="-26" y="-12" width="52" height="24" fill="none" stroke="#b45309" stroke-width="3"/><rect x="-8" y="-8" width="16" height="16" fill="#94a3b8"/>',
  hitFirst:true,absoluteLayout:true,hit:{w:930,h:560,dx:10,dy:20},paint:em97ElectromagnetRigPaint});
registerElement('emWireForceRig',{name:'蹄形磁体、导轨与导线 ab',solveKind:'wireForce',
  desc:M.EM_TEXTBOOK.wireForce.slice(0,64),icon:'<path d="M-26 -18 H26 M-26 18 H26" stroke="#475569" stroke-width="4"/><line x1="0" y1="-18" x2="0" y2="18" stroke="#b45309" stroke-width="4"/>',
  hitFirst:true,absoluteLayout:true,hit:{w:930,h:560,dx:10,dy:20},paint:em97WireForceRigPaint});
registerElement('emCoilTwistRig',{name:'磁场中的通电线框（图 20.4-2／20.4-5）',solveKind:'coilTwist',
  desc:M.EM_TEXTBOOK.coilTwist.slice(0,64),icon:'<rect x="-20" y="-22" width="40" height="44" fill="none" stroke="#b45309" stroke-width="4"/>',
  hitFirst:true,absoluteLayout:true,hit:{w:930,h:560,dx:10,dy:20},paint:em97CoilTwistRigPaint});
registerElement('emMotorContinuousRig',{name:'小小电动机与换向器（图 20.4-3／20.4-6）',solveKind:'motorContinuous',
  desc:M.EM_TEXTBOOK.motorContinuous.slice(0,64),icon:'<rect x="-20" y="-22" width="40" height="40" fill="none" stroke="#b45309" stroke-width="4"/><circle cx="0" cy="26" r="7" fill="#f59e0b"/>',
  hitFirst:true,absoluteLayout:true,hit:{w:930,h:560,dx:10,dy:20},paint:em97MotorContinuousRigPaint});
registerElement('emInductionRig',{name:'蹄形磁体、导体 AB 与灵敏电流计',solveKind:'inductionCondition',
  desc:M.EM_TEXTBOOK.inductionCondition.slice(0,64),icon:'<path d="M-24 -16 H24 M-24 16 H24" stroke="#475569" stroke-width="4"/><rect x="-14" y="22" width="28" height="18" fill="none" stroke="#475569"/>',
  hitFirst:true,absoluteLayout:true,hit:{w:930,h:560,dx:10,dy:20},paint:em97InductionRigPaint});
registerElement('emHandGeneratorRig',{name:'手摇发电机模型（磁体／线圈／铜环／电刷）',solveKind:'handGenerator',
  desc:M.EM_TEXTBOOK.handGenerator.slice(0,64),icon:'<rect x="-20" y="-20" width="40" height="40" fill="none" stroke="#b45309" stroke-width="4"/><circle cx="26" cy="0" r="8" fill="#cbd5e1" stroke="#334155"/>',
  hitFirst:true,absoluteLayout:true,hit:{w:930,h:560,dx:10,dy:20},paint:em97HandGeneratorRigPaint});
/* ---- 第九十九节：八下第十章三条教材实验的装置画法 ----
 * 画法只读内核 b99Frame() 给出的同一份帧，不另算物理、不读全局 state。
 * 每套装置带 data-b99-* 判据锚点；器材按课本（弹簧测力计、铝块、烧杯／溢水杯、小桶）画。 */
function b99Frame(kind,c,view){
  return (view&&view.frame)||M.b99Frame(kind,(c&&c.p)||{},null);
}
function b99T(x,y,s,size,col,anchor,weight){return e85t(x,y,s,size,col,anchor,weight)}
function b99Shell(kind,F,body,cardTitle,cardLines){
  const R=F.rig,V=F.geom,steps=M.b99Steps(kind),cur=R.step||'';
  let s=`<g data-b99-rig="1" data-b99-kind="${kind}" data-b99-step="${cur}"`
    +` data-b99-phase="${F.phase}" data-b99-can-run="${R.canRun?1:0}"`
    +` data-b99-fshow="${R.Fshow}" data-b99-fb="${R.Fb}" data-b99-dip="${F.anim.dip}">`;
  s+=b99T(24,32,'人教版 2024 八下 第十章 · '+({weighBuoyancy:'10.1 演示 称重法测浮力',
    buoyancyFactors:'10.1 实验 探究浮力大小与哪些因素有关',
    archimedes:'10.2 实验 探究浮力与排开液体重力的关系'})[kind],16,'#1e293b','','700');
  s+=b99T(24,54,'按教材步骤一步一步做：先猜 → 记这一组 → 自己写结论；装置按课本器材画',11,'#64748b');
  if(steps.length)s+=e85steps(steps.slice(0,5),cur,66);
  s+=body(F);
  s+=e85card(V.panelX,V.panelY,V.panelW,Math.min(330,64+(cardLines||[]).length*18),
    cardTitle||'这一组要看什么',(cardLines||[]).map(x=>String(x).slice(0,28)),'blue');
  s+=e85status(F)+e85notice(M.B99_DEMO);
  return s+'</g>';
}
/* 弹簧测力计：外壳、0–10 N 刻度、指针、挂钩；示数由内核 Fshow 给，画法不算物理 */
function b99Meter(x,y,show,label){
  let s=`<g data-b99-meter="1" data-b99-reading="${show}">`;
  s+=`<rect x="${x-17}" y="${y}" width="34" height="150" rx="6" fill="#f8fafc" stroke="#475569" stroke-width="2"/>`;
  for(let i=0;i<=10;i++){const yy=y+10+i*13;
    s+=`<line x1="${x-15}" y1="${yy}" x2="${x+(i%5===0?15:7)}" y2="${yy}" stroke="#94a3b8" stroke-width="${i%5===0?1.4:0.8}"/>`;
    if(i%5===0)s+=b99T(x-22,yy+4,String(i),8,'#64748b');}
  const py=y+10+show*13;
  s+=`<line x1="${x-12}" y1="${py}" x2="${x+12}" y2="${py}" stroke="#dc2626" stroke-width="2.4"/>`;
  s+=`<circle cx="${x}" cy="${py}" r="3.4" fill="#dc2626"/>`;
  s+=`<line x1="${x}" y1="${y+150}" x2="${x}" y2="${y+164}" stroke="#475569" stroke-width="2"/>`;
  s+=`<path d="M${x-7} ${y+164} q7 12 14 0" fill="none" stroke="#475569" stroke-width="2"/>`;
  if(label)s+=b99T(x,y-8,label,10,'#475569','middle');
  return s+'</g>';
}
function b99Cup(x,y,w,h,liquid,level,fill,spoutLevel){
  let s=`<g data-b99-cup="1">`;
  s+=`<path d="M${x} ${y} V${y+h} Q${x} ${y+h+10} ${x+10} ${y+h+10} H${x+w-10}`
    +` Q${x+w} ${y+h+10} ${x+w} ${y+h} V${y}" fill="#ffffff" stroke="#475569" stroke-width="2"/>`;
  const wy=y+h-(h-8)*level;
  s+=`<rect x="${x+3}" y="${wy}" width="${w-6}" height="${y+h+4-wy}" rx="3" fill="#bfdbfe" opacity="0.75"/>`;
  s+=`<line x1="${x+3}" y1="${wy}" x2="${x+w-3}" y2="${wy}" stroke="#2563eb" stroke-width="1.6"/>`;
  /* 溢水口：教材要求水面与溢水口相平，没装满时水面明显低一截 */
  if(fill) {
    /* 溢水口是杯子固定结构，位置按「装满时的水面」给；没装满时水面低于它，
       才看得见教材说的「水面与溢水口相平」这一条要求。 */
    const sy=y+h-(h-8)*(spoutLevel===undefined?level:spoutLevel);
    s+=`<line x1="${x+w}" y1="${sy}" x2="${x+w+26}" y2="${sy}" stroke="#475569" stroke-width="3"/>`;
    s+=`<path d="M${x+w+26} ${sy} l10 10" stroke="#475569" stroke-width="2"/>`;
  }
  s+=b99T(x+w/2,y+h-14,liquid,10,'#475569','middle');
  return s+'</g>';
}
function b99Bucket(x,y,w,h,fillAmt,label){
  let s=`<g data-b99-bucket="1" data-b99-bucket-fill="${fillAmt}">`;
  s+=`<path d="M${x} ${y} L${x+7} ${y+h} H${x+w-7} L${x+w} ${y}" fill="#ffffff" stroke="#475569" stroke-width="2"/>`;
  if(fillAmt>0)s+=`<path d="M${x+5} ${y+h-6-fillAmt*26} H${x+w-5} V${y+h-4} H${x+5} Z" fill="#bfdbfe" opacity="0.8"/>`;
  s+=`<path d="M${x} ${y} q${w/2} -16 ${w} 0" fill="none" stroke="#475569" stroke-width="1.6"/>`;
  if(label)s+=b99T(x+w/2,y+h+18,label,10,'#475569','middle');
  return s+'</g>';
}
function b99Block(x,y,w,h,part,label){
  let s=`<g data-b99-block="1" data-b99-part="${part}">`;
  s+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="#cbd5e1" stroke="#334155" stroke-width="2"/>`;
  s+=`<rect x="${x}" y="${y}" width="${w}" height="${h*part}" fill="#93c5fd" opacity="0.7"/>`;
  s+=b99T(x+w/2,y+h/2,label,10,'#1e293b','middle');
  return s+'</g>';
}
function b99Arrow(x,y,dx,dy,label,col){
  const ex=x+dx,ey=y+dy,ang=Math.atan2(dy,dx);
  const a1=ang+2.7,a2=ang-2.7;
  return `<g data-b99-force="1"><line x1="${x}" y1="${y}" x2="${ex}" y2="${ey}" stroke="${col}" stroke-width="2.4"/>`
    +`<path d="M${ex} ${ey} L${ex+9*Math.cos(a1)} ${ey+9*Math.sin(a1)}`
    +` M${ex} ${ey} L${ex+9*Math.cos(a2)} ${ey+9*Math.sin(a2)}" stroke="${col}" stroke-width="2.4"/>`
    +b99T(ex+(dx>=0?12:-12),ey+(dy>=0?16:-8),label,10,col,dx>=0?'start':'end')+'</g>';
}
/* 三力示意：G 向下、F拉 向上、F浮 向上；箭头长度只按内核 R 的量给，画法不另算 */
function b99Forces(x,y,R){
  let s=`<g data-b99-forces="1">`;
  s+=b99Arrow(x,y,0,Math.max(14,R.G*11),'G = '+R.G+' N','#dc2626');
  s+=b99Arrow(x-14,y,-34,-Math.max(14,R.Fshow*11),'F拉','#475569');
  if(R.Fb>0)s+=b99Arrow(x+14,y,34,-Math.max(14,R.Fb*11),'F浮','#2563eb');
  return s+'</g>';
}
function b99WeighRigPaint(c,view){
  const F=b99Frame('weighBuoyancy',c,view),R=F.rig,q=F.params;
  return b99Shell('weighBuoyancy',F,f=>{
    let s='';
    const dip=f.anim.dip,mx=290,my=140,bx=mx-24,wy=270+180-172*0.72,
      by=225+(wy-225)*dip;
    s+=b99Meter(mx,my,R.Fshow,'弹簧测力计 / N');
    /* 挂钩线要画在杯身之后，否则被杯子的白底盖掉，看不出物块挂在测力计上。 */
    s+=b99Cup(210,270,160,180,q.liq.name,0.72,false);
    s+=`<line x1="${mx}" y1="${my+164}" x2="${bx+24}" y2="${by}" stroke="#475569" stroke-width="1.8"/>`;
    s+=b99Block(bx,by,48,52,Math.max(0,Math.min(1,(by+52-wy)/52)),R.obj);
    if(R.immersed)s+=b99Forces(bx+254,by+26,R);
    return s;
  },'观察与记录',['步骤：'+({air:'甲 空气中',sub:'乙 浸没',deep:'丙 更深',judge:'丁 写结论'}[q.step]),
    '物体：'+R.obj,'液体：'+R.liquid,'重力 G：'+R.G+' N','测力计 F拉：'+R.Fshow+' N',
    'F浮 = G − F拉：'+R.Fweigh+' N','浸没后再改深度，示数变不变？',
    '甲乙丙：先读 G，再读 F拉，最后只改深度']);
}
function b99FactorsRigPaint(c,view){
  const F=b99Frame('buoyancyFactors',c,view),R=F.rig,q=F.params;
  return b99Shell('buoyancyFactors',F,f=>{
    let s='';
    const part=q.vPart==='small'?1/3:q.vPart==='half'?2/3:1;
    const dip=f.anim.dip,mx=290,my=140,bx=mx-24,wy=270+180-172*0.72,
      by=wy-52+52*part*dip;
    s+=b99Meter(mx,my,R.Fshow,'弹簧测力计 / N');
    s+=b99Cup(210,270,160,180,q.liq.name,0.72,false);
    s+=`<line x1="${mx}" y1="${my+164}" x2="${bx+24}" y2="${by}" stroke="#475569" stroke-width="1.8"/>`;
    s+=b99Block(bx,by,48,52,part*dip,R.obj);
    s+=b99Forces(bx+254,by+26,R);
    return s;
  },'观察与记录',['液体：'+R.liquid,'物体：'+R.obj,
    '浸入体积：'+(q.vPart==='small'?'1/3':q.vPart==='half'?'2/3':'全部'),
    '浸没深度：'+R.depthName,'重力 G：'+R.G+' N','测力计 F：'+R.Fshow+' N',
    'F浮 = G − F：'+R.Fweigh+' N','这一组只改了哪一个条件？',
    '控制变量：一次只改一个条件']);
}
function b99ArchimedesRigPaint(c,view){
  const F=b99Frame('archimedes',c,view),R=F.rig,q=F.params;
  return b99Shell('archimedes',F,f=>{
    let s='';
    const weighing=q.step==='bucket'||q.step==='weigh';
    const level=q.fill==='low'?0.58:0.78,wy=262+180-172*level,spoutY=262+180-172*0.78;
    const dip=f.anim.dip,ov=f.anim.overflow,my=132,
      mx=weighing?510:290,bx=mx-24,by=240+(wy-240)*dip;
    const reading=q.step==='bucket'?R.bucket:q.step==='weigh'?R.total:R.Fshow;
    s+=b99Meter(mx,my,reading,q.step==='bucket'?'测空桶 / N':q.step==='weigh'?'称桶和水 / N':'弹簧测力计 / N');
    s+=b99Cup(210,262,160,180,q.liq.name,level,true,0.78);
    if(weighing){
      /* 教材图 10.2-2 甲／丁是「用弹簧测力计称小桶」：挂钩真的连着小桶，
         空桶与装水桶按步骤给，不再把小桶孤零零摆在杯子右边。 */
      const bkx=mx-37,bky=my+188;
      s+=`<line x1="${mx}" y1="${my+164}" x2="${mx}" y2="${bky}" stroke="#475569" stroke-width="1.8"/>`;
      s+=b99Bucket(bkx,bky,74,58,q.step==='weigh'?ov:0,'小桶');
    }else{
      s+=`<line x1="${mx}" y1="${my+164}" x2="${bx+24}" y2="${by}" stroke="#475569" stroke-width="1.8"/>`;
      s+=b99Block(bx,by,48,52,Math.max(0,Math.min(1,(by+52-wy)/52)),R.obj);
      s+=b99Bucket(400,382,74,58,q.fill==='low'?ov*0.6:ov,'小桶');
      /* 只有丙「浸没并用小桶接水」这一步才画溢出的水；丁已经改成称桶了 */
      if(ov>0){
        for(let i=0;i<4;i++)s+=`<circle cx="${372+i*5}" cy="${spoutY+10+ov*40+i*7}" r="3" fill="#3b82f6" opacity="${0.35+ov*0.5}"/>`;
      }
      if(R.immersed)s+=b99Forces(bx+254,by+26,R);
    }
    return s;
  },'观察与记录（教材表格）',['G桶：'+R.bucket+' N','G物：'+R.G+' N','浸水示数 F1：'+R.Fshow+' N',
    'G总：'+R.total+' N','G排 = G总 − G桶：'+R.GdispMeasured+' N','F浮 = G物 − F1：'+R.Fweigh+' N',
    '溢水杯：'+(q.fill==='low'?'没装满（误差组）':'水面与溢水口相平'),'比一比 F浮 与 G排',
    '甲乙丙丁：空桶→物重→接水→称桶',
    q.fill==='low'?'没装满：G排 偏小（误差对照）':'水面与溢水口相平，物体要浸没']);
}
registerElement('b99WeighRig',{name:'弹簧测力计、铝块与烧杯（图 10.1-3 甲乙丙）',solveKind:'weighBuoyancy',
  desc:M.B99_TEXTBOOK.weighBuoyancy.slice(0,64),icon:'<rect x="-12" y="-20" width="24" height="40" fill="none" stroke="#475569" stroke-width="3"/><line x1="0" y1="-20" x2="0" y2="-30" stroke="#475569" stroke-width="3"/>',
  hitFirst:true,absoluteLayout:true,hit:{w:930,h:560,dx:10,dy:20},paint:b99WeighRigPaint});
registerElement('b99FactorsRig',{name:'弹簧测力计、铝块铁块铜块与三种液体（图 10.1-5）',solveKind:'buoyancyFactors',
  desc:M.B99_TEXTBOOK.buoyancyFactors.slice(0,64),icon:'<rect x="-22" y="-18" width="44" height="36" fill="none" stroke="#475569" stroke-width="3"/><rect x="-8" y="-6" width="16" height="16" fill="#93c5fd"/>',
  hitFirst:true,absoluteLayout:true,hit:{w:930,h:560,dx:10,dy:20},paint:b99FactorsRigPaint});
registerElement('b99ArchimedesRig',{name:'溢水杯、小桶、弹簧测力计与物块（图 10.2-2 甲丁）',solveKind:'archimedes',
  desc:M.B99_TEXTBOOK.archimedes.slice(0,64),icon:'<path d="M-22 -14 V18 H22 V-14" fill="none" stroke="#475569" stroke-width="3"/><path d="M-8 22 H8 L5 34 H-5 Z" fill="none" stroke="#475569" stroke-width="2"/>',
  hitFirst:true,absoluteLayout:true,hit:{w:930,h:560,dx:10,dy:20},paint:b99ArchimedesRigPaint});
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
/* F127_ELEMENTS_BEGIN */
/* 第一百二十七节：15 条课本演示的器材画法。只读 f127Frame，不在这里算物理。 */
const F127_VIEW_TEXTBOOK=(global.MechanicsEngine&&global.MechanicsEngine.F127_TEXTBOOK)||{};
const F127_VIEW_STEPS=(global.MechanicsEngine&&global.MechanicsEngine.F127_STEPS)||{};
const F127_VIEW_DEMO=(global.MechanicsEngine&&global.MechanicsEngine.F127_DEMO)||'';
const F127_VIEW_PUMP_MAX=(global.MechanicsEngine&&global.MechanicsEngine.F127_PUMP_MAX)||9;
const f127ViewFrame=(k,p,u)=>global.MechanicsEngine.f127Frame(k,p,u);
/* 元件层自己转义，不能依赖浏览器宿主恰好提供的全局 esc：纯 Node 也要能逐件画法验收。 */
const f127Esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
function f127T(x,y,s,size=12,color='#475569',anchor='start',weight='400'){
  return `<text x="${x}" y="${y}" font-size="${size}" text-anchor="${anchor}" fill="${color}" font-weight="${weight}">${f127Esc(s)}</text>`;
}
function f127Hit(id,x,y,w,h,body){return `<g data-f127-hit="${id}" style="cursor:pointer" role="button" tabindex="0"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="transparent"/>${body}</g>`}
function f127Drag(id,x,y,w,h,body,value){
  const C=id==='pull'?{label:'右拉环拉力',min:0,max:4000}:id==='depth'?{label:'小试管插入深度',min:10,max:70}
    :id==='angle'?{label:'机翼迎角',min:0,max:12}:{label:'两船初始中心距',min:140,max:360};
  return `<g data-f127-drag="${id}" data-f127-value="${Number(value)||0}" style="cursor:grab" role="slider" tabindex="0" aria-label="${C.label}" aria-valuemin="${C.min}" aria-valuemax="${C.max}" aria-valuenow="${Number(value)||0}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="transparent"/>${body}</g>`;
}
function f127Arrow(x1,y1,x2,y2,color='#2563eb',w=2.5){
  const a=Math.atan2(y2-y1,x2-x1),s=8,pts=[[x2,y2],[x2-s*Math.cos(a-.55),y2-s*Math.sin(a-.55)],[x2-s*Math.cos(a+.55),y2-s*Math.sin(a+.55)]];
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${w}" marker-end="none"/><polygon points="${pts.map(p=>p.join(',')).join(' ')}" fill="${color}"/>`;
}
function f127Shell(F,body,lines){
  const R=F.rig,k=F.kind;
  let s=`<g data-f127-rig="${k}" data-f127-step="${f127Esc(F.params.step)}"><rect width="960" height="600" fill="#fbfdff"/>`
    +f127T(24,26,F127_VIEW_TEXTBOOK[k].split('：')[0],17,'#17233d','start','700')
    +f127T(24,46,'点画面里的器材完成操作；现象、读数和记录都取自同一份状态',11,'#64748b');
  const steps=F127_VIEW_STEPS[k]||[],sw=Math.min(154,630/Math.max(1,steps.length));
  steps.forEach((sp,i)=>{const x=24+i*(sw+6),on=sp[0]===F.params.step;
    s+=`<g data-e85-step="${sp[0]}" data-e85-step-on="1" role="button" tabindex="0" style="cursor:pointer">`
      +`<rect x="${x}" y="56" width="${sw}" height="24" rx="7" fill="${on?'#dbeafe':'#fff'}" stroke="${on?'#2563eb':'#cbd5e1'}" stroke-width="${on?2:1}"/>`
      +f127T(x+sw/2,74,sp[1],10.5,on?'#1d4ed8':'#475569','middle',on?'700':'400')+'</g>'});
  s+=`<rect x="690" y="80" width="246" height="390" rx="12" fill="#fff" stroke="#dbe3f0"/>`
    +f127T(708,108,'本次观察',14,'#17233d','start','700');
  lines.slice(0,9).forEach((x,i)=>{s+=f127T(708,140+i*34,x,11.5,i===0?'#1d4ed8':'#475569','start',i===0?'700':'400')});
  s+=`<rect x="690" y="484" width="246" height="72" rx="10" fill="#fff8e8" stroke="#f3d69a"/>`
    +f127T(704,508,'模型边界',11,'#92400e','start','700')
    +f127T(704,530,'数值与动画为课堂示意',10.5,'#92400e')
    +f127T(704,549,'仿真不替代动手实验',10.5,'#92400e')
    +`<rect x="20" y="500" width="648" height="72" rx="10" fill="#eef4ff"/>`;
  const words=String(F.statusText||'').replace(F127_VIEW_DEMO,''),parts=[];let buf='';
  for(const ch of words){buf+=ch;if(buf.length>=37&&'；，。'.includes(ch)){parts.push(buf);buf=''}}
  if(buf)parts.push(buf);
  parts.slice(0,3).forEach((x,i)=>{s+=f127T(34,524+i*19,x,10.5,'#334155')});
  return s+body+'</g>';
}
function f127Table(y=452){return `<line x1="48" y1="${y}" x2="650" y2="${y}" stroke="#64748b" stroke-width="4"/><rect x="48" y="${y}" width="602" height="12" fill="#dbe3f0"/>`}
function f127Cup(x,y,w,h,water,color='#7dd3fc'){
  return `<path d="M${x} ${y} L${x+10} ${y+h} H${x+w-10} L${x+w} ${y}" fill="#fff" fill-opacity=".5" stroke="#64748b" stroke-width="2.2"/>`
    +`<path d="M${x+5} ${y+h*.34} L${x+10} ${y+h-4} H${x+w-10} L${x+w-5} ${y+h*.34} Z" fill="${color}" fill-opacity=".58"/>`
    +`<ellipse cx="${x+w/2}" cy="${y+h*.34}" rx="${(w-10)/2}" ry="5" fill="${color}" fill-opacity=".72"/>`;
}
function f127Bottle(x,y,w,h,dent=0){
  const mid=y+h*.56,d=dent*.42;
  return `<path d="M${x+w*.38} ${y} H${x+w*.62} V${y+28} Q${x+w*.72} ${y+48} ${x+w*.82} ${y+72}
    Q${x+w*.95} ${mid-30} ${x+w*.82-d} ${mid} Q${x+w*.95} ${mid+30} ${x+w*.82-d} ${y+h-20}
    Q${x+w*.78} ${y+h} ${x+w*.5} ${y+h} Q${x+w*.22} ${y+h} ${x+w*.18-d} ${y+h-20}
    Q${x+w*.05} ${mid+30} ${x+w*.18-d} ${mid} Q${x+w*.05} ${mid-30} ${x+w*.18} ${y+72}
    Q${x+w*.28} ${y+48} ${x+w*.38} ${y+28} Z" fill="#effaff" fill-opacity=".66" stroke="#53768d" stroke-width="2.4"/>`;
}
function f127InkCloud(cx,cy,r,seed,id){
  const pts=[],n=28,base=Math.max(2,r);
  for(let i=0;i<n;i++){const a=Math.PI*2*i/n,
    rr=base*(0.86+0.10*Math.sin(i*2.17+seed)+0.06*Math.cos(i*3.31+seed*0.7));
    pts.push([cx+Math.cos(a)*rr,cy+Math.sin(a)*rr*0.68]);}
  const d=pts.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)).join(' ')+' Z';
  return `<path d="${d}" data-f127-ink-cloud="${id}" data-f127-ink-radius="${Math.max(0,r)}" fill="#be2450" opacity=".34"/>`
    +`<ellipse cx="${cx}" cy="${cy}" rx="${Math.max(2,base*.46)}" ry="${Math.max(1.5,base*.25)}" fill="#9f1239" opacity=".34"/>`;
}
function f127Main(F){
  const k=F.kind,R=F.rig,q=F.params,A=F.anim||{},act=A.action||0;let s='';
  if(k==='plasticBagWater'){
    const melt=A.melt||0,b=70+melt*30;
    s+=f127T(330,104,'密封塑料袋 · 方形冰块 → 水',15,'#17233d','middle','700');
    s+=`<path d="M180 150 Q330 118 480 150 L${480+b*.25} 390 Q330 438 ${180-b*.25} 390 Z" fill="#f8fdff" fill-opacity=".72" stroke="#6b8ca5" stroke-width="3"/>`;
    if(melt<.98)s+=`<rect x="245" y="215" width="170" height="132" rx="8" fill="#dff5ff" stroke="#75a9c4" stroke-width="2" opacity="${1-melt}"/>`;
    if(melt>.02)s+=`<path d="M${205-b*.2} 300 Q330 282 ${455+b*.2} 300 L${470+b*.2} 386 Q330 420 ${190-b*.2} 386 Z" fill="#69bfe8" opacity="${.25+.5*melt}"/>`;
    s+=f127T(330,470,melt<.5?'冰：侧面接触形状基本固定':'水：向侧面挤压，袋子鼓起',14,'#0369a1','middle','700');
    s+=f127Hit('melt',220,145,220,250,f127T(330,178,melt?'课堂加速熔化中':'点塑料袋：让冰熔化',12,'#1d4ed8','middle','700'));
  }else if(k==='sideHoleJets'){
    const jets=F.jets||[],surf=F.surface||.42,waterY=410-(surf/.42)*230;
    s+=f127T(335,102,'同一塑料瓶 · 三个侧孔同时喷水',15,'#17233d','middle','700')
      +`<path d="M165 130 H400 V420 H165 Z" fill="#fff" stroke="#56778d" stroke-width="2.6"/>`
      +`<rect x="169" y="${waterY}" width="227" height="${414-waterY}" fill="#73c7ed" opacity=".55"/>`
      +`<line x1="169" y1="${waterY}" x2="396" y2="${waterY}" stroke="#0284c7" stroke-width="2"/>`
      +f127T(180,waterY-10,'液面 '+surf.toFixed(2)+' m',11,'#0369a1')+f127Table();
    const ys=[238,302,366];
    jets.forEach((j,i)=>{const y=ys[i],len=j.range*400;
      if(q.step==='sealed')s+=`<circle cx="400" cy="${y}" r="10" fill="#f59e0b" stroke="#92400e" stroke-width="2"/>`;
      else{
        s+=`<path d="M400 ${y} Q${400+len*.52} ${y} ${400+len} 452" fill="none" stroke="#35aee4" stroke-width="${5+i}" stroke-linecap="round" opacity=".82"/>`
          +`<circle cx="${400+len}" cy="452" r="${5+i}" fill="#38bdf8" opacity=".6"/>`;
      }
      s+=f127T(416,y-12,j.name+' h='+j.depth.toFixed(2)+' m',10.5,'#475569')
        +f127T(416,y+3,'v='+j.v.toFixed(2)+' m/s · R='+j.range.toFixed(2)+' m',10,'#0369a1');
    });
    s+=f127Hit('flow',150,120,265,310,f127T(280,150,q.step==='sealed'?'点任一孔塞：三孔同时放水':'放水中 · 看同一孔也变近',12,'#1d4ed8','middle','700'));
  }else if(k==='magdeburg'){
    const shift=R.separated?66:Math.min(9,R.pull/380),airN=Math.max(0,Math.round(12*R.pInside/101));
    s+=f127T(340,102,'马德堡半球 · 抽气、拉环、进气对照',15,'#17233d','middle','700')
      +f127T(340,124,'半球与拉环是器材；拖右拉环才会施加拉力',10.5,'#64748b','middle');
    s+=`<ellipse cx="340" cy="390" rx="180" ry="16" fill="#dbe3ed" opacity=".65"/>`
      +`<g transform="translate(${-shift} 0)" data-f127-left-half><path d="M334 158 A98 98 0 0 0 334 354 L326 354 L326 158 Z" fill="#cbd5e1" stroke="#475569" stroke-width="3"/>`
      +`<path d="M319 176 A80 80 0 0 0 319 332" fill="none" stroke="#f8fafc" stroke-width="7" opacity=".8"/>`
      +`<rect x="214" y="246" width="112" height="13" rx="6" fill="#64748b"/><circle cx="211" cy="252" r="17" fill="none" stroke="#475569" stroke-width="7"/></g>`
      +`<g transform="translate(${shift} 0)" data-f127-right-half><path d="M346 158 A98 98 0 0 1 346 354 L354 354 L354 158 Z" fill="#e2e8f0" stroke="#475569" stroke-width="3"/>`
      +`<path d="M361 176 A80 80 0 0 1 361 332" fill="none" stroke="#fff" stroke-width="7" opacity=".85"/>`
      +`<rect x="354" y="246" width="100" height="13" rx="6" fill="#64748b"/></g>`;
    for(let i=0;i<airN;i++)s+=`<circle cx="${316+(i%4)*16}" cy="${190+Math.floor(i/4)*42+(i%2)*12}" r="4" fill="#60a5fa" opacity=".85"/>`;
    if(R.dp>1){s+=f127Arrow(250,205,296,205,'#dc2626',3)+f127Arrow(430,205,384,205,'#dc2626',3)}
    s+=`<path d="M175 360 C220 360 230 330 276 330" fill="none" stroke="#53677a" stroke-width="9"/>`
      +`<rect x="65" y="330" width="115" height="76" rx="13" fill="#dbe3ed" stroke="#53677a" stroke-width="2.5"/>`
      +`<rect x="102" y="${300-18*(1-(A.pump||1))}" width="42" height="42" rx="7" fill="#94a3b8" stroke="#475569" stroke-width="2"/>`
      +f127T(123,374,'抽气机',12,'#475569','middle','700')+f127T(123,393,'已抽 '+q.pumpStrokes+' 次',11,'#1d4ed8','middle');
    s+=f127Hit('pump',55,285,135,135,f127T(123,427,q.pumpStrokes>=F127_VIEW_PUMP_MAX?'已到演示下限 18 kPa':'点泵抽一次',11.5,'#1d4ed8','middle','700'));
    s+=`<g data-f127-valve="${q.valve?'on':'off'}"><rect x="365" y="318" width="42" height="28" rx="6" fill="${q.valve?'#bbf7d0':'#fee2e2'}" stroke="#475569" stroke-width="2"/>`
      +`<circle cx="386" cy="312" r="12" fill="none" stroke="#64748b" stroke-width="4"/></g>`
      +f127Hit('vent',355,292,65,70,f127T(386,371,q.valve?'阀门已开':'点开阀进气',10.5,'#1d4ed8','middle','700'));
    s+=f127Drag('pull',432+shift,210,105,100,`<circle cx="${469+shift}" cy="252" r="18" fill="#fff7ed" stroke="#b45309" stroke-width="7"/>`
      +f127T(520,186,'拖右拉环',12,'#b45309','middle','700')+f127T(520,205,R.pull.toFixed(0)+' N',13,'#b45309','middle','700'),R.pull);
    s+=f127T(340,462,R.separated?'半球已分开':'抽气后拖右拉环；再开阀，重新拖一次',12,'#1d4ed8','middle','700');
  }else if(k==='suctionCup'){
    const drop=(A.drop||0)*64;
    s+=f127T(340,102,'吸盘挂钩 · 先挂码，再扎孔',15,'#17233d','middle','700')
      +`<rect x="438" y="122" width="42" height="326" rx="7" fill="#dbe3ed" stroke="#64748b" stroke-width="2.5"/>`
      +`<rect x="448" y="132" width="9" height="304" rx="4" fill="#fff" opacity=".7"/>`
      +f127T(505,150,'光滑竖板',12,'#475569','middle')
      +`<rect x="64" y="142" width="166" height="126" rx="11" fill="#fff" stroke="#cbd5e1"/>`
      +f127T(78,168,'同源读数（示意）',12,'#17233d','start','700')
      +f127T(78,195,'内压 '+R.pInside.toFixed(1)+' kPa',11,'#0369a1')
      +f127T(78,219,'压紧力 '+R.holdForce.toFixed(1)+' N',11,'#475569')
      +f127T(78,243,'总重 '+R.weight.toFixed(2)+' N',11,'#475569');
    s+=`<g transform="translate(0 ${drop})" data-f127-cup-drop="${drop}"><path d="M342 202 Q382 145 438 190 L438 220 Q388 202 350 232 Z" fill="#87bdd7" stroke="#38657d" stroke-width="2.6"/>`
      +`<path d="M356 199 Q388 163 425 187" fill="none" stroke="#dff6ff" stroke-width="5"/>`
      +`<rect x="365" y="219" width="18" height="54" rx="7" fill="#6a96ac"/>`
      +`<path d="M374 268 q0 38 28 23 q13 -8 4 -20" fill="none" stroke="#475569" stroke-width="5"/>`;
    if(q.mass>0)s+=`<line x1="396" y1="290" x2="396" y2="318" stroke="#475569" stroke-width="3"/><rect x="356" y="318" width="80" height="58" rx="8" fill="#4b5563"/>`
      +f127T(396,353,q.mass+' g',13,'#fff','middle','700');
    else s+=`<rect x="356" y="318" width="80" height="58" rx="8" fill="none" stroke="#94a3b8" stroke-dasharray="5 4"/>`+f127T(396,353,'钩码',12,'#64748b','middle');
    s+=`</g>`;
    if(q.step==='pierced')for(let i=0;i<3;i++)s+=f127Arrow(270,176+i*24,346,196+i*8,'#38bdf8',2.2);
    if(!R.detached)s+=f127Arrow(344,260,420,260,'#dc2626',3)+f127T(338,283,'大气压压住',10.5,'#b45309','middle');
    if(q.step!=='pierced')s+=f127Hit('weight',340,302,112,88,f127T(396,400,q.mass?'点钩码：每次加 200 g':'点这里挂钩码',11,'#1d4ed8','middle','700'));
    s+=`<path d="M250 142 L350 198" stroke="#94a3b8" stroke-width="4"/><path d="M250 142 l-24 -18" stroke="#475569" stroke-width="10"/>`
      +f127Hit('pierce',220,120,160,120,f127T(268,124,'点细针扎孔',11.5,'#1d4ed8','middle','700'));
    s+=f127T(340,466,R.detached?(A.drop>=1?'压紧力不足，吸盘与钩码已脱落':'压紧力不足，吸盘与钩码正在下落'):'先挂码并记录，再用细针扎孔',12,'#1d4ed8','middle','700');
  }else if(k==='testTubeRise'){
    const inv=A.invert||0,rise=(A.rise||0)*R.rise*2,slip=(A.rise||0)*R.slip*2,sy=142+q.depth*1.8;
    s+=f127T(340,100,'大小试管 · 调深度、倒置、松手',15,'#17233d','middle','700');
    s+=`<g transform="rotate(${180*inv} 340 280)" data-f127-inverted="${inv}"><path d="M260 130 V366 Q260 430 340 430 Q420 430 420 366 V130" fill="#fff" fill-opacity=".46" stroke="#56778d" stroke-width="3"/>`
      +`<ellipse cx="340" cy="130" rx="80" ry="9" fill="#f8fdff" stroke="#56778d" stroke-width="2"/>`
      +`<path d="M268 194 V362 Q268 420 340 420 Q412 420 412 362 V194 Z" fill="#78c9ed" opacity="${.48-.2*(A.flow||0)}"/>`
      +`<ellipse cx="340" cy="194" rx="72" ry="7" fill="#a5ddf3" opacity=".8"/>`;
    const tube=`<path d="M308 ${sy} V${sy+100} Q308 ${sy+126} 340 ${sy+126} Q372 ${sy+126} 372 ${sy+100} V${sy}" fill="#f8fdff" fill-opacity=".82" stroke="#38657d" stroke-width="2.4"/>`
      +`<ellipse cx="340" cy="${sy}" rx="32" ry="6" fill="#fff" stroke="#38657d" stroke-width="2"/>`
      +f127T(340,sy+62,'小试管',11,'#475569','middle');
    if(q.step==='ready')s+=f127Drag('depth',296,sy-12,88,150,`<g transform="translate(0 ${rise-slip})" data-f127-depth="${q.depth}">${tube}</g>`,q.depth);
    else s+=f127Hit('release',296,sy-12,88,150,`<g transform="translate(0 ${rise-slip})" data-f127-rise="${rise}">${tube}</g>`);
    if(q.step==='release')for(let i=0;i<4;i++)s+=f127Arrow(300+i*26,122,300+i*26,70-(A.flow||0)*22,'#0284c7',2.2);
    s+=`</g>`;
    s+=`<line x1="214" y1="142" x2="214" y2="${142+70*1.8}" stroke="#94a3b8"/><line x1="207" y1="${sy}" x2="224" y2="${sy}" stroke="#b45309" stroke-width="2"/>`
      +f127T(202,sy+4,q.depth+' mm',10.5,'#b45309','end');
    s+=`<circle cx="526" cy="266" r="52" fill="#fff" stroke="#cbd5e1" stroke-width="2"/><path d="M500 252 A30 30 0 1 1 504 292" fill="none" stroke="#b45309" stroke-width="5"/>`
      +f127Arrow(504,292,493,280,'#b45309',3)+f127T(526,338,'旋转手柄',11,'#475569','middle');
    s+=f127Hit('invert',470,205,112,120,f127T(526,362,q.step==='ready'?'点手柄倒置':'已倒置',11.5,'#1d4ed8','middle','700'));
    s+=f127T(340,468,q.step==='ready'?'拖小试管调深度；深插后再做浅插对照':q.step==='inverted'?'点小试管松手，看水下流与爬升':R.outcome,12,'#1d4ed8','middle','700');
  }else if(k==='bottleCollapse'){
    const dent=R.dent||0,pour=A.action||0,cupAngle=q.step==='rinse'?-28*pour:q.step==='pour'?28*pour:0;
    s+=f127T(340,100,'热水瓶变瘪 · 完整器材操作链',15,'#17233d','middle','700');
    s+=`<g transform="rotate(${cupAngle} 135 250)" data-f127-hot-cup><path d="M75 195 H195 L184 324 H86 Z" fill="#fff" fill-opacity=".55" stroke="#56778d" stroke-width="2.5"/>`
      +`<path d="M84 232 H186 L180 316 H90 Z" fill="#fca5a5" opacity=".58"/><path d="M195 222 q54 8 30 58 q-12 20 -39 12" fill="none" stroke="#56778d" stroke-width="8"/>`
      +f127T(135,345,'热水杯',12,'#b45309','middle','700')+`</g>`;
    if((q.step==='rinse'||q.step==='pour')&&pour>0&&pour<1)s+=`<path d="M195 235 Q240 220 292 235" fill="none" stroke="#f87171" stroke-width="6" stroke-linecap="round" opacity=".75"/>`;
    s+=`<g data-f127-bottle-dent="${dent}">`+f127Bottle(255,158,170,270,dent)
      +`<rect x="312" y="142" width="56" height="24" rx="5" fill="#effaff" stroke="#53768d" stroke-width="2"/>`
      +f127T(340,447,'可形变塑料瓶',11,'#475569','middle')+`</g>`;
    const capY=q.capped?132:102;
    s+=`<g data-f127-cap="${q.open?'open':q.capped?'closed':'off'}"><rect x="308" y="${capY}" width="64" height="26" rx="6" fill="#64748b" stroke="#334155" stroke-width="2"/>`
      +`<path d="M315 ${capY+7} H365 M315 ${capY+14} H365" stroke="#cbd5e1" stroke-width="2"/></g>`
      +f127T(398,146,q.capped?'瓶盖':'点瓶盖',11,'#1d4ed8','start','700');
    if(dent>1){s+=f127Arrow(218,270,250,270,'#dc2626',4)+f127Arrow(462,270,430,270,'#dc2626',4)
      +f127T(208,250,'外界大气压',10.5,'#991b1b','middle')+f127T(472,250,'外界大气压',10.5,'#991b1b','middle')}
    if(q.open)for(let i=0;i<3;i++)s+=f127Arrow(300+i*30,96,320+i*12,132,'#38bdf8',2);
    if(q.step==='cool')for(let i=0;i<4;i++)s+=`<circle cx="${465+i*22}" cy="${320+(i%2)*22}" r="5" fill="#bae6fd" stroke="#60a5fa"/>`;
    if(!q.hot)s+=f127Hit('hotCup',60,170,170,190,f127T(135,376,'① 点热水杯涮瓶',11.5,'#1d4ed8','middle','700'));
    if(q.hot&&!q.emptied)s+=f127Hit('pour',245,145,190,300,f127T(340,474,'② 点瓶身倒出热水',11.5,'#1d4ed8','middle','700'));
    if(q.emptied&&!q.capped)s+=f127Hit('cap',292,82,96,90,f127T(340,474,'③ 点瓶盖旋紧',11.5,'#1d4ed8','middle','700'));
    if(q.capped&&!q.cooled)s+=f127Hit('cool',245,145,190,300,f127T(340,474,'④ 点瓶身冷却观察',11.5,'#1d4ed8','middle','700'));
    if(q.cooled&&!q.open)s+=f127Hit('vent',292,82,96,90,f127T(340,474,'⑤ 点瓶盖通气恢复',11.5,'#1d4ed8','middle','700'));
    if(q.open)s+=f127T(340,474,'瓶壁已恢复；把三组现象都记下来',11.5,'#1d4ed8','middle','700');
  }else if(k==='paperBlow'){
    const lb=250+64*act,rb=430-64*act;
    s+=f127T(340,100,'两张纸 · 吹气靠拢，停吹恢复',15,'#17233d','middle','700')
      +`<line x1="180" y1="145" x2="500" y2="145" stroke="#64748b" stroke-width="5"/>`
      +`<line x1="270" y1="145" x2="270" y2="165" stroke="#94a3b8" stroke-width="2"/><line x1="410" y1="145" x2="410" y2="165" stroke="#94a3b8" stroke-width="2"/>`
      +`<path data-f127-paper="left" d="M240 165 Q270 155 300 165 L${lb+18} 410 Q${lb} 425 ${lb-18} 410 Z" fill="#fffdf4" stroke="#8b93a1" stroke-width="2"/>`
      +`<path data-f127-paper="right" d="M380 165 Q410 155 440 165 L${rb+18} 410 Q${rb} 425 ${rb-18} 410 Z" fill="#fffdf4" stroke="#8b93a1" stroke-width="2"/>`
      +`<path d="M248 180 L${lb-6} 395 M432 180 L${rb+6} 395" stroke="#e7d9b8" stroke-width="1.4" fill="none"/>`;
    if(R.on){
      for(let i=0;i<5;i++)s+=f127Arrow(340,195+i*39,340,216+i*39,'#38bdf8',2.3);
      s+=f127Arrow(176,280,224,280,'#dc2626',3)+f127Arrow(504,280,456,280,'#dc2626',3)
        +f127T(164,260,'外侧空气',10.5,'#991b1b','middle')+f127T(516,260,'外侧空气',10.5,'#991b1b','middle');
    }
    s+=f127Hit('blow',310,175,60,240,f127T(340,452,R.on?'点吹气口停止：看两纸恢复':'点两纸中间的吹气口',12,'#1d4ed8','middle','700'));
  }else if(k==='funnelPingpong'){
    const by=R.supported?300:300+act*70,
      flowName=q.flow==='strong'?'强风':q.flow==='weak'?'弱风':'无风',n=q.flow==='strong'?5:q.flow==='weak'?3:0;
    s+=f127T(340,100,'倒置漏斗 · 手托、弱风、强风对照',15,'#17233d','middle','700')
      +`<path d="M250 180 H430 L370 300 H310 Z" fill="#e8eef4" stroke="#53677a" stroke-width="2.6"/>`
      +`<path d="M270 190 H410 L365 285 H315 Z" fill="#f8fafc" opacity=".55"/>`
      +`<rect x="324" y="105" width="32" height="85" rx="8" fill="#dbe5ed" stroke="#53677a" stroke-width="2.4"/>`;
    for(let i=0;i<n;i++)s+=f127Arrow(340,122+i*30,340,140+i*30,'#38bdf8',q.flow==='strong'?2.6:1.8);
    s+=`<circle data-f127-ball-y="${by}" cx="340" cy="${by}" r="30" fill="#fff7df" stroke="#b7791f" stroke-width="2.4"/>`
      +`<path d="M322 ${by-8} Q340 ${by-20} 358 ${by-8}" fill="none" stroke="#fff" stroke-width="4" opacity=".8"/>`
      +f127T(340,by+5,'乒乓球',10,'#92400e','middle');
    if(q.hand)s+=`<path data-f127-hand="support" d="M280 354 Q300 330 322 334 L358 334 Q380 336 394 354 L394 378 H280 Z" fill="#f2c9a7" stroke="#a66a43" stroke-width="2"/>`
      +f127T(340,398,'托球的手',11,'#92552f','middle','700');
    s+=f127T(488,154,flowName+' · '+R.speed+' m/s',12,q.flow==='strong'?'#0369a1':'#64748b','middle','700')
      +f127T(488,176,q.hand?'手在托球':'手已松开',11,'#475569','middle');
    s+=f127Hit('blow',310,100,60,178,f127T(340,452,'点吹气口：无风 → 弱风 → 强风',12,'#1d4ed8','middle','700'));
    s+=f127Hit('hand',250,318,180,98,f127T(340,426,q.hand?'点托球的手：松开':'点手：重新托球',11.5,'#1d4ed8','middle','700'));
  }else if(k==='wingLift'){
    const rise=act*R.rise*2.2,hy=390-q.angle*12;
    s+=f127T(340,100,'机翼升力 · 风机与黄色迎角手柄',15,'#17233d','middle','700')
      +`<g data-f127-fan="${R.on?'on':'off'}"><rect x="45" y="238" width="86" height="112" rx="15" fill="#dbeafe" stroke="#45647e" stroke-width="2.5"/><circle cx="88" cy="282" r="31" fill="#f8fafc" stroke="#64748b" stroke-width="2"/><path d="M88 282 C55 260 61 245 78 258 C93 230 109 239 99 263 C130 266 128 283 103 286 C117 314 101 323 91 296 C64 310 52 295 76 284 Z" fill="#7ea7c4"/><circle cx="88" cy="282" r="6" fill="#475569"/></g>`
      +f127T(88,373,R.on?'风机已开':'点风机送风',11.5,'#1d4ed8','middle','700');
    s+=f127Hit('wind',35,215,110,175,'');
    if(R.on){
      for(let i=0;i<4;i++){
        s+=`<path data-f127-stream="upper" d="M130 ${198+i*22} Q300 ${168+i*15} 560 ${192+i*18}" fill="none" stroke="#38bdf8" stroke-width="2" stroke-dasharray="16 8" stroke-dashoffset="${-act*80}"/>`
          +f127Arrow(540,192+i*18,562,192+i*18,'#38bdf8',1.8)
          +`<path data-f127-stream="lower" d="M130 ${350+i*21} Q340 ${365+i*19} 560 ${350+i*20}" fill="none" stroke="#60a5fa" stroke-width="2" stroke-dasharray="16 8" stroke-dashoffset="${-act*80}"/>`
          +f127Arrow(540,350+i*20,562,350+i*20,'#60a5fa',1.8);
      }
      if(R.lift>0)s+=f127Arrow(520,344,520,236,'#dc2626',4)+f127T(510,226,'升力',11,'#b91c1c','end','700')
        +f127T(340,158,'上方压强较小（示意）',10.5,'#0369a1','middle')+f127T(200,432,'下方压强较大（示意）',10.5,'#b45309','middle');
    }
    s+=`<line x1="350" y1="300" x2="350" y2="442" stroke="#94a3b8" stroke-width="3" stroke-dasharray="5 4"/><rect x="290" y="442" width="120" height="10" fill="#94a3b8"/>`
      +`<g data-f127-wing-angle="${q.angle}" transform="translate(0 ${-rise}) rotate(${-q.angle} 350 290)"><path d="M190 290 Q310 202 500 272 Q370 330 190 290 Z" fill="#e8edf3" stroke="#40566d" stroke-width="2.8"/>`
      +`<path d="M202 286 Q330 242 480 270" fill="none" stroke="#fff" stroke-width="2"/>`
      +f127T(350,294,'机翼模型',12,'#475569','middle')+'</g>'
      +`<line x1="500" y1="290" x2="585" y2="${hy}" stroke="#b45309" stroke-width="2"/>`;
    s+=f127Drag('angle',550,hy-32,80,64,`<circle data-f127-angle-handle="${q.angle}" cx="590" cy="${hy}" r="17" fill="#facc15" stroke="#a16207" stroke-width="3"/><path d="M582 ${hy} H598" stroke="#a16207" stroke-width="3"/>`
      +f127T(590,hy-27,'迎角 '+q.angle+'°',11,'#92400e','middle','700'),q.angle)
      +f127T(340,468,'拖黄色手柄改迎角；点左侧风机开关',12,'#1d4ed8','middle','700');
  }else if(k==='boatsSpray'){
    const B=F.boats||{spraying:false,stage:R.stage},gapPx=R.gap*1.2,l=340-gapPx/2,r=340+gapPx/2;
    const boat=(x,id,name,color)=>f127Drag(id,x-64,260,128,120,
      `<g data-f127-boat="${name}" data-f127-boat-gap="${R.gap}"><path d="M${x-56} 292 H${x+56} L${x+40} 350 H${x-40} Z" fill="${color}" stroke="#75491f" stroke-width="2.4"/>`
      +`<path d="M${x-44} 302 H${x+44}" stroke="#f7d9aa" stroke-width="3"/><path d="M${x} 292 V246" stroke="#6b4b2a" stroke-width="3"/><path d="M${x+3} 250 L${x+38} 270 L${x+3} 278 Z" fill="${name==='A'?'#bfdbfe':'#fecaca'}" stroke="#64748b" stroke-width="1.2"/>`
      +f127T(x,278,'小船 '+name,11,'#475569','middle','700')+'</g>',q.gap);
    s+=f127T(340,100,'两只小船 · 调距、喷水、减速、相碰',15,'#17233d','middle','700')
      +`<path d="M65 330 Q340 280 615 330 L615 430 Q340 470 65 430 Z" fill="#bfe8f8" opacity=".7"/>`
      +`<path d="M75 365 Q180 350 285 365 T495 365 T605 365" fill="none" stroke="#7dd3fc" stroke-width="3" opacity=".65"/>`;
    s+=boat(l,'boatA','A','#d99b58')+boat(r,'boatB','B','#c98b4b');
    if(B.spraying){
      for(let i=0;i<5;i++)s+=f127Arrow(340,160+i*28,340,180+i*28,'#0284c7',2.5);
      if(R.gap>135)s+=f127Arrow(l+62,322,l+96,322,'#dc2626',2.8)+f127Arrow(r-62,322,r-96,322,'#dc2626',2.8);
    }else if(R.stage==='减速靠近'){
      s+=f127Arrow(l+94,372,l+62,372,'#0369a1',2.2)+f127Arrow(r-94,372,r-62,372,'#0369a1',2.2)
        +f127T(340,392,'停喷后仍靠近，但水阻力使船速减小',10.5,'#0369a1','middle','700');
    }
    if(R.collided)s+=`<path data-f127-collision="1" d="M340 246 l8 18 20 2-15 13 5 20-18-11-18 11 5-20-15-13 20-2 Z" fill="#fbbf24" stroke="#b45309" stroke-width="2"/>`
      +f127T(340,235,'相碰',12,'#b45309','middle','700');
    s+=`<rect x="322" y="116" width="36" height="38" rx="7" fill="#dbeafe" stroke="#53677a" stroke-width="2"/>`
      +f127Hit('spray',306,105,68,110,f127T(394,142,'点喷水器',11.5,'#1d4ed8','start','700'))
      +f127T(340,458,'拖任一只船调初始间距 · '+R.stage+' · 船速 '+R.boatSpeed.toFixed(1)+' mm/s',11.5,'#1d4ed8','middle','700');
  }else if(k==='inkDiffusion'){
    const drop=A.drop||0,fall=185+70*drop,showDrop=q.step==='ready'||(q.step==='diffuse'&&drop<0.98);
    s+=f127T(340,100,'红墨水扩散 · 同时、等量、不搅拌',15,'#17233d','middle','700')
      +f127Cup(105,180,210,210)+f127Cup(365,180,210,210);
    if(F.time>0)s+=f127InkCloud(210,305,8+F.coldRadius*4,1.3,'cold')
      +f127InkCloud(470,305,8+F.hotRadius*4,4.7,'hot');
    const dropper=(x,id)=>{
      const body=`<g data-f127-dropper="${id}" transform="rotate(-24 ${x-48} 116)"><rect x="${x-92}" y="91" width="62" height="25" rx="12" fill="#dbeafe" stroke="#475569" stroke-width="2"/><rect x="${x-40}" y="98" width="52" height="11" rx="5" fill="#f8fafc" stroke="#64748b" stroke-width="2"/><path d="M${x+10} 103 L${x+47} 103 L${x+12} 112 Z" fill="#e2e8f0" stroke="#64748b" stroke-width="1.6"/><path d="M${x-82} 96 H${x-48}" stroke="#fff" stroke-width="4" opacity=".8"/></g>`
        +f127T(x-35,160,id==='cold'?'冷水滴管':'热水滴管',10.5,'#475569','middle','700');
      return f127Hit('diffuse',x-105,70,160,125,body);
    };
    s+=dropper(210,'cold')+dropper(470,'hot')
      +`<line x1="300" y1="135" x2="380" y2="135" stroke="#2563eb" stroke-width="1.5" stroke-dasharray="4 4"/>`
      +f127T(340,128,'同时各一滴',10.5,'#1d4ed8','middle','700');
    if(showDrop)s+=`<circle cx="210" cy="${fall}" r="6" fill="#9f1239" data-f127-falling-drop="cold"/><circle cx="470" cy="${fall}" r="6" fill="#9f1239" data-f127-falling-drop="hot"/>`;
    if(q.step==='diffuse'&&drop>=0.98)s+=`<ellipse cx="210" cy="252" rx="${12+drop*8}" ry="3" fill="none" stroke="#9f1239" opacity=".45"/><ellipse cx="470" cy="252" rx="${12+drop*8}" ry="3" fill="none" stroke="#9f1239" opacity=".45"/>`;
    s+=f127T(210,420,'冷水 10 ℃ · '+F.coldRadius.toFixed(1)+' mm',12,'#0369a1','middle','700')
      +f127T(470,420,'热水 60 ℃ · '+F.hotRadius.toFixed(1)+' mm',12,'#b45309','middle','700')
      +f127T(340,452,q.step==='ready'?'点任一滴管：两杯同步滴落、同步计时':'色迹轮廓由同一份扩散半径驱动；不是分子真实轨迹',11.5,'#1d4ed8','middle','700');
  }else if(k==='leadBond'){
    const drop=(A.drop||0)*55,gap=R.contactGap||0,upperY=158,lowerY=240+gap;
    const cylinder=(y,label,light)=>`<g data-f127-lead-cylinder="${label}"><rect x="260" y="${y}" width="160" height="82" fill="${light?'#aeb8c4':'#8794a3'}" stroke="#475569" stroke-width="2"/><ellipse cx="340" cy="${y}" rx="80" ry="13" fill="${light?'#d7dee6':'#aab4c0'}" stroke="#475569" stroke-width="2"/><ellipse cx="340" cy="${y+82}" rx="80" ry="13" fill="${light?'#8e9aa8':'#718090'}" stroke="#475569" stroke-width="2"/><path d="M278 ${y+12} V${y+68}" stroke="#e2e8f0" stroke-width="6" opacity=".45"/>`
      +f127T(340,y+48,label,13,light?'#f8fafc':'#f1f5f9','middle','700')+'</g>';
    s+=f127T(340,100,'两块圆柱铅 · 刮平、压紧、挂钩码',15,'#17233d','middle','700')
      +`<ellipse cx="340" cy="455" rx="210" ry="13" fill="#dbe3ed" opacity=".65"/><rect x="500" y="438" width="145" height="14" rx="5" fill="#94a3b8"/><rect x="578" y="116" width="16" height="326" rx="6" fill="#64748b"/><rect x="410" y="132" width="180" height="13" rx="6" fill="#64748b"/><path d="M410 139 H370 V158" fill="none" stroke="#475569" stroke-width="7"/><rect x="350" y="145" width="38" height="22" rx="5" fill="#94a3b8" stroke="#475569" stroke-width="2"/>`
      +f127T(584,112,'悬挂夹持',10.5,'#475569','middle');
    s+=cylinder(upperY,'上铅块 · 已夹持',true);
    s+=`<g transform="translate(0 ${drop})" data-f127-bond-drop="${drop}">`+cylinder(lowerY,'下铅块',false);
    if(gap===0)s+=`<line x1="268" y1="240" x2="412" y2="240" stroke="${q.prepared?'#f8fafc':'#92400e'}" stroke-width="${q.prepared?3:6}" ${q.prepared?'':'stroke-dasharray="5 4"'}/>`;
    else s+=f127T(340,253,'尚未压紧',10.5,'#b45309','middle','700');
    if(q.step==='load'){
      s+=`<path d="M340 ${lowerY+95} V366" stroke="#475569" stroke-width="3"/><path d="M316 390 q24 -42 48 0" fill="none" stroke="#475569" stroke-width="4"/><rect x="300" y="388" width="80" height="54" rx="8" fill="#4b5563"/>`
        +f127T(340,422,'500 g',13,'#fff','middle','700')
        +f127Hit('load',288,345,104,108,'');
    }
    s+='</g>';
    if(q.step!=='load'){
      const weight=`<rect x="510" y="360" width="72" height="50" rx="8" fill="#4b5563"/><path d="M526 360 q20 -30 40 0" fill="none" stroke="#475569" stroke-width="3"/>`+f127T(546,392,'500 g',12,'#fff','middle','700')+f127T(546,428,'点钩码挂上',10.5,'#1d4ed8','middle','700');
      s+=f127Hit('load',498,325,96,115,weight);
    }
    const scraper=`<path d="M105 192 L178 265" stroke="#b7791f" stroke-width="13" stroke-linecap="round"/><path d="M173 260 l32 32" stroke="#cbd5e1" stroke-width="10" stroke-linecap="round"/><path d="M116 184 l-18 -18" stroke="#475569" stroke-width="6"/>`+f127T(145,315,'刮刀',12,'#475569','middle','700')+f127T(145,337,q.prepared?'接触面已处理':'点刮刀处理',11,'#1d4ed8','middle','700');
    s+=f127Hit('scrape',75,145,150,205,scraper)
      +f127Hit('press',245,145,200,190,f127T(340,370,q.step==='scrape'?'点铅块：压紧并稍旋转':'接触面已压紧；可点钩码检验',11,'#1d4ed8','middle','700'));
    if(q.step==='press')s+=`<path d="M270 225 A76 42 0 0 1 404 207" fill="none" stroke="#2563eb" stroke-width="2" stroke-dasharray="5 4"/>`+f127Arrow(404,207,397,196,'#2563eb',2);
    s+=f127T(340,474,R.dropped?'未处理组：下铅块和钩码一起脱开':R.held?'处理组：下铅块仍悬挂，钩码没有下落':'上铅块由夹具固定，下铅块用于挂码检验',11.5,'#1d4ed8','middle','700');
  }else if(k==='compressionIgnition'){
    const press=A.press||0,py=150+press*150,heat=A.gasHeat||0,flash=A.flash||0,burned=!!R.burned;
    s+=f127T(340,100,'压缩点火 · 快压与慢压看同一套装置',15,'#17233d','middle','700')
      +`<rect x="240" y="130" width="200" height="305" rx="18" fill="#effaff" fill-opacity=".42" stroke="#47647a" stroke-width="5"/><path d="M256 148 V410" stroke="#fff" stroke-width="7" opacity=".7"/><rect x="226" y="420" width="228" height="18" rx="7" fill="#64748b"/>`;
    const gasTop=py+27,gasH=Math.max(18,365-gasTop);
    for(let i=0;i<15;i++){const gx=268+(i*47)%145,gy=gasTop+((i*37)%100)/100*gasH;
      s+=`<circle cx="${gx}" cy="${gy}" r="${3+(i%3)}" data-f127-gas-dot="${i}" fill="${heat>.65?'#fb923c':heat>.25?'#fbbf24':'#60a5fa'}" opacity="${.45+.45*heat}"/>`;}
    s+=`<g data-f127-piston-y="${py}"><rect x="220" y="${py}" width="240" height="30" rx="8" fill="#718096" stroke="#334155" stroke-width="2"/><rect x="222" y="${py+22}" width="236" height="6" rx="3" fill="#1f2937"/><rect x="328" y="${py-88}" width="24" height="90" rx="7" fill="#94a3b8" stroke="#475569" stroke-width="2"/><rect x="292" y="${py-105}" width="96" height="22" rx="10" fill="#64748b" stroke="#334155" stroke-width="2"/><path d="M305 ${py-99} H374" stroke="#cbd5e1" stroke-width="4" opacity=".65"/></g>`;
    s+=`<g data-f127-cotton-state="${burned?'burned':R.ignited?'lit':'dry'}"><path d="M292 399 Q300 372 320 383 Q337 360 352 381 Q376 368 389 397 Q350 418 292 399 Z" fill="${burned?'#3f3a36':'#fff7ed'}" stroke="${burned?'#292524':'#b7791f'}" stroke-width="2"/>`
      +`<path d="M304 396 q18 -20 32 0 q17 -25 36 -2 M315 405 q25 -18 50 -3" fill="none" stroke="${burned?'#78716c':'#e7c99b'}" stroke-width="2"/>`
      +f127T(340,425,burned?'燃后脱脂棉':'疏松干燥脱脂棉',10.5,burned?'#57534e':'#92400e','middle')+'</g>';
    if(flash>0)s+=`<g data-f127-flash="${flash}" opacity="${flash}"><path d="M340 390 C300 354 322 337 340 303 C352 337 390 350 340 390 Z" fill="#f97316"/><path d="M340 383 C325 360 339 348 343 332 C359 356 358 370 340 383 Z" fill="#fde047"/><circle cx="340" cy="355" r="62" fill="none" stroke="#fbbf24" stroke-width="5" opacity=".35"/></g>`;
    s+=f127T(340,468,q.step==='ready'?'点活塞开始；快压看瞬时火光，慢压看散热对照':q.pace==='fast'?'快压：活塞加速下移，火光只在瞬间出现':'慢压：活塞匀速感更慢，脱脂棉保持干燥',11.5,'#1d4ed8','middle','700')
      +f127Hit('compress',210,105,260,340,'')
      +f127Hit('pace:fast',55,145,140,62,`<rect x="55" y="145" width="140" height="62" rx="9" fill="${q.pace==='fast'?'#dbeafe':'#fff'}" stroke="#2563eb" stroke-width="${q.pace==='fast'?2:1}"/>`+f127T(125,172,'迅速压下',12,'#1d4ed8','middle','700')+f127T(125,191,'近似绝热示意',10,'#64748b','middle'))
      +f127Hit('pace:slow',485,145,140,62,`<rect x="485" y="145" width="140" height="62" rx="9" fill="${q.pace==='slow'?'#fff7ed':'#fff'}" stroke="#d97706" stroke-width="${q.pace==='slow'?2:1}"/>`+f127T(555,172,'缓慢压下',12,'#b45309','middle','700')+f127T(555,191,'考虑散热对照',10,'#64748b','middle'));
  }else if(k==='airExpansionWork'){
    const pump=A.pump||0,dx=A.plugX||0,dy=A.plugY||0,angle=A.plugAngle||0,fog=A.fog||0,handleY=212+52*pump;
    s+=f127T(340,100,'瓶内气体推动瓶塞 · 打气、飞出、白雾',15,'#17233d','middle','700')
      +`<ellipse cx="350" cy="438" rx="150" ry="14" fill="#dbe3ed" opacity=".65"/>`
      +f127Bottle(270,160,150,260,0)
      +`<path d="M291 337 Q345 326 399 337 L391 397 Q345 418 299 397 Z" fill="#38bdf8" opacity=".48" data-f127-bottle-water="1"/><ellipse cx="345" cy="337" rx="53" ry="7" fill="#7dd3fc" opacity=".65"/>`
      +f127T(345,375,'少量水',12,'#0369a1','middle','700');
    s+=`<g data-f127-plug-x="${dx}" data-f127-plug-y="${dy}" transform="translate(${dx} ${dy}) rotate(${angle} 345 165)"><rect x="318" y="145" width="54" height="48" rx="7" fill="#a16207" stroke="#713f12" stroke-width="2"/><path d="M326 153 H364 M326 162 H364" stroke="#d6a45f" stroke-width="3"/></g>`;
    if(q.step!=='release')s+=f127Hit('release',300,125,90,105,f127T(345,132,q.gauge>=40?'点瓶塞释放':'先打气两次',10.5,'#1d4ed8','middle','700'));
    s+=`<g data-f127-pump-phase="${pump}"><rect x="72" y="272" width="112" height="92" rx="14" fill="#dbe3ed" stroke="#53677a" stroke-width="2.5"/><rect x="89" y="289" width="78" height="50" rx="9" fill="#f8fafc" stroke="#94a3b8" stroke-width="2"/><rect x="119" y="${handleY}" width="18" height="78" rx="7" fill="#94a3b8" stroke="#475569" stroke-width="2"/><rect x="84" y="${handleY-12}" width="88" height="20" rx="9" fill="#64748b" stroke="#334155" stroke-width="2"/><path d="M184 318 H228 Q252 318 270 292" fill="none" stroke="#53677a" stroke-width="9"/><path d="M184 318 H228 Q252 318 270 292" fill="none" stroke="#cbd5e1" stroke-width="3"/></g>`
      +f127T(128,389,'打气筒',12,'#475569','middle','700')+f127T(128,408,'+'+R.gauge.toFixed(0)+' kPa（示意）',11,'#1d4ed8','middle','700');
    if(q.step==='pump'&&pump<1)for(let i=0;i<3;i++)s+=f127Arrow(190+i*23,309,205+i*23,309,'#38bdf8',2.2);
    s+=f127Hit('pump',58,185,145,200,'')
      +`<rect x="224" y="170" width="24" height="112" rx="10" fill="#fff" stroke="#94a3b8"/><rect x="229" y="${277-Math.min(100,R.gauge)}" width="14" height="${Math.min(100,R.gauge)}" rx="6" fill="#fb923c" data-f127-pressure-bar="${R.gauge}"/>`
      +f127T(236,162,'气压',10.5,'#b45309','middle','700');
    if(fog>0){s+=`<g data-f127-fog="${fog}" opacity="${fog}">`;for(let i=0;i<10;i++)s+=`<ellipse cx="${320+i*13}" cy="${152+(i%4)*15}" rx="${14+(i%3)*4}" ry="${8+(i%2)*3}" fill="#e2e8f0" opacity="${.34+.04*i}"/>`;s+='</g>'+f127T(430,225,'瓶口白雾：液态小水滴',10.5,'#64748b','middle','700');}
    s+=f127T(340,468,q.step==='ready'?'瓶内先有少量水；点打气筒，逐次看手柄与气压':q.step==='pump'?'打完两次再点瓶塞；本组可先到做中学记录':'瓶塞斜向上飞出，随后瓶口才出现白雾',11.5,'#1d4ed8','middle','700');
  }else if(k==='sensorSpecificHeat'){
    const on=!!A.heater,recording=!!q.recording,gx=440,gy=176,gw=180,gh=78;
    const tube=(cx,label,color)=>`<g data-f127-sensor-tube="${label}"><path d="M${cx-27} 160 V316 Q${cx-27} 348 ${cx} 348 Q${cx+27} 348 ${cx+27} 316 V160" fill="#fff" fill-opacity=".55" stroke="#56778d" stroke-width="2.4"/><ellipse cx="${cx}" cy="160" rx="27" ry="6" fill="#f8fdff" stroke="#56778d" stroke-width="2"/><path d="M${cx-23} 225 V315 Q${cx-23} 340 ${cx} 340 Q${cx+23} 340 ${cx+23} 315 V225 Z" fill="${color}" opacity=".55"/><ellipse cx="${cx}" cy="225" rx="23" ry="5" fill="${color}" opacity=".75"/><path d="M${cx-17} 174 V290" stroke="#fff" stroke-width="4" opacity=".65"/></g>`
      +f127T(cx,367,label,11.5,label==='水'?'#0369a1':'#b45309','middle','700');
    s+=f127T(340,96,'双试管 · 双探头 · 同一红外加热器',15,'#17233d','middle','700')
      +`<path d="M170 118 V350 M270 118 V350" stroke="#475569" stroke-width="3"/><path d="M170 112 V78 H400 V350 M270 112 V94 H414 V350" fill="none" stroke="${recording?'#2563eb':'#94a3b8'}" stroke-width="2"/><path d="M400 350 H535 V328" fill="none" stroke="#64748b" stroke-width="2.5"/>`;
    s+=`<rect x="45" y="438" width="320" height="14" rx="5" fill="#94a3b8"/><rect x="76" y="122" width="15" height="320" rx="6" fill="#64748b"/><rect x="83" y="142" width="238" height="12" rx="5" fill="#64748b"/><path d="M155 148 V164 M255 148 V164" stroke="#475569" stroke-width="7"/>`
      +tube(170,'水','#38bdf8')+tube(270,'食用油','#fbbf24');
    s+=`<g data-f127-probe="water"><rect x="165" y="112" width="10" height="143" rx="4" fill="#1d4ed8"/><circle cx="170" cy="258" r="8" fill="#1d4ed8"/></g><g data-f127-probe="oil"><rect x="265" y="112" width="10" height="143" rx="4" fill="#d97706"/><circle cx="270" cy="258" r="8" fill="#d97706"/></g>`
      +f127T(205,128,'温度探头',10,'#475569','middle');
    s+=`<g data-f127-ir="${on?'on':'off'}"><rect x="116" y="392" width="226" height="38" rx="10" fill="${on?'#fff7ed':'#f1f5f9'}" stroke="${on?'#ea580c':'#94a3b8'}" stroke-width="2"/><rect x="133" y="402" width="192" height="15" rx="7" fill="${on?'#fb923c':'#cbd5e1'}"/>${on?'<path d="M150 388 Q170 372 190 388 T230 388 T270 388 T310 388" fill="none" stroke="#f97316" stroke-width="3"/>':''}</g>`
      +f127T(229,451,'同一红外加热器',11,'#b45309','middle','700');
    s+=`<rect x="396" y="348" width="126" height="74" rx="10" fill="#e2e8f0" stroke="#64748b" stroke-width="2"/><circle cx="416" cy="369" r="5" fill="${recording?'#22c55e':'#94a3b8'}"/>`+f127T(459,374,'数据采集器',11,'#475569','middle','700')+f127T(459,397,recording?'双通道采集中':'等待计算机记录',10,'#64748b','middle');
    s+=`<g data-f127-sensor-screen="${recording?'recording':'idle'}"><rect x="390" y="116" width="280" height="214" rx="13" fill="#334155" stroke="#1e293b" stroke-width="2.5"/><rect x="404" y="132" width="252" height="154" rx="6" fill="#f8fafc"/><path d="M505 330 V342 M465 342 H545" stroke="#64748b" stroke-width="8"/>`
      +f127T(530,153,'计算机 · 温度—时间',11,'#17233d','middle','700');
    s+=`<rect x="${gx}" y="${gy}" width="${gw}" height="${gh}" fill="#fff" stroke="#cbd5e1"/><line x1="${gx}" y1="${gy+gh}" x2="${gx+gw}" y2="${gy+gh}" stroke="#64748b"/><line x1="${gx}" y1="${gy}" x2="${gx}" y2="${gy+gh}" stroke="#64748b"/>`;
    [0,30,60].forEach(t=>{const x=gx+gw*t/60;s+=`<line x1="${x}" y1="${gy+gh}" x2="${x}" y2="${gy+gh+4}" stroke="#64748b"/>`+f127T(x,gy+gh+14,String(t),8.5,'#64748b','middle')});
    [20,28,36].forEach(v=>{const y=gy+gh-(v-20)/16*gh;s+=`<line x1="${gx-4}" y1="${y}" x2="${gx}" y2="${y}" stroke="#64748b"/>`+f127T(gx-7,y+3,String(v),8.5,'#64748b','end')});
    const path=key=>F.history.map((p,i)=>{const x=gx+(p.t/60)*gw,y=gy+gh-((p[key]-20)/16)*gh;return (i?'L':'M')+x.toFixed(1)+' '+y.toFixed(1)}).join(' ');
    s+=`<path d="${path('water')}" data-f127-sensor-curve="water" fill="none" stroke="#2563eb" stroke-width="2.2"/><path d="${path('oil')}" data-f127-sensor-curve="oil" fill="none" stroke="#d97706" stroke-width="2.2"/><circle cx="${gx+gw*F.time/60}" cy="${gy+gh-(F.waterT-20)/16*gh}" r="3.5" fill="#2563eb"/><circle cx="${gx+gw*F.time/60}" cy="${gy+gh-(F.oilT-20)/16*gh}" r="3.5" fill="#d97706"/>`
      +f127T(530,283,'t/s　蓝：水　橙：食用油',9.5,'#64748b','middle')
      +`<rect x="424" y="294" width="212" height="25" rx="7" fill="${recording?'#dcfce7':'#dbeafe'}" stroke="${recording?'#16a34a':'#2563eb'}"/>`
      +f127T(530,312,recording?'● 已开始记录':'点计算机：开始记录',11,recording?'#15803d':'#1d4ed8','middle','700')+'</g>';
    s+=f127Hit('record',385,108,290,232,'')
      +f127Hit('heat',108,365,240,92,'')
      +f127T(340,476,q.step==='prepare'?'① 先点计算机开始记录':q.step==='record'?'② 再点红外加热器，两路温度同步采集':'曲线只画已经采集的时刻，不预画终态',11.5,'#1d4ed8','middle','700');
  }
  return s;
}
function f127Lines(F){
  const R=F.rig,k=F.kind;
  if(k==='sideHoleJets')return ['t = '+F.t.toFixed(1)+' s（课堂加速）','液面 = '+F.surface.toFixed(2)+' m','上孔 R = '+F.jets[0].range.toFixed(2)+' m','中孔 R = '+F.jets[1].range.toFixed(2)+' m','下孔 R = '+F.jets[2].range.toFixed(2)+' m','v = √(2gh)','x = v·√(2H/g)'];
  if(k==='inkDiffusion')return ['t = '+F.time.toFixed(1)+' s（课堂加速）','冷水：'+F.coldRadius.toFixed(1)+' mm','热水：'+F.hotRadius.toFixed(1)+' mm','两杯等量、同滴墨水','全程不搅拌','只比较同一时刻'];
  if(k==='sensorSpecificHeat')return ['t = '+F.time.toFixed(1)+' s（课堂加速）','水 = '+F.waterT.toFixed(1)+' ℃','食用油 = '+F.oilT.toFixed(1)+' ℃','两支试管质量都是 0.05 kg','初温都是 20 ℃','同一红外加热器','计算机：'+(F.params.recording?'已开始记录':'未开始'),'采样点 '+F.history.length+' 个'];
  if(k==='magdeburg')return ['抽气 '+F.params.pumpStrokes+' 次 · 内压 '+R.pInside.toFixed(1)+' kPa','内外压强差 '+R.dp.toFixed(1)+' kPa','截面积 '+R.area.toFixed(3)+' m²（示意）','大气压力估算 '+R.force.toFixed(0)+' N','右拉环拉力 '+R.pull.toFixed(0)+' N','进气阀：'+(F.params.valve?'已打开':'关闭'),'半球：'+(R.separated?'已分开':'尚未分开')];
  if(k==='suctionCup')return ['钩码 '+F.params.mass+' g · 吸盘 20 g','内压 '+R.pInside.toFixed(1)+' kPa','内外压强差 '+R.dp.toFixed(1)+' kPa','大气压紧力 '+R.holdForce.toFixed(1)+' N','吸盘与钩码总重 '+R.weight.toFixed(2)+' N','当前：'+(R.detached?'已脱落':'仍压附'),'扎孔后逐帧比较两力'];
  if(k==='testTubeRise')return ['插入深度 '+F.params.depth+' mm（示意）','装置：'+(R.inverted?'已倒置':'尚未倒置'),'小试管：'+R.outcome,'向上爬升 '+(R.rise*F.anim.rise).toFixed(1)+' mm','向管口滑出 '+(R.slip*F.anim.rise).toFixed(1)+' mm','水向下流 '+(F.anim.flow*100).toFixed(0)+'%','30 mm 仅为本课件演示分界'];
  if(k==='bottleCollapse')return ['阶段：'+({empty:'准备空瓶',rinse:'热水涮瓶',pour:'倒出热水',cap:'旋紧瓶盖',cool:'冷却观察',vent:'开盖对照'}[R.operation]||R.operation),'瓶内温度 '+R.temperature.toFixed(1)+' ℃','瓶内压强 '+R.pInside.toFixed(1)+' kPa','瓶壁凹陷 '+R.dent.toFixed(1)+'%（示意）','瓶盖：'+(R.open?'开盖通气':R.capped?'旋紧':'未旋紧'),'旋紧、冷却、开盖三组对照'];
  if(k==='paperBlow')return ['吹气口：'+(R.on?'开启':'关闭'),'中间风速 '+R.speed.toFixed(1)+' m/s','两纸间距 '+(86+(R.gap-86)*F.anim.action).toFixed(1)+' mm','纸：'+(R.on?'正在靠拢':R.restore?'停吹后恢复':'自然下垂'),'停吹恢复要单独记录','间距与风速均为示意'];
  if(k==='funnelPingpong')return ['托球的手：'+(F.params.hand?'托住':'已松开'),'气流：'+({off:'无风',weak:'弱风',strong:'强风'}[F.params.flow]),'风速 '+R.speed.toFixed(1)+' m/s','球：'+(R.supported?'仍在漏斗口':'正在下落'),'气流托住：'+(R.airSupported?'足够':'不足'),'12 m/s 只是演示分界'];
  if(k==='wingLift')return ['迎角 '+R.angle.toFixed(0)+'°','来流 '+R.speed.toFixed(1)+' m/s','上方 '+R.upper.toFixed(1)+' m/s','下方 '+R.lower.toFixed(1)+' m/s','压强差 '+(R.dp*F.anim.action).toFixed(1)+' Pa（示意）','升力 '+(R.lift*F.anim.action).toFixed(2)+' N','机翼升高 '+(R.rise*F.anim.action).toFixed(0)+' mm','流线与数值均为示意'];
  if(k==='boatsSpray')return ['初始中心距 '+F.params.gap.toFixed(0)+' mm','当前中心距 '+R.gap.toFixed(1)+' mm','船速 '+R.boatSpeed.toFixed(1)+' mm/s','过程：'+R.stage,R.collided?'两船已相碰':'两船尚未相碰','喷水：'+(F.boats&&F.boats.spraying?'进行中':'已停止'),'积分与数值均为课堂示意'];
  if(k==='leadBond')return ['接触面：'+(R.prepared?'已刮平清洁':'未处理'),'钩码 '+R.load+' g','状态：'+(R.held?'保持结合':R.dropped?'脱开':'待检验'),'压紧并稍旋转','对照组也要做'];
  if(k==='compressionIgnition')return ['方式：'+(R.pace==='fast'?'迅速':'缓慢'),'当前 V0 / V = '+R.currentRatio.toFixed(2),'当前估算温度 '+R.temperature.toFixed(0)+' ℃','脱脂棉：'+(R.burned?'已燃烧':R.ignited?'正在燃烧':'尚未燃烧'),'快压近似绝热','慢压考虑散热'];
  if(k==='airExpansionWork')return ['增加气压 '+R.gauge.toFixed(1)+' kPa','瓶塞：'+(R.released?'跳起':'未跳起'),'气体温度 '+R.temperature.toFixed(1)+' ℃','白雾：'+(R.fog?'有':'无'),'白雾是液态小水滴','不是水蒸气本身'];
  return [R.stepName,'自变量：'+R.num,'观察量：'+R.value,'操作进度：'+Math.round((F.anim.action||0)*100)+'%','按教材步骤做对照','结论自己写'];
}
function f127RigPaint(frame){
  const F=frame||f127ViewFrame('plasticBagWater',{},null);
  return f127Shell(F,f127Main(F),f127Lines(F));
}
registerElement('f127Rig',{name:'第九、十三章课本演示装置',solveKind:'plasticBagWater',
  desc:'15 条课本演示共用调度，装置按当前帧切换',icon:'<path d="M-18 -16 H12 V18 H-18 Z" fill="#e0f2fe" stroke="#475569" stroke-width="2"/><path d="M12 0 q14 8 22 14" fill="none" stroke="#0284c7" stroke-width="3"/>',
  hitFirst:true,absoluteLayout:true,hit:{w:930,h:560,dx:10,dy:20},paint:(c,v)=>f127RigPaint(v&&v.frame)});
/* F127_ELEMENTS_END */
const MechanicsElements={TYPES,PAINTERS,ICONS,registerElement,paint,defaultsOf,hitOf,DEFAULT_HIT,
  skinDefs,skinGlassShine,skinShadowEllipse,SKIN_MAP,SKIN_DEFS,skinize,
  speedRigPaint,temperatureRigPaint,balanceMeasureRigPaint,massVolumeRigPaint,densityRigPaint,
  magnetBallRigPaint,bottleDeformRigPaint,
  pulleyFeatureRigPaint,workPulleyRigPaint,
  steamPlugRigPaint,heatEngineRigPaint};
Object.assign(MechanicsElements,{em97Shell,em97Frame,em97BarMagnet,em97Needle,em97FieldLines,em97Filings,em97NeedleArray,em97Solenoid,em97Horseshoe,em97Meter,em97Battery,em97Lamp,em97Arrow,em97FieldDirectionRigPaint,em97PoleInteractionRigPaint,em97OerstedRigPaint,em97SolenoidFieldRigPaint,em97SolenoidDistributionRigPaint,em97ElectromagnetRigPaint,em97WireForceRigPaint,em97CoilTwistRigPaint,em97MotorContinuousRigPaint,em97InductionRigPaint,em97HandGeneratorRigPaint,em97TracedLines,em97GridDisplay,em97HorseshoeScene,em97EarthScene,em97ProbeParts,em97DeviceFieldParts});
Object.assign(MechanicsElements,{b99Frame,b99T,b99Shell,b99Meter,b99Cup,b99Bucket,b99Block,b99Arrow,b99Forces,b99WeighRigPaint,b99FactorsRigPaint,b99ArchimedesRigPaint});
Object.assign(MechanicsElements,{i100Frame,i100T,i100Shell,i100Wave,i100Bell,i100ScreenWave,i100GenerationRigPaint,i100VacuumRigPaint,i100TxRxRigPaint,i100WaterGuideRigPaint});
/* F127_EXPORT_BEGIN */
Object.assign(MechanicsElements,{f127T,f127Hit,f127Drag,f127Arrow,f127Shell,f127Main,f127Lines,f127RigPaint});
/* F127_EXPORT_END */
global.MechanicsElements=MechanicsElements;
if(typeof module!=='undefined'&&module.exports)module.exports=MechanicsElements;
})(typeof window!=='undefined'?window:globalThis);
