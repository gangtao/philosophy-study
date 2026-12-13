// 《思想的力量》第 6 讲：希腊化哲学。解说稿、场景、图表都在这一个文件里。
import * as THREE from 'three';
import { setScript, scene, card, boot, E } from './engine.js';
import { hill, pine, temple, column, build, lerp, clamp, sst, INK, WOOD, GOLD, WHITE, OUT_MID, B, mk } from './kit.js';
import { makeHorse, poseHorse } from './chibi.js';
import { T, R, BX, LN, AR, PA, CI, C, G } from './diag.js';

// 解说稿：一句一个镜头。gap 是这一句后面多留的空档（秒）：一个故事讲完停 1.3，一章讲完停 1.9。
const SCRIPT = [
  /* 0 */ { text: '一辆马车冲过来，路中间那个人却不躲。朋友冲上去，一把把他拉开。', gap: 1.3 },
  /* 1 */ { text: '他叫皮浪。他说，马车会不会撞上我，我不确定。人怎么会想成这样？要从一场崩塌说起。', gap: 4.5 },
  /* 2 */ { text: '公元前 323 年，亚历山大病死，才三十二岁。帝国被手下的将军瓜分，希腊人世代生活的城邦，没了。', gap: 1.3 },
  /* 3 */ { text: '从前在城邦里，人人相识，公民自己投票定大事。现在头顶是遥远的君主和庞大的官僚。你努不努力，命运都不由你。', gap: 1.3 },
  /* 4 */ { text: '哲学的问题跟着换了。不再问世界是什么，改问：在一个不由你控制的世界里，人怎样才能内心安宁？三家药房开张了。', gap: 1.9 },
  /* 5 */ { text: '第一家开在一座花园里。伊壁鸠鲁说：快乐是唯一的善。为这句话，他挨了两千年的骂，都说他是享乐主义。', gap: 1.3 },
  /* 6 */ { text: '可他说的快乐不是大吃大喝，而是没有痛苦：吃饱了，不饿，不疼。欲望要分三类：吃住和朋友，要满足。山珍海味，可有可无。权力和名声，戒掉，因为永远填不满。', gap: 1.3 },
  /* 7 */ { text: '怕死？他说：我在的时候，死亡不在。死亡来了，我已经不在。两边永远碰不上面，有什么可怕？', gap: 1.3 },
  /* 8 */ { text: '所以他的药方是减负：和朋友在花园里，吃面包，喝清水，聊天。他晚年被肾结石折磨，临终还写信说：想起和朋友的谈话，我是幸福的。', gap: 1.9 },
  /* 9 */ { text: '可万一连花园和朋友也保不住呢？第二家药房管的就是这个。它开在集市的彩绘柱廊下。老板芝诺是个商人，一场海难让他流落雅典，听了几堂哲学课，干脆留下开了一派。', gap: 1.3 },
  /* 10 */ { text: '斯多葛的药方，是把世上的事分成两堆：自己的判断和行动，归我管。身体、财产、名声、别人怎么做，不归我管。', gap: 1.3 },
  /* 11 */ { text: '钱没了你痛苦，不是因为钱没了，而是因为你认定“钱没了是坏事”。改不了世界，就改判断。', gap: 1.3 },
  /* 12 */ { text: '用工程师的话说，这是容错设计：别让幸福依赖一个不可靠的外部服务。他们还会提前演练最坏的情况，等于给心打疫苗。', gap: 1.3 },
  /* 13 */ { text: '这副药，奴隶爱比克泰德吃，罗马皇帝马可·奥勒留也吃。它不挑处境，这正是它的卖点。', gap: 1.3 },
  /* 14 */ { text: '芝诺自己走得也很斯多葛：传说他九十八岁摔了一跤，捶着地说“我来了，你何必还催我”，然后憋住一口气，走了。', gap: 1.9 },
  /* 15 */ { text: '前两家都相信，人能分清好坏。第三家连这一点也怀疑。老板就是开头那位皮浪。他跟着亚历山大的军队到过印度，回来说：事物本身是什么样，我们没法确定。', gap: 1.3 },
  /* 16 */ { text: '蜂蜜，健康人尝着甜，黄疸病人尝着苦。谁的舌头算数？要裁决，先要有标准。可标准又要靠别的标准来证明，没完没了。', gap: 1.3 },
  /* 17 */ { text: '所以他的药方是悬置判断：不肯定，也不否定。奇怪的是，一放下“事情必须如此”，安宁就像影子一样跟来了。', gap: 1.3 },
  /* 18 */ { text: '我的疑问是：什么都不判断，那还吃不吃饭？他们的回答是：饿了就吃。“我饿了”是感受，照着办。“饥饿本身是不是坏事”才是断言，这个不表态。', gap: 1.3 },
  /* 19 */ { text: '就像只盯监控做运维：报警了就扩容，一点不耽误。可“这套架构到底对不对”，不下结论。', gap: 1.3 },
  /* 20 */ { text: '那“一切都要怀疑”这句话本身，要不要怀疑？他们说：也要。怀疑像泻药，把毒素排出去，也把自己一起排出去。', gap: 1.9 },
  /* 21 */ { text: '三家摆在一起看：伊壁鸠鲁是减负，斯多葛是容错，怀疑论是承认系统不可知，只做优雅降级。', gap: 1.3 },
  /* 22 */ { text: '三张药方后来都没失传：斯多葛的“逻各斯”进了基督教神学，伊壁鸠鲁的原子论成了现代科学的源头之一，怀疑论的办法，被笛卡尔拿去找“我思故我在”。', gap: 1.3 },
  /* 23 */ { text: '想读原文，最好入门的是《沉思录》：一位皇帝写给自己的笔记，本来没打算给人看。', gap: 1.3 },
  /* 24 */ { text: '下一讲，中世纪哲学：希腊的理性遇上基督教的信仰，哲学成了“神学的婢女”，可这位婢女并不安分。', gap: 4.3 },
];
const voice = await fetch('timing.json').then(r => r.ok ? r.json() : null).catch(() => null);
// 场景里的 τ 是按“这句话说到第几个字”的比例写的；有配音时用 timing.json 里每小段的起止把它换算成秒（engine.js 的 w）
if (voice && voice.w) SCRIPT.forEach((l, i) => { l.w = voice.w[i]; });
setScript(SCRIPT, voice && voice.durs);
card(1, 4.4, '<h1>希腊化哲学</h1><h2>乱世里的三家心灵药房</h2><div class="seal">《思想的力量》· 第 6 讲</div>');
card(24, 4.2, '<h1 style="font-size:10vh">下一讲 · 中世纪哲学</h1><h2>《思想的力量》· 第 6 讲完</h2>');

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
// 运镜关键帧：K(τ, 机位 x, 景别 k（越小越近）, 看向的 x, 看向的高度, 机位高度倍数)
const K = (t, x, k = 1, tx = x, ty = 3.6, h = 1) => [t, x, 9.5 * k * h, 30 * k, tx, ty, 0];
// 图表镜头：横向慢移（下角的人和远山有一点视差）、慢推
const DRIFT = (a = -0.7, b = 0.7) => [[0, a * 0.5, 7.4, 31.5, a * 0.5, 4.9, 0], [9, b * 0.5, 7.4, 29.5, b * 0.5, 4.9, 0]];
const ZOOM = (z0 = 33, z1 = 28) => [[0, 0, 7.6, z0, 0, 4.9, 0], [9, 0, 7.2, z1, 0, 4.9, 0]];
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
// 墓地：石碑、枯树、飘着的鬼魂
P.tomb = (c = 0x9a968a, h = 1.5) => build(b => b.box(c, 0.95, h, 0.3, 0, h / 2, 0).cyl(c, 0.475, 0.475, 0.3, 0, h, 0, [1.571, 0, 0], 14).box(0x7a766a, 1.25, 0.16, 0.6, 0, 0.08, 0).box(0x6a665c, 0.5, 0.07, 0.04, 0, h * 0.72, 0.16).box(0x6a665c, 0.34, 0.07, 0.04, 0, h * 0.55, 0.16));
P.dead = () => build(b => b.cyl(0x4a3a2e, 0.16, 0.3, 2.6, 0, 1.3, 0, [0, 0, 0.06], 7).cyl(0x4a3a2e, 0.07, 0.12, 1.5, 0.6, 2.7, 0, [0, 0, -0.85], 6).cyl(0x4a3a2e, 0.06, 0.1, 1.3, -0.5, 2.9, 0, [0, 0, 0.75], 6).cyl(0x4a3a2e, 0.04, 0.07, 0.8, 1.2, 3.5, 0, [0, 0, -0.2], 5).cyl(0x4a3a2e, 0.04, 0.07, 0.7, -1.05, 3.6, 0, [0, 0, 0.3], 5).cyl(0x4a3a2e, 0.05, 0.08, 0.9, 0.1, 3.0, 0, [0, 0, 0.1], 5));
P.ghost = () => { const g = build(b => { b.sph(0xf4f7fa, 0.55, 0, 1.0, 0).cyl(0xf4f7fa, 0.55, 0.6, 0.8, 0, 0.6, 0, null, 14); for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283; b.sph(0xf4f7fa, 0.24, Math.cos(a) * 0.4, 0.2, Math.sin(a) * 0.4); } b.sph(INK, 0.09, -0.2, 1.1, 0.5, 1, 1.4, 0.6).sph(INK, 0.09, 0.2, 1.1, 0.5, 1, 1.4, 0.6).sph(INK, 0.1, 0, 0.82, 0.54, 1, 1.3, 0.5).sph(0xf4f7fa, 0.16, -0.62, 0.8, 0.1, 1.5, 0.8, 0.8).sph(0xf4f7fa, 0.16, 0.62, 0.8, 0.1, 1.5, 0.8, 0.8); }); g.material = g.material.clone(); g.material.transparent = true; g.material.opacity = 0.86; g.castShadow = false; return g; };
function graveyard(s, v = 0) {
  backdrop(s, v); s.disc(9.6, 0, 0);
  for (const [x, z, k, r, h] of [[-7.4, -2.0, 1.25, 0.2, 1.5], [-5.4, -3.6, 1.1, -0.1, 1.2], [7.2, -2.4, 1.25, -0.25, 1.5], [5.2, -3.9, 1.05, 0.15, 1.2], [1.9, -4.4, 1.0, 0.05, 1.3], [-2.0, -4.2, 1.0, -0.12, 1.1]]) s.prop(P.tomb(0x9a968a, h), x, 0, z, k, r);
  s.prop(P.dead(), -8.6, 0, -4.2, 1.5); s.prop(P.dead(), 8.9, 0, -4.6, 1.3, 2.4);
  [[-6.2, 3.4, -2.6, 1.1, 0], [6.4, 3.0, -3.0, 1.0, 2.1], [2.8, 3.3, -5.2, 0.85, 4.0]].forEach(([x, y, z, k, ph]) => s.prop(P.ghost(), x, y, z, k, 0, (tau, t, o) => { o.position.y = y + Math.sin(t * 1.3 + ph) * 0.35; o.position.x = x + Math.sin(t * 0.7 + ph) * 0.5; o.rotation.z = Math.sin(t * 0.9 + ph) * 0.12; }));
}
function garden(s, v = 0) {
  backdrop(s, v); s.disc(9.6, 0, 0);
  for (const [x, z, k] of [[-7.6, -2.6, 1.5], [7.8, -2.2, 1.3], [-3.6, -4.4, 1.1], [4.2, -4.6, 1.2]]) s.prop(P.olive(k), x, 0, z);
  [[-6.6, 0.4, 0xd9643a], [-5.4, -1.2, 0xd8a634], [6.4, 0.2, 0xb87a8a], [5.6, -1.4, 0xd9643a], [-1.6, -3.4, 0xb87a8a], [1.8, -3.6, 0xd8a634]].forEach(([x, z, c]) => s.prop(P.flower(c), x, 0, z, 1.2));
}
// 小人头像（图表里代替圆点）：c 衣服颜色，crown 加王冠
const HD = (x, y, r, c, crown) => PA(`M${x - r * 1.15} ${y + r * 1.95} q0 ${-r * 1.05} ${r * 1.15} ${-r * 1.05} q${r * 1.15} 0 ${r * 1.15} ${r * 1.05} z`, { f: c, sw: 3 }) + CI(x, y, r, { f: '#f3d3b0', sw: 3 }) + PA(`M${x - r} ${y - r * 0.05} a${r} ${r} 0 0 1 ${2 * r} 0 q${-r} ${-r * 0.75} ${-2 * r} 0 z`, { f: C.ink, sw: 2 }) + `<circle cx="${x - r * 0.36}" cy="${y + r * 0.3}" r="${r * 0.11}" fill="${C.ink}"/><circle cx="${x + r * 0.36}" cy="${y + r * 0.3}" r="${r * 0.11}" fill="${C.ink}"/>` + (crown ? PA(`M${x - r * 0.8} ${y - r * 0.85} l0 ${-r * 0.75} l${r * 0.4} ${r * 0.4} l${r * 0.4} ${-r * 0.55} l${r * 0.4} ${r * 0.55} l${r * 0.4} ${-r * 0.4} l0 ${r * 0.75} z`, { f: C.gold, sw: 3 }) : '');
const rx = (title, body, c, x, y) => R(x, y, 520, 130, { f: C.paper, sw: 5, st: c }) + R(x - 185, y, 150, 130, { f: c, st: c, sw: 5 }) + T(x - 185, y + 2, title, { s: 44, f: C.paper, halo: null }) + T(x + 75, y + 2, body, { s: 54, f: c, halo: null });

