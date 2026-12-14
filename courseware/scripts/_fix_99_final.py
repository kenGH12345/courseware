# LAYOUT-SHIM: SD=scripts, ROOT=project root
import os as _os
SD=_os.path.dirname(_os.path.abspath(__file__))
ROOT=_os.path.dirname(SD)
# -*- coding: utf-8 -*-
"""第九十九节放大复核第三轮：装置按教材四步摆、挂钩线不被杯身盖、中文可读。
全是画面坐标与显示文案，不改内核物理规则与读数数值。
"""
import io, os
HERE =ROOT
def rd(n): return io.open(os.path.join(HERE,n),encoding='utf-8').read()
def wr(n,s): io.open(os.path.join(HERE,n),'w',encoding='utf-8',newline='').write(s)

# ---------- 1. 内核：depth 的英文键只留给结论闸门判定，显示一律中文 ----------
ENGINE_TEXT = """function b99WeighRigPaint(c,view){
  const F=b99Frame('weighBuoyancy',c,view),R=F.rig,q=F.params;
  return b99Shell('weighBuoyancy',F,f=>{
    let s='';
    const dip=f.anim.dip,mx=290,my=140,bx=mx-24,wy=270+180-172*0.72,
      by=225+(wy-225)*dip;
    s+=b99Meter(mx,my,R.Fshow,'弹簧测力计 / N');
    /* 挂钩线要画在杯身之后，否则被杯子的白底盖掉，看不出物块挂在测力计上。 */
    s+=b99Cup(210,270,160,180,q.liq.name,0.72,false);
    s+=`<line x1="${mx}" y1="${my+164}" x2="${bx+24}" y2="${by}" stroke="#475569" stroke-width="1.8"/>`;
    s+=b99Block(bx,by,48,52,Math.max(0,Math.min(1,(by+52-wy)/52)),R.obj);
    if(R.immersed)s+=b99Forces(bx+254,by+26,R);
    s+=b99T(24,452,'甲 空气中读 G → 乙 浸没读 F拉 → 丙 只改深度再读；F浮 = G − F拉',10.5,'#475569');
    return s;
  },'观察与记录',['步骤：'+({air:'甲 空气中',sub:'乙 浸没',deep:'丙 更深',judge:'丁 写结论'}[q.step]),
    '物体：'+R.obj,'液体：'+R.liquid,'重力 G：'+R.G+' N','测力计 F拉：'+R.Fshow+' N',
    'F浮 = G − F拉：'+R.Fweigh+' N','浸没后再改深度，示数变不变？']);
}
function b99FactorsRigPaint(c,view){
  const F=b99Frame('buoyancyFactors',c,view),R=F.rig,q=F.params;
  return b99Shell('buoyancyFactors',F,f=>{
    let s='';
    const part=q.vPart==='small'?1/3:q.vPart==='half'?2/3:1;
    const dip=f.anim.dip,mx=290,my=140,bx=mx-24,wy=270+180-172*0.72,
      by=wy-52+52*part*dip;
    s+=b99Meter(mx,my,R.Fshow,'弹簧测力计 / N');
    s+=b99Cup(210,270,160,180,q.liq.name,0.72,false);
    s+=`<line x1="${mx}" y1="${my+164}" x2="${bx+24}" y2="${by}" stroke="#475569" stroke-width="1.8"/>`;
    s+=b99Block(bx,by,48,52,part*dip,R.obj);
    s+=b99Forces(bx+254,by+26,R);
    s+=b99T(24,452,'控制变量：一次只改浸入体积／液体密度／物体材料／浸没深度中的一个',10.5,'#475569');
    return s;
  },'观察与记录',['液体：'+R.liquid,'物体：'+R.obj,
    '浸入体积：'+(q.vPart==='small'?'1/3':q.vPart==='half'?'2/3':'全部'),
    '浸没深度：'+R.depthName,'重力 G：'+R.G+' N','测力计 F：'+R.Fshow+' N',
    'F浮 = G − F：'+R.Fweigh+' N','这一组只改了哪一个条件？']);
}
function b99ArchimedesRigPaint(c,view){
  const F=b99Frame('archimedes',c,view),R=F.rig,q=F.params;
  return b99Shell('archimedes',F,f=>{
    let s='';
    const weighing=q.step==='bucket'||q.step==='weigh';
    const level=q.fill==='low'?0.58:0.78,wy=262+180-172*level,spoutY=262+180-172*0.78;
    const dip=f.anim.dip,ov=f.anim.overflow,my=132,
      mx=weighing?510:290,bx=mx-24,by=240+(wy-240)*dip;
    const reading=q.step==='bucket'?R.bucket:q.step==='weigh'?R.total:R.Fshow;
    s+=b99Meter(mx,my,reading,q.step==='bucket'?'测空桶 / N':q.step==='weigh'?'称桶和水 / N':'弹簧测力计 / N');
    s+=b99Cup(210,262,160,180,q.liq.name,level,true,0.78);
    if(weighing){
      /* 教材图 10.2-2 甲／丁是「用弹簧测力计称小桶」：挂钩真的连着小桶，
         空桶与装水桶按步骤给，不再把小桶孤零零摆在杯子右边。 */
      const bkx=mx-37,bky=my+188;
      s+=`<line x1="${mx}" y1="${my+164}" x2="${mx}" y2="${bky}" stroke="#475569" stroke-width="1.8"/>`;
      s+=b99Bucket(bkx,bky,74,58,q.step==='weigh'?ov:0,'小桶');
    }else{
      s+=`<line x1="${mx}" y1="${my+164}" x2="${bx+24}" y2="${by}" stroke="#475569" stroke-width="1.8"/>`;
      s+=b99Block(bx,by,48,52,Math.max(0,Math.min(1,(by+52-wy)/52)),R.obj);
      s+=b99Bucket(400,382,74,58,q.fill==='low'?ov*0.6:ov,'小桶');
      /* 只有丙「浸没并用小桶接水」这一步才画溢出的水；丁已经改成称桶了 */
      if(ov>0){
        for(let i=0;i<4;i++)s+=`<circle cx="${372+i*5}" cy="${spoutY+10+ov*40+i*7}" r="3" fill="#3b82f6" opacity="${0.35+ov*0.5}"/>`;
      }
      if(R.immersed)s+=b99Forces(bx+254,by+26,R);
    }
    s+=b99T(24,452,'甲 测空桶 → 乙 测物重 → 丙 浸没并用小桶接水 → 丁 称桶和水；F浮 = G排',10.5,'#475569');
    s+=b99T(24,470,q.fill==='low'?'溢水杯没装满：教材指出测得 G排 偏小，这一组留作误差对照':'水面与溢水口相平，物体要浸没在液体中；多次测量避免偶然性',10.5,q.fill==='low'?'#b45309':'#475569');
    return s;
  },'观察与记录（教材表格）',['G桶：'+R.bucket+' N','G物：'+R.G+' N','浸水示数 F1：'+R.Fshow+' N',
    'G总：'+R.total+' N','G排 = G总 − G桶：'+R.GdispMeasured+' N','F浮 = G物 − F1：'+R.Fweigh+' N',
    '溢水杯：'+(q.fill==='low'?'没装满（误差组）':'水面与溢水口相平'),'比一比 F浮 与 G排']);
}
"""

