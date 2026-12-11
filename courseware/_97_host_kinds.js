/* 第九十七节：宽记录表只列教材要看的中文列，内核里用于判定的英文键不进学生可见表。 */
EM97_KEYS.forEach(k=>{
  EXP_KINDS[k]={name:EM97_DEF[k].name,
    cols:EM97_DEF[k].cols.map(t=>({t:t,v:r=>r[t]})),
    summary:r=>'已记录 '+r.length+' 组'};
});