// ───── 一　城邦没了 ─────
// 0：马车冲过来，他不躲，朋友把他拉开
scene(0, 0, {
  chap: '一　城邦没了', cam: [K(0, 0, 0.7, 0, 2.8), K(0.2, 0, 0.7, 0, 2.8), K(0.34, -3, 1.0, -3, 3.4), K(0.7, -1, 0.95, -1, 3.4), K(0.86, -1.5, 0.78, -1.8, 3.0), K(9, -1.5, 0.76, -1.8, 3.0)],
  build(s) {
    backdrop(s, 0); s.disc(9.8, 0, 0);
    s.prop(P.stall(0x4f7fb0), -6.4, 0, -3.6, 1.2, 0.2); s.prop(column(3.0), 5.4, 0, -4.2); s.prop(P.amphora(), 7.4, 0, -2.6, 1.1);
    s.prop(P.cart(), 0, 0, 1.2, 1, -Math.PI / 2, (tau, t, o) => { o.position.x = 16 - 24 * Math.pow(Math.max(tau, 0), 2.2); poseHorse(o.userData.H, 'gallop', t); });
    pyr(s, [[0, 0, 1.2, 0, 'think'], [0.7, 0, 1.2, 0, 'think'], [0.8, -1.2, -1.6, 30, 'idle'], [0.9, -1.2, -1.6, 30, 'think']], 1.6);
    who(s, 'folk', 1.4, [[0, -7.6, 0.2, 80, 'idle'], [0.3, -7.6, 0.2, 80, 'point'], [0.56, -7.0, 0.4, 80, 'run'], [0.7, -1.4, 1.0, 80, 'grab'], [0.8, -2.6, -1.4, 60, 'pull'], [0.9, -2.6, -1.4, 60, 'sigh']], { robe: 0xd8b04a });
    who(s, 'folk', 1.2, [[0, 6.4, -1.6, -60, 'idle'], [0.3, 6.4, -1.6, -60, 'point'], [0.8, 6.4, -1.6, -60, 'sigh']], { robe: 0x9aa6ad });
    s.label('！', [-7.6, 3.6, 0.2], 0.32, 0.62, 'red big');
  },
});
// 1：他叫皮浪：会不会撞上我，我不确定
scene(1, 1, {
  chap: '一　城邦没了', cam: [K(0, 0.4, 0.66, 0.4, 3.0), K(0.42, 0.4, 0.66, 0.4, 3.0), K(0.54, -1.6, 0.8, -1.6, 3.2), K(0.8, 0, 1, 0, 4.0), K(9, 0, 0.95, 0, 4.0)],
  build(s) {
    backdrop(s, 0); s.disc(9.8, 0, 0);
    s.prop(P.stall(0x4f7fb0), -6.4, 0, -3.6, 1.2, 0.2); s.prop(column(3.0), 5.4, 0, -4.2); s.prop(P.amphora(), 7.4, 0, -2.6, 1.1);
    const py = pyr(s, [[0, 0.4, 0.6, 0, 'think'], [0.2, 0.4, 0.6, -30, 'talk'], [0.5, 0.4, 0.6, 0, 'idle'], [0.8, 0.4, 0.6, 0, 'think']], 1.75);
    const fr = who(s, 'folk', 1.45, [[0, -3.6, 1.0, 60, 'sigh'], [0.3, -3.6, 1.0, 60, 'scratch'], [0.52, -3.6, 1.0, 20, 'talk'], [0.8, -3.6, 1.0, 20, 'sigh']], { robe: 0xd8b04a });
    stu(s, [[0, 6.6, 1.4, -50, 'idle'], [0.5, 6.6, 1.4, -50, 'scratch'], [0.8, 6.6, 1.4, -50, 'write']], 1.3);
    s.label('皮浪 <i>Pyrrho</i>', py, 0.03, 0.5, 'big', 0.6);
    s.label('？？？', fr, 0.5, 0.78, 'red', 0.5);
  },
});
// 2：亚历山大病死，帝国被瓜分，城邦没了
scene(2, 2, {
  chap: '一　城邦没了', cam: [K(0, 0, 1.05, 0, 4.8, 1.3), K(0.4, 0, 0.95, 0, 4.8), K(9, 0, 0.9, 0, 4.8)],
  build(s) {
    backdrop(s, 1); s.disc(9.4, 0, 0);
    s.prop(P.bed(), 0, 0, 0.2, 1.9, 0); s.prop(column(3.0), -8.0, 0, -2.8); s.prop(column(3.0), 8.0, 0, -2.8);
    who(s, 'alex', 1.5, [[0, 0.2, 0.3, 90, 'idle', { y: 1.35, fall: 1 }]], { hat: 'crown', wp: null });
    [[-4.8, 0.8, 0xb8452f], [4.6, 0.8, 0x4f7fb0], [-6.8, 1.6, 0x5f8a52], [6.8, 1.6, 0xd8a634]].forEach(([x, z, c], i) => who(s, 'guard', 1.3, [[0, x, z, -x * 12, 'sigh'], [0.46, x, z, -x * 12, 'idle'], [0.52 + i * 0.03, x, z, -x * 12, 'grab'], [0.7, x * 1.25, z, x * 14, 'cheer']], { robe: c }));
    s.label('公元前 323 年 · 巴比伦', [0, 8.6, 0], 0.03, 0.46, 'ink big');
    const cols = [C.red, C.blue, '#5f8a52', C.gold];
    s.dia(cols.map((c, i) => `<g class="pc">${R(0, 0, 215, 96, { f: c, r: 6 })}</g>`).join('') + T(800, 232, '亚历山大的帝国', { s: 48, f: C.paper, halo: null }), 0.46, 9, { upd: (tau, t, g) => { const k = sst(0.56, 0.7, tau); g.querySelectorAll('.pc').forEach((e, i) => e.setAttribute('transform', `translate(${800 + (i - 1.5) * (215 + 60 * k)} ${230 + (i % 2 ? 1 : -1) * 16 * k}) rotate(${(i % 2 ? 1 : -1) * 4 * k})`)); g.querySelector('text').setAttribute('opacity', 1 - k); } });
    s.dia(BX(800, 395, 330, 90, '城邦 ' + en('polis', 40), { s: 52 }) + cross(800, 395, 2.6), 0.84, 9);
  },
});
// 3：城邦对帝国
scene(3, 3, {
  chap: '一　城邦没了', cam: DRIFT(-0.7, 0.7),
  build(s) {
    side(s, 0);
    who(s, 'folk', 1.35, [[0, -9.3, 1.0, 40, 'cheer'], [0.4, -9.3, 1.0, 40, 'idle']], { robe: 0xd8b04a });
    who(s, 'folk', 1.35, [[0, 9.3, 1.0, -40, 'idle'], [0.5, 9.3, 1.0, -40, 'lookup'], [0.8, 9.3, 1.0, -40, 'sigh']], { robe: 0x9aa6ad });
    const pts = [...Array(8)].map((_, i) => [430 + Math.cos(i / 8 * 6.283) * 150, 420 + Math.sin(i / 8 * 6.283) * 150]);
    s.dia(T(430, 195, '城邦', { s: 56, f: C.teal }) + pts.flatMap((p, i) => pts.slice(i + 1).map(q => LN(p[0], p[1], q[0], q[1], { st: C.grey, sw: 2 }))).join('') + pts.map((p, i) => HD(p[0], p[1] - 8, 21, i === 6 ? C.red : C.teal)).join(''), 0.04, 9);
    s.dia(R(430, 420, 86, 70, { f: C.paper, sw: 5 }) + LN(405, 408, 455, 408, { sw: 6 }) + PA('M418 372 l12 -30 l22 8 l-10 30', { f: C.paper, sw: 4 }), 0.26, 9);
    const lay = [[1, 250], [3, 345], [6, 440], [10, 535]];
    s.dia(T(1170, 195, '帝国', { s: 56, f: C.red }) + PA('M1170 228 L1425 600 L915 600 z', { f: '#e9dfc8', sw: 4 }) + lay.map(([n, y], r) => [...Array(n)].map((_, i) => HD(1170 + (i - (n - 1) / 2) * 44, y + 12, r ? 15 : 24, r ? C.grey : C.gold, !r)).join('')).join(''), 0.44, 9);
    s.dia(HD(1170 + 2.5 * 44, 547, 17, C.red) + PA('M1340 640 L1295 575', { st: C.red, sw: 6, ar: 'red' }) + T(1370, 665, '你', { s: 50, f: C.red }), 0.78, 9);
  },
});
// 4：问题换了：怎样才能内心安宁？三家药房开张
scene(4, 4, {
  chap: '一　城邦没了', cam: [K(0, 0, 0.72, 0, 3.0), K(0.3, 0, 0.72, 0, 3.0), K(0.42, 0, 1, 0, 4.7), K(9, 0, 0.95, 0, 4.7)],
  build(s) {
    backdrop(s, 2); s.disc(9.6, 0, 0);
    [[-5.6, 0x5f8a52, '伊壁鸠鲁'], [0, 0xc9523c, '斯多葛'], [5.6, 0x4f7fb0, '怀疑论']].forEach(([x, c, n], i) => { s.prop(sized(P.stall(c), 1.3), x, 0, -2.4, 1.3, 0, pop(0.84 + i * 0.03, 0.9 + i * 0.03)); s.label(n, [x, 4.2, -2.4], 0.88 + i * 0.03, 9, 'teal'); });
    who(s, 'folk', 1.45, [[0, 0, 1.2, 0, 'think'], [0.3, 0, 1.2, 0, 'sigh'], [0.6, 0, 1.2, 0, 'scratch'], [0.88, 0, 1.2, 180, 'lookup']], { robe: 0x9aa6ad });
    stu(s, [[0, 8.7, 1.4, -50, 'idle'], [0.6, 8.7, 1.4, -50, 'think'], [0.9, 8.7, 1.4, -50, 'point']], 1.3);
    s.dia(BX(800, 180, 420, 84, '世界是什么？', { s: 46, f: '#d9d2c0', tc: C.grey, st: C.grey }) + LN(600, 180, 1000, 180, { st: C.red, sw: 6, draw: true }), 0.14, 0.4, { draw: 0.12 });
    s.dia(R(800, 215, 900, 120, { f: C.ink }) + T(800, 217, '人怎样才能' + `<tspan fill="#f6d98a">内心安宁</tspan>` + '？', { s: 60, f: C.paper, halo: null }), 0.4, 9);
  },
});

