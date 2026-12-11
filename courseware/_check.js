
/* ===================== 基础数据 ===================== */
const NS='http://www.w3.org/2000/svg';
const BOARD={w:960,h:600};
const TYPES={
  battery:{name:'电池',pins:[{dx:48,dy:0},{dx:-48,dy:0}],def:{voltage:3},desc:'电源，正极（长线）在右侧，负极在左侧'},
  switch:{name:'开关',pins:[{dx:-44,dy:0},{dx:44,dy:0}],def:{closed:true},desc:'断开时电路不通'},
  lamp:{name:'灯泡',pins:[{dx:-42,dy:0},{dx:42,dy:0}],def:{ratedV:2.5,ratedP:0.75,res:8.33},desc:'亮度随实际功率变化'},
  resistor:{name:'电阻',pins:[{dx:-40,dy:0},{dx:40,dy:0}],def:{res:10},desc:'定值电阻'},
  rheostat:{name:'滑变',pins:[{dx:-46,dy:0},{dx:46,dy:0}],def:{res:20},desc:'滑动变阻器（简化为两接线柱）'},
  ammeter:{name:'电流表',pins:[{dx:-42,dy:0},{dx:42,dy:0}],def:{range:0.6},desc:'串联接入，测电流'},
  voltmeter:{name:'电压表',pins:[{dx:-42,dy:0},{dx:42,dy:0}],def:{range:3},desc:'并联接入，测电压'}
};
const LOAD_TYPES=['lamp','resistor','rheostat'];

let state={comps:[],wires:[],sel:null,selWire:null,wireMode:false,wireStart:null,flow:false,seq:1};
let solution={V:[],currents:{},nodeOf:{},nodes:0,ground:0,sourceI:0};
let lastStatus={kind:'',text:''};

const $=s=>document.querySelector(s);
const el=(tag,attrs={})=>{const n=document.createElementNS(NS,tag);for(const k in attrs)n.setAttribute(k,attrs[k]);return n};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

/* ===================== 电路求解（改进节点法） ===================== */
function key(cid,pi){return cid+':'+pi}
function solve(overrides={}){
  const pins=[];
  state.comps.forEach(c=>TYPES[c.type].pins.forEach((p,i)=>pins.push(key(c.id,i))));
  // 导线按 0.01Ω 小电阻建模，不直接合并为同一节点：
  // 这样电源被导线短接时会算出有限的大电流，才能正确报出「短路」。
  const nodeOf={};pins.forEach((k,i)=>nodeOf[k]=i);
  const n=pins.length;

  const bat=state.comps.find(c=>c.type==='battery');
  const ground=bat?nodeOf[key(bat.id,1)]:0;
  const N=n;
  const A=Array.from({length:N},()=>new Float64Array(N+1));
  // 每个节点加极小漏电导到地，避免浮空节点导致矩阵奇异
  for(let i=0;i<n;i++)if(i!==ground)A[i][i]+=1e-9;

  function stampG(na,nb,g){
    if(na!==ground)A[na][na]+=g;
    if(nb!==ground)A[nb][nb]+=g;
    if(na!==ground&&nb!==ground){A[na][nb]-=g;A[nb][na]-=g}
  }
  state.wires.forEach(w=>{
    // 端点被拖到空处(cid 为空)时，这根线一端悬空，不参与导电
    if(w.from.cid===undefined||w.to.cid===undefined)return;
    const a=nodeOf[key(w.from.cid,w.from.pi)],b=nodeOf[key(w.to.cid,w.to.pi)];
    if(a!==undefined&&b!==undefined)stampG(a,b,1/0.01);
  });
  const currents={};
  state.comps.forEach(c=>{
    if(overrides[c.id]?.open)return;
    const a=nodeOf[key(c.id,0)],b=nodeOf[key(c.id,1)];
    let R=0;
    if(c.type==='battery'){
      // 真实电源有内阻：短路时端电压跌落，灯泡才会像课上讲的那样熄灭
      const E=Number(c.props.voltage)||0,Rs=0.1,g=1/Rs;
      stampG(a,b,g);
      if(a!==ground)A[a][N]+=g*E;
      if(b!==ground)A[b][N]-=g*E;
      return;
    }
    else if(c.type==='switch')R=c.props.closed?0.02:Infinity;
    else if(c.type==='ammeter')R=0.02;
    else if(c.type==='voltmeter')R=1e6;
    else if(c.type==='lamp'||c.type==='resistor'||c.type==='rheostat')R=Math.max(0.05,Number(c.props.res)||1);
    if(!isFinite(R)){currents[c.id]=0;return}
    const g=1/R;
    stampG(a,b,g);
  });
  // 高斯消元（部分主元）
  for(let col=0;col<N;col++){
    let piv=col;for(let r=col+1;r<N;r++)if(Math.abs(A[r][col])>Math.abs(A[piv][col]))piv=r;
    if(Math.abs(A[piv][col])<1e-14)continue;
    if(piv!==col){const t=A[piv];A[piv]=A[col];A[col]=t}
    const pv=A[col][col];
    for(let r=col+1;r<N;r++){
      const f=A[r][col]/pv;if(!f)continue;
      for(let k=col;k<=N;k++)A[r][k]-=f*A[col][k];
    }
  }
  const x=new Float64Array(N);
  for(let r=N-1;r>=0;r--){
    if(Math.abs(A[r][r])<1e-14){x[r]=0;continue}
    let s=A[r][N];for(let k=r+1;k<N;k++)s-=A[r][k]*x[k];
    x[r]=s/A[r][r];
  }
  const V=Array.from(x.slice(0,n));
  const volt=(a,b)=>(a===ground?0:V[a])-(b===ground?0:V[b]);
  state.comps.forEach(c=>{
    if(overrides[c.id]?.open){currents[c.id]=0;return}
    const a=nodeOf[key(c.id,0)],b=nodeOf[key(c.id,1)];
    if(c.type==='battery'){
      // 电池向外输出的电流（正值表示放电）
      currents[c.id]=((Number(c.props.voltage)||0)-volt(a,b))/0.1;
    }else if(c.type==='switch'){
      currents[c.id]=c.props.closed?volt(a,b)/0.02:0;
    }else if(c.type==='ammeter')currents[c.id]=volt(a,b)/0.02;
    else if(c.type==='voltmeter')currents[c.id]=volt(a,b)/1e6;
    else {
      const R=Math.max(0.05,Number(c.props.res)||1);
      currents[c.id]=volt(a,b)/R;
    }
  });
  const sourceI=bat?Math.abs(currents[bat.id]||0):0;
  return {V,currents,nodeOf,nodes:n,ground,sourceI,volt};
}

