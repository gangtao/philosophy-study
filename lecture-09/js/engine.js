// 时间轴引擎：解说一句一句排时间，场景、人物、标签、镜头都挂在“第几句的百分之几”上。
// 全部是时间的纯函数，拖到任意一帧都能重算，所以可以分段并行渲染。
import * as THREE from 'three';
import { makeFigure, pose, express, fogOutline } from './chibi.js';
import { solve, apply, Post, makeSky } from './cine.js';
import { disc as mkDisc, lerp, clamp, sst, PAPER } from './kit.js';

export const E = { lines: [], starts: [], durs: [], total: 0, scenes: [], cards: [], fps: 30 };
const CPS = 5.2, GAP = 0.42;

// lines: [{ text, gap }]；voice: 有配音时每句的时长（秒），没有就按字数估
export function setScript(lines, voice) {
  E.lines = lines; let t = 0.5;
  lines.forEach((l, i) => {
    const n = l.text.replace(/[，。：？！“”《》、\s]/g, '').length;
    E.starts[i] = t; E.durs[i] = voice && voice[i] ? voice[i] : Math.max(1.8, n / CPS + 0.25 * (l.text.match(/[，：。？]/g) || []).length);
    t += E.durs[i] + GAP + (l.gap || 0);
    l.end = t; // 下一句（或片尾）开始的时刻
  });
  E.total = t + 0.3;
  // 字幕：长句按标点切成一行以内的小段，按字数分时间
  lines.forEach((l, i) => {
    // 字幕断行：每段不超过 24 个字，长短尽量匀，优先断在句号后面，不留一闪而过的短段
    const parts = l.text.match(/[^，。：？！]+[，。：？！”]*/g) || [l.text], N = parts.length, best = [0], from = [0];
    for (let b = 1; b <= N; b++) { best[b] = Infinity; for (let a = 0; a < b; a++) { const c = parts.slice(a, b).join(''), n = c.length; if (n > 24 && b - a > 1) continue; const v = best[a] + 30 + (n < 12 ? (12 - n) * 12 : 0) + Math.max(0, n - 18) ** 2 * 0.6 + (/[。？！]”?$/.test(c) ? 0 : 14) + parts.slice(a, b - 1).filter(q => /[。？！]”?$/.test(q)).length * 9; if (v < best[b]) { best[b] = v; from[b] = a; } } }
    const chunks = []; for (let b = N; b > 0; b = from[b]) chunks.unshift(parts.slice(from[b], b).join(''));
    const tot = chunks.reduce((a, c) => a + c.length, 0); let a = 0;
    l.chunks = chunks.map(c => { const o = { text: c.replace(/[，：]$/, ''), a: a / tot }; a += c.length; o.b = a / tot; return o; });
  });
}
// 剪过的句子：w 是 [[原配音里的秒, 新配音里的秒], …] 的分段线性对应，场景里的 τ 仍按原配音写，这里换算
const wmap = (w, x, a, b) => {
  if (x <= w[0][a]) return w[0][b] + (x - w[0][a]);
  for (let k = 1; k < w.length; k++) if (x <= w[k][a]) { const p = w[k - 1], q = w[k], d = q[a] - p[a]; return d > 1e-9 ? p[b] + (q[b] - p[b]) * (x - p[a]) / d : q[b]; }
  const z = w[w.length - 1]; return z[b] + (x - z[a]);
};
export const LT = (i, f = 0) => { const w = E.lines[i] && E.lines[i].w; return E.starts[i] + (w ? wmap(w, f * w[w.length - 1][0], 0, 1) : E.durs[i] * f); };
const FR = (i, x) => { const w = E.lines[i].w; return clamp(w ? wmap(w, x, 1, 0) / w[w.length - 1][0] : x / E.durs[i], 0, 1); };

