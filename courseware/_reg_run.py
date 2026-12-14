# -*- coding: utf-8 -*-
"""干净统一口径全量回归：枚举 _test_*.cjs / _test_*.js，逐份落 .log/.rc，最后统一汇总。
不用 Git Bash 的 xargs -P（实测 assertion "bc_ctl.arg_max >= LINE_MAX" failed）。"""
import io, os, sys, glob, subprocess, shutil
from concurrent.futures import ThreadPoolExecutor
HERE=os.path.dirname(os.path.abspath(__file__))
OUT=sys.argv[1] if len(sys.argv)>1 else '/tmp/reg_108_final'
WORKERS=int(sys.argv[2]) if len(sys.argv)>2 else 6
if os.path.isdir(OUT): shutil.rmtree(OUT)
os.makedirs(OUT)
# 目录隔离后：141 套正式判据住 tests/，工作目录仍是项目根，日志名仍用 basename 保持口径。
files=sorted([os.path.basename(x) for x in glob.glob(os.path.join(HERE,'tests','_test_*.cjs'))]
             +[os.path.basename(x) for x in glob.glob(os.path.join(HERE,'tests','_test_*.js'))])
def run(n):
    with io.open(os.path.join(OUT,n+'.log'),'w',encoding='utf-8',newline='') as f:
        rc=subprocess.call(['node',os.path.join('tests',n)],cwd=HERE,stdout=f,stderr=subprocess.STDOUT)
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
print('=== DONE ===')
print('rc_count=%d'%len(files))
print('rc!=0:',badrc[:20])
print('^FAIL lines:',len(fails))
for x in fails[:30]:print('  ',x)
print('node errors:',errs[:20])
print('PASS total: %d'%passes)
