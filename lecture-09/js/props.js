// 前几讲攒下来的人物和道具（从第 8 讲的 film.js 里搬出来，单独一个文件）
import * as THREE from 'three';
import { hill, pine, temple, column, build, lerp, clamp, sst, INK, WOOD, GOLD, WHITE, OUT_MID, B, mk } from './kit.js';
import { makeHorse, poseHorse } from './chibi.js';
import { T, R, BX, LN, AR, PA, CI, C, G } from './diag.js';
// ───── 人物 ─────
const WHO = {
  socrates: ['greek2', { hair: 0, beard: 'full', fat: 1.32, nose: 0xd98f78, sash: 0x8f8a6a, robe: 0xe6dfcf, brow: 'flat' }],
  plato: ['greek2', { sash: 0x2f4f78, beard: 'short', hair: 0x4a4038, robe: 0xf1ece0, fat: 1.24 }],
  aristotle: ['greek3', { sash: 0xc9523c, hair: 0x6a5240, robe: 0xefe8d8 }],
  meletus: ['greek3', { robe: 0x9a8a7a, sash: 0x2e2824, hair: 0x2e2824, brow: 'angry' }],
  math: ['greek', { sash: 0x4f7fb0 }],
  tyrant: ['greek3', { robe: 0x7a4e9a, trim: 0x4a2e6a, sash: 0xd8a634, hat: 'crown', hair: 0x2e2824, fat: 1.35, beard: 'full', brow: 'angry' }],
  king: ['greek2', { sash: 0x2f4f78, beard: 'short', hair: 0x4a4038, robe: 0xf1ece0, fat: 1.24, hat: 'crown' }],
  guard: ['officer', { robe: 0xb8452f, tass: 0xc8402e, wp: 'spear', shield: 1 }],
  smith: ['plain', { robe: 0x9a7a52, trim: 0x5a4028, beard: 'stub', hair: 0x2e2824 }],
  boy: ['plain', { robe: 0xc9a27a, trim: 0x8a6a48, hair: 0x2e2824 }],
  whitehead: ['locke', { robe: 0x4a5560, trim: 0x2e3338, hat: 'specs', hair: 0xc9c2b4, beard: 'must' }],
  prisoner: ['plain', { robe: 0x8f8676, trim: 0x5a5448, hair: 0x2e2824 }],
  folk: ['plain', {}],
};
const who = (s, k, sc, keys, over) => s.actor(WHO[k][0], sc, keys, { ...WHO[k][1], ...over });
const stu = (s, keys, sc = 1.5) => s.actor('student', sc, keys);

