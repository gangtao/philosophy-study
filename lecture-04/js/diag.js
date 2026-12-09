// 图表小工具：都返回一段 SVG 字符串，坐标系 1600×900（左上角是原点）。
// 约定：左上角 x<700、y<120 是章节牌的位置，y>770 是字幕的位置，图表不要画进去。
export const C = { ink: '#2e2824', red: '#b8452f', teal: '#2f7d70', paper: '#fbf6ea', bg: '#f3ebd8', gold: '#d8a634', blue: '#4f7fb0', grey: '#8f8a7c', soft: '#5a4a3c', water: '#6fa6c0', fire: '#d9643a', earth: '#9a7a52', air: '#a9c7b6' };
const esc = s => String(s);
// 文字：s 字号，f 颜色，a 对齐（start/middle/end），halo 描边色（压在画面上时保证看得清）
export const T = (x, y, str, o = {}) => `<text x="${x}" y="${y}" font-size="${o.s || 46}" fill="${o.f || C.ink}" text-anchor="${o.a || 'middle'}" dominant-baseline="central" stroke="${o.halo === undefined ? C.bg : o.halo}" stroke-width="${o.halo === null ? 0 : (o.hw || 9)}"${o.ls ? ` letter-spacing="${o.ls}"` : ''}${o.it ? ' font-style="italic"' : ''}>${esc(str)}</text>`;
// 圆角框（x,y 是中心）：f 底色，st 边色
export const R = (x, y, w, h, o = {}) => `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="${o.r ?? 14}" fill="${o.f || C.paper}" stroke="${o.st || C.ink}" stroke-width="${o.sw ?? 4}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}${o.op ? ` opacity="${o.op}"` : ''}/>`;
// 带字的框
export const BX = (x, y, w, h, str, o = {}) => R(x, y, w, h, o) + T(x, y + 1, str, { s: o.s || 46, f: o.tc || (o.f && o.f !== C.paper && !o.light ? C.paper : C.ink), halo: null });
// 线和箭头：draw 为真时会沿线画出来
export const LN = (x1, y1, x2, y2, o = {}) => `<path d="M${x1} ${y1} L${x2} ${y2}" fill="none" stroke="${o.st || C.ink}" stroke-width="${o.sw || 5}" stroke-linecap="round"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}${o.draw ? ' class="draw"' : ''}${o.ar ? ` marker-end="url(#ar-${o.ar})"` : ''}/>`;
export const AR = (x1, y1, x2, y2, o = {}) => LN(x1, y1, x2, y2, { ar: o.c || 'ink', st: C[o.c || 'ink'], draw: o.draw !== false, ...o });
// 任意路径
export const PA = (d, o = {}) => `<path d="${d}" fill="${o.f || 'none'}" stroke="${o.st || C.ink}" stroke-width="${o.sw ?? 5}" stroke-linecap="round" stroke-linejoin="round"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}${o.draw ? ' class="draw"' : ''}${o.ar ? ` marker-end="url(#ar-${o.ar})"` : ''}${o.op ? ` opacity="${o.op}"` : ''}/>`;
export const CI = (x, y, r, o = {}) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${o.f || C.paper}" stroke="${o.st || C.ink}" stroke-width="${o.sw ?? 4}"${o.op ? ` opacity="${o.op}"` : ''}/>`;
export const G = (inner, tr = '') => `<g${tr ? ` transform="${tr}"` : ''}>${inner}</g>`;
