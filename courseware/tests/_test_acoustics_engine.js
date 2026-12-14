/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
// 声学引擎纯函数单测：物理关系必须符合初中教材结论
const A = require('../acoustics-engine.js');
let pass = 0, fail = 0;
const ok = (n, c, x = '') => { console.log((c ? 'PASS ' : 'FAIL ') + n + (x ? ' | ' + x : '')); c ? pass++ : fail++; };

const f10 = A.rulerFrequency(10), f20 = A.rulerFrequency(20), f5 = A.rulerFrequency(5);
ok('钢尺伸出越长频率越低', f20 < f10, `10cm=${f10.toFixed(1)} 20cm=${f20.toFixed(1)}`);
ok('悬臂频率按 1/L² 变化', Math.abs(f10 / f20 - 4) < 1e-9);
ok('伸出减半频率变四倍', Math.abs(f5 / f10 - 4) < 1e-9);
ok('20Hz 以下判次声且听不到', A.pitchOf(15).level === '次声波' && !A.pitchOf(15).audible);
ok('20000Hz 以上判超声', A.pitchOf(25000).level === '超声波');
ok('人耳范围内可听', A.pitchOf(440).audible);
ok('振幅加倍声强变四倍', Math.abs(A.intensityOf(1) / A.intensityOf(0.5) - 4) < 1e-9);
ok('距离加倍声强变四分之一', Math.abs(A.distanceFactor(1) / A.distanceFactor(2) - 4) < 1e-9);
ok('真空透射为零', A.vacuumTransmission(0) === 0);
ok('气压满时透射为一', A.vacuumTransmission(1) === 1);
const e = A.echo(170, 'air');
ok('170m 空气回声约 1 秒', Math.abs(e.time - 1) < 0.001, 't=' + e.time.toFixed(3));
ok('间隔大于 0.1s 可分辨回声', e.audible);
ok('17m 回声混在一起（恰为 0.1s）', !A.echo(17, 'air').audible);
ok('真空无回声', A.echo(100, 'vacuum').time === null);
const src = { x: 100, y: 300, frequency: 440, amplitude: 1 };
const near = { x: 140, y: 300 }, far = { x: 500, y: 300 };
ok('近处比远处响', A.propagate(src, near, 'air', 1).intensity > A.propagate(src, far, 'air', 1).intensity);
ok('真空罩抽空后听不到', !A.propagate(src, near, 'vacuum', 0).audible);
ok('水中声速 1500 m/s', A.propagate(src, far, 'water', 1).speed === 1500);
ok('钢铁声速 5200 m/s', A.propagate(src, far, 'steel', 1).speed === 5200);
ok('四种波形形状不同', A.waveform('sine', 440, 0.001, 1) !== A.waveform('square', 440, 0.001, 1)
  && A.waveform('square', 440, 0.001, 1) !== A.waveform('saw', 440, 0.001, 1));

/* 《听觉范围》可视化一帧：节奏由频率驱动、边界判定与 pitchOf 同源 */
const hLo = A.hearingFrame(15), hMid = A.hearingFrame(440), hHi = A.hearingFrame(28184);
ok('听觉帧判定与 pitchOf 同源', hLo.audible === A.pitchOf(15).audible && hHi.audible === A.pitchOf(28184).audible);
ok('频率越高波形周期数越多且是整数', Number.isInteger(hLo.cycles) && Number.isInteger(hHi.cycles)
  && hLo.cycles < hMid.cycles && hMid.cycles < hHi.cycles);
ok('频率越高波纹扩散越快', hLo.ringDur > hMid.ringDur && hMid.ringDur > hHi.ringDur);
ok('频率越高锥盆振动越快', hLo.coneDur > hMid.coneDur && hMid.coneDur > hHi.coneDur);
ok('频率越高波形滚动越快', hLo.scrollDur > hMid.scrollDur && hMid.scrollDur > hHi.scrollDur);
ok('对数轴位置单调且两端夹紧', A.hearingAxisX(1) === A.HEARING_AXIS.x0
  && A.hearingAxisX(1e9) === A.HEARING_AXIS.x1
  && hLo.x < hMid.x && hMid.x < hHi.x);
ok('20/20000 边界与绿带同源', Math.abs(A.hearingAxisX(20) - hMid.loX) < 1e-9
  && Math.abs(A.hearingAxisX(20000) - hMid.hiX) < 1e-9);
ok('次声／超声仍是声波（不把听不到画成没声音）', hLo.waves === true && hHi.waves === true);
ok('扩散节奏公式与自由搭建一致', Math.abs(hMid.ringDur - Math.max(0.75, Math.min(2.1, 2.4 - Math.log10(440) * 0.42))) < 1e-9);

