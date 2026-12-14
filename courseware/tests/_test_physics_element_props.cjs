/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 第一百二十四节等价迁移：页签按钮统一去掉，切页走同一个 switchView。
 * 「补元件的物理特性」专项：分度值要进表盘、质量要进 a=f/m、停表要有分针、
 * 元件库要够得着；教材上本来就不该单件出数的参数要写清原因，而不是偷偷让它动。
 *
 * 用户原话：「能补元件的物理特性吗」。
 * 实证审计先分清三类：① 真死参数（springScale.division / ruler.division / cart.mass）；
 * ② 需要搭档器材才生效（beaker.rho / board.surface / weightBlock.newton）；
 * ③ 教材上本来就不该单件生效（beaker.depth：杯里液体总深度不进 p=ρ液gh）。
 *
 * 三格验证：① 旧题——33 种器材（含托里拆利／连通器虹吸覆杯／斜面效率／重力／惯性与牛顿第一定律装置）、原有量具读数与关联链不退化；
 * ② 新题——改属性后画面 data-* 与读数区 DOM 实测都变，不是只看文字长度；
 * ③ 反例——beaker.depth 改了 Δh 不许变，且读数区必须写出「为什么不变」。
 */
const {chromium}=require('playwright');
const I124=require('./_test_i124_bridge.cjs');
const path=require('path');
const url=f=>'file://'+path.join(__PROJECT_DIR__,f);
const FILE=process.env.MECH_FILE||'力学实验台.html';
let pass=0,fail=0;
const ok=(name,cond,extra)=>{if(cond){pass++;console.log('PASS '+name)}else{fail++;console.log('FAIL '+name+' | '+String(extra||'').slice(0,320))}};
const mono=(a,dir)=>a.every((v,i)=>i===0||(dir>0?v>a[i-1]:v<a[i-1]));
const numIn=(t,re)=>{const m=String(t||'').match(re);return m?Number(m[1]):-1};

