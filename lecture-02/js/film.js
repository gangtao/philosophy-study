// 《思想的力量》第 2 讲：前苏格拉底学派。解说稿、场景、图表都在这一个文件里。
import * as THREE from 'three';
import { setScript, scene, card, boot, E } from './engine.js';
import { hill, pine, temple, build, lerp, clamp, sst, INK, WOOD, GOLD, WHITE, OUT_MID, B, mk } from './kit.js';
import { T, R, BX, LN, AR, PA, CI, C, G } from './diag.js';

// 解说稿：一句一个镜头。gap 是这一句后面多留的空档（秒）。
const SCRIPT = [
  /* 0 */ { text: '上一讲留了个问题。两千六百年前，泰勒斯问：这一切，到底是由什么构成的？', gap: 1.3 },
  /* 1 */ { text: '这一问为什么算革命？在他之前，打雷是宙斯发怒，海难是波塞冬报复。神的心情，谁也没法反驳。', gap: 1.3 },
  /* 2 */ { text: '泰勒斯换了个玩法：给一个自然的答案，而且欢迎后人来反驳、来改进。', gap: 2.6 },
  /* 3 */ { text: '他们要找的东西叫“本原”。这个希腊词有两层意思：开端，和主宰。今天说的“架构”，就是从它来的。', gap: 1.3 },
  /* 4 */ { text: '泰勒斯的答案是水。水能结成冰，能化成汽，还滋养万物。', gap: 1.3 },
  /* 5 */ { text: '有人笑哲学家没用。传说泰勒斯看天象，算准了橄榄要丰收，提前包下全城的榨油机，大赚了一笔。', gap: 1.3 },
  /* 6 */ { text: '他的学生阿那克西曼德不服：水和火是相反的，水凭什么变出火？本原不该是任何具体的东西，他叫它“无定”。', gap: 1.3 },
  /* 7 */ { text: '再下一代，阿那克西美尼嫌“无定”太玄，改成了气。气变稀，就是火。压紧了，依次是风、云、水、土。' },
  /* 8 */ { text: '同一样东西，只是疏密不同。这是头一回，有人用“量变”来解释“质变”。', gap: 1.3 },
  /* 9 */ { text: '三代人，三轮：提答案，挑漏洞，改答案。哲学从此成了一场接力。', gap: 1.9 },
  /* 10 */ { text: '毕达哥拉斯把方向整个换了：本原不是哪一种东西，而是数字。', gap: 1.3 },
  /* 11 */ { text: '两根琴弦，长度是二比一，音高正好相隔八度。三比二，相隔五度。和谐的背后，是比例。', gap: 1.3 },
  /* 12 */ { text: '问题从“世界是用什么做的”，变成了“世界服从什么结构”。两千年后，牛顿用数学写物理定律，走的还是这条路。', gap: 1.3 },
  /* 13 */ { text: '不过这一派也出过事。门徒希帕索斯发现，正方形的对角线，写不成两个整数的比。传说他被同门扔进了海里。', gap: 1.9 },
  /* 14 */ { text: '接下来是一场正面对撞。赫拉克利特说，万物皆流：人不能两次踏进同一条河。', gap: 1.3 },
  /* 15 */ { text: '但变化不是乱来的，背后有一套统一的规则，他叫它“逻各斯”。', gap: 1.3 },
  /* 16 */ { text: '巴门尼德正好相反：变化根本不可能。他的理由，是哲学史上最早的完整论证之一。', gap: 1.3 },
  /* 17 */ { text: '存在的东西如果变了，要么变成“存在”，那等于没变。要么变成“不存在”，可“不存在”根本就不存在。' },
  /* 18 */ { text: '所以，存在是唯一的、不变的。运动、生成和毁灭，都只是感官的错觉。', gap: 1.3 },
  /* 19 */ { text: '学生芝诺再补一刀：阿基里斯永远追不上乌龟。他每次跑到乌龟刚才的位置，乌龟又往前挪了一点。', gap: 1.3 },
  /* 20 */ { text: '推理一环扣一环，结论却很荒唐。这是逻辑的力量，也是它的危险：结论早就藏在前提里。', gap: 1.9 },
  /* 21 */ { text: '下一代人不去硬拆，改走折中：底层的零件不变，变的只是组合。', gap: 1.3 },
  /* 22 */ { text: '恩培多克勒说，零件是四种“根”：土、水、气、火，由“爱”聚拢，由“恨”拆散。这就是后来的四元素。', gap: 1.3 },
  /* 23 */ { text: '传说他晚年自称成了神，跳进埃特纳火山。结果火山把他的一只铜鞋喷了出来。', gap: 1.3 },
  /* 24 */ { text: '人没了，四种根却活了下来。亚里士多德给它们定名“元素”，又加了天上的“以太”，一路用到中世纪的炼金术，直到被元素周期表换掉。', gap: 1.3 },
  /* 25 */ { text: '科学上它输了，文化里却赢了。《魔兽世界》的萨满，沟通的正是土、火、水、气，火元素领主叫拉格纳罗斯。《炉石传说》的元素牌，《降世神通》的四国，都是它的后代。', gap: 1.3 },
  /* 26 */ { text: '中国的五行看着像，其实是另一套：金木水火土不是材料清单，而是五种运行状态，讲的是相生相克的循环。', gap: 1.3 },
  /* 27 */ { text: '阿那克萨戈拉说，零件是数不清的“种子”，由一个宇宙心智来安排。', gap: 1.3 },
  /* 28 */ { text: '德谟克利特说是原子：不能再分的微粒，在虚空里碰撞、组合。两千年后，近代科学接上的正是这条线。', gap: 1.9 },
  /* 29 */ { text: '回头看这一章：泰勒斯提出问题，米利都人修补本原，毕达哥拉斯把“东西”换成“结构”。' },
  /* 30 */ { text: '赫拉克利特和巴门尼德把“变与不变”推到两头，多元论者再用“不变的零件，可变的组合”把两头接上。', gap: 1.9 },
  /* 31 */ { text: '下一讲，苏格拉底：哲学从“世界由什么构成”，转向“人应该怎么活”。', gap: 3.4 },
];
const voice = await fetch('timing.json').then(r => r.ok ? r.json() : null).catch(() => null);
setScript(SCRIPT, voice && voice.durs);
card(2, 2.5, '<h1>前苏格拉底学派</h1><h2>万物由什么构成？</h2><div class="seal">《思想的力量》· 第 2 讲</div>');
card(31, 3.3, '<h1 style="font-size:10vh">下一讲 · 苏格拉底</h1><h2>《思想的力量》· 第 2 讲完</h2>');