for name in ('_99_elements_block.js','mechanics-elements.js'):
    s = rd(name)
    a = s.index('function b99WeighRigPaint(')
    b = s.index("registerElement('b99WeighRig'")
    s = s[:a] + ENGINE_TEXT + s[b:]
    wr(name,s)
    print('rewrote three rig painters in',name)

ENGINE_PAIRS = [
    ("    V:q.body.V,bucket:B99_BUCKET,step:q.step,fill:q.fill,depth:q.depth,vPart:q.vPart};",
     "    V:q.body.V,bucket:B99_BUCKET,step:q.step,fill:q.fill,depth:q.depth,\n"
     "    depthName:q.depth==='deep'?'较深':'较浅',vPart:q.vPart};"),
    ("'（'+R.depth+'）：示数 '", "'（'+R.depthName+'）：示数 '"),
    ("    '浸没深度':q.depth,liquid:q.liquid,vPart:q.vPart,obj:q.obj,",
     "    '浸没深度':R.depthName,liquid:q.liquid,vPart:q.vPart,obj:q.obj,"),
]
for name in ('_99_engine_block.js','mechanics-engine.js'):
    s = rd(name); n = 0
    for old,new in ENGINE_PAIRS:
        if old in s: s = s.replace(old,new,1); n += 1
    assert n >= 2, (name,n)
    wr(name,s)
    print('fixed depth display in',name,'replacements',n)
print('FIX 99 FINAL DONE')