// ───── 二　花园 ─────
// 5：伊壁鸠鲁：快乐是唯一的善
scene(5, 5, {
  chap: '二　花园里的药房', cam: [K(0, -3, 1.0, -2, 4.0, 1.2), K(0.22, 0, 0.72, 0, 3.0), K(0.6, 0, 0.72, 0, 3.0), K(0.76, 0, 1, 0, 4.0), K(9, 0, 0.95, 0, 4.0)],
  build(s) {
    garden(s, 1);
    const ep = epi(s, [[0, 0, 1.0, 0, 'idle'], [0.24, 0, 1.0, 0, 'talk'], [0.4, 0, 1.0, 0, 'cheer'], [0.6, 0, 1.0, 40, 'idle'], [0.86, 0, 1.0, 40, 'laugh']], 1.7);
    [[-3.4, 1.8, 0xb9ae96], [-5.2, 0.8, 0xb87a8a]].forEach(([x, z, c], i) => who(s, 'folk', 1.15, [[0, x, z, 100, 'sit'], [0.4, x, z, 100, 'sitnod']], { robe: c }));
    const an = [[0.6, 12, 1.6], [0.66, 13, 0.4]].map(([t0, x0, z], i) => who(s, 'folk', 1.3, [[t0, x0, z, -90, 'walk'], [0.74 + i * 0.04, 5.6 + i * 1.8, z, -80, 'point'], [0.9, 5.6 + i * 1.8, z, -80, 'talk']], { robe: [0x8f8676, 0x6f7d86][i], brow: 'angry' }));
    s.label('伊壁鸠鲁 <i>Epicurus</i>', ep, 0.22, 0.6, 'big', 0.6);
    s.label('享乐主义！', an[0], 0.78, 9, 'red say', 0.9);
  },
});
// 6：快乐是没有痛苦；欲望分三类
scene(6, 6, {
  chap: '二　花园里的药房', cam: ZOOM(),
  build(s) {
    side(s, 1);
    epi(s, [[0, -9.3, 1.0, 40, 'talk'], [0.4, -9.3, 1.0, 40, 'point'], [0.9, -9.3, 1.0, 40, 'nod']], 1.4);
    stu(s, [[0, 9.3, 1.0, -40, 'idle'], [0.4, 9.3, 1.0, -40, 'write']], 1.35);
    s.dia(T(800, 175, '快乐 ＝ ' + teal('没有痛苦'), { s: 62 }), 0.14, 9);
    const ic = [x => PA(`M${x - 46} 20 a46 30 0 0 1 92 0 z`, { f: '#d9a45a', sw: 4 }) + PA(`M${x + 80} 22 v-40 l34 -28 l34 28 v40 z`, { f: C.paper, sw: 4 }), x => PA(`M${x - 40} 0 q50 -44 100 0 q-50 44 -100 0 M${x + 60} 0 l34 -24 v48 z`, { f: C.water, sw: 4 }) + CI(x - 14, -6, 5, { f: C.ink }), x => PA(`M${x - 46} 22 v-50 l24 26 l22 -34 l22 34 l24 -26 v50 z`, { f: C.gold, sw: 4 }) + CI(x + 110, 0, 26, { f: C.gold })];
    [['自然，也必要', C.teal, 0.5, x => tick(x, 0, 1.5)], ['自然，不必要', C.gold, 0.66, x => T(x, 0, '随缘', { s: 44, f: C.earth })], ['不自然，不必要', C.red, 0.8, x => cross(x, 0, 1.3)]].forEach(([n, c, t, mark], i) => { const y = 310 + i * 125; s.dia(BX(480, y, 420, 92, n, { f: c, s: 46, tc: i === 1 ? C.ink : C.paper }) + G(ic[i](830), `translate(0 ${y})`) + G(mark(1150), `translate(0 ${y})`), t, 9); });
  },
});
// 7：死亡无害：我在，它不在；它在，我不在
scene(7, 7, {
  chap: '二　花园里的药房', bg: 'night', cam: [K(0, -4, 0.72, -4, 2.8), K(0.1, -4, 0.72, -4, 2.8), K(0.18, 0, 1, 0, 4.8), K(0.6, 0, 1, 0, 4.8), K(9, 1.5, 0.94, 1.2, 4.8)],
  build(s) {
    graveyard(s, 2);
    s.prop(box3(0xcfc6ae, 0.5, 2.6, 2.4), 0, 0, 1.0);
    const on = (a, b, tau) => tau >= a && tau < b;
    const eVis = tau => tau < 0.42 || on(0.62, 0.68, tau) || on(0.74, 0.8, tau) || tau >= 0.86, rVis = tau => on(0.42, 0.62, tau) || on(0.68, 0.74, tau) || on(0.8, 0.86, tau);
    const ep = epi(s, [[0, -4.0, 1.2, 60, 'think'], [0.12, -4.0, 1.2, 60, 'talk'], [0.86, -4.0, 1.2, 30, 'laugh']], 1.65);
    const rp = who(s, 'reaper', 1.65, [[0, 4.0, 1.2, -60, 'idle'], [0.5, 4.0, 1.2, -60, 'scratch'], [0.7, 4.0, 1.2, -60, 'sigh']]);
    s.prop(new THREE.Group(), 0, 0, 0, 1, 0, (tau) => { ep.o.fig.visible = eVis(tau); rp.o.fig.visible = rVis(tau); });
    s.dia(BX(420, 215, 300, 100, '我在', { f: C.teal, s: 58 }), 0.16, 9);
    s.dia(BX(1180, 215, 300, 100, '死亡在', { f: C.ink, s: 58 }), 0.44, 9);
    s.dia(LN(590, 215, 1010, 215, { sw: 6, dash: '14 12', st: '#e9e2d0' }) + cross(800, 215, 1.6) + T(800, 300, '永不相遇', { s: 50, f: C.red }), 0.72, 9);
  },
});
// 8：药方一：减负。临终的信
scene(8, 8, {
  chap: '二　花园里的药房', cam: [K(0, -2.5, 1.0, -1.5, 4.7), K(0.5, 0, 0.97, 0, 4.7), K(9, 1.5, 0.93, 1, 4.7)],
  build(s) {
    garden(s, 0);
    s.prop(P.table(), 0, 0, 0.8, 1.3); s.prop(P.bread(), -0.7, 1.12, 0.8, 1.3); s.prop(P.bread(), 0.5, 1.12, 1.1, 1.1); s.prop(P.cup(), 1.3, 1.12, 0.6, 1.4);
    const ep = epi(s, [[0, 0, -0.6, 0, 'talk'], [0.3, 0, -0.6, 0, 'laugh'], [0.52, 0, -0.6, 0, 'write'], [0.86, 0, -0.6, 0, 'nod']], 1.6);
    [[-3.6, 1.0, 70, 0xb9ae96], [3.6, 1.0, -70, 0xb87a8a], [-5.6, 2.0, 70, 0x9aa6ad], [5.6, 2.0, -70, 0xd8b04a]].forEach(([x, z, r, c], i) => who(s, 'folk', 1.2, [[0, x, z, r, 'sit'], [0.2 + i * 0.04, x, z, r, i % 2 ? 'sitwave' : 'sitnod'], [0.84, x, z, r, 'sitnod']], { robe: c }));
    s.prop(P.scroll(), 0, 0, 0, 1.5, 0, (tau, t, o) => { const u = sst(0.68, 0.84, tau); o.visible = tau > 0.66; o.position.set(lerp(0.4, 4.2, u), 2.2 + Math.sin(u * 3.14) * 1.8, lerp(-0.4, 1.2, u)); o.rotation.z = u * 6; });
    s.dia(rx('药方一', '减负', '#5f8a52', 800, 205), 0.08, 9);
    s.label('公元前 341 — 前 270 · 活了 71 岁', [0, 6.6, -0.6], 0.5, 9, '');
  },
});

