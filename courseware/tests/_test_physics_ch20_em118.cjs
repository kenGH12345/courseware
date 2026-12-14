/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 第一百二十三节等价迁移：撤下拉／按钮归位后，判据读同一份 state.p 与画面锚点。
 * 第一百一十八节专项：参考《通电螺线管的磁场实验.html》优化「观察通电螺线管的磁场」，
 * 特别是表现层与元件实现。
 * 改前（_diag_118_gap 实测）：6 个 SELECT、8 个椭圆、6 条虚线、2 个磁针、
 *   无供电回路／端面小窗／安培定则卡／四处磁针 N 极方向表，画面是平面示意。
 * 改后：立体铜色 N 匝螺线管、4 层上下对称闭合青绿虚线磁感线、完整供电回路、
 *   教材「四周不同位置」4 个小磁针＋金色可拖探针、端面小窗、安培定则卡，
 *   两条有范围的滑杆与通断／换向／铁棒／画面标注控件，全部读内核一份 F.em118。
 * 判据覆盖：① 生成侧表现层与教材边界；② 内核纯函数；③ 真人界面逐格、网格、深链、反例。 */
const {chromium}=require('playwright');const {pathToFileURL}=require('url');
const I123=require('./_test_i123_bridge.cjs');
const path=require('path'),fs=require('fs');
global.window=global;
const M=require('../mechanics-engine.js');global.MechanicsEngine=M;
const HERE=__PROJECT_DIR__,f=n=>pathToFileURL(path.join(HERE,n)).href;
const topic=f('物理-电与磁.html'),rd=n=>fs.readFileSync(path.join(HERE,n),'utf8');
const addon=rd('_118_engine_block.js'),rig=rd('_118_rig_block.js'),blk=rd('_118_probe_block.js');
const host=rd('_97_host_block.js'),eng=rd('mechanics-engine.js'),els=rd('mechanics-elements.js');
const src=rd('力学实验台-分层源码.html'),engAdd=rd('_109_engine_block.js');
/* 只切 118 那一段元件层：整份 mechanics-elements.js 里别的课注释含「不给 μT 数值」等
 * 合法边界说明，不能拿来判 118 是否泄漏高中公式。 */
const rigInEls=els.slice(els.indexOf('/* ④ 观察通电螺线管的磁场'),
  els.indexOf('/* ⑤ 探究通电螺线管外部的磁场分布'));
const DELIVERIES=['力学实验台.html','力学-力与测量.html','力学-运动与力.html','力学-压强.html',
  '力学-浮力.html','力学-简单机械.html','物理-物态变化.html','物理-内能.html',
  '物理-长度与时间.html','物理-质量与密度.html','物理-热机.html','物理-电与磁.html',
  '物理-电磁波与通信.html'];
let pass=0,fail=0,pageErrs=[];
const ok=(name,cond,extra='')=>{if(cond){pass++;console.log('PASS '+name)}
  else{fail++;console.log('FAIL '+name+(extra?' | '+String(extra).slice(0,1800):''))}};
/* 按内核给的 8 条闭合贝塞尔磁感线求任一点最近切线的数学角与距离（都是 SVG 坐标）：
 * 用来判「公共可拖磁针的方向真的来自这一课画出来的磁感线」，不是另一套简化规则。 */
