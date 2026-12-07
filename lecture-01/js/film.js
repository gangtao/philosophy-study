// 《思想的力量》第 1 讲：什么是哲学。解说稿、场景、走位都在这一个文件里。
import * as THREE from 'three';
import { setScript, scene, card, boot, E } from './engine.js';
import { hill, pine, temple, build, lerp, clamp, sst, INK, WOOD, GOLD, WHITE, OUT_MID, B, mk } from './kit.js';

// 解说稿：一句一个镜头。gap 是这一句后面多留的空档（秒）。
const SCRIPT = [
  /* 0 */ { text: '1689 年，英国人洛克在书房里写下一句话：人生而自由平等，政府的权力，来自老百姓的同意。' },
  /* 1 */ { text: '当时这只是纸上的字。不到一百年后，它几乎原样写进了美国《独立宣言》。', gap: 2.6 },
  /* 2 */ { text: '这就是思想的力量。人不是靠本能活着，是靠观念活着：你信什么，就会做什么。' },
  /* 3 */ { text: '错的思想一样有力量，一样会变成现实。' },
  /* 4 */ { text: '所以你总归活在某种思想里。区别只在于：这些想法，是你自己审过的，还是别人塞给你的。', gap: 0.3 },
  /* 5 */ { text: '审视这些想法的学问，就叫哲学。这个词来自古希腊。' },
  /* 6 */ { text: '传说有人称毕达哥拉斯为“智者”，他摆摆手：我不是智者，我只是爱智慧的人。' },
  /* 7 */ { text: '“爱”加“智慧”，合起来就是哲学。哲学家，是知道自己不知道的人。', gap: 0.3 },
  /* 8 */ { text: '哲学有四个分支，各问一个大问题。' },
  /* 9 */ { text: '形而上学问：世界到底是什么？万物背后有没有不变的东西，人有没有自由意志。' },
  /* 10 */ { text: '这个名字本来只是书架上的标签：亚里士多德的这几卷，排在《物理学》之后。碰巧它讲的正是物理背后的道理，“之后”就被读成了“之上”。' },
  /* 11 */ { text: '认识论问：你凭什么说自己“知道”？你怎么确定，现在不是在做梦？' },
  /* 12 */ { text: '心理学研究大脑怎么运转，认识论查的是“知道”的标准，这是做多少实验也答不了的。' },
  /* 13 */ { text: '伦理学问：人该怎么活？电车冲过来，拉一下杆，死一个，救五个。拉不拉？' },
  /* 14 */ { text: '说“拉”的，看重结果，这是功利主义。说“有些事再划算也不能做”的，站在康德一边。' },
  /* 15 */ { text: '逻辑学管推理的规矩：什么论证站得住，什么是诡辩。它是哲学的工具箱，后来还长出了计算机。', gap: 0.3 },
  /* 16 */ { text: '哲学、科学、宗教，问的都是大问题，方法不一样：宗教靠信仰，科学靠实验，哲学靠讲道理。' },
  /* 17 */ { text: '科学本来就是哲学的孩子。牛顿那本书，名字叫《自然哲学的数学原理》。' },
  /* 18 */ { text: '哪门学问有了可靠的实验方法，就搬出去自立门户，物理学是这样，心理学也是这样。' },
  /* 19 */ { text: '搬不走的，是价值、意义、心灵、自由意志。这些问题永远留在哲学手里。', gap: 0.3 },
  /* 20 */ { text: '所以哲学不是博物馆。每一位哲学家，都是被某个问题逼得睡不着的人。' },
  /* 21 */ { text: '想接着学，这几样可以配着看：《哲学家们都干了些什么？》先认人，公开课《正义》练伦理，《学会提问》和《批判性思维》练拆论证。', gap: 0.3 },
  /* 22 */ { text: '下一讲，去看最早睡不着的那批人：前苏格拉底。', gap: 3.4 },
];
const voice = await fetch('timing.json').then(r => r.ok ? r.json() : null).catch(() => null);
setScript(SCRIPT, voice && voice.lines);
card(1, 2.5, '<h1>什么是哲学</h1><h2>思想为什么有“力量”</h2><div class="seal">《思想的力量》· 第 1 讲</div>');
card(22, 3.3, '<h1 style="font-size:10vh">下一讲 · 前苏格拉底</h1><h2>《思想的力量》· 第 1 讲完</h2>');

