/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 第一百二十节截图证据：两个教材探究实验参考《探究通电螺线管磁场与电磁铁磁性强弱.html》
 * 视觉与功能落地后的 20 张 e120-*.png。改前对照见 _diag_120_gap.cjs 的 shots/e120-before-*.png。 */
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
  const shot=async name=>{const fp=path.join(dir,'e120-'+name+'.png');
    await p.evaluate(()=>window.scrollTo(0,0));await p.waitForTimeout(90);
    await p.screenshot({path:fp});shots.push(fp)};
  const open=async u=>{await p.goto(u);await p.waitForTimeout(600)};
  const pick=async(k,v)=>{await p.selectOption('#controls select[data-key="'+k+'"]',v);await p.waitForTimeout(230)};
  const act=async(a,v)=>{
    const sel=('[data-em120-action="'+a+'"]'+(v?'[data-em120-value="'+v+'"]':''));
    await p.click(sel);await p.waitForTimeout(230)};

  /* ---- 实验一：铁屑显影 → 放小磁针看方向 → 打开磁感线核对（教材顺序） ---- */
  await open(topic+'?exp=solenoidDistribution');await shot('01-field-default-129filings');
  await act('lines');await shot('02-field-lines-on');
  await act('filings');await shot('03-field-filings-off');
  await act('filings');await act('lines');
  for(const k of ['left','above','inside'])await act('probe',k),await shot('0'+({left:4,above:5,inside:6}[k])+'-field-probe-'+k);
  await pick('current','cw');await shot('07-field-current-cw');
  await pick('winding','b');await shot('08-field-winding-b');
  await pick('power','off');await shot('09-field-power-off');
  await open(topic+'?exp=solenoidDistribution&showLines=on&showFilings=off&probeKey=above&power=off');
  await shot('10-field-deeplink');
  const m=await ctx.newPage();await m.setViewportSize({width:390,height:844});
  await m.goto(topic+'?exp=solenoidDistribution');await m.waitForTimeout(600);
  const fp=path.join(dir,'e120-11-field-mobile.png');
  await m.screenshot({path:fp});shots.push(fp);await m.close();

  /* ---- 实验二：A/B 并排电磁铁＋回形针＋控制变量判定＋记录表 ---- */
  await open(topic+'?exp=electromagnet');await shot('12-strength-default-ab');
  for(const [k,n] of [['current',13],['turns',14],['core',15]]){
    await act('preset',k);await shot(n+'-strength-preset-'+k);}
  await act('preset','current');await pick('turns','many');await shot('16-strength-multi-warning');
  await act('preset','same');await act('record');await act('preset','core');await act('record');
  await shot('17-strength-records');
  await act('power');await shot('18-strength-power-off');
  await open(topic+'?exp=electromagnet&power=off&current=large&turns=many&core=wood');
  await shot('19-strength-deeplink');
  const m2=await ctx.newPage();await m2.setViewportSize({width:390,height:844});
  await m2.goto(topic+'?exp=electromagnet');await m2.waitForTimeout(600);
  const fp2=path.join(dir,'e120-20-strength-mobile.png');
  await m2.screenshot({path:fp2});shots.push(fp2);await m2.close();

  const md5=fp=>crypto.createHash('md5').update(fs.readFileSync(fp)).digest('hex');
  const uniq=new Set(shots.map(md5));
  console.log('截图',shots.length,'张 / md5 唯一',uniq.size,'/ 页面错误',errs.length);
  if(errs.length)console.log(errs.slice(0,5));
  if(uniq.size!==shots.length)console.log('WARN 有重复截图');
  await b.close();})();
