/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 图表与专属闸门配置审计：只调用配置读取，不写实验记录。 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');const path=require('path'),fs=require('fs');
(async()=>{const b=await chromium.launch();const p=await b.newPage();const go=f=>p.goto(pathToFileURL(path.join(__PROJECT_DIR__,f)).href);
await go('力学实验台.html');const mech=await p.evaluate(()=>({keys:EXP_IDS.slice(),charts:EXP_IDS.map(k=>({k,title:(chartFor(k)||{}).title||'',x:(chartFor(k)||{}).x||''})),sets:{em:E.EM_KINDS.slice(),f127:E.F127_KINDS.slice(),i100:E.I100_KINDS.slice(),b99:E.B99_KINDS.slice(),thermal:E.THERMAL_KINDS.slice(),phase:E.PHASE_DEMO_KINDS.slice()}}));
await go('串并联电路-实验台.html');const cir=await p.evaluate(()=>({keys:Object.keys(EXPS94),charts:Object.keys(EXPS94).map(k=>({k,chart:EXPS94[k].chart||null,kindChart:TB94_KINDS[k]&&TB94_KINDS[k].chart===undefined?'unset':String(TB94_KINDS[k]&&TB94_KINDS[k].chart)}))}));
const out={mech,cir};fs.writeFileSync(path.join(__PROJECT_DIR__,'scratch','_audit_chart_config.json'),JSON.stringify(out,null,2));
console.log('MECH_GRAVITY_FALLBACK',mech.charts.filter(x=>!['gravity','gravityLab'].includes(x.k)&&x.title.startsWith('重力 G')).map(x=>x.k).join(','));
console.log('CIRCUIT_NULL_CHART',cir.charts.filter(x=>!x.chart&&x.kindChart!=='false').map(x=>x.k).join(','));await b.close()})().catch(e=>{console.error(e);process.exitCode=1});
