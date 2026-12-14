/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
// 光路引擎单元测试（纯 Node，无浏览器）
// 约定：元件 angle = 镜面/透镜面方向（0°水平、90°竖直）；激光 angle = 传播方向
const fs=require('fs');
const vm=require('vm');
const src=fs.readFileSync(__PROJECT_DIR__+'/optics-engine.js','utf8');
const sandbox={window:{}};vm.createContext(sandbox);vm.runInContext(src,sandbox);
const E=sandbox.window.OpticsEngine;

let pass=0,fail=0;
function ok(name,cond,extra=''){if(cond){pass++;console.log('PASS '+name)}else{fail++;console.log('FAIL '+name+(extra?' | '+extra:''))}}
function slopeOf(r){const dx=r.to.x-r.from.x;return Math.abs(dx)<1e-6?Infinity:(r.to.y-r.from.y)/dx}
function laser(x,y,a){return{id:'l',type:'laser',x,y,angle:a,spread:0}}

// 1. 平面镜反射：水平镜(0°)，光 45° 向右下入射 → 向右上反射(-45°)
{
  const comps=[laser(100,100,45),{id:'m',type:'mirror',x:400,y:300,angle:0,len:400}];
  const rays=E.trace(comps);
  const first=rays[0];
  ok('光线打到平面镜',first.hit==='m',JSON.stringify(first));
  const refl=rays.find(r=>r.kind==='secondary');
  ok('产生反射光线',!!refl,JSON.stringify(rays));
  if(refl)ok('反射角等于入射角',Math.abs(slopeOf(refl)+1)<0.05,'slope='+slopeOf(refl));
}

// 2. 光屏吸收：单条光线到屏后停止
{
  const comps=[laser(100,250,0),{id:'s',type:'screen',x:500,y:250,angle:90,len:200}];
  const rays=E.trace(comps);
  ok('光线到光屏停止',rays.length===1&&rays[0].hit==='s',JSON.stringify(rays));
}

// 3. 凸透镜会聚：主轴水平 → 镜面应竖直(90°)；平行光在轴上方，出射应向轴偏
{
  const comps=[laser(100,200,0),{id:'v',type:'lens',x:400,y:250,angle:90,len:300,f:100}];
  const rays=E.trace(comps);
  ok('光线打到透镜',rays[0].hit==='v',JSON.stringify(rays[0]));
  const after=rays.find(r=>r.kind==='secondary');
  ok('透镜改变光线方向',!!after,JSON.stringify(rays));
  if(after){
    // 光在 y=200，透镜中心 y=250 → 高度 h=-50；f=100 → 出射斜率 = 0 - (-50)/100 = +0.5
    ok('平行主轴光经凸透镜会聚',Math.abs(slopeOf(after)-0.5)<0.05,'slope='+slopeOf(after));
  }
}

// 4. 凹透镜发散
{
  const comps=[laser(100,200,0),{id:'v',type:'lensConcave',x:400,y:250,angle:90,len:300,f:100}];
  const rays=E.trace(comps);
  const after=rays.find(r=>r.kind==='secondary');
  ok('凹透镜产生发散光',!!after,JSON.stringify(rays));
  if(after)ok('发散方向向外',Math.abs(slopeOf(after)+0.5)<0.05,'slope='+slopeOf(after));
}

// 5. 玻璃板同时反射和透射
{
  const comps=[laser(100,200,0),{id:'g',type:'glass',x:400,y:250,angle:90,len:300}];
  const rays=E.trace(comps);
  ok('玻璃板产生反射+透射',rays.length>=3,'rays='+rays.length);
}

// 6. 两镜之间不无限递归
{
  const comps=[laser(100,250,0),{id:'m1',type:'mirror',x:400,y:250,angle:90,len:300},{id:'m2',type:'mirror',x:200,y:250,angle:90,len:300}];
  const rays=E.trace(comps);
  ok('两镜之间不无限递归',rays.length<200,'rays='+rays.length);
}

// 7. 无元件时直线射出
{
  const rays=E.trace([laser(100,250,0)]);
  ok('无元件直线传播',rays.length===1&&rays[0].hit===null&&rays[0].to.x>1000,JSON.stringify(rays[0]));
}

// 8. screenHits 统计光屏上的点
{
  const comps=[laser(100,250,0),{id:'s',type:'screen',x:500,y:250,angle:90,len:200}];
  const hits=E.screenHits(comps);
  ok('光屏命中统计',hits.length===1&&hits[0].screen==='s',JSON.stringify(hits));
}