// ───── 三　柱廊 ─────
// 9：招牌镜头，长卷横移：海难 → 上岸 → 集市的彩绘柱廊
scene(9, 9, {
  chap: '三　柱廊下的药房', re: [14, 39, 51, 76], cam: [[0, -1, 5.4, 24, -1, 2.4, -1], [0.32, -1, 5.4, 24, -1, 2.4, -1], [0.4, -14, 5.0, 21, -13.5, 1.8, 0], [0.52, -12, 5.0, 21, -11.5, 1.8, 0], [0.8, -2, 5.2, 22, -1.5, 2.2, 0], [0.97, 1.0, 7.4, 28, 1.0, 3.0, -1]],
  build(s) {
    for (const [x, z, r, h, c] of [[-24, -18, 9, 5, 0x9fc0b0], [-4, -22, 12, 7, 0x86ad9c], [12, -17, 8, 4, 0xb5cdbb], [24, -20, 10, 6, 0x9fc0b0]]) s.prop(hill(r, h, c), x, -0.5, z);
    s.disc(13.5, 2, 0);
    s.prop(P.sea(4, 7), -19, -0.22, 0.6, 1.0, 0, P.wave);
    s.prop(P.ship(), -17.5, 0.1, 0.4, 1.0, 0.2, (tau, t, o) => { const k = sst(0.42, 0.52, tau); o.position.y = 0.1 + Math.sin(t * 1.5) * 0.08 - 1.3 * k; o.rotation.z = Math.sin(t * 1.3) * 0.06 + 0.7 * k; });
    s.prop(P.cloud(), -17, 6.2, -4, 1.3); s.prop(P.bolt(), -17, 3.2, -3.6, 1.0, 0, (tau, t, o) => { o.visible = tau > 0.39 && tau < 0.52 && Math.sin(t * 12) > 0.1; });
    s.prop(P.stoa(7, 2.3), -5.6, 0, -2.4); s.prop(P.stall(0xc9523c), 10.6, 0, -2.2, 1.2, -0.2); s.prop(P.amphora(), -8.2, 0, -0.8, 1.1); s.prop(P.olive(1.4), 13.6, 0, -0.6);
    [[-4.4, -2.0, 0xd9643a], [-2.1, -2.0, 0x4f7fb0], [0.2, -2.0, 0xd8a634], [2.5, -2.0, 0x5f8a52], [4.8, -2.0, 0xb87a8a]].forEach(([x, z, c]) => s.prop(box3(c, 1.5, 1.3, 0.06), x, 1.3, z - 0.5));
    const z = who(s, 'zeno', 1.55, [[0.4, -15.5, 1.2, 90, 'crouch'], [0.52, -15.0, 1.2, 90, 'sigh'], [0.57, -14, 1.2, 90, 'walk'], [0.74, -3.4, 1.0, 90, 'walk'], [0.78, -2.6, 0.8, 150, 'sitthink'], [0.9, -2.6, 0.8, 150, 'sitnod'], [0.94, -2.6, 0.8, 0, 'cheer']]);
    who(s, 'folk', 1.45, [[0, 0.6, -0.6, -40, 'talk'], [0.5, 0.6, -0.6, -40, 'point'], [0.8, 0.6, -0.6, -60, 'talk']], { robe: 0xe6dfcf, beard: 'longw', hair: 0xe9e5da });
    [[2.6, 1.0, 0xb9ae96], [4.2, 0.2, 0x9aa6ad]].forEach(([x, zz, c]) => who(s, 'folk', 1.15, [[0, x, zz, 200, 'sit'], [0.3, x, zz, 200, 'sitnod']], { robe: c }));
    s.label('彩绘柱廊 <i>Stoa Poikile</i>', [1.0, 6.4, -2.4], 0.05, 0.17, 'ink big');
    s.label('芝诺 <i>Zeno</i>', z, 0.52, 0.76, 'big', 0.6);
    s.label('斯多葛学派 <i>Stoicism</i>', [1.0, 6.6, -2.4], 0.9, 9, 'big');
  },
});
// 10：控制二分法
scene(10, 10, {
  chap: '三　柱廊下的药房', cam: DRIFT(0.7, -0.7),
  build(s) {
    side(s, 1);
    who(s, 'zeno', 1.4, [[0, -9.3, 1.0, 40, 'talk'], [0.3, -9.3, 1.0, 40, 'point']]);
    stu(s, [[0, 9.3, 1.0, -40, 'idle'], [0.5, 9.3, 1.0, -40, 'write']], 1.35);
    s.dia(T(800, 170, '控制二分法', { s: 58 }), 0.12, 9);
    s.dia(R(450, 430, 500, 380, { f: '#e3efe6', st: C.teal, sw: 6 }) + BX(450, 275, 500, 80, '我能控制', { f: C.teal, s: 48 }), 0.3, 9);
    [['判断', 360, 400], ['行动', 540, 400]].forEach(([n, x, y], i) => s.dia(BX(x, y, 150, 78, n, { s: 46, r: 39 }), 0.36 + i * 0.07, 9));
    s.dia(R(1150, 430, 500, 380, { f: '#e6e2d8', st: C.grey, sw: 6 }) + BX(1150, 275, 500, 80, '我不能控制', { f: C.grey, s: 48 }), 0.54, 9);
    [['身体', 1040, 390], ['财产', 1260, 390], ['名声', 1040, 500], ['别人', 1260, 500]].forEach(([n, x, y], i) => s.dia(BX(x, y, 150, 78, n, { s: 46, r: 39, tc: C.soft }), 0.58 + i * 0.07, 9));
  },
});
// 11：痛苦来自判断
scene(11, 11, {
  chap: '三　柱廊下的药房', cam: [K(0, -1, 0.8, -1, 3.6), K(0.1, 0, 1, 0, 4.8), K(0.7, 1.5, 0.97, 1.5, 4.8), K(9, 2, 0.94, 1.8, 4.8)],
  build(s) {
    backdrop(s, 2); s.disc(9.4, 0, 0); s.prop(column(3.0), -8.0, 0, -2.6); s.prop(column(3.0), 8.0, 0, -2.6);
    who(s, 'folk', 1.5, [[0, -1.0, 1.2, 0, 'grab'], [0.14, -1.0, 1.2, 0, 'sigh'], [0.74, -1.0, 1.2, 0, 'think'], [0.9, -1.0, 1.2, 0, 'nod']], { robe: 0x9aa6ad });
    for (let i = 0; i < 6; i++) s.prop(P.coin(), 0, 0, 0, 1.2, 0, (tau, t, o) => { const u = clamp((tau - i * 0.02) / 0.3, 0, 1); o.visible = u < 1; o.position.set(-0.4 + u * (5 + i * 0.9), 1.6 + Math.sin(u * 2.6) * (2.6 + i * 0.3), 1.4); o.rotation.y = t * 6 + i; });
    who(s, 'zeno', 1.5, [[0, 4.6, 1.4, -60, 'idle'], [0.36, 4.6, 1.4, -60, 'talk'], [0.74, 4.6, 1.4, -60, 'point']]);
    s.dia(BX(330, 215, 250, 92, '钱没了', { s: 48 }) + AR(465, 215, 560, 215, { sw: 6 }) + AR(1040, 215, 1135, 215, { sw: 6 }), 0.1, 9);
    s.dia(BX(800, 215, 460, 100, '判断：这是坏事', { f: C.red, s: 46 }) + BX(1270, 215, 250, 92, '痛苦', { f: C.red, s: 50 }), 0.26, 0.76);
    s.dia(BX(800, 215, 460, 100, '判断：身外之物', { f: C.teal, s: 46 }) + BX(1270, 215, 250, 92, '平静', { f: C.teal, s: 50 }), 0.76, 9);
  },
});
// 12：容错设计、预想逆境
scene(12, 12, {
  chap: '三　柱廊下的药房', cam: ZOOM(),
  build(s) {
    side(s, 0);
    stu(s, [[0, -9.3, 1.0, 40, 'talk'], [0.2, -9.3, 1.0, 40, 'point'], [0.6, -9.3, 1.0, 40, 'write']], 1.35);
    who(s, 'zeno', 1.4, [[0, 9.3, 1.0, -40, 'idle'], [0.6, 9.3, 1.0, -40, 'nod']]);
    s.dia(T(500, 170, '容错设计', { s: 56 }), 0.14, 9);
    s.dia(BX(330, 330, 220, 110, '幸福', { f: C.teal, s: 56 }) + `<g class="ln">${LN(440, 330, 600, 330, { sw: 7 })}</g>` + PA('M610 330 a40 40 0 0 1 60 -44 a50 50 0 0 1 96 -6 a44 44 0 0 1 50 60 a36 36 0 0 1 -30 50 h-150 a40 40 0 0 1 -26 -60 z', { f: C.paper, sw: 5 }) + T(725, 322, '外部服务', { s: 36, halo: null }) + `<circle class="led" cx="790" cy="270" r="13" fill="${C.red}"/>`, 0.3, 9, { upd: (tau, t, g) => { g.querySelector('.led').setAttribute('opacity', Math.sin(t * 9) > 0 ? 1 : 0.15); g.querySelector('.ln').setAttribute('opacity', 1 - 0.8 * sst(0.46, 0.52, tau)); } });
    s.dia(cross(520, 330, 1.5) + AR(330, 392, 330, 470, { c: 'teal', sw: 7 }) + BX(330, 520, 300, 88, '只依赖：德性', { s: 42, st: C.teal, tc: C.teal }), 0.48, 9);
    s.dia(T(1180, 170, '预想逆境', { s: 56 }) + T(1180, 232, 'premeditatio malorum', { s: 36, f: C.soft, it: 1 }) + G(R(0, 0, 250, 56, { f: C.paper, sw: 5, r: 8 }) + R(-50, 0, 120, 44, { f: '#9fd0c0', st: 'none', sw: 0, r: 4 }) + LN(125, 0, 215, 0, { sw: 5 }) + LN(-125, 0, -175, 0, { sw: 8 }) + LN(-175, -34, -175, 34, { sw: 8 }), 'translate(1180 380) rotate(-28)'), 0.64, 9);
    ['破产', '生病', '挨骂'].forEach((n, i) => s.dia(BX(1040 + i * 140, 540, 124, 66, n, { s: 38, f: '#e6e2d8', tc: C.soft, r: 33 }), 0.74 + i * 0.05, 9));
  },
});
// 13：奴隶和皇帝吃同一副药
scene(13, 13, {
  chap: '三　柱廊下的药房', cam: [K(0, -4.6, 0.74, -4.6, 2.8), K(0.34, -4.6, 0.74, -4.6, 2.8), K(0.46, 1, 0.9, 1, 3.2), K(0.62, 1, 0.9, 1, 3.2), K(0.7, 0, 1, 0, 4.7), K(9, 0, 0.95, 0, 4.7)],
  build(s) {
    backdrop(s, 1); s.disc(9.4, 0, 0); s.prop(column(3.0), -8.2, 0, -2.6); s.prop(column(3.0), 8.2, 0, -2.6);
    s.prop(box3(0xcfc6ae, 1.3, 1.0, 1.3), 0, 0, 0.8); s.prop(P.jar(0xf3eee2, 0xc9523c), 0, 1.0, 0.8, 1.5);
    const a = who(s, 'epict', 1.5, [[0, -4.6, 1.2, 60, 'idle'], [0.18, -4.6, 1.2, 60, 'point'], [0.7, -4.6, 1.2, 30, 'nod']]);
    const b = who(s, 'marcus', 1.6, [[0, 4.6, 1.2, -60, 'idle'], [0.42, 4.6, 1.2, -60, 'point'], [0.7, 4.6, 1.2, -30, 'nod']]);
    s.label('爱比克泰德 · 奴隶', a, 0.2, 9, '', 0.5); s.label('马可·奥勒留 · 皇帝', b, 0.44, 9, '', 0.5);
    s.dia(rx('药方二', '改判断', C.red, 800, 205), 0.68, 9);
  },
});
// 14：芝诺之死
scene(14, 14, {
  chap: '三　柱廊下的药房', cam: [K(0, -4, 0.8, -4.5, 3.0), K(0.3, -0.5, 0.8, -0.6, 3.0), K(0.44, 0.4, 0.78, 0.4, 3.2), K(0.72, 0.4, 0.78, 0.4, 3.2), K(0.86, 1, 1, 1, 4.0), K(9, 1, 0.95, 1, 4.0)],
  build(s) {
    backdrop(s, 0); s.disc(9.4, 0, 0); s.prop(P.stoa(4, 2.3), -9.4, 0, -3.0); s.prop(P.olive(1.4), 7.6, 0, -2.4);
    const z = who(s, 'zenoOld', 1.6, [[0, -5.0, 1.0, 90, 'walk'], [0.3, -0.6, 1.0, 90, 'walk'], [0.36, 0.4, 1.0, 90, 'crouch', { fall: 0.75 }], [0.44, 0.4, 1.0, 40, 'strike', { fall: 0.6 }], [0.72, 0.4, 1.0, 40, 'crouch', { fall: 0.6 }], [0.9, 0.4, 1.0, 20, 'sit', { fall: 1 }]]);
    who(s, 'folk', 1.3, [[0, 5.6, 1.6, -70, 'idle'], [0.38, 5.6, 1.6, -70, 'point'], [0.9, 5.6, 1.6, -70, 'bow']], { robe: 0x9aa6ad });
    s.prop(P.cloud(0xf3eee2), 0.4, 2.0, 1.0, 0.5, 0, (tau, t, o) => { const u = sst(0.9, 1.0, tau); o.visible = u > 0.01; o.position.y = 2.0 + u * 2.4 + Math.sin(t) * 0.1; });
    s.label('九十八岁（传说）', [0.4, 6.4, 0], 0.26, 9, '');
  },
});

