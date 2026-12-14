/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 第一百二十四节等价迁移：页签按钮统一去掉，切页走同一个 switchView。
 * 压强实验三条画面反馈的专项：面积要看得见、砝码要真接触、物块不能压穿海绵。
 * 用户原话：「调面积应该有大小的变化 明显能看到的」「砝码应该接触到木块才把力
 * 叠加上去，是不是缺少了物体间的碰撞检测」「木块放在海面的位置太下了 应该上一点
 * 这样压力变大才有下降空间 现在压力大的时候都超过海绵了」。
 *
 * 三格验证：① 旧题——砝码/面积/摆放三档链条不退化、实验台页三幅图仍同源；
 * ② 新题——画面宽度、接口贴合、下沉限幅三件事都用 DOM 实测，不只看文字；
 * ③ 反例——砝码悬空/横向拖走都不计力、切换摆法不会偷偷把悬空砝码吸回来、无脚本错误。
 */
const {chromium}=require('playwright');
const I124=require('./_test_i124_bridge.cjs');
const path=require('path');
const url=f=>'file://'+path.join(__PROJECT_DIR__,f);
let pass=0,fail=0;
const ok=(name,cond,extra)=>{if(cond){pass++;console.log('PASS '+name)}else{fail++;console.log('FAIL '+name+' | '+String(extra||'').slice(0,300))}};
const mono=(a,dir)=>a.every((v,i)=>i===0||(dir>0?v>a[i-1]:v<a[i-1]));
const numIn=(t,re)=>{const m=String(t||'').match(re);return m?Number(m[1]):-1};
const open=async(b,file,view,exp,preset)=>{
  const p=await b.newPage({viewport:{width:1280,height:1000}});
  const errs=[];p.on('pageerror',e=>errs.push(String(e)));
  await p.goto(url(file));
  await I124(p,view);await p.waitForTimeout(160);
  if(exp){await p.click('#expTabs [data-exp="'+exp+'"]');await p.waitForTimeout(180)}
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
const setRange=(p,k,v)=>p.evaluate(([k,v])=>{
  const i=document.querySelector('#controls input[data-key="'+k+'"]');
  i.value=String(v);i.dispatchEvent(new Event('input',{bubbles:true}));
},[k,v]);
/* 用屏幕矩形量：getBBox 不含 <g transform> 的下沉，会漏掉「压穿海绵」。 */
const snap=p=>p.evaluate(()=>{
  const q=s=>document.querySelector(s);
  const rect=q('#buildBoard .comp[data-type="pressureTable"] rect[data-body="block"]');
  const sp=q('#buildBoard .comp[data-type="sponge"] path[data-dent]');
  const wb=q('#buildBoard .comp[data-type="weightBlock"]');
  const R=e=>e?e.getBoundingClientRect():null;
  const r=R(rect),s=R(sp);
  const texts=[...document.querySelectorAll('#buildBoard text')].map(t=>({s:t.textContent,r:t.getBoundingClientRect()}));
  const hit=[];
  for(let i=0;i<texts.length;i++)for(let j=i+1;j<texts.length;j++){
    const a=texts[i].r,c=texts[j].r;
    if(Math.min(a.right,c.right)-Math.max(a.left,c.left)>1&&Math.min(a.bottom,c.bottom)-Math.max(a.top,c.top)>1)
      hit.push(texts[i].s+' ⟷ '+texts[j].s);
  }
  return {
    blockW:r?Math.round(r.width):null,blockBottom:r?Math.round(r.bottom):null,
    spongeTop:s?Math.round(s.top):null,spongeBottom:s?Math.round(s.bottom):null,
    cw:sp?Number(sp.dataset.cw):null,dent:sp?Number(sp.dataset.dent):null,
    weightText:wb?wb.querySelector('text').textContent:'',
    readout:q('#buildReadout').textContent,
    texts:texts.map(t=>t.s),overlap:hit,
    comps:build.comps.map(c=>({id:c.id,t:c.type,x:c.x,y:c.y,area:c.area,pl:c.placement}))
  };
});
const setComp=(p,type,patch)=>p.evaluate(([type,patch])=>{
  const c=build.comps.find(x=>x.type===type);Object.assign(c,patch);recalcBuild();
},[type,patch]);

(async()=>{
  const b=await chromium.launch();

  /* ===== 一、调面积：物块和海绵凹口一起变大（自由搭建页） ===== */
  {
    const {p,errs}=await open(b,'力学-压强.html','build',null,'pressure');
    const ws=[],cws=[],ps=[];
    for(const a of [0.02,0.05,0.08]){
      await pick(p,'pressureTable');await setProp(p,'area',a);await p.waitForTimeout(170);
      const s=await snap(p);
      ws.push(s.blockW);cws.push(s.cw);
      ps.push(numIn(s.readout,/p=F\/S=(\d+) Pa/));
    }
    ok('9.1 面积 0.02/0.05/0.08 → 物块底边明显变宽（44 → 70 → 88 一档一个样）',
      mono(ws,1)&&ws[2]>ws[0]*1.8,JSON.stringify(ws));
    ok('9.1 面积三档 → 海绵凹口宽度跟着变宽，不再是固定 44',
      mono(cws,1)&&cws[2]>cws[0]*1.8,JSON.stringify(cws));
    ok('9.1 面积三档 → p=F/S 单调变小（数字和画面同源）',mono(ps,-1),JSON.stringify(ps));
    const def=await snap(p);
    ok('9.1 文字不重叠（物块说明挪到右侧后，砝码文字与它不打架）',
      def.overlap.length===0,def.overlap.join(';'));
    ok('9.1 自由搭建无脚本错误',errs.length===0,errs.join(';'));
    await p.close();
  }

  /* ===== 二、接触面积在实验台页三幅图里也看得见 ===== */
  {
    const {p,errs}=await open(b,'力学-压强.html','lab','pressure');
    const widths=async()=>p.evaluate(()=>[...document.querySelectorAll('#board .comp[data-type="pressureTable"] rect[data-body="block"]')]
      .map(r=>Math.round(r.getBoundingClientRect().width)));
    await setRange(p,'area',0.02);await p.waitForTimeout(170);const w1=await widths();
    await setRange(p,'area',0.08);await p.waitForTimeout(170);const w2=await widths();
    ok('9.1 实验台页改面积 → 甲乙丙三幅图的物块都跟着变宽',
      w1.length===3&&w2.length===3&&w2.every((w,i)=>w>w1[i]+20),JSON.stringify({before:w1,after:w2}));
    const seat=await p.evaluate(()=>{
      const blocks=[...document.querySelectorAll('#board .comp[data-type="pressureTable"] rect[data-body="block"]')]
        .map(r=>r.getBoundingClientRect());
      const sponges=[...document.querySelectorAll('#board .comp[data-type="sponge"] path[data-dent]')]
        .map(r=>r.getBoundingClientRect());
      return blocks.map((r,i)=>({gap:Math.round(r.bottom-sponges[i].top),
        through:Math.round(r.bottom-sponges[i].bottom)}));
    });
    ok('9.1 三幅图物块底面贴着海绵上表面、没有压穿海绵底',
      seat.every(o=>o.gap>=-2&&o.gap<=16&&o.through<0),JSON.stringify(seat));
    ok('9.1 实验台页无脚本错误',errs.length===0,errs.join(';'));
    await p.close();
  }

  /* ===== 三、砝码真的接触才叠加，摆位与下沉限幅 ===== */
  {
    const {p,errs}=await open(b,'力学-压强.html','build',null,'pressure');
    const base=await snap(p);
    const geom=await p.evaluate(()=>{
      const pt=build.comps.find(c=>c.type==='pressureTable'),sp=build.comps.find(c=>c.type==='sponge');
      return {bottom:pt.y+window.MechanicsEngine.pressureGeom(pt).h/2,spongeTop:sp.y-20};
    });
    ok('9.1 初始摆位：物块几何底面正好贴海绵上表面（不再预先陷进去 31px）',
      Math.abs(geom.bottom-geom.spongeTop)<0.01,JSON.stringify(geom));
    ok('9.1 画面里物块底只比海绵顶低「示意凹陷」那一截，不是整块陷进去',
      base.blockBottom-base.spongeTop>=0&&base.blockBottom-base.spongeTop<=16,
      JSON.stringify({gap:base.blockBottom-base.spongeTop}));
    ok('9.1 贴住时砝码重真的进总压力',base.readout.includes('+ 砝码 2N = 4N'),base.readout.slice(0,120));

    // 砝码悬在物块顶面上方 34px：不能再按「上方 90px 内」凑成压着
    await setComp(p,'weightBlock',{y:240});await p.waitForTimeout(170);
    const loose=await snap(p);
    ok('9.1 砝码悬空 → 这 2N 不计入总压力，读数写成 F=物块自重 2N + 砝码 0N',
      loose.readout.includes('+ 砝码 0N = 2N')&&loose.readout.includes('没压在物块顶面上'),
      loose.readout.slice(0,220));
    ok('9.1 砝码悬空 → 画面标红写明「没压上，不计入压力」',
      loose.weightText.includes('没压上'),loose.weightText);

    // 横向拖出物块范围，同样不叠加
    await setComp(p,'weightBlock',{y:274,x:700});await p.waitForTimeout(170);
    const side=await snap(p);
    ok('9.1 砝码横向拖出物块 → 也不计力',side.readout.includes('+ 砝码 0N'),side.readout.slice(0,120));

    // 松手吸附：差 15px 时轻轻扣回物块顶面，力恢复
    await p.evaluate(()=>{
      const w=build.comps.find(x=>x.type==='weightBlock');w.x=480;w.y=289;recalcBuild();
      snapWeightOnBlock(w);recalcBuild();
    });await p.waitForTimeout(170);
    const snapped=await snap(p);
    ok('9.1 砝码拖回差一点 → 松手贴住物块顶面，力重新叠加',
      snapped.readout.includes('+ 砝码 2N = 4N')&&!snapped.weightText.includes('没压上'),
      snapped.readout.slice(0,120));

    // 压力大时下沉受限，物块底不许超过海绵底
    await setComp(p,'weightBlock',{newton:20});await p.waitForTimeout(170);
    const heavy=await snap(p);
    ok('9.1 砝码加到 20N → 凹陷变深但物块底仍低于海绵底（压不穿）',
      heavy.dent>base.dent&&heavy.blockBottom<heavy.spongeBottom,
      JSON.stringify({dent:[base.dent,heavy.dent],blockBottom:heavy.blockBottom,spongeBottom:heavy.spongeBottom}));
    ok('9.1 大压力下文字仍不相交',heavy.overlap.length===0,heavy.overlap.join(';'));

    // 切换摆放方式时按新高度重落座，砝码不悬空
    await pick(p,'pressureTable');await setProp(p,'placement','flat');await p.waitForTimeout(170);
    const flat=await snap(p);
    ok('9.1 切到平放 → 物块与砝码按新高度重落座，S 变 4S 且砝码仍压着',
      flat.readout.includes('+ 砝码 20N')&&flat.readout.includes('S=0.08m²')
      &&Math.abs(flat.blockBottom-flat.spongeTop)<=16,
      JSON.stringify({readout:flat.readout.slice(0,150),gap:flat.blockBottom-flat.spongeTop}));
    ok('9.1 无脚本错误',errs.length===0,errs.join(';'));
    await p.close();
  }

  console.log('\n结果：'+pass+' PASS / '+fail+' FAIL');
  await b.close();
  process.exit(fail?1:0);
})();
