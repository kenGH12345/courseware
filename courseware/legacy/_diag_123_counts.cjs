/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 第一百二十三节判据侧等价迁移实测：把「旧下拉数目」换成「撤掉 step 后的真值 +
 * 画面内步骤条／画面开关」，迁移前先量一遍，不靠猜。 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');
const path=require('path');
const HERE=__PROJECT_DIR__,f=n=>pathToFileURL(path.join(HERE,n)).href;
const src=f('力学实验台-分层源码.html');
const EXPS=['weighBuoyancy','emWaveGeneration','emWaveVacuum','emWaveTxRx','handGenerator',
  'coilTwist','motorContinuous','oersted','solenoidField','rulerMeasure',
  'balanceMeasure','density','temperatureMeasure','steamPlug','heatEngine','buoyancyFactors','archimedes','waterLightGuide','gravity'];
(async()=>{
  const b=await chromium.launch();const p=await b.newPage();
  for(const e of EXPS){
    await p.goto(src+'?exp='+e);await p.waitForTimeout(260);
    const x=await p.evaluate(()=>({
      keys:[...document.querySelectorAll('#controls [data-key]')].map(n=>n.dataset.key),
      sel:document.querySelectorAll('#controls select,#controls input').length,
      boardSteps:document.querySelectorAll('#board [data-e85-step]').length,
      lrSteps:document.querySelectorAll('#board [data-lr-step]').length,
      sw:document.querySelectorAll('#board [data-em97-switch-hit]').length,
      resets:!!document.querySelector('#btnReset')?.closest('.panel-head')}));
    console.log(e,JSON.stringify(x));
  }
  await b.close();
})();