// ───── 人物 ─────
const WHO = {
  thales: ['greek2', { sash: 0x4f7fb0, beard: 'full', hair: 0x4a4038 }],
  anaximander: ['greek2', { sash: 0x7a4e6d, beard: 'short', hair: 0x6a5240, robe: 0xe9e2d0 }],
  anaximenes: ['greek3', { sash: 0x5f9a78 }],
  pythagoras: ['greek', {}],
  hippasus: ['greek3', { sash: 0x8f8a6a, hair: 0x6a5240 }],
  heraclitus: ['greek2', { robe: 0x9a8a7a, trim: 0x5a4a3c, sash: 0xc9523c, beard: 'full', brow: 'angry', hair: 0x2e2824 }],
  parmenides: ['greek2', { robe: 0xdfe6e0, sash: 0x2f4f78, beard: 'goateeg', brow: 'flat', hair: 0x9a978c }],
  zeno: ['greek3', { sash: 0xd8a634, beard: 'stub' }],
  empedocles: ['greek', { robe: 0x8a5a80, trim: 0x4a2e44, sash: 0xd8a634, beard: 'long', hair: 0x2e2824 }],
  anaxagoras: ['greek2', { sash: 0x2f7d70, beard: 'longw', hair: 0xe9e5da }],
  democritus: ['greek2', { sash: 0xd8a634, beard: 'short', hair: 0x4a4038, robe: 0xf1e6c8 }],
  aristotle: ['greek2', { sash: 0x4f7fb0, beard: 'short', hair: 0x4a4038, robe: 0xefe8d8 }],
  socrates: ['greek2', { hair: 0, beard: 'stub', sash: 0x8f8a6a, robe: 0xe6dfcf }],
  zeus: ['greek', { robe: 0xd8a634, trim: 0x8a5a2a, sash: 0xf3eee2 }],
  poseidon: ['greek', { robe: 0x4f7fb0, trim: 0x2f4f78, hat: 'crown', beard: 'long', hair: 0x2f4f78, wp: 'spear' }],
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
// 时间轴：公元前 650 → 前 350 映到 x=190…1450
const YX = yr => 190 + (650 - yr) / 300 * 1260;
const axis = (y, o = {}) => LN(150, y, 1490, y, { sw: 5, ar: 'ink' }) + [600, 500, 400].map(v => LN(YX(v), y - 12, YX(v), y + 12, { sw: 4 }) + T(YX(v), y + 48, '前 ' + v, { s: 40, f: C.soft })).join('') + T(1500, y + 48, '年', { s: 40, f: C.soft, a: 'end' });
const bar = (y, a, b, name, c, o = {}) => R((YX(a) + YX(b)) / 2, y, YX(b) - YX(a), o.h || 40, { f: c, st: C.ink, sw: 3, r: 8 }) + T(o.left ? YX(a) - 14 : YX(b) + 14, y + 1, name, { s: o.s || 40, a: o.left ? 'end' : 'start' });
const tick = (x, y, k = 1, c = C.teal) => PA(`M${x - 16 * k} ${y} l${11 * k} ${12 * k} l${21 * k} ${-26 * k}`, { st: c, sw: 7 * k });
const cross = (x, y, k = 1, c = C.red) => PA(`M${x - 15 * k} ${y - 15 * k} l${30 * k} ${30 * k} M${x + 15 * k} ${y - 15 * k} l${-30 * k} ${30 * k}`, { st: c, sw: 7 * k });

// ───── 一　一个问题，为什么算革命 ─────
// 0：两千六百年前，泰勒斯站在海边发问
scene(0, 0, {
  chap: '一　一个问题，为什么算革命', cam: DCAM(),
  build(s) {
    lowland(s, 0); s.disc(8.4, 0, 0);
    s.prop(P.sea(4, 8), 9.5, -0.45, -6, 1, 0, P.wave);
    const th = who(s, 'thales', 1.5, [[0, 0.8, 1.0, -20, 'lookup'], [0.3, 0.8, 1.0, -20, 'think'], [0.68, 0.8, 1.0, 0, 'talk']]);
    stu(s, [[0, -3.4, 1.8, 60, 'idle'], [0.7, -3.4, 1.8, 60, 'think']], 1.35);
    s.dia(axis(290) + T(1490, 236, '今天 →', { s: 40, f: C.soft, a: 'end' }), 0.28, 9, { draw: 0.1 });
    s.dia(bar(226, 624, 546, '泰勒斯　约前 624—前 546', C.teal), 0.42, 9);
    s.dia(T(800, 440, '距今约 <tspan fill="' + C.red + '" font-size="92">2600</tspan> 年', { s: 60 }), 0.32, 0.66);
    tag(s, '泰勒斯', th, 0.44, 0.66);
    s.label('这一切，到底由<b>什么</b>构成？', th, 0.68, 9, 'say big', 1.3);
  },
});
// 1：在他之前，天上打雷、海上翻船，都算到神头上
scene(1, 1, {
  chap: '一　一个问题，为什么算革命', bg: 'dusk', cam: [[0, 0, 9.5, 31, 0, 3.6, 0], [1, 0, 9.5, 29, 0, 3.6, 0]],
  build(s) {
    s.prop(hill(10, 5, 0x9fb0a8), -19, -0.5, -17); s.prop(hill(11, 6, 0x8fa39c), 19, -0.5, -20);
    s.disc(5.2, -6.2, 0.6);
    s.prop(P.sea(5, 9, [0x7fa6ba, 0x5f8aa6]), 6.5, -0.4, 0.6, 1, 0, P.wave);
    // 宙斯踩着乌云
    s.prop(P.cloud(), -5.6, 5.0, -1.5, 1.2, 0, (tau, t, o) => { o.position.y = 5.0 + Math.sin(t * 1.3) * 0.12; });
    who(s, 'zeus', 1.5, [[0, -5.6, -1.5, 10, 'idle', { y: 5.65 }], [0.3, -5.6, -1.5, 10, 'strike', { y: 5.65 }], [0.6, -5.6, -1.5, 10, 'idle', { y: 5.65 }]]);
    s.prop(P.bolt(), -4.6, 0.3, 0.4, 1.35, 0, (tau, t, o) => { const k = sst(0.36, 0.39, tau) * (1 - sst(0.52, 0.58, tau)); o.visible = k > 0.02 && (Math.floor(t * 14) % 3 !== 0); });
    who(s, 'folk', 1.35, [[0, -7.6, 2.2, 30, 'idle'], [0.38, -7.6, 2.2, 30, 'kneel']], { robe: 0xb9ae96 });
    who(s, 'folk', 1.35, [[0, -9.0, 1.4, 40, 'lookup'], [0.38, -9.0, 1.4, 40, 'pray']], { robe: 0x9aa6ad });
    // 波塞冬掀翻一条船
    s.prop(P.ship(), 5.6, 0, 0.4, 1.05, 0, (tau, t, o) => { const u = sst(0.66, 0.82, tau); o.position.y = -0.1 + Math.sin(t * 1.8) * 0.12 - u * 1.3; o.rotation.z = Math.sin(t * 1.4) * 0.07 + u * 0.75; });
    who(s, 'poseidon', 1.6, [[0, 9.2, 0.2, -40, 'idle', { y: -4.5 }], [0.58, 9.2, 0.2, -40, 'idle', { y: -4.5 }], [0.66, 9.2, 0.2, -40, 'strike', { y: -1.0 }], [0.9, 9.2, 0.2, -40, 'idle', { y: -1.0 }]]);
    s.label('这一问，为什么算<b>革命</b>？', [2.6, 8.3, 0], 0.01, 0.27, 'big');
    s.label('打雷 ＝ 宙斯发怒', [-0.9, 3.6, 0], 0.38, 0.8, '');
    s.label('海难 ＝ 波塞冬报复', [5.4, 6.3, 0], 0.67, 0.8, '');
    s.label('神的心情，<b>没法反驳</b>', [1.6, 8.3, 0], 0.82, 9, 'ink big');
  },
});
// 2：对照表，神话和泰勒斯的玩法
scene(2, 2, {
  chap: '一　一个问题，为什么算革命', cam: DCAM(),
  build(s) {
    lowland(s, 1); s.disc(4.2, 9.3, 0.6); s.disc(3.2, -9.4, 0.6);
    who(s, 'thales', 1.45, [[0, 9.0, 1.0, -30, 'idle'], [0.3, 9.0, 1.0, -30, 'point'], [0.6, 9.0, 1.0, -30, 'talk']]);
    stu(s, [[0, -9.3, 1.0, 40, 'idle'], [0.62, -9.3, 1.0, 40, 'nod'], [0.86, -9.3, 1.0, 40, 'cheer']], 1.3);
    const xa = 720, xb = 1180, xl = 360, ys = [322, 446, 570];
    s.dia(BX(xa, 196, 400, 92, '神话', { f: C.ink, s: 52 }) + BX(xb, 196, 440, 92, '泰勒斯的玩法', { f: C.teal, s: 52 }), 0.04, 9);
    ['答案来自', '能反驳吗', '结果'].forEach((n, i) => s.dia(T(xl, ys[i], n, { s: 46, f: C.soft }) + (i < 2 ? LN(230, ys[i] + 62, 1410, ys[i] + 62, { st: '#cfc6ae', sw: 3 }) : ''), 0.08 + i * 0.03, 9));
    s.dia(BX(xa, ys[0], 400, 96, '神的心情', { s: 48 }), 0.12, 9); s.dia(BX(xa, ys[1], 400, 96, '不能　', { s: 48 }) + cross(xa + 74, ys[1]), 0.17, 9); s.dia(BX(xa, ys[2], 400, 96, '只能信', { s: 48 }), 0.22, 9);
    s.dia(BX(xb, ys[0], 440, 96, '自然本身', { st: C.teal, s: 48 }), 0.34, 9); s.dia(BX(xb, ys[1], 440, 96, '能　', { st: C.teal, s: 48 }) + tick(xb + 50, ys[1] + 2), 0.62, 9); s.dia(BX(xb, ys[2], 440, 96, '越改越好', { st: C.teal, s: 48 }), 0.86, 9);
  },
});

// ───── 二　米利都学派：找“本原” ─────
const CT = (x, y, r, str, o = {}) => CI(x, y, r, o) + T(x, y + 2, str, { s: o.s || 64, f: o.tc || C.paper, halo: null });
// 3：本原这个词，开端和主宰，架构也从它来
scene(3, 3, {
  chap: '二　米利都学派：找“本原”', cam: DCAM(),
  build(s) {
    lowland(s, 0); s.disc(3.6, -9.4, 0.6); s.disc(3.2, 9.4, 0.6);
    who(s, 'thales', 1.35, [[0, -9.9, 1.2, 30, 'think']]); who(s, 'anaximander', 1.35, [[0, -8.9, 0.4, 20, 'idle'], [0.4, -8.9, 0.4, 20, 'talk']]);
    stu(s, [[0, 9.3, 1.0, -40, 'idle'], [0.8, 9.3, 1.0, -40, 'cheer']], 1.3);
    s.dia(R(800, 205, 520, 124, { f: C.red }) + T(730, 207, '本原', { s: 72, f: C.paper, halo: null }) + T(928, 213, 'arche', { s: 46, f: '#f6dcc8', halo: null, it: 1 }), 0.06, 9);
    s.dia(AR(700, 272, 560, 346) + BX(520, 400, 280, 100, '开端', { st: C.teal, s: 54 }), 0.52, 9);
    s.dia(AR(900, 272, 1040, 346) + BX(1080, 400, 280, 100, '主宰', { st: C.teal, s: 54 }), 0.6, 9);
    s.dia(AR(520, 454, 640, 520) + AR(1080, 454, 960, 520) + R(800, 608, 960, 168, {}) + T(800, 572, '<tspan fill="' + C.red + '" font-size="60">架构</tspan>　<tspan font-style="italic">architecture</tspan>', { s: 48, halo: null }) + T(800, 648, 'archi 首席的 ＋ tekton 工匠 ＝ 总工匠', { s: 40, f: C.soft, halo: null }), 0.78, 9);
  },
});
// 4：泰勒斯：水
scene(4, 4, {
  chap: '二　米利都学派：找“本原”', cam: DCAM(),
  build(s) {
    lowland(s, 1); s.disc(3.6, -9.4, 0.6); s.disc(3.2, 9.4, 0.6);
    who(s, 'thales', 1.45, [[0, -9.3, 1.0, 30, 'point'], [0.38, -9.3, 1.0, 30, 'talk']]);
    stu(s, [[0, 9.3, 1.0, -40, 'idle'], [0.8, 9.3, 1.0, -40, 'nod']], 1.3);
    s.dia(T(800, 170, '泰勒斯：本原 ＝ <tspan fill="' + C.red + '">水</tspan>', { s: 60 }), 0.04, 9);
    s.dia(CT(800, 370, 100, '水', { f: C.water, s: 96 }), 0.08, 9);
    s.dia(AR(690, 370, 520, 370) + T(605, 322, '降温', { s: 40, f: C.soft }) + R(410, 370, 170, 170, { f: '#dcecf2', r: 20 }) + PA('M350 330 l40 -22 M372 352 l52 -28', { st: '#ffffff', sw: 7 }) + T(410, 374, '冰', { s: 84, halo: null }), 0.4, 9);
    s.dia(AR(910, 370, 1080, 370) + T(995, 322, '加热', { s: 40, f: C.soft }) + CI(1190, 370, 88, { f: C.paper, st: C.grey, sw: 4 }) + [-46, 0, 46].map(d => PA(`M${1190 + d} 286 q-18 -22 0 -44 q18 -22 0 -44`, { st: C.grey, sw: 6 })).join('') + T(1190, 374, '汽', { s: 84, halo: null }), 0.6, 9);
    s.dia(AR(800, 478, 800, 556) + T(872, 516, '滋养', { s: 40, f: C.soft }) + PA('M720 700 q0 -52 0 -84', { st: '#5f9a58', sw: 8 }) + PA('M720 640 q-44 -8 -52 -44 q44 0 52 44 z M720 620 q40 -14 44 -50 q-40 6 -44 50 z', { f: '#7fba6a', st: '#4a8450', sw: 4 }) + T(848, 650, '万物', { s: 64 }), 0.78, 9);
  },
});
// 5：笑哲学家没用？泰勒斯包下全城的榨油机
scene(5, 5, {
  chap: '二　米利都学派：找“本原”', bg: 'dusk', cam: [[0, 0, 9.5, 31, 0, 3.4, 0], [1, 0, 9.5, 29, 0, 3.4, 0]],
  build(s) {
    s.prop(hill(10, 5.5, 0x9fc0b0), -17, -0.5, -17); s.prop(hill(9, 4.5, 0xb5cdbb), 15, -0.5, -18);
    s.disc(10.5);
    for (const [x, z, k] of [[-8.2, -3.6, 1.25], [-5.2, -5.0, 1.4], [-2.0, -4.4, 1.2], [-9.2, 0.2, 1.1]]) s.prop(P.olive(k), x, 0, z);
    [[4.0, -2.2], [6.6, -1.2], [9.0, 0.2]].forEach(([x, z], i) => s.prop(P.press(), x, 0, z, 1.0, -0.3));
    const mock = who(s, 'folk', 1.5, [[0, -6.2, 3.0, 70, 'laugh'], [0.22, -6.2, 3.0, 70, 'idle'], [0.88, -6.2, 3.0, 70, 'scratch']], { robe: 0xb9ae96 });
    const th = who(s, 'thales', 1.7, [[0, -2.6, 2.4, -30, 'idle'], [0.24, -2.6, 2.4, 0, 'lookup'], [0.63, -2.6, 2.4, 90, 'walk'], [0.74, 2.4, 1.6, 60, 'point'], [0.87, 2.4, 1.6, 0, 'cheer']]);
    s.prop(build(b => { for (let i = 0; i < 7; i++) b.cyl(0xe0b23c, 0.34, 0.34, 0.12, (i % 2) * 0.05, 0.07 + i * 0.13, 0, null, 12); }), 0.4, 0, 3.4, 1.2, 0, (tau, t, o) => { o.scale.set(1.2, 1.2 * sst(0.87, 0.97, tau) + 0.001, 1.2); o.visible = tau > 0.87; });
    s.label('哲学家，没用！', mock, 0.02, 0.21, 'say', 0.9);
    s.label('明年橄榄<b>大丰收</b>', th, 0.42, 0.63, 'say', 0.9);
    s.label('全城的榨油机，先包下', [6.4, 5.4, -1.2], 0.68, 0.87, '');
    // 小柱状图：冬天付的订金，和丰收时收的租金
    s.dia(LN(1050, 330, 1480, 330, { sw: 5 }) + R(1160, 300, 120, 60, { f: '#b9b6a8', sw: 3, r: 6 }) + T(1160, 236, '订金', { s: 42 }) + T(1160, 366, '冬天', { s: 38, f: C.soft }), 0.7, 9);
    s.dia(R(1370, 225, 120, 210, { f: C.red, sw: 3, r: 6 }) + T(1370, 88, '租金', { s: 46, f: C.red }) + T(1370, 366, '丰收季', { s: 38, f: C.soft }), 0.88, 9);
  },
});
// 6：阿那克西曼德挑漏洞：水变不出火，本原是“无定”
scene(6, 6, {
  chap: '二　米利都学派：找“本原”', cam: DCAM(),
  build(s) {
    lowland(s, 0); s.disc(3.6, -9.4, 0.6); s.disc(3.6, 9.4, 0.6);
    const th = who(s, 'thales', 1.45, [[0, -9.3, 1.0, 40, 'idle'], [0.4, -9.3, 1.0, 40, 'scratch'], [0.7, -9.3, 1.0, 40, 'think']]);
    const am = who(s, 'anaximander', 1.45, [[0, 9.3, 1.0, -40, 'point'], [0.3, 9.3, 1.0, -40, 'talk'], [0.68, 9.3, 1.0, -30, 'hold']]);
    s.label('阿那克西曼德', [7.3, 3.4, 1.0], 0.02, 0.29);
    s.dia(CT(540, 330, 96, '水', { f: C.water, s: 92 }) + CT(1060, 330, 96, '火', { f: C.fire, s: 92 }) + T(800, 208, '相反', { s: 52, f: C.soft }) + PA('M660 300 L940 300', { sw: 5, ar: 'ink', draw: 1 }) + PA('M940 360 L660 360', { sw: 5, ar: 'ink', draw: 1 }) , 0.3, 0.66, { draw: 0.1 });
    s.dia(T(800, 470, '水，凭什么变出火？', { s: 54 }) + cross(800, 330, 1.5), 0.48, 0.66);
    s.dia(R(800, 240, 520, 150, { dash: '18 12', r: 60, sw: 5 }) + T(740, 242, '无定', { s: 84, halo: null }) + T(928, 250, 'apeiron', { s: 42, f: C.soft, halo: null, it: 1 }), 0.7, 9);
    const pair = (x, a, b, ca, cb) => AR(800 + (x - 800) * 0.35, 320, x, 420, { c: 'grey' }) + BX(x - 70, 480, 124, 100, a, { f: ca, s: 60 }) + BX(x + 70, 480, 124, 100, b, { f: cb, s: 60 });
    s.dia(pair(520, '冷', '热', C.blue, C.fire), 0.84, 9); s.dia(pair(1080, '干', '湿', C.earth, C.water), 0.88, 9);
    s.dia(T(800, 640, '没有定形，对立的东西都从它分出来', { s: 46, f: C.soft }), 0.92, 9);
  },
});
// 7–8：阿那克西美尼：气，疏密一变就是别的东西
scene(7, 8, {
  chap: '二　米利都学派：找“本原”', cam: DCAM(),
  build(s) {
    lowland(s, 1); s.disc(3.6, -9.4, 0.6); s.disc(3.2, 9.4, 0.6);
    const an = who(s, 'anaximenes', 1.45, [[0, -9.3, 1.0, 40, 'idle'], [0.44, -9.3, 1.0, 40, 'point'], [0.77, -9.3, 1.0, 60, 'push'], [1.0, -9.3, 1.0, 30, 'talk'], [1.6, -9.3, 1.0, 30, 'idle']]);
    stu(s, [[0, 9.3, 1.0, -40, 'idle'], [1.05, 9.3, 1.0, -40, 'think'], [1.64, 9.3, 1.0, -40, 'cheer']], 1.3);
    s.label('阿那克西美尼', [-7.3, 3.4, 1.0], 0.02, 0.4);
    s.dia(BX(800, 360, 420, 130, '无定？太玄', { dash: '18 12', r: 50, s: 60 }), 0.06, 0.42);
    const xs = [250, 470, 690, 910, 1130, 1350], nm = ['火', '气', '风', '云', '水', '土'], cs = [C.fire, C.red, '#7f9aa8', '#8f99a6', C.water, C.earth], ts = [0.58, 0.44, 0.84, 0.88, 0.92, 0.96];
    const dots = (x, n, c) => { let o = ''; const g = 116 / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) o += `<circle cx="${x - 58 + g * (i + 0.5)}" cy="${352 + g * (j + 0.5)}" r="${Math.min(9, g * 0.3)}" fill="${c}"/>`; return o; };
    xs.forEach((x, i) => s.dia(R(x, 360, 184, 250, { st: i === 1 ? C.red : C.ink, sw: i === 1 ? 7 : 4 }) + T(x, 292, nm[i], { s: 68, f: i === 1 ? C.red : C.ink, halo: null }) + dots(x, i + 2, cs[i]), ts[i], 9));
    s.dia(AR(420, 190, 270, 190, { c: 'red' }) + T(345, 150, '变稀', { s: 44, f: C.red }), 0.56, 9);
    s.dia(AR(540, 190, 1390, 190, { c: 'teal' }) + T(965, 150, '压紧', { s: 44, f: C.teal }), 0.77, 9, { draw: 0.2 });
    s.dia(T(800, 548, '同一样东西，只是<tspan fill="' + C.red + '">疏密</tspan>不同', { s: 54 }), 1.04, 9);
    s.dia(BX(590, 668, 240, 104, '量变', { s: 58 }) + AR(726, 668, 868, 668, { c: 'red' }) + BX(1010, 668, 240, 104, '质变', { f: C.red, s: 58 }), 1.64, 9);
  },
});
// 9：三代人三轮，提答案、挑漏洞、改答案
scene(9, 9, {
  chap: '二　米利都学派：找“本原”', cam: [[0, 0, 7.4, 28, 0, 4.4, 0], [1, 0, 7.4, 26.5, 0, 4.4, 0]],
  build(s) {
    lowland(s, 0); s.disc(8.6, 0, 0.4);
    const A = [['thales', '泰勒斯', '水', -5.2], ['anaximander', '阿那克西曼德', '无定', 0], ['anaximenes', '阿那克西美尼', '气', 5.2]].map(([k, n, a, x], i) => {
      const f = who(s, k, 1.6, [[0, x, 0.8, [25, 0, -25][i], 'idle'], [0.7 + i * 0.12, x, 0.8, [60, i ? -60 : 60, -60][i], 'hold'], [0.82 + i * 0.12, x, 0.8, [25, 0, -25][i], i === 2 ? 'cheer' : 'idle']]);
      s.label(n + '<br><b>' + a + '</b>', f, 0.03 + i * 0.05, 9, '', 1.2); return f;
    });
    // 接力棒
    s.prop(build(b => b.cyl(0xe6d7b0, 0.13, 0.13, 0.9, 0, 0, 0, [0, 0, 1.57], 10).cyl(0xb8452f, 0.15, 0.15, 0.1, -0.4, 0, 0, [0, 0, 1.57], 10).cyl(0xb8452f, 0.15, 0.15, 0.1, 0.4, 0, 0, [0, 0, 1.57], 10)), 0, 0, 0, 1.2, 0, (tau, t, o) => { const u = sst(0.7, 0.8, tau) + sst(0.84, 0.94, tau); const x = lerp(-4.4, 0.8, Math.min(u, 1)) + lerp(0, 3.6, Math.max(0, u - 1)); o.position.set(x, 1.9 + Math.sin((u % 1) * Math.PI) * 1.2, 1.5); o.rotation.z = u * 6.283; o.visible = tau > 0.66; });
    const bx = [470, 800, 1130];
    ['提答案', '挑漏洞', '改答案'].forEach((n, i) => s.dia(BX(bx[i], 186, 250, 96, n, { f: [C.teal, C.ink, C.red][i], s: 52 }) + (i ? AR(bx[i - 1] + 132, 186, bx[i] - 134, 186) : ''), 0.3 + i * 0.125, 9));
    s.dia(PA('M1130 240 L1130 296 L470 296 L470 246', { sw: 5, ar: 'ink', draw: 1, dash: null }) + T(800, 336, '再来一轮', { s: 40, f: C.soft }), 0.66, 9, { draw: 0.1 });
  },
});