/* ===================== 绘图 ===================== */
function pinPos(c,i){const p=TYPES[c.type].pins[i];return{x:c.x+p.dx,y:c.y+p.dy}}
// 导线端点：接在接线柱上 = {cid,pi}；拖到空处 = {x,y}（悬空，不导电）
function endpointPos(ep){
  if(ep&&ep.cid!==undefined){const c=state.comps.find(x=>x.id===ep.cid);if(c)return pinPos(c,ep.pi)}
  return {x:ep?.x??0,y:ep?.y??0};
}
function endpointAttached(ep){return !!(ep&&ep.cid!==undefined)}
// 找离 (x,y) 最近的接线柱，snapR 为吸附半径
function nearestPin(x,y,snapR){
  let best=null,bd=snapR;
  state.comps.forEach(c=>TYPES[c.type].pins.forEach((p,i)=>{
    const q=pinPos(c,i),d=Math.hypot(q.x-x,q.y-y);
    if(d<bd){bd=d;best={cid:c.id,pi:i}}
  }));
  return best;
}
function compSVG(c,sol){
  const g=el('g',{class:'comp'+(state.sel===c.id?' selected':''),'data-id':c.id,transform:`translate(${c.x},${c.y})`});
  const ink='#17233d',soft='#eef3fb',pri='#2563eb';
  const I=Math.abs(sol.currents[c.id]||0);
  let inner='';
  if(c.type==='battery'){
    inner=`<line x1="-48" y1="0" x2="-32" y2="0" stroke="${ink}" stroke-width="2.5"/>
      <line x1="32" y1="0" x2="48" y2="0" stroke="${ink}" stroke-width="2.5"/>
      <rect x="-32" y="-22" width="64" height="44" rx="6" fill="${soft}" stroke="${ink}" stroke-width="2"/>
      <line x1="13" y1="-16" x2="13" y2="16" stroke="${ink}" stroke-width="3.4"/>
      <line x1="-13" y1="-9" x2="-13" y2="9" stroke="${ink}" stroke-width="5"/>
      <text x="13" y="-28" font-size="13" text-anchor="middle" fill="${ink}">+</text>
      <text x="-13" y="-28" font-size="13" text-anchor="middle" fill="${ink}">−</text>
      <text x="0" y="39" font-size="12" text-anchor="middle" fill="#61708f">${c.props.voltage} V</text>`;
  }else if(c.type==='switch'){
    const line=c.props.closed?`<line x1="-22" y1="0" x2="22" y2="0" stroke="${ink}" stroke-width="3"/>`:`<line x1="-22" y1="0" x2="17" y2="-16" stroke="${ink}" stroke-width="3"/>`;
    inner=`<line x1="-44" y1="0" x2="-22" y2="0" stroke="${ink}" stroke-width="2.5"/><line x1="22" y1="0" x2="44" y2="0" stroke="${ink}" stroke-width="2.5"/>
      <circle cx="-22" cy="0" r="4.5" fill="#fff" stroke="${ink}" stroke-width="2"/><circle cx="22" cy="0" r="4.5" fill="#fff" stroke="${ink}" stroke-width="2"/>${line}
      <text x="0" y="34" font-size="12" text-anchor="middle" fill="#61708f">${c.props.closed?'闭合':'断开'}</text>`;
  }else if(c.type==='lamp'){
    const R=Number(c.props.res)||8.33, P=I*I*R;
    const ratio=clamp(P/(Number(c.props.ratedP)||0.75),0,1.2);
    const on=ratio>0.03;
    const fill=on?`rgba(255,214,80,${clamp(0.35+ratio*0.6,0,1)})`:'#f2f5fa';
    inner=`<line x1="-42" y1="0" x2="-21" y2="0" stroke="${ink}" stroke-width="2.5"/><line x1="21" y1="0" x2="42" y2="0" stroke="${ink}" stroke-width="2.5"/>
      <g class="${ratio>0.45?'glow':''}"><circle cx="0" cy="0" r="21" fill="${fill}" stroke="${ink}" stroke-width="2"/>
      <path d="M-12 -12 L12 12 M12 -12 L-12 12" stroke="${on?'#d97706':'#9aa7bf'}" stroke-width="2.4"/></g>
      <text x="0" y="38" font-size="12" text-anchor="middle" fill="${on?'#b45309':'#61708f'}">${on?'亮 '+Math.round(ratio*100)+'%':'不亮'}</text>`;
  }else if(c.type==='resistor'||c.type==='rheostat'){
    const arrow=c.type==='rheostat'?`<path d="M-12 -30 L12 30" stroke="${pri}" stroke-width="2.2" fill="none"/><path d="M6 30 L12 30 L9 23" stroke="${pri}" stroke-width="2" fill="none"/>`:'';
    inner=`<line x1="-40" y1="0" x2="-26" y2="0" stroke="${ink}" stroke-width="2.5"/><line x1="26" y1="0" x2="40" y2="0" stroke="${ink}" stroke-width="2.5"/>
      <rect x="-26" y="-12" width="52" height="24" rx="3" fill="${soft}" stroke="${ink}" stroke-width="2"/>${arrow}
      <text x="0" y="36" font-size="12" text-anchor="middle" fill="#61708f">${Number(c.props.res).toFixed(1)} Ω</text>`;
  }else{
    const isA=c.type==='ammeter',txt=isA?'A':'V';
    let val='—';
    if(isA)val=(I>=10?I.toFixed(1):I.toFixed(2))+' A';
    else val=(Math.abs(sol.volt(nodePos(c,0),nodePos(c,1)))>=100?sol.volt(nodePos(c,0),nodePos(c,1)).toFixed(0):sol.volt(nodePos(c,0),nodePos(c,1)).toFixed(1))+' V';
    const over=isA?I>Number(c.props.range)+1e-6:Math.abs(sol.volt(nodePos(c,0),nodePos(c,1)))>Number(c.props.range)+1e-6;
    inner=`<line x1="-42" y1="0" x2="-23" y2="0" stroke="${ink}" stroke-width="2.5"/><line x1="23" y1="0" x2="42" y2="0" stroke="${ink}" stroke-width="2.5"/>
      <circle cx="0" cy="0" r="23" fill="#fff" stroke="${over?'#c62828':ink}" stroke-width="2.4"/>
      <text x="0" y="7" font-size="21" font-weight="700" text-anchor="middle" fill="${over?'#c62828':ink}">${txt}</text>
      <text x="0" y="40" font-size="12" text-anchor="middle" fill="${over?'#c62828':'#61708f'}">${val}</text>`;
  }
  g.innerHTML=inner;
  // 透明大命中区：开关本体只有两个小圆和一根线，没有它很难点中
  const padX=window.innerWidth<700?70:58,padY=window.innerWidth<700?52:46;
  g.appendChild(el('rect',{x:-padX,y:-padY,width:padX*2,height:padY*2,fill:'transparent',class:'comp-hit'}));
  if(state.sel===c.id){
    g.appendChild(el('rect',{x:-58,y:-46,width:116,height:92,rx:10,fill:'none',stroke:'#2563eb','stroke-width':1.6,'stroke-dasharray':'5 4','pointer-events':'none'}));
  }
  TYPES[c.type].pins.forEach((p,i)=>{
    const active=state.wireMode||state.wireStart||state.sel===c.id;
    g.appendChild(el('circle',{cx:p.dx,cy:p.dy,r:active?6:5,fill:state.wireStart&&state.wireStart.cid===c.id&&state.wireStart.pi===i?'#f59e0b':'#2563eb',class:'pin'}));
    if(active){
      // 手机上画布会缩到约 1/3，命中区要放大到 28 才有约 10px 的实际点击面积
      const hit=el('circle',{cx:p.dx,cy:p.dy,r:window.innerWidth<700?28:16,class:'pin-hit'});
      hit.addEventListener('pointerdown',e=>{e.stopPropagation();onPin(c.id,i)});
      g.appendChild(hit);
    }
  });
  g.addEventListener('pointerdown',e=>startDrag(e,c.id));
  return g;
}
function nodePos(c,i){return solution.nodeOf[key(c.id,i)]??0}
function render(){
  const board=$('#board');board.innerHTML='';
  const handles=[];
  state.wires.forEach(w=>{
    const p=endpointPos(w.from),q=endpointPos(w.to);
    const isSel=state.selWire===w.id;
    // via 用「两端连线上 t 处的点 + 偏移 (ox,oy)」表示，拖动元件时拐点会跟着走，不会画歪
    let pts=null;
    if(w.via&&w.via.length){
      pts=`${p.x},${p.y} `+w.via.map(v=>{
        // 预设用绝对坐标画标准直角电路图；用户自己连的线用相对偏移，拖动时拐点跟随
        const x=v.x!==undefined?v.x:p.x+(q.x-p.x)*v.t+(v.ox||0);
        const y=v.y!==undefined?v.y:p.y+(q.y-p.y)*v.t+(v.oy||0);
        return `${x},${y}`;
      }).join(' ')+` ${q.x},${q.y}`;
    }
    const tag=pts?'polyline':'line';
    const base=pts?{points:pts,fill:'none'}:{x1:p.x,y1:p.y,x2:q.x,y2:q.y};
    const ln=el(tag,{...base,stroke:isSel?'#f59e0b':'#2563eb','stroke-width':isSel?5:3,'stroke-linecap':'round','stroke-linejoin':'round'});
    board.appendChild(ln);
    if(state.flow){
      const ia=Math.abs(solution.currents[w.from.cid]||0),ib=Math.abs(solution.currents[w.to.cid]||0);
      if(Math.max(ia,ib)>0.01){
        const flow=el(tag,{...base,stroke:'#0891b2','stroke-width':3.4,'stroke-linecap':'round','stroke-linejoin':'round',class:'wire-flow'});
        board.appendChild(flow);
      }
    }
    const hit=el(tag,{...base,class:'wire-hit'});
    hit.addEventListener('pointerdown',e=>{e.stopPropagation();state.selWire=w.id;state.sel=null;render();updateInspector()});
    board.appendChild(hit);
    // 导线两端的拖拽手柄；连线模式下不画，避免挡住接线柱
    if(!state.wireMode&&!state.wireStart)[['from',p],['to',q]].forEach(([side,pos])=>{
      const snap=state.endSnap&&state.endSnap.wid===w.id&&state.endSnap.side===side;
      const h=el('circle',{cx:pos.x,cy:pos.y,r:snap?9:7,
        fill:endpointAttached(w[side])?'#fff':'#fff2c4',
        stroke:snap?'#f59e0b':(isSel?'#f59e0b':'#2563eb'),
        'stroke-width':snap?3:2.2,class:'wire-end'});
      h.addEventListener('pointerdown',e=>{e.stopPropagation();startEndDrag(e,w.id,side)});
      handles.push(h);
    });
  });
  state.comps.forEach(c=>board.appendChild(compSVG(c,solution)));
  handles.forEach(h=>board.appendChild(h));
  if(state.wireStart){
    const c=state.comps.find(x=>x.id===state.wireStart.cid);
    if(c){const p=pinPos(c,state.wireStart.pi);
      board.appendChild(el('circle',{cx:p.x,cy:p.y,r:13,fill:'none',stroke:'#f59e0b','stroke-width':3}));}
  }
}

