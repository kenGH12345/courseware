/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 第一百二十八节：17.1 两条电学探究与 19.1 保险丝作用的纯函数验收。
 * 先测规则，不接 DOM；重点防止「没调回同一电压也记录」「没看熔断就记终态」。 */
const fs=require('fs'),vm=require('vm'),path=require('path');
const here=__PROJECT_DIR__;
const engine=fs.readFileSync(path.join(here,'circuit-engine.js'),'utf8');
const anchor='const CircuitEngine={f,clamp,num,pick,';
if(!engine.includes(anchor))throw new Error('找不到电路内核导出锚点');
/* 正式接线后直接验正式内核；只有尚未接线的草案才注入源块，避免重复声明。 */
const wired=engine.includes('const F128_TEXTBOOK=')&&engine.includes('...F128_API,');
const source=wired?engine:engine.replace(anchor,
  fs.readFileSync(path.join(here,'_128_engine_block.js'),'utf8')
  +'\nconst CircuitEngine={f,clamp,num,pick,...F128_API,');
const sandbox={window:{},console};vm.createContext(sandbox);
vm.runInContext(source,sandbox,{filename:wired?'circuit-engine.js':'circuit-engine+128.js'});
const E=sandbox.window.CircuitEngine;
let pass=0,fail=0;
const ok=(name,cond,extra='')=>{if(cond){pass++;console.log('PASS '+name)}else{fail++;console.log('FAIL '+name+(extra?' | '+extra:''))}};
const near=(a,b,e=1e-6)=>Math.abs(a-b)<=e;
const observed=r=>Object.assign({observed:true},r);

/* 1. 三课都从安全的断路状态开始，公共宿主需要的字段齐全。 */
const K=E.F128_KEYS;
ok('1.1 三课注册且首帧均断路、无自动动画、状态文字与记录闸门齐全',
  K.length===3&&K.every(k=>{const F=E.solve(k,{});return F.I===0&&F.motion===null&&F.rig.canRun===false
    &&typeof F.statusText==='string'&&F.statusText.length>10&&F.rig.recordOk===false&&!!F.stepName}));
ok('1.2 教材边界与示意量说明：同一电阻／同一控制电压／低压保险丝，不把 1 A 当教材阈值',
  /同一定值电阻/.test(E.F128_TEXTBOOK.currentVoltage)
  &&/恢复到原来的控制电压/.test(E.F128_TEXTBOOK.currentResistance)
  &&/12 V 低压模型/.test(E.F128_TEXTBOOK.fuseAction)
  &&/1 A 熔断模型/.test(E.F128_DEMO)&&/不是教材给的实测数据/.test(E.F128_DEMO)
  &&/市电不可自行拆接/.test(E.F128_DEMO));

/* 2. 电流与电压：保持 R=10 Ω，只改滑片；闭合前必须完成最大阻值检查。 */
const uv0=E.currentVoltageFrame({on:true,safe:false,slide:1});
const uv1=E.currentVoltageFrame({on:true,safe:true,slide:1});
const uv2=E.currentVoltageFrame({on:true,safe:true,slide:.5});
const uv3=E.currentVoltageFrame({on:true,safe:true,slide:0});
ok('2.1 未完成最大阻值检查，即使开关参数为闭合也不能记录',
  uv0.I>0&&uv0.rig.recordOk===false&&/最大阻值/.test(uv0.rig.recordMsg));
ok('2.2 三档滑片得到 2／3／6 V，定值电阻恒为 10 Ω，且每组 I=U/R',
  [uv1,uv2,uv3].every((F,i)=>F.rig.recordOk&&F.R===10&&near(F.U,[2,3,6][i],.002)
    &&near(F.I,F.U/F.R,.0006)&&F.closed),
  JSON.stringify([uv1,uv2,uv3].map(F=>({U:F.U,I:F.I,R:F.R,slide:F.slide}))));
ok('2.3 滑片接入电阻 20／10／0 Ω，电源与电表读数来自同一份电路帧',
  near(uv1.Rvar,20)&&near(uv2.Rvar,10)&&near(uv3.Rvar,0)
  &&[uv1,uv2,uv3].every(F=>F.E===6&&F.rig.I===F.I&&F.rig.U===F.U));
const uvRec=[uv1,uv2,uv3].map(F=>observed({kind:'currentVoltage',R:F.R,U:F.U,I:F.I}));
ok('2.4 结论要三组有效记录、同一电阻、三个不同电压；两组或偷换电阻都不能过关',
  E.currentVoltageConclusionReady(uvRec)
  &&!E.currentVoltageConclusionReady(uvRec.slice(0,2))
  &&!E.currentVoltageConclusionReady(uvRec.map((r,i)=>i===2?Object.assign({},r,{R:20}):r))
  &&!E.currentVoltageConclusionReady(uvRec.map(r=>Object.assign({},r,{observed:false}))));

