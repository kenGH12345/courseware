# LAYOUT-SHIM: SD=scripts, ROOT=project root
import os as _os
SD=_os.path.dirname(_os.path.abspath(__file__))
ROOT=_os.path.dirname(SD)
# -*- coding: utf-8 -*-
"""第一百二十节文档真值回补：放大复核第二处（串课标注）后，专项 36→38 条、
回归 PASS 4532→4534，把四份文档里第一百二十节段落的数字与修正说明同步，并回读核对。
只替换精确短语，不碰 119 节历史数字，也不碰铁屑步长 `.36/.34`。"""
import io, os, glob, sys
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REG_DIR=sys.argv[1] if len(sys.argv)>1 else r'C:/Users/kenzheng/AppData/Local/Temp/reg_120_final'
rcs=sorted(glob.glob(os.path.join(REG_DIR,'*.rc')))
logs=sorted(glob.glob(os.path.join(REG_DIR,'*.log')))
badrc=[x for x in rcs if io.open(x,encoding='utf-8').read().strip()!='0']
fails=[];passes=0;errs=[]
for x in logs:
    t=io.open(x,encoding='utf-8',errors='replace').read()
    for ln in t.splitlines():
        if ln.startswith('FAIL'):fails.append(ln[:160])
        if ln.startswith('PASS '):passes+=1
    if any(z in t for z in ('Error:','Unhandled','node:internal')):errs.append(os.path.basename(x))
assert len(rcs)==len(logs) and not badrc and not fails and not errs,'回归未全绿，不写文档'
REG_NEW=('**%d 套通过 / %d 套失败**（`/tmp/reg_120_final/`，新增 `_test_physics_ch20_em120.cjs` 38 条后 '
         '由 120 套变 %d 套；%d rc 全 0、0 行 `^FAIL`、0 node 异常、%d 条行首 `^PASS `）'
         %(len(rcs)-len(badrc),len(badrc),len(rcs),len(rcs),passes))
REG_OLD=('**121 套通过 / 0 套失败**（`/tmp/reg_120_final/`，新增 `_test_physics_ch20_em120.cjs` 36 条后 '
         '由 120 套变 121 套；121 rc 全 0、0 行 `^FAIL`、0 node 异常、4532 条行首 `^PASS `）')
assert REG_OLD!=REG_NEW,'新旧回归真值相同，检查回归目录'

PATHS={
 'SKILL':r'C:/Users/kenzheng/.workbuddy/skills/interactive-courseware-builder/SKILL.md',
 'ARCH':r'C:/Users/kenzheng/.workbuddy/skills/interactive-courseware-builder/references/custom-sim-architecture.md',
 'NOTE':os.path.join(ROOT,'courseware','力学实验台-教师讲稿.md'),
 'LOG':os.path.join(ROOT,'.workbuddy','memory','2026-12-11.md'),
}
REPS=[('36 条新专项','38 条新专项'),('36 条专项','38 条专项'),
      ('36 PASS / 0 FAIL','38 PASS / 0 FAIL'),('36 条 | 无 →','38 条 | 无 →'),
      ('36 条判据与 121 套回归全绿','38 条判据与 121 套回归全绿'),
      ('36 条专项与 121 套回归','38 条专项与 121 套回归'),
      ('36 条判据里','38 条判据里'),(REG_OLD,REG_NEW)]
EXTRA=('\n**补充审核修正（放大复核第二处，与首次改动区分）**：打开磁感线后，左下角标注沿用了 '
       '118 课《观察通电螺线管的磁场》的「越密＝越强（示意）」，可本课 8 条磁感线疏密固定、也没有调强弱的控件，'
       '属于表现层串课语义。给公共 `em118FieldParts` 加一个可选的标注文本参数（不传仍是 119 节放大复核过的原句），'
       '120 课传「磁感线（虚线，假想）· 外部 N→S」；补 3.2b／3.16b 两条判据分别锁住本课不串语义、118 课标注不退化，'
       '`_test_physics_ch20_em118.cjs` 1.3 做等价迁移后仍 **42 PASS / 0 FAIL**。'
       '20 张截图与 17 张 2 倍放大按最终课件重跑，仍全部唯一、0 页面错误；最终回归真值见本节末尾。\n')
MARK='补充审核修正（放大复核第二处'
for key,path in PATHS.items():
    s=io.open(path,encoding='utf-8',newline='').read()
    i=max(s.find('## 第一百二十节 ·'),s.find('**ken哥 说「视觉 功能都要参考」时按第一百二十节**'))
    assert i>=0,'未找到第一百二十节段落: '+key
    head,body=s[:i],s[i:]
    for a,b in REPS:body=body.replace(a,b)
    if MARK not in body:body=body.rstrip('\n')+'\n'+EXTRA
    io.open(path,'w',encoding='utf-8',newline='').write(head+body)
    t=io.open(path,encoding='utf-8',newline='').read()
    assert REG_NEW in t and MARK in t,'真值或补充修正未落盘: '+key
    seg=t[max(t.find('## 第一百二十节 ·'),
             t.find('**ken哥 说「视觉 功能都要参考」时按第一百二十节**')):]
    assert '36 PASS / 0 FAIL' not in seg and '4532 条行首' not in seg,'旧数字残留: '+key
    print('fix',key)
print('DOC 120 FIX DONE |',REG_NEW)