/* ===================== 交互 ===================== */
let drag=null;
function toBoard(e){const r=$('#board').getBoundingClientRect();return{x:(e.clientX-r.left)/r.width*BOARD.w,y:(e.clientY-r.top)/r.height*BOARD.h}}
function startDrag(e,id){
  if(state.wireMode||state.wireStart)return;
  const c=state.comps.find(x=>x.id===id);if(!c)return;
  state.sel=id;state.selWire=null;
  const p=toBoard(e);drag={id,dx:p.x-c.x,dy:p.y-c.y,moved:false};
  render();updateInspector();
  e.preventDefault();
}
// 导线端点拖动：靠近接线柱吸附，落在空处就断开留在那里
let endDrag=null;
const SNAP_R=window.innerWidth<700?36:26;
function startEndDrag(e,wid,side){
  const w=state.wires.find(x=>x.id===wid);if(!w)return;
  state.sel=null;state.selWire=wid;state.selEnd=side;
  w.via=null; // 端点一动，原来的直角拐点不再适用
  endDrag={wid,side};
  document.body.classList.add('endpoint-drag');
  render();updateInspector();e.preventDefault();
}
document.addEventListener('pointermove',e=>{
  if(endDrag){
    const w=state.wires.find(x=>x.id===endDrag.wid);if(!w)return;
    const p=toBoard(e);
    const snap=nearestPin(p.x,p.y,SNAP_R);
    w[endDrag.side]=snap?{cid:snap.cid,pi:snap.pi}:{x:p.x,y:p.y};
    state.endSnap=snap?{wid:endDrag.wid,side:endDrag.side}:null;
    render();return;
  }
  if(!drag)return;
  const c=state.comps.find(x=>x.id===drag.id);if(!c)return;
  const p=toBoard(e);
  c.x=clamp(p.x-drag.dx,60,BOARD.w-60);c.y=clamp(p.y-drag.dy,50,BOARD.h-50);
  drag.moved=true;render();
});
document.addEventListener('pointerup',()=>{
  if(endDrag){endDrag=null;state.endSnap=null;document.body.classList.remove('endpoint-drag');recalc();return}
  drag=null;
});
function onPin(cid,pi){
  if(!state.wireStart){state.wireStart={cid,pi};render();return}
  const s=state.wireStart;
  if(s.cid===cid&&s.pi===pi){state.wireStart=null;render();return}
  const dup=state.wires.some(w=>(w.from.cid===s.cid&&w.from.pi===s.pi&&w.to.cid===cid&&w.to.pi===pi)||(w.to.cid===s.cid&&w.to.pi===s.pi&&w.from.cid===cid&&w.from.pi===pi));
  if(!dup)state.wires.push({id:'w'+(state.seq++),from:{cid:s.cid,pi:s.pi},to:{cid,pi}});
  state.wireStart=null;state.wireMode=false;state.sel=null;state.selWire=null;
  recalc();
}
function addComp(type,x,y){
  const c={id:'c'+(state.seq++),type,x:x??(120+Math.random()*500),y:y??(100+Math.random()*360),props:JSON.parse(JSON.stringify(TYPES[type].def))};
  state.comps.push(c);state.sel=c.id;state.selWire=null;recalc();
}
// 从面板拿出一根导线：两端悬空，拖两端小圆点去接接线柱
function addLooseWire(x,y){
  // 连续从面板点击时自动错开，避免两根线完全重叠、手柄点不到
  let cx=x??(BOARD.w/2),cy=y??(BOARD.h/2);
  if(x===undefined){
    const taken=state.wires.filter(w=>!endpointAttached(w.from)&&!endpointAttached(w.to));
    cy=clamp(120+(taken.length%4)*95,80,BOARD.h-60);
  }
  const w={id:'w'+(state.seq++),from:{x:cx-55,y:cy},to:{x:cx+55,y:cy},via:null};
  state.wires.push(w);state.sel=null;state.selWire=w.id;state.wireStart=null;
  recalc();return w;
}
function delSel(){
  if(state.selWire){state.wires=state.wires.filter(w=>w.id!==state.selWire);state.selWire=null;recalc();return}
  if(state.sel){
    const id=state.sel;
    state.comps=state.comps.filter(c=>c.id!==id);
    state.wires=state.wires.filter(w=>w.from.cid!==id&&w.to.cid!==id);
    state.sel=null;recalc();
  }
}
document.addEventListener('keydown',e=>{if((e.key==='Delete'||e.key==='Backspace')&&!(e.target.tagName==='INPUT'||e.target.tagName==='SELECT')){e.preventDefault();delSel()}});
$('#board').addEventListener('pointerdown',e=>{if(e.target.id==='board'){state.wireStart=null;state.wireMode=false;state.sel=null;state.selWire=null;render();updateInspector()}});

