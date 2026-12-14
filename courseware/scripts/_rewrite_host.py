# LAYOUT-SHIM: SD=scripts, ROOT=project root
import os as _os
SD=_os.path.dirname(_os.path.abspath(__file__))
ROOT=_os.path.dirname(SD)
# -*- coding: utf-8 -*-
"""把《流体压强与流速的关系》整页换成「一只杯子 + 调液面高度」，撤掉重复的 jetFlow 页。
所有替换都断言 old 在源码里恰好出现一次，跑完即删。"""
import io

PATH = '力学实验台-分层源码.html'
with io.open(PATH, 'r', encoding='utf-8') as f:
    src = f.read()

# ---------- 1. EXPS：整块替换（旧 9.4 四装置 + 旧 9.2 三杯页 → 单杯一页） ----------
S = src.index('  /* ---- 人教版八下 9.4：流体压强与流速')
E = src.index('  /* ---- 人教版八上 3.2：探究固体熔化', S)
NEW_EXPS = r'''  /* ---- 流体压强与流速（按指定装置改为：单杯开孔，八下 9.2 液体压强） ----
   * 用户点名的就是这一页。上一轮误判成「另开一页 9.2、9.4 四装置不动」，
   * 结果这一页没换；本轮把四装置整页替成教材 9.2 演示实验 1 的装置：
   * 一只杯子、侧壁下方一个孔，孔离桌面高度始终不变，只调液面高度。
   * 章节归属如实写在规则文字、状态栏、画面上：这里是「孔处压强大 ⇒
   * 水喷得快／远」，与 9.4「流速大的地方压强小」因果相反，不让学生写混。
   * 读数／画面／记录表／图表／结论全读内核 jetFrame() 同一帧，宿主不另算。 */
  fluidFlow:{
    name:'流体压强与流速的关系',
    gear:['一只杯子（侧壁下方开一个孔）','清水','刻度尺','接水盘','塞子'],
    solveKind:'fluidFlow',
    defaults:{H:0.28,cups:1},
    controls:[
      {key:'H',label:'液面高度 H / m（从桌面量；孔的位置始终不动）',min:0.10,max:0.40,step:0.02}
    ],
    solve:p=>E.solve('fluidFlow',p),
    sample:(p,r)=>{
      const c=r.values.cups[0];
      return {kind:'fluidFlow',cup:1,H:c.H,h:c.h,press:c.press,v:c.v,R:c.R,
        holeH:r.values.holeH,seen:'水从孔里喷出，落在桌面刻度尺上'};
    },
    liveSample:(p,r,m,f)=>{
      const c=f.cups[0];
      return {kind:'fluidFlow',cup:1,H:c.H,h:c.h,press:c.press,v:c.v,R:c.R,
        holeH:f.holeH,seen:'水从孔里喷出，落在桌面刻度尺上'};
    },
    /* 放水不是「开始实验」：按钮／继续／重放／提示全部配置化。
     * 改液面高度＝换一组实验，塞子会重新塞上，落点必须重新量。 */
    motion:{duration:()=>E.JET_VIEW.duration,
      btn:'▶ 拔塞放水',resume:'▶ 继续放水',replay:'↻ 再放一次',
      hint:(p,m)=>{
        const F=E.jetFrame(Object.assign({},p,{cups:1}),
          m&&m.exp==='fluidFlow'?m.u:0);
        if(m&&m.running)
          return `正在放水 ${m.u.toFixed(1)} s：水流前端到 `
            +`${Math.round(F.jets[0].s*100)} cm；孔一直没动，只有液面高度是这一组改的。`;
        if(m&&m.done)
          return `水落到桌面：落点 ${Math.round(F.cups[0].R*100)} cm。`
            +`现在可以记这一组；把液面高度调成另一个数再放一次，就是另一组对照。`;
        if(m&&m.u>0)return '放水暂停在这一帧，点「继续放水」接着看；改液面高度＝换一组实验，孔会重新塞上。';
        return '点「拔塞放水」，塞子拔掉、水从孔里喷出落在桌面刻度尺上；'
          +'用尺量落点。每次只改液面高度，孔离桌面的高度始终不变。';
      }},
    frameOf:(p,m)=>E.jetFrame(Object.assign({},p,{cups:1}),m?m.u:0),
    scene:p=>[{id:'fr',type:'flowRig',x:30,y:70,H:p.H,cups:1}],
    viewOf:(p,sol,m,frame)=>({fr:{frame}}),
    /* 静止读数区只给这一组的条件量；落点要放完水自己量，不提前印。 */
    readoutValues:(p,r)=>({'孔上方水深 h/m':r.values.cups[0].h,
      '孔处压强 p/Pa':r.values.cups[0].press,
      '孔离桌面/m':r.values.holeH}),
    liveValues:(p,sol,m,f)=>({'水流前端到/cm':Math.round(f.jets[0].s*100)}),
    status:r=>`人教版八下 9.2：一只杯子，孔离桌面 ${Math.round(r.values.holeH*100)} cm 始终不变（控制变量），`
      +`这一组液面高度 ${Math.round(r.values.level*100)} cm；点「拔塞放水」再量水落在刻度尺哪里。`
      +`每次只改液面高度。本页是「孔处压强大 ⇒ 水喷得远」，与 9.4「流速大的地方压强小」因果相反，别写混；`
      +`规律自己写。〔拓展·理想化，不是实测〕`
  },
'''
src = src[:S] + NEW_EXPS + src[E:]

