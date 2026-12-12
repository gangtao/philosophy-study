// 搭景小工具：纸色天地、圆台、远山、松树、柱子、标签
import * as THREE from 'three';
import { B, mk, MAT, OUT_MID, OUT_THIN, INK, WOOD, GOLD, WHITE } from './chibi.js';
export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const sst = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const PAPER = 0xf3ebd8;
export function disc(R = 7, col = 0xfbf6ea) {
  const g = new THREE.Group(), b = new B(); b.cyl(col, R, R * 0.985, 0.5, 0, -0.25, 0, null, 64);
  const d = mk(b.geo(), OUT_MID); d.castShadow = false; d.receiveShadow = true; g.add(d);
  const rb = new B(); rb.cyl(0xe9dfc8, R * 0.93, R * 0.93, 0.02, 0, 0.012, 0, null, 64).cyl(col, R * 0.915, R * 0.915, 0.02, 0, 0.022, 0, null, 64);
  const rim = new THREE.Mesh(rb.geo(), MAT); rim.receiveShadow = true; g.add(rim);
  return g;
}
// 馒头山：下淡上青，像水墨里的远山
export function hill(r, h, top = 0x8fb7a6, base = 0xf1ead6) { const b = new B(); b.hemi([top, base], r, 0, 0, 0, h / r); return mk(b.geo(), OUT_MID); }
export function pine(s = 1, c = 0x5f9a78) { const b = new B(); b.cyl(0x7a5a40, 0.07, 0.1, 0.9, 0, 0.45, 0, null, 6).cone(c, 0.62, 0.9, 0, 1.15, 0).cone(c, 0.48, 0.8, 0, 1.65, 0).cone(c, 0.32, 0.7, 0, 2.1, 0); const m = mk(b.geo(), OUT_THIN); m.scale.setScalar(s); return m; }
export function column(h = 3.4) { const b = new B(); b.box(0xe6dfcf, 0.9, 0.2, 0.9, 0, 0.1, 0).cyl(0xf3eee2, 0.3, 0.34, h, 0, 0.2 + h / 2, 0, null, 12).box(0xe6dfcf, 0.95, 0.22, 0.95, 0, h + 0.31, 0); return mk(b.geo(), OUT_THIN); }
export function temple() { const g = new THREE.Group(); for (let i = 0; i < 4; i++) { const c = column(); c.position.x = (i - 1.5) * 1.5; g.add(c); } const b = new B(); b.box(0xe6dfcf, 6.2, 0.35, 1.3, 0, 3.95, 0).cone(0xd9cfb8, 3.5, 1.2, 0, 4.7, 0, [0, 0.785, 0], 0.28).box(0xd9cfb8, 6.6, 0.25, 1.6, 0, -0.02, 0); g.add(mk(b.geo(), OUT_THIN)); return g; }
export function box(c, w, h, d) { const b = new B(); b.box(c, w, h, d, 0, h / 2, 0); return mk(b.geo(), OUT_THIN); }
export function build(fn, out = OUT_THIN) { const b = new B(); fn(b); return mk(b.geo(), out); }
export { B, mk, INK, WOOD, GOLD, WHITE, OUT_THIN, OUT_MID };
