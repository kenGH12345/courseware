/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 第一百二十四节等价迁移：页签按钮统一去掉，切页走同一个 switchView。
 * 「删掉一个滑轮也要按剩下的数量与属性自动绕线」专项。
 *
 * 用户原话：「删除滑轮不应该也按照当前的滑轮数量跟属性自动绕线吗」。
 * 改前实证（浏览器真点右侧「删除这个元件」）：3 对 n=6 时删 1 个定滑轮，
 * 绳子立刻消失、状态写「没摆正 · 3 处」，剩下的轮子还留在老坐标，
 * 钩码与吊线歪着；连删到只剩一个也不回来。对照：折叠面板里的
 * 「减一组滑轮」按钮本来就对（n=7→5，绕法/钩码质量/动滑轮自重全保住），
 * 但学生找不到，删单件这条路径完全没接重排。
 *
 * 改法：删单件滑轮后按 min(定数,动数) 成对重排并自动绕绳；
 * 只剩一种滑轮就切成教材的定滑轮／动滑轮装置，不凭空补另一种；
 * 配不成对的多余轮子留在画布上标「备用 · 未接入」，不擅自删学生摆的器材；
 * 物理属性一律不动。删光了才不画绳。
 *
 * 三格验证（关键格 ≥3 次观测）：
 *  ① 旧题——自动成套、常显加减组按钮、拖整架、非滑轮器材反例、旧专项不退化；
 *  ② 新题——删 1 件绳子仍在且 n 跟着变、连续删到单装置、备用轮接回时说清、
 *     三组不同属性删完 F 仍等于公式值且属性未被重置、清单可核对；
 *  ③ 反例与迁移——删铁架台不重绕、备用轮不算进 n、删光不画绳、
 *     六文件同源零外链、文字矩形不重叠、画布整块在首屏、无脚本错误。
 */
const { chromium } = require('playwright');
const I124=require('./_test_i124_bridge.cjs');
const fs = require('fs');
const path = require('path');
const url = f => 'file://' + path.join(__PROJECT_DIR__, f);
let pass = 0, fail = 0;
const ok = (name, cond, extra) => {
  if (cond) { pass++; console.log('PASS ' + name); }
  else { fail++; console.log('FAIL ' + name + ' | ' + String(extra || '').slice(0, 400)); }
};
const near = (a, b, eps = 0.02) => Math.abs(Number(a) - Number(b)) <= eps;

const snap = p => p.evaluate(() => {
  const q = s => document.querySelector(s), txt = s => (q(s)?.textContent || '').trim();
  const link = q('#buildBoard .link[data-link="pulleyRig"]');
  const b = q('#buildBoard')?.getBoundingClientRect();
  const idleTexts = [...document.querySelectorAll('[data-rig-idle]')].map(e => e.textContent.trim());
  return {
    comps: [...document.querySelectorAll('#buildBoard .comp')].map(g => g.dataset.type),
    rope: !!link, n: link ? Number(link.dataset.n) : null,
    F: (txt('#rigStatus').match(/拉力 ([\d.]+) N/) || [])[1] || null,
    status: txt('#rigStatus'), note: txt('#rigAutoNote'),
    idle: idleTexts.length, idleTexts,
    quick: [...document.querySelectorAll('.rig-quick .btn')].map(x => x.textContent.trim()),
    rigN: build.rigN,
    mass: build.comps.find(c => c.type === 'weight')?.mass ?? null,
    mw: build.comps.find(c => c.type === 'movingPulley')?.movingWeight ?? null,
    compCount: build.comps.length,
    boardTop: b ? Math.round(b.top + scrollY) : null,
    boardBottom: b ? Math.round(b.bottom + scrollY) : null,
    viewportH: innerHeight,
    toast: q('#toast')?.classList.contains('on')
  };
});
const drop = (p, type) => p.evaluate(type => {
  const cell = document.querySelector('#buildPalette .pcell[data-type="' + type + '"]');
  const r = document.querySelector('#buildBoard').getBoundingClientRect();
  const x = r.left + r.width * 0.5, y = r.top + r.height * 0.4;
  cell.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: x, clientY: y }));
  window.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, clientX: x, clientY: y }));
  window.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, clientX: x, clientY: y }));
}, type);
/* 走真人路径：选中第 index 件指定器材 → 点右侧「删除这个元件」 */
const del = (p, type, index = 0) => p.evaluate(([type, index]) => {
  const c = build.comps.filter(x => x.type === type)[index];
  if (!c) return 'NO_COMP';
  build.sel = c.id; renderBuildInspector();
  const b = document.querySelector('#delComp'); if (!b) return 'NO_BTN';
  b.click(); return 'OK';
}, [type, index]);
const setAttrs = (p, rigN, mass, mw) => p.evaluate(([rigN, mass, mw]) => {
  build.rigN = rigN;
  build.comps.filter(c => c.type === 'movingPulley').forEach(c => { c.movingWeight = mw; c.n = rigN; });
  const w = build.comps.find(c => c.type === 'weight'); if (w) w.mass = mass;
  recalcBuild();
}, [rigN, mass, mw]);
const open = async (b, file, width = 1440) => {
  const p = await b.newPage({ viewport: { width, height: 1000 } });
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto(url(file)); await p.waitForTimeout(280);
  await I124(p,'build'); await p.waitForTimeout(180);
  await p.click('#buildClear'); await p.waitForTimeout(140);
  return { p, errs };
};
const threePairs = async p => {
  for (const t of ['fixedPulley', 'movingPulley', 'fixedPulley']) { await drop(p, t); await p.waitForTimeout(150) }
};

