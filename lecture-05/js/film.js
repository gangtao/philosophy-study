// 《思想的力量》第 5 讲：亚里士多德。解说稿、场景、图表都在这一个文件里。
import * as THREE from 'three';
import { setScript, scene, card, boot, E } from './engine.js';
import { hill, pine, temple, column, build, lerp, clamp, sst, INK, WOOD, GOLD, WHITE, OUT_MID, B, mk } from './kit.js';
import { makeHorse, poseHorse } from './chibi.js';
import { T, R, BX, LN, AR, PA, CI, C, G } from './diag.js';

// 解说稿：一句一个镜头。gap 是这一句后面多留的空档（秒）：一个故事讲完停 1.3，一章讲完停 1.9。
const SCRIPT = [
  /* 0 */ { text: '雅典城外的学园里，来了一个十七岁的少年。这一待，就是二十年。', gap: 1.3 },
  /* 1 */ { text: '他叫亚里士多德，是柏拉图最得意的学生，也是拆老师的台最不留情的一个。后人替他总结了一句话：吾爱吾师，吾更爱真理。', gap: 4.5 },
  /* 2 */ { text: '他是这样批评老师的：为了解释眼前这朵花为什么美，你在天上又立了一个“美本身”。这不算解释，只是把世界复制了一份。', gap: 1.3 },
  /* 3 */ { text: '他的办法是，把形式请回地面。橡树之所以是橡树，不靠天上的理念，靠的是它自己身上的结构。', gap: 1.3 },
  /* 4 */ { text: '每样东西都是材料加结构。同一块青铜，可以铸成雕像，也可以打成一口锅。青铜是质料，形状是形式，两样拆不开。', gap: 1.3 },
  /* 5 */ { text: '用工程师的话说，这就是数据加表结构。没有表结构，字节只是噪音。没有数据，表结构只是一张空表。', gap: 1.9 },
  /* 6 */ { text: '想真正弄懂一样东西，他说，要回答四个问题。这就是四因说。', gap: 1.3 },
  /* 7 */ { text: '拿一尊雕像来说。它是什么做的？青铜。做成什么样？神像。谁做的？雕塑家。做来干什么？供奉神明。', gap: 1.3 },
  /* 8 */ { text: '这套问法今天还在用。线上出了故障，复盘时问的也是这四句：哪里坏了，怎么坏的，谁触发的，当初这么设计是想干什么。', gap: 1.3 },
  /* 9 */ { text: '争议最大的是第四问：目的。他说石头下落，是为了回到大地。近代物理学把这种说法赶了出去。可在生物学里，“心脏是为了泵血”至今还是好解释。', gap: 1.3 },
  /* 10 */ { text: '可没有设计者，哪来的目的？《自私的基因》给了一个答案：目的不在谁的脑子里，在自然选择的历史里。泵血泵得好的，活了下来。', gap: 1.9 },
  /* 11 */ { text: '质料和形式，还帮他解开了一个老难题。巴门尼德说变化不可能，因为有不能来自无。亚里士多德的解法是：变化不是无中生有，而是从潜能到现实。', gap: 1.3 },
  /* 12 */ { text: '橡子不是橡树，可它也不是“无”。它是一棵潜在的橡树。', gap: 1.3 },
  /* 13 */ { text: '老子说“有生于无”，那个“无”也不是空无一物。量子物理里的真空，同样不空。它们都更像亚里士多德说的潜能。', gap: 1.9 },
  /* 14 */ { text: '道理要让人信服，要靠推理。他还一个人开创了一门学问：逻辑学。人都会死，苏格拉底是人，所以苏格拉底会死。这叫三段论。', gap: 1.3 },
  /* 15 */ { text: '他发现，推理对不对，只看形式，不看内容。把“人”换成猫，换成程序员，照样成立。这就像编译器：先不管你想说什么，只查语法通不通。', gap: 1.9 },
  /* 16 */ { text: '万物都有目的，那人的目的是什么？他的答案是幸福。可幸福不是一种感觉，而是一种活动：把人的本事发挥到最好，就像琴师把琴弹好。', gap: 1.3 },
  /* 17 */ { text: '好品格也不靠讲道理，靠练。练什么？练中道。勇敢在怯懦和鲁莽之间。可它不是固定的中点，要看人，看场合，看时局。', gap: 1.3 },
  /* 18 */ { text: '这和儒家的中庸像吗？像，但不一样。中道是给一个个参数调优，中庸讲的是整个系统的稳态。', gap: 1.9 },
  /* 19 */ { text: '这些学问，他在哪里讲？柏拉图去世后，学园传给了别人。他离开雅典，多年后回来办了自己的学校，叫吕克昂。他爱带着学生在回廊里边走边讲，后人叫他们“逍遥学派”。', gap: 1.3 },
  /* 20 */ { text: '他还当过家庭教师，学生是十三岁的马其顿王子，后来的亚历山大大帝。', gap: 1.3 },
  /* 21 */ { text: '公元前 323 年，亚历山大去世，雅典人给他安了一个罪名，和当年苏格拉底的一样：不敬神。苏格拉底留下来，喝了毒酒。他选择离开。', gap: 1.3 },
  /* 22 */ { text: '临走时他说：我不让雅典人第二次对哲学犯罪。一年后，他在外地去世，六十二岁。', gap: 1.9 },
  /* 23 */ { text: '他的体系太成功了。此后近两千年，学者说起“那位哲学家”，指的就是他。直到伽利略，才有人敢用实验说他错了。', gap: 1.3 },
  /* 24 */ { text: '比结论更值得留下的，是他的方法：观察，分类，定义，推理，再回到经验里检验。这是科学的胚胎。', gap: 1.9 },
  /* 25 */ { text: '想读原文，可以从《尼各马可伦理学》开始。提醒一句：他传下来的都是讲课笔记，读起来比柏拉图硬得多。', gap: 1.3 },
  /* 26 */ { text: '下一讲，希腊化哲学：乱世里，人怎样才能内心安宁？三家“心灵药房”开张了。', gap: 4.3 },
];
const voice = await fetch('timing.json').then(r => r.ok ? r.json() : null).catch(() => null);
// 场景里的 τ 是按“这句话说到第几个字”的比例写的；有配音时用 timing.json 里每小段的起止把它换算成秒（engine.js 的 w）
if (voice && voice.w) SCRIPT.forEach((l, i) => { l.w = voice.w[i]; });
setScript(SCRIPT, voice && voice.durs);
card(1, 4.4, '<h1>亚里士多德</h1><h2>把理念拉回地面</h2><div class="seal">《思想的力量》· 第 5 讲</div>');
card(26, 4.2, '<h1 style="font-size:10vh">下一讲 · 希腊化哲学</h1><h2>《思想的力量》· 第 5 讲完</h2>');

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