/* ===================== 属性面板 ===================== */
function updateInspector(){
  const box=$('#inspector');
  const c=state.comps.find(x=>x.id===state.sel);
  if(state.selWire){
    const loose=!endpointAttached(state.wires.find(x=>x.id===state.selWire)?.from)||!endpointAttached(state.wires.find(x=>x.id===state.selWire)?.to);
    box.innerHTML=`<p>已选中一根导线。</p><p class="tip-small">拖动导线两端的小圆点可以改接：靠近接线柱会自动吸附，放到空处就断开并留在那里。${loose?'<b style="color:#b45309">当前有一端悬空，这根导线不导电。</b>':''}</p><button class="btn danger" id="delBtn">删除这根导线</button>`;
    $('#delBtn').onclick=delSel;return;
  }
  if(!c){box.innerHTML='<div class="empty">在画布上点一个元件，这里就能改它的参数。</div>';return}
  const t=TYPES[c.type];let h=`<b style="font-size:16px">${t.name}</b><p class="tip-small">${t.desc}</p>`;
  if(c.type==='battery'){
    h+=`<div class="field"><label>电压</label><select id="pv">${[1.5,3,4.5,6,9].map(v=>`<option value="${v}" ${Number(c.props.voltage)===v?'selected':''}>${v} V</option>`).join('')}</select></div>`;
  }else if(c.type==='switch'){
    h+=`<div class="field"><label>开关状态</label><button class="btn ${c.props.closed?'on':''}" id="ps" style="width:100%">${c.props.closed?'● 闭合（电路通）':'○ 断开（电路断）'}</button></div>`;
  }else if(c.type==='lamp'){
    h+=`<div class="field"><label>灯泡规格</label><select id="pv">${[[2.5,0.75,8.33],[3.8,1.14,12.67]].map(v=>`<option value="${v[2]}" ${Math.abs(Number(c.props.res)-v[2])<0.1?'selected':''}>${v[0]} V / ${(v[1]/v[0]).toFixed(1)} A</option>`).join('')}</select></div>
      <div class="kv"><span>电阻</span><b>${Number(c.props.res).toFixed(2)} Ω</b></div><div class="kv"><span>额定功率</span><b>${Number(c.props.ratedP).toFixed(2)} W</b></div>
      <div class="kv"><span>实际功率</span><b>${(Math.abs(solution.currents[c.id]||0)**2*Number(c.props.res)).toFixed(2)} W</b></div>`;
  }else if(c.type==='resistor'||c.type==='rheostat'){
    const max=c.type==='rheostat'?50:100;
    h+=`<div class="field"><label>阻值 ${Number(c.props.res).toFixed(1)} Ω</label><input type="range" id="pv" min="1" max="${max}" step="1" value="${c.props.res}"></div>`;
  }else if(c.type==='ammeter'){
    h+=`<div class="field"><label>量程</label><select id="pv"><option value="0.6" ${Number(c.props.range)===0.6?'selected':''}>0 ~ 0.6 A</option><option value="3" ${Number(c.props.range)===3?'selected':''}>0 ~ 3 A</option></select></div>
      <div class="kv"><span>当前读数</span><b>${Math.abs(solution.currents[c.id]||0).toFixed(2)} A</b></div>`;
  }else{
    h+=`<div class="field"><label>量程</label><select id="pv"><option value="3" ${Number(c.props.range)===3?'selected':''}>0 ~ 3 V</option><option value="15" ${Number(c.props.range)===15?'selected':''}>0 ~ 15 V</option></select></div>
      <div class="kv"><span>当前读数</span><b>${Math.abs(solution.volt(nodePos(c,0),nodePos(c,1))||0).toFixed(1)} V</b></div>`;
  }
  h+='<div style="margin-top:14px;display:flex;gap:6px"><button class="btn danger" id="delBtn">删除元件</button><button class="btn" id="rotBtn">移动位置</button></div><p class="tip-small">提示：选中灯泡后按 Delete 相当于把它从电路中取下。</p>';
  box.innerHTML=h;
  if($('#pv'))$('#pv').onchange=e=>{
    if(c.type==='lamp'){const v=Number(e.target.value);c.props.res=v;c.props.ratedP=Math.abs(v-8.33)<0.1?0.75:1.14}
    else if(c.type==='resistor'||c.type==='rheostat')c.props.res=Number(e.target.value);
    else c.props[e.target.id==='pv'?(c.type==='battery'?'voltage':'range'):'x']=Number(e.target.value);
    recalc();
  };
  if($('#ps'))$('#ps').onclick=()=>{c.props.closed=!c.props.closed;recalc()};
  $('#delBtn').onclick=delSel;
  $('#rotBtn').onclick=()=>{c.x=clamp(c.x+30,60,BOARD.w-60);recalc()};
}