// ───── 道具 ─────
const CAM = [0, 9.5, 30, 0, 3.2, 0];
const camAt = (tau, x = 0, k = 1, ty = 3.2) => [tau, x, 9.5 * k, 30 * k, x, ty, 0];
function backdrop(s, v = 0) {
  const H = [[[-17, -16, 9, 5.5, 0x9fc0b0], [14, -22, 12, 8, 0x86ad9c], [4, -17, 7, 3.6, 0xb5cdbb]], [[-15, -18, 10, 6, 0x9fc0b0], [12, -17, 8, 4.5, 0xb5cdbb]], [[0, -24, 13, 7.5, 0x9fc0b0], [-20, -18, 8, 4.5, 0xb5cdbb], [21, -19, 9, 5, 0xa9c7b6]]][v];
  for (const [x, z, r, h, c] of H) s.prop(hill(r, h, c), x, -0.5, z);
  for (const [x, z, k] of [[-11.5, -8, 1.5], [-13, -6, 1.1], [11.5, -8, 1.6], [13.2, -6, 1.2]]) s.prop(pine(k), x, -0.5, z);
}
const P = {
  desk: () => build(b => { b.box(0x8a6a48, 2.6, 0.14, 1.3, 0, 1.25, 0).box(0x6a5240, 0.16, 1.2, 1.1, -1.1, 0.6, 0).box(0x6a5240, 0.16, 1.2, 1.1, 1.1, 0.6, 0).box(WHITE, 0.9, 0.03, 0.62, 0.1, 1.34, 0.1, [0, 0.15, 0]).cyl(WHITE, 0.07, 0.07, 0.4, -0.95, 1.52, -0.3, null, 8).sph(0xf2a23a, 0.09, -0.95, 1.8, -0.3, 0.8, 1.5, 0.8).cyl(INK, 0.12, 0.1, 0.18, 0.95, 1.4, -0.3, null, 8); }),
  shelf: () => build(b => { b.box(0x6a5240, 2.6, 3.6, 0.5, 0, 1.8, 0); for (let r = 0; r < 3; r++) { b.box(0x3a2e26, 2.3, 0.9, 0.3, 0, 0.75 + r * 1.1, 0.14); for (let i = 0; i < 8; i++) b.box([0xb8452f, 0x2f7d70, 0xd8a634, 0x4f7fb0, 0x8f8a6a][(i + r * 2) % 5], 0.22, 0.7 - (i % 3) * 0.08, 0.3, -0.95 + i * 0.27, 0.68 + r * 1.1 - (i % 3) * 0.04, 0.22); } }),
  paper: () => build(b => b.box(WHITE, 0.8, 0.03, 0.56, 0, 0, 0)),
  table: () => build(b => { b.box(0x7a5a48, 3.4, 0.16, 1.6, 0, 1.2, 0).box(0x2f7d70, 3.5, 0.5, 1.7, 0, 0.92, 0).box(0x5a4234, 0.2, 0.7, 0.2, -1.4, 0.35, 0.5).box(0x5a4234, 0.2, 0.7, 0.2, 1.4, 0.35, 0.5); }),
  bubble: (c = 0xfbf6ea) => { const g = new THREE.Group(); g.add(build(b => b.sph(c, 0.95, 0, 0, 0, 1.2, 0.9, 0.8).sph(c, 0.6, -0.95, -0.1, 0, 1, 0.9, 0.8).sph(c, 0.6, 0.95, -0.12, 0, 1, 0.9, 0.8).sph(c, 0.24, -0.5, -1.15, 0).sph(c, 0.14, -0.75, -1.6, 0), OUT_MID)); g.traverse(m => m.castShadow = false); return g; },
  scroll: () => build(b => b.cyl(0xe6d7b0, 0.16, 0.16, 0.9, 0, 0, 0, [0, 0, 1.57], 10).cyl(0x8a4a36, 0.19, 0.19, 0.08, -0.45, 0, 0, [0, 0, 1.57], 10).cyl(0x8a4a36, 0.19, 0.19, 0.08, 0.45, 0, 0, [0, 0, 1.57], 10)),
  lens: () => build(b => b.cyl(INK, 0.62, 0.62, 0.1, 0, 0, 0, [1.57, 0, 0], 20).cyl(0xdfeaf0, 0.52, 0.52, 0.12, 0, 0, 0, [1.57, 0, 0], 20).cyl(WOOD, 0.08, 0.08, 1.1, 0.72, -0.72, 0, [0, 0, 0.785], 6)),
  globe: () => build(b => b.sph([0x86ad9c, 0x4f7fb0], 1.0, 0, 1.6, 0).cyl(WOOD, 0.08, 0.3, 0.5, 0, 0.3, 0).cyl(GOLD, 1.12, 1.12, 0.05, 0, 1.6, 0, [0.4, 0, 0.3], 24)),
  scale: () => build(b => b.cyl(WOOD, 0.07, 0.07, 2.4, 0, 1.2, 0, null, 6).box(WOOD, 2.2, 0.08, 0.08, 0, 2.3, 0).cyl(GOLD, 0.5, 0.36, 0.14, -1.0, 1.5, 0, null, 12).cyl(GOLD, 0.5, 0.36, 0.14, 1.0, 1.5, 0, null, 12).cyl(INK, 0.012, 0.012, 0.8, -1.0, 1.9, 0, null, 4).cyl(INK, 0.012, 0.012, 0.8, 1.0, 1.9, 0, null, 4).box(0x6a5240, 0.9, 0.16, 0.6, 0, 0.08, 0)),
  gear: (r, c, n = 10) => build(b => { b.cyl(c, r, r, 0.24, 0, 0, 0, [1.57, 0, 0], 20).cyl(0xf3ebd8, r * 0.35, r * 0.35, 0.26, 0, 0, 0, [1.57, 0, 0], 12); for (let i = 0; i < n; i++) { const a = i / n * 6.283; b.box(c, r * 0.36, r * 0.3, 0.24, Math.cos(a) * r * 1.08, Math.sin(a) * r * 1.08, 0, [0, 0, a + 1.57]); } }),
  rail: (x0, z0, x1, z1) => { const dx = x1 - x0, dz = z1 - z0, len = Math.hypot(dx, dz); const m = build(b => { for (const o of [-0.38, 0.38]) b.box(0x6a7074, len, 0.1, 0.09, 0, 0.12, o); for (let i = 0.3; i < len; i += 0.62) b.box(WOOD, 0.2, 0.07, 1.1, i - len / 2, 0.05, 0); }); m.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2); m.rotation.y = Math.atan2(-dz, dx); return m; },
  tram: () => build(b => { b.box(0xc9523c, 2.3, 1.3, 1.5, 0, 1.0, 0).box(0xf3eee2, 1.9, 0.5, 1.54, 0, 1.25, 0).box(0x8c2b22, 2.5, 0.16, 1.7, 0, 1.72, 0).box(0x4a4038, 2.1, 0.2, 1.3, 0, 0.3, 0); for (const x of [-0.7, 0.7]) for (const z of [-0.6, 0.6]) b.cyl(0x4a4038, 0.3, 0.3, 0.14, x, 0.3, z, [1.57, 0, 0], 12); b.sph(GOLD, 0.16, 1.2, 1.0, 0); }),
  leverBase: () => build(b => b.box(0x6a5240, 0.7, 0.2, 0.5, 0, 0.1, 0)),
  leverArm: () => build(b => b.cyl(WOOD, 0.05, 0.05, 1.5, 0, 0.75, 0, null, 6).sph(0xc9523c, 0.16, 0, 1.5, 0)),
  curtain: (c = 0xb8452f) => build(b => { for (let i = 0; i < 6; i++) b.cyl(i % 2 ? c : 0xa63d2c, 0.42, 0.46, 5.2, -1.9 + i * 0.76, 2.6, 0, null, 8); b.box(GOLD, 4.8, 0.2, 0.9, 0, 5.25, 0); }),
  toolbox: () => build(b => b.box(0xb8452f, 2.6, 1.0, 1.4, 0, 0.5, 0).box(0x8c2b22, 2.7, 0.14, 1.5, 0, 1.0, 0).box(GOLD, 0.4, 0.3, 0.1, 0, 0.6, 0.72)),
  lid: () => build(b => b.box(0xb8452f, 2.6, 0.3, 1.4, 0, 0.15, -0.7).box(INK, 0.9, 0.12, 0.12, 0, 0.36, -0.7)),
  computer: () => build(b => { b.box(0xd9cfb8, 2.6, 2.0, 1.6, 0, 1.3, 0).box(0x2e3a34, 1.9, 1.3, 0.1, 0, 1.45, 0.8).box(0x7fd0a0, 1.2, 0.1, 0.05, -0.2, 1.75, 0.86).box(0x7fd0a0, 0.8, 0.1, 0.05, -0.4, 1.5, 0.86).box(0x7fd0a0, 1.0, 0.1, 0.05, -0.3, 1.25, 0.86).box(0xb9ae96, 2.9, 0.3, 1.9, 0, 0.15, 0).box(0xb9ae96, 2.4, 0.14, 0.8, 0, 0.1, 1.5); }),
  scope: () => build(b => { b.cyl(0x8b9296, 0.2, 0.26, 2.4, 0, 2.2, 0.3, [0.9, 0, 0], 10).cyl(GOLD, 0.28, 0.28, 0.14, 0, 2.95, -0.63, [0.9, 0, 0], 10); for (const a of [0, 2.1, 4.2]) b.cyl(WOOD, 0.05, 0.05, 2.0, Math.cos(a) * 0.5, 0.95, Math.sin(a) * 0.5, [Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5], 6); }),
  book: (c = 0x8c2b22) => build(b => b.box(c, 1.5, 2.0, 0.4, 0, 0, 0).box(WHITE, 1.4, 1.9, 0.34, 0.06, 0, 0).box(c, 1.5, 2.0, 0.06, 0, 0, 0.2).box(GOLD, 1.1, 0.5, 0.02, 0, 0.3, 0.24)),
  gate: () => build(b => { b.box(0xe6dfcf, 4.0, 2.6, 0.5, -3.6, 1.3, 0).box(0xe6dfcf, 4.0, 2.6, 0.5, 3.6, 1.3, 0).box(0x5a5550, 4.3, 0.3, 0.8, -3.6, 2.75, 0).box(0x5a5550, 4.3, 0.3, 0.8, 3.6, 2.75, 0).box(0x8a4a36, 0.4, 3.6, 0.6, -1.5, 1.8, 0).box(0x8a4a36, 0.4, 3.6, 0.6, 1.5, 1.8, 0).box(0x5a5550, 4.4, 0.36, 1.1, 0, 3.8, 0).cone(0x5a5550, 2.9, 0.9, 0, 4.4, 0, [0, 0.785, 0], 0.3); }),
  bundle: (c) => build(b => b.sph(c, 0.5, 0, 0, 0, 1.1, 0.85, 1).sph(c, 0.16, 0, 0.45, 0)),
  stone: (c = 0xb9b6a8) => build(b => b.sph([c, 0x8f8c80], 1, 0, 0.45, 0, 1.0, 0.62, 0.8), OUT_MID),
  glass: () => { const g = new THREE.Group(); g.add(build(b => b.box(0x5a4234, 2.6, 0.5, 2.6, 0, 0.25, 0).box(0x5a4234, 2.6, 0.16, 2.6, 0, 4.4, 0).box(0x5a4234, 0.1, 3.8, 0.1, -1.25, 2.4, 1.25).box(0x5a4234, 0.1, 3.8, 0.1, 1.25, 2.4, 1.25).box(0x5a4234, 0.1, 3.8, 0.1, -1.25, 2.4, -1.25).box(0x5a4234, 0.1, 3.8, 0.1, 1.25, 2.4, -1.25))); const gl = new THREE.Mesh(new THREE.BoxGeometry(2.4, 3.8, 2.4), new THREE.MeshBasicMaterial({ color: 0xbfe0e6, transparent: true, opacity: 0.22, depthWrite: false })); gl.position.y = 2.4; g.add(gl); g.userData.glass = gl; return g; },
  lamp: () => build(b => b.cyl(INK, 0.06, 0.08, 4.2, 0, 2.1, 0, null, 6).box(INK, 0.5, 0.08, 0.5, 0, 4.2, 0).box(0xf8d98a, 0.4, 0.5, 0.4, 0, 4.5, 0).cone(INK, 0.4, 0.3, 0, 4.9, 0, [0, 0.785, 0])),
  sea: () => { const g = new THREE.Group(); for (let i = 0; i < 5; i++) { const m = build(b => { for (let k = 0; k < 9; k++) b.sph([0x8fc0d0, 0x6fa6c0][i % 2], 0.9, -6 + k * 1.5, 0, 0, 1.0, 0.32, 0.5); }, null); m.position.set(0, 0, -3 + i * 1.6); m.userData.i = i; m.castShadow = false; g.add(m); } return g; },
};
const stu = (s, keys, sc = 1.6) => s.actor('student', sc, keys);
const GREY = { robe: 0xb9b6a8, skin: 0xcfccc0, hair: 0x9a978c, trim: 0x8f8c80, sash: 0x9a978c, bare: 1 };

