/* ---- 第一百二十二节：开关公共元件（抽到元件层公共区，两课共用一份画法）----
 * ken哥「不是本身就有开关公共元件吗」：第一百二十一节与第一百零九节的 data-em109-switch
 * 是同一套开关画法各自内联了一遍，本课把它收成一行可复用的公共元件。
 * 画面锚点 data-em109-switch / data-em109-switch-on 一字不变；新增 data-em97-switch-hit
 * 只是给捕获阶段的点击接管用，不改变任何一课的物理与判据语义。 */
function em97SwitchParts(x,y,w,h,on,label){
  const W=w||56,H=h||26,pad=label?32:12;
  return `<g data-em109-switch="1" data-em109-switch-on="${on?1:0}"`
    +` data-em97-switch-hit="1" style="cursor:pointer">`
    /* 透明命中底：闸刀线与标签之间原本是空隙，正好被回路导线穿过，
     * 真人点开关中心会点到导线而不是开关；铺满整个元件包围盒后才「直接操作开关」。 */
    +`<rect x="${em97P(x)}" y="${em97P(y-pad)}" width="${em97P(W)}" height="${em97P(H+pad)}"`
    +` fill="transparent" data-em97-switch-pad="1"/>`
    +`<rect x="${em97P(x)}" y="${em97P(y)}" width="${em97P(W)}" height="${em97P(H)}" rx="4"`
    +` fill="${on?'#dcfce7':'#e2e8f0'}" stroke="#475569"/>`
    +em97T(x+W/2,y+18,on?'闭合':'断开',11,'#334155','middle','700')
    +`<line x1="${em97P(x+14)}" y1="${em97P(y-10)}"`
    +` x2="${em97P(on?x+42:x+34)}" y2="${em97P(on?y-10:y-22)}"`
    +` stroke="#475569" stroke-width="2.4"/>`
    /* 放大复核：标签正好被回路竖线穿过，垫一小块纸白底再写字，不改开关与回路位置。 */
    +(label?`<rect x="${em97P(x+W/2-24)}" y="${em97P(y-42)}" width="48" height="14" rx="3"`
      +` fill="#fffefa" opacity="0.94"/>`
      +em97T(x+W/2,y-32,label,9.5,'#64748b','middle'):'')+`</g>`;
}