/* ===================== 分析与状态 ===================== */
function classify(){
  const loads=state.comps.filter(c=>LOAD_TYPES.includes(c.type));
  if(loads.length<2)return loads.length?'单个用电器':'无负载';
  const base=solve();
  const active=loads.filter(c=>Math.abs(base.currents[c.id]||0)>0.01);
  if(active.length<2)return '未形成通路';
  const otherOn=(u,s)=>active.filter(c=>c.id!==u.id).some(c=>Math.abs(s.currents[c.id]||0)>0.01);
  let anyPara=false,anySeries=false;
  active.forEach(u=>{const s=solve({[u.id]:{open:true}});if(otherOn(u,s))anyPara=true;else anySeries=true});
  if(anyPara&&anySeries)return '混联（既有串联又有并联）';
  return anyPara?'并联':'串联';
}
function analyze(){
  solution=solve();
  const bat=state.comps.find(c=>c.type==='battery');
  const lamps=state.comps.filter(c=>c.type==='lamp');
  const Vbat=bat?Number(bat.props.voltage):0;
  const Req=solution.sourceI>1e-6?Vbat/solution.sourceI:Infinity;
  const short=!!bat&&Vbat>0&&Req<1.2&&solution.sourceI>0.2;
  const lit=lamps.filter(c=>Math.abs(solution.currents[c.id]||0)**2*Number(c.props.res)>0.03).length;
  const openSw=state.comps.some(c=>c.type==='switch'&&!c.props.closed);
  const info={bat,lamps,lit,short,Req,sourceI:solution.sourceI,Vbat,type:classify(),openSw};
  let kind='',text='';
  if(!bat){text='先在左边放一个电池，电路要有电源才有电流。'}
  else if(!lamps.length&&!state.comps.some(c=>LOAD_TYPES.includes(c.type))){text='再放一个灯泡或电阻，让电流有东西经过。'}
  else if(short){kind='bad';text='短路警报：电池两端几乎被导线直接连上了，电流过大，灯泡不亮。请删除那根「绕过」灯泡的导线。'}
  else if(openSw&&solution.sourceI<0.005){kind='warn';text='电路是完整的，但开关断着。点开关，把它闭合。'}
  else if(solution.sourceI<0.005){kind='warn';text='没有电流——电路某处没连上，或者没有形成回到电池负极的闭合回路。检查每根导线的两端。'}
  else {kind='ok';text=`通路已接通：电流 ${solution.sourceI.toFixed(2)} A，${lit} 只灯泡发光。当前连接是「${info.type}」。`}
  const am=state.comps.find(c=>c.type==='ammeter');
  if(am&&Math.abs(solution.currents[am.id]||0)>Number(am.props.range)+1e-6){kind='bad';text+=' 电流表超过量程，请选更大的量程或减小电压。'}
  const vm=state.comps.find(c=>c.type==='voltmeter');
  if(vm&&Math.abs(solution.volt(nodePos(vm,0),nodePos(vm,1)))>Number(vm.props.range)+1e-6){kind='warn';text+=' 电压表超过量程，请换用 15 V 档。'}
  info.kind=kind;info.text=text;
  lastStatus=info;
  const badge=$('#badgeCircuit'),btype=$('#badgeType');
  badge.className='badge'+(kind==='ok'?' ok':kind==='bad'?' bad':kind==='warn'?' warn':'');
  badge.textContent=short?'短路':solution.sourceI<0.005?'未通路':'通路';
  btype.textContent=info.type;btype.className='badge '+(info.type.includes('并联')?'ok':'gray');
  const st=$('#status');st.className='status'+(kind?' '+kind:'');st.textContent=text;
  $('#roI').textContent=solution.sourceI.toFixed(2)+' A';
  $('#roU').textContent=Vbat?Vbat.toFixed(1)+' V':'0.0 V';
  const an=$('#analysis');
  an.innerHTML=bat?`<div class="kv"><span>估算总电阻</span><b>${isFinite(Req)?Req.toFixed(1)+' Ω':'断路'}</b></div>
    <div class="kv"><span>连接方式</span><b>${info.type}</b></div>
    <div class="kv"><span>发光灯泡</span><b>${lit} / ${lamps.length}</b></div>
    <p style="margin-top:9px">判断方法：选中一只灯泡按 Delete（相当于取下它），另一只还亮就是并联，一起灭就是串联。</p>`:'搭好电路后，这里会告诉你电流怎么走、属于哪种连接。';
  return info;
}
function recalc(){analyze();render();updateInspector();checkQuests()}