let sky, post, ground, curS = null;
let scene3, cam, renderer, amb, sun, labRoot, subEl, chapEl, fadeEl, cardEl, stars, inkEl, inkCx;
// 章节口的墨晕开转场：旧场景被一团墨吞没（INK 秒），新场景从墨团中间化开露出来
const INK = 0.7;
function inkDraw(k, inn, seed) {   // k 0..1；inn=false 墨团长大盖住画面，inn=true 满屏墨从中间化开
  const w = inkEl.width = innerWidth * devicePixelRatio, h = inkEl.height = innerHeight * devicePixelRatio, c = inkCx;
  c.clearRect(0, 0, w, h); if (k <= 0 || k >= 1 && inn) return;
  const rnd = (i) => { const x = Math.sin(seed * 12.9898 + i * 78.233) * 43758.5453; return x - Math.floor(x); };
  const cx = w * (0.38 + 0.24 * rnd(1)), cy = h * (0.36 + 0.24 * rnd(2)), R = Math.hypot(w, h) * 0.95;
  const blob = (r, ph) => { c.beginPath(); for (let a = 0; a <= 64; a++) { const th = a / 64 * Math.PI * 2;
      const q = r * (1 + 0.13 * Math.sin(3 * th + ph) + 0.07 * Math.sin(7 * th + 2 * ph + rnd(3) * 6) + 0.04 * Math.sin(13 * th + rnd(4) * 6));
      const x = cx + q * Math.cos(th), y = cy + q * Math.sin(th) * 0.92; a ? c.lineTo(x, y) : c.moveTo(x, y); } c.closePath(); };
  const e = k * k * (3 - 2 * k);
  if (!inn) {   // 墨滴落下后向外洇开：几层由淡到浓，边缘发毛
    for (let j = 0; j < 4; j++) { c.fillStyle = `rgba(38,34,30,${0.22 + 0.26 * j})`; blob(R * Math.min(1, e * (1.18 - 0.08 * j)) + 2, rnd(5) * 6 + j * 0.4); c.fill(); }
    for (let j = 0; j < 14; j++) { const th = rnd(10 + j) * 6.283, d = R * e * (0.75 + 0.5 * rnd(30 + j)), s = h * 0.012 * (0.4 + rnd(50 + j)) * (1 - e * 0.5);
      c.fillStyle = 'rgba(38,34,30,0.85)'; c.beginPath(); c.arc(cx + d * Math.cos(th), cy + d * Math.sin(th), s, 0, 7); c.fill(); }
  } else {      // 满屏墨，中间一个洇开的洞越来越大，墨同时变淡
    c.fillStyle = `rgba(38,34,30,${1 - 0.6 * e})`; c.fillRect(0, 0, w, h);
    c.globalCompositeOperation = 'destination-out';
    for (let j = 0; j < 4; j++) { c.fillStyle = `rgba(0,0,0,${0.3 + 0.23 * j})`; blob(R * e * (1.2 - 0.1 * j), rnd(6) * 6 + j * 0.5); c.fill(); }
    c.globalCompositeOperation = 'source-over';
  }
}
// 灯光预设：[天顶色, 地平线/雾色, 环境光强, 环境光色, 主光强, 主光色, 主光方向, 雾近, 雾远, 暗角]
export const LIT = {
  day:   { sky: [0xdfe6dc, 0xf3ebd8], amb: 2.3, ac: 0xfffaf0, sun: 2.3, sc: 0xfff0d8, dir: [-9, 14, 7], fog: [26, 95], vig: 0.10 },
  gold:  { sky: [0xe9d3a8, 0xf6e3bf], amb: 2.0, ac: 0xffeed6, sun: 3.3, sc: 0xffc98a, dir: [-13, 7, 4], fog: [22, 85], vig: 0.18 },
  room:  { sky: [0x6a5a4c, 0x8a7662], amb: 1.7, ac: 0xffe9d0, sun: 3.0, sc: 0xffe2b4, dir: [-10, 10, 3], fog: [30, 120], vig: 0.26 },
  night: { sky: [0x1e2742, 0x3a4668], amb: 0.95, ac: 0xb4c4f0, sun: 1.2, sc: 0xa9c0ff, dir: [8, 13, 5], fog: [24, 90], vig: 0.30, dark: 1, stars: 1 },
  candle:{ sky: [0x14100e, 0x2a211c], amb: 0.6, ac: 0xc9b6b0, sun: 0.8, sc: 0x8fa6d8, dir: [6, 12, -5], fog: [16, 60], vig: 0.42, dark: 1 },
  void:  { sky: [0x17181f, 0x2b2c38], amb: 1.3, ac: 0xd8dcf4, sun: 2.3, sc: 0xffe6c0, dir: [-7, 12, 8], fog: [40, 190], vig: 0.34, dark: 1 },
  storm: { sky: [0x6d6a66, 0xa39a8a], amb: 1.7, ac: 0xf0e2cc, sun: 2.2, sc: 0xffc48a, dir: [10, 9, -4], fog: [16, 70], vig: 0.34 },
  cells: { sky: [0x8a7a66, 0xb5a283], amb: 2.2, ac: 0xfff6e8, sun: 1.9, sc: 0xfff0d8, dir: [-5, 10, 12], fog: [120, 420], vig: 0.3 },
  paper: { sky: [0xf6efe0, 0xf3ebd8], amb: 2.1, ac: 0xffffff, sun: 1.2, sc: 0xfff4e0, dir: [-9, 14, 7], fog: [40, 160], vig: 0.06 },
};
const BG = { day: [0xf3ebd8, 2.4, 0.9, 0xfff4e0], dusk: [0xf1e2c8, 2.25, 1.0, 0xffd9a8], night: [0x2c3654, 1.5, 0.75, 0xa9c0ff], cave: [0x2a2320, 1.15, 0.55, 0xffb070] };

