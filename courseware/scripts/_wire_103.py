# LAYOUT-SHIM: SD=scripts, ROOT=project root
import os as _os
SD=_os.path.dirname(_os.path.abspath(__file__))
ROOT=_os.path.dirname(SD)
# -*- coding: utf-8 -*-
"""第一百零三节幂等接线：步骤条主控接触档 + 连播五步独立块 + 同步源块 + 重打包。
写文件一律 newline=''，不许把分层源码 LF 改成 CRLF（第一百零二节回归审核修正）。"""
import io, os, sys, subprocess
HERE =ROOT
def rd(n): return io.open(os.path.join(HERE,n),encoding='utf-8',newline='').read()
def wr(n,s): io.open(os.path.join(HERE,n),'w',encoding='utf-8',newline='').write(s)

HOST = '_100_host_block.js'
SRC = '力学实验台-分层源码.html'
BLOCK = '_103_chain_block.js'
MARK = '<!-- 第一百零三节：21.1 五步连播 -->'

# 1. 宿主配置：步骤条 → 该步该看的接触方式（教材三次观察）
s = rd(HOST)
OLD1 = "  emWaveGeneration:{name:'时断时续的电流能够产生电磁波',chapter:'21.1 电磁波的海洋',rig:'i100GenerationRig',guess:'g59',\n"
NEW1 = ("  emWaveGeneration:{name:'时断时续的电流能够产生电磁波',chapter:'21.1 电磁波的海洋',rig:'i100GenerationRig',guess:'g59',\n"
        "    /* 第一百零三节：教材三次观察各有该看的接触方式，步骤条是主控。 */\n"
        "    stepContact:{once:'tap',steady:'hold',rub:'rub'},\n")
if NEW1 in s:
    print('skip stepContact config')
else:
    assert OLD1 in s, '找不到 emWaveGeneration 配置行'
    wr(HOST, s.replace(OLD1, NEW1, 1)); print('wire stepContact config')
s = rd(HOST)
OLD2 = "  return {name:D.name,gear:D.gear,solveKind:k,defaults:Object.assign({},D.defaults),\n"
NEW2 = "  return {name:D.name,gear:D.gear,stepContact:D.stepContact,solveKind:k,defaults:Object.assign({},D.defaults),\n"
# 第一百零四节又在同一行补了 stepCall:D.stepCall，这里按「含不含标志」判幂等，
# 不再拿整行精确匹配，否则后接线脚本一改这行就 AssertionError。
if 'stepContact:D.stepContact' in s:
    print('skip i100MakeExp stepContact')
else:
    assert OLD2 in s, '找不到 i100MakeExp 返回行'
    wr(HOST, s.replace(OLD2, NEW2, 1)); print('wire i100MakeExp stepContact')

# 2. 分层源码：select 换步骤时把接触档一起带出来（由配置声明，不写实验名）
s = rd(SRC)
ANCHOR3 = "    state.p[key]=val;\n"
LINK3 = """    /* 第一百零三节：教材步骤条是主控，点「② 只碰一次／③ 稳定接通／④ 反复摩擦」
     * 要把该步该看的接触方式一起带出来；由实验配置的 stepContact 声明，宿主不写实验名。 */
    if(key==='step'&&cfg.stepContact&&cfg.stepContact[val]){
      state.p.contact=cfg.stepContact[val];
      const cSel=$('#controls select[data-key="contact"]');if(cSel)cSel.value=state.p.contact;
    }
"""
# 第一百零四节会在同一回调里再补 stepCall 联动，所以按语义标志判幂等，
# 且只在 state.p[key]=val; 后插入，不要求后面紧跟 if(cfg.normalize)。
if 'cfg.stepContact&&cfg.stepContact[val]' in s:
    print('skip renderControls linkage')
else:
    assert ANCHOR3 in s, '找不到 renderControls select 回调'
    wr(SRC, s.replace(ANCHOR3, ANCHOR3 + LINK3, 1)); print('wire renderControls linkage')

# 3. 独立连播块（源块改了要能重新同步）
s = rd(SRC); block = rd(BLOCK).rstrip('\n')
if MARK in s:
    a = s.index(MARK); b = s.index('</script>', a) + len('</script>')
    new = MARK + '\n<script>\n' + block + '\n</script>'
    if s[a:b] == new: print('skip play block (already synced)')
    else: wr(SRC, s[:a] + new + s[b:]); print('sync play block')
else:
    pos = s.rfind('</script>'); assert pos > 0
    cut = pos + len('</script>')
    wr(SRC, s[:cut] + '\n' + MARK + '\n<script>\n' + block + '\n</script>\n' + s[cut:])
    print('wire play block')

s = rd(SRC)
assert s.count(MARK) == 1
assert s.index(MARK) > s.index('InquiryCore.init({')
assert 'data-i103-play' in s
assert '\r\n' not in s, '分层源码被写成 CRLF'

# 4. 源块同步到正式内核／元件／宿主，再重打包 13 份
subprocess.check_call([sys.executable, os.path.join(SD,'_sync_100.py')], cwd=ROOT)
subprocess.check_call(['node', '_build_mechanics.js'], cwd=ROOT)
print('WIRE 103 DONE')
