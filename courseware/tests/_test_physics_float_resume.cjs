/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 第一百二十四节等价迁移：页签按钮统一去掉，切页走同一个 switchView。
 * 「改实验条件要从当前位置继续浮沉」专项。
 * 用户原话：「浮体的浮沉应该在当前位置进行 不要每次调整完回到原来的位置再动 要跟实际情况绑定」。
 *
 * 改前实测：木块漂浮停在 y=306.4，把质量改到 2 kg，第一帧 y 直接跳回 330
 * （最初放进水里的位置），再重新沉一遍；实验台页更干脆，运动状态被清空、
 * 画面回到 330、提示还写着「改参数会回到起点」。
 *
 * 外部依据：人教版八下 10.3 浮沉条件；鸡蛋加盐实验的步骤原文写「原本沉底的
 * 鸡蛋慢慢从杯底浮上水面」「加水稀释后鸡蛋从漂浮慢慢下沉」，都是从当下位置开始；
 * PhET《Buoyancy》教师指南把「滑杆 MODIFY mass/density/fluid」和「Reset All」
 * 明确分成两种操作，调参不重置整个实验。
 *
 * 三格验证（每格 ≥3 次观测，不用单样本下结论）：
 * ① 旧题——「再看一次」/换示例仍从头重放、悬浮不乱挪、速度实验改参数仍归零；
 * ② 新题——三组不同参数逐次改都从当前位置连续运动、沉底改轻从杯底上浮、
 *    漂浮调小密度从漂浮下沉、切页回来不瞬移、实验台页两页同源；
 * ③ 反例——合力为 0 时不许自己挪、没有容器不启动、无脚本错误。
 */
const {chromium}=require('playwright');
const I124=require('./_test_i124_bridge.cjs');
const path=require('path');
const url=f=>'file://'+path.join(__PROJECT_DIR__,f);
let pass=0,fail=0;
const ok=(name,cond,extra)=>{if(cond){pass++;console.log('PASS '+name)}else{fail++;console.log('FAIL '+name+' | '+String(extra||'').slice(0,320))}};
const near=(a,b,eps=2)=>Math.abs(Number(a)-Number(b))<=eps;
/* 用屏幕矩形量三个力标签有没有挤在一起，getBBox() 不含 transform 会漏判。 */
const labelOverlaps=p=>p.evaluate(()=>{
  const ts=[...document.querySelectorAll('#buildBoard .comp[data-type="block"] text')]
    .filter(t=>/F浮=|合力|G=/.test(t.textContent));
  const out=[];
  for(let i=0;i<ts.length;i++)for(let j=i+1;j<ts.length;j++){
    const a=ts[i].getBoundingClientRect(),c=ts[j].getBoundingClientRect();
    if(Math.min(a.right,c.right)-Math.max(a.left,c.left)>1
      &&Math.min(a.bottom,c.bottom)-Math.max(a.top,c.top)>1)
      out.push(ts[i].textContent+' ⟷ '+ts[j].textContent);
  }
  return out;
});
const openBuild=async(b,file,preset)=>{
  const p=await b.newPage({viewport:{width:1440,height:1000}});
  const errs=[];p.on('pageerror',e=>errs.push(String(e)));
  await p.goto(url(file));
  await I124(p,'build');await p.waitForTimeout(160);
  if(preset){await p.click('#buildExamples [data-preset="'+preset+'"]');await p.waitForTimeout(200)}
  return {p,errs};
};
const pick=(p,t)=>p.evaluate(t=>{
  const g=document.querySelector('#buildBoard .comp[data-type="'+t+'"]');
  if(!g)return 'NO_COMP';
  g.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,clientX:500,clientY:400}));
  window.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,clientX:500,clientY:400}));
  return 'OK';
},t);
const setProp=(p,k,v)=>p.evaluate(([k,v])=>{
  const el=document.querySelector('#buildInspector [data-pk="'+k+'"]');
  if(!el)return 'NO_INPUT:'+k;
  el.value=String(v);
  el.dispatchEvent(new Event(el.tagName==='SELECT'?'change':'input',{bubbles:true}));
  return 'OK';
},[k,v]);
const blockY=p=>p.evaluate(()=>{
  const c=build.comps.find(x=>x.type==='block');
  const st=buildFloat.states[c?c.id:''];
  return {y:c?c.y:null,v:st?st.v:null,phase:st?st.phase:null,
    home:Object.values(buildFloat.home)[0],start:Object.values(buildFloat.start)[0],
    running:buildFloat.running,done:buildFloat.done};
});
const settle=p=>p.waitForFunction(()=>buildFloat.done&&!buildFloat.running,{timeout:9000});
const rehome=async(p,preset)=>{
  await p.click('#buildExamples [data-preset="'+preset+'"]');
  await p.waitForTimeout(180);await settle(p).catch(()=>{});
};

