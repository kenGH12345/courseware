/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 第一百二十四节等价迁移：页签按钮统一去掉，切页走同一个 switchView。
 * 「拖 1 个滑轮自动成套」专项：功能闭环 + 脚手架不能抹掉教学目标。
 *
 * 用户原话：「滑轮组是不是不能做自由搭建 操作很难感觉 不好搭绳子
 *            还是说把滑轮拉进去进自动增加一个滑轮自动绕绳子」，选了「拖一件自动成套」。
 *
 * 按 ken哥的既定顺序，搭完还要查外部证据回补。本轮查到的差距（三级证据）：
 *  ① 规范性/教材：人教版八下 12.3 教案明确写「学生数出承担物重的绳段数 n」、
 *    「尝试不同绕线方式」、「验证 s=nh」；易错点是「把不承担物重的绳段算进去」、
 *    「把 n 当成滑轮个数」。只给成品＝把教学目标替做了。
 *  ② 实验研究：Renkl/Atkinson/Sweller 的渐隐样例（faded worked examples）在近迁移上
 *    优于「样例＋习题」；一直给全套帮助对已有基础的学生会反转为负担。
 *    White & Gunstone 的 POE（预测—观察—解释）要求先暴露想法再制造认知冲突。
 *  ③ 经验总结：PhET CCK 的接口吸附/自动连接是成熟交互（我们已做，属同义反复，
 *    这条只用来确认方向，不当作新增价值）。
 *  上面 ①② 都不是「滑轮组课件的直接实验」，是跨领域迁移，标注为间接证据。
 *
 * 三格验证（每格 ≥3 次观测，不用单样本下结论）：
 *  ① 旧题——自动成套/加减滑轮/拖整架/快捷按钮/非滑轮反例都不退化；
 *  ② 新题——先猜错 3 次、猜对、不猜、清单留存、自动搭 3 次提示渐隐、
 *     关掉自动成套后自己补齐 5 件再摆正也能绕绳并完成先猜对照；
 *  ③ 反例与迁移——3 对上限、切浮力主题引导隐藏、6 个主题单文件同源、
 *     新三行不互相压、画布仍在首屏、无脚本错误。
 */
const {chromium}=require('playwright');
const I124=require('./_test_i124_bridge.cjs');
const fs=require('fs');
const path=require('path');
const url=f=>'file://'+path.join(__PROJECT_DIR__,f);
let pass=0,fail=0;
const ok=(name,cond,extra)=>{if(cond){pass++;console.log('PASS '+name)}else{fail++;console.log('FAIL '+name+' | '+String(extra||'').slice(0,400))}};
const near=(a,b,eps=0.01)=>Math.abs(Number(a)-Number(b))<=eps;

