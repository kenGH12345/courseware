/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 第一百零九节专项（ken哥 给四个 seesciencelab.com 页面，要求「内容 表现 功能代码都参考」）：
 * 改前审核（_audit_em97_physics.cjs / _diag_em97_physics.cjs）：内核定性关系基本对，
 * 15 条符合 / 8 条需修，问题集中在画面表现与控件；参考站功能骨架（纯函数分层、拖拽探测、
 * 显示复选、同点记录、链接参数、判断练习）本地一件都没有。
 * 判据覆盖：① 功能骨架迁移且守住初中内容边界；② 8 处物理表现回补；
 * ③ 真人界面拖拽／方向键／复选／记录／练习／链接真能用；④ 旧课零退化、0 页面错误。
 * 证据：〔教材规范性·人教版 2024 九全 20.1/20.2/20.4/20.6，强〕仍是初中定性结论；
 * 〔厂商作品源码·seesciencelab.com/magnetic-field、/oersted-solenoid、/electric-motor、
 *   /electromagnetic-induction，经验总结，中〕只借代码骨架与交互模式；
 * 〔本项目工程判断·弱〕坐标、步长、格点、逐帧时长一律课堂示意量。
 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');
const I123=require('./_test_i123_bridge.cjs');
const path=require('path'),fs=require('fs');
global.window=global;
const M=require('../mechanics-engine.js');global.MechanicsEngine=M;
const HERE=__PROJECT_DIR__;
const f=n=>pathToFileURL(path.join(HERE,n)).href;
const topic=f('物理-电与磁.html');
const rd=n=>fs.readFileSync(path.join(HERE,n),'utf8');
const engAdd=rd('_109_engine_block.js'),eng=rd('_97_engine_block.js');
const ele=rd('_97_elements_block.js'),host=rd('_97_host_block.js'),blk=rd('_109_explore_block.js');
const src=rd('力学实验台-分层源码.html');
const DELIVERIES=['力学实验台.html','力学-力与测量.html','力学-运动与力.html','力学-压强.html',
  '力学-浮力.html','力学-简单机械.html','物理-物态变化.html','物理-内能.html',
  '物理-长度与时间.html','物理-质量与密度.html','物理-热机.html','物理-电与磁.html',
  '物理-电磁波与通信.html'];
let pass=0,fail=0,pageErrs=[];
const ok=(name,cond,extra='')=>{if(cond){pass++;console.log('PASS '+name)}
  else{fail++;console.log('FAIL '+name+(extra?' | '+String(extra).slice(0,700):''))}};
const R=(k,o)=>M.emFrame(k,M.emParams(k,o),null);
const PHYS=(k,o)=>M.emPhysics(k,M.emParams(k,o));