(async()=>{
  const b=await chromium.launch();

  /* ---------- 一、自由搭建页：三组参数，改完都不许瞬移 ---------- */
  {
    const {p,errs}=await openBuild(b,'力学实验台.html','buoyancy');
    await settle(p).catch(()=>{});
    const base=await blockY(p);
    ok('1.1 起点状态：木块漂浮在 y≈306，最初放进水里的位置是 330',
      near(base.y,306.4,3)&&near(base.home,330,1),JSON.stringify(base));
    const cases=[
      {name:'改质量 0.8→2 kg',t:'block',k:'mass',v:2},
      {name:'改体积 0.001→0.0004 m³',t:'block',k:'volume',v:0.0004},
      {name:'改液体密度 1000→300 kg/m³',t:'beaker',k:'rho',v:300}
    ];
    const rows=[];
    for(const c of cases){
      await rehome(p,'buoyancy');
      const before=await blockY(p);
      await pick(p,c.t);
      const r=await setProp(p,c.k,c.v);
      const after=await blockY(p);      // 同一个 JS 任务里读，第一帧还没跑
      await p.waitForTimeout(750);
      const later=await blockY(p);
      rows.push({name:c.name,r,before:before.y,after:after.y,later:later.y,
        phase:later.phase,start:after.start,home:after.home});
    }
    ok('1.2 三组不同参数：改完第一帧 y 完全不变（旧版一律跳回 330）',
      rows.length===3&&rows.every(r=>r.r==='OK'&&near(r.before,r.after,0.5)),JSON.stringify(rows));
    ok('1.3 三组都从当前位置连续往下沉，最终到杯底附近',
      rows.every(r=>r.later>r.after+5&&near(r.later,346,6)),
      JSON.stringify(rows.map(r=>[r.name,r.after,r.later,r.phase])));
    ok('1.4 虚线起点框挪到「调整那一刻」，但「再看一次」的最初起点仍保留',
      rows.every(r=>near(r.start,r.before,0.01)&&near(r.home,330,1)),
      JSON.stringify(rows.map(r=>[r.start,r.home])));
    ok('1.5 运动条写出「改参数从当前位置继续动」且不再说「重放」',
      await p.evaluate(()=>{const t=document.querySelector('#floatHint').textContent;
        return t.includes('从当前位置继续')&&t.includes('不回到起点')&&!t.includes('改参数重放')}),'');
    // 审核修正：放大第二张截图发现 F浮≈8N 时「F浮」标签与「合力」行挤成一行。
    // 旧断言只测 0.5N / 10N 两个极端，这里按五档浮力把三个标签的屏幕矩形两两量一遍。
    const overlaps=[];
    for(const [mass,rho] of [[0.8,1000],[2,1000],[0.2,1000],[0.8,300],[0.05,1100]]){
      await rehome(p,'buoyancy');
      if(rho!==1000){await pick(p,'beaker');await setProp(p,'rho',rho)}
      await pick(p,'block');await setProp(p,'mass',mass);
      await p.waitForTimeout(70);
      overlaps.push({mass,rho,hit:await labelOverlaps(p)});
    }
    ok('1.6 审核修正（5 档浮力）：F浮 / G / 合力 三个标签两两不相交',
      overlaps.length===5&&overlaps.every(r=>r.hit.length===0),JSON.stringify(overlaps));
    ok('1.7 自由搭建页无脚本报错',errs.length===0,errs.join(' | '));
    await p.close();
  }

  /* ---------- 二、教材场景：鸡蛋加盐，从杯底上浮 / 稀释，从漂浮下沉 ---------- */
  {
    const {p,errs}=await openBuild(b,'力学实验台.html','buoyancy');
    const up=[];
    for(const alt of [0.2,0.1,0.05]){
      await rehome(p,'buoyancy');
      await pick(p,'block');await setProp(p,'mass',2);await settle(p).catch(()=>{});
      const sunk=await blockY(p);
      await pick(p,'block');await setProp(p,'mass',alt);
      const first=await blockY(p);
      const labels=await labelOverlaps(p);
      await settle(p).catch(()=>{});
      const end=await blockY(p);
      up.push({alt,sunk:sunk.y,first:first.y,end:end.y,phase:end.phase,labels});
    }
    ok('2.1 三档「加盐变轻」：沉底后改轻，第一帧仍在杯底 y≈346，不回 330',
      up.length===3&&up.every(r=>near(r.sunk,346,6)&&near(r.first,r.sunk,0.5)),JSON.stringify(up));
    ok('2.1b 沉底上浮这一帧的三个力标签也不挤在一起',
      up.every(r=>r.labels.length===0),JSON.stringify(up.map(r=>r.labels)));
    ok('2.2 三档都从杯底连续上浮到漂浮，越轻露出越多',
      up.every(r=>r.end<r.first-20&&r.phase==='漂浮')
        &&up[0].end>=up[1].end&&up[1].end>=up[2].end,JSON.stringify(up));
    const down=[];
    for(const rho of [600,300,150]){
      await rehome(p,'buoyancy');
      const floating=await blockY(p);
      await pick(p,'beaker');await setProp(p,'rho',rho);
      const first=await blockY(p);
      await settle(p).catch(()=>{});
      const end=await blockY(p);
      down.push({rho,floating:floating.y,first:first.y,end:end.y,phase:end.phase});
    }
    ok('2.3 三档「加水稀释」：漂浮时调小液体密度，从漂浮位置往下沉到杯底',
      down.length===3&&down.every(r=>near(r.first,r.floating,0.5)&&r.end>r.first+20
        &&near(r.end,346,6)),JSON.stringify(down));
    ok('2.4 教材场景专项无脚本报错',errs.length===0,errs.join(' | '));
    await p.close();
  }

  /* ---------- 三、反例：该从头时仍从头、合力为零不乱挪、速度实验不退化 ---------- */
  {
    const {p,errs}=await openBuild(b,'力学实验台.html','buoyancy');
    const againRows=[];
    for(let i=0;i<3;i++){
      await rehome(p,'buoyancy');
      const stopped=await blockY(p);
      await p.click('#floatBtn');await p.waitForTimeout(60);
      const again=await blockY(p);
      againRows.push({stopped:stopped.y,again:again.y});
      await settle(p).catch(()=>{});
    }
    ok('3.1 反例（3 次）：点「再看一次」仍回到最初放进水里的 330，完整重放一次',
      againRows.length===3&&againRows.every(r=>near(r.again,330,1)&&r.again>r.stopped),
      JSON.stringify(againRows));
    await settle(p).catch(()=>{});
    await I124(p,'lab');await p.waitForTimeout(120);
    await I124(p,'build');await p.waitForTimeout(120);
    const back=await blockY(p);
    ok('3.2 反例：切到别的页签再切回来不瞬移，从离开那一帧接着动',
      !near(back.y,330,1),JSON.stringify({y:back.y,home:back.home}));
    // 合力为 0 的悬浮：三组「质量与体积同步改、G 仍等于 F浮」都不该自己挪
    const hoverRows=[];
    for(const [m,V] of [[2,0.002],[0.5,0.0005],[1.5,0.0015]]){
      await rehome(p,'buoyancy');
      await pick(p,'block');await setProp(p,'mass',1);await settle(p).catch(()=>{});
      const hover=await blockY(p);
      const hover2=await p.evaluate(([m,V])=>{
        const c=build.comps.find(x=>x.type==='block');
        c.volume=V;
        const el=document.querySelector('#buildInspector [data-pk="mass"]');
        el.value=String(m);el.dispatchEvent(new Event('input',{bubbles:true}));
        return {y:c.y};
      },[m,V]);
      hoverRows.push({m,V,a:hover.y,b:hover2.y});
    }
    ok('3.3 反例（3 组）：合力仍为 0 时木块不自己挪（换受力不等于换位置）',
      hoverRows.length===3&&hoverRows.every(r=>near(r.a,r.b,0.5)),JSON.stringify(hoverRows));
    ok('3.4 反例：清空画布后不再启动浮沉动画',
      await (async()=>{await p.click('#buildClear');
        return p.evaluate(()=>!buildFloat.running&&Object.keys(buildFloat.states).length===0)})(),'');
    ok('3.5 反例：自由搭建页全程无脚本报错',errs.length===0,errs.join(' | '));
    await p.close();
  }
  {
    /* 第八十五节等价迁移：speed 页按教材验收实验重做，不再有运动条与 time 控件。
       旧题「改参数回到顶端、停表归零（走的是另一条路）」在新画法下对应：
       改 t1 后由同一帧重算，画面停表／v1／状态栏／读数区四处同源，
       且自由搭建的 recalcKeepFloat 没串进来（labMotion.st 仍为 null）。比较符不放宽。 */
    const p=await b.newPage({viewport:{width:1440,height:1000}});
    const errs=[];p.on('pageerror',e=>errs.push(String(e)));
    await p.goto(url('力学-运动与力.html'));
    await I124(p,'lab');await p.waitForTimeout(150);
    await p.click('#expTabs [data-exp="speed"]');await p.waitForTimeout(180);
    const before=await p.evaluate(()=>({
      texts:[...document.querySelectorAll('#board text')].map(t=>t.textContent),
      status:document.querySelector('#status').textContent,
      readout:document.querySelector('#readout').textContent}));
    await p.evaluate(()=>{const i=document.querySelector('#controls input[data-key="t1"]');
      i.value='6';i.dispatchEvent(new Event('input',{bubbles:true}))});
    await p.waitForTimeout(150);
    const after=await p.evaluate(()=>({
      texts:[...document.querySelectorAll('#board text')].map(t=>t.textContent),
      status:document.querySelector('#status').textContent,
      readout:document.querySelector('#readout').textContent,
      st:labMotion.st,motion:document.querySelector('#motionBtn').style.display,
      btn:document.querySelector('#motionBtn').textContent}));
    ok('3.6 旧题不退化：速度实验改参数按同一帧重算，画面／状态栏／读数同源，浮沉续动没串进来',
      before.texts.some(t=>t==='停表 t = 5 s')&&after.texts.some(t=>t==='停表 t = 6 s')
      &&after.texts.some(t=>t==='全程 v1 = 0.2 m/s')
      &&/t=6 s，v=0\.2 m\/s/.test(after.status)&&/0\.2/.test(after.readout)
      &&after.status!==before.status&&after.readout!==before.readout
      &&after.st===null&&after.motion!=='none'&&after.btn.includes('开始实验'),
      JSON.stringify({before:before.status,after:after.status,readout:after.readout,st:after.st}));
    ok('3.7 速度实验页无脚本报错',errs.length===0,errs.join(' | '));
    await p.close();
  }

  /* ---------- 四、实验台页：两页同源，改参数也从当前位置继续 ---------- */
  {
    const p=await b.newPage({viewport:{width:1440,height:1000}});
    const errs=[];p.on('pageerror',e=>errs.push(String(e)));
    await p.goto(url('力学-浮力.html')+'?exp=buoyancy');
    await I124(p,'lab');await p.waitForTimeout(180);
    await p.click('#motionBtn');await p.waitForTimeout(3000);
    const before=await p.evaluate(()=>({y:labMotion.st&&labMotion.st.y,
      v:labMotion.st&&labMotion.st.v,running:labMotion.running}));
    ok('4.1 实验台页浮到液面附近且动画在跑',before.y<330&&before.running,JSON.stringify(before));
    // 每次显式「重做一次」回到 330：按钮在动画跑着时是「停止」，要先停再开始。
    const restartLab=async()=>{
      if(await p.evaluate(()=>labMotion.running)){
        await p.click('#motionBtn');await p.waitForTimeout(60);
      }
      await p.click('#motionBtn');await p.waitForTimeout(60);
    };
    const rows=[];
    for(const m of [2,1.5,1.2]){
      await restartLab();await p.waitForTimeout(2600);
      // 同一个 JS 任务里改参数并立刻读：这时下一帧还没跑，位置必须一模一样。
      const r=await p.evaluate(m=>{
        const b0=labMotion.st&&labMotion.st.y;
        const i=document.querySelector('#controls input[data-key="mass"]');
        i.value=String(m);i.dispatchEvent(new Event('input',{bubbles:true}));
        return {m,b0,a0:labMotion.st&&labMotion.st.y,running:labMotion.running,
          stNull:labMotion.st===null};
      },m);
      rows.push(r);
    }
    ok('4.2 三档改质量：运动状态没被清空、位置连续（旧版 st 直接变 null、画面回 330）',
      rows.length===3&&rows.every(r=>r.running&&!r.stNull&&r.a0!=null
        &&near(r.b0,r.a0,0.5)),JSON.stringify(rows));
    await p.waitForTimeout(900);
    const sank=await p.evaluate(()=>labMotion.st&&labMotion.st.y);
    ok('4.3 改重后按新合力继续下沉',sank>rows[0].a0+5,JSON.stringify({from:rows[0].a0,to:sank}));
    ok('4.4 运动条写出「改参数只换受力，从当前位置继续动」，不再说回到起点',
      await p.evaluate(()=>{const t=document.querySelector('#motionHint').textContent;
        return t.includes('从当前位置继续')&&t.includes('不回到起点')&&!t.includes('改参数会回到起点')}),'');
    await restartLab();
    const fresh=await p.evaluate(()=>labMotion.st&&labMotion.st.y);
    ok('4.5 反例：点「再做一次」仍从 330 完整重放（两种操作没有混成一种）',
      near(fresh,330,3),JSON.stringify({fresh}));
    ok('4.6 实验台页无脚本报错',errs.length===0,errs.join(' | '));
    await p.close();
  }

  await b.close();
  console.log('\n结果：'+pass+' PASS / '+fail+' FAIL');
  process.exit(fail?1:0);
})();
