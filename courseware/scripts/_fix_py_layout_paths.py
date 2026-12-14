# LAYOUT-SHIM: SD=scripts, ROOT=project root
# -*- coding: utf-8 -*-
"""产线 py 迁移后的第二处补修（幂等）：subprocess 里只写裸 py 文件名的调用，
cwd 已是项目根，脚本却住在 scripts/，改传 os.path.join(SD,'xxx.py')。
"""
import os, io, re, glob
SD=os.path.dirname(os.path.abspath(__file__))
ROOT=os.path.dirname(SD)
def rd(p):return io.open(p,encoding='utf-8',newline='').read()
def wr(p,s):io.open(p,'w',encoding='utf-8',newline='').write(s)
fixed=0
for p in sorted(glob.glob(os.path.join(SD,'*.py'))):
    s=rd(p);orig=s
    s=re.sub(r"(subprocess\.(?:check_call|call|run)\(\[sys\.executable,\s*)(['\"])([^'\"]+\.py)\2",
             lambda m:m.group(1)+"os.path.join(SD,"+m.group(2)+m.group(3)+m.group(2)+")",s)
    if s!=orig:fixed+=1;wr(p,s)
left=[]
for p in glob.glob(os.path.join(SD,'*.py')):
    for m in re.finditer(r"subprocess\.(?:check_call|call|run)\(\[sys\.executable,\s*['\"]([^'\"]+\.py)['\"]",rd(p)):
        left.append(os.path.basename(p)+':'+m.group(1))
assert not left,left
print('=== FIX PY LAYOUT OK === fixed_files=%d'%fixed)
