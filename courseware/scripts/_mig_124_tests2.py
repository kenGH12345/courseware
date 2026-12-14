# LAYOUT-SHIM: SD=scripts, ROOT=project root
import os as _os
SD=_os.path.dirname(_os.path.abspath(__file__))
ROOT=_os.path.dirname(SD)
# -*- coding: utf-8 -*-
"""第一百二十四节判据侧等价迁移第二波：所有实验台课件的顶部页签都去掉了，
把剩下 `[data-view=...]` / `.tab[data-view=...]` 形式的点击统一改成同一个
switchView 程序化入口。只改触发方式，不动判据验的页面内容。"""
import io,os,re,glob
B=ROOT
def rd(n):return io.open(os.path.join(B,n),encoding='utf-8',newline='').read()
def wr(n,s):io.open(os.path.join(B,n),'w',encoding='utf-8',newline='').write(s.replace('\r\n','\n'))
PAT=re.compile(r"(?<![\w.])(await\s+)([A-Za-z_$][\w$.]*)\.click\('(?:\[data-view|\.tab\[data-view)=\"?([a-z]+)\"?\]'\)")
files=sorted(set(glob.glob(os.path.join(B,'_test_*.cjs'))+glob.glob(os.path.join(B,'_test_*.js'))))
touched=[];counts={}
for fn in files:
    n=os.path.basename(fn)
    if n=='_test_i124_bridge.cjs':continue
    s=rd(n);found=[]
    def rep(m):
        found.append(m.group(3))
        return "%sI124(%s,'%s')"%(m.group(1),m.group(2),m.group(3))
    s=PAT.sub(rep,s)
    if found:
        if "require('./_test_i124_bridge.cjs')" not in s:
            m=re.search(r"^(const .*require\(.*\);.*)$",s,re.M)
            if m:s=s[:m.end()]+"\nconst I124=require('./_test_i124_bridge.cjs');"+s[m.end():]
            else:raise SystemExit('找不到 require 插入点: '+n)
        if '第一百二十四节等价迁移' not in s:
            s=s.replace('/* ','/* 第一百二十四节等价迁移：页签按钮统一去掉，切页走同一个 switchView。\n * ',1)
        wr(n,s);touched.append(n);counts[n]=len(found)
print('第二波迁移文件',len(touched),'处数',sum(counts.values()))
for k,v in counts.items():print(' ',k,v)
print('MIG 124 TESTS 2 DONE')
