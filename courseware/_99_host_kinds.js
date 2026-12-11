/* 第九十九节：宽记录表只列教材要看的中文列，内核里用于判定的英文键不进学生可见表。 */
B99_KEYS.forEach(k=>{
  EXP_KINDS[k]={name:B99_DEF[k].name,
    cols:B99_DEF[k].cols.filter(t=>t!=='次数').map(t=>({t:t,v:r=>r[t]})),
    summary:r=>'已记录 '+r.length+' 组'};
});