const SVGNS = 'http://www.w3.org/2000/svg';
const mkr = (id, c) => `<marker id="ar-${id}" viewBox="0 0 10 10" refX="8.6" refY="5" markerWidth="5.2" markerHeight="5.2" orient="auto-start-reverse"><path d="M0 0.6 L10 5 L0 9.4 z" fill="${c}"/></marker>`;
const DEFS = '<defs>' + mkr('ink', '#2e2824') + mkr('red', '#b8452f') + mkr('teal', '#2f7d70') + mkr('grey', '#8f8a7c') + '</defs>';
class Scene {
  constructor(def) { Object.assign(this, def); this.g = new THREE.Group(); this.g.visible = false; this.actors = []; this.props = []; this.labels = []; scene3.add(this.g); }
  disc(R = 7.5, x = 0, z = 0, y = 0, col) { const d = mkDisc(R, col); d.position.set(x, y, z); this.g.add(d); return d; }
  // keys: [τ, x, z, 朝向°, 姿态, {fall, y, vis, s}]
  actor(key, sc, keys, over) { const o = makeFigure(key, over); o.fig.scale.setScalar(sc); o.tilt = 0.1; this.g.add(o.fig); const a = { o, sc, keys, ph: this.actors.length * 1.7 }; this.actors.push(a); return a; }
  prop(obj, x = 0, y = 0, z = 0, s = 1, ry = 0, upd) { obj.position.set(x, y, z); obj.scale.multiplyScalar(s); obj.rotation.y = ry; this.g.add(obj); if (upd) this.props.push({ obj, upd }); return obj; }
  // at: [x,y,z]、(τ,t)=>[x,y,z]，或一个 actor（跟在头顶）
  label(html, at, t0 = 0, t1 = 99, cls = '', dy = 0) { const d = document.createElement('div'); d.className = 'lab ' + cls; d.innerHTML = html; labRoot.appendChild(d); const L = { d, at, t0, t1, dy, html }; this.labels.push(L); return L; }
  // 图表层：一张盖在画面上的 SVG（坐标 1600×900）。dia(内容, 出现, 消失, {draw: 画线用时, upd})
  dia(markup, t0 = 0, t1 = 99, opt = {}) {
    if (!this.svg) { this.svg = document.createElementNS(SVGNS, 'svg'); this.svg.setAttribute('viewBox', '0 0 1600 900'); this.svg.setAttribute('class', 'board'); if (!document.getElementById('dia-defs')) { const d = document.createElementNS(SVGNS, 'svg'); d.id = 'dia-defs'; d.setAttribute('width', 0); d.setAttribute('height', 0); d.style.position = 'absolute'; d.innerHTML = DEFS; document.body.appendChild(d); } this.svg.style.display = 'none'; labRoot.appendChild(this.svg); this.dias = []; }
    const g = document.createElementNS(SVGNS, 'g'); g.setAttribute('class', 'dg'); g.innerHTML = markup; this.svg.appendChild(g);
    const D = { g, t0, t1, ...opt, draws: [...g.querySelectorAll('.draw')] }; for (const e of D.draws) { e.setAttribute('pathLength', '1'); e.style.strokeDasharray = '1 1'; }
    this.dias.push(D); return D;
  }
  tau(t) { let tau = 0; for (let i = this.l0; i <= this.l1; i++) if (t >= E.starts[i]) tau = i - this.l0 + FR(i, t - E.starts[i]); return tau; }
  update(t) {
    const tau = this.tau(t), v = new THREE.Vector3();
    for (const a of this.actors) {
      const K = a.keys; let i = 0; while (i < K.length - 1 && K[i + 1][0] <= tau) i++;
      const k0 = K[i], k1 = K[Math.min(i + 1, K.length - 1)], u0 = k1 === k0 ? 0 : clamp((tau - k0[0]) / (k1[0] - k0[0]), 0, 1), u = u0 * u0 * (3 - 2 * u0);
      const e0 = k0[5] || {}, e1 = k1[5] || {}, o = a.o;
      const moving = k1 !== k0 && (k0[1] !== k1[1] || k0[2] !== k1[2]) && u0 > 0 && u0 < 1;
      o.fig.position.set(lerp(k0[1], k1[1], u), lerp(e0.y || 0, e1.y || 0, u), lerp(k0[2], k1[2], u));
      o.fig.rotation.y = lerp(K[Math.max(0, i - 1)][3], k0[3], clamp((t - (a.ts ? a.ts[i] : 0)) / 0.45, 0, 1)) * Math.PI / 180;
      o.fall = lerp(e0.fall || 0, e1.fall || 0, u);
      o.fig.visible = e0.vis !== false && tau >= K[0][0];
      const s = a.sc * lerp(e0.s ?? 1, e1.s ?? 1, u); o.fig.scale.setScalar(s);
      if (o.fig.visible) {
        const kp = K[Math.max(0, i - 1)], now = tau < K[0][0] ? 'idle' : k0[4], tk = a.ts ? a.ts[i] : -9, b = clamp((t - tk) / 0.32, 0, 1);
        if (i > 0 && kp[4] !== now && b < 1) { pose(o, kp[4], t, a.ph); const J = [o.upper, o.head, o.armL, o.armR, o.legL, o.legR, o.wp, o.inner], S0 = J.map(j => [j.rotation.x, j.rotation.y, j.rotation.z, j.position.y]); pose(o, now, t, a.ph); const w = b * b * (3 - 2 * b); J.forEach((j, n) => { j.rotation.set(lerp(S0[n][0], j.rotation.x, w), lerp(S0[n][1], j.rotation.y, w), lerp(S0[n][2], j.rotation.z, w)); j.position.y = lerp(S0[n][3], j.position.y, w); }); }
        else pose(o, now, t, a.ph);
        const ep = kp[5] || {}; express(o, ep.m, e0.m, i > 0 ? b : 1, lerp(ep.gx || 0, e0.gx || 0, b), lerp(ep.gy || 0, e0.gy || 0, b));
        if (a.upd) a.upd(tau, t, o);
      }
      a.moving = moving;
    }
    for (const p of this.props) p.upd(tau, t, p.obj);
    // 镜头：找到当前这一镜，按真实秒数（不是 τ）走，停顿的时候机位也在动
    let q = 0; while (q < this.shots.length - 1 && this.shots[q + 1].ta <= t) q++;
    const sh = this.shots[q], S = curS = solve(sh, clamp((t - sh.ta) / Math.max(0.01, sh.tb - sh.ta), 0, 1), tau, t, t);
    this.shot = q; let li = LIT[sh.lit || this.lit || 'day']; if (sh.lit2) { const k = sst(sh.mix[0], sh.mix[1], (t - sh.ta) / (sh.tb - sh.ta)); if (k > 0) li = k >= 1 ? LIT[sh.lit2] : mixL(li, LIT[sh.lit2], k); }
    apply(cam, S); S.vig = li.vig; lightUp(li, S.l, sh.sun || this.sun);
    if (this.after) this.after(tau, t, S, q);
    for (const L of this.labels) {
      const on = sst(L.t0, L.t0 + (L.fi || 0.07), tau) * (1 - sst(L.t1 - 0.05, L.t1, tau));
      if (on < 0.01) { L.d.style.display = 'none'; continue; }
      let p = L.at; if (typeof p === 'function') p = p(tau, t); else if (p && p.o) { const f = p.o.fig; p = [f.position.x, f.position.y + 1.95 * f.scale.x + L.dy, f.position.z]; }
      if (L.text) L.d.innerHTML = L.text(tau, t);
      v.set(p[0], p[1], p[2]).project(cam); if (v.z > 1) { L.d.style.display = 'none'; continue; }
      L.d.style.display = ''; L.d.style.opacity = on;
      L.d.style.left = (v.x * 0.5 + 0.5) * 100 + '%'; L.d.style.top = (-v.y * 0.5 + 0.5) * 100 + '%';
      L.d.style.transform = `translate(-50%,-50%) scale(${0.7 + 0.3 * on})`;
    }
    if (this.svg) {
      this.svg.style.display = '';
      for (const D of this.dias) {
        const on = sst(D.t0, D.t0 + (D.fi || 0.07), tau) * (1 - sst(D.t1 - 0.05, D.t1, tau));
        D.g.style.display = on < 0.01 ? 'none' : ''; if (on < 0.01) continue;
        D.g.style.opacity = on; if (!D.still) D.g.setAttribute('transform', `translate(0 ${(1 - on) * 14})`);
        if (D.draws.length) { const k = 1 - sst(D.t0, D.t0 + (D.draw || 0.15), tau); for (const e of D.draws) e.style.strokeDashoffset = k; }
        if (D.upd) D.upd(tau, t, D.g);
      }
    }
  }
  hide() { this.g.visible = false; for (const L of this.labels) L.d.style.display = 'none'; if (this.svg) this.svg.style.display = 'none'; }
}