// ───── 道具 ─────
const CAM = (k = 1, x = 0, ty = 3.2) => [[0, x, 9.5 * k * 1.04, 30 * k * 1.04, x, ty, 0], [9, x, 9.5 * k * 0.9, 30 * k * 0.9, x, ty, 0]];
// 图表镜头：人站在画面下沿，上面三分之二留给图表
const DCAM = (x = 0) => [[0, x, 7.4, 31, x, 4.9, 0], [9, x, 7.4, 29.5, x, 4.9, 0]];
function backdrop(s, v = 0) {
  const H = [[[-17, -16, 9, 5.5, 0x9fc0b0], [14, -22, 12, 8, 0x86ad9c], [4, -17, 7, 3.6, 0xb5cdbb]], [[-15, -18, 10, 6, 0x9fc0b0], [12, -17, 8, 4.5, 0xb5cdbb]], [[0, -24, 13, 7.5, 0x9fc0b0], [-20, -18, 8, 4.5, 0xb5cdbb], [21, -19, 9, 5, 0xa9c7b6]]][v];
  for (const [x, z, r, h, c] of H) s.prop(hill(r, h, c), x, -0.5, z);
  for (const [x, z, k] of [[-11.5, -8, 1.5], [-13, -6, 1.1], [11.5, -8, 1.6], [13.2, -6, 1.2]]) s.prop(pine(k), x, -0.5, z);
}
// 图表场景的远景：矮矮的山，不抢图表
function lowland(s, v = 0) { for (const [x, z, r, h, c] of [[[-19, -14, 8, 1.7, 0xb5cdbb], [18, -16, 9, 1.9, 0xa9c7b6]], [[-16, -15, 9, 1.8, 0xa9c7b6], [20, -13, 7, 1.6, 0xb5cdbb]]][v]) s.prop(hill(r, h, c), x, -0.5, z); }
const P = {
  sea: (n = 5, w = 9, c = [0x8fc0d0, 0x6fa6c0]) => { const g = new THREE.Group(); for (let i = 0; i < n; i++) { const m = build(b => { for (let k = 0; k < w; k++) b.sph(c[i % 2], 0.9, -w * 0.75 + k * 1.5 + 0.75, 0, 0, 1.0, 0.32, 0.5); }, null); m.position.set(0, 0, -n * 0.8 + i * 1.6); m.userData.i = i; m.castShadow = false; g.add(m); } return g; },
  wave: (tau, t, o) => o.children.forEach(m => { m.position.x = Math.sin(t * 0.9 + m.userData.i * 1.3) * 0.5; m.position.y = Math.sin(t * 1.3 + m.userData.i) * 0.06; }),
  cloud: (c = 0x6a6a72) => { const g = build(b => b.sph(c, 1.3, 0, 0, 0, 1.3, 0.8, 0.9).sph(c, 0.9, -1.6, -0.15, 0, 1.1, 0.8, 0.9).sph(c, 0.95, 1.6, -0.1, 0, 1.1, 0.8, 0.9).sph(c, 0.7, -0.7, 0.55, 0).sph(c, 0.75, 0.8, 0.5, 0), OUT_MID); g.castShadow = false; return g; },
  bolt: () => { const g = build(b => b.box(0xf6d04a, 0.34, 1.7, 0.12, 0.3, 2.4, 0, [0, 0, -0.35]).box(0xf6d04a, 0.3, 1.5, 0.12, -0.05, 1.25, 0, [0, 0, 0.5]).box(0xf6d04a, 0.24, 1.5, 0.12, 0.05, 0.2, 0, [0, 0, -0.3])); g.castShadow = false; return g; },
  ship: () => build(b => { b.box(0x8a6a48, 3.0, 0.7, 1.2, 0, 0.35, 0).box(0x6a5240, 3.3, 0.16, 1.3, 0, 0.74, 0).cone(0x8a6a48, 0.62, 0.9, 1.75, 0.4, 0, [0, 0, -1.57], 0.6).cyl(WOOD, 0.07, 0.07, 3.0, 0, 2.2, 0, null, 6).box(0xf3eee2, 0.06, 1.9, 1.7, 0.08, 2.5, 0).box(0xc9523c, 0.07, 0.3, 1.7, 0.09, 2.5, 0); }),
  olive: (k = 1) => { const m = build(b => { b.cyl(0x7a5a40, 0.14, 0.2, 1.3, 0, 0.65, 0, [0, 0, 0.12], 6).sph(0x7f9a62, 0.85, 0, 1.9, 0, 1.2, 0.8, 1).sph(0x8faa6e, 0.6, 0.7, 1.6, 0.2).sph(0x7f9a62, 0.6, -0.7, 1.65, -0.1); for (const [x, y, z] of [[0.3, 1.5, 0.75], [-0.5, 1.9, 0.7], [0.7, 2.0, 0.5], [-0.2, 1.3, 0.72], [0.1, 2.2, 0.62]]) b.sph(0x3f4a30, 0.09, x, y, z); }); m.scale.setScalar(k); return m; },
  press: () => build(b => { b.cyl(0xb9b6a8, 0.9, 1.0, 0.5, 0, 0.25, 0, null, 14).cyl(0x8a6a48, 0.75, 0.75, 0.5, 0, 0.75, 0, null, 14).box(0x6a5240, 0.2, 2.4, 0.2, -1.1, 1.2, 0).box(0x6a5240, 0.2, 2.4, 0.2, 1.1, 1.2, 0).box(0x6a5240, 2.6, 0.24, 0.3, 0, 2.4, 0).cyl(WOOD, 0.09, 0.09, 1.5, 0, 1.75, 0, null, 8).box(WOOD, 1.5, 0.1, 0.1, 0, 2.62, 0).cyl(0xd8b04a, 0.2, 0.26, 0.3, 1.5, 0.15, 0.5, null, 8); }),
};
const tag = (s, name, a, t0, t1 = 99, cls = '') => s.label(name, a, t0, t1, cls, 0.55);
const tick = (x, y, k = 1, c = C.teal) => PA(`M${x - 16 * k} ${y} l${11 * k} ${12 * k} l${21 * k} ${-26 * k}`, { st: c, sw: 7 * k });
const cross = (x, y, k = 1, c = C.red) => PA(`M${x - 15 * k} ${y - 15 * k} l${30 * k} ${30 * k} M${x + 15 * k} ${y - 15 * k} l${-30 * k} ${30 * k}`, { st: c, sw: 7 * k });
const CT = (x, y, r, str, o = {}) => CI(x, y, r, o) + T(x, y + 2, str, { s: o.s || 64, f: o.tc || C.paper, halo: null });
const box3 = (c, w, h, d) => build(b => b.box(c, w, h, d, 0, h / 2, 0));
const soc = (s, keys, sc = 1.45, over) => who(s, 'socrates', sc, keys, over);
// 图表场景的底：两侧各一个小圆台，人站下角
function side(s, v = 0) { lowland(s, v); s.disc(3.6, -9.4, 0.6); s.disc(3.2, 9.4, 0.6); }
const red = (str, fs) => `<tspan fill="${C.red}"${fs ? ` font-size="${fs}"` : ''}>${str}</tspan>`;
const teal = str => `<tspan fill="${C.teal}">${str}</tspan>`;
const en = (str, fs = 40) => `<tspan font-style="italic" font-size="${fs}" fill="${C.soft}">${str}</tspan>`;
const DASH = (x, y, r, o = {}) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${o.f || 'none'}" stroke="${o.st || C.ink}" stroke-width="5" stroke-dasharray="16 12"/>`;
Object.assign(P, {
  house: (c = 0xc9523c) => build(b => b.box(0xefe6d2, 1.7, 1.2, 1.4, 0, 0.6, 0).cone(c, 1.35, 0.8, 0, 1.6, 0, [0, 0.785, 0]).box(0x7a5a40, 0.36, 0.62, 0.06, 0, 0.31, 0.71)),
  tent: (c = 0xe6dfcf) => build(b => b.cone(c, 1.3, 1.7, 0, 0.85, 0, [0, 0.4, 0]).box(0x6a5240, 0.4, 0.8, 0.06, 0, 0.4, 0.86).cyl(WOOD, 0.04, 0.04, 0.5, 0, 1.9, 0, null, 6)),
  fire: () => { const g = build(b => b.cyl(0x6a5240, 0.5, 0.56, 0.14, 0, 0.07, 0, null, 8).cone(0xd9643a, 0.34, 0.9, 0, 0.6, 0).cone(0xf6d04a, 0.2, 0.6, 0.05, 0.5, 0.1), null); g.castShadow = false; return g; },
  cup: () => build(b => b.cyl(0x8a6a48, 0.2, 0.12, 0.26, 0, 0.3, 0, null, 10).cyl(0x8a6a48, 0.04, 0.04, 0.18, 0, 0.1, 0, null, 6).cyl(0x8a6a48, 0.14, 0.16, 0.04, 0, 0.02, 0, null, 10).cyl(0x5f8a4a, 0.17, 0.17, 0.02, 0, 0.43, 0, null, 10)),
  rooster: () => build(b => b.sph(0xf3eee2, 0.3, 0, 0.42, 0, 1, 0.9, 1.25).sph(0xf3eee2, 0.17, 0, 0.75, 0.25).cone(0xd8a634, 0.06, 0.16, 0, 0.74, 0.44, [1.57, 0, 0]).box(0xc9523c, 0.05, 0.16, 0.2, 0, 0.93, 0.24).sph(0xc9523c, 0.06, 0, 0.62, 0.38).box(0x2e2824, 0.06, 0.4, 0.3, 0, 0.62, -0.38, [0.6, 0, 0]).cyl(0xd8a634, 0.025, 0.025, 0.2, 0.09, 0.1, 0, null, 5).cyl(0xd8a634, 0.025, 0.025, 0.2, -0.09, 0.1, 0, null, 5).sph(INK, 0.03, 0.1, 0.8, 0.37).sph(INK, 0.03, -0.1, 0.8, 0.37)),
  basin: () => build(b => b.cyl(0xb9896a, 0.42, 0.26, 0.3, 0, 0.15, 0, null, 12).cyl(0x8fc0d0, 0.38, 0.38, 0.02, 0, 0.3, 0, null, 12)),
  sphinx: () => build(b => b.box(0xcfc6ae, 2.8, 0.5, 1.5, 0, 0.25, 0).sph(0xd8b04a, 1, -0.2, 1.05, 0, 1.05, 0.5, 0.52).box(0xd8b04a, 0.9, 0.3, 0.3, 0.9, 0.65, 0.36).box(0xd8b04a, 0.9, 0.3, 0.3, 0.9, 0.65, -0.36).sph(0xd8b04a, 0.45, -1.05, 0.95, 0, 1, 1, 1).cyl(0xd8b04a, 0.3, 0.36, 0.7, 0.55, 1.6, 0, null, 8).sph(0xf0cfa8, 0.46, 0.62, 2.2, 0).sph(0x4a4038, 0.5, 0.52, 2.3, 0, 1, 0.9, 1).sph(INK, 0.05, 1.0, 2.25, 0.17).sph(INK, 0.05, 1.0, 2.25, -0.17).cone(0xf3eee2, 0.5, 1.3, -0.4, 1.9, 0.5, [0, 0, 0.7], 0.2).cone(0xf3eee2, 0.5, 1.3, -0.4, 1.9, -0.5, [0, 0, 0.7], 0.2)),
  shell: (sx) => build(b => b.box(0x9a968a, 0.42, 1.5, 0.9, sx * 0.21, 0.95, 0).sph(0x9a968a, 0.5, sx * 0.12, 1.95, 0, 0.6, 1, 1).cone(0x7a766a, 0.1, 0.3, sx * 0.3, 2.45, 0).box(0x7a766a, 0.6, 0.2, 1.0, sx * 0.3, 0.1, 0)),
  idol: () => build(b => b.cyl(0xe6b93c, 0.2, 0.3, 0.9, 0, 0.65, 0, null, 10).sph(0xf6d04a, 0.26, 0, 1.36, 0).cone(0xe6b93c, 0.3, 0.2, 0, 1.66, 0).box(0xe6b93c, 0.8, 0.12, 0.12, 0, 0.95, 0)),
  drop: () => { const g = build(b => { for (const [x, y, z] of [[0, 0, 0], [0.3, 0.5, 0.1], [-0.3, 0.3, -0.1], [0.15, 0.9, -0.15], [-0.2, 1.2, 0.1], [0.4, 1.4, 0], [-0.4, 0.8, 0.15], [0, 1.7, 0]]) b.sph(0x6fa6c0, 0.13, x, y, z, 0.8, 1.5, 0.8); }, null); g.castShadow = false; return g; },
  fly: () => { const g = build(b => b.sph(0x2e2824, 0.2, 0, 0, 0, 1, 0.9, 1.5).sph(0x4a4038, 0.13, 0, 0.03, 0.3).box(0xdfe6e0, 0.5, 0.02, 0.22, 0.3, 0.14, -0.05, [0, 0, 0.4]).box(0xdfe6e0, 0.5, 0.02, 0.22, -0.3, 0.14, -0.05, [0, 0, -0.4])); g.castShadow = false; return g; },
  ball: (c = 0xf6d04a, r = 0.42) => { const g = build(b => b.sph(c, r, 0, 0, 0)); g.castShadow = false; return g; },
  bed: () => build(b => b.box(0x8a6a48, 2.6, 0.3, 1.2, 0, 0.5, 0).box(0x6a5240, 0.14, 0.5, 0.14, -1.2, 0.25, 0.5).box(0x6a5240, 0.14, 0.5, 0.14, 1.2, 0.25, 0.5).box(0x6a5240, 0.14, 0.5, 0.14, -1.2, 0.25, -0.5).box(0x6a5240, 0.14, 0.5, 0.14, 1.2, 0.25, -0.5).box(0xe9e2d0, 2.5, 0.08, 1.1, 0, 0.69, 0)),
  wall: () => build(b => { b.box(0xb9b6a8, 9, 5, 0.5, 0, 2.5, 0); for (let i = 0; i < 4; i++) b.box(0x4a4038, 0.12, 1.3, 0.1, 2.3 + i * 0.36, 3.6, 0.28); b.box(0x8f8a7c, 1.5, 0.14, 0.12, 2.84, 4.3, 0.28).box(0x8f8a7c, 1.5, 0.14, 0.12, 2.84, 2.92, 0.28); }),
});
Object.assign(P, {
  stall: (c = 0xc9523c) => build(b => { b.box(0x8a6a48, 2.4, 0.16, 1.1, 0, 0.9, 0); for (const [x, z] of [[-1.1, -0.45], [1.1, -0.45], [-1.1, 0.45], [1.1, 0.45]]) b.box(0x6a5240, 0.12, 2.3, 0.12, x, 1.15, z); for (let i = 0; i < 5; i++) b.box(i % 2 ? 0xf3eee2 : c, 0.52, 0.08, 1.5, -1.04 + i * 0.52, 2.36, 0.1, [0.22, 0, 0]); for (const [x, cc] of [[-0.7, 0xd9643a], [-0.3, 0x7f9a62], [0.2, 0xd8a634], [0.65, 0xd9643a]]) b.sph(cc, 0.17, x, 1.12, 0.1); }),
  amphora: (c = 0xc27a4a) => build(b => b.sph(c, 0.36, 0, 0.5, 0, 1, 1.25, 1).cyl(c, 0.12, 0.16, 0.3, 0, 1.02, 0, null, 8).cyl(0x2e2824, 0.17, 0.17, 0.05, 0, 1.19, 0, null, 8).cyl(c, 0.14, 0.1, 0.12, 0, 0.06, 0, null, 8).box(0x2e2824, 0.74, 0.07, 0.05, 0, 0.6, 0.33)),
});
// 雅典市集：货摊、陶罐、柱子
function agora(s, v = 0) {
  backdrop(s, v); s.disc(9.6, 0, 0);
  s.prop(P.stall(0xc9523c), -5.6, 0, -3.4, 1.25, 0.25); s.prop(P.stall(0x4f7fb0), 5.4, 0, -3.6, 1.25, -0.25);
  s.prop(column(3.0), -1.6, 0, -4.6); s.prop(column(3.0), 1.6, 0, -4.6);
  s.prop(P.amphora(), -7.6, 0, -1.2, 1.1); s.prop(P.amphora(0x9a7a52), 7.4, 0, -1.4, 1.0); s.prop(P.amphora(), 8.0, 0, -0.6, 0.8);
}
const man = (x, y, legs) => {
  const st = { st: C.ink, sw: 9 };
  if (legs === 4) return CI(x + 70, y + 20, 26, { f: C.paper, sw: 7 }) + PA(`M${x + 46} ${y + 34} L${x - 60} ${y + 44} M${x + 30} ${y + 36} l10 64 M${x + 10} ${y + 38} l-14 62 M${x - 40} ${y + 42} l14 58 M${x - 58} ${y + 44} l-10 56`, st);
  if (legs === 2) return CI(x, y - 74, 28, { f: C.paper, sw: 7 }) + PA(`M${x} ${y - 46} V${y + 30} M${x} ${y + 30} l-30 70 M${x} ${y + 30} l30 70 M${x} ${y - 24} l-40 44 M${x} ${y - 24} l40 44`, st);
  return CI(x + 26, y - 50, 26, { f: C.paper, sw: 7 }) + PA(`M${x + 14} ${y - 26} Q${x - 14} ${y} ${x - 10} ${y + 36} M${x - 10} ${y + 36} l-22 64 M${x - 10} ${y + 36} l26 64 M${x + 6} ${y - 8} l44 30`, st) + PA(`M${x + 50} ${y + 14} V${y + 100}`, { st: C.earth, sw: 9 });
};
// ───── 第 4 讲新增的道具 ─────
const pla = (s, keys, sc = 1.5, over) => who(s, 'plato', sc, keys, over);
const GOLDM = new THREE.MeshBasicMaterial({ color: 0xe6b93c }), GLOW = new THREE.MeshBasicMaterial({ color: 0xfff0b0, transparent: true, opacity: 0.22, depthWrite: false });
Object.assign(P, {
  // 地上手画的圆：一圈小墨点，半径有抖动；upd 里按 userData.i 逐个显出来
  dots: (r = 2, n = 46, wob = 0.13, seed = 3) => { const g = new THREE.Group(); let q = seed; const rnd = () => (q = (q * 16807) % 2147483647) / 2147483647; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, rr = r * (1 + (rnd() - 0.5) * wob * 2 + Math.sin(a * 3 + seed) * wob * 0.6); const m = build(b => b.sph(INK, 0.075, 0, 0, 0, 1, 0.5, 1), null); m.position.set(Math.cos(a) * rr, 0.04, Math.sin(a) * rr * 0.96); m.userData.i = i / n; m.castShadow = false; g.add(m); } return g; },
  // 天上的理念：发光的金圈、金三角
  torus: (r = 1.4) => { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.TorusGeometry(r, 0.09, 10, 72), GOLDM)); const h = new THREE.Mesh(new THREE.CircleGeometry(r * 1.55, 48), GLOW); h.position.z = -0.1; g.add(h); return g; },
  tri: (a = 2, c = 0xe6b93c, th = 0.09, basic = true) => { const g = build(b => b.box(c, a, th, th, 0, 0, 0).box(c, a, th, th, -a / 4, a * 0.433, 0, [0, 0, 1.047]).box(c, a, th, th, a / 4, a * 0.433, 0, [0, 0, -1.047]), null); if (basic) g.material = new THREE.MeshBasicMaterial({ color: c }); g.castShadow = false; return g; },
  flower: (c = 0xd9643a) => build(b => { b.cyl(0x5f9a58, 0.04, 0.05, 1.0, 0, 0.5, 0, null, 6).sph(0x5f9a58, 0.16, 0.16, 0.5, 0, 1.4, 0.35, 0.8).sph(0xf6d04a, 0.14, 0, 1.08, 0); for (let i = 0; i < 6; i++) { const an = i / 6 * 6.283; b.sph(c, 0.17, Math.cos(an) * 0.24, 1.08 + Math.sin(an) * 0.24, 0, 1, 1, 0.5); } }),
  board: () => build(b => b.box(0x4a5a52, 3.0, 2.2, 0.14, 0, 1.9, 0).box(0x8a6a48, 3.2, 0.12, 0.2, 0, 0.78, 0).box(0x6a5240, 0.12, 0.8, 0.12, -1.2, 0.4, 0).box(0x6a5240, 0.12, 0.8, 0.12, 1.2, 0.4, 0)),
  sun: () => { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.SphereGeometry(0.95, 20, 14), new THREE.MeshBasicMaterial({ color: 0xf6c63a }))); const h = new THREE.Mesh(new THREE.CircleGeometry(2.3, 40), GLOW); h.position.z = -0.3; g.add(h); for (let i = 0; i < 10; i++) { const r = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.55, 0.05), GOLDM); const a = i / 10 * 6.283; r.position.set(Math.cos(a) * 1.55, Math.sin(a) * 1.55, 0); r.rotation.z = a - 1.571; g.add(r); } return g; },
});
const wobble = (cx, cy, r, seed = 1, k = 0.06) => { let d = ''; for (let i = 0; i <= 60; i++) { const a = i / 60 * 6.283, rr = r * (1 + Math.sin(a * 5 + seed) * k + Math.sin(a * 11 + seed * 2) * k * 0.6 + Math.sin(a * 2 + seed) * k * 0.8); d += (i ? 'L' : 'M') + (cx + Math.cos(a) * rr).toFixed(1) + ' ' + (cy + Math.sin(a) * rr).toFixed(1); } return d + 'z'; };
// ───── 第 5 讲新增的人物和道具 ─────
Object.assign(WHO, {
  aristotle: ['greek3', { sash: 0xc9523c, hair: 0x6a5240, robe: 0xefe8d8, beard: 'short' }],
  parm: ['greek', {}],
  laozi: ['tianfeng', { robe: 0xe9e5da, trim: 0x8f8a7c, brow: 'flat', wp: null }],
  confu: ['jushou', { robe: 0x8a6a48, trim: 0x5a4028, beard: 'longw' }],
  prince: ['plain', { robe: 0x7a4e9a, trim: 0x4a2e6a, hat: 'crown', hair: 0x6a5240 }],
  alex: ['officer', { robe: 0x7a4e9a, cape: 0xb8452f, tass: 0xd8a634, wp: 'spear', hair: 0x6a5240 }],
  monk: ['monk', {}],
  galileo: ['locke', { robe: 0x3a3a44, trim: 0x24242a, hat: 'cap', hatc: 0x24242a, hair: 0x8f8a7c, beard: 'full' }],
  scientist: ['scientist', {}],
  lyrist: ['greek3', { robe: 0xe6c66a, sash: 0x2f7d70, hair: 0x4a4038 }],
});
const ari = (s, keys, sc = 1.55, over) => who(s, 'aristotle', sc, keys, over);
const BRZ = 0xb87a3c, BRZD = 0x8a5a2a;
const gild = (o, op) => { o.material = op ? new THREE.MeshBasicMaterial({ color: 0xe6b93c, transparent: true, opacity: op, depthWrite: false }) : GOLDM; o.castShadow = false; o.children.forEach(c => { c.visible = false; }); return o; };
const pop = (a, b) => (tau, t, o) => { const k = sst(a, b, tau); o.visible = k > 0.01; o.scale.setScalar(o.userData.s0 * (k + 0.25 * Math.sin(k * 3.14))); };
const sized = (o, s) => { o.userData.s0 = s; return o; };
Object.assign(P, {
  oak: () => build(b => { b.cyl(0x6a4a34, 0.22, 0.34, 1.7, 0, 0.85, 0, null, 8).cyl(0x6a4a34, 0.1, 0.14, 0.9, 0.42, 1.75, 0, [0, 0, -0.8], 6).cyl(0x6a4a34, 0.1, 0.14, 0.9, -0.42, 1.8, 0, [0, 0, 0.8], 6).sph(0x5f8a52, 1.25, 0, 2.9, 0, 1.15, 0.9, 1).sph(0x6f9a5e, 0.85, 1.05, 2.5, 0.2).sph(0x5f8a52, 0.85, -1.05, 2.55, -0.1).sph(0x6f9a5e, 0.7, 0.2, 3.65, 0.1); for (const [x, y, z] of [[0.5, 2.2, 0.95], [-0.7, 2.6, 0.85], [1.3, 2.9, 0.6], [-0.1, 3.2, 1.1]]) b.sph(0x9a6a3a, 0.11, x, y, z, 1, 1.3, 1); }),
  acorn: () => build(b => b.sph(0xb8843e, 0.3, 0, 0.36, 0, 1, 1.25, 1).sph(0x6a4a34, 0.32, 0, 0.6, 0, 1.05, 0.55, 1.05).cyl(0x6a4a34, 0.04, 0.04, 0.16, 0, 0.83, 0, null, 6)),
  statue: (c = BRZ) => build(b => b.cyl(c, 0.26, 0.4, 1.3, 0, 0.65, 0, null, 10).sph(c, 0.3, 0, 1.6, 0).box(c, 0.16, 0.7, 0.16, 0.42, 1.35, 0, [0, 0, -0.9]).box(c, 0.16, 0.6, 0.16, -0.36, 0.95, 0.1, [0, 0, 0.35]).cone(c, 0.34, 0.24, 0, 1.96, 0).box(BRZD, 0.9, 0.12, 0.9, 0, 0.06, 0)),
  pot: (c = BRZ) => build(b => { b.sph(c, 0.62, 0, 0.72, 0, 1, 0.72, 1).cyl(BRZD, 0.6, 0.6, 0.08, 0, 1.1, 0, null, 14).cyl(0x3a2a20, 0.52, 0.52, 0.03, 0, 1.15, 0, null, 14); for (const a of [0.5, 2.6, 4.7]) b.cyl(BRZD, 0.06, 0.08, 0.45, Math.cos(a) * 0.42, 0.2, Math.sin(a) * 0.42, null, 6); b.box(BRZD, 0.12, 0.3, 0.1, 0.66, 1.2, 0).box(BRZD, 0.12, 0.3, 0.1, -0.66, 1.2, 0); }),
  lyre: () => build(b => { b.sph(0x8a6a48, 0.28, 0, 0.3, 0, 1.1, 0.8, 0.6).cyl(0xd8a634, 0.035, 0.045, 0.9, 0.24, 0.85, 0, [0, 0, -0.18], 6).cyl(0xd8a634, 0.035, 0.045, 0.9, -0.24, 0.85, 0, [0, 0, 0.18], 6).box(0x8a6a48, 0.78, 0.06, 0.06, 0, 1.24, 0); for (let i = 0; i < 4; i++) b.box(0xf3eee2, 0.012, 0.85, 0.012, -0.12 + i * 0.08, 0.8, 0.04); }),
  note: (c = 0x2e2824) => { const g = build(b => b.sph(c, 0.14, 0, 0, 0, 1.2, 0.85, 1).box(c, 0.035, 0.5, 0.035, 0.14, 0.26, 0).box(c, 0.2, 0.06, 0.035, 0.23, 0.48, 0, [0, 0, -0.4]), null); g.castShadow = false; return g; },
  phone: () => { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.34, 0.03), new THREE.MeshBasicMaterial({ color: 0xcfe6ff }))); const h = new THREE.Mesh(new THREE.CircleGeometry(0.75, 24), new THREE.MeshBasicMaterial({ color: 0xa9d0ff, transparent: true, opacity: 0.2, depthWrite: false })); h.position.z = 0.05; g.add(h); return g; },
  moon: () => { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.SphereGeometry(0.8, 20, 14), new THREE.MeshBasicMaterial({ color: 0xfff0b8 }))); const h = new THREE.Mesh(new THREE.CircleGeometry(1.7, 32), GLOW); h.position.z = -0.3; g.add(h); return g; },
  gate: () => build(b => b.box(0xcfc6ae, 1.6, 4.4, 1.6, -2.0, 2.2, 0).box(0xcfc6ae, 1.6, 4.4, 1.6, 2.0, 2.2, 0).box(0xb9b09a, 5.8, 0.8, 1.7, 0, 4.4, 0).box(0x3a2a20, 2.4, 3.6, 0.3, 0, 1.8, -0.5).box(0xcfc6ae, 7, 3.0, 0.9, -6.2, 1.5, 0).box(0xcfc6ae, 5, 3.0, 0.9, 5.2, 1.5, 0).box(0xb9b09a, 0.5, 0.5, 1.7, -2.4, 5.05, 0).box(0xb9b09a, 0.5, 0.5, 1.7, -1.2, 5.05, 0).box(0xb9b09a, 0.5, 0.5, 1.7, 0, 5.05, 0).box(0xb9b09a, 0.5, 0.5, 1.7, 1.2, 5.05, 0).box(0xb9b09a, 0.5, 0.5, 1.7, 2.4, 5.05, 0)),
  tower: () => build(b => { for (let i = 0; i < 5; i++) b.cyl(i % 2 ? 0xe6dfcf : 0xf3eee2, 0.8, 0.8, 1.0, 0, 0.5 + i * 1.05, 0, null, 14).cyl(0xb9b09a, 0.9, 0.9, 0.06, 0, 1.03 + i * 1.05, 0, null, 14); b.cyl(0xe6dfcf, 0.6, 0.6, 0.7, 0, 5.6, 0, null, 14); }),
  stoa: (n = 10, d = 2.3) => { const g = new THREE.Group(); for (let i = 0; i < n; i++) { const c = column(3.2); c.position.x = i * d; g.add(c); } const w = (n - 1) * d; g.add(build(b => b.box(0xe6dfcf, w + 1.4, 0.36, 1.4, w / 2, 3.72, 0).box(0xc27a4a, w + 1.8, 0.16, 2.6, w / 2, 4.0, -0.5, [0.14, 0, 0]).box(0xd9cfb8, w + 1.2, 0.2, 2.2, w / 2, -0.02, -0.4))); return g; },
});
const heart = (x, y, k = 1, f = C.red, cls = '') => `<path${cls ? ` class="${cls}"` : ''} transform="translate(${x} ${y}) scale(${k})" d="M0 -22 C-28 -62 -84 -40 -84 2 C-84 44 -30 70 0 100 C30 70 84 44 84 2 C84 -40 28 -62 0 -22z" fill="${f}" stroke="${C.ink}" stroke-width="${4 / k}"/>`;
const LIGHT = '#fbf6ea';

