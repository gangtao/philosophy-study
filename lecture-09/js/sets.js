// 第 9 讲的布景和道具。每场戏有自己的地方、自己的光，不再共用“圆台加两座山”。
import * as THREE from 'three';
import { build, lerp, clamp, sst, INK, WOOD, GOLD, WHITE, OUT_MID, OUT_THIN, B, mk, hill, pine, column } from './kit.js';
import { MAT } from './chibi.js';
import { P, WHO, who, GLASS, HD } from './props.js';
export const rng = (s = 7) => () => (s = (s * 16807) % 2147483647) / 2147483647;
const basic = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });
const noSh = m => { m.castShadow = false; m.traverse && m.traverse(x => { x.castShadow = false; }); return m; };
export { basic, noSh };
// 会带字的牌子（贴图），跟着场景透视走
export function sign(str, w = 2, h = 1, o = {}) {
  const px = 160, cv = document.createElement('canvas'); cv.width = w * px; cv.height = h * px; const c = cv.getContext('2d');
  if (o.bg) { c.fillStyle = o.bg; c.fillRect(0, 0, cv.width, cv.height); } if (o.bd) { c.strokeStyle = o.bd; c.lineWidth = 10; c.strokeRect(5, 5, cv.width - 10, cv.height - 10); }
  c.fillStyle = o.fg || '#2e2824'; c.font = `${(o.s || 0.7) * px}px WK`; c.textAlign = 'center'; c.textBaseline = 'middle';
  const L = str.split('\n'); L.forEach((t, i) => c.fillText(t, cv.width / 2, cv.height / 2 + (i - (L.length - 1) / 2) * (o.s || 0.7) * px * 1.25));
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new (o.lit ? THREE.MeshLambertMaterial : THREE.MeshBasicMaterial)({ map: tx, transparent: !o.bg, side: o.two ? THREE.DoubleSide : THREE.FrontSide })); m.receiveShadow = !!o.lit; return m;
}
export function floor(s, c = 0xe9dfc8, R = 60, x = 0, z = 0, y = 0) { const m = new THREE.Mesh(new THREE.CircleGeometry(R, 64), new THREE.MeshLambertMaterial({ color: c })); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; s.g.add(m); return m; }
// 木地板：一条条深浅不一的板
export function planks(s, w, d, x = 0, z = 0, cs = [0x8a6a4c, 0x7d5f44, 0x94724f, 0x86664a], y = 0, bw = 0.9) { const r = rng(5), g = build(b => { const n = Math.ceil(w / bw); for (let i = 0; i < n; i++) b.box(cs[Math.floor(r() * cs.length)], bw - 0.04, 0.12, d, -w / 2 + (i + 0.5) * bw, -0.06, 0); b.box(0x4a3628, w, 0.1, d, 0, -0.14, 0); }, null); g.receiveShadow = true; g.castShadow = false; g.position.set(x, y, z); s.g.add(g); return g; }
export function wall(s, w, h, x, z, ry = 0, c = 0xcdbb9c, y = 0, th = 0.3) { const g = build(b => b.box(c, w, h, th, 0, h / 2, 0).box(0x6a5240, w, 0.35, th + 0.12, 0, 0.17, 0), null); g.position.set(x, y, z); g.rotation.y = ry; g.receiveShadow = true; s.g.add(g); return g; }
export function light(s, c, I, x, y, z, D = 0) { const l = new THREE.PointLight(c, I, D, 1.6); l.position.set(x, y, z); s.g.add(l); return l; }
// 浮尘：光柱里慢慢飘的小点
export function motes(s, n, box, at, c = 0xfff0c8, sz = 0.05) { const r = rng(11), g = new THREE.Group(), geo = new THREE.SphereGeometry(sz * 0.55, 6, 5), m = basic(c, { transparent: true, opacity: 0.6 }); const L = []; for (let i = 0; i < n; i++) { const q = new THREE.Mesh(geo, m); L.push([q, r(), r(), r(), r()]); g.add(q); } s.prop(g, at[0], at[1], at[2], 1, 0, (tau, t) => { for (const [q, a, b2, c2, e] of L) q.position.set((((a + t * 0.012 * (0.5 + e)) % 1) - 0.5) * box[0], (((b2 + t * 0.02 * (0.3 + c2)) % 1) - 0.5) * box[1], (c2 - 0.5) * box[2] + Math.sin(t * 0.6 + e * 9) * 0.3); }); return g; }
// 柔光：中间亮、边上化开的光晕；光柱：越往下越淡，边缘虚
const gtex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,0.5)'); g.addColorStop(0.55, 'rgba(255,255,255,0.14)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
export const halo = (R, c, op = 0.6) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: gtex, color: c, transparent: true, opacity: op, depthWrite: false, fog: false, blending: THREE.AdditiveBlending })); m.scale.setScalar(R * 2); return m; };
export function shaft(s, x, y, z, r0, r1, h, rz = 0, rx = 0, op = 0.16, c = 0xfff0c0) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, 32, 1, true), new THREE.ShaderMaterial({ uniforms: { c: { value: new THREE.Color(c) }, o: { value: op } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.FrontSide,
    vertexShader: 'varying vec2 v; varying float f; void main(){ v=uv; vec4 p=modelViewMatrix*vec4(position,1.); vec3 n=normalize(normalMatrix*normal); f=abs(dot(n,normalize(-p.xyz))); gl_Position=projectionMatrix*p; }',
    fragmentShader: 'varying vec2 v; varying float f; uniform vec3 c; uniform float o; void main(){ gl_FragColor=vec4(c, o*pow(f,1.6)*mix(.25,1.,v.y)); }' }));
  m.position.set(x, y, z); m.rotation.set(rx, 0, rz); s.g.add(m); return m;
}

