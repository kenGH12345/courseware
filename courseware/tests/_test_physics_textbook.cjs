/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 第一百二十四节等价迁移：页签按钮统一去掉，切页走同一个 switchView。
 * 教材对照专项：压强 / 液体压强 / 运动 / 浮力 / 滑轮组
 * 用户反馈：「压强的表现看下教科书是怎样的 怎么画个凳子 / 运动一点也没动起来
 * 还能叫运动 / 浮力的物体也不按实际的力上浮下沉 / 滑轮组也不能增加滑轮 /
 * 都是没有按物理规律 不按教科书 不按 skill 约束实现的」。
 * 这里按三格验证组织：① 旧行为前后对照 ② 换参数/换主题迁移 ③ 反例不误触发。
 * 教材依据写在注释里，规范性依据（人教版章节）与经验性依据（教案/PPT）分开标。
 */
const {chromium}=require('playwright');
const I124=require('./_test_i124_bridge.cjs');
const path=require('path');
const url=f=>'file://'+path.join(__PROJECT_DIR__,f);
let pass=0,fail=0;
const ok=(name,cond,extra)=>{if(cond){pass++;console.log('PASS '+name)}else{fail++;console.log('FAIL '+name+' | '+String(extra||'').slice(0,300))}};
const near=(a,b,eps)=>Math.abs(Number(a)-Number(b))<(eps||0.01);
const snap=p=>p.evaluate(()=>{
  const q=s=>[...document.querySelectorAll(s)];
  const types=q('#board .comp').map(g=>g.dataset.type);
  return {
    types,
    dents:q('#board .comp[data-type="sponge"] path[data-dent]').map(x=>Number(x.dataset.dent)),
    delta:Number((q('#board .comp[data-type="manometer"] path[data-delta]')[0]||{}).dataset?.delta||-1),
    status:document.querySelector('#status').textContent,
    texts:q('#board text').map(t=>t.textContent),
    rope:(document.querySelector('#board .link[data-link="pulleyRig"] path.rig-rope')||{}).getAttribute?.('d')||'',
    rigN:(document.querySelector('#board .link[data-link="pulleyRig"]')||{}).dataset?.n||'',
    cartX:(()=>{const r=document.querySelector('#board .comp[data-type="cart"] rect');return r?Number(r.getAttribute('x'))+30:null})(),
    weightY:(()=>{const g=document.querySelector('#board .comp[data-type="weight"] rect');return g?Number(g.getAttribute('y')):null})(),
    blockY:(()=>{const r=document.querySelector('#board .comp[data-type="block"] rect');return r?Number(r.getAttribute('y'))+24:null})(),
    scale:q('#board .comp[data-type="springScale"] text').map(t=>t.textContent),
    motionHint:document.querySelector('#motionHint')?.textContent||'',
    motionBtn:document.querySelector('#motionBtn')?.textContent||'',
    motionDisplay:document.querySelector('#motionBtn')?.style.display,
    palette:q('#buildPalette .pcell').map(x=>x.dataset.type)
  };
});
const setRange=(p,key,val)=>p.evaluate(([k,v])=>{
  const i=document.querySelector('#controls input[data-key="'+k+'"]');
  i.value=String(v);i.dispatchEvent(new Event('input',{bubbles:true}));
},[key,val]);
const setSelect=(p,key,val)=>p.evaluate(([k,v])=>{
  const s=document.querySelector('#controls select[data-key="'+k+'"]');
  s.value=String(v);s.dispatchEvent(new Event('change',{bubbles:true}));
},[key,val]);
const open=async(browser,file,exp)=>{
  const p=await browser.newPage({viewport:{width:1280,height:1000}});
  const errs=[];p.on('pageerror',e=>errs.push(String(e)));
  await p.goto(url(file));
  await I124(p,'lab');await p.waitForTimeout(160);
  if(exp){await p.click('#expTabs [data-exp="'+exp+'"]');await p.waitForTimeout(180)}
  return {p,errs};
};

