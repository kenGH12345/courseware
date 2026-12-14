/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 第一百二十四节等价迁移：页签按钮统一去掉，切页走同一个 switchView。
 * 关联链专项：用户四条反馈「改了密度/深度/砝码/木块，画面没反应」。
 * 上一轮只验了反例（不该报的别报），漏掉正例（该变的必须变），所以这次
 * 每组都用三档参数验证单调关系，而不是单样本 A/B 就下结论。
 *
 * 教材依据（规范性）：人教版八下 9.1 压强（转换法/控制变量法）、
 * 9.2 液体压强（U形管 Δh 反映压强、同深度各方向相等）、10.3 浮沉条件；
 * 连通器原理 Δp=ρ管·g·Δh（工程上叫 U-Tube manometer）。
 * 示意刻度、示意位移是工程判断，不是教材规定，画面已标「示意」。
 */
const {chromium}=require('playwright');
const I124=require('./_test_i124_bridge.cjs');
const path=require('path');
const url=f=>'file://'+path.join(__PROJECT_DIR__,f);
let pass=0,fail=0;
const ok=(name,cond,extra)=>{if(cond){pass++;console.log('PASS '+name)}else{fail++;console.log('FAIL '+name+' | '+String(extra||'').slice(0,300))}};
const mono=(arr,dir)=>arr.every((v,i)=>i===0||(dir>0?v>arr[i-1]:v<arr[i-1]));
const numIn=(t,re)=>{const m=String(t||'').match(re);return m?Number(m[1]):-1};

const setRange=(p,k,v)=>p.evaluate(([k,v])=>{
  const i=document.querySelector('#controls input[data-key="'+k+'"]');
  i.value=String(v);i.dispatchEvent(new Event('input',{bubbles:true}));
},[k,v]);
const setSelect=(p,k,v)=>p.evaluate(([k,v])=>{
  const s=document.querySelector('#controls select[data-key="'+k+'"]');
  s.value=String(v);s.dispatchEvent(new Event('change',{bubbles:true}));
},[k,v]);
// 元件互相遮挡，直接派发事件选中，别靠坐标点击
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

const labSnap=p=>p.evaluate(()=>({
  delta:Number((document.querySelector('#board .comp[data-type="manometer"] path[data-delta]')||{}).dataset?.delta||-1),
  texts:[...document.querySelectorAll('#board text')].map(t=>t.textContent),
  status:document.querySelector('#status').textContent
}));
const buildSnap=p=>p.evaluate(()=>{
  const q=s=>[...document.querySelectorAll(s)];
  const mn=q('#buildBoard .comp[data-type="manometer"] path[data-delta]')[0];
  // 新版探头盒画在 translate(px py) 的旋转组里，rect 的 y 是局部常量 -9，
  // 读属性会永远不变。量 [data-probe-dir] 的屏幕矩形才是「真的有没有下移」。
  const probe=q('#buildBoard .comp[data-type="manometer"] [data-probe-dir]')[0];
  return {
    delta:Number(mn?.dataset?.delta||-1),
    dents:q('#buildBoard .comp[data-type="sponge"] path[data-dent]').map(x=>Number(x.dataset.dent)),
    texts:q('#buildBoard text').map(t=>t.textContent),
    probeY:probe?Math.round(probe.getBoundingClientRect().y):null,
    sink:q('#buildBoard .comp[data-type="pressureTable"] g[transform]').length>0,
    readout:document.querySelector('#buildReadout').textContent,
    // 三态判定只读「物块浸在…里」这一行。整块读数里还写着教材方向
    // 「F浮>G 上浮、F浮<G 下沉」，拿整块文本找「上浮」会永远命中。
    floatRow:(document.querySelector('#buildReadout [data-link-note="floatState"]')||{}).textContent||''
  };
});
const open=async(b,file,view,exp,preset)=>{
  const p=await b.newPage({viewport:{width:1280,height:1000}});
  const errs=[];p.on('pageerror',e=>errs.push(String(e)));
  await p.goto(url(file));
  await I124(p,view);await p.waitForTimeout(160);
  if(exp){await p.click('#expTabs [data-exp="'+exp+'"]');await p.waitForTimeout(180)}
  if(preset){await p.click('#buildExamples [data-preset="'+preset+'"]');await p.waitForTimeout(200)}
  return {p,errs};
};