// ───── 四　悬置判断 ─────
// 15：皮浪跟着军队到过印度
scene(15, 15, {
  chap: '四　什么都不断言', re: [18, 36, 53, 71], cam: [K(0, -7, 0.82, -7.5, 3.2), K(0.5, 0, 0.86, 0.5, 3.4), K(0.62, 3, 0.9, 3.5, 4.0), K(0.7, 0, 1, 0, 4.4), K(9, 0, 0.95, 0, 4.4)],
  build(s) {
    backdrop(s, 2); s.disc(9.6, 0, 0);
    s.prop(P.oak(), 6.2, 0, -1.4, 1.6); who(s, 'yogi', 1.4, [[0, 5.6, 0.6, -70, 'sit']]);
    [0, 1, 2].forEach(i => who(s, 'guard', 1.25, [[0, -12 - i * 1.6, -1.0, 90, 'walk'], [0.5, -3.0 - i * 1.6, -1.0, 90, 'walk'], [0.56, -3.0 - i * 1.6, -1.0, 90, 'idle']]));
    const py = pyr(s, [[0, -9.0, 1.2, 90, 'walk'], [0.5, 1.2, 1.2, 90, 'walk'], [0.56, 1.8, 1.2, 80, 'think'], [0.66, 1.8, 1.2, 0, 'talk'], [0.9, 1.8, 1.2, 0, 'scratch']], 1.6);
    s.label('印度', [5.6, 7.0, -1.4], 0.42, 0.68, 'ink big');
    s.dia(BX(600, 215, 620, 104, '事物本身是什么样？', { s: 50 }) + CT(1010, 215, 64, '？', { f: C.blue, s: 84 }), 0.7, 9);
  },
});
// 16：蜂蜜是甜是苦？标准的标准
scene(16, 16, {
  chap: '四　什么都不断言', cam: DRIFT(-0.7, 0.7),
  build(s) {
    side(s, 1);
    pyr(s, [[0, -9.3, 1.0, 40, 'talk'], [0.4, -9.3, 1.0, 40, 'point']], 1.4);
    stu(s, [[0, 9.3, 1.0, -40, 'idle'], [0.42, 9.3, 1.0, -40, 'scratch'], [0.8, 9.3, 1.0, -40, 'sigh']], 1.35);
    const face = (x, c) => CI(x, 300, 62, { f: c, sw: 5 }) + CI(x - 22, 285, 7, { f: C.ink }) + CI(x + 22, 285, 7, { f: C.ink });
    s.dia(PA('M750 245 h100 v30 a70 80 0 0 1 -100 0 z M740 230 h120 v20 h-120 z', { f: C.gold, sw: 5 }) + PA('M770 275 q30 60 60 0', { f: '#f6d98a', sw: 3 }), 0.02, 9);
    s.dia(face(480, '#f0cfa8') + PA('M455 322 q25 22 50 0', { sw: 5 }) + AR(710, 300, 570, 300, { sw: 6 }) + T(480, 400, '甜', { s: 60, f: C.teal }), 0.1, 9);
    s.dia(face(1120, '#e6d06a') + PA('M1095 332 q25 -20 50 0', { sw: 5 }) + AR(890, 300, 1030, 300, { sw: 6 }) + T(1120, 400, '苦', { s: 60, f: C.red }), 0.26, 9);
    [0, 1, 2, 3].forEach(i => s.dia((i ? AR(420 + i * 260 - 100 + i * 8, 560, 420 + i * 260 - 68 - i * 4, 560, { sw: 5, draw: false }) : '') + BX(310 + i * 262, 560, 190 - i * 8, 80 - i * 6, i ? '标准的…' : '标准', { s: 42 - i * 2, f: i ? C.paper : C.ink }), 0.58 + i * 0.09, 9));
    s.dia(T(1390, 560, '……', { s: 60 }), 0.92, 9);
  },
});
// 17：药方三：悬置判断，安宁像影子一样跟来
scene(17, 17, {
  chap: '四　什么都不断言', cam: [K(0, -3, 1, -2.5, 4.8), K(0.34, 3, 1, 2.5, 4.8), K(0.62, 0, 0.97, 0, 4.8), K(9, 0, 0.9, 0, 4.8)],
  build(s) {
    backdrop(s, 1); s.disc(9.4, 0, 0); s.prop(P.olive(1.5), -7.4, 0, -2.4); s.prop(P.olive(1.3), 7.6, 0, -2.2);
    const py = pyr(s, [[0, 0, 1.0, 0, 'talk'], [0.34, 0, 1.0, 0, 'think'], [0.62, 0, 1.0, 0, 'sit'], [0.8, 0, 1.0, 0, 'sitnod']], 1.7);
    who(s, 'folk', 1.3, [[0, -5.0, 1.6, 60, 'talk'], [0.3, -5.0, 1.6, 60, 'point'], [0.7, -5.0, 1.6, 60, 'scratch']], { robe: 0xd8b04a });
    who(s, 'folk', 1.3, [[0, 5.0, 1.6, -60, 'talk'], [0.36, 5.0, 1.6, -60, 'point'], [0.7, 5.0, 1.6, -60, 'scratch']], { robe: 0x9aa6ad });
    s.dia(rx('药方三', '悬置判断', C.blue, 640, 205) + T(1060, 207, 'epochē', { s: 50, f: C.soft, it: 1 }), 0.14, 9);
    s.dia(`<g class="bal">${LN(-170, 0, 170, 0, { sw: 8 })}${BX(-170, 62, 130, 76, '是', { s: 48, f: C.teal })}${BX(170, 62, 130, 76, '否', { s: 48, f: C.red })}${LN(-170, 0, -170, 24, { sw: 5 })}${LN(170, 0, 170, 24, { sw: 5 })}</g>` + PA('M800 330 v130 M740 460 h120', { sw: 8 }), 0.32, 0.8, { upd: (tau, t, g) => g.querySelector('.bal').setAttribute('transform', `translate(800 335) rotate(${Math.sin(t * 1.4) * 4})`) });
    s.label('安宁 <i>ataraxia</i>', py, 0.84, 9, 'teal big', 0.7);
  },
});
// 18：那还吃不吃饭？显现照办，断言不表态
scene(18, 18, {
  chap: '四　什么都不断言', cam: [K(0, -4.2, 0.72, -4.2, 2.8), K(0.28, -4.2, 0.72, -4.2, 2.8), K(0.42, 2, 0.9, 2.5, 3.8), K(0.5, 0, 1, 0, 4.9), K(9, 0, 0.95, 0, 4.9)],
  build(s) {
    backdrop(s, 0); s.disc(9.4, 0, 0);
    s.prop(P.table(), 1.6, 0, 0.8, 1.2); s.prop(P.bread(), 1.4, 1.03, 0.9, 1.4, 0, (tau, t, o) => { o.scale.setScalar(1.4 * (1 - 0.6 * sst(0.4, 0.56, tau))); });
    pyr(s, [[0, 3.2, -0.4, -30, 'idle'], [0.34, 3.2, -0.4, -30, 'talk'], [0.42, 3.2, -0.4, -60, 'grab'], [0.56, 3.2, -0.4, -30, 'nod'], [0.8, 3.2, -0.4, -30, 'talk']], 1.6);
    stu(s, [[0, -4.2, 1.2, 60, 'scratch'], [0.1, -4.2, 1.2, 60, 'talk'], [0.3, -4.2, 1.2, 60, 'point'], [0.5, -4.2, 1.2, 60, 'think'], [0.9, -4.2, 1.2, 60, 'write']], 1.45);
    s.dia(BX(330, 190, 200, 84, '感受', { f: C.teal, s: 48 }) + T(455, 190, '“我饿了”', { s: 46, a: 'start' }) + AR(730, 190, 850, 190, { sw: 6, c: 'teal' }) + T(880, 190, '照着办', { s: 48, f: C.teal, a: 'start' }) + tick(1090, 190, 1.3), 0.46, 9);
    s.dia(BX(330, 310, 200, 84, '断言', { f: C.grey, s: 48 }) + T(455, 310, '“饥饿是坏事”', { s: 46, a: 'start' }) + AR(800, 310, 920, 310, { sw: 6, c: 'grey' }) + T(950, 310, '不表态', { s: 48, f: C.grey, a: 'start' }), 0.66, 9);
  },
});
// 19：只盯监控做运维
scene(19, 19, {
  chap: '四　什么都不断言', cam: ZOOM(),
  build(s) {
    side(s, 1);
    stu(s, [[0, -9.3, 1.0, 40, 'talk'], [0.3, -9.3, 1.0, 40, 'point'], [0.6, -9.3, 1.0, 40, 'think']], 1.35);
    pyr(s, [[0, 9.3, 1.0, -40, 'idle'], [0.6, 9.3, 1.0, -40, 'nod']], 1.4);
    let d = 'M250 470'; for (let i = 1; i <= 24; i++) d += ` L${250 + i * 20} ${470 - (i > 15 && i < 21 ? [60, 150, 210, 180, 90][i - 16] : 0) - Math.sin(i * 1.7) * 14}`;
    s.dia(R(490, 390, 560, 330, { f: C.ink, r: 12 }) + LN(240, 330, 740, 330, { st: C.red, sw: 4, dash: '12 10' }) + PA(d, { st: '#7fd0a0', sw: 6, draw: true }) + `<circle class="led" cx="715" cy="262" r="15" fill="${C.red}"/>` + T(490, 175, '监控', { s: 52 }), 0.1, 9, { draw: 0.25, upd: (tau, t, g) => g.querySelector('.led').setAttribute('opacity', tau > 0.3 && Math.sin(t * 9) > 0 ? 1 : 0.1) });
    s.dia(AR(800, 330, 900, 330, { sw: 7, c: 'teal' }) + [0, 1, 2].map(i => R(980 + i * 110, 330, 86, 110, { f: i === 2 ? '#9fd0c0' : C.paper, sw: 5, r: 8, dash: i === 2 ? '10 8' : null }) + CI(980 + i * 110, 300, 8, { f: C.teal }) + LN(955 + i * 110, 345, 1005 + i * 110, 345, { sw: 4 })).join('') + T(1090, 232, '扩容', { s: 50, f: C.teal }) + tick(1330, 330, 1.5), 0.36, 9);
    s.dia(BX(1010, 520, 420, 88, '架构对不对？', { s: 46 }) + AR(1230, 520, 1300, 520, { sw: 6, c: 'grey' }) + BX(1400, 520, 170, 80, '悬置', { f: C.grey, s: 46 }), 0.64, 9);
  },
});
// 20：怀疑要不要怀疑自己？泻药
scene(20, 20, {
  chap: '四　什么都不断言', cam: [K(0, -2, 1, -1.5, 4.8), K(9, 2, 0.94, 1.5, 4.8)],
  build(s) {
    backdrop(s, 2); s.disc(9.4, 0, 0);
    stu(s, [[0, -4.4, 1.2, 60, 'point'], [0.3, -4.4, 1.2, 60, 'scratch'], [0.46, -4.4, 1.2, 60, 'think'], [0.9, -4.4, 1.2, 60, 'laugh']], 1.45);
    pyr(s, [[0, 4.2, 1.2, -60, 'idle'], [0.42, 4.2, 1.2, -60, 'nod'], [0.5, 4.2, 1.2, -60, 'talk'], [0.9, 4.2, 1.2, -60, 'cheer']], 1.6);
    s.dia(BX(560, 220, 400, 96, '一切都要怀疑', { s: 50 }) + `<g class="loop">${PA('M0 -70 a70 70 0 1 1 -62 36', { st: C.red, sw: 8, ar: 'red' })}</g>`, 0.04, 0.56, { upd: (tau, t, g) => g.querySelector('.loop').setAttribute('transform', `translate(900 220) rotate(${t * 60})`) });
    s.dia(`<g class="bt">${R(0, 0, 130, 190, { f: C.paper, sw: 6, r: 16 })}${R(0, -118, 70, 46, { f: C.earth, sw: 5, r: 6 })}${R(0, 10, 130, 80, { f: C.red, st: C.ink, sw: 0, r: 0 })}${T(0, 12, '泻药', { s: 44, f: C.paper, halo: null })}</g>` + [0, 1, 2, 3, 4, 5].map(i => `<circle class="tx" r="${12 + (i % 3) * 4}" fill="#6a8a4a" stroke="${C.ink}" stroke-width="3"/>`).join(''), 0.58, 9, { upd: (tau, t, g) => { const u = sst(0.7, 0.86, tau), v = sst(0.86, 0.99, tau); g.querySelector('.bt').setAttribute('transform', `translate(${700 + v * 520} ${250 + v * 60}) rotate(${v * 50})`); g.querySelector('.bt').setAttribute('opacity', 1 - 0.85 * v); g.querySelectorAll('.tx').forEach((e, i) => { const w = clamp(u * 1.6 - i * 0.1, 0, 1); e.setAttribute('cx', 880 + (i % 3) * 50 + w * 420); e.setAttribute('cy', 215 + Math.floor(i / 3) * 60 + w * 40); e.setAttribute('opacity', 1 - w); }); } });
  },
});