// ───── 三　毕达哥拉斯：万物皆数 ─────
// 10：不是哪种东西，而是数字
scene(10, 10, {
  chap: '三　毕达哥拉斯：万物皆数', cam: DCAM(),
  build(s) {
    lowland(s, 1); s.disc(3.8, -9.3, 0.6); s.disc(3.2, 9.4, 0.6);
    const py = who(s, 'pythagoras', 1.6, [[0, -9.2, 1.0, 35, 'idle'], [0.46, -9.2, 1.0, 35, 'wave'], [0.78, -9.2, 1.0, 35, 'point']]);
    stu(s, [[0, 9.3, 1.0, -40, 'idle'], [0.8, 9.3, 1.0, -40, 'think']], 1.3);
    tag(s, '毕达哥拉斯', py, 0.03, 0.44);
    const ex = [560, 800, 1040];
    s.dia(ex.map((x, i) => CT(x, 220, 74, ['水', '无定', '气'][i], { f: [C.water, '#b9b6a8', C.air][i], tc: C.ink, s: i === 1 ? 50 : 68 })).join(''), 0.08, 9);
    s.dia(ex.map(x => LN(x - 70, 290, x + 70, 150, { st: C.red, sw: 9, draw: 1 })).join(''), 0.5, 9, { draw: 0.1, still: 1 });
    let tri = ''; for (let r = 0; r < 4; r++) for (let k = 0; k <= r; k++) tri += CI(800 + (k - r / 2) * 76, 396 + r * 66, 24, { f: C.red, st: C.ink, sw: 3 });
    s.dia(tri, 0.78, 9);
    s.dia(BX(400, 494, 230, 150, '数', { f: C.red, s: 104 }), 0.82, 9);
    s.dia(T(1230, 460, '1 ＋ 2 ＋ 3 ＋ 4', { s: 54 }) + T(1230, 540, '＝ 10', { s: 64, f: C.red }), 0.88, 9);
  },
});
// 11：琴弦的比例
const STR = [[1, '1', '', ''], [1 / 2, '1/2', '2 : 1', '八度'], [2 / 3, '2/3', '3 : 2', '五度'], [3 / 4, '3/4', '4 : 3', '四度']];
scene(11, 11, {
  chap: '三　毕达哥拉斯：万物皆数', cam: DCAM(),
  build(s) {
    lowland(s, 0); s.disc(3.2, -9.6, 0.6); s.disc(3.2, 9.6, 0.6);
    who(s, 'pythagoras', 1.35, [[0, -9.4, 1.0, 35, 'point'], [0.6, -9.4, 1.0, 35, 'talk'], [0.84, -9.4, 1.0, 35, 'idle']]);
    stu(s, [[0, 9.4, 1.0, -40, 'idle'], [0.36, 9.4, 1.0, -40, 'nod'], [0.86, 9.4, 1.0, -40, 'cheer']], 1.25);
    const x0 = 380, L = 760, ys = [200, 320, 440, 560], t0 = [0.02, 0.18, 0.6, 0.84];
    STR.forEach(([f, fr, ra, iv], i) => {
      const x1 = x0 + L * f, y = ys[i];
      s.dia(LN(x0, y, x0 + L, y, { st: '#d9cfb8', sw: 3, dash: '6 10' }) + T(300, y, fr, { s: 50, f: C.soft }) + (ra ? T(x0 + L + 50, y, ra, { s: 56, f: C.red, a: 'start' }) + T(x0 + L + 236, y, iv, { s: 50, a: 'start' }) : T(x0 + L + 50, y, '基准音', { s: 46, f: C.soft, a: 'start' })), t0[i], 9);
      s.dia(`<path fill="none" stroke="${C.ink}" stroke-width="6" stroke-linecap="round"/>` + CI(x0, y, 13, { f: C.gold, sw: 4 }) + CI(x1, y, 13, { f: C.gold, sw: 4 }), t0[i], 9, { still: 1, upd: (tau, t, g) => { const dt = Math.max(0, tau - t0[i] - 0.05) * E.durs[11], A = 20 * Math.exp(-dt * 1.3) * (tau > t0[i] + 0.05 ? 1 : 0); let d = ''; for (let k = 0; k <= 24; k++) { const u = k / 24; d += (k ? 'L' : 'M') + (x0 + (x1 - x0) * u).toFixed(1) + ' ' + (y + Math.sin(u * Math.PI) * A * Math.sin(t * (26 / f))).toFixed(1); } g.firstChild.setAttribute('d', d); } });
    });
    s.dia(T(800, 684, '和谐的背后 ＝ <tspan fill="' + C.red + '">整数的比例</tspan>', { s: 56 }), 0.87, 9);
  },
});
// 12：从“什么材料”到“什么结构”，两千年后的牛顿
scene(12, 12, {
  chap: '三　毕达哥拉斯：万物皆数', cam: DCAM(),
  build(s) {
    lowland(s, 1); s.disc(3.4, -9.4, 0.6); s.disc(3.4, 9.4, 0.6);
    who(s, 'pythagoras', 1.45, [[0, -9.3, 1.0, 35, 'talk'], [0.54, -9.3, 1.0, 35, 'point']]);
    s.actor('newton', 1.45, [[0, 9.3, 1.0, -35, 'idle', { vis: false }], [0.54, 9.3, 1.0, -35, 'idle', { s: 0.01 }], [0.62, 9.3, 1.0, -35, 'hold'], [0.84, 9.3, 1.0, -35, 'nod']]);
    s.dia(T(470, 168, '材料', { s: 44, f: C.soft }) + R(470, 262, 540, 120, {}) + T(470, 264, '世界是用<tspan fill="' + C.red + '">什么</tspan>做的？', { s: 48, halo: null }), 0.03, 9);
    s.dia(AR(752, 262, 840, 262, { c: 'red' }) + T(1140, 168, '结构', { s: 44, f: C.teal }) + R(1140, 262, 580, 120, { st: C.teal, sw: 6 }) + T(1140, 264, '世界服从什么<tspan fill="' + C.teal + '">结构</tspan>？', { s: 48, halo: null }), 0.26, 9);
    s.dia(LN(330, 452, 1270, 452, { sw: 6, ar: 'ink', draw: 1 }) + CI(330, 452, 16, { f: C.red }) + T(330, 512, '约前 530 年', { s: 42, f: C.soft }) + T(330, 566, '毕达哥拉斯', { s: 46 }), 0.55, 9, { draw: 0.14 });
    s.dia(T(800, 404, '约 <tspan fill="' + C.red + '" font-size="64">2200</tspan> 年', { s: 46 }), 0.6, 9);
    s.dia(CI(1270, 452, 16, { f: C.teal }) + T(1270, 512, '1687 年', { s: 42, f: C.soft }) + T(1270, 566, '牛顿', { s: 46 }), 0.68, 9);
    s.dia(R(800, 664, 600, 120, { st: C.teal, sw: 5 }) + T(800, 666, '<tspan font-style="italic">F</tspan> ＝ <tspan font-style="italic">G</tspan> · <tspan font-style="italic">m</tspan><tspan font-size="36" dy="14">1</tspan><tspan font-style="italic" dy="-14">m</tspan><tspan font-size="36" dy="14">2</tspan><tspan dy="-14"> / </tspan><tspan font-style="italic">r</tspan><tspan font-size="36" dy="-18">2</tspan>', { s: 60, halo: null }), 0.8, 9);
  },
});
// 13：希帕索斯和根号二
scene(13, 13, {
  chap: '三　毕达哥拉斯：万物皆数', cam: [[0, 0, 9.5, 31, 0, 4.0, 0], [1, 0, 9.5, 29.5, 0, 4.0, 0]],
  build(s) {
    s.prop(hill(10, 5, 0x9fc0b0), -18, -0.5, -17);
    s.disc(6.4, -5.2, 0.4); s.prop(P.sea(5, 9), 7.5, -0.42, 0.4, 1, 0, P.wave);
    const hp = who(s, 'hippasus', 1.6, [[0, -4.4, 1.2, 0, 'think'], [0.2, -4.4, 1.2, 0, 'hold'], [0.6, -4.4, 1.2, 0, 'scratch'], [0.8, -3.2, 1.2, 60, 'idle'], [0.86, -1.6, 1.0, 90, 'idle', { y: 0.6 }], [0.94, 4.2, 0.8, 120, 'cheer', { y: 2.6, fall: 0.6 }], [0.99, 6.0, 0.8, 160, 'cheer', { y: -2.6, fall: 1 }], [1.0, 6.0, 0.8, 160, 'idle', { y: -2.6, vis: false }]]);
    const d1 = who(s, 'pythagoras', 1.5, [[0, -12.5, 1.6, 90, 'walk', { vis: false }], [0.7, -11.0, 1.6, 90, 'walk'], [0.79, -5.4, 1.4, 90, 'push'], [0.86, -3.6, 1.2, 90, 'push'], [0.9, -3.6, 1.2, 80, 'idle']], { hat: null, sash: 0xb8452f, beard: 'short', hair: 0x4a4038, brow: 'angry' });
    who(s, 'pythagoras', 1.5, [[0, -13.5, 0.2, 90, 'walk', { vis: false }], [0.7, -12.0, 0.2, 90, 'walk'], [0.79, -6.6, 0.2, 80, 'push'], [0.86, -5.0, 0.2, 80, 'push'], [0.9, -5.0, 0.2, 80, 'idle']], { hat: null, sash: 0x4f7fb0, hair: 0x2e2824, brow: 'angry' });
    tag(s, '希帕索斯', hp, 0.2, 0.56);
    s.label('不许外传！', d1, 0.79, 0.93, 'say', 0.9);
    s.dia(R(760, 300, 240, 240, { f: C.paper, r: 0, sw: 5 }) + T(760, 452, '1', { s: 50 }) + T(910, 300, '1', { s: 50 }), 0.24, 0.78);
    s.dia(LN(640, 420, 880, 180, { st: C.red, sw: 8, draw: 1 }) + T(718, 272, '√2', { s: 56, f: C.red, halo: C.paper }), 0.42, 0.78, { draw: 0.1, still: 1 });
    s.dia(T(1300, 236, '√2 ＝ 1.41421356…', { s: 52 }) + T(1202, 356, '√2  ≠', { s: 56, f: C.red }) + T(1374, 320, '整数', { s: 48 }) + LN(1310, 356, 1438, 356, { sw: 5 }) + T(1374, 394, '整数', { s: 48 }), 0.6, 0.78);
  },
});