# ---------- 2. 逐处精确替换 ----------
REPS = []

REPS.append((
"""    /* 9.2 有两页：U 形管探头查「深度／密度／方向」，三杯同高孔查「水深→落点」。
     * 后者紧接前者（同一节的液体压强），排在 9.3 大气压之前。9.4 伯努利放最后，
     * 免得学生把「流速大压强小」和「水深大压强大」写混。 */
    exps:['pressure','liquidPressure','jetFlow','atmosPressure','waterTricks','fluidFlow'],
    elements:['pressureTable','weightBlock','sponge','manometer','beaker','cylinder',
      'block','weight','torricelliRig','waterRig','ruler','jetRig','flowRig'],contact:false,
    tip:'压强按教材摆小桌＋海绵＋砝码的甲乙丙三图；液体压强先查气密性再做换方向/深度/密度三组对照，再用三只同高开孔的杯子只改液面高度、量三股水的落点；托里拆利分清柱长和竖直高度差；连通器、覆杯、虹吸共用一个守恒装置；最后按 9.4 吹纸条／漏斗乒乓球／机翼／两船，气体做完换水复核。'},""",
"""    /* 9.2 两页：U 形管探头查「深度／密度／方向」，单杯开孔查「液面高度→落点」。
     * 《流体压强与流速的关系》按用户指定换成单杯开孔装置，仍放在本章最后；
     * 规则文字、状态栏、画面都写明它属 9.2 液体压强，与 9.4 伯努利因果相反。 */
    exps:['pressure','liquidPressure','atmosPressure','waterTricks','fluidFlow'],
    elements:['pressureTable','weightBlock','sponge','manometer','beaker','cylinder',
      'block','weight','torricelliRig','waterRig','ruler','flowRig'],contact:false,
    tip:'压强按教材摆小桌＋海绵＋砝码的甲乙丙三图；液体压强先查气密性再做换方向/深度/密度三组对照；托里拆利分清柱长和竖直高度差；连通器、覆杯、虹吸共用一个守恒装置；最后用一只侧壁开孔的杯子只改液面高度、拔塞放水量落点。'},"""))

REPS.append((
"  fluidFlow:'g21',melting:'g22',boiling:'g23',evaporation:'g24',jetFlow:'g25'};",
"  fluidFlow:'g21',melting:'g22',boiling:'g23',evaporation:'g24'};"))

REPS.append((
"  fluidFlow:'pressure',jetFlow:'pressure',melting:'thermal',boiling:'thermal',evaporation:'thermal'};",
"  fluidFlow:'pressure',melting:'thermal',boiling:'thermal',evaporation:'thermal'};"))

