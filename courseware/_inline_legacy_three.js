/* 三份旧独立课件单文件化：原地同位内联运行时脚本。
 *
 * 为什么要做：预览面板只加载 HTML 本体，不加载同目录外部 .js；
 * 公共需求规范 REQ-TECH-03 要求正式交付是单文件，但声学／光学／电路三份
 * 旧独立课件一直留着 6 个 <script src>，属于明确的兼容债。
 *
 * 怎么改：不是删掉标签，而是把每个 <script src="x.js"></script> 换成
 *   <script data-inline="x.js">\n<源码>\n</script>
 * 位置不变 ⇒ 脚本执行顺序不变、全局导出名不变、宿主绑定不变。
 * data-inline 是幂等标记：源 JS 改了重跑本脚本就刷新内联正文，不重复嵌套。
 *
 * 同源要求：inquiry-core.js 在 13 份打包产物里也是同一份，改完请跑
 *   node _build_mechanics.js
 * 让打包产物与骨架同源；本脚本另做「内联骨架正文 == inquiry-core.js」校验。
 */
const fs=require('fs'),path=require('path');
const D=__dirname;
const rd=f=>fs.readFileSync(path.join(D,f),'utf8');
const wr=(f,s)=>fs.writeFileSync(path.join(D,f),s.replace(/\r\n/g,'\n'),'utf8');
const FILES={
  '声学实验台.html':['acoustics-engine.js','inquiry-core.js'],
  '光学实验台.html':['inquiry-core.js','optics-engine.js','optics-elements.js'],
  '串并联电路-实验台.html':['inquiry-core.js']
};
let changed=0,refreshed=0;
for(const [html,jsList] of Object.entries(FILES)){
  let s=rd(html);
  for(const js of jsList){
    const tag=`<script src="${js}"></script>`;
    const body=rd(js).replace(/\r\n/g,'\n').replace(/\n+$/,'');
    const inline=`<script data-inline="${js}">\n${body}\n</script>`;
    const re=new RegExp(`<script data-inline="${js.replace('.','\\.')}">[\\s\\S]*?</script>`);
    const m=s.match(re);
    if(m){
      if(m[0]!==inline){s=s.replace(re,()=>inline);wr(html,s);refreshed++;console.log('refresh',html,js)}
      else console.log('skip',html,js);
    }else{
      if(!s.includes(tag))throw new Error(`${html} 找不到 ${js} 的外链或内联块`);
      if(s.split(tag).length!==2)throw new Error(`${html} 里 ${tag} 不唯一`);
      s=s.replace(tag,()=>inline);wr(html,s);changed++;console.log('inline',html,js);
    }
  }
  const left=(s.match(/<script src=/g)||[]).length;
  if(left)throw new Error(`${html} 还剩 ${left} 个外部脚本`);
  /* 内联的公共骨架正文必须与源文件逐字相同，不许出现第二份走样的骨架。 */
  const core=re=>(s.match(/<script data-inline="inquiry-core\.js">\n([\s\S]*?)\n<\/script>/)||[])[1];
  const c=core();
  if(c===undefined)throw new Error(html+' 找不到内联骨架');
  if(c!==rd('inquiry-core.js').replace(/\r\n/g,'\n').replace(/\n+$/,''))
    throw new Error(html+' 内联骨架与 inquiry-core.js 不同源');
  console.log('OK',html,Buffer.byteLength(s,'utf8'),'字节 / 0 外链');
}
console.log(`=== 单文件化：新增内联 ${changed} 处、刷新 ${refreshed} 处 ===`);
