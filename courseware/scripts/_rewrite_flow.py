# LAYOUT-SHIM: SD=scripts, ROOT=project root
import os as _os
SD=_os.path.dirname(_os.path.abspath(__file__))
ROOT=_os.path.dirname(SD)
# -*- coding: utf-8 -*-
"""一次性重构：把 flowRig 从「9.4 四装置」换成「9.2 单杯开孔」，撤掉重复的 jetRig。
跑完即删，不留临时脚本。"""
import io, sys

PATH = 'mechanics-elements.js'
with io.open(PATH, 'r', encoding='utf-8') as f:
    src = f.read()

START = src.index('/* =========================================================================\n * 32 / 33：')
END = src.index("registerElement('thermalRig',{", START)

NEW = r'''/* =========================================================================
 * 33：单杯侧壁开孔装置（人教版八下 9.2 液体压强）
 * -------------------------------------------------------------------------
 * 用户点名的《流体压强与流速的关系》这一页用的就是这件器材：一只杯子、
 * 侧壁下方一个孔，孔离桌面高度始终不变，只调杯里的液面高度。
 * 水体高度、孔口、塞子、水流抛物线、桌面刻度尺上的落点，全部只读内核
 * jetFrame() 这一帧；逐帧的 s/drop 在 F.jets[i]，静态 H/h/p/v/R 在
 * F.cups[i]，两处不能混用，否则会画出 NaN 坐标。
 * 杯数由 F.cupCount 决定（交付界面 1 杯），三杯教师版共用同一份画法循环，
 * 不再登记第二件器材、不另写一套公式。
 * 画面不印「液面越高喷得越远」这类结论，落点要学生放完水自己拿尺量。
 * 〔章节归属〕本装置属 9.2，与 9.4「流速大的地方压强小」因果相反。
 * ========================================================================= */
registerElement('flowRig',{
  name:'单杯侧壁开孔装置',solveKind:'fluidFlow',
  props:{
    H:{unit:'m',label:'液面高度（从桌面量）',min:0.10,max:0.40,step:0.02},
    cups:{unit:'—',label:'杯子数（教师版可改 3）',min:1,max:3,step:1}
  },
  def:{H:0.28,cups:1},
  desc:'一只杯子侧壁下方开一个孔，孔高不变、只调液面高度；拔塞放水，用刻度尺量落点',
  hit:{w:880,h:470,dx:-30,dy:-30},
  paint(c,view){
    const F=(view&&view.frame)||M.jetFrame(c,0);
    const N=(v,d)=>Number.isFinite(Number(v))?Number(v):d;
    const x=N(c.x,40),y=N(c.y,80),X=d=>x+d,Y=d=>y+d;
    const ppm=F.pxPerM,g=M.JET_VIEW.g,n=F.cupCount||1;
    const groundY=Y(340),holeY=Y(340-F.holeH*ppm);
    const cupTop=F.cupTop*ppm;
    /* 单杯把杯身画宽、刻度尺画长，学生看得清；物理量仍按同一个 ppm 换算，
     * 杯宽只是画法尺寸，不进任何公式，也不改落点。 */
    const cupW=n===1?150:F.cupW*ppm;
    const rulerLen=n===1?0.40:0.30;
    const col=['#0369a1','#0f766e','#7c3aed'];
    let s=`<g data-jet-rig="1" data-jet-cups="${n}" data-jet-u="${F.u}"`
      +` data-jet-done="${F.done?1:0}" data-jet-fall-t="${F.fallT}"`
      +` data-jet-hole-h="${F.holeH}" data-jet-hole-y="${round2(holeY)}">`;
    s+=`<text x="${X(10)}" y="${Y(14)}" font-size="15" font-weight="700" fill="#1e293b">`
      +`${n===1?'单杯侧壁开孔 · 拔塞放水':'三杯侧壁开孔 · 同时放水'}</text>`;
    s+=`<text x="${X(10)}" y="${Y(34)}" font-size="11" fill="#64748b">${F.observe}</text>`;
    s+=`<text x="${X(10)}" y="${Y(52)}" font-size="10" fill="#64748b">`
      +`孔离桌面都是 ${Math.round(F.holeH*100)} cm，始终不变（控制变量）；`
      +`桌面刻度尺每大格 10 cm；每次只改液面高度。</text>`;
    s+=`<path d="M${X(20)} ${groundY} H${X(870)}" stroke="#475569" stroke-width="3"/>`;
    s+=`<text x="${X(22)}" y="${Y(356)}" font-size="10" fill="#64748b">桌面</text>`;
    F.cups.forEach((cup,i)=>{
      /* 逐帧量只从 F.jets[i] 取；静态量（H/h/p/v/R）才在 cup 里。 */
      const j=F.jets[i]||cup;
      const left=X(n===1?150:50+i*210),right=left+cupW,top=Y(340-cupTop);
      const levelY=Y(340-cup.H*ppm);
      /* data-* 属性一律小写：SVG 里写 data-jet-R 会被压成 data-jet-r，
       * 判据按大写去读会得到 null（Number(null)=0 还会伪装成「射程为 0」）。 */
      s+=`<g data-jet-cup="${cup.i}" data-jet-h="${cup.h}" data-jet-r="${cup.R}"`
        +` data-jet-s="${round2(j.s||0)}" data-jet-drop="${round2(j.drop||0)}"`
        +` data-jet-level-h="${cup.H}" data-jet-hole-y="${round2(holeY)}">`;
      s+=`<path d="M${left} ${top} V${groundY} H${right} V${top}" fill="none"`
        +` stroke="#94a3b8" stroke-width="2.5"/>`;
      s+=`<path d="M${round2(left-3)} ${round2(top)} H${round2(right+3)}"`
        +` stroke="#94a3b8" stroke-width="3" stroke-linecap="round" fill="none"/>`;
      s+=`<rect x="${round2(left+2)}" y="${round2(levelY)}" width="${round2(cupW-4)}"`
        +` height="${round2(cup.H*ppm-2)}" fill="#93c5fd" opacity=".8"`
        +` data-jet-water="${cup.i}" data-jet-water-h="${round2(cup.H*ppm)}"/>`;
      s+=`<path d="M${left} ${round2(levelY)} H${right}" stroke="#0284c7" stroke-width="2"/> `;
      s+=`<circle cx="${round2(right)}" cy="${round2(holeY)}" r="3.2" fill="#fff"`
        +` stroke="${col[i]}" stroke-width="2" data-jet-hole="${cup.i}"/>`;
      /* 没放水时孔塞着塞子；点「拔塞放水」塞子才拔掉，才有水流。 */
      if(F.U<=0){
        s+=`<rect x="${round2(right-1)}" y="${round2(holeY-6)}" width="9" height="12" rx="2"`
          +` fill="#a16207" data-jet-plug="${cup.i}"/>`;
      }
      s+=`<text x="${round2(left)}" y="${Y(146)}" font-size="11" font-weight="700"`
        +` fill="${col[i]}">${n===1?'液面高度':`第 ${cup.i} 杯 · H=`}`
        +`${Math.round(cup.H*100)} cm</text>`;
      /* 刻度尺是量具，长度固定，不按 R 伸缩 —— 不提前泄露落点。
       * 尺要平放在桌面上、与落点同一条 y，学生才能把落点直接读到尺上。 */
      const rulerY=groundY,rulerEnd=right+rulerLen*ppm;
      s+=`<path d="M${round2(right)} ${rulerY} H${round2(rulerEnd)}" stroke="#cbd5e1"`
        +` stroke-width="1" data-jet-ruler="${cup.i}"/> `;
      const ticks=Math.round(rulerLen/0.10);
      for(let k=0;k<=ticks;k++){
        const tx=right+k*0.10*ppm;
        s+=`<path d="M${round2(tx)} ${round2(groundY-5)} V${round2(groundY+5)}"`
          +` stroke="#94a3b8" stroke-width="1"/> `;
        s+=`<text x="${round2(tx)}" y="${round2(groundY+18)}" font-size="9"`
          +` fill="#64748b" text-anchor="middle">${k*10}</text>`;
      }
      /* 水流：按真实飞行时间积分出的抛物线，tau 到 fallT 时前端正好落地。 */
      if(F.U>0){
        const pts=[];
        for(let k=0;k<=14;k++){
          const t=F.tau*k/14;
          pts.push(`${round2(right+cup.v*t*ppm)},${round2(holeY+0.5*g*t*t*ppm)}`);
        }
        s+=`<polyline points="${pts.join(' ')}" fill="none" stroke="${col[i]}"`
          +` stroke-width="2.5" data-jet-stream="${cup.i}"`
          +` data-jet-stream-s="${round2(j.s*ppm)}"/>`;
        s+=`<circle cx="${round2(right+j.s*ppm)}" cy="${round2(holeY+j.drop*ppm)}"`
          +` r="3.5" fill="${col[i]}" data-jet-front="${cup.i}"/>`;
      }
      if(F.done){
        const landX=right+cup.R*ppm;
        s+=`<circle cx="${round2(landX)}" cy="${groundY}" r="4" fill="${col[i]}"`
          +` data-jet-land="${cup.i}" data-jet-land-x="${round2(landX)}"`
          +` data-jet-land-r="${cup.R}" data-jet-land-y="${round2(groundY)}"/>`;
        s+=`<text x="${round2(landX)}" y="${Y(396)}" font-size="10" font-weight="700"`
          +` fill="${col[i]}" text-anchor="middle">R=${Math.round(cup.R*100)} cm</text>`;
      }
      s+=`</g>`;
    });
    /* 读数卡只列「这一组的条件」；落点是学生要用刻度尺量的那个量，
     * 没放完水就把 R 印出来，等于替学生把记录表填好、把规律递到眼前。 */
    const cardX=X(n===1?560:680),cardW=n===1?290:186;
    s+=`<g data-jet-card-done="${F.done?1:0}">`;
    s+=`<rect x="${cardX}" y="${Y(70)}" width="${cardW}" height="200" rx="8"`
      +` fill="#fff" stroke="#cbd5e1"/>`;
    s+=`<text x="${cardX+12}" y="${Y(92)}" font-size="11" font-weight="700"`
      +` fill="#334155">这一组量什么</text>`;
    if(n===1){
      const cup=F.cups[0];
      const rows=[['液面高度 H',`${Math.round(cup.H*100)} cm`],
        ['孔上方水深 h',`${Math.round(cup.h*100)} cm`],
        ['孔处压强 p',`${cup.press} Pa`],
        ['水流落点 R',F.done?`${Math.round(cup.R*100)} cm`:'放水后量']];
      rows.forEach(([k,val],i)=>{
        s+=`<text x="${cardX+12}" y="${Y(120+i*30)}" font-size="11" fill="#475569">${k}</text>`
          +`<text x="${cardX+cardW-12}" y="${Y(120+i*30)}" font-size="11" text-anchor="end"`
          +` fill="#0f172a" font-weight="700" data-jet-card-row="${i+1}">${val}</text>`;
      });
    }else{
      F.cups.forEach((cup,i)=>{
        s+=`<text x="${cardX+12}" y="${Y(118+i*40)}" font-size="11" fill="${col[i]}">`
          +`第 ${cup.i} 杯 · 水深 ${Math.round(cup.h*100)} cm</text>`;
        s+=`<text x="${cardX+12}" y="${Y(134+i*40)}" font-size="11" fill="#0f172a"`
          +` data-jet-card-row="${cup.i}">`
          +`p ${cup.press} Pa · ${F.done?`落点 ${Math.round(cup.R*100)} cm`:'落点：放水后量'}</text>`;
      });
    }
    s+=`<text x="${cardX+12}" y="${Y(242)}" font-size="10" fill="#64748b">〔理想化示意，不是实测〕</text>`;
    s+=`<text x="${X(10)}" y="${Y(424)}" font-size="10" fill="#64748b">`
      +`本页属 9.2 液体压强：孔处压强大，水喷得远；与 9.4「流速大的地方压强小」因果相反，别写混。</text>`;
    s+=`</g>`;
    s+=`</g>`;
    return s;
  },
  icon:'<rect x="-20" y="-18" width="40" height="36" rx="3" fill="#dbeafe" stroke="#60a5fa"/><path d="M20 0 q18 2 30 12" stroke="#0284c7" stroke-width="3" fill="none"/><circle cx="0" cy="8" r="2.5" fill="#0284c7"/>'
});
function round2(v){return Math.round(Number(v)*100)/100}

'''

out = src[:START] + NEW + src[END:]
with io.open(PATH, 'w', encoding='utf-8') as f:
    f.write(out)
print('replaced bytes:', len(src) - len(out), 'removed')
print('flowRig count:', out.count("registerElement('flowRig'"))
print('jetRig count:', out.count("registerElement('jetRig'"))
print('flowParams refs:', out.count('M.flowParams'))
