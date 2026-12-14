# -*- coding: utf-8 -*-
"""扩展口径全量执行：把项目里所有独立可跑的 .cjs/.js 一次性跑完。
默认口径 _reg_run.py 只枚举 _test_*（141 套）；本脚本补齐截图生成、诊断、放大复核、
审计与自检入口，落各自的 .log/.rc，最后统一汇总。只读源码，不改脚本内容。
用法：python _reg_all.py <输出目录> [并发数]
"""
import io, os, sys, glob, subprocess, shutil
from concurrent.futures import ThreadPoolExecutor
HERE=os.path.dirname(os.path.abspath(__file__))
OUT=sys.argv[1] if len(sys.argv)>1 else '/tmp/reg_all'
WORKERS=int(sys.argv[2]) if len(sys.argv)>2 else 6
PREFIXES=('_test_','_shots_','_diag_','_zoom_','_audit_','_smoke','_selfcheck')
# 目录隔离后：正式判据在 tests/，一次性脚本在 legacy/，工作目录仍是项目根。
LOC={}
for sub in ('tests','legacy'):
    for p in PREFIXES:
        for x in glob.glob(os.path.join(HERE,sub,p+'*.cjs'))+glob.glob(os.path.join(HERE,sub,p+'*.js')):
            LOC[os.path.basename(x)]=sub
files=sorted(LOC)
if os.path.isdir(OUT): shutil.rmtree(OUT)
os.makedirs(OUT)
def run(n):
    with io.open(os.path.join(OUT,n+'.log'),'w',encoding='utf-8',newline='') as f:
        rc=subprocess.call(['node',os.path.join(LOC[n],n)],cwd=HERE,stdout=f,stderr=subprocess.STDOUT)
    with io.open(os.path.join(OUT,n+'.rc'),'w',encoding='utf-8',newline='') as f:f.write(str(rc)+'\n')
    return n,rc
with ThreadPoolExecutor(max_workers=WORKERS) as ex:
    list(ex.map(run,files))
badrc=[n for n in files if io.open(os.path.join(OUT,n+'.rc')).read().strip()!='0']
fails=[];errs=[];passes=0
for n in files:
    t=io.open(os.path.join(OUT,n+'.log'),encoding='utf-8',errors='replace').read()
    for ln in t.splitlines():
        if ln.startswith('FAIL'):fails.append(n+': '+ln[:200])
        if ln.startswith('PASS '):passes+=1
    if any(x in t for x in ('Error:','Unhandled','node:internal')):errs.append(n)
print('=== DONE ALL ===')
print('scripts=%d'%len(files))
for p in PREFIXES:
    print('  %s %d'%(p,len([n for n in files if n.startswith(p)])))
print('rc!=0:',badrc[:40])
print('^FAIL lines:',len(fails))
for x in fails[:40]:print('  ',x)
print('node errors:',errs[:40])
print('PASS total: %d'%passes)