Object.assign(WHO, {
  spinoza: ['locke', { robe: 0x6a4a36, trim: 0x3a2a20, hat: 'wig', hatc: 0x3a2a22, hair: 0x3a2a22, brow: null }],
  leibniz: ['locke', { robe: 0x7a4e9a, trim: 0xd8a634, hatc: 0x5a4030, hair: 0x5a4030, brow: null, fat: 1.12 }],
  newton: ['newton', { brow: null }],
  descartes: ['locke', { robe: 0x2e2824, trim: 0xf3eee2, hatc: 0x2e2824, hair: 0x2e2824, beard: 'must', brow: null }],
  rabbi: ['plain', { robe: 0x24242a, trim: 0xe9e5da, hat: 'cap', hatc: 0x1a1a1e, beard: 'longw', hair: 0xb9b2a4, brow: 'angry', fat: 1.15 }],
  elder: ['plain', { robe: 0x2e2e36, trim: 0x1a1a1e, hat: 'cap', hatc: 0x1a1a1e, beard: 'full', hair: 0x2e2824 }],
  assassin: ['plain', { robe: 0x1c1a1e, trim: 0x0e0d10, hat: 'cowl', hatc: 0x1c1a1e, brow: 'angry', hair: 0 }],
  pangloss: ['locke', { robe: 0x3f7f86, trim: 0xf3eee2, hatc: 0xe9e5da, hair: 0xe9e5da, brow: null, nose: 0xd98f78 }],
  voltaire: ['locke', { robe: 0xb8452f, trim: 0xd8a634, hatc: 0xc9c2b4, hair: 0xc9c2b4, brow: null, slim: 0.88 }],
  engineer: ['scientist', { robe: 0x4f7fb0, trim: 0x2f4f78 }],
  boss: ['plain', { robe: 0x3a4a5a, trim: 0xf3eee2, hair: 0x4a4038, brow: null, fat: 1.3 }],
  locke2: ['locke', { brow: null }],
  berkeley: ['monk', { robe: 0x2e2824, hatc: 0xd9d2c0, trim: 0xf3eee2, brow: null }],
  hume: ['plain', { robe: 0xb8452f, trim: 0xd8a634, hat: 'turban', hatc: 0xc9523c, hair: 0x6a5240, fat: 1.35, brow: null }],
});
const BURG = [0xb8604a, 0x8f6a56, 0xc98a5a, 0x7a8a84, 0xa8503f, 0xcdb890, 0x6f7f8f];
Object.assign(P, {
  bigwig: (c = 0x5a4030) => build(b => { const r = rng(3); for (let i = 0; i < 30; i++) { const a = i / 30 * 6.283, y = 0.95 - (i % 5) * 0.27; if (Math.cos(a) > 0.52 && y < 0.92) continue; b.sph(c, 0.17 + r() * 0.05, Math.sin(a) * (0.5 + (4 - i % 5) * -0.02 + 0.08), y - 0.02, Math.cos(a) * 0.46 - 0.08); } b.sph(c, 0.5, 0, 0.78, -0.1, 1.1, 0.75, 1.05).sph(c, 0.2, -0.16, 1.12, 0.05).sph(c, 0.2, 0.16, 1.12, 0.05); }),
  // 荷兰山墙房子
  canal: (i = 0, h = 6, w = 3) => build(b => { const c = BURG[i % 7]; b.box(c, w, h, 3, 0, h / 2, 0); for (let k = 0; k < 4; k++) b.box(c, w * (1 - (k + 1) * 0.2), 0.6, 0.5, 0, h + 0.3 + k * 0.6, 1.25); b.cone(0x5a4a42, w * 0.72, 2.2, 0, h + 1.1, -0.2, [0, 0.785, 0]); const nf = Math.floor((h - 1.6) / 1.5); for (let f = 0; f < nf; f++) for (const x of [-w * 0.28, w * 0.28]) b.box(0xf3eee2, 0.8, 1.05, 0.08, x, 2.6 + f * 1.5, 1.52).box(0x3a4652, 0.62, 0.87, 0.1, x, 2.6 + f * 1.5, 1.54); b.box(0xf3eee2, 1.0, 1.75, 0.08, 0, 0.87, 1.52).box(0x4a3226, 0.8, 1.6, 0.12, 0, 0.8, 1.54).box(0xf3eee2, w + 0.1, 0.14, 0.2, 0, h, 1.45); }),
  candle: (h = 1.5) => { const g = new THREE.Group(); g.add(build(b => b.cyl(0x6a5a3a, 0.05, 0.05, h, 0, h / 2, 0, null, 8).cyl(0x8a7440, 0.26, 0.3, 0.08, 0, 0.04, 0, null, 14).cyl(0x8a7440, 0.16, 0.08, 0.1, 0, h, 0, null, 12).cyl(0xf3ead2, 0.075, 0.08, 0.5, 0, h + 0.28, 0, null, 12).cyl(INK, 0.012, 0.012, 0.09, 0, h + 0.56, 0, null, 5))); const f = new THREE.Group(); f.position.y = h + 0.56; const a = new THREE.Mesh(new THREE.SphereGeometry(0.075, 14, 12), basic(0xffb040, { fog: false })); a.scale.set(1, 2.1, 1); a.position.y = 0.13; const c = new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 10), basic(0xfff4c8, { fog: false })); c.scale.set(1, 2, 1); c.position.set(0, 0.1, 0.045); const hl = halo(1.1, 0xffa040, 0.55); hl.position.y = 0.14; f.add(a, c, hl); g.add(f); const sm = new THREE.Group(); for (let i = 0; i < 6; i++) { const q = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), basic(0xb9b2aa, { transparent: true, opacity: 0.4 })); sm.add(q); } sm.position.y = h + 0.6; g.add(sm); g.userData = { f, sm, h }; return g; },
  desk: (c = 0x7a5a40) => build(b => b.box(c, 3.0, 0.14, 1.5, 0, 1.15, 0).box(0x5a4030, 0.16, 1.1, 0.16, -1.3, 0.55, 0.55).box(0x5a4030, 0.16, 1.1, 0.16, 1.3, 0.55, 0.55).box(0x5a4030, 0.16, 1.1, 0.16, -1.3, 0.55, -0.55).box(0x5a4030, 0.16, 1.1, 0.16, 1.3, 0.55, -0.55)),
  shelf: () => build(b => { b.box(0x5a4030, 3, 4.6, 0.6, 0, 2.3, -0.1); const cs = [0x7a4e6a, 0xb8604a, 0x3f7f76, 0x4f7090, 0x9a7a52, 0xc9a45a], r = rng(9); for (let k = 0; k < 4; k++) { b.box(0x3a2a20, 2.7, 0.92, 0.1, 0, 0.75 + k * 1.05, 0.2); let x = -1.25; while (x < 1.2) { const w = 0.14 + r() * 0.14, h = 0.6 + r() * 0.24; b.box(cs[Math.floor(r() * 6)], w, h, 0.3, x + w / 2, 0.31 + k * 1.05 + h / 2, 0.24); x += w + 0.015; } } }),
  // 磨镜片的转盘：中间一片玻璃
  grinder: () => { const g = new THREE.Group(); const w = new THREE.Group(); w.add(build(b => { b.cyl(0x8a8f92, 0.95, 0.95, 0.1, 0, 0, 0, [1.571, 0, 0], 40).cyl(0x6a6f72, 0.78, 0.78, 0.14, 0, 0, 0, [1.571, 0, 0], 36); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; b.sph(GOLD, 0.05, Math.cos(a) * 0.86, Math.sin(a) * 0.86, 0.07); } })); const lens = new THREE.Mesh(new THREE.SphereGeometry(0.62, 36, 20), new THREE.MeshPhongMaterial({ color: 0x9fd0dc, specular: 0xffffff, shininess: 120, transparent: true, opacity: 0.72 })); lens.scale.z = 0.28; lens.position.z = 0.1; w.add(lens); const gl = new THREE.Mesh(new THREE.CircleGeometry(0.13, 18), basic(0xffffff, { transparent: true, opacity: 0.8 })); gl.position.set(-0.24, 0.24, 0.28); g.add(gl); w.position.y = 0; g.add(w); g.userData.w = w; return g; },
  ghostMini: () => P.ghost(0xe8f1fa),
  gear: (r = 1, n = 12, c = 0xc9973a, th = 0.24) => { const g = build(b => { b.cyl(c, r * 0.86, r * 0.86, th, 0, 0, 0, [1.571, 0, 0], 40).cyl(0x6a4a24, r * 0.6, r * 0.6, th * 1.08, 0, 0, 0, [1.571, 0, 0], 36).cyl(c, r * 0.2, r * 0.2, th * 1.3, 0, 0, 0, [1.571, 0, 0], 20); for (let i = 0; i < n; i++) { const a = i / n * 6.283; b.box(c, r * 0.2, r * 0.26, th, Math.cos(a) * r * 0.93, Math.sin(a) * r * 0.93, 0, [0, 0, a - 1.571]); } for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283; b.box(c, r * 0.12, r * 0.62, th * 1.1, Math.cos(a) * r * 0.36, Math.sin(a) * r * 0.36, 0, [0, 0, a - 1.571]); } }); return g; },
  integral: (h = 7, c = 0x7a4e9a, w = 0.42) => { const pts = [[-0.235, -0.36], [-0.2, -0.455], [-0.105, -0.49], [-0.045, -0.41], [-0.018, -0.22], [0, 0], [0.018, 0.22], [0.045, 0.41], [0.105, 0.49], [0.2, 0.455], [0.235, 0.36]].map(([x, y]) => new THREE.Vector3(x * h, y * h, 0)); const g = new THREE.Group(), geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 140, w, 20); const col = new Float32Array(geo.attributes.position.count * 3), cc = new THREE.Color(c); for (let i = 0; i < col.length; i += 3) { col[i] = cc.r; col[i + 1] = cc.g; col[i + 2] = cc.b; } geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.add(mk(geo)); g.add(build(b => b.sph(c, w * 1.35, pts[0].x, pts[0].y, 0).sph(c, w * 1.35, pts[10].x, pts[10].y, 0))); return g; },
  // 钟塔：指针和摆都会走
  clock: (c = 0xb8604a) => { const g = new THREE.Group(); g.add(build(b => b.box(c, 3.4, 9, 3, 0, 4.5, 0).box(0xf3eee2, 3.8, 0.3, 3.4, 0, 9, 0).cone(0x4a5a62, 2.8, 3.2, 0, 10.7, 0, [0, 0.785, 0]).cyl(0x2e2824, 1.42, 1.42, 0.2, 0, 6.9, 1.5, [1.571, 0, 0], 40).cyl(0xf6efe0, 1.26, 1.26, 0.24, 0, 6.9, 1.52, [1.571, 0, 0], 40).box(0x3a2a20, 1.6, 3.6, 0.2, 0, 3.1, 1.46).box(0xf3eee2, 1.8, 0.16, 0.3, 0, 5.0, 1.5))); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, m = new THREE.Mesh(new THREE.BoxGeometry(0.07, i % 3 ? 0.16 : 0.3, 0.05), basic(INK)); m.position.set(Math.sin(a) * 1.05, 6.9 + Math.cos(a) * 1.05, 1.67); m.rotation.z = -a; g.add(m); } const hand = (l, w) => { const p = new THREE.Group(), m = new THREE.Mesh(new THREE.BoxGeometry(w, l, 0.06), basic(0x2e2824)); m.position.y = l * 0.42; p.add(m); p.position.set(0, 6.9, 1.7); g.add(p); return p; }; const H = hand(0.7, 0.12), M = hand(1.02, 0.08); const pen = new THREE.Group(); pen.add(build(b => b.box(GOLD, 0.08, 2.4, 0.06, 0, -1.2, 0).cyl(GOLD, 0.42, 0.42, 0.14, 0, -2.5, 0, [1.571, 0, 0], 26))); pen.position.set(0, 4.8, 1.75); g.add(pen); const bell = new THREE.Group(); bell.add(build(b => b.hemi(GOLD, 0.6, 0, 0, 0, 1.1).cyl(GOLD, 0.68, 0.72, 0.14, 0, 0, 0, null, 24).sph(0x6a4a24, 0.14, 0, -0.1, 0))); bell.position.set(0, 12.6, 0); g.add(bell); g.userData = { H, M, pen, bell }; return g; },
  globe: (k = 0, R = 0.9) => { // 小星球：海、陆、云，外加长在上面的树和房子（R 大的时候）
    const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 512; const c = cv.getContext('2d'), rr = rng(40 + k * 7); const PAL = [['#6fb0c4', '#d8c489', '#9ab86a'], ['#c98a6a', '#e6c9a0', '#a8604a'], ['#8f86b8', '#c9c2dc', '#6a6a9a'], ['#8f9a92', '#c2c6b4', '#6f7a74'], ['#d8a85a', '#f0dca8', '#b8783a'], ['#5f9a88', '#cfe0c0', '#3f7a68'], ['#b06a80', '#eac4c4', '#8a4a60']][k % 7];
    c.fillStyle = PAL[0]; c.fillRect(0, 0, 1024, 512);
    const isl = (x, y, r, col) => { c.fillStyle = col; for (const ox of [-1024, 0, 1024]) { c.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * 6.283, q = r * (1 + 0.28 * Math.sin(3 * a + x) + 0.16 * Math.sin(5 * a + y) + 0.07 * Math.sin(11 * a + r)); c.lineTo(x + ox + Math.cos(a) * q * 1.25, y + Math.sin(a) * q); } c.fill(); } };
    for (let i = 0; i < (R > 2 ? 15 : 9); i++) { const x = rr() * 1024, y = 90 + rr() * 330, r = 34 + rr() * (R > 2 ? 78 : 62); isl(x, y, r * 1.1, PAL[1]); isl(x, y, r * 0.86, PAL[2]); } c.fillStyle = 'rgba(255,253,246,0.92)'; c.fillRect(0, 0, 1024, 26); c.fillRect(0, 488, 1024, 24);
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; const g = new THREE.Group(), m = new THREE.Mesh(new THREE.SphereGeometry(R, 64, 44), new THREE.MeshLambertMaterial({ map: tx })); m.castShadow = true; g.add(m);
    if (R > 2) { const up = new THREE.Vector3(0, 1, 0); for (let i = 0; i < 26; i++) { const o = i % 4 === 1 ? P.house([0xc9523c, 0x4f7090, 0x9a7a52][i % 3]) : i % 7 === 3 ? P.canal(i, 4, 3) : pine(1); const y = 1 - 2 * (i + 0.5) / 26, a = i * 2.39996, q = Math.sqrt(1 - y * y), n = new THREE.Vector3(Math.cos(a) * q, y, Math.sin(a) * q); o.position.copy(n).multiplyScalar(R - 0.05); o.quaternion.setFromUnitVectors(up, n); o.scale.multiplyScalar(i % 7 === 3 && i % 4 !== 1 ? 0.16 : 0.45); g.add(o); } }
    return g; },
  rack: () => { const g = new THREE.Group(); g.add(build(b => { b.box(0x343a44, 2, 5.6, 1.6, 0, 2.8, 0); for (let i = 0; i < 9; i++) b.box(0x20242a, 1.7, 0.44, 0.06, 0, 0.6 + i * 0.56, 0.8).box(0x4a525e, 1.7, 0.04, 0.08, 0, 0.84 + i * 0.56, 0.8); })); return g; },
  hand: () => build(b => { const sk = 0xf6d9bd; b.sph(sk, 1, 0, 0, 0, 1.25, 0.6, 1.1); for (let i = 0; i < 4; i++) b.sph(sk, 0.34, -0.85 + i * 0.55, -0.35 - (i % 3 ? 0.12 : 0), 1.15, 0.8, 0.8, 1.9, [0.55, 0, 0]); b.sph(sk, 0.36, 1.3, -0.3, 0.35, 0.8, 0.8, 1.6, [0.5, 0.7, 0]); b.cyl(0xfff6dc, 1.15, 1.5, 1.8, 0, 0.35, -1.7, [-1.35, 0, 0], 26).cyl(GOLD, 1.54, 1.54, 0.2, 0, 0.55, -2.6, [-1.35, 0, 0], 26); }, OUT_MID),
  lantern: () => { const g = new THREE.Group(); g.add(build(b => b.box(0x5a4a2a, 0.36, 0.06, 0.36, 0, 0, 0).box(0x5a4a2a, 0.36, 0.06, 0.36, 0, 0.5, 0).cone(0x5a4a2a, 0.26, 0.2, 0, 0.62, 0).box(0x5a4a2a, 0.04, 0.5, 0.04, 0.16, 0.25, 0.16).box(0x5a4a2a, 0.04, 0.5, 0.04, -0.16, 0.25, 0.16).box(0x5a4a2a, 0.04, 0.5, 0.04, 0.16, 0.25, -0.16).box(0x5a4a2a, 0.04, 0.5, 0.04, -0.16, 0.25, -0.16))); const f = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), basic(0xffc860, { fog: false })); f.position.y = 0.24; g.add(f); return g; },
  domino: (c = 0xf3eee2) => build(b => b.box(c, 0.22, 1.5, 0.8, 0, 0.75, 0).box(INK, 0.24, 0.03, 0.7, 0, 0.75, 0)),
});
// 蜡烛的更新：off 是熄灭的 τ；secOf 把 τ 换成秒由引擎里 t 估
export const flame = (off = 99, ph = 0, L) => { let toff = null; return (tau, t, o) => { const u = o.userData, on = tau < off; u.f.visible = on; const w = 1 + 0.12 * Math.sin(t * 11 + ph) + 0.08 * Math.sin(t * 23 + ph * 2); u.f.scale.set(1, w, 1); u.f.rotation.z = Math.sin(t * 5 + ph) * 0.07; if (L) L.intensity = on ? L.userData.I * (0.9 + 0.1 * w) : 0; const k = (tau - off) * 9; u.sm.visible = !on && k < 1.6; if (u.sm.visible) u.sm.children.forEach((q, i) => { const a = clamp(k * 1.3 - i * 0.1, 0, 2); q.position.set(Math.sin(a * 5 + i) * 0.07 * a, a * 0.8, 0); q.scale.setScalar(0.6 + a * 1.6); q.visible = a > 0; q.material.opacity = 0.42 * Math.max(0, 1 - a * 0.7); }); }; };

