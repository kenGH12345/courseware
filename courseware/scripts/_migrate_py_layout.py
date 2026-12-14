# -*- coding: utf-8 -*-
"""产线 py 目录隔离（幂等）：根目录下除两个回归入口外的 py 全迁 scripts/。
等价迁移：注入 SD（scripts 目录）与 ROOT（项目根）；把 HERE/B/D 的 dirname(__file__)
改成 ROOT（读写产品文件落点不变）；subprocess 调同目录 py 改用 SD，cwd 用 ROOT。
"""
import os, io, re, glob, shutil
HERE_FILE=os.path.abspath(__file__)
SD=os.path.dirname(HERE_FILE)
ROOT=os.path.dirname(SD)
KEEP={'_reg_run.py','_reg_all.py'}
def rd(p):return io.open(p,encoding='utf-8',newline='').read()
def wr(p,s):io.open(p,'w',encoding='utf-8',newline='').write(s)
moved=0
for p in sorted(glob.glob(os.path.join(ROOT,'*.py'))):
    n=os.path.basename(p)
    if n in KEEP:continue
    to=os.path.join(SD,n)
    if os.path.exists(to):continue
    shutil.move(p,to);moved+=1
SHIM="# LAYOUT-SHIM: SD=scripts, ROOT=project root\nimport os as _os\nSD=_os.path.dirname(_os.path.abspath(__file__))\nROOT=_os.path.dirname(SD)\n"
shimmed=0;root_fixed=0;sub_fixed=0;cwd_fixed=0
for p in sorted(glob.glob(os.path.join(SD,'*.py'))):
    if os.path.abspath(p)==HERE_FILE:continue
    s=rd(p);orig=s
    if '# LAYOUT-SHIM: SD=scripts' not in s:
        s=SHIM+s;shimmed+=1
    # HERE / B / D 指向项目根（只改 dirname(__file__) 的定义行）
    def fixvar(m):
        global root_fixed
        root_fixed+=1
        return m.group(1)+'=ROOT'
    s=re.sub(r'(?m)^(\s*(?:HERE|B|D)\s*)=\s*os\.path\.dirname\(os\.path\.abspath\(__file__\)\)\s*$',fixvar,s)
    # 调同目录 py 时用 SD；cwd 用 ROOT
    s2=re.sub(r"os\.path\.join\((?:B|HERE|D),\s*('[^']+\.py')\)",lambda m:'os.path.join(SD,%s)'%m.group(1),s)
    sub_fixed+=len(re.findall(r"os\.path\.join\((?:B|HERE|D),\s*'[^']+\.py'",s))
    s=s2
    s2=re.sub(r'cwd=(?:B|HERE|D)\b',lambda m:'cwd=ROOT',s)
    cwd_fixed+=len(re.findall(r'cwd=(?:B|HERE|D)\b',s));s=s2
    if s!=orig:wr(p,s)
left=sorted(os.path.basename(x) for x in glob.glob(os.path.join(ROOT,'*.py')))
allpy=sorted(glob.glob(os.path.join(SD,'*.py')))
bad=[os.path.basename(p) for p in allpy if os.path.abspath(p)!=HERE_FILE and '# LAYOUT-SHIM: SD=scripts' not in rd(p)]
assert left==sorted(KEEP),('根里还有 py',left)
assert not bad,('未注入 shim',bad[:8])
print('=== MIGRATE PY OK ===')
print('scripts_py=%d moved=%d shim=%d var_to_root=%d sub_to_SD=%d cwd_to_ROOT=%d root_left=%s'%(
    len(allpy),moved,shimmed,root_fixed,sub_fixed,cwd_fixed,left))