/* 《声的利用·发声扬声器旁的蜡烛》：一帧驱动画面、读数、记录表与判据 */
const R = A.SOUND_ENERGY_RULE;
const E0 = A.soundEnergyFrame({ volume: 0.3, distance: 1, playing: false });
const E1 = A.soundEnergyFrame({ volume: 0.3, distance: 1, playing: true });
const E2 = A.soundEnergyFrame({ volume: 0.9, distance: 1, playing: true });
const E3 = A.soundEnergyFrame({ volume: 0.9, distance: 2.5, playing: true });
ok('声源停时到达烛焰的能量为零、烛焰不晃也不画波纹',
  E0.I === 0 && E0.swing === 0 && E0.waves === 0 && !E0.audible && E0.period === 0);
ok('音量从 0.30 到 0.90（3 倍）声强按 A² 变 9 倍', Math.abs(E2.I / E1.I - 9) < 1e-6,
  E1.I + ' -> ' + E2.I);
ok('距离 1 → 2.5 m 声强按 1/r² 衰减', Math.abs(E2.I / E3.I - 6.25) < 1e-6,
  E2.I + ' -> ' + E3.I);
ok('烛焰摆幅随声能单调增大且未在中途撞上限',
  E0.swing < E1.swing && E1.swing < E2.swing && E2.swing < R.swingMax,
  [E0.swing, E1.swing, E2.swing, R.swingMax].join('/'));
ok('声能越大烛焰晃得越快、波纹越多', E1.period > E2.period && E1.waves < E2.waves,
  E1.period + ' vs ' + E2.period);
ok('拉远距离后摆幅变小，但声源仍在发声（不把变弱画成静止）',
  E3.swing < E2.swing && E3.swing > 0 && E3.waves >= 2 && E3.playing);
ok('四步条件链每一步只改一个条件', (() => {
  const c = [
    { volume: 0.3, distance: 1, playing: false },
    { volume: 0.3, distance: 1, playing: true },
    { volume: 0.9, distance: 1, playing: true },
    { volume: 0.9, distance: 2.5, playing: true }
  ];
  const diff = (a, b) => ['volume', 'distance', 'playing'].filter(k => a[k] !== b[k]);
  return diff(c[0], c[1]).join() === 'playing' && diff(c[1], c[2]).join() === 'volume'
    && diff(c[2], c[3]).join() === 'distance';
})());
ok('摆幅只作课堂示意、附诚实说明，不伪造熄灭阈值',
  /示意|测量值/.test(R.note) && !('extinguish' in E2) && !('extinguished' in E2));
ok('参数越界时钳位到教材装置的合理范围，不产生 NaN 或负摆幅',
  A.soundEnergyFrame({ volume: 5, distance: -3, playing: true }).swing <= R.swingMax
  && A.soundEnergyFrame({ volume: 0, distance: 999, playing: true }).swing === 0
  && Number.isFinite(A.soundEnergyFrame({ volume: 0.5, distance: 0.6 }).I));
ok('相对声强与既有内核两条定性关系同源',
  Math.abs(E2.I - A.intensityOf(0.9) * A.distanceFactor(1)) < 1e-6);

/* ===== 第七十三节：《探究乐器声音的波形图》一帧（人教版八上 2.2 演示） ===== */
const IR = A.INSTRUMENT_WAVE_RULE;
const W = i => A.instrumentWaveFrame({ instrument: i });
ok('乐器 1：内核只列教材点名的三件发声体，各带自己的谐波幅度表',
  Object.keys(IR.instruments).join() === 'fork,piano,flute'
  && IR.instruments.fork.name === '音叉' && IR.instruments.piano.name === '钢琴'
  && IR.instruments.flute.name === '长笛');
ok('乐器 2：同频同幅时三件乐器峰值与周期数相同（教材：振幅／疏密相同）',
  ['fork', 'piano', 'flute'].every(i => W(i).peak === 0.7 && W(i).cycles === 4 && W(i).frequency === 440));
ok('乐器 3：只有形状指标不同，且音叉 < 长笛 < 钢琴（谐波成分决定音色）',
  W('fork').timbreIndex < W('flute').timbreIndex && W('flute').timbreIndex < W('piano').timbreIndex
  && new Set(['fork', 'piano', 'flute'].map(i => W(i).samples.join())).size === 3);
ok('乐器 4：只改频率时周期数变多、滚动变快，形状指标与峰值都不变',
  (() => { const a = W('flute'), b = A.instrumentWaveFrame({ instrument: 'flute', frequency: 880 });
    return b.cycles === 9 && b.cycles > a.cycles && b.timbreIndex === a.timbreIndex
      && b.peak === a.peak && b.scroll < a.scroll; })());
ok('乐器 5：波形是整数个周期，样本首尾接得上，可无缝滚动',
  ['fork', 'piano', 'flute'].every(i => {
    const F = W(i); return Math.abs(F.samples[0] - F.samples[F.samples.length - 1]) < 1e-6
      && Math.abs(F.cycles / F.frequency - F.span) < 1e-6 && F.samples.length === IR.samples + 1;
  }));
