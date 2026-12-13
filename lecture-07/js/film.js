// 《思想的力量》第 7 讲：中世纪哲学。解说稿、场景、图表都在这一个文件里。
import * as THREE from 'three';
import { setScript, scene, card, boot, E } from './engine.js';
import { hill, pine, temple, column, build, lerp, clamp, sst, INK, WOOD, GOLD, WHITE, OUT_MID, B, mk } from './kit.js';
import { makeHorse, poseHorse } from './chibi.js';
import { T, R, BX, LN, AR, PA, CI, C, G } from './diag.js';

// 解说稿：一句一个镜头。gap 是这一句后面多留的空档（秒）：一个故事讲完停 1.3，一章讲完停 1.9。
const SCRIPT = [
  /* 0 */ { text: '巴黎的课堂上有个大块头学生，从来不开口，同学都叫他“哑牛”。老师却说：这头哑牛的吼声，将来会响彻世界。' },
  /* 1 */ { text: '他叫托马斯·阿奎那。在他那个时代，哲学有份新工作：给神学当婢女。可这位婢女干活太认真，把主人的家底盘问了一遍。', gap: 4.5 },
  /* 2 */ { text: '罗马帝国垮了，基督教成了欧洲的精神主宰，哲学被请进修道院。总问题只有一个：信仰和理性，谁先谁后？' },
  /* 3 */ { text: '奥古斯丁说：我信，是为了理解。七百年后，阿伯拉尔反过来说：我理解，是为了信仰，不懂就信，那叫轻信。他两次被教会定罪，书也被烧了。', gap: 1.3 },
  /* 4 */ { text: '我也站阿伯拉尔这边。不过我们信飞机能平安落地，也没有亲自验算过。分界线不在懂不懂，而在这条信任的链条，许不许人追问。', gap: 1.9 },
  /* 5 */ { text: '既然请来了理性，就干一件大事：用逻辑证明上帝存在。十一世纪的安瑟伦先下定义：上帝，是无法设想比他更伟大的存在。' },
  /* 6 */ { text: '只存在于脑子里的，不如也存在于现实里的伟大。所以最伟大的那一位，必须真的存在。不看世界一眼，从定义里推出了存在。' },
  /* 7 */ { text: '据说这份手稿丢了两次，第三次他请人刻在蜡板上。修士高尼罗当场反驳：那我定义一座最完美的岛，它也存在吗？', gap: 1.3 },
  /* 8 */ { text: '七百年后康德点破：存在不是一种属性。用工程师的话说，文档里定义了完美的抽象层，不等于它在生产环境里跑得起来。' },
  /* 9 */ { text: '阿奎那走另一条路，从世界往回推：万物都有原因，原因的链条不能没完没了，所以一定有个第一因。这就是他的五路证明。' },
  /* 10 */ { text: '我的疑问是：第一因凭什么就是上帝？它也可以是宇宙本身，或者物理定律。给终点起名叫上帝，是信仰的动作，不是逻辑的结论。', gap: 1.9 },
  /* 11 */ { text: '这些证明靠的都是概念。可概念本身，存不存在？这就是第二场大争论：共相之争。世上有一匹匹具体的马，可“马”这个普遍的东西，在哪里？' },
  /* 12 */ { text: '实在论说，它真实存在。唯名论说，只有一匹匹马是真的，“马”只是个名字。概念论站在中间：它在人心里。' },
  /* 13 */ { text: '这就是程序员的类型之争：喜欢强类型的人相信类型真实存在；喜欢动态语言的人说，只有值是真的，类型只是标签。' },
  /* 14 */ { text: '后来唯名论占了上风。既然规律不是天上刻好的，那就只能一个一个去观察。现代科学的门，就这样被推开了一条缝。', gap: 1.9 },
  /* 15 */ { text: '唯名论的代表是修士奥卡姆。他有一把出名的剃刀：如无必要，勿增实体。“马”这个多出来的实体，就是他头一个剃掉的。' },
  /* 16 */ { text: '举个例子：早上地是湿的。解释一，昨晚下过雨。解释二，昨晚下过雨，还有一条龙飞过，洒了水。两个都说得通，可龙是多出来的，剃掉。' },
  /* 17 */ { text: '注意，它不是说简单的一定对。要是地上还有巨大的爪印，龙就要请回来。剃刀管的是举证责任：每多一个假设，都要拿出证据。', gap: 1.3 },
  /* 18 */ { text: '架构评审也是这把刀：每加一层抽象，先说清为什么非有不可。后来贝叶斯把它算成了数学：复杂模型什么结果都能解释，可每种结果只敢押一点点；押得准的简单模型，赢得更多。' },
  /* 19 */ { text: '剃刀还能用在人身上。别人信的和我不同，先别假设他盲目。更简单的解释是：他的经历和我不一样。', gap: 1.3 },
  /* 20 */ { text: '奥卡姆自己也拿它对付教皇：教廷一层层叠起来的权威，他一层层剃。结果只好逃到皇帝那里，说：你用剑保护我，我用笔保护你。', gap: 1.9 },
  /* 21 */ { text: '回到那头哑牛。阿奎那把亚里士多德和基督教融合成一个大体系，写成《神学大全》，这是经院哲学的顶峰。' },
  /* 22 */ { text: '可是晚年有一天，他突然停笔，说：我所写的一切，和我所见的相比，如同草芥。从此不再写一个字。没人知道他见到了什么。', gap: 1.9 },
  /* 23 */ { text: '这一千年的暗线是：理性被请来为信仰服务，可它一开工就停不下来。先证明上帝，再追问证明的每一步。', gap: 1.3 },
  /* 24 */ { text: '下一讲，笛卡尔。他拿起怀疑论的武器拆掉一切，再从“我思故我在”开始，重新盖起知识的大厦。婢女，要当家了。', gap: 4.3 },
];
const voice = await fetch('timing.json').then(r => r.ok ? r.json() : null).catch(() => null);
// 场景里的 τ 是按“这句话说到第几个字”的比例写的；有配音时用 timing.json 里每小段的起止把它换算成秒（engine.js 的 w）
if (voice && voice.w) SCRIPT.forEach((l, i) => { l.w = voice.w[i]; });
setScript(SCRIPT, voice && voice.durs);
card(1, 4.4, '<h1>中世纪哲学</h1><h2>神学的婢女并不安分</h2><div class="seal">《思想的力量》· 第 7 讲</div>');
card(24, 4.2, '<h1 style="font-size:10vh">下一讲 · 笛卡尔</h1><h2>《思想的力量》· 第 7 讲完</h2>');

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