// ───── 一　最不留情的学生 ─────
// 0：十七岁的少年进学园，一待二十年
scene(0, 0, {
  chap: '一　最不留情的学生', cam: [K(0, -8, 0.8, -8.5, 3.0), K(0.4, -5, 0.78, -5.6, 3.0), K(0.62, 0, 1, 0, 3.6), K(9, 0, 0.92, 0, 3.6)],
  build(s) {
    backdrop(s, 0); s.disc(9.6, 0, 0);
    s.prop(P.olive(1.5), -7.8, 0, -3.2); s.prop(P.olive(1.2), 8.0, 0, -2.6); s.prop(column(3.0), -4.0, 0, -4.4); s.prop(column(3.0), 4.0, 0, -4.4);
    s.prop(P.board(), 0, 0, -3.0, 1.25); s.prop(P.torus(0.55), 0, 2.4, -2.85);
    pla(s, [[0, 2.9, -1.6, -30, 'talk'], [0.3, 2.9, -1.6, -50, 'point'], [0.62, 2.9, -1.6, -20, 'talk']], 1.55);
    [[-2.6, 1.9, 0xb9ae96], [-0.2, 2.6, 0x9aa6ad], [2.6, 2.2, 0xd8b04a], [5.0, 1.2, 0xa8b0a8]].forEach(([x, z, c], i) => who(s, 'folk', 1.15, [[0, x, z, 180 - x * 6, 'sit'], [0.3 + i * 0.1, x, z, 180 - x * 6, i % 2 ? 'sitnod' : 'sitthink']], { robe: c }));
    ari(s, [[0, -11.5, 1.2, 90, 'walk'], [0.4, -5.6, 1.4, 90, 'walk'], [0.5, -5.6, 1.4, 150, 'sit'], [0.68, -5.6, 1.4, 150, 'sit', { vis: false }]], 1.2, { beard: null });
    ari(s, [[0.68, -5.6, 1.4, 150, 'sitthink'], [0.9, -5.6, 1.4, 150, 'sitpoint']], 1.5);
    const ag = s.label('17 岁', [-5.6, 4.9, 1.4], 0.34, 9, 'big'); ag.text = tau => `<b>${Math.round(17 + 20 * sst(0.68, 0.94, tau))}</b> 岁`;
    s.label('雅典 · 柏拉图学园', [0, 8.3, 0], 0.62, 9, 'ink big');
  },
});
// 1：他叫亚里士多德，拆老师的台最不留情。吾爱吾师，吾更爱真理
scene(1, 1, {
  chap: '一　最不留情的学生', cam: [K(0, -3.2, 0.7, -3.2, 2.6), K(0.34, -3.2, 0.7, -3.2, 2.6), K(0.5, 1.5, 0.85, 1.6, 3.4), K(0.64, 0.4, 1, 0.4, 4.5), K(9, 0, 0.94, 0, 4.5)],
  build(s) {
    backdrop(s, 1); s.disc(9.2, 0, 0);
    s.prop(column(3.0), -7.6, 0, -2.8); s.prop(column(3.0), 7.6, 0, -2.8);
    const drop = tau => 0.26 * sst(0.6, 0.64, tau);
    s.prop(box3(0xcfc6ae, 2.4, 0.26, 1.8), 3.8, 0, 0.2);
    s.prop(box3(0xb9b09a, 2.4, 0.26, 1.8), 3.8, 0.26, 0.2, 1, 0, (tau, t, o) => { o.position.x = 3.8 - 3.0 * sst(0.5, 0.62, tau); o.position.y = 0.26 * (1 - sst(0.6, 0.66, tau)); });
    s.prop(box3(0xcfc6ae, 2.4, 0.26, 1.8), 3.8, 0.52, 0.2, 1, 0, (tau, t, o) => { o.position.y = 0.52 - drop(tau); });
    pla(s, [[0, 3.8, 0.2, -40, 'talk', { y: 0.78 }], [0.3, 3.8, 0.2, -40, 'lookup', { y: 0.78 }], [0.6, 3.8, 0.2, -40, 'lookup', { y: 0.78 }], [0.64, 3.8, 0.2, -40, 'scratch', { y: 0.52 }], [0.84, 3.8, 0.2, -40, 'nod', { y: 0.52 }]], 1.55);
    const ar = ari(s, [[0, -3.2, 1.4, 30, 'idle'], [0.1, -3.2, 1.4, 30, 'nod'], [0.4, -3.2, 1.4, 60, 'walk'], [0.5, 0.9, 1.0, 80, 'pull'], [0.62, -0.6, 1.2, 80, 'pull'], [0.7, -0.6, 1.2, 20, 'talk'], [0.84, -0.6, 1.2, 0, 'point']], 1.7);
    stu(s, [[0, -7.6, 1.4, 50, 'idle'], [0.56, -7.6, 1.4, 50, 'laugh'], [0.8, -7.6, 1.4, 50, 'write']], 1.3);
    s.label('亚里士多德 <i>Aristotle</i>', ar, 0.05, 0.42, 'big', 0.6);
    s.dia(R(800, 225, 980, 130, { f: C.ink }) + T(800, 227, '吾爱吾师，吾更爱' + `<tspan fill="#f6d98a">真理</tspan>`, { s: 68, f: C.paper, halo: null }), 0.68, 9);
  },
});

// ───── 二　形式回到地面 ─────
// 2：天上又立了一个“美本身”，只是把世界复制了一份
scene(2, 2, {
  chap: '二　形式回到地面', cam: [K(0, -6.2, 0.72, -6.2, 2.8), K(0.3, -6.2, 0.72, -6.2, 2.8), K(0.5, -3, 0.9, -4, 4.4), K(0.8, 0, 1.02, 0, 3.9), K(9, 0, 0.95, 0, 3.9)],
  build(s) {
    backdrop(s, 2); s.disc(9.6, 0, 0);
    s.prop(P.flower(), -1.6, 0, 2.0, 1.7); s.prop(P.olive(1.3), 2.4, 0, 0.2); s.prop(P.amphora(), 5.2, 0, 1.6, 1.2);
    s.prop(P.cloud(0xe9e5da), 1.8, 4.9, -3, 1.7, 0, (tau, t, o) => { o.position.y = 4.9 + Math.sin(t * 1.1) * 0.08; });
    const bob = (y, ph) => (tau, t, o) => { o.position.y = y + Math.sin(t * 1.3 + ph) * 0.1; };
    const up = (a, y, ph) => (tau, t, o) => { pop(a, a + 0.06)(tau, t, o); o.position.y = y + Math.sin(t * 1.3 + ph) * 0.1; };
    s.prop(sized(gild(P.flower()), 1.5), -1.6, 6.9, -2.4, 1.5, 0, up(0.46, 6.9, 0));
    s.prop(sized(gild(P.olive(1)), 1.1), 2.4, 6.9, -2.4, 1.1, 0, up(0.8, 6.9, 1));
    s.prop(sized(gild(P.amphora()), 1.1), 5.2, 7.2, -2.4, 1.1, 0, up(0.86, 7.2, 2));
    pla(s, [[0, 8.0, 2.0, -50, 'idle'], [0.4, 8.0, 2.0, -50, 'lookup'], [0.5, 8.0, 2.0, -50, 'point'], [0.7, 8.0, 2.0, -50, 'idle']], 1.5);
    ari(s, [[0, -6.2, 1.8, 50, 'talk'], [0.18, -6.2, 1.8, 50, 'point'], [0.45, -6.2, 1.8, 50, 'lookup'], [0.66, -6.2, 1.8, 50, 'scratch'], [0.8, -6.2, 1.8, 50, 'sigh']], 1.6);
    s.label('<b>美本身</b>', [-5.2, 7.9, -2.4], 0.52, 9, 'big');
    s.label('世界 <b>×2</b>', [8.8, 8.2, -2.4], 0.88, 9, 'big');
  },
});
// 3：把形式请回地面，橡树靠自己身上的结构
scene(3, 3, {
  chap: '二　形式回到地面', cam: [K(0, -3.5, 0.95, -3.5, 4.7), K(0.12, -3.5, 0.95, -3.5, 4.7), K(0.4, -3.5, 0.78, -3.8, 3.4), K(0.7, 0, 1, 0, 3.9), K(9, 0, 0.95, 0, 3.9)],
  build(s) {
    backdrop(s, 1); s.disc(9.6, 0, 0);
    s.prop(P.oak(), 2.4, 0, -0.6, 1.75);
    s.prop(P.cloud(0xe9e5da), -4.6, 6.4, -3, 1.5, 0, (tau, t, o) => { o.position.y = 6.4 + Math.sin(t * 1.1) * 0.08 + 6 * sst(0.56, 0.72, tau); });
    s.prop(P.ball(0xf6d04a, 0.5), 0, 0, 0, 1, 0, (tau, t, o) => { const u = sst(0.12, 0.34, tau); o.position.set(lerp(-4.6, 2.4, u), lerp(7.6, 4.6, u) + Math.sin(u * 3.14) * 0.9, lerp(-2.2, -0.4, u)); o.visible = tau < 0.36; o.material = GOLDM; });
    s.prop(P.torus(1.9), 2.4, 4.7, -0.5, 1, 0, (tau, t, o) => { const k = sst(0.34, 0.44, tau); o.visible = k > 0.01; o.scale.setScalar(k * (1 + 0.06 * Math.sin(t * 3))); o.rotation.y = Math.sin(t * 0.7) * 0.3; });
    ari(s, [[0, -3.0, 1.8, 20, 'lookup'], [0.12, -3.0, 1.8, 20, 'pull'], [0.36, -3.0, 1.8, 60, 'point'], [0.8, -3.0, 1.8, 30, 'talk']], 1.65);
    pla(s, [[0, -7.6, 2.6, 40, 'lookup'], [0.4, -7.6, 2.6, 60, 'scratch'], [0.7, -7.6, 2.6, 60, 'sigh']], 1.45);
    stu(s, [[0, 7.6, 2.6, -50, 'idle'], [0.4, 7.6, 2.6, -50, 'lookup'], [0.82, 7.6, 2.6, -50, 'write']], 1.3);
    s.label('<b>形式</b>就在事物之中', [-4.4, 7.6, -0.6], 0.78, 9, 'big');
  },
});
// 4：同一块青铜，铸成雕像，打成锅。质料与形式
scene(4, 4, {
  chap: '二　形式回到地面', cam: [K(0, 0, 0.66, 0, 2.6), K(0.5, 0.6, 0.7, 0.3, 2.8), K(0.62, 0, 1, 0, 4.7), K(9, 0, 0.95, 0, 4.7)],
  build(s) {
    backdrop(s, 1); s.disc(9.4, 0, 0);
    s.prop(box3(0x8a6a48, 2.6, 0.9, 1.4), 0, 0, 0.8);
    s.prop(box3(BRZ, 1.1, 0.7, 0.8), 0, 0.9, 0.8, 1, 0, (tau, t, o) => { o.scale.setScalar(1 + 0.12 * sst(0.2, 0.25, tau) * (1 - sst(0.25, 0.32, tau))); });
    const fly = (a, x1) => (tau, t, o) => { const u = sst(a, a + 0.07, tau); o.visible = u > 0.01 && u < 0.99; o.position.set(lerp(0, x1, u), 1.6 + Math.sin(u * 3.14) * 2.2, 1.0); };
    s.prop(P.ball(BRZ, 0.3), 0, 0, 0, 1, 0, fly(0.33, -5.2)); s.prop(P.ball(BRZ, 0.3), 0, 0, 0, 1, 0, fly(0.47, 5.2));
    s.prop(sized(P.statue(), 1.5), -5.2, 0, 1.2, 1.5, 0.3, pop(0.4, 0.46)); s.prop(sized(P.pot(), 1.5), 5.2, 0, 1.2, 1.5, 0, pop(0.54, 0.6));
    who(s, 'smith', 1.5, [[0, 0, -0.6, 0, 'idle'], [0.2, 0, -0.6, 0, 'strike'], [0.62, 0, -0.6, 0, 'idle'], [0.9, 0, -0.6, 0, 'cheer']]);
    ari(s, [[0, 8.2, 2.8, -60, 'talk'], [0.62, 8.2, 2.8, -60, 'point'], [0.9, 8.2, 2.8, -60, 'nod']], 1.4);
    stu(s, [[0, -8.4, 2.8, 60, 'idle'], [0.62, -8.4, 2.8, 60, 'write']], 1.3);
    s.dia(BX(500, 215, 380, 110, '质料', { f: C.earth, s: 62 }) + T(500, 305, 'matter', { s: 40, f: C.soft, it: 1 }), 0.64, 9);
    s.dia(T(800, 213, '＋', { s: 84 }) + BX(1100, 215, 380, 110, '形式', { f: C.teal, s: 62 }) + T(1100, 305, 'form', { s: 40, f: C.soft, it: 1 }), 0.76, 9);
  },
});
// 5：数据加表结构
scene(5, 5, {
  chap: '二　形式回到地面', cam: DRIFT(-0.7, 0.7),
  build(s) {
    side(s, 0);
    stu(s, [[0, -9.3, 1.0, 40, 'talk'], [0.3, -9.3, 1.0, 40, 'point'], [0.9, -9.3, 1.0, 40, 'think']], 1.35);
    ari(s, [[0, 9.3, 1.0, -40, 'idle'], [0.6, 9.3, 1.0, -40, 'nod']], 1.4);
    const mono = (x, y, str) => `<text class="deco" x="${x}" y="${y}" font-size="36" font-family="monospace" fill="${C.grey}" text-anchor="middle">${str}</text>`;
    const grid = (x, fill) => R(x, 400, 430, 330, { r: 8 }) + R(x, 270, 430, 70, { f: C.teal, r: 8 }) + LN(x + 55, 235, x + 55, 565, { sw: 3 }) + [305, 370, 435, 500].map(y => LN(x - 215, y, x + 215, y, { sw: 3 })).join('') + T(x - 80, 271, '姓名', { s: 42, f: C.paper, halo: null }) + T(x + 135, 271, '年龄', { s: 42, f: C.paper, halo: null }) + (fill ? [['苏格拉底', 70], ['柏拉图', 80], ['亚里士多德', 62]].map(([n, a], i) => T(x - 80, 339 + i * 65, n, { s: 40, halo: null }) + T(x + 135, 339 + i * 65, a, { s: 42, halo: null })).join('') : '');
    s.dia(R(290, 400, 430, 330, { r: 8, dash: '14 10' }) + ['01101001 110010', '0xF3 0x9A 0x1E 0x07', '10010 011101 01', '0x4B 0x00 0xC7 0x2D', '110 0101 0011 10'].map((r, i) => mono(290, 310 + i * 54, r)).join('') + T(290, 185, '质料 ＝ 数据', { s: 46, f: C.earth }), 0.05, 9);
    s.dia(T(545, 400, '＋', { s: 80 }) + grid(800, false) + T(800, 185, '形式 ＝ 表结构', { s: 46, f: C.teal }), 0.2, 9);
    s.dia(T(1055, 400, '＝', { s: 80 }) + grid(1310, true), 0.3, 9);
    s.dia(BX(290, 630, 220, 76, '噪音', { f: C.red, s: 44 }), 0.5, 9);
    s.dia(BX(800, 630, 220, 76, '空表', { f: C.red, s: 44 }), 0.84, 9);
  },
});