const mixL = (a, b, k) => { const c = (x, y) => new THREE.Color(x).lerp(new THREE.Color(y), k).getHex(), n = (x, y) => lerp(x, y, k); return { sky: [c(a.sky[0], b.sky[0]), c(a.sky[1], b.sky[1])], amb: n(a.amb, b.amb), ac: c(a.ac, b.ac), sun: n(a.sun, b.sun), sc: c(a.sc, b.sc), dir: a.dir.map((v, i) => n(v, b.dir[i])), fog: a.fog.map((v, i) => n(v, b.fog[i])), vig: n(a.vig, b.vig) }; };
let litNow = null;
function lightUp(L, at, dir) {
  if (litNow !== L) { litNow = L; sky.material.uniforms.a.value.setHex(L.sky[0]); sky.material.uniforms.b.value.setHex(L.sky[1]); amb.intensity = L.amb; amb.color.setHex(L.ac); sun.intensity = L.sun; sun.color.setHex(L.sc); scene3.fog.color.setHex(L.sky[1]); scene3.fog.near = L.fog[0]; scene3.fog.far = L.fog[1]; stars.visible = !!L.stars; fogOutline(L.sky[1], L.fog[0], L.fog[1]); }
  const d = dir || L.dir; sun.target.position.set(at.x, 0, at.z); sun.position.set(at.x + d[0] * 1.6, d[1] * 1.6, at.z + d[2] * 1.6); sun.target.updateMatrixWorld();
}
export function scene(l0, l1, def) { E.scenes.push({ l0, l1, def }); }
export function card(after, dur, html) { E.cards.push({ after, dur, html }); }

