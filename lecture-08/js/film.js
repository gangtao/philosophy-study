// 《思想的力量》第 8 讲：笛卡尔。解说稿、场景、图表都在这一个文件里。
import * as THREE from 'three';
import { setScript, scene, card, boot, E } from './engine.js';
import { hill, pine, temple, column, build, lerp, clamp, sst, INK, WOOD, GOLD, WHITE, OUT_MID, B, mk } from './kit.js';
import { makeHorse, poseHorse } from './chibi.js';
import { T, R, BX, LN, AR, PA, CI, C, G } from './diag.js';

// 解说稿：一句一个镜头。gap 是这一句后面多留的空档（秒）：一个故事讲完停 1.3，一章讲完停 1.9。
const SCRIPT = [
  /* 0 */ { text: '一个当过兵、剑术一流的法国人，坐在火炉边，决定来一场决斗。对手不是别人，是他自己相信的一切。' },
  /* 1 */ { text: '他叫勒内·笛卡尔，人称现代哲学之父。他的计划是：把知识的大厦全部拆掉，只留一块绝对可靠的地基，再从零盖起。', gap: 4.5 },
  /* 2 */ { text: '为什么这么狠？他发现，从小学到的许多“真理”，后来都被证明是错的。地基歪了，修修补补没有用。' },
  /* 3 */ { text: '他也是个数学家。我们画图用的坐标系，就是他发明的：一个点变成一对数字，一条曲线变成一个方程。几何和代数从此打通。' },
  /* 4 */ { text: '在他眼里，只有数学每一步都清楚明白。他的野心，就是把数学的确定性搬到全部知识上：先找公理，再一步步往下推。', gap: 1.9 },
  /* 5 */ { text: '怎么找公理？办法很干脆：凡是能怀疑的，一律先看作假的。工程师管这叫零信任：不默认相信任何输入。' },
  /* 6 */ { text: '第一刀砍向感官。水里的筷子看起来是弯的，远处的塔看起来是圆的。骗过我一次的东西，就不能全信。' },
  /* 7 */ { text: '这让我想起测不准原理：要观察，就没法不干扰被观察的东西。笛卡尔相信，真相好好地待在观察之外。量子力学问的是：这样的真相，到底有没有？', gap: 1.3 },
  /* 8 */ { text: '第二刀砍向眼前的一切。你怎么知道现在不是在做梦？梦里你也坐在炉边，感觉一样真。那么身体和世界，都可疑。' },
  /* 9 */ { text: '第三刀最狠，连二加三等于五也不放过。假如有个全能的恶魔，专门在你最有把握的地方骗你呢？这就是一六四一年版的模拟世界。', gap: 1.9 },
  /* 10 */ { text: '拆到这里，几乎什么都不剩了。可有一样东西拆不掉：我在怀疑，这件事本身没法怀疑。恶魔要骗我，也得先有一个我让他骗。' },
  /* 11 */ { text: '我思，故我在。它最早的版本是法文，而那时候的学术书都用拉丁文。他偏不，为的是把哲学从学院里放出来。', gap: 1.3 },
  /* 12 */ { text: '它不是一步推理：思考这个动作一发生，思考者就已经在场了。安全工程里也有这么一小块：小到可以彻底审查的可信内核。' },
  /* 13 */ { text: '可这块地基很薄。它只保证此刻有思考在发生，不保证我有身体，不保证世界存在，连昨天的记忆也不保证。', gap: 1.3 },
  /* 14 */ { text: '我想再往下问一层：假如我们活在模拟里，连思维都是被模拟的，那我在思考，可我未必真实存在。这两句话矛盾吗？' },
  /* 15 */ { text: '这并不矛盾。存在有两层：体验这一层，模拟里的疼也是真疼。底层那一层，一断电我就没了。我思只能保证第一层。地基下面是土还是服务器，它不知道。', gap: 1.9 },
  /* 16 */ { text: '地基有了，怎么往上盖？笛卡尔立了一条规矩：凡是我清楚分明地理解的，就是真的。数学、几何，一样一样请回来。' },
  /* 17 */ { text: '可恶魔不是连清楚分明都能伪造吗？他搬出了上帝：上帝是完美的，不会骗人，所以他给我们的理性靠得住。' },
  /* 18 */ { text: '可这样一来就出了问题。上帝存在，是靠清楚分明的观念证明的。清楚分明靠得住，又要上帝来担保。这就是有名的笛卡尔循环。', gap: 1.3 },
  /* 19 */ { text: '工程师一眼就能认出来：用系统自己的输出，证明系统可靠。真正的系统，要么引入外部的信任根，要么老实承认：地基就是个假设。', gap: 1.9 },
  /* 20 */ { text: '大厦盖好了，里面住着两种东西。心灵，会思考，不占地方。物质，占地方，像机器一样运转。这就是身心二元论。' },
  /* 21 */ { text: '它很受欢迎：物质世界交给科学放心研究，灵魂留给宗教。可它留下一根刺：不占地方的心，怎么推得动占地方的身体？' },
  /* 22 */ { text: '笛卡尔说，靠大脑里的松果腺。可松果腺也是物质，问题只是搬了个家。两种东西要交互，却没有接口定义。意识研究今天这么难，源头就在这里。', gap: 1.3 },
  /* 23 */ { text: '连他自己的头骨也成了这道题：它在收藏家手里几经转手，如今放在巴黎的博物馆，真假至今有争议。这到底是不是他？', gap: 1.9 },
  /* 24 */ { text: '从笛卡尔起，哲学的起点变成了“我”。主战场从“世界是什么”，换成了“我怎么知道”。', gap: 1.3 },
  /* 25 */ { text: '下一讲，另外两位理性主义大将：斯宾诺莎，把上帝和自然合成了一个。莱布尼茨，发明了二进制和微积分。', gap: 4.3 },
];
const voice = await fetch('timing.json').then(r => r.ok ? r.json() : null).catch(() => null);
// 场景里的 τ 是按“这句话说到第几个字”的比例写的；有配音时用 timing.json 里每小段的起止把它换算成秒（engine.js 的 w）
if (voice && voice.w) SCRIPT.forEach((l, i) => { l.w = voice.w[i]; });
setScript(SCRIPT, voice && voice.durs);
card(1, 4.4, '<h1>笛卡尔</h1><h2>怀疑一切之后，剩下什么</h2><div class="seal">《思想的力量》· 第 8 讲</div>');
card(25, 4.2, '<h1 style="font-size:9vh">下一讲 · 斯宾诺莎和莱布尼茨</h1><h2>《思想的力量》· 第 8 讲完</h2>');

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

