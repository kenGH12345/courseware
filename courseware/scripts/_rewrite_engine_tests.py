# LAYOUT-SHIM: SD=scripts, ROOT=project root
import os as _os
SD=_os.path.dirname(_os.path.abspath(__file__))
ROOT=_os.path.dirname(SD)
# -*- coding: utf-8 -*-
"""引擎单测：三杯断言改为显式 cups:3 的教师版，新增单杯交付页断言。跑完即删。"""
import io

PATH = '_test_mechanics_engine.js'
with io.open(PATH, 'r', encoding='utf-8') as f:
    src = f.read()

S = src.index("/* 人教版八下 9.2 三杯同高开孔：用户指定的教材装置")
E = src.index("\nconsole.log('\\n结果：'", S)

NEW = r'''/* 人教版八下 9.2 单杯侧壁开孔：交付页只用 1 杯、只调液面高度。
 * 内核把杯数做成配置：默认 1，传 cups:3 可回到三杯教师版，公式只有一份。
 * 初中只要求定性看「水深 → 喷得远」；v=√(2gh) 与抛体射程是高中拓展，
 * 用来把画面落点算准，规则文字必须标〔拓展·理想化〕，不冒充实测。 */
const THREE = { cups: 3 };
ok('单杯 1：默认就是一只杯子，孔离桌面 6 cm 且始终不变（控制变量）',(()=>{
  const q=E.jetParams({}),V=E.JET_VIEW;
  return q.cupCount===1&&q.cups.length===1
    &&near(q.level,V.level,1e-9)&&near(q.fallT,Math.sqrt(2*V.holeH/V.g),1e-5)
    &&near(q.cups[0].H-q.cups[0].h,V.holeH,1e-6);
})(),JSON.stringify({n:E.jetParams({}).cupCount,level:E.JET_VIEW.level}));
ok('单杯 2：p=ρgh、v=√(2gh)、R=v·t 都从同一份孔上方水深算出',(()=>{
  const q=E.jetParams({}),V=E.JET_VIEW;
  return q.cups.every(c=>near(c.press,q.rho*V.g*c.h,1)
    &&near(c.v,Math.sqrt(2*V.g*c.h),1e-4)&&near(c.R,c.v*q.fallT,1e-4));
})(),JSON.stringify(E.jetParams({}).cups));
ok('单杯 3：只改液面高度，落点跟着变；孔高不改、落地时间不改',(()=>{
  const a=E.jetParams({H:0.18}),b=E.jetParams({H:0.28}),c=E.jetParams({H:0.38});
  return a.cups[0].R<b.cups[0].R&&b.cups[0].R<c.cups[0].R
    &&a.fallT===b.fallT&&b.fallT===c.fallT
    &&a.holeH===b.holeH&&b.holeH===c.holeH
    &&E.JET_VIEW.hMin>E.JET_VIEW.holeH;
})(),[0.18,0.28,0.38].map(H=>E.jetParams({H}).cups[0].R).join(','));
ok('单杯 4：逐帧起点在孔口，终帧 s=R、下落＝孔高，落点正好贴桌面',(()=>{
  const V=E.JET_VIEW,q=E.jetParams({});
  const f0=E.jetFrame({},0),f1=E.jetFrame({},V.duration);
  return f0.jets[0].s===0&&f0.jets[0].drop===0&&f1.done
    &&near(f1.jets[0].s,q.cups[0].R,1e-4)
    &&near(f1.jets[0].drop,V.holeH,1e-4)&&f1.jets[0].landed;
})(),JSON.stringify(E.jetFrame({},E.JET_VIEW.duration).jets));
ok('单杯 5：solve(fluidFlow) 走单杯、条件量齐，且不印落点与规律答案',(()=>{
  const s=E.solve('fluidFlow',{H:0.32});
  const ans=['越高越远','越大越远','落点 2','落点 3','成正比','流速越大压强越小'];
  return s.ok&&s.values.cups.length===1&&s.values.cupCount===1
    &&near(s.values.level,0.32,1e-9)
    &&ans.every(w=>!s.text.includes(w)&&!s.verdict.includes(w))
    &&s.verdict.includes('自己写');
})(),E.solve('fluidFlow',{H:0.32}).text.slice(0,180));
ok('单杯 6：结论闸门认交付页的 fluidFlow 键，3 组不同高度／落点＋自己写的解释',(()=>{
  const r=[{kind:'fluidFlow',h:.12,R:.17},{kind:'fluidFlow',h:.22,R:.23},
    {kind:'fluidFlow',h:.32,R:.28}];
  return !!E.jetConclusionReady(r,'改液面高度后水深变了，落点也跟着变').ready
    &&!E.jetConclusionReady(r,'').ready
    &&!E.jetConclusionReady(r.slice(0,2),'水深和落点都变了').ready
    &&!E.jetConclusionReady([r[0],r[0],r[1]],'水深和落点都变了').dataReady;
})());
ok('单杯 7：JET_RULE 写清一只杯子／孔高不变／9.2 章节归属，不给规律答案',(()=>{
  const t=E.JET_RULE;
  return t.includes('人教版八下 9.2')&&t.includes('一只装水的杯子')
    &&t.includes('控制变量')&&t.includes('〔拓展·理想化〕')
    &&!t.includes('越高越远')&&!t.includes('流速越大压强越小')
    &&!t.includes('水喷得远');
})(),E.JET_RULE.slice(-120));
ok('单杯 8：射程与液体密度无关，单杯页不该有「换液体」控件',(()=>{
  const V=E.JET_VIEW,q=E.jetParams({H:0.38});
  return near(q.cups[0].v,Math.sqrt(2*V.g*q.cups[0].h),1e-4)
    &&q.rho===1000&&q.fluidName==='水'
    &&!('fluid' in V)&&!('rho' in V);
})());
/* 三杯教师版：同一个 JET 规则，只是 p.cups=3。交付界面不引用这个键，
 * 保留在内核供教师版／拓展主题复用，公式不另写一套。 */
ok('教师版 1：三杯同高孔，落地时间只由孔高决定',(()=>{
  const q=E.jetParams(Object.assign({},THREE,{h1:0.18,h2:0.28,h3:0.38})),V=E.JET_VIEW;
  return near(q.fallT,Math.sqrt(2*V.holeH/V.g),1e-5)
    &&q.cups.length===3&&q.cups.every(c=>near(c.H-c.h,V.holeH,1e-6));
})());
ok('教师版 2：液面越高落点越远；只改第 3 杯不影响另两杯',(()=>{
  const V=E.JET_VIEW,a=E.jetParams(THREE),
    lo=E.jetParams(Object.assign({},THREE,{h3:0.20})),
    hi=E.jetParams(Object.assign({},THREE,{h3:0.40}));
  return a.cups[0].R<a.cups[1].R&&a.cups[1].R<a.cups[2].R
    &&lo.cups[2].R<a.cups[2].R&&hi.cups[2].R>a.cups[2].R
    &&lo.cups[0].R===a.cups[0].R&&hi.cups[1].R===a.cups[1].R
    &&V.hMin>V.holeH;
})());
ok('教师版 3：逐帧终帧三股水都落在桌面',(()=>{
  const V=E.JET_VIEW,q=E.jetParams(THREE);
  const f0=E.jetFrame(THREE,0),f1=E.jetFrame(THREE,V.duration);
  return f0.jets.every(j=>j.s===0&&j.drop===0)&&f1.done
    &&f1.jets.every((j,i)=>near(j.s,q.cups[i].R,1e-4)
      &&near(j.drop,V.holeH,1e-4)&&j.landed);
})());
ok('教师版 4：solve(jetFlow) 不把三杯落点印成答案',(()=>{
  const s=E.solve('jetFlow',{h1:0.18,h2:0.28,h3:0.38,focus:3});
  return s.ok&&!!s.values.cups&&s.values.cups.length===3
    &&!s.text.includes('落点分别在')&&!/越高越远|大于/.test(s.text)
    &&s.verdict.includes('自己写');
})());
ok('教师版 5：FLOW_* 伯努利规则仍保留在内核，但交付页 solve(fluidFlow) 不再走它',(()=>{
  const a=E.flowParams({scene:'papers',v:4}),b=E.solve('fluidFlow',{H:0.28});
  return !!a.dp&&!('dp' in b.values)&&!('sceneName' in b.values)
    &&b.values.cupCount===1;
})(),JSON.stringify(Object.keys(E.solve('fluidFlow',{}).values).slice(0,12)));
'''

out = src[:S] + NEW + src[E:]
with io.open(PATH, 'w', encoding='utf-8') as f:
    f.write(out)
print('engine tests rewritten, new block chars:', len(NEW))