export async function boot() {
  await document.fonts.load('20px WK', '哲学思想');
  const cv = document.getElementById('gl');
  renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' }); renderer.localClippingEnabled = true;
  renderer.setPixelRatio(1); renderer.info.autoReset = true; renderer.setSize(innerWidth, innerHeight); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  scene3 = new THREE.Scene(); scene3.fog = new THREE.Fog(PAPER, 30, 120); sky = makeSky(); scene3.add(sky); post = new Post(renderer, innerWidth, innerHeight);
  amb = new THREE.AmbientLight(0xffffff, 2.4); scene3.add(amb);
  sun = new THREE.DirectionalLight(0xfff4e0, 0.9); sun.position.set(-9, 14, 7); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 1, far: 70 }); sun.shadow.intensity = 0.62; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; scene3.add(sun, sun.target);
  cam = new THREE.PerspectiveCamera(24, innerWidth / innerHeight, 0.25, 420);
  ground = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), new THREE.ShadowMaterial({ opacity: 0.1 })); ground.rotation.x = -Math.PI / 2; ground.position.y = -0.5; ground.receiveShadow = true; ground.visible = false; scene3.add(ground);
  { // 夜空的星
    const n = 260, p = new Float32Array(n * 3); let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < n; i++) { p[i * 3] = (r() - 0.5) * 150; p[i * 3 + 1] = 6 + r() * 42; p[i * 3 + 2] = -40 - r() * 20; const a = r() * 6.283, e = 0.12 + r() * 1.2, R = 200; p[i * 3] = R * Math.cos(e) * Math.sin(a); p[i * 3 + 1] = R * Math.sin(e); p[i * 3 + 2] = -R * Math.cos(e) * Math.cos(a); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    stars = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xfff6d8, size: 3.2, sizeAttenuation: false, transparent: true, fog: false })); stars.frustumCulled = false; stars.visible = false; scene3.add(stars);
  }
  labRoot = document.getElementById('labs'); subEl = document.getElementById('sub'); chapEl = document.getElementById('chap'); fadeEl = document.getElementById('fade'); inkEl = document.getElementById('ink'); inkCx = inkEl.getContext('2d'); cardEl = document.getElementById('card');
  E.scenes = E.scenes.map(({ l0, l1, def }) => { const s = new Scene({ l0, l1, ...def }); const got = def.build(s); if (got) s.shots = got; s.t0s = l0 === 0 ? 0 : E.starts[l0] - 0.25; return s; });
  // 卡片（片名、片尾）：插在某一句后面的空档里
  for (const c of E.cards) { c.t0 = c.after < 0 ? 0 : E.lines[c.after].end - (E.lines[c.after].gap || 0) + 0.1; c.t1 = c.t0 + c.dur; if (c.t1 > E.total - 2.5) c.t1 = E.total + 9; }   // 片尾卡停到最后一帧，不再淡回场景
  const T = (sc, tau) => { const i = Math.min(sc.l1, sc.l0 + Math.floor(tau)); return LT(i, Math.min(1, tau - (i - sc.l0))); }; // 场景里的 τ 换成秒
  // 阅读时间：标签和图表至少停“字数 ÷ 4.5 + 1.5”秒（tools/readcheck.js 查）。停不够的，往后延到够为止，
  // 但不越过场景结尾，也不延那些被同一位置的下一块字接班的（它们一换一接，延长就会叠在一起）
  // 每一镜、每个动作的起点换算成秒
  for (const sc of E.scenes) {
    const s0 = sc.l0 === 0 ? 0 : E.starts[sc.l0] - 0.25, s1 = E.lines[sc.l1].end - 0.25;
    sc.shots.forEach((h, i) => { h.ta = i ? T(sc, h.a) : s0; h.tb = i < sc.shots.length - 1 ? T(sc, sc.shots[i + 1].a) : s1; if (!h.k) h.k = [[0, h.c0], [1, h.c1 || h.c0]]; h.kickS = (h.kick || []).map(x => T(sc, x)); });
    for (const a of sc.actors) a.ts = a.keys.map(k => T(sc, Math.min(k[0], sc.l1 - sc.l0 + 1)));
  }
  const nch = s => (s.match(/[\u3400-\u9fff]/g) || []).length + (s.match(/[A-Za-z]+/g) || []).length + (s.match(/\d+/g) || []).length;
  for (const sc of E.scenes) {
    const end = E.lines[sc.l1].end - 0.25, span = sc.l1 - sc.l0 + 1;
    const items = sc.labels.map(L => ({ o: L, txt: L.d.textContent })).concat((sc.dias || []).filter(D => !D.still).map(D => ({ o: D, txt: [...D.g.querySelectorAll('text:not(.deco)')].map(e => e.textContent).join('') })));
    for (const it of items) {
      const L = it.o; if (!it.txt.trim()) continue;
      const next = items.some(m => m !== it && Math.abs(m.o.t0 - L.t1) < 0.03);
      const need = nch(it.txt) / 4.5 + 1.6, seen = () => Math.min(end, T(sc, L.t1 - 0.025)) - T(sc, L.t0 + 0.035); if (seen() >= need) continue;
      // 先往后延，再往前提，都不越过它所在的那一镜
      const s0 = T(sc, L.t0 + 0.035), h = sc.shots.find(h => s0 < h.tb - 0.05) || sc.shots.at(-1), hb = L.t1 >= span ? end : Math.max(h.tb, T(sc, Math.min(span, L.t1)));
      if (!next && L.t1 < span) { const want = s0 + need + 0.3; L.t1 = Math.max(L.t1, want >= end - 0.01 ? span + 1 : Math.min(sc.tau(want), sc.tau(hb - 0.01))); }
const lack = need - seen(); if (lack > 0) { const ta = sc.tau(Math.max(h.ta, sc.t0s + 0.26)), w = sc.tau(Math.max(E.starts[sc.l0], T(sc, L.t0) - lack - 0.05)); if (w < ta + 0.02) { L.t0 = Math.min(L.t0, ta); L.fi = 0.025; } else L.t0 = Math.min(L.t0, w); }   // 顶到换镜头的那一刻：跟着新镜头一起亮，不提前压在上一镜上
    }
  }
  window.__info = { total: E.total, fps: E.fps, frames: Math.ceil(E.total * E.fps), starts: E.starts, durs: E.durs, lines: E.lines.map(l => l.text), warps: E.lines.map(l => l.w || null),
    scenes: E.scenes.map(sc => ({ l0: sc.l0, l1: sc.l1, bg: sc.lit || 'day', chap: sc.chap, sfx: sc.sfx || null, shots: sc.shots.map(h => [h.ta, h.tb, h.n || '']), t0: sc.l0 === 0 ? 0 : E.starts[sc.l0] - 0.25, t1: E.lines[sc.l1].end - 0.25, pops: sc.labels.map(L => T(sc, L.t0)).concat((sc.dias || []).map(D => T(sc, D.t0))) })),
    cards: E.cards.map(c => [c.t0, c.t1]) };
  window.__seek = seek; seek(+(new URLSearchParams(location.search).get('t') || 0));
  if (!new URLSearchParams(location.search).has('shot')) play();
}