// ───── 五　三张药方 ─────
// 21：三家摆在一起
scene(21, 21, {
  chap: '五　三张药方', cam: DRIFT(0.7, -0.7),
  build(s) {
    side(s, 0);
    stu(s, [[0, -9.3, 1.0, 40, 'write'], [0.9, -9.3, 1.0, 40, 'cheer']], 1.35);
    who(s, 'folk', 1.35, [[0, 9.3, 1.0, -40, 'idle'], [0.8, 9.3, 1.0, -40, 'nod']], { robe: 0x9aa6ad });
    [['伊壁鸠鲁', '少要一点', '减负', '#5f8a52', 0.14], ['斯多葛', '改判断', '容错', C.red, 0.36], ['怀疑论', '悬置判断', '优雅降级', C.blue, 0.5]].forEach(([n, a, b, c, t], i) => { const x = 360 + i * 440; s.dia(R(x, 400, 380, 430, { r: 12, sw: 5, st: c }) + R(x, 235, 380, 100, { f: c, st: c, sw: 5, r: 12 }) + T(x, 237, n, { s: 54, f: C.paper, halo: null }) + T(x, 350, '药方', { s: 34, f: C.soft, halo: null }) + T(x, 405, a, { s: 52, halo: null }) + LN(x - 150, 460, x + 150, 460, { st: C.grey, sw: 3 }) + T(x, 500, '工程师说法', { s: 34, f: C.soft, halo: null }) + T(x, 558, b, { s: 52, f: c, halo: null }), t, 9); });
  },
});
// 22：三张药方的后来
scene(22, 22, {
  chap: '五　三张药方', cam: ZOOM(),
  build(s) {
    side(s, 1);
    who(s, 'marcus', 1.4, [[0, -9.3, 1.0, 40, 'idle'], [0.2, -9.3, 1.0, 40, 'point']]);
    who(s, 'scientist', 1.35, [[0, 9.3, 1.0, -40, 'idle'], [0.5, 9.3, 1.0, -40, 'nod'], [0.8, 9.3, 1.0, -40, 'think']]);
    const ic = [x => PA(`M${x} -44 v88 M${x - 28} -16 h56`, { sw: 9 }), x => CI(x, 0, 9, { f: C.ink }) + [0, 60, 120].map(a => `<ellipse cx="${x}" cy="0" rx="44" ry="16" fill="none" stroke="${C.ink}" stroke-width="4" transform="rotate(${a} ${x} 0)"/>`).join(''), x => PA(`M${x - 34} 20 a34 34 0 1 1 68 0 q0 22 -34 26 q-34 -4 -34 -26 z`, { f: C.paper, sw: 5 }) + T(x, 6, '？', { s: 40, halo: null })];
    [['斯多葛 · 逻各斯', '基督教神学', C.red, 0.16], ['伊壁鸠鲁 · 原子论', '现代科学', '#5f8a52', 0.4], ['怀疑论 · 怀疑的办法', '笛卡尔', C.blue, 0.64]].forEach(([a, b, c, t], i) => { const y = 235 + i * 150; s.dia(BX(470, y, 500, 96, a, { f: c, s: 44 }) + AR(735, y, 900, y, { sw: 7 }) + G(ic[i](970), `translate(0 ${y})`) + T(1050, y, b, { s: 50, a: 'start' }), t, 9, { draw: 0.08 }); });
  },
});
// 23：《沉思录》
scene(23, 23, {
  chap: '五　三张药方', bg: 'night', cam: [K(0, -0.4, 0.66, -0.4, 2.6), K(0.26, -0.4, 0.66, -0.4, 2.6), K(0.36, 0, 1, 0, 4.6), K(9, 1, 0.94, 0.8, 4.6)],
  build(s) {
    s.disc(9.2, 0, 0, 0, 0x8f96a8);
    s.prop(P.tent(0xb9a6c9), -5.6, 0, -1.6, 2.2, 0.3); s.prop(P.tent(0xe6dfcf), 6.4, 0, -2.6, 1.6, -0.3); s.prop(P.fire(), 3.4, 0, 1.0, 1.3, 0, (tau, t, o) => { o.scale.setScalar(1.3 * (1 + 0.08 * Math.sin(t * 11))); });
    s.prop(P.table(), -0.4, 0, 1.0, 1.0); s.prop(P.scroll(), -0.4, 0.92, 1.1, 1.6, 0.3);
    who(s, 'marcus', 1.6, [[0, -0.4, -0.2, 0, 'think'], [0.3, -0.4, -0.2, 0, 'write']]);
    who(s, 'guard', 1.25, [[0, 8.0, 0.6, -60, 'idle']]);
    s.prop(P.moon(), 7.5, 9.6, -8);
    s.dia(R(400, 265, 250, 300, { f: '#7a4e9a', r: 8, st: LIGHT }) + R(408, 225, 180, 130, { f: C.paper, sw: 3, r: 6 }) + T(408, 227, '沉思录', { s: 50, halo: null }) + T(400, 355, '马可·奥勒留', { s: 32, f: LIGHT, halo: null }), 0.3, 9);
    s.dia(T(1150, 240, '原题：写给自己', { s: 50, f: '#f6d98a', halo: null }), 0.62, 9);
  },
});
// 24：下一讲，中世纪哲学
scene(24, 24, {
  chap: '五　三张药方', cam: [K(0, -1, 1.0, 0, 3.8, 1.25), K(0.5, 0.5, 0.95, 0.5, 3.8), K(9, 0.5, 0.88, 0.5, 3.8)],
  build(s) {
    backdrop(s, 1); s.disc(9.4, 0, 0);
    s.prop(build(b => b.box(0xcfc6ae, 3.4, 4.6, 2.4, 0, 2.3, 0).cone(0x8a6a58, 2.6, 2.2, 0, 5.7, 0, [0, 0.785, 0]).box(0x3a2a20, 1.0, 2.0, 0.2, 0, 1.0, 1.2).box(0xd8a634, 0.14, 1.3, 0.14, 0, 7.4, 0).box(0xd8a634, 0.7, 0.14, 0.14, 0, 7.6, 0).box(0x6fa6c0, 0.6, 1.0, 0.1, -1.0, 3.2, 1.2).box(0x6fa6c0, 0.6, 1.0, 0.1, 1.0, 3.2, 1.2)), -4.6, 0, -2.4);
    s.prop(temple(), 5.4, 0, -3.0, 0.9);
    const mk2 = who(s, 'monk', 1.5, [[0, -1.6, 1.4, 30, 'idle'], [0.3, -1.6, 1.4, 30, 'pray'], [0.62, -1.6, 1.4, 60, 'point']]);
    const ph = who(s, 'parm', 1.5, [[0.2, 9.5, 1.6, -90, 'walk'], [0.42, 3.0, 1.6, -80, 'idle'], [0.62, 2.2, 1.6, -80, 'carry'], [0.88, 2.2, 1.6, 0, 'scratch']]);
    s.label('神学', mk2, 0.3, 9, '', 0.5); s.label('哲学', ph, 0.44, 9, 'teal', 0.5);
    s.label('下一讲 · <b>中世纪哲学</b>', [2.6, 8.6, 0], 0.03, 9, 'ink big');
  },
});

boot();
