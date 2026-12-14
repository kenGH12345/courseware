# LAYOUT-SHIM: SD=scripts, ROOT=project root
import os as _os
SD=_os.path.dirname(_os.path.abspath(__file__))
ROOT=_os.path.dirname(SD)
# -*- coding: utf-8 -*-
"""第一百二十三节判据侧等价迁移（一次性、幂等）：
把「借 #controls 下拉改教材参数」的旧判据换成「点画面里步骤条／开关」的真人路径。
判据强度不降：仍由课件自己的 __I123__ / __I123OPS__ 钩子驱动，不直接写 state.p。"""
import os,re,io
B=ROOT
def rd(n):return io.open(os.path.join(B,n),encoding='utf-8',newline='').read()
def wr(n,s):io.open(os.path.join(B,n),'w',encoding='utf-8',newline='').write(s.replace('\r\n','\n'))
def once(s,old,new,n):
    assert s.count(old)==1,(n,'锚点数量',s.count(old))
    return s.replace(old,new,1)
BRIDGE="const I123=require('./_test_i123_bridge.cjs');\n"
def addbridge(s):
    if "require('./_test_i123_bridge.cjs')" in s:return s
    # 放在第一条 const { chromium } / const {chromium} 之后
    pats=[r"(const \{ ?chromium ?\}=require\('playwright'\);[^\n]*\n)",
          r"(const \{ chromium \} = require\('playwright'\);[^\n]*\n)",
          r"(const chromium = require\('playwright'\)\.chromium;[^\n]*\n)",
          r"(const \{chromium\}=require\('playwright'\);[^\n]*\n)"]
    for pat in pats:
        m=re.search(pat,s)
        if m:return s[:m.end()]+BRIDGE+s[m.end():]
    # 兜底：插在第一行 require 之后
    lines=s.splitlines(True)
    for i,l in enumerate(lines[:12]):
        if "require(" in l and "playwright" in l:
            lines.insert(i+1,BRIDGE);return ''.join(lines)
    raise AssertionError('找不到 playwright 头')

# ── 1. 通用控件助手：先走画面内操作，没接管的键仍走原 selectOption ──
HELPERS={
 '_test_physics_balance_follow.cjs':("const sel=async(p,k,v)=>{await p.selectOption('#controls select[data-key=\"'+k+'\"]',v);await p.waitForTimeout(160)};",
   "const sel=async(p,k,v)=>{if(await I123(p,k,v)){await p.waitForTimeout(160);return}await p.selectOption('#controls select[data-key=\"'+k+'\"]',v);await p.waitForTimeout(160)};"),
 '_test_physics_density_cube.cjs':("const sel=async(p,k,v)=>{await p.selectOption('#controls select[data-key=\"'+k+'\"]',v);await p.waitForTimeout(180)};",
   "const sel=async(p,k,v)=>{if(await I123(p,k,v)){await p.waitForTimeout(180);return}await p.selectOption('#controls select[data-key=\"'+k+'\"]',v);await p.waitForTimeout(180)};"),
 '_test_physics_force_two.cjs':("const sel=async(p,k,v)=>{await p.selectOption('#controls select[data-key=\"'+k+'\"]',v);await p.waitForTimeout(150)};",
   "const sel=async(p,k,v)=>{if(await I123(p,k,v)){await p.waitForTimeout(150);return}await p.selectOption('#controls select[data-key=\"'+k+'\"]',v);await p.waitForTimeout(150)};"),
 '_test_physics_heat_engine_two.cjs':("const sel=async(p,k,v)=>{await p.selectOption('#controls select[data-key=\"'+k+'\"]',v);await p.waitForTimeout(190)};",
   "const sel=async(p,k,v)=>{if(await I123(p,k,v)){await p.waitForTimeout(190);return}await p.selectOption('#controls select[data-key=\"'+k+'\"]',v);await p.waitForTimeout(190)};"),
 '_test_physics_pulley_two.cjs':("const sel=async(p,k,v)=>{await p.selectOption('#controls select[data-key=\"'+k+'\"]',v);await p.waitForTimeout(190)};",
   "const sel=async(p,k,v)=>{if(await I123(p,k,v)){await p.waitForTimeout(190);return}await p.selectOption('#controls select[data-key=\"'+k+'\"]',v);await p.waitForTimeout(190)};"),
 '_test_physics_five_measure.cjs':("const sel = (p, k, v) => p.selectOption('#controls select[data-key=\"' + k + '\"]', v);",
   "const sel = async (p, k, v) => { if (await I123(p,k,v)) return; return p.selectOption('#controls select[data-key=\"' + k + '\"]', v); };"),
 '_test_physics_length_time.cjs':("const sel = (p, k, v) => p.selectOption('#controls select[data-key=\"' + k + '\"]', v);",
   "const sel = async (p, k, v) => { if (await I123(p,k,v)) return; return p.selectOption('#controls select[data-key=\"' + k + '\"]', v); };"),
 '_test_physics_ch21_anim.cjs':("  const sel=async(k,v)=>{await p.selectOption('#controls select[data-key=\"'+k+'\"]',v);await p.waitForTimeout(170)};",
   "  const sel=async(k,v)=>{if(await I123(p,k,v)){await p.waitForTimeout(170);return}await p.selectOption('#controls select[data-key=\"'+k+'\"]',v);await p.waitForTimeout(170)};"),
}
for n,(old,new) in HELPERS.items():
    s=rd(n)
    if 'I123(p,k,v)' not in s:s=once(s,old,new,n);s=addbridge(s);wr(n,s);print('helper',n)

