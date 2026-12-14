/* LAYOUT-SHIM */ const __PROJECT_DIR__=require('path').resolve(__dirname,'..');
/* 归档（2026-12-14 逐份判定）：留作史实／可复现，不作判据；判定依据见 legacy/分类清单.txt。 */
/* 第二十章《电与磁》11 课「现象是否符合物理学规律」判据侧审核（只读，不改产物）。
 * 口径：① 自变量→因变量方向对照教材与物理规律（内核 emPhysics/emFrame）；
 *       ② 画法层是否与同一份帧／读数同源（不出现「读数变了画面没变」）；
 *       ③ 教材装置是否按课本器材画（不凭空多出/少掉器材）。
 * 依据：〔教材规范性·人教版 2024 九全 20.1/20.2/20.3/20.4/20.6，强〕见 _97_engine_block.js EM_TEXTBOOK；
 * 〔本项目工程判断·弱〕角度／匝数／大头针数等一律标注为课堂示意量，不作实测数据判定。
 */
const path=require('path'),fs=require('fs');
global.window=global;
const M=require('../mechanics-engine.js');global.MechanicsEngine=M;
const EL=require('../mechanics-elements.js');
const eng=fs.readFileSync(path.join(__PROJECT_DIR__,'mechanics-engine.js'),'utf8');
const el=fs.readFileSync(path.join(__PROJECT_DIR__,'mechanics-elements.js'),'utf8');
const KINDS=M.EM_KINDS;
const RIG={fieldDirection:'emFieldDirectionRig',poleInteraction:'emPoleInteractionRig',oersted:'emOerstedRig',
  solenoidField:'emSolenoidFieldRig',solenoidDistribution:'emSolenoidDistributionRig',electromagnet:'emElectromagnetRig',
  wireForce:'emWireForceRig',coilTwist:'emCoilTwistRig',motorContinuous:'emMotorContinuousRig',
  inductionCondition:'emInductionRig',handGenerator:'emHandGeneratorRig'};
const R=(k,p)=>M.emPhysics(k,M.emParams(k,p));
const F=(k,p,u)=>M.emFrame(k,p,u===undefined?null:u);
const paint=(k,p,u)=>EL.paint({type:RIG[k],x:0,y:0},{frame:F(k,p,u)});
let good=0,bad=0;
const ok=(name,cond,extra='')=>{if(cond){good++;console.log('符合 '+name)}
  else{bad++;console.log('不符合 '+name+(extra?' | '+String(extra).slice(0,400):''))}};

console.log('=== 一、自变量 → 现象方向（教材与物理规律） ===');
ok('① 磁场方向：小磁针 N 极指向随探测点变，对调磁极后每点方向翻转 180°',
  (()=>{const pts=['A','B','C','D','E'].map(p=>R('fieldDirection',{probe:p}).angle);
    /* B/C 与 D/E 关于中轴对称，对称点方向相同才符合偶极场，不能要求 4 种以上不同值。 */
    return new Set(pts).size>=3&&['A','B','C','D','E'].every(p=>{
      const a=R('fieldDirection',{probe:p,pole:'normal'}).angle,b=R('fieldDirection',{probe:p,pole:'flipped'}).angle;
      return Math.abs(Math.abs(a-b)-180)<0.2;});})(),
  JSON.stringify(['A','B','C','D','E'].map(p=>R('fieldDirection',{probe:p}).angle)));
ok('① 铁屑只显形状、不能定方向（R.canShowDirection / filingsDirection）',
  R('fieldDirection',{show:'filings'}).canShowDirection===false
  &&R('solenoidDistribution',{step:'filings'}).filingsDirection===false);
ok('② 同名相斥异名相吸，距离越近作用越强，且吸/斥符号相反',
  ['NN','SS'].every(p=>R('poleInteraction',{pair:p}).action==='相互排斥')
  &&['NS','SN'].every(p=>R('poleInteraction',{pair:p}).action==='相互吸引')
  &&Math.abs(R('poleInteraction',{pair:'NN',gap:'near'}).swing)>Math.abs(R('poleInteraction',{pair:'NN',gap:'far'}).swing));
