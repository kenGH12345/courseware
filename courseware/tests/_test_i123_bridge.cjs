/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 第一百二十三节判据侧等价迁移桥：以前判据借 #controls 的 select 改教材参数，
 * 现在这些参数由实验画面里的步骤条／开关直接操作，判据必须走同一条真人路径，
 * 不能改成「直接写 state.p」把生成侧回归判空。
 * 用法：const I123=require('./_test_i123_bridge.cjs');
 *       const sel=async(p,k,v)=>{if(await I123(p,k,v))return;await p.selectOption(...)}
 * 返回值 true 表示这个键已由画面内操作接管；false 表示仍是普通控件，判据照旧走 selectOption。 */
module.exports=async function I123(p,k,v){
  return p.evaluate(([k,v])=>{
    const I=window.__I123__,O=window.__I123OPS__,OPS=O&&O.config?O.config():null,
      op=OPS&&OPS.ops[state.exp]?OPS.ops[state.exp]:null;
    if(k==='step'&&I&&I.setStep){I.setStep(v);return true}
    /* 电路通断：只改一个值就点一次画面里那只开关；已经是目标值就不点。 */
    if(op&&op.key===k&&op.via!=='step'&&O){
      if(state.p[k]!==v)O.toggle();
      return true;
    }
    /* 21.1「导线另一端怎么接触电池」由画面教材步骤条承载：②③④ 就是三种接触。 */
    if(k==='contact'&&state.exp==='emWaveGeneration'&&I&&I.setStep){
      I.setStep({tap:'once',hold:'steady',rub:'rub'}[v]||'once');return true;
    }
    return false;
  },[k,v]);
};