// ───── 三　四因说 ─────
// 6：得回答四个问题
scene(6, 6, {
  chap: '三　四因说', cam: [K(0, 0.4, 0.68, 0.4, 2.8), K(0.26, 0.4, 0.68, 0.4, 2.8), K(0.38, 0, 1, 0, 4.5), K(9, 0, 0.94, 0, 4.5)],
  build(s) {
    backdrop(s, 0); s.disc(9.2, 0, 0);
    s.prop(box3(0xcfc6ae, 1.2, 1.0, 1.2), -3.4, 0, 0.6); s.prop(P.amphora(), -3.4, 1.0, 0.6, 1.3);
    ari(s, [[0, 0.4, 1.2, -30, 'talk'], [0.3, 0.4, 1.2, 0, 'point'], [0.76, 0.4, 1.2, 0, 'cheer']], 1.7);
    [[-7.0, 2.4, 0xb9ae96], [4.6, 2.6, 0x9aa6ad], [7.2, 1.6, 0xd8b04a]].forEach(([x, z, c], i) => who(s, 'folk', 1.15, [[0, x, z, 180 - x * 8, 'sit'], [0.34 + i * 0.1, x, z, 180 - x * 8, i % 2 ? 'sitthink' : 'sitnod']], { robe: c }));
    [C.earth, C.teal, C.blue, C.red].forEach((c, i) => s.dia(CT(380 + i * 280, 215, 74, '？', { f: c, s: 92 }), 0.36 + i * 0.09, 9));
    s.dia(T(800, 365, '四因说 ' + en('the four causes', 44), { s: 66 }), 0.78, 9);
  },
});
// 7：一尊雕像的四个问题
scene(7, 7, {
  chap: '三　四因说', cam: [K(0, -2, 1.02, -1, 4.7), K(9, 2, 0.95, 1, 4.7)],
  build(s) {
    backdrop(s, 2); s.disc(9.6, 0, 0);
    s.prop(box3(0xcfc6ae, 1.6, 0.8, 1.6), 0, 0, 0.6); s.prop(P.statue(), 0, 0.8, 0.6, 1.7, 0.2);
    s.prop(P.torus(1.7), 0, 2.6, 0.8, 1, 0, (tau, t, o) => { const k = sst(0.38, 0.44, tau) * (1 - sst(0.56, 0.62, tau)); o.visible = k > 0.01; o.scale.setScalar(k * (1 + 0.06 * Math.sin(t * 4))); });
    s.prop(box3(BRZ, 1.2, 0.8, 0.9), -5.6, 0, 1.4, 1, 0.3, (tau, t, o) => { o.position.y = 0.5 * Math.abs(Math.sin(sst(0.16, 0.34, tau) * 6.283)); });
    who(s, 'smith', 1.5, [[0, 3.6, 1.6, -70, 'idle'], [0.58, 3.6, 1.6, -70, 'strike'], [0.74, 3.6, 1.6, -70, 'idle']]);
    who(s, 'folk', 1.3, [[0.7, 11.5, 1.4, -90, 'walk'], [0.8, 7.0, 1.4, -80, 'pray'], [0.92, 7.0, 1.4, -80, 'kneel']], { robe: 0xb87a8a });
    stu(s, [[0, -8.6, 1.4, 60, 'think'], [0.8, -8.6, 1.4, 60, 'write']], 1.3);
    [['质料因', 'material', C.earth, 0.2], ['形式因', 'formal', C.teal, 0.42], ['动力因', 'efficient', C.blue, 0.62], ['目的因', 'final', C.red, 0.82]].forEach(([n, e, c, t], i) => s.dia(BX(275 + i * 350, 205, 310, 100, n, { f: c, s: 56 }) + T(275 + i * 350, 290, e, { s: 38, f: C.soft, it: 1 }), t, 9));
  },
});
// 8：故障复盘也是这四句
scene(8, 8, {
  chap: '三　四因说', cam: ZOOM(),
  build(s) {
    side(s, 1);
    stu(s, [[0, -9.3, 1.0, 40, 'scratch'], [0.3, -9.3, 1.0, 40, 'think'], [0.5, -9.3, 1.0, 40, 'write']], 1.35);
    ari(s, [[0, 9.3, 1.0, -40, 'idle'], [0.5, 9.3, 1.0, -40, 'point'], [0.9, 9.3, 1.0, -40, 'nod']], 1.4);
    s.dia(R(400, 390, 240, 360, { f: C.ink, r: 10 }) + [0, 1, 2, 3].map(i => R(400, 265 + i * 84, 200, 62, { f: '#4a4038', st: C.grey, sw: 3, r: 6 }) + CI(330, 265 + i * 84, 9, { f: i === 2 ? C.grey : '#7fd0a0', st: 'none', sw: 0 }) + LN(370, 265 + i * 84, 470, 265 + i * 84, { st: C.grey, sw: 4 })).join('') + `<circle class="led" cx="330" cy="433" r="13" fill="${C.red}"/>` + T(400, 165, '故障复盘', { s: 50 }), 0.17, 9, { upd: (tau, t, g) => { g.querySelector('.led').setAttribute('opacity', Math.sin(t * 9) > 0 ? 1 : 0.15); } });
    [['质料因', '哪个部件？', C.earth, 0.5], ['形式因', '什么机制？', C.teal, 0.6], ['动力因', '谁触发的？', C.blue, 0.7], ['目的因', '设计意图？', C.red, 0.82]].forEach(([n, q, c, t], i) => s.dia(BX(800, 250 + i * 100, 250, 80, n, { f: c, s: 44 }) + AR(940, 250 + i * 100, 1030, 250 + i * 100, { sw: 6 }) + T(1050, 250 + i * 100, q, { s: 46, a: 'start' }), t, 9));
  },
});
// 9：目的因的争议：石头和心脏
scene(9, 9, {
  chap: '三　四因说', cam: DRIFT(0.7, -0.7),
  build(s) {
    side(s, 0);
    ari(s, [[0, -9.3, 1.0, 40, 'talk'], [0.2, -9.3, 1.0, 40, 'point'], [0.45, -9.3, 1.0, 40, 'sigh'], [0.7, -9.3, 1.0, 40, 'nod']], 1.4);
    stu(s, [[0, 9.3, 1.0, -40, 'idle'], [0.4, 9.3, 1.0, -40, 'scratch'], [0.7, 9.3, 1.0, -40, 'point']], 1.35);
    s.dia(BX(730, 175, 260, 92, '目的因', { f: C.red, s: 52 }) + T(950, 177, 'telos', { s: 46, f: C.soft, it: 1 }), 0.1, 9);
    s.dia(T(430, 290, '物理学', { s: 46, f: C.soft }) + LN(280, 640, 580, 640, { sw: 7 }) + `<g class="st">${CI(430, 0, 46, { f: C.grey })}</g>`, 0.2, 9, { upd: (tau, t, g) => { const u = (t * 0.8) % 1; g.querySelector('.st').setAttribute('transform', `translate(0 ${370 + Math.min(1, u * 1.5) ** 2 * 222})`); } });
    s.dia(cross(430, 480, 3.4), 0.5, 9);
    s.dia(T(1170, 290, '生物学', { s: 46, f: C.soft }) + `<g class="hb">${heart(0, 0, 1.25)}</g>`, 0.62, 9, { upd: (tau, t, g) => { const k = 1 + 0.1 * Math.max(0, Math.sin(t * 7)); g.querySelector('.hb').setAttribute('transform', `translate(1170 470) scale(${k})`); } });
    s.dia(tick(1330, 600, 2.2), 0.86, 9);
  },
});
// 10：《自私的基因》：目的在选择的历史里
scene(10, 10, {
  chap: '三　四因说', cam: ZOOM(32, 28.5),
  build(s) {
    side(s, 1);
    stu(s, [[0, -9.3, 1.0, 40, 'scratch'], [0.22, -9.3, 1.0, 40, 'think'], [0.8, -9.3, 1.0, 40, 'cheer']], 1.35);
    ari(s, [[0, 9.3, 1.0, -40, 'think'], [0.8, 9.3, 1.0, -40, 'nod']], 1.4);
    s.dia(R(330, 380, 250, 330, { f: C.teal, r: 10 }) + R(238, 380, 26, 330, { f: '#00000022', st: 'none', sw: 0, r: 0 }) + R(342, 330, 190, 150, { f: C.paper, sw: 3, r: 6 }) + T(342, 300, '自私的', { s: 44, halo: null }) + T(342, 356, '基因', { s: 44, halo: null }) + T(342, 480, '道金斯', { s: 36, f: C.paper, halo: null }), 0.24, 9);
    const rows = [[[0.5, 1, 0.55, 1, 0.45, 0.9], 0.44, 0.54, '第 1 代'], [[1, 0.9, 0.55, 1, 1, 0.9], 0.6, 0.68, '第 N 代'], [[1, 1, 1, 1, 1, 1], 0.78, 0, '今天']];
    rows.forEach(([ks, t, tx, name], r) => {
      const y = 235 + r * 135;
      s.dia(T(580, y + 14, name, { s: 40, f: C.soft }) + ks.map((k, i) => heart(740 + i * 112, y, 0.42 * k, k < 0.7 ? '#d9a090' : C.red)).join(''), t, 9);
      if (tx) s.dia(ks.map((k, i) => k < 0.7 ? cross(740 + i * 112, y + 10, 1.3, C.ink) : '').join(''), tx, 9);
    });
    s.dia(BX(940, 660, 720, 84, '目的，写在选择的历史里', { f: C.ink, s: 48 }), 0.84, 9);
  },
});

