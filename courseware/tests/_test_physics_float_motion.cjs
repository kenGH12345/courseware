/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 第一百二十四节等价迁移：页签按钮统一去掉，切页走同一个 switchView。
 * 自由搭建页「木块在水里真的会动」专项
 * 用户反馈：「浮力是有变化了 但是应该能看到木块在水中的移动 浮力小于重力往上浮
 * 反之往下沉」。前半句是真缺口：自由搭建页只有力箭头和一行「下沉」，坐标从来不变；
 * 后半句方向写反了：人教版八下 10.3 是 F浮>G 上浮、F浮<G 下沉、F浮=G 悬浮。
 * 这里按教材方向验，并把「方向」本身也当成一条断言，防止以后照错话改回去。
 *
 * 三格验证：① 旧题——实验台页的浮沉动画不退化；② 新题——上浮/下沉/悬浮三态
 * 都用画布 y 坐标与 data-float 实测；③ 反例——悬浮不乱动、没有容器不启动动画、
 * 点一下选中器材不会把起点改成动画中途的位置、无脚本错误。
 */
const {chromium}=require('playwright');
const I124=require('./_test_i124_bridge.cjs');
const path=require('path');
const url=f=>'file://'+path.join(__PROJECT_DIR__,f);
let pass=0,fail=0;
const ok=(name,cond,extra)=>{if(cond){pass++;console.log('PASS '+name)}else{fail++;console.log('FAIL '+name+' | '+String(extra||'').slice(0,300))}};
const near=(a,b,t)=>Math.abs(a-b)<=t;
const open=async(b,file,view,preset,exp)=>{
  const p=await b.newPage({viewport:{width:1280,height:1000}});
  const errs=[];p.on('pageerror',e=>errs.push(String(e)));
  await p.goto(url(file)+(exp?'?exp='+exp:''));
  await I124(p,view);await p.waitForTimeout(160);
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
// rect 的 y 是左上角，+24 才是木块中心，跟 floatStep 的 y 对齐。
const snap=p=>p.evaluate(()=>{
  const r=document.querySelector('#buildBoard .comp[data-type="block"] rect');
  const texts=[...document.querySelectorAll('#buildBoard text')].map(t=>t.textContent);
  return {
    y:r?Number(r.getAttribute('y'))+24:null,
    phase:r?r.getAttribute('data-float'):null,
    imm:r?Number(r.getAttribute('data-immersion')):null,
    ghost:document.querySelectorAll('#buildBoard [data-float-start]').length,
    bar:document.querySelector('#floatBar').style.display,
    btn:document.querySelector('#floatBtn').textContent,
    hint:document.querySelector('#floatHint').textContent,
    rule:(document.querySelector('#buildReadout [data-link-note="floatRule"]')||{}).textContent||'',
    readout:document.querySelector('#buildReadout').textContent,
    home:Object.values(buildFloat.home)[0],
    fbText:texts.find(t=>t.startsWith('F浮='))||'',
    texts,engineRule:window.MechanicsEngine.FLOAT_RULE,
    status:document.querySelector('#buildStatus').textContent
  };
});
const fb=t=>{const m=String(t).match(/F浮=([\d.]+)N/);return m?Number(m[1]):-1};

(async()=>{
  const b=await chromium.launch();

  /* ===== 一、方向：教材怎么说，画面就怎么写 ===== */
  {
    const {p,errs}=await open(b,'力学-浮力.html','build','buoyancy');
    const s=await snap(p);
    ok('10.3 画面写的是教材方向：F浮>G 上浮、F浮<G 下沉',
      s.hint.includes('F浮>G 上浮')&&s.hint.includes('F浮<G 下沉')&&!s.hint.includes('F浮<G 上浮'),s.hint.slice(0,220));
    ok('10.3 运动条、读数区、内核用的是同一句方向，不各写一套',
      s.rule.includes(s.engineRule)&&s.hint.includes(s.engineRule),JSON.stringify({rule:s.rule.slice(0,90),engine:s.engineRule}));
    ok('10.3 浮沉示例一载入就出现运动控制条和「起点」参照框',
      s.bar!=='none'&&s.ghost>=1&&s.btn.includes('停止'),JSON.stringify({bar:s.bar,ghost:s.ghost,btn:s.btn}));
    ok('10.3 反向证据：用户写的「浮力小于重力往上浮」没有出现在画面',
      !s.hint.includes('浮力小于重力往上浮')&&!s.readout.includes('浮力小于重力往上浮'),'方向文本');
    ok('10.3 无脚本错误',errs.length===0,errs.join(';'));
    await p.close();
  }

  /* ===== 二、真的会动：上浮、露出液面、浮力变小、最终漂浮 ===== */
  {
    const {p,errs}=await open(b,'力学-浮力.html','build','buoyancy');
    const a=await snap(p);
    await p.waitForTimeout(700);
    const mid=await snap(p);
    ok('10.3 F浮=10N > G=8N：木块向上移动（画布 y 变小，不是只换文字）',
      mid.y<a.y-8,JSON.stringify({y0:a.y,y1:mid.y,phase:mid.phase}));
    ok('10.3 运动过程有虚线起点框，肉眼能看出挪了多少',mid.ghost>=1,String(mid.ghost));
    await p.waitForTimeout(2300);
    const end=await snap(p);
    ok('10.3 上浮终点：露出液面、浸入比例 < 100%、实际 F浮 减小到接近 G',
      end.y<a.y-15&&end.imm<1&&fb(end.fbText)>0&&fb(end.fbText)<10,
      JSON.stringify({y:end.y,imm:end.imm,fb:end.fbText,phase:end.phase}));
    ok('10.3 箭头读数跟着这一帧的力走（全浸没 10N → 漂浮约 8N）',
      fb(end.fbText)>=7&&fb(end.fbText)<=9.5,end.fbText);
    ok('10.3 读数区不再钉着「运动中 F浮=10N」和画面打架',
      end.readout.includes('全部浸没时浮力 10N')&&!end.readout.includes('V排=0.001 m³ · F浮=10 N'),
      end.readout.slice(0,220));
    ok('10.3 无脚本错误',errs.length===0,errs.join(';'));
    await p.close();
  }

  /* ===== 三、改参数自动重放：下沉 / 上浮 / 悬浮三态都从同一全浸没起点出发 ===== */
  {
    const {p,errs}=await open(b,'力学-浮力.html','build','buoyancy');
    await p.waitForTimeout(500);
    await pick(p,'block');
    ok('10.3 反例：只是点一下选中器材，不会把起点改成动画中途的位置',
      near((await snap(p)).home,330,2),String((await snap(p)).home));
    await setProp(p,'mass',1.95);
    const start=await snap(p);
    ok('10.3 改质量后自动回到全浸没起点重放（不是接着上一轮的位置算）',
      near(start.y,330,4)&&near(start.home,330,2),JSON.stringify({y:start.y,home:start.home}));
    await p.waitForTimeout(1300);
    const sink=await snap(p);
    ok('10.3 F浮=10N < G=19.5N：木块向下沉，出现杯底状态（按教材方向）',
      sink.y>330+10&&['下沉','沉底'].includes(sink.phase),
      JSON.stringify({y:sink.y,phase:sink.phase,hint:sink.hint.slice(0,90)}));
    ok('10.3 画面合力朝下写的是「下沉／沉底」，不是「上浮」',
      sink.texts.some(t=>t.includes('合力')&&(t.includes('下沉')||t.includes('沉底')))
      &&!sink.texts.some(t=>t.includes('合力')&&t.includes('上浮')),sink.texts.join('|').slice(0,200));
    await setProp(p,'mass',0.5);
    await p.waitForTimeout(1300);
    const up=await snap(p);
    ok('10.3 换成 G=5N < F浮：同一木块改为向上浮',up.y<330-15&&up.imm<1,
      JSON.stringify({y:up.y,imm:up.imm,phase:up.phase}));
    await setProp(p,'mass',1.0);
    await p.waitForTimeout(1100);
    const susp=await snap(p);
    ok('10.3 反例：F浮=G 时悬浮，木块停在原深度不乱动',
      near(susp.y,330,2)&&susp.phase==='悬浮',
      JSON.stringify({y:susp.y,phase:susp.phase,home:susp.home}));
    ok('10.3 三态都从 home=330 出发，前后可比',near(susp.home,330,2),String(susp.home));
    // 换液体密度也要重放，并且是「液体密度 → 浮力」这一条关联链
    await pick(p,'beaker');await setProp(p,'rho',1600);
    await p.waitForTimeout(220);
    const dense=await snap(p);
    ok('10.3 改烧杯液体密度 1000→1600：全浸没 F浮 10N→16N，画面箭头同步',
      dense.readout.includes('全部浸没时浮力 16N')&&fb(dense.fbText)>=15,
      JSON.stringify({fb:dense.fbText,readout:dense.readout.slice(0,140)}));
    // 手动「再看一次」按钮：等这一轮跑完（或先点停止），再从终点回到起点重放
    await p.waitForFunction(()=>!buildFloat.running,{timeout:9000}).catch(()=>{});
    const before=await snap(p);
    if(before.btn.includes('停止'))await p.click('#floatBtn');
    await p.click('#floatBtn');await p.waitForTimeout(120);
    const replay=await snap(p);
    ok('10.3 「再看一次」把木块放回起点并重新开跑',
      near(replay.y,330,6)&&replay.btn.includes('停止'),JSON.stringify({y:replay.y,btn:replay.btn}));
    ok('10.3 参数重放无脚本错误',errs.length===0,errs.join(';'));
    await p.close();
  }

  /* ===== 四、反例：没有容器不启动动画；切页停动画；实验台页旧动画不退化 ===== */
  {
    const {p,errs}=await open(b,'力学-浮力.html','build','buoyancy','buoyancy');
    await p.click('#buildClear');await p.waitForTimeout(200);
    const empty=await p.evaluate(()=>({
      bar:document.querySelector('#floatBar').style.display,
      ghost:document.querySelectorAll('#buildBoard [data-float-start]').length,
      running:buildFloat.running,comps:document.querySelectorAll('#buildBoard .comp').length
    }));
    ok('10.3 反例：画布清空后没有浮力场景，运动条收起、动画停、起点框消失',
      empty.bar==='none'&&!empty.running&&empty.ghost===0&&empty.comps===0,JSON.stringify(empty));
    await I124(p,'lab');await p.waitForTimeout(200);
    ok('10.3 离开画布页会停掉自由搭建的浮沉动画',
      await p.evaluate(()=>!buildFloat.running),'切页后的 buildFloat.running');
    const lab=await p.evaluate(()=>({
      status:document.querySelector('#status').textContent,
      aux:document.querySelector('#board').textContent,
      rule:window.MechanicsEngine.FLOAT_RULE
    }));
    ok('10.3 实验台页也写同一句教材方向（不是只有自由搭建页写了）',
      lab.status.includes(lab.rule)&&lab.aux.includes(lab.rule),JSON.stringify({status:lab.status.slice(0,120)}));
    const y0=await p.evaluate(()=>{const r=document.querySelector('#board .comp[data-type="block"] rect');return r?Number(r.getAttribute('y')):null});
    await p.click('#motionBtn');await p.waitForTimeout(900);
    const y1=await p.evaluate(()=>{const r=document.querySelector('#board .comp[data-type="block"] rect');return r?Number(r.getAttribute('y')):null});
    ok('10.3 旧题回归：实验台页点「开始实验」仍然真的上浮',y1<y0-10,JSON.stringify({y0,y1}));
    ok('10.3 反例组无脚本错误',errs.length===0,errs.join(';'));
    await p.close();
  }

  /* ===== 五、新题迁移：不点示例，自己从元件库拖器材也要能浮沉 ===== */
  {
    const {p,errs}=await open(b,'力学-浮力.html','build');
    await p.click('#buildClear');await p.waitForTimeout(120);
    const drag=async(type,vx,vy)=>{
      const cell=await p.locator('#buildPalette .pcell[data-type="'+type+'"]').boundingBox();
      const board=await p.locator('#buildBoard').boundingBox();
      await p.mouse.move(cell.x+cell.width/2,cell.y+cell.height/2);
      await p.mouse.down();
      await p.mouse.move(board.x+board.width*vx/960,board.y+board.height*vy/600,{steps:5});
      await p.mouse.up();await p.waitForTimeout(120);
    };
    await drag('beaker',430,320);
    await drag('block',430,330);
    const s0=await snap(p);
    ok('10.3 自己从元件库拖「烧杯＋木块」进来，运动条也会出现',
      s0.bar!=='none'&&s0.ghost>=1,JSON.stringify({bar:s0.bar,ghost:s0.ghost}));
    await p.waitForTimeout(900);
    const s1=await snap(p);
    ok('10.3 自己搭的一套也会按合力真的上浮（不是只有点预设才动）',
      s1.y<s0.y-6,JSON.stringify({y0:s0.y,y1:s1.y,phase:s1.phase}));
    ok('10.3 自搭场景无脚本错误',errs.length===0,errs.join(';'));
    await p.close();
  }

  /* ===== 六、用户截图那一屏：0.05kg / ρ=1100 不该整个飞到水面上 =====
   * 改前：木块底边在液面上方、F浮=0N、合力却写「下沉」，画面自相矛盾；
   * 根因是显式积分过冲（a≈12600 px/s²，木块被甩出液面 200px）＋
   * 关联判定只看中心距离，飞出去后课件就不认为它在水里，动画僵住。 */
  {
    const {p,errs}=await open(b,'力学-浮力.html','build','buoyancy');
    await pick(p,'block');await setProp(p,'mass',0.05);
    await pick(p,'beaker');await setProp(p,'rho',1100);
    // 每 60ms 取一次木块底边（画布坐标）。液面 = 烧杯中心 320 − 28 = 292。
    const frames=[];
    for(let i=0;i<20;i++){
      await p.waitForTimeout(60);
      frames.push(await p.evaluate(()=>{
        const r=document.querySelector('#buildBoard .comp[data-type="block"] rect');
        return {bottom:r?Number(r.getAttribute('y'))+48:null,
          phase:r?r.getAttribute('data-float'):null,
          imm:r?Number(r.getAttribute('data-immersion')):null,
          fb:(document.querySelector('#buildBoard text')||{}).textContent||'',
          hasRow:!!document.querySelector('#buildReadout [data-link-note="floatState"]'),
          why:(document.querySelector('#buildReadout [data-link-note="floatWhy"]')||{}).textContent||'',
          hint:document.querySelector('#floatHint').textContent};
      }));
    }
    const bottoms=frames.map(f=>f.bottom).filter(v=>v!=null);
    ok('10.3 反例：整个运动过程木块底边都没有跑到液面之上（不再飞出水面）',
      bottoms.length>10&&bottoms.every(v=>v>=292-1),
      JSON.stringify({min:Math.min(...bottoms),max:Math.max(...bottoms)}));
    ok('10.3 反例：运动全过程浮力关联没丢（木块没被判成「不在水里」）',
      frames.every(f=>f.hasRow),JSON.stringify(frames.filter(f=>!f.hasRow).length));
    const end=frames[frames.length-1],hint=end.hint;
    ok('10.3 轻木块终点：底面贴着水面、只浸入约 5%、F浮=G、判「漂浮」；停下来的提示仍写着这两个力',
      near(end.bottom,294.18,1.5)&&end.phase==='漂浮'&&end.imm>0&&end.imm<0.1
      &&hint.includes('F浮=0.50 N / G=0.50 N')&&hint.includes('合力 0，不再动'),
      JSON.stringify({bottom:end.bottom,phase:end.phase,imm:end.imm,hint:hint.slice(0,180)}));
    ok('10.3 教材易错点：停下来漂浮时 F浮 又等于 G，不是「浮力一直大于重力」',
      end.why.includes('不是一直大于 G')&&end.why.includes('V排<V物'),
      end.why.slice(0,240));
    ok('10.3 画面不再出现「F浮=0N ＋ 合力向下 ＋ 木块悬在水面上」的自相矛盾',
      !frames.some(f=>f.phase==='下沉'&&f.bottom<292-1),'逐帧检查');
    ok('10.3 读数区用密度比解释「为什么大部分露出水面」',
      end.why.includes('50 kg/m³')&&end.why.includes('1100 kg/m³')&&end.why.includes('5%'),end.why.slice(0,220));
    // 极轻木块贴水面时上箭头只有 10px，F浮 标签会掉到 y-22；合力行原来钉在
    // y-32，两行实测相交 20×2px。回归全绿不等于产物对，这里量屏幕矩形。
    const overlap=await p.evaluate(()=>{
      const ts=[...document.querySelectorAll('#buildBoard text')]
        .map(t=>({s:t.textContent,r:t.getBoundingClientRect()}))
        .filter(o=>/F浮|合力|G=|kg|ρ=/.test(o.s));
      const hit=[];
      for(let i=0;i<ts.length;i++)for(let j=i+1;j<ts.length;j++){
        const a=ts[i].r,c=ts[j].r;
        if(Math.min(a.right,c.right)-Math.max(a.left,c.left)>1
          &&Math.min(a.bottom,c.bottom)-Math.max(a.top,c.top)>1)
          hit.push(ts[i].s+' ⟷ '+ts[j].s);
      }
      return {n:ts.length,hit};
    });
    ok('10.3 极轻木块终点力标签两两不相交（F浮 / G / 合力 / 质量 / 密度）',
      overlap.n>=5&&overlap.hit.length===0,JSON.stringify(overlap));
    // 「浸入 5%」不能只写在运动条里：木块上要真的只看得到薄薄一条蓝色水面下部分。
    const wet=await p.evaluate(()=>{
      const e=document.querySelector('#buildBoard [data-wet]');
      return {wet:e?Number(e.getAttribute('data-wet')):null,
        h:e?Number(e.getAttribute('height')):null,
        line:[...document.querySelectorAll('#buildBoard [data-waterline]')].length};
    });
    ok('10.3 浸入比例进了画面：木块下方涂蓝只剩约 5%，且画出水面虚线',
      wet.wet>0&&wet.wet<0.1&&wet.h>0&&wet.h<5&&wet.line>=1,JSON.stringify(wet));
    // 停下后点一下器材会触发静态重画，以前那一刻会把已浮到液面的木块
    // 又画成「整块泡在水里」。现在静态视图也按当前位置读内核的浸入比例。
    await pick(p,'block');await p.waitForTimeout(120);
    const redraw=await p.evaluate(()=>{
      const r=document.querySelector('#buildBoard .comp[data-type="block"] rect');
      const e=document.querySelector('#buildBoard [data-wet]');
      return {phase:r?r.getAttribute('data-float'):null,
        imm:r?Number(r.getAttribute('data-immersion')):null,
        wet:e?Number(e.getAttribute('data-wet')):null};
    });
    ok('10.3 停下后点选器材静态重画，木块不会弹回「整块浸没」',
      redraw.phase==='漂浮'&&redraw.imm>0&&redraw.imm<0.1&&redraw.wet>0&&redraw.wet<0.1,
      JSON.stringify(redraw));
    // 沉底时在木块顶再画一条「水面」会变成第二条液面：只有跨液面时才画。
    await setProp(p,'mass',1.95);
    await p.waitForFunction(()=>buildFloat.done&&!buildFloat.running,{timeout:9000}).catch(()=>{});
    const sunk=await p.evaluate(()=>({
      phase:(document.querySelector('#buildBoard .comp[data-type="block"] rect')||{}).getAttribute
        ?document.querySelector('#buildBoard .comp[data-type="block"] rect').getAttribute('data-float'):null,
      lines:document.querySelectorAll('#buildBoard [data-waterline]').length,
      wet:(document.querySelector('#buildBoard [data-wet]')||{}).getAttribute
        ?document.querySelector('#buildBoard [data-wet]').getAttribute('data-wet'):null
    }));
    ok('10.3 沉底时整块涂蓝但不再画第二条水面虚线',
      sunk.phase==='沉底'&&sunk.lines===0&&Number(sunk.wet)===1,JSON.stringify(sunk));
    ok('10.3 极端参数无脚本错误',errs.length===0,errs.join(';'));
    await p.close();
  }

  /* ===== 七、实验台页同样参数也不能飞出水面（两页共用一份内核） ===== */
  {
    // 第九十九节后浮力主题有 4 课，这一格要显式 ?exp=buoyancy 才回到旧的浮沉条件课。
    // 第 4 个参数是「自由搭建示例」，在实验台页不可见，不能传。
    const {p,errs}=await open(b,'力学-浮力.html','lab',null,'buoyancy');
    const setRange=(k,v)=>p.evaluate(([k,v])=>{
      const i=document.querySelector('#controls input[data-key="'+k+'"]');
      i.value=String(v);i.dispatchEvent(new Event('input',{bubbles:true}));
    },[k,v]);
    await setRange('rho',2000);await setRange('V',0.002);await setRange('mass',0.1);
    await p.click('#motionBtn');
    const bottoms=[];
    for(let i=0;i<16;i++){
      await p.waitForTimeout(80);
      bottoms.push(await p.evaluate(()=>{
        const r=document.querySelector('#board .comp[data-type="block"] rect');
        return r?Number(r.getAttribute('y'))+48:null;
      }));
    }
    ok('10.3 实验台页极轻物块（ρ=2000 / V=0.002 / m=0.1）也不飞出液面',
      bottoms.every(v=>v!=null&&v>=292-1),JSON.stringify({min:Math.min(...bottoms),max:Math.max(...bottoms)}));
    ok('10.3 实验台页状态栏写清了密度比与「底面贴着水面」',
      await p.evaluate(()=>document.querySelector('#status').textContent.includes('底面贴着水面')),
      '状态栏');
    ok('10.3 实验台页也补上教材易错点与「不是一直大于 G」',
      await p.evaluate(()=>{const s=document.querySelector('#status').textContent;
        return s.includes('不是一直大于 G')&&s.includes('V排<V物')}),'状态栏');
    // 两页共用一份画法：实验台页极轻物块也不能出现力标签互相压字。
    const labRects=await p.evaluate(()=>{
      const ts=[...document.querySelectorAll('#board text')]
        .map(t=>({s:t.textContent,r:t.getBoundingClientRect()}))
        .filter(o=>/F浮|合力|G=|kg|ρ=/.test(o.s));
      const hit=[];
      for(let i=0;i<ts.length;i++)for(let j=i+1;j<ts.length;j++){
        const a=ts[i].r,c=ts[j].r;
        if(Math.min(a.right,c.right)-Math.max(a.left,c.left)>1
          &&Math.min(a.bottom,c.bottom)-Math.max(a.top,c.top)>1)hit.push(ts[i].s+' ⟷ '+ts[j].s);
      }
      return {n:ts.length,hit};
    });
    ok('10.3 实验台页力标签两两不相交',labRects.n>=5&&labRects.hit.length===0,JSON.stringify(labRects));
    ok('10.3 实验台页极端参数无脚本错误',errs.length===0,errs.join(';'));
    await p.close();
  }

  console.log('结果：'+pass+' PASS / '+fail+' FAIL');
  await b.close();
  process.exit(fail?1:0);
})();
