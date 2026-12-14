/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 第一百二十三节等价迁移：撤下拉／按钮归位后，判据读同一份 state.p 与画面锚点。
 * 第一百一十七节专项：ken哥三件事「这放观察与记录下面」「右边观察，判断练习这些非做中学的去掉」
 * 「改成进度条 在一定范围内调整大小」。
 * 改前（_diag_117_gap 实测）：右栏 #em115Panel 高 1955px，右手定则 .em115-rule 在 y=948，
 *   3 个 task / 3 个 quiz / 4 段 chain / 6 个附加按钮；9 个控件里 current/distance/needleSide
 *   是三档 SELECT；SVG 观察卡 screen box x=736,y=486,w=321,h=290，其下方是一块空白。
 * 改后：右手定则白卡进 SVG 观察卡正下方那块空白；右栏只剩做中学三步；三条下拉改原生 range。
 * 判据覆盖：① 生成侧三件事；② 内核范围净化；③ 真人拖动/位置/相压网格/深链/反例。 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');
const I123=require('./_test_i123_bridge.cjs');
const path=require('path'),fs=require('fs');
global.window=global;
const M=require('../mechanics-engine.js');global.MechanicsEngine=M;
const HERE=__PROJECT_DIR__,f=n=>pathToFileURL(path.join(HERE,n)).href;
const topic=f('物理-电与磁.html'),rd=n=>fs.readFileSync(path.join(HERE,n),'utf8');
const rig=rd('_115_rig_block.js'),blk=rd('_115_oersted_block.js'),engAdd=rd('_115_engine_block.js');
const host=rd('_97_host_block.js'),eng=rd('mechanics-engine.js'),els=rd('mechanics-elements.js');
const src=rd('力学实验台-分层源码.html');
const DELIVERIES=['力学实验台.html','力学-力与测量.html','力学-运动与力.html','力学-压强.html',
  '力学-浮力.html','力学-简单机械.html','物理-物态变化.html','物理-内能.html',
  '物理-长度与时间.html','物理-质量与密度.html','物理-热机.html','物理-电与磁.html',
  '物理-电磁波与通信.html'];
let pass=0,fail=0,pageErrs=[];
const ok=(name,cond,extra='')=>{if(cond){pass++;console.log('PASS '+name)}
  else{fail++;console.log('FAIL '+name+(extra?' | '+String(extra).slice(0,700):''))}};
