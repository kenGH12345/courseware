/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 第一百二十二节截图证据：三场景同源表现 + 实验区域内可点开关的 27 张 e122-*.png。
 * 改前对照见 _diag_122_gap.cjs 的 shots/e122-before-*.png。 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');
const path=require('path'),fs=require('fs'),crypto=require('crypto');
const f=n=>pathToFileURL(path.join(__PROJECT_DIR__,n)).href;
const topic=f('物理-电与磁.html');
const dir=path.join(__PROJECT_DIR__,'shots');if(!fs.existsSync(dir))fs.mkdirSync(dir);
const shots=[];let errs=[];
(async()=>{
  const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1440,height:1050}});
  await ctx.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
  const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
  p.on('console',m=>{if(m.type()==='error')errs.push(m.message)});
  const shot=async name=>{const fp=path.join(dir,'e122-'+name+'.png');
    await p.evaluate(()=>window.scrollTo(0,0));await p.waitForTimeout(90);
    await p.screenshot({path:fp});shots.push(fp)};
  const open=async u=>{await p.goto(u);await p.waitForTimeout(600)};
  const pick=async(k,v)=>{await p.selectOption('#controls select[data-key="'+k+'"]',v);await p.waitForTimeout(220)};

  await open(topic+'?exp=motorContinuous');await shot('01-default-paper-plates-switch-circuit');
  await p.click('[data-em97-switch-hit]');await p.waitForTimeout(240);await shot('02-switch-off');
  await p.click('[data-em97-switch-hit]');await p.waitForTimeout(240);await shot('03-switch-on');
  await p.click('[data-em122-comm-hit]');await p.waitForTimeout(240);await shot('04-comm-slips');
  await p.click('[data-em122-comm-hit]');await p.waitForTimeout(240);
  const hb=await p.locator('[data-em122-hit]').boundingBox();
  await p.mouse.move(hb.x+hb.width/2,hb.y+hb.height/2);await p.mouse.down();
  await p.mouse.move(hb.x+hb.width/2+90,hb.y+hb.height/2,{steps:10});await p.mouse.up();
  await p.waitForTimeout(240);await shot('05-drag-angle');
  await p.click('#em122Back');await p.waitForTimeout(220);
  for(const [v,n] of [['scrape','06-mode-scrape'],['balance','07-mode-balance'],
    ['commutator','08-mode-commutator']]){await pick('mode',v);await shot(n);}
  await pick('current','b');await shot('09-current-b');
  await pick('field','Sup');await shot('10-field-Sup');
  await pick('marks','field');await shot('11-marks-field');
  await pick('marks','force');await shot('12-marks-force');
  await pick('marks','none');await shot('13-marks-none');
  await pick('marks','all');await pick('scene','wire');await shot('14-scene-wire');
  await pick('scene','coil');await shot('15-scene-coil');
  /* 断电 + 两个滑环 + 只看受力与电流：三个深链键一起还原，避免与「点开关断电」同帧重复。 */
  await open(topic+'?exp=motorContinuous&power=off&mode=slips&marks=force');
  await shot('16-deeplink-power-off-slips');
  await open(topic+'?exp=motorContinuous&mode=slips');await shot('17-deeplink-mode-slips');
  /* 追问补做：①② 两个场景的断电、拖画面与磁极调换也要留帧，证明不是只改了默认 ③。 */
  await open(topic+'?exp=motorContinuous&scene=wire');await shot('20-scene-wire-on');
  await p.click('[data-em97-switch-hit]');await p.waitForTimeout(240);await shot('21-scene-wire-off');
  await p.click('[data-em97-switch-hit]');await p.waitForTimeout(200);
  const wh=await p.locator('[data-em122-hit]').boundingBox();
  await p.mouse.move(wh.x+wh.width/2,wh.y+wh.height/2);await p.mouse.down();
  await p.mouse.move(wh.x+wh.width/2+70,wh.y+wh.height/2,{steps:8});await p.mouse.up();
  await p.waitForTimeout(240);await shot('22-scene-wire-dragged');
  await open(topic+'?exp=motorContinuous&scene=coil');await shot('23-scene-coil-on');
  await p.click('[data-em97-switch-hit]');await p.waitForTimeout(240);await shot('24-scene-coil-off');
  await p.click('[data-em97-switch-hit]');await p.waitForTimeout(200);
  const ch=await p.locator('[data-em122-hit]').boundingBox();
  await p.mouse.move(ch.x+ch.width/2,ch.y+ch.height/2);await p.mouse.down();
  await p.mouse.move(ch.x+ch.width/2+70,ch.y+ch.height/2,{steps:8});await p.mouse.up();
  await p.waitForTimeout(240);await shot('25-scene-coil-dragged');
  await open(topic+'?exp=motorContinuous&scene=coil&field=Sup');await shot('26-scene-coil-field-Sup');
  await open(topic+'?exp=motorContinuous&field=Sup');await shot('27-scene-motor-field-Sup');
  /* 同章同源表现对照：一个用换向器连续转，一个只能转过一个角度。 */
  await open(topic+'?exp=coilTwist');await shot('18-sibling-coilTwist');
  const m=await ctx.newPage();await m.setViewportSize({width:390,height:844});
  await m.goto(topic+'?exp=motorContinuous');await m.waitForTimeout(600);
  const fp=path.join(dir,'e122-19-mobile.png');
  await m.screenshot({path:fp});shots.push(fp);await m.close();
  const md5=fp=>crypto.createHash('md5').update(fs.readFileSync(fp)).digest('hex');
  const uniq=new Set(shots.map(md5));
  console.log('截图',shots.length,'张 / md5 唯一',uniq.size,'/ 页面错误',errs.length);
  if(errs.length)console.log(errs.slice(0,5));
  if(uniq.size!==shots.length)console.log('WARN 有重复截图');
  await b.close()})();
