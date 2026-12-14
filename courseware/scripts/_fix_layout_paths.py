# LAYOUT-SHIM: SD=scripts, ROOT=project root
import os as _os
SD=_os.path.dirname(_os.path.abspath(__file__))
ROOT=_os.path.dirname(SD)
# -*- coding: utf-8 -*-
"""目录隔离后的路径等价修复（幂等）：修 _migrate_layout.py 里 require 替换拼出的双引号，
并把跨目录 helper 的 require 指到正确的兄弟目录。只改脚本里的路径字符串，不改判据语义。
"""
import os, io, re, glob
ROOT=os.path.dirname(os.path.abspath(__file__))
def rd(p):return io.open(p,encoding='utf-8',newline='').read()
def wr(p,s):io.open(p,'w',encoding='utf-8',newline='').write(s)
qfix=cross=0
for sub in ('tests','legacy'):
    d=os.path.join(ROOT,sub)
    for p in sorted(glob.glob(os.path.join(d,'*.cjs'))+glob.glob(os.path.join(d,'*.js'))):
        s=rd(p);orig=s
        # ① 修坏引号：require(''../X') / require(""../X") → require('../X')
        s2=re.sub(r"require\((['\"])\1\.\./([^'\"]+)\1\)",lambda m:"require(%s../%s%s)"%(m.group(1),m.group(2),m.group(1)),s)
        qfix+=len(re.findall(r"require\((['\"])\1\.\./",s))
        s=s2
        # ② 跨目录 helper：同目录找不到，就去兄弟目录/根里找
        def fix(m):
            global cross
            q,x=m.group(1),m.group(2)
            if os.path.exists(os.path.join(d,x)):return m.group(0)
            for cand,rel in ((os.path.join(ROOT,'tests',x),'../tests/'),
                             (os.path.join(ROOT,'legacy',x),'../legacy/'),
                             (os.path.join(ROOT,x),'../')):
                if os.path.exists(cand):
                    cross+=1
                    return "require(%s%s%s%s)"%(q,rel,x,q)
            return m.group(0)
        s=re.sub(r"require\((['\"])\./([^'\"]+)\1\)",fix,s)
        if s!=orig:wr(p,s)
# 回读核对
bad=[os.path.basename(p) for p in glob.glob(os.path.join(ROOT,'tests','*'))+glob.glob(os.path.join(ROOT,'legacy','*'))
     if p.endswith(('.cjs','.js')) and re.search(r"require\((['\"])\1\.\./",rd(p))]
assert not bad,('仍有坏引号',bad[:10])
left=[]
for sub in ('tests','legacy'):
    d=os.path.join(ROOT,sub)
    for p in glob.glob(os.path.join(d,'*.cjs')):
        for m in re.finditer(r"require\((['\"])\./([^'\"]+)\1\)",rd(p)):
            if not os.path.exists(os.path.join(d,m.group(2))):left.append(os.path.basename(p)+':'+m.group(2))
print('=== FIX LAYOUT PATHS OK ===')
print('quote_fixed=%d cross_dir_fixed=%d unresolved_same_dir=%s'%(qfix,cross,left[:10]))
