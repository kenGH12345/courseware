# LAYOUT-SHIM: SD=scripts, ROOT=project root
import os as _os
SD=_os.path.dirname(_os.path.abspath(__file__))
ROOT=_os.path.dirname(SD)
# -*- coding: utf-8 -*-
"""第一百零四节幂等接线：真空传播步骤条主控「是否用另一部手机呼叫」+ 同步打包。
写文件一律 newline=''，保持分层源码 LF。"""
import io, os, sys, subprocess
HERE =ROOT
def rd(n): return io.open(os.path.join(HERE,n),encoding='utf-8',newline='').read()
def wr(n,s): io.open(os.path.join(HERE,n),'w',encoding='utf-8',newline='').write(s)

HOST='_100_host_block.js'; SRC='力学实验台-分层源码.html'

# 1. 宿主配置：教材「抽空再呼叫」这一步必须真的呼叫
s=rd(HOST)
OLD1="  emWaveVacuum:{name:'电磁波可以在真空中传播吗',chapter:'21.1 电磁波的海洋',rig:'i100VacuumRig',guess:'g60',\n"
NEW1=("  emWaveVacuum:{name:'电磁波可以在真空中传播吗',chapter:'21.1 电磁波的海洋',rig:'i100VacuumRig',guess:'g60',\n"
      "    /* 第一百零四节：步骤条写「抽空再呼叫」，就别让控件默认停在「没拨打」，\n"
      "     * 否则四步都是静态死图、播放按钮也被 canRun 收起。 */\n"
      "    stepCall:{air:'on',pump:'on',vacuum:'on'},\n")
if NEW1 in s: print('skip stepCall config')
else:
    assert OLD1 in s,'找不到 emWaveVacuum 配置行'
    wr(HOST,s.replace(OLD1,NEW1,1));print('wire stepCall config')
s=rd(HOST)
OLD2="  return {name:D.name,gear:D.gear,stepContact:D.stepContact,solveKind:k,"
NEW2="  return {name:D.name,gear:D.gear,stepContact:D.stepContact,stepCall:D.stepCall,solveKind:k,"
if NEW2 in s: print('skip i100MakeExp stepCall')
else:
    assert OLD2 in s,'找不到 i100MakeExp 返回行'
    wr(HOST,s.replace(OLD2,NEW2,1));print('wire i100MakeExp stepCall')

# 1b. 教材 21.1 第一步就是「把手机放真空罩里，用另一部手机呼叫」，
# 初始态停在「不呼叫」会让真人一进实验台看到静态死图、播放按钮也被收起（ken哥 第二张截图）。
s=rd(HOST)
OLD1B="    defaults:{step:'air',place:'glass',call:'off'},"
NEW1B="    defaults:{step:'air',place:'glass',call:'on'},"
if NEW1B in s: print('skip vacuum default call')
else:
    assert OLD1B in s,'找不到 emWaveVacuum defaults 行'
    wr(HOST,s.replace(OLD1B,NEW1B,1));print('wire vacuum default call=on')

# 2. 宿主按配置联动，仍然不写实验名
s=rd(SRC)
OLD3="""    if(key==='step'&&cfg.stepContact&&cfg.stepContact[val]){
      state.p.contact=cfg.stepContact[val];
      const cSel=$('#controls select[data-key="contact"]');if(cSel)cSel.value=state.p.contact;
    }
    if(cfg.normalize)cfg.normalize(state.p);"""
NEW3="""    if(key==='step'&&cfg.stepContact&&cfg.stepContact[val]){
      state.p.contact=cfg.stepContact[val];
      const cSel=$('#controls select[data-key="contact"]');if(cSel)cSel.value=state.p.contact;
    }
    /* 第一百零四节：真空传播的步骤条同时主控「是否用另一部手机呼叫」，
     * 由实验配置的 stepCall 声明，宿主不写实验名。 */
    if(key==='step'&&cfg.stepCall&&cfg.stepCall[val]){
      state.p.call=cfg.stepCall[val];
      const cSel=$('#controls select[data-key="call"]');if(cSel)cSel.value=state.p.call;
    }
    if(cfg.normalize)cfg.normalize(state.p);"""
# 按语义标志判幂等，别拿整段精确匹配（后续接线脚本还会往同一回调里补东西）。
if 'cfg.stepCall&&cfg.stepCall[val]' in s: print('skip renderControls stepCall linkage')
else:
    assert OLD3 in s,'找不到 renderControls 联动段'
    wr(SRC,s.replace(OLD3,NEW3,1));print('wire renderControls stepCall linkage')
assert '\r\n' not in rd(SRC),'分层源码被写成 CRLF'

# 3. 源块同步到正式内核／元件／宿主，再重打包 13 份
subprocess.check_call([sys.executable,os.path.join(SD,'_wire_103.py')],cwd=ROOT)
print('WIRE 104 DONE')