// ───── 一　神学的婢女 ─────
// 0：课堂上的哑牛
scene(0, 0, {
  chap: '一　神学的婢女', cam: [K(0, -5, 1.05, -1, 3.8), K(0.34, 0, 1, 0, 3.8), K(0.46, 3.4, 0.66, 4.0, 3.0), K(0.6, 3.4, 0.66, 4.0, 3.0), K(0.74, -2, 0.9, -3, 3.6), K(9, -2.4, 0.86, -3, 3.6)],
  build(s) {
    backdrop(s, 0); s.disc(9.8, 0, 0);
    s.prop(P.board(), -1.0, 0, -3.4, 1.5); s.prop(column(3.2), -8.0, 0, -3.0); s.prop(column(3.2), 7.6, 0, -3.6);
    [[-4.6, 0.6, 0x8f8676], [-2.4, 1.6, 0x9a7a52], [-0.4, 0.6, 0xb9ae96]].forEach(([x, z, c], i) => who(s, 'pupil', 1.2, [[0, x, z, 160, 'sit'], [0.26, x, z, 100, 'sitpoint'], [0.5, x, z, 100, 'laugh'], [0.62, x, z, 180, 'sitnod']], { robe: c }));
    const a = aq(s, [[0, 4.4, 1.0, -30, 'sit'], [0.6, 4.4, 1.0, -30, 'sitthink']], 2.0);
    const al = who(s, 'albert', 1.5, [[0, -6.4, -1.4, 30, 'talk'], [0.56, -6.4, -1.4, 60, 'idle'], [0.64, -6.4, -1.4, 70, 'point'], [0.9, -6.4, -1.4, 40, 'talk']]);
    s.label('哑牛', a, 0.4, 9, 'big', 0.7);
    s.label('老师 · 大阿尔伯特', al, 0.72, 9, '', 0.55);
    s.label('巴黎 · 十三世纪', [-1, 8.2, -3], 0.02, 0.3, 'ink');
  },
});
// 1：阿奎那；哲学是神学的婢女
scene(1, 1, {
  chap: '一　神学的婢女', cam: [K(0, -6.4, 0.64, -6.8, 2.3), K(0.2, -6.4, 0.64, -6.8, 2.3), K(0.34, 0, 1, 0, 4.6), K(0.7, 0, 1, 0, 4.6), K(0.8, 3.2, 0.74, 3.5, 3.6), K(9, 3.4, 0.72, 3.5, 3.6)],
  build(s) {
    cloister(s, 0);
    const a = aq(s, [[0, -7.0, 1.4, 20, 'idle'], [0.1, -7.0, 1.4, 20, 'nod'], [0.3, -7.0, 1.4, 30, 'think']], 1.7);
    const th = who(s, 'pope', 1.5, [[0.2, 4.6, 0.8, -40, 'sit'], [0.7, 4.6, 0.8, -40, 'sit'], [0.76, 4.6, 0.8, -60, 'scratch'], [0.9, 4.6, 0.8, -60, 'sigh']], { brow: 'flat' });
    const ph = who(s, 'parm', 1.5, [[0.2, 0.2, 1.4, 70, 'carry'], [0.44, 2.4, 1.2, 70, 'carry'], [0.62, 2.4, 1.2, 70, 'bow'], [0.72, 2.6, 1.2, 70, 'point'], [0.9, 2.6, 1.2, 70, 'talk']]);
    s.label('托马斯·阿奎那 <i>Thomas Aquinas</i>', a, 0.02, 0.3, 'big', 0.7);
    s.label('神学', th, 0.3, 0.72, '', 0.55); s.label('哲学', ph, 0.3, 0.72, 'teal', 0.55);
    s.label('这句凭什么？', ph, 0.76, 9, 'say', 1.5);
    s.dia(T(980, 190, '哲学是神学的婢女', { s: 56 }) + T(980, 252, 'philosophia ancilla theologiae', { s: 38, f: C.soft, it: 1 }), 0.3, 0.72);
  },
});
// 2：招牌镜头，长卷横移：罗马的废墟 → 修道院
scene(2, 2, {
  chap: '一　神学的婢女', cam: [[0, -15, 5.2, 22, -14.5, 2.0, 0], [0.22, -15, 5.2, 22, -14.5, 2.0, 0], [0.56, 1.0, 5.4, 23, 1.2, 2.4, 0], [0.7, 1.4, 6.6, 26, 1.4, 3.6, -1], [9, 1.4, 6.8, 27, 1.4, 3.6, -1]],
  build(s) {
    for (const [x, z, r, h, c] of [[-26, -18, 9, 5, 0x9fc0b0], [-8, -22, 12, 7, 0x86ad9c], [10, -17, 8, 4, 0xb5cdbb], [22, -20, 10, 6, 0x9fc0b0]]) s.prop(hill(r, h, c), x, -0.5, z);
    s.disc(9, -15, 0); s.disc(10.5, 2, 0);
    s.prop(P.ruin(), -15.5, 0, -2.2, 1.3); s.prop(temple(), -20.5, 0, -4.2, 0.9, 0.2); s.prop(P.cloud(0x8a8a92), -15, 8.4, -6, 1.2);
    who(s, 'guard', 1.3, [[0, -13.0, 1.0, 90, 'sigh'], [0.14, -13.0, 1.0, 90, 'walk'], [0.3, -8.0, 1.2, 90, 'walk', { vis: false }]]);
    for (const [x, z, k] of [[-7.5, -3, 1.4], [-5.5, -4.5, 1.1], [9.5, -3.4, 1.5]]) s.prop(pine(k), x, 0, z);
    s.prop(P.church(), 1.4, 0, -3.6, 1.15); s.prop(P.stoa(4, 2.0), 4.6, 0, -2.6, 0.8); s.prop(P.table(), -2.8, 0, 0.6, 0.9); s.prop(P.pile(3), -2.8, 0.74, 0.6, 0.9);
    who(s, 'monk', 1.35, [[0, -2.8, -0.5, 0, 'write']]);
    who(s, 'monk', 1.35, [[0, 4.4, 0.6, -30, 'pray']], { robe: 0x4a4038, hatc: 0x4a4038 });
    who(s, 'parm', 1.4, [[0.4, -9, 1.6, 90, 'walk'], [0.62, -0.2, 1.4, 90, 'walk'], [0.68, 0.6, 1.4, 20, 'idle'], [0.84, 0.6, 1.4, 20, 'scratch']]);
    s.label('罗马帝国', [-12.5, 6.0, -2], 0.02, 0.1, 'ink big');
    s.dia(BX(560, 215, 250, 100, '信仰', { f: C.red, s: 58 }) + T(800, 215, '？', { s: 76, f: C.red }) + BX(1040, 215, 250, 100, '理性', { f: C.teal, s: 58 }), 0.72, 9);
  },
});
// 3：奥古斯丁对阿伯拉尔
scene(3, 3, {
  chap: '一　神学的婢女', cam: DRIFT(-0.7, 0.7),
  build(s) {
    side(s, 0);
    who(s, 'august', 1.4, [[0, -9.3, 1.0, 40, 'talk'], [0.2, -9.3, 1.0, 40, 'pray'], [0.7, -9.3, 1.0, 40, 'idle']]);
    who(s, 'abelard', 1.4, [[0, 9.3, 1.0, -40, 'idle'], [0.3, 9.3, 1.0, -40, 'talk'], [0.5, 9.3, 1.0, -40, 'point'], [0.78, 9.3, 1.0, -40, 'sigh']]);
    s.dia(T(430, 180, '奥古斯丁', { s: 54 }) + T(430, 236, '354—430', { s: 36, f: C.soft }) + BX(250, 340, 190, 92, '信仰', { f: C.red, s: 52 }) + AR(355, 340, 505, 340, { sw: 7 }) + BX(610, 340, 190, 92, '理解', { f: C.teal, s: 52 }) + T(430, 440, 'credo ut intelligam', { s: 38, f: C.soft, it: 1 }), 0.04, 9, { draw: 0.08 });
    s.dia(T(1170, 180, '阿伯拉尔', { s: 54 }) + T(1170, 236, '十二世纪', { s: 36, f: C.soft }) + BX(990, 340, 190, 92, '理解', { f: C.teal, s: 52 }) + AR(1095, 340, 1245, 340, { sw: 7 }) + BX(1350, 340, 190, 92, '信仰', { f: C.red, s: 52 }), 0.32, 9, { draw: 0.08 });
    s.dia(PA('M1170 520 c-40 -30 -44 -70 -10 -104 c4 30 20 36 30 20 c-6 -40 16 -66 40 -80 c-8 44 44 64 30 124 c-10 36 -60 56 -90 40 z', { f: '#d9643a', sw: 5 }) + PA('M1182 520 c-16 -16 -14 -40 6 -56 c2 20 22 22 20 44 c-2 12 -14 16 -26 12 z', { f: '#f6d04a', sw: 0, st: 'none' }) + T(1300, 480, '两次定罪', { s: 40, f: C.red, a: 'start' }), 0.8, 9);
  },
});
// 4：我的看法：信任的链条许不许追问
scene(4, 4, {
  chap: '一　神学的婢女', cam: DRIFT(0.7, -0.7),
  build(s) {
    side(s, 1);
    stu(s, [[0, -9.3, 1.0, 40, 'talk'], [0.24, -9.3, 1.0, 40, 'lookup'], [0.56, -9.3, 1.0, 40, 'point'], [0.8, -9.3, 1.0, 40, 'talk']], 1.4);
    who(s, 'abelard', 1.35, [[0, 9.3, 1.0, -40, 'idle'], [0.1, 9.3, 1.0, -40, 'nod'], [0.7, 9.3, 1.0, -40, 'nod']]);
    s.dia(G(PA('M-90 0 q10 -16 60 -16 h70 q40 4 50 16 q-10 12 -50 16 h-70 q-50 0 -60 -16 z', { f: C.paper, sw: 5 }) + PA('M-20 -14 l-36 -52 h26 l56 52 z M-20 14 l-36 52 h26 l56 -52 z M-76 -10 l-18 -28 h16 l22 28 z', { f: '#9aa6ad', sw: 5 }), 'translate(0 0)'), 0.2, 0.56, { upd: (tau, t, g) => { const k = sst(0.2, 0.54, tau); g.setAttribute('transform', `translate(${760 + 700 * k} ${300 - 70 * Math.sin(k * 3.14)})`); } });
    const chain = (y, c, names) => names.map((n, i) => BX(560 + i * 250, y, 200, 84, n, { s: 40, st: c, tc: c })).join('') + [0, 1].map(i => LN(660 + i * 250, y, 710 + i * 250, y, { st: c, sw: 7 })).join('');
    s.dia(T(300, 330, '科学', { s: 46 }) + chain(330, C.teal, ['可重复', '可查证', '可推翻']) + tick(1270, 330, 1.3) + T(1340, 330, '许追问', { s: 42, f: C.teal, a: 'start' }), 0.6, 9, { draw: 0.08 });
    s.dia(T(300, 470, '盲信', { s: 46 }) + chain(470, C.grey, ['不许问', '不许查', '不许错']) + lock(1270, 462) + T(1340, 470, '链条封死', { s: 42, f: C.red, a: 'start' }), 0.76, 9, { draw: 0.08 });
  },
});

