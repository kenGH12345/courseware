/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
const {chromium}=require('playwright');
const path=require('path');
const FILE='file://'+path.resolve(__PROJECT_DIR__,'摩擦力接触-人机对比原型.html');
let pass=0,fail=0;
function ok(name,cond,extra){if(cond){pass++;console.log('PASS',name,extra||'')}else{fail++;console.log('FAIL',name,extra||'')}}
(async()=>{
  const b=await chromium.launch();
  const pg=await b.newPage({viewport:{width:1280,height:900}});
  const errs=[];
  pg.on('pageerror',e=>errs.push(e.message));
  await pg.goto(FILE);
  await pg.waitForTimeout(1800);

  const txt=s=>pg.locator('#'+s).textContent();
  const tf=s=>pg.locator('#'+s).getAttribute('transform');

  // 1. 右栏木块真的落到板上
  const t1=await tf('blockR');
  const y1=parseFloat(t1.match(/translate\([^,]+,([^)]+)\)/)[1]);
  ok('右栏木块落到木板上(中心y≈187)',Math.abs(y1-187)<6,'y='+y1);
  ok('右栏显示已接触',(await txt('contactR'))==='有');

  // 2. 左栏木块悬空、读数固定
  const tL=await tf('blockL');
  const yL=parseFloat(tL.match(/translate\([^,]+,([^)]+)\)/)[1]);
  ok('左栏木块悬空(底163 < 板顶210)',yL+46<205,'y='+yL);
  ok('左栏示数 2.7N',(await txt('readL'))==='2.7 N',await txt('readL'));

  // 3. 拉力变化 → 右栏行为变化
  await pg.locator('#pull').fill('0');await pg.waitForTimeout(700);
  const s0=await txt('stateR'),imp0=parseFloat(await txt('impulseR'));
  await pg.locator('#pull').fill('5');await pg.waitForTimeout(900);
  const s5=await txt('stateR'),imp5=parseFloat(await txt('impulseR'));
  ok('拉力0→5切向冲量增大',imp5>imp0,imp0+' → '+imp5);
  ok('切向冲量随拉力变化',imp5!==imp0,imp0+' → '+imp5);

  // 4. 材质改变 → 摩擦行为改变
  await pg.locator('#pull').fill('5');
  await pg.locator('#reset').click();
  await pg.locator('#surface').selectOption('ice');await pg.waitForTimeout(450);
  const ice=parseFloat(await txt('impulseR'));
  await pg.locator('#reset').click();
  await pg.locator('#surface').selectOption('towel');await pg.waitForTimeout(450);
  const towel=parseFloat(await txt('impulseR'));
  ok('毛巾冲量 > 冰面(同拉力)',towel>ice,ice+' → '+towel);

  // 5. 拖走右栏木块 → 脱离 → 松手重新落下
  const box=await pg.locator('#blockR').boundingBox();
  await pg.mouse.move(box.x+box.width/2,box.y+box.height/2);
  await pg.mouse.down();
  await pg.mouse.move(box.x+box.width/2,box.y-90,{steps:8});
  await pg.waitForTimeout(200);
  const during=await txt('contactR');
  await pg.mouse.up();
  await pg.waitForTimeout(1500);
  const after=await txt('contactR');
  ok('拖起时脱离接触',during==='无',during);
  ok('松手后重新接触',after==='有',after);

  // 6. 测力计横放：钩尖坐标 == 绳子端点，且指针是横向走的
  const hookAlign=await pg.evaluate(()=>{
    const out={};
    for(const side of ['L','R']){
      const g=document.getElementById('scale'+side).getAttribute('transform');
      const m=g.match(/translate\(([^,]+),([^)]+)\)/);
      const rope=document.getElementById('rope'+side);
      const hx=parseFloat(m[1]),hy=parseFloat(m[2]);
      const x2=parseFloat(rope.getAttribute('x2')),y2=parseFloat(rope.getAttribute('y2'));
      const rect=document.querySelector('#scale'+side+' rect');
      const needle=document.getElementById('needle'+side).getAttribute('d');
      out[side]={hx,hy,x2,y2,w:parseFloat(rect.getAttribute('width')),h:parseFloat(rect.getAttribute('height')),needle};
    }
    return out;
  });
  for(const side of ['L','R']){
    const v=hookAlign[side];
    ok(side+'栏绳子端点严格落在钩尖',Math.abs(v.hx-v.x2)<0.01&&Math.abs(v.hy-v.y2)<0.01,
       '钩尖('+v.hx+','+v.hy+') 绳端('+v.x2+','+v.y2+')');
    ok(side+'栏测力计横放(宽>高)',v.w>v.h*2,v.w+'×'+v.h);
    ok(side+'栏指针是横向刻度上的竖线',/^M[\d.]+ -2 L[\d.]+ 34$/.test(v.needle),v.needle);
  }
  await pg.locator('#pull').fill('0.5');await pg.waitForTimeout(120);
  const nrLow=await pg.locator('#needleR').getAttribute('d').then(d=>parseFloat(d.match(/^M([\d.]+)/)[1]));
  await pg.locator('#pull').fill('4.5');await pg.waitForTimeout(120);
  const nrHigh=await pg.locator('#needleR').getAttribute('d').then(d=>parseFloat(d.match(/^M([\d.]+)/)[1]));
  ok('右栏指针随拉力移动',nrHigh>nrLow+50,nrLow+' → '+nrHigh);
  await pg.locator('#mass').fill('0.2');await pg.waitForTimeout(120);
  const nlLow=await pg.locator('#needleL').getAttribute('d').then(d=>parseFloat(d.match(/^M([\d.]+)/)[1]));
  await pg.locator('#mass').fill('1.0');await pg.waitForTimeout(120);
  const nlHigh=await pg.locator('#needleL').getAttribute('d').then(d=>parseFloat(d.match(/^M([\d.]+)/)[1]));
  ok('左栏指针随公式读数移动',nlHigh>nlLow+20,nlLow+' → '+nlHigh);

  ok('无脚本错误',errs.length===0,errs.join(' | '));

  await pg.locator('#surface').selectOption('wood');
  await pg.locator('#mass').fill('0.9');
  await pg.locator('#pull').fill('1.5');
  await pg.locator('#reset').click();
  await pg.waitForTimeout(1400);
  // 截图前必须真的落稳，否则又变成"看着悬空"的假画面
  const shotT=await pg.locator('#blockR').getAttribute('transform');
  const shotY=parseFloat(shotT.match(/translate\([^,]+,([^)]+)\)/)[1]);
  ok('截图时右栏已落稳在木板上',Math.abs(shotY-187)<4,'y='+shotY);
  ok('截图时显示已接触',(await txt('contactR'))==='有');
  /* 等价迁移：历史截图证据已按 ken哥 要求清走，这张是判据运行时新生成的可再生产物，
   * 改落 scratch/，不再往已清空的证据目录里塞文件。 */
  await pg.screenshot({path:path.resolve(__PROJECT_DIR__,'scratch/proto-compare.png'),fullPage:true});
  console.log('\n'+pass+' PASS / '+fail+' FAIL');
  await b.close();
  process.exit(fail?1:0);
})().catch(e=>{console.error(e);process.exit(1)});