// ───── 四　潜能与现实 ─────
// 11：巴门尼德说变化不可能；从潜能到现实
scene(11, 11, {
  chap: '四　潜能与现实', re: [16, 28, 54, 66], cam: [K(0, -4.6, 0.7, -4.6, 2.8), K(0.16, -4.6, 0.7, -4.6, 2.8), K(0.24, -1, 1, -1, 4.7), K(0.5, 1, 0.97, 1, 4.7), K(9, 0.6, 0.94, 0.6, 4.7)],
  build(s) {
    backdrop(s, 0); s.disc(9.4, 0, 0);
    s.prop(column(3.0), -8.0, 0, -2.6); s.prop(P.olive(1.4), 8.0, 0, -2.6);
    const pa = who(s, 'parm', 1.5, [[0, -4.6, 1.6, 40, 'talk'], [0.18, -4.6, 1.6, 40, 'point'], [0.46, -4.6, 1.6, 60, 'idle'], [0.8, -4.6, 1.6, 60, 'scratch']]);
    ari(s, [[0.34, 11.5, 1.8, -90, 'walk'], [0.5, 4.4, 1.6, -60, 'talk'], [0.62, 4.4, 1.6, -60, 'point'], [0.9, 4.4, 1.6, -30, 'talk']], 1.6);
    s.label('巴门尼德', pa, 0.03, 0.44, '', 0.5);
    s.dia(CT(540, 235, 78, '无', { f: C.grey, s: 76 }) + AR(650, 235, 950, 235, { c: 'red', sw: 8 }) + cross(800, 235, 1.7) + CT(1060, 235, 78, '有', { f: C.ink, s: 76 }), 0.2, 0.6);
    s.dia(BX(470, 225, 330, 112, '潜能', { f: C.gold, s: 62, tc: C.ink }) + T(470, 318, 'potentiality', { s: 38, f: C.soft, it: 1 }) + AR(670, 225, 930, 225, { c: 'teal', sw: 9 }) + BX(1130, 225, 330, 112, '现实', { f: C.teal, s: 62 }) + T(1130, 318, 'actuality', { s: 38, f: C.soft, it: 1 }), 0.6, 9);
  },
});
// 12：橡子是一棵潜在的橡树
scene(12, 12, {
  chap: '四　潜能与现实', cam: [K(0, 5.6, 0.66, 5.4, 2.2), K(0.2, 5.6, 0.66, 5.4, 2.2), K(0.4, 0, 1, 0, 4.4), K(9, 0, 0.94, 0, 4.4)],
  build(s) {
    backdrop(s, 2); s.disc(9.2, 0, 0);
    s.prop(P.acorn(), 0.6, 0, 1.6, 2.2, 0, (tau, t, o) => { o.rotation.z = Math.sin(t * 2.2) * 0.08; o.visible = tau < 0.86; });
    s.prop(gild(P.oak(), 0.3), 0.6, 0, 0.2, 1.75, 0, (tau, t, o) => { const k = sst(0.56, 0.66, tau); o.visible = k > 0.01; o.material.opacity = 0.3 * k * (1 - 0.8 * sst(0.8, 0.98, tau)); });
    s.prop(P.oak(), 0.6, 0, 0.2, 1, 0, (tau, t, o) => { const k = sst(0.7, 0.98, tau); o.visible = k > 0.01; o.scale.setScalar(1.75 * k); });
    ari(s, [[0, -5.2, 1.8, 50, 'talk'], [0.3, -5.2, 1.8, 50, 'point'], [0.7, -5.2, 1.8, 50, 'lookup']], 1.6);
    stu(s, [[0, 5.6, 2.2, -60, 'crouch'], [0.56, 5.6, 2.2, -60, 'lookup'], [0.9, 5.6, 2.2, -60, 'cheer']], 1.35);
    s.dia(T(330, 200, '潜能', { s: 54, f: C.earth }) + R(800, 200, 720, 50, { r: 25 }) + `<rect class="bar" x="444" y="179" height="42" rx="21" width="0" fill="${C.teal}"/>` + T(1270, 200, '现实', { s: 54, f: C.teal }), 0.58, 9, { upd: (tau, t, g) => { g.querySelector('.bar').setAttribute('width', 42 + 670 * sst(0.7, 0.98, tau)); } });
  },
});
// 13：老子的“无”、量子真空，都像潜能
scene(13, 13, {
  chap: '四　潜能与现实', bg: 'night', cam: [K(0, -5.4, 0.72, -5.4, 2.8), K(0.16, -5.4, 0.72, -5.4, 2.8), K(0.26, -1, 1, -0.5, 4.7), K(0.6, 1, 1, 0.5, 4.7), K(9, 0, 0.94, 0, 4.7)],
  build(s) {
    s.disc(9.4, 0, 0, 0, 0x8f96a8);
    const lz = who(s, 'laozi', 1.5, [[0, -5.4, 1.6, 40, 'idle'], [0.05, -5.4, 1.6, 40, 'talk'], [0.42, -5.4, 1.6, 40, 'idle'], [0.76, -5.4, 1.6, 60, 'nod']]);
    who(s, 'scientist', 1.4, [[0.4, 11.5, 1.8, -90, 'walk'], [0.5, 5.4, 1.6, -50, 'talk'], [0.66, 5.4, 1.6, -50, 'point'], [0.8, 5.4, 1.6, -60, 'nod']]);
    ari(s, [[0, 0, 2.0, 0, 'think'], [0.72, 0, 2.0, 0, 'cheer'], [0.86, 0, 2.0, 0, 'point']], 1.6);
    s.label('老子', lz, 0.03, 0.42, '', 0.5);
    const o = { f: LIGHT, halo: null };
    s.dia(DASH(420, 250, 120, { st: LIGHT }) + [0, 1, 2, 3, 4, 5].map(i => `<circle class="m" r="${10 + i * 2}" fill="${LIGHT}" opacity="0.35"/>`).join('') + T(420, 252, '无', { ...o, s: 96 }), 0.1, 9, { upd: (tau, t, g) => g.querySelectorAll('.m').forEach((e, i) => { const a = t * (0.5 + i * 0.13) + i * 1.05, r = 60 + (i % 3) * 24; e.setAttribute('cx', 420 + Math.cos(a) * r); e.setAttribute('cy', 250 + Math.sin(a) * r * 0.9); }) });
    s.dia(T(420, 425, '还没分化的“道”', { ...o, s: 42 }), 0.22, 9);
    s.dia(R(1180, 250, 280, 240, { f: 'none', st: '#a9c0ff', sw: 5 }) + [0, 1, 2, 3, 4, 5, 6, 7].map(i => `<circle class="q" cx="${1090 + (i * 67) % 190}" cy="${170 + (i * 97) % 170}" r="11" fill="${i % 2 ? '#ffb9a0' : '#a9d0ff'}"/>`).join('') + T(1180, 425, '量子真空', { ...o, s: 42 }), 0.46, 9, { upd: (tau, t, g) => g.querySelectorAll('.q').forEach((e, i) => e.setAttribute('opacity', Math.max(0, Math.sin(t * (2.2 + (i >> 1) * 0.7) + (i >> 1) * 2)))) });
    s.dia(T(630, 250, '→', { ...o, s: 80 }) + T(800, 250, '潜能', { f: '#f6d98a', halo: null, s: 90 }) + T(970, 250, '←', { ...o, s: 80 }), 0.76, 9);
  },
});

