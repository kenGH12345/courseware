/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 第一百二十六节等价迁移：按钮在做中学 ②③ 步卡，真人判据先切 tab。
 * 第一百二十五节截图证据：第十八章四条电学演示的 18 张 e125-*.png。
 * 全部走真人路径（点画面实物 / 点工具条 / 点记录按钮），不直接改状态拍照。 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');
const path=require('path'),fs=require('fs'),crypto=require('crypto');
const f=n=>pathToFileURL(path.join(__PROJECT_DIR__,n)).href;
const CIR=f('串并联电路-实验台.html'),TOC=f('初中物理实验室.html');
const dir=path.join(__PROJECT_DIR__,'shots');if(!fs.existsSync(dir))fs.mkdirSync(dir);
const shots=[];let errs=[];
(async()=>{
  const b=await chromium.launch();
  const ctx=await b.newContext({viewport:{width:1440,height:1050}});
  await ctx.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
  const p=await ctx.newPage();
  p.on('pageerror',e=>errs.push(e.message));
  p.on('console',m=>{if(m.type()==='error')errs.push(m.message)});
  const shot=async name=>{const fp=path.join(dir,'e125-'+name+'.png');
    await p.evaluate(()=>window.scrollTo(0,0));await p.waitForTimeout(90);
    await p.screenshot({path:fp});shots.push(fp)};
  const open=async k=>{await p.goto(CIR+'?exp='+k);await p.waitForTimeout(520)};
  const hit=async h=>{await p.click('#tbBoard [data-e125-hit="'+h+'"]');await p.waitForTimeout(140)};

  /* ① 18.1 谁的铝盘转得快：节能灯 / 电吹风 / 通电计中 / 自动两组对照 */
  await open('meterDiscCompare');await shot('01-meter-led-default');
  await hit('appliance:dryer');await shot('02-meter-dryer-selected');
  await hit('switch');await p.waitForTimeout(900);await shot('03-meter-dryer-ticking');
  await p.click('#i125Auto');await p.waitForTimeout(7400);await shot('04-meter-auto-both-groups');

  /* ② 18.2 不同电压下的发光情况：三档电压 + 三组记录与功率柱 */
  await open('bulbVoltageBrightness');await shot('05-bulb-36v-rated');
  await hit('volt:24');await shot('06-bulb-24v-dim');
  await hit('volt:40');await shot('07-bulb-40v-bright');
  for(const U of [24,36,40]){await hit('volt:'+U);await p.click('#stepTab2'); await p.waitForTimeout(120); await p.click('#tbRecBtnTextbook');await p.waitForTimeout(90)}
  await p.click('#stepTab2');await p.waitForTimeout(180);await shot('08-bulb-three-records');

  /* ③ 18.4 甲图 5 Ω 与 10 Ω 串联：初态 / 通电计中 / 自动两组对照 */
  await open('jouleHeatR');await shot('09-heatR-default');
  await hit('switch');await p.waitForTimeout(1600);await shot('10-heatR-heating');
  await p.click('#i125Auto');await p.waitForTimeout(13500);await shot('11-heatR-auto-both-groups');

  /* ④ 18.4 乙图外并 5 Ω 分流：初态 / 换电流 / 自动两组对照 */
  await open('jouleHeatI');await shot('12-heatI-default');
  await hit('current:0.6');await shot('13-heatI-current-changed');
  await p.click('#i125Auto');await p.waitForTimeout(13500);await shot('14-heatI-auto-both-groups');

  /* ⑤ 目录第十八章归位、深链、手机端 */
  await p.goto(TOC);await p.waitForTimeout(480);
  await p.evaluate(()=>{book='9';expandBook(book);
    renderStats();renderToc();syncToggle();selectChapter('第十八章')});
  await p.waitForTimeout(260);await shot('15-toc-ch18-four-cards');
  await p.goto(CIR+'?exp=jouleHeatI');await p.waitForTimeout(500);
  await p.click('#stepTab3');await p.waitForTimeout(180);await shot('16-heatI-conclusion-step');
  const m=await ctx.newPage();await m.setViewportSize({width:390,height:844});
  await m.goto(CIR+'?exp=meterDiscCompare');await m.waitForTimeout(600);
  const fp=path.join(dir,'e125-17-mobile-meter.png');await m.screenshot({path:fp});shots.push(fp);
  await m.goto(CIR+'?exp=jouleHeatR');await m.waitForTimeout(600);
  const fp2=path.join(dir,'e125-18-mobile-heatR.png');await m.screenshot({path:fp2});shots.push(fp2);
  await m.close();

  const md5=x=>crypto.createHash('md5').update(fs.readFileSync(x)).digest('hex');
  const uniq=new Set(shots.map(md5));
  console.log('截图',shots.length,'张 / md5 唯一',uniq.size,'/ 页面错误',errs.length);
  if(errs.length)console.log(errs.slice(0,5));
  if(uniq.size!==shots.length)console.log('WARN 有重复截图');
  await b.close();
})();