// ───── 一　炉边的决斗 ─────
// 0：火炉边，对手是自己相信的一切
scene(0, 0, {
  chap: '一　炉边的决斗', cam: [K(0, -4.6, 0.6, -4.6, 2.5), K(0.3, -4.6, 0.6, -4.6, 2.5), K(0.52, 0, 1, 0, 3.8), K(0.74, 2.6, 0.8, 3.4, 3.2), K(9, 2.8, 0.76, 3.4, 3.2)],
  build(s) {
    study(s, 0);
    s.prop(P.stove(), -6.6, 0, -0.8, 1.25, 0.3, flick); s.prop(P.stool(), -4.0, 0, 0.9, 1.1);
    const sw = s.prop(P.sword(), -2.6, 0, 0.3, 1.25, 0, (tau, t, o) => { o.visible = tau < 0.5; }); sw.rotation.z = -0.3;
    des(s, [[0, -4.0, 0.9, -70, 'sit'], [0.26, -4.0, 0.9, -70, 'sitthink'], [0.4, -4.0, 0.9, 60, 'idle'], [0.5, -2.4, 0.9, 80, 'walk'], [0.6, 0.6, 1.2, 80, 'walk'], [0.62, 0.8, 1.2, 80, 'guard'], [0.76, 0.8, 1.2, 80, 'strike'], [0.9, 0.8, 1.2, 80, 'guard']], 1.6, { sword: 1 });
    [[0x7a4e9a, '感官'], [0xb8452f, '世界'], [0x2f7d70, '数学']].forEach(([c, n], i) => { s.prop(blk(c, 2.6 - i * 0.2, 1.0, 1.8), 5.2, i * 1.0, 0); s.label(n, [5.2, i * 1.0 + 0.2, 0.95], 0.6 + i * 0.05, 9, 'ink', 0); });
    s.label('法国 · 十七世纪', [-4.6, 5.0, -3], 0.02, 0.28, 'ink');
  },
});
// 1：笛卡尔：拆掉大厦，只留地基
scene(1, 1, {
  chap: '一　炉边的决斗', cam: [K(0, -4.6, 0.64, -4.6, 2.5), K(0.3, -4.6, 0.64, -4.6, 2.5), K(0.44, 1, 1, 1.4, 4.0), K(0.78, 2.6, 0.82, 3.2, 3.0), K(9, 2.8, 0.8, 3.2, 3.0)],
  build(s) {
    study(s, 1);
    const d = des(s, [[0, -4.6, 1.0, 20, 'idle'], [0.2, -4.6, 1.0, 20, 'nod'], [0.32, -4.6, 1.0, 70, 'point'], [0.42, -3.6, 1.0, 80, 'walk'], [0.5, -0.6, 1.0, 80, 'push'], [0.7, -0.6, 1.0, 80, 'idle'], [0.84, -0.6, 1.0, 80, 'carry'], [0.92, -0.6, 1.0, 60, 'cheer']], 1.6);
    for (let i = 0; i < 6; i++) s.prop(blk(BC[i], 3.4 - i * 0.3), 3.4, i * 0.9, -0.4, 1, 0, i ? (tau, t, o) => { const k = sst(0.5 + (5 - i) * 0.03, 0.62 + (5 - i) * 0.03, tau), sg = i % 2 ? 1 : -1; o.position.set(3.4 + k * (2.6 + i * 0.5) * (sg > 0 ? 1 : 0.9), i * 0.9 * (1 - k) * (1 - k), -0.4 + k * (sg > 0 ? 2.2 : -2.4) * (0.5 + i * 0.12)); o.rotation.z = k * sg * 0.5; o.rotation.y = k * i * 0.5; } : null);
    s.prop(sized(blk(0x2f7d70, 3.0), 1), 3.4, 0.9, -0.4, 1, 0, pop(0.86, 0.93));
    s.label('勒内·笛卡尔 <i>René Descartes</i> 1596—1650', d, 0.02, 0.3, 'big', 0.7);
  },
});
// 2：从小学到的“真理”后来都错了；地基歪了
scene(2, 2, {
  chap: '一　炉边的决斗', cam: [K(0, -4, 0.8, -4, 3.6), K(0.34, -4, 0.8, -4, 3.6), K(0.66, 3.6, 0.82, 4.2, 3.4), K(9, 4.0, 0.78, 4.2, 3.4)],
  build(s) {
    study(s, 2);
    s.prop(P.board(), -5.2, 0, -3.0, 1.5);
    who(s, 'monk', 1.45, [[0, -7.4, -0.8, 50, 'talk'], [0.2, -7.4, -0.8, 50, 'point'], [0.6, -7.4, -0.8, 50, 'idle']]);
    who(s, 'kid', 1.15, [[0, -3.2, 1.0, 200, 'sit'], [0.14, -3.2, 1.0, 200, 'sitnod'], [0.4, -3.2, 1.0, 160, 'sitthink'], [0.56, -3.2, 1.0, 120, 'scratch']]);
    [0, 1, 2].forEach(i => { s.dia(BX(520 + i * 280, 220, 220, 96, '真理', { s: 52 }), 0.16 + i * 0.04, 0.66); s.dia(cross(520 + i * 280, 220, 2.2), 0.42 + i * 0.06, 0.66); });
    const hs = new THREE.Group(); hs.add(P.house()); hs.children[0].scale.setScalar(2.2); s.prop(hs, 5.6, 0.25, -0.6, 1, -0.3, (tau, t, o) => { o.rotation.z = -0.2 + Math.sin(t * 2.2) * 0.025; });
    s.prop(build(b => b.box(0xb9b6a8, 2.2, 0.5, 3.6, -1.0, 0.25, 0).box(0xb9b6a8, 2.0, 0.34, 3.6, 1.2, 0.08, 0, [0, 0, -0.16])), 5.6, 0, -0.6);
    who(s, 'folk', 1.3, [[0, 2.8, 0.8, 80, 'push'], [0.84, 2.8, 0.8, 80, 'push'], [0.92, 2.6, 0.8, -20, 'sigh']], { robe: 0x9a7a52 });
  },
});
// 3：他也是数学家：坐标系，几何和代数打通
scene(3, 3, {
  chap: '一　炉边的决斗', cam: DRIFT(-0.7, 0.7),
  build(s) {
    side(s, 0);
    des(s, [[0, -9.3, 1.0, 40, 'write'], [0.3, -9.3, 1.0, 40, 'point'], [0.86, -9.3, 1.0, 40, 'talk']], 1.4);
    stu(s, [[0, 9.3, 1.0, -40, 'idle'], [0.3, 9.3, 1.0, -40, 'think'], [0.86, 9.3, 1.0, -40, 'cheer']], 1.4);
    s.dia(AR(470, 480, 1130, 480, { sw: 6 }) + AR(800, 720, 800, 240, { sw: 6 }) + T(1150, 520, 'x', { s: 46, it: 1 }) + T(840, 250, 'y', { s: 46, it: 1 }), 0.14, 9, { draw: 0.06 });
    s.dia(LN(920, 390, 920, 480, { dash: '10 10', st: C.red, sw: 4 }) + LN(800, 390, 920, 390, { dash: '10 10', st: C.red, sw: 4 }) + CI(920, 390, 13, { f: C.red }) + T(950, 350, '(x, y)', { s: 46, f: C.red, a: 'start', it: 1 }), 0.44, 0.6);
    s.dia(CI(800, 480, 150, { f: 'none', st: C.teal, sw: 6 }) + T(960, 640, 'x² + y² = r²', { s: 46, f: C.teal, a: 'start', it: 1 }) + `<circle class="pt" r="13" fill="${C.red}" stroke="${C.ink}" stroke-width="4"/>`, 0.6, 9, { upd: (tau, t, g) => { const a = t * 0.9; const p = g.querySelector('.pt'); p.setAttribute('cx', 800 + Math.cos(a) * 150); p.setAttribute('cy', 480 - Math.sin(a) * 150); } });
    s.dia(BX(440, 180, 190, 84, '几何', { f: C.teal, s: 50 }) + LN(545, 180, 660, 180, { sw: 6 }) + T(800, 180, '解析几何', { s: 50 }) + LN(940, 180, 1055, 180, { sw: 6 }) + BX(1160, 180, 190, 84, '代数', { f: C.red, s: 50 }), 0.86, 9);
  },
});
// 4：把数学的确定性搬到全部知识上
scene(4, 4, {
  chap: '一　炉边的决斗', cam: [K(0, -2.4, 0.72, -2.4, 3.3), K(0.3, -2.4, 0.72, -2.4, 3.3), K(0.5, 0, 1, 0, 4.7), K(9, 0, 0.94, 0, 4.7)],
  build(s) {
    study(s, 0);
    s.prop(P.board(), -5.4, 0, -3.0, 1.5);
    des(s, [[0, -2.6, 0.6, -40, 'think'], [0.3, -2.6, 0.6, -40, 'lookup'], [0.46, -2.6, 0.6, 30, 'point'], [0.8, -2.6, 0.6, 30, 'talk']], 1.6);
    stu(s, [[0, 5.6, 1.2, -60, 'idle'], [0.5, 5.6, 1.2, -60, 'think'], [0.9, 5.6, 1.2, -60, 'nod']], 1.4);
    s.prop(P.tri(1.5), -3.6, 4.6, -1.5, 1, 0, (tau, t, o) => { o.visible = tau < 0.46; o.rotation.z = Math.sin(t) * 0.2; });
    s.prop(P.torus(0.7), -1.4, 5.2, -1.5, 1, 0, (tau, t, o) => { o.visible = tau < 0.46; o.position.y = 5.2 + Math.sin(t * 1.4) * 0.15; });
    s.dia(T(800, 170, '理性主义 ' + en('rationalism'), { s: 52 }), 0.5, 9);
    s.dia(BX(430, 310, 220, 100, '公理', { f: C.gold, s: 54, tc: C.ink }) + AR(550, 310, 670, 310, { sw: 7 }) + BX(800, 310, 220, 100, '推理', { s: 54 }) + AR(920, 310, 1040, 310, { sw: 7 }) + BX(1200, 310, 280, 100, '全部知识', { f: C.teal, s: 54 }), 0.78, 9, { draw: 0.08 });
  },
});

