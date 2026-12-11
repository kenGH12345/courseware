/* 第一百节：宽记录表只列教材要看的中文列，内核里用于判定与画图的英文键不进学生可见表。 */
I100_KEYS.forEach(k=>{
  EXP_KINDS[k]={name:I100_DEF[k].name,
    cols:I100_DEF[k].cols.filter(t=>t!=='次数').map(t=>({t:t,v:r=>r[t]})),
    summary:r=>'已记录 '+r.length+' 组'};
});