/* 3. 电流与电阻：每种电阻都真的拖滑片回到 3 V，不能只凭终态补 tuned。 */
const targetSlide={5:.25,10:.5,15:.75,20:1};
const ur=[5,10,15,20].map(R=>E.currentResistanceFrame({R,on:true,safe:true,slide:targetSlide[R],tuned:true}));
ok('3.1 5／10／15／20 Ω 都能通过对应滑片位置回到同一 3 V，且 I=U/R',
  ur.every(F=>F.atTarget&&F.rig.recordOk&&near(F.U,3,.002)&&near(F.I,3/F.R,.0006)),
  JSON.stringify(ur.map(F=>({R:F.R,slide:F.slide,U:F.U,I:F.I}))));
const ur5untuned=E.currentResistanceFrame({R:5,on:true,safe:true,slide:.25,tuned:false});
const ur5wrong=E.currentResistanceFrame({R:5,on:true,safe:true,slide:1,tuned:true});
ok('3.2 数值刚好到 3 V 但没真的重新调滑片，仍不能记录',
  ur5untuned.atTarget&&ur5untuned.rig.recordOk===false&&/重新拖滑片/.test(ur5untuned.rig.recordMsg));
ok('3.3 虽然拖过滑片，但电压没回到 3 V，仍不能记录',
  ur5wrong.tuned&&!ur5wrong.atTarget&&ur5wrong.rig.recordOk===false);
const urRec=ur.map(F=>observed({kind:'currentResistance',R:F.R,U:F.U,I:F.I,targetU:F.targetU,tuned:F.tuned}));
ok('3.4 至少三种电阻、同一控制电压且每组有重新调节轨迹，才放行学生写结论',
  E.currentResistanceConclusionReady(urRec)
  &&!E.currentResistanceConclusionReady(urRec.slice(0,2))
  &&!E.currentResistanceConclusionReady(urRec.map((r,i)=>i===1?Object.assign({},r,{tuned:false}):r))
  &&!E.currentResistanceConclusionReady(urRec.map((r,i)=>i===2?Object.assign({},r,{U:2.8}):r)));
ok('3.5 换电阻前的安全状态与非法参数净化不会漏出 NaN 或未知档位',
  E.currentResistanceFrame({R:999,slide:-4}).R===5
  &&E.currentResistanceFrame({R:999,slide:-4}).slide===0
  &&Number.isFinite(E.currentResistanceFrame({slide:'bad'}).I));

/* 4. 保险丝：正常供电与真实观察到的熔断是两组不同证据。 */
const fn=E.fuseActionFrame({on:true,load:'normal'});
const fh=E.fuseActionFrame({on:true,load:'overload',heat:.5});
const fb0=E.fuseActionFrame({on:true,load:'overload',heat:1,observedBlown:false});
const fb1=E.fuseActionFrame({on:true,load:'overload',heat:1,observedBlown:true});
ok('4.1 正常负载：12 V／24 Ω 得 0.5 A，保险丝未断，可记正常组',
  fn.closed&&near(fn.I,.5)&&!fn.blown&&!fn.over&&fn.rig.recordOk);
ok('4.2 并入 6 Ω 后总阻 4.8 Ω、电流 2.5 A，发热中尚未熔断，不能拿它当正常组或熔断组',
  fh.over&&!fh.blown&&near(fn.loadR+0,24)&&near(fh.loadR,4.8)&&near(fh.I,2.5)
  &&fh.rig.recordOk===false);
ok('4.3 只给内核终态 heat=1：熔断且 I=0，但没实际观察到就不能记录',
  fb0.blown&&!fb0.closed&&fb0.I===0&&fb0.U===0&&fb0.rig.recordOk===false
  &&/实际观察/.test(fb0.rig.recordMsg));
ok('4.4 实际看到熔断后：熔断处断路、用电器电压与电流归零，才允许记熔断组',
  fb1.blown&&fb1.observedBlown&&fb1.rig.recordOk&&fb1.I===0&&fb1.U===0
  &&/电流为 0/.test(fb1.statusText));
const fuseRec=[observed({kind:'fuseAction',phase:'normal',I:fn.I,blown:false}),observed({kind:'fuseAction',phase:'blown',I:fb1.I,blown:true})];
ok('4.5 结论必须有正常组与熔断组；只有正常、只有熔断或未观察记录都不够',
  E.fuseActionConclusionReady(fuseRec)
  &&!E.fuseActionConclusionReady(fuseRec.slice(0,1))
  &&!E.fuseActionConclusionReady(fuseRec.slice(1))
  &&!E.fuseActionConclusionReady(fuseRec.map(r=>Object.assign({},r,{observed:false}))));
ok('4.6 电源开关断开时，不论正常还是故障负载都无电流；熔断状态不会被换负载自动清除',
  E.fuseActionFrame({on:false,load:'overload'}).I===0
  &&E.fuseActionFrame({on:false,load:'normal',blown:true,heat:1}).blown
  &&E.fuseActionFrame({on:false,load:'normal',blown:true,heat:1}).I===0);

console.log('结果：'+pass+' PASS / '+fail+' FAIL');
process.exitCode=fail?1:0;