// ───── 五　逻辑学 ─────
// 14：三段论
scene(14, 14, {
  chap: '五　逻辑学', re: [0, 13, 44, 57], cam: DRIFT(-0.7, 0.7),
  build(s) {
    side(s, 0);
    ari(s, [[0, -9.3, 1.0, 40, 'write'], [0.32, -9.3, 1.0, 40, 'point'], [0.86, -9.3, 1.0, 40, 'talk']], 1.4);
    soc(s, [[0, 9.3, 1.0, -40, 'idle'], [0.5, 9.3, 1.0, -40, 'think'], [0.68, 9.3, 1.0, -40, 'sigh']], 1.35);
    s.dia(CI(800, 450, 225, { f: '#e9dfc8', sw: 6 }) + T(800, 275, '会死的', { s: 50, halo: null }), 0.33, 9);
    s.dia(CI(800, 505, 150, { f: C.paper, sw: 6 }) + T(800, 405, '人', { s: 56, halo: null }), 0.47, 9);
    s.dia(BX(800, 545, 230, 76, '苏格拉底', { f: C.red, s: 42 }), 0.52, 9);
    s.dia(PA('M918 530 Q1090 500 1150 420', { st: C.red, sw: 7, ar: 'red', draw: true }) + T(1240, 380, '∴ 会死', { s: 62, f: C.red }), 0.66, 9, { draw: 0.1 });
    s.dia(T(800, 168, '逻辑学 ' + en('logic', 42), { s: 60 }), 0.12, 0.87);
    s.dia(T(800, 168, '三段论 ' + en('syllogism', 42), { s: 60 }), 0.87, 9);
  },
});
// 15：只看形式，不看内容；像编译器
scene(15, 15, {
  chap: '五　逻辑学', cam: ZOOM(),
  build(s) {
    side(s, 1);
    ari(s, [[0, -9.3, 1.0, 40, 'talk'], [0.3, -9.3, 1.0, 40, 'point'], [0.6, -9.3, 1.0, 40, 'write']], 1.4);
    stu(s, [[0, 9.3, 1.0, -40, 'idle'], [0.42, 9.3, 1.0, -40, 'laugh'], [0.6, 9.3, 1.0, -40, 'point'], [0.9, 9.3, 1.0, -40, 'nod']], 1.35);
    const sl = (c, str, col) => `<tspan class="${c}" fill="${col}">${str}</tspan>`;
    const SETS = [['人', '会死', '苏格拉底'], ['猫', '爱睡觉', '小花'], ['程序员', '要改 bug', '你']];
    s.dia(T(560, 250, '所有 ' + sl('sa', '人', C.red) + ' 都 ' + sl('sb', '会死', C.teal), { s: 56 }) + T(560, 350, sl('sx', '苏格拉底', C.blue) + ' 是 ' + sl('sa', '人', C.red), { s: 56 }) + LN(300, 412, 820, 412, { sw: 6 }) + T(560, 480, '∴ ' + sl('sx', '苏格拉底', C.blue) + ' ' + sl('sb', '会死', C.teal), { s: 56 }), 0.05, 9, { upd: (tau, t, g) => { const S = SETS[tau < 0.36 ? 0 : tau < 0.5 ? 1 : 2]; ['sa', 'sb', 'sx'].forEach((c, i) => g.querySelectorAll('.' + c).forEach(e => { if (e.textContent !== S[i]) e.textContent = S[i]; })); } });
    s.dia(R(1190, 340, 360, 290, { f: C.ink }) + T(1190, 245, '编译器', { s: 52, f: C.paper, halo: null }) + LN(1040, 290, 1340, 290, { st: C.grey, sw: 3 }) + T(1130, 350, '语法', { s: 48, f: C.paper, halo: null }) + tick(1270, 352, 1.3, '#7fd0a0') + T(1130, 430, '内容', { s: 48, f: C.grey, halo: null }) + T(1270, 430, '不管', { s: 40, f: C.grey, halo: null }), 0.6, 9);
    s.dia(T(1190, 560, '《工具论》 ' + en('Organon', 40), { s: 48 }), 0.84, 9);
  },
});