ok('乐器 6：振幅线性进波形峰值，形状不随振幅变（教材控制变量：响度同）',
  (() => { const a = W('piano'), b = A.instrumentWaveFrame({ instrument: 'piano', amplitude: 0.35 });
    return Math.abs(b.peak - 0.35) < 1e-6 && b.timbreIndex === a.timbreIndex
      && Math.abs(Math.max(...b.samples.map(Math.abs)) - 0.35) < 1e-6; })());
ok('乐器 7：停止发声就是平线，形状指标与谐波表仍在（不把静止画成换了乐器）',
  (() => { const F = A.instrumentWaveFrame({ instrument: 'piano', playing: false });
    return !F.playing && F.samples.every(x => x === 0) && F.peak === 0
      && F.timbreIndex === W('piano').timbreIndex; })());
ok('乐器 8：非法乐器、超范围频率与负振幅都钳位，不产生 NaN',
  A.instrumentWaveFrame({ instrument: 'drum' }).instrument === 'fork'
  && A.instrumentWaveFrame({ frequency: 99999 }).frequency === 1760
  && A.instrumentWaveFrame({ frequency: -1 }).frequency === 110
  && A.instrumentWaveFrame({ amplitude: -3 }).samples.every(x => x === 0));
ok('乐器 9：四步条件链每步只改一个条件（前三步只换发声体，第 4 步只改频率）',
  (() => {
    const c = [{ instrument: 'fork', frequency: 440, amplitude: 0.7 },
      { instrument: 'piano', frequency: 440, amplitude: 0.7 },
      { instrument: 'flute', frequency: 440, amplitude: 0.7 },
      { instrument: 'flute', frequency: 880, amplitude: 0.7 }];
    const diff = (a, b) => ['instrument', 'frequency', 'amplitude'].filter(k => a[k] !== b[k]).join();
    return diff(c[0], c[1]) === 'instrument' && diff(c[1], c[2]) === 'instrument'
      && diff(c[2], c[3]) === 'frequency';
  })());
ok('乐器 10：诚实标注课堂示意波形与屏幕慢放，不伪装真实乐器采样',
  /不是真实乐器采样/.test(IR.note) && /慢放示意/.test(IR.note)
  && W('fork').regular === true && Number.isFinite(W('piano').scroll));

/* ===== 人教版 2024 八上 2.4《噪声的波形图》：音叉对照泡沫塑料刮玻璃 ===== */
const NR=A.NOISE_WAVE_RULE,NF=s=>A.noiseWaveFrame({source:s,playing:true});
ok('噪声 1：教材声源是音叉与泡沫塑料块刮玻璃，不拿信号源数学波形顶替',
  Object.keys(NR.sources).join()==='fork,scrape'&&/泡沫塑料/.test(NR.sources.scrape.name));
ok('噪声 2：两种声源同一时间窗、同一峰值与采样点数，只比较规则性',
  NF('fork').span===NF('scrape').span&&NF('fork').peak===NF('scrape').peak
  &&NF('fork').samples.length===NF('scrape').samples.length);
ok('噪声 3：音叉按整数周期重复，重复误差为零',
  NF('fork').regular&&NF('fork').repeatError<0.0001&&NF('fork').cycles===4);
ok('噪声 4：刮玻璃波形不规则且重复误差显著，与音叉不是同一条线',
  !NF('scrape').regular&&NF('scrape').repeatError>0.2&&NF('scrape').samples.join()!==NF('fork').samples.join());
ok('噪声 5：相同条件重画逐点可复现，不把随机刷新冒充新实测',
  NF('scrape').samples.join()===NF('scrape').samples.join());
ok('噪声 6：未发声／停止发声为平线，不先展示答案波形',
  ['fork','scrape'].every(s=>{const F=A.noiseWaveFrame({source:s,playing:false});
    return !F.playing&&F.peak===0&&F.samples.every(v=>v===0)}));
ok('噪声 7：非法声源回波音叉，波形样本全部有限且峰值受控',
  A.noiseWaveFrame({source:'random',playing:true}).source==='fork'
  &&NF('scrape').samples.every(Number.isFinite)
  &&Math.max(...NF('scrape').samples.map(Math.abs))<=0.70001);
ok('噪声 8：环境保护边界说清「有规则的声音也可能是噪声」',
  /环境保护/.test(NF('fork').environmentNote)&&/有规则/.test(NF('fork').environmentNote));
ok('噪声 9：时间窗、波形与滚动都标课堂示意，不冒充真实采样',
  /课堂示意/.test(NR.note)&&/不是真实声学采样/.test(NR.note)&&/慢放示意/.test(NR.note));

console.log('\n结果：' + pass + ' PASS / ' + fail + ' FAIL');
process.exit(fail ? 1 : 0);