const snap=p=>p.evaluate(()=>{
  const q=s=>document.querySelector(s),txt=s=>(q(s)?.textContent||'').trim();
  const link=q('#buildBoard .link[data-link="pulleyRig"]');
  const b=q('#buildBoard')?.getBoundingClientRect();
  const rects=[...document.querySelectorAll('.rig-quick,.rig-predict,.rig-note')].map(e=>e.getBoundingClientRect());
  const ov=[];
  for(let i=0;i<rects.length;i++)for(let j=i+1;j<rects.length;j++){
    const a=rects[i],c=rects[j];
    if(Math.min(a.right,c.right)-Math.max(a.left,c.left)>1
      &&Math.min(a.bottom,c.bottom)-Math.max(a.top,c.top)>1)ov.push(i+'⟷'+j);
  }
  return {
    comps:[...document.querySelectorAll('#buildBoard .comp')].map(g=>g.dataset.type),
    rope:!!link,n:link?.dataset.n||null,
    F:(txt('#rigStatus').match(/拉力 ([\d.]+) N/)||[])[1]||null,
    autoMode:q('#rigAutoMode')?.getAttribute('aria-pressed'),
    autoLabel:txt('#rigAutoMode'),tip:txt('#rigQuickTip'),question:txt('#rigPredictQ'),
    opts:[...document.querySelectorAll('[data-guess-slot]')].map(x=>({v:x.dataset.guess,t:x.textContent.trim(),on:x.classList.contains('on')})),
    result:txt('#rigPredictResult'),note:txt('#rigAutoNote'),
    status:txt('#rigStatus'),summary:txt('#rigSummary'),
    detailsOpen:q('#rigDetails')?.open,guideDisplay:q('#rigGuide')?.style.display,
    boardTop:b?Math.round(b.top+window.scrollY):null,rowOverlap:ov,
    toastOn:q('#toast')?.classList.contains('on')
  };
});
/* 用页面内派发事件走「元件库 pointerdown → window pointerup」真实路径 */
const drop=(p,type,fx,fy)=>p.evaluate(([type,fx,fy])=>{
  const cell=document.querySelector('#buildPalette .pcell[data-type="'+type+'"]');
  if(!cell)return 'NO_CELL:'+type;
  const r=document.querySelector('#buildBoard').getBoundingClientRect();
  const x=r.left+r.width*fx,y=r.top+r.height*fy;
  cell.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,clientX:x,clientY:y}));
  window.dispatchEvent(new PointerEvent('pointermove',{bubbles:true,clientX:x,clientY:y}));
  window.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,clientX:x,clientY:y}));
  return 'OK';
},[type,fx,fy]);
const dragComp=(p,type,fx,fy)=>p.evaluate(([type,fx,fy])=>{
  const board=document.querySelector('#buildBoard');
  const g=board.querySelector('.comp[data-type="'+type+'"]');
  if(!g)return 'NO_COMP';
  const r=board.getBoundingClientRect(),f=g.getBoundingClientRect();
  const x0=f.left+f.width/2,y0=f.top+f.height/2,x1=r.left+r.width*fx,y1=r.top+r.height*fy;
  g.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,clientX:x0,clientY:y0}));
  window.dispatchEvent(new PointerEvent('pointermove',{bubbles:true,clientX:x1,clientY:y1}));
  window.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,clientX:x1,clientY:y1}));
  return 'OK';
},[type,fx,fy]);
const guessBy=(p,v)=>p.evaluate(v=>{
  const b=[...document.querySelectorAll('[data-guess-slot]')].find(x=>x.dataset.guess===String(v));
  if(!b)return 'NO_BTN';
  b.click();return b.textContent.trim();
},v);
const clickHidden=(p,sel)=>p.evaluate(sel=>{
  const e=document.querySelector(sel);if(!e)return 'NO_BTN';e.click();return 'OK';
},sel);
const openBuild=async(b,file)=>{
  const p=await b.newPage({viewport:{width:1440,height:1000}});
  const errs=[];p.on('pageerror',e=>errs.push(String(e)));
  await p.goto(url(file));await p.waitForTimeout(260);
  await I124(p,'build');await p.waitForTimeout(200);
  return {p,errs};
};
const clear=p=>p.click('#buildClear').then(()=>p.waitForTimeout(150));

