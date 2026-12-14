/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 最后19条课本演示：目录归位 + 真人点卡 + 19条目录深链逐条验收。
 * 只读目录E/C和课件真实状态；不在这里重算物理，也不替代各课操作专项。 */
const {chromium}=require('playwright');
const http=require('http'),fs=require('fs'),path=require('path');
const FILE='初中物理实验室.html';
const EXPECT={
 '2.4':['noiseWave'],
 '9.2':['liquidPressure','waterTricks','fluidFlow','plasticBagWater','sideHoleJets'],
 '9.3':['atmosPressure','magdeburg','suctionCup','testTubeRise','bottleCollapse'],
 '9.4':[],'9.5':['paperBlow','funnelPingpong','wingLift','boatsSpray'],
 '13.1':['specificHeat','thermalMotion','sensorSpecificHeat'],
 '13.2':['inkDiffusion','leadBond'],'13.3':['compressionIgnition','airExpansionWork'],
 '17.1':['currentVoltage','currentResistance'],'19.1':['fuseAction']
};
const NEW=['noiseWave','plasticBagWater','sideHoleJets','magdeburg','suctionCup','testTubeRise','bottleCollapse','paperBlow','funnelPingpong','wingLift','boatsSpray','inkDiffusion','leadBond','compressionIgnition','airExpansionWork','sensorSpecificHeat','currentVoltage','currentResistance','fuseAction'];
let pass=0,fail=0;const ok=(n,c,x='')=>{if(c){pass++;console.log('PASS '+n)}else{fail++;console.log('FAIL '+n+(x?' | '+String(x).slice(0,500):''))}};
const server=http.createServer((req,res)=>{try{const rel=decodeURIComponent(new URL(req.url,'http://x').pathname).replace(/^\//,'')||FILE;const p=path.join(__PROJECT_DIR__,rel);res.writeHead(200,{'Content-Type':path.extname(p)==='.js'?'text/javascript; charset=utf-8':'text/html; charset=utf-8'});res.end(fs.readFileSync(p))}catch(e){res.writeHead(404);res.end('not found')}});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port+'/'+encodeURIComponent(FILE);const browser=await chromium.launch();const page=await browser.newPage({viewport:{width:1440,height:1000}});const errs=[];page.on('pageerror',e=>errs.push('top:'+e.message));page.on('console',m=>{if(m.type()==='error')errs.push('top:'+m.text())});
try{
 await page.goto(base+'#toc=1');await page.waitForTimeout(250);
 const toc=await page.evaluate(NEW=>{const secs={};C.forEach(c=>c.s.forEach(s=>secs[s.no]={e:(s.e||[]).slice(),gap:(s.gap||[]).slice()}));return {n:Object.keys(E).length,badge:document.querySelector('#entryBadge').textContent,stats:document.querySelector('#stats').textContent,secs,gaps:C.reduce((a,c)=>a+c.s.reduce((n,s)=>n+(s.gap||[]).length,0),0),groups:Object.keys(E).reduce((m,k)=>(m[E[k].f]=(m[E[k].f]||0)+1,m),{}),missing:NEW.filter(k=>!E[k])}},NEW);
 ok('1.1 19个正式键全部进入E表，总数106+19=125，四组为74/10/13/28',toc.n===125&&toc.missing.length===0&&toc.groups.mech===74&&toc.groups.ac===10&&toc.groups.op===13&&toc.groups.cir===28,JSON.stringify(toc.groups));
 ok('1.2 入口徽标和统计同源：125个已做、0条待补演示',/125 个实验/.test(toc.badge)&&/已做实验\s*125\s*个/.test(toc.stats.replace(/\s+/g,' '))&&/课本演示还没做\s*0\s*条/.test(toc.stats.replace(/\s+/g,' ')),toc.badge+' / '+toc.stats);
 const badSecs=Object.keys(EXPECT).filter(no=>JSON.stringify(toc.secs[no]&&toc.secs[no].e)!==JSON.stringify(EXPECT[no]));
 ok('1.3 10个受影响节目录逐键归位，9.4不再错挂两张纸',badSecs.length===0,JSON.stringify(badSecs.map(no=>({no,actual:toc.secs[no]}))));
 ok('1.4 全部课本演示gap实际合计19-19=0，跨学科实践不计入演示',toc.gaps===0,Object.keys(toc.secs).filter(no=>toc.secs[no].gap.length).map(no=>({no,gap:toc.secs[no].gap})));
 // 真人从章节列表点进17.1，不只检查静态字符串。
 await page.click('[data-b="9"]');await page.click('#chapters [data-chapter="第十七章"]');
 await page.click('#sections [data-exp="currentVoltage"]');
 const clickFrame=page.frameLocator('#expFrame');await clickFrame.locator('body').waitFor();await page.waitForTimeout(180);
 const clicked=await clickFrame.locator('body').evaluate(()=>({exp:window.__TB94__&&window.__TB94__.exp,view:document.querySelector('#view-textbook').classList.contains('on'),chapter:document.querySelector('#tbChapterNote').textContent}));
 ok('2.1 真人点17.1实验卡，直接落到电流与电压关系且显示17.1',clicked.exp==='currentVoltage'&&clicked.view&&clicked.chapter.includes('17.1'),JSON.stringify(clicked));
 // 逐条走目录自身的#exp深链，再检查iframe内真正选中的课。
 const map=await page.evaluate(NEW=>NEW.map(k=>({k,f:FILES[E[k].f].f,deep:E[k].d||E[k].k,group:E[k].f})),NEW);
 const bad=[];
 for(let i=0;i<map.length;i++){
  const x=map[i];await page.goto(base+'#exp='+encodeURIComponent(x.k));
  const frame=page.frameLocator('#expFrame');await frame.locator('body').waitFor();await page.waitForTimeout(130);
  const outer=await page.evaluate(()=>({full:document.body.classList.contains('full-exp'),src:document.querySelector('#expFrame').getAttribute('src')}));
  const inner=await frame.locator('body').evaluate(()=>({exp:typeof state!=='undefined'&&state.exp?state.exp:(window.__TB94__?window.__TB94__.exp:''),back:!!document.querySelector('#tocHomeLink'),lab:!!document.querySelector('#view-lab.on'),textbook:!!document.querySelector('#view-textbook.on')}));
  const good=outer.full&&outer.src.includes('?exp='+encodeURIComponent(x.deep))&&inner.exp===x.deep&&inner.back&&(x.group==='cir'?inner.textbook:inner.lab);
  ok('3.'+String(i+1).padStart(2,'0')+' '+x.k+' 目录深链落到同一正式实验',good,JSON.stringify({x,outer,inner}));if(!good)bad.push(x.k);
 }
 ok('4.1 19条目录深链无回退、无串课，失败清单为空',bad.length===0,bad.join(','));
 ok('5.1 全程0页面脚本错误／控制台错误',errs.length===0,errs.slice(0,8).join('\n'));
}catch(e){fail++;console.log('FAIL 未捕获异常 '+e.stack)}finally{await browser.close();server.close();console.log('19条目录专项：'+pass+' PASS / '+fail+' FAIL');process.exitCode=fail?1:0}})();
