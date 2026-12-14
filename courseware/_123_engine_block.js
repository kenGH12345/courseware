/* ---- 第一百二十三节：画面里能直接操作的实物，不再做第二套 UI（内核配置表·追加块）----
 * ken哥「能在实验中直接操作的 不要做成 ui 例如电路的开关闭环」：
 * 电路通断本来就在教材装置的供电回路上，画面里那只开关就是操作入口；下方控件区
 * 的「电路／电源／电路状态」下拉只是同一份 state.p 的第二个入口，删掉不丢教材状态。
 * 三类归位方式，一份配置表说清，不在宿主写实验名：
 *   drawn = 本课画面已画出开关符号／公共开关元件，把它变成可点命中（不新增器材）；
 *   slot  = 本课没画开关，通用壳在右下空白补一个公共开关元件（与 122 节同一份画法）；
 *   step  = 教材步骤条已经是操作入口（21.1 点②③④就是碰一下／按住／反复摩擦），
 *           只撤下拉，不再添开关，避免自创装置。
 * 〔教材规范性·人教版 2024 九全 20.2/20.3/20.4/20.6，强〕闭合开关／触接通电／
 *   同时通断电／断开开关再动都是课本演示的操作，不是新自变量。
 * 〔本项目实测·最强〕_diag_123_ops.cjs 清点 10 课控件与画面元件。 */
const EM123_OPS=Object.freeze({
  ops:Object.freeze({
    inductionCondition:Object.freeze({key:'switch',on:'closed',off:'open',via:'drawn',label:'电路开关'}),
    handGenerator:Object.freeze({key:'closed',on:'closed',off:'open',via:'drawn',label:'电路开关'}),
    oersted:Object.freeze({key:'power',on:'on',off:'off',via:'drawn',label:'触接开关'}),
    solenoidField:Object.freeze({key:'power',on:'on',off:'off',via:'drawn',label:'电路开关'}),
    solenoidDistribution:Object.freeze({key:'power',on:'on',off:'off',via:'drawn',label:'电路开关'}),
    electromagnet:Object.freeze({key:'power',on:'on',off:'off',via:'slot',label:'同时通断'}),
    wireForce:Object.freeze({key:'power',on:'on',off:'off',via:'slot',label:'电源开关'}),
    coilTwist:Object.freeze({key:'power',on:'on',off:'off',via:'slot',label:'电源开关'}),
    emWaveGeneration:Object.freeze({key:'contact',via:'step',label:'导线与电池的接触'})
  }),
  /* step 统一由画面内教材步骤条承载；其余键只在本课 ops 里声明了才从控件区撤掉，
   * 例如熔化／沸腾的 power 是酒精灯加热功率（W）连续量，不能一起撤。 */
  boardKeys:Object.freeze(['step','switch','closed','power','contact']),
  slot:Object.freeze({x:700,y:380,w:76,h:30}),
  evidence:'〔教材规范性·人教版 2024 九全第二十章，强〕〔教材配套教学设计·中偏强〕〔本项目工程判断·弱〕〔本项目实测·最强〕'
});
function em123Op(kind){return EM123_OPS.ops[kind]||null}
function em123Closed(kind,q){
  const o=em123Op(kind);
  return o&&o.via!=='step'&&q?q[o.key]===o.on:null;
}
function em123HideControl(exp,c){
  if(EM123_OPS.boardKeys.indexOf(c.key)<0)return false;
  if(c.key==='step')return true;
  const o=em123Op(exp);
  return !!o&&o.key===c.key;
}
Object.assign(MechanicsEngine,{EM123_OPS,em123Op,em123Closed,em123HideControl});