// ───── 四　变，还是不变 ─────
// 14：赫拉克利特和那条河
scene(14, 14, {
  chap: '四　变，还是不变', cam: [[0, 0, 9.5, 31, 0, 3.4, 0], [1, 0, 9.5, 29, 0, 3.4, 0]],
  build(s) {
    s.prop(hill(11, 6, 0x9fc0b0), -16, -0.5, -18); s.prop(hill(9, 4.5, 0xb5cdbb), 15, -0.5, -17);
    for (const [x, z, k] of [[-10.5, -6, 1.4], [10, -6.5, 1.5], [12, -4.5, 1.1]]) s.prop(pine(k), x, -0.5, z);
    s.disc(9.4, 0, -3.2);
    s.prop(P.sea(3, 15), 0, -0.38, 4.2, 1, 0, (tau, t, o) => o.children.forEach(m => { m.position.x = ((t * 2.2 + m.userData.i * 0.5) % 1.5) - 0.75; m.position.y = Math.sin(t * 2 + m.userData.i) * 0.04; }));
    // 火盆：他的本原是火
    s.prop(build(b => b.cyl(0x6a5550, 0.5, 0.3, 0.5, 0, 1.1, 0, null, 10).cyl(0x6a5550, 0.08, 0.3, 0.9, 0, 0.45, 0, null, 6)), -5.4, 0, -1.6);
    s.prop(build(b => b.sph(0xf2a23a, 0.42, 0, 0, 0, 0.8, 1.5, 0.8).sph(0xd9643a, 0.3, 0.12, -0.1, 0.1, 0.8, 1.2, 0.8), null), -5.4, 1.75, -1.6, 1, 0, (tau, t, o) => { o.scale.set(1 + Math.sin(t * 11) * 0.12, 1 + Math.sin(t * 13 + 1) * 0.2, 1); });
    const he = who(s, 'heraclitus', 1.8, [[0, -1.6, -0.6, 10, 'idle'], [0.34, -1.6, -0.6, 10, 'point'], [0.74, -1.6, -0.6, 0, 'walk'], [0.84, -0.6, 3.2, 20, 'walk', { y: -0.25 }], [0.86, -0.6, 3.2, 20, 'think', { y: -0.25 }]]);
    stu(s, [[0, 6.4, -1.0, -40, 'idle'], [0.76, 6.4, -1.0, -30, 'think']]);
    s.dia(BX(500, 330, 330, 170, '变', { f: C.red, s: 120 }) + T(800, 330, '对', { s: 64, f: C.soft }) + BX(1100, 330, 330, 170, '不变', { f: C.ink, s: 104 }), 0.02, 0.32);
    tag(s, '赫拉克利特', he, 0.34, 0.6);
    s.label('万物皆流', [3.6, 8.2, -3], 0.5, 9, 'huge');
    s.label('他的本原：<b>火</b>', [-6.6, 4.2, -1.6], 0.6, 9, '');
    s.label('第二次踏进来，河水早换了', [3.4, 5.4, 0], 0.88, 9, '');
  },
});
// 15：逻各斯：变化背后的规则
scene(15, 15, {
  chap: '四　变，还是不变', cam: DCAM(),
  build(s) {
    lowland(s, 0); s.disc(3.6, -9.4, 0.6); s.disc(3.2, 9.4, 0.6);
    who(s, 'heraclitus', 1.45, [[0, -9.3, 1.0, 35, 'talk'], [0.76, -9.3, 1.0, 35, 'point']]);
    stu(s, [[0, 9.3, 1.0, -40, 'idle'], [0.78, 9.3, 1.0, -40, 'nod']], 1.3);
    const X0 = 380, X1 = 1300, Y = 350, A = 105, W = (X1 - X0) / 2.5, wy = x => Y - Math.sin((x - X0) / W * 6.283) * A;
    let d = ''; for (let x = X0; x <= X1; x += 8) d += (x === X0 ? 'M' : 'L') + x + ' ' + wy(x).toFixed(1);
    s.dia(T(280, Y - A, '昼 · 热 · 生', { s: 44, f: C.fire, a: 'end' }) + T(280, Y + A, '夜 · 冷 · 死', { s: 44, f: C.blue, a: 'end' }) + PA(d, { st: C.ink, sw: 7, draw: 1 }) + `<circle r="16" fill="${C.red}" stroke="${C.ink}" stroke-width="4"/>`, 0.04, 9, { draw: 0.3, still: 1, upd: (tau, t, g) => { const x = X0 + ((t * 150) % (X1 - X0)); g.lastChild.setAttribute('cx', x); g.lastChild.setAttribute('cy', wy(x)); } });
    s.dia(LN(X0, Y, X1 + 40, Y, { st: C.teal, sw: 5, dash: '16 12' }) + T(X1 + 60, Y, '规则', { s: 46, f: C.teal, a: 'start' }), 0.42, 9);
    s.dia(R(800, 590, 600, 124, { f: C.red }) + T(730, 592, '逻各斯', { s: 72, f: C.paper, halo: null }) + T(960, 598, 'logos', { s: 46, f: '#f6dcc8', halo: null, it: 1 }), 0.77, 9);
    s.dia(T(800, 706, '万物在变，变的规则不变', { s: 46, f: C.soft }), 0.88, 9);
  },
});
// 16：巴门尼德站到对面
scene(16, 16, {
  chap: '四　变，还是不变', cam: [[0, 0, 9.5, 31, 0, 3.6, 0], [1, 0, 9.5, 29.5, 0, 3.6, 0]],
  build(s) {
    backdrop(s, 1); s.disc(5.0, -5.6, 0.4); s.disc(5.0, 5.6, 0.4);
    const he = who(s, 'heraclitus', 1.8, [[0, -5.0, 0.8, 70, 'talk'], [0.28, -5.0, 0.8, 70, 'idle'], [0.56, -5.0, 0.8, 70, 'sigh']]);
    const pa = who(s, 'parmenides', 1.8, [[0, 5.0, 0.8, -70, 'idle'], [0.1, 5.0, 0.8, -70, 'wave'], [0.28, 5.0, 0.8, -70, 'talk'], [0.74, 5.0, 0.8, -40, 'hold']]);
    s.label('赫拉克利特 <small>约前 540—前 480</small><br><b>一切都在变</b>', he, 0.02, 9, '', 1.3);
    s.label('巴门尼德 <small>约前 515—前 450</small><br><b>变化不可能</b>', pa, 0.12, 9, '', 1.3);
    s.dia(T(800, 470, '对', { s: 84, f: C.soft }), 0.18, 9);
    s.label('最早的完整论证之一', [0, 8.3, 0], 0.62, 9, 'teal big');
  },
});
// 17–18：巴门尼德的论证，一棵判断树
scene(17, 18, {
  chap: '四　变，还是不变', cam: DCAM(),
  build(s) {
    lowland(s, 1); s.disc(3.6, -9.4, 0.6); s.disc(3.2, 9.4, 0.6);
    who(s, 'parmenides', 1.45, [[0, -9.3, 1.0, 35, 'point'], [0.5, -9.3, 1.0, 35, 'talk'], [1.0, -9.3, 1.0, 35, 'hold'], [1.46, -9.3, 1.0, 35, 'talk']]);
    stu(s, [[0, 9.3, 1.0, -40, 'think'], [0.7, 9.3, 1.0, -40, 'scratch'], [1.1, 9.3, 1.0, -40, 'idle'], [1.5, 9.3, 1.0, -40, 'scratch']], 1.3);
    const xl = 470, xr = 1130;
    s.dia(BX(800, 172, 600, 92, '存在的东西，变了？', { f: C.ink, s: 50 }), 0.03, 9);
    s.dia(AR(660, 222, 520, 262) + BX(xl, 312, 420, 92, '变成“存在”', { s: 48 }), 0.2, 9);
    s.dia(AR(xl, 360, xl, 390) + BX(xl, 440, 420, 92, '＝ 没变', { st: C.teal, s: 50, sw: 6 }), 0.4, 9);
    s.dia(AR(940, 222, 1080, 262) + BX(xr, 312, 440, 92, '变成“不存在”', { s: 48 }), 0.58, 9);
    s.dia(AR(xr, 360, xr, 390) + BX(xr, 440, 440, 92, '“不存在”不存在', { st: C.red, s: 46, sw: 6 }) + cross(xr + 262, 440, 1.2), 0.77, 9);
    s.dia(AR(xl + 60, 488, 690, 526, { c: 'red' }) + AR(xr - 60, 488, 910, 526, { c: 'red' }) + BX(800, 578, 640, 100, '存在：唯一、不变', { f: C.red, s: 56 }), 1.04, 9);
    s.dia(BX(800, 700, 740, 88, '运动、生成、毁灭 ＝ 感官的错觉', { dash: '14 10', st: C.grey, s: 46 }), 1.46, 9);
  },
});
// 19：芝诺：阿基里斯追乌龟
scene(19, 19, {
  chap: '四　变，还是不变', cam: [[0, 0, 7.4, 31, 0, 4.5, 0], [9, 0, 7.4, 29.5, 0, 4.5, 0]],
  build(s) {
    lowland(s, 0);
    const zn = who(s, 'zeno', 1.35, [[0, -9.0, 2.0, 40, 'talk'], [0.24, -9.0, 2.0, 60, 'point'], [0.5, -9.0, 2.0, 60, 'idle']]); tag(s, '芝诺', zn, 0.02, 0.22);
    s.prop(build(b => { b.box(0xfbf6ea, 23, 0.1, 2.6, 0, 0, 0); for (let i = 0; i < 12; i++) b.box(0xe0d6bc, 0.08, 0.02, 2.6, -11 + i * 2, 0.06, 0); }), 0, -0.05, -0.6);
    const k = 3.2, ax = tau => 8.6 - 15.0 * Math.exp(-k * Math.max(0, tau - 0.24)), tx = tau => 8.6 - 4.2 * Math.exp(-k * Math.max(0, tau - 0.24));
    const run = s.actor('officer', 1.2, [[0, -6.4, -0.2, 90, 'idle']], { wp: null, robe: 0xc9523c, tass: 0xc8402e });
    s.props.push({ obj: run.o.fig, upd: (tau, t, o) => { o.position.x = ax(tau); } }); run.keys = [[0, -6.4, -0.2, 90, 'idle'], [0.24, -6.4, -0.2, 90, 'run']];
    const tor = s.prop(build(b => b.hemi(0x6f9a62, 0.55, 0, 0.18, 0, 0.75).cyl(0x4a7a48, 0.56, 0.58, 0.1, 0, 0.18, 0, null, 12).sph(0x9ab878, 0.2, 0.62, 0.3, 0).sph(INK, 0.035, 0.74, 0.36, 0.12).sph(INK, 0.035, 0.74, 0.36, -0.12).sph(0x9ab878, 0.13, 0.35, 0.08, 0.4).sph(0x9ab878, 0.13, -0.35, 0.08, 0.4).sph(0x9ab878, 0.13, 0.35, 0.08, -0.4).sph(0x9ab878, 0.13, -0.35, 0.08, -0.4)), 4.4, 0, -1.0, 1.2, 0, (tau, t, o) => { o.position.x = tx(tau); o.position.y = Math.abs(Math.sin(t * 6)) * 0.05; });
    s.label('阿基里斯', run, 0.24, 0.52, '', 0.5); s.label('乌龟', () => [tor.position.x, 1.9, -1.0], 0.26, 0.52, '');
    const cx = [330, 630, 930, 1215], ys = [292, 366, 440, 514], rows = [['1', '100 米', '110 米', '10 米'], ['2', '110 米', '111 米', '1 米'], ['3', '111 米', '111.1 米', '0.1 米'], ['…', '…', '…', '永远不是 0？']], t0 = [0.54, 0.66, 0.78, 0.9];
    s.dia(T(800, 140, '设定：乌龟先跑 100 米，阿基里斯快 10 倍', { s: 42, f: C.soft }), 0.25, 9);
    s.dia(R(800, 214, 1180, 76, { f: C.ink }) + ['回合', '阿基里斯跑到', '乌龟已到', '还差'].map((n, i) => T(cx[i], 216, n, { s: 44, f: C.paper, halo: null })).join(''), 0.32, 9);
    rows.forEach((r, j) => s.dia(r.map((v, i) => T(cx[i], ys[j], v, { s: i === 3 ? 52 : 46, f: i === 3 ? C.red : C.ink })).join('') + (j < 3 ? LN(220, ys[j] + 37, 1380, ys[j] + 37, { st: '#cfc6ae', sw: 3 }) : ''), t0[j], 9));
  },
});
// 20：结论藏在前提里
scene(20, 20, {
  chap: '四　变，还是不变', cam: DCAM(),
  build(s) {
    lowland(s, 1); s.disc(3.8, -9.2, 0.6); s.disc(3.2, 9.4, 0.6);
    who(s, 'parmenides', 1.4, [[0, -9.9, 1.2, 35, 'hold']]); who(s, 'zeno', 1.4, [[0, -8.2, 0.5, 30, 'talk'], [0.4, -8.2, 0.5, 30, 'idle']]);
    stu(s, [[0, 9.3, 1.0, -40, 'think'], [0.2, 9.3, 1.0, -40, 'scratch'], [0.86, 9.3, 1.0, -40, 'cheer']], 1.3);
    s.dia(R(330, 320, 330, 220, { sw: 5 }) + T(330, 268, '前提', { s: 68, halo: null }), 0.02, 9);
    s.dia([560, 690, 820, 950].map((x, i) => `<ellipse cx="${x + 30}" cy="320" rx="86" ry="42" fill="none" stroke="${i % 2 ? C.teal : C.ink}" stroke-width="13"/>`).join('') + T(775, 232, '推理', { s: 46, f: C.soft }), 0.06, 9);
    s.dia(R(1280, 320, 330, 220, { f: C.ink }) + T(1280, 322, '结论', { s: 76, f: C.paper, halo: null }), 0.14, 9);
    s.dia(BX(1280, 150, 220, 72, '荒唐？！', { f: C.red, s: 44 }), 0.24, 9);
    s.dia(T(560, 478, '逻辑的<tspan fill="' + C.teal + '">力量</tspan>', { s: 54 }), 0.46, 9); s.dia(T(1050, 478, '逻辑的<tspan fill="' + C.red + '">危险</tspan>', { s: 54 }), 0.64, 9);
    s.dia(BX(330, 372, 190, 76, '结论', { st: C.red, tc: C.red, dash: '12 8', s: 46 }) + PA('M330 414 C 330 700, 1280 720, 1280 440', { st: C.red, sw: 5, dash: '14 12', ar: 'red' }) + T(800, 706, '结论，早就藏在前提里', { s: 54 }), 0.84, 9);
  },
});

