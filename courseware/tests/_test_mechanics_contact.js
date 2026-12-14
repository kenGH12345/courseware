/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 接触内核单测：纯 Node，不开浏览器，验证「真的碰上了」而不是坐标猜 */
const C=require('../mechanics-contact.js');
let pass=0,fail=0;
function ok(name,cond,extra){if(cond){pass++;console.log('PASS',name,extra||'')}else{fail++;console.log('FAIL',name,extra||'')}}

// 尺寸表和画法对齐
ok('木板尺寸 180×16',C.sizeOf({type:'board'}).w===180&&C.sizeOf({type:'board'}).h===16);
ok('木块尺寸 72×48',C.sizeOf({type:'block'}).w===72&&C.sizeOf({type:'block'}).h===48);
ok('钩码尺寸随质量变',C.sizeOf({type:'weight',mass:0.2}).h!==C.sizeOf({type:'weight',mass:1}).h);
ok('测量器材不进刚体世界',!C.SOLID.springScale&&!C.SOLID.balance&&!C.SOLID.beaker);
ok('摩擦系数与公式层一致',C.muOf('ice')===0.02&&C.muOf('wood')===0.30&&C.muOf('towel')===0.60);

// 悬空木块落到木板上：真的接触
const comps=[
  {id:'bd',type:'board',x:480,y:380,surface:'wood',angle:0},
  {id:'bk',type:'block',x:430,y:300,mass:0.5,surface:'wood'}
];
const w=C.create(comps);
const snap=C.settle(w,180);
const hit=C.onSurface(snap,'bk',['bd']);
ok('木块落到板上并产生真实接触对',!!hit,JSON.stringify(snap.pairs));
ok('接触点有切向/法向冲量',hit&&hit.normal>0,JSON.stringify(hit));
const by=snap.positions.bk.y,boardTop=380+16/2-16/2;
ok('木块停在板面上（底边≈板顶）',Math.abs((by+24)-380)<3,'木块中心 y='+by+' 底边='+(by+24));
ok('comps 没有被内核改写',comps[1].y===300);

// 拖起来：脱离接触
C.place(w,'bk',430,120);
const lifted=C.settle(w,3);
ok('拖起时接触消失',!C.onSurface(lifted,'bk',['bd']),JSON.stringify(lifted.pairs));
// 松手重新落下
const back=C.settle(w,180);
ok('松手后重新接触',!!C.onSurface(back,'bk',['bd']));

// 两个木块堆叠：接触对里出现木块压木块
const w2=C.create([
  {id:'bd',type:'board',x:480,y:400,surface:'wood',angle:0},
  {id:'b1',type:'block',x:480,y:330,mass:0.5},
  {id:'b2',type:'block',x:480,y:240,mass:0.5}
]);
const s2=C.settle(w2,240);
ok('两个木块真的堆起来（互相接触）',s2.pairs.some(p=>(p.a==='b1'&&p.b==='b2')||(p.a==='b2'&&p.b==='b1')),
   JSON.stringify(s2.pairs));
ok('下层木块压在板上',!!C.onSurface(s2,'b1',['bd']));

// 材质影响：冰面比毛巾面滑得远（同样拉力）
function slide(surface){
  const ww=C.create([
    {id:'bd',type:'board',x:480,y:380,surface,angle:0},
    {id:'bk',type:'block',x:430,y:330,mass:0.5,surface}
  ]);
  C.settle(ww,120);
  const x0=C.read(ww).positions.bk.x;
  for(let i=0;i<90;i++)C.step(ww,1/60,{bk:{x:0.0004,y:0}});
  return C.read(ww).positions.bk.x-x0;
}
const dIce=slide('ice'),dTowel=slide('towel');
ok('冰面比毛巾面滑得远',dIce>dTowel,'冰 '+dIce.toFixed(1)+'px / 毛巾 '+dTowel.toFixed(1)+'px');

// 斜面：木板带角度，小车会沿着滑
const w3=C.create([
  {id:'bd',type:'board',x:480,y:300,surface:'ice',angle:20},
  {id:'ct',type:'cart',x:430,y:250,mass:0.5}
]);
const s3=C.settle(w3,60);
ok('斜木板按角度建出来',Math.abs(s3.positions.bd.angle-20)<1,'角度='+s3.positions.bd.angle);
ok('小车落在斜板上',!!C.onSurface(s3,'ct',['bd']),JSON.stringify(s3.pairs));
// 斜板上的器材要先摆成跟板一样的角度，否则水平矩形只用一个角点顶着斜面、滑不动
const w3b=C.create([
  {id:'bd',type:'board',x:480,y:380,surface:'wood',angle:20},
  {id:'bk',type:'block',x:410,y:330,mass:0.5}
]);
const s3b=C.settle(w3b,60);
ok('斜板上的木块刚体贴合板面角度',Math.abs(s3b.positions.bk.angle-20)<1,'角度='+s3b.positions.bk.angle);
const w3c=C.create([
  {id:'bd',type:'board',x:480,y:380,surface:'wood',angle:0},
  {id:'bk',type:'block',x:410,y:330,mass:0.5}
]);
ok('水平板上的木块保持水平',Math.abs(C.settle(w3c,60).positions.bk.angle)<1);

// 反例：没有木板就不该有「压在板上」的判定
const w4=C.create([{id:'bk',type:'block',x:430,y:300,mass:0.5}]);
const s4=C.settle(w4,120);
ok('不接触时 onSurface 返回 null',C.onSurface(s4,'bk',['bd'])===null);
ok('空元件列表不报错',(function(){const w=C.create([]);return C.settle(w,10).pairs.length===0})());

console.log('\n'+pass+' PASS / '+fail+' FAIL');
process.exit(fail?1:0);