ok('③ 奥斯特：断电不偏、通电偏、电流反向偏转反向',
  R('oersted',{power:'off'}).angle===0
  &&R('oersted',{power:'on',direction:'north'}).angle===-R('oersted',{power:'on',direction:'south'}).angle
  &&R('oersted',{power:'on',direction:'north'}).deflect!==R('oersted',{power:'on',direction:'south'}).deflect);
ok('④ 安培定则：从右端看电流逆时针→右端 N；反接电流→两端极性对调',
  (()=>{const a=R('solenoidField',{current:'ccw'}),b=R('solenoidField',{current:'cw'});
    return a.poleR==='N'&&a.poleL==='S'&&b.poleR==='S'&&b.poleL==='N'
      &&a.needleAngle===0&&b.needleAngle===180;})());
ok('④ 匝数多只改强弱示意、不改两端极性（控制变量）',
  R('solenoidField',{turns:'8'}).poleR===R('solenoidField',{turns:'16'}).poleR
  &&R('solenoidField',{turns:'16'}).strength>R('solenoidField',{turns:'8'}).strength);
ok('⑤ 绕线方向或电流方向两者之一改变，极性都翻转；两者同时改则不变',
  (()=>{const p=(w,c)=>R('solenoidDistribution',{winding:w,current:c}).poleR;
    return p('a','ccw')!==p('b','ccw')&&p('a','ccw')!==p('a','cw')&&p('a','ccw')===p('b','cw');})());
ok('⑥ 电磁铁：电流大/匝数多/插铁棒磁性增强，木棒与铜棒都不增强（转换法＋控制变量）',
  (()=>{const n=p=>R('electromagnet',p).pins;
    return n({current:'large'})>n({current:'small'})&&n({turns:'many'})>n({turns:'few'})
      &&n({core:'iron'})>n({core:'wood'})&&n({core:'wood'})===n({core:'copper'});})());
ok('⑦ 通电导线受力：只反电流或只反磁极，力都反向；两者同时反，力不变；断电不动',
  (()=>{const d=p=>R('wireForce',p).dir;
    const a=d({current:'a',field:'Nup'}),b=d({current:'b',field:'Nup'}),c=d({current:'a',field:'Sup'}),e=d({current:'b',field:'Sup'});
    return a===-b&&a===-c&&a===e&&R('wireForce',{power:'off'}).dir===0;})());
ok('⑧ 通电线框：甲/乙/丙三位置现象不同，都停在平衡位置、不能持续转',
  (()=>{const a=R('coilTwist',{start:'a'}),b=R('coilTwist',{start:'b'}),c=R('coilTwist',{start:'c'});
    return new Set([a.turn,b.turn,c.turn]).size===3&&a.finalAngle===90&&b.finalAngle===90&&c.finalAngle===90
      &&M.emReadout('coilTwist',a,F('coilTwist',{start:'a'}))['能持续转为 1']===0;})());
ok('⑨ 换向器能连续转、两滑环不能；电流或磁极反向时转向反向',
  (()=>{const c=p=>R('motorContinuous',p);
    return c({mode:'commutator'}).continuous&&!c({mode:'slips'}).continuous
      &&c({mode:'commutator',current:'a'}).spin===-c({mode:'commutator',current:'b'}).spin
      &&c({mode:'commutator',field:'Nup'}).spin===-c({mode:'commutator',field:'Sup'}).spin;})());
ok('⑩ 电磁感应：只闭合电路且切割磁感线才有电流；静止/顺磁感线/断开都无',
  (()=>{const h=p=>R('inductionCondition',p).hasCurrent;
    return h({motion:'leftright',switch:'closed'})&&h({motion:'magnet',switch:'closed'})
      &&!h({motion:'still',switch:'closed'})&&!h({motion:'updown',switch:'closed'})
      &&!h({motion:'leftright',switch:'open'});})());