/* ===================== 预设电路 ===================== */
function loadPreset(name){
  state.comps=[];state.wires=[];state.sel=null;state.selWire=null;state.wireStart=null;
  const add=(type,x,y,props={})=>{
    const c={id:'c'+(state.seq++),type,x,y,props:{...JSON.parse(JSON.stringify(TYPES[type].def)),...props}};
    state.comps.push(c);
    return c;
  };
  const wire=(a,pa,b,pb,via=null)=>state.wires.push({id:'w'+(state.seq++),from:{cid:a.id,pi:pa},to:{cid:b.id,pi:pb},via});
  let bat,sw,l1,l2,am,vm;
  // 电池正极在右(pin0)、负极在左(pin1)。预设全部画成教材式方正回路：
  // 主电路在上边一条水平线，并联支路在中间上下分开、右端竖直汇合，
  // 回程沿底部外框绕回左侧负极。所有拐点用绝对坐标，保证横平竖直。
  if(name==='series'||name==='broken'){
    bat=add('battery',150,160,{voltage:3});sw=add('switch',330,160,{closed:name!=='broken'});
    l1=add('lamp',550,160);l2=add('lamp',770,160);
    wire(bat,0,sw,0);wire(sw,1,l1,0);wire(l1,1,l2,0);
    wire(l2,1,bat,1,[{x:880,y:160},{x:880,y:460},{x:102,y:460}]);
  }else if(name==='parallel'){
    bat=add('battery',140,300,{voltage:3});sw=add('switch',340,300);
    l1=add('lamp',700,170);l2=add('lamp',700,430);
    wire(bat,0,sw,0);
    wire(sw,1,l1,0,[{x:470,y:300},{x:470,y:170}]);
    wire(sw,1,l2,0,[{x:470,y:300},{x:470,y:430}]);
    wire(l1,1,l2,1);                                        // 右端竖直汇合母线
    wire(l2,1,bat,1,[{x:840,y:430},{x:840,y:540},{x:92,y:540}]);
  }else if(name==='short'){
    bat=add('battery',200,300,{voltage:3});sw=add('switch',420,300);l1=add('lamp',700,300);
    wire(bat,0,sw,0);wire(sw,1,l1,0);
    wire(l1,1,bat,1,[{x:840,y:300},{x:840,y:540},{x:152,y:540}]); // 正常回程走底部
    wire(bat,0,l1,1,[{x:248,y:100},{x:742,y:100}]);               // 短路导线走顶部，绕过灯泡
    state.shortLoaded=true;
  }else if(name==='measureI'){
    bat=add('battery',140,300,{voltage:3});sw=add('switch',300,300);am=add('ammeter',450,300);
    l1=add('lamp',700,170);l2=add('lamp',700,430);
    wire(bat,0,sw,0);wire(sw,1,am,0);
    wire(am,1,l1,0,[{x:540,y:300},{x:540,y:170}]);
    wire(am,1,l2,0,[{x:540,y:300},{x:540,y:430}]);
    wire(l1,1,l2,1);
    wire(l2,1,bat,1,[{x:840,y:430},{x:840,y:540},{x:92,y:540}]);
  }else if(name==='measureU'){
    bat=add('battery',140,300,{voltage:3});sw=add('switch',300,300);
    l1=add('lamp',660,180);l2=add('lamp',660,430);vm=add('voltmeter',660,80);
    wire(bat,0,sw,0);
    wire(sw,1,l1,0,[{x:470,y:300},{x:470,y:180}]);
    wire(sw,1,l2,0,[{x:470,y:300},{x:470,y:430}]);
    wire(l1,1,l2,1);
    wire(l2,1,bat,1,[{x:820,y:430},{x:820,y:540},{x:92,y:540}]);
    wire(vm,0,l1,0);wire(vm,1,l1,1); // 电压表在灯泡正上方，两根竖线并在灯两端
  }
  state.comps.forEach(c=>state.comps);
  recalc();
  switch(name){
    case 'series':showToast('串联电路已载入：电流只有一条路。点开关试试。');break;
    case 'parallel':showToast('并联电路已载入：电流在开关后分成两路。');break;
    case 'short':showToast('这是一条有短路隐患的电路，请找出并拆除多余导线。');break;
    case 'broken':showToast('开关断开，电路不通。闭合开关看看。');break;
    case 'measureI':showToast('电流表已串在干路上，读数等于两条支路电流之和。');break;
    case 'measureU':showToast('电压表已并联在第一只灯泡两端。');break;
  }
  switchView('lab');
}
let toastT=null;
function showToast(msg){
  const s=$('#status');s.textContent=msg;s.className='status warn';
  clearTimeout(toastT);toastT=setTimeout(()=>{analyze();$('#status').textContent=lastStatus.text;$('#status').className='status'+(lastStatus.kind?' '+lastStatus.kind:'')},2600);
}

