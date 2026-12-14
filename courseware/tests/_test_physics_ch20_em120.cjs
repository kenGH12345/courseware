/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 第一百二十节专项：两个教材探究实验参考《探究通电螺线管磁场与电磁铁磁性强弱.html》，
 * 视觉与功能都要落地（ken哥 明确要求「视觉 功能都要参考」）。
 * 改前（_diag_120_gap.cjs 实测）：两课各只有 3~4 个下拉、8 个平面椭圆、0 磁感线虚线、
 *   0 可拖探针、0 A/B 对照、0 记录/判定；参考作品有立体线圈+铁屑+闭合虚线+完整回路+
 *   可拖金色磁针、A/B 并排电磁铁+回形针+控制变量判定+快捷对照+记录表。
 * 判据覆盖：① 生成侧表现与教材边界；② 内核纯函数一帧一份；③ 真人界面逐格、深链、反例。
 * 证据分级：〔教材规范性·人教版 2024 九全 20.2 实验／20.3 探究，强〕；
 *   〔教材配套课件/教学设计·人教版 20.1/20.3，中偏强〕双显影顺序、控制变量法与转换法；
 *   〔外部作品源码·用户提供的 HTML，中〕表现与交互；〔本项目工程判断·弱〕像素与示意量。 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');
const I123=require('./_test_i123_bridge.cjs');
const path=require('path'),fs=require('fs');
global.window=global;
const M=require('../mechanics-engine.js');global.MechanicsEngine=M;
const HERE=__PROJECT_DIR__,f=n=>pathToFileURL(path.join(HERE,n)).href;
const topic=f('物理-电与磁.html'),rd=n=>fs.readFileSync(path.join(HERE,n),'utf8');
const addon=rd('_120_engine_block.js'),rig=rd('_120_rig_block.js'),rig2=rd('_120_strength_block.js');
const blk=rd('_120_lab_block.js'),wire=rd('scripts/_wire_120.py'),host=rd('_97_host_block.js');
const eng=rd('mechanics-engine.js'),els=rd('mechanics-elements.js'),src=rd('力学实验台-分层源码.html');
const engAdd=rd('_109_engine_block.js');
const DELIVERIES=['力学实验台.html','力学-力与测量.html','力学-运动与力.html','力学-压强.html',
  '力学-浮力.html','力学-简单机械.html','物理-物态变化.html','物理-内能.html',
  '物理-长度与时间.html','物理-质量与密度.html','物理-热机.html','物理-电与磁.html',
  '物理-电磁波与通信.html'];
let pass=0,fail=0,pageErrs=[];
const ok=(name,cond,extra='')=>{if(cond){pass++;console.log('PASS '+name)}
  else{fail++;console.log('FAIL '+name+(extra?' | '+String(extra).slice(0,1600):''))}};