(async()=>{
  /* ---- 1. 生成侧：三件事各自的落点 ---- */
  ok('1.1 「这放观察与记录下面」：右手定则白卡画进 SVG 观察卡正下方空白，内容仍读内核三条',
    /function em117RuleCard\(P,O\)/.test(rig)
    &&/em115Box\(636,390,290,166,12,P\.surface,P\.line,1\.4\)/.test(rig)
    &&/右手定则：四指绕向就是磁场方向/.test(rig)
    &&/data-em117-rule-figure="1"/.test(rig)&&/data-em117-rule-ring="1"/.test(rig)
    &&/RULES=\(O&&O\.rule\)\|\|\[\]/.test(rig)&&/data-em117-rule-dir="\$\{O&&O\.direction/.test(rig)
    &&/s\+=em117RuleCard\(P,O\)/.test(rig)
    &&!/\.em115-rule|ruleHtml\(/.test(blk)
    &&/function em117RuleCard/.test(els));
  ok('1.2 「右边非做中学的去掉」：观察栏/因果链/三次对照/判断练习/六个按钮已整段撤掉',
    !/em115Panel|data-em115-task|data-em115-quiz|em115-chain|rulesHtml|tasksHtml|quizHtml|onChoice|onReturn/.test(blk)
    &&!/id="em115Panel"/.test(src)
    &&/右栏只留原来的「做中学 · 三步」/.test(blk)
    &&/InquiryCore\.init\(/.test(src)&&/id="inquirySteps"/.test(src)&&/id="dataPanel"/.test(src)
    &&/__EM115__/.test(blk));
  ok('1.3 「改成进度条 在一定范围内调整大小」：三条宿主原生 range，范围与步长由内核配置表给',
    /ranges:Object\.freeze\(/.test(engAdd)&&/legacy:Object\.freeze\(/.test(engAdd)
    &&/const RG=EM115_OERSTED\.ranges,LG=EM115_OERSTED\.legacy/.test(eng)
    &&!host.includes("key:'current',label:'电流大小（示意）'")
    &&host.includes("key:'current',label:'电流大小（示意，滑杆）',min:0.5,max:1.5,step:0.1")
    &&host.includes("key:'distance',label:'与导线距离（示意，滑杆）',min:0.6,max:1.4,step:0.1")
    &&host.includes("key:'needleSide',label:'磁针位置（0 下方／1 上方）',min:0,max:1,step:1")
    &&/currentTag:em115CurrentTag\(q\.current\)/.test(engAdd)
    &&/distanceTag:em115DistanceTag\(q\.distance\)/.test(engAdd)
    &&/needleSideNum:Number\(q\.needleSide\)/.test(engAdd)
    &&/function em115CurrentTag/.test(engAdd)&&/function em115DistanceTag/.test(engAdd));
  ok('1.4 13 份交付同源、分层源码 LF，右栏三列与教材结论闸门没被改动',
    !src.includes('\r\n')&&DELIVERIES.length===13
    &&DELIVERIES.every(n=>{const s=rd(n);return s.includes('data-em117-rule')
      &&s.includes('em115CurrentTag')&&s.includes('key:\'current\'')
      &&!s.includes('id="em115Panel"')&&!s.includes('data-em115-task=')
      &&s.includes('InquiryCore.init(');})
    &&/cols:\['电路','电流方向','磁针'\]/.test(host)
    &&typeof M.emConclusionReady==='function'
    &&!/μT|μ₀I|tan α|B=/.test(M.EM_TEXTBOOK.oersted));

  /* ---- 2. 内核：范围净化、越界与旧深链 ---- */
  const P=(p)=>M.emParams('oersted',p||{}),F=(p)=>M.emFrame('oersted',p||{},null);
  ok('2.1 越界一律净化进范围：min/max 边界、小数、非法字符串与旧枚举都落回等价数值',
    P({current:9,distance:-3,needleSide:7}).current===1.5
    &&P({current:-5,distance:99,needleSide:-2}).current===0.5
    &&P({current:-5,distance:99,needleSide:-2}).distance===1.4
    &&P({current:'x',distance:'y',needleSide:'z'}).current===1
    &&P({current:'x',distance:'y',needleSide:'z'}).needleSide===0
    &&P({current:'large',distance:'near',needleSide:'above'}).current===1.3
    &&P({current:'large',distance:'near',needleSide:'above'}).distance===0.7
    &&P({current:'large',distance:'near',needleSide:'above'}).needleSide===1
    &&M.EM115_OERSTED.ranges.current.step===0.1&&M.EM115_OERSTED.ranges.distance.step===0.1);
  ok('2.2 电流从小到大偏转单调增、距离从近到远偏转单调减，位置与断电仍按教材翻向/归零',
    (()=>{const c=[0.5,0.8,1,1.2,1.5].map(v=>F({current:v}).rig.angle);
      const d=[0.6,0.8,1,1.2,1.4].map(v=>F({distance:v}).rig.angle);
      return c.every((v,i)=>i===0||v<c[i-1])&&d.every((v,i)=>i===0||v>d[i-1]);})()
    &&F({needleSide:1}).rig.angle===38&&F({power:'off'}).rig.angle===0
    &&F({current:1.3,distance:0.7}).rig.angle===-62
    &&Object.isFrozen(M.EM115_OERSTED.ranges.current));
  ok('2.3 观察卡/滑杆/状态栏读同一份帧：currentTag、distanceTag、needleSide 与偏角同源',
    (()=>{const x=F({current:1.3,distance:0.7,needleSide:1});
      return x.em115.currentTag==='较大'&&x.em115.distanceTag==='较近'
        &&x.em115.needleSide==='above'&&x.em115.needleSideNum===1
        &&x.em115.deflection===62&&x.rig.angle===62
        &&x.statusText.includes('62°')&&x.em115.rule.length===3;})()
    &&F({current:0.7,distance:1.3}).em115.currentTag==='较小'
    &&F({current:0.7,distance:1.3}).em115.distanceTag==='较远');

  /* ---- 3. 真人界面逐格 ---- */
  const br=await chromium.launch();
  const ctx=await br.newContext({viewport:{width:1440,height:1050}});
  await ctx.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
  const p=await ctx.newPage();
  p.on('pageerror',e=>pageErrs.push(e.message));
  p.on('console',m=>{if(m.type()==='error')pageErrs.push(m.message)});
  const open=async u=>{await p.goto(u);await p.waitForTimeout(560)};
  const snap=()=>p.evaluate(()=>{
    const q=s=>document.querySelector(s),b=q('#board'),
      box=e=>{if(!e)return null;const r=e.getBoundingClientRect();
        return {x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height)}};
    const ts=[...b.querySelectorAll('text')].map(t=>({s:t.textContent.trim(),b:t.getBBox()})).filter(x=>x.s);
    const hit=[];
    for(let i=0;i<ts.length;i++)for(let j=i+1;j<ts.length;j++){
      const a=ts[i].b,c=ts[j].b,w=Math.min(a.x+a.width,c.x+c.width)-Math.max(a.x,c.x),
        h=Math.min(a.y+a.height,c.y+c.height)-Math.max(a.y,c.y);
      if(w>1&&h>1)hit.push(ts[i].s+' × '+ts[j].s);}
    const card=q('#board [data-e85-card]'),rule=q('#board [data-em117-rule]'),cb=box(card),rb=box(rule),
      status=box(q('#board [data-e85-status]')),notice=box(q('[data-e85-notice]')),side=q('#inquirySide');
    return {exp:state.exp,p:{...state.p},
      card:{box:cb,text:(card?.textContent||'').replace(/\s+/g,' ')},
      rule:{dom:!!rule,box:rb,dir:rule?.getAttribute('data-em117-rule-dir'),
        text:(rule?.textContent||'').replace(/\s+/g,' '),
        below:!!(cb&&rb&&rb.x>=cb.x-6&&rb.y>=cb.y+cb.h-12&&rb.y<=cb.y+cb.h+30
          &&Math.abs(rb.w-cb.w)<=30),
        clearStatus:!!(rb&&status&&(rb.y+rb.h<=status.y||rb.x>=status.x+status.w||rb.x+rb.w<=status.x)),
        clearNotice:!!(rb&&notice&&rb.y+rb.h<=notice.y+2)},
      status:status,notice:notice,
      scene:{def:q('[data-em97-scene="oersted"]')?.getAttribute('data-em115-deflection'),
        side:q('[data-em97-scene="oersted"]')?.getAttribute('data-em115-side'),
        chain:q('[data-em97-scene="oersted"]')?.getAttribute('data-em115-chain'),
        rings:q('[data-em115-field]')?.getAttribute('data-em115-rings')},
      ranges:Object.fromEntries([...document.querySelectorAll('#controls input[type=range][data-key]')]
        .map(n=>[n.dataset.key,{min:+n.min,max:+n.max,step:+n.step,value:+n.value,
          readout:q('#v-'+n.dataset.key)?.textContent.trim()}])),
      selects:Object.assign(Object.fromEntries([...document.querySelectorAll('#controls select[data-key]')]
        .map(n=>[n.dataset.key,n.value])),
        /* 123 节：通断下拉搬进画面，值仍写同一份 state.p；画面开关文字一起验同源。 */
        {power:state.p.power,sw:(q('#board [data-em97-switch-hit]')?.textContent||'').replace(/\s+/g,' ').trim()}),
      side:{title:side?.querySelector('h3')?.textContent.trim(),box:box(side),
        children:[...side.children].map(x=>x.id||x.tagName),
        steps:[...document.querySelectorAll('#inquirySteps [data-step]')].length,
        panel:!!q('#em115Panel'),tasks:document.querySelectorAll('[data-em115-task]').length,
        quiz:document.querySelectorAll('[data-em115-quiz]').length,
        chain:document.querySelectorAll('.em115-chain li').length,
        buttons:[...document.querySelectorAll('#em115PowerBtn,#em115ReverseBtn,#em115ResetBtn,#em115PosBelow,#em115PosAbove,#em115FieldBtn')].length},
      api:window.__EM115__?window.__EM115__.frame():null,
      hit,texts:ts.map(x=>x.s),statusText:q('#status')?.textContent||''};
  });
  const slide=async(k,v)=>{await p.$eval('#controls input[type=range][data-key="'+k+'"]',
    (n,x)=>{n.value=String(x);n.dispatchEvent(new Event('input',{bubbles:true}))},v);
    await p.waitForTimeout(190)};
  const pick=async(k,v)=>{if(await I123(p,k,v)){await p.waitForTimeout(210);return}await p.selectOption('#controls select[data-key="'+k+'"]',v);await p.waitForTimeout(200)};

  await open(topic+'?exp=oersted');let s=await snap();
  ok('3.1 右手定则白卡落在观察与记录蓝卡正下方那块空白，且不压状态栏/免责、画面 0 相压',
    s.card.box.x===s.rule.box.x&&s.rule.box.y>=s.card.box.y+s.card.box.h
    &&s.rule.box.y-s.card.box.y-s.card.box.h<=20&&s.rule.below
    &&s.rule.box.w===s.card.box.w&&s.rule.clearStatus&&s.rule.clearNotice
    &&s.rule.text.includes('右手定则：四指绕向就是磁场方向')
    &&s.rule.text.includes('拇指：电流（蓝）')&&s.rule.text.includes('四指：磁场环绕（青绿）')
    &&s.rule.text.includes('右手握住通电直导线')&&s.rule.text.includes('磁针 N 极沿该处磁场方向受力')
    &&s.hit.length===0,JSON.stringify([s.card.box,s.rule,s.status,s.notice,s.hit]));
  ok('3.2 右栏只剩做中学三步：无观察栏/对照/练习/附加按钮，高度从 1955px 量级收回',
    s.side.title==='做中学 · 三步'&&s.side.box.h<700&&s.side.box.w===300
    &&!s.side.panel&&s.side.tasks===0&&s.side.quiz===0&&s.side.chain===0&&s.side.buttons===0
    &&s.side.children.includes('inquirySteps')&&s.side.children.includes('dataPanel')
    &&s.side.children.length<=8,
    JSON.stringify(s.side));
  ok('3.3 三条 range 都在指定范围内、有中文回显，旧三档 SELECT 一个不剩',
    Object.keys(s.ranges).join(',')==='current,distance,needleSide'
    &&s.ranges.current.min===0.5&&s.ranges.current.max===1.5&&s.ranges.current.step===0.1
    &&s.ranges.distance.min===0.6&&s.ranges.distance.max===1.4&&s.ranges.distance.step===0.1
    &&s.ranges.needleSide.min===0&&s.ranges.needleSide.max===1&&s.ranges.needleSide.step===1
    &&s.ranges.current.readout==='1.0 · 中等'&&s.ranges.distance.readout==='1.0 · 中等'
    &&s.ranges.needleSide.readout==='导线下方'
    &&!['current','distance','needleSide'].some(k=>k in s.selects),
    JSON.stringify([s.ranges,s.selects]));
  /* 连续拖：不只测两个端点，范围内每一档都真改画面与观察卡 */
  const sweep=[];
  for(const v of [0.5,0.8,1,1.2,1.5]){
    await slide('current',v);const x=await snap();
    sweep.push([v,+x.scene.def,x.ranges.current.readout,x.api.currentTag,
      x.card.text.includes('电流大小：'+x.api.currentTag+'（'+v+'）'),x.hit.length]);
  }
  ok('3.4 电流滑杆 5 档连续可调：偏角单调增、中文档位与观察卡/状态栏同源、每档 0 相压',
    sweep.every(r=>r[4]&&r[5]===0)
    &&sweep.every((r,i)=>i===0||r[1]<sweep[i-1][1])
    &&sweep[0][2]==='0.5 · 较小'&&sweep[2][2]==='1.0 · 中等'&&sweep[4][2]==='1.5 · 较大'
    &&sweep[0][3]==='较小'&&sweep[4][3]==='较大',JSON.stringify(sweep));
  const dsweep=[];
  for(const v of [0.6,0.8,1,1.2,1.4]){
    await slide('distance',v);const x=await snap();
    dsweep.push([v,+x.scene.def,x.ranges.distance.readout,x.api.distanceTag,
      x.card.text.includes('与导线距离：'+x.api.distanceTag+'（'+v+'）'),x.rule.below,x.hit.length]);
  }
  /* 偏角带符号（向北为负），比的是「偏转大小」＝绝对值；电流停在 1.5 时最近两档
   * 会碰到 62° 示意封顶（内核 emcl 上限），允许持平但不许反向增大。 */
  ok('3.5 距离滑杆 5 档连续可调：偏转大小不增且有明显下降、中文档位与观察卡同源、卡片位置不动',
    dsweep.every(r=>r[4]&&r[5]&&r[6]===0)
    &&dsweep.every((r,i)=>i===0||Math.abs(r[1])<=Math.abs(dsweep[i-1][1]))
    &&Math.abs(dsweep[4][1])<Math.abs(dsweep[0][1])-15
    &&dsweep[0][2]==='0.6 · 较近'&&dsweep[4][2]==='1.4 · 较远',JSON.stringify(dsweep));
  await slide('current',1);await slide('distance',1);await slide('needleSide',1);s=await snap();
  ok('3.6 磁针位置滑杆 0→1：上方反向、探针换边、观察卡/右手定则方向同步、0 相压',
    s.ranges.needleSide.value===1&&s.scene.side==='above'&&s.api.needleSide==='above'
    &&s.api.deflection===38&&s.card.text.includes('磁针位置：导线上方')
    &&s.ranges.needleSide.readout==='导线上方'&&s.rule.below&&s.hit.length===0);
  await pick('direction','south');s=await snap();
  ok('3.7 换向时右手定则卡方向标记跟着翻，说明文字不泄漏高中定量公式',
    s.rule.dir==='south'&&s.api.eastWest===-1&&s.rule.below
    &&!s.texts.some(t=>/μT|μ₀I|tan α|B=/.test(t))&&s.hit.length===0);
  /* 全范围网格：电流 11 档 × 距离 9 档 × 位置 2 × 通断 2，抽查 40 组 + 四角 */
  let grid=[];
  const CU=[0.5,0.8,1.1,1.5],DI=[0.6,0.9,1.2,1.4];
  for(const pw of ['on','off'])for(const sd of [0,1])for(const cu of CU)for(const di of DI){
    await p.evaluate(([pw,sd,cu,di])=>{const A=window.__EM115__;
      A.set('power',pw);A.set('needleSide',sd);A.set('current',cu);A.set('distance',di);},[pw,sd,cu,di]);
    const x=await snap();grid.push([pw,sd,cu,di,x.hit.length,
      x.scene.chain===String(x.api.chainOn)&&x.rule.below&&x.rule.clearNotice
      &&x.card.text.includes('电流大小：'+x.api.currentTag)
      &&x.card.text.includes('与导线距离：'+x.api.distanceTag)]);
  }
  ok('3.8 2×2×4×4＝64 组全范围画面文字 0 相压，画面链/观察卡/内核帧/卡片位置四者同源',
    grid.length===64&&grid.every(r=>r[4]===0&&r[5]),
    JSON.stringify(grid.filter(r=>r[4]||!r[5])));
  /* 深链：数值、旧枚举、越界三形态 */
  await open(topic+'?exp=oersted&current=1.3&distance=0.7&needleSide=1&power=off&direction=south');s=await snap();
  ok('3.9 数值深链：五档参数、宿主滑杆、观察卡与画面读同一份净化帧',
    s.ranges.current.value===1.3&&s.ranges.distance.value===0.7&&s.ranges.needleSide.value===1
    &&s.selects.power==='off'&&/开关断开/.test(s.selects.sw)&&s.selects.direction==='south'
    &&s.api.currentTag==='较大'&&s.api.distanceTag==='较近'&&s.api.deflection===0
    &&s.rule.dir==='south'&&s.card.text.includes('较大（1.3）')&&s.hit.length===0);
  await open(topic+'?exp=oersted&current=large&distance=near&needleSide=above');s=await snap();
  ok('3.9b 旧枚举深链与越界深链都落回范围内，不出现 NaN 读数',
    s.ranges.current.value===1.3&&s.ranges.distance.value===0.7&&s.ranges.needleSide.value===1
    &&!s.card.text.includes('NaN')&&!s.rule.text.includes('NaN')
    &&!s.statusText.includes('NaN')&&s.hit.length===0);
  await open(topic+'?exp=oersted&current=99&distance=-5&needleSide=8');s=await snap();
  ok('3.9c 越界深链被内核净化：current=1.5、distance=0.6、needleSide=1',
    s.ranges.current.value===1.5&&s.ranges.distance.value===0.6&&s.ranges.needleSide.value===1
    &&!s.card.text.includes('NaN')&&s.hit.length===0);
  /* 反例：别的课不出现这张卡与三条滑杆 */
  for(const e of ['handGenerator','coilTwist','fieldDirection']){
    await open(topic+'?exp='+e);const x=await snap();
    ok('3.10 反例 '+e+'：不出现右手定则卡与奥斯特三条滑杆，画面 0 相压',
      !x.rule.dom&&Object.keys(x.ranges).length===0&&x.hit.length===0&&x.exp===e);
  }
  ok('3.11 全程 0 页面错误',pageErrs.length===0,JSON.stringify(pageErrs));
  console.log(`==== 第一百一十七节专项：${pass} PASS / ${fail} FAIL ====`);
  await br.close();process.exit(fail?1:0);
})();
