# LAYOUT-SHIM: SD=scripts, ROOT=project root
import os as _os
SD=_os.path.dirname(_os.path.abspath(__file__))
ROOT=_os.path.dirname(SD)
# -*- coding: utf-8 -*-
"""第一百二十四节判据侧等价迁移第一波（一次性、幂等）：
「点页签按钮」→「走课件同一个 switchView 程序化入口」。
只改判据怎么触发换页，不改判据验的页面内容；其它课件（声学／光学／电路）的
页签不在本次统一优化范围，明确排除，不误改。"""
import io,os,re,glob
B=ROOT
def rd(n):return io.open(os.path.join(B,n),encoding='utf-8',newline='').read()
def wr(n,s):io.open(os.path.join(B,n),'w',encoding='utf-8',newline='').write(s.replace('\r\n','\n'))
SKIP={'_test_physics_instrument_wave.cjs'}  # 声学实验台.html，页签未动
files=sorted(set(glob.glob(os.path.join(B,'_test_*.cjs'))+glob.glob(os.path.join(B,'_test_*.js'))))
touched=[];counts={}
PATTERNS=[
  (r"(?<![\w.])(await\s+)([A-Za-z_$][\w$]*)\.click\('\.tab\[data-view=\"([a-z]+)\"\]'\)",
   lambda m:(m.group(1)+"I124(%s,'%s')"%(m.group(2),m.group(3)))),
  (r"(?<![\w.])(await\s+)([A-Za-z_$][\w$]*)\.click\('\.tab\[data-view=\"'\s*\+\s*([\w$]+)\s*\+\s*'\"\]'\)",
   lambda m:(m.group(1)+"I124(%s,%s)"%(m.group(2),m.group(3)))),
  (r"(?<![\w.])(await\s+)([A-Za-z_$][\w$]*)\.locator\('\.tab\[data-view=\"([a-z]+)\"\]'\)\.click\(\)",
   lambda m:(m.group(1)+"%s.locator('body').evaluate(()=>switchView('%s'))"%(m.group(2),m.group(3)))),
]
for fn in files:
    n=os.path.basename(fn)
    if n in SKIP or n=='_test_i124_bridge.cjs':continue
    s=rd(n);c=0
    for pat,fn_rep in PATTERNS:
        found=[]
        def rep(m):
            found.append(1)
            # 光学实验台.html 的「learn」页签未动，不能误改成力学台的 switchView
            if m.group(0).find('"learn"')>=0 and n=='_test_physics_single_lesson.cjs':return m.group(0)
            return fn_rep(m)
        s=re.sub(pat,rep,s);c+=len(found)
    old="const t = document.querySelector('.tab[data-view=\"build\"]'); if (t) t.click();"
    if old in s:
        s=s.replace(old,"if (typeof switchView === 'function') switchView('build');",1);c+=1
    if c:
        if "require('./_test_i124_bridge.cjs')" not in s:
            m=re.search(r"^(const .*require\(.*\);.*)$",s,re.M)
            if m:s=s[:m.end()]+"\nconst I124=require('./_test_i124_bridge.cjs');"+s[m.end():]
            else:raise SystemExit('找不到 require 插入点: '+n)
        if '第一百二十四节等价迁移' not in s:
            s=s.replace('/* ','/* 第一百二十四节等价迁移：页签按钮统一去掉，切页走同一个 switchView。\n * ',1)
        wr(n,s);touched.append(n);counts[n]=c
print('迁移文件',len(touched),'处数',sum(counts.values()))
for k,v in counts.items():print(' ',k,v)
print('MIG 124 TESTS 1 DONE')