PICKS=['_test_physics_ch20_em111.cjs','_test_physics_ch20_em113.cjs','_test_physics_ch20_em114.cjs',
 '_test_physics_ch20_em115.cjs','_test_physics_ch20_em117.cjs','_test_physics_ch20_em118.cjs',
 '_test_physics_ch20_em120.cjs','_test_physics_ch20_em121.cjs']
for n in PICKS:
    s=rd(n)
    if 'if(await I123(p,k,v))' in s:continue
    m=re.search(r"(  const pick=async\(k,v\)=>\{)await p\.selectOption\('#controls select\[data-key=\"'\+k\+'\"]',v\);(await p\.waitForTimeout\(\d+\)\};)",s)
    assert m,('pick 助手形态',n)
    selpart=s[m.end(1):m.start(2)]  # 原来的 selectOption 一字不动保留
    s=s[:m.start()]+m.group(1)+"if(await I123(p,k,v)){await p.waitForTimeout(210);return}"
    s+=selpart+s[m.start(2):m.end(2)]+s[m.end():]
    s=addbridge(s);wr(n,s);print('pick',n)

# ── 2. 直接 selectOption 的旧判据：换成画面内操作 + 同样的等待 ──
DIRECT=[
 ('_test_physics_buoyancy_three.cjs',
  "  await p.selectOption('#controls select[data-key=\"step\"]','sub');await p.waitForTimeout(150);",
  "  await I123(p,'step','sub');await p.waitForTimeout(150);"),
 ('_test_physics_info_transmission.cjs',
  "  await p.selectOption('#controls select[data-key=\"step\"]','rub');\n  await p.selectOption('#controls select[data-key=\"contact\"]','rub');await p.waitForTimeout(150);",
  "  await I123(p,'step','rub');\n  await I123(p,'contact','rub');await p.waitForTimeout(150);"),
 ('_test_physics_ch21_chain_auto.cjs',
  "  await p.selectOption('#controls select[data-key=\"step\"]','rx');await p.waitForTimeout(420);",
  "  await I123(p,'step','rx');await p.waitForTimeout(420);"),
 ('_test_physics_ch20_em109.cjs',
  "await p.selectOption('#controls select[data-key=\"switch\"]','open')",
  "await I123(p,'switch','open')"),
 ('_test_physics_ch20_em109.cjs',
  "await p.selectOption('#controls select[data-key=\"switch\"]','closed')",
  "await I123(p,'switch','closed')"),
 ('_test_physics_ch20_em116.cjs',
  "await p.selectOption('#controls select[data-key=\"power\"]','off')",
  "await I123(p,'power','off')"),
 ('_test_physics_ch20_em116.cjs',
  "await p.selectOption('#controls select[data-key=\"power\"]','on')",
  "await I123(p,'power','on')"),
]
for n,old,new in DIRECT:
    s=rd(n)
    if old not in s:continue
    s=once(s,old,new,n);s=addbridge(s);wr(n,s);print('direct',n,old[:60])

# 通用循环里的 key/val（三份主题单文件判据）
LOOPS=['_test_physics_buoyancy_three.cjs','_test_physics_electric_magnetism.cjs','_test_physics_info_transmission.cjs']
for n in LOOPS:
    s=rd(n)
    old="await p.selectOption('#controls select[data-key=\"'+key+'\"]',val);await p.waitForTimeout(150);"
    if old in s and 'I123(p,key,val)' not in s:
        s=s.replace(old,"if(!await I123(p,key,val))await p.selectOption('#controls select[data-key=\"'+key+'\"]',val);await p.waitForTimeout(150);",1)
        s=addbridge(s);wr(n,s);print('loop',n)

# 21 章几个专项里成串的 step 下拉
STEPS_FILES=['_test_physics_ch21_auto.cjs','_test_physics_ch21_diff.cjs','_test_physics_ch21_steps.cjs',
 '_test_physics_ch21_switch.cjs','_test_physics_ch21_txrx_chain.cjs']
for n in STEPS_FILES:
    s=rd(n)
    if "I123(p,'step'" in s and 'selectOption(\'#controls select[data-key="step"]\'' not in s:continue
    changes=0
    def rep(m):
        global changes
        changes+=1
        return "await I123(p,'step',"+m.group(1)+")"
    s2=re.sub(r"await p\.selectOption\('#controls select\[data-key=\"step\"\]',([^)]*)\)",rep,s)
    if changes:
        s2=addbridge(s2);wr(n,s2);print('step selects',n,changes)

print('MIG 123 TESTS DONE')
