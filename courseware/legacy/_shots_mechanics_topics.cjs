/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 主题化拆分截图：两级标签 + 5 个按课时分发的主题单文件 */
const { chromium } = require('playwright');
const { pathToFileURL } = require('url');
const fs = require('fs');
const path = require('path');

const out = path.join(__PROJECT_DIR__, 'shots');
if (!fs.existsSync(out)) fs.mkdirSync(out, { recursive: true });
const url = f => pathToFileURL(path.join(__PROJECT_DIR__, f)).href;
const FILES = [
  ['力学-力与测量.html', 'force'],
  ['力学-运动与力.html', 'motion'],
  ['力学-压强.html', 'pressure'],
  ['力学-浮力.html', 'buoyancy'],
  ['力学-简单机械.html', 'machine']
];

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 1150 } });

  // 总复习版：第一行主题、第二行实验；再点「浮力」看整体收拢
  await p.goto(url('力学实验台.html')); await p.waitForTimeout(260);
  await p.click('[data-view="lab"]'); await p.waitForTimeout(180);
  await p.screenshot({ path: path.join(out, 'mechanics-topic-tabs.png') });
  await p.click('#expTabs .topic-tab[data-topic="buoyancy"]'); await p.waitForTimeout(220);
  await p.screenshot({ path: path.join(out, 'mechanics-topic-grouped.png') });

  for (const [file, name] of FILES) {
    await p.goto(url(file)); await p.waitForTimeout(260);
    await p.click('[data-view="lab"]'); await p.waitForTimeout(200);
    await p.screenshot({ path: path.join(out, 'mechanics-topic-' + name + '.png') });
    if (name === 'buoyancy') {
      await p.click('[data-view="build"]'); await p.waitForTimeout(200);
      await p.screenshot({ path: path.join(out, 'mechanics-topic-buoyancy-build.png') });
    }
  }
  await b.close();
  console.log('topic screenshots done');
})().catch(e => { console.error(e); process.exit(1); });
