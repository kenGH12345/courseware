/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 19条课本演示最终截图资产判据：每课桌面/窄屏/2倍像素齐全，69张合并MD5唯一。 */
const fs=require('fs'),path=require('path'),crypto=require('crypto');
/* 等价迁移：2030 张正式截图证据已按 ken哥 要求从项目内清走、备份到项目外归档；
 * 判据仍逐张查桌面/窄屏/2倍像素齐全与 MD5 唯一，只是改读归档，不放宽任何断言。 */
const OUT=process.env.PHYS_SHOTS_DIR||'C:/tmp/shots_archive_20261214/shots';
const KEYS=['plasticBagWater','sideHoleJets','magdeburg','suctionCup','testTubeRise','bottleCollapse','paperBlow','funnelPingpong','wingLift','boatsSpray','inkDiffusion','leadBond','compressionIgnition','airExpansionWork','sensorSpecificHeat'];
const rows=[{k:'noiseWave',desktop:'e124-noise-02-scrape.png',mobile:'e124-noise-mobile.png',zoom:'e124-noise-zoom.png'}];
KEYS.forEach((k,i)=>rows.push({k,desktop:'e127-'+String(i+1).padStart(2,'0')+'-'+k+'.png',mobile:'e127-mobile-'+k+'.png',zoom:'e127-zoom-'+k+'.png'}));
rows.push(
 {k:'currentVoltage',desktop:'e128-02-voltage-2v.png',mobile:'e128-15-mobile-currentVoltage.png',zoom:'e128-zoom-voltage.png'},
 {k:'currentResistance',desktop:'e128-06-resistance-5.png',mobile:'e128-16-mobile-currentResistance.png',zoom:'e128-zoom-resistance.png'},
 {k:'fuseAction',desktop:'e128-12-fuse-blown.png',mobile:'e128-17-mobile-fuseAction.png',zoom:'e128-zoom-fuse.png'});
let pass=0,fail=0;const ok=(n,c,x='')=>{if(c){pass++;console.log('PASS '+n)}else{fail++;console.log('FAIL '+n+' | '+x)}};
const read=n=>fs.readFileSync(path.join(OUT,n)),size=n=>{const b=read(n);return {w:b.readUInt32BE(16),h:b.readUInt32BE(20)}};
const all=new Set();
for(const r of rows){
 ok(r.k+' 桌面、390px窄屏与2倍像素截图齐全', ['desktop','mobile','zoom'].every(t=>fs.existsSync(path.join(OUT,r[t]))),JSON.stringify(r));
 if(!fs.existsSync(path.join(OUT,r.mobile))||!fs.existsSync(path.join(OUT,r.zoom)))continue;
 const m=size(r.mobile),z=size(r.zoom);
 ok(r.k+' 窄屏宽度390且高清图为真实高像素截图',m.w===390&&m.h>0&&z.w>=1000&&z.h>=600,JSON.stringify({mobile:m,zoom:z}));
 for(const t of ['desktop','mobile','zoom'])if(fs.existsSync(path.join(OUT,r[t])))all.add(r[t]);
}
/* 额外过程图也参与查重：噪声音叉对照、电学其余真人步骤。 */
fs.readdirSync(OUT).filter(n=>/^e124-noise-.*\.png$/.test(n)||/^e128-.*\.png$/.test(n)).forEach(n=>all.add(n));
ok('19课全部视觉资产为预期69张',all.size===69,'实际 '+all.size);
const hashes=new Map(),dups=[];for(const n of [...all].sort()){const h=crypto.createHash('md5').update(read(n)).digest('hex');
 if(hashes.has(h))dups.push(hashes.get(h)+' = '+n);else hashes.set(h,n)}
ok('69张截图MD5全部唯一，无假变化或重复状态',dups.length===0,dups.join('\n'));
console.log('\n=== 19课视觉资产 PASS '+pass+' / FAIL '+fail+'；文件 '+all.size+' / 唯一 '+hashes.size+' ===');
process.exitCode=fail?1:0;
