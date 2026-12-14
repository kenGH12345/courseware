# LAYOUT-SHIM: SD=scripts, ROOT=project root
import os as _os
SD=_os.path.dirname(_os.path.abspath(__file__))
ROOT=_os.path.dirname(SD)
# -*- coding: utf-8 -*-
"""给通用调度层加「阶段连播」能力：一份调度服务十一课，六课只补配置表。"""
import io, os
D =ROOT
P = os.path.join(D, '_94_host_block.js')
s = io.open(P, encoding='utf-8').read()

def once(old, new, label):
    global s
    assert s.count(old) == 1, (label, s.count(old))
    s = s.replace(old, new, 1)

if 'TB94.startChain' in s:
    print('host core already wired')
else:
    once("  active:false,deep:'',exp:'chargeInteraction',p:{},motion:null,raf:0,last:0,ctlSig:'',",
         "  active:false,deep:'',exp:'chargeInteraction',p:{},motion:null,chain:null,raf:0,last:0,ctlSig:'',",
         'state')
    once("TB94.frame=function(withMotion){\n  return (withMotion&&TB94.motion)?CE.f94motionFrame(TB94.exp,TB94.p,TB94.motion.u):CE.solve(TB94.exp,TB94.p);\n};",
         "TB94.frame=function(withMotion){\n"
         "  if(withMotion&&TB94.chain)return CE.f95chainFrame(TB94.exp,TB94.p,TB94.chain.u);\n"
         "  return (withMotion&&TB94.motion)?CE.f94motionFrame(TB94.exp,TB94.p,TB94.motion.u):CE.solve(TB94.exp,TB94.p);\n};",
         'frame')
    once("TB94.renderMotion=()=>{\n  const m=TB94.motionCfg(),on=m.enabled(),host=$('#tbMotion');\n  if(TB94.motion){",
         "TB94.renderMotion=S=>{\n"
         "  const m=TB94.motionCfg(),on=m.enabled(),host=$('#tbMotion');\n"
         "  const canChain=CE.F95_KEYS&&CE.F95_KEYS.indexOf(TB94.exp)>=0;\n"
         "  const chainBtn=canChain?`<button class=\"btn\" data-tb94-motion=\"${TB94.chain?'stopchain':'chain'}\" id=\"tbChainBtn\">`\n"
         "    +`${TB94.chain?'■ 停止连播':'▶ 连播全部阶段'}</button>`:'';\n"
         "  if(TB94.chain){\n"
         "    const dur=CE.f95ChainDuration(TB94.exp),p=Math.round(TB94.chain.u/dur*100);\n"
         "    host.innerHTML=chainBtn+`<span class=\"tb-motion-txt\" data-tb94-chain=\"1\">连播 ${p}% · 第 ${TB94.chain.index+1}/${TB94.chain.count} 阶段：${S.stepName}</span>`\n"
         "      +`<div class=\"tb-motion-bar\"><i style=\"width:${p}%\"></i></div>`;\n"
         "  }else if(TB94.motion){",
         'renderMotion head')
    once("    host.innerHTML=`<button class=\"btn pri\" data-tb94-motion=\"stop\">■ 停止</button>`\n"
         "      +`<span class=\"tb-motion-txt\">播放中 ${p}% · ${m.hint()}</span>`\n"
         "      +`<div class=\"tb-motion-bar\"><i style=\"width:${p}%\"></i></div>`;",
         "    host.innerHTML=chainBtn+`<button class=\"btn pri\" data-tb94-motion=\"stop\">■ 停止</button>`\n"
         "      +`<span class=\"tb-motion-txt\">播放中 ${p}% · ${m.hint()}</span>`\n"
         "      +`<div class=\"tb-motion-bar\"><i style=\"width:${p}%\"></i></div>`;",
         'renderMotion moving')
    once("    host.innerHTML=`<button class=\"btn pri\" data-tb94-motion=\"start\" id=\"tbMotionBtn\">▶ 运行实验</button>`\n"
         "      +`<span class=\"tb-motion-txt\">${m.hint()}</span>`;",
         "    host.innerHTML=chainBtn+`<button class=\"btn pri\" data-tb94-motion=\"start\" id=\"tbMotionBtn\">▶ 运行实验</button>`\n"
         "      +`<span class=\"tb-motion-txt\">${m.hint()}</span>`;",
         'renderMotion idle-on')
    once("    host.innerHTML=`<span class=\"tb-motion-txt\" data-tb94-idle=\"1\">${m.idleHint()}</span>`;",
         "    host.innerHTML=chainBtn+`<span class=\"tb-motion-txt\" data-tb94-idle=\"1\">${m.idleHint()}</span>`;",
         'renderMotion idle-off')
    once("TB94.renderFrame=()=>{\n  const F=TB94.frame(true),S=TB94.frame(false),c=TB94.cfg();",
         "TB94.renderFrame=()=>{\n"
         "  /* 连播：参数、步骤条、控件、状态栏与读数都按「当前阶段」的静止帧走，\n"
         "     画面另读这一阶段的过程帧；动画不冲掉课本读数。 */\n"
         "  if(TB94.chain)Object.assign(TB94.p,CE.f95ChainParams(TB94.exp,TB94.chain.u));\n"
         "  const F=TB94.frame(true),S=TB94.frame(false),c=TB94.cfg();",
         'renderFrame head')
    once("  TB94.renderReadout(S);   /* 读数区只读静止帧，动画不冲掉课本读数 */\n  TB94.renderMotion();",
         "  TB94.renderSteps();TB94.renderControls();\n"
         "  TB94.renderReadout(S);   /* 读数区只读静止帧，动画不冲掉课本读数 */\n  TB94.renderMotion(S);",
         'renderFrame tail')
    once("  TB94.exp=k;TB94.p=Object.assign({},EXPS94[k].defaults);TB94.motion=null;TB94.ctlSig='';",
         "  TB94.exp=k;TB94.p=Object.assign({},EXPS94[k].defaults);TB94.motion=null;TB94.chain=null;TB94.ctlSig='';",
         'setExp')
    once("TB94.tick=function(ts){\n  if(!TB94.motion)return;\n  if(!TB94.last)TB94.last=ts;\n"
         "  const dt=Math.min(0.08,(ts-TB94.last)/1000);TB94.last=ts;\n"
         "  TB94.motion.u+=dt;\n  const dur=TB94.motionCfg().duration();\n"
         "  if(TB94.motion.u>=dur){TB94.motion=null;TB94.last=0;TB94.raf=0;TB94.renderFrame();return}\n"
         "  TB94.renderFrame();\n  TB94.raf=requestAnimationFrame(TB94.tick);\n};",
         "TB94.tick=function(ts){\n"
         "  if(!TB94.motion&&!TB94.chain)return;\n"
         "  if(!TB94.last)TB94.last=ts;\n"
         "  const dt=Math.min(0.08,(ts-TB94.last)/1000);TB94.last=ts;\n"
         "  if(TB94.chain){\n"
         "    TB94.chain.u+=dt;\n"
         "    if(TB94.chain.u>=CE.f95ChainDuration(TB94.exp)){\n"
         "      TB94.chain=null;TB94.last=0;TB94.raf=0;\n"
         "      Object.assign(TB94.p,CE.f95ChainParams(TB94.exp,CE.f95ChainDuration(TB94.exp)));\n"
         "      TB94.renderFrame();return}\n"
         "  }else{\n"
         "    TB94.motion.u+=dt;\n"
         "    const dur=TB94.motionCfg().duration();\n"
         "    if(TB94.motion.u>=dur){TB94.motion=null;TB94.last=0;TB94.raf=0;TB94.renderFrame();return}\n"
         "  }\n"
         "  TB94.renderFrame();\n  TB94.raf=requestAnimationFrame(TB94.tick);\n};",
         'tick')
    once("TB94.stop=()=>{\n  TB94.motion=null;TB94.last=0;",
         "TB94.startChain=()=>{\n"
         "  if(TB94.motion||TB94.chain)return;\n"
         "  if(!CE.F95_KEYS||CE.F95_KEYS.indexOf(TB94.exp)<0)return;\n"
         "  TB94.chain={u:0};TB94.last=0;\n"
         "  Object.assign(TB94.p,CE.f95ChainParams(TB94.exp,0));\n"
         "  TB94.raf=requestAnimationFrame(TB94.tick);\n"
         "  TB94.renderFrame();\n};\n"
         "TB94.stop=()=>{\n  TB94.motion=null;TB94.chain=null;TB94.last=0;",
         'startChain')
    once("  if(t.dataset.tb94Motion==='start')TB94.start();else TB94.stop();",
         "  const a=t.dataset.tb94Motion;\n"
         "  if(a==='start')TB94.start();else if(a==='chain')TB94.startChain();else TB94.stop();",
         'event')
    io.open(P, 'w', encoding='utf-8', newline='').write(s)
    print('wired host core:', len(s), 'bytes')
