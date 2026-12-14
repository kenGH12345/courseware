/* 第一百二十七节：中文记录表只显示教材观察量，内部判定字段不印给学生。 */
F127_KEYS.forEach(k=>{
  EXP_KINDS[k]={name:F127_DEF[k].name,
    cols:F127_DEF[k].cols.map(t=>({t:t,v:r=>r[t]})),
    summary:r=>'已记录 '+r.length+' 组'};
});
