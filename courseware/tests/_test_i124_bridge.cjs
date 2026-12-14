/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 第一百二十四节判据侧等价迁移桥：顶部四颗页签按钮统一去掉后，
 * 判据要切到讲解／闯关／自由搭建页时走课件自己的 switchView（同一个程序化入口），
 * 不再去点一个已经不存在的按钮。这样判据验的仍是「换页会不会摆回别的实验」，
 * 不是把生成侧回归判空。
 * 用法：const I124=require('./_test_i124_bridge.cjs'); await I124(p,'build'); */
module.exports=async function I124(p,v){
  await p.evaluate(v=>{
    if(typeof switchView!=='function')throw new Error('124 桥：课件没有 switchView');
    switchView(v);
  },v);
};