// ───── 二　证明上帝 ─────
// 5：安瑟伦下定义
scene(5, 5, {
  chap: '二　证明上帝', cam: [K(0, 0, 1.05, 0, 3.0, 1.7), K(0.3, 0, 1, 0, 4.8), K(0.46, 0.6, 0.72, 0.6, 3.8), K(0.56, 0.6, 0.72, 0.6, 3.8), K(0.66, 0, 1, 0, 4.8), K(9, 0, 0.95, 0, 4.8)],
  build(s) {
    cloister(s, 1);
    s.prop(P.table(), 0.6, 0, 1.0, 1.0); s.prop(P.scroll(), 0.6, 0.92, 1.1, 1.6, 0.3);
    const an = who(s, 'anselm', 1.6, [[0, 0.6, -0.2, 0, 'think'], [0.36, 0.6, -0.2, 0, 'pray'], [0.56, 0.6, -0.2, 0, 'cheer'], [0.66, 0.6, -0.2, 0, 'write']]);
    stu(s, [[0, 7.6, 1.4, -50, 'idle'], [0.6, 7.6, 1.4, -50, 'think']], 1.3);
    s.prop(P.sun(), 0.6, 5.2, -1.5, 0.5, 0, (tau, t, o) => { const k = sst(0.5, 0.58, tau); o.visible = k > 0.01; o.scale.setScalar(0.5 * k); o.rotation.z = t * 0.5; });
    s.label('安瑟伦 <i>Anselm</i> · 十一世纪', an, 0.28, 0.6, '', 0.6);
    s.dia(T(960, 180, '本体论证明', { s: 54 }) + T(960, 236, 'ontological argument', { s: 36, f: C.soft, it: 1 }), 0.14, 0.56);
    s.dia(R(900, 215, 1080, 130, { f: C.ink }) + T(900, 217, '上帝 ＝ ' + `<tspan fill="#f6d98a">无法设想更伟大的存在</tspan>`, { s: 56, f: C.paper, halo: null }), 0.58, 9);
  },
});
// 6：从定义推出存在
scene(6, 6, {
  chap: '二　证明上帝', cam: ZOOM(),
  build(s) {
    side(s, 0);
    who(s, 'anselm', 1.4, [[0, -9.3, 1.0, 40, 'talk'], [0.5, -9.3, 1.0, 40, 'point'], [0.8, -9.3, 1.0, 40, 'cheer']]);
    stu(s, [[0, 9.3, 1.0, -40, 'idle'], [0.5, 9.3, 1.0, -40, 'think'], [0.8, 9.3, 1.0, -40, 'scratch']], 1.35);
    s.dia(PA('M360 330 a120 90 0 1 1 240 0 a120 90 0 1 1 -240 0 M420 440 a14 14 0 1 1 1 0 M392 478 a9 9 0 1 1 1 0', { f: C.paper, sw: 5 }) + T(480, 330, '只在脑子里', { s: 40, halo: null }) + T(800, 330, '＜', { s: 90, f: C.red }) + BX(1120, 330, 330, 150, '也在现实里', { s: 44, f: '#f6e7b8', tc: C.ink }), 0.04, 9, { draw: 0.08 });
    s.dia(AR(800, 430, 800, 500, { sw: 7 }) + BX(800, 560, 620, 96, '最伟大的，必须真的存在', { f: C.teal, s: 46 }), 0.44, 9);
    s.dia(T(1180, 180, '定义 → 逻辑 → 存在', { s: 46, f: C.soft }), 0.64, 9);
  },
});
// 7：手稿丢了两次；高尼罗的岛
scene(7, 7, {
  chap: '二　证明上帝', cam: [K(0, -3, 0.7, -3, 3.0), K(0.36, -3, 0.7, -3, 3.0), K(0.54, 0.3, 1, 0.3, 4.6), K(9, 0.3, 0.95, 0.3, 4.6)],
  build(s) {
    cloister(s, 1);
    s.prop(P.table(), -3.0, 0, 1.0, 1.0);
    [0.02, 0.14].forEach((t, i) => s.prop(P.scroll(), -3.5 + i * 0.9, 0.95, 1.1, 1.6, 0.3, (tau, tt, o) => { const k = sst(t + 0.06, t + 0.12, tau); o.visible = k < 0.99; o.position.y = 0.95 + k * 3; o.rotation.z = k * 4; }));
    s.prop(sized(P.wax(), 1.0), -3.0, 0.88, 1.0, 1.0, 0, pop(0.3, 0.36));
    const an = who(s, 'anselm', 1.55, [[0, -3.0, -0.2, 0, 'write'], [0.1, -3.0, -0.2, 0, 'scratch'], [0.22, -3.0, -0.2, 0, 'sigh'], [0.32, -3.0, -0.2, 0, 'hold'], [0.5, -3.0, -0.2, 40, 'idle'], [0.9, -3.0, -0.2, 40, 'talk']]);
    const ga = who(s, 'gaunilo', 1.5, [[0.4, 9.5, 1.4, -90, 'walk'], [0.54, 3.6, 1.4, -70, 'point'], [0.7, 3.6, 1.4, -70, 'talk'], [0.9, 3.6, 1.4, -70, 'laugh']]);
    s.label('丢了', [-3.2, 4.6, 1], 0.08, 0.3, 'red'); s.label('蜡板', [-3.0, 3.4, 1], 0.34, 0.5, '');
    s.label('高尼罗 <i>Gaunilo</i>', ga, 0.52, 0.72, 'big', 0.6);
    s.dia(PA('M780 300 q200 -60 400 0 q-200 50 -400 0 z', { f: '#8fc0d0', sw: 5 }) + PA('M880 290 q100 -70 200 0 z', { f: '#e6c66a', sw: 5 }) + PA('M980 262 v-80 M980 182 q-50 -20 -70 10 M980 182 q50 -24 74 6 M980 182 q-10 -50 -50 -50 M980 182 q14 -46 54 -40', { sw: 6, st: '#5f8a52' }) + T(1290, 250, '最完美的岛？', { s: 50, f: C.red }), 0.72, 9, { draw: 0.1 });
  },
});
// 8：康德：存在不是属性；文档和生产环境
scene(8, 8, {
  chap: '二　证明上帝', cam: DRIFT(-0.7, 0.7),
  build(s) {
    side(s, 1);
    who(s, 'kant', 1.4, [[0, -9.3, 1.0, 40, 'talk'], [0.26, -9.3, 1.0, 40, 'point'], [0.6, -9.3, 1.0, 40, 'idle']]);
    stu(s, [[0, 9.3, 1.0, -40, 'idle'], [0.36, 9.3, 1.0, -40, 'talk'], [0.7, 9.3, 1.0, -40, 'point']], 1.35);
    s.dia(T(440, 180, '康德 ' + en('Kant'), { s: 54 }) + R(440, 330, 400, 190, { f: C.paper, sw: 5, r: 10 }) + T(330, 290, '属性', { s: 36, f: C.soft }) + ['全知', '全能', '全善'].map((n, i) => T(330 + i * 110, 350, n, { s: 38, halo: null })).join(''), 0.04, 9);
    s.dia(BX(440, 490, 190, 80, '存在', { s: 44, f: '#e6e2d8', tc: C.soft, r: 40 }) + PA('M440 448 V428', { st: C.red, sw: 6 }) + cross(440, 426, 1.1), 0.2, 9);
    s.dia(R(1010, 330, 210, 250, { f: C.paper, sw: 5, r: 8 }) + [0, 1, 2, 3].map(i => LN(940, 270 + i * 40, 1080 - (i == 3 ? 60 : 0), 270 + i * 40, { st: C.grey, sw: 5 })).join('') + T(1010, 500, '设计文档', { s: 40 }) + T(1190, 330, '≠', { s: 80, f: C.red }) + [0, 1, 2].map(i => R(1370, 260 + i * 70, 200, 56, { f: '#3a4a5a', sw: 5, r: 6 }) + CI(1300, 260 + i * 70, 8, { f: '#7fd0a0', st: 'none', sw: 0 })).join('') + T(1370, 500, '生产环境', { s: 40 }), 0.5, 9, { draw: 0.08 });
  },
});
// 9：阿奎那的五路证明
scene(9, 9, {
  chap: '二　证明上帝', cam: DRIFT(0.8, -0.8),
  build(s) {
    side(s, 0);
    aq(s, [[0, -9.3, 1.0, 40, 'talk'], [0.3, -9.3, 1.0, 40, 'point'], [0.7, -9.3, 1.0, 40, 'idle']], 1.5);
    stu(s, [[0, 9.3, 1.0, -40, 'idle'], [0.6, 9.3, 1.0, -40, 'write']], 1.35);
    [0, 1, 2, 3].forEach(i => s.dia(BX(1290 - i * 210, 300, 130, 84, i ? '因' : '果', { s: 46, f: i ? C.paper : '#e6e2d8' }) + AR(1210 - i * 210, 300, 1160 - i * 210, 300, { sw: 6 }), 0.22 + i * 0.07, 9));
    s.dia(T(510, 300, '……', { s: 50, f: C.soft }), 0.46, 0.66);
    s.dia(BX(420, 300, 240, 110, '第一因', { f: '#e6b93c', tc: C.ink, s: 54 }), 0.66, 9);
    s.dia(T(980, 180, '五路证明 ' + en('Five Ways'), { s: 54 }), 0.6, 9);
    ['运动', '因果', '偶然', '等级', '目的'].forEach((n, i) => s.dia(BX(480 + i * 160, 450, 136, 66, n, { s: 38, f: '#e6e2d8', tc: C.soft, r: 33 }), 0.68 + i * 0.03, 9));
  },
});
// 10：第一因凭什么就是上帝
scene(10, 10, {
  chap: '二　证明上帝', cam: ZOOM(),
  build(s) {
    side(s, 1);
    stu(s, [[0, -9.3, 1.0, 40, 'talk'], [0.16, -9.3, 1.0, 40, 'point'], [0.6, -9.3, 1.0, 40, 'talk']], 1.4);
    aq(s, [[0, 9.3, 1.0, -40, 'idle'], [0.3, 9.3, 1.0, -40, 'think'], [0.8, 9.3, 1.0, -40, 'scratch']], 1.5);
    s.dia(BX(420, 330, 240, 110, '第一因', { f: '#e6b93c', tc: C.ink, s: 54 }) + T(620, 330, '＝', { s: 70 }) + T(700, 330, '？', { s: 80, f: C.red }), 0.04, 9);
    [['上帝', 0.2, 210], ['宇宙本身', 0.36, 330], ['物理定律', 0.46, 450]].forEach(([n, t, y]) => s.dia(AR(760, 330, 900, y, { sw: 6 }) + BX(1080, y, 320, 88, n, { s: 46 }), t, 9, { draw: 0.06 }));
    s.dia(BX(800, 590, 640, 90, '起名 ≠ 证明', { f: C.ink, s: 50 }), 0.66, 9);
  },
});