(async()=>{
  const b=await chromium.launch();

  /* ===== 一、实验台页 9.2：两个密度方向相反，深度正相关 ===== */
  {
    const {p,errs}=await open(b,'力学-压强.html','lab','liquidPressure');
    const read=async(k,vals)=>{
      const out=[];
      for(const v of vals){await setRange(p,k,v);await p.waitForTimeout(150);out.push((await labSnap(p)).delta)}
      return out;
    };
    const byRho=await read('rho',[600,1000,1600]);
    ok('9.2 ρ液三档 600/1000/1600 → Δh 单调变大',mono(byRho,1),JSON.stringify(byRho));
    await setRange(p,'rho',1000);await p.waitForTimeout(150);
    const byH=await read('depth',[0.1,0.25,0.4]);
    ok('9.2 探头深度三档 0.1/0.25/0.4 → Δh 单调变大',mono(byH,1),JSON.stringify(byH));
    await setRange(p,'depth',0.2);await p.waitForTimeout(150);
    const byTube=await read('tubeRho',[800,1000,1600]);
    ok('9.2 ρ管三档 800/1000/1600 → Δh 单调变小（用户说「关系反了」的那条）',
      mono(byTube,-1),JSON.stringify(byTube));
    await setRange(p,'tubeRho',1000);await p.waitForTimeout(150);
    const same=[];
    for(const d of ['side','up','down']){await setSelect(p,'direction',d);await p.waitForTimeout(150);same.push((await labSnap(p)).delta)}
    ok('9.2 反例：同深度换橡皮膜朝向，三档 Δh 全相等',same.every(v=>v===same[0]),JSON.stringify(same));
    const s=await labSnap(p);
    ok('9.2 画面写明 p=ρ液gh 与 Δh=p/(ρ管g) 两个方向',
      s.texts.some(t=>/p\s*=\s*ρ液gh\s*=/.test(t))&&s.texts.some(t=>/Δh\s*=\s*p\/\(ρ管g\)\s*=/.test(t))
      // 新版画法把「两个密度方向相反」写进状态栏（那里能换行，不会挤进公式卡）。
      &&s.status.includes('ρ液越大')&&s.status.includes('ρ管越大')&&s.status.includes('反而越小')
      &&s.status.includes('杯里液体总深度不影响读数'),s.status.slice(-220));
    ok('9.2 实验台页无脚本错误',errs.length===0,errs.join(';'));
    await p.close();
  }

  /* ===== 二、自由搭建页：容器和U形管真的连起来了 ===== */
  {
    const {p,errs}=await open(b,'力学-压强.html','build',null,'liquidPressure');
    const byRho=[];
    for(const v of [600,1000,1600]){
      await pick(p,'beaker');await setProp(p,'rho',v);await p.waitForTimeout(170);
      byRho.push((await buildSnap(p)).delta);
    }
    ok('自由搭建：改烧杯 ρ液 三档 → U形管 Δh 跟着单调变大（以前纹丝不动）',
      mono(byRho,1),JSON.stringify(byRho));
    // 画面数值自洽：p 必须等于 烧杯ρ液 × 10 × 探头h
    await pick(p,'beaker');await setProp(p,'rho',600);await p.waitForTimeout(170);
    const s1=await buildSnap(p);
    ok('自由搭建：不再出现「ρ=600 却 p=2000Pa」，画面 p 与烧杯密度自洽',
      // 新版是分步代入写法 p=ρ液gh=600×10×0.2=1200 Pa，别再拿旧整句做子串匹配。
      s1.texts.some(t=>/p=ρ液gh=600×10×0\.2=1200 Pa/.test(t))&&s1.readout.includes('ρ液=600'),
      s1.texts.filter(t=>t.includes('Pa')).join('|'));
    const byH=[];const probeYs=[];
    for(const v of [0.1,0.3,0.5]){
      await pick(p,'manometer');await setProp(p,'depth',v);await p.waitForTimeout(170);
      const s=await buildSnap(p);byH.push(s.delta);probeYs.push(s.probeY);
    }
    ok('自由搭建：改探头深度三档 → Δh 单调变大且探头画面真的往下移',
      mono(byH,1)&&mono(probeYs,1),JSON.stringify({d:byH,y:probeYs}));
    const byTube=[];
    for(const v of [600,1000,1600]){
      await pick(p,'manometer');await setProp(p,'tubeRho',v);await p.waitForTimeout(170);
      byTube.push((await buildSnap(p)).delta);
    }
    ok('自由搭建：改U形管内染色水密度三档 → Δh 单调变小',
      mono(byTube,-1),JSON.stringify(byTube));
    // 反例：容器里液体总深度不影响探头压强（h 是探头到液面的距离）
    await pick(p,'manometer');await setProp(p,'tubeRho',1000);
    await pick(p,'manometer');await setProp(p,'depth',0.2);await p.waitForTimeout(150);
    const byFill=[];
    for(const v of [0.1,0.3,0.5]){
      await pick(p,'beaker');await setProp(p,'depth',v);await p.waitForTimeout(170);
      byFill.push((await buildSnap(p)).delta);
    }
    ok('自由搭建反例：只改杯里液体总深度三档，Δh 不变（物理上本就不该变）',
      byFill.every(v=>v===byFill[0]),JSON.stringify(byFill));
    ok('自由搭建：读数区写明「容器 → U形管压强计」关联链',
      s1.readout.includes('容器 → U形管压强计')&&s1.readout.includes('ρ管↑ → Δh↓'),
      s1.readout.slice(0,200));
    ok('自由搭建液体压强无脚本错误',errs.length===0,errs.join(';'));
    await p.close();
  }

  /* ===== 二·补 实验台页 9.1：砝码链，控件/状态栏/三幅图注/凹陷同源 ===== */
  {
    const {p,errs}=await open(b,'力学-压强.html','lab','pressure');
    const snap=()=>p.evaluate(()=>({
      status:document.querySelector('#status').textContent,
      texts:[...document.querySelectorAll('#board text')].map(t=>t.textContent),
      dents:[...document.querySelectorAll('#board .comp[data-type="sponge"] path[data-dent]')]
        .map(x=>Number(x.dataset.dent)),
      force:Number((document.querySelector('#controls input[data-key="force"]')||{}).value||-1)
    }));
    const ps=[],dents=[],forces=[],statuses=[],caps=[];
    for(const w of [2,5,8]){
      await setRange(p,'weight',w);await p.waitForTimeout(170);
      const s=await snap();
      ps.push(Number((s.status.match(/p=F\/S=(\d+) Pa/)||[])[1]||-1));
      dents.push(s.dents[1]);forces.push(s.force);statuses.push(s.status);
      caps.push(s.texts.filter(t=>/F=\d+ N · S=/.test(t))
        .map(t=>Number((t.match(/p=(\d+) Pa/)||[])[1]||-1)));
    }
    ok('9.1 实验台页砝码 2/5/8 N → 总压力同步加、状态栏 p 单调变大（以前纹丝不动）',
      mono(forces,1)&&mono(ps,1),JSON.stringify({force:forces,p:ps}));
    ok('9.1 实验台页砝码三档 → 乙图海绵凹陷单调变深',mono(dents,1),JSON.stringify(dents));
    ok('9.1 状态栏 p 与三幅图注的 p 同源，不许出现两套数',
      statuses.every((s,i)=>caps[i].includes(ps[i])),JSON.stringify({statusP:ps,caps}));
    ok('9.1 甲图（没砝码）压力不随砝码变，控制变量法才成立',
      (await snap()).texts.some(t=>/F=2 N/.test(t)),'甲图 F 应仍为 2 N');
    ok('9.1 实验台页无脚本错误',errs.length===0,errs.join(';'));
    await p.close();
  }

  /* ===== 三、压强：砝码、面积、摆放方式都真的进 F/S ===== */
  {
    const {p,errs}=await open(b,'力学-压强.html','build',null,'pressure');
    const byN=[],dents=[];
    for(const v of [2,5,8]){
      await pick(p,'weightBlock');await setProp(p,'newton',v);await p.waitForTimeout(170);
      const s=await buildSnap(p);byN.push(s.texts.find(t=>t.includes('p='))||'');dents.push(s.dents[0]);
    }
    const ps=byN.map(t=>numIn(t,/p=(\d+) Pa/));
    ok('9.1 砝码 2/5/8 N → 画面 p 单调变大、海绵凹陷单调变深',
      mono(ps,1)&&mono(dents,1),JSON.stringify({p:ps,dent:dents}));
    const byS=[],dentsS=[];
    for(const v of [0.02,0.05,0.08]){
      await pick(p,'pressureTable');await setProp(p,'area',v);await p.waitForTimeout(170);
      const s=await buildSnap(p);
      byS.push(numIn(s.texts.find(t=>t.includes('p=')),/p=(\d+) Pa/));
      dentsS.push(s.dents[0]);
    }
    ok('9.1 接触面积 0.02/0.05/0.08 → p 与凹陷都单调变小（画面和读数同源）',
      mono(byS,-1)&&mono(dentsS,-1),JSON.stringify({p:byS,dent:dentsS}));
    // 上一组把面积调到了 0.08，先复位再测摆放倍率，别让前置状态污染断言
    await pick(p,'pressureTable');await setProp(p,'area',0.02);await p.waitForTimeout(150);
    const byPlace=[];
    for(const v of ['up','side','flat']){
      await pick(p,'pressureTable');await setProp(p,'placement',v);await p.waitForTimeout(170);
      const s=await buildSnap(p);
      byPlace.push(numIn(s.texts.find(t=>t.includes('S=')),/S=([\d.]+) m²/));
    }
    ok('9.1 摆放方式 竖放/侧放/平放 → 接触面积 S/2S/4S 真的变',
      JSON.stringify(byPlace)===JSON.stringify([0.02,0.04,0.08]),JSON.stringify(byPlace));
    const s=await buildSnap(p);
    ok('9.1 器材已换成长方体物块，画面不再写「桌腿朝下」，也不再有假读数',
      !s.texts.some(t=>t.includes('桌腿朝下'))&&!s.readout.includes('质量 0 kg'),
      s.texts.join('|').slice(0,200));
    ok('9.1 物块和砝码随凹陷一起下沉（不是数字变、图不动）',s.sink,JSON.stringify(s.sink));
    const seat=await p.evaluate(()=>{
      const w=document.querySelector('#buildBoard .comp[data-type="weightBlock"] text');
      const rect=document.querySelector('#buildBoard .comp[data-type="pressureTable"] rect');
      return {labelY:w?Number(w.getAttribute('y')):null,
        topY:rect?Number(rect.getAttribute('y')):null};
    });
    ok('9.1 砝码文字在物块顶面之上，不再像刻在长方体里面',
      seat.labelY!=null&&seat.topY!=null&&seat.labelY<seat.topY,JSON.stringify(seat));
    ok('9.1 读数区写明「砝码＋物块 → 海绵凹陷」整条链',
      s.readout.includes('砝码＋物块 → 海绵凹陷')&&s.readout.includes('改砝码重力'),s.readout.slice(0,200));
    ok('9.1 自由搭建无脚本错误',errs.length===0,errs.join(';'));
    await p.close();
  }

  /* ===== 四、浮力：体积与质量解耦、量筒也是容器 ===== */
  {
    const {p,errs}=await open(b,'力学-浮力.html','build',null,'buoyancy');
    const states=[];
    for(const v of [0.6,1.0,1.4]){
      await pick(p,'block');await setProp(p,'mass',v);await p.waitForTimeout(170);
      const row=(await buildSnap(p)).floatRow;
      states.push(row.includes('上浮')?'上浮':row.includes('下沉')?'下沉':'悬浮');
    }
    ok('10.3 只改质量 0.6/1.0/1.4 kg → 上浮／悬浮／下沉三态都出现（以前永远悬浮）',
      JSON.stringify(states)===JSON.stringify(['上浮','悬浮','下沉']),JSON.stringify(states));
    const fbs=[];
    for(const v of [800,1000,1600]){
      await pick(p,'beaker');await setProp(p,'rho',v);await p.waitForTimeout(170);
      const t=(await buildSnap(p)).texts.find(x=>x.startsWith('F浮='));
      fbs.push(numIn(t,/F浮=([\d.]+)N/));
    }
    ok('10.3 液体密度 800/1000/1600 → F浮 单调变大',mono(fbs,1),JSON.stringify(fbs));
    const byV=[];
    for(const v of [0.0006,0.001,0.0014]){
      await pick(p,'block');await setProp(p,'volume',v);await p.waitForTimeout(170);
      const t=(await buildSnap(p)).texts.find(x=>x.startsWith('F浮='));
      byV.push(numIn(t,/F浮=([\d.]+)N/));
    }
    ok('10.3 物体体积 0.0006/0.001/0.0014 → F浮 单调变大（体积独立可调）',
      mono(byV,1),JSON.stringify(byV));
    const s=await buildSnap(p);
    ok('10.3 自由搭建画面画了 F浮/G 两根力箭头与合力',
      s.texts.some(t=>t.startsWith('F浮='))&&s.texts.some(t=>t.startsWith('G='))
      &&s.texts.some(t=>t.includes('合力')),s.texts.join('|').slice(0,200));
    const overlaps=await p.evaluate(()=>{
      const ts=[...document.querySelectorAll('#buildBoard text')]
        .map(t=>({s:t.textContent,r:t.getBoundingClientRect()}));
      const hit=[];
      for(let i=0;i<ts.length;i++)for(let j=i+1;j<ts.length;j++){
        const a=ts[i].r,c=ts[j].r;
        if(Math.min(a.right,c.right)-Math.max(a.left,c.left)>1
          &&Math.min(a.bottom,c.bottom)-Math.max(a.top,c.top)>1)
          hit.push(ts[i].s+' ⟷ '+ts[j].s);
      }
      return hit;
    });
    ok('10.3 自由搭建力箭头标签与烧杯密度标签不重叠（实测曾重叠 14×4px）',
      overlaps.length===0,overlaps.join(';'));
    // 量筒场景：注入一套「量筒＋木块」预设，验证容器判定不只认烧杯
    const cyl=await p.evaluate(()=>{
      window.__buildPresets.__cyl=[
        {type:'cylinder',x:430,y:320,volume:0.003,rho:1000},
        {type:'block',x:430,y:340,mass:0.8,volume:0.001}];
      loadBuildSample('__cyl');
      return document.querySelector('#buildReadout').textContent;
    });
    ok('10.3 木块放进量筒水里也有浮力关联（以前量筒根本不算容器）',
      cyl.includes('物块浸在量筒里')&&cyl.includes('浮力 10N'),cyl.slice(0,220));
    ok('10.3 浮力预设不误报滑动摩擦力',!cyl.includes('滑动摩擦力')&&!cyl.includes('f=μN'),cyl.slice(0,160));
    ok('10.3 量筒不再套 ρ=m/V 报「密度 0 kg/m³」假读数，改写筒内液体密度与体积',
      !cyl.includes('ρ=m/V=0')&&!cyl.includes('= 0 kg/m³')
      &&cyl.includes('量筒 · 装液体的容器')&&cyl.includes('ρ液=1000'),cyl.slice(0,240));
    // 量筒体积标签原本压在物块 G 箭头上（实测重叠 9×8px），移到左侧后要锁死。
    const cylOverlap=await p.evaluate(()=>{
      const ts=[...document.querySelectorAll('#buildBoard text')].map(t=>({s:t.textContent,r:t.getBoundingClientRect()}));
      const hit=[];
      for(let i=0;i<ts.length;i++)for(let j=i+1;j<ts.length;j++){
        const a=ts[i].r,c=ts[j].r;
        if(Math.min(a.right,c.right)-Math.max(a.left,c.left)>1
          &&Math.min(a.bottom,c.bottom)-Math.max(a.top,c.top)>1)
          hit.push(ts[i].s+' ⟷ '+ts[j].s);
      }
      return hit;
    });
    ok('10.3 量筒场景文字两两不相交（体积标签与 G 箭头标签不再叠）',
      cylOverlap.length===0,cylOverlap.join(';'));
    ok('10.3 无脚本错误',errs.length===0,errs.join(';'));
    await p.close();
  }

  /* ===== 五、实验台页旧行为不退化 + 跨实验不串味 ===== */
  {
    const {p,errs}=await open(b,'力学-浮力.html','lab','buoyancy');
    const y0=await p.evaluate(()=>{const r=document.querySelector('#board .comp[data-type="block"] rect');return r?Number(r.getAttribute('y')):null});
    await p.click('#motionBtn');await p.waitForTimeout(700);
    const y1=await p.evaluate(()=>{const r=document.querySelector('#board .comp[data-type="block"] rect');return r?Number(r.getAttribute('y')):null});
    ok('旧题回归：实验台页浮力动画仍真的上浮（关联层接入后没被静态 view 覆盖）',
      y1<y0-10,JSON.stringify({y0,y1}));
    ok('反例：浮力主题单文件里没有压强实验页，器材不会串到别章',
      await p.evaluate(()=>!document.querySelector('#expTabs [data-exp="pressure"]')),'检查实验按钮');
    ok('无脚本错误',errs.length===0,errs.join(';'));
    await p.close();
  }

  console.log('\n结果：'+pass+' PASS / '+fail+' FAIL');
  await b.close();
  process.exit(fail?1:0);
})();
