/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 第一百一十八节追问实证：金色可拖磁针（公共组件）的位置/方向是否按新画的闭合磁感线来。
 * 量三件事：当前输出（探针像素+角度）、期望输出（该处磁感线切线方向）、差距。 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');const path=require('path');
const f=n=>pathToFileURL(path.join(__PROJECT_DIR__,n)).href;
(async()=>{const b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:1440,height:1050}});
await ctx.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(f('物理-电与磁.html')+'?exp=solenoidField');await p.waitForTimeout(650);
const d=await p.evaluate(()=>{
  const q=s=>document.querySelector(s);
  const F=(typeof E!=='undefined')?E.emFrame('solenoidField',state.p,null):null,O=F.em118,A=F.em109;
  const hit=q('#board [data-em109-hit]'),needle=q('#board [data-em97-needle]');
  /* 118 闭合磁感线两段二次贝塞尔采样，求任一点最近切线的「数学角」 */
  const tangent=(px,py)=>{
    let best=null,bd=Infinity;
    (O.field||[]).forEach(L=>{
      const m=L.d.match(/-?\d+(?:\.\d+)?/g).map(Number);
      const segs=[[[m[0],m[1]],[m[2],m[3]],[m[4],m[5]]],[[m[4],m[5]],[m[6],m[7]],[m[8],m[9]]]];
      segs.forEach(seg=>{for(let i=0;i<=200;i++){
        const t=i/200,u=1-t,
          x=u*u*seg[0][0]+2*u*t*seg[1][0]+t*t*seg[2][0],
          y=u*u*seg[0][1]+2*u*t*seg[1][1]+t*t*seg[2][1],
          dx=2*u*(seg[1][0]-seg[0][0])+2*t*(seg[2][0]-seg[1][0]),
          dy=2*u*(seg[1][1]-seg[0][1])+2*t*(seg[2][1]-seg[1][1]),
          dd=(x-px)**2+(y-py)**2;
        if(dd<bd){bd=dd;best={ang:(Math.atan2(-dy,dx)*180/Math.PI+360)%360,dist:Math.sqrt(dd)}};
      }});
    });
    return best?{ang:Math.round(best.ang*10)/10,dist:Math.round(best.dist*10)/10}:null;
  };
  const G=O.layout;
  const W=(u,v)=>({x:G.cx+u*G.scale,y:G.cy-v*G.scale});
  return {
    current:{p:{x:state.p.x,y:state.p.y},
      probeAngle:A.probe.angle,deviceAngle:A.probe.deviceAngle,
      hit:{cx:+hit.getAttribute('cx'),cy:+hit.getAttribute('cy')},
      needleAngle:needle?.getAttribute('data-em97-needle-angle'),
      note:q('[data-em118-probe-note]')?.getAttribute('data-em118-probe-text'),
      toolAngle:q('#em109Angle')?.textContent},
    lines:(O.field||[]).map(L=>({layer:L.layer,side:L.side,arrow:L.arrow})),
    fixedNeedles:O.needles.map(n=>({key:n.key,x:n.x,y:n.y,angle:n.angle,tangent:tangent(n.x,n.y)})),
    /* 若按 118 世界坐标画探针，当前与四个预设各应落在哪条磁感线附近 */
    probePresets:[['default',state.p.x,state.p.y],['right',1.93,0],['left',-1.93,0],
      ['above',0,1.13],['inside',0,0]].map(([k,x,y])=>{
      const K=3.5/1.93,w=W(x*K,y*K);
      return {key:k,x109:x,y109:y,pix:w,tangent:tangent(w.x,w.y)};}),
    oldPixMapping:{x:322+(state.p.x)*72,y:296-(state.p.y)*72}
  };});
console.log(JSON.stringify(d,null,1));console.log('errs',JSON.stringify(errs));
await b.close()})();
