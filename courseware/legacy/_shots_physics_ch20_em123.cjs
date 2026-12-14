/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 第一百二十三节截图证据：交互归位（面板右上重置／做中学 ②③ 两颗真按钮／
 * 去掉「自己搭一套」与「教材做到哪一步」下拉／画面里的开关与步骤条）。
 * 18 张 e123-*.png，改前对照见 _diag_123_ui.cjs / _diag_123_ops.cjs。 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');
const path=require('path'),fs=require('fs'),crypto=require('crypto');
const f=n=>pathToFileURL(path.join(__PROJECT_DIR__,n)).href;
const topic=f('物理-电与磁.html'),wave=f('物理-电磁波与通信.html'),main=f('力学实验台.html');
const dir=path.join(__PROJECT_DIR__,'shots');if(!fs.existsSync(dir))fs.mkdirSync(dir);
const shots=[];let errs=[];
(async()=>{
  const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1440,height:1050}});
  await ctx.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
  const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
  p.on('console',m=>{if(m.type()==='error')errs.push(m.message)});
  const shot=async name=>{const fp=path.join(dir,'e123-'+name+'.png');
    await p.evaluate(()=>window.scrollTo(0,0));await p.waitForTimeout(90);
    await p.screenshot({path:fp});shots.push(fp)};
  const open=async u=>{await p.goto(u);await p.waitForTimeout(620)};
  const clickSw=()=>p.click('[data-em97-switch-hit]');
  const clickStep=k=>p.evaluate(k=>{const n=[...document.querySelectorAll('#board [data-e85-step][data-e85-step-on]')]
    .find(x=>x.getAttribute('data-e85-step')===k);if(n)n.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))},k);

  /* ① 默认首屏：面板右上角重置、控件区没有 step 下拉、画面里有开关与教材步骤条 */
  await open(topic+'?exp=solenoidField');await shot('01-default-panel-head');
  await clickSw();await p.waitForTimeout(260);await shot('02-solenoid-switch-off');
  await clickSw();await p.waitForTimeout(260);await shot('03-solenoid-switch-on');
  await clickStep('turns');await p.waitForTimeout(260);await shot('04-solenoid-board-step');
  /* ② 做中学 ②③ 步卡里的两颗真按钮 */
  await p.click('#stepTab2');await p.waitForTimeout(220);await shot('05-step2-record-button');
  await p.click('#labRec');await p.waitForTimeout(220);await shot('06-step2-recorded');
  await p.click('#stepTab3');await p.waitForTimeout(220);await shot('07-step3-report-button');
  await p.click('#labReport');await p.waitForTimeout(260);await shot('08-step3-report');
  await p.click('#btnReset');await p.waitForTimeout(260);await shot('09-reset-head');
  /* ③ 通断下拉已撤，画面里的开关就是唯一入口 */
  await open(topic+'?exp=oersted');await shot('10-oersted-drawn-switch');
  await clickSw();await p.waitForTimeout(260);await shot('11-oersted-switch-off');
  await open(topic+'?exp=coilTwist');await shot('12-coiltwist-slot-switch');
  await open(topic+'?exp=handGenerator');await shot('13-handgenerator-step-strip');
  await clickStep('meter');await p.waitForTimeout(260);await shot('14-handgenerator-step-meter');
  /* ④ 21.1「教材做到哪一步」下拉统一去掉：五步条就是入口 */
  await open(wave+'?exp=emWaveGeneration');await shot('15-wave-five-steps-no-select');
  await clickStep('rub');await p.waitForTimeout(320);await shot('16-wave-step-rub');
  /* ⑤ 总复习版同源 + 手机端 */
  await open(main+'?exp=motorContinuous');await shot('17-main-same-source');
  const m=await ctx.newPage();await m.setViewportSize({width:390,height:844});
  await m.goto(topic+'?exp=solenoidField');await m.waitForTimeout(620);
  const fp=path.join(dir,'e123-18-mobile.png');await m.screenshot({path:fp});shots.push(fp);await m.close();
  const md5=fp=>crypto.createHash('md5').update(fs.readFileSync(fp)).digest('hex');
  const uniq=new Set(shots.map(md5));
  console.log('截图',shots.length,'张 / md5 唯一',uniq.size,'/ 页面错误',errs.length);
  if(errs.length)console.log(errs.slice(0,5));
  if(uniq.size!==shots.length)console.log('WARN 有重复截图');
  await b.close()})();