const F=(kind,p,u)=>M.emFrame(kind,p||{},u===undefined?null:u);
(async()=>{
  /* ---- 1. 生成侧：表现层、元件实现、接线与教材边界 ---- */
  ok('1.1 内核冻结配置表：两课共用配色、铁屑网格、四个探针预设、A/B 布局、教材基准组与三条快捷对照',
    /const EM120_EXPLORE=Object\.freeze\(/.test(addon)
    &&Object.isFrozen(M.EM120_EXPLORE)
    &&M.EM120_EXPLORE.field.probes.length===4
    &&M.EM120_EXPLORE.strength.presets.length===4
    &&M.EM120_EXPLORE.strength.base.core==='iron'
    &&M.EM120_EXPLORE.strength.maxPins===18
    &&/EM120_EXPLORE,em120Hash/.test(eng));
  ok('1.2 一帧一份：两课几何／铁屑／判定／观察全由内核纯函数算好挂 F.em120，元件层只读不算',
    ['em120Hash','em120Filings','em120Compare','em120Pins','em120Unit','em120Observation','em120Augment']
      .every(k=>new RegExp('function '+k+'\\(').test(addon))
    &&/em120Augment\(kind,q,R,F\)/.test(eng)
    &&/if\(kind!=='solenoidDistribution'&&kind!=='electromagnet'\)return/.test(addon)
    &&!!F('solenoidDistribution',{}).em120&&!!F('electromagnet',{}).em120
    &&!F('solenoidField',{}).em120);
  ok('1.3 ⑤ 表现层整段重画：玻璃板＋铁屑阵列＋复用 118 立体线圈/回路/四磁针＋金色可拖探针＋两张读数卡',
    els.includes('data-em120-glass')&&els.includes('data-em120-filings')
    &&els.includes('em120FilingsParts(O)')&&els.includes('em118CoilParts(O,showCurrent,showMark,O.closed)')
    &&els.includes('em118CircuitParts(O,showCurrent,showMark)')
    &&els.includes('em118NeedleParts(O,showMark)')&&els.includes('em97ProbeParts(px,py,pa')
    &&els.includes('data-em120-order')&&els.includes('data-em120-readout')
    &&els.includes('data-em111-field-line'));
  ok('1.4 ⑥ 表现层整段重画：A/B 两台竖立铁芯＋横向椭圆绕线＋各 18 枚回形针＋相对强弱示意条＋判定卡',
    els.includes('data-em120-unit')&&els.includes('data-em120-turn')
    &&els.includes('data-em120-pin')&&els.includes('data-em120-bars')
    &&els.includes('data-em120-compare')&&els.includes('data-em120-divider')
    &&/function em120Clip\(/.test(rig2)&&/function em120UnitParts\(/.test(rig2)
    &&/function em120CompareParts\(/.test(rig2));
  ok('1.5 教材顺序与边界：默认先看铁屑、磁感线默认不显示，磁感线是假想的虚线、每条一箭头、不进记录表',
    host.includes("showLines:'off'")&&host.includes("showFilings:'on'")
    &&rig.includes('先铁屑显形状 → 放小磁针看方向')
    &&rig.includes('虚线、假想，不是实验长出来的')
    &&/stroke-dasharray="6 4"/.test(els)
    &&M.em118FieldLines(1,1,true,M.em118Strength(1,8,false)).every(L=>L.arrow)
    &&!M.EM_TEXTBOOK.solenoidDistribution.includes('相对强度'));
  /* 剥掉注释再判：内核与画法里那段「不搬清单」本身就是证据分级说明，不是搬进画面的代码。 */
  const strip=s=>s.replace(/\/\*[\s\S]*?\*\//g,'').replace(/\/\/[^\n]*/g,'');
  const seg120=els.slice(els.indexOf('/* ⑤ 探究通电螺线管'),
                         els.indexOf('/* ⑦ 通电导线在磁场中受力'));
  ok('1.6 不搬参考作品的高中定量式与实测读数：无 EARTH_FIELD／偶极场／A 数值／相对强度／指数趋近',
    seg120.length>500
    &&!/EARTH_FIELD|μT|μ₀I|相对强度|magnitude|stepAngle|stepValue|\d+\.\d+ A/.test(strip(rig+rig2+addon))
    &&!/EARTH_FIELD|μ₀I|相对强度 \$\{/.test(strip(seg120))
    &&!/quiz|teacher-guide|live-panel/.test(blk));
  ok('1.7 右栏纯净性：独立块只在左栏控件区注入按钮与记录表，不碰 #inquirySide，深链只补两课',
    blk.includes("ctl.parentNode.insertBefore(d,ctl.nextSibling)")
    &&blk.includes('function restore()')&&blk.includes('data-em120-deck')
    &&!blk.includes('#inquirySide')&&!blk.includes('em120Panel')
    &&/function build\(\)/.test(blk)&&/window\.__EM120__=/.test(blk)
    &&!src.includes('\r\n'));
  ok('1.8 唯一接线入口：先 _wire_118.py 全链、再幂等接 120 内核块与两课画法，最后 _wire_109.py 重打包',
    wire.includes("_wire_118.py")&&wire.includes("_wire_109.py")
    &&wire.includes("'/* ---- 第一百二十节'")&&wire.includes('_120_lab_block.js')
    &&/sync 120 rig/.test(wire)&&/wire 120 engine export/.test(wire)
    &&wire.includes('data-em120-filings'),'接线');
  ok('1.8b 导出与 linkKeys 真值：120 纯函数进了正式内核，新增键在 probeKey 之前',
    /EM120_EXPLORE,em120Hash,em120Filings,em120Compare,em120Pins,em120Unit,em120Observation,em120Augment/.test(eng)
    &&/'showLines','showFilings','preset','probeKey'\],/.test(engAdd)
    &&DELIVERIES.length===13&&DELIVERIES.every(n=>{const t=rd(n);
      return t.includes('__EM120__')&&t.includes('EM120_EXPLORE')&&t.includes('data-em120-filings')}));

  /* ---- 2. 内核：一份帧的纯函数与教材逻辑 ---- */
  ok('2.1 参数净化：两课新键落回合法值，旧教材四步与旧枚举一字不动',
    (()=>{const A=M.emParams('solenoidDistribution',{showLines:'x',showFilings:'x',probeKey:'x',x:99,y:-99}),
      B=M.emParams('electromagnet',{power:'x',preset:'x'});
      return A.showLines==='off'&&A.showFilings==='on'&&A.probeKey==='right'
        &&A.x===M.EM109_EXPLORE.xMax&&A.y===M.EM109_EXPLORE.yMin
        &&A.step==='filings'&&A.winding==='a'&&A.current==='ccw'
        &&B.power==='on'&&B.preset==='same'&&B.core==='iron'&&B.step==='base';})());
  ok('2.2 铁屑角度取 118 磁感线几何：通电沿场方向、断电无规则但同一帧稳定、换向翻转、显示开关生效',
    (()=>{const a=F('solenoidDistribution',{}).em120,
      b=F('solenoidDistribution',{current:'cw'}).em120,
      c=F('solenoidDistribution',{power:'off'}).em120,
      d=F('solenoidDistribution',{showFilings:'off'}).em120,
      e=F('solenoidDistribution',{}).em120;
      return a.filings.length>100&&d.filings.length===0
        &&c.filings.length===a.filings.length
        &&c.filings.every((f,i)=>f.x===a.filings[i].x&&f.a!==a.filings[i].a)
        &&a.filings.every((f,i)=>f.a===e.filings[i].a)
        &&a.filings.some((f,i)=>Math.abs(f.a-b.filings[i].a)>30)
        &&a.filings.every(f=>f.a>=0&&f.a<=360&&f.len>=4&&f.len<=9);})());
  ok('2.3 磁感线开关与教材顺序：默认 0 条，打开后 8 条闭合虚线＋管内 1 条，断电一根不画',
    (()=>{const a=F('solenoidDistribution',{}),b=F('solenoidDistribution',{showLines:'on'}),
      c=F('solenoidDistribution',{showLines:'on',power:'off'});
      return a.em120.field.length===0&&b.em120.field.length===8
        &&b.em120.field.every(L=>L.d.startsWith('M 462 236')&&L.arrow)
        &&b.em120.inner.show===true&&c.em120.field.length===0
        &&b.em120.field.map(L=>L.layer).join()==='0,0,1,1,2,2,3,3';})());
  ok('2.4 公共金色探针与画面同源：四个预设角度按 118 磁感线切线、换向翻转、断电无确定方向',
    (()=>{const A=k=>F('solenoidDistribution',{probeKey:k,x:{right:1.93,left:-1.93,above:0,inside:0}[k],
      y:{right:0,left:0,above:1.13,inside:0}[k]}).em120.probe;
      const r=A('right'),l=A('left'),u=A('above'),i=A('inside');
      return Math.abs(r.angle-0)<3&&Math.abs(l.angle-0)<3
        &&Math.abs(u.angle-180)<6&&Math.abs(i.angle-0)<3
        &&F('solenoidDistribution',{current:'cw'}).em120.probe.angle===180
        &&F('solenoidDistribution',{power:'off'}).em120.probe.angle===null
        &&Math.abs(F('solenoidDistribution',{}).em120.probe.angle-0)<3;})());
  ok('2.5 控制变量判定：条件相同＝对照起点／只改一项＝可判断／同时改多项＝不能下结论',
    (()=>{const A=M.EM120_EXPLORE.strength.base,
      c=(p)=>M.em120Compare(A,p,12,12);
      return c({current:'small',turns:'few',core:'iron'}).kind==='same'
        &&c({current:'large',turns:'few',core:'iron'}).kind==='电流'
        &&c({current:'small',turns:'many',core:'iron'}).kind==='匝数'
        &&c({current:'small',turns:'few',core:'wood'}).kind==='插入的棒'
        &&c({current:'large',turns:'many',core:'wood'}).valid===false
        &&c({current:'large',turns:'many',core:'wood'}).diffs.join()==='电流,匝数,插入的棒'
        &&c({current:'large',turns:'many',core:'wood'}).text.includes('不能仅据此判断');})());
  ok('2.6 A/B 读数与画面同源：针数封顶 18、与 F.pins 相位动画同向、条件相同则枚数相同、断电全落',
    (()=>{const a=F('electromagnet',{}).em120,
      b=F('electromagnet',{current:'large'}).em120,
      c=F('electromagnet',{power:'off'},0.5).em120,
      d=F('electromagnet',{power:'off'}).em120,
      e=F('electromagnet',{},0),g=F('electromagnet',{},1),
      mx=M.EM120_EXPLORE.strength.maxPins;
      /* emFrame 第三参是时间 u，静止帧 u=null→ph=1；判「相位动画同向」要按 u=0→u=1→静止帧递增。 */
      return a.pinsA===a.pinsB&&a.compare.kind==='same'
        &&b.pinsB>a.pinsA&&b.pinsB<=mx&&b.compare.kind==='电流'
        &&c.pinsB===0&&d.pinsB===0
        &&[a,b].every(x=>x.pinsA<=mx&&x.pinsB<=mx)
        &&e.em120.pinsB<=g.em120.pinsB&&g.em120.pinsB<=a.pinsB
        &&a.pinsB===Math.round(M.emcl(F('electromagnet',{}).pins,0,mx));})());
  ok('2.7 教材结论与记录表不给定量值：A/B 吸起枚数是示意量、不给 A／相对强度／B 数值',
    !/μT|(?<![A-Za-z])B=|相对强度|磁感应强度|\d+\.\d+ A/.test(F('electromagnet',{}).em120.observation)
    &&F('electromagnet',{}).em120.observation.includes('转换法')
    &&F('electromagnet',{}).em120.observation.includes('控制变量法')
    &&F('solenoidDistribution',{}).em120.observation.includes('铁屑没有 N/S 标记'));
  /* 放大复核收口：只改电流时画面 A 12／B 18，状态栏、读数卡、做中学记录表不能再写旧单组 24 枚。 */
  ok('2.8 状态栏／读数卡／记录表与 A/B 画面同源：不再出现旧单组 24 枚',
    (()=>{const f=F('electromagnet',{current:'large'}),
      ro=M.emReadout('electromagnet',f.rig,f),rec=M.emRecord('electromagnet',f),
      so=M.emSolve('electromagnet',{current:'large'}),
      off=F('electromagnet',{power:'off'}),
      roOff=M.emReadout('electromagnet',off.rig,off);
      return ro['A 吸起 / 枚（示意）']===12&&ro['B 吸起 / 枚（示意）']===18
        &&Object.keys(ro).length===3&&rec['吸起大头针 / 示意']===18
        &&so.text.includes('A（教材基准组）吸起 12 枚、B（当前组）吸起 18 枚')
        &&!so.text.includes('24 枚')
        &&roOff['A 吸起 / 枚（示意）']===0&&roOff['B 吸起 / 枚（示意）']===0
        &&M.emSolve('electromagnet',{power:'off'}).text.includes('都落回托盘');})());

  /* ---- 3. 真人界面逐格 ---- */
  const br=await chromium.launch();
  const ctx=await br.newContext({viewport:{width:1440,height:1050}});
  await ctx.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
  const p=await ctx.newPage();
  p.on('pageerror',e=>pageErrs.push(e.message));
  p.on('console',m=>{if(m.type()==='error')pageErrs.push(m.message)});
  const open=async u=>{await p.goto(u);await p.waitForTimeout(600)};
  const snap=()=>p.evaluate(()=>{
    const q=s=>document.querySelector(s),B=q('#board'),
      A=window.__EM120__?window.__EM120__.frame():null,
      ts=[...B.querySelectorAll('text')].map(t=>({s:t.textContent.trim(),b:t.getBBox()})).filter(x=>x.s),hit=[];
    for(let i=0;i<ts.length;i++)for(let j=i+1;j<ts.length;j++){
      const a=ts[i].b,c=ts[j].b,w=Math.min(a.x+a.width,c.x+c.width)-Math.max(a.x,c.x),
        h=Math.min(a.y+a.height,c.y+c.height)-Math.max(a.y,c.y);
      if(w>1&&h>1)hit.push(ts[i].s+' × '+ts[j].s);}
    return {exp:state.exp,p:{...state.p},
      parts:{filings:B.querySelectorAll('[data-em120-filing]').length,
        dashed:B.querySelectorAll('[data-em111-field-line]').length,
        needles:B.querySelectorAll('[data-em118-needle]').length,probe:!!q('[data-em109-hit]'),
        readout:q('[data-em120-readout]')?.getAttribute('data-em120-probe-n'),
        units:[...B.querySelectorAll('[data-em120-unit]')].map(n=>+n.getAttribute('data-em120-unit-pins')),
        bars:[...B.querySelectorAll('[data-em120-bars]')].map(n=>+n.getAttribute('data-em120-bars-n')),
        pinsUp:B.querySelectorAll('[data-em120-pin="1"]').length,
        compare:q('[data-em120-compare]')?.getAttribute('data-em120-compare-kind'),
        compareValid:q('[data-em120-compare]')?.getAttribute('data-em120-compare-valid'),
        glass:!!q('[data-em120-glass] text'),order:!!q('[data-em120-order]'),
        deck:!!q('#em120Deck'),banner:q('#em120Banner')?.textContent,
        rows:q('#em120Body')?q('#em120Body').querySelectorAll('tr[data-em120-row]').length:0,
        side:(q('#inquirySide')?.textContent||'').replace(/\s+/g,' ')},
      api:A?{closed:A.closed,showLines:A.showLines,showFilings:A.showFilings,
        probeAngle:A.probe?A.probe.angle:null,poleR:A.poleR,
        compare:A.compare?{valid:A.compare.valid,kind:A.compare.kind,text:A.compare.text}:null,
        pinsA:A.pinsA,pinsB:A.pinsB}:null,hit:hit.length};});
  const pick=async(k,v)=>{if(await I123(p,k,v)){await p.waitForTimeout(210);return}await p.selectOption('#controls select[data-key="'+k+'"]',v);await p.waitForTimeout(220)};
  const act=async(a,v)=>{await p.click('[data-em120-action="'+a+'"]'+(v?'[data-em120-value="'+v+'"]':''));
    await p.waitForTimeout(220)};

  await open(topic+'?exp=solenoidDistribution');let s=await snap();
  ok('3.1 默认首屏把参考作品实验一表现搬进来了：129 粒铁屑／立体线圈／回路／4 磁针／金色探针／两张卡，0 相压',
    s.exp==='solenoidDistribution'&&s.parts.filings>100&&s.parts.dashed===0
    &&s.parts.needles===4&&s.parts.probe&&s.parts.glass&&s.parts.order
    &&s.parts.deck&&s.api.showLines===false&&s.api.showFilings===true
    &&s.parts.readout==='0°'&&s.hit===0,JSON.stringify(s.parts));
  await act('lines');s=await snap();
  ok('3.2 打开磁感线：8 条闭合虚线＋管内 1 条＋装置场，全部 6 4 虚线、带方向箭头，铁屑仍在',
    s.parts.dashed>=9&&s.parts.filings>100&&s.api.showLines===true&&s.hit===0
    &&await p.evaluate(()=>[...document.querySelectorAll('[data-em111-field-line]')]
      .every(n=>n.getAttribute('stroke-dasharray')==='6 4')),JSON.stringify(s.parts));
  const note120=await p.evaluate(()=>document.querySelector('#board').textContent);
  ok('3.2b 本课磁感线标注不串 118 课的强弱语义：写「外部 N→S」，不写「越密＝越强」',
    note120.includes('磁感线（虚线，假想）· 外部 N→S')&&!note120.includes('越密＝越强')
    &&note120.includes('不是实验长出来的'),note120.slice(0,140));
  await act('filings');s=await snap();
  ok('3.3 关铁屑：短线全收、磁感线与装置不收，两个开关各自独立',
    s.parts.filings===0&&s.parts.dashed>=9&&s.parts.needles===4&&s.hit===0);
  await act('filings');
  const pr=[];
  for(const k of ['right','left','above','inside']){
    await act('probe',k);const x=await snap();
    pr.push([k,x.api.probeAngle,x.parts.readout,x.hit,x.p.probeKey]);}
  ok('3.4 四个探针预设与画面／读数条同源：右端外与左端外向右、正上方向左、内部向右，0 相压',
    pr.every(r=>r[4]===r[0]&&r[2]===(r[1]===null?'无确定方向':r[1]+'°')&&r[3]===0)
    &&Math.abs(pr[0][1])<3&&Math.abs(pr[1][1])<3&&Math.abs(pr[2][1]-180)<6
    &&Math.abs(pr[3][1])<3,JSON.stringify(pr));
  await pick('current','cw');s=await snap();
  ok('3.5 只改电流方向：右端变 S 极、探针方向翻转、铁屑与磁感线同源、0 相压',
    s.api.poleR==='S'&&s.api.probeAngle===180&&s.parts.filings>100&&s.hit===0,
    JSON.stringify({pole:s.api.poleR,ang:s.api.probeAngle}));
  await pick('winding','b');s=await snap();
  ok('3.6 只改绕线方向：极性再次对调，教材四步仍可走完',
    s.api.poleR==='N'&&s.p.winding==='b'&&s.hit===0);
  await pick('power','off');s=await snap();
  ok('3.7 断电：磁感线一根不画、探针「无确定方向」、铁屑仍是无规则取向',
    s.parts.dashed===0&&s.parts.readout==='无确定方向'&&s.api.probeAngle===null
    &&s.parts.filings>100&&s.hit===0);
  await open(topic+'?exp=solenoidDistribution&showLines=on&showFilings=off&probeKey=above&power=off');s=await snap();
  ok('3.8 实验一深链复原：显示开关／探针预设／通断都落回同一份帧，且下拉回显不丢',
    s.p.showLines==='on'&&s.p.showFilings==='off'&&s.p.probeKey==='above'
    &&s.api.showLines===true&&s.api.showFilings===false&&s.api.closed===false
    &&s.parts.filings===0&&s.parts.dashed===0&&s.hit===0,
    JSON.stringify({p:s.p,api:s.api}));

  await open(topic+'?exp=electromagnet');s=await snap();
  ok('3.9 默认首屏把参考作品实验二表现搬进来了：A/B 两台＋两台铁芯绕线＋36 枚回形针＋两张示意条＋判定卡',
    s.parts.units.length===2&&s.parts.units.join()==='12,12'
    &&s.parts.pinsUp===24&&s.parts.bars.join()==='2,2'
    &&s.parts.compare==='same'&&s.api.compare.valid===true
    &&s.parts.deck&&s.parts.rows===0&&s.hit===0,JSON.stringify(s.parts));
  const pres=[];
  for(const k of ['current','turns','core']){await act('preset',k);const x=await snap();
    pres.push([k,x.api.compare.kind,x.api.compare.valid,x.api.pinsA,x.api.pinsB,
      x.parts.units.join(),x.parts.pinsUp,x.parts.bars.join(),x.parts.compare,
      x.parts.compareValid,x.hit]);}
  ok('3.10 三个快捷对照各自只改一项：判定有效、A/B 针数与画面亮起的回形针、示意条、判定卡全同源',
    pres.every(r=>r[2]===true&&r[3]<18&&r[4]<=18&&r[5]===r[3]+','+r[4]
      &&r[6]===r[3]+r[4]&&r[9]==='1'&&r[10]===0)
    &&pres[0][1]==='电流'&&pres[1][1]==='匝数'&&pres[2][1]==='插入的棒'
    &&pres[0][4]>pres[0][3]&&pres[2][4]<pres[2][3],JSON.stringify(pres));
  await act('preset','current');
  const ui=await p.evaluate(()=>({status:document.querySelector('#status')?.textContent||'',
    readout:document.querySelector('#readout')?.textContent||''}));
  ok('3.10b 真人状态栏与读数卡也读 A/B 同源枚数：A 12、B 18，不再写 24 枚',
    ui.status.includes('A（教材基准组）吸起 12 枚')&&ui.status.includes('B（当前组）吸起 18 枚')
    &&!ui.status.includes('24 枚')&&ui.readout.includes('A 吸起 / 枚（示意）12')
    &&ui.readout.includes('B 吸起 / 枚（示意）18'),JSON.stringify(ui));
  await pick('turns','many');s=await snap();
  ok('3.11 同时改多项给黄色提示：判定卡与横幅都写「不能仅据此判断」，valid=0，其余画面不动',
    s.api.compare.valid===false&&s.api.compare.kind==='multi'
    &&s.parts.compareValid==='0'&&String(s.parts.banner).includes('不能仅据此判断')
    &&s.parts.units.length===2&&s.hit===0,JSON.stringify({api:s.api.compare,banner:s.parts.banner}));
  await act('preset','same');await act('record');s=await snap();
  ok('3.12 记录本次对照：记录表新增一行且写清条件／枚数／判断，清空后回到空表',
    s.parts.rows===1&&await (async()=>{const t=await p.locator('#em120Body tr[data-em120-row]').innerText();
      return t.includes('12 枚')&&t.includes('条件相同')})()
    &&await (async()=>{await act('clear');return (await snap()).parts.rows===0})());
  await act('power');s=await snap();
  ok('3.13 同时断电：A/B 都 0 枚、回形针全落回托盘、示意条与判定保留',
    s.api.pinsA===0&&s.api.pinsB===0&&s.parts.pinsUp===0
    &&s.parts.bars.join()==='0,0'&&s.parts.units.join()==='0,0'&&s.hit===0);
  await open(topic+'?exp=electromagnet&power=off&current=large&turns=many&core=wood');s=await snap();
  ok('3.14 实验二深链复原：断电＋同时改多项＋控件回显，判定与画面同源',
    s.p.power==='off'&&s.p.current==='large'&&s.p.turns==='many'&&s.p.core==='wood'
    &&s.api.compare.kind==='multi'&&s.api.compare.valid===false
    &&s.parts.compare==='multi'&&s.parts.pinsUp===0&&s.hit===0,JSON.stringify({p:s.p,api:s.api}));
  /* 全范围网格：通断 × 电流 × 匝数 × 插入的棒 × 步骤，0 相压 0 页面错误 */
  const grid=[];
  for(const power of ['on','off'])for(const cur of ['small','large'])
    for(const turns of ['few','many'])for(const core of ['wood','copper','iron']){
      await open(topic+'?exp=electromagnet&power='+power+'&current='+cur+'&turns='+turns+'&core='+core);
      const x=await snap();grid.push([power,cur,turns,core,x.parts.units.join(),x.parts.pinsUp,
        x.api.compare.valid,x.hit]);}
  ok('3.15 24 组全范围网格：针数始终与画面同源、判定不报错、0 相压',
    grid.length===24&&grid.every(r=>typeof r[6]==='boolean')
    &&grid.every(r=>r[5]===r[4].split(',').reduce((a,b)=>a+ +b,0)&&r[7]===0),
    JSON.stringify(grid.filter(r=>typeof r[6]!=='boolean'
      ||r[5]!==r[4].split(',').reduce((a,b)=>a+ +b,0)||r[7]!==0).slice(0,6)));
  /* 反例课：不该出现 120 的装置、控件与记录表 */
  const counter=[];
  for(const e of ['solenoidField','oersted','coilTwist']){
    await open(topic+'?exp='+e);const x=await snap();
    counter.push([e,x.parts.filings,x.parts.units.length,x.parts.deck,
      await p.evaluate(()=>document.querySelector('#em120Deck')?.style.display),x.hit]);}
  ok('3.16 三个反例课不出现 120 装置与控件：铁屑阵列/两台电磁铁/记录面板都不串课',
    counter.every(r=>r[1]===0&&r[2]===0&&r[4]==='none'&&r[5]===0),JSON.stringify(counter));
  await open(topic+'?exp=solenoidField&marks=field');
  const note118=await p.evaluate(()=>document.querySelector('#board').textContent);
  ok('3.16b 118 课强弱标注不退化：仍写「越密＝越强（示意）」，只有 120 课换成本课标注',
    note118.includes('越密＝越强（示意）')&&note118.includes('外部 N→S'),note118.slice(0,140));
  ok('3.17 右栏仍只做中学三步，两个新实验的左栏控件与记录表不进右栏',
    (await open(topic+'?exp=electromagnet'),(await snap()).parts.side.includes('做中学 · 三步'))
    &&!(await p.evaluate(()=>document.querySelector('#inquirySide')?.innerHTML||''))
      .includes('em120Deck'));
  ok('3.18 全程 0 页面错误',pageErrs.length===0,JSON.stringify(pageErrs));
  console.log(`==== 第一百二十节专项：${pass} PASS / ${fail} FAIL ====`);
  await br.close();process.exit(fail?1:0);
})();