(async()=>{
  const browser=await chromium.launch();

  /* ============ 一、压强：人教版八下 9.1（规范性：教材实验器材 小桌/海绵/砝码） ============ */
  {
    const {p,errs}=await open(browser,'力学-压强.html','pressure');
    const s=await snap(p);
    ok('9.1 甲/乙/丙三幅对比都在：3 块海绵、3 张小桌、2 个砝码',
      s.types.filter(t=>t==='sponge').length===3&&s.types.filter(t=>t==='pressureTable').length===3
      &&s.types.filter(t=>t==='weightBlock').length===2,JSON.stringify(s.types));
    ok('9.1 不再把小桌塞进烧杯里，画面没有烧杯',!s.types.includes('beaker'),JSON.stringify(s.types));
    ok('9.1 转换法：乙图凹陷比甲深、丙图比甲浅（由 p=F/S 换算）',
      s.dents.length===3&&s.dents[1]>s.dents[0]&&s.dents[2]<s.dents[0],JSON.stringify(s.dents));
    ok('9.1 控制变量：甲↔乙只改压力、乙↔丙只改面积，画面写明',
      s.status.includes('甲乙比')&&s.status.includes('乙丙比')&&s.status.includes('控制变量'),s.status);
    ok('9.1 状态栏写明凹陷是转换法示意，不冒充材料形变',
      s.status.includes('转换法')&&s.status.includes('不是材料形变仿真'),s.status);
    // 旧题前后对照：改压力 → 凹陷加深、p 变大
    await setRange(p,'force',10);await p.waitForTimeout(180);
    const s2=await snap(p);
    ok('9.1 改压力：三块海绵凹陷都跟着变大，读数从 200 Pa 到 500 Pa',
      s2.dents[1]>s.dents[1]&&s2.texts.some(t=>t.includes('p=500 Pa')),JSON.stringify({a:s.dents,b:s2.dents}));
    // 新题迁移：改面积 → 凹陷变浅
    await setRange(p,'area',0.05);await p.waitForTimeout(180);
    const s3=await snap(p);
    ok('9.1 改受力面积：乙图凹陷变浅，p 变小',
      s3.dents[1]<s2.dents[1]&&s3.texts.some(t=>t.includes('p=200 Pa')),JSON.stringify({b:s2.dents,c:s3.dents}));
    // 正例：砝码真的压在物块上——乙丙的压力/压强/凹陷与状态栏一起变，甲图（没砝码）不变。
    // 上一版把砝码重从总压力里反推成「物块自重变轻」，改砝码乙丙纹丝不动，正是用户反馈的坑。
    await setRange(p,'weight',8);await p.waitForTimeout(180);
    const s4=await snap(p);
    const capP=t=>{const m=String(t||'').match(/p=(\d+) Pa/);return m?Number(m[1]):-1};
    const stP=Number((s4.status.match(/p=F\/S=(\d+) Pa/)||[])[1]||-1);
    const capVals=s4.texts.filter(t=>/F=\d+ N · S=/.test(t)).map(capP);
    ok('9.1 砝码 2→8 N：甲图仍写「只放物块」且甲图压力不受砝码影响',
      s4.texts.some(t=>t.includes('甲 · 只放物块'))&&s4.texts.some(t=>/F=8 N/.test(t)),s4.texts.slice(0,6).join('|'));
    ok('9.1 砝码 2→8 N：乙丙凹陷变深、甲图凹陷不变（控制变量法）',
      s4.dents[1]>s3.dents[1]&&s4.dents[2]>s3.dents[2]&&near(s4.dents[0],s3.dents[0],0.6),
      JSON.stringify({before:s3.dents,after:s4.dents}));
    ok('9.1 状态栏与三幅图注读的是同一条链，不许各写一套数',
      stP===320&&capVals.some(v=>v===stP)&&s4.status.includes('物块自重 8 N + 砝码 8 N'),
      JSON.stringify({status:s4.status.slice(0,90),capVals}));
    ok('9.1 主题元件库含海绵/砝码/U形管压强计，不再只给一张小桌',
      ['sponge','weightBlock','manometer','pressureTable'].every(k=>s.palette.includes(k)),JSON.stringify(s.palette));
    // 画面可读性：三幅对比图要落在画布中部，不能全挤在下半屏留一大片空白。
    const boxes=await p.evaluate(()=>{
      const svg=document.querySelector('#board');
      const H=svg.viewBox.baseVal.height||600;
      return [...svg.querySelectorAll('.comp[data-type="sponge"] path[data-dent]')]
        .map(g=>g.getBBox().y/H);
    });
    ok('9.1 三块海绵都在画布中部（不再全压在底部 380/600 处）',
      boxes.length===3&&boxes.every(v=>v>0.3&&v<0.6),JSON.stringify(boxes));
    ok('9.1 无脚本错误',errs.length===0,errs.join(';'));
    await p.close();
  }

  /* ============ 二、液体压强：人教版八下 9.2（规范性：U形管压强计+探头） ============ */
  {
    const {p,errs}=await open(browser,'力学-压强.html','liquidPressure');
    const s=await snap(p);
    ok('9.2 器材是烧杯 + U形管压强计，画面没有小桌/砝码/海绵',
      s.types.includes('beaker')&&s.types.includes('manometer')&&!s.types.includes('pressureTable'),JSON.stringify(s.types));
    // 新版把分步代入收进「与器材读数同源」卡，写法带空格 `Δh = p/(ρ管g) = …`；
    // 别再拿旧器材行的 `Δh=` 整句做子串匹配，判据要看这一步有没有写清换算。
    ok('9.2 转换法：U形管写出液面高度差 Δh',
      s.texts.some(t=>/Δh\s*=\s*p\/\(ρ管g\)/.test(t)),s.texts.join('|').slice(0,200));
    ok('9.2 烧杯只写液体密度，不再同时写固体压强 p=200Pa',
      s.texts.some(t=>t.includes('ρ=1000 kg/m³'))&&!s.texts.some(t=>t.includes('p=200Pa')),s.texts.join('|').slice(0,260));
    await setRange(p,'depth',0.4);await p.waitForTimeout(180);
    const deep=await snap(p);
    ok('9.2 探头越深，U形管高度差越大（p=ρgh）',deep.delta>s.delta,JSON.stringify({a:s.delta,b:deep.delta}));
    await setSelect(p,'direction','up');await p.waitForTimeout(180);
    const up=await snap(p);
    ok('9.2 反例：同深度换橡皮膜朝向，高度差不变',near(up.delta,deep.delta,0.01),JSON.stringify({a:deep.delta,b:up.delta}));
    await setRange(p,'rho',2000);await p.waitForTimeout(180);
    const dense=await snap(p);
    ok('9.2 换更大密度，高度差变大',dense.delta>up.delta,JSON.stringify({a:up.delta,b:dense.delta}));
    ok('9.2 无脚本错误',errs.length===0,errs.join(';'));
    await p.close();
  }

  /* ============ 三、运动：人教版八上 1.4（规范性：斜面/小车/刻度尺/停表/金属片） ============ */
  {
    const {p,errs}=await open(browser,'力学-运动与力.html','speed');
    const s=await snap(p);
    /* 第八十五节等价迁移：1.4 按教材验收实验《测量物体运动的速度》重做，
       装置是 speedRig 一整套（斜面／小车／金属片／刻度尺／停表），读数由
       speedMeasureFrame() 一帧出分段 v=s/t，不再有运动条、瞬时速度动画与 cart 单件。
       下面 7 条对应旧版 7 条：改量教材装置与分段读数，不放宽比较符、不删断言。 */
    const rig = () => p.evaluate(() => {
      const g = document.querySelector('#board [data-e85-speed]');
      const d = g ? g.dataset : {};
      return { seg: d.e85Segment, metal: d.e85Metal, err: d.e85Error,
        v1: +d.e85V1, v2: +d.e85V2, v3: +d.e85V3,
        slope: !!document.querySelector('#board [data-e85-slope]'),
        cart: !!document.querySelector('#board [data-e85-cart]'),
        plate: !!document.querySelector('#board [data-e85-metal-plate]'),
        ruler: !!document.querySelector('#board [data-e85-ruler]'),
        watch: !!document.querySelector('#board [data-e85-stopwatch]'),
        status: document.querySelector('#status').textContent,
        readout: document.querySelector('#readout').textContent,
        texts: [...document.querySelectorAll('#board text')].map(t => t.textContent) };
    });
    const a = await rig();
    ok('1.4 教材装置齐：斜面 + 小车 + 金属片 + 刻度尺 + 停表，一整套装在 speedRig 里',
      s.types.length === 1 && s.types[0] === 'speedRig'
      && a.slope && a.cart && a.plate && a.ruler && a.watch,
      JSON.stringify(s.types) + JSON.stringify({ slope: a.slope, cart: a.cart, plate: a.plate }));
    ok('1.4 一帧出三段读数：v1/v2/v3 与画面、状态栏、读数区同源，不是只给一个数',
      a.v1 === 0.24 && a.v2 === 0.2 && a.v3 === 0.3
      && a.texts.some(t => t === '全程 v1 = 0.24 m/s') && a.texts.some(t => t === '停表 t = 5 s')
      && a.status.includes('v=0.24 m/s') && a.readout.includes('0.24') && a.readout.includes('0.3'),
      JSON.stringify({ v: [a.v1, a.v2, a.v3], status: a.status, readout: a.readout }));
    ok('1.4 反例：默认没放中部金属片时是全程 s1、t1，不用下半段速度顶替',
      a.seg === 'full' && a.metal === 'bottom' && a.err === 'none'
      && a.status.includes('全程 s1、t1') && s.motionDisplay !== 'none' && s.motionBtn.includes('开始实验'),
      JSON.stringify({ seg: a.seg, metal: a.metal, display: s.motionDisplay }));
    await setSelect(p, 'segment', 'lower'); await p.waitForTimeout(180);
    const low = await rig();
    ok('1.4 点「下半段」真的换成 s3=s1−s2、t3=t1−t2 算出的速度',
      low.seg === 'lower' && low.status.includes('s3=s1−s2、t3=t1−t2')
      && low.status.includes('v=0.3 m/s') && low.texts.some(t => t === 's3=s1−s2，t3=t1−t2'),
      JSON.stringify({ seg: low.seg, status: low.status }));
    await setSelect(p, 'metal', 'middle'); await p.waitForTimeout(180);
    const mid = await rig();
    ok('1.4 点「金属片放斜面中部」：装置锚点跟着换，状态栏写清是哪一段',
      mid.metal === 'middle' && mid.plate && mid.status.includes('金属片移到斜面中部'),
      JSON.stringify({ metal: mid.metal, status: mid.status }));
    /* 计时偏差按内核规则只作用在分段测量（upper/lower）的 t2 上，
       全程段不套这个 dt，所以错误对照要在上半段量，才是教材那一组。 */
    await setSelect(p, 'segment', 'upper'); await setSelect(p, 'metal', 'bottom');
    await setSelect(p, 'error', 'lateStop'); await p.waitForTimeout(180);
    const bad = await rig();
    ok('1.4 计时错误对照：过了中点才按停，v2 变小并写明偏差',
      bad.err === 'lateStop' && bad.v2 < a.v2 && bad.status.includes('偏'),
      JSON.stringify({ v2: bad.v2, base: a.v2, status: bad.status }));
    await setSelect(p, 'error', 'none'); await setSelect(p, 'segment', 'full');
    await setRange(p, 't1', 6); await p.waitForTimeout(180);
    const reset = await rig();
    ok('1.4 改参数按同一帧重算：停表文字、v1、状态栏、读数区一起变，运动条没串台',
      reset.texts.some(t => t === '停表 t = 6 s')
      && reset.texts.some(t => t === '全程 v1 = 0.2 m/s')
      && reset.v1 === 0.2 && reset.status.includes('t=6 s，v=0.2 m/s')
      && reset.readout !== a.readout && s.motionDisplay !== 'none' && s.motionBtn.includes('开始实验'),
      JSON.stringify({ v1: reset.v1, status: reset.status, readout: reset.readout }));
    // 新题迁移：牛顿第二定律也真的动
    await p.click('#expTabs [data-exp="newton2"]');await p.waitForTimeout(200);
    const n0=await snap(p);
    await p.click('#motionBtn');await p.waitForTimeout(800);
    const n1=await snap(p);
    ok('牛顿第二定律：小车按 a=F/m 加速前进，钩码同步下降',
      n1.cartX>n0.cartX+20&&n1.weightY>n0.weightY+15,
      JSON.stringify({cart:[n0.cartX,n1.cartX],weight:[n0.weightY,n1.weightY]}));
    ok('牛顿第二定律：画面写出 v 与 s=½a·u²',n1.texts.some(t=>t.includes('s=½a·u²')),n1.texts.join('|').slice(0,220));
    await p.click('#expTabs [data-exp="friction"]');await p.waitForTimeout(200);
    const f0=await snap(p);
    await p.click('#motionBtn');await p.waitForTimeout(800);
    const f1=await snap(p);
    ok('摩擦力：木块匀速移动，测力计横放且示数=摩擦力',
      f1.texts.some(t=>t.includes('匀速 → 拉力 = 摩擦力'))&&f1.scale.some(t=>t.includes('1.5 N')),
      JSON.stringify({scale:f1.scale}));
    ok('1.4/牛顿二定律/摩擦力 无脚本错误',errs.length===0,errs.join(';'));
    await p.close();
  }

  /* ============ 四、浮力：人教版八下 10.3（规范性：F浮>G 上浮，最终漂浮） ============ */
  {
    const {p,errs}=await open(browser,'力学-浮力.html','buoyancy');
    const s=await snap(p);
    ok('10.3 画了 F浮、G 两根力箭头，长短由力的大小决定',
      s.texts.some(t=>t.startsWith('F浮=10N'))&&s.texts.some(t=>t.startsWith('G=8N'))
      &&s.texts.some(t=>t.includes('合力 ↑2.00 N')),s.texts.join('|').slice(0,260));
    // 零伪造视觉：箭头标签和右侧说明不能挤成一行，文字矩形两两不相交。
    const overlaps=await p.evaluate(()=>{
      const ts=[...document.querySelectorAll('#board text')]
        .map(t=>({s:t.textContent,r:t.getBoundingClientRect()}))
        .filter(x=>/^(F浮=|G=|合力|液体密度|重力 G=|现在：)/.test(x.s));
      const hit=[];
      for(let i=0;i<ts.length;i++)for(let j=i+1;j<ts.length;j++){
        const a=ts[i].r,c=ts[j].r;
        if(Math.min(a.right,c.right)-Math.max(a.left,c.left)>2
          &&Math.min(a.bottom,c.bottom)-Math.max(a.top,c.top)>2)
          hit.push(ts[i].s+' ⟷ '+ts[j].s);
      }
      return hit;
    });
    ok('10.3 力箭头标签与说明文字不重叠（曾经「F浮=…」和「液体 ρ=…」挤成一行）',
      overlaps.length===0,overlaps.join(';'));
    ok('10.3 反例：没开始时物体停在浸没位置，不会凭空移动',s.blockY===330,String(s.blockY));
    await p.click('#motionBtn');await p.waitForTimeout(700);
    const mid=await snap(p);
    ok('10.3 F浮>G 时物体真的向上运动（画布 y 变小）',mid.blockY<s.blockY-15,JSON.stringify({a:s.blockY,b:mid.blockY}));
    await p.waitForTimeout(2400);
    const end=await snap(p);
    ok('10.3 上浮终点是漂浮：露出液面、V排 变小、F浮≈G',
      end.texts.some(t=>t.includes('漂浮'))&&end.texts.some(t=>t.includes('实际 F浮='))
      &&end.texts.some(t=>t.includes('浸入')),end.texts.join('|').slice(0,300));
    // 新题迁移：改质量到 1.2 kg → G>F浮 → 从当前漂浮位置继续下沉到杯底。
    // 「改实验条件」现在会自动接着动，按钮此刻是「停止」，再点反而把动画掐在半途；
    // 所以这里直接等物理结果出现，不再盲目点「开始实验」。
    const beforeSink=await snap(p);
    await setRange(p,'mass',1.2);
    await p.waitForFunction(()=>[...document.querySelectorAll('#board text')]
      .some(t=>t.textContent.includes('杯底支持力')),{timeout:7000}).catch(()=>{});
    const sink=await snap(p);
    ok('10.3 G>F浮 时物体下沉，出现杯底支持力',
      sink.blockY>330&&sink.texts.some(t=>t.includes('支持力')),JSON.stringify({y:sink.blockY,t:sink.texts.slice(0,8)}));
    ok('10.3 下沉是从改参数那一刻连续开始的，中途没有跳回 330',
      sink.blockY>beforeSink.blockY+15,JSON.stringify({a:beforeSink.blockY,b:sink.blockY}));
    // 反例：质量 1.0 kg → 悬浮，合力为零，物体停在「调整那一刻」的深度。
    // 旧断言写死 330，那是「改参数会重置实验」时代的起点；现在不再有跳回起点这回事。
    const beforeSusp=await snap(p);
    await setRange(p,'mass',1.0);await p.waitForTimeout(900);
    const susp=await snap(p);
    ok('10.3 F浮=G 时悬浮：合力为零，物体停在调整那一刻的深度',
      near(susp.blockY,beforeSusp.blockY,2)&&susp.texts.some(t=>t.includes('悬浮')),
      JSON.stringify({a:beforeSusp.blockY,b:susp.blockY}));
    ok('10.3 无脚本错误',errs.length===0,errs.join(';'));
    await p.close();
  }

  /* ============ 五、滑轮组：人教版八下 12.2（规范性：2定2动可绕 n=4/5） ============ */
  {
    const {p,errs}=await open(browser,'力学-简单机械.html','pulley');
    const s=await snap(p);
    ok('12.2 1 对滑轮仍是教材的 n=2 偶定绕法（旧行为不退化）',
      s.rigN==='2'&&s.rope.startsWith('M448 90 L448 360'),s.rigN+'/'+s.rope);
    ok('12.2 测力计显示真实拉力 5.5 N，不是 0.0 N',s.scale.some(t=>t.includes('5.5 N')),JSON.stringify(s.scale));
    await setRange(p,'pairs',2);await p.waitForTimeout(200);
    const two=await snap(p);
    ok('12.2 加一组滑轮后 n=4，拉力 3 N，s=4h',
      two.rigN==='4'&&two.status.includes('拉力 3 N')&&two.types.filter(t=>t==='movingPulley').length===2,
      JSON.stringify({n:two.rigN,types:two.types}));
    ok('12.2 绳子真的多绕一对（新增 Q558 404 580 360），不是改个数字',
      two.rope.includes('Q558 404 580 360')&&two.rope.split('Q').length-1===4,two.rope);
    await setRange(p,'n',3);await p.waitForTimeout(200);
    const odd=await snap(p);
    ok('12.2 2 对滑轮切奇动 → n=5、固定端系动滑轮框',
      odd.rigN==='5'&&odd.rope.startsWith('M580 322 L624 322'),odd.rigN+'/'+odd.rope.slice(0,40));
    await setRange(p,'pairs',3);await p.waitForTimeout(200);
    const three=await snap(p);
    ok('12.2 3 对滑轮 → n=7、拉力继续变小',
      three.rigN==='7'&&three.types.filter(t=>t==='movingPulley').length===3,
      JSON.stringify({n:three.rigN,status:three.status.slice(0,80)}));
    await p.close();

    // 自由搭建：加/减滑轮与「摆正不删件」
    const b=await browser.newPage({viewport:{width:1280,height:1000}});
    const bErrs=[];b.on('pageerror',e=>bErrs.push(String(e)));
    await b.goto(url('力学-简单机械.html'));await b.waitForTimeout(180);
    // 默认首屏已是实验台页；示例按钮和绕绳引导都在自由搭建页，必须先切页再点。
    await I124(b,'build');await b.waitForTimeout(180);
    await b.click('#buildExamples [data-preset="pulley"]');await b.waitForTimeout(200);
    await b.click('#rigDetails summary');await b.waitForTimeout(100);
    const bstate=()=>b.evaluate(()=>({
      n:document.querySelector('#buildBoard .link[data-link="pulleyRig"]')?.dataset.n,
      rope:document.querySelectorAll('#buildBoard .link[data-link="pulleyRig"] path.rig-rope').length,
      comps:[...document.querySelectorAll('#buildBoard .comp')].map(g=>g.dataset.type),
      guide:document.querySelector('#rigStatus')?.textContent||''
    }));
    const b0=await bstate();
    await b.click('#rigAddPair');await b.waitForTimeout(220);
    const b1=await bstate();
    ok('12.2 自由搭建「加一组滑轮」：器材 +2 件、n+2、绳子仍只有一条',
      b1.comps.length===b0.comps.length+2&&b1.n==='4'&&b1.rope===1,
      JSON.stringify({a:b0.comps.length,b:b1.comps.length,n:b1.n}));
    await b.click('#rigAddPair');await b.waitForTimeout(220);
    const b2=await bstate();
    ok('12.2 再加一组 → n=6，拉力随段数变小',b2.n==='6'&&b2.guide.includes('F=(G+G动)/6'),b2.guide.slice(0,120));
    await b.click('#rigDelPair');await b.waitForTimeout(220);
    const b3=await bstate();
    ok('12.2 「减一组滑轮」能回退到 n=4',b3.n==='4'&&b3.comps.length===b1.comps.length,b3.n);
    // 反例：多摆一个定滑轮只提示成对，不当成多余件删掉
    await b.click('#buildExamples [data-preset="pulley"]');await b.waitForTimeout(180);
    await b.evaluate(()=>{
      const e=window.__MECH_TOPIC__; // 触发一次重排即可：用引导的「摆正」模拟多摆件
      const btn=document.querySelector('#rigDetails');if(btn)btn.open=true;
    });
    await b.click('#rigStraighten');await b.waitForTimeout(220);
    const b4=await bstate();
    ok('12.2 反例：把位置摆正不会把滑轮收走，仍保留 5 件真器材',
      b4.comps.length===5&&b4.n==='2',JSON.stringify(b4.comps));
    ok('12.2 自由搭建无脚本错误',bErrs.length===0,bErrs.join(';'));
    await b.close();
  }

  /* ============ 六、浮力自由搭建不再假报摩擦力 ============ */
  {
    const {p,errs}=await open(browser,'力学-浮力.html');
    // open() 默认停在实验台页；示例按钮在自由搭建页，先切页再点，否则按钮不可见。
    await I124(p,'build');await p.waitForTimeout(180);
    await p.click('#buildExamples [data-preset="buoyancy"]');await p.waitForTimeout(220);
    const r=await p.evaluate(()=>document.querySelector('#buildReadout').textContent);
    ok('自由搭建浮力预设：没有木板时不报「滑动摩擦力」',
      !r.includes('滑动摩擦力')&&!r.includes('f=μN'),r.slice(0,220));
    ok('浮力自由搭建无脚本错误',errs.length===0,errs.join(';'));
    await p.close();
  }

  console.log('\n结果：'+pass+' PASS / '+fail+' FAIL');
  await browser.close();
  process.exit(fail?1:0);
})();