/* ===================== 闯关任务 ===================== */
const QUESTS=[
 {id:'q1',title:'让灯泡亮起来',desc:'用电池、开关、灯泡和导线接成一个闭合回路，使灯泡发光。',preset:'series',test:a=>a.lit>=1&&!a.short},
 {id:'q2',title:'搭一个串联电路',desc:'两只灯泡串成一条路：闭合时都亮，断开开关时都灭。',preset:'series',test:a=>a.lamps.length>=2&&a.type==='串联'&&a.lit===2&&!a.short&&!a.openSw},
 {id:'q3',title:'搭一个并联电路',desc:'两只灯泡各走一条路。用断开法验证：取下一只，另一只仍亮。',preset:'parallel',test:a=>a.lamps.length>=2&&a.type==='并联'&&a.lit===2&&!a.short},
 {id:'q4',title:'用电流表测干路电流',desc:'把电流表串在干路上，读数应接近电源总电流。',preset:'measureI',test:a=>{const am=state.comps.find(c=>c.type==='ammeter');return !!am&&a.lit>=2&&Math.abs(Math.abs(solution.currents[am.id]||0)-a.sourceI)<0.05&&!a.short}},
 {id:'q5',title:'用电压表测支路电压',desc:'把电压表并联在灯泡两端，读数应接近那只灯泡的电压。',preset:'measureU',test:a=>{const vm=state.comps.find(c=>c.type==='voltmeter');if(!vm||a.lit<1||a.short)return false;const u=Math.abs(solution.volt(nodePos(vm,0),nodePos(vm,1)));return u>0.5&&a.lamps.some(l=>Math.abs(Math.abs(solution.volt(nodePos(l,0),nodePos(l,1)))-u)<0.2)}},
 {id:'q6',title:'找出并修复短路',desc:'载入短路示例，删掉绕过灯泡的那根导线，让灯泡正常发光。',preset:'short',test:a=>!!state.shortLoaded&&!a.short&&a.lit>=1}
];
function renderQuests(){
  $('#quests').innerHTML=QUESTS.map((q,i)=>`<div class="quest ${state.done?.[q.id]?'done':''}" id="q-${q.id}">
    <div class="qnum">${i+1}</div><div style="flex:1"><h4>${q.title}</h4><p>${q.desc}</p>
    <div class="qtools"><button class="btn" data-load="${q.preset}">载入起始电路</button></div></div>
    <div class="state">${state.done?.[q.id]?'✓ 已完成':'未完成'}</div></div>`).join('');
  document.querySelectorAll('[data-load]').forEach(b=>b.onclick=()=>loadPreset(b.dataset.load));
}
function checkQuests(){
  if(!lastStatus.kind)return;
  state.done=state.done||{};
  QUESTS.forEach(q=>{if(!state.done[q.id]&&q.test(lastStatus))state.done[q.id]=true});
  renderQuests();
}

/* ===================== 讲解页小图 ===================== */
function drawMinis(){
  $('#miniSeries').innerHTML=`<rect x="24" y="70" width="60" height="40" rx="6" fill="#eef3fb" stroke="#17233d" stroke-width="2"/>
    <line x1="84" y1="90" x2="120" y2="90" stroke="#2563eb" stroke-width="3"/>
    <path d="M120 90 L120 40 L250 40" stroke="#2563eb" stroke-width="3" fill="none"/>
    <circle cx="275" cy="40" r="24" fill="#fff8dc" stroke="#17233d" stroke-width="2"/><path d="M262 27 L288 53 M288 27 L262 53" stroke="#d97706" stroke-width="2"/>
    <path d="M299 40 L340 40 L340 130 L120 130 L120 90" stroke="#2563eb" stroke-width="3" fill="none"/>
    <circle cx="275" cy="130" r="24" fill="#fff8dc" stroke="#17233d" stroke-width="2"/><path d="M262 117 L288 143 M288 117 L262 143" stroke="#d97706" stroke-width="2"/>
    <circle cx="120" cy="40" r="5" fill="#f59e0b"/><text x="120" y="28" font-size="14" fill="#b45309" text-anchor="middle">分岔? 没有</text>
    <text x="200" y="170" font-size="14" fill="#15803d" text-anchor="middle">电流只有一条路</text>`;
  $('#miniParallel').innerHTML=`<rect x="24" y="80" width="58" height="40" rx="6" fill="#eef3fb" stroke="#17233d" stroke-width="2"/>
    <path d="M82 100 L120 100 L120 45 L230 45" stroke="#2563eb" stroke-width="3" fill="none"/>
    <path d="M120 100 L120 155 L230 155" stroke="#2563eb" stroke-width="3" fill="none"/>
    <circle cx="255" cy="45" r="22" fill="#fff8dc" stroke="#17233d" stroke-width="2"/><path d="M243 33 L267 57 M267 33 L243 57" stroke="#d97706" stroke-width="2"/>
    <circle cx="255" cy="155" r="22" fill="#fff8dc" stroke="#17233d" stroke-width="2"/><path d="M243 143 L267 167 M267 143 L243 167" stroke="#d97706" stroke-width="2"/>
    <path d="M277 45 L330 45 L330 100 L82 100" stroke="#2563eb" stroke-width="3" fill="none"/>
    <path d="M277 155 L330 155 L330 100" stroke="#2563eb" stroke-width="3" fill="none"/>
    <circle cx="120" cy="100" r="6" fill="#f59e0b"/><circle cx="330" cy="100" r="6" fill="#f59e0b"/>
    <text x="120" y="24" font-size="13" fill="#b45309" text-anchor="middle">分开</text><text x="334" y="24" font-size="13" fill="#b45309" text-anchor="middle">汇合</text>
    <text x="200" y="185" font-size="14" fill="#15803d" text-anchor="middle">两条支路互不影响</text>`;
}