(async()=>{
  /* ---- 1. 生成侧：参考站的功能骨架，不是它的高中定量内容 ---- */
  ok('1.1 内核按参考站 field.js 分层：clean/inside/relocate/field/trace/lines/grid 全是纯函数，再交给 em109Augment 一帧一份',
    ['EM109_EXPLORE','function em109Clean','function em109FieldVector','function em109ProbeAngle',
     'function em109Inside','function em109Relocate','function em109Trace','function em109FieldLines',
     'function em109Grid','function em109Augment'].every(x=>engAdd.includes(x))
    &&/if\(typeof em109Augment==='function'\)em109Augment\(kind,q,R,F\);/.test(eng)
    &&/F.readout=emReadout\(kind,R,F\)/.test(eng));
  ok('1.2 磁感线是中点法沿场方向积分 + 对称撒种双向追踪，不是放射状螺旋',
    /* 第一百一十节等价迁移：撒种循环改写成局部 T()，物理方法不变；另加三场景条数判据。 */
    /中点法沿场方向积分/.test(engAdd)&&/T\(0,s\*sy,-1\)\.reverse\(\)/.test(engAdd)
    &&/mx=x\+h\*\(b\.x\/b\.m\)\/2,my=y\+h\*\(b\.y\/b\.m\)\/2/.test(engAdd)
    &&M.em109FieldLines(false).length===12
    &&M.em109FieldLines(false,'horseshoe').length===8
    &&M.em109FieldLines(false,'earth').length===12
    &&M.em109FieldLines(false).every(l=>l.length>5));
  ok('1.3 参考站 main.js 的 state→solve→update 单向流、拖拽／方向键、显示复选、同点记录、链接参数、__model 都落地',
    /const C=\(typeof E!=='undefined'&&E\.EM109_EXPLORE\)\|\|null/.test(blk)
    &&/C\.kinds\.indexOf\(state\.exp\)>=0/.test(blk)
    &&M.EM109_EXPLORE.kinds.length>=3
    &&/addEventListener\('pointerdown'/.test(blk)&&/addEventListener\('keydown'/.test(blk)
    &&/ArrowLeft:\[-C\.step,0\]/.test(blk)&&/function link\(\)/.test(blk)
    &&/function record\(\)/.test(blk)&&/window\.__EM109__=/.test(blk)
    &&/searchParams\.set/.test(blk)&&/state\.p\.x=Number\(rel\.x\.toFixed\(2\)\)/.test(blk));
  ok('1.4 审核修正：宿主没有裸 em109Clean，必须走 E（内核导出），否则拖进磁体画面被推开、右栏还在原点',
    /typeof E\.em109Clean==='function'/.test(blk)&&/typeof E\.em109Relocate==='function'/.test(blk)
    &&!/typeof em109Clean==='function'\)\?em109Clean\(/.test(blk)
    &&/EM109_EXPLORE,EM109_QUIZ,em109Clean/.test(rd('mechanics-engine.js')));
  ok('1.5 判断练习借 motor.js/induct.js 题库结构：题目、选项、答案、解释都在内核，且题目全是初中定性结论',
    /const EM109_QUIZ=Object\.freeze/.test(engAdd)&&/function em109Quiz\(id\)/.test(engAdd)
    &&M.EM109_QUIZ.length>=6&&M.EM109_QUIZ.every(q=>q.o.length>=3&&q.e.length>12&&q.a<q.o.length)
    &&!/EM109_QUIZ/.test(host)&&!/em109Quiz\(/.test(blk));
  ok('1.6 内容边界：参考站的高中定量内容只作「拓展」说明，不进教材结论／记录表／结论闸门',
    /明确不搬/.test(engAdd)&&/B=μ₀I\/\(2πr\)/.test(engAdd)&&/E=BLv/.test(engAdd)
    &&/拓展，不要求初中掌握/.test(blk)
    &&!/楞次定律|μT|磁通量|E=BLv|B=μ₀/.test(host)
    &&!/EM109_QUIZ|em109Quiz/.test(rd('初中物理实验室.html')));
  ok('1.7 独立块不改公共调度，且在 InquiryCore.init 之后追加；13 份交付同源、分层源码仍 LF',
    !/function labTick|function paintStep|InquiryCore\.init\(/.test(blk)
    &&src.indexOf('第一百零九节：参考站交互骨架')>src.indexOf('InquiryCore.init({')
    &&!src.includes('\r\n')&&DELIVERIES.length===13
    &&DELIVERIES.every(n=>{const s=rd(n);return s.includes('__EM109__')&&s.includes('EM109_QUIZ')
      &&s.includes('data-em109-lines')&&s.includes('function b99Frame(')
      &&s.includes('const B99_GUESS_TABLE=');}));
  ok('1.8 宿主按参考站给新自变量与操作提示，不把新交互藏起来',
    /'left','向左切割'/.test(host)&&/'right','向右切割'/.test(host)
    &&/直接拖动画面上的金色探针或聚焦画面用方向键移动，磁体内不可探测/.test(host));

  /* ---- 2. 内核与元件层：物理规律审核的 8 处回补 ---- */
  ok('2.1 探针角度与第九十七节 emDipoleAngle 同源；对调磁极只转 180°，不再多乘一次符号',
    (()=>{const a=M.em109ProbeAngle(1.5,0.9,false),b=M.em109ProbeAngle(1.5,0.9,true);
      return Math.abs(Math.abs(a-b)-180)<0.3&&Math.abs(a-M.emDipoleAngle(1.5,0.9,false))<0.2;})());
  ok('2.2 磁体内不可探测：拖进条形磁体被 relocate 推到轮廓外，坐标被 clean 夹在边界内',
    (()=>{const c=M.em109Clean({x:99,y:-99}),p=M.em109Relocate({x:0,y:0});
      return c.x===2.8&&c.y===-2.3&&!M.em109Inside(p.x,p.y,0.13)&&M.em109Inside(0,0,0.06);})());
  ok('2.3 ① 20.6 感应回路不再画电源 + −：改画教材的开关，闭合／断开跟控件走',
    /* 第一百二十二节等价迁移：开关画法收成公共元件 em97SwitchParts，
     * 物理要求不变（画开关、不画电源、通断跟控件走），公共元件自身仍带 data-em109-switch。 */
    (()=>{const a=ele.indexOf('function em97InductionRigPaint'),b=ele.indexOf('function em97HandGeneratorRigPaint');
      const seg=ele.slice(a,b),c=ele.indexOf('function em97SwitchParts');
      const part=ele.slice(c,ele.indexOf('function em97Battery',c));
      return seg.includes('em97SwitchParts(G.sw.x')&&!/em97Battery\(/.test(seg)
        &&/data-em109-switch/.test(part)&&/data-em109-switch-on/.test(part)
        &&R('inductionCondition',{switch:'closed'}).em109.hasSource===false
        &&R('inductionCondition',{switch:'open'}).rig.closed===false;})());
  ok('2.4 ② 20.4 甲乙丙受力箭头按起始位置与通断电变，不再恒画两支',
    /* 第一百一十六节等价迁移：受力档位改由同一份 F.em116 帧给（仍源自 F.em109.forceSide），
     * 物理要求不变：甲乙丙 1/0/-1、断电 0，画面 data-em109-force 与两个 F 文字同源。 */
    /const fs=Number\(O\.forceSide\|\|0\)/.test(ele)&&/data-em109-force="\$\{fs\}"/.test(ele)
    &&R('coilTwist',{start:'a',power:'on'}).em109.forceSide===1
    &&R('coilTwist',{start:'b',power:'on'}).em109.forceSide===0
    &&R('coilTwist',{start:'c',power:'on'}).em109.forceSide===-1
    &&R('coilTwist',{start:'a',power:'off'}).em109.forceSide===0);
  ok('2.5 ③ 电动机磁极控件跟画面同源：122 节立体磁极箱读同一份 O.field 且留判据锚点',
    /* 第一百二十二节等价迁移：旧深灰蹄形框换成 3D 磁极箱，磁极仍读同一份帧；
     * 物理要求不降反升——箱体字母配色、虚线箭头、画面标注要一起跟着 field 反向。 */
    /em122Box3D\(\(O\.poleBoxes\|\|\{\}\)\.N/.test(ele)
    &&/dir==='S2N'\?'S':'N'/.test(ele)
    &&/O\.field==='Sup'/.test(ele)
    &&/data-em109-field="\$\{R\.field\}"/.test(ele)
    &&/data-em122-field-dir="\$\{d\}"/.test(ele)
    &&R('motorContinuous',{field:'Sup'}).em109.fieldShown==='Sup'
    &&R('motorContinuous',{field:'Sup'}).em122.field==='Sup'
    &&R('motorContinuous',{field:'Nup'}).em122.field==='Nup');
  ok('2.6 ④ 只刮半周漆皮不轻推就停在平衡位置，轻推一下才连续转（教材明确要求）',
    !PHYS('motorContinuous',{mode:'scrape',nudge:'no'}).continuous
    &&PHYS('motorContinuous',{mode:'scrape',nudge:'yes'}).continuous
    &&/q\.mode==='balance'\|\|q\.mode==='scrape'/.test(eng));
  /* 第一百二十节等价迁移：⑤ 整段按参考作品重画，铁屑不再用 10×5 的 em97Filings 网格，
   * 改由内核 em120Filings() 出短线阵列，角度取 em118FieldDirection（与画面磁感线同一份几何）。
   * 物理要求不降：仍不许出现「到中心方位角×0.4」那种放射状螺旋，也不许元件层自算 atan2。 */
  ok('2.7 ⑤ 20.2 铁屑朝向改读同一份按场方向算的帧，不再用到中心方位角×0.4 的放射状螺旋',
    (()=>{const a=ele.indexOf('function em97SolenoidDistributionRigPaint'),
      b=ele.indexOf('function em97ElectromagnetRigPaint'),seg=ele.slice(a,b);
      return /s\+=em120FilingsParts\(O\)/.test(seg)
        &&/function em120FilingsParts\(O\)/.test(ele)
        &&/em118FieldDirection/.test(engAdd)
        &&/function em120Filings\(show,closed,dir,strength\)/.test(engAdd)
        &&!/Math\.atan2|方位角|×0\.4/.test(seg);})()
    &&R('solenoidDistribution',{}).em109.grid.length===50
    &&R('fieldDirection',{show:'filings'}).em109.grid.length===35
    &&R('solenoidDistribution',{}).em120.filings.length>100
    &&R('solenoidDistribution',{showLines:'on'}).em120.field.length===8);
  ok('2.8 ⑥ 电磁铁读数与画面同源：大头针封顶 24，过程帧不越读数',
    PHYS('electromagnet',{current:'big',turns:'many',core:'iron'}).pins<=24
    &&R('electromagnet',{},0.5).pins<=R('electromagnet',{},1).pins
    &&/data-em97-pins="\$\{F\.pins\}"|data-em97-pins=/.test(ele));
  ok('2.9 ⑦ 20.6 新增「只改运动方向」自变量：向左／向右偏转相反，画面与记录文案都认识新值',
    PHYS('inductionCondition',{switch:'closed',motion:'left'}).deflect===-1
    &&PHYS('inductionCondition',{switch:'closed',motion:'right'}).deflect===1
    &&/left:'向左切割',right:'向右切割'/.test(eng)
    &&/left:'向左切割',right:'向右切割'/.test(ele)
    &&M.emRecord('inductionCondition',R('inductionCondition',{motion:'left'})).导体运动==='向左切割');
  ok('2.10 ⑧ 手摇发电机灯泡亮度取稳态值，不再随交流相位 0.178→0.63 脉动',
    (()=>{const a=R('handGenerator',{},0.1).lampRatio,b=R('handGenerator',{},0.9).lampRatio;
      return Math.abs(a-b)<1e-9&&/F\.lampRatio=emf\(Math\.min\(1,R\.brightness\*1\.2\),3\)/.test(eng);})());
  ok('2.11 一帧只算一份：em109Augment 在 emFrame 末尾统一注入，元件层只读 F.em109 不自算物理',
    eng.indexOf('if(typeof em109Augment')>eng.indexOf('function emFrame(')
    &&eng.indexOf('F.readout=emReadout')>eng.indexOf('if(typeof em109Augment')
    &&/em97TracedLines\(A\.lines/.test(ele)&&/em97GridDisplay\(A\.grid/.test(ele)
    &&!/em109FieldVector\(/.test(ele));

  /* ---- 3. 浏览器：真人真点、真拖、真记录 ---- */
  const br=await chromium.launch();const ctx=await br.newContext({viewport:{width:1440,height:1050}});
  await ctx.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
  const p=await ctx.newPage();
  p.on('pageerror',e=>pageErrs.push(e.message));
  p.on('console',m=>{if(m.type()==='error')pageErrs.push(m.message)});
  const probe=()=>p.evaluate(()=>{
    const q=s=>document.querySelector(s);
    return {exp:state.exp,px:q('#board [data-em109-probe-x]')?.getAttribute('data-em109-probe-x'),
      py:q('#board [data-em109-probe-y]')?.getAttribute('data-em109-probe-y'),
      show:q('#board [data-em109-show]')?.getAttribute('data-em109-show'),
      lines:q('#board [data-em109-lines]')?.getAttribute('data-em109-lines-n'),
      grid:q('#board [data-em109-grid]')?.getAttribute('data-em109-grid-n'),
      gridShow:q('#board [data-em109-grid]')?.getAttribute('data-em109-grid-show'),
      force:q('#board [data-em109-force]')?.getAttribute('data-em109-force'),
      sw:q('#board [data-em109-switch]')?.getAttribute('data-em109-switch-on'),
      pins:q('#board [data-em97-scene="electromagnet"]')?.getAttribute('data-em97-pins'),
      box:q('#em109PlayBox')?.style.display,
      x:q('#em109X')?.textContent,y:q('#em109Y')?.textContent,a:q('#em109Angle')?.textContent,
      rec:window.__EM109__?.state().records.slice(),em:window.__EM109__?.state(),
      status:q('#status')?.textContent||'',
      label:q('#board text')?.textContent||'',
      body:q('#board')?.textContent||''};});
  const open=async exp=>{await p.goto(topic+'?exp='+exp);await p.waitForTimeout(520)};

  await open('fieldDirection');let a=await probe();
  ok('3.1 进 20.1 就出现可拖探针、12 条追踪磁感线与参考站式工具条',
    a.exp==='fieldDirection'&&a.box!=='none'&&a.lines==='12'&&!!a.px&&!!a.py,JSON.stringify(a).slice(0,260));
  ok('3.1b 放大复核修正：磁体下沿不再叠一行会被磁感线压住的灰字，画面不印 undefined',
    !a.body.includes('条形磁体（可')&&!a.body.includes('undefined')&&!a.body.includes('NaN'),
    a.body.slice(0,180));
  await p.evaluate(()=>document.getElementById('board').focus());
  const before=await probe();await p.keyboard.press('ArrowRight');await p.waitForTimeout(180);
  let c=await probe();
  ok('3.2 方向键等效操作：右栏坐标、探针角度与画面锚点一起变，状态栏同源',
    c.x!==before.x&&c.a!==before.a&&c.px!==before.px&&c.status.includes(c.a),
    JSON.stringify({b:[before.x,before.a,before.px],c:[c.x,c.a,c.px],s:c.status.slice(0,60)}));
  await p.evaluate(()=>window.__EM109__.setProbe(0,0));await p.waitForTimeout(200);c=await probe();
  ok('3.3 拖进磁体被推开，且画面坐标与右栏坐标同源（审核修正：不能一个 0.40 一个 0.00）',
    Math.abs(Number(c.py)-Number(c.y))<0.06&&Number(c.y)>0.3&&!c.status.includes('undefined'),
    JSON.stringify({px:c.px,py:c.py,x:c.x,y:c.y,s:c.status.slice(0,70)}));
  const shows=[];for(const s of ['filings','needles','field']){
    await p.selectOption('#controls select[data-key="show"]',s);await p.waitForTimeout(200);
    const x=await probe();shows.push([s,x.show,x.grid,x.gridShow,x.lines]);}
  ok('3.4 三种显示方式复选真换画面：磁感线／铁屑／小磁针阵列各自读同一份内核数据',
    shows[0][1]==='filings'&&shows[0][2]==='35'&&shows[0][3]==='filings'
    &&shows[1][1]==='needles'&&shows[1][3]==='needles'&&shows[2][4]==='12',JSON.stringify(shows));
  await p.evaluate(()=>window.__EM109__.setProbe(1.5,0.9));
  await p.click('#em109Rec');await p.selectOption('#controls select[data-key="pole"]','flipped');
  await p.waitForTimeout(220);await p.click('#em109Rec');await p.waitForTimeout(120);c=await probe();
  ok('3.5 同一点对调磁极前后各记一次，两条记录坐标相同、N 极指向正好差 180°',
    c.rec.length===2&&c.rec[0].x===c.rec[1].x&&c.rec[0].y===c.rec[1].y
    /* 第一百一十节等价迁移：记录统一带 tag（三课都要写清条件），不再只存 pole。 */
    &&/原来/.test(c.rec[0].tag)&&/对调后/.test(c.rec[1].tag)
    &&Math.abs(Math.abs(parseFloat(c.rec[0].a)-parseFloat(c.rec[1].a))-180)<0.3,JSON.stringify(c.rec));
  await p.click('#em109QuizBtn');await p.click('[data-em109-opt="0"]');await p.waitForTimeout(120);
  const explain=await p.evaluate(()=>document.querySelector('#em109Explain')?.textContent||'');
  ok('3.6 判断练习点了有答案解释，题库不进学生记录表／结论闸门',
    explain.includes('对了')&&explain.includes('N 极所指的方向')
    &&!/dataPanel|#labRec/.test(blk)&&!/EM109_QUIZ/.test(host),explain.slice(0,80));
  const link=await p.evaluate(()=>window.__EM109__.link());
  const notes=await p.evaluate(()=>document.querySelector('#em109Notes')?.textContent||'');
  ok('3.7 参考站式链接参数与四级证据／拓展边界说明齐备，高中内容明确不要求初中掌握',
    /exp=fieldDirection/.test(link)&&/x=1\.5/.test(link)&&/pole=flipped/.test(link)
    &&/〔教材规范性/.test(notes)&&/〔厂商作品页面/.test(notes)
    &&/〔拓展，不要求初中掌握〕/.test(notes)&&/偶极场公式/.test(notes),link);
  await open('inductionCondition');
  const sw0=await probe();await I123(p,'switch','open');
  await p.waitForTimeout(180);const sw1=await probe();
  await I123(p,'switch','closed');
  await p.selectOption('#controls select[data-key="motion"]','left');await p.waitForTimeout(200);
  const L=await probe();
  await p.selectOption('#controls select[data-key="motion"]','right');await p.waitForTimeout(200);
  const Rt=await probe();
  const combo=await p.evaluate(()=>document.querySelector('#em111Combo')?.textContent||'');
  ok('3.8 20.6 开关示意跟控件，向左／向右只改一个条件指针反向，画面不印 undefined',
    sw0.sw==='1'&&sw1.sw==='0'&&L.sw==='1'
    &&L.status.includes('向左切割')&&L.status.includes('向左偏')
    &&Rt.status.includes('向右切割')&&Rt.status.includes('向右偏')
    &&!L.body.includes('undefined')&&!L.status.includes('undefined')
    /* 第一百一十一节等价迁移：20.6 已进交互骨架名单，工具条显示「当前组合」而不是假坐标。 */
    &&sw1.box!=='none'&&combo.includes('当前组合')&&combo.includes('磁生电')
    &&!/N 极 /.test(combo),JSON.stringify({sw0:sw0.sw,sw1:sw1.sw,L:L.status.slice(0,60),Rt:Rt.status.slice(0,60),box:sw1.box,combo:combo.slice(0,60)}));
  /* 第一百二十一节等价迁移：画法整段换成 em121* 之后，旧「em97Meter(510,340,...)」形态没了，
   * 但物理要求不降——短标签、表盘 0/± 仍在，且表盘左沿必须在下磁极板右侧之外。 */
  ok('3.8b 放大复核修正：电流计短标签不再压在蹄形磁体边框上，表盘 0/± 标记仍在',
    !L.body.includes('（中央零刻度）')&&L.body.includes('灵敏电流计')
    &&!/em97Meter\(510,340,F\.meterAngle,'灵敏电流计（/.test(ele)
    &&M.EM121_INDUCTION.layout.meter.x-62>=M.EM121_INDUCTION.layout.magnets.bottom.x
      +M.EM121_INDUCTION.layout.magnets.bottom.w,L.body.slice(-120));
  await open('coilTwist');const f1=(await probe()).force;
  await p.selectOption('#controls select[data-key="start"]','b').catch(()=>{});
  await p.waitForTimeout(200);const f2=(await probe()).force;
  await open('electromagnet');const pins=(await probe()).pins;
  ok('3.9 受力箭头与电磁铁大头针画面都受内核同一份帧驱动，工具条在别的课收起',
    f1==='1'&&Number(pins)>0&&Number(pins)<=24&&(await probe()).box==='none',
    JSON.stringify({f1,f2,pins,box:(await probe()).box}));
  ok('3.10 全程 0 页面错误 / 0 控制台错误',pageErrs.length===0,pageErrs.slice(0,4).join(' | '));
  await br.close();
  console.log('\n=== 第一百零九节：'+pass+' PASS / '+fail+' FAIL ===');
  process.exit(fail?1:0);
})();