// ───── 一　思想凭什么有力量 ─────
// 0–1：洛克写字，那张纸飞过大海，落到 1776 年的桌上
scene(0, 1, {
  chap: '一　思想凭什么有力量', cam: [[0, -9, 8, 24, -9, 3.0, 0], [1.0, -9, 8, 23, -9, 3.0, 0], [1.62, 11, 8.5, 25, 11, 3.0, 0], [2, 11, 8.5, 24, 11, 3.0, 0]],
  build(s) {
    s.disc(5.6, -9); s.disc(5.8, 11);
    s.prop(hill(10, 6, 0x9fc0b0), -20, -0.5, -16); s.prop(hill(11, 7, 0x86ad9c), 22, -0.5, -18); s.prop(pine(1.4), -15.5, -0.5, -4); s.prop(pine(1.3), 18, -0.5, -4);
    s.prop(P.shelf(), -11.6, 0, -2.6, 1.15, 0.25); s.prop(P.desk(), -8.6, 0, 0.9, 1.25);
    const locke = s.actor('locke', 1.9, [[0, -8.6, -0.5, 0, 'write'], [0.9, -8.6, -0.5, 0, 'write'], [1.0, -8.6, -0.5, 15, 'point'], [1.5, -8.6, -0.5, 30, 'idle']]);
    stu(s, [[0, -5.6, 2.2, -70, 'idle'], [0.45, -5.6, 2.2, -70, 'nod'], [1.0, -5.6, 2.2, 40, 'lookup']]);
    const sea = s.prop(P.sea(), 1, -0.45, 0, 1, 0, (tau, t, o) => o.children.forEach(m => { m.position.x = Math.sin(t * 0.9 + m.userData.i * 1.3) * 0.5; m.position.y = Math.sin(t * 1.3 + m.userData.i) * 0.06; }));
    s.prop(P.table(), 11, 0, 0.6, 1.2);
    for (const [i, x, z, yaw] of [[0, 8.6, -0.6, 35], [1, 11, -1.0, 0], [2, 13.4, -0.6, -35]]) s.actor(i === 1 ? 'newton' : 'locke', 1.6, [[0, x, z, yaw, 'idle'], [1.6, x, z, yaw, 'cheer']], { robe: [0x4f7fb0, 0x2f7d70, 0x7a4e6d][i], trim: [0x2f4f78, 0x1f5a50, 0x4a2e44][i] });
    // 那张纸
    const fly = tau => { const u = sst(1.0, 1.58, tau); return [lerp(-8.5, 11, u), 1.72 + Math.sin(u * Math.PI) * 3.4 + (u >= 1 ? 0.02 : 0), lerp(1.0, 0.9, u)]; };
    s.prop(P.paper(), 0, 0, 0, 1.3, 0, (tau, t, o) => { const p = fly(tau), u = sst(1.0, 1.58, tau); o.position.set(...p); o.rotation.set(Math.sin(u * 9) * 0.5 * Math.sin(u * Math.PI), 0.15 + u * 6.283, Math.sin(u * 7) * 0.4 * Math.sin(u * Math.PI)); o.visible = tau > 0.98; });
    s.label('1689 年 · 英国', [-9, 6.9, 0], 0.02, 1.0, 'ink');
    s.label('人生而自由平等', locke, 0.42, 1.0, 'say', 0.9);
    const yr = s.label('', (tau) => { const p = fly(tau); return [p[0], p[1] + 1.3, p[2]]; }, 1.02, 1.6, 'big red'); yr.text = tau => Math.round(lerp(1689, 1776, sst(1.0, 1.58, tau))) + ' 年';
    s.label('1776 年 · 《独立宣言》', [11, 6.7, 0], 1.6, 2.5, 'red');
  },
});
// 2–4：念头牵着人走；错的念头也牵着人走；塞给你的和自己审过的
scene(2, 4, {
  chap: '一　思想凭什么有力量', cam: [camAt(0, 0, 1.04), camAt(3, 0, 1.0)],
  build(s) {
    backdrop(s, 0); s.disc(8.6);
    const me = stu(s, [[0, -4.5, 1.2, 60, 'think'], [0.3, -4.5, 1.2, 90, 'walk'], [0.92, 2.6, 1.2, 90, 'walk'], [1.0, 2.6, 1.2, 20, 'idle'], [1.05, 2.6, 1.2, 90, 'walk'], [1.3, 5.6, 3.0, -60, 'idle'], [1.95, 5.6, 3.0, -60, 'sigh'], [2.1, 5.6, 3.0, -90, 'walk'], [2.4, 3.6, 1.4, -15, 'think']], 1.7);
    const bub = s.prop(P.bubble(), 0, 0, 0, 0.9, 0, (tau, t, o) => { const f = me.o.fig.position; o.position.set(f.x + 1.5 + sst(0.2, 0.9, tau) * 0.6, 5.3 + Math.sin(t * 2.2) * 0.15, f.z); o.visible = tau < 1.0; o.scale.setScalar(0.9 * sst(0, 0.12, tau) * (1 - sst(0.94, 1, tau)) + 0.001); });
    s.label('念头', () => [bub.position.x, bub.position.y + 0.1, bub.position.z + 1], 0.1, 0.94, 'plain');
    s.label('你信什么，就做什么', [0, 7.9, 0], 0.55, 1.0, 'teal big');
    // 错的念头
    const bx = tau => lerp(-11, 6.5, sst(1.0, 1.95, tau));
    const dark = s.prop(P.bubble(0x3a3430), 0, 0, 0, 1.0, 0, (tau, t, o) => { o.position.set(bx(tau), 5.0 + Math.sin(t * 2.6) * 0.18, -1.2); o.visible = tau > 1.0 && tau < 2.02; o.scale.setScalar(sst(1.0, 1.1, tau) * (1 - sst(1.95, 2.02, tau)) + 0.001); });
    for (let i = 0; i < 5; i++) s.actor('plain', 1.35, [[1.0, -9.5 - i * 1.25, -1.2 + (i % 2) * 0.5, 90, 'walk', { vis: false }], [1.05, -8.3 - i * 1.25, -1.2 + (i % 2) * 0.5, 90, 'walk', { s: 0.01 }], [1.25, -6.2 - i * 0.9, -1.2 + (i % 2) * 0.5, 90, 'walk'], [1.95, 4.6 - i * 1.25, -1.2 + (i % 2) * 0.5, 90, 'walk'], [2.05, 5.6 - i * 1.25, -1.2 + (i % 2) * 0.5, 90, 'walk', { s: 0.01 }], [2.06, 0, 0, 0, 'idle', { vis: false }]], { robe: [0xa8b0a8, 0xb9ae96, 0x9aa6ad][i % 3] });
    s.label('错的念头', () => [dark.position.x, dark.position.y + 0.1, 0], 1.12, 1.95, 'ink');
    // 塞的 / 审的
    const a = s.actor('plain', 1.6, [[2.0, -3.6, 1.0, -70, 'idle', { vis: false }], [2.12, -3.6, 1.0, -70, 'idle', { s: 0.01 }], [2.25, -3.6, 1.0, -70, 'idle']]);
    const b2 = s.actor('monk', 1.6, [[2.0, -6.0, 1.0, 90, 'push', { vis: false }], [2.12, -6.0, 1.0, 90, 'push', { s: 0.01 }], [2.25, -6.0, 1.0, 90, 'push']], { robe: 0x6f7d86, hatc: 0x5a6670, trim: 0x4a545c });
    for (let i = 0; i < 3; i++) s.prop(P.scroll(), 0, 0, 0, 0.8, 0, (tau, t, o) => { const u = ((tau - 2.25) * 2.2 + i / 3) % 1; o.visible = tau > 2.25; o.position.set(lerp(-5.5, -3.7, u), 3.0 + Math.sin(u * 3.14) * 0.9, 1.0); o.rotation.z = u * 5; o.scale.setScalar(0.8 * (1 - sst(0.75, 1, u))); });
    s.prop(P.scroll(), 0, 0, 0, 1.3, 0, (tau, t, o) => { o.visible = tau > 2.4; o.position.set(5.6, 2.3, 1.6); o.rotation.z = 0.3; });
    s.prop(P.lens(), 0, 0, 0, 0.9, 0, (tau, t, o) => { o.visible = tau > 2.4; o.position.set(4.9 + Math.sin(t * 1.5) * 0.25, 2.7, 2.3); });
    s.prop(build(b => b.cyl(0xe6dfcf, 0.5, 0.6, 1.6, 0, 0.8, 0, null, 10)), 5.6, 0, 1.6, 1, 0, (tau, t, o) => { o.visible = tau > 2.4; });
    s.label('别人塞给你的', [-4.8, 6.4, 1], 2.45, 3.5, '');
    s.label('自己审过的', [4.6, 6.4, 1], 2.62, 3.5, 'red');
  },
});
// ───── 二　“哲学”这个词 ─────
scene(5, 7, {
  chap: '二　“哲学”这个词', cam: [camAt(0, 0, 1.12), camAt(1, 0, 1.0), camAt(3, 0, 0.97)],
  build(s) {
    backdrop(s, 0); s.disc(7.8); s.prop(temple(), 0, 0, -4.4);
    const py = s.actor('greek', 2.0, [[0, 0.4, 0.4, 0, 'idle'], [1.3, 0.4, 0.4, -25, 'idle'], [1.5, 0.4, 0.4, -25, 'wave'], [2.0, 0.4, 0.4, 0, 'talk'], [2.5, 0.4, 0.4, 0, 'idle']]);
    const g2 = s.actor('greek2', 1.7, [[0, -9, 2.2, 90, 'walk', { vis: false }], [1.0, -7.4, 2.0, 90, 'walk'], [1.2, -3.4, 1.8, 65, 'walk'], [1.25, -3.4, 1.8, 65, 'bow'], [2.0, -3.4, 1.8, 65, 'idle']]);
    s.actor('greek3', 1.6, [[0, -9, 0.4, 90, 'walk', { vis: false }], [1.0, -7.6, 0.2, 90, 'walk'], [1.2, -4.9, 0.3, 70, 'walk'], [1.25, -4.9, 0.3, 70, 'cheer'], [2.0, -4.9, 0.3, 70, 'idle']]);
    stu(s, [[0, 4.6, 2.2, -55, 'idle'], [1.5, 4.6, 2.2, -55, 'nod'], [2.0, 4.6, 2.2, -30, 'think']]);
    s.label('哲学', [-1.6, 7.5, -4], 0.1, 1.0, 'huge');
    s.label('古希腊', [3.4, 7.4, -4], 0.6, 1.0, 'ink');
    s.label('智者！', g2, 1.28, 1.62, 'say', 0.9);
    s.label('毕达哥拉斯', py, 1.05, 1.5, '', 0.6);
    s.label('我只是<b>爱智慧</b>的人', py, 1.62, 2.0, 'say', 0.9);
    s.label('爱 <small>philo</small>', [-3.6, 7.7, -4], 2.04, 3.5, 'big');
    s.label('＋', [-1.05, 7.7, -4], 2.14, 3.5, 'big plain');
    s.label('智慧 <small>sophia</small>', [1.9, 7.7, -4], 2.2, 3.5, 'big');
    s.label('＝', [4.85, 7.7, -4], 2.36, 3.5, 'big plain');
    s.label('哲学', [6.7, 7.7, -4], 2.42, 3.5, 'big red');
    s.label('知道自己不知道', py, 2.56, 3.5, 'teal', 0.9);
  },
});
// ───── 三　四个分支 ─────
const BR = [['形而上学', '世界到底是什么', -11.4, 'metaphysics'], ['认识论', '凭什么说“知道”', -3.8, 'epistemology'], ['伦理学', '人该怎么活', 3.8, 'ethics'], ['逻辑学', '怎样推理才算对', 11.4, 'logic']];
scene(8, 8, {
  chap: '三　哲学的四个分支', cam: [[0, 0, 13.5, 47, 0, 2.4, 0], [1, 0, 13, 44, 0, 2.4, 0]],
  build(s) {
    s.prop(hill(13, 7.5, 0x9fc0b0), 0, -0.5, -26);
    BR.forEach(([n, qn, x, en], i) => {
      const t0 = 0.12 + i * 0.16; s.disc(3.3, x);
      s.label(n + '<br><small>' + en + '</small>', [x, 6.1, 0], t0, 2, 'red big'); s.label(qn, [x, -0.9, 3.6], t0 + 0.08, 2, 'plain');
      const k = ['greek', 'student', 'greek2', 'greek3'][i], ps = ['point', 'think', 'sigh', 'cheer'][i];
      s.actor(k, 1.3, [[0, x - 1.1, 0.6, 30, 'idle'], [t0, x - 1.1, 0.6, 30, ps]]);
      if (i === 0) s.prop(P.globe(), x + 0.8, 0, -0.4, 1, 0, (tau, t, o) => { o.rotation.y = t * 0.5; });
      if (i === 1) s.prop(P.lens(), x + 0.9, 1.9, 0.3);
      if (i === 2) s.prop(P.scale(), x + 0.6, 0, -0.3);
      if (i === 3) { s.prop(P.gear(0.7, 0x8b9296), x + 0.4, 1.1, 0, 1, 0, (tau, t, o) => { o.rotation.z = t; }); s.prop(P.gear(0.45, GOLD, 8), x + 1.55, 1.75, 0, 1, 0, (tau, t, o) => { o.rotation.z = -t * 1.55 + 0.2; }); }
    });
  },
});
// 9：形而上学，掀开幕布看背后
scene(9, 9, {
  chap: '三　四个分支 · 形而上学 <small>metaphysics</small>', cam: [camAt(0, 0, 1.05), camAt(1, 0, 0.98)],
  build(s) {
    backdrop(s, 1); s.disc(8);
    s.prop(P.gear(2.2, 0x86ad9c, 12), 0, 3.0, -3.2, 1, 0, (tau, t, o) => { o.rotation.z = t * 0.5; });
    s.prop(P.gear(1.2, GOLD, 9), 3.2, 4.6, -3.25, 1, 0, (tau, t, o) => { o.rotation.z = -t * 0.92 + 0.3; });
    s.prop(P.curtain(), 0, 0, -1.6, 1, 0, (tau, t, o) => { const u = sst(0.3, 0.55, tau); o.position.x = -2.3 - u * 3.6; o.scale.x = 1 - u * 0.45; });
    s.prop(P.curtain(), 0, 0, -1.6, 1, 0, (tau, t, o) => { const u = sst(0.3, 0.55, tau); o.position.x = 2.3 + u * 3.6; o.scale.x = 1 - u * 0.45; });
    stu(s, [[0, -5.6, 2.0, 60, 'think'], [0.12, -5.6, 2.0, 90, 'walk'], [0.3, -3.0, 0.4, 120, 'pull'], [0.55, -4.6, 0.6, 130, 'pull'], [0.6, -4.6, 1.6, 150, 'lookup']], 1.8);
    s.label('世界到底是什么？', [3.2, 7.9, -1.6], 0.1, 0.5, 'big');
    s.label('背后有没有<b>不变的东西</b>？', [3.2, 7.9, -1.6], 0.52, 1.5, 'big');
    s.label('人有没有<b>自由意志</b>？', [3.6, 1.6, 2.6], 0.78, 1.5, '');
  },
});
// 10：书架上的标签
scene(10, 10, {
  chap: '三　四个分支 · 形而上学 <small>metaphysics</small>', cam: [camAt(0, 0, 0.92, 3.6), camAt(1, 0, 0.86, 3.6)],
  build(s) {
    backdrop(s, 1); s.disc(8);
    s.prop(build(b => { b.box(0x6a5240, 11, 0.3, 1.6, 0, 1.6, 0).box(0x6a5240, 0.4, 5, 1.6, -5.4, 2.5, 0).box(0x6a5240, 0.4, 5, 1.6, 5.4, 2.5, 0).box(0x6a5240, 11, 0.3, 1.6, 0, 5.0, 0).box(0x4a3a2e, 10.6, 3.2, 0.2, 0, 3.3, -0.6); for (let i = 0; i < 5; i++) b.box(0x4f7fb0, 0.62, 2.5, 1.1, -4.6 + i * 0.7, 3.0, 0.1); for (let i = 0; i < 4; i++) b.box(0xb8452f, 0.62, 2.5, 1.1, 0.2 + i * 0.7, 3.0, 0.1); for (let i = 0; i < 2; i++) b.box(0xb9ae96, 0.5, 2.2 - i * 0.2, 1.0, 3.6 + i * 0.6, 2.85 - i * 0.1, 0.1, [0, 0, -0.12 * i]); }), 0, 0, -1.2);
    const ar = s.actor('greek2', 1.7, [[0, -6.4, 2.4, 90, 'walk', { vis: false }], [0.08, -6.4, 2.4, 90, 'walk'], [0.2, -3.2, 2.2, 150, 'point'], [0.45, -3.2, 2.2, 150, 'idle'], [0.62, -3.2, 2.2, 0, 'scratch']], { robe: 0xdfe6e0, sash: 0x4f7fb0, hair: 0x4a4038, beard: 'full' });
    stu(s, [[0, 5.2, 2.6, -50, 'idle'], [0.62, 5.2, 2.6, -50, 'nod'], [0.8, 5.2, 2.6, -30, 'cheer']]);
    s.label('亚里士多德文集', [0, 7.9, -1.2], 0.1, 1.5, 'ink');
    s.label('《物理学》', [-3.2, 6.9, 0], 0.26, 1.5, 'teal');
    const tg = s.label('', [1.25, 6.9, 0], 0.4, 1.5, 'red'); tg.text = tau => tau < 0.8 ? '物理学<b>之后</b>' : '物理学<b>之上</b>';
  },
});
// 11：认识论，是不是在做梦
scene(11, 11, {
  chap: '三　四个分支 · 认识论 <small>epistemology</small>', cam: [camAt(0, 0, 1.02), camAt(1, 0, 0.96)],
  build(s) {
    backdrop(s, 2); s.disc(8);
    s.prop(build(b => b.box(0x8a6a48, 4.6, 0.5, 2.2, 0, 0.25, 0).box(0xf3eee2, 4.4, 0.24, 2.0, 0, 0.6, 0).box(0x4f7fb0, 2.6, 0.2, 2.04, 0.9, 0.7, 0).sph(0xfbf6ea, 0.5, -1.7, 0.85, 0, 1.2, 0.5, 1)), -2.2, 0, 0.6);
    const me = stu(s, [[0, -3.6, 0.6, 0, 'idle', { fall: 1, y: 0.75 }], [0.62, -3.6, 0.6, 0, 'idle', { fall: 1, y: 0.75 }], [0.75, -3.0, 2.6, 20, 'idle', { fall: 0, y: 0 }], [0.78, -3.0, 2.6, 20, 'scratch']], 1.7);
    // 梦：泡泡里是同一个小人
    const bub = s.prop(P.bubble(), 3.4, 4.9, -0.5, 2.0, 0, (tau, t, o) => { o.scale.setScalar(2.0 * sst(0.08, 0.2, tau) * (1 - sst(0.62, 0.7, tau)) + 0.001); o.position.y = 4.9 + Math.sin(t * 1.6) * 0.12; });
    s.actor('student', 0.95, [[0, 2.6, 0.9, 0, 'idle', { vis: false }], [0.14, 3.4, 0.9, 0, 'wave', { y: 3.7, s: 0.01 }], [0.22, 3.4, 0.9, 0, 'wave', { y: 3.7 }], [0.6, 3.4, 0.9, 0, 'wave', { y: 3.7 }], [0.66, 3.4, 0.9, 0, 'wave', { y: 3.7, s: 0.01 }], [0.67, 0, 0, 0, 'idle', { vis: false }]]);
    s.label('你凭什么说“<b>知道</b>”？', [3.0, 8.0, 0], 0.1, 1.5, 'big');
    s.label('梦', [6.9, 5.6, 0], 0.2, 0.64, 'plain');
    s.label('现在是不是也在做梦？', me, 0.8, 1.5, 'say', 0.9);
  },
});
// 12：心理学和认识论
scene(12, 12, {
  chap: '三　四个分支 · 认识论 <small>epistemology</small>', cam: [camAt(0, 0, 1.04), camAt(1, 0, 0.98)],
  build(s) {
    backdrop(s, 2); s.disc(8.4);
    s.prop(build(b => b.box(0xcfc6ae, 0.08, 6, 0.08, 0, 3, 0)), 0, 0, -1);
    s.actor('plain', 1.6, [[0, -3.0, 0.6, 0, 'idle']]);
    s.actor('scientist', 1.6, [[0, -5.6, 0.9, 80, 'talk'], [0.4, -5.6, 0.9, 80, 'point']]);
    s.prop(build(b => { b.hemi(0x8b9296, 0.78, 0, 0, 0, 0.8).cyl(INK, 0.03, 0.03, 1.6, 0.5, 0.8, 0, [0, 0, -0.5], 5).cyl(INK, 0.03, 0.03, 1.6, -0.5, 0.8, 0, [0, 0, 0.5], 5).sph(0xc9523c, 0.14, 0.9, 1.5, 0).sph(0x2f7d70, 0.14, -0.9, 1.5, 0); }), -3.0, 2.72, 0.6, 1.1, 0, (tau, t, o) => { o.children; o.position.y = 2.72 + Math.sin(t * 9) * 0.015; });
    stu(s, [[0, 3.2, 0.9, 10, 'hold'], [0.5, 3.2, 0.9, 10, 'think']]);
    const ruler = (c) => build(b => { b.box(c, 2.6, 0.34, 0.08, 0, 0, 0); for (let i = 0; i < 9; i++) b.box(INK, 0.03, i % 2 ? 0.1 : 0.17, 0.1, -1.1 + i * 0.275, 0.09, 0); });
    s.prop(ruler(0xd8b04a), 5.3, 2.1, 1.4, 1, 0, (tau, t, o) => { o.rotation.z = 0.05; });
    s.prop(ruler(0xe6dfcf), 5.3, 2.75, 1.4, 1, 0, (tau, t, o) => { o.rotation.z = 0.05; o.position.x = 5.3 + Math.sin(t * 2) * 0.35; });
    s.label('心理学', [-4.3, 7.1, 0], 0.05, 1.5, 'teal big'); s.label('大脑怎么运转', [-4.3, 5.7, 0], 0.16, 1.5, '');
    s.label('认识论', [4.3, 7.1, 0], 0.42, 1.5, 'red big'); s.label('“知道”的标准对不对', [4.3, 5.7, 0], 0.5, 1.5, '');
    s.label('用尺子量尺子？', [5.3, 4.2, 1.4], 0.72, 1.5, 'plain');
  },
});
// 13–14：电车难题
scene(13, 14, {
  chap: '三　四个分支 · 伦理学 <small>ethics</small>', cam: [[0, 0, 13, 33, 0, 2.4, 0.3], [2, 0, 13, 31, 0, 2.4, 0.3]],
  build(s) {
    s.prop(hill(10, 6, 0x9fc0b0), -15, -0.5, -18); s.prop(hill(8, 4.5, 0xb5cdbb), 12, -0.5, -17); s.prop(pine(1.4), -12, -0.5, -6); s.prop(pine(1.2), 12.5, -0.5, -5);
    s.disc(9.2);
    s.prop(P.rail(-8.6, 1.2, -1.5, 1.2)); s.prop(P.rail(-1.5, 1.2, 7.8, -1.6)); s.prop(P.rail(-1.5, 1.2, 7.6, 3.8));
    s.prop(P.tram(), 0, 0, 1.2, 1.15, 0, (tau, t, o) => { const u = sst(0.3, 0.86, tau); o.position.x = lerp(-10.5, -4.6, u); o.position.y = u < 1 ? Math.abs(Math.sin(t * 22)) * 0.03 : 0; o.visible = tau > 0.28; o.scale.setScalar(1.15 * sst(0.28, 0.36, tau) + 0.001); });
    s.prop(P.leverBase(), -1.6, 0, 3.6, 1.3); s.prop(P.leverArm(), -1.6, 0.2, 3.6, 1.3, 0, (tau, t, o) => { o.rotation.z = -0.35 + Math.sin(t * 5) * 0.06 * sst(0.8, 1, tau) * (1 - sst(1.0, 1.1, tau)); });
    const me = stu(s, [[0, -3.2, 4.4, 20, 'think'], [0.3, -3.2, 4.4, 20, 'idle'], [0.45, -2.9, 3.8, 75, 'grab'], [1.0, -2.9, 3.8, 75, 'grab'], [1.1, -2.9, 3.8, 20, 'think']], 1.7);
    for (let i = 0; i < 5; i++) s.actor('plain', 1.25, [[0, 3.5 + i * 0.86, -0.5 - i * 0.27, -70, 'idle'], [0.5, 3.5 + i * 0.86, -0.5 - i * 0.27, -70, i % 2 ? 'cheer' : 'wave']], { robe: [0xa8b0a8, 0xb9ae96, 0x9aa6ad][i % 3] });
    s.actor('plain', 1.25, [[0, 5.7, 3.2, -80, 'idle'], [0.5, 5.7, 3.2, -80, 'wave']]);
    s.label('人该怎么活？', [0, 7.4, 0], 0.05, 0.36, 'big');
    s.label('五个人', [5.3, 3.5, -1.4], 0.6, 1.0, ''); s.label('一个人', [6.6, 0.2, 5.0], 0.52, 1.0, '');
    s.label('拉不拉？', me, 0.84, 1.0, 'say', 0.9);
    s.label('拉：看重<b>结果</b>', [-4.4, 6.2, 0], 1.04, 2.5, 'big'); s.label('功利主义', [-4.4, 4.7, 0], 1.3, 2.5, 'red big');
    s.label('有些事<b>不能做</b>', [5.0, 6.6, 0], 1.48, 2.5, 'big'); s.label('康德', [5.0, 5.1, 0], 1.84, 2.5, 'teal big');
  },
});
// 15：逻辑学，工具箱
scene(15, 15, {
  chap: '三　四个分支 · 逻辑学 <small>logic</small>', cam: [camAt(0, 0, 1.04), camAt(1, 0, 0.97)],
  build(s) {
    backdrop(s, 1); s.disc(8.4);
    s.prop(P.toolbox(), -3.4, 0, 1.0, 1.25); s.prop(P.lid(), -3.4, 1.34, 0.12, 1.25, 0, (tau, t, o) => { o.rotation.x = -sst(0.06, 0.2, tau) * 1.9; });
    const gy = tau => 0.8 + sst(0.14, 0.34, tau) * 3.2;
    s.prop(P.gear(0.95, 0x8b9296), -4.2, 0, 0.6, 1, 0, (tau, t, o) => { o.position.y = gy(tau); o.rotation.z = t * 1.2; o.scale.setScalar(sst(0.1, 0.3, tau) + 0.001); });
    s.prop(P.gear(0.62, GOLD, 8), -2.52, 0, 0.6, 1, 0, (tau, t, o) => { o.position.y = gy(tau) + 0.72; o.rotation.z = -t * 1.83 + 0.3; o.scale.setScalar(sst(0.14, 0.34, tau) + 0.001); });
    s.prop(P.gear(0.5, 0x86ad9c, 7), -1.35, 0, 0.6, 1, 0, (tau, t, o) => { o.position.y = gy(tau) + 0.1; o.rotation.z = t * 2.27 + 0.1; o.scale.setScalar(sst(0.18, 0.38, tau) + 0.001); });
    s.prop(P.computer(), 4.2, 0, 0.2, 1.2, -0.25, (tau, t, o) => { o.scale.setScalar(1.2 * sst(0.74, 0.86, tau) + 0.001); });
    stu(s, [[0, -6.4, 2.6, 60, 'idle'], [0.06, -6.4, 2.6, 60, 'point'], [0.4, -6.4, 2.6, 30, 'think'], [0.66, -6.4, 2.6, 90, 'walk'], [0.82, 1.0, 2.8, 60, 'cheer']], 1.7);
    s.label('推理的规矩', [1.6, 7.9, 0], 0.08, 1.5, 'big');
    s.label('站得住 <b>✓</b>', [-5.2, 6.5, 0], 0.3, 0.7, ''); s.label('诡辩 <b>✗</b>', [-0.7, 6.5, 0], 0.44, 0.7, '');
    s.label('哲学的工具箱', [-3.4, 6.5, 0], 0.72, 1.5, '');
    s.label('计算机', [4.2, 5.2, 0], 0.86, 1.5, 'red big');
  },
});
// ───── 四　哲学、科学、宗教 ─────
scene(16, 16, {
  chap: '四　哲学、科学、宗教', bg: 'night', cam: [[0, 0, 7.5, 33, 0, 4.6, 0], [1, 0, 7.5, 30.5, 0, 4.6, 0]],
  build(s) {
    s.prop(hill(11, 5.5, 0x4f6a78, 0x3a4a66), -14, -0.5, -16); s.prop(hill(13, 7, 0x44607a, 0x3a4a66), 13, -0.5, -20);
    s.disc(8.6, 0, 0, 0, 0x8f9bb8);
    s.prop(build(b => b.sph(0xfff3c4, 1.5, 0, 0, 0), null), 11, 14.5, -30);
    const m = s.actor('monk', 1.7, [[0, -4.6, 0.8, 8, 'lookup'], [0.5, -4.6, 0.8, 8, 'pray']]);
    const sc = s.actor('scientist', 1.7, [[0, 0, 0.6, 0, 'lookup'], [0.62, 0, 0.6, 0, 'scope']]);
    s.prop(P.scope(), 1.5, 0, 0.2, 1.0, 0.5);
    const ph = s.actor('greek', 1.7, [[0, 4.8, 0.8, -8, 'lookup'], [0.76, 4.8, 0.8, -8, 'think']]);
    s.label('同一片星空，三种问法', [0, 9.4, 0], 0.08, 0.5, 'plain big');
    s.label('宗教', m, 0.5, 1.5, 'ink big', 1.9); s.label('靠信仰', m, 0.56, 1.5, '', 0.7);
    s.label('科学', sc, 0.64, 1.5, 'teal big', 1.9); s.label('靠实验', sc, 0.7, 1.5, '', 0.7);
    s.label('哲学', ph, 0.8, 1.5, 'red big', 1.9); s.label('靠讲道理', ph, 0.86, 1.5, '', 0.7);
  },
});
// 17：牛顿的书
scene(17, 17, {
  chap: '四　哲学、科学、宗教', cam: [camAt(0, 0, 1.0), camAt(1, 0, 0.93)],
  build(s) {
    backdrop(s, 0); s.disc(7.6);
    const nt = s.actor('newton', 2.0, [[0, -2.6, 0.8, 15, 'idle'], [0.4, -2.6, 0.8, 15, 'hold'], [0.9, -2.6, 0.8, 15, 'hold']]);
    s.prop(P.book(), 0, 0, 0, 1, 0, (tau, t, o) => { const u = sst(0.36, 0.56, tau); o.position.set(lerp(-2.4, 1.6, u), lerp(2.0, 4.0, u), lerp(1.9, 1.2, u)); o.scale.setScalar(lerp(0.5, 1.7, u) * sst(0.3, 0.4, tau) + 0.001); o.rotation.y = (1 - u) * 0.6 - 0.1; });
    s.prop(build(b => b.sph(0xc9523c, 0.3, 0, 0, 0).cyl(0x6a5240, 0.03, 0.03, 0.2, 0, 0.33, 0, null, 5).sph(0x5f9a58, 0.1, 0.1, 0.4, 0, 1.6, 0.5, 1)), -4.6, 0, 1.8, 1, 0, (tau, t, o) => { const u = clamp(tau / 0.22, 0, 1); o.position.y = Math.max(0.3, 7 - 7 * u * u); o.rotation.z = u * 3; });
    stu(s, [[0, 5.0, 2.2, -50, 'idle'], [0.6, 5.0, 2.2, -50, 'point']]);
    s.label('牛顿', nt, 0.08, 0.5, 'plain', 0.5);
    s.label('《自然<b>哲学</b>的数学原理》', [1.2, 7.6, 0], 0.56, 1.5, 'big');
  },
});
// 18–19：搬出去的，和搬不走的
scene(18, 19, {
  chap: '四　哲学、科学、宗教', cam: [[0, 1.5, 11, 33, 1.5, 3.0, 0], [1.0, 1.5, 11, 32, 1.5, 3.0, 0], [1.25, 0, 10, 29, 0, 2.6, 0], [2, 0, 10, 28, 0, 2.6, 0]],
  build(s) {
    s.prop(hill(11, 6.5, 0x9fc0b0), -6, -0.5, -22); s.prop(hill(9, 5, 0xb5cdbb), 14, -0.5, -19);
    s.disc(10.5); s.prop(P.gate(), -1.5, 0, -1.6, 1.15);
    for (const [x, z, k] of [[-8.3, -4.2, 1.3], [5.6, -4.6, 1.5]]) s.prop(pine(k), x, 0, z);
    const mover = (key, c, name, t0, z, over) => {
      const a = s.actor(key, 1.7, [[0, -1.5, -1.0, 90, 'carry', { vis: false }], [t0, -1.5, -0.6, 20, 'carry', { s: 0.6 }], [t0 + 0.14, -0.2, z, 80, 'carry'], [t0 + 0.5, 8.4, z - 0.4, 90, 'carry'], [t0 + 0.56, 9.3, z - 0.4, 90, 'carry', { s: 0.01 }], [t0 + 0.57, 0, 0, 0, 'idle', { vis: false }]], over);
      s.prop(P.bundle(c), 0, 0, 0, 1.1, 0, (tau, t, o) => { const f = a.o.fig; o.visible = f.visible; o.position.set(f.position.x, 3.3 * f.scale.x / 1.5, f.position.z); o.scale.setScalar(1.1 * f.scale.x / 1.5); });
      s.label(name, () => [a.o.fig.position.x, 5.4, a.o.fig.position.z], t0 + 0.1, t0 + 0.54, 'teal');
    };
    mover('newton', 0x4f7fb0, '物理学', 0.3, 1.6); mover('scientist', 0xd8a634, '心理学 <small>1879</small>', 0.66, 2.4);
    s.label('哲学', [-1.5, 6.6, -1.6], 0, 2.5, 'red big');
    const ST = [['价值', -7.0, 3.6], ['意义', -3.8, 4.4], ['心灵', -0.6, 4.6], ['自由意志', 2.8, 4.2]];
    ST.forEach(([n, x, z], i) => { s.prop(P.stone(), x, 0, z, 0.85 + (i % 2) * 0.1, i); s.label(n, [x, 2.2, z], 1.18 + i * 0.13, 2.5, i === 3 ? 'big' : 'big'); });
    stu(s, [[0, 4.6, 5.4, -30, 'idle'], [0.3, 4.6, 5.4, 30, 'wave'], [1.0, 4.6, 5.4, -60, 'idle'], [1.05, 4.6, 5.4, -90, 'walk'], [1.3, 6.2, 4.0, -30, 'walk'], [1.34, 6.2, 4.0, -30, 'sitthink']], 1.6);
  },
});
// ───── 收尾 ─────
scene(20, 20, {
  chap: '', bg: 'dusk', cam: [camAt(0, 0, 1.02), camAt(1, 0, 0.95)],
  build(s) {
    backdrop(s, 1); s.disc(8);
    const gc = s.prop(P.glass(), -3.6, 0, 0, 1.15, 0, (tau, t, o) => { o.userData.glass.material.opacity = 0.24 * (1 - sst(0.3, 0.45, tau)); });
    s.prop(build(b => b.box(0xcfccc0, 1.6, 0.5, 1.6, 0, 0.25, 0)), -3.6, 0.55, 0, 1);
    const tint = u => { const c = new THREE.Color(); return c; };
    const st = s.actor('greek', 1.7, [[0, -3.6, 0, 0, 'think', { y: 1.05 }], [0.34, -3.6, 0, 0, 'think', { y: 1.05 }], [0.42, -3.6, 0, 0, 'idle', { y: 1.05, vis: false }]], GREY);
    const live = s.actor('greek', 1.8, [[0, -3.6, 0, 0, 'idle', { vis: false, y: 1.05 }], [0.42, -3.6, 0, 0, 'scratch', { y: 1.05 }], [0.5, -3.6, 0, 40, 'walk', { y: 1.05 }], [0.6, -1.6, 2.0, 90, 'pace'], [0.8, 3.6, 1.6, 90, 'pace'], [1.0, 1.0, 2.4, -90, 'pace'], [1.3, 3.2, 1.8, 90, 'pace']]);
    s.prop(P.lamp(), 4.6, 0, -0.6, 1.2);
    stu(s, [[0, 5.4, 3.0, -60, 'idle'], [0.42, 5.4, 3.0, -60, 'cheer'], [0.6, 5.4, 3.0, -60, 'idle']]);
    s.label('博物馆', [-3.6, 6.6, 0], 0.05, 0.4, 'ink');
    s.label('哲学<b>不是</b>博物馆', [0, 7.9, 0], 0.3, 1.5, 'big');
    s.label('睡不着', live, 0.66, 1.5, 'say', 0.9);
  },
});
const ROAD = ['前苏格拉底', '苏格拉底、柏拉图', '亚里士多德', '希腊化与中世纪', '近代', '康德', '19 世纪', '20 世纪', '当代'];
// 21：接着学，配着看的书和公开课
scene(21, 21, {
  chap: '接着学 · 配着看', cam: [camAt(0, 0, 1.06), camAt(1, 0, 1.0)],
  build(s) {
    backdrop(s, 2); s.disc(9);
    s.prop(build(b => b.box(0x8a6a48, 15, 0.3, 2.2, 0, 1.0, 0).box(0x6a5240, 0.4, 1.0, 1.8, -6.8, 0.5, 0).box(0x6a5240, 0.4, 1.0, 1.8, 6.8, 0.5, 0)), 0, 0, -0.6);
    const IT = [[-5.6, 0.14, 0x2f7d70, '《哲学家们都干了些什么？》', '林欣浩 · 先认人', 5.3], [-1.9, 0.3, 0, '公开课《正义》', '桑德尔 · 练伦理', 7.5], [1.9, 0.5, 0xb8452f, '《学会提问》', '布朗、基利 · 练拆论证', 5.3], [5.6, 0.62, 0x4f7fb0, '《批判性思维》', '穆尔、帕克 · 练拆论证', 7.5]];
    for (const [x, t0, c, n, by, y] of IT) {
      const m = c ? P.book(c) : P.computer(); s.prop(m, x, c ? 2.25 : 1.15, -0.6, c ? 1.0 : 0.72, c ? 0 : 0, (tau, t, o) => { const k = sst(t0 - 0.04, t0 + 0.06, tau); o.scale.setScalar((c ? 1.0 : 0.72) * (0.6 + 0.4 * k)); o.position.y = (c ? 2.25 : 1.15) + Math.sin(k * Math.PI) * 0.5; });
      s.label(n + '<br><small>' + by + '</small>', [x, y, -0.6], t0, 1.5, c ? '' : 'teal');
    }
    stu(s, [[0, -8.0, 3.0, 60, 'idle'], [0.1, -8.0, 3.0, 70, 'point'], [0.4, -8.0, 3.0, 90, 'walk'], [0.55, -3.8, 3.6, 100, 'point'], [0.8, -3.8, 3.6, 10, 'cheer']], 1.6);
  },
});
scene(22, 22, {
  chap: '', cam: [[0, 0, 15, 38, 0, 2.2, 0], [1, -3, 13, 33, -3, 2.2, 0]],
  build(s) {
    s.prop(hill(14, 8, 0x9fc0b0), 6, -0.5, -30); s.prop(hill(9, 5, 0xb5cdbb), -18, -0.5, -22);
    const pos = i => [-9 + i * 3.9 - (i > 4 ? (i - 4) * 0.5 : 0), 0, 2.2 - i * 2.3];
    ROAD.forEach((n, i) => { const p = pos(i); s.disc(i === 0 ? 2.4 : 1.5, p[0], p[2]); if (i < 5) s.label(n, [p[0] - (i === 0 ? 1.5 : 0), [5.6, 2.2, 4.2, 2.0, 5.2][i], p[2]], 0.12 + i * 0.07, 2, i === 0 ? 'red big' : ''); });
    s.prop(temple(), pos(0)[0], 0, pos(0)[2] - 1.0, 0.42);
    s.actor('greek3', 1.2, [[0, pos(0)[0] + 0.9, pos(0)[2] + 0.7, -40, 'think']]);
    stu(s, [[0, -13, 5.5, 80, 'idle'], [0.2, -13, 5.5, 80, 'walk'], [0.9, pos(0)[0] - 1.1, pos(0)[2] + 1.0, 60, 'walk'], [0.92, pos(0)[0] - 1.1, pos(0)[2] + 1.0, 60, 'wave']], 1.3);
    
  },
});

boot();