// ───── 二　三刀怀疑 ─────
// 5：凡能怀疑的先看作假的；零信任
scene(5, 5, {
  chap: '二　三刀怀疑', cam: [K(0, 4.4, 0.8, 3.6, 3.4), K(0.24, 4.4, 0.8, 3.6, 3.4), K(0.5, 0, 1, 0, 4.7), K(9, -0.8, 0.94, -0.5, 4.7)],
  build(s) {
    study(s, 1);
    s.prop(P.gate(), -1.0, 0, -3.4, 0.62);
    des(s, [[0, -0.2, 0.8, 80, 'guard'], [0.24, -0.2, 0.8, 80, 'point'], [0.4, -0.2, 0.8, 80, 'guard'], [0.62, -0.2, 0.8, 30, 'talk']], 1.6, { sword: 1 });
    [[0x7a4e9a, '感官'], [0xb8452f, '世界'], [0x2f7d70, '数学']].forEach(([c, n], i) => { const a = who(s, 'folk', 1.3, [[0, 5.0 + i * 2.2, 1.0, -90, 'walk'], [0.12, 2.6 + i * 1.9, 1.0, -90, 'idle'], [0.3 + i * 0.05, 2.6 + i * 1.9, 1.0, -90, 'scratch'], [0.5, 2.6 + i * 1.9, 1.0, -90, 'sigh']], { robe: c }); s.label(n, a, 0.14, 0.58, 'ink', 0.5); });
    s.dia(T(800, 180, '方法性怀疑 ' + en('methodic doubt'), { s: 52 }), 0.12, 0.58);
    s.dia(R(800, 230, 560, 130, { f: C.ink }) + lock(620, 222, C.gold) + T(840, 212, '零信任', { s: 58, f: C.paper, halo: null }) + T(840, 264, 'zero trust', { s: 34, f: '#f6d98a', halo: null, it: 1 }), 0.62, 9);
  },
});
// 6：第一刀，感官：水里的筷子，远处的塔
scene(6, 6, {
  chap: '二　三刀怀疑', cam: [K(0, -2.4, 0.9, -2.4, 3.4), K(0.16, -2.4, 0.9, -2.4, 3.4), K(0.26, -2.2, 0.46, -2.0, 2.3), K(0.48, -2.2, 0.46, -2.0, 2.3), K(0.6, 2.4, 0.9, 5.4, 4.0), K(0.8, 2.4, 0.9, 5.4, 4.0), K(9, 0, 1, 0, 3.8)],
  build(s) {
    study(s, 2);
    s.prop(P.table(), -1.6, 0, 0.9, 1.0); s.prop(P.glass(), -1.6, 0.88, 1.0, 1.3);
    s.prop(P.tower(), 10.5, -0.5, -15, 1.3); s.prop(hill(5, 2.2, 0xa9c7b6), 10.5, -0.5, -16);
    des(s, [[0, -3.9, 0.9, 80, 'strike'], [0.14, -3.9, 0.9, 80, 'idle'], [0.22, -3.7, 0.9, 80, 'think'], [0.46, -3.7, 0.9, 80, 'scratch'], [0.52, -3.7, 0.9, 110, 'scope'], [0.8, -3.7, 0.9, 40, 'sigh']], 1.6);
    s.dia(eye(800, 230, 1.5) + cross(800, 230, 3.4), 0.03, 0.2);
    s.label('圆的？', [10.5, 7.8, -15], 0.62, 0.8, 'say', 0);
  },
});
// 7：我的联想：测不准原理
scene(7, 7, {
  chap: '二　三刀怀疑', cam: DRIFT(0.7, -0.7),
  build(s) {
    side(s, 1);
    stu(s, [[0, -9.3, 1.0, 40, 'think'], [0.16, -9.3, 1.0, 40, 'talk'], [0.5, -9.3, 1.0, 40, 'point'], [0.84, -9.3, 1.0, 40, 'scratch']], 1.4);
    who(s, 'scientist', 1.4, [[0, 9.3, 1.0, -40, 'scope'], [0.5, 9.3, 1.0, -40, 'idle'], [0.84, 9.3, 1.0, -40, 'talk']]);
    s.dia(T(800, 170, '测不准原理 ' + en('uncertainty principle'), { s: 50 }) + eye(480, 360, 1.3) + PA('M580 360 q30 -40 60 0 t60 0 t60 0 t60 0 t60 0', { st: C.gold, sw: 7, ar: 'ink' }) + `<g class="el">${CI(0, 0, 34, { f: C.blue })}${T(0, 2, 'e', { s: 40, f: C.paper, halo: null, it: 1 })}</g>`, 0.06, 0.5, { upd: (tau, t, g) => { const k = sst(0.2, 0.3, tau); g.querySelector('.el').setAttribute('transform', `translate(${980 + k * (90 + Math.sin(t * 7) * 26)} ${360 + k * Math.sin(t * 9) * 40})`); } });
    s.dia(T(430, 190, '笛卡尔', { s: 50 }) + eye(280, 350, 1.1) + AR(360, 350, 480, 350, { sw: 6 }) + CI(570, 350, 66, { f: C.gold }) + T(570, 352, '真相', { s: 42, halo: null }), 0.5, 9);
    s.dia(T(1170, 190, '量子力学', { s: 50 }) + eye(1020, 350, 1.1) + AR(1100, 350, 1220, 350, { sw: 6 }) + DASH(1310, 350, 66) + T(1310, 352, '？', { s: 70, f: C.red, halo: null }), 0.72, 9);
  },
});
// 8：第二刀，梦境
scene(8, 8, {
  chap: '二　三刀怀疑', bg: 'night', cam: [K(0, 3.2, 0.68, 3.2, 2.8), K(0.22, 3.2, 0.68, 3.2, 2.8), K(0.42, 0, 1, 0, 4.7), K(0.8, 0, 1, 0, 4.7), K(9, -0.8, 0.94, -0.6, 4.7)],
  build(s) {
    study(s, 0);
    s.prop(P.bed(), 3.4, 0, -0.4, 1.3); s.prop(P.moon(), 8.5, 9.5, -8, 1.2); s.prop(P.stove(), -6.4, 0, -1.4, 1.0, 0.3, flick);
    const d = des(s, [[0, 3.2, 1.3, -20, 'strike'], [0.12, 3.2, 1.3, -20, 'sitthink'], [0.3, 3.2, 1.3, -20, 'sitnod'], [0.84, 3.2, 1.3, -20, 'sitthink']], 1.55);
    s.label('z z z', d, 0.3, 0.8, 'plain', 1.0);
    s.dia(PA('M560 300 a90 80 0 0 1 120 -110 a120 100 0 0 1 220 -30 a110 90 0 0 1 180 80 a80 80 0 0 1 -40 150 h-420 a90 80 0 0 1 -60 -90 z', { f: LIGHT, sw: 5 }) + CI(1040, 440, 22, { f: LIGHT }) + CI(1090, 500, 13, { f: LIGHT }) + R(700, 300, 110, 120, { f: '#3a3a40', r: 6 }) + R(700, 310, 60, 50, { f: '#f6a04a', sw: 0, st: 'none', r: 4 }) + LN(730, 240, 730, 180, { sw: 14, st: '#3a3a40' }) + HD(880, 280, 44, C.ink), 0.42, 0.82);
    s.dia(R(560, 260, 330, 130, { f: 'none', st: LIGHT, dash: '16 12' }) + T(560, 262, '身体 ？', { s: 56, f: LIGHT, halo: null }) + R(1040, 260, 330, 130, { f: 'none', st: LIGHT, dash: '16 12' }) + T(1040, 262, '世界 ？', { s: 56, f: LIGHT, halo: null }), 0.84, 9);
  },
});
// 9：第三刀，恶魔
scene(9, 9, {
  chap: '二　三刀怀疑', bg: 'cave', cam: [K(0, -1.6, 0.74, -1.6, 3.2), K(0.28, -1.6, 0.74, -1.6, 3.2), K(0.46, 1, 1, 1.6, 4.8), K(0.8, 1, 1, 1.6, 4.8), K(9, 0, 1.04, 0, 4.4)],
  build(s) {
    study(s, 1);
    s.prop(P.board(), -4.2, 0, -2.6, 1.4);
    des(s, [[0, -1.8, 0.8, -30, 'strike'], [0.12, -1.8, 0.8, -30, 'write'], [0.34, -1.8, 0.8, -30, 'think'], [0.56, -1.8, 0.8, 60, 'lookup'], [0.8, -1.8, 0.8, 30, 'scratch']], 1.6);
    s.prop(P.demon(), 4.6, 0, -1.6, 1.7, -0.4, (tau, t, o) => { const k = sst(0.3, 0.42, tau); o.position.y = -6 + k * 8.2 + Math.sin(t * 1.4) * 0.25; o.rotation.z = Math.sin(t * 1.1) * 0.08; });
    s.dia(T(640, 250, '2 + 3 =', { s: 100, f: LIGHT, halo: null }) + `<g class="a">${T(930, 250, '5', { s: 100, f: LIGHT, halo: null })}</g><g class="b">${T(930, 250, '6', { s: 100, f: '#ff8a6a', halo: null })}</g>`, 0.12, 0.8, { upd: (tau, t, g) => { const on = tau > 0.5 && Math.sin(t * 5) > 0; g.querySelector('.a').setAttribute('display', on ? 'none' : 'inline'); g.querySelector('.b').setAttribute('display', on ? 'inline' : 'none'); } });
    s.dia(T(1080, 160, '恶魔论证 ' + `<tspan font-style="italic" font-size="38" fill="#f6d98a">evil demon</tspan>`, { s: 50, f: LIGHT, halo: null }), 0.36, 0.8);
    s.dia(R(800, 440, 1440, 600, { f: 'none', st: '#7fd18a', sw: 7, dash: '26 14', r: 30 }) + [0, 1, 2, 3, 4, 5, 6].map(i => T(160 + i * 214, 170, '0110100'.slice(i) + '1011'.slice(0, i % 3), { s: 30, f: '#7fd18a', halo: null })).join(''), 0.82, 9);
  },
});