// ───── 第 6 讲新增的人物和道具 ─────
Object.assign(WHO, {
  pyrrho: ['greek3', { robe: 0xdfe6e0, sash: 0x4f7fb0, hair: 0x4a4038, beard: 'stub', brow: 'flat' }],
  epic: ['greek2', { robe: 0xe9efdc, sash: 0x5f8a52, hair: 0x6a5240, beard: 'full', fat: 1.2 }],
  zeno: ['plain', { robe: 0x7a4e6a, trim: 0x4a2e3a, hat: 'turban', hatc: 0xd8b04a, beard: 'short', hair: 0x2e2824 }],
  zenoOld: ['plain', { robe: 0x7a4e6a, trim: 0x4a2e3a, beard: 'longw', hair: 0xe9e5da, wp: 'staff' }],
  reaper: ['monk', { robe: 0x2e2824, hatc: 0x2e2824, trim: 0x1a1614 }],
  epict: ['plain', { robe: 0x9a7a52, trim: 0x5a4028, beard: 'stub', hair: 0x2e2824 }],
  marcus: ['greek3', { robe: 0x7a4e9a, trim: 0x4a2e6a, sash: 0xd8a634, hat: 'laurel', hair: 0x6a5240, beard: 'short' }],
  yogi: ['monk', { robe: 0xd9843a, hatc: 0xd9843a, trim: 0x9a5a2a }],
});
const pyr = (s, keys, sc = 1.55, over) => who(s, 'pyrrho', sc, keys, over);
const epi = (s, keys, sc = 1.55, over) => who(s, 'epic', sc, keys, over);
Object.assign(P, {
  cart: () => { const g = new THREE.Group(); g.add(build(b => { b.box(0x8a6a48, 1.5, 0.7, 2.2, 0, 1.0, -2.0).box(0x6a5240, 1.7, 0.1, 2.4, 0, 0.62, -2.0).box(0x6a5240, 0.1, 0.1, 1.9, 0.5, 0.7, -0.3).box(0x6a5240, 0.1, 0.1, 1.9, -0.5, 0.7, -0.3); for (const [x, z] of [[0.9, -2.0], [-0.9, -2.0]]) b.cyl(0x4a3a2e, 0.62, 0.62, 0.14, x, 0.62, z, [0, 0, 1.57], 14).cyl(0xd8b04a, 0.14, 0.14, 0.18, x, 0.62, z, [0, 0, 1.57], 8); b.sph(0xd9643a, 0.3, -0.3, 1.5, -1.7).sph(0x7f9a62, 0.3, 0.3, 1.5, -2.2).sph(0xd8a634, 0.28, 0, 1.55, -2.5); })); const H = makeHorse(0x9a6a44, false); H.g.scale.setScalar(1.7); H.g.position.z = 0.9; g.add(H.g); g.userData.H = H; return g; },
  bread: () => build(b => b.sph(0xd9a45a, 0.3, 0, 0.16, 0, 1.3, 0.55, 0.9).box(0xb8843e, 0.06, 0.04, 0.3, -0.15, 0.32, 0, [0, 0.5, 0]).box(0xb8843e, 0.06, 0.04, 0.3, 0.12, 0.32, 0, [0, 0.5, 0])),
  table: () => build(b => b.box(0x8a6a48, 2.6, 0.14, 1.3, 0, 0.8, 0).box(0x6a5240, 0.14, 0.8, 0.14, -1.1, 0.4, 0.5).box(0x6a5240, 0.14, 0.8, 0.14, 1.1, 0.4, 0.5).box(0x6a5240, 0.14, 0.8, 0.14, -1.1, 0.4, -0.5).box(0x6a5240, 0.14, 0.8, 0.14, 1.1, 0.4, -0.5)),
  jar: (c = 0xf3eee2, band = 0xb8452f) => build(b => b.cyl(c, 0.36, 0.4, 0.8, 0, 0.4, 0, null, 12).cyl(band, 0.41, 0.41, 0.3, 0, 0.42, 0, null, 12).cyl(0x8a6a48, 0.2, 0.26, 0.2, 0, 0.9, 0, null, 10)),
  coin: () => { const g = build(b => b.cyl(0xe6b93c, 0.22, 0.22, 0.06, 0, 0, 0, [1.57, 0, 0], 12), null); g.castShadow = false; return g; },
  scroll: () => build(b => b.cyl(0xf3eee2, 0.09, 0.09, 0.6, 0, 0, 0, [0, 0, 1.57], 8).cyl(0xb8452f, 0.1, 0.1, 0.1, 0, 0, 0, [0, 0, 1.57], 8)),
});
function garden(s, v = 0) {
  backdrop(s, v); s.disc(9.6, 0, 0);
  for (const [x, z, k] of [[-7.6, -2.6, 1.5], [7.8, -2.2, 1.3], [-3.6, -4.4, 1.1], [4.2, -4.6, 1.2]]) s.prop(P.olive(k), x, 0, z);
  [[-6.6, 0.4, 0xd9643a], [-5.4, -1.2, 0xd8a634], [6.4, 0.2, 0xb87a8a], [5.6, -1.4, 0xd9643a], [-1.6, -3.4, 0xb87a8a], [1.8, -3.6, 0xd8a634]].forEach(([x, z, c]) => s.prop(P.flower(c), x, 0, z, 1.2));
}
const rx = (title, body, c, x, y) => R(x, y, 520, 130, { f: C.paper, sw: 5, st: c }) + R(x - 185, y, 150, 130, { f: c, st: c, sw: 5 }) + T(x - 185, y + 2, title, { s: 44, f: C.paper, halo: null }) + T(x + 75, y + 2, body, { s: 54, f: c, halo: null });