REPS.append((
"""  if(state.exp==='jetFlow'){
    /* 人教版八下 9.2：落点是水落地之后拿刻度尺量的量。没放完水就记录，
     * 等于把内核算好的 R 当实测数据抄进表，做中学的测量这一步被跳过。
     * 改液面高度会走 recalc()→resetLabMotion()，done 自动清掉，必须重新放水。 */
    if(!labMotion.done)
      return {ok:false,msg:'先点「开始放水」，等三股水都落到桌面、用刻度尺量到落点，再记这一组（人教版八下 9.2）。'};
    return {ok:true};
  }""",
"""  if(state.exp==='fluidFlow'){
    /* 人教版八下 9.2：落点是水落地之后拿刻度尺量的量。没放完水就记录，
     * 等于把内核算好的 R 当实测数据抄进表，做中学的测量这一步被跳过。
     * 改液面高度会走 recalc()→resetLabMotion()，done 自动清掉，必须重新放水。 */
    if(!labMotion.done)
      return {ok:false,msg:'先点「拔塞放水」，等水落到桌面、用刻度尺量到落点，再记这一组（人教版八下 9.2）。'};
    return {ok:true};
  }"""))

REPS.append((
"""   * 覆盖回「这一组的条件量」。三杯页静止时给孔处压强、放完水给水流前端／落点，
   * 两处都读同一帧的 F.jets，不各算一套。 */""",
"""   * 覆盖回「这一组的条件量」。单杯页静止时给孔上方水深／孔处压强，
   * 放完水给水流前端／落点，两处都读同一帧的 F.jets，不各算一套。 */"""))

REPS.append((
"""  const canResume=TIMED_MOTION_EXPS.includes(state.exp)
    && labMotion.exp===state.exp && labMotion.u>0 && !labMotion.done;""",
"""  const canResume=TIMED_MOTION_EXPS.includes(state.exp)
    && labMotion.exp===state.exp && labMotion.u>0 && !labMotion.done
    /* 配置化：声明了 motion.resume 的实验（单杯开孔写「继续放水」）就真的
     * 从离开那一帧续播，不把按钮文案做成假的。此前只有两页能续播。 */
    ||(!!cfg.resume&&labMotion.exp===state.exp&&labMotion.u>0&&!labMotion.done);"""))

REPS.append((
"""  /* 按钮文案由实验配置给，缺省仍是老的「开始实验」：三杯这页写「开始放水」，
   * 状态栏那句「点『开始放水』」才和按钮对得上，不改其它实验一个字。 */""",
"""  /* 按钮文案由实验配置给，缺省仍是老的「开始实验」：单杯这页写「拔塞放水」，
   * 状态栏那句「点『拔塞放水』」才和按钮对得上，不改其它实验一个字。 */"""))

REPS.append((
"""   * 那句通用文案上串场。三杯开孔就用这条配置。 */""",
"""   * 那句通用文案上串场。单杯开孔就用这条配置。 */"""))

REPS.append((
"""  const resumed=TIMED_MOTION_EXPS.includes(state.exp)
    && labMotion.exp===state.exp && labMotion.u>0 && !labMotion.done
    /* 惯性演示按「继续」也从离开那一帧接着播，不偷偷把载体送回起点。 */
    ||(state.exp==='inertia'&&state.p.mode==='demo'
      && labMotion.exp===state.exp && labMotion.u>0 && !labMotion.done);""",
"""  const resumed=TIMED_MOTION_EXPS.includes(state.exp)
    && labMotion.exp===state.exp && labMotion.u>0 && !labMotion.done
    /* 惯性演示按「继续」也从离开那一帧接着播，不偷偷把载体送回起点。 */
    ||(state.exp==='inertia'&&state.p.mode==='demo'
      && labMotion.exp===state.exp && labMotion.u>0 && !labMotion.done)
    /* 与按钮同一份配置：声明了 motion.resume 的实验也从当前帧续播。 */
    ||(!!cfg.resume&&labMotion.exp===state.exp&&labMotion.u>0&&!labMotion.done);"""))

REPS.append((
"""    fluidFlow:{x:'v',y:'dp',xLabel:'流速 v / (m/s)',yLabel:'压强差 Δp / Pa',
      xUnit:'m/s',yUnit:'Pa',title:'压强差 Δp — 流速 v '+tail},
    /* 三杯开孔只画学生记下的 (h, R) 点，不画 R=√(...) 的理论曲线。 */
    jetFlow:{x:'h',y:'R',xLabel:'孔上方水深 h / m',yLabel:'水流落点 R / m',
      xUnit:'m',yUnit:'m',title:'落点 R — 水深 h '+tail},""",
"""    /* 单杯开孔只画学生记下的 (h, R) 点，不画 R=√(...) 的理论曲线。 */
    fluidFlow:{x:'h',y:'R',xLabel:'孔上方水深 h / m',yLabel:'水流落点 R / m',
      xUnit:'m',yUnit:'m',title:'落点 R — 水深 h '+tail},"""))