/* ===================== 初始化 ===================== */
function switchView(v){
  document.querySelectorAll('.tab').forEach(b=>b.classList.toggle('on',b.dataset.view===v));
  document.querySelectorAll('.view').forEach(s=>s.classList.toggle('on',s.id==='view-'+v));
  if(v==='lab')setTimeout(()=>{render()},0);
}
document.querySelectorAll('.tab').forEach(b=>b.onclick=()=>switchView(b.dataset.view));
const PALETTE_ICON={
  lamp:'<circle r="15" fill="#fff8dc" stroke="#17233d" stroke-width="2"/><path d="M-9 -9 L9 9 M9 -9 L-9 9" stroke="#d97706" stroke-width="2"/>',
  battery:'<rect x="-22" y="-14" width="44" height="28" rx="3" fill="#eef3fb" stroke="#17233d" stroke-width="2"/><path d="M7 -10 L7 10 M-7 -6 L-7 6" stroke="#17233d" stroke-width="3"/>',
  switch:'<circle cx="-15" r="4" fill="#fff" stroke="#17233d" stroke-width="2"/><circle cx="15" r="4" fill="#fff" stroke="#17233d" stroke-width="2"/><path d="M-15 0 L13 -12" stroke="#17233d" stroke-width="2"/>',
  ammeter:'<circle r="16" fill="#fff" stroke="#17233d" stroke-width="2"/><text y="6" font-size="16" text-anchor="middle" fill="#17233d">A</text>',
  voltmeter:'<circle r="16" fill="#fff" stroke="#17233d" stroke-width="2"/><text y="6" font-size="16" text-anchor="middle" fill="#17233d">V</text>',
  wire:'<line x1="-22" y1="0" x2="22" y2="0" stroke="#2563eb" stroke-width="3"/><circle cx="-22" cy="0" r="4" fill="#fff" stroke="#2563eb" stroke-width="2"/><circle cx="22" cy="0" r="4" fill="#fff" stroke="#2563eb" stroke-width="2"/>'
};
const paletteItems=[...Object.keys(TYPES).map(k=>({type:k,name:TYPES[k].name})),{type:'wire',name:'导线'}];
$('#palette').innerHTML=paletteItems.map(it=>`<div class="pcell" data-type="${it.type}" title="按住拖到画布"><svg width="46" height="30" viewBox="-50 -25 100 50"><g>${PALETTE_ICON[it.type]||'<rect x="-22" y="-9" width="44" height="18" rx="2" fill="#eef3fb" stroke="#17233d" stroke-width="2"/>'}</g></svg><span>${it.name}</span></div>`).join('');
function placeItem(type,x,y){
  if(type==='wire'){addLooseWire(x,y);showToast('已放入一根导线，拖两端小圆点去接接线柱。');return}
  addComp(type,x,y);showToast('已放入'+TYPES[type].name+'，拖动可改变位置。');
}
// 从元件库拖出放置：指针事件，鼠标和触屏通用
let pick=null;
function moveGhost(e){
  if(!pick)return;
  pick.ghost.style.left=e.clientX+'px';
  pick.ghost.style.top=e.clientY+'px';
  const r=$('#board').getBoundingClientRect();
  const inside=e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom;
  $('#board').classList.toggle('drop-active',inside);
}
document.querySelectorAll('.pcell').forEach(b=>{
  b.addEventListener('pointerdown',e=>{
    e.preventDefault();
    const type=b.dataset.type;
    const g=document.createElement('div');
    g.className='palette-ghost';
    g.innerHTML=`<svg width="46" height="30" viewBox="-50 -25 100 50"><g>${PALETTE_ICON[type]||'<rect x="-22" y="-9" width="44" height="18" rx="2" fill="#eef3fb" stroke="#17233d" stroke-width="2"/>'}</g></svg>`;
    document.body.appendChild(g);
    pick={type,ghost:g,startX:e.clientX,startY:e.clientY,moved:false};
    moveGhost(e);
  });
});
document.addEventListener('pointermove',e=>{
  if(!pick)return;
  if(Math.hypot(e.clientX-pick.startX,e.clientY-pick.startY)>5)pick.moved=true;
  moveGhost(e);
});
document.addEventListener('pointerup',e=>{
  if(!pick)return;
  const type=pick.type,moved=pick.moved;
  pick.ghost.remove();
  $('#board').classList.remove('drop-active');
  pick=null;
  const r=$('#board').getBoundingClientRect();
  const inside=e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom;
  if(inside){
    const p=toBoard(e);
    placeItem(type,clamp(p.x,70,BOARD.w-70),clamp(p.y,50,BOARD.h-50));
  }else if(!moved){
    showToast('按住元件拖到画布上放置。');
  }
});
$('#btnWire').onclick=()=>{state.wireMode=!state.wireMode;$('#btnWire').classList.toggle('on',state.wireMode);state.wireStart=null;render();showToast(state.wireMode?'连线模式：依次点两个接线柱。':'已退出连线模式。')};
$('#btnFlow').onclick=()=>{state.flow=!state.flow;$('#btnFlow').classList.toggle('on',state.flow);render()};
$('#btnClear').onclick=()=>{state.comps=[];state.wires=[];state.sel=null;state.selWire=null;state.wireStart=null;state.shortLoaded=false;recalc()};
document.querySelectorAll('[data-preset]').forEach(b=>b.onclick=()=>loadPreset(b.dataset.preset));
drawMinis();renderQuests();recalc();

