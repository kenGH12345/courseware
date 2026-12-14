/* ---- 第一百二十节：两个探究实验的对照功能与回显 ----
 * 参考作品实验一的「闭合开关／调换电源正负极／复位／磁感线／铁屑／四个探针预设」，
 * 实验二的「同时通电／恢复相同条件／三个快捷对照／记录本次对照／清空记录」。
 * 按钮与记录表注入左栏控件区（#controls 之后），右栏仍只保留做中学三步；
 * 画面里的判定卡、A/B 条件、吸起枚数与这里全部读同一份 E.emFrame() 帧。 */
(function(){
  const C=(typeof E!=='undefined'&&E.EM120_EXPLORE)||null;
  const btn=id=>document.getElementById(id);
  const mine=k=>(typeof state!=='undefined')&&!!C&&state.exp===k;
  const active=()=>mine('solenoidDistribution')||mine('electromagnet');
  const frame=kind=>((typeof E!=='undefined'&&E.emFrame)?E.emFrame(kind,state.p,null):null);
  const now=()=>frame(state.exp)?frame(state.exp).em120:null;
  const PRESETS={right:[1.93,0],left:[-1.93,0],above:[0,1.13],inside:[0,0]};
  const COMPARE={same:['small','few','iron','base'],current:['large','few','iron','current'],
    turns:['small','many','iron','turns'],core:['small','few','wood','core']};
  let records=[];
  function syncSelect(k,v){
    const n=document.querySelector('#controls [data-key="'+k+'"]');
    if(n)if(n.tagName==='SELECT')n.value=v;else n.value=Number(v);
  }
  function set(k,v){
    state.p[k]=v;syncSelect(k,v);
    if(typeof recalc==='function')recalc();
    sync();
  }
  function sync(){
    if(!active()){deck(false);return}
    const A=now();if(!A)return;
    /* 深链复原只把参数写进 state.p，不回显下拉；这里按 state.p 补回显。 */
    ['step','winding','current','turns','core','power','showLines','showFilings','preset']
      .forEach(k=>{if(state.p[k]!==undefined)syncSelect(k,state.p[k])});
    deck(true);
    const banner=btn('em120Banner');
    if(banner){banner.textContent=A.compare?A.compare.text:(A.title||'');
      banner.setAttribute('data-em120-banner-valid',A.compare?(A.compare.valid?1:0):1)}
    const head=btn('em120Head');
    if(head)head.textContent=mine('electromagnet')
      ?'A／B 对照 · 转换法（吸起多少）＋控制变量法（每次只改一项）'
      :'教材顺序：铁屑显形状 → 小磁针定方向 → 磁感线核对';
    renderRecords();
  }
  function renderRecords(){
    const body=btn('em120Body');if(!body)return;
    body.innerHTML=records.length?records.map((r,i)=>`<tr data-em120-row="${i+1}">`
      +`<td>${i+1}</td><td>${r.a}</td><td>${r.ap} 枚</td><td>${r.b}</td>`
      +`<td>${r.bp} 枚</td><td>${r.text}</td></tr>`).join('')
      :'<tr><td colspan="6" data-em120-empty="1">还没有记录。设好 A／B 条件后点「记录本次对照」。</td></tr>';
  }
  function record(){
    if(!mine('electromagnet'))return;
    const A=now();if(!A||!A.closed)return;
    if(records.length>=C.strength.maxRecords)records.shift();
    records.push({a:A.a.tag,ap:A.a.pins,b:A.b.tag,bp:A.b.pins,
      text:A.compare.kind==='same'?'条件相同':A.compare.valid?'只改'+A.compare.diffs[0]:'多变量'});
    renderRecords();
  }
  function preset(kind){
    if(!mine('electromagnet'))return;
    const p=COMPARE[kind];if(!p)return;
    state.p.current=p[0];state.p.turns=p[1];state.p.core=p[2];
    state.p.step=p[3];state.p.preset=kind;state.p.power='on';
    ['current','turns','core','step','power','preset'].forEach(k=>syncSelect(k,state.p[k]));
    if(typeof recalc==='function')recalc();
    sync();
  }
  function deck(on){
    const d=btn('em120Deck');if(d)d.style.display=on?'block':'none';
  }
  function build(){
    if(btn('em120Deck'))return;
    const ctl=btn('controls');if(!ctl)return;
    const d=document.createElement('div');d.id='em120Deck';
    d.setAttribute('data-em120-deck','1');
    d.innerHTML='<div id="em120Head" data-em120-head="1"></div>'
      +'<div id="em120Banner" data-em120-banner="1"></div>'
      +'<div id="em120Actions" data-em120-actions="1">'
      +'<button type="button" data-em120-action="preset" data-em120-value="same">恢复相同条件</button>'
      +'<button type="button" data-em120-action="preset" data-em120-value="current">只改电流</button>'
      +'<button type="button" data-em120-action="preset" data-em120-value="turns">只改匝数</button>'
      +'<button type="button" data-em120-action="preset" data-em120-value="core">只改插入的棒</button>'
      +'<button type="button" data-em120-action="record">记录本次对照</button>'
      +'<button type="button" data-em120-action="clear">清空记录</button>'
      +'<button type="button" data-em120-action="power">同时通电／断电</button>'
      +'<button type="button" data-em120-action="lines">磁感线开／关</button>'
      +'<button type="button" data-em120-action="filings">铁屑开／关</button>'
      +'<button type="button" data-em120-action="probe" data-em120-value="right">右端外</button>'
      +'<button type="button" data-em120-action="probe" data-em120-value="left">左端外</button>'
      +'<button type="button" data-em120-action="probe" data-em120-value="above">正上方</button>'
      +'<button type="button" data-em120-action="probe" data-em120-value="inside">内部对比</button>'
      +'</div><table data-em120-record="1"><thead><tr><th>次数</th><th>A：条件</th><th>A 吸起</th>'
      +'<th>B：条件</th><th>B 吸起</th><th>对照判断</th></tr></thead>'
      +'<tbody id="em120Body"></tbody></table>';
    ctl.parentNode.insertBefore(d,ctl.nextSibling);
    d.addEventListener('click',e=>{
      const t=e.target&&e.target.closest?e.target.closest('[data-em120-action]'):null;
      if(!t||!active())return;
      const a=t.getAttribute('data-em120-action'),v=t.getAttribute('data-em120-value');
      if(a==='preset')preset(v);
      else if(a==='record')record();
      else if(a==='clear'){records=[];renderRecords()}
      else if(a==='power')set('power',state.p.power==='off'?'on':'off');
      else if(a==='lines')set('showLines',state.p.showLines==='off'?'on':'off');
      else if(a==='filings')set('showFilings',state.p.showFilings==='off'?'on':'off');
      else if(a==='probe'&&mine('solenoidDistribution'))probe(v);
    });
  }
  function probe(key){
    const p=PRESETS[key];if(!p)return;
    state.p.x=p[0];state.p.y=p[1];state.p.probeKey=key;
    if(typeof recalc==='function')recalc();
    sync();
  }
  /* 深链复原：109 节的 restore() 只对 C.kinds 里那 8 课生效，这两课不在其中，
   * 所以 ?showLines=on&probeKey=above 之类链接以前点了没反应（第九十八节同款真 bug）。
   * 这里只补两课自己的键，不把 109 工具条／判断练习带进来，右栏仍只做中学三步。 */
  function restore(){
    const u=new URLSearchParams(location.search);let changed=false;
    const keys=['step','winding','current','turns','core','power','showLines',
      'showFilings','probeKey','preset','x','y'];
    keys.forEach(k=>{const v=u.get(k);
      if(v!==null&&v!==''&&k!=='exp'){state.p[k]=v;changed=true;}});
    /* 链接只给 probeKey 时按预设把探针摆到那个位置，别让标签和画面不一致。 */
    if(mine('solenoidDistribution')&&u.get('probeKey')&&u.get('x')===null&&u.get('y')===null){
      const p=PRESETS[u.get('probeKey')];
      if(p){state.p.x=p[0];state.p.y=p[1];changed=true}
    }
    /* 链接只给 preset 时按快捷对照补齐 B 的三个条件。 */
    if(mine('electromagnet')&&u.get('preset')&&['current','turns','core'].indexOf(u.get('preset'))>=0
      &&u.get('current')===null&&u.get('turns')===null&&u.get('core')===null){
      const p=COMPARE[u.get('preset')];
      if(p){state.p.current=p[0];state.p.turns=p[1];state.p.core=p[2];changed=true}
    }
    if(changed&&typeof recalc==='function')recalc();
    return changed;
  }
  function boot(){
    if(!C)return;
    build();restore();
    const ctl=btn('controls');
    if(ctl)ctl.addEventListener('input',e=>{
      if(!active()||!e.target||!e.target.dataset||!e.target.dataset.key)return;
      setTimeout(sync,0);
    });
    /* 捕获阶段：宿主的 .comp onpointerdown 会 stopPropagation（第一百一十二节同款）。 */
    const board=btn('board');
    if(board)board.addEventListener('pointerdown',e=>{
      if(!mine('solenoidDistribution')||!e.target||!e.target.closest)return;
      const t=e.target.closest('[data-em118-needle]');
      if(!t)return;
      const key=t.getAttribute('data-em118-needle');
      if(!PRESETS[key])return;
      e.preventDefault();e.stopPropagation();
      probe(key);
    },true);
    document.addEventListener('click',e=>{
      if(e.target&&e.target.closest&&(e.target.closest('[data-exp]')||e.target.closest('#btnReset')))
        setTimeout(sync,90);
    },true);
    sync();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
  window.__EM120__={state:()=>({exp:typeof state!=='undefined'?state.exp:'',p:Object.assign({},state.p)}),
    frame:now,sync,set,preset,record,clear:()=>{records=[];renderRecords()},
    records:()=>records.slice(),presets:()=>PRESETS,compare:()=>COMPARE,config:()=>C};
})();