const open=async(b,file,preset)=>{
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
const setComp=(p,type,patch)=>p.evaluate(([type,patch])=>{
  const c=build.comps.find(x=>x.type===type);if(!c)return 'NO_COMP';
  Object.assign(c,patch);recalcBuild();return 'OK';
},[type,patch]);
/* 真人路径：先滚元件库，再从格子拖到画布正中。1000px 高窗口下最后两件在视口外。 */
const dragIn=async(p,t)=>{
  await p.evaluate(()=>document.querySelector('#buildClear').click());
  const cell=p.locator('#buildPalette .pcell[data-type="'+t+'"]');
  await cell.scrollIntoViewIfNeeded();
  const box=await cell.boundingBox(),board=await p.locator('#buildBoard').boundingBox();
  await p.mouse.move(box.x+box.width/2,box.y+box.height/2);
  await p.mouse.down();
  await p.mouse.move(board.x+board.width/2,board.y+board.height/2,{steps:4});
  await p.mouse.up();await p.waitForTimeout(60);
  return p.evaluate(t=>build.comps.some(c=>c.type===t),t);
};
const compSVG=(p,t)=>p.evaluate(t=>{
  const g=document.querySelector('#buildBoard .comp[data-type="'+t+'"]');
  return g?g.innerHTML:null;
},t);
const readout=p=>p.evaluate(()=>document.querySelector('#buildReadout').textContent);
const note=(p,k)=>p.evaluate(k=>{
  const e=document.querySelector('#buildReadout [data-link-note="'+k+'"]');
  return e?e.textContent:null;
},k);
const scaleState=p=>p.evaluate(()=>{
  const r=document.querySelector('#buildBoard .comp[data-type="springScale"] rect[data-ticks]');
  const g=document.querySelector('#buildBoard .comp[data-type="springScale"]');
  return {ticks:r?Number(r.dataset.ticks):null,div:r?Number(r.dataset.division):null,
    per:r?Number(r.dataset.perTick):null,
    lines:g?g.querySelectorAll('line[data-tick]').length:null,
    read:document.querySelector('#buildReadout').textContent};
});
const rulerState=p=>p.evaluate(()=>{
  const r=document.querySelector('#buildBoard .comp[data-type="ruler"] rect[data-minor]');
  const g=document.querySelector('#buildBoard .comp[data-type="ruler"]');
  return {minor:r?Number(r.dataset.minor):null,real:r?Number(r.dataset.realMinor):null,
    div:r?Number(r.dataset.division):null,est:r?r.dataset.estimate:null,
    lines:g?g.querySelectorAll('line[data-minor-tick]').length:null,
    read:document.querySelector('#buildReadout').textContent};
});

(async()=>{
  const b=await chromium.launch();

  /* ---------- 一、元件库够得着：限高滚动 + 37 种都能拖出来 ---------- */
  {
    const {p,errs}=await open(b,FILE);
    const grid=await p.evaluate(()=>{
      const g=document.querySelector('#buildPalette');
      return {clientH:g.clientHeight,scrollH:g.scrollHeight,
        overflow:getComputedStyle(g).overflowY,maxH:parseFloat(getComputedStyle(g).maxHeight),
        cells:g.querySelectorAll('.pcell').length};
    });
    ok('1.1 元件库自身限高且可滚动，不再靠整页滚动找最后几件',
      grid.overflow==='auto'&&grid.scrollH>grid.clientH&&grid.maxH>0&&grid.cells===69,JSON.stringify(grid));
    const types=await p.evaluate(()=>[...document.querySelectorAll('#buildPalette .pcell')].map(e=>e.dataset.type));
    const bad=[];
    for(const t of types)if(!await dragIn(p,t))bad.push(t);
    ok('1.2 1000px 高窗口里 69 种器材逐件都能拖进画布（含刻度尺/停表/钢球/斜槽/滑板/弹簧/斜面效率/重力/惯性与牛顿第一定律装置）',
      types.length===69&&bad.length===0,JSON.stringify({total:types.length,bad}));
    // 最后拖的是注册表里最后一件（现在是惯性与牛顿第一定律装置），别写死成停表：
    // 新增元件后这条断言如果还写死，会误报成「拖放坏了」。
    const lastType=types[types.length-1];
    ok('1.3 反例：滚过元件库再拖，画布里只出现刚拖的那一件，不会连带上一次',
      await p.evaluate(t=>build.comps.length===1&&build.comps[0].type===t,lastType),lastType);
    ok('1.4 拖放过程无脚本报错',errs.length===0,errs.join(' | '));
    await p.close();
  }

  /* ---------- 二、弹簧测力计：分度值真的决定表盘小格数 ---------- */
  {
    const {p,errs}=await open(b,FILE,'gravity');
    ok('2.1 选中测力计属性控件可用',await pick(p,'springScale')==='OK','');
    const base=await scaleState(p);
    ok('2.2 默认 5 N / 0.2 N 表盘画 25 小格（旧版永远 10 格）',
      base.ticks===25&&base.lines===26,JSON.stringify(base));
    ok('2.3 读数区写出量程÷分度值＝小格数，不再只复读「量程 5 N」',
      base.read.includes('25 小格')&&base.read.includes('0.2 N'),base.read.slice(0,220));
    await setProp(p,'division',0.5);
    const half=await scaleState(p);
    ok('2.4 分度值 0.2→0.5 N，表盘 25→10 小格，画面刻度线跟着少',
      half.ticks===10&&half.lines===11&&half.lines<base.lines,JSON.stringify({base,half}));
    ok('2.5 读数区的小格数同步改成 10 格',
      half.read.includes('10 小格')&&half.read.includes('0.5 N'),half.read.slice(0,220));
    await setProp(p,'division',0.1);
    const fine=await scaleState(p);
    ok('2.6 三档单调：0.1 N→50 格、0.2 N→25 格、0.5 N→10 格',
      mono([fine.ticks,base.ticks,half.ticks],-1),JSON.stringify([fine.ticks,base.ticks,half.ticks]));
    ok('2.7 每小格代表的牛数始终＝量程÷格数，不拿 0.2 N 冒充 0.1 N',
      Math.abs(fine.per-5/50)<1e-6&&Math.abs(half.per-5/10)<1e-6,JSON.stringify([fine.per,half.per]));
    await setProp(p,'range',10);
    const wide=await scaleState(p);
    ok('2.8 量程也是活参数：5 N→10 N（分度值仍 0.1 N）小格数 50→60 限幅',
      wide.ticks===60&&Number(wide.per.toFixed(4))===0.1667,JSON.stringify(wide));
    // 反例：补了分度值，原来的「超量程要换表」判定不能被顶掉。
    // 挂着的钩码重 2 N，把量程调到 1 N 就应该报超量程。
    await setProp(p,'range',1);
    const over=await scaleState(p);
    ok('2.9 反例：量程 1 N 挂着 2 N 钩码仍判超量程（补分度值没顶掉旧判定）',
      over.read.includes('超过量程')&&over.read.includes('要换表'),over.read.slice(0,240));
    ok('2.10 测力计专项无脚本报错',errs.length===0,errs.join(' | '));
    await p.close();
  }

  /* ---------- 三、刻度尺：分度值进刻度密度、标签位数和估读位数 ---------- */
  {
    const {p,errs}=await open(b,FILE);
    ok('3.1 刻度尺能从元件库拖进来',await dragIn(p,'ruler'),'');
    const base=await rulerState(p);
    ok('3.2 默认 1 m / 0.01 m 每大格画 10 小格（旧版永远 10 条线且不受分度值影响）',
      base.minor===10&&base.lines===90,JSON.stringify(base));
    ok('3.3 读数区给出估读示例，且保留「量程 1 m」',
      base.est==='0.346'&&base.read.includes('1 m')&&base.read.includes('估读'),JSON.stringify(base));
    await setProp(p,'division',0.005);
    const fine=await rulerState(p);
    ok('3.4 分度值 0.01→0.005 m，小格密度 10→12（画面限幅）且刻度线数变多',
      fine.minor===12&&fine.lines===110&&fine.minor>base.minor,JSON.stringify([base.minor,fine.minor,base.lines,fine.lines]));
    ok('3.4b 审核修正：画面画不下时如实写「应 20 小格、只画 12 格示意」，不拿示意图冒充真实分度值',
      fine.real===20&&fine.read.includes('应 20 小格')&&fine.read.includes('别按画面数格读数'),
      JSON.stringify({real:fine.real,minor:fine.minor,read:fine.read.slice(0,240)}));
    ok('3.5 估读位数跟着分度值走：0.346 m → 0.3460 m',
      base.est==='0.346'&&fine.est==='0.3460'&&fine.read.includes('0.3460 m'),JSON.stringify([base.est,fine.est]));
    await setProp(p,'division',0.001);
    const mm=await rulerState(p);
    ok('3.6 1 mm 分度值仍给出四位估读，不会退回整数厘米',
      mm.div===0.001&&mm.est==='0.3460',JSON.stringify(mm));
    await setProp(p,'division',0.01);await setProp(p,'length',2);
    const two=await rulerState(p);
    ok('3.7 量程 1→2 m 仍是活参数：读数区与标签一起变（旧题不退化）',
      two.read.includes('2 m')&&two.minor!==base.minor,JSON.stringify(two));
    await setProp(p,'length',0.1);
    const shortR=await rulerState(p);
    ok('3.8 审核修正：0.1 m 短尺的估读示例不许超出量程（旧版仍写 0.346 m）',
      Number(shortR.est)<=0.1&&Number(shortR.est)>0&&shortR.read.includes('0.08 m'),
      JSON.stringify({est:shortR.est,read:shortR.read.slice(0,240)}));
    ok('3.9 刻度尺专项无脚本报错',errs.length===0,errs.join(' | '));
    await p.close();
  }

  /* ---------- 四、小车：质量真的进 a=f/m，画面和读数一起变 ---------- */
  {
    const {p,errs}=await open(b,FILE,'incline');
    ok('4.1 斜面示例里有小车',await pick(p,'cart')==='OK','');
    const A=await p.evaluate(()=>{
      const g=document.querySelector('#buildBoard .comp[data-type="cart"] text[data-cart-mass]');
      return {mass:g?Number(g.dataset.cartMass):null,read:document.querySelector('#buildReadout').textContent};
    });
    ok('4.2 车身上标出 m=0.5 kg（旧版质量只挂在属性栏，画面看不出）',
      A.mass===0.5,JSON.stringify(A));
    ok('4.3 读数区按 a=f/m 给减速度和滑行距离，不再只写「阻力 0.2 N」',
      A.read.includes('a=f/m')&&A.read.includes('质量 0.5 kg'),A.read.slice(0,260));
    const grab=()=>p.evaluate(()=>{
      const g=document.querySelector('#buildBoard .comp[data-type="cart"] text[data-cart-mass]');
      const t=document.querySelector('#buildReadout').textContent;
      return {mass:g?Number(g.dataset.cartMass):null,
        a:Number((t.match(/a=f\/m=([\d.]+)/)||[])[1]),
        s:Number((t.match(/滑行 ([\d.]+) m/)||[])[1]),read:t};
    });
    const rows=[A.mass&&{mass:0.5,a:Number((A.read.match(/a=f\/m=([\d.]+)/)||[])[1]),
      s:Number((A.read.match(/滑行 ([\d.]+) m/)||[])[1])}];
    for(const m of [1,2]){await setProp(p,'mass',m);rows.push(await grab())}
    ok('4.4 三档质量改了车身上 m 与读数区 a、s 都变',
      rows.length===3&&new Set(rows.map(r=>r.mass)).size===3
        &&new Set(rows.map(r=>r.a)).size===3&&new Set(rows.map(r=>r.s)).size===3,
      JSON.stringify(rows));
    ok('4.5 物理方向：质量越大 a 越小、同样初速滑得越远（a=f/m）',
      mono(rows.map(r=>r.a),-1)&&mono(rows.map(r=>r.s),1),JSON.stringify(rows));
    ok('4.6 读数区写明「比较粗糙程度要保持质量相同」这个控制变量',
      rows[2].read.includes('控制变量'),rows[2].read.slice(0,280));
    await setProp(p,'mass',0.5);await setProp(p,'resistance',0);
    const ideal=await readout(p);
    ok('4.7 反例：阻力为 0 仍判匀速直线运动，不许因为补了质量就报一个有限滑行距离',
      ideal.includes('永远做匀速直线运动')&&!ideal.includes('滑行'),ideal.slice(0,260));
    ok('4.8 小车专项无脚本报错',errs.length===0,errs.join(' | '));
    await p.close();
  }

  /* ---------- 五、停表：机械停表要小盘分针 + 0.1 s 分度值 ---------- */
  {
    const {p,errs}=await open(b,FILE);
    ok('5.1 停表能从元件库拖进来',await dragIn(p,'stopwatch'),'');
    const st=await p.evaluate(()=>{
      const g=document.querySelector('#buildBoard .comp[data-type="stopwatch"]');
      return {div:g?g.querySelector('circle[data-division]')?.dataset.division:null,
        minute:g?g.querySelector('circle[data-minute]')?.dataset.minute:null,
        circles:g?g.querySelectorAll('circle').length:null,
        svg:g?g.innerHTML:null,read:document.querySelector('#buildReadout').textContent};
    });
    ok('5.2 表盘标出分度值 0.1 s',st.div==='0.1',JSON.stringify({div:st.div}));
    ok('5.3 除大盘外另有小分针盘（旧版只有一根红针，把停表画成了钟）',
      st.circles>=3&&st.minute==='0',JSON.stringify({circles:st.circles,minute:st.minute}));
    ok('5.4 画面写明「小盘读分 + 大盘读秒」',st.svg.includes('小盘读分 + 大盘读秒'),'');
    ok('5.4b 主读数牌仍单独写 `t=10s`，不许把分秒说明并进去（速度实验靠它判归零）',
      await p.evaluate(()=>[...document.querySelectorAll('#buildBoard .comp[data-type="stopwatch"] text')]
        .some(t=>t.textContent==='t=10s')),'');
    ok('5.5 读数区给出「分度值 0.1 s、小盘分针＋大盘秒针」',
      st.read.includes('0.1 s')&&st.read.includes('小盘分针')&&st.read.includes('10 s'),st.read.slice(0,240));
    await setProp(p,'time',60);
    const m=await p.evaluate(()=>{
      const g=document.querySelector('#buildBoard .comp[data-type="stopwatch"]');
      return {minute:g.querySelector('circle[data-minute]').dataset.minute,
        second:g.querySelector('circle[data-second]').dataset.second,
        read:document.querySelector('#buildReadout').textContent};
    });
    ok('5.6 60 s 时小盘读 1 分、大盘归 0 秒，读数＝分针＋秒针',
      m.minute==='1'&&m.second==='0'&&m.read.includes('1 分 0 秒'),JSON.stringify(m));
    ok('5.7 停表专项无脚本报错',errs.length===0,errs.join(' | '));
    await p.close();
  }

  /* ---------- 六、教材上本来就不该动的参数，要写清原因 ---------- */
  {
    const {p,errs}=await open(b,FILE,'liquidPressure');
    const delta=async()=>numIn(await note(p,'manometer'),/Δh=p\/[^=]*=([\d.]+) 格/);
    const d0=await delta();
    ok('6.1 液体压强示例能读出 U 管高度差',d0>0,String(d0));
    // 用属性控件改烧杯：先选中烧杯再改「杯中液体总深度」
    await pick(p,'beaker');
    const changed=await setProp(p,'depth',0.45);
    const d1=await delta();
    ok('6.2 反例：杯里液体总深度 0.2→0.45 m，U 管 Δh 不许变（h 是探头到液面）',
      changed==='OK'&&Math.abs(d1-d0)<1e-6,JSON.stringify({changed,d0,d1}));
    const why=await note(p,'manometer');
    ok('6.3 读数区必须写出「为什么调了没反应」，不能让学生以为课件坏了',
      why&&why.includes('杯中液体总深度')&&why.includes('探头到液面')&&why.includes('只要探头还浸没'),
      String(why).slice(0,300));
    const desc=await p.evaluate(()=>EL.TYPES.beaker.desc);
    ok('6.4 元件说明不再写「深度越大液体压强越大」这句误导',
      desc.includes('不影响 U 管读数')&&!desc.includes('深度越大液体压强越大'),desc);
    await setComp(p,'beaker',{rho:1600});
    const d2=await delta();
    ok('6.5 正例：改 ρ液 1000→1600 高度差仍变大（关联链没被误伤）',
      d2>d0,JSON.stringify({d0,d2}));
    ok('6.6 液体压强专项无脚本报错',errs.length===0,errs.join(' | '));
    await p.close();
  }

  /* ---------- 七、新题迁移：主题单文件里同样生效 ---------- */
  {
    const {p,errs}=await open(b,'力学-力与测量.html','gravity');
    await pick(p,'springScale');await setProp(p,'division',0.5);
    const s=await scaleState(p);
    ok('7.1 主题文件《力与测量》里分度值也能改表盘（不是只在总复习版生效）',
      s.ticks===10&&s.read.includes('10 小格'),JSON.stringify(s));
    ok('7.2 主题文件无脚本报错',errs.length===0,errs.join(' | '));
    await p.close();
  }
  {
    const {p,errs}=await open(b,'力学-运动与力.html','incline');
    await pick(p,'cart');await setProp(p,'mass',2);
    const t=await readout(p);
    ok('7.3 主题文件《运动与力》里小车质量也进 a=f/m',
      t.includes('质量 2 kg')&&t.includes('a=f/m'),t.slice(0,260));
    ok('7.4 主题文件无脚本报错',errs.length===0,errs.join(' | '));
    await p.close();
  }

  await b.close();
  console.log('\n结果：'+pass+' PASS / '+fail+' FAIL');
  process.exit(fail?1:0);
})();