// ───── 第 7 讲新增的人物和道具 ─────
Object.assign(WHO, {
  aquinas: ['monk', { robe: 0xf3eee2, hatc: 0x2e2824, trim: 0x2e2824, fat: 1.4 }],
  albert: ['monk', { robe: 0xf3eee2, hatc: 0x2e2824, trim: 0x2e2824, beard: 'longw' }],
  anselm: ['monk', { robe: 0x4a4038, hatc: 0x4a4038, trim: 0x2e2824, beard: 'short' }],
  gaunilo: ['monk', { robe: 0x8a6a48, hatc: 0x8a6a48, trim: 0x5a4028 }],
  august: ['monk', { robe: 0x7a4e9a, hatc: 0x7a4e9a, trim: 0xd8a634, beard: 'longw' }],
  abelard: ['plain', { robe: 0x4f7fb0, trim: 0x2f4f78, hat: 'cap', hatc: 0x2f4f78, hair: 0x4a4038 }],
  ockham: ['monk', { robe: 0x9a968a, hatc: 0x9a968a, trim: 0x6a665a }],
  pope: ['plain', { robe: 0xf3eee2, trim: 0xd8a634, hat: 'crown', beard: 'longw', hair: 0xe9e5da, fat: 1.25, brow: 'angry' }],
  hilde: ['monk', { robe: 0x2e2824, hatc: 0xf3eee2, trim: 0xf3eee2 }],
  kant: ['locke', { robe: 0x3a4a5a, trim: 0x24303a, hat: 'wig', hair: 0xe9e5da }],
  descartes: ['locke', { robe: 0x2e2824, trim: 0x1a1614, hair: 0x2e2824, beard: 'must' }],
  pupil: ['plain', { robe: 0x8f8676, trim: 0x5a5448, hair: 0x2e2824 }],
});
const aq = (s, keys, sc = 1.75, over) => who(s, 'aquinas', sc, keys, over);
Object.assign(P, {
  church: () => build(b => b.box(0xcfc6ae, 3.4, 4.6, 2.4, 0, 2.3, 0).cone(0x8a6a58, 2.6, 2.2, 0, 5.7, 0, [0, 0.785, 0]).box(0x3a2a20, 1.0, 2.0, 0.2, 0, 1.0, 1.2).box(0xd8a634, 0.14, 1.3, 0.14, 0, 7.4, 0).box(0xd8a634, 0.7, 0.14, 0.14, 0, 7.6, 0).box(0x6fa6c0, 0.6, 1.0, 0.1, -1.0, 3.2, 1.2).box(0x6fa6c0, 0.6, 1.0, 0.1, 1.0, 3.2, 1.2)),
  book: (c = 0x7a4e9a, w = 0.7) => build(b => b.box(c, w, 0.16, 0.5, 0, 0.08, 0).box(0xf3eee2, w - 0.06, 0.1, 0.46, 0.02, 0.08, 0.03)),
  horse: (c = 0x9a6a44, k = 1.5) => { const H = makeHorse(c, false); H.g.scale.setScalar(k); H.g.userData.H = H; H.g.userData.s0 = k; return H.g; },
  hay: () => build(b => b.sph(0xd8b04a, 0.8, 0, 0.5, 0, 1.1, 0.75, 1).sph(0xe6c66a, 0.5, 0.2, 1.0, 0.1, 1, 0.7, 1)),
  ruin: () => build(b => b.cyl(0xe6dfcf, 0.32, 0.36, 1.4, -1.6, 0.7, 0, null, 10).cyl(0xe6dfcf, 0.32, 0.36, 2.6, 0, 1.3, 0, null, 10).cyl(0xe6dfcf, 0.32, 0.34, 2.4, 2.4, 0.34, 0.8, [0, 0.4, 1.57], 10).box(0xd9cfb8, 1.2, 0.3, 0.9, -3.2, 0.15, 0.6, [0, 0.5, 0]).box(0xd9cfb8, 4.2, 0.24, 1.6, -0.2, 0.02, 0)),
  wax: () => build(b => b.box(0x6a5240, 1.0, 1.3, 0.12, 0, 0.65, 0).box(0xe6c66a, 0.8, 1.1, 0.04, 0, 0.65, 0.07)),
  pile: (n = 4) => build(b => { const cs = [0x7a4e9a, 0xb8452f, 0x2f7d70, 0x4f7fb0, 0x9a7a52, 0x7a4e9a]; for (let i = 0; i < n; i++) b.box(cs[i % 6], 0.8 - (i % 2) * 0.08, 0.2, 0.56, (i % 2) * 0.06, 0.1 + i * 0.21, 0); }),
  beam: () => { const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 2.2, 9, 20, 1, true), new THREE.MeshBasicMaterial({ color: 0xfff0b0, transparent: true, opacity: 0.28, depthWrite: false, side: THREE.DoubleSide })); m.position.y = 4.5; g.add(m); return g; },
});
const grazing = (tau, t, o) => poseHorse(o.userData.H, 'graze', t);
Object.assign(P, {
  puddle: () => { const g = build(b => b.cyl(0x8fc0d0, 1.0, 1.0, 0.03, 0, 0.02, 0, null, 18).cyl(0xb9dce6, 0.5, 0.5, 0.03, 0.2, 0.03, -0.1, null, 14), null); g.castShadow = false; return g; },
  claw: () => { const g = build(b => { b.sph(0x5a4a3e, 0.5, 0, 0.03, 0, 1, 0.08, 1.2); for (const [x, z, r] of [[-0.5, 0.75, 0.3], [0, 0.95, 0.3], [0.5, 0.75, 0.3]]) b.sph(0x5a4a3e, 0.24, x, 0.03, z, 0.8, 0.1, 1.6, [0, r * (x < 0 ? -1 : x > 0 ? 1 : 0), 0]); }, null); g.castShadow = false; return g; },
  dragon: () => { const g = new THREE.Group(); for (let i = 0; i < 9; i++) { const m = build(b => { b.sph(i % 2 ? 0x6f9a5e : 0x5f8a52, i ? 0.6 - i * 0.045 : 0.75, 0, 0, 0); if (!i) b.sph(INK, 0.08, -0.5, 0.25, 0.4).cone(0xd8a634, 0.1, 0.5, -0.1, 0.8, 0.25).cone(0xd8a634, 0.1, 0.5, -0.1, 0.8, -0.25).sph(0xd9643a, 0.14, -0.72, -0.1, 0); else b.cone(0xd8a634, 0.14, 0.34, 0, 0.6 - i * 0.045, 0); }); m.position.x = i * 0.85; g.add(m); } return g; },
});
// 运镜关键帧：K(τ, 机位 x, 景别 k（越小越近）, 看向的 x, 看向的高度, 机位高度倍数)
const K = (t, x, k = 1, tx = x, ty = 3.6, h = 1) => [t, x, 9.5 * k * h, 30 * k, tx, ty, 0];
// 图表镜头的横向漂移：图表不动，下角的人和远山有一点视差
const DRIFT = (a = -0.7, b = 0.7) => [[0, a * 0.5, 7.4, 31.5, a * 0.5, 4.9, 0], [9, b * 0.5, 7.4, 29.5, b * 0.5, 4.9, 0]];
const ZOOM = (z0 = 33, z1 = 28) => [[0, 0, 7.6, z0, 0, 4.9, 0], [9, 0, 7.2, z1, 0, 4.9, 0]];
function cloister(s, v = 0) { backdrop(s, v); s.disc(9.6, 0, 0); s.prop(P.church(), -6.4, 0, -3.4, 0.95); s.prop(P.olive(1.3), 7.4, 0, -2.6); }
const lock = (x, y, c = C.grey) => R(x, y + 12, 56, 46, { f: c, st: C.ink, sw: 4, r: 6 }) + PA(`M${x - 16} ${y - 10} v-14 a16 16 0 0 1 32 0 v14`, { sw: 6 });
const razor = (x, y, k = 1, rot = -25) => G(R(0, 0, 150, 50, { f: '#dfe6e0', sw: 5, r: 6 }) + LN(-75, 25, 75, 25, { st: C.ink, sw: 3 }) + R(-120, 6, 100, 26, { f: C.earth, sw: 5, r: 10 }), `translate(${x} ${y}) rotate(${rot}) scale(${k})`);