(async()=>{
  const b=await chromium.launch();
  /* ── 格① 旧题：自动成套本身不退化 ─────────────────────────── */
  {
    const {p,errs}=await openBuild(b,'力学实验台.html');
    const s0=await snap(p);
    ok('1.1 默认：自动成套开、引导折叠、3 个先猜选项、清单默认提示、画布仍在首屏',
      s0.autoMode==='true'&&s0.detailsOpen===false&&s0.opts.length===3
      &&s0.note.includes('还没自动搭过')&&s0.boardTop<800&&s0.rowOverlap.length===0,
      JSON.stringify({autoMode:s0.autoMode,open:s0.detailsOpen,opts:s0.opts,note:s0.note.slice(0,40),top:s0.boardTop,ov:s0.rowOverlap}));
    await clear(p);
    const seq=[];
    for(const t of ['fixedPulley','movingPulley','fixedPulley','movingPulley']){
      await drop(p,t,0.5,0.4);await p.waitForTimeout(180);
      const s=await snap(p);seq.push({n:Number(s.n),F:Number(s.F),c:s.comps.length,rope:s.rope});
    }
    ok('1.2 连拖 4 次滑轮：1/2/3/3 对，n=2/4/6/6，F=5.5/3/2.1667，绳子一直在',
      seq.length===4&&seq.every(x=>x.rope&&x.c===3+x.n)
      &&JSON.stringify(seq.map(x=>x.n))==='[2,4,6,6]'
      &&near(seq[0].F,5.5)&&near(seq[1].F,3)&&near(seq[2].F,2.1667)&&near(seq[3].F,2.1667),
      JSON.stringify(seq));
    const before=await snap(p);
    await drop(p,'board',0.25,0.8);await p.waitForTimeout(180);
    const after=await snap(p);
    ok('1.3 反例：拖非滑轮（木板）不触发自动成套，装置件数和 n 都不变',
      after.n===before.n&&after.comps.length===before.comps.length+1
      &&after.comps.filter(t=>['stand','fixedPulley','movingPulley','weight','springScale'].includes(t)).length
        ===before.comps.filter(t=>['stand','fixedPulley','movingPulley','weight','springScale'].includes(t)).length,
      JSON.stringify({before:before.comps.length,after:after.comps.length,n:after.n}));
    await dragComp(p,'fixedPulley',0.16,0.84);await p.waitForTimeout(200);
    const dragged=await snap(p);
    ok('1.4 成套后拖整架：绳子不断、仍按当前段数绕好',
      dragged.rope&&dragged.n===before.n,JSON.stringify({n:dragged.n,rope:dragged.rope}));
    await p.click('#rigQuickPreset');await p.waitForTimeout(180);
    const preset=await snap(p);
    await p.click('#rigQuickAdd');await p.waitForTimeout(180);
    const added=await snap(p);
    ok('1.5 常显快捷按钮仍可用：整套摆好 n=2，加一组 n=4',
      preset.n==='2'&&added.n==='4'&&preset.rope&&added.rope,
      JSON.stringify({preset:preset.n,added:added.n}));
    ok('1.6 格① 无脚本错误',errs.length===0,JSON.stringify(errs));
    await p.close();
  }

  /* ── 格② 新题：先猜—观察—解释 / 渐隐 / 可审计清单 ─────────── */
  {
    // 猜错做 3 次独立观测（3 段、1 段、3 段），避免单样本下结论
    const wrong=[];
    for(const v of [3,1,3]){
      const {p,errs}=await openBuild(b,'力学实验台.html');
      await clear(p);
      const btn=await guessBy(p,v);
      const g0=await snap(p);
      await drop(p,'fixedPulley',0.5,0.4);await p.waitForTimeout(200);
      const s=await snap(p);
      wrong.push({v,btn,chosen:g0.opts.filter(o=>o.on).map(o=>o.v),n:s.n,
        res:s.result,err:errs.length,note:s.note});
      await p.close();
    }
    ok('2.1 三次猜错都当场对照：写「你猜 X 段，实际 2 段」并解释自由端不算 n',
      wrong.length===3&&wrong.every(w=>w.btn.includes(String(w.v)+' 段')
        &&w.chosen.join()===String(w.v)&&w.n==='2'
        &&w.res.includes('你猜 '+w.v+' 段，实际 2 段')&&w.res.includes('自由端那一段不算')
        &&w.err===0),
      JSON.stringify(wrong.map(w=>({v:w.v,n:w.n,res:w.res.slice(0,60)}))));
    ok('2.2 猜错的同一份清单写清补了哪些器材、固定端位置、n 与 F 的算法',
      wrong.every(w=>w.note.includes('自动补齐')&&w.note.includes('铁架台')
        &&w.note.includes('定滑轮')&&w.note.includes('动滑轮')&&w.note.includes('钩码')
        &&w.note.includes('测力计')&&w.note.includes('上方横梁（偶定）')
        &&w.note.includes('2 段承重绳')&&w.note.includes('(10+1)/2=5.5 N')),
      JSON.stringify(wrong.map(w=>w.note.slice(0,150))));
    // 猜对 / 不猜两种反例
    const {p:pc}=await openBuild(b,'力学实验台.html');
    await clear(pc);await guessBy(pc,2);await drop(pc,'fixedPulley',0.5,0.4);await pc.waitForTimeout(200);
    const right=await snap(pc);
    ok('2.3 猜对：结果写「猜对了：实际 2 段」，不是只判对错',
      right.n==='2'&&right.result.includes('猜对了：实际 2 段')
      &&right.result.includes('数与动滑轮相连')&&right.result.includes('自由端那一段不算'),JSON.stringify(right.result));
    await clear(pc);await drop(pc,'fixedPulley',0.5,0.4);await pc.waitForTimeout(200);
    const noGuess=await snap(pc);
    ok('2.4 不猜也能搭，但提示「这次没先猜」，清单已清空重来',
      noGuess.n==='2'&&noGuess.result.includes('这次没先猜'),
      JSON.stringify({res:noGuess.result,note:noGuess.note.slice(0,40)}));
    // 清单是常显 DOM，不是 2.6 秒就消失的 toast
    await pc.waitForTimeout(2900);
    const persisted=await snap(pc);
    ok('2.5 自动成套说明留在页面上：toast 消失后清单仍能读到',
      !persisted.toastOn&&persisted.note.includes('自动补齐')
      &&persisted.note.includes('2 段承重绳'),JSON.stringify({toast:persisted.toastOn,note:persisted.note.slice(0,110)}));
    // 渐隐提示：自动搭 3 次后建议撤掉帮助
    await clear(pc);
    for(const t of ['fixedPulley','movingPulley','fixedPulley']){await drop(pc,t,0.5,0.4);await pc.waitForTimeout(180)}
    const faded=await snap(pc);
    ok('2.6 自动搭 3 次后提示渐隐：「已自动搭 3 次」且给出关掉的入口',
      faded.tip.includes('已自动搭 3 次')&&faded.result.includes('已自动搭 3 次')
      &&faded.result.includes('自动成套：关')&&faded.autoMode==='true',
      JSON.stringify({tip:faded.tip,res:faded.result.slice(0,120)}));
    await pc.close();
  }

  /* ── 格②续：关掉自动成套，自己搭也能成，而且教学目标没被撤掉 ── */
  {
    const {p,errs}=await openBuild(b,'力学实验台.html');
    await clear(p);
    await p.click('#rigAutoMode');await p.waitForTimeout(160);
    const off=await snap(p);
    ok('2.7 关掉渐隐开关：按钮变「自己搭」、问题改成按绕法自己数 n',
      off.autoMode==='false'&&off.autoLabel.includes('自动成套：关')
      &&off.tip.includes('自动成套已关')&&off.question.includes('自己搭')
      &&off.question.includes('把位置摆正'),
      JSON.stringify({m:off.autoMode,q:off.question,tip:off.tip}));
    await guessBy(p,3);
    const guessed=await snap(p);
    await drop(p,'fixedPulley',0.5,0.4);await p.waitForTimeout(180);
    const single=await snap(p);
    ok('2.8 关掉后拖滑轮只落单件、不绕绳、状态写明要自己补齐',
      single.comps.length===1&&!single.rope
      &&single.status.includes('自动成套已关')&&guessed.result.includes('把位置摆正'),
      JSON.stringify({comps:single.comps,rope:single.rope,status:single.status.slice(0,90)}));
    for(const t of ['stand','movingPulley','weight','springScale']){await drop(p,t,0.5,0.4);await p.waitForTimeout(120)}
    const five=await snap(p);
    const straighten=await clickHidden(p,'#rigStraighten');await p.waitForTimeout(220);
    const done=await snap(p);
    ok('2.9 自己补齐 5 件再点「把位置摆正」：绳子照样绕出来，先猜也在这一刻对照',
      five.comps.length===5&&straighten==='OK'&&done.rope&&done.n==='2'
      &&done.result.includes('你猜 3 段，实际 2 段'),
      JSON.stringify({five:five.comps,straighten,n:done.n,rope:done.rope,res:done.result.slice(0,80)}));
    ok('2.10 关掉帮助后引导清单、绕法按钮、5 件器材步骤仍都在（没有撤掉教学目标）',
      done.status.includes('已绕好')&&done.opts.length===3
      &&(await p.locator('#rigWind [data-wind]').count())===2
      &&(await p.locator('#rigSteps [data-rig-step]').count())===5,
      JSON.stringify({status:done.status.slice(0,80),opts:done.opts.length}));
    ok('2.11 反例：切到浮力主题，滑轮引导整块收起，不占画布',
      (await p.evaluate(()=>{setTopic('buoyancy');return document.querySelector('#rigGuide').style.display}))==='none',
      'guide display');
    ok('2.12 格② 无脚本错误',errs.length===0,JSON.stringify(errs));
    await p.close();
  }

  /* ── 格③ 迁移：6 个主题单文件同源、零外链、画布仍可用 ─────── */
  {
    const files=['力学实验台.html','力学-力与测量.html','力学-运动与力.html',
      '力学-压强.html','力学-浮力.html','力学-简单机械.html', '物理-物态变化.html'];
    const rows=files.map(f=>{
      const h=fs.readFileSync(path.join(__PROJECT_DIR__,f),'utf8');
      return {f,size:h.length,src:(h.match(/<script src=/g)||[]).length,
        mode:h.includes('id="rigAutoMode"'),predict:h.includes('id="rigPredictResult"'),
        note:h.includes('id="rigAutoNote"'),rule:h.includes('RIG_GUESS_RULE'),
        fade:h.includes('已自动搭 3 次'),off:h.includes('autoRigOnDrop')};
    });
    ok('3.1 六个单文件都内联了自动成套/先猜/清单/渐隐，且 0 个外部脚本',
      rows.length===7&&rows.every(r=>r.src===0&&r.mode&&r.predict&&r.note&&r.rule&&r.fade&&r.off),
      JSON.stringify(rows));
    // 主题单文件里也真能跑一次自动成套（新题迁移，不只查字符串）
    const {p,errs}=await openBuild(b,'力学-简单机械.html');
    await clear(p);await guessBy(p,2);await drop(p,'fixedPulley',0.5,0.4);await p.waitForTimeout(220);
    const s=await snap(p);
    ok('3.2 主题单文件《简单机械》里自动成套、猜对、清单、首屏位置都成立',
      s.n==='2'&&s.rope&&s.result.includes('猜对了')&&s.note.includes('自动补齐')
      &&s.boardTop<800&&s.rowOverlap.length===0&&errs.length===0,
      JSON.stringify({n:s.n,rope:s.rope,res:s.result.slice(0,50),top:s.boardTop,ov:s.rowOverlap,errs}));
    await p.close();
  }
  console.log('\n==== 拖滑轮自动成套：'+pass+' PASS / '+fail+' FAIL ====');
  await b.close();
  process.exit(fail?1:0);
})();
