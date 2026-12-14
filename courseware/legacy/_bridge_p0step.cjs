/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* P0 判据侧等价迁移桥：旧画布工具条的三颗按钮已挂进做中学 ②／③ 步。
 * 学生要先点开对应步骤标签，才能点到那颗真按钮；判据照真人路径先点标签、再点真按钮，
 * 不改产品、不把隐藏按钮硬显示出来、不把断言放宽成「节点存在」。
 * 用法（目录隔离后）：tests/ 判据里 const uiClick=require('../legacy/_bridge_p0step.cjs');
 * await uiClick(page,'#recBtn')。旧注释写的 './_test_p0step_bridge.cjs' 是文件不存在时的死引用，已删。 */
const STEP={'#recBtn':2,'#recClear':2,'#reportBtn':3};
module.exports=async function uiClick(page,sel){
  const n=STEP[sel];
  if(n){
    const tab=page.locator('#stepTab'+n);
    if(await tab.count()){
      await tab.click();
      await page.waitForTimeout(40);
    }
  }
  await page.click(sel);
};