ok('⑩ 磁极反向时感应电流方向反向',
  R('inductionCondition',{motion:'leftright',pole:'Nup'}).deflect
  ===-R('inductionCondition',{motion:'leftright',pole:'Sup'}).deflect);
ok('⑪ 发电机交流：电流正弦换向、转得快更亮且频率更高、两二极管交替亮',
  (()=>{const slow=F('handGenerator',{speed:'slow'},1.1),fast=F('handGenerator',{speed:'fast'},1.1);
    const s=R('handGenerator',{speed:'slow'}),f=R('handGenerator',{speed:'fast'});
    const seq=[0,0.5,1,1.5,2,2.5].map(u=>F('handGenerator',{},u).current);
    return seq.some(x=>x>0)&&seq.some(x=>x<0)&&f.brightness>s.brightness&&f.rotations>s.rotations
      &&/交替发光/.test(R('handGenerator',{load:'leds'}).statusText);})());

console.log('=== 二、画面与同一份帧／读数同源 ===');
ok('⑥ 画面大头针枚数 = 读数枚数（不能读数 48、画面只画 24）',
  (()=>{const p={current:'large',turns:'many',core:'iron'},r=R('electromagnet',p);
    const svg=paint('electromagnet',p);
    const drawn=(svg.match(/<circle cx="\d+" cy="\d+" r="2\.4"/g)||[]).length;
    return drawn===Math.round(r.pins);})(),
  JSON.stringify({pins:R('electromagnet',{current:'large',turns:'many',core:'iron'}).pins,
    drawn:(paint('electromagnet',{current:'large',turns:'many',core:'iron'}).match(/<circle cx="\d+" cy="\d+" r="2\.4"/g)||[]).length,
    cap:/Math\.min\(24,F\.pins\)/.test(el)}));