// ───── 五　多元论：零件与组合 ─────
// 21：零件不变，组合在变
const BLK = [0x9a7a52, 0x6fa6c0, 0xcfe0d6, 0xd9643a];
const CFG = [
  [[-1.65, 0], [-0.55, 0], [0.55, 0], [1.65, 0], [-1.65, 1], [-0.55, 1], [0.55, 1], [1.65, 1]],
  [[-1.65, 0], [-0.55, 0], [0.55, 0], [1.65, 0], [-1.1, 1], [0, 1], [1.1, 1], [0, 2]],
  [[-1.65, 0], [-1.65, 1], [-1.65, 2], [1.65, 0], [1.65, 1], [1.65, 2], [-0.55, 2], [0.55, 2]],
];
scene(21, 21, {
  chap: '五　多元论：零件与组合', cam: [[0, 0, 9.5, 30, 0, 3.4, 0], [1, 0, 9.5, 28.5, 0, 3.4, 0]],
  build(s) {
    backdrop(s, 2); s.disc(8.2);
    for (let i = 0; i < 8; i++) s.prop(build(b => b.box(BLK[i % 4], 1.04, 1.04, 1.04, 0, 0.52, 0)), 0, 0, 0, 1, 0, (tau, t, o) => {
      const u1 = sst(0.8 + i * 0.006, 0.87 + i * 0.006, tau), u2 = sst(0.9 + i * 0.006, 0.97 + i * 0.006, tau), a = CFG[0][i], b = CFG[1][i], c = CFG[2][i];
      const x = lerp(lerp(a[0], b[0], u1), c[0], u2), y = lerp(lerp(a[1], b[1], u1), c[1], u2), hop = Math.sin(u1 * Math.PI) + Math.sin(u2 * Math.PI);
      o.position.set(x * 1.0 + 0.6, y * 1.1 + hop * 1.4, 0.6 + hop * 0.6);
    });
    stu(s, [[0, -5.6, 2.2, 60, 'think'], [0.6, -5.6, 2.2, 60, 'point'], [0.84, -5.6, 2.2, 60, 'cheer']], 1.6);
    s.label('不硬拆，走<b>折中</b>', [0.6, 8.2, 0], 0.3, 0.57, 'big');
    s.label('零件：<b>不变</b>', [-2.6, 6.9, 0], 0.6, 9, 'teal big');
    s.label('组合：<b>会变</b>', [4.6, 6.9, 0], 0.82, 9, 'red big');
  },
});
// 22：恩培多克勒：四根，加上爱和恨
scene(22, 22, {
  chap: '五　多元论：零件与组合', cam: DCAM(),
  build(s) {
    lowland(s, 0); s.disc(3.6, -9.4, 0.6); s.disc(3.2, 9.4, 0.6);
    const em = who(s, 'empedocles', 1.5, [[0, -9.3, 1.0, 35, 'talk'], [0.35, -9.3, 1.0, 35, 'point'], [0.83, -9.3, 1.0, 35, 'idle']]);
    stu(s, [[0, 9.3, 1.0, -40, 'idle'], [0.86, 9.3, 1.0, -40, 'cheer']], 1.3);
    tag(s, '恩培多克勒', em, 0.02, 0.2);
    const xs = [440, 680, 920, 1160];
    s.dia(T(800, 150, '四种“根”', { s: 52, f: C.soft }), 0.22, 9);
    ['土', '水', '气', '火'].forEach((n, i) => s.dia(CT(xs[i], 280, 88, n, { f: [C.earth, C.water, C.air, C.fire][i], tc: i === 2 ? C.ink : C.paper, s: 88 }), 0.36 + i * 0.05, 9));
    s.dia(T(560, 470, '爱', { s: 84, f: C.red }) + AR(380, 470, 492, 470, { c: 'red' }) + AR(740, 470, 628, 470, { c: 'red' }) + T(560, 552, '聚拢', { s: 46, f: C.soft }), 0.56, 9);
    s.dia(T(1040, 470, '恨', { s: 84 }) + AR(972, 470, 860, 470) + AR(1108, 470, 1220, 470) + T(1040, 552, '拆散', { s: 46, f: C.soft }), 0.69, 9);
    s.dia(BX(800, 664, 620, 100, '＝ 后来的“四元素”', { f: C.red, s: 54 }), 0.85, 9);
  },
});
// 23：埃特纳火山和那只铜鞋
scene(23, 23, {
  chap: '五　多元论：零件与组合', bg: 'dusk', cam: [[0, 0, 9, 39, 0, 4.6, 0], [1, 0, 9, 37, 0, 4.6, 0]],
  build(s) {
    s.prop(hill(10, 4.5, 0x9fb0a8), -20, -0.5, -18); s.prop(hill(9, 4, 0xa9b8ae), 21, -0.5, -16);
    s.disc(13.5, 0, 0);
    const VX = 3.5, VZ = -2;
    s.prop(build(b => b.cyl([0x6f6258, 0x9a8a7a], 2.1, 7, 7.5, 0, 3.75, 0, null, 28).cyl(0xd9643a, 1.9, 1.9, 0.1, 0, 7.5, 0, null, 20).cyl(0xf2a23a, 1.2, 1.2, 0.1, 0, 7.54, 0, null, 16), OUT_MID), VX, 0, VZ);
    for (let i = 0; i < 3; i++) s.prop(P.cloud(0xb9b2a8), 0, 0, 0, 0.5, 0, (tau, t, o) => { const u = ((t * 0.16 + i / 3) % 1); o.position.set(VX + Math.sin(u * 5 + i) * 0.5, 8.2 + u * 3.2, VZ); o.scale.setScalar(0.3 + u * 0.5); });
    const sx = y => VX - (7 - 4.9 * y / 7.5);
    const em = who(s, 'empedocles', 1.5, [[0, -8.4, 1.2, 60, 'talk'], [0.34, -8.4, 1.2, 90, 'walk'], [0.4, sx(0) - 0.3, VZ + 1.2, 90, 'walk'], [0.52, sx(7.5) - 0.2, VZ + 0.6, 90, 'walk', { y: 7.5 }], [0.55, VX - 0.9, VZ + 0.4, 90, 'cheer', { y: 9.2 }], [0.6, VX, VZ, 90, 'cheer', { y: 5.4, s: 0.5 }], [0.61, VX, VZ, 0, 'idle', { vis: false }]]);
    stu(s, [[0, -5.2, 3.4, -50, 'idle'], [0.36, -5.2, 3.4, 50, 'lookup'], [0.92, -5.2, 3.4, -40, 'scratch']], 1.5);
    // 喷出来的岩浆点子和那只鞋
    for (let i = 0; i < 7; i++) s.prop(build(b => b.sph(i % 2 ? 0xf2a23a : 0xd9643a, 0.22, 0, 0, 0), null), 0, 0, 0, 1, 0, (tau, t, o) => { const u = clamp((tau - 0.64 - i * 0.012) / 0.2, 0, 1); o.visible = u > 0 && u < 1; o.position.set(VX + (i - 3) * 1.1 * u, 7.6 + Math.sin(u * Math.PI) * (3 + (i % 3)), VZ + (i % 2 ? 1 : -1) * u * 1.5); });
    const shoe = s.prop(build(b => b.box(0xc08a3c, 0.9, 0.14, 0.4, 0, 0, 0).box(0xc08a3c, 0.1, 0.4, 0.4, -0.3, 0.2, 0).box(0x8a5a2a, 0.5, 0.08, 0.44, 0.1, 0.3, 0, [0, 0, -0.5])), 0, 0, 0, 1.1, 0, (tau, t, o) => { const u = sst(0.66, 0.9, tau); o.visible = tau > 0.66; o.position.set(lerp(VX, -8.0, u), lerp(7.8, 0.25, u) + Math.sin(u * Math.PI) * 4.2, lerp(VZ, 3.6, u)); o.rotation.z = (1 - u) * 14; });
    s.label('我已经成神了！', em, 0.04, 0.34, 'say', 0.9);
    s.label('埃特纳火山', [VX + 5.6, 7.2, VZ], 0.4, 9, 'ink');
    s.label('一只铜鞋', () => [shoe.position.x, shoe.position.y + 1.4, shoe.position.z], 0.74, 9, 'red');
  },
});
// 24：四种根的后来：元素、以太、炼金术、元素周期表
const EL4 = [['土', C.earth], ['水', C.water], ['气', C.air], ['火', C.fire]];
const dots = (cx, y, r, gap, names, o = {}) => names.map(([n, c], i) => CT(cx + (i - (names.length - 1) / 2) * gap, y, r, n, { f: c, tc: n === '气' ? C.ink : C.paper, s: o.s || r * 1.15, ...(n === '以太' ? { dash: 1 } : {}) })).join('');
scene(24, 24, {
  chap: '五　多元论：零件与组合', cam: DCAM(),
  build(s) {
    lowland(s, 1); s.disc(3.6, -9.4, 0.6); s.disc(3.2, 9.4, 0.6);
    who(s, 'aristotle', 1.45, [[0, -9.3, 1.0, 35, 'idle'], [0.29, -9.3, 1.0, 35, 'talk'], [0.63, -9.3, 1.0, 35, 'idle']]);
    stu(s, [[0, 9.3, 1.0, -40, 'idle'], [0.65, 9.3, 1.0, -40, 'nod'], [0.88, 9.3, 1.0, -40, 'lookup']], 1.3);
    const X = [250, 617, 983, 1350], Y = 250, W = 300, H = 104;
    s.dia(T(1100, 130, '四种“根”的后来', { s: 50, f: C.soft }), 0.04, 9);
    const box = (i, a, b, f) => BX(X[i], Y, W, H, a, { f, s: 46 }) + T(X[i], Y + 92, b, { s: 38, f: C.soft });
    const arr = i => AR(X[i] + W / 2 + 8, Y, X[i + 1] - W / 2 - 14, Y, { c: 'ink' });
    s.dia(box(0, '恩培多克勒', '前 5 世纪', C.fire) + T(X[0], 430, '4', { s: 120, f: C.red }) + T(X[0], 520, '种“根”', { s: 44 }) + dots(X[0], 600, 30, 70, EL4), 0.02, 9);
    s.dia(arr(0) + box(1, '亚里士多德', '前 4 世纪', C.blue) + T(X[1], 430, '4＋1', { s: 120, f: C.red }) + T(X[1], 520, '“元素”', { s: 44 }), 0.29, 9);
    s.dia(CT(X[1], 606, 50, '以太', { f: C.gold, tc: C.ink, s: 42 }) + T(X[1], 688, '<tspan font-style="italic">aether</tspan>：天上的第五种', { s: 36, f: C.soft }), 0.48, 9);
    s.dia(arr(1) + box(2, '炼金术', '中世纪', C.soft) + T(X[2], 430, '约 2000 年', { s: 60, f: C.red }) + T(X[2], 520, '一直是默认的世界观', { s: 36 }), 0.68, 9);
    let pt = ''; const pr = [[0, 17], [0, 1, 12, 13, 14, 15, 16, 17], [0, 1, 12, 13, 14, 15, 16, 17]]; for (let r = 0; r < 7; r++) for (let c = 0; c < 18; c++) if (r > 2 || pr[r].includes(c)) pt += `<rect x="${X[3] - 136 + c * 14}" y="${556 + r * 13}" width="11.5" height="10.5" rx="2" fill="${[C.teal, C.gold, C.blue, C.red][(c < 2 ? 0 : c < 12 ? 1 : c < 17 ? 2 : 3)]}"/>`;
    s.dia(arr(2) + box(3, '元素周期表', '1869 年', C.teal) + T(X[3], 430, '118', { s: 120, f: C.teal }) + T(X[3], 520, '种元素', { s: 44 }) + pt, 0.86, 9);
  },
});
// 25：科学上输了，文化里赢了：游戏里的四元素
scene(25, 25, {
  chap: '五　多元论：零件与组合', cam: DCAM(),
  build(s) {
    lowland(s, 0); s.disc(3.2, 9.4, 0.6);
    stu(s, [[0, 9.3, 1.0, -40, 'think'], [0.22, 9.3, 1.0, -40, 'cheer'], [0.5, 9.3, 1.0, -40, 'lookup'], [0.9, 9.3, 1.0, -40, 'cheer']], 1.3);
    s.dia(BX(980, 170, 330, 84, '科学：原子赢', { f: C.grey, s: 44 }), 0.0, 9);
    s.dia(BX(1340, 170, 350, 84, '文化：四元素赢', { f: C.red, s: 44 }), 0.11, 9);
    const card = (x, w, name) => R(x, 420, w, 330, { f: C.paper, sw: 5, r: 20 }) + T(x, 300, name, { s: 48, halo: null });
    s.dia(card(370, 560, '《魔兽世界》') + T(370, 368, '萨满沟通四大元素', { s: 40, f: C.soft, halo: null }) + dots(370, 448, 40, 100, [EL4[0], EL4[3], EL4[1], EL4[2]], { s: 46 }), 0.22, 9);
    s.dia(T(370, 538, '火元素领主：<tspan fill="' + C.red + '">拉格纳罗斯</tspan>', { s: 40, halo: null }), 0.52, 9);
    s.dia(card(890, 400, '《炉石传说》') + T(890, 380, '元素牌', { s: 46, f: C.red, halo: null }) + dots(890, 480, 36, 86, EL4, { s: 42 }), 0.69, 9);
    s.dia(card(1310, 400, '《降世神通》') + T(1310, 380, '四个国度', { s: 46, f: C.red, halo: null }) + dots(1310, 480, 36, 86, [EL4[1], EL4[0], EL4[3], EL4[2]], { s: 42 }), 0.8, 9);
    s.dia(BX(800, 668, 600, 88, '都是四种“根”的后代', { f: C.red, s: 48 }), 0.92, 9);
  },
});
// 26：四元素和五行：材料清单，还是运行状态
scene(26, 26, {
  chap: '五　多元论：零件与组合', cam: DCAM(),
  build(s) {
    lowland(s, 1); s.disc(3.2, 9.4, 0.6);
    stu(s, [[0, 9.3, 1.0, -40, 'idle'], [0.1, 9.3, 1.0, -40, 'lookup'], [0.36, 9.3, 1.0, -40, 'scratch'], [0.66, 9.3, 1.0, -40, 'lookup'], [0.9, 9.3, 1.0, -40, 'nod']], 1.3);
    s.dia(T(310, 170, '四元素', { s: 54 }) + EL4.map(([n, c], i) => BX(430, 270 + i * 92, 340, 76, n, { f: c, tc: n === '气' ? C.ink : C.paper, s: 50 })).join(''), 0.0, 9);
    const cx = 1150, cy = 425, RR = 168, r = 50, W5 = [['木', '#5f9a58'], ['火', C.fire], ['土', C.earth], ['金', C.gold], ['水', C.water]];
    const pos = i => [cx + RR * Math.sin(i * 1.2566), cy - RR * Math.cos(i * 1.2566)];
    const seg = (a, b, pad, c, bend) => { const [x1, y1] = pos(a), [x2, y2] = pos(b), d = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / d, uy = (y2 - y1) / d; const ax = x1 + ux * pad, ay = y1 + uy * pad, bx = x2 - ux * (pad + 10), by = y2 - uy * (pad + 10), mx = (ax + bx) / 2 + uy * bend, my = (ay + by) / 2 - ux * bend; return PA(`M${ax.toFixed(1)} ${ay.toFixed(1)} Q${mx.toFixed(1)} ${my.toFixed(1)} ${bx.toFixed(1)} ${by.toFixed(1)}`, { st: C[c], sw: 6, ar: c, draw: 1 }); };
    s.dia(T(1020, 170, '五行', { s: 54 }) + W5.map(([n, c], i) => CT(...pos(i), r, n, { f: c, tc: n === '金' ? C.ink : C.paper, s: 54 })).join(''), 0.07, 9);
    s.dia(T(800, 425, '≠', { s: 120, f: C.red }), 0.2, 9);
    s.dia(T(560, 170, '＝ 材料清单', { s: 54, f: C.red }), 0.5, 9);
    s.dia(T(1240, 170, '＝ 运行状态', { s: 54, f: C.teal }), 0.66, 9);
    s.dia([0, 1, 2, 3, 4].map(i => seg(i, (i + 1) % 5, r + 6, 'teal', 34)).join('') + AR(1420, 330, 1480, 330, { c: 'teal', draw: false }) + T(1500, 380, '相生', { s: 44, f: C.teal, a: 'end' }), 0.82, 9, { draw: 0.12 });
    s.dia([0, 1, 2, 3, 4].map(i => seg(i, (i + 2) % 5, r + 6, 'red', 0)).join('') + AR(1420, 470, 1480, 470, { c: 'red', draw: false }) + T(1500, 520, '相克', { s: 44, f: C.red, a: 'end' }), 0.885, 9, { draw: 0.12 });
  },
});
// 27：阿那克萨戈拉：种子和宇宙心智
scene(27, 27, {
  chap: '五　多元论：零件与组合', cam: DCAM(),
  build(s) {
    lowland(s, 1); s.disc(3.6, -9.4, 0.6); s.disc(3.2, 9.4, 0.6);
    const ax = who(s, 'anaxagoras', 1.45, [[0, -9.3, 1.0, 35, 'talk'], [0.66, -9.3, 1.0, 35, 'point']]);
    stu(s, [[0, 9.3, 1.0, -40, 'idle'], [0.7, 9.3, 1.0, -40, 'lookup']], 1.3);
    s.label('阿那克萨戈拉', [-7.3, 3.4, 1.0], 0.02, 0.26);
    const N = 90, cols = [C.red, C.teal, C.gold, C.blue, C.earth]; let sd = 11; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    const S = Array.from({ length: N }, (_, i) => ({ x: 430 + rnd() * 740, y: 180 + rnd() * 370, p: rnd() * 6.28, c: i % 5, gx: 440 + (Math.floor(i / 5)) * 42.4, gy: 230 + (i % 5) * 68 }));
    s.dia(S.map(o => `<circle r="13" fill="${cols[o.c]}" stroke="${C.ink}" stroke-width="2.5"/>`).join(''), 0.24, 9, { still: 1, upd: (tau, t, g) => { const u = sst(0.68, 0.92, tau); S.forEach((o, i) => { const e = g.children[i], w = 1 - u; e.setAttribute('cx', lerp(o.x + Math.sin(t * 1.7 + o.p) * 16 * w, o.gx, u)); e.setAttribute('cy', lerp(o.y + Math.cos(t * 1.3 + o.p * 2) * 16 * w, o.gy, u)); }); } });
    s.dia(T(800, 650, '数不清的“种子”，混在一起', { s: 52 }), 0.28, 0.67);
    s.dia(T(800, 640, '<tspan fill="' + C.red + '">宇宙心智</tspan> <tspan font-style="italic" font-size="42">nous</tspan>：把种子排出秩序', { s: 52 }), 0.71, 9);
  },
});
// 28：德谟克利特：原子和虚空
scene(28, 28, {
  chap: '五　多元论：零件与组合', cam: DCAM(),
  build(s) {
    lowland(s, 0); s.disc(3.6, -9.4, 0.6); s.disc(3.2, 9.4, 0.6);
    const de = who(s, 'democritus', 1.45, [[0, -9.3, 1.0, 35, 'laugh'], [0.28, -9.3, 1.0, 35, 'point'], [0.68, -9.3, 1.0, 35, 'laugh']]);
    stu(s, [[0, 9.3, 1.0, -40, 'idle'], [0.7, 9.3, 1.0, -40, 'cheer']], 1.3);
    tag(s, '德谟克利特', de, 0.02, 0.26);
    const bx0 = 300, bx1 = 840, by0 = 200, by1 = 600, tri = (v, a, b) => { const L = b - a, m = ((v % (2 * L)) + 2 * L) % (2 * L); return a + (m < L ? m : 2 * L - m); };
    const AT = Array.from({ length: 10 }, (_, i) => ({ r: 20 + (i % 3) * 7, vx: 90 + i * 23, vy: 70 + ((i * 37) % 60), ox: i * 97, oy: i * 53, c: [C.red, C.teal, C.gold, C.blue][i % 4] }));
    s.dia(R((bx0 + bx1) / 2, (by0 + by1) / 2, bx1 - bx0, by1 - by0, { dash: '16 12', sw: 5, r: 24 }) + AT.map(a => `<circle r="${a.r}" fill="${a.c}" stroke="${C.ink}" stroke-width="3"/>`).join('') + BX(bx1 - 90, by1, 140, 60, '虚空', { s: 40, sw: 3 }), 0.1, 9, { still: 1, upd: (tau, t, g) => AT.forEach((a, i) => { const e = g.children[i + 1]; e.setAttribute('cx', tri(a.ox + t * a.vx, bx0 + a.r + 4, bx1 - a.r - 4)); e.setAttribute('cy', tri(a.oy + t * a.vy, by0 + a.r + 4, by1 - a.r - 4)); }) });
    s.dia(T(570, 150, '原子 <tspan font-style="italic" font-size="40">atomos</tspan> ＝ 不可切', { s: 48 }), 0.28, 9);
    s.dia(T(570, 660, '零件不变，碰撞出万物', { s: 46, f: C.soft }), 0.5, 9);
    s.dia(T(1170, 180, '约前 400 年', { s: 42, f: C.soft }) + BX(1170, 262, 360, 96, '原子论', { f: C.teal, s: 54 }), 0.68, 9);
    s.dia(LN(1170, 316, 1170, 478, { sw: 6, ar: 'ink', draw: 1 }) + T(1206, 396, '约 <tspan fill="' + C.red + '" font-size="60">2200</tspan> 年', { s: 44, a: 'start' }), 0.74, 9, { draw: 0.1 });
    s.dia(BX(1170, 536, 400, 96, '近代原子论', { f: C.red, s: 54 }) + T(1170, 622, '1803 年　道尔顿', { s: 42, f: C.soft }), 0.86, 9);
  },
});