// ───── 第 8 讲新增的人物和道具 ─────
Object.assign(WHO, {
  descartes: ['locke', { robe: 0x2e2824, trim: 0xf3eee2, hatc: 0x2e2824, hair: 0x2e2824, beard: 'must' }],
  kid: ['plain', { robe: 0x4a4038, trim: 0xf3eee2, hair: 0x2e2824 }],
  engineer: ['scientist', { robe: 0x4f7fb0, trim: 0x2f4f78 }],
  spinoza: ['plain', { robe: 0x3a3a44, trim: 0xf3eee2, hair: 0x2e2824 }],
  leibniz: ['locke', { robe: 0x7a4e9a, trim: 0xd8a634, hatc: 0x4a4038, hair: 0x4a4038 }],
});
const des = (s, keys, sc = 1.55, over) => who(s, 'descartes', sc, keys, over);
const GLASS = (c = 0xbfe3ee, op = 0.4) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: op, depthWrite: false });
Object.assign(P, {
  stove: () => { const g = new THREE.Group(); g.add(build(b => b.box(0x3a3a40, 1.5, 1.6, 1.1, 0, 0.9, 0).box(0x2e2824, 1.7, 0.16, 1.3, 0, 1.76, 0).box(0x2e2824, 1.7, 0.2, 1.3, 0, 0.1, 0).cyl(0x3a3a40, 0.2, 0.2, 3.2, 0.4, 3.4, -0.2, null, 10).box(0x1a1614, 0.8, 0.7, 0.06, 0, 0.75, 0.56))); const f = new THREE.Mesh(new THREE.PlaneGeometry(0.66, 0.56), new THREE.MeshBasicMaterial({ color: 0xf6a04a })); f.position.set(0, 0.75, 0.6); g.add(f); const h = new THREE.Mesh(new THREE.CircleGeometry(1.5, 32), new THREE.MeshBasicMaterial({ color: 0xffc070, transparent: true, opacity: 0.22, depthWrite: false })); h.position.set(0, 0.8, 0.64); g.add(h); g.userData.f = f; g.userData.h = h; return g; },
  sword: () => build(b => b.box(0xdfe6e0, 0.07, 1.7, 0.03, 0, 1.2, 0).box(0xd8a634, 0.4, 0.07, 0.07, 0, 0.36, 0).box(0x6a5240, 0.08, 0.34, 0.08, 0, 0.18, 0).sph(0xd8a634, 0.07, 0, 0, 0)),
  stool: () => build(b => b.cyl(0x8a6a48, 0.42, 0.42, 0.1, 0, 0.6, 0, null, 12).box(0x6a5240, 0.1, 0.6, 0.1, -0.25, 0.3, 0.2).box(0x6a5240, 0.1, 0.6, 0.1, 0.25, 0.3, 0.2).box(0x6a5240, 0.1, 0.6, 0.1, 0, 0.3, -0.28)),
  glass: () => { const g = new THREE.Group(); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.26, 0.7, 18), GLASS(0xbfe3ee, 0.35)); c.position.y = 0.35; g.add(c); const w = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.24, 0.42, 18), GLASS(0x6fa6c0, 0.55)); w.position.y = 0.23; g.add(w); g.add(build(b => b.box(0x8a5a2a, 0.05, 0.8, 0.05, 0.1, 0.84, 0, [0, 0, -0.28]).box(0x8a5a2a, 0.05, 0.5, 0.05, -0.16, 0.26, 0, [0, 0, -0.95]), null)); return g; },
  demon: () => { const g = build(b => { b.sph(0xb8352a, 0.8, 0, 0.9, 0, 1, 1.15, 0.9).sph(0xc8402e, 0.6, 0, 2.05, 0.05).cone(0x2e2824, 0.16, 0.6, -0.36, 2.7, 0, [0, 0, 0.4]).cone(0x2e2824, 0.16, 0.6, 0.36, 2.7, 0, [0, 0, -0.4]).sph(0xf6d04a, 0.11, -0.22, 2.12, 0.54).sph(0xf6d04a, 0.11, 0.22, 2.12, 0.54).sph(INK, 0.05, -0.22, 2.12, 0.63).sph(INK, 0.05, 0.22, 2.12, 0.63).box(INK, 0.4, 0.06, 0.05, 0, 1.84, 0.58).box(0x8a2a22, 1.5, 1.1, 0.08, -1.2, 1.5, -0.3, [0, 0.3, 0.5]).box(0x8a2a22, 1.5, 1.1, 0.08, 1.2, 1.5, -0.3, [0, -0.3, -0.5]).box(0xb8352a, 0.2, 0.8, 0.2, -0.8, 0.9, 0.3, [0, 0, -0.9]).box(0xb8352a, 0.2, 0.8, 0.2, 0.8, 0.9, 0.3, [0, 0, 0.9]).cone(0xb8352a, 0.5, 0.9, 0, -0.1, 0, [3.14, 0, 0]); }); g.castShadow = false; return g; },
  server: () => { const g = new THREE.Group(); g.add(build(b => { b.box(0x3a4048, 1.5, 3.0, 1.1, 0, 1.5, 0); for (let i = 0; i < 5; i++) b.box(0x24282e, 1.3, 0.38, 0.06, 0, 0.5 + i * 0.52, 0.55); })); g.userData.led = []; for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), new THREE.MeshBasicMaterial({ color: j ? 0x7fd18a : 0xf6d04a })); m.position.set(-0.45 + j * 0.22, 0.5 + i * 0.52, 0.6); g.add(m); g.userData.led.push(m); } return g; },
  robot: () => { const g = new THREE.Group(); g.add(build(b => b.box(0x9aa6ad, 1.1, 1.2, 0.8, 0, 1.3, 0).box(0xb9c2c8, 0.9, 0.75, 0.75, 0, 2.35, 0).sph(0xf6d04a, 0.1, -0.2, 2.42, 0.38).sph(0xf6d04a, 0.1, 0.2, 2.42, 0.38).box(INK, 0.4, 0.05, 0.05, 0, 2.15, 0.38).cyl(0x6a7074, 0.04, 0.04, 0.4, 0, 2.9, 0, null, 6).sph(0xc8402e, 0.08, 0, 3.12, 0).box(0x7c8387, 0.3, 0.7, 0.3, -0.3, 0.35, 0).box(0x7c8387, 0.3, 0.7, 0.3, 0.3, 0.35, 0).box(0x7c8387, 0.22, 0.9, 0.22, -0.72, 1.35, 0).box(0x7c8387, 0.22, 0.9, 0.22, 0.72, 1.35, 0))); const gear = build(b => { b.cyl(0xd8a634, 0.3, 0.3, 0.1, 0, 0, 0, [1.57, 0, 0], 12); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; b.box(0xd8a634, 0.12, 0.14, 0.1, Math.cos(a) * 0.34, Math.sin(a) * 0.34, 0, [0, 0, a]); } }, null); gear.position.set(0, 1.35, 0.43); g.add(gear); g.userData.gear = gear; return g; },
  skull: () => build(b => b.sph(0xf3eee2, 0.42, 0, 0.5, 0, 1, 0.95, 1.05).box(0xf3eee2, 0.46, 0.26, 0.4, 0, 0.14, 0.1).sph(INK, 0.11, -0.16, 0.5, 0.36).sph(INK, 0.11, 0.16, 0.5, 0.36).box(INK, 0.06, 0.1, 0.05, 0, 0.3, 0.42).box(INK, 0.3, 0.03, 0.04, 0, 0.12, 0.31)),
  casebox: () => new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.3, 1.3), GLASS(0xcfe6f0, 0.28)),
  ghost: (c = 0xf4f7fa) => { const g = build(b => { b.sph(c, 0.55, 0, 1.0, 0).cyl(c, 0.55, 0.6, 0.8, 0, 0.6, 0, null, 14); for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283; b.sph(c, 0.24, Math.cos(a) * 0.4, 0.2, Math.sin(a) * 0.4); } b.sph(INK, 0.09, -0.2, 1.1, 0.5, 1, 1.4, 0.6).sph(INK, 0.09, 0.2, 1.1, 0.5, 1, 1.4, 0.6).sph(c, 0.16, -0.62, 0.8, 0.1, 1.5, 0.8, 0.8).sph(c, 0.16, 0.62, 0.8, 0.1, 1.5, 0.8, 0.8); }); g.material = g.material.clone(); g.material.transparent = true; g.material.opacity = 0.86; g.castShadow = false; return g; },
});
const flick = (tau, t, o) => { o.userData.f.material.color.setHex(Math.sin(t * 9) + Math.sin(t * 5.3) > 0.4 ? 0xf6c04a : 0xf68a3a); o.userData.h.material.opacity = 0.2 + 0.06 * Math.sin(t * 6); };
const blink = (tau, t, o) => o.userData.led.forEach((m, i) => { m.visible = Math.sin(t * (3 + i % 4) + i * 1.7) > -0.3; });
const gearing = (tau, t, o) => { o.userData.gear.rotation.z = t * 1.6; };
const bob = (y, ph = 0, a = 0.3) => (tau, t, o) => { o.position.y = y + Math.sin(t * 1.3 + ph) * a; o.rotation.z = Math.sin(t * 0.9 + ph) * 0.1; };
// 小人头像（图表里代替圆点）
const HD = (x, y, r, c, crown) => PA(`M${x - r * 1.15} ${y + r * 1.95} q0 ${-r * 1.05} ${r * 1.15} ${-r * 1.05} q${r * 1.15} 0 ${r * 1.15} ${r * 1.05} z`, { f: c, sw: 3 }) + CI(x, y, r, { f: '#f3d3b0', sw: 3 }) + PA(`M${x - r} ${y - r * 0.05} a${r} ${r} 0 0 1 ${2 * r} 0 q${-r} ${-r * 0.75} ${-2 * r} 0 z`, { f: C.ink, sw: 2 }) + `<circle cx="${x - r * 0.36}" cy="${y + r * 0.3}" r="${r * 0.11}" fill="${C.ink}"/><circle cx="${x + r * 0.36}" cy="${y + r * 0.3}" r="${r * 0.11}" fill="${C.ink}"/>` + (crown ? PA(`M${x - r * 0.8} ${y - r * 0.85} l0 ${-r * 0.75} l${r * 0.4} ${r * 0.4} l${r * 0.4} ${-r * 0.55} l${r * 0.4} ${r * 0.55} l${r * 0.4} ${-r * 0.4} l0 ${r * 0.75} z`, { f: C.gold, sw: 3 }) : '');
const eye = (x, y, k = 1) => PA(`M${x - 60 * k} ${y} q${60 * k} ${-52 * k} ${120 * k} 0 q${-60 * k} ${52 * k} ${-120 * k} 0 z`, { f: C.paper, sw: 5 }) + CI(x, y, 18 * k, { f: C.ink });
const ghostI = (x, y, k = 1, f = '#dfeaf5') => PA(`M${x - 40 * k} ${y + 50 * k} v${-60 * k} a${40 * k} ${40 * k} 0 0 1 ${80 * k} 0 v${60 * k} l${-13 * k} ${-12 * k} l${-13 * k} ${12 * k} l${-14 * k} ${-12 * k} l${-14 * k} ${12 * k} l${-13 * k} ${-12 * k} z`, { f, sw: 4 }) + `<circle cx="${x - 14 * k}" cy="${y - 8 * k}" r="${5 * k}" fill="${C.ink}"/><circle cx="${x + 14 * k}" cy="${y - 8 * k}" r="${5 * k}" fill="${C.ink}"/>`;
const robotI = (x, y, k = 1) => R(x, y + 30 * k, 70 * k, 60 * k, { f: '#b9c2c8', sw: 4, r: 6 }) + R(x, y - 26 * k, 54 * k, 44 * k, { f: '#d6dde0', sw: 4, r: 6 }) + `<circle cx="${x - 11 * k}" cy="${y - 28 * k}" r="${5 * k}" fill="${C.gold}"/><circle cx="${x + 11 * k}" cy="${y - 28 * k}" r="${5 * k}" fill="${C.gold}"/>`;
const serverI = (x, y, k = 1) => R(x, y, 90 * k, 110 * k, { f: '#3a4048', sw: 4, r: 6 }) + [0, 1, 2].map(i => R(x, y - 32 * k + i * 32 * k, 70 * k, 20 * k, { f: '#24282e', sw: 0, st: 'none', r: 3 }) + `<circle cx="${x - 22 * k}" cy="${y - 32 * k + i * 32 * k}" r="${4 * k}" fill="#7fd18a"/>`).join('');
const study = (s, v = 0) => { backdrop(s, v); s.disc(9.6, 0, 0); };
const blk = (c, w = 3.0, h = 0.9, d = 2.0) => box3(c, w, h, d);
const BC = [0xd8a634, 0x9aa6ad, 0xb9ae96, 0x8f8676, 0xc9a27a, 0x9aa6ad];


export { BC, BRZ, CAM, CT, DASH, DCAM, DRIFT, GLASS, GLOW, GOLDM, HD, K, LIGHT, P, WHO, ZOOM, agora, aq, ari, backdrop, blink, blk, bob, box3, cloister, cross, des, en, epi, eye, flick, garden, gearing, ghostI, gild, grazing, heart, lock, lowland, man, pla, pop, pyr, razor, red, robotI, rx, serverI, side, sized, soc, stu, study, tag, teal, tick, who, wobble };