// ───── 三　共相之争 ─────
// 11：一匹匹马，和“马”
scene(11, 11, {
  chap: '三　共相之争', cam: [K(0, -6.4, 0.58, -5.8, 2.2), K(0.4, 5.4, 0.58, 5.6, 2.2), K(0.54, 0, 1, 0, 4.9), K(9, 0, 0.95, 0, 4.9)],
  build(s) {
    backdrop(s, 2); s.disc(9.8, 0, 0);
    [[-5.6, 0.4, 0x9a6a44, 1.5, 1.2], [0, -0.6, 0xe6dfcf, 1.7, 1.6], [5.4, 0.6, 0x4a4038, 1.4, 2.0]].forEach(([x, z, c, k, ry]) => s.prop(P.horse(c, k), x, 0, z, 1, ry, grazing));
    for (const [x, z] of [[-3, -3], [3, -2.6], [7.6, -2]]) s.prop(P.flower(0xd8a634), x, 0, z, 0.9);
    stu(s, [[0, 8.2, 1.6, -60, 'idle'], [0.44, 8.2, 1.6, -60, 'lookup'], [0.7, 8.2, 1.6, -60, 'scratch']], 1.3);
    s.dia(T(980, 180, '共相 ' + en('universals'), { s: 54 }), 0.36, 0.62);
    s.dia(DASH(800, 250, 110) + T(800, 250, '马', { s: 110 }) + [-460, 0, 460].map(dx => LN(800 + dx * 0.24, 350, 800 + dx * 0.8, 470, { st: C.grey, sw: 4 })).join('') + T(980, 190, '？', { s: 80, f: C.red }), 0.66, 9, { draw: 0.1 });
  },
});
// 12：三派
scene(12, 12, {
  chap: '三　共相之争', cam: DRIFT(-0.7, 0.7),
  build(s) {
    side(s, 0);
    who(s, 'plato', 1.4, [[0, -9.3, 1.0, 40, 'point'], [0.3, -9.3, 1.0, 40, 'idle']]);
    who(s, 'ockham', 1.4, [[0, 9.3, 1.0, -40, 'idle'], [0.3, 9.3, 1.0, -40, 'talk'], [0.7, 9.3, 1.0, -40, 'idle']]);
    const ic = [
      (x, y) => T(x, y - 20, '马', { s: 60, f: '#b8843e', halo: null }) + PA(`M${x - 60} ${y + 30} h120`, { sw: 4, st: C.grey }) + [-40, 0, 40].map(d => CI(x + d, y + 62, 13, { f: C.earth, sw: 4 })).join(''),
      (x, y) => G(R(0, -18, 110, 54, { f: '#f6e7b8', sw: 4, r: 6 }) + T(0, -16, '马', { s: 38, halo: null }), `translate(${x} ${y}) rotate(-8)`) + [-40, 0, 40].map(d => CI(x + d, y + 62, 13, { f: C.earth, sw: 4 })).join(''),
      (x, y) => PA(`M${x - 62} ${y} a62 50 0 1 1 124 0 a62 50 0 1 1 -124 0`, { f: C.paper, sw: 4 }) + T(x, y + 2, '马', { s: 46, halo: null }) + CI(x - 44, y + 62, 9, { f: C.paper, sw: 4 }),
    ];
    [['实在论', 'realism', '真实存在', C.red, 0.02], ['唯名论', 'nominalism', '只是名字', C.teal, 0.3], ['概念论', 'conceptualism', '在人心里', C.blue, 0.64]].forEach(([n, e, a, c, t], i) => { const x = 360 + i * 440; s.dia(R(x, 400, 380, 430, { r: 12, sw: 5, st: c }) + R(x, 235, 380, 100, { f: c, st: c, sw: 5, r: 12 }) + T(x, 237, n, { s: 54, f: C.paper, halo: null }) + T(x, 318, e, { s: 34, f: C.soft, it: 1, halo: null }) + ic[i](x, 420) + T(x, 560, a, { s: 48, f: c, halo: null }), t, 9); });
  },
});
// 13：程序员的类型之争
scene(13, 13, {
  chap: '三　共相之争', cam: ZOOM(),
  build(s) {
    side(s, 1);
    stu(s, [[0, -9.3, 1.0, 40, 'talk'], [0.3, -9.3, 1.0, 40, 'point'], [0.7, -9.3, 1.0, 40, 'talk']], 1.4);
    who(s, 'scientist', 1.35, [[0, 9.3, 1.0, -40, 'idle'], [0.56, 9.3, 1.0, -40, 'talk'], [0.8, 9.3, 1.0, -40, 'point']]);
    s.dia(T(1000, 175, '类型 ≈ 共相', { s: 52 }), 0.1, 9);
    s.dia(T(450, 260, '强类型', { s: 46, f: C.red }) + R(450, 420, 420, 230, { f: C.paper, sw: 6, r: 10, st: C.red }) + R(450, 335, 420, 60, { f: C.red, st: C.red, sw: 6, r: 10 }) + T(450, 337, '类型：马', { s: 40, f: C.paper, halo: null }) + [0, 1, 2].map(i => CI(340 + i * 110, 440, 30, { f: '#f6e7b8', sw: 5 })).join('') + T(450, 510, '先有类型，再有值', { s: 34, f: C.soft, halo: null }), 0.24, 9, { draw: 0.08 });
    s.dia(T(1150, 260, '动态语言', { s: 46, f: C.teal }) + [0, 1, 2].map(i => CI(1040 + i * 110, 440, 30, { f: '#f6e7b8', sw: 5 })).join('') + `<rect x="960" y="380" width="380" height="120" rx="14" fill="none" stroke="${C.teal}" stroke-width="5" stroke-dasharray="16 12"/>` + G(R(0, 0, 150, 52, { f: C.teal, st: C.teal, sw: 4, r: 6 }) + T(0, 2, '标签：马', { s: 32, f: C.paper, halo: null }), 'translate(1300 372) rotate(10)') + T(1150, 545, '只有值是真的', { s: 34, f: C.soft, halo: null }), 0.6, 9, { draw: 0.08 });
  },
});
// 14：唯名论推开科学的门
scene(14, 14, {
  chap: '三　共相之争', cam: [K(0, -4.4, 0.72, -4.2, 3.0), K(0.26, -1, 0.76, -0.6, 3.4), K(0.36, 0, 1, 0, 4.9), K(0.7, 0, 1, 0, 4.9), K(0.86, 4.6, 0.76, 5.6, 4.2), K(9, 4.8, 0.74, 5.6, 4.2)],
  build(s) {
    backdrop(s, 2); s.disc(9.8, 0, 0);
    [[-5.8, -0.4, 0x9a6a44, 1.4, 1.2], [-2.6, 0.8, 0xe6dfcf, 1.5, 1.8]].forEach(([x, z, c, k, ry]) => s.prop(P.horse(c, k), x, 0, z, 1, ry, grazing));
    who(s, 'ockham', 1.5, [[0, 1.2, 1.2, -90, 'idle'], [0.3, 1.2, 1.2, -90, 'scope'], [0.5, 1.2, 1.2, -90, 'write'], [0.7, 1.2, 1.2, 60, 'point']]);
    s.prop(build(b => b.box(0xcfc6ae, 0.5, 4.4, 0.8, -1.3, 2.2, 0).box(0xcfc6ae, 0.5, 4.4, 0.8, 1.3, 2.2, 0).box(0xb9b09a, 3.4, 0.6, 0.9, 0, 4.6, 0)), 6.6, 0, -1.6, 1.0);
    s.prop(build(b => b.box(0x6a4a34, 2.1, 4.0, 0.16, 1.05, 2.0, 0)), 5.5, 0, -1.2, 1.0, 0, (tau, t, o) => { o.rotation.y = -0.5 * sst(0.74, 0.92, tau); });
    s.prop(P.beam(), 6.6, 0, -2.6, 0.7, 0, (tau, t, o) => { o.visible = tau > 0.8; });
    [0, 1, 2].forEach(i => s.dia(BX(480 + i * 300, 215, 210, 88, ['观察', '归纳', '规律'][i], { s: 48, f: i == 2 ? C.teal : C.paper }) + (i < 2 ? AR(595 + i * 300, 215, 665 + i * 300, 215, { sw: 7 }) : ''), 0.36 + i * 0.1, 0.8));
    s.label('现代科学', [6.6, 6.6, -1.6], 0.82, 9, 'teal big');
  },
});