ok('⑨ 画面磁极跟着「磁极」控件变（不能控件选 S 在上、磁体还画 N 在上）',
  /* 第一百一十一节等价迁移：蹄形画法多接一个「画面标注」显隐参数，物理磁极仍由 R.field 驱动。 */
  /em97Horseshoe\(344,286,R\.field,170(?:,[^)]*)?\)/.test(el)
  ||/em97Horseshoe\(344,286,[^'"]+R\.field/.test(el),
  (()=>{const a=paint('motorContinuous',{field:'Nup'}),b=paint('motorContinuous',{field:'Sup'});
    return JSON.stringify({Nup:(a.match(/data-em97-pole="([^"]+)"/g)||[]),
      Sup:(b.match(/data-em97-pole="([^"]+)"/g)||[])});})());
/* 第一百零九节等价迁移：原判据拿 em97Arrow(...) 的源码正则去查渲染后的 SVG，
 * 画面里根本没有这个函数名，恒判「不符合」；改查画面里的 data-em109-force 与 F 箭头数，
 * 并补断电反例，物理要求比原来更严。 */
ok('⑧ 受力箭头随起始位置/通断电变（不能甲乙丙三位置永远同一对箭头）',
  (()=>{const a=['a','b','c'].map(s=>paint('coilTwist',{start:s}));
    const side=x=>{const m=x.match(/data-em109-force="([^"]+)"/);return m?m[1]:null};
    const arrows=x=>(x.match(/<text[^>]*>F<\/text>/g)||[]).length;
    const off=paint('coilTwist',{start:'a',power:'off'});
    return a.map(side).join(',')==='1,0,-1'
      &&a.map(arrows).join(',')==='2,0,2'&&side(off)==='0'&&arrows(off)===0;})(),
  JSON.stringify(['a','b','c'].map(s=>{
    const x=paint('coilTwist',{start:s});
    return {force:(x.match(/data-em109-force="([^"]+)"/)||[])[1],
      arrows:(x.match(/<text[^>]*>F<\/text>/g)||[]).length};})));
ok('⑨ 「只刮半周漆皮」必须用手轻推一下才起转（教材明确要求）',
  (()=>{const no=R('motorContinuous',{mode:'scrape',nudge:'no'}),yes=R('motorContinuous',{mode:'scrape',nudge:'yes'});
    return !no.continuous&&yes.continuous;})(),
  JSON.stringify({no:R('motorContinuous',{mode:'scrape',nudge:'no'}).continuous,
    yes:R('motorContinuous',{mode:'scrape',nudge:'yes'}).continuous,
    code:/const stuck=q\.mode==='balance'&&q\.nudge==='no'/.test(eng)}));
ok('⑩ 感应回路按教材只有灵敏电流计＋开关＋导线，画面不该出现电源 + − 符号',
  !/em97Battery\(150,412,R\.closed/.test(el),
  (()=>{const s=paint('inductionCondition',{motion:'leftright'});
    return JSON.stringify({battery:(s.match(/data-em97-battery/g)||[]).length,
      plusMinus:/\+  −|−  \+/.test(s)});})());
ok('⑩ 感应电流方向还应跟「导体运动方向」有关（教材明确的两个自变量之一）',
  (()=>{/* 第一百零九节等价迁移：原判据把五个旧选项写死在数组里，新加的 left/right
     * 根本没进 opts；改成直接量内核「只改运动方向」两组结果，并核宿主控件真有这两个选项。 */
    const L=R('inductionCondition',{switch:'closed',pole:'Nup',motion:'left'}),
      Rt=R('inductionCondition',{switch:'closed',pole:'Nup',motion:'right'});
    const h=fs.readFileSync(path.join(__PROJECT_DIR__,'_97_host_block.js'),'utf8');
    return L.deflect===-1&&Rt.deflect===1&&L.sense===-1&&Rt.sense===1
      &&/'left','向左切割'/.test(h)&&/'right','向右切割'/.test(h)
      &&/R\.sense=sense/.test(eng);})(),
  JSON.stringify({left:R('inductionCondition',{switch:'closed',pole:'Nup',motion:'left'}).deflect,
    right:R('inductionCondition',{switch:'closed',pole:'Nup',motion:'right'}).deflect,
    textbook:M.EM_TEXTBOOK.inductionCondition.slice(-45)}));
ok('⑪ 灯泡亮度不随交流相位剧烈闪烁（教材只说「转得越快越亮」）',
  (()=>{const v=[0.2,0.5,0.8,1.1,1.4].map(u=>F('handGenerator',{},u).lampRatio);
    return Math.max(...v)-Math.min(...v)<0.3;})(),
  JSON.stringify([0.2,0.5,0.8,1.1,1.4].map(u=>F('handGenerator',{},u).lampRatio)));
ok('⑤ 铁屑朝向应按磁场方向（偶极场近似），不是「到中心的方位角 ×0.4」',
  !/Math\.atan2\(\(V\.coilY\+10-\(205\+j\*44\)\),\(V\.coilX-\(150\+i\*44\)\)\)\*180\/Math\.PI\*0\.4/.test(el),
  'angleOf 用的是径向方位角乘 0.4，画出来是放射状螺旋，不是条形磁体磁感线形状');
ok('全部示意量都在画面/读数上标注「示意」，没有冒充实测数据',
  /课堂示意量/.test(M.EM_DEMO)&&/不是教材给的实测数据/.test(M.EM_DEMO)
  &&['°（示意）','（示意）','/ 示意'].every(x=>el.includes(x)||eng.includes(x)));

console.log('=== 汇总 ===');
console.log('物理规律符合项 %d / 需修项 %d / 共 %d 条' ,good,bad,good+bad);
console.log('11 课覆盖：'+KINDS.length+' 课；EM_TEXTBOOK 条目：'+Object.keys(M.EM_TEXTBOOK).length);