// ───── 会堂内景 ─────
export function hall(s) {
  planks(s, 26, 34, 0, -1, [0x5a4436, 0x523d30, 0x614a3a, 0x574234]);
  for (const x of [-6.6, 6.6]) for (let z = -13; z <= 10; z += 5.6) s.prop(build(b => b.cyl(0xb8a88c, 0.6, 0.66, 9, 0, 4.5, 0, null, 24).box(0xa8987c, 1.7, 0.4, 1.7, 0, 0.2, 0).box(0xa8987c, 1.7, 0.5, 1.7, 0, 9, 0)), x, 0, z);
  wall(s, 28, 13, 0, -16, 0, 0x8f7f68); wall(s, 36, 13, -11.5, -1, 1.571, 0x84745e); wall(s, 36, 13, 11.5, -1, -1.571, 0x84745e);
  for (const x of [-5, 5]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 5), basic(0x8fa6d0)); w.position.set(x, 7, -15.8); s.g.add(w); const a = new THREE.Mesh(new THREE.CircleGeometry(0.85, 24, 0, Math.PI), basic(0x8fa6d0)); a.position.set(x, 9.5, -15.8); s.g.add(a); s.prop(build(b => b.box(0x4a3e30, 0.1, 5.8, 0.1, 0, 0, 0).box(0x4a3e30, 1.7, 0.1, 0.1, 0, 0.9, 0).box(0x4a3e30, 1.7, 0.1, 0.1, 0, -0.9, 0), null), x, 7.3, -15.7); }
  s.prop(build(b => b.box(0x5a3a26, 4.4, 6, 1.2, 0, 3, 0).box(0x6a4a30, 5, 0.4, 1.5, 0, 6.2, 0).box(0x7a5a38, 1.7, 4.6, 0.2, -0.95, 2.8, 0.6).box(0x7a5a38, 1.7, 4.6, 0.2, 0.95, 2.8, 0.6).sph(GOLD, 0.12, -0.25, 2.8, 0.75).sph(GOLD, 0.12, 0.25, 2.8, 0.75).cone(0x6a4a30, 2.6, 1.2, 0, 7, 0, [0, 0.785, 0], 0.3)), 0, 0, -14.9);
  s.prop(build(b => { b.box(0x6a4e38, 6.4, 0.7, 4, 0, 0.35, 0).box(0x7a5c42, 5.4, 0.3, 0.7, 0, 0.15, 2.3); for (const x of [-3, 3]) { b.box(0x5a4030, 0.16, 1.2, 0.16, x, 1.3, 1.8).box(0x5a4030, 0.16, 1.2, 0.16, x, 1.3, -1.8).box(0x7a5c42, 0.14, 0.14, 3.8, x, 1.9, 0); } b.box(0x5a4030, 1.7, 1.1, 0.7, 0, 1.25, 1.0).box(0xe9dcc0, 1.8, 0.1, 0.9, 0, 1.86, 1.0, [0.3, 0, 0]); }), 0, 0, -7);
}
// ───── 阁楼 ─────
export function attic(s, x0 = 0, o = {}) {
  planks(s, 14, 12, x0, 0); wall(s, 14, 6.5, x0, -5, 0, 0xb9a88a);
  s.prop(build(b => b.box(0x6a5240, 0.3, 7.4, 0.4, 0, 0, 0)), x0 - 6.2, 4.0, -4.6, 1, 0).rotation.z = -0.5; s.prop(build(b => b.box(0x6a5240, 0.3, 7.4, 0.4, 0, 0, 0)), x0 + 6.2, 4.0, -4.6, 1, 0).rotation.z = 0.5;
  s.prop(build(b => b.box(0x6a5240, 14, 0.36, 0.4, 0, 6.3, 0)), x0, 0, -4.7);
  // 窗：发光的玻璃加十字窗棂
  const W = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.8), basic(o.night ? 0x6f86b8 : 0xfff0c8)); W.position.set(x0 - 2.2, 3.3, -4.83); s.g.add(W);
  s.prop(build(b => b.box(0x5a4030, 3.0, 0.2, 0.3, 0, 1.5, 0).box(0x5a4030, 3.2, 0.24, 0.5, 0, -1.5, 0.06).box(0x5a4030, 0.2, 3, 0.3, -1.4, 0, 0).box(0x5a4030, 0.2, 3, 0.3, 1.4, 0, 0).box(0x5a4030, 0.1, 2.8, 0.14, 0, 0, 0).box(0x5a4030, 2.7, 0.1, 0.14, 0, 0.2, 0)), x0 - 2.2, 3.3, -4.76);
  s.prop(P.shelf(), x0 + 3.6, 0, -4.5, 1.0);
  if (!o.night) { const f = shaft(s, x0 - 0.9, 2.1, -2.0, 0.7, 1.7, 6.2, 0.32, 0.98, 0.13); }
  motes(s, 26, [6, 4, 4], [x0 - 0.8, 2.4, -1.4]);
}
// 街道：两排荷兰房子
export function street(s, x0 = 0, o = {}) {
  floor(s, o.c || 0xd9cfb8, 70, x0, 0);
  const st = build(b => { const r = rng(4); for (let i = 0; i < 260; i++) { const a = (r() - 0.5) * 44, z = (r() - 0.5) * 13; b.box([0xcabfa6, 0xc2b69c, 0xd2c8b0][i % 3], 0.5 + r() * 0.4, 0.05, 0.3 + r() * 0.2, a, 0.02, z); } }, null); st.receiveShadow = true; st.castShadow = false; s.prop(st, x0, 0, 0);
  for (let i = 0; i < 13; i++) s.prop(P.canal(i * 3 + 1, 5.2 + (i * 7 % 5) * 0.8, 3.2), x0 - 21 + i * 3.5, 0, -9.5);
  if (!o.one) for (let i = 0; i < 13; i++) s.prop(P.canal(i * 2 + 3, 5 + (i * 5 % 4) * 0.9, 3.2), x0 - 21 + i * 3.5, 0, 9.5, 1, Math.PI);
  for (const [x, k] of [[-24, 0], [24, 1]]) for (let j = -1; j < 2; j++) s.prop(P.canal(j + 4 + k, 6.5, 3.4), x0 + x, 0, j * 4, 1, k ? -1.571 : 1.571);
}
// 会起伏的海：顶点动画，物体可以问某点的浪高
export function sea(s, x0, z0, size = 90, n = 90, c0 = 0x4f8fa8, c1 = 0xbfe0e0) {
  const geo = new THREE.PlaneGeometry(size, size, n, n); geo.rotateX(-Math.PI / 2); const pos = geo.attributes.position, col = new Float32Array(pos.count * 3); geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true })); m.receiveShadow = true;
  const H = (x, z, t) => 0.85 * Math.sin(x * 0.42 + t * 0.9) * Math.cos(z * 0.22 + t * 0.3) + 0.5 * Math.sin(z * 0.6 - t * 1.1 + x * 0.18) + 0.2 * Math.sin(x * 1.3 + z * 0.9 + t * 1.9);
  const a = new THREE.Color(c0), b = new THREE.Color(c1), q = new THREE.Color();
  s.prop(m, x0, 0, z0, 1, 0, (tau, t) => { if (!s.g.visible) return; for (let i = 0; i < pos.count; i++) { const h = H(pos.getX(i), pos.getZ(i), t); pos.setY(i, h); q.copy(a).lerp(b, clamp(h * 0.42 + 0.32, 0, 1) ** 1.6); col[i * 3] = q.r; col[i * 3 + 1] = q.g; col[i * 3 + 2] = q.b; } pos.needsUpdate = true; geo.attributes.color.needsUpdate = true; geo.computeVertexNormals(); });
  return { m, H };
}
// 整个小人刷成一种颜色（水做的、光做的、影子）
export function tint(a, mat) { a.o.fig.traverse(x => { if (x.isMesh && x.material === MAT) { x.material = mat; } }); return a; }
export function clip(a, plane, mat) { const ms = new Map(); a.o.fig.traverse(x => { if (!x.isMesh) return; if (!ms.has(x.material)) { const m = (mat && x.material === MAT) ? mat.clone() : x.material.clone(); m.clippingPlanes = [plane]; ms.set(x.material, m); } x.material = ms.get(x.material); }); return a; }
export const bez = (a, b, c, u) => a.map((_, i) => (1 - u) * (1 - u) * a[i] + 2 * u * (1 - u) * b[i] + u * u * c[i]);
export function dots(pts, r = 0.1, c = INK) { const geo = new THREE.SphereGeometry(r, 8, 6), m = basic(c), g = new THREE.Group(); for (const p of pts) { const q = new THREE.Mesh(geo, m); q.position.set(...p); g.add(q); } return g; }
export function rope(a, b, r = 0.03, c = 0x6a4a34) { const A = new THREE.Vector3(...a), Bv = new THREE.Vector3(...b), d = Bv.clone().sub(A), m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), 6), basic(c)); m.position.copy(A).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); return m; }