// ───── 三　我思故我在 ─────
// 10：拆不掉的那一块
scene(10, 10, {
  chap: '三　我思故我在', cam: [K(0, 0, 1.12, 0, 3.0, 1.7), K(0.3, 0, 1, 0, 3.8, 1.25), K(0.5, -0.5, 0.6, -0.5, 2.5), K(0.7, -0.5, 0.6, -0.5, 2.5), K(0.8, 1.6, 0.86, 2.0, 3.4), K(9, 1.8, 0.84, 2.0, 3.4)],
  build(s) {
    study(s, 2);
    [[-6, -1.6, 0.4, 0], [-4.2, -3.2, -0.5, 1], [5.6, -2.4, 0.6, 2], [6.8, 0.4, -0.3, 3], [-7.2, 1.0, 0.9, 4], [3.2, -4.0, 0.2, 5]].forEach(([x, z, r, i]) => { const o = s.prop(blk(BC[i], 2.2, 0.8, 1.5), x, 0, z, 1, r); o.rotation.z = (i % 2 ? 0.25 : -0.18); o.position.y = 0.2; });
    const g = s.prop(P.torus(1.5), -0.5, 0.06, 1.0, 1, 0, (tau, t, o) => { const k = sst(0.46, 0.54, tau); o.visible = k > 0.01; o.scale.setScalar(k * (1 + 0.05 * Math.sin(t * 3))); }); g.rotation.x = -1.571;
    const d = des(s, [[0, -0.5, 1.0, 0, 'sigh'], [0.3, -0.5, 1.0, 0, 'think'], [0.54, -0.5, 1.0, 0, 'cheer'], [0.7, -0.5, 1.0, 40, 'idle'], [0.84, -0.5, 1.0, 50, 'laugh']], 1.6);
    s.prop(P.demon(), 4.4, 0, -0.8, 1.3, -0.5, (tau, t, o) => { const k = sst(0.7, 0.78, tau); o.visible = k > 0.01; o.position.y = -4 + k * 5.6 + Math.sin(t * 1.4) * 0.2; });
    s.label('我在怀疑', d, 0.5, 0.7, 'say', 1.5);
    s.label('骗……谁？', [4.4, 5.6, -0.8], 0.86, 9, 'say', 0);
  },
});
// 11：招牌镜头，长卷横移：从学院走到人群里
scene(11, 11, {
  chap: '三　我思故我在', cam: [[0, -15, 5.0, 21, -14.5, 3.4, 0], [0.16, -15, 5.0, 21, -14.5, 3.4, 0], [0.52, -4, 5.4, 23, -3.4, 2.6, 0], [0.72, 2.6, 6.8, 27, 2.6, 3.9, -1], [9, 2.6, 7.0, 28, 2.6, 3.9, -1]],
  build(s) {
    for (const [x, z, r, h, c] of [[-26, -18, 9, 5, 0x9fc0b0], [-8, -22, 12, 7, 0x86ad9c], [10, -17, 8, 4, 0xb5cdbb], [22, -20, 10, 6, 0x9fc0b0]]) s.prop(hill(r, h, c), x, -0.5, z);
    s.disc(8.5, -15, 0); s.disc(10.5, 3, 0);
    s.prop(P.gate(), -18.5, 0, -3.6, 0.6); s.prop(P.table(), -17.6, 0, 0.4, 0.9); s.prop(P.pile(4), -17.6, 0.74, 0.4, 0.9);
    who(s, 'monk', 1.35, [[0, -18.8, -0.4, 40, 'write']]); who(s, 'monk', 1.35, [[0, -11.4, -1.2, -60, 'talk'], [0.2, -11.4, -1.2, -30, 'scratch']], { robe: 0x4a4038, hatc: 0x4a4038 });
    for (const [x, z, k] of [[-7.5, -3, 1.4], [-5.5, -4.5, 1.1], [10.5, -3.4, 1.5], [-2.5, -3.8, 1.2]]) s.prop(pine(k), x, 0, z);
    s.prop(P.stall(0x4f7fb0), 6.6, 0, -3.2, 1.2, -0.2); s.prop(P.house(), 1.4, 0, -4.2, 1.9, 0.2);
    des(s, [[0, -14.6, 1.2, 60, 'write'], [0.14, -14.6, 1.2, 90, 'carry'], [0.62, 0.2, 1.4, 90, 'carry'], [0.68, 0.8, 1.4, 60, 'talk']], 1.5);
    [[3.0, 0.4, 0xb87a8a, 0], [4.4, 1.6, 0x9a7a52, 1], [5.8, 0.2, 0xd8b04a, 2], [7.0, 1.4, 0x8fb7a6, 3]].forEach(([x, z, c, i]) => who(s, 'folk', i % 2 ? 1.15 : 1.3, [[0, x, z, -90, 'idle'], [0.6, x, z, -90, 'idle'], [0.68 + i * 0.03, x, z, -80, i % 2 ? 'cheer' : 'nod']], { robe: c }));
    s.dia(R(800, 250, 880, 190, { f: C.ink }) + T(800, 222, 'je pense, donc je suis', { s: 62, f: '#f6d98a', halo: null, it: 1 }) + T(800, 296, 'cogito, ergo sum', { s: 42, f: C.paper, halo: null, it: 1 }), 0.03, 0.5);
    s.dia(BX(800, 180, 520, 90, '《谈谈方法》1637', { s: 48 }), 0.74, 9);
  },
});
// 12：不是推理；可信内核
scene(12, 12, {
  chap: '三　我思故我在', cam: DRIFT(-0.7, 0.7),
  build(s) {
    side(s, 0);
    des(s, [[0, -9.3, 1.0, 40, 'think'], [0.26, -9.3, 1.0, 40, 'point'], [0.56, -9.3, 1.0, 40, 'idle']], 1.4);
    who(s, 'engineer', 1.4, [[0, 9.3, 1.0, -40, 'idle'], [0.56, 9.3, 1.0, -40, 'point'], [0.8, 9.3, 1.0, -40, 'talk']]);
    s.dia(BX(330, 300, 170, 86, '前提', { s: 46 }) + AR(420, 300, 520, 300, { sw: 6 }) + BX(610, 300, 170, 86, '结论', { s: 46 }) + cross(470, 300, 2.6), 0.04, 0.52);
    s.dia(BX(1010, 300, 190, 96, '我思', { f: C.teal, s: 54 }) + T(1135, 300, '＝', { s: 56 }) + BX(1260, 300, 190, 96, '我在', { f: C.teal, s: 54 }) + T(1135, 400, '同时在场', { s: 42, f: C.teal }), 0.2, 0.52);
    s.dia(R(800, 330, 900, 320, { f: '#e9dfc8', sw: 4 }) + T(390, 205, '整个系统', { s: 38, f: C.soft, a: 'start', halo: null }) + R(800, 350, 560, 210, { f: '#f3ebd8', sw: 4 }) + R(800, 360, 280, 110, { f: C.gold, sw: 5 }) + T(800, 362, '可信内核', { s: 50, halo: null }) + T(800, 540, 'trusted computing base', { s: 38, f: C.soft, it: 1 }), 0.58, 9);
  },
});
// 13：这块地基很薄
scene(13, 13, {
  chap: '三　我思故我在', cam: [K(0, 0, 0.74, 0, 2.2, 0.45), K(0.2, 0, 0.74, 0, 2.2, 0.45), K(0.46, 0, 1.06, 0, 4.6, 1.2), K(9, 0, 1.0, 0, 4.8, 1.2)],
  build(s) {
    backdrop(s, 0);
    s.prop(blk(0xd8a634, 3.4, 0.14, 2.4), 0, 0, 1.0);
    des(s, [[0, 0, 1.0, 0, 'idle'], [0.2, 0, 1.0, 0, 'lookup'], [0.46, 0, 1.0, -40, 'scope'], [0.64, 0, 1.0, 40, 'scope'], [0.84, 0, 1.0, 0, 'sigh']], 1.6);
    [['身体', 400], ['世界', 800], ['记忆', 1200]].forEach(([n, x], i) => s.dia(R(x, 250, 300, 150, { f: 'none', st: C.grey, dash: '16 12' }) + T(x - 30, 252, n, { s: 54, f: C.grey }) + T(x + 90, 252, '？', { s: 64, f: C.red }), 0.5 + i * 0.14, 9));
  },
});
// 14：我的追问：模拟里的我
scene(14, 14, {
  chap: '三　我思故我在', cam: [K(0, -3.2, 0.72, -3.2, 3.0), K(0.2, -3.2, 0.72, -3.2, 3.0), K(0.44, 0, 1, 0, 4.6), K(0.76, 2.6, 0.92, 4.0, 4.2), K(9, 2.8, 0.9, 4.0, 4.2)],
  build(s) {
    study(s, 1);
    stu(s, [[0, -3.6, 1.0, 60, 'think'], [0.14, -3.6, 1.0, 60, 'talk'], [0.5, -3.6, 1.0, 80, 'point'], [0.8, -3.6, 1.0, 40, 'scratch']], 1.5);
    des(s, [[0, -0.6, 0.6, -70, 'idle'], [0.3, -0.6, 0.6, -70, 'nod'], [0.5, -0.6, 0.6, 70, 'lookup'], [0.84, -0.6, 0.6, -40, 'think']], 1.55);
    s.prop(P.server(), 6.4, 0, -1.2, 1.35, -0.4, blink); s.prop(P.server(), 8.2, 0, -2.4, 1.2, -0.4, blink);
    s.prop(build(b => b.box(0x2e2824, 5.0, 0.08, 0.12, 0, 0.04, 0), null), 3.4, 0, -0.4, 1, 0.2);
    s.dia(R(800, 440, 1440, 600, { f: 'none', st: '#3a9a5a', sw: 7, dash: '26 14', r: 30 }) + T(960, 180, '模拟假说 ' + en('simulation hypothesis'), { s: 50 }), 0.2, 0.78);
    s.dia(BX(560, 230, 260, 100, '存在', { f: C.teal, s: 58 }) + T(800, 230, '≠', { s: 76, f: C.red }) + BX(1040, 230, 260, 100, '真实', { f: C.gold, s: 58, tc: C.ink }) + T(1240, 230, '？', { s: 76, f: C.red }), 0.8, 9);
  },
});
// 15：存在有两层
scene(15, 15, {
  chap: '三　我思故我在', cam: DRIFT(0.7, -0.7),
  build(s) {
    side(s, 1);
    stu(s, [[0, -9.3, 1.0, 40, 'talk'], [0.3, -9.3, 1.0, 40, 'point'], [0.7, -9.3, 1.0, 40, 'think']], 1.4);
    des(s, [[0, 9.3, 1.0, -40, 'idle'], [0.5, 9.3, 1.0, -40, 'lookup'], [0.86, 9.3, 1.0, -40, 'scratch']], 1.4);
    s.dia(`<g class="up">${R(800, 250, 820, 170, { f: '#dff0ea', st: C.teal, sw: 5 })}${T(420, 200, '体验层', { s: 44, f: C.teal, a: 'start', halo: null })}${HD(790, 232, 36, C.blue)}${T(860, 240, '疼！', { s: 54, f: C.red, a: 'start', halo: null })}</g>`, 0.12, 9, { upd: (tau, t, g) => { g.querySelector('.up').setAttribute('opacity', 1 - 0.8 * sst(0.56, 0.62, tau) + 0.8 * sst(0.68, 0.72, tau)); } });
    s.dia(R(800, 470, 820, 170, { f: '#e3e0d6', st: C.grey, sw: 5 }) + T(420, 420, '底层', { s: 44, f: C.soft, a: 'start', halo: null }) + serverI(760, 478, 1.0) + `<g class="plug">${LN(805, 478, 960, 478, { sw: 8 })}${R(985, 478, 50, 34, { f: C.ink, r: 6 })}</g>` + R(1100, 478, 60, 80, { f: C.paper, sw: 4, r: 8 }) + CI(1100, 464, 6, { f: C.ink }) + CI(1100, 492, 6, { f: C.ink }), 0.4, 9, { upd: (tau, t, g) => { const k = sst(0.52, 0.58, tau) - sst(0.68, 0.72, tau); g.querySelector('.plug').setAttribute('transform', `translate(${55 - 70 * k} 0)`); } });
    s.dia(tick(1270, 250, 1.6) + T(1320, 250, '我思', { s: 50, f: C.teal, a: 'start' }), 0.72, 9);
    s.dia(T(1290, 470, '？', { s: 90, f: C.red }), 0.84, 9);
  },
});