// ───── 四　奥卡姆剃刀 ─────
// 15：奥卡姆和他的剃刀：头一个剃掉的就是“马”
scene(15, 15, {
  chap: '四　奥卡姆剃刀', cam: [K(0, 5, 0.8, 4, 3.0), K(0.24, 2.4, 0.74, 2.4, 2.8), K(0.4, 0, 1, 0, 4.7), K(9, 0, 0.95, 0, 4.7)],
  build(s) {
    backdrop(s, 2); s.disc(9.8, 0, 0);
    [[-5.8, -1.6, 0x9a6a44, 1.4, 1.2], [-2.6, -0.6, 0xe6dfcf, 1.5, 1.8]].forEach(([x, z, c, k, ry]) => s.prop(P.horse(c, k), x, 0, z, 1, ry, grazing));
    const oc = who(s, 'ockham', 1.6, [[0, 8.6, 0, -90, 'walk'], [0.2, 2.6, 0, -90, 'walk'], [0.26, 2.4, 0, -30, 'idle'], [0.36, 2.4, 0, -30, 'hold'], [0.74, 2.4, 0, -60, 'hold'], [0.82, 2.4, 0, -60, 'strike'], [0.94, 2.4, 0, -30, 'idle']]);
    s.label('奥卡姆 <i>William of Ockham</i>', oc, 0.06, 0.34, 'big', 0.7);
    s.dia(T(1080, 180, '奥卡姆剃刀 ' + en("Ockham's razor"), { s: 54 }), 0.4, 9);
    s.dia(DASH(500, 300, 110) + T(500, 300, '马', { s: 110 }) + T(500, 450, '多出来的实体', { s: 38, f: C.soft }), 0.66, 9, { draw: 0.08 });
    s.dia(razor(0, 0, 1.3, -60), 0.8, 0.95, { upd: (tau, t, g) => { const k = sst(0.8, 0.9, tau); g.setAttribute('transform', `translate(${760 - 330 * k} ${150 + 260 * k})`); } });
    s.dia(LN(380, 190, 620, 410, { st: C.red, sw: 9 }), 0.88, 9, { draw: 0.04 });
  },
});
// 16：地是湿的：雨，还是雨加一条龙
const wetYard = (s) => {
  backdrop(s, 1); s.disc(9.8, 0, 0);
  s.prop(P.house(0x8a6a58), -6.6, 0, -2.8, 2.2, 0.3); s.prop(P.olive(1.3), 7.4, 0, -2.6);
  for (const [x, z, k] of [[-2.4, 1.6, 1.3], [0.2, 0.2, 0.9], [2.6, 1.8, 1.1], [-0.6, 2.8, 0.7], [4.6, 0.4, 0.8]]) s.prop(P.puddle(), x, 0, z, k);
};
const card2 = (x, title, dragon) => R(x, 300, 420, 230, { f: C.paper, sw: 5, r: 12 }) + T(x, 220, title, { s: 40, f: C.soft, halo: null }) + G(PA('M-46 0 a26 26 0 0 1 20 -42 a34 34 0 0 1 62 6 a24 24 0 0 1 4 46 h-74 a22 22 0 0 1 -12 -10 z', { f: '#dfe6e0', sw: 4 }) + PA('M-30 26 l-8 22 M-4 26 l-8 22 M22 26 l-8 22', { st: '#6fa6c0', sw: 5 }), `translate(${dragon ? x - 100 : x} 310)`) + (dragon ? T(x, 318, '＋', { s: 54, halo: null }) + T(x + 104, 318, '龙', { s: 86, f: '#5f8a52', halo: null }) : '');
scene(16, 16, {
  chap: '四　奥卡姆剃刀', cam: [K(0, -1.4, 0.6, -1.4, 1.8), K(0.12, -1.4, 0.6, -1.4, 1.8), K(0.24, 0, 1, 0, 4.9), K(9, 0, 0.95, 0, 4.9)],
  build(s) {
    wetYard(s);
    stu(s, [[0, -4.6, 1.2, 70, 'idle'], [0.08, -4.6, 1.2, 70, 'scratch'], [0.2, -4.6, 0.6, 40, 'walk'], [0.26, -4.4, -0.2, 40, 'think'], [0.5, -4.4, -0.2, 60, 'lookup'], [0.7, -4.4, -0.2, 60, 'scratch'], [0.9, -4.4, -0.2, 40, 'nod']], 1.5);
    s.prop(P.dragon(), 0, 3.7, -1, 1.2, 0, (tau, t, o) => { const k = sst(0.44, 0.58, tau), q = sst(0.94, 1.0, tau); o.visible = k > 0.01 && q < 0.99; o.position.x = 16 - 14.5 * k + 18 * q; o.position.y = 3.7 + 3 * q; o.children.forEach((m, i) => { m.position.y = Math.sin(t * 3 - i * 0.7) * 0.45; }); });
    s.dia(card2(520, '解释一', false), 0.22, 9);
    s.dia(card2(1080, '解释二', true), 0.4, 9);
    s.dia(razor(0, 0, 1.2, -60), 0.88, 9.9, { upd: (tau, t, g) => { const k = sst(0.88, 0.95, tau); g.setAttribute('transform', `translate(${1330 - 60 * k} ${190 + 160 * k})`); } });
    s.dia(LN(1120, 250, 1250, 380, { st: C.red, sw: 9 }), 0.93, 9, { draw: 0.03 });
  },
});
// 17：爪印出现，龙要请回来：举证责任
scene(17, 17, {
  chap: '四　奥卡姆剃刀', cam: [K(0, 0, 1, 0, 4.9), K(0.2, 0, 1, 0, 4.9), K(0.3, 3.2, 0.56, 3.2, 1.4), K(0.46, 3.2, 0.56, 3.2, 1.4), K(0.58, 0, 1, 0, 4.9), K(9, 0, 0.95, 0, 4.9)],
  build(s) {
    wetYard(s);
    stu(s, [[0, -4.4, -0.2, 40, 'talk'], [0.22, -4.4, -0.2, 80, 'point'], [0.3, -2.0, 0.8, 80, 'run'], [0.36, 0.6, 1.6, 80, 'crouch'], [0.5, 0.6, 1.6, 30, 'lookup'], [0.56, 0.2, 0.8, 30, 'walk'], [0.62, -0.4, -0.2, 30, 'talk'], [0.8, -0.4, -0.2, 30, 'point']], 1.5);
    [[3.2, 1.2, 1.6, 0.2], [5.4, 2.4, 1.3, -0.3]].forEach(([x, z, k, ry], i) => s.prop(sized(P.claw(), k), x, 0, z, k, ry, pop(0.2 + i * 0.03, 0.26 + i * 0.03)));
    s.prop(P.dragon(), 0, 3.7, -1, 1.2, 0, (tau, t, o) => { const k = sst(0.46, 0.6, tau); o.visible = k > 0.01; o.position.x = 16 - 14 * k; o.children.forEach((m, i) => { m.position.y = Math.sin(t * 3 - i * 0.7) * 0.45; }); });
    s.dia(card2(480, '解释二', true) + tick(730, 300, 1.6), 0.56, 9);
    s.dia(BX(1140, 300, 560, 190, '', { f: C.ink }) + T(1140, 262, '举证责任', { s: 60, f: '#f6d98a', halo: null }) + T(1140, 338, '多一个假设，多一份证据', { s: 40, f: C.paper, halo: null }), 0.7, 9);
    s.label('爪印！', [4.2, 2.6, 1.6], 0.3, 0.5, 'red');
  },
});
// 18：架构评审；贝叶斯的轮盘
scene(18, 18, {
  chap: '四　奥卡姆剃刀', cam: DRIFT(0.7, -0.7),
  build(s) {
    side(s, 1);
    stu(s, [[0, -9.3, 1.0, 40, 'talk'], [0.2, -9.3, 1.0, 40, 'point'], [0.6, -9.3, 1.0, 40, 'idle']], 1.4);
    who(s, 'scientist', 1.35, [[0, 9.3, 1.0, -40, 'idle'], [0.36, 9.3, 1.0, -40, 'talk'], [0.6, 9.3, 1.0, -40, 'point']]);
    s.dia(T(400, 180, '架构评审', { s: 48 }) + BX(400, 270, 300, 70, '应用', { s: 38 }) + `<rect x="250" y="335" width="300" height="70" rx="8" fill="none" stroke="${C.red}" stroke-width="5" stroke-dasharray="14 10"/>` + T(400, 372, '新抽象层？', { s: 36, f: C.red }) + BX(400, 470, 300, 70, '存储', { s: 38 }), 0.03, 9, { draw: 0.08 });
    const row = (y, name, n, c) => T(700, y, name, { s: 40, a: 'start' }) + Array.from({ length: 10 }, (_, i) => R(920 + i * 62, y, 54, 96, { f: C.paper, sw: 3, r: 4 }) + (i < n ? [...Array(n == 1 ? 6 : 1)].map((_, k) => `<ellipse cx="${920 + i * 62}" cy="${y + 32 - k * 12}" rx="21" ry="8" fill="${c}" stroke="${C.ink}" stroke-width="2.5"/>`).join('') : '')).join('');
    s.dia(T(1180, 180, '贝叶斯 ' + en('Bayes'), { s: 48 }), 0.32, 9);
    s.dia(row(300, '复杂模型', 10, '#9aa6ad'), 0.46, 9); s.dia(row(430, '简单模型', 1, '#e6b93c'), 0.76, 9);
    s.dia(`<rect x="888" y="240" width="64" height="250" rx="8" fill="none" stroke="${C.red}" stroke-width="6"/>` + T(920, 540, '开出这一格', { s: 38, f: C.red }), 0.84, 9);
  },
});
// 19：剃刀用在人身上
scene(19, 19, {
  chap: '四　奥卡姆剃刀', cam: [K(0, -4.5, 0.95, 0, 4.9), K(1.1, 4.5, 0.95, 0, 4.9)],
  build(s) {
    backdrop(s, 0); s.disc(9.6, 0, 0); s.prop(P.church(), -7.0, 0, -3.4, 0.9); s.prop(P.olive(1.3), 7.2, 0, -2.6);
    stu(s, [[0, -3.2, 0, 60, 'idle'], [0.2, -3.2, 0, 60, 'think'], [0.6, -3.2, 0, 60, 'nod'], [0.86, -3.2, 0, 60, 'bow']], 1.5);
    who(s, 'monk', 1.5, [[0, 3.2, 0, -60, 'pray'], [0.86, 3.2, 0, -60, 'bow']]);
    s.dia(BX(560, 215, 380, 96, '他盲目', { s: 48, f: '#e6e2d8', tc: C.soft }), 0.3, 9);
    s.dia(LN(400, 215, 720, 215, { st: C.red, sw: 7 }), 0.5, 9, { draw: 0.06 });
    s.dia(BX(1060, 215, 440, 96, '经历不一样', { s: 48, f: C.teal }) + tick(1330, 215, 1.4), 0.7, 9);
  },
});
// 20：他拿剃刀对付教皇，逃到皇帝那里
scene(20, 20, {
  chap: '四　奥卡姆剃刀', cam: [K(0, -3.6, 0.78, -4.4, 3.6), K(0.46, -3.6, 0.78, -4.4, 3.6), K(0.66, 3.6, 0.8, 4.4, 3.6), K(0.74, 3.6, 0.8, 4.4, 3.6), K(0.84, 0, 1, 0, 4.4), K(9, 0, 0.95, 0, 4.4)],
  build(s) {
    backdrop(s, 1); s.disc(9.8, 0, 0);
    s.prop(P.church(), -8.0, 0, -3.2, 0.95); s.prop(P.tower(), 7.6, 0, -3.2, 0.8); s.prop(P.tent(0xb9a6c9), 5.0, 0, -2.6, 1.8, -0.3);
    [0, 1, 2, 3].forEach(i => s.prop(box3([0xd8a634, 0x7a4e9a, 0xd8a634, 0x7a4e9a][i], 1.9 - i * 0.2, 0.7, 1.2), -6.2, 2.1 - i * 0.7 + (3 - i) * 0, -0.4, 1, 0, (tau, t, o) => { const y0 = (3 - i) * 0.7; const k = sst(0.22 + i * 0.07, 0.3 + i * 0.07, tau); o.position.set(-6.2 - k * (2 + i * 0.6), y0 * (1 - k), -0.4 + k * 1.2); o.rotation.z = k * 2; o.visible = k < 0.98; }));
    const po = who(s, 'pope', 1.5, [[0, -4.2, 0.6, 70, 'point'], [0.2, -4.2, 0.6, 70, 'idle'], [0.4, -4.2, 0.6, 70, 'strike'], [0.6, -4.2, 0.6, 80, 'point'], [0.8, -4.2, 0.6, 80, 'sigh']]);
    who(s, 'ockham', 1.6, [[0, -1.6, 1.2, -80, 'hold'], [0.2, -2.0, 1.2, -80, 'strike'], [0.46, -2.0, 1.2, -80, 'strike'], [0.5, -1.4, 1.2, 90, 'run'], [0.66, 3.0, 1.2, 90, 'run'], [0.7, 3.4, 1.2, 60, 'bow'], [0.8, 3.4, 1.2, 60, 'write']]);
    const em = who(s, 'tyrant', 1.55, [[0, 6.0, 0.6, -70, 'idle'], [0.66, 6.0, 0.6, -70, 'idle'], [0.74, 6.0, 0.6, -70, 'guard']], { brow: 'flat', wp: 'sword' });
    s.label('教皇', po, 0.06, 0.5, '', 0.55); s.label('皇帝', em, 0.64, 9, '', 0.55);
    s.label('教廷的权威', [-6.2, 4.4, -0.4], 0.12, 0.3, 'ink');
    s.dia(PA('M690 250 l150 -90 l12 20 l-150 90 z M680 244 l28 44 M664 300 l30 -18', { f: '#dfe6e0', sw: 5 }) + T(900, 215, '＋', { s: 60 }) + PA('M960 270 q60 -110 150 -120 q-40 60 -110 130 z M960 270 l-16 26', { f: C.paper, sw: 5 }), 0.84, 9, { draw: 0.1 });
  },
});