// 9. 三束平行光经凸透镜后会聚到焦点：透镜面竖直，光屏放在右侧 f 处
{
  const comps=[
    {id:'l',type:'laser',x:120,y:300,angle:0,spread:40},
    {id:'v',type:'lens',x:460,y:300,angle:90,len:140,f:120},
    {id:'s',type:'screen',x:580,y:300,angle:90,len:160}
  ];
  const hits=E.screenHits(comps);
  const ys=hits.map(h=>h.point.y);
  ok('三束平行光都命中焦点处光屏',hits.length===3,JSON.stringify(hits));
  if(hits.length===3)ok('三束光汇聚到同一高度',Math.max(...ys)-Math.min(...ys)<0.5,JSON.stringify(ys));
}

// 10. 蜡烛经凸透镜成倒立缩小实像：u=240, f=80 → v=120, m=-0.5
{
  const comps=[
    {id:'c',type:'candle',x:120,y:260,angle:0},
    {id:'l',type:'lens',x:360,y:300,angle:90,len:140,f:80},
    {id:'s',type:'screen',x:480,y:300,angle:90,len:160}
  ];
  const info=E.imageInfo(comps);
  ok('算出凸透镜实像位置',!!info&&info.type==='real'&&Math.abs(info.point.x-480)<1&&Math.abs(info.point.y-320)<1,JSON.stringify(info));
  ok('实像是倒立缩小的',!!info&&info.m<0&&Math.abs(info.m+0.5)<0.05,JSON.stringify(info&&info.m));
  const hits=E.screenHits(comps);
  ok('蜡烛光经透镜命中光屏',hits.length>=3,'hits='+hits.length);
}

// 11. 蜡烛经玻璃板成正立虚像，像与物关于镜面对称
{
  const comps=[
    {id:'c',type:'candle',x:220,y:280,angle:0,fan:12},
    {id:'g',type:'glass',x:480,y:280,angle:90,len:140}
  ];
  const info=E.imageInfo(comps);
  ok('算出玻璃板后的虚像位置',!!info&&info.type==='virtual'&&Math.abs(info.point.x-740)<1&&Math.abs(info.point.y-280)<1,JSON.stringify(info));
  ok('虚像是正立等大的',!!info&&info.upright===true&&info.m===1,JSON.stringify(info&&info.m));
  ok('物和像到玻璃板一样远',!!info&&Math.abs((480-220)-(info.point.x-480))<1,JSON.stringify(info&&info.point));
}

// 12. 放大镜（u<f）：凸透镜成虚像，光线带 lens 来源标记供反向延长使用
{
  const comps=[
    {id:'c',type:'candle',x:380,y:280,angle:0,fan:18},
    {id:'l',type:'lens',x:460,y:300,angle:90,len:140,f:120}
  ];
  const info=E.imageInfo(comps);
  ok('放大镜算出左侧虚像',!!info&&info.type==='virtual'&&Math.abs(info.point.x-220)<1&&Math.abs(info.point.y-240)<1,JSON.stringify(info));
  ok('虚像是正立放大的',!!info&&info.upright===true&&info.m>2.9&&info.m<3.1,JSON.stringify(info&&info.m));
  const rays=E.trace(comps);
  ok('出射光线带 lens 来源标记',rays.filter(r=>r.via==='lens').length>=5,'lens rays='+rays.filter(r=>r.via==='lens').length);
  ok('反向延长线不会把入射光算进去',rays.filter(r=>r.via===null).every(r=>r.kind==='primary'));
}

// 13. 玻璃板反射光带 reflect 标记，透射光带 transmit 标记
{
  const comps=[
    {id:'c',type:'candle',x:220,y:280,angle:0,fan:12},
    {id:'g',type:'glass',x:480,y:280,angle:90,len:140}
  ];
  const rays=E.trace(comps);
  ok('玻璃板反射光带 reflect 标记',rays.some(r=>r.via==='reflect'),JSON.stringify(rays.slice(0,8)));
  ok('玻璃板透射光带 transmit 标记',rays.some(r=>r.via==='transmit'),JSON.stringify(rays.slice(0,8)));
}

console.log('\n结果：'+pass+' PASS / '+fail+' FAIL');
process.exit(fail?1:0);