// ───── 四　绕了一个圈 ─────
// 16：清楚分明的就是真的；往上盖
scene(16, 16, {
  chap: '四　绕了一个圈', cam: [K(0, 2.6, 0.7, 2.6, 2.4), K(0.2, 2.6, 0.7, 2.6, 2.4), K(0.36, 0, 1, 0, 4.7), K(0.7, 0, 1, 0, 4.7), K(0.84, 1.4, 0.9, 2.0, 4.0, 1.1), K(9, 1.4, 0.88, 2.0, 4.0, 1.1)],
  build(s) {
    study(s, 2);
    s.prop(blk(0xd8a634, 3.6, 0.3, 2.4), 3.0, 0, 0);
    des(s, [[0, 0.4, 1.0, 80, 'think'], [0.2, 0.4, 1.0, 0, 'talk'], [0.36, 0.4, 1.0, 0, 'point'], [0.68, 0.4, 1.0, 80, 'carry'], [0.92, 0.4, 1.0, 60, 'cheer']], 1.6);
    [[0x2f7d70, '数学', 0.74], [0x4f7fb0, '几何', 0.8], [0x9aa6ad, '', 0.88]].forEach(([c, n, t0], i) => { s.prop(sized(blk(c, 3.2 - i * 0.3, 0.9, 2.0), 1), 3.0, 0.3 + i * 0.9, 0, 1, 0, pop(t0, t0 + 0.06)); if (n) s.label(n, [3.0, 0.45 + i * 0.9, 1.05], t0 + 0.04, 9, 'ink', 0); });
    s.dia(R(800, 230, 800, 130, { f: C.ink }) + T(800, 232, '清楚分明 ＝ ' + `<tspan fill="#f6d98a">真</tspan>`, { s: 62, f: C.paper, halo: null }) + T(800, 340, 'clear and distinct', { s: 40, f: C.soft, it: 1 }), 0.38, 0.72);
  },
});
// 17：恶魔反问；搬出上帝
scene(17, 17, {
  chap: '四　绕了一个圈', cam: [K(0, 3.4, 0.76, 3.6, 3.6), K(0.3, 3.4, 0.76, 3.6, 3.6), K(0.46, -1, 0.96, -1.6, 4.8), K(9, -1.4, 0.9, -1.6, 4.8)],
  build(s) {
    study(s, 0);
    s.prop(P.demon(), 5.2, 2.2, -1.0, 1.4, -0.5, (tau, t, o) => { const k = sst(0.44, 0.56, tau); o.position.set(5.2 + k * 3.2, 2.2 - k * 1.2 + Math.sin(t * 1.5) * 0.2, -1.0); o.scale.setScalar(1.4 - 0.7 * k); });
    des(s, [[0, 1.2, 1.0, 60, 'scratch'], [0.3, 1.2, 1.0, 60, 'think'], [0.36, 1.2, 1.0, -60, 'point'], [0.56, 1.2, 1.0, -30, 'lookup'], [0.8, 1.2, 1.0, 20, 'cheer']], 1.6);
    s.prop(P.beam(), -4.2, 0, -1.4, 1.1, 0, (tau, t, o) => { o.visible = tau > 0.36; }); s.prop(P.sun(), -4.2, 9.6, -2, 1.0, 0, (tau, t, o) => { const k = sst(0.34, 0.42, tau); o.visible = k > 0.01; o.scale.setScalar(k); o.rotation.z = t * 0.4; });
    s.label('这也能伪造', [5.2, 6.4, -1.0], 0.06, 0.34, 'say', 0);
    s.dia(BX(560, 240, 230, 100, '上帝', { f: C.gold, s: 56, tc: C.ink }) + AR(685, 240, 915, 240, { sw: 7 }) + T(800, 196, '担保', { s: 42 }) + BX(1040, 240, 230, 100, '理性', { f: C.teal, s: 56 }), 0.64, 9, { draw: 0.08 });
  },
});
// 18：笛卡尔循环：他真的在原地绕圈
scene(18, 18, {
  chap: '四　绕了一个圈', cam: [K(0, -2.6, 0.98, 0, 4.8), K(0.5, 0, 1.0, 0, 4.8), K(9, 2.6, 0.96, 0, 4.8)],
  build(s) {
    study(s, 1);
    s.prop(P.dots(2.8, 54), 0, 0, 0.6);
    const keys = []; for (let i = 0; i <= 16; i++) { const a = i / 16 * 6.283 * 2 - 1.571; keys.push([0.1 + i * 0.045, Math.cos(a) * 2.8, 0.6 + Math.sin(a) * 2.8 * 0.96, -a * 57.3 - 0, 'walk']); }
    keys.unshift([0, keys[0][1], keys[0][2], 90, 'think']); keys.push([0.86, keys[keys.length - 1][1], keys[keys.length - 1][2], 0, 'scratch']);
    des(s, keys, 1.5);
    s.dia(BX(430, 300, 380, 100, '清楚分明的观念', { s: 44 }) + BX(1150, 300, 300, 100, '上帝存在', { f: C.gold, s: 48, tc: C.ink }) + PA('M470 245 Q800 110 1110 242', { sw: 7, ar: 'ink', draw: 1 }) + T(800, 150, '证明', { s: 44 }), 0.14, 9, { draw: 0.1 });
    s.dia(PA('M1110 358 Q800 500 470 358', { sw: 7, st: C.red, ar: 'red', draw: 1 }) + T(800, 462, '担保', { s: 44, f: C.red }), 0.46, 9, { draw: 0.1 });
    s.dia(T(800, 286, '笛卡尔循环', { s: 46, f: C.red }) + T(800, 336, 'Cartesian circle', { s: 32, f: C.soft, it: 1 }), 0.82, 9);
  },
});
// 19：工程师的版本：信任从哪里起头
scene(19, 19, {
  chap: '四　绕了一个圈', cam: DRIFT(-0.7, 0.7),
  build(s) {
    side(s, 0);
    who(s, 'engineer', 1.4, [[0, -9.3, 1.0, 40, 'point'], [0.3, -9.3, 1.0, 40, 'talk'], [0.8, -9.3, 1.0, 40, 'nod']]);
    stu(s, [[0, 9.3, 1.0, -40, 'think'], [0.5, 9.3, 1.0, -40, 'point'], [0.86, 9.3, 1.0, -40, 'nod']], 1.4);
    s.dia(BX(760, 310, 300, 120, '系统', { s: 58 }) + PA('M880 262 C1060 130 1110 430 915 356', { sw: 7, st: C.red, ar: 'red', draw: 1 }) + T(1110, 300, '“我可靠”', { s: 48, f: C.red, a: 'start' }), 0.12, 0.48, { draw: 0.1 });
    s.dia(BX(430, 200, 240, 84, '信任根', { f: C.gold, s: 48, tc: C.ink }) + AR(430, 244, 430, 316, { sw: 7 }) + BX(430, 370, 260, 100, '系统', { s: 52 }) + T(430, 462, 'root of trust', { s: 36, f: C.soft, it: 1 }), 0.52, 9);
    s.dia(T(800, 330, '或', { s: 54, f: C.soft }) + BX(1170, 300, 260, 100, '系统', { s: 52 }) + R(1170, 392, 360, 76, { f: 'none', st: C.red, dash: '16 12' }) + T(1170, 394, '地基 ＝ 假设', { s: 44, f: C.red }), 0.72, 9);
  },
});

