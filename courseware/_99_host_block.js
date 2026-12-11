/* ---- 第九十九节：八下第十章三课宿主配置化接线 ----
 * 一份 b99MakeExp() 装配器 + 3 行配置表；不改 motionCfg／paintStep／labTick 调度代码。
 * 做中学闭环仍走 InquiryCore：先猜 → 跑完一组再记 → 自己写结论。 */
const B99_KEYS=E.B99_KINDS.slice();
const B99_DEF={
  weighBuoyancy:{name:'测量铝块在水中所受浮力（称重法）',chapter:'10.1 浮力',rig:'b99WeighRig',guess:'g56',
    gear:['弹簧测力计','铝块','烧杯','水','细线'],
    defaults:{step:'air',liquid:'water',obj:'al'},
    controls:[{key:'step',label:'按图 10.1-3 做到哪一步',options:[['air','① 悬挂铝块读重力'],['sub','② 浸没水中读示数'],['deep','③ 改浸没深度再读'],['judge','④ 自己写结论']]},
      {key:'liquid',label:'杯中液体',options:[['water','水'],['salt','浓盐水'],['alcohol','酒精']]},
      {key:'obj',label:'悬挂的物块',options:[['al','铝块'],['fe','铁块'],['cu','铜块']]}],
    cols:['步骤','重力 G / N','测力计示数 F拉 / N','浮力 F浮 / N','浸没深度'],
    prompt:'甲、乙、丙三组都记下后自己写：测力计示数为什么变小？F浮 怎么由 G 和 F拉 算出来？只把浸没深度改了，示数变不变、说明什么？说清哪一步先做、顺序颠倒为什么会偏大。',
    hint:'称重法测浮力：甲空气中读 G、乙浸没读 F拉、丙只改深度再读，三组齐了才好写结论。'},
  buoyancyFactors:{name:'探究浮力大小跟哪些因素有关',chapter:'10.1 浮力',rig:'b99FactorsRig',guess:'g57',
    gear:['弹簧测力计','铝块','铁块','铜块','水','浓盐水','酒精','烧杯'],
    defaults:{step:'volume',vPart:'small',liquid:'water',obj:'al',depth:'shallow'},
    controls:[{key:'step',label:'教材做到哪一步（控制变量法）',options:[['volume','① 只改浸入体积'],['liquid','② 只改液体密度'],['object','③ 只换物体材料'],['depth','④ 只改浸没深度']]},
      {key:'vPart',label:'物体浸在液体中的体积',options:[['small','浸入 1/3'],['half','浸入 2/3'],['full','全部浸没']]},
      {key:'liquid',label:'液体种类',options:[['water','水'],['salt','浓盐水'],['alcohol','酒精']]},
      {key:'obj',label:'物体材料（密度不同）',options:[['al','铝块'],['fe','铁块'],['cu','铜块']]},
      {key:'depth',label:'浸没后的深度',options:[['shallow','较浅'],['deep','较深']]}],
    cols:['液体种类','浸入体积','物体','重力 G / N','测力计示数 F / N','浮力 F浮 / N','浸没深度'],
    prompt:'用控制变量法自己写：浮力跟浸在液体中的体积、液体密度各是什么关系？完全浸没后再改深度、换成等体积不同材料的物体，浮力变不变？说清每一组只改了哪一个条件，别只抄一组示数。',
    hint:'探究浮力大小与哪些因素有关：同一种液体里改浸入体积至少两次，全部浸没时换液体至少两种，再改一次材料或深度做对照。'},
  archimedes:{name:'探究浮力大小跟排开液体所受重力的关系',chapter:'10.2 阿基米德原理',rig:'b99ArchimedesRig',guess:'g58',
    gear:['弹簧测力计','物块','溢水杯','小桶','水','浓盐水','细线'],
    defaults:{step:'bucket',fill:'full',liquid:'water',obj:'al'},
    controls:[{key:'step',label:'按图 10.2-2 做到哪一步',options:[['bucket','① 测空桶重 G桶'],['object','② 测物重 G物'],['collect','③ 浸没并用小桶接水'],['weigh','④ 称桶和水 G总']]},
      {key:'fill',label:'溢水杯里的水面',options:[['full','水面与溢水口相平'],['low','没装满（误差对照）']]},
      {key:'liquid',label:'杯中液体',options:[['water','水'],['salt','浓盐水']]},
      {key:'obj',label:'悬挂的物块',options:[['al','铝块'],['fe','铁块']]}],
    cols:['次数','空桶重 G桶 / N','物重 G物 / N','浸水示数 F1 / N','桶和水总重 G总 / N','排开水重 G排 / N','浮力 F浮 / N','溢水杯'],
    prompt:'按教材四步、换物块或液体多测两次后自己写：F浮 = G物 − F1 与 G排 = G总 − G桶 两列有什么关系？先测空桶再测桶和水为什么能减小误差？溢水杯没装满时 G排 为什么偏小？别只抄一组数据。',
    hint:'阿基米德原理：甲测空桶、乙测物重、丙浸没接水、丁称桶和水四步走完才算一组；装满水的有效组至少两组，没装满的一组留作误差对照。'}
};
/* 装配器只做接线：把一行配置翻译成 EXPS 条目，调度代码一行不改。 */
function b99MakeExp(k,D){
  return {name:D.name,gear:D.gear,solveKind:k,defaults:Object.assign({},D.defaults),
    controls:D.controls,solve:p=>E.b99Solve(k,p),sample:(p,r)=>r.values,
    scene:()=>[{id:'b99rig',type:D.rig,x:0,y:0}],
    viewOf:(p,sol,m,frame)=>({b99rig:{frame:frame||(sol&&sol.frame)||E.b99Frame(k,p,null)}}),
    frameOf:(p,m)=>m?E.b99Frame(k,p,m.u):null,
    liveValues:(p,sol,m,f)=>f.readout,
    readoutValues:p=>E.b99Frame(k,p||Object.assign({},D.defaults),null).readout,
    motion:{duration:()=>E.b99MotionDuration(k),hint:()=>E.B99_RULE[k],
      enabled:p=>E.b99Frame(k,p||Object.assign({},D.defaults),null).rig.canRun},
    status:r=>r.text,aux:()=>''};
}
const EXPS99={};
B99_KEYS.forEach(k=>{EXPS99[k]=b99MakeExp(k,B99_DEF[k])});
Object.assign(EXPS,EXPS99);
/* 三课不新建主题：第十章浮力主题已有「物体的浮沉条件」，把前三节教材实验接在它前面。 */
(function(){
  const t=TOPICS.find(x=>x.key==='buoyancy');
  if(!t)return;
  t.exps=B99_KEYS.concat(t.exps.filter(k=>B99_KEYS.indexOf(k)<0));
  t.elements=B99_KEYS.map(k=>B99_DEF[k].rig).concat(t.elements||[]);
  t.tip='按人教版 2024 八下第十章教材顺序做：10.1 先用称重法测铝块所受浮力、再用控制变量法探究浮力与哪些因素有关；10.2 用溢水杯和小桶探究 F浮 与 G排 的定量关系；最后看物体浮沉条件。每课都先猜、记够数据、自己写结论。';
})();
/* 3 课各配一道「先猜」：选项里不写教材结论句，猜完不立刻判对错。 */
const B99_GUESS_TABLE={
  g56:{q:'铝块浸没在水中后，弹簧测力计的示数会…',options:['变大','变小','不变'],answer:1},
  g57:{q:'物体完全浸没后，再往下放到更深的地方，浮力会…',options:['变大','变小','不变'],answer:2},
  g58:{q:'溢水杯里的水没装满就做实验，测出的 G排 会…',options:['偏大','偏小','不变'],answer:1}
};
const B99_PROMPTS={},B99_HINTS={};
B99_KEYS.forEach(k=>{B99_PROMPTS[k]=B99_DEF[k].prompt;B99_HINTS[k]=B99_DEF[k].hint});
Object.assign(GUESS_OF_EXP,Object.fromEntries(B99_KEYS.map(k=>[k,B99_DEF[k].guess])));
Object.assign(PRESET_TOPIC,Object.fromEntries(B99_KEYS.map(k=>[k,'buoyancy'])));
