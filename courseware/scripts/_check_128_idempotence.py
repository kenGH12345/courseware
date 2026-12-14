# LAYOUT-SHIM: SD=scripts, ROOT=project root
import os as _os
SD=_os.path.dirname(_os.path.abspath(__file__))
ROOT=_os.path.dirname(SD)
# -*- coding: utf-8 -*-
"""第127/128节最终接线幂等：同一顺序重跑一次，所有顶层HTML/JS字节必须稳定。"""
import glob,hashlib,io,os,subprocess,sys
HERE=ROOT
def hashes():
    ans={}
    for pattern in ('*.html','*.js'):
        for p in glob.glob(os.path.join(HERE,pattern)):
            with open(p,'rb') as f:ans[os.path.basename(p)]=hashlib.sha256(f.read()).hexdigest()
    return ans
before=hashes();outputs=[]
for name in ('_wire_128.py','_wire_127.py','_wire_128_toc.py'):
    r=subprocess.run([sys.executable,os.path.join(HERE,name)],cwd=ROOT,stdout=subprocess.PIPE,stderr=subprocess.STDOUT)
    text=r.stdout.decode('utf-8','replace');outputs.append((name,r.returncode,text))
    if r.returncode:
        print(text);raise SystemExit('接线失败：'+name)
after=hashes();changed=sorted(k for k in set(before)|set(after) if before.get(k)!=after.get(k))
for name,rc,text in outputs:
    lines=[x for x in text.splitlines() if x.startswith('OK ') or x.startswith('WIRE 127')]
    print(name,' | '.join(lines[-3:]))
print('HTML/JS 哈希文件数',len(before),'重跑后变化',changed)
assert not changed,'接线链重复执行仍有字节漂移'
print('OK 第127/128节接线链幂等：全部顶层HTML/JS字节稳定')