(async () => {
  const b = await chromium.launch();

  /* ── 格① 旧题：自动成套与快捷按钮不退化 ─────────────────── */
  {
    const { p, errs } = await open(b, '力学实验台.html');
    await threePairs(p);
    const s = await snap(p);
    ok('1.1 旧题：拖 3 次仍自动成套 3 对 n=6，常显行有「减一组滑轮」',
      s.rope && s.n === 6 && near(s.F, 2.1667) && s.quick.includes('减一组滑轮')
      && s.boardBottom < s.viewportH,
      JSON.stringify({ n: s.n, F: s.F, quick: s.quick, bottom: s.boardBottom }));
    // 常显「减一组」真的减少一对，器材数回到 2 对的量
    await p.click('#rigQuickDel'); await p.waitForTimeout(180);
    const d = await snap(p);
    ok('1.2 常显「减一组滑轮」按教材减少 1 对：n=4、器材数减 2',
      d.rope && d.n === 4 && d.compCount === s.compCount - 2,
      JSON.stringify({ before: s.compCount, after: d.compCount, n: d.n }));
    await p.click('#rigQuickAdd'); await p.waitForTimeout(180);
    const a = await snap(p);
    ok('1.3 常显「加一组滑轮」再加回来：n=6', a.rope && a.n === 6, JSON.stringify({ n: a.n }));
    ok('1.4 格① 无脚本错误', errs.length === 0, JSON.stringify(errs));
    await p.close();
  }

  /* ── 格② 新题：删单件后按剩下数量与属性自动绕线 ─────────── */
  {
    const { p, errs } = await open(b, '力学实验台.html');
    await threePairs(p);
    const before = await snap(p);
    ok('2.0 删之前是 3 对 n=6', before.n === 6 && before.rope, JSON.stringify(before.n));

    const r1 = await del(p, 'fixedPulley', 0); await p.waitForTimeout(200);
    const s1 = await snap(p);
    ok('2.1 删 1 个定滑轮：绳子不消失，按 2 对绕成 n=4、F=3 N（旧版绳子直接收起）',
      r1 === 'OK' && s1.rope && s1.n === 4 && near(s1.F, 3),
      JSON.stringify({ r1, n: s1.n, F: s1.F, status: s1.status.slice(0, 100) }));
    ok('2.2 多出来的动滑轮留在画布上标「备用 · 未接入」，状态明确说没算进 n',
      s1.idle === 1 && s1.idleTexts.every(t => t.includes('备用'))
      && s1.status.includes('备用 · 未接入') && s1.status.includes('没算进 n'),
      JSON.stringify({ idle: s1.idle, status: s1.status.slice(-90) }));
    ok('2.3 清单写清「按剩下的器材重绕」＋属性没改，且留在页面上',
      s1.note.includes('按剩下的器材重绕') && s1.note.includes('绕法（奇动偶定）、钩码质量、动滑轮自重都没改')
      && s1.note.includes('没有替你删掉'), s1.note.slice(0, 200));

    // 备用轮被接回绳路：段数不变，但要说清为什么，并指路「减一组滑轮」
    await del(p, 'movingPulley', 0); await p.waitForTimeout(200);
    const s2 = await snap(p);
    const reused = await p.evaluate(() => {
      const t = document.querySelector('#toast')?.textContent || '';
      return { toast: t, note: document.querySelector('#rigAutoNote').textContent };
    });
    ok('2.4 备用轮顶上被删的那件：段数仍是 4，但提示写明「备用接回／想减一组点按钮」',
      s2.rope && s2.n === 4 && s2.idle === 0
      && (reused.toast + reused.note).includes('接回绳路')
      && (reused.toast + reused.note).includes('减一组滑轮'),
      JSON.stringify({ n: s2.n, idle: s2.idle, toast: reused.toast.slice(-90), note: reused.note.slice(-110) }));

    // 连续删到只剩一种滑轮 → 教材单装置，不凭空补另一种
    await del(p, 'fixedPulley', 0); await p.waitForTimeout(180);
    const s3 = await snap(p);
    ok('2.5 删到 1 定 2 动：按 1 对绕成 n=2，多出 1 个标备用',
      s3.rope && s3.n === 2 && s3.idle === 1, JSON.stringify({ n: s3.n, idle: s3.idle }));
    await del(p, 'movingPulley', 0); await p.waitForTimeout(180);
    const s4 = await snap(p);
    ok('2.6 再删 1 个动滑轮：仍是 1 对 n=2，不补定滑轮也不收备用',
      s4.rope && s4.n === 2 && s4.comps.filter(t => t === 'fixedPulley').length === 1,
      JSON.stringify({ n: s4.n, comps: s4.comps }));
    await del(p, 'movingPulley', 0); await p.waitForTimeout(180);
    const s5 = await snap(p);
    ok('2.7 只剩 1 个定滑轮：切成教材定滑轮装置 n=1、F=G=10 N，绳子照样画',
      s5.rope && s5.n === 1 && near(s5.F, 10)
      && s5.comps.filter(t => t === 'movingPulley').length === 0
      && s5.status.includes('只改变力的方向'),
      JSON.stringify({ n: s5.n, F: s5.F, comps: s5.comps, status: s5.status.slice(0, 90) }));
    await del(p, 'fixedPulley', 0); await p.waitForTimeout(180);
    const s6 = await snap(p);
    ok('2.8 删光滑轮：绳子不画、清单写明「已经没有滑轮」，不再判「没摆正」',
      !s6.rope && s6.note.includes('已经没有滑轮')
      && !s6.status.includes('没摆正'),
      JSON.stringify({ rope: s6.rope, note: s6.note.slice(0, 90), status: s6.status.slice(0, 90) }));
    ok('2.9 格② 无脚本错误', errs.length === 0, JSON.stringify(errs));
    await p.close();
  }

  /* ── 格②续：三组不同属性，删完读数仍等于教材公式且属性未被重置 ── */
  {
    const rows = [];
    for (const [rigN, mass, mw] of [[3, 2, 2], [2, 1.5, 0.5], [3, 0.5, 1]]) {
      const { p, errs } = await open(b, '力学实验台.html');
      await threePairs(p);
      await setAttrs(p, rigN, mass, mw); await p.waitForTimeout(180);
      const b0 = await snap(p);
      await del(p, 'fixedPulley', 0); await p.waitForTimeout(200);
      const a0 = await snap(p);
      // 删后剩 2 定 3 动（1 备用），参与 2 对：奇动 n=5、偶定 n=4；
      // G=10·mass，G动=参与的两个动滑轮自重之和（备用不进）。
      const n = rigN === 3 ? 5 : 4;
      const G = 10 * mass, Gd = 2 * mw, want = (G + Gd) / n;
      rows.push({ rigN, mass, mw, beforeN: b0.n, n: a0.n, F: Number(a0.F), want,
        same: a0.rigN === rigN && near(a0.mass, mass) && near(a0.mw, mw),
        rope: a0.rope, err: errs.length });
      await p.close();
    }
    ok('2.10 三组属性（奇动/偶定 × 三档质量 × 三档自重）删完：n 与 F 都按公式、属性一件没重置',
      rows.length === 3 && rows.every(r => r.rope && r.same && r.err === 0
        && (r.rigN === 3 ? r.n === 5 : r.n === 4) && near(r.F, r.want)),
      JSON.stringify(rows));
  }

  /* ── 格③ 反例、迁移、画面 ─────────────────────────────── */
  {
    const { p, errs } = await open(b, '力学实验台.html');
    await threePairs(p);
    await del(p, 'stand', 0); await p.waitForTimeout(180);
    const s = await snap(p);
    ok('3.1 反例：删铁架台是缺件，不重绕、绳子收起、清单写「缺件」',
      !s.rope && s.status.includes('还差 1 件') && s.note.includes('缺件'),
      JSON.stringify({ rope: s.rope, status: s.status.slice(0, 80), note: s.note.slice(0, 80) }));

    await p.click('#buildClear'); await p.waitForTimeout(140);
    await threePairs(p);
    await del(p, 'fixedPulley', 0); await p.waitForTimeout(200);
    const overlap = await p.evaluate(() => {
      // 只比「有字」的标签：测力计表盘 0.0/1.0/2.0… 本来就挨得很近，
      // 把它们算进来会报一堆历史重叠，反而盖住备用标注压到标签的真问题。
      const ts = [...document.querySelectorAll('#buildBoard text')]
        .filter(t => !/^\d+(\.\d+)?$/.test(t.textContent.trim()));
      const out = [];
      for (let i = 0; i < ts.length; i++) for (let j = i + 1; j < ts.length; j++) {
        const a = ts[i].getBoundingClientRect(), c = ts[j].getBoundingClientRect();
        if (Math.min(a.right, c.right) - Math.max(a.left, c.left) > 1
          && Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top) > 1)
          out.push(ts[i].textContent + ' ⟷ ' + ts[j].textContent);
      }
      return out;
    });
    ok('3.2 备用轮文字与装置标签、读数文字两两不相交',
      overlap.length === 0, JSON.stringify(overlap.slice(0, 8)));
    const fin = await snap(p);
    ok('3.3 新增「减一组」按钮后画布整块仍在首屏',
      fin.boardTop < 800 && fin.boardBottom < fin.viewportH,
      JSON.stringify({ top: fin.boardTop, bottom: fin.boardBottom, vh: fin.viewportH }));
    ok('3.4 格③ 无脚本错误', errs.length === 0, JSON.stringify(errs));
    await p.close();

    const files = ['力学实验台.html', '力学-力与测量.html', '力学-运动与力.html',
      '力学-压强.html', '力学-浮力.html', '力学-简单机械.html', '物理-物态变化.html'];
    const rows = files.map(f => {
      const h = fs.readFileSync(path.join(__PROJECT_DIR__, f), 'utf8');
      return { f, src: (h.match(/<script src=/g) || []).length,
        fn: h.includes('function reRigAfterDelete'), idle: h.includes('data-rig-idle'),
        btn: h.includes('id="rigQuickDel"'), filter: h.includes('const active=c=>c&&!c.rigIdle') };
    });
    ok('3.5 六个单文件都内联了删除重绕／备用标注／减一组按钮，且 0 个外部脚本',
      rows.length === 7 && rows.every(r => r.src === 0 && r.fn && r.idle && r.btn && r.filter),
      JSON.stringify(rows));
    // 主题单文件里也真能删一次，不只查字符串
    const q = await open(b, '力学-简单机械.html');
    await threePairs(q.p);
    await del(q.p, 'fixedPulley', 0); await q.p.waitForTimeout(200);
    const t = await snap(q.p);
    ok('3.6 主题单文件《简单机械》里删 1 个滑轮也自动重绕成 n=4、备用可核对',
      t.rope && t.n === 4 && t.idle === 1 && q.errs.length === 0,
      JSON.stringify({ n: t.n, idle: t.idle, errs: q.errs }));
    await q.p.close();
  }

  /* ── 格④ 画面：1280 宽下常显快捷行不能把「减一组滑轮」挤到第二行 ──
   * 这是放大截图抓到的审核修正：提示文字太长时 flex-wrap 会把最后一个按钮
   * 折到第二行，学生以为按钮没了。只查字符串查不出来，必须量屏幕矩形。
   * 四种文字状态各测一次（初始／自动搭 3 次／删完重绕／关掉自动成套），
   * 再加一个主题单文件，凑够 ≥3 次独立观测。 */
  {
    const quickRow = p => p.evaluate(() => {
      const row = document.querySelector('.rig-quick');
      if (!row) return null;
      const rb = row.getBoundingClientRect();
      const rs = [...row.querySelectorAll('.btn')].map(b => {
        const r = b.getBoundingClientRect();
        return { name: b.textContent.trim(), top: Math.round(r.top), right: Math.round(r.right), h: Math.round(r.height) };
      });
      const tipEl = document.querySelector('#rigQuickTip');
      let tipLines = 0;
      if (tipEl && tipEl.firstChild) {
        const rg = document.createRange();
        rg.selectNodeContents(tipEl.firstChild);
        tipLines = [...rg.getClientRects()].filter(r => r.width > 0).length;
      }
      return { rowH: Math.round(rb.height), rowRight: Math.round(rb.right), rs,
        tip: (tipEl?.textContent || '').trim(), tipLines };
    });
    const oneLine = r => !!r && r.rs.length === 4
      && r.rs.map(x => x.name).includes('减一组滑轮')
      && Math.max(...r.rs.map(x => x.top)) - Math.min(...r.rs.map(x => x.top)) <= 2
      && r.rowH <= Math.max(...r.rs.map(x => x.h)) + 8
      && r.rs.every(x => x.right <= r.rowRight + 1);
    const rows = [];
    for (const file of ['力学实验台.html', '力学-简单机械.html']) {
      const { p, errs } = await open(b, file, 1280);
      rows.push({ file, state: '初始', r: await quickRow(p) });
      await threePairs(p); await p.waitForTimeout(180);
      rows.push({ file, state: '自动搭 3 次', r: await quickRow(p) });
      await del(p, 'fixedPulley', 0); await p.waitForTimeout(200);
      rows.push({ file, state: '删完重绕', r: await quickRow(p) });
      await p.click('#rigAutoMode'); await p.waitForTimeout(160);
      rows.push({ file, state: '自己搭模式', r: await quickRow(p) });
      rows.push({ file, state: '脚本错误', errs: errs.length });
      await p.close();
    }
    const bad = rows.filter(x => x.r && !oneLine(x.r));
    ok('4.1 1280 宽下四种提示状态 × 两个文件：四个快捷按钮同一行、「减一组滑轮」不折行',
      rows.filter(x => x.r).length === 8 && bad.length === 0
      && rows.filter(x => x.errs !== undefined).every(x => x.errs === 0),
      JSON.stringify(bad.map(x => ({ file: x.file, state: x.state, rowH: x.r.rowH,
        tops: x.r.rs.map(y => y.top), tip: x.r.tip.slice(0, 40) }))));
    // 放大截图抓到的第二个可读性问题：提示很长时按钮虽然没折行，提示自己
    // 折成两行，第二行只剩一个「关」字。缩短文案后用 Range 量真实行数钉住。
    const badTip = rows.filter(x => x.r && x.r.tipLines > 1);
    ok('4.2 四种提示状态 × 两个文件：快捷提示整句一行放得下，不甩孤字到第二行',
      badTip.length === 0,
      JSON.stringify(badTip.map(x => ({ file: x.file, state: x.state,
        lines: x.r.tipLines, tip: x.r.tip }))));
  }

  console.log('\n==== 删除滑轮后自动重绕：' + pass + ' PASS / ' + fail + ' FAIL ====');
  await b.close();
  process.exit(fail ? 1 : 0);
})();