// ───── 五　婢女不安分 ─────
// 21：《神学大全》
scene(21, 21, {
  chap: '五　婢女不安分', cam: [K(0, 0.4, 0.95, 0.4, 2.6, 1.7), K(0.3, 0.4, 1, 0.4, 4.9), K(9, 1.2, 0.94, 1.0, 4.9)],
  build(s) {
    cloister(s, 1);
    s.prop(P.table(), 0.4, 0, 1.0, 1.1);
    [0, 1, 2].forEach(i => s.prop(sized(P.pile(4 + i), 1.0), 2.6 + i * 1.1, 0, 0.9 - i * 0.3, 1.0, 0.2 * i, pop(0.5 + i * 0.08, 0.56 + i * 0.08)));
    aq(s, [[0, 0.4, -0.2, 0, 'think'], [0.2, 0.4, -0.2, 0, 'write']], 1.8);
    s.dia(BX(430, 215, 330, 88, '亚里士多德', { s: 44 }) + T(650, 215, '＋', { s: 60 }) + BX(850, 215, 290, 88, '基督教', { s: 44 }) + AR(1010, 215, 1090, 215, { sw: 7 }) + BX(1270, 215, 320, 100, '神学大全', { f: '#7a4e9a', s: 50 }), 0.3, 9, { draw: 0.1 });
    s.label('经院哲学 <i>scholasticism</i>', [0.4, 6.6, 0], 0.62, 9, 'big');
  },
});
// 22：停笔
scene(22, 22, {
  chap: '五　婢女不安分', bg: 'dusk', cam: [K(0, 0, 1.05, 0, 3.4), K(0.14, 0, 1.0, 0.2, 3.4), K(0.5, 0.4, 0.66, 0.4, 3.2), K(0.74, 0.4, 0.66, 0.4, 3.2), K(0.9, 0, 1.1, 0.4, 4.2, 1.5), K(9, 0, 1.14, 0.4, 4.2, 1.5)],
  build(s) {
    cloister(s, 1);
    s.prop(P.table(), 0.4, 0, 1.0, 1.1); s.prop(P.pile(6), 2.8, 0, 0.8, 1.0); s.prop(P.pile(5), 3.9, 0, 0.5, 1.0, 0.3);
    s.prop(P.beam(), 0.4, 0, -0.2, 1.0, 0, (tau, t, o) => { const k = sst(0.14, 0.26, tau); o.visible = k > 0.01; o.children[0].material.opacity = 0.3 * k * (0.85 + 0.15 * Math.sin(t * 2)); });
    aq(s, [[0, 0.4, -0.2, 0, 'write'], [0.14, 0.4, -0.2, 0, 'write'], [0.2, 0.4, -0.2, 0, 'lookup'], [0.74, 0.4, -0.2, 0, 'lookup'], [0.8, 0.4, -0.2, 0, 'pray']], 1.8);
    who(s, 'monk', 1.3, [[0, 7.0, 1.2, -70, 'idle'], [0.3, 7.0, 1.2, -70, 'point'], [0.8, 7.0, 1.2, -70, 'scratch']], { robe: 0x4a4038, hatc: 0x4a4038 });
    s.label('？', [7.0, 4.4, 1.2], 0.86, 9, 'red big');
  },
});
// 23：暗线：理性停不下来
scene(23, 23, {
  chap: '五　婢女不安分', cam: DRIFT(0.7, -0.7),
  build(s) {
    side(s, 0);
    who(s, 'pope', 1.4, [[0, -9.3, 1.0, 40, 'idle'], [0.5, -9.3, 1.0, 40, 'scratch'], [0.8, -9.3, 1.0, 40, 'sigh']], { brow: 'flat' });
    who(s, 'parm', 1.4, [[0, 9.3, 1.0, -40, 'bow'], [0.3, 9.3, 1.0, -40, 'write'], [0.6, 9.3, 1.0, -40, 'point'], [0.8, 9.3, 1.0, -40, 'talk']]);
    const st = [['证明上帝', C.paper, C.ink, 0.56], ['追问证明', C.paper, C.ink, 0.72], ['文艺复兴', '#e6e2d8', C.soft, 0.84], ['启蒙', '#e6e2d8', C.soft, 0.9]];
    st.forEach(([n, f, tc, t], i) => s.dia(BX(380 + i * 280, 540 - i * 100, 250, 90, n, { s: 46, f, tc }) + (i ? AR(380 + (i - 1) * 280 + 60, 540 - (i - 1) * 100 - 50, 380 + i * 280 - 90, 540 - i * 100 + 50, { sw: 6 }) : ''), t, 9));
    s.dia(BX(460, 250, 420, 90, '理性：为信仰服务', { s: 44, f: C.teal }), 0.14, 9);
  },
});
// 24：下一讲，笛卡尔
scene(24, 24, {
  chap: '五　婢女不安分', cam: [K(0, 2, 0.9, 1, 3.8), K(0.3, -2.6, 0.8, -3.6, 3.4), K(0.54, -2.6, 0.8, -3.6, 3.4), K(0.68, -4.4, 0.6, -4.8, 2.6), K(0.8, -4.4, 0.6, -4.8, 2.6), K(0.9, 0, 0.95, 0, 3.8), K(9, 0, 0.92, 0, 3.8)],
  build(s) {
    backdrop(s, 1); s.disc(9.4, 0, 0);
    const cs = [0xcfc6ae, 0xb9b09a, 0xd9cfb8];
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4 - r; c++) { if (r === 0 && c === 1) continue; const x = -6.6 + c * 1.5 + r * 0.75, y = r * 1.1; s.prop(box3(cs[(r + c) % 3], 1.4, 1.0, 1.2), x, y, -1.0, 1, 0, (tau, t, o) => { const k = sst(0.3 + (3 - r) * 0.04, 0.44 + (3 - r) * 0.04, tau); o.position.y = y * (1 - k) - k * 0.2; o.position.x = x - k * (2 + c * 1.2 + r); o.rotation.z = k * (1 + r * 0.6); o.visible = k < 0.98; }); }
    s.prop(box3(0xe6b93c, 1.4, 1.0, 1.2), -5.1, 0, -1.0);
    const d = who(s, 'descartes', 1.6, [[0, 1.0, 1.4, -80, 'idle'], [0.2, -1.2, 1.4, -90, 'walk'], [0.3, -2.4, 1.2, -90, 'strike'], [0.5, -2.4, 1.2, -90, 'strike'], [0.56, -2.4, 1.2, -60, 'think'], [0.66, -2.4, 1.2, -60, 'point'], [0.8, -2.4, 1.2, 0, 'cheer']]);
    who(s, 'parm', 1.4, [[0, 6.4, 1.4, -70, 'idle'], [0.86, 6.4, 1.4, -70, 'cheer']]);
    s.label('笛卡尔 <i>Descartes</i>', d, 0.06, 0.3, 'big', 0.6);
    s.label('我思故我在', [-5.1, 2.6, -1], 0.6, 9, 'teal');
    s.label('下一讲 · <b>笛卡尔与理性主义</b>', [0, 8.4, 0], 0.9, 9, 'ink big');
  },
});

boot();