// ───── 六　一场接力 ─────
// 26–27：十个人的生卒年排成一张图
const LIFE = [['泰勒斯', 624, 546, 0], ['阿那克西曼德', 610, 546, 0], ['阿那克西美尼', 586, 526, 0], ['毕达哥拉斯', 570, 495, 1], ['赫拉克利特', 540, 480, 2], ['巴门尼德', 515, 450, 2], ['芝诺', 490, 430, 2], ['恩培多克勒', 494, 434, 3], ['阿那克萨戈拉', 500, 428, 3], ['德谟克利特', 460, 370, 3]];
scene(29, 30, {
  chap: '六　一场接力', cam: DCAM(),
  build(s) {
    lowland(s, 1);
    const gc = [C.teal, C.gold, C.red, C.blue], t0 = [0.22, 0.46, 0.52, 0.76, 1.02, 1.12, 1.22, 1.5, 1.57, 1.64], ry = i => 150 + i * 50;
    s.dia(axis(648), 0.03, 9, { draw: 0.1 });
    LIFE.forEach(([n, a, b, g], i) => s.dia(bar(ry(i), a, b, n, gc[g], { h: 34, s: 36, left: i === 9 }), t0[i], 9));
    const brk = (x, i0, i1, str, c, left) => PA(`M${x + (left ? 12 : -12)} ${ry(i0) - 18} L${x} ${ry(i0) - 18} L${x} ${ry(i1) + 18} L${x + (left ? 12 : -12)} ${ry(i1) + 18}`, { st: c, sw: 5 }) + T(x + (left ? -18 : 18), (ry(i0) + ry(i1)) / 2, str, { s: 42, f: c, a: left ? 'end' : 'start' });
    s.dia(brk(985, 0, 2, '找“本原”', C.teal), 0.6, 9);
    s.dia(brk(1080, 3, 3, '把“东西”换成“结构”', '#a87c1c'), 0.88, 9);
    s.dia(brk(1232, 4, 6, '变，还是不变', C.red), 1.3, 9);
    s.dia(brk(770, 7, 9, '不变的零件 ＋ 可变的组合', C.blue, 1), 1.72, 9);
  },
});
// 31：下一讲：苏格拉底
scene(31, 31, {
  chap: '六　一场接力', cam: [[0, 0, 9.5, 31, 0, 4.0, 0], [1, 0, 9.5, 29.5, 0, 4.0, 0]],
  build(s) {
    backdrop(s, 0); s.disc(8.2); s.prop(temple(), 0, 0, -4.6);
    const so = who(s, 'socrates', 1.8, [[0, 0.6, 0.6, -20, 'idle'], [0.32, 0.6, 0.6, -20, 'talk'], [0.7, 0.6, 0.6, -30, 'point']]);
    stu(s, [[0, -3.6, 1.8, 60, 'idle'], [0.7, -3.6, 1.8, 60, 'think']], 1.6);
    who(s, 'zeno', 1.5, [[0, 4.2, 1.6, -60, 'idle'], [0.7, 4.2, 1.6, -60, 'scratch']]);
    tag(s, '苏格拉底', so, 0.06, 0.6);
    s.dia(BX(470, 196, 520, 100, '世界由什么构成？', { s: 48 }), 0.34, 9);
    s.dia(AR(744, 196, 846, 196, { c: 'red' }) + BX(1130, 196, 520, 100, '人应该怎么活？', { f: C.red, s: 50 }), 0.7, 9);
  },
});

boot();
