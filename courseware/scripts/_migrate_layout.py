# LAYOUT-SHIM: SD=scripts, ROOT=project root
import os as _os
SD=_os.path.dirname(_os.path.abspath(__file__))
ROOT=_os.path.dirname(SD)
# -*- coding: utf-8 -*-
"""目录隔离迁移（幂等）：判据 → tests/，一次性脚本 → legacy/，临时产物 → scratch/。
等价迁移口径：
  ① 脚本里的 __dirname 全部换成 __PROJECT_DIR__，顶部注入指向上一级（项目根）的常量，
     原来 path.join(__dirname,'xxx.html') 的落点不变；
  ② require('./X') 中 X 是根里的产品源码时改成 require('../X')，X 是同目录 helper 时不动；
  ③ 会写临时 json 的一次性脚本，输出改到 scratch/，不再往根里拉残留。
不改产品源码、交付 HTML、截图内容与任何判据语义。
"""
import os, io, re, glob, shutil
ROOT=os.path.dirname(os.path.abspath(__file__))
TESTS=os.path.join(ROOT,'tests');LEGACY=os.path.join(ROOT,'legacy');SCRATCH=os.path.join(ROOT,'scratch')
for d in (TESTS,LEGACY,SCRATCH):
    os.makedirs(d,exist_ok=True)
def rd(p):return io.open(p,encoding='utf-8',newline='').read()
def wr(p,s):io.open(p,'w',encoding='utf-8',newline='').write(s)

# 1. 分类：所有 _test_* 与自检进 tests；其余一次性脚本进 legacy
test_files=sorted([os.path.basename(x) for x in glob.glob(os.path.join(ROOT,'_test_*.cjs'))+glob.glob(os.path.join(ROOT,'_test_*.js'))]+['_selfcheck_project.cjs'])
legacy_files=sorted([os.path.basename(x) for p in ('_shots_','_diag_','_zoom_','_audit_')
                     for x in glob.glob(os.path.join(ROOT,p+'*.cjs'))]
                    +[os.path.basename(x) for x in glob.glob(os.path.join(ROOT,'_smoke.cjs'))+glob.glob(os.path.join(ROOT,'_bridge_*.cjs'))])
# 临时产物进 scratch：诊断／审计写出的 json
json_files=[os.path.basename(x) for x in glob.glob(os.path.join(ROOT,'_audit_*.json'))]
moved_t=moved_l=moved_j=0
for name,dst,counter in [(n,TESTS,'t') for n in test_files]+[(n,LEGACY,'l') for n in legacy_files]+[(n,SCRATCH,'j') for n in json_files]:
    src=os.path.join(ROOT,name);to=os.path.join(dst,name)
    if os.path.exists(to):continue
    if not os.path.exists(src):raise SystemExit('缺文件：'+name)
    shutil.move(src,to)
    if counter=='t':moved_t+=1
    elif counter=='l':moved_l+=1
    else:moved_j+=1

# 2. 路径等价替换（幂等：靠 SHIM 标记判断）
SHIM="/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');\n"
shimmed=0;req_fixed=0;out_fixed=0
for d in (TESTS,LEGACY):
    for p in sorted(glob.glob(os.path.join(d,'*.cjs'))+glob.glob(os.path.join(d,'*.js'))):
        s=rd(p);orig=s
        if '__PROJECT_DIR__=require' not in s:
            s=s.replace('__dirname','__PROJECT_DIR__')
            s=SHIM+s
            shimmed+=1
        def fix_req(m):
            global req_fixed
            q,x=m.group(1),m.group(2)
            if os.path.exists(os.path.join(d,x)) or not os.path.exists(os.path.join(ROOT,x)):return m.group(0)
            req_fixed+=1
            return "require(%s'../%s')"%(q,x)
        s=re.sub(r"require\((['\"])\./([^'\"]+)\1\)",fix_req,s)
        # 临时 json 一律写进 scratch，不往根里拉残留
        s2=s.replace("path.join(__PROJECT_DIR__,'_audit_","path.join(__PROJECT_DIR__,'scratch','_audit_")
        s2=s2.replace("path.join(__PROJECT_DIR__,'diag","path.join(__PROJECT_DIR__,'scratch','diag")
        if s2!=s:out_fixed+=1;s=s2
        if s!=orig:wr(p,s)

# 3. 回读核对：目录数量、shim 覆盖、不再有指向根的裸 __dirname
t_all=sorted(glob.glob(os.path.join(TESTS,'*.cjs'))+glob.glob(os.path.join(TESTS,'*.js')))
l_all=sorted(glob.glob(os.path.join(LEGACY,'*.cjs')))
assert len(t_all)==142,('tests 份数',len(t_all))
assert len(l_all)==202,('legacy 份数',len(l_all))
root_left=[os.path.basename(x) for p in ('_test_','_shots_','_diag_','_zoom_','_audit_')
           for x in glob.glob(os.path.join(ROOT,p+'*.cjs'))]
assert not root_left,('根里还有脚本',root_left[:10])
bad=[os.path.basename(p) for p in t_all+l_all if '__PROJECT_DIR__=require' not in rd(p)]
assert not bad,('未注入 shim',bad[:10])
print('=== LAYOUT MIGRATE OK ===')
print('tests=%d legacy=%d scratch_json=%d'%(len(t_all),len(l_all),len(glob.glob(os.path.join(SCRATCH,'*.json')))))
print('moved tests=%d legacy=%d json=%d shim=%d require_fixed=%d out_fixed=%d'%(moved_t,moved_l,moved_j,shimmed,req_fixed,out_fixed))