REPS.append((
"""    // 9.2 三杯同高开孔：整套装置只登记一件，改 h1/h2/h3 三只杯的水面与落点都跟着变。
    jetFlow:[{type:'jetRig',x:30,y:70,h1:0.18,h2:0.28,h3:0.38}],""",
"""    // 9.2 单杯开孔：整套装置只登记一件，改 H 水面与落点都跟着变。
    fluidFlow:[{type:'flowRig',x:30,y:70,H:0.28,cups:1}],"""))

REPS.append((
"""  /* 人教版八下 9.4 / 八上第三章：先猜—看数据—自己写结论，猜完不立刻判对错。 */
  g21:{q:'往两张自由下垂的纸中间吹气，两张纸会…',options:['向中间靠拢','向外分开','一动不动'],answer:0},""",
"""  /* 人教版八下 9.2 / 八上第三章：先猜—看数据—自己写结论，猜完不立刻判对错。 */
  g21:{q:'一只杯子的孔高度不变，把杯里的水面调高，水会落得…',options:['更远','更近','一样远'],answer:0},"""))

REPS.append((
"""  g24:{q:'同样多的水摊得更开，同样时间后剩下的水会…',options:['更多','更少','一样多'],answer:1},
  /* 八下 9.2：先猜再放水，猜完不当场判对错，由自己记的三组落点说话。 */
  g25:{q:'三只杯子的孔开得一样高，只有液面高度不同，哪股水会落得最远？',
    options:['液面最高的那杯','液面最低的那杯','三杯一样远'],answer:0}
};""",
"""  g24:{q:'同样多的水摊得更开，同样时间后剩下的水会…',options:['更多','更少','一样多'],answer:1}
};"""))

REPS.append((
"""/* 八下 9.4 教材记录表：装置／流体／速度／压强差／净压力／位移／现象。
 * 表头只写「观察到什么」，不写「流速大压强小」这条规律。 */
EXP_KINDS.fluidFlow={name:'流体压强与流速的关系',
  cols:[{t:'装置',v:r=>({papers:'两纸吹气',funnel:'漏斗吹球',wing:'机翼',boats:'两船喷水'}[r.scene]||r.scene)},
    {t:'流体',v:r=>({air:'空气',water:'水'}[r.fluid]||r.fluid)},
    {t:'v/(m/s)',v:r=>r.v},{t:'Δp/Pa',v:r=>r.dp},{t:'F/N',v:r=>r.F},
    {t:'位移/px',v:r=>r.d},{t:'看到什么',v:r=>r.seen}],
  summary:r=>r.length>1?'已记录 '+r.length+' 组：三种以上速度、两种流体都做一遍再写结论。':''};
/* 八下 9.2 教材记录表：一组只记「这一组选的那一杯」，孔高一列留着提醒
 * 它是控制变量。6 列，300px 右栏能一眼看全，不会触发宽表横向滚动。
 * 表头只写量了什么，不写「液面越高落得越远」这条要学生自己归纳的规律。 */
EXP_KINDS.jetFlow={name:'三杯侧壁开孔（9.2 液体压强）',
  cols:[{t:'杯号',v:r=>r.cup},{t:'液面H/cm',v:r=>Math.round(r.H*100)},
    {t:'水深h/cm',v:r=>Math.round(r.h*100)},{t:'p/Pa',v:r=>r.press},
    {t:'落点R/cm',v:r=>Math.round(r.R*100)},{t:'孔高/cm',v:r=>Math.round(r.holeH*100)}],
  summary:r=>r.length>1?'已记录 '+r.length+' 组：每次只改一只杯子的液面高度，落点自己量、规律自己写。':''};""",
"""/* 八下 9.2 单杯开孔记录表：一组只记这一组的液面高度、孔上方水深、
 * 孔处压强、量到的落点与孔高（孔高一列提醒它是控制变量）。6 列，
 * 300px 右栏能一眼看全。表头只写量了什么，不写「液面越高落得越远」。 */
EXP_KINDS.fluidFlow={name:'流体压强与流速的关系',
  cols:[{t:'液面H/cm',v:r=>Math.round(r.H*100)},
    {t:'水深h/cm',v:r=>Math.round(r.h*100)},{t:'p/Pa',v:r=>r.press},
    {t:'落点R/cm',v:r=>Math.round(r.R*100)},{t:'孔高/cm',v:r=>Math.round(r.holeH*100)},
    {t:'看到什么',v:r=>r.seen}],
  summary:r=>r.length>1?'已记录 '+r.length+' 组：每次只改液面高度，落点自己量、规律自己写。':''};"""))

