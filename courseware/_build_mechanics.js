/* 物理课件打包：同一份分层源码 → 总复习版 + 10 个按课时分发的主题单文件
 *
 * 为什么这么拆：内容太多，老师上一节《浮力》不该发一个装着 27 个实验、
 * 全部器材、还背着 83KB 接触引擎的大文件。但**源码和物理内核仍只有一份**，
 * 这里只按主题生成不同的交付 HTML，绝不复制粘贴出 11 份源码。
 * 八上第三章「物态变化」与九全 13.1「内能」都是热学、不是力学：按「拆交付物和界面，不拆内核」
 * 各多一张主题卡和一份单文件，规则仍写在同一个 mechanics-engine.js。
 *
 * 主题开关 window.__MECH_TOPIC__ 在所有业务脚本之前注入；源码读它决定
 * 显示哪些实验、哪些器材、要不要真实接触引擎。没有接触引擎的主题文件
 * 连 Matter.js 和 mechanics-contact.js 都不内联，省 83KB。
 *
 * 改了 mechanics-*.js / inquiry-core.js / 分层源码 之后，跑一次 node _build_mechanics.js。
 * 原因：WorkBuddy 预览面板只加载 HTML 本体，不加载同目录外部 .js。
 */
const fs = require('fs');
const path = require('path');

const dir = __dirname;
const src = path.join(dir, '力学实验台-分层源码.html');
// 顺序有讲究：Matter.js → 公式层 → 元件表 → 接触层 → 做中学骨架。
// 接触层依赖全局 Matter，必须排在最前；其余各层互不依赖顺序。
const ALL_SCRIPTS = ['_matter.min.js', 'mechanics-engine.js', 'mechanics-elements.js',
  'mechanics-contact.js', 'inquiry-core.js'];
// 不需要真实接触的主题：公式层 + 元件表 + 做中学骨架就够，省掉 83KB 刚体引擎。
const LITE_SCRIPTS = ['mechanics-engine.js', 'mechanics-elements.js', 'inquiry-core.js'];

const OUTPUTS = [
  {topic:'all',      file:'力学实验台.html',        scripts:ALL_SCRIPTS,  desc:'总复习版（默认全部 74 个实验、全部 69 种器材）'},
  {topic:'force',    file:'力学-力与测量.html',     scripts:LITE_SCRIPTS, desc:'力与测量 · 6 个实验（7.1 小铁球受到磁体的作用／挤压玻璃瓶看细管液柱／重力与质量／探究重力与质量的关系／测力／密度）'},
  {topic:'motion',   file:'力学-运动与力.html',     scripts:ALL_SCRIPTS,  desc:'运动与力 · 5 个实验（速度/二力平衡/摩擦力/牛顿第二定律/牛顿第一定律与惯性，按 8.2→8.3 教材顺序，保留真实接触）'},
  {topic:'pressure', file:'力学-压强.html',         scripts:LITE_SCRIPTS, desc:'压强 · 15 个实验（9.1 压力作用效果＋9.2 液体压强 4 课＋9.3 大气压 5 课＋9.5 流体压强与流速 4 课）'},
  {topic:'buoyancy', file:'力学-浮力.html',         scripts:LITE_SCRIPTS, desc:'浮力 · 4 个实验'},
  {topic:'machine',  file:'力学-简单机械.html',     scripts:LITE_SCRIPTS, desc:'机械能 · 简单机械 · 8 个实验（动能/能量滑板/弹簧小球/杠杆/12.3 探究定滑轮和动滑轮的特点/12.4 使用动滑轮是否省功/滑轮组/斜面效率）'},
  {topic:'thermal',  file:'物理-物态变化.html',     scripts:LITE_SCRIPTS, desc:'八上第三章 物态变化 · 8 个实验（3.1 用温度计测量水的温度／固体熔化／水沸腾／蒸发快慢／片下水珠／纸锅烧水／酒精蒸发吸热／碘的升华和凝华）'},
  {topic:'innerEnergy', file:'物理-内能.html',      scripts:LITE_SCRIPTS, desc:'九全第十三章 内能 · 7 个实验（13.1 比热容 3 课＋13.2 分子动理论 2 课＋13.3 内能 2 课）'},
  {topic:'measurement', file:'物理-长度与时间.html', scripts:LITE_SCRIPTS, desc:'八上第一章 机械运动 · 2 个实验（用刻度尺测量长度／用秒表测量时间）'},
  {topic:'massDensity', file:'物理-质量与密度.html', scripts:LITE_SCRIPTS, desc:'八上第六章 质量与密度 · 3 个实验（用天平测量固体和液体的质量／探究同种物质的质量与体积的关系／测量液体和固体的密度）'},
  {topic:'heatEngine', file:'物理-热机.html', scripts:LITE_SCRIPTS, desc:'九全第十四章 内能的利用 · 2 个实验（14.2 加热橡胶塞封口的试管／汽油机和柴油机模型）'},
  {topic:'electricMagnetism', file:'物理-电与磁.html', scripts:LITE_SCRIPTS, desc:'九全第二十章 电与磁 · 11 个实验（研究磁场的方向／磁极间相互作用／奥斯特实验／观察通电螺线管的磁场／探究通电螺线管外部的磁场分布／探究电磁铁磁性强弱与什么因素有关／通电导线在磁场中受力／通电线圈在磁场中扭转／如何让通电线圈连续转动下去／探究什么情况下磁可以生电／研究手摇发电机）'},
  {topic:'infoTransmission', file:'物理-电磁波与通信.html', scripts:LITE_SCRIPTS, desc:'九全第二十一章 电磁波及其应用 · 4 个实验（时断时续的电流能够产生电磁波／电磁波可以在真空中传播吗／电磁波的发射与接收／光沿水流传播）'}
];

const raw = fs.readFileSync(src, 'utf8');
for (const out of OUTPUTS) {
  let html = raw;
  if (out.topic !== 'all') {
    html = html.replace('</head>',
      () => `<script>window.__MECH_TOPIC__=${JSON.stringify(out.topic)};</script>\n</head>`);
  }
  for (const js of ALL_SCRIPTS) {
    const tag = `<script src="${js}"></script>`;
    if (!html.includes(tag)) throw new Error(`分层源码里找不到脚本标签：${tag}`);
    const keep = out.scripts.includes(js);
    const body = keep ? fs.readFileSync(path.join(dir, js), 'utf8') : '';
    // 用函数形式替换，避免被内联脚本里的 $& / $' 当成替换符解释掉。
    html = html.replace(tag,
      () => keep ? `<script>\n${body}\n</script>` : `<!-- 本主题用不到真实接触层，已省略 ${js} -->`);
  }
  if (html.includes('<script src=')) throw new Error(`${out.file} 还有未内联的外部脚本`);
  fs.writeFileSync(path.join(dir, out.file), html, 'utf8');
  console.log(`已生成 ${out.file}（${Buffer.byteLength(html, 'utf8')} 字节），`
    + `内联 ${out.scripts.length} 个脚本 · ${out.desc}`);
}