// ───── 六　幸福与中道 ─────
// 16：幸福是活动，像琴师把琴弹好
scene(16, 16, {
  chap: '六　幸福与中道', re: [8, 16, 53, 61], cam: [K(0, -4.6, 0.74, -4.6, 3.4), K(0.2, -3, 0.9, -3, 4.2), K(0.62, -1.5, 0.94, -1.8, 4.0), K(9, -2, 0.9, -2.2, 4.0)],
  build(s) {
    backdrop(s, 1); s.disc(9.4, 0, 0);
    s.prop(box3(0xcfc6ae, 3.2, 0.6, 2.2), 1.6, 0, -0.4); s.prop(column(3.0), -7.8, 0, -2.8); s.prop(column(3.0), 8.2, 0, -2.8);
    who(s, 'lyrist', 1.5, [[0, 1.6, -0.4, 0, 'idle', { y: 0.6 }], [0.62, 1.6, -0.4, 0, 'hold', { y: 0.6 }], [0.66, 1.6, -0.4, 0, 'talk', { y: 0.6 }]]);
    s.prop(P.lyre(), 2.5, 1.5, 0.3, 1.5, -0.3, (tau, t, o) => { o.rotation.z = tau > 0.64 ? Math.sin(t * 6) * 0.05 : 0; });
    for (let i = 0; i < 5; i++) s.prop(P.note(i % 2 ? 0xb8452f : 0x2e2824), 0, 0, 0, 1.3, 0, (tau, t, o) => { const u = (t * 0.32 + i * 0.2) % 1; o.visible = tau > 0.64; o.position.set(3.0 + u * 3.4 + Math.sin(u * 9 + i) * 0.4, 2.8 + u * 3.6, 0.2); o.scale.setScalar(1.3 * (1 - u * 0.5)); });
    ari(s, [[0, -4.6, 1.6, 30, 'talk'], [0.15, -4.6, 1.6, 0, 'cheer'], [0.34, -4.6, 1.6, 0, 'talk'], [0.64, -4.6, 1.6, 70, 'point']], 1.6);
    [[-8.0, 2.6, 0xb9ae96], [5.6, 2.6, 0x9aa6ad], [7.8, 1.6, 0xb87a8a]].forEach(([x, z, c], i) => who(s, 'folk', 1.15, [[0, x, z, 180 - x * 8, 'sit'], [0.7 + i * 0.05, x, z, 180 - x * 8, 'sitnod'], [0.92, x, z, 180 - x * 8, 'sitwave']], { robe: c }));
    s.label('幸福 <i>eudaimonia</i>', [-4.6, 7.9, 0], 0.2, 9, 'big');
    s.label('不是感觉，是<b>活动</b>', [-4.6, 6.2, 0], 0.5, 9, '');
  },
});
// 17：中道：勇敢在怯懦和鲁莽之间，不是固定的中点
scene(17, 17, {
  chap: '六　幸福与中道', re: [0, 13, 41, 54], cam: [K(0, -3, 1.0, -2, 4.7), K(0.5, 0, 0.97, 0, 4.7), K(9, 2.5, 0.95, 1.5, 4.7)],
  build(s) {
    backdrop(s, 2); s.disc(9.6, 0, 0);
    who(s, 'folk', 1.4, [[0, -6.2, 0.6, 30, 'idle'], [0.22, -6.2, 0.6, 30, 'crouch']], { robe: 0x9aa6ad });
    who(s, 'guard', 1.5, [[0, 0, 0.6, 0, 'idle'], [0.2, 0, 0.6, 0, 'cheer'], [0.34, 0, 0.6, 0, 'idle']]);
    who(s, 'guard', 1.4, [[0, 6.0, 0.6, 60, 'idle'], [0.36, 6.0, 0.6, 80, 'fight']], { robe: 0xd9643a, shield: 0 });
    s.dia(T(800, 165, '中道 ' + en('the golden mean', 42), { s: 60 }), 0.08, 9);
    s.dia(LN(260, 330, 1340, 330, { sw: 9 }) + [260, 800, 1340].map(x => LN(x, 312, x, 348, { sw: 7 })).join('') + T(260, 395, '怯懦', { s: 50, f: C.soft }) + T(1340, 395, '鲁莽', { s: 50, f: C.red }), 0.2, 9);
    const X = tau => 800 + (-230 * sst(0.5, 0.56, tau) + 380 * sst(0.72, 0.78, tau) + 130 * sst(0.88, 0.93, tau));
    const tagOf = tau => tau < 0.52 ? '' : tau < 0.74 ? '新兵第一仗' : tau < 0.89 ? '老将守城' : '背水一战';
    s.dia(`<g class="mk">${PA('M0 318 l-26 -40 h52 z', { f: C.teal, sw: 4 })}${T(0, 245, '勇敢', { s: 54, f: C.teal })}<text class="tg" x="0" y="395" font-size="40" fill="${C.ink}" text-anchor="middle" dominant-baseline="central" stroke="${C.bg}" stroke-width="9"></text></g>`, 0.28, 9, { upd: (tau, t, g) => { g.querySelector('.mk').setAttribute('transform', `translate(${X(tau)} 0)`); const e = g.querySelector('.tg'), v = tagOf(tau); if (e.textContent !== v) e.textContent = v; } });
  },
});
// 18：中道和中庸
scene(18, 18, {
  chap: '六　幸福与中道', cam: DRIFT(0.7, -0.7),
  build(s) {
    side(s, 0);
    ari(s, [[0, -9.3, 1.0, 40, 'idle'], [0.4, -9.3, 1.0, 40, 'point'], [0.7, -9.3, 1.0, 40, 'nod']], 1.4);
    who(s, 'confu', 1.4, [[0, 9.3, 1.0, -40, 'idle'], [0.22, 9.3, 1.0, -40, 'nod'], [0.7, 9.3, 1.0, -40, 'talk']]);
    s.dia(BX(450, 195, 440, 92, '中道 · 亚里士多德', { f: C.teal, s: 44 }), 0.03, 9);
    s.dia(BX(1150, 195, 400, 92, '中庸 · 儒家', { f: C.red, s: 44 }), 0.1, 9);
    s.dia(T(800, 195, '≠', { s: 96 }), 0.3, 9);
    s.dia(['勇敢', '节制', '大方'].map((n, i) => T(300, 310 + i * 78, n, { s: 40, a: 'end' }) + LN(330, 310 + i * 78, 640, 310 + i * 78, { sw: 6, st: C.grey }) + `<circle class="kn" cy="${310 + i * 78}" r="17" fill="${C.teal}" stroke="${C.ink}" stroke-width="4"/>`).join('') + T(450, 570, '靠实践智慧 ' + en('phronesis', 34), { s: 40 }), 0.42, 9, { upd: (tau, t, g) => g.querySelectorAll('.kn').forEach((e, i) => e.setAttribute('cx', 485 + Math.sin(t * (0.9 + i * 0.35) + i * 2) * 110)) });
    s.dia(CI(1150, 400, 105, { f: 'none', sw: 6 }) + `<g class="gy">${LN(-140, 0, 140, 0, { sw: 8, st: C.red })}${CI(0, 0, 20, { f: C.red })}</g>` + PA('M1150 505 V530 M1100 530 H1200', { sw: 7 }) + T(1150, 570, '靠“诚”，合于天道', { s: 40 }), 0.72, 9, { upd: (tau, t, g) => g.querySelector('.gy').setAttribute('transform', `translate(1150 400) rotate(${Math.sin(t * 1.6) * 9 * Math.exp(-0.0 * t)})`) });
  },
});