REPS.append((
"""    /* 四章新实验的提示只说「要覆盖哪些对照、要说清哪个量变了」，不给规律答案。 */
    fluidFlow:'三种以上不同速度、两种流体都记过之后自己写：同一装置改速度时压强差和器材位移怎么变？换成水以后又看到什么？说清每次只改了哪个量，别只抄一组数字。',
    /* 9.2 只说清「要覆盖 3 组、要说清改了哪个量、要解释控制变量」，不给规律。 */
    /* 教材用「同一高度的孔落地距离相等」说明同种液体同一深度侧壁压强相等，
     * 所以除了改高度做 3 组，还要让学生自己设计一个「三股水落在同一处」的
     * 反例来检验自己的解释。这里只给任务，不写「把液面调成一样就会一样」。 */
    jetFlow:'记够 3 组不同液面高度之后自己写：每次只改了哪一只杯子的哪个量、孔上方水深和落点分别怎么变？三只孔为什么必须开在同一高度，这一组里哪些量没变？最后自己设计一个能让三股水落在同一处的做法，先猜再做一次，用它检验你写的解释能不能站得住。别只抄一组数字，规律自己写。',""",
"""    /* 只说清「要覆盖 3 组、要说清改了哪个量、要解释控制变量」，不给规律答案。 */
    fluidFlow:'记够 3 组不同液面高度之后自己写：每次只改了哪个量、孔上方水深和落点分别怎么变？孔离桌面的高度为什么必须一直不变，这一组里哪些量没变？最后自己设计一个让两次水落在同一处的做法，先猜再做一次，用它检验你写的解释能不能站得住。别只抄一组数字，规律自己写。',"""))

REPS.append((
"""    fluidFlow:'流体压强：同一装置先记三种以上速度，再换水复核；每次只改一个量，规律自己写。',
    jetFlow:'三杯开孔：三只孔离桌面一样高（控制变量），每次只改「这一组记哪一杯」里那只杯子的液面高度；点「开始放水」、量完落点才让记，记 3 组不同高度，再自己想办法让三股水落在同一处验一验。',""",
"""    fluidFlow:'单杯开孔：孔离桌面高度始终不变（控制变量），每次只改液面高度；点「拔塞放水」、量完落点才让记，记 3 组不同高度，再自己想办法让两次水落在同一处验一验。',"""))

REPS.append((
"  if(kind==='fluidFlow')return !!E.flowConclusionReady(rows,'').dataReady;\n  if(kind==='jetFlow')return !!E.jetConclusionReady(rows,'').dataReady;",
"  if(kind==='fluidFlow')return !!E.jetConclusionReady(rows,'').dataReady;"))

REPS.append((
"  if(kind==='fluidFlow')return E.flowConclusionReady(rec,txt).ready;\n  if(kind==='jetFlow')return E.jetConclusionReady(rec,txt).ready;",
"  if(kind==='fluidFlow')return E.jetConclusionReady(rec,txt).ready;"))

for i, (old, new) in enumerate(REPS):
    cnt = src.count(old)
    if cnt != 1:
        print('FAIL rep #%d count=%d' % (i + 1, cnt))
        print('OLD>>>', old[:180].replace('\n', '\\n'))
        raise SystemExit(1)
    src = src.replace(old, new, 1)

with io.open(PATH, 'w', encoding='utf-8') as f:
    f.write(src)
print('host rewritten OK, reps =', len(REPS))
print('remaining jetFlow refs:', src.count('jetFlow'))
print('remaining jetRig refs:', src.count('jetRig'))
