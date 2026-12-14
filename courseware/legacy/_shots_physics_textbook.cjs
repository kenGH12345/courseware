/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 常驻截图：按教材重做后的压强 / 液体压强 / 运动 / 浮力 / 滑轮组
 * 用户反馈：「压强的表现看下教科书是怎样的 怎么画个凳子 / 运动一点也没动起来
 * 还能叫运动 / 浮力的物体也不按实际的力上浮下沉 / 滑轮组也不能增加滑轮」。
 * 这些图必须拍「真的在动」和「真的按教材摆好」的状态，不能只拍初始静态图。
 */
const {chromium}=require('playwright');
const path=require('path');
const url=f=>'file://'+path.join(__PROJECT_DIR__,f);
const shots=f=>path.join(__PROJECT_DIR__,'shots',f);
const setRange=(p,k,v)=>p.evaluate(([k,v])=>{
  const i=document.querySelector('#controls input[data-key="'+k+'"]');
  i.value=String(v);i.dispatchEvent(new Event('input',{bubbles:true}));
},[k,v]);
const open=async(browser,file,exp)=>{
  const p=await browser.newPage({viewport:{width:1280,height:1000}});
  const errs=[];p.on('pageerror',e=>errs.push(String(e)));
  await p.goto(url(file));
  await p.click('.tab[data-view="lab"]');await p.waitForTimeout(180);
  if(exp){await p.click('#expTabs [data-exp="'+exp+'"]');await p.waitForTimeout(220)}
  return {p,errs};
};

(async()=>{
  const browser=await chromium.launch();
  const errs=[];

  /* 9.1 压强：甲乙丙三块海绵 + 小桌 + 砝码 */
  {
    const {p}=await open(browser,'力学-压强.html','pressure');
    await p.screenshot({path:shots('physics-pressure-abc.png')});
    await setRange(p,'force',10);await p.waitForTimeout(220);
    await p.screenshot({path:shots('physics-pressure-larger-force.png')});
    await p.close();
  }

  /* 9.2 液体压强：烧杯 + U形管压强计 + 探头 */
  {
    const {p}=await open(browser,'力学-压强.html','liquidPressure');
    await p.screenshot({path:shots('physics-liquid-manometer.png')});
    await setRange(p,'depth',0.4);await p.waitForTimeout(220);
    await p.screenshot({path:shots('physics-liquid-deeper.png')});
    await p.close();
  }

  /* 八上 1.4：小车从斜面顶端由静止下滑，拍运动中途与撞金属片 */
  {
    const {p}=await open(browser,'力学-运动与力.html','speed');
    await p.click('#motionBtn');await p.waitForTimeout(650);
    await p.screenshot({path:shots('physics-speed-running.png')});
    await p.waitForTimeout(1700);
    await p.screenshot({path:shots('physics-speed-finish.png')});
    await p.close();
  }

  /* 八下 10.3：F浮>G 上浮到漂浮；G>F浮 下沉到杯底 */
  {
    const {p}=await open(browser,'力学-浮力.html','buoyancy');
    await p.click('#motionBtn');await p.waitForTimeout(700);
    await p.screenshot({path:shots('physics-float-rising.png')});
    await p.waitForTimeout(2400);
    await p.screenshot({path:shots('physics-float-afloat.png')});
    await setRange(p,'mass',1.2);await p.waitForTimeout(200);
    await p.click('#motionBtn');await p.waitForTimeout(1900);
    await p.screenshot({path:shots('physics-float-sunk.png')});
    await p.close();
  }

  /* 12.2：加一组滑轮，绳子真的多绕一对 */
  {
    const {p}=await open(browser,'力学-简单机械.html','pulley');
    await p.screenshot({path:shots('physics-pulley-1pair.png')});
    await setRange(p,'pairs',2);await p.waitForTimeout(260);
    await p.screenshot({path:shots('physics-pulley-2pairs.png')});
    await setRange(p,'n',3);await p.waitForTimeout(260);
    await p.screenshot({path:shots('physics-pulley-2pairs-odd.png')});
    // 自由搭建：引导里「加一组滑轮」后的真实画面
    await p.click('.tab[data-view="build"]');await p.waitForTimeout(180);
    await p.click('#buildExamples [data-preset="pulley"]');await p.waitForTimeout(220);
    await p.click('#rigDetails summary');await p.waitForTimeout(120);
    await p.click('#rigAddPair');await p.waitForTimeout(260);
    await p.screenshot({path:shots('physics-pulley-build-2pairs.png')});
    await p.close();
  }

  console.log('截图完成，脚本错误：'+(errs.length?errs.join(';'):'无'));
  await browser.close();
})();