// ───── 七　边走边讲的人 ─────
// 19：招牌镜头，长卷横移：离开学园，回来办吕克昂，沿着回廊边走边讲
scene(19, 19, {
  chap: '七　边走边讲的人', re: [0, 11, 66, 77], cam: [[0, -18.5, 5.6, 25, -18.2, 2.4, 0], [0.2, -17.5, 5.4, 24, -17, 2.3, 0], [0.45, -5, 5.0, 21, -4, 2.1, 0], [0.8, 3.5, 5.4, 22.5, 4, 2.3, 0], [0.97, 4.6, 7.6, 29, 4.6, 3.1, -1]],
  build(s) {
    for (const [x, z, r, h, c] of [[-24, -16, 9, 5.5, 0x9fc0b0], [-6, -22, 12, 7, 0x86ad9c], [9, -17, 8, 4, 0xb5cdbb], [22, -20, 10, 6, 0x9fc0b0]]) s.prop(hill(r, h, c), x, -0.5, z);
    s.disc(6.2, -18.5, 0); s.disc(13.5, 5, 0);
    s.prop(P.board(), -20.5, 0, -2.6, 1.2); s.prop(P.olive(1.4), -23.5, 0, -1.6); s.prop(P.olive(1.2), -14.6, 0, -3.0);
    s.prop(box3(0xcfc6ae, 1.8, 0.6, 1.6), -19.0, 0, -0.4);
    who(s, 'folk', 1.4, [[0, -19.0, -0.4, 20, 'cheer', { y: 0.6 }], [0.2, -19.0, -0.4, 20, 'talk', { y: 0.6 }]], { robe: 0xb9ae96, hat: 'laurel', beard: 'short' });
    [[-21.4, 1.8], [-17.6, 2.2]].forEach(([x, z], i) => who(s, 'folk', 1.15, [[0, x, z, 180, 'sit'], [0.1, x, z, 180, 'sitnod']], { robe: [0x9aa6ad, 0xd8b04a][i] }));
    s.prop(P.stoa(10, 2.3), -5.4, 0, -2.4); s.prop(P.olive(1.5), -8.4, 0, -1.2); s.prop(P.olive(1.3), 17.2, 0, -1.4); s.prop(pine(1.5), 12, -0.5, -7); s.prop(pine(1.2), -1, -0.5, -8);
    ari(s, [[0, -15.6, 1.6, -40, 'sigh'], [0.2, -15.6, 1.6, 90, 'walk'], [0.46, -4.6, 1.2, 90, 'walk'], [0.56, -2.4, 1.0, 90, 'pace'], [0.97, 7.2, 1.0, 90, 'pace'], [0.985, 7.2, 1.0, 20, 'talk']], 1.6);
    [0x9aa6ad, 0xd8b04a, 0xb87a8a, 0xb9ae96].forEach((c, i) => who(s, 'folk', 1.2, [[0.5, -9.5 - i * 1.3, 0.2 + (i % 2) * 1.1, 90, 'walk'], [0.6, -4.2 - i * 1.25, 0.2 + (i % 2) * 1.1, 90, 'walk'], [0.97, 5.6 - i * 1.25, 0.2 + (i % 2) * 1.1, 90, 'walk'], [0.985, 5.6 - i * 1.25, 0.2 + (i % 2) * 1.1, 70, i % 2 ? 'nod' : 'write']], { robe: c }));
    s.label('学园', [-20.5, 5.2, -2.6], 0.03, 0.3, 'ink big');
    s.label('吕克昂 <i>Lyceum</i>', [-2.4, 5.6, -2.4], 0.44, 0.66, 'ink big');
    s.label('逍遥学派 <i>Peripatetics</i>', [4.6, 6.6, -2.4], 0.86, 9, 'big');
  },
});
// 20：亚历山大的老师
scene(20, 20, {
  chap: '七　边走边讲的人', cam: [K(0, -1.5, 0.7, -1.5, 2.6), K(0.5, -1.2, 0.72, -1.2, 2.6), K(0.66, 1.4, 0.9, 1.4, 3.6), K(0.8, 3, 1, 2.5, 4.0), K(9, 2, 0.96, 2, 4.0)],
  build(s) {
    backdrop(s, 0); s.disc(9.4, 0, 0);
    s.prop(P.board(), -6.4, 0, -1.8, 1.2, 0.3); s.prop(column(3.0), 8.0, 0, -3.0);
    ari(s, [[0, -3.6, 1.4, 60, 'talk'], [0.4, -3.6, 1.4, 60, 'point'], [0.7, -3.6, 1.4, 60, 'lookup']], 1.6);
    who(s, 'prince', 1.0, [[0, 0.6, 1.8, -70, 'sit'], [0.3, 0.6, 1.8, -70, 'sitwave'], [0.5, 0.6, 1.8, -70, 'sitnod'], [0.68, 0.6, 1.8, -70, 'sit', { vis: false }]]);
    const al = who(s, 'alex', 1.8, [[0.68, 1.4, 1.6, -20, 'cheer'], [0.86, 1.4, 1.6, 0, 'point']]);
    [[5.0, 0.4], [6.8, 1.6], [8.4, 0.2]].forEach(([x, z], i) => who(s, 'guard', 1.25, [[0.74 + i * 0.04, 12 + i, z, -90, 'run'], [0.86 + i * 0.03, x, z, -40, 'cheer']]));
    s.dia('<rect x="-20" y="-20" width="1640" height="940" fill="#fffbe6"/>', 0.62, 0.8, { still: true, upd: (tau, t, g) => { g.style.opacity = 0.9 * sst(0.63, 0.68, tau) * (1 - sst(0.69, 0.78, tau)); } });
    s.label('亚历山大 <i>Alexander</i>', al, 0.74, 9, 'big', 0.7);
  },
});
// 21：同一个罪名：不敬神。苏格拉底喝了毒酒，他选择离开
scene(21, 21, {
  chap: '七　边走边讲的人', cam: [K(0, 0, 1.04, 0, 3.9), K(0.28, 0, 1.0, 0, 3.9), K(0.36, -2.5, 0.8, -2.5, 3.2), K(0.42, -2.5, 0.8, -2.5, 3.2), K(0.5, 2.5, 0.9, 3, 3.4), K(0.8, 2.5, 0.9, 3, 3.4), K(0.9, 1, 1, 1, 3.7), K(9, 1, 0.96, 1, 3.7)],
  build(s) {
    backdrop(s, 0); s.disc(9.8, 0, 0);
    s.prop(column(3.0), -7.6, 0, -3.4); s.prop(column(3.0), -2.6, 0, -4.6); s.prop(column(3.0), 2.6, 0, -4.6);
    s.prop(box3(0xcfc6ae, 2.4, 0.7, 1.8), -1.0, 0, -1.6);
    const ar = ari(s, [[0, -1.0, -1.6, 0, 'idle', { y: 0.7 }], [0.3, -1.0, -1.6, 0, 'sigh', { y: 0.7 }], [0.86, -1.0, -1.6, 60, 'idle', { y: 0.7 }], [0.9, 1.4, -0.4, 90, 'walk'], [0.98, 4.0, 1.2, 90, 'walk'], [0.99, 4.0, 1.2, -120, 'idle']], 1.5);
    who(s, 'meletus', 1.35, [[0, -4.8, -0.4, 60, 'idle'], [0.24, -4.8, -0.4, 60, 'point'], [0.6, -4.8, -0.4, 60, 'cheer'], [0.7, -4.8, -0.4, 60, 'idle']]);
    const cols = [0xb9ae96, 0x9aa6ad, 0xd8b04a, 0xa8b0a8, 0xb87a8a];
    [[-8.0, 0.4], [-6.2, 1.4], [-4.0, 2.0], [-1.6, 2.2], [0.8, 2.2]].forEach(([x, z], i) => who(s, 'folk', 1.15, [[0, x, z, 180 - x * 7, 'idle'], [0.26 + i * 0.03, x, z, 180 - x * 7, i % 2 ? 'point' : 'talk'], [0.66, x, z, 180 - x * 7, 'idle']], { robe: cols[i] }));
    s.disc(2.6, 7.2, -1.2, 0.02, 0xe9dfc8);
    const so = soc(s, [[0.44, 7.2, -1.2, -30, 'idle'], [0.68, 7.2, -1.2, -30, 'hold'], [0.84, 7.2, -1.2, -30, 'sigh']], 1.35);
    s.prop(P.cup(), 7.75, 1.55, -0.5, 1.5, 0, (tau, t, o) => { o.visible = tau > 0.66; o.position.y = 1.55 + 0.5 * sst(0.72, 0.8, tau); });
    s.label('公元前 323 年', [0.6, 8.5, 0], 0.02, 0.2, 'ink big');
    s.label('不敬神', ar, 0.56, 0.86, 'red big', 1.0);
    s.label('公元前 399 年', so, 0.46, 0.9, 'teal', 0.6);
  },
});
// 22：我不让雅典人第二次对哲学犯罪
scene(22, 22, {
  chap: '七　边走边讲的人', bg: 'dusk', cam: [K(0, -2.6, 0.7, -2.6, 2.8), K(0.14, -2.6, 0.7, -2.6, 2.8), K(0.22, 0, 1, 0, 4.6), K(0.56, 0, 1, 0, 4.6), K(0.9, 2.5, 0.95, 2.5, 4.6), K(9, 2.5, 0.92, 2.5, 4.6)],
  build(s) {
    backdrop(s, 2); s.disc(10.5, 0.5, 0);
    s.prop(P.gate(), -7.4, 0, -1.6, 1, 0.25); s.prop(P.sea(3, 5), 8.6, -0.22, -1.6, 0.9, 0, P.wave);
    s.prop(P.ship(), 9.0, 0.1, -1.4, 0.9, 0.2, (tau, t, o) => { o.position.y = 0.1 + Math.sin(t * 1.3) * 0.07; o.rotation.z = Math.sin(t * 1.1) * 0.04; });
    s.prop(P.sun(), 6.0, 7.2, -7, 1, 0, (tau, t, o) => { o.rotation.z = t * 0.1; o.position.y = 6.6 - 3.2 * sst(0.5, 1.0, tau); });
    ari(s, [[0, -2.6, 1.0, -110, 'idle'], [0.14, -2.6, 1.0, -110, 'talk'], [0.56, -2.6, 1.0, 90, 'walk'], [0.9, 5.6, 0.8, 90, 'walk'], [0.94, 5.6, 0.8, 60, 'idle']], 1.6);
    [[-6.4, 0.8, 0xb9ae96], [-5.0, 1.8, 0x9aa6ad]].forEach(([x, z, c], i) => who(s, 'folk', 1.2, [[0, x, z, 80, 'idle'], [0.4 + i * 0.1, x, z, 80, 'sigh'], [0.6, x, z, 80, 'wave']], { robe: c }));
    s.dia(R(800, 215, 1000, 170, { f: C.ink }) + T(800, 177, '我不让雅典人', { s: 54, f: C.paper, halo: null }) + T(800, 250, `<tspan fill="#f6d98a">第二次</tspan>` + '对哲学犯罪', { s: 60, f: C.paper, halo: null }), 0.18, 0.62);
    s.label('公元前 384 — 前 322', [2.0, 5.7, -3], 0.72, 9, 'ink big');
  },
});

