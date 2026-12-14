/* ---- 第一百零九节：参考站交互骨架（生成侧·末尾独立 script）----
 * 借 seesciencelab.com 各页 main.js 的「state → solve → update 单向数据流、
 * pointerdown/move + 方向键等效操作、显示复选、记录同一点对比、URL 链接参数、
 * window.__model 暴露状态」模式；判断练习借 motor.js/induct.js 的题库结构。
 * 不改 labTick、paintStep、InquiryCore、motionCfg，也不改内核物理与元件画法。
 * 内容层只放初中定性结论，参考站的高中定量内容明确写成「拓展，不要求初中掌握」，
 * 且不进学生记录表／结论闸门。证据分级见 _109_engine_block.js 顶部注释。
 */
(function(){
  const C=(typeof E!=='undefined'&&E.EM109_EXPLORE)||null;
  const V=(typeof E!=='undefined'&&E.EM_VIEW)||{magnetX:360,magnetY:300};
  const QUIZ=(typeof E!=='undefined'&&E.EM109_QUIZ)||[];
  const btn=id=>document.getElementById(id);
  /* 第一百一十节：交互骨架按内核 kinds 配置覆盖三课，不再只认 20.1。 */
  const mine=()=>(typeof state!=='undefined')&&!!C&&C.kinds.indexOf(state.exp)>=0;
  /* 第一百一十一节：工具条／记录／链接扩到 8 课，但只有三课有可拖探针。 */
  const canProbe=()=>mine()&&!!C&&C.probeKinds.indexOf(state.exp)>=0;
  let dragging=false,qi=0,answered=null,lastScene=null;
  /* 第一百一十节放大复核修正：参考站 magnetic-field/js/main.js 的 setScene() 切场景时
   * 会把探针放到「这一场景该看的位置」——条形在中心上方、蹄形在两臂间隙、
   * 地磁在地球右侧赤道（该页「用这个模型做实验」第 4/5 步写明）。
   * 我们原来只换画法、不换探针，切到蹄形时 (0,1.25) 的金色圈正好压在上臂 N 极红块上。
   * 参考站 y 轴向下为正，本内核 y 轴向上为正，这里只做符号换算，数值沿用参考站默认。 */
  const SCENE_PROBE=Object.freeze({bar:{x:0,y:1.25},horseshoe:{x:0.5,y:0},earth:{x:1.7,y:0}});
  /* 第一百一十一节：参考站 setScene 换场景时会换整套控件，这里只联动一个教材自变量，
   * 不做「换场景＝偷偷改一堆参数」。磁体运动场景把「导线 AB 怎么运动」带到教材那一档。 */
  const SCENE_LINK=Object.freeze({inductionCondition:{magnet:'magnet'}});
  const records=[];
  /* 拓展说明：把参考站的「规律总表／模型边界与依据／用这个模型做实验／常见问题」结构
   * 收成一小块，并逐条标明证据级别，绝不冒充教材原文。 */
  const NOTES=[
    '<b>〔教材规范性·人教版 2024 九全 20.1/20.2/20.4/20.6，强〕</b> 小磁针静止时 N 极所指的方向就是该点磁场方向；磁感线是假想曲线，外部 N→S；电流方向改变，磁场方向也改变；通电导线受力方向跟电流方向、磁感线方向都有关；闭合电路的一部分导体做切割磁感线运动才产生感应电流。',
    '<b>〔厂商作品页面·seesciencelab.com，经验总结，中〕</b> 可拖动探针逐点探测、把铁屑朝向与小磁针阵列分开显示、同一点对调磁极前后各记一次、拨一下让停在平衡位置的线圈起转、用判断练习检验「只改一个条件」的结论；该站自述「等效磁极是数学表示，不表示存在孤立磁荷」「磁感线疏密不作场强定量标尺」「数值是理想模型计算，非实验实测」。',
    '<b>〔拓展，不要求初中掌握〕</b> 该站另有偶极场公式、长直导线 B=μ₀I/(2πr)、E=BLv、磁通量与楞次定律、3D 视角等高中内容，本课件不采用，也不把 μT／T／A 之类的数值搬进初中读数。',
    '<b>〔本项目工程判断·弱〕</b> 角度、格点、步长、逐帧时长一律是课堂示意量；仿真辅助理解，不替代真实动手实验。',
    '<b>〔第一百一十节·厂商作品页面，中〕</b> magnetic-field 页另有蹄形磁铁与地磁场两个场景，oersted-solenoid 页有直导线／通电螺线管两场景、叠加地磁与显示装置磁感线复选、直接拖动磁针全画面探测、比较实验记录与链接参数；本课件已按定性方式接入，条形磁体场景与教材演示装置保持原样。',
    '<b>〔第一百一十节·拓展边界〕</b> 地磁场是定性拓展场景，不是人教版 20.1 的教材演示实验；不给 μT／A／匝数场强数值，不进教材结论、学生记录表与结论闸门；地球内虚线只提示磁通闭合方向，不表示地球里藏着一根永磁体。',
    '<b>〔第一百一十一节·教材配套课件／教学设计，中偏强〕</b> 人教版 20.1 配套课件明确写「磁感线是假想的，实际并不存在，磁感线用虚线画」「每一条磁感线上画一箭头表示方向，磁体外部 N 极出、S 极进」；本课件按此把全部磁感线统一成虚线＋方向箭头，并在画磁场处标出「磁感线（虚线，假想）」。参考站 electric-motor／electromagnetic-induction 两页用的是实线箭头，属〔厂商作品源码·中〕，此处以教材配套规矩为准。',
    '<b>〔第一百一十二节·厂商作品源码，中〕</b> `magnetic-field/js/main.js` 第 38/39 行把拖拽挂在 canvas 本身：`pointerdown` 先判「在磁体里／出界」再 `preventDefault`、`setPointerCapture`、`setProbe`；`pointermove` 动态给光标（拖中 grabbing／实体里 default／离针 35px 内 grab／其它 crosshair），且拖进实体时不更新探针。本课件按此回补光标反馈与「不硬推到边缘」，并修掉真人事件被整件拖动截走的问题。<b>〔本项目工程判断·弱〕</b> 捕获阶段监听与 `stopPropagation` 是本课件的 DOM 结构需要的接线方式，参考站没有 `.comp` 层。',
    '<b>〔第一百一十一节·厂商作品页面，中〕</b> electric-motor 页三场景（通电导线受力／直流电动机／判断练习）与「显示」复选（磁感线、受力 F、电流流向、部件名称）、electromagnetic-induction 页两场景（切割磁感线／磁铁与线圈）与「画面标注」复选，本课件只搬场景与标注显隐骨架：三场景对应本课已有的三条教材实验，第二场景用教材已有的「磁体运动也能生电」定性结论。<b>〔拓展，不要求初中掌握〕</b> 该站的磁通量 Φ-t 曲线、楞次定律「增反减同／来拒去留」、E=BLv、匝数与磁场数值、3D 视角一律不搬，也不进教材结论／记录表／结论闸门。'
  ].join('<br>');
  function toProbe(e){
    const svg=document.querySelector('#board');if(!svg||!svg.createSVGPoint)return null;
    const pt=svg.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;
    const m=svg.getScreenCTM();if(!m)return null;
    const p=pt.matrixTransform(m.inverse());
    return {x:(p.x-V.magnetX)/72,y:(V.magnetY-p.y)/72};
  }
  function setProbe(x,y){
    if(!canProbe()||!C)return;
    /* 审核修正：内核纯函数挂在 E（MechanicsEngine）上，宿主全局没有裸 em109Clean。
     * 之前 typeof 判false 直接把原始坐标写进 state.p，拖进磁体时画面被 em109Relocate
     * 推到 (0, 0.42)、右栏却仍显示 (0.00, 0.00)，违反「一帧只算一份」。 */
    const clean=(typeof E!=='undefined'&&typeof E.em109Clean==='function')
      ?E.em109Clean({x,y,pole:state.p.pole,show:state.p.show,scene:state.p.scene,
        device:state.p.device,geomag:state.p.geomag,showField:state.p.showField}):{x,y};
    /* 20.1 三场景要防探针插进磁体／地球；奥斯特与螺线管按参考站「全画面探测」不设禁区。 */
    const rel=(state.exp==='fieldDirection'&&typeof E!=='undefined'&&typeof E.em109Relocate==='function')
      ?E.em109Relocate({x:clean.x,y:clean.y},clean.scene):{x:clean.x,y:clean.y};
    state.p.x=Number(rel.x.toFixed(2));state.p.y=Number(rel.y.toFixed(2));
    if(typeof recalc==='function')recalc();
    sync();
  }
  /* 审核修正（第一百一十节放大复核）：进课／换实验时不拖探针，state.p 里没有 x/y，
   * 内核 emParams 却把默认探针净化到 (-1.6,-1.5) 之类，画面标签与右栏工具条会各说各话
   * （工具条还写「当前 (0.00, 1.25)」）。这里把内核帧里的探针真值领回 state.p，
   * 让工具条、角度、记录、链接参数全部读同一份。 */
  function adopt(){
    if(!canProbe()||typeof E==='undefined'||typeof E.emFrame!=='function')return false;
    const F=E.emFrame(state.exp,state.p),P=F&&F.em109&&F.em109.probe;
    if(!P)return false;
    state.p.x=Number(P.x.toFixed(2));state.p.y=Number(P.y.toFixed(2));
    return true;
  }
  /* 第一百一十一节：下拉换场景与深链还原都走同一段联动，别两处各写一遍。 */
  function sceneLink(){
    if(!mine()||state.exp!=='inductionCondition')return false;
    const link=(SCENE_LINK[state.exp]||{})[state.p.scene];
    let want=null;
    if(link)want=link;
    else if(state.p.scene==='cut'&&state.p.motion==='magnet')want='leftright';
    if(!want||state.p.motion===want)return false;
    state.p.motion=want;
    const sel=document.querySelector('#controls select[data-key="motion"]');
    if(sel)sel.value=want;
    if(typeof recalc==='function')recalc();
    return true;
  }
  /* 参考站 setScene(scene)：换场景同时换观察点，再走一次内核的「不许插进实体」。 */
  function setScene(scene){
    if(!mine()||state.exp!=='fieldDirection')return false;
    const d=SCENE_PROBE[scene];if(!d)return false;
    const rel=(typeof E!=='undefined'&&typeof E.em109Relocate==='function')
      ?E.em109Relocate(d,scene):d;
    state.p.x=Number(rel.x.toFixed(2));state.p.y=Number(rel.y.toFixed(2));
    if(typeof recalc==='function')recalc();
    sync();return true;
  }
  /* 一帧只算一份：右栏角度、画面探针、记录、链接都读内核同一份纯函数。 */
  function angleAt(){
    if(!canProbe()||typeof E==='undefined')return null;
    const x=Number(state.p.x||0),y=Number(state.p.y===undefined?1.25:state.p.y);
    if(state.exp==='fieldDirection'&&E.em109SceneAngle)
      return E.em109SceneAngle(state.p.scene||'bar',x,y,state.p.pole==='flipped');
    /* 第一百一十八节：通电螺线管那一课的画面磁感线换成了闭合曲线，公共可拖磁针的
     * 方向也由同一份帧的磁感线几何给（工具条／记录／链接与画面读同一个角度）。 */
    if(state.exp==='solenoidField'&&E.emFrame){
      const F118=E.emFrame('solenoidField',state.p,null);
      if(F118&&F118.em118&&F118.em118.probe)return F118.em118.probe.angle;
    }
    if(E.em109NeedleAngle)
      return E.em109NeedleAngle(state.exp==='solenoidField'?'solenoid':(state.p.device||'wire'),
        x,y,state.p,state.p.geomag);
    return null;
  }
  function tagAt(){
    if(state.exp==='fieldDirection')
      return ({bar:'条形',horseshoe:'蹄形',earth:'地磁（拓展）'})[state.p.scene||'bar']
        +(state.p.pole==='flipped'?' · 对调后':' · 原来');
    if(C&&C.probeKinds.indexOf(state.exp)<0){
      /* 第一百一十一节：这五课没有可拖探针，记录里写「当前组合」而不是假坐标。 */
      const combo={
        wireForce:'导线受力 · 电流 '+(state.p.current==='a'?'a→b':'b→a')
          +' · 磁极 '+(state.p.field==='Nup'?'N 上':'S 上'),
        coilTwist:'线圈扭转 · 图 '+({a:'甲',b:'乙',c:'丙'})[state.p.start||'a'],
        motorContinuous:'电动机 · '+({wire:'01 导线受力',coil:'02 线圈扭转',motor:'03 直流电动机'})[state.p.scene||'motor']
          +' · '+({scrape:'半周漆皮',commutator:'换向器',slips:'两滑环',balance:'平衡位置'})[state.p.mode||'commutator'],
        inductionCondition:'磁生电 · '+({cut:'01 导体切割',magnet:'02 磁体运动'})[state.p.scene||'cut']
          +' · '+(state.p.motion||''),
        handGenerator:'手摇发电机 · '+(state.p.load||'')
      };
      return combo[state.exp]||state.exp;
    }
    return (state.exp==='solenoidField'?'螺线管':(state.p.device==='solenoid'?'螺线管':'直导线'))
      +(state.p.power==='off'?' · 断电':'')+(state.p.geomag==='off'?' · 关地磁':' · 叠加地磁');
  }
  function sync(){
    const x=btn('em109X'),y=btn('em109Y'),a=btn('em109Angle');
    if(x)x.textContent=Number(state.p.x||0).toFixed(2);
    if(y)y.textContent=Number(state.p.y===undefined?1.25:state.p.y).toFixed(2);
    if(a){const ang=angleAt();a.textContent=ang===null?'没有确定方向':ang.toFixed(1)+'°';}
    const box=btn('em109PlayBox');if(box)box.style.display=mine()?'':'none';
    /* 第一百一十一节：没可拖探针的课，工具条改显示「当前组合」，不印一对假坐标。 */
    const pr=btn('em109ProbeRead'),co=btn('em111Combo');
    if(pr)pr.style.display=canProbe()?'':'none';
    if(co){co.style.display=canProbe()?'none':'';
      co.textContent='当前组合：'+tagAt()+' · 画面标注 '
        +({all:'全部',field:'只看磁感线',force:'力与电流',none:'都不标'})[state.p.marks||'all'];}
    renderRecords();
  }
  function renderRecords(){
    const box=btn('em109Records');if(!box)return;
    box.innerHTML=records.length?records.slice(-6).map((r,i)=>
      `<div style="font-size:11px;line-height:1.6;color:#334155">${i+1}. `
      +(r.probe?`(${r.x}, ${r.y}) `:'')+r.tag+'：'+(r.probe?'N 极 '+r.a:'已记一组')+'</div>').join('')
      :'<div style="font-size:11px;color:#64748b">还没有记录。换个位置或只改一个条件，在同一位置各记一次再比较。</div>';
  }
  function record(){
    if(!mine()||typeof E==='undefined')return;
    const ang=angleAt(),probe=canProbe();
    /* 没可拖探针的课只记「当前组合」，不存一对假坐标与假角度。 */
    records.push(probe
      ?{x:Number(state.p.x||0).toFixed(2),y:Number(state.p.y===undefined?1.25:state.p.y).toFixed(2),
        tag:tagAt(),a:ang===null?'没有确定方向':ang.toFixed(1)+'°',probe:true}
      :{tag:tagAt(),probe:false});
    if(records.length>((C&&C.recordsMax)||6))records.shift();
    renderRecords();
  }
  function link(){
    const u=new URL(location.href);u.search='';u.hash='';
    u.searchParams.set('exp',state.exp);
    ((C&&C.linkKeys)||['x','y','step']).forEach(k=>{if(state.p[k]!==undefined)u.searchParams.set(k,state.p[k])});
    return u.href;
  }
  /* 判断练习：题目／选项／答案解释都在内核 EM109_QUIZ，不进 InquiryCore 记录表。 */
  function quiz(){
    const box=btn('em109Quiz');if(!box||!QUIZ.length)return;
    const q=QUIZ[qi%QUIZ.length];answered=null;
    box.innerHTML=`<div style="font-size:12px;font-weight:600;color:#1e293b;line-height:1.6">${q.q}</div>`
      +`<div id="em109Opts" style="display:flex;flex-wrap:wrap;gap:5px;margin:6px 0"></div>`
      +`<div id="em109Explain" style="font-size:11px;color:#64748b;line-height:1.6"></div>`;
    q.o.forEach((o,i)=>{
      const b=document.createElement('button');b.className='btn';b.textContent=o;
      b.style.cssText='font-size:11px;padding:3px 8px';b.setAttribute('data-em109-opt',i);
      b.onclick=()=>{
        answered=i;const e=btn('em109Explain');
        e.innerHTML=(i===q.a?'<b style="color:#15803d">对了。</b> ':'<b style="color:#b91c1c">再想想。</b> ')+q.e;
        [...btn('em109Opts').children].forEach((x,j)=>x.style.opacity=(j===q.a||j===i)?'1':'0.55');
      };
      btn('em109Opts').appendChild(b);
    });
    const nx=btn('em109Next');if(nx)nx.textContent=`下一题（${qi%QUIZ.length+1}/${QUIZ.length}）`;
  }
  /* 第一百一十节：参考站「复制当前实验链接」要能真的还原，不是只生成一串好看的参数。
   * 宿主只认 ?exp=，其余参数由本块读进 state.p 再走 emParams 净化，不带参数时一字不变。 */
  function restore(){
    if(!mine()||typeof state==='undefined')return false;
    const u=new URLSearchParams(location.search);let changed=false;
    ((C&&C.linkKeys)||[]).forEach(k=>{const v=u.get(k);
      if(v!==null&&v!==''&&k!=='exp'){state.p[k]=v;changed=true;}});
    if(changed&&typeof recalc==='function')recalc();
    /* 链接里带的 scene/x/y 是用户要还原的那一组，不能被下面的「换场景」监听当成刚切场景。 */
    lastScene=state.p.scene||null;
    sync();return changed;
  }
  function boot(){
    const bar=document.getElementById('motionBar');if(!bar)return;
    if(!btn('em109PlayBox')){
      const box=document.createElement('div');box.id='em109PlayBox';
      box.style.cssText='display:flex;flex-wrap:wrap;gap:6px;align-items:center;width:100%;margin-top:4px';
      box.innerHTML=`<span class="tip-small" id="em109ProbeRead" style="font-size:11px">拖金色磁针／点画面空白处放过去／方向键：当前 (<span id="em109X">0.00</span>, <span id="em109Y">1.25</span>)，N 极 <b id="em109Angle">0.0°</b></span>`
        +`<span class="tip-small" id="em111Combo" style="font-size:11px;display:none"></span>`
        +`<button class="btn" id="em109Rec" data-em109-record="1" style="font-size:11px;padding:3px 8px">记录同一点的方向</button>`
        +`<button class="btn" id="em109Clear" style="font-size:11px;padding:3px 8px">清空</button>`
        +`<button class="btn" id="em109Link" data-em109-link="1" style="font-size:11px;padding:3px 8px">复制当前实验链接</button>`
        +`<button class="btn" id="em109NotesBtn" style="font-size:11px;padding:3px 8px">参考站内容与边界</button>`
        +`<button class="btn" id="em109QuizBtn" data-em109-quiz="1" style="font-size:11px;padding:3px 8px">判断练习</button>`;
      box.innerHTML+=`<div id="em109Records" style="width:100%;font-size:11px"></div>`
        +`<div id="em109Notes" style="display:none;width:100%;font-size:11px;line-height:1.7;color:#334155;background:#f8fafc;border:1px solid #e2e8f0;border-radius:6px;padding:8px"></div>`
        +`<div id="em109Quiz" style="display:none;width:100%;font-size:11px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:6px;padding:8px"></div>`
        +`<button class="btn" id="em109Next" style="display:none;font-size:11px;padding:3px 8px">下一题</button>`
        +`<span id="em109LinkNote" class="tip-small" style="font-size:11px"></span>`;
      bar.appendChild(box);
      btn('em109Notes').innerHTML=NOTES;
      btn('em109Rec').onclick=record;
      btn('em109Clear').onclick=()=>{records.length=0;renderRecords()};
      btn('em109Link').onclick=async()=>{const u=link();
        try{await navigator.clipboard.writeText(u);btn('em109LinkNote').textContent='已复制'}catch{btn('em109LinkNote').textContent=u}};
      btn('em109NotesBtn').onclick=()=>{const n=btn('em109Notes');n.style.display=n.style.display==='none'?'':'none'};
      btn('em109QuizBtn').onclick=()=>{const q=btn('em109Quiz'),n=btn('em109Next');
        const show=q.style.display==='none';q.style.display=show?'':'none';n.style.display=show?'':'none';if(show)quiz()};
      btn('em109Next').onclick=()=>{qi++;quiz()};
      quiz();
    }
    /* 第一百一十二节真人拖拽修复 + 方向键等效操作（参考 magnetic-field/js/main.js 第 38/39 行）。
     * 改前：监听挂在 #board 的冒泡阶段，而宿主的「整件拖动」给每个 .comp 组挂了
     * onpointerdown，里面先 e.preventDefault(); e.stopPropagation()，真人按在小磁针上
     * 事件根本到不了 #board ⇒ 三个场景（条形／蹄形／地磁）都拖不动，只拖走了整幅装置图。
     * 改后：捕获阶段抢在整件拖动之前；只有三课「可拖探针」生效，别的课一字不变。
     * 参考站还给了光标反馈与「拖进实体就不更新」：靠近针变 grab、拖中变 grabbing、
     * 空白处变 crosshair、磁体/地球内部变 default，且不把针硬推到边缘（原来会乱跳）。 */
    const board=document.getElementById('board');
    if(board){
      const now=()=>({x:Number(state.p.x||0),y:Number(state.p.y===undefined?1.25:state.p.y)});
      const outOfRange=p=>Math.abs(p.x)>3||Math.abs(p.y)>2.4;
      const inside=p=>(state.exp==='fieldDirection'&&typeof E!=='undefined'
        &&typeof E.em109SceneInside==='function')
        ?E.em109SceneInside(state.p.scene||'bar',p.x,p.y,0.1):false;
      const near=p=>Math.hypot(p.x-now().x,p.y-now().y)*72<35;
      board.addEventListener('pointerdown',e=>{
        if(!canProbe())return;
        const p=toProbe(e);if(!p||outOfRange(p)||inside(p))return;
        e.preventDefault();e.stopPropagation();
        dragging=true;board.style.cursor='grabbing';
        /* preventDefault 会顺带取消浏览器给 SVG 根聚焦，方向键等效操作就收不到 keydown，
         * 所以按下时自己把焦点交回 board（参考站 canvas 有 tabindex 同理）。 */
        try{board.focus&&board.focus();board.setPointerCapture&&board.setPointerCapture(e.pointerId)}catch(_){}
        setProbe(p.x,p.y);
      },true);
      board.addEventListener('pointermove',e=>{
        if(!canProbe())return;
        const p=toProbe(e);if(!p)return;
        board.style.cursor=dragging?'grabbing':outOfRange(p)||inside(p)?'default':near(p)?'grab':'crosshair';
        if(!dragging||outOfRange(p)||inside(p))return;
        setProbe(p.x,p.y);
      },true);
      ['pointerup','pointercancel'].forEach(n=>board.addEventListener(n,()=>{
        if(!dragging)return;dragging=false;board.style.cursor='';sync();},true));
      board.tabIndex=board.tabIndex>=0?board.tabIndex:0;
      board.addEventListener('keydown',e=>{
        if(!canProbe()||!C)return;
        const d={ArrowLeft:[-C.step,0],ArrowRight:[C.step,0],ArrowUp:[0,C.step],ArrowDown:[0,-C.step]}[e.key];
        if(!d)return;e.preventDefault();
        setProbe(Number(state.p.x||0)+d[0],Number(state.p.y===undefined?1.25:state.p.y)+d[1]);
      });
    }
    /* 下拉框换显示方式／磁极时，探针读数与记录卡跟着同步（state → update 单向流）。
     * 换磁体场景时还要像参考站 setScene 一样把探针放到该场景的观察点。 */
    document.getElementById('controls')?.addEventListener('change',()=>{
      if(mine()&&state.exp==='fieldDirection'&&state.p.scene!==lastScene){
        lastScene=state.p.scene;setScene(state.p.scene);
      }
      /* 切到「磁体运动」场景时带出教材自变量；切回「导体切割」只在仍是磁体档时复位。 */
      sceneLink();
      setTimeout(sync,60);
    });
    document.addEventListener('click',e=>{if(e.target&&e.target.closest&&e.target.closest('[data-exp]'))
      setTimeout(()=>{adopt();lastScene=state.p.scene||null;sync()},80)},true);
    restore();adopt();sceneLink();lastScene=state.p.scene||null;
    /* 第一百一十二节：深链带 ?scene=horseshoe/earth 却没带 x/y 时，也要像真人换下拉一样
     * 把磁针放到该场景该看的位置（蹄形两臂间隙／地磁赤道右侧），不能留在条形的 (0,1.25)
     * 压在上臂 N 极红块上。链接里自己带了 x/y 就尊重链接，不覆盖。 */
    const u=new URLSearchParams(location.search);
    if(state.exp==='fieldDirection'&&state.p.scene&&state.p.scene!=='bar'
      &&u.get('x')===null&&u.get('y')===null)setScene(state.p.scene);
    sync();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
  window.__EM109__={state:()=>({exp:state.exp,x:state.p.x,y:state.p.y,dragging,records:records.slice(),quiz:qi,answered}),
    setProbe,setScene,sceneProbe:()=>SCENE_PROBE,sceneLink,canProbe,adopt,
    record,link,quiz,sync,restore,angleAt,tagAt,notes:()=>NOTES};
})();