const NODRAW = new URLSearchParams(location.search).has('nodraw');   // 自查脚本只看字的位置，不画三维画面
function seek(t) {
  t = clamp(t, 0, E.total - 0.001);
  let act = null, li = -1;
  E.lines.forEach((l, i) => { if (t >= E.starts[i]) li = i; });
  for (const s of E.scenes) { const t0 = s.l0 === 0 ? 0 : E.starts[s.l0] - 0.25, t1 = E.lines[s.l1].end - 0.25; if (t >= t0 && t < t1 || (s === E.scenes[E.scenes.length - 1] && t >= t0)) { act = s; s.t0 = t0; s.t1 = t1; } else s.hide(); }
  let fade = 0;
  if (act) {
    act.g.visible = true; act.update(t);
    const LL = LIT[act.shots[act.shot].lit || act.lit || 'day']; document.body.classList.toggle('night', !!LL.dark);
    const last = act === E.scenes[E.scenes.length - 1];
    const si = E.scenes.indexOf(act), prev = E.scenes[si - 1], next = E.scenes[si + 1];
    const inkIn = prev && prev.chap !== act.chap, inkOut = next && next.chap !== act.chap && !E.cards.some(c => Math.abs(c.t0 - act.t1) < 1.5);
    // 章内场景之间是硬切；片头从黑里亮起；片名卡前后淡一下
    const cardNext = next && E.cards.some(c => Math.abs(c.t0 - act.t1) < 6 && c.t0 > act.t0);
    fade = act.l0 === 0 ? 1 - sst(0, 0.7, t) : 0;
    if (inkIn && t < act.t0 + INK) inkDraw((t - act.t0) / INK, true, si);
    else if (inkOut && t > act.t1 - INK) inkDraw((t - (act.t1 - INK)) / INK, false, si + 1);
    else inkDraw(0);
    if (chapEl.dataset.h !== (act.chap || '')) { chapEl.innerHTML = chapEl.dataset.h = act.chap || ''; } { const c0 = E.scenes.find(z => z.chap === act.chap), k = sst(c0.t0s + 0.5, c0.t0s + 0.9, t) * (1 - sst(c0.t0s + 5.2, c0.t0s + 5.7, t)); chapEl.style.display = act.chap && k > 0.01 ? '' : 'none'; chapEl.style.opacity = k; }
    fadeEl.style.background = act.l0 === 0 ? '#100d0b' : '#f3ebd8';
  }
  let ch = null;
  if (li >= 0 && t < E.starts[li] + E.durs[li] + 0.25) { const f = E.lines[li].w ? Math.min(0.9999, FR(li, t - E.starts[li])) : (t - E.starts[li]) / E.durs[li]; ch = E.lines[li].chunks.find(c => f < c.b) || E.lines[li].chunks.at(-1); }
  subEl.textContent = ch ? ch.text : ''; subEl.style.opacity = ch ? 1 : 0;
  let cd = null; for (const c of E.cards) if (t >= c.t0 && t < c.t1) cd = c;
  if (cd) { if (cardEl.dataset.h !== cd.html) { cardEl.innerHTML = cd.html; cardEl.dataset.h = cd.html; } cardEl.style.opacity = sst(cd.t0, cd.t0 + 0.3, t) * (1 - sst(cd.t1 - 0.3, cd.t1, t)); cardEl.style.display = ''; subEl.style.opacity = 0; }
  else cardEl.style.display = 'none';
  fadeEl.style.opacity = fade;
  sky.position.copy(cam.position); if (stars.visible) stars.position.copy(cam.position);
  if (NODRAW) scene3.updateMatrixWorld(); else post.render(scene3, cam, curS);
}
// 网页播放：有声音，时间跟着声音走；点画面暂停/继续，点底部进度条跳转。声音文件缺失时退回按时钟走
function play() {
  const q = new URLSearchParams(location.search), base = +(q.get('t') || 0);
  const au = new Audio('audio/mix.m4a'); au.preload = 'auto';
  const st = document.getElementById('start'), bar = document.getElementById('bar'), fill = bar && bar.firstElementChild;
  let noAudio = false, clock0 = 0, on = false, t = base;
  au.addEventListener('error', () => { noAudio = true; });
  const now = () => noAudio ? Math.min(E.total, (performance.now() - clock0) / 1000) : au.currentTime;
  const go = (from) => { if (from != null) { t = from; if (!noAudio) au.currentTime = from; } clock0 = performance.now() - t * 1000; on = true; if (!noAudio) au.play().catch(() => { noAudio = true; }); if (st) st.style.display = 'none'; };
  const stop = (txt) => { on = false; au.pause(); if (st) { st.firstElementChild.textContent = txt; st.style.display = ''; } };
  if (st) st.onclick = () => go(t >= E.total - 0.05 ? 0 : t);
  document.getElementById('gl').onclick = () => { if (on) stop('继续'); };
  if (bar) bar.onclick = (e) => { go(clamp(e.clientX / innerWidth, 0, 0.999) * E.total); };
  addEventListener('keydown', (e) => { if (e.code === 'Space') { e.preventDefault(); on ? stop('继续') : go(t >= E.total - 0.05 ? 0 : t); } });
  const f = () => { if (on) { t = now(); if (t >= E.total - 0.05 || au.ended) { t = E.total; stop('重看'); } seek(t); if (fill) fill.style.width = (t / E.total * 100) + '%'; } requestAnimationFrame(f); };
  seek(base || 2.5); f(); // 没开始时先摆一帧画面当封面
}