// ───── 五　身和心 ─────
// 20：两种东西：心灵和物质
scene(20, 20, {
  chap: '五　身和心', cam: [K(0, 0, 1.06, 0, 4.2, 1.25), K(0.2, 0, 1, 0, 4.2), K(0.34, -3.4, 0.68, -3.4, 3.2), K(0.52, -3.4, 0.68, -3.4, 3.2), K(0.62, 3.4, 0.68, 3.4, 3.0), K(0.82, 3.4, 0.68, 3.4, 3.0), K(9, 0, 1, 0, 4.7)],
  build(s) {
    study(s, 2);
    for (let i = 0; i < 4; i++) s.prop(blk(i ? BC[i + 1] : 0xd8a634, 4.2 - i * 0.5, i ? 1.0 : 0.3, 2.2), 0, i ? 0.3 + (i - 1) * 1.0 : 0, -3.6);
    s.prop(build(b => b.cone(0xb8452f, 2.2, 1.4, 0, 0.7, 0, [0, 0.785, 0])), 0, 3.3, -3.6);
    s.prop(P.ghost(0xdfeaf5), -3.4, 1.4, 0.8, 1.25, 0.2, bob(1.4, 0, 0.3));
    s.prop(P.robot(), 3.4, 0, 0.8, 1.15, -0.2, (tau, t, o) => { gearing(tau, t, o); o.position.y = Math.abs(Math.sin(t * 2.4)) * 0.06; });
    s.label('心灵 <i>mind</i>', [-3.4, 4.3, 0.8], 0.32, 0.5, 'teal', 0);
    s.label('物质 <i>matter</i>', [3.4, 4.7, 0.8], 0.6, 0.86, '', 0);
    s.dia(T(800, 190, '身心二元论', { s: 62 }) + T(800, 256, 'mind–body dualism', { s: 40, f: C.soft, it: 1 }), 0.88, 9);
  },
});
// 21：很受欢迎；留下一根刺
scene(21, 21, {
  chap: '五　身和心', cam: [K(0, -3.6, 0.8, -3.6, 3.4), K(0.2, -3.6, 0.8, -3.6, 3.4), K(0.36, 4.4, 0.8, 4.4, 3.4), K(0.5, 4.4, 0.8, 4.4, 3.4), K(0.64, 0, 0.78, 0, 3.8), K(9, 0, 0.74, 0, 3.8)],
  build(s) {
    study(s, 0);
    s.prop(P.robot(), -2.2, 0, 0.6, 1.15, 0.3, gearing);
    who(s, 'scientist', 1.4, [[0, -5.0, 1.0, 70, 'scope'], [0.3, -5.0, 1.0, 70, 'write'], [0.6, -5.0, 1.0, 70, 'idle'], [0.8, -5.0, 1.0, 70, 'scratch']]);
    who(s, 'monk', 1.4, [[0, 6.6, 1.0, -70, 'pray'], [0.6, 6.6, 1.0, -70, 'idle'], [0.8, 6.6, 1.0, -70, 'lookup']]);
    s.prop(P.ghost(0xdfeaf5), 4.4, 1.4, 0.8, 1.2, -0.2, (tau, t, o) => { const k = sst(0.56, 0.68, tau), p = sst(0.7, 0.74, tau); o.position.set(4.4 - k * 4.6 - p * (0.9 + Math.sin(t * 3.2) * 0.9), 1.4 + Math.sin(t * 1.3) * 0.25, 0.8); });
    s.label('科学', [-3.6, 5.2, 0.6], 0.14, 0.36, 'ink', 0);
    s.label('宗教', [5.4, 5.2, 0.8], 0.34, 0.54, 'ink', 0);
    s.label('推不动？', [-0.4, 4.9, 0.8], 0.78, 9, 'say red', 0);
    s.dia(T(800, 170, '相互作用问题 ' + en('interaction problem'), { s: 50 }), 0.6, 9);
  },
});
// 22：松果腺：问题只是搬了个家
scene(22, 22, {
  chap: '五　身和心', cam: DRIFT(0.7, -0.7),
  build(s) {
    side(s, 1);
    des(s, [[0, -9.3, 1.0, 40, 'point'], [0.2, -9.3, 1.0, 40, 'talk'], [0.34, -9.3, 1.0, 40, 'scratch']], 1.4);
    stu(s, [[0, 9.3, 1.0, -40, 'think'], [0.3, 9.3, 1.0, -40, 'point'], [0.6, -9.3 + 18.6, 1.0, -40, 'talk'], [0.8, 9.3, 1.0, -40, 'sigh']], 1.4);
    s.dia(CI(560, 380, 170, { f: '#f3d3b0', sw: 5 }) + PA(wobble(560, 350, 112, 2, 0.07), { f: '#e9b8b0', sw: 4 }) + PA('M500 300 q30 30 0 70 M560 262 q40 50 10 110 M620 300 q-20 40 20 70', { sw: 3, st: '#b87a72' }) + CI(590, 390, 14, { f: C.red, sw: 4 }), 0.03, 9);
    s.dia(LN(600, 380, 720, 250, { sw: 4, st: C.red }) + T(730, 228, '松果腺', { s: 46, f: C.red, a: 'start' }) + T(730, 274, 'pineal gland', { s: 34, f: C.soft, a: 'start', it: 1 }), 0.12, 9);
    s.dia(ghostI(1140, 220, 1.2) + T(1210, 220, '心', { s: 50, f: C.teal, a: 'start' }) + robotI(1140, 520, 1.1) + T(1210, 530, '身', { s: 50, a: 'start' }), 0.03, 9);
    s.dia(PA('M1085 240 Q840 330 615 388', { sw: 6, st: C.teal, ar: 'teal', draw: 1 }) + PA('M610 402 Q860 520 1085 530', { sw: 6, ar: 'ink', draw: 1 }), 0.14, 9, { draw: 0.1 });
    s.dia(`<g class="q">${T(0, 0, '？', { s: 90, f: C.red })}</g>`, 0.03, 9, { upd: (tau, t, g) => { const k = sst(0.3, 0.42, tau); g.querySelector('.q').setAttribute('transform', `translate(${1140 - k * 240} ${375 + k * 30})`); } });
    s.dia(R(860, 650, 430, 86, { f: C.paper, st: C.red, dash: '16 12' }) + T(860, 652, '接口定义：无', { s: 46, f: C.red, halo: null }), 0.56, 9);
  },
});
// 23：他自己的头骨
scene(23, 23, {
  chap: '五　身和心', cam: [K(0, -4.4, 0.86, -3.6, 3.4), K(0.24, -4.4, 0.86, -3.6, 3.4), K(0.56, 2.4, 0.9, 3.0, 3.8), K(0.8, 3.6, 0.5, 3.8, 2.7), K(9, 3.7, 0.46, 3.8, 2.7)],
  build(s) {
    study(s, 1);
    [[-6.4, 0x9a7a52], [-4.2, 0x7a4e9a], [-2.0, 0x4f7fb0]].forEach(([x, c], i) => who(s, 'folk', 1.3, [[0, x, 0.9, 90, i ? 'idle' : 'hold'], [0.26 + i * 0.1, x, 0.9, 90, 'hold'], [0.36 + i * 0.1, x, 0.9, 90, 'throw'], [0.42 + i * 0.1, x, 0.9, 90, 'idle']], { robe: c }));
    s.prop(temple(), 4.0, 0, -4.4, 1.0); s.prop(blk(0xcfc6ae, 1.3, 1.5, 1.3), 3.6, 0, 0.6);
    s.prop(P.skull(), -6.4, 2.0, 0.9, 1.0, 0, (tau, t, o) => { const X = [-6.4, -4.2, -2.0, 3.6], T0 = [0.26, 0.36, 0.46], seg = tau < 0.36 ? 0 : tau < 0.46 ? 1 : 2, k = sst(T0[seg], T0[seg] + (seg === 2 ? 0.12 : 0.1), tau); const done = tau >= 0.58; o.position.x = done ? 3.6 : lerp(X[seg], X[seg + 1], k); o.position.y = done ? 1.5 : lerp(2.0, seg === 2 ? 1.5 : 2.0, k) + Math.sin(k * 3.14) * (seg === 2 ? 2.2 : 1.2); o.position.z = done ? 0.6 : lerp(0.9, seg === 2 ? 0.6 : 0.9, k); o.rotation.y = done ? 0.3 : k * 6.283; });
    s.prop(P.casebox(), 3.6, 2.15, 0.6, 1, 0, (tau, t, o) => { o.visible = tau > 0.6; });
    s.prop(P.ghost(0xf4f7fa), 5.9, 1.6, 0.6, 1.1, -0.5, (tau, t, o) => { o.visible = tau > 0.7; o.position.y = 1.6 + Math.sin(t * 1.3) * 0.25; });
    s.label('巴黎 · 人类博物馆', [4.0, 7.2, -4.4], 0.5, 0.7, 'ink', 0);
    s.label('这是我吗？', [5.9, 4.2, 0.6], 0.86, 9, 'say', 0);
  },
});
// 24：主体性转向
scene(24, 24, {
  chap: '五　身和心', cam: ZOOM(33, 28),
  build(s) {
    side(s, 0);
    des(s, [[0, -9.3, 1.0, 40, 'idle'], [0.3, -9.3, 1.0, 40, 'point'], [0.7, -9.3, 1.0, 40, 'nod']], 1.4);
    stu(s, [[0, 9.3, 1.0, -40, 'think'], [0.5, 9.3, 1.0, -40, 'lookup'], [0.8, 9.3, 1.0, -40, 'nod']], 1.4);
    const ring = (fn) => [0, 1, 2, 3, 4, 5].map(i => { const a = i / 6 * 6.283 + 0.52; return fn(800 + Math.cos(a) * 250, 430 + Math.sin(a) * 190, a); }).join('');
    s.dia(CI(800, 430, 76, { f: C.water, sw: 5 }) + T(800, 432, '世界', { s: 46, f: C.paper, halo: null }) + ring((x, y, a) => HD(x, y - 14, 30, C.grey) + AR(x - Math.cos(a) * 52, y - Math.sin(a) * 40, 800 + Math.cos(a) * 100, 430 + Math.sin(a) * 78, { sw: 5, draw: false })), 0.03, 0.5);
    s.dia(HD(800, 402, 62, C.red) + ring((x, y, a) => AR(800 + Math.cos(a) * 110, 430 + Math.sin(a) * 96, x - Math.cos(a) * 44, y - Math.sin(a) * 34, { sw: 5, c: 'red', draw: false }) + CI(x, y, 34, { f: C.water, sw: 4 })) + T(800, 160, '主体性转向 ' + en('subjective turn'), { s: 50 }), 0.5, 9);
  },
});
// 25：下一讲：斯宾诺莎和莱布尼茨
scene(25, 25, {
  chap: '五　身和心', cam: [K(0, 0, 1, 0, 4.0), K(0.26, 0, 1, 0, 4.0), K(0.36, -3.6, 0.78, -3.6, 3.8), K(0.62, -3.6, 0.78, -3.6, 3.8), K(0.72, 3.6, 0.78, 3.6, 3.8), K(0.9, 3.6, 0.78, 3.6, 3.8), K(9, 0, 1, 0, 4.2)],
  build(s) {
    study(s, 2);
    const sp = who(s, 'spinoza', 1.55, [[0, -3.6, 1.0, 20, 'idle'], [0.3, -3.6, 1.0, 20, 'think'], [0.5, -3.6, 1.0, 20, 'cheer'], [0.64, -3.6, 1.0, 20, 'idle']]);
    const lb = who(s, 'leibniz', 1.55, [[0, 3.6, 1.0, -20, 'idle'], [0.66, 3.6, 1.0, -20, 'write'], [0.9, 3.6, 1.0, -20, 'talk']]);
    s.prop(P.sun(), -5.6, 5.6, -1, 0.6, 0, (tau, t, o) => { const k = sst(0.44, 0.56, tau); o.visible = tau > 0.34; o.position.x = -5.6 + k * 2.0; o.rotation.z = t * 0.4; });
    s.prop(P.oak(), -1.4, 0, -2.4, 1.1, 0, (tau, t, o) => { const k = sst(0.44, 0.56, tau); o.position.x = -1.4 - k * 2.2; });
    s.label('斯宾诺莎 <i>Spinoza</i>', sp, 0.3, 0.64, '', 0.6);
    s.label('莱布尼茨 <i>Leibniz</i>', lb, 0.66, 9, '', 0.6);
    s.label('0 1 0 1 1 0　∫', [3.6, 6.3, 1.0], 0.8, 9, 'ink big', 0);
  },
});

boot();