// ───── 八　太成功的体系 ─────
// 23：“那位哲学家”，直到伽利略
scene(23, 23, {
  chap: '八　太成功的体系', cam: [K(0, -4, 0.85, -4, 4.6, 0.75), K(0.3, -4, 0.85, -4, 4.4), K(0.56, -1, 1, -1, 4.8), K(0.75, 1, 1, 1, 4.8), K(9, 1.5, 0.95, 1.5, 4.8)],
  build(s) {
    backdrop(s, 1); s.disc(9.8, 0, 0);
    s.prop(box3(0xcfc6ae, 1.8, 1.3, 1.6), -4.0, 0, -0.4);
    const st = ari(s, [[0, -4.0, -0.4, 10, 'hold', { y: 1.3 }]], 1.75, { robe: 0xdcd6c8, sash: 0xb9b09a, hair: 0xb9b09a, skin: 0xdcd6c8 });
    [[-7.6, 0.8], [-5.8, 1.7], [-1.6, 1.5]].forEach(([x, z], i) => who(s, 'monk', 1.25, [[0, x, z, 180 + (x + 4) * 12, 'idle'], [0.34 + i * 0.05, x, z, 180 + (x + 4) * 12, 'bow'], [0.56, x, z, 180 + (x + 4) * 12, 'pray']]));
    s.prop(P.tower(), 6.4, 0, -1.0, 1, 0, (tau, t, o) => { o.rotation.z = -0.07; });
    const ga = who(s, 'galileo', 1.45, [[0.58, 12, 1.4, -90, 'walk'], [0.7, 3.6, 1.2, -60, 'talk'], [0.8, 3.6, 1.2, 60, 'point'], [0.95, 3.6, 1.2, -40, 'cheer']]);
    const fall = (r, x) => s.prop(P.ball(r > 0.3 ? 0x4a4038 : 0xb8452f, r), x, 0, 0.6, 1, 0, (tau, t, o) => { const u = clamp((tau - 0.82) / 0.1, 0, 1); o.visible = tau > 0.78; o.position.y = 6.0 - (6.0 - r) * u * u + (u >= 1 ? 0.25 * Math.abs(Math.sin((tau - 0.92) * 40)) * Math.max(0, 1 - (tau - 0.92) * 14) : 0); });
    fall(0.42, 7.9); fall(0.2, 8.9);
    s.dia(T(350, 172, '前 322 年', { s: 38, f: C.soft }) + T(1250, 172, '17 世纪', { s: 38, f: C.soft }) + R(800, 232, 900, 40, { r: 20 }) + `<rect class="bar" x="353" y="215" height="34" rx="17" width="0" fill="${C.red}"/>` + T(800, 168, '近 2000 年', { s: 52, f: C.red }), 0.18, 9, { upd: (tau, t, g) => g.querySelector('.bar').setAttribute('width', 34 + 860 * sst(0.2, 0.62, tau)) });
    s.label('“那位哲学家” <i>The Philosopher</i>', [-4.0, 6.5, -0.4], 0.38, 9, '');
    s.label('伽利略', ga, 0.7, 9, '', 0.5);
  },
});
// 24：方法：观察、分类、定义、推理、检验
scene(24, 24, {
  chap: '八　太成功的体系', cam: ZOOM(),
  build(s) {
    side(s, 0);
    ari(s, [[0, -9.3, 1.0, 40, 'talk'], [0.32, -9.3, 1.0, 40, 'write'], [0.88, -9.3, 1.0, 40, 'point']], 1.4);
    stu(s, [[0, 9.3, 1.0, -40, 'idle'], [0.5, 9.3, 1.0, -40, 'write'], [0.9, 9.3, 1.0, -40, 'cheer']], 1.35);
    const N = ['观察', '分类', '定义', '推理', '检验'], TT = [0.33, 0.44, 0.54, 0.64, 0.76], COL = [C.teal, C.blue, C.earth, C.ink, C.red];
    const pt = i => { const a = (-90 + i * 72) * Math.PI / 180; return [800 + Math.cos(a) * 300, 425 + Math.sin(a) * 215]; };
    N.forEach((n, i) => { const [x, y] = pt(i), [px, py] = pt((i + 4) % 5); s.dia((i ? AR(lerp(px, x, 0.32), lerp(py, y, 0.32), lerp(px, x, 0.68), lerp(py, y, 0.68), { sw: 7 }) : '') + BX(x, y, 210, 86, n, { f: COL[i], s: 50 }), TT[i], 9, { draw: 0.06 }); });
    { const [x, y] = pt(0), [px, py] = pt(4); s.dia(AR(lerp(px, x, 0.32), lerp(py, y, 0.32), lerp(px, x, 0.68), lerp(py, y, 0.68), { sw: 7, c: 'red' }), 0.8, 9, { draw: 0.06 }); }
    s.dia(T(800, 430, '科学的胚胎', { s: 56, f: C.red }), 0.9, 9);
  },
});
// 25：想读原文
scene(25, 25, {
  chap: '八　太成功的体系', cam: DRIFT(-0.7, 0.7),
  build(s) {
    side(s, 1);
    stu(s, [[0, -9.3, 1.0, 30, 'idle'], [0.2, -9.3, 1.0, 30, 'write']], 1.35);
    ari(s, [[0, 9.3, 1.0, -40, 'point'], [0.5, 9.3, 1.0, -40, 'talk'], [0.8, 9.3, 1.0, -40, 'scratch']], 1.4);
    s.dia(R(560, 420, 380, 430, { f: C.teal, r: 10 }) + R(402, 420, 30, 430, { f: '#00000022', st: 'none', sw: 0, r: 0 }) + R(574, 350, 290, 190, { f: C.paper, sw: 3, r: 6 }) + T(574, 315, '尼各马可', { s: 52, halo: null }) + T(574, 382, '伦理学', { s: 52, halo: null }) + T(574, 560, '亚里士多德', { s: 38, f: C.paper, halo: null }), 0.1, 9);
    s.dia([-7, 4, -2].map((a, i) => G(R(0, 0, 300, 380, { r: 4, sw: 3 }) + [0, 1, 2, 3, 4, 5].map(k => LN(-110, -130 + k * 50, 110 - (k * 37 + i * 20) % 90, -130 + k * 50, { st: C.grey, sw: 5 })).join(''), `translate(${1090 + i * 14} ${410 - i * 8}) rotate(${a})`)).join('') + BX(1100, 640, 280, 76, '讲课笔记', { f: C.ink, s: 44 }), 0.54, 9);
  },
});
// 26：下一讲，希腊化哲学
scene(26, 26, {
  chap: '八　太成功的体系', cam: [K(0, -2, 1.0, -1, 3.8, 1.25), K(0.6, 0, 0.95, 0.5, 3.8), K(9, 1.5, 0.88, 1.5, 3.8)],
  build(s) {
    backdrop(s, 2); s.disc(9.4, 0, 0);
    s.prop(P.cloud(), -5.6, 7.0, -4, 1.5, 0, (tau, t, o) => { o.position.y = 7.0 + Math.sin(t * 1.1) * 0.08; });
    s.prop(P.bolt(), -5.4, 3.6, -3.6, 1.1, 0, (tau, t, o) => { o.visible = tau > 0.28 && tau < 0.64 && Math.sin(t * 11) > 0.2; });
    [[-6.0, 0xc9523c, '斯多葛'], [0, 0x2f7d70, '伊壁鸠鲁'], [6.0, 0x4f7fb0, '怀疑论']].forEach(([x, c, n], i) => { s.prop(sized(P.stall(c), 1.3), x, 0, -2.4, 1.3, 0, pop(0.64 + i * 0.05, 0.7 + i * 0.05)); s.label(n, [x, 4.2, -2.4], 0.68 + i * 0.05, 9, 'teal'); });
    who(s, 'folk', 1.4, [[0, -1.6, 2.4, 0, 'sigh'], [0.3, -1.6, 2.4, -60, 'crouch'], [0.66, -1.6, 2.4, 0, 'lookup'], [0.92, -1.6, 2.4, 160, 'cheer']], { robe: 0x9aa6ad });
    stu(s, [[0, 7.6, 2.8, -50, 'idle'], [0.7, 7.6, 2.8, -50, 'point']], 1.3);
    s.label('下一讲 · <b>希腊化哲学</b>', [3.2, 8.4, 0], 0.03, 9, 'ink big');
  },
});

boot();