function tangentAt(field,px,py){
  let best=null,bd=Infinity;
  (field||[]).forEach(L=>{
    const m=L.d.match(/-?\d+(?:\.\d+)?/g).map(Number),
      segs=[[[m[0],m[1]],[m[2],m[3]],[m[4],m[5]]],[[m[4],m[5]],[m[6],m[7]],[m[8],m[9]]]];
    segs.forEach(seg=>{for(let i=0;i<=120;i++){
      const t=i/120,u=1-t,
        x=u*u*seg[0][0]+2*u*t*seg[1][0]+t*t*seg[2][0],
        y=u*u*seg[0][1]+2*u*t*seg[1][1]+t*t*seg[2][1],
        dx=2*u*(seg[1][0]-seg[0][0])+2*t*(seg[2][0]-seg[1][0]),
        dy=2*u*(seg[1][1]-seg[0][1])+2*t*(seg[2][1]-seg[1][1]),
        d=(x-px)**2+(y-py)**2;
      if(d<bd){bd=d;best={ang:(Math.atan2(-dy,dx)*180/Math.PI+360)%360,dist:Math.sqrt(d)}}
    }});
  });
  return best;
}
(async()=>{
  /* ---- 1. 生成侧：表现层、元件实现与教材边界 ---- */
  ok('1.1 内核冻结配置表：4 层场线／4 个观察位置／3 条安培定则／4 段因果链／两条滑杆范围／旧枚举兼容',
    /const EM118_SOLENOID=Object\.freeze\(/.test(addon)
    &&/layers:Object\.freeze\(\[20,40,60,80\]\)/.test(addon)
    &&/ranges:Object\.freeze\(/.test(addon)
    &&/marks:Object\.freeze\(\['all','field','current','none'\]\)/.test(addon)
    &&addon.includes("Object.freeze({key:'inside',label:'内部'")
    &&addon.includes("'拇指所指那端就是 N 极'")
    &&addon.includes("chain:Object.freeze(['闭合电路','线圈中有电流','周围产生磁场','小磁针发生偏转'])")
    &&addon.includes('legacy:Object.freeze({currentLevel:')
    &&Object.isFrozen(M.EM118_SOLENOID)&&M.EM118_SOLENOID.probes.length===4
    &&M.EM118_SOLENOID.rule.length===3&&M.EM118_SOLENOID.chain.length===4);
  ok('1.2 表现层几何全由内核纯函数算：场线／线圈／磁针／回路／端面／观察／帧注入都在一份里',
    ['em118World','em118FieldLines','em118Coil','em118Needles','em118Circuit','em118EndView',
     'em118Observation','em118Augment','em118CurrentTag']
      .every(k=>new RegExp('function '+k+'\\(').test(addon))
    &&/em118Augment\(kind,q,R,F\)/.test(eng)
    &&/EM118_SOLENOID,em118World/.test(eng)
    &&typeof M.em118Augment==='function'&&typeof M.em118FieldLines==='function'
    &&/if\(kind!=='solenoidField'\)return/.test(addon));
  ok('1.3 元件层整段重画：立体螺线管／4 层虚线／完整回路／四处磁针／端面／安培定则卡只读 F.em118',
    els.includes('data-em118-coil')&&els.includes('data-em118-field-line')
    &&els.includes('data-em118-circuit')&&els.includes('data-em118-needle')
    &&els.includes('data-em118-end')&&els.includes('data-em118-rule')
    &&els.includes('data-em118-inner')&&els.includes('data-em97-solenoid')
    &&/function em97SolenoidFieldRigPaint\(c,view\)/.test(els)
    &&/const F=em97Frame\('solenoidField',c,view\).*O=F\.em118\|\|\{\}/.test(els)
    &&els.includes('data-em111-field-line')&&els.includes('stroke-dasharray="6 4"')
    &&(els.match(/function em97SolenoidFieldRigPaint/g)||[]).length===1
    /* 120 节给公共场线画法加了可选的 note 文本（118 课不传＝原句），此处等价迁移到「定义＋本课三参调用」。 */
    &&/function em118FieldParts\(O,showMark,showField,note\)/.test(els)
    &&/em118FieldParts\(O,showFieldArrow,showField\)/.test(els)
    &&/em118CoilParts\(O,showCurrent,showMark,O\.closed\)/.test(els)
    &&/em118CircuitParts\(O,showCurrent,showMark\)/.test(els)
    &&/em118NeedleParts\(O,showMark\)/.test(els)
    &&/em118EndParts\(O,showMark\)/.test(els)
    &&/em118RuleCard\(O,showMark\)/.test(els));
  ok('1.4 放大复核六处纸白小底：四个小磁针标签／正面导线电流方向／铁棒标注／端面「从右端看」／两端极性大字不被虚线穿过',
    (rig.match(/fill="\$\{P\.surface\}" fill-opacity="0\.9[02]?"/g)||[]).length===6
    &&/data-em118-needle="\$\{n\.key\}"/.test(rig)
    &&/正面导线电流向\$\{O\.dir>0\?'下':'上'\}/.test(rig)
    &&/em118T\(G\.cx-78,G\.cy\+G\.R\*0\.34,'铁棒'/.test(rig)
    &&rig.indexOf('<rect x="${em97P(n.x-34)}"')<rig.indexOf('em118T(n.x,n.y+27'),
    JSON.stringify({pads:(rig.match(/fill="\$\{P\.surface\}" fill-opacity="0\.9[02]?"/g)||[]).length,
      needle:/data-em118-needle="\$\{n\.key\}"/.test(rig),
      padsRegex:(rig.match(/fill="\$\{P\.surface\}" fill-opacity="0\.9[02]?"/g)||[]).length,
      front:/正面导线电流向\$\{O\.dir>0\?'下':'上'\}/.test(rig),
      iron:/em118T\(G\.cx-78,G\.cy\+G\.R\*0\.34,'铁棒'/.test(rig),
      order:rig.indexOf('<rect x="${em97P(n.x-34)}"')<rig.indexOf('em118T(n.x,n.y+27')}));
  ok('1.4b 公共可拖磁针接进本课磁感线帧：内核一份 probe（世界坐标／像素／角度），109 工具条同源',
    /function em118FieldGeometry\(/.test(addon)&&/function em118FieldDirection\(/.test(addon)
    &&/probeK:3\.5\/1\.93/.test(addon)
    &&/probe:Object\.freeze\(\{x:pw\.x,y:pw\.y,k:pk,pix:Object\.freeze\(ppix\),angle:pangle\}\)/.test(addon)
    &&/F\.em109\.deviceLines=\[\{x:pw\.x,y:pw\.y,a:pangle/.test(addon)
    &&/const PROBE=O\.probe\|\|null/.test(rig)&&/s\+=em97ProbeParts\(px,py,pa,''\)/.test(rig)
    &&/em97DeviceFieldParts\(F,G\.cx,G\.cy,G\.scale\)/.test(rig)
    &&/state\.exp==='solenoidField'&&E\.emFrame/.test(rd('_109_explore_block.js'))
    &&/em118FieldGeometry\(strength\)/.test(addon)
    &&/em118FieldDirection\(u,v,dir,closed,geomag,strength\)/.test(addon)
    &&/em118FieldDirection\(pw\.x,pw\.y,dir,closed,q\.geomag,strength\)/.test(addon)
    &&/em118FieldGeometry\(strength\)\.forEach/.test(addon)
    /* 第一百一十九节等价迁移：导出表在 em118Strength 后多挂了层距纯函数 */
    &&/em118FieldGeometry,em118FieldDirection,em118Strength,em118LayerOffsets,em118Augment/.test(eng));
  ok('1.5 宿主配置化：两条有范围的滑杆＋通断／铁棒／画面标注，旧 8/16 匝下拉已撤',
    host.includes("defaults:{turns:8,current:'ccw',show:'needles',step:'needle',geomag:'off',showField:'on'")
    &&host.includes("power:'on',currentLevel:1,core:'air',marks:'all',probeKey:'custom'")
    &&host.includes("key:'turns',label:'线圈匝数（示意，滑杆）',min:6,max:18,step:1")
    &&host.includes("key:'currentLevel',label:'电流大小（示意，滑杆）',min:0.5,max:1.5,step:0.1")
    &&host.includes("key:'power',label:'电路（教材用开关短时通电）'")
    &&host.includes("key:'core',label:'管内（教材：为使磁场加强，可插入铁棒）'")
    &&host.includes("key:'marks',label:'画面标注'")
    &&!host.includes("key:'turns',label:'线圈匝数（只作强弱示意）'")
    &&host.includes('点画面里四个小磁针之一'));
  ok('1.5b 强弱示意是生成侧一帧一份：冻结三档配置＋纯函数＋画面等级条，不给数值',
    /strength:Object\.freeze\(\{/.test(addon)&&/grades:Object\.freeze\(\[/.test(addon)
    &&/function em118Strength\(level,turns,core\)/.test(addon)
    &&/strength=em118Strength\(level,turns,core\)/.test(addon)
    &&/function em118LayerOffsets\(strength\)/.test(addon)
    &&/em118LayerOffsets\(S\)\.forEach/.test(addon)
    /* 第一百一十九节等价迁移：强弱改由「同一范围里疏密」表达，层距与场线共用一份纯函数 */
    &&/function em118StrengthBar\(O,showMark\)/.test(rig)
    &&/data-em118-strength-cell="\$\{on\?1:0\}"/.test(rig)
    &&/data-em118-strength-note="疏密示意强弱，条数不是实测数据"/.test(rig)
    &&/s\+=em118StrengthBar\(O,showMark\)/.test(rig)
    &&/em118Strength,em118LayerOffsets,em118Augment/.test(eng)
    &&!/μT|(?<![A-Za-z])B=|相对强度|场强读数/.test(rig));
  ok('1.6 13 份交付同源、分层源码 LF，独立交互块只在画面里接管四位置、右栏不做注入',
    !src.includes('\r\n')&&DELIVERIES.length===13
    &&DELIVERIES.every(n=>{const s=rd(n);return s.includes('EM118_SOLENOID')
      &&s.includes('data-em118-coil')&&s.includes('__EM118__')
      &&s.includes('key:\'turns\',label:\'线圈匝数（示意，滑杆）\'')})
    &&/const R118=EM118_SOLENOID\.ranges/.test(eng)
    &&engAdd.split('\n').some(l=>l.includes('linkKeys:')&&l.includes("'probeKey'],"))
    &&/board\.addEventListener\('pointerdown'/.test(blk)
    &&/\},true\);/.test(blk)
    &&/PRESETS=\{right:\[1\.93,0\],left:\[-1\.93,0\],above:\[0,1\.13\],inside:\[0,0\]\}/.test(blk)
    &&!/em118Panel|data-em118-task|data-em118-quiz|createElement\('div'\)/.test(blk)
    &&src.includes('__EM118__')&&src.includes('第一百一十八节：通电螺线管四个观察位置'),
    JSON.stringify({lf:!src.includes('\r\n'),r118:/const R118=EM118_SOLENOID\.ranges/.test(eng),
      keys:engAdd.split('\n').some(l=>l.includes('linkKeys:')&&l.includes("'probeKey'],")),
      board:/board\.addEventListener\('pointerdown'/.test(blk),cap:/\},true\);/.test(blk),
      presets:/PRESETS=\{right:\[1\.93,0\],left:\[-1\.93,0\],above:\[0,1\.13\],inside:\[0,0\]\}/.test(blk),
      noPanel:!/em118Panel|data-em118-task|data-em118-quiz|createElement\('div'\)/.test(blk),
      srcApi:src.includes('__EM118__'),mark:src.includes('第一百一十八节：通电螺线管四个观察位置')}));
  ok('1.7 教材边界：安培定则／四周磁针／外部 N→S 内部 S→N／插入铁棒只作加强，不搬高中定量式',
    addon.includes('用右手握住螺线管')&&addon.includes('为使磁场加强，可以在螺线管中插入一根铁棒')
    &&addon.includes('外部 N→S、内部 S→N')
    &&rig.includes('安培定则：四指顺电流，拇指指 N 极')
    &&rig.includes('磁感线（虚线，假想）')
    /* 第一百一十九节等价迁移：观察卡行改成说清「疏密示意、不数条数」，边界不变 */
    &&rig.includes('线越密＝越强（示意，不数条数）')
    &&rig.includes('条数不是实测数据')
    &&!/μT|μ₀I|tan α|(?<![A-Za-z])B=|EARTH_FIELD|strengthRead|磁饱和|长螺线管近似/.test(rig)
    &&!/μT|μ₀I|tan α|(?<![A-Za-z])B=|EARTH_FIELD|strengthRead/.test(rigInEls)
    &&!/A 数值读数|场强读数|相对强度/.test(rig.replace(/不搬|不量场强/g,''))
    &&!/μT|μ₀I|tan α|B=/.test(M.EM_TEXTBOOK.solenoidField||''),
    JSON.stringify({ruleAn:addon.includes('用右手握住螺线管'),
      ironText:addon.includes('为使磁场加强，可以在螺线管中插入一根铁棒'),
      ns:addon.includes('外部 N→S、内部 S→N'),card:rig.includes('安培定则：四指顺电流，拇指指 N 极'),
      dashed:rig.includes('磁感线（虚线，假想）'),scale:rig.includes('强弱只作示意，不量场强'),
      hiRig:/μT|μ₀I|tan α|(?<![A-Za-z])B=|EARTH_FIELD|strengthRead|磁饱和|长螺线管近似/.test(rig),
      hiEls:/μT|μ₀I|tan α|(?<![A-Za-z])B=|EARTH_FIELD|strengthRead/.test(rigInEls),
      readings:/A 数值读数|场强读数|相对强度/.test(rig.replace(/不搬|不量场强/g,'')),
      tb:/μT|μ₀I|tan α|B=/.test(M.EM_TEXTBOOK.solenoidField||'')}));

  /* ---- 2. 内核：一份帧的纯函数 ---- */
  const P=(p)=>M.emParams('solenoidField',p||{}),F=(p)=>M.emFrame('solenoidField',p||{},null);
  ok('2.1 参数净化：匝数 6..18 取整、电流档 0.5..1.5、越界与旧枚举都落回等价数值',
    P({turns:99,currentLevel:-3}).turns===18&&P({turns:99,currentLevel:-3}).currentLevel===0.5
    &&P({turns:-5,currentLevel:88}).turns===6&&P({turns:-5,currentLevel:88}).currentLevel===1.5
    &&P({turns:'x',currentLevel:'y'}).turns===8&&P({turns:'x',currentLevel:'y'}).currentLevel===1
    &&P({turns:'16',currentLevel:'large'}).turns===16&&P({turns:'8',currentLevel:'small'}).currentLevel===0.7
    &&P({turns:12.6}).turns===13&&P({}).power==='on'&&P({}).core==='air'&&P({}).marks==='all');
  ok('2.2 4 层上下对称闭合场线：8 条都带方向箭头，随电流档变粗变深、换向翻箭头、断电归零',
    (()=>{const a=F({}).em118,b=F({currentLevel:1.5}).em118;
      return a.field.length===8&&a.field.filter(x=>x.side==='top').length===4
        &&a.field.every(x=>x.d.includes(' Q ')&&x.arrow&&x.d.startsWith('M 462 236'))
        &&b.field[0].alpha>a.field[0].alpha&&b.field[0].width>a.field[0].width
        &&a.field[0].arrow.x1>a.field[0].arrow.x2
        &&F({current:'cw'}).em118.field[0].arrow.x1<F({current:'cw'}).em118.field[0].arrow.x2
        &&F({power:'off'}).em118.field.length===0&&F({power:'off'}).em118.inner.show===false;})()
    &&M.em118FieldLines(1,1,false).length===0);
  ok('2.3 立体线圈：n 匝与滑杆同源、每 3 匝一个正面电流箭头、铁芯变色、换向翻绕线箭头',
    (()=>{const a=F({turns:8}).em118.coil,b=F({turns:18}).em118.coil;
      const c=F({core:'iron'}).em118.coil,d=F({current:'cw'}).em118.coil;
      return a.n===8&&a.turns.length===8&&b.n===18&&b.turns.length===18
        &&a.turns.every(t=>t.rx>0&&t.ry===38)
        &&a.turns.filter(t=>t.arrow).length>=3
        &&a.turns[1].arrow.y2>a.turns[1].arrow.y1
        &&d.turns[1].arrow.y2<d.turns[1].arrow.y1
        &&!a.core&&a.fill==='#f4f5ef'&&c.core&&c.fill==='#aebdc3';})()
    &&M.em118Coil(6,1,false).n===6&&M.em118Coil(99,1,false).n===18);
  ok('2.4 教材「四周不同位置」四处磁针方向：右端 N 时正上方向左、余三处向右；换向全反；断电指北',
    (()=>{const a=F({}).em118.needles,b=F({current:'cw'}).em118.needles,c=F({power:'off'}).em118.needles;
      return a.length===4&&a.map(x=>x.key).join(',')==='right,left,above,inside'
        &&a[0].angle===0&&a[1].angle===0&&a[2].angle===180&&a[3].angle===0
        &&b.every((x,i)=>x.angle===(a[i].angle+180)%360)
        &&c.every(x=>x.angle===90&&x.note==='指北（地磁）')
        &&a.every(x=>x.line&&x.label&&typeof x.x==='number');})());
  ok('2.5 完整供电回路与端面小窗：闭合才有 4 个电流箭头，＋－／极性／绕向随换向翻',
    (()=>{const a=F({}).em118,b=F({current:'cw'}).em118,c=F({power:'off'}).em118;
      return a.circuit.closed&&a.circuit.arrows.length===4&&a.circuit.plusRight
        &&!b.circuit.plusRight&&b.endView.winding==='顺时针'&&b.endView.pole==='S 极'
        &&a.endView.winding==='逆时针'&&a.endView.pole==='N 极'
        &&c.circuit.arrows.length===0&&c.endView.pole===''
        &&a.poleR==='N'&&a.poleL==='S'&&b.poleR==='S'&&b.poleL==='N';})());
  ok('2.6 观察语／因果链／标题／观察卡读同一份帧，且不给高中定量标尺',
    (()=>{const a=F({}).em118,b=F({power:'off'}).em118,c=F({core:'iron',currentLevel:1.3}).em118;
      return a.chainOn===4&&a.title==='通电，右端为 N 极'
        &&a.observation.includes('右端为 N 极')&&a.observation.includes('外部磁感线由 N 回到 S')
        &&a.rule.length===3&&a.currentTag==='中等'
        &&b.chainOn===0&&b.observation.includes('断电后螺线管磁场消失')
        &&c.currentTag==='较大'&&c.core&&c.observation.includes('为使磁场加强')
        &&!/μT|μ₀I|tan α|B=|\d+\.\d+ A|相对强度/.test(a.observation+c.observation);})()
    &&F({}).statusText.includes('匝数只用来看强弱示意'));

  ok('2.7 磁感线方向函数：默认点取最近切线、上方外侧向左、两端与管内沿轴、换向翻转、断电无确定方向',
    (()=>{const D=(u,v,dir,cl,g)=>M.em118FieldDirection(u,v,dir,cl,g),
      k=M.EM118_SOLENOID.layout.probeK,dx=-1.6*k,dy=-1.5*k;
      return M.em118FieldGeometry().length===16
        &&M.em118FieldGeometry().every(s=>s.length===3)
        &&Math.abs(D(dx,dy,1,true,'off')-152.5)<3
        &&D(0,2.05,1,true,'off')===180
        &&D(3.5,0,1,true,'off')===0&&D(-3.5,0,1,true,'off')===0
        &&D(0,0,1,true,'off')===0&&D(0,0,-1,true,'off')===180
        &&Math.abs(((D(dx,dy,-1,true,'off')-D(dx,dy,1,true,'off'))+360)%360-180)<3
        &&D(dx,dy,1,false,'off')===null&&D(dx,dy,1,false,'on')===90
        &&D(3.5,0,1,true,'on')>0&&D(3.5,0,1,true,'on')<90;})());

  ok('2.8 强弱分档：默认中等与改前虚线完全一致，电流／匝数／铁棒任一项单独变化都看得出来',
    (()=>{const S=(l,t,c)=>M.em118Strength(l,t,c),F=(p)=>M.emFrame('solenoidField',p||{},null),
      d=S(1,8,false);
      return d.grade===1&&d.tag==='中等'&&d.layers===4&&d.width===2&&d.alpha===0.54
        &&Object.isFrozen(d)&&Object.isFrozen(M.EM118_SOLENOID.strength.grades)
        &&M.EM118_SOLENOID.strength.grades.length===3
        &&S(0.5,8,false).grade===0&&S(1.5,8,false).grade===2
        &&S(1,6,false).grade===0&&S(1,18,false).grade===2
        &&S(1,8,true).grade===2&&S(0.5,6,false).grade===0&&S(1.5,18,true).grade===2
        &&F({currentLevel:0.5}).em118.field.length===4&&F({}).em118.field.length===8
        &&F({currentLevel:1.5}).em118.field.length===12&&F({power:'off'}).em118.field.length===0
        /* 条数随档严格递增，但最外层恒在 80px：档位只改疏密、不改磁场范围 */
        &&M.em118LayerOffsets(d).join()==='20,40,60,80'
        &&M.em118LayerOffsets(S(0.5,8,false)).join()==='40,80'
        &&M.em118LayerOffsets(S(1.5,8,false)).join()==='13.3,26.7,40,53.3,66.7,80'
        &&[0.5,1,1.5].every(l=>F({currentLevel:l}).em118.layerOffsets.join()
          ===M.em118LayerOffsets(F({currentLevel:l}).em118.strength).join())
        &&[0.5,1,1.5].every(l=>M.em118FieldGeometry(F({currentLevel:l}).em118.strength).length
          ===F({currentLevel:l}).em118.field.length*2)
        &&F({currentLevel:1.5}).em118.field[0].width>F({}).em118.field[0].width
        &&F({currentLevel:0.5}).em118.field[0].alpha<F({}).em118.field[0].alpha
        &&F({currentLevel:1.5}).em118.strength.tag==='较强'
        &&!/μT|(?<![A-Za-z])B=|相对强度/.test(JSON.stringify(F({}).em118.strength));})());

  /* ken哥 追问「是不是加磁场线的数量代表强弱比较合适」：按外部证据回补后，
   * 教材说的是「相对疏密程度表示强弱」（人教社教学设计／人教版 20.1 配套提纲），
   * 科普中国另提醒「画几条没有标准答案，数线数不出磁场强度」。
   * 所以三档在同一片区域里等间距 2/4/6 层，最外层不动、上下对称、不相交，
   * 并在画面明写「越密＝越强（示意）」「条数不是实测数据」，不把数线当定量结论。 */
  ok('2.9 疏密＝强弱：三档条数 4/8/12 严格递增、最外圈恒 80px、上下对称、等间距不相交，不进记录表与结论',
    (()=>{const F=(p)=>M.emFrame('solenoidField',p||{},null).em118,
      A=[F({currentLevel:0.5}),F({}),F({currentLevel:1.5})],G=M.EM118_SOLENOID.layout;
      const ys=f=>[...new Set(f.field.map(L=>+L.d.match(/-?\d+(?:\.\d+)?/g)[3]))].sort((a,b)=>a-b),
        off=f=>f.layerOffsets;
      return A.map(a=>a.field.length).join()==='4,8,12'
        &&A.every(a=>a.field.length===a.strength.layers*2
          &&a.field.every(L=>L.d.startsWith('M '+G.circuit.right+' '+G.cy))
          &&new Set(a.field.map(L=>L.side)).size===2)
        /* 最外层上下都恒在 cy-R-80 / cy+R+80 */
        &&A.every(a=>ys(a)[0]===G.cy-G.R-G.layerMax
          &&ys(a)[ys(a).length-1]===G.cy+G.R+G.layerMax)
        /* 每层上下对称、层内等间距，故任意两条不相交 */
        &&A.every(a=>{const o=off(a),step=o.length>1?o[1]-o[0]:0;
          return o.every((v,i)=>i===0||Math.abs((v-o[i-1])-step)<0.2)
            &&a.field.filter(L=>L.side==='top').length===o.length
            &&a.field.filter(L=>L.side==='bottom').length===o.length
            &&step>a.strength.width;})
        &&A.every(a=>a.observation&&!/条数|几根|4 条|8 条|12 条|相对强度|μT/.test(a.observation))
        &&A.every(a=>a.chainOn===4)
        &&F({power:'off'}).field.length===0;})());

  ok('2.10 公共可拖磁针方向随当前档画出的线集算：档位换了线集就换，且每档贴合该档最近切线',
    (()=>{const F=(p)=>M.emFrame('solenoidField',p||{},null).em118,
      A=[F({currentLevel:0.5}),F({}),F({currentLevel:1.5})],
      k=M.EM118_SOLENOID.layout.probeK,
      probes=[[-1.6,-1.5],[1.2,-1],[-0.5,-1.1],[0,-1.2]],
      ang=(a,u,v)=>M.em118FieldDirection(u*k,v*k,1,true,'off',a.strength),
      near=(a,u,v)=>tangentAt(a.field,M.em118World(u*k,v*k,M.EM118_SOLENOID).x,
        M.em118World(u*k,v*k,M.EM118_SOLENOID).y);
      return A.every(a=>probes.every(([u,v])=>{
        const d=ang(a,u,v),t=near(a,u,v),raw=(t.ang+180)%360;
        return Math.abs(d-t.ang)<6||Math.abs(d-raw)<6;}))
        /* 至少有一处三档角度不全相同，证明没写死一份 4 层线集 */
        &&probes.some(([u,v])=>new Set(A.map(a=>ang(a,u,v))).size>1)
        /* 换向、断电、地磁这些老规矩不受影响 */
        &&Math.abs(((M.em118FieldDirection(-1.6*k,-1.5*k,-1,true,'off',A[1].strength)
          -M.em118FieldDirection(-1.6*k,-1.5*k,1,true,'off',A[1].strength))+360)%360-180)<3
        &&[A[0],A[2]].every(a=>M.em118FieldDirection(0,0,1,false,'off',a.strength)===null);})());

  /* ---- 3. 真人界面逐格 ---- */
  const br=await chromium.launch();
  const ctx=await br.newContext({viewport:{width:1440,height:1050}});
  await ctx.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
  const p=await ctx.newPage();
  p.on('pageerror',e=>pageErrs.push(e.message));
  p.on('console',m=>{if(m.type()==='error')pageErrs.push(m.message)});
  const open=async u=>{await p.goto(u);await p.waitForTimeout(560)};
  const snap=()=>p.evaluate(()=>{
    const q=s=>document.querySelector(s),b=q('#board'),
      box=e=>{if(!e)return null;const r=e.getBoundingClientRect();
        return {x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height)}};
    const ts=[...b.querySelectorAll('text')].map(t=>({s:t.textContent.trim(),b:t.getBBox()})).filter(x=>x.s),
      hit=[];
    for(let i=0;i<ts.length;i++)for(let j=i+1;j<ts.length;j++){
      const a=ts[i].b,c=ts[j].b,w=Math.min(a.x+a.width,c.x+c.width)-Math.max(a.x,c.x),
        h=Math.min(a.y+a.height,c.y+c.height)-Math.max(a.y,c.y);
      if(w>1&&h>1)hit.push(ts[i].s+' × '+ts[j].s);}
    const scene=q('[data-em97-scene="solenoidField"]'),card=q('#board [data-e85-card]'),
      rule=q('[data-em118-rule]'),side=q('#inquirySide');
    return {exp:state.exp,p:{...state.p},
      scene:{closed:scene?.getAttribute('data-em118-closed'),dir:scene?.getAttribute('data-em118-dir'),
        marks:scene?.getAttribute('data-em118-marks'),chain:scene?.getAttribute('data-em118-chain'),
        poleR:scene?.getAttribute('data-em97-pole-r'),poleL:scene?.getAttribute('data-em97-pole-l')},
      parts:{turns:+q('[data-em118-coil]')?.getAttribute('data-em118-turns'),
        core:q('[data-em118-coil]')?.getAttribute('data-em118-core'),
        ellipses:b.querySelectorAll('[data-em118-coil] ellipse').length,
        lines:b.querySelectorAll('[data-em118-field-line]').length,
        dashed:b.querySelectorAll('[data-em118-field-line][stroke-dasharray="6 4"]').length,
        allFieldLines:b.querySelectorAll('[data-em111-field-line]').length,
        inner:!!q('[data-em118-inner]'),innerDir:q('[data-em118-inner]')?.getAttribute('data-em118-inner-dir'),
        arrows:b.querySelectorAll('[data-em118-arrow]').length,
        circuitClosed:q('[data-em118-circuit]')?.getAttribute('data-em118-circuit-closed'),
        needles:[...b.querySelectorAll('[data-em118-needle]')].map(n=>({
          key:n.getAttribute('data-em118-needle'),angle:+n.getAttribute('data-em118-needle-angle'),
          note:n.getAttribute('data-em118-needle-note'),pad:!!n.querySelector('rect'),
          x:+n.querySelector('circle')?.getAttribute('cx'),y:+n.querySelector('circle')?.getAttribute('cy')})),
        probeDetail:(()=>{const h=q('#board [data-em109-hit]'),nd=q('#board [data-em97-needle]'),
          dl=q('[data-em110-field-line]'),nt=q('[data-em118-probe-note]');
          return {hit:!!h,pix:{x:+h?.getAttribute('cx'),y:+h?.getAttribute('cy')},
            angle:+nd?.getAttribute('data-em97-needle-angle'),
            note:nt?.getAttribute('data-em118-probe-text'),tool:q('#em109Angle')?.textContent,
            deviceLine:dl?{x1:+dl.getAttribute('x1'),y1:+dl.getAttribute('y1'),
              x2:+dl.getAttribute('x2'),y2:+dl.getAttribute('y2')}:null};})(),
        endPole:q('[data-em118-end]')?.getAttribute('data-em118-end-pole'),
        ruleDir:rule?.getAttribute('data-em118-rule-dir'),
        ruleText:(rule?.textContent||'').replace(/\s+/g,' '),
        probe:!!q('[data-em109-hit]'),probeLabel:(q('[data-em109-hit]')?.textContent||'').trim(),
        strength:(()=>{const n=q('[data-em118-strength]');
          return {grade:+n?.getAttribute('data-em118-strength-grade'),
            tag:n?.getAttribute('data-em118-strength-tag'),
            bars:+n?.getAttribute('data-em118-strength-bars'),
            lines:+n?.getAttribute('data-em118-strength-lines'),
            note:n?.getAttribute('data-em118-strength-note'),
            lit:n?[...n.querySelectorAll('[data-em118-strength-cell="1"]')].length:0,
            text:(n?.textContent||'').replace(/\s+/g,''),
            width:+q('[data-em118-field-line]')?.getAttribute('stroke-width'),
            alpha:+q('[data-em118-field-line]')?.getAttribute('opacity')};})(),
        cardText:(card?.textContent||'').replace(/\s+/g,' '),card:box(card),rule:box(rule),
        status:box(q('#board [data-e85-status]'))},
      ranges:Object.fromEntries([...document.querySelectorAll('#controls input[type=range][data-key]')]
        .map(n=>[n.dataset.key,{min:+n.min,max:+n.max,step:+n.step,value:+n.value,
          readout:q('#v-'+n.dataset.key)?.textContent.trim()}])),
      selects:Object.assign(Object.fromEntries([...document.querySelectorAll('#controls select[data-key]')]
        .map(n=>[n.dataset.key,n.value])),
        /* 123 节：通断下拉搬进画面，值仍写同一份 state.p；画面开关文字一起验同源。 */
        {power:state.p.power,sw:(q('#board [data-em97-switch-hit]')?.textContent||'').replace(/\s+/g,' ').trim()}),
      side:{title:side?.querySelector('h3')?.textContent.trim(),box:box(side),
        children:[...side.children].map(x=>x.id||x.tagName)},
      api:window.__EM118__?window.__EM118__.frame():null,
      hit,texts:ts.map(x=>x.s),statusText:q('#status')?.textContent||''};
  });
  const slide=async(k,v)=>{await p.$eval('#controls input[type=range][data-key="'+k+'"]',
    (n,x)=>{n.value=String(x);n.dispatchEvent(new Event('input',{bubbles:true}))},v);
    await p.waitForTimeout(180)};
  const pick=async(k,v)=>{if(await I123(p,k,v)){await p.waitForTimeout(210);return}await p.selectOption('#controls select[data-key="'+k+'"]',v);await p.waitForTimeout(200)};

  await open(topic+'?exp=solenoidField');let s=await snap();
  ok('3.1 默认首屏把参考作品表现层搬进来了：8 条闭合虚线／8 匝椭圆／回路／4 磁针／端面／安培定则卡，0 相压 0 页面错误',
    s.exp==='solenoidField'&&s.parts.lines===8&&s.parts.dashed===8&&s.parts.allFieldLines===10
    &&s.parts.inner&&s.parts.turns===8&&s.parts.ellipses===8
    &&s.parts.circuitClosed==='1'&&s.parts.needles.length===4
    &&s.parts.needles.every(n=>n.pad)&&s.parts.probe
    &&s.parts.endPole==='N 极'&&s.parts.ruleText.includes('安培定则')
    &&s.parts.cardText.includes('小磁针：4 处不同位置')
    &&s.scene.poleR==='N'&&s.scene.chain==='4'
    &&s.side.title==='做中学 · 三步'&&s.side.box.w===300&&s.side.children.includes('inquirySteps')
    &&s.parts.card.x===s.parts.rule.x&&s.parts.rule.y>=s.parts.card.y+s.parts.card.h
    &&s.hit.length===0,JSON.stringify([s.parts,s.scene,s.side,s.hit]));
  ok('3.2 两条有范围的滑杆、中文回显与 5 个新控件都在，旧两档匝数下拉不剩',
    Object.keys(s.ranges).join(',')==='turns,currentLevel'
    &&s.ranges.turns.min===6&&s.ranges.turns.max===18&&s.ranges.turns.step===1
    &&s.ranges.currentLevel.min===0.5&&s.ranges.currentLevel.max===1.5&&s.ranges.currentLevel.step===0.1
    &&s.ranges.turns.readout==='8 匝（示意）'&&s.ranges.currentLevel.readout==='1.0 · 中等'
    &&s.selects.power==='on'&&s.selects.core==='air'&&s.selects.marks==='all'
    &&s.selects.current==='ccw'&&s.selects.showField==='on');
  /* 匝数滑杆每档都真改画面、观察卡、状态栏 */
  const tsweep=[];
  for(const v of [6,8,12,18]){await slide('turns',v);const x=await snap();
    tsweep.push([v,x.parts.turns,x.parts.ellipses,x.ranges.turns.readout,
      x.parts.cardText.includes('匝数：'+v),x.statusText.includes(v+' 匝'),x.hit.length]);}
  ok('3.3 匝数滑杆 6／8／12／18 四档：椭圆数、观察卡、状态栏、内核帧同源，每档 0 相压',
    tsweep.every(r=>r[1]===r[0]&&r[2]===r[0]&&r[4]&&r[5]&&r[6]===0)
    &&tsweep[3][3]==='18 匝（示意）'&&tsweep[0][3]==='6 匝（示意）',JSON.stringify(tsweep));
  /* 电流档滑杆 5 档 */
  const csweep=[];
  for(const v of [0.5,0.8,1,1.2,1.5]){await slide('currentLevel',v);const x=await snap();
    csweep.push([v,x.ranges.currentLevel.readout,x.api.currentTag,
      x.parts.cardText.includes('电流大小：'+x.api.currentTag+'（示意）'),
      x.api.field[0].width,x.api.field[0].alpha,x.hit.length]);}
  ok('3.4 电流大小滑杆 5 档连续可调：场线示意粗细/深浅单调、中文回显与观察卡同源、0 相压',
    csweep.every(r=>r[3]&&r[6]===0)
    &&csweep.every((r,i)=>i===0||r[4]>=csweep[i-1][4]&&r[5]>=csweep[i-1][5])
    &&csweep[0][1]==='0.5 · 较小'&&csweep[2][1]==='1.0 · 中等'&&csweep[4][1]==='1.5 · 较大'
    &&csweep[4][4]>csweep[0][4],JSON.stringify(csweep));
  await slide('turns',8);await slide('currentLevel',1);
  await pick('power','off');s=await snap();
  ok('3.5 断开开关：场线／内部线／回路电流箭头归零，四磁针指北，端面不标 N/S，观察卡与内核帧同源，0 相压',
    s.parts.lines===0&&!s.parts.inner&&s.parts.circuitClosed==='0'
    &&s.api.circuit.arrows.length===0
    &&s.parts.needles.every(n=>n.angle===90&&n.note==='指北（地磁）')
    &&s.parts.endPole===''&&s.scene.chain==='0'
    &&s.parts.cardText.includes('电路：断电')
    &&s.parts.cardText.includes('右端极性：断电不标')&&s.parts.cardText.includes('左端极性：断电不标')
    &&s.api.observation.includes('断电后螺线管磁场消失')
    &&s.texts.some(t=>t.includes('开关断开'))&&s.texts.some(t=>t.includes('未通电：暂不标注'))
    &&s.hit.length===0,JSON.stringify([s.parts,s.texts.filter(t=>t.includes('开关')||t.includes('未通电')),s.hit]));
  await pick('power','on');await pick('current','cw');s=await snap();
  ok('3.6 改电流环绕方向：N/S 极性、四处磁针、场线箭头、电源＋－、端面小窗、安培定则卡全跟着翻',
    s.scene.poleR==='S'&&s.scene.poleL==='N'&&s.scene.dir==='-1'
    &&s.parts.needles[0].angle===180&&s.parts.needles[2].angle===0
    &&s.parts.innerDir==='-1'&&s.parts.endPole==='S 极'&&s.parts.ruleDir==='-1'
    &&s.parts.ruleText.includes('从右端看顺时针 → 这端是 S 极')
    &&s.parts.cardText.includes('环绕电流：顺时针')
    &&s.parts.cardText.includes('右端极性：S')
    &&s.hit.length===0,JSON.stringify([s.scene,s.parts,s.hit]));
  await pick('core','iron');s=await snap();
  ok('3.7 插入铁棒：铁棒变色与画面「铁棒」标注可见、观察卡写「插入铁棒」、教材只说加强磁场',
    s.parts.core==='iron'&&s.api.core&&s.texts.includes('铁棒')
    &&s.parts.cardText.includes('管内：插入铁棒')
    &&s.api.observation.includes('为使磁场加强')
    &&!s.texts.some(t=>/磁饱和|磁导率|相对磁导/.test(t))&&s.hit.length===0);
  await pick('core','air');await pick('current','ccw');
  const mk=[];
  for(const v of ['all','field','current','none']){await pick('marks',v);const x=await snap();
    mk.push([v,x.scene.marks,x.parts.arrows,
      x.texts.includes('安培定则：四指顺电流，拇指指 N 极'),
      x.texts.some(t=>t.includes('用右手握住螺线管')),
      x.parts.lines,x.parts.ellipses,x.hit.length,
      /* 第一百一十九节等价迁移：标注补「越密＝越强（示意）」，收短到电源竖线左侧，
       * 教材「内部 S→N」仍由观察卡那行与管内虚线箭头承担，不重复写成长串。 */
      x.texts.some(t=>t.includes('外部 N→S')&&t.includes('越密＝越强（示意）'))]);}
  ok('3.8 画面标注四档：全部有方向箭头与三条定则文字；只看磁感线仍留箭头与虚线标注、都不标才收干净，装置与虚线不被收掉',
    mk[0][2]>mk[1][2]&&mk[0][2]>mk[2][2]&&mk[1][2]>mk[3][2]&&mk[2][2]>mk[3][2]
    &&mk[1][8]&&!mk[3][8]
    &&mk[0][4]&&!mk[1][4]&&!mk[2][4]&&!mk[3][4]
    &&mk.every(r=>r[5]===8&&r[6]===8&&r[7]===0&&r[1]===r[0]&&r[3]),
    JSON.stringify(mk));
  await pick('marks','all');
  /* 点四个小磁针：金色探针换到对应教材观察位置 */
  const clicks=[];
  for(const k of ['right','left','above','inside']){
    /* 磁针中心有一颗 r=2.6 的小圆会拦住 locator 命中测试，按包围盒中心发真实鼠标事件；
     * 宿主 .comp 的捕获阶段 stopPropagation 由 118 独立块的 #board 捕获监听接管。 */
    const bb=await p.locator('[data-em118-needle="'+k+'"] circle').first().boundingBox();
    await p.mouse.click(bb.x+bb.width/2,bb.y+bb.height/2);await p.waitForTimeout(180);
    const x=await snap();clicks.push([k,x.p.probeKey,+x.p.x,+x.p.y,x.api.probeKey,x.hit.length,x.hit]);
  }
  ok('3.9 点画面里四个小磁针：金色可拖探针真的换到该处、probeKey 与帧同源、0 相压',
    clicks.every(r=>r[0]===r[1]&&r[1]===r[4]&&r[5]===0)
    &&clicks[0][2]>0&&clicks[1][2]<0&&clicks[2][3]>0&&clicks[3][2]===0&&clicks[3][3]===0,
    JSON.stringify(clicks));
  /* 全范围网格：匝数 3 档 × 电流档 3 档 × 通断 2 × 铁棒 2 × 换向 2 = 72 组 */
  let grid=[];
  for(const pw of ['on','off'])for(const cr of ['air','iron'])for(const cu of ['ccw','cw'])
    for(const tv of [6,12,18])for(const lv of [0.5,1,1.5]){
      await p.evaluate(([pw,cr,cu,tv,lv])=>{const A=window.__EM118__;
        A.set('power',pw);A.set('core',cr);A.set('current',cu);A.set('turns',tv);A.set('currentLevel',lv);},
        [pw,cr,cu,tv,lv]);
      const x=await snap();
      grid.push([pw,cr,cu,tv,lv,x.hit.length,
        x.parts.turns===tv&&x.parts.ellipses===tv
        &&x.scene.closed===(pw==='on'?'1':'0')
        &&x.parts.cardText.includes('电流大小：'+x.api.currentTag+'（示意）')
        &&x.parts.cardText.includes('管内：'+(cr==='iron'?'插入铁棒':'空气芯'))
        &&(pw==='off'?x.parts.cardText.includes('右端极性：断电不标')
          :x.parts.cardText.includes('右端极性：'+x.scene.poleR))
        &&x.parts.needles.length===4
        &&x.scene.chain===String(x.api.chainOn)
        &&x.parts.card.x===x.parts.rule.x&&x.parts.rule.y>=x.parts.card.y+x.parts.card.h,x.hit]);
    }
  ok('3.10 2×2×2×3×3＝72 组全范围画面文字 0 相压，匝数/通断/铁棒/电流档/观察卡/内核帧五者同源',
    grid.length===72&&grid.every(r=>r[5]===0&&r[6]),JSON.stringify(grid.filter(r=>r[5]||!r[6])));
  /* 深链：数值、旧枚举、越界三形态 */
  await open(topic+'?exp=solenoidField&turns=16&currentLevel=1.3&power=off&core=iron&current=cw&marks=field&probeKey=inside');s=await snap();
  ok('3.11 数值深链：七项参数、宿主控件、画面与内核帧读同一份净化帧',
    s.ranges.turns.value===16&&s.ranges.currentLevel.value===1.3
    &&s.selects.power==='off'&&s.selects.core==='iron'&&s.selects.current==='cw'&&s.selects.marks==='field'
    &&s.p.probeKey==='inside'&&s.parts.turns===16&&s.parts.ellipses===16
    &&s.api.currentTag==='较大'&&s.api.core&&s.parts.core==='iron'
    &&s.parts.cardText.includes('较大（示意）')&&s.hit.length===0,JSON.stringify([s.p,s.parts,s.selects,s.hit]));
  await open(topic+'?exp=solenoidField&turns=16&currentLevel=large');s=await snap();
  ok('3.11b 旧枚举深链与越界深链都落回范围内，不出现 NaN 读数',
    s.ranges.currentLevel.value===1.3&&s.api.currentTag==='较大'
    &&!s.parts.cardText.includes('NaN')&&!s.statusText.includes('NaN')&&s.hit.length===0);
  await open(topic+'?exp=solenoidField&turns=99&currentLevel=-5');s=await snap();
  ok('3.11c 越界深链被净化：turns=18、currentLevel=0.5，读数仍是定性示意',
    s.ranges.turns.value===18&&s.ranges.currentLevel.value===0.5
    &&s.parts.ellipses===18&&s.api.currentTag==='较小'
    &&!s.parts.cardText.includes('NaN')&&s.hit.length===0);
  /* 反例：别的课不出现这套装置与两条滑杆 */
  for(const e of ['oersted','coilTwist','handGenerator']){
    await open(topic+'?exp='+e);const x=await snap();
    ok('3.12 反例 '+e+'：不出现 118 装置与两条滑杆，画面 0 相压',
      !x.parts.ruleText&&x.parts.needles.length===0&&x.parts.lines===0
      &&!('turns' in x.ranges)&&!('currentLevel' in x.ranges)
      &&x.hit.length===0&&x.exp===e);
  }
  /* ken哥 追问「应该要根据磁感应线调整方向才对吧 不是公共组件吗」：
   * 改前公共可拖磁针画在 (244.8,408) 的回路里、角度固定 180（旧二值规则）；
   * 改后按 118 磁感线坐标系摆到线上、方向取该处切线，公共组件与工具条同读一份帧。 */
  await open(topic+'?exp=solenoidField');s=await snap();
  const tg=tangentAt(s.api.field,s.api.probe.pix.x,s.api.probe.pix.y),
    pd=s.parts.probeDetail,dl=pd.deviceLine;
  ok('3.12b 公共可拖磁针按磁感线摆放与定向：落在线上、角度＝该处切线、工具条/读数条/画面/内核帧同源',
    pd.hit&&s.parts.probe&&tg.dist<30
    &&Math.abs(pd.pix.x-s.api.probe.pix.x)<0.2&&Math.abs(pd.pix.y-s.api.probe.pix.y)<0.2
    &&Math.abs(pd.angle-tg.ang)<6&&pd.angle===s.api.probe.angle&&pd.angle!==180
    &&pd.tool===pd.angle.toFixed(1)+'°'
    &&pd.note.includes('N 极 '+pd.angle+'°')
    &&dl&&Math.abs((dl.x1+dl.x2)/2-pd.pix.x)<1&&Math.abs((dl.y1+dl.y2)/2-pd.pix.y)<1
    &&s.hit.length===0,JSON.stringify({pd,tg,frame:s.api.probe,hit:s.hit}));
  const pres=[];
  for(const k of ['right','left','above','inside']){
    const bb=await p.locator('[data-em118-needle="'+k+'"] circle').first().boundingBox();
    await p.mouse.click(bb.x+bb.width/2,bb.y+bb.height/2);await p.waitForTimeout(180);
    const x=await snap(),n=x.parts.needles.find(z=>z.key===k),d=x.parts.probeDetail;
    pres.push([k,Math.hypot(d.pix.x-n.x,d.pix.y-n.y),d.angle,n.angle,x.api.probe.angle,
      d.tool,x.hit.length]);
  }
  ok('3.12c 点四个教材位置时公共探针与固定小磁针重合、方向一致，工具条跟着同源、0 相压',
    pres.every(r=>r[1]<2&&r[2]===r[3]&&r[2]===r[4]&&r[5]===r[2].toFixed(1)+'°'&&r[6]===0),
    JSON.stringify(pres));
  const sweepP=[];
  for(const [xx,yy] of [[-2.2,-0.6],[0,1.3],[1.4,-1.1],[2.4,0.9]]){
    await p.evaluate(([a,b])=>window.__EM109__.setProbe(a,b),[xx,yy]);await p.waitForTimeout(180);
    const x=await snap(),t2=tangentAt(x.api.field,x.api.probe.pix.x,x.api.probe.pix.y),d=x.parts.probeDetail;
    sweepP.push([xx,yy,x.api.probe.angle,d.angle,d.tool,t2.ang,t2.dist,x.hit.length]);
  }
  ok('3.12d 拖到四个不同位置角度随磁感线变化：每个位置画面/工具条/内核帧同源且贴合切线、0 相压（含拖到最外层曲线之外仍按最近一条线给方向）',
    new Set(sweepP.map(r=>r[2])).size>=3
    &&sweepP.every(r=>r[2]===r[3]&&r[4]===r[2].toFixed(1)+'°'
      &&(Math.abs(r[2]-r[5])<8||Math.abs(r[2]-r[5])>352)&&r[6]<50&&r[7]===0),
    JSON.stringify(sweepP));
  /* ken哥 追问「磁场的强弱看不出来」：改前电流只让虚线 1.8→2.3 粗、0.46→0.62 深，
   * 匝数与插铁棒根本不动磁感线，画面也没有任何等级提示。改后三个控件各自都能改档。 */
  const sw=[];
  for(const [k,v] of [['currentLevel',0.5],['currentLevel',1.5],['turns',6],['turns',18],
    ['core','iron'],['power','off']]){
    await open(topic+'?exp=solenoidField');
    if(k==='currentLevel'||k==='turns')await slide(k,v);else await pick(k,v);
    const x=await snap(),st=x.parts.strength;
    sw.push([k,v,x.parts.lines,st.grade,st.tag,st.lit,st.width,st.alpha,
      x.api.strength.grade,x.api.strength.tag,x.api.strength.bars,
      x.api.field[0]?x.api.field[0].width:0,x.hit.length,st.text,st.lines,st.note]);
  }
  ok('3.17 三个强弱控件各自都看得出变化：虚线疏密/深浅、等级条格数与文字、内核帧同源，断电全灭、0 相压',
    sw.every(r=>r[3]===r[8]&&r[4]===r[9]&&r[5]===(r[0]==='power'?0:r[10])
      /* 断电时一根虚线都没有，粗细/深浅本就不该有读数 */
      &&(r[0]==='power'||(r[6]===r[11]&&r[7]>0))
      &&r[12]===0&&r[13].includes('（示意）'))
    &&sw[0][3]===0&&sw[1][3]===2&&sw[2][3]===0&&sw[3][3]===2&&sw[4][3]===2
    /* 第一百一十九节等价迁移：弱档 4 条、中强档各 8/12 条，条数与等级条读数同源 */
    &&sw[0][2]===4&&sw[1][2]===12&&sw[3][2]===12&&sw[5][2]===0
    &&sw[0][6]<sw[1][6]&&sw[0][7]<sw[1][7]
    &&sw.every(r=>r[14]===(r[0]==='power'?0:r[2])&&r[15]==='疏密示意强弱，条数不是实测数据')
    &&sw[1][5]===3&&sw[0][5]===1&&sw[5][5]===0&&sw[5][13].includes('无磁场'),
    JSON.stringify(sw));

  /* 真人界面三档对照：拖电流滑杆从最小到最大，条数 4→8→12、最外圈不动、0 相压、
   * 画面与观察卡都写清「越密＝越强（示意）」「不数条数」，不出现任何场强数值。 */
  const grades=[];
  for(const lv of [0.5,1,1.5]){
    await open(topic+'?exp=solenoidField');await slide('currentLevel',lv);
    const x=await snap(),ys=[...new Set(x.api.field.map(L=>+L.d.match(/-?\d+(?:\.\d+)?/g)[3]))]
      .sort((a,b)=>a-b);
    grades.push([lv,x.parts.lines,x.parts.dashed,ys[0],ys[ys.length-1],
      x.parts.strength.tag,x.parts.strength.lines,x.api.strength.layers,
      x.parts.cardText,x.texts.some(t=>t.includes('越密＝越强（示意）')),x.hit.length]);
  }
  ok('3.18 拖电流滑杆看疏密：4/8/12 条逐级变密、最外圈恒 118/354、虚线与等级条同源、画面明写只是示意、0 相压',
    grades.map(g=>g[1]).join()==='4,8,12'
    &&grades.every(g=>g[1]===g[2]&&g[3]===118&&g[4]===354&&g[6]===g[1]&&g[7]*2===g[1]
      &&g[9]&&g[10]===0&&g[8].includes('不数条数'))
    &&grades.every(g=>!/μT|相对强度|(?<![A-Za-z])B=/.test(g[8])),
    JSON.stringify(grades.map(g=>g.slice(0,9))));

  /* 放大复核（e119-zoom-lines-*）发现的真问题：标注一长就会伸进 x=315/329 的
   * 直流电源两条竖线里，字被深色线穿过；收短后逐点用 elementFromPoint 确认没被盖。 */
  const ink=await p.evaluate(()=>{
    const t=[...document.querySelectorAll('#board text')]
      .find(n=>n.textContent.includes('越密＝越强（示意）·'));
    if(!t)return null;
    const r=t.getBoundingClientRect(),bars=[...document.querySelectorAll('#board rect')]
      .filter(n=>n.getAttribute('x')==='436').map(n=>n.getBoundingClientRect());
    const pts=[0.25,0.5,0.75,0.9,0.99].map(f=>{
      const e=document.elementFromPoint(r.x+r.width*f,r.y+r.height/2);
      return e?e.tagName.toLowerCase():'';});
    const cells=[...document.querySelectorAll('[data-em118-strength-cell]')].length;
    return {text:t.textContent,right:Math.round(r.right),
      bars:bars.map(b=>Math.round(b.x)),covered:pts.filter(z=>z!=='text').length,
      hidden:bars.some(b=>r.right>b.x&&r.left<b.right&&r.bottom>b.y&&r.top<b.bottom),
      cells:cells};});
  ok('3.19 放大复核收口：标注不被电源竖线穿过、不压右下两条读数、三格等级条仍在、0 相压',
    ink&&ink.text.includes('越密＝越强（示意）')&&ink.covered===0&&!ink.hidden
    &&ink.cells===3&&ink.bars.length===2&&ink.right<ink.bars[0],JSON.stringify(ink));
  ok('3.13 全程 0 页面错误',pageErrs.length===0,JSON.stringify(pageErrs));
  console.log(`==== 第一百一十八节专项：${pass} PASS / ${fail} FAIL ====`);
  await br.close();process.exit(fail?1:0);
})();
