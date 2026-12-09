// 《思想的力量》第 4 讲：柏拉图。解说稿、场景、图表都在这一个文件里。
import * as THREE from 'three';
import { setScript, scene, card, boot, E } from './engine.js';
import { hill, pine, temple, column, build, lerp, clamp, sst, INK, WOOD, GOLD, WHITE, OUT_MID, B, mk } from './kit.js';
import { makeHorse, poseHorse } from './chibi.js';
import { T, R, BX, LN, AR, PA, CI, C, G } from './diag.js';

// 解说稿：一句一个镜头。gap 是这一句后面多留的空档（秒）：一个故事讲完停 1.3，一章讲完停 1.9。
const SCRIPT = [
  /* 0 */ { text: '公元前 399 年，雅典的法庭判了苏格拉底死刑。旁听的人群里，有个二十八岁的学生，肩膀很宽。', gap: 1.3 },
  /* 1 */ { text: '他本名阿里斯托克勒斯。“柏拉图”其实是个外号，意思是“宽阔”。这个外号，一叫就是两千多年。', gap: 1.3 },
  /* 2 */ { text: '老师一辈子追问“什么是正义，什么是勇敢”，要一个经得起追问的定义。可这个定义，到底指着什么东西？', gap: 1.3 },
  /* 3 */ { text: '柏拉图的回答，大胆得近乎疯狂：它指着的东西真的存在，只是不在这个世界里。', gap: 2.6 },
  /* 4 */ { text: '先画一个圆。不管画得多仔细，放大看总有毛边。世界上没有一个真正完美的圆。', gap: 1.3 },
  /* 5 */ { text: '可你偏偏知道圆该是什么样：到圆心的距离处处相等。脑子里那个圆，比手里任何一个都更圆。', gap: 1.3 },
  /* 6 */ { text: '柏拉图说，这不是错觉。完美的圆真的存在，叫“圆本身”，也就是理念。我们画的圆，都只是它的摹本。', gap: 1.3 },
  /* 7 */ { text: '美的东西之所以美，是因为它们“分有”了美本身。正义的行为，分有的是正义本身。', gap: 1.3 },
  /* 8 */ { text: '用工程师的话说：理念是接口，眼前的东西都是实现类。实现类各有各的缺陷，接口才是定义。', gap: 1.9 },
  /* 9 */ { text: '于是世界被切成两半。可感世界看得见，摸得到，却一直在变，只能给你“意见”。可知世界永恒不变，只有理性才能把握，那里才有“知识”。', gap: 1.3 },
  /* 10 */ { text: '他还画了一条线，把认知分成四档：把影子当真的想象，相信眼前实物的信念，靠假设推理的思想，直接把握理念的理智。', gap: 1.3 },
  /* 11 */ { text: '数学家已经到了第三档：他谈的不是黑板上的三角形，而是三角形本身。哲学家还要往上走，一路追问到不需要假设的起点。', gap: 1.9 },
  /* 12 */ { text: '为了讲明白，柏拉图讲了哲学史上最有名的故事。想象一个洞穴，一群囚徒从小被锁着，只能面朝洞壁。', gap: 1.3 },
  /* 13 */ { text: '他们身后有一堆火，有人举着器物走过，影子投在洞壁上。囚徒一辈子只见过影子，还比赛谁认得快。', gap: 1.3 },
  /* 14 */ { text: '有一天，一个囚徒被解开了。他转身看见火，眼睛被刺得生疼，第一反应是：这才是假的。', gap: 1.3 },
  /* 15 */ { text: '他被拖出洞口，阳光更刺眼。慢慢适应之后，他看清了树木、河流，最后抬头看见了太阳。', gap: 1.5 },
  /* 16 */ { text: '影子是可感世界，洞外的实物是理念。太阳是最高的理念，也就是善。走出洞穴的那阵眼疼，就是受教育。', gap: 1.3 },
  /* 17 */ { text: '可故事没完。他回洞里报信，眼睛反而不适应黑暗，认影子比赛都输了。同伴笑他疯了。再坚持下去，他们甚至会杀了他。', gap: 1.3 },
  /* 18 */ { text: '柏拉图写下这个故事时，老师已经被雅典人处死了。那个回洞报信的人，就是苏格拉底。', gap: 1.9 },
  /* 19 */ { text: '这像不像《黑客帝国》？吃下红药丸，醒来也是痛苦的。区别在于：模拟的外面，可能还是模拟。柏拉图的洞外，却是永恒不变的善。', gap: 1.3 },
  /* 20 */ { text: '工程师也有自己的洞穴：仪表盘、日志、指标，都是系统投在墙上的影子。只盯着影子做优化，越优化，离真相越远。', gap: 1.9 },
  /* 21 */ { text: '可我们从没见过完美的圆，怎么会知道它？柏拉图说：学习就是回忆。灵魂出生前见过理念，现在只是想起来。', gap: 1.3 },
  /* 22 */ { text: '《美诺篇》里，苏格拉底叫来一个没上过学的奴隶男孩，只提问，不讲解。男孩一步步找到了面积翻倍的正方形。', gap: 1.3 },
  /* 23 */ { text: '这个说法很难让人服气：他一边问，一边在沙地上画图。再怎么追问，也问不出一个没学过的新事实。更公道的说法是：没有框架，数据进不来。没有数据，框架也生不出知识。', gap: 1.9 },
  /* 24 */ { text: '理念论还要拿来治国。《理想国》说，正义就是各部分各就其位。灵魂有三部分：理性，激情，欲望。理性管事，灵魂才是正义的。', gap: 1.3 },
  /* 25 */ { text: '城邦也分三等：统治者靠理性，护卫者靠勇气，生产者靠手艺。所以，该由见过太阳的人来统治。这就是“哲学王”。', gap: 1.3 },
  /* 26 */ { text: '柏拉图真去试了。他三次远赴叙拉古，想把僭主培养成哲学王。第一次聊了没几天就翻脸，传说他差点被当成奴隶卖掉。哲学王的实验，第一次上机就崩了。', gap: 1.3 },
  /* 27 */ { text: '但它留下一个吵到今天的问题：统治者凭什么统治？凭出身，凭选票，还是凭他真的更懂什么是好？', gap: 1.3 },
  /* 28 */ { text: '治不了国，他回雅典办学。城外的一座园子，叫“学园”，英文的 Academy 就从这里来。它开了将近九百年，比大多数帝国都长寿。', gap: 1.9 },
  /* 29 */ { text: '学园里有个十七岁进来的学生，一学就是二十年，叫亚里士多德。他带头拆老师的台：美的东西像“美本身”，那是不是还要再来一个“美本身的本身”？一路追上去，没完没了。', gap: 1.3 },
  /* 30 */ { text: '还有一个麻烦：定义要靠语言，语言自己会变。现代人的办法，是把定义当成带版本的契约。比如“米”的定义，就改过三版。', gap: 1.3 },
  /* 31 */ { text: '可框架已经立住了：感官会骗人，真理不在影子里，在产生影子的结构里。怀特海说，整个西方哲学史，不过是给柏拉图做的一系列注脚。', gap: 1.9 },
  /* 32 */ { text: '想读原文，可以看《理想国》第七卷的洞穴比喻，还有《美诺篇》。', gap: 1.3 },
  /* 33 */ { text: '下一讲，亚里士多德：理念不必住在另一个世界，它就在事物之中。', gap: 3.4 },
];
const voice = await fetch('timing.json').then(r => r.ok ? r.json() : null).catch(() => null);
setScript(SCRIPT, voice && voice.durs);
card(3, 2.5, '<h1>柏拉图</h1><h2>真实的世界，在感官之外</h2><div class="seal">《思想的力量》· 第 4 讲</div>');
card(33, 3.3, '<h1 style="font-size:10vh">下一讲 · 亚里士多德</h1><h2>《思想的力量》· 第 4 讲完</h2>');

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

// ───── 一　宽肩膀的学生 ─────
// 0：法庭判了苏格拉底死刑，旁听的人群里有个学生
scene(0, 0, {
  chap: '一　宽肩膀的学生', cam: CAM(1, 0, 3.6),
  build(s) {
    backdrop(s, 0); s.disc(9.6, 0, 0);
    s.prop(column(3.0), -7.4, 0, -3.4); s.prop(column(3.0), 7.4, 0, -3.4); s.prop(column(3.0), -2.6, 0, -4.6); s.prop(column(3.0), 2.6, 0, -4.6);
    s.prop(box3(0xcfc6ae, 2.4, 0.7, 1.8), 0, 0, -1.8);
    const so = soc(s, [[0, 0, -1.8, 0, 'idle', { y: 0.7 }], [0.3, 0, -1.8, 0, 'talk', { y: 0.7 }], [0.42, 0, -1.8, 0, 'idle', { y: 0.7 }]], 1.45);
    who(s, 'meletus', 1.35, [[0, -3.6, -0.6, 60, 'point'], [0.36, -3.6, -0.6, 60, 'cheer'], [0.5, -3.6, -0.6, 60, 'idle']]);
    const cols = [0xb9ae96, 0x9aa6ad, 0xd8b04a, 0xa8b0a8, 0xb87a8a, 0x8fa39c, 0xc9a27a, 0x9a8a7a];
    [[-7.2, 0.6], [-5.6, 1.8], [-3.8, 2.6], [-1.8, 3.0], [1.4, 3.0], [7.4, 0.4], [6.6, 2.4], [8.4, 1.6]].forEach(([x, z], i) => who(s, 'folk', 1.15, [[0, x, z, 180 - x * 7, 'idle'], [0.3 + i * 0.02, x, z, 180 - x * 7, i % 2 ? 'point' : 'talk'], [0.5, x, z, 180 - x * 7, i % 3 ? 'idle' : 'sigh']], { robe: cols[i] }));
    const pl = pla(s, [[0, 4.2, 2.2, -50, 'idle'], [0.4, 4.2, 2.2, -50, 'sigh'], [0.62, 4.2, 2.2, -20, 'idle'], [0.9, 4.2, 2.2, 0, 'think']], 1.65);
    s.label('公元前 399 年 · 雅典法庭', [0, 8.3, 0], 0.03, 0.5, 'ink big');
    s.label('死刑', so, 0.42, 0.6, 'red big', 1.1);
    s.label('二十八岁的学生', pl, 0.72, 0.9, '', 0.7);
    s.label('⟵ 肩膀很<b>宽</b> ⟶', pl, 0.92, 9, 'big', 0.8);
  },
});
// 1：本名阿里斯托克勒斯，柏拉图是外号
scene(1, 1, {
  chap: '一　宽肩膀的学生', cam: CAM(1, 0, 4.7),
  build(s) {
    backdrop(s, 1); s.disc(9.2, 0, 0);
    s.prop(column(3.0), -7.6, 0, -2.8); s.prop(column(3.0), 7.6, 0, -2.8);
    pla(s, [[0, 0, 1.2, 0, 'idle'], [0.3, 0, 1.2, 0, 'scratch'], [0.56, 0, 1.2, 0, 'cheer'], [0.82, 0, 1.2, 0, 'laugh']], 1.9);
    who(s, 'folk', 1.3, [[0, -5.4, 1.0, 60, 'talk'], [0.34, -5.4, 1.0, 60, 'point'], [0.6, -5.4, 1.0, 60, 'laugh']], { robe: 0xb9ae96 });
    who(s, 'folk', 1.3, [[0, 5.6, 1.2, -60, 'idle'], [0.4, 5.6, 1.2, -60, 'point'], [0.62, 5.6, 1.2, -60, 'cheer']], { robe: 0xd8b04a });
    stu(s, [[0, 8.0, 2.6, -60, 'idle'], [0.86, 8.0, 2.6, -60, 'write']], 1.3);
    s.dia(T(800, 150, '本名：阿里斯托克勒斯', { s: 52, f: C.soft }), 0.04, 9);
    s.dia(T(800, 242, '外号：' + red('柏拉图', 76) + ' ' + en('Platon', 46), { s: 58 }), 0.3, 9);
    s.dia(BX(800, 338, 380, 88, '意思是“宽阔”', { f: C.teal, s: 48 }) + AR(560, 338, 330, 338, { c: 'teal', sw: 7 }) + AR(1040, 338, 1270, 338, { c: 'teal', sw: 7 }), 0.56, 9);
    s.label('这个外号，叫了 <b>2400</b> 多年', [0, 4.55, 1.2], 0.8, 9, 'ink');
  },
});
// 2：老师一辈子追问，要一个定义。定义指着什么？
scene(2, 2, {
  chap: '一　宽肩膀的学生', cam: CAM(1, 0, 4.7),
  build(s) {
    agora(s, 1);
    const so = soc(s, [[0, -4.0, 1.6, 60, 'talk'], [0.5, -4.0, 1.6, 60, 'point'], [0.8, -4.0, 1.6, 60, 'idle']], 1.5);
    const pl = pla(s, [[0, 3.6, 1.6, -60, 'idle'], [0.5, 3.6, 1.6, -60, 'nod'], [0.76, 3.6, 1.6, -20, 'think'], [0.92, 3.6, 1.6, -20, 'scratch']], 1.55);
    who(s, 'folk', 1.25, [[0, -0.6, 0.2, -60, 'idle'], [0.2, -0.6, 0.2, -60, 'scratch'], [0.42, -0.6, 0.2, -60, 'sigh']], { robe: 0x9aa6ad });
    s.label('什么是<b>正义</b>？', so, 0.12, 0.3, 'say', 1.1); s.label('什么是<b>勇敢</b>？', so, 0.3, 0.48, 'say', 1.1);
    s.dia(BX(480, 230, 520, 110, '经得起追问的定义', { f: C.ink, s: 50 }), 0.5, 9);
    s.dia(AR(760, 230, 1010, 230, { c: 'red', sw: 8 }) + CT(1130, 230, 92, '？', { f: C.red, s: 110 }) + T(1130, 375, '到底指着什么？', { s: 48, f: C.red }), 0.78, 9);
  },
});
// 3：它指着的东西真的存在，只是不在这个世界里
scene(3, 3, {
  chap: '一　宽肩膀的学生', cam: CAM(1, 0, 3.8),
  build(s) {
    backdrop(s, 2); s.disc(9.2, 0, 0);
    s.prop(P.cloud(0xe9e5da), 0, 5.7, -3, 1.25, 0, (tau, t, o) => { o.position.y = 5.7 + Math.sin(t * 1.1) * 0.08; });
    s.prop(P.torus(0.8), -1.2, 7.7, -1.6, 1, 0, (tau, t, o) => { o.visible = tau > 0.56; o.position.y = 7.7 + Math.sin(t * 1.3) * 0.1; o.rotation.y = Math.sin(t * 0.8) * 0.4; });
    s.prop(P.tri(1.5), 1.3, 7.0, -1.6, 1, 0, (tau, t, o) => { o.visible = tau > 0.62; o.position.y = 7.0 + Math.sin(t * 1.3 + 1) * 0.1; o.rotation.y = Math.sin(t * 0.8 + 1) * 0.4; });
    pla(s, [[0, 0, 1.6, 0, 'think'], [0.5, 0, 1.6, 0, 'point'], [0.8, 0, 1.6, 0, 'lookup']], 1.7);
    stu(s, [[0, -5.4, 2.4, 50, 'idle'], [0.5, -5.4, 2.4, 50, 'lookup'], [0.82, -5.4, 2.4, 50, 'scratch']], 1.35);
    soc(s, [[0, 5.6, 2.2, -50, 'idle'], [0.5, 5.6, 2.2, -50, 'lookup']], 1.4);
    s.label('大胆得近乎疯狂', [0, 4.4, 4.5], 0.2, 0.5, 'ink');
    s.label('它<b>真的存在</b>', [-6.6, 6.6, -2], 0.6, 9, 'big');
    s.label('只是不在这个世界里', [6.9, 6.6, -2], 0.8, 9, 'ink');
  },
});

// ───── 二　理念论 ─────
// 4：先画一个圆，放大看总有毛边
scene(4, 4, {
  chap: '二　理念论', cam: CAM(0.95, 0, 3.3),
  build(s) {
    backdrop(s, 1); s.disc(9.2, 0, 0);
    s.prop(P.dots(2.3, 50, 0.1, 5), 0.4, 0, -0.2, 1, 0, (tau, t, o) => o.children.forEach(m => { m.visible = m.userData.i < (tau - 0.03) / 0.22; }));
    stu(s, [[0, -3.6, 0.6, 70, 'write'], [0.28, -3.6, 0.6, 70, 'cheer'], [0.42, -3.6, 0.6, 70, 'crouch'], [0.7, -3.6, 0.6, 40, 'sigh']], 1.45);
    pla(s, [[0, 5.4, 0.2, -50, 'idle'], [0.4, 5.4, 0.2, -50, 'point'], [0.74, 5.4, 0.2, -50, 'talk']], 1.5);
    s.dia(T(800, 175, '先画一个圆', { s: 56 }), 0.02, 0.4);
    const jag = (() => { let d = 'M1050 300'; for (let i = 1; i <= 14; i++) d += ` L${1050 + i * 18.5} ${300 - Math.sin(i / 14 * 3.14) * 40 + (i % 2 ? -13 : 11) + (i % 3 ? 5 : -8)}`; return d; })();
    s.dia(CI(1180, 270, 120, { f: C.paper, sw: 8 }) + PA('M1268 356 L1340 426', { sw: 16 }) + PA(jag, { sw: 9 }) + T(620, 235, '放大看', { s: 56 }) + T(620, 310, '总有' + red('毛边'), { s: 56 }) + AR(800, 272, 1030, 272, { c: 'red', sw: 7 }), 0.42, 9);
    s.dia(R(800, 440, 700, 88, { f: C.ink }) + T(800, 442, '世界上没有一个' + `<tspan fill="#ffb9a0">完美</tspan>` + '的圆', { s: 48, f: C.paper, halo: null }), 0.7, 9);
  },
});
// 5：可你知道圆该是什么样
scene(5, 5, {
  chap: '二　理念论', cam: DCAM(),
  build(s) {
    side(s, 0);
    stu(s, [[0, -9.3, 1.0, 40, 'think'], [0.3, -9.3, 1.0, 40, 'point'], [0.8, -9.3, 1.0, 40, 'nod']], 1.35);
    pla(s, [[0, 9.3, 1.0, -40, 'idle'], [0.75, 9.3, 1.0, -40, 'talk']], 1.4);
    s.dia(PA(wobble(440, 390, 150, 2, 0.07), { sw: 8 }) + T(440, 610, '手里的圆', { s: 46, f: C.soft }), 0.03, 9);
    s.dia(CI(1140, 390, 160, { f: 'none', st: C.gold, sw: 10 }) + CI(1140, 390, 9, { f: C.ink }) + T(1140, 610, '脑子里的圆', { s: 46, f: C.teal }), 0.14, 9);
    s.dia([-0.5, 0.75, 2.4].map(a => LN(1140, 390, 1140 + Math.cos(a) * 160, 390 + Math.sin(a) * 160, { st: C.red, sw: 6, draw: true }) + T(1140 + Math.cos(a) * 88 + 14, 390 + Math.sin(a) * 88 - 24, 'r', { s: 40, f: C.red, it: 1, halo: null })).join(''), 0.38, 9, { draw: 0.2 });
    s.dia(T(800, 185, '到圆心的距离，' + red('处处相等'), { s: 54 }), 0.46, 9);
    s.dia(T(790, 390, '＜', { s: 110, f: C.red }), 0.72, 9);
    s.dia(R(800, 700, 760, 96, { f: C.teal }) + T(800, 702, '没见过，却知道它该什么样', { s: 48, f: C.paper, halo: null }), 0.84, 9);
  },
});
// 6：完美的圆真的存在，叫圆本身，也就是理念
scene(6, 6, {
  chap: '二　理念论', cam: CAM(1, 0, 4.2),
  build(s) {
    backdrop(s, 2); s.disc(9.6, 0, 0);
    s.prop(P.torus(1.5), 0, 7.4, -2.4, 1, 0, (tau, t, o) => { const k = sst(0.3, 0.46, tau); o.visible = k > 0.01; o.scale.setScalar(k); o.rotation.y = Math.sin(t * 0.7) * 0.35; o.position.y = 7.4 + Math.sin(t * 1.2) * 0.08; });
    s.prop(P.dots(1.5, 34, 0.12, 2), -5.4, 0, 1.6); s.prop(P.dots(1.3, 30, 0.16, 9), 5.4, 0, 1.8);
    const pl = pla(s, [[0, 0, 1.0, 0, 'talk'], [0.2, 0, 1.0, 0, 'point'], [0.56, 0, 1.0, 0, 'lookup'], [0.8, 0, 1.0, 0, 'point']], 1.6);
    stu(s, [[0, -8.0, 2.8, 60, 'idle'], [0.3, -8.0, 2.8, 60, 'lookup'], [0.86, -8.0, 2.8, 60, 'write']], 1.3);
    s.label('这不是错觉', pl, 0.08, 0.27, 'say', 1.2);
    s.label('<b>圆本身</b>', [-5.0, 7.9, -2.4], 0.52, 9, 'big');
    s.label('＝ <b>理念</b> <i>Form · eidos</i>', [5.8, 7.9, -2.4], 0.64, 9, 'big');
    s.label('摹本', [-5.4, 1.5, 1.6], 0.84, 9, 'teal'); s.label('摹本', [5.4, 1.5, 1.8], 0.88, 9, 'teal');
  },
});
// 7：美的东西分有美本身
scene(7, 7, {
  chap: '二　理念论', cam: CAM(1, 0, 4.9),
  build(s) {
    backdrop(s, 0); s.disc(9.6, 0, 0);
    for (const x of [-5.2, 0, 5.2]) s.prop(box3(0xcfc6ae, 1.8, 0.6, 1.6), x, 0, 0.2);
    s.prop(P.flower(), -5.2, 0.6, 0.2, 1.5, 0, (tau, t, o) => { o.rotation.z = Math.sin(t * 1.4) * 0.06; });
    s.prop(P.amphora(), 0, 0.6, 0.2, 1.5);
    who(s, 'folk', 1.3, [[0, 5.2, 0.2, 0, 'idle', { y: 0.6 }], [0.2, 5.2, 0.2, 0, 'wave', { y: 0.6 }], [0.6, 5.2, 0.2, 0, 'idle', { y: 0.6 }]], { robe: 0xb87a8a, hat: 'laurel', hair: 0x6a5240 });
    stu(s, [[0, -8.2, 2.8, 60, 'idle'], [0.3, -8.2, 2.8, 60, 'lookup']], 1.3);
    pla(s, [[0, 8.2, 2.8, -60, 'point'], [0.7, 8.2, 2.8, -60, 'talk']], 1.4);
    s.label('都美，但没有一件是完美的美', [0, 4.2, 4.4], 0.03, 0.32, 'ink');
    s.dia(BX(760, 200, 330, 104, '美本身', { f: C.gold, tc: C.ink, s: 58 }), 0.34, 0.6);
    s.dia([[650, 380, 440], [760, 760, 440], [870, 1140, 440]].map(([x1, x2, y2]) => PA(`M${x1} 256 L${x2} ${y2}`, { st: C.gold, sw: 7, dash: '16 12', ar: 'ink' })).join('') + T(1200, 262, red('分有') + ' ' + en('participation', 38), { s: 52 }), 0.42, 0.6);
    s.dia(BX(480, 215, 400, 104, '正义的行为', { st: C.teal, s: 50 }) + AR(690, 215, 880, 215, { c: 'teal', sw: 7 }) + T(785, 168, '分有', { s: 40, f: C.teal }) + BX(1100, 215, 400, 104, '正义本身', { f: C.teal, s: 54 }), 0.62, 9);
  },
});
// 8：理念是接口，眼前的东西是实现类
scene(8, 8, {
  chap: '二　理念论', cam: DCAM(),
  build(s) {
    side(s, 1);
    stu(s, [[0, -9.3, 1.0, 40, 'talk'], [0.3, -9.3, 1.0, 40, 'point'], [0.88, -9.3, 1.0, 40, 'think']], 1.35);
    pla(s, [[0, 9.3, 1.0, -40, 'idle'], [0.85, 9.3, 1.0, -40, 'nod']], 1.4);
    s.dia(T(800, 165, '用工程师的话说', { s: 50, f: C.soft }), 0.02, 9);
    s.dia(T(330, 300, '理念 ＝', { s: 54, f: C.red }) + BX(830, 300, 620, 116, '接口：圆的定义', { f: C.teal, s: 54 }), 0.24, 9);
    s.dia(T(300, 530, '眼前的东西 ＝', { s: 44, f: C.soft }) + [620, 900, 1180].map((x, i) => PA(`M${x} 470 L${x + (830 - x) * 0.35} 362`, { st: C.grey, sw: 5, dash: '12 10', ar: 'grey' }) + BX(x, 530, 240, 110, '实现类 ' + 'ABC'[i], { s: 44 })).join(''), 0.38, 9);
    s.dia([620, 900, 1180].map(x => CI(x + 105, 478, 26, { f: C.red, st: C.ink, sw: 3 }) + T(x + 105, 480, '虫', { s: 30, f: C.paper, halo: null })).join('') + T(1180, 625, '各有各的缺陷', { s: 40, f: C.red }), 0.68, 9);
    s.dia(R(800, 706, 560, 92, { f: C.ink }) + T(800, 708, '接口才是定义', { s: 52, f: C.paper, halo: null }), 0.86, 9);
  },
});

// ───── 三　两个世界 ─────
// 9：世界被切成两半
scene(9, 9, {
  chap: '三　两个世界', cam: CAM(1, 0, 4.6),
  build(s) {
    backdrop(s, 1); s.disc(9.8, 0, 0);
    s.prop(P.house(), -6.6, 0, -1.6, 1.3, 0.3); s.prop(P.amphora(), -3.6, 0, 0.4, 1.2); s.prop(P.flower(), 6.8, 0, 0.6, 1.3); s.prop(P.olive(1.1), 3.6, 0, -2.4);
    who(s, 'folk', 1.25, [[0, -9, 2.6, 90, 'walk'], [0.45, 9.5, 2.6, 90, 'walk'], [0.46, 9.5, 2.6, 90, 'walk', { vis: false }]], { robe: 0xd8b04a });
    who(s, 'folk', 1.25, [[0, 0.4, 0.8, -20, 'talk'], [0.3, 0.4, 0.8, -20, 'point'], [0.5, 0.4, 0.8, 0, 'lookup']], { robe: 0x9aa6ad });
    pla(s, [[0, 8.6, 3.0, -60, 'point'], [0.6, 8.6, 3.0, -30, 'lookup'], [0.86, 8.6, 3.0, -30, 'talk']], 1.4);
    s.dia(PA('M110 466 H1490', { st: C.ink, sw: 6, dash: '26 16', draw: false }), 0.04, 9);
    s.label('<b>可感世界</b>：看得见，摸得到', [-4.6, 3.6, 0], 0.2, 9, '');
    s.label('一直在变 → 只有“意见” <i>doxa</i>', [5.0, 3.6, 0], 0.46, 9, 'red');
    s.dia(BX(800, 178, 360, 88, '可知世界', { f: C.teal, s: 52 }) + CI(480, 296, 54, { f: 'none', st: C.gold, sw: 9 }) + PA('M610 350 L674 240 L738 350 Z', { st: C.gold, sw: 9 }) + BX(860, 296, 130, 96, '美', { f: C.gold, tc: C.ink, s: 56 }) + BX(1060, 296, 190, 96, '正义', { f: C.gold, tc: C.ink, s: 56 }), 0.6, 9);
    s.dia(T(1310, 270, '永恒不变', { s: 42, f: C.teal }) + T(1310, 324, '靠理性', { s: 42, f: C.teal }), 0.7, 9);
    s.dia(R(800, 400, 520, 56, { f: C.teal, r: 30, sw: 0, st: 'none' }) + T(800, 401, '这里才有“知识” ' + `<tspan font-style="italic" font-size="34">episteme</tspan>`, { s: 40, f: C.paper, halo: null }), 0.9, 9);
  },
});
// 10：一条线，认知分四档
scene(10, 10, {
  chap: '三　两个世界', cam: DCAM(),
  build(s) {
    side(s, 0);
    pla(s, [[0, -9.3, 1.0, 40, 'talk'], [0.2, -9.3, 1.0, 40, 'point']], 1.4);
    stu(s, [[0, 9.3, 1.0, -40, 'idle'], [0.3, 9.3, 1.0, -40, 'write'], [0.9, 9.3, 1.0, -40, 'think']], 1.3);
    s.dia(T(1000, 170, red('分界线') + ' ' + en('divided line', 44) + '：认知四档', { s: 54 }), 0.06, 9);
    const N = [['① 想象', '把影子当真', 0.3], ['② 信念', '相信眼前实物', 0.48], ['③ 思想', '靠假设推理', 0.67], ['④ 理智', '直接把握理念', 0.84]];
    N.forEach(([n, d, t], i) => { const x = 320 + i * 320, top = 500 - i * 76, c = i < 2 ? C.red : C.teal; s.dia(R(x, (650 + top) / 2, 300, 650 - top, { st: c, sw: 5, f: i === 3 ? C.teal : C.paper }) + T(x, top + 48, n, { s: 48, f: i === 3 ? C.paper : c, halo: null }) + T(x, top + 110, d, { s: 40, f: i === 3 ? C.paper : C.ink, halo: null }), t, 9); });
    s.dia(PA('M172 672 V690 H788 V672', { st: C.red, sw: 5 }) + T(480, 726, '意见', { s: 42, f: C.red }), 0.52, 9);
    s.dia(PA('M812 672 V690 H1428 V672', { st: C.teal, sw: 5 }) + T(1120, 726, '知识', { s: 42, f: C.teal }), 0.86, 9);
  },
});
// 11：数学家到了第三档，哲学家还要往上
scene(11, 11, {
  chap: '三　两个世界', cam: CAM(1, 0, 4.2),
  build(s) {
    backdrop(s, 2); s.disc(9.8, 0, 0);
    s.prop(P.board(), -4.6, 0, -1.2, 1.25, 0.15); s.prop(P.tri(1.5, 0xf3eee2, 0.07, false), -4.55, 1.9, -1.0, 1.25, 0.15);
    s.prop(P.tri(2.0), -4.6, 6.4, -1.4, 1, 0, (tau, t, o) => { const k = sst(0.42, 0.56, tau); o.visible = k > 0.01; o.scale.setScalar(k); o.rotation.y = Math.sin(t * 0.8) * 0.5; });
    const ma = who(s, 'math', 1.4, [[0, -7.6, 0.6, 60, 'point'], [0.3, -7.6, 0.6, 40, 'lookup'], [0.5, -7.6, 0.6, 40, 'talk']]);
    [[2.2, 0.7], [4.2, 1.4], [6.2, 2.1]].forEach(([x, h]) => s.prop(box3(0xcfc6ae, 2.0, h, 2.2), x, 0, 0.6));
    const pl = pla(s, [[0, -1.6, 1.6, -60, 'idle'], [0.62, -1.6, 1.6, 90, 'walk'], [0.68, 0.6, 1.0, 90, 'walk'], [0.74, 2.2, 0.6, 90, 'walk', { y: 0.7 }], [0.8, 4.2, 0.6, 90, 'walk', { y: 1.4 }], [0.87, 6.2, 0.6, 90, 'walk', { y: 2.1 }], [0.92, 6.2, 0.6, 0, 'lookup', { y: 2.1 }]], 1.4);
    s.label('数学家：第三档', ma, 0.04, 0.28, '', 0.6);
    s.label('<b>三角形本身</b>', [-4.6, 4.75, -1.4], 0.5, 9, '');
    s.label('哲学家：<b>辩证法</b> <i>dialectic</i>', [1.6, 8.3, 0], 0.64, 0.88, 'ink');
    s.label('不需要假设的<b>起点</b>', [3.6, 8.3, 0], 0.9, 9, 'big');
  },
});

// ───── 四　洞穴 ─────
const SIL = 0x1c1614;
const sil = {
  horse: () => build(b => b.box(SIL, 1.7, 0.7, 1, 0, 1.15, 0).box(SIL, 0.22, 0.9, 1, -0.65, 0.45, 0).box(SIL, 0.22, 0.9, 1, -0.35, 0.45, 0).box(SIL, 0.22, 0.9, 1, 0.4, 0.45, 0).box(SIL, 0.22, 0.9, 1, 0.7, 0.45, 0).box(SIL, 0.4, 0.9, 1, -0.85, 1.75, 0, [0, 0, 0.5]).box(SIL, 0.75, 0.36, 1, -1.25, 2.1, 0, [0, 0, 0.3]).box(SIL, 0.14, 0.7, 1, 0.9, 1.1, 0, [0, 0, -0.5]), null),
  vase: () => build(b => b.sph(SIL, 0.62, 0, 0.8, 0, 1, 1.25, 1).box(SIL, 0.36, 0.5, 1, 0, 1.65, 0).box(SIL, 0.6, 0.12, 1, 0, 1.93, 0).box(SIL, 0.5, 0.12, 1, 0, 0.06, 0), null),
  tree: () => build(b => b.box(SIL, 0.24, 1.2, 1, 0, 0.6, 0).sph(SIL, 0.8, 0, 1.75, 0).sph(SIL, 0.55, -0.6, 1.4, 0).sph(SIL, 0.55, 0.6, 1.4, 0), null),
};
// 洞穴：后墙、暗色地面、火堆和火光；shadows 为真时墙上有影子走过
function cave(s, o = {}) {
  s.prop(box3(0x8f7862, 40, 12, 1), 0, -0.5, -3.4); s.disc(10.2, 0, 0, 0, 0x7a6856);
  s.prop(hill(3.0, 2.2, 0x5a4c40, 0x4a3e34), -11.5, -0.5, 0.5); s.prop(hill(2.4, 1.6, 0x5a4c40, 0x4a3e34), 11.8, -0.5, -1.2);
  const fx = o.fx ?? 8.0;
  s.prop(P.fire(), fx, 0, 1.4, 1.5, 0, (tau, t, ob) => { ob.scale.y = 1.5 * (1 + Math.sin(t * 9) * 0.12); });
  const L = new THREE.PointLight(0xffa050, 0, 40, 1.4); s.prop(L, fx - 0.5, 2.4, 2.2, 1, 0, (tau, t, ob) => { ob.intensity = (o.light ? o.light(tau) : 46) * (1 + Math.sin(t * 9) * 0.06); });
  if (o.shadows) ['horse', 'vase', 'tree'].forEach((k, i) => { const m = sil[k](); m.castShadow = false; s.prop(m, 0, 3.0, -2.86, 1.25, 0, (tau, t, ob) => { ob.scale.z = 0.03; ob.visible = tau > (o.shadows === true ? 0 : o.shadows); ob.position.x = 13 - ((t * 1.5 + i * 8.5) % 25.5); }); });
}
const PR = [-5, -2.5, 0, 2.5, 5], PRC = [0x8f8676, 0x9a8a7a, 0xc9a27a, 0x8a8f86, 0xa39880];
const prisoners = (s, f, skip) => PR.map((x, i) => i === skip ? null : who(s, 'prisoner', 1.25, f(x, i), { robe: PRC[i] }));
const chain = s => s.prop(build(b => { b.box(0x8f8a7c, 11.6, 0.1, 0.1, 0, 0.16, 0); for (const x of PR) b.cyl(0x8f8a7c, 0.2, 0.2, 0.08, x, 0.16, 0, null, 8); }), 0, 0, 0.3);
// 12：想象一个洞穴，一群囚徒只能面朝洞壁
scene(12, 12, {
  chap: '四　洞穴', bg: 'cave', cam: CAM(1, 0, 3.4),
  build(s) {
    cave(s, { light: tau => 30 }); chain(s);
    prisoners(s, (x, i) => [[0, x, 0.8, 180, 'sit'], [0.6 + i * 0.03, x, 0.8, 180, 'sitnod'], [0.86, x, 0.8, 180, 'sit']]);
    s.label('哲学史上最有名的故事', [0, 8.3, 0], 0.2, 0.45, 'big');
    s.label('<b>洞穴比喻</b> <i>Allegory of the Cave</i>', [0, 8.3, 0], 0.48, 9, 'big');
    s.label('从小被锁着', [-5, 3.6, 0.8], 0.72, 9, 'red');
    s.label('只能面朝洞壁', [3.4, 5.6, -2.8], 0.88, 9, '');
  },
});
// 13：身后有火，影子投在洞壁上，比赛谁认得快
scene(13, 13, {
  chap: '四　洞穴', bg: 'cave', cam: CAM(1, 0, 3.4),
  build(s) {
    cave(s, { shadows: 0.34 }); chain(s);
    const pr = prisoners(s, (x, i) => [[0, x, 0.8, 180, 'sit'], [0.74 + (i % 2) * 0.1, x, 0.8, 180, i % 2 ? 'sitwave' : 'sitpoint'], [0.95, x, 0.8, 180, 'sitnod']]);
    who(s, 'folk', 1.25, [[0, 6.6, 3.0, -90, 'carry'], [0.5, 5.6, 3.0, -90, 'carry'], [1, 6.6, 3.0, -90, 'carry']], { robe: 0x6a5a4a });
    s.label('身后：一堆火', [8.0, 3.4, 1.4], 0.03, 0.26, '');
    s.label('有人举着器物走过', [5.4, 4.4, 2], 0.2, 0.38, '');
    s.label('<b>影子</b>投在洞壁上', [0, 8.3, 0], 0.42, 0.6, 'big');
    s.label('一辈子只见过影子', [0, 8.3, 0], 0.62, 9, 'big');
    s.label('是马！', pr[1], 0.8, 9, 'say', 0.4); s.label('是罐子！', pr[3], 0.9, 9, 'say', 0.4);
  },
});
// 14：一个囚徒被解开，转身看见火
scene(14, 14, {
  chap: '四　洞穴', bg: 'cave', cam: CAM(1, 0, 3.4),
  build(s) {
    cave(s, { shadows: true, light: tau => 46 + 60 * sst(0.38, 0.5, tau) }); chain(s);
    prisoners(s, (x, i) => [[0, x, 0.8, 180, 'sit']], 2);
    const h = who(s, 'prisoner', 1.4, [[0, 0, 0.8, 180, 'sit'], [0.16, 0, 0.8, 180, 'idle'], [0.34, 0, 1.6, 180, 'idle'], [0.42, 0, 1.6, 80, 'idle'], [0.5, 0, 1.6, 80, 'sigh'], [0.62, -0.8, 1.8, 80, 'sigh'], [0.88, -1.2, 1.8, 60, 'point']], { robe: PRC[2] });
    s.label('有一天，一个囚徒被<b>解开</b>了', [0, 8.3, 0], 0.03, 0.33, 'big');
    s.label('转身，看见了火', [0, 8.3, 0], 0.36, 0.6, 'big');
    s.label('眼睛被刺得生疼', h, 0.56, 0.86, 'red', 0.5);
    s.label('这才是<b>假</b>的！', h, 0.9, 9, 'say big', 0.9);
  },
});
// 15：被拖出洞口，看清树木、河流，最后看见太阳
scene(15, 15, {
  chap: '四　洞穴', cam: CAM(1, 0, 3.6),
  build(s) {
    backdrop(s, 1); s.disc(9.8, 0, 0);
    s.prop(hill(4.6, 4.0, 0x8a8278, 0x6a6258), -10.4, -0.5, -1.0); s.prop(build(b => b.sph(0x241c18, 1, 0, 0, 0, 1.5, 1.9, 0.4), null), -8.3, 0.9, 0.9);
    s.prop(P.olive(1.7), 1.6, 0, -2.2); s.prop(P.sea(3, 5), 6.0, -0.22, 0.4, 0.9, 0, P.wave);
    s.prop(P.sun(), 5.6, 7.4, -6, 1, 0, (tau, t, o) => { o.rotation.z = t * 0.15; o.position.y = 6.2 + 1.2 * sst(0.3, 0.9, tau); });
    const h = who(s, 'prisoner', 1.5, [[0, -8.0, 1.2, 90, 'walk'], [0.18, -4.0, 1.6, 90, 'sigh'], [0.46, -4.0, 1.6, 60, 'idle'], [0.56, -2.6, 1.6, 40, 'point'], [0.7, -1.6, 2.0, 100, 'point'], [0.86, -1.0, 1.8, 30, 'lookup']], { robe: PRC[2] });
    s.dia('<rect x="-20" y="-20" width="1640" height="940" fill="#fffbe6"/>', 0.1, 0.6, { still: true, upd: (tau, t, g) => { g.style.opacity = 0.92 * sst(0.1, 0.18, tau) * (1 - sst(0.24, 0.52, tau)); } });
    s.label('阳光更<b>刺眼</b>', h, 0.2, 0.4, '', 0.6);
    s.label('树木', [1.6, 5.4, -2.2], 0.62, 9, 'teal'); s.label('河流', [6.0, 1.7, 0.4], 0.72, 9, 'teal');
    s.label('<b>太阳</b>', [1.9, 8.0, -6], 0.9, 9, 'big');
  },
});
// 16：每件道具对应什么
scene(16, 16, {
  chap: '四　洞穴', cam: DCAM(),
  build(s) {
    side(s, 1);
    who(s, 'prisoner', 1.35, [[0, -9.3, 1.0, 40, 'lookup'], [0.7, -9.3, 1.0, 40, 'scratch']], { robe: PRC[2] });
    pla(s, [[0, 9.3, 1.0, -40, 'talk'], [0.42, 9.3, 1.0, -40, 'point']], 1.4);
    [['洞壁上的影子', '可感世界', C.grey, 0.02], ['洞外的实物', '理念', C.teal, 0.2], ['太阳', '善的理念', C.gold, 0.42], ['出洞时的眼疼', '受教育', C.red, 0.72]].forEach(([a, b, c, t], i) => {
      const y = 200 + i * 135;
      s.dia(BX(500, y, 440, 100, a, { s: 46 }) + AR(735, y, 885, y, { c: 'ink', sw: 6 }) + BX(1110, y, 420, 100, b, { f: c, s: 50, tc: c === C.gold ? C.ink : C.paper }), t, 9);
    });
    s.dia(T(1336, 470, en('the Good', 38), { s: 38, a: 'start' }), 0.56, 9);
  },
});
// 17：回洞报信，同伴笑他疯了
scene(17, 17, {
  chap: '四　洞穴', bg: 'cave', cam: CAM(1, 0, 3.4),
  build(s) {
    cave(s, { shadows: true }); chain(s);
    const pr = prisoners(s, (x, i) => [[0, x, 0.8, 180, 'sit'], [0.46, x, 0.8, 180, i % 2 ? 'sitpoint' : 'sitwave'], [0.62, x, 0.8, 150 - x * 4, 'laugh'], [0.8, x, 0.8, 150 - x * 4, i === 3 || i === 4 ? 'fight' : 'point']], 2);
    const h = who(s, 'prisoner', 1.45, [[0, 11, 2.6, -90, 'walk'], [0.18, 0.2, 2.4, -90, 'talk'], [0.24, 0.2, 2.4, 170, 'point'], [0.34, 0.2, 2.4, 170, 'scratch'], [0.62, 0.2, 2.4, 20, 'sigh'], [0.82, -0.6, 2.8, 20, 'talk']], { robe: PRC[2] });
    s.label('回洞里<b>报信</b>', h, 0.16, 0.32, '', 0.5);
    s.label('眼睛不适应黑暗', h, 0.33, 0.5, 'red', 0.5);
    s.dia(R(800, 200, 760, 110, { f: C.paper }) + T(560, 202, '认影子比赛', { s: 44, halo: null }) + T(790, 202, '同伴', { s: 40, f: C.teal, halo: null }) + tick(870, 200, 0.9) + tick(920, 200, 0.9) + T(1010, 202, '他', { s: 40, f: C.red, halo: null }) + cross(1070, 202, 0.8) + cross(1120, 202, 0.8), 0.5, 0.77);
    s.label('出去一趟，把眼睛弄坏了！', pr[1], 0.64, 0.77, 'say', 0.9);
    s.label('再坚持，他们会<b>杀了他</b>', [0, 8.3, 0], 0.8, 9, 'big');
  },
});
// 18：回洞报信的人，就是苏格拉底
scene(18, 18, {
  chap: '四　洞穴', bg: 'cave', cam: CAM(0.95, 0, 3.4),
  build(s) {
    cave(s, { shadows: true }); chain(s);
    prisoners(s, (x, i) => [[0, x, 0.8, 180, 'sit']], 2);
    const pl = pla(s, [[0, -6.6, 3.2, 40, 'write'], [0.5, -6.6, 3.2, 40, 'sigh'], [0.7, -6.6, 3.2, 60, 'lookup']], 1.45);
    who(s, 'prisoner', 1.5, [[0, 0.6, 2.4, 0, 'talk'], [0.3, 0.6, 2.4, 0, 'idle'], [0.66, 0.6, 2.4, 0, 'idle', { vis: false }]], { robe: PRC[2] });
    const so = soc(s, [[0.66, 0.6, 2.4, 0, 'idle'], [0.84, 0.6, 2.4, 0, 'talk']], 1.6);
    s.prop(P.cup(), 2.2, 0, 2.8, 1.6, 0, (tau, t, o) => { o.visible = tau > 0.66; });
    s.label('柏拉图写下这个故事时', pl, 0.03, 0.3, '', 0.6);
    s.label('老师已经被处死了', [0, 8.3, 0], 0.34, 0.62, 'big');
    s.label('回洞报信的人 ＝ <b>苏格拉底</b>', [0, 8.3, 0], 0.76, 9, 'big');
  },
});
// 19：像不像《黑客帝国》
scene(19, 19, {
  chap: '四　洞穴', bg: 'night', cam: DCAM(),
  build(s) {
    s.disc(3.6, -9.4, 0.6); s.disc(3.2, 9.4, 0.6);
    stu(s, [[0, -9.3, 1.0, 40, 'point'], [0.2, -9.3, 1.0, 40, 'think'], [0.9, -9.3, 1.0, 40, 'scratch']], 1.35);
    pla(s, [[0, 9.3, 1.0, -40, 'idle'], [0.78, 9.3, 1.0, -40, 'point']], 1.4);
    const W = { f: C.paper, halo: null }, rain = []; for (let c = 0; c < 16; c++) for (let r = 0; r < 6; r++) rain.push(`<text class="deco" x="${60 + c * 100}" y="${150 + r * 104 + (c * 37) % 80}" font-size="30" fill="#7fd6a0">${'01'[(c + r * 3) % 2]}</text>`);
    s.dia(rain.join(''), 0, 9, { still: true, upd: (tau, t, g) => { const k = g.children; for (let i = 0; i < k.length; i++) k[i].setAttribute('opacity', (0.05 + 0.16 * Math.max(0, Math.sin(t * 1.7 + i * 2.4))).toFixed(2)); } });
    s.dia(T(980, 170, '这像不像《黑客帝国》？', { s: 54, ...W }), 0.02, 9);
    s.dia(`<g transform="rotate(-18 800 330)"><rect x="716" y="296" width="168" height="68" rx="34" fill="${C.red}" stroke="#fbf6ea" stroke-width="4"/><rect x="740" y="308" width="60" height="14" rx="7" fill="#ffffff55"/></g>` + T(800, 430, '红药丸', { s: 44, f: '#ff9a80', halo: null }) + T(800, 490, '醒来，也是痛苦的', { s: 40, ...W }), 0.2, 9);
    const row = (x, y, str, o) => BX(x, y, 400, 90, str, { s: 44, ...o });
    s.dia(T(1230, 268, '模拟世界', { s: 46, f: '#7fd6a0', halo: null }) + row(1230, 620, '模拟里的人', { f: '#3a4a66', st: '#7fd6a0' }), 0.55, 9);
    s.dia(AR(1230, 572, 1230, 532, { st: '#7fd6a0', ar: 'grey' }) + row(1230, 484, '外面', { f: '#3a4a66', st: '#7fd6a0' }), 0.62, 9);
    s.dia(AR(1230, 436, 1230, 396, { st: '#7fd6a0', ar: 'grey' }) + R(1230, 348, 400, 90, { f: 'none', st: C.red, dash: '14 10' }) + T(1230, 350, '可能还是模拟', { s: 44, f: '#ff9a80', halo: null }), 0.68, 9);
    s.dia(T(370, 268, '柏拉图的洞穴', { s: 46, f: '#f6d98a', halo: null }) + row(370, 620, '影子', { f: '#3a4a66', st: C.paper }), 0.77, 9);
    s.dia(AR(370, 572, 370, 532, { st: C.paper, ar: 'grey' }) + row(370, 484, '洞外的实物', { f: '#3a4a66', st: C.paper }), 0.83, 9);
    s.dia(AR(370, 436, 370, 396, { st: C.paper, ar: 'grey' }) + row(370, 348, '永恒不变的善', { f: C.gold, tc: C.ink }), 0.9, 9);
  },
});
// 20：工程师的洞穴：仪表盘是影子
scene(20, 20, {
  chap: '四　洞穴', bg: 'cave', cam: CAM(1, 0, 4.3),
  build(s) {
    cave(s, { light: tau => 34 });
    s.prop(box3(0x6a5240, 2.6, 0.9, 1.1), 0, 0, -1.0);
    stu(s, [[0, 0, 0.4, 180, 'sit'], [0.3, 0, 0.4, 180, 'sitpoint'], [0.62, 0, 0.4, 180, 'sitthink'], [0.9, 0, 0.4, 150, 'sitnod']], 1.5);
    s.dia(T(580, 165, '工程师的洞穴', { s: 52, f: C.paper, halo: null }), 0.03, 9);
    const pan = (x, t, name, inner) => s.dia(R(x, 330, 250, 200, { f: '#2e2824', st: '#f6d98a', sw: 4 }) + inner + T(x, 466, name, { s: 42, f: C.paper, halo: null }), t, 9);
    pan(300, 0.26, '仪表盘', [0, 1, 2, 3].map(i => R(225 + i * 50, 390 - [40, 70, 55, 100][i] / 2, 32, [40, 70, 55, 100][i], { f: '#7fd6a0', st: 'none', sw: 0, r: 4 })).join(''));
    pan(580, 0.34, '日志', [0, 1, 2, 3, 4].map(i => R(580 - [0, 30, 10, 45, 20][i], 262 + i * 32, 190 - [0, 60, 20, 90, 40][i], 12, { f: i === 3 ? '#ff9a80' : '#c9c2b4', st: 'none', sw: 0, r: 6 })).join(''));
    pan(860, 0.42, '指标', PA('M760 390 L800 350 L840 372 L880 300 L920 330 L958 270', { st: '#f6d98a', sw: 7 }));
    s.dia(T(580, 540, '都是系统投在墙上的' + `<tspan fill="#ff9a80">影子</tspan>`, { s: 44, f: C.paper, halo: null }), 0.52, 9);
    s.dia(AR(1000, 330, 1090, 330, { st: C.paper, ar: 'grey', sw: 7 }) + R(1290, 330, 350, 290, { f: C.gold, st: C.paper }) + T(1290, 232, '真实的系统', { s: 46, halo: null }) + ['数据模型', '接口契约', '运行规则'].map((n, i) => T(1290, 300 + i * 58, n, { s: 40, f: C.soft, halo: null })).join(''), 0.76, 9);
  },
});

// ───── 五　学习是回忆 ─────
// 21：学习就是回忆
scene(21, 21, {
  chap: '五　学习是回忆', bg: 'night', cam: CAM(1, 0, 4.4),
  build(s) {
    s.prop(hill(10, 5, 0x5a6f80), -18, -0.5, -16); s.prop(hill(11, 6, 0x4f6474), 18, -0.5, -19); s.disc(9.2, 0, 0);
    s.prop(P.torus(0.9), -6.2, 5.9, -3, 1, 0, (tau, t, o) => { o.rotation.y = Math.sin(t * 0.8) * 0.4; });
    s.prop(P.tri(1.6), 6.2, 5.4, -3, 1, 0, (tau, t, o) => { o.rotation.y = Math.sin(t * 0.8 + 1) * 0.4; });
    const soul = new THREE.Group(); soul.add(new THREE.Mesh(new THREE.SphereGeometry(0.34, 16, 12), new THREE.MeshBasicMaterial({ color: 0xfbf6ea }))); const gl = new THREE.Mesh(new THREE.CircleGeometry(0.8, 30), GLOW); soul.add(gl);
    s.prop(soul, 0, 7, -2, 1, 0, (tau, t, o) => { const u = sst(0.68, 0.82, tau), d = sst(0.86, 0.96, tau); o.visible = tau > 0.66 && d < 0.99; o.position.set(lerp(-6.2, 6.2, u) * (1 - d), lerp(6.0 + Math.sin(u * 3.14) * 0.5, 3.4, d), lerp(-2.6, 1.4, d)); });
    const pl = pla(s, [[0, 0, 1.4, 0, 'scratch'], [0.36, 0, 1.4, 0, 'talk'], [0.68, 0, 1.4, 0, 'lookup'], [0.93, 0, 1.4, 0, 'cheer']], 1.6);
    stu(s, [[0, -5.6, 2.4, 50, 'think'], [0.6, -5.6, 2.4, 50, 'lookup']], 1.35);
    s.dia(T(800, 190, '没见过完美的圆，怎么会知道它？', { s: 52, f: C.paper, halo: null }), 0.02, 0.36);
    s.dia(T(800, 190, '学习 ＝ ' + `<tspan fill="#ff9a80" font-size="76">回忆</tspan>` + ' ' + `<tspan font-style="italic" font-size="42" fill="#d9d2c0">anamnesis</tspan>`, { s: 58, f: C.paper, halo: null }), 0.5, 9);
    s.label('出生前：灵魂见过理念', [0, 5.0, -3], 0.7, 0.9, '');
    s.label('现在，只是<b>想起来</b>', pl, 0.93, 9, 'say', 1.2);
  },
});
// 22：《美诺篇》的奴隶男孩
scene(22, 22, {
  chap: '五　学习是回忆', cam: CAM(1, 0, 4.9),
  build(s) {
    backdrop(s, 0); s.disc(9.6, 0, 0);
    s.prop(column(3.0), -7.6, 0, -3); s.prop(column(3.0), 7.6, 0, -3);
    const so = soc(s, [[0, -4.6, 1.6, 60, 'talk'], [0.46, -4.6, 1.6, 60, 'point'], [0.9, -4.6, 1.6, 60, 'nod']], 1.5);
    const bo = who(s, 'boy', 1.1, [[0, 6, 2.4, -90, 'walk'], [0.24, 0.4, 2.0, -70, 'idle'], [0.5, 0.4, 2.0, -70, 'scratch'], [0.68, 0.4, 2.0, -20, 'crouch'], [0.92, 0.4, 2.0, -20, 'cheer']]);
    stu(s, [[0, 6.8, 2.8, -60, 'idle'], [0.6, 6.8, 2.8, -60, 'write']], 1.3);
    s.dia(T(990, 170, '《美诺篇》 ' + en('Meno', 40), { s: 50 }), 0.03, 0.66);
    s.label('没上过学的男孩', bo, 0.26, 0.44, '', 0.5);
    s.label('只<b>提问</b>，不讲解', so, 0.45, 0.66, 'say', 1.1);
    s.dia(R(440, 300, 150, 150, { f: '#e9dfc8', r: 0 }) + T(440, 300, '4', { s: 64, halo: null }) + T(440, 420, '面积 4', { s: 42 }), 0.68, 9);
    s.dia(AR(560, 300, 700, 300, { c: 'red', sw: 7 }) + T(630, 250, '翻倍？', { s: 40, f: C.red }), 0.74, 9);
    s.dia(R(950, 300, 300, 300, { f: C.paper, r: 0 }) + PA('M950 150 V450 M800 300 H1100', { sw: 4, draw: true }), 0.8, 9, { draw: 0.08 });
    s.dia(PA('M950 150 L1100 300 L950 450 L800 300 Z', { f: '#2f7d7055', st: C.teal, sw: 8, draw: true }) + T(950, 300, '8', { s: 72, f: C.teal, halo: null }) + T(1270, 270, '沿对角线', { s: 42 }) + T(1270, 326, '面积 ' + red('8'), { s: 46 }), 0.9, 9, { draw: 0.08 });
  },
});
// 23：这个说法很难让人服气
scene(23, 23, {
  chap: '五　学习是回忆', cam: DCAM(),
  build(s) {
    side(s, 1);
    stu(s, [[0, -9.3, 1.0, 40, 'talk'], [0.3, -9.3, 1.0, 40, 'point'], [0.6, -9.3, 1.0, 40, 'think']], 1.35);
    soc(s, [[0, 9.3, 1.0, -30, 'idle'], [0.2, 9.3, 1.0, -30, 'scratch'], [0.7, 9.3, 1.0, -30, 'nod']]);
    s.dia(T(800, 170, '很难让人服气', { s: 54, f: C.red }), 0.02, 9);
    s.dia(BX(450, 290, 580, 100, '一边问，一边画图给提示', { st: C.red, s: 44 }), 0.15, 9);
    s.dia(BX(1150, 290, 580, 100, '再追问，也问不出新事实', { f: C.red, s: 44 }), 0.35, 9);
    s.dia(T(800, 410, '更公道的说法', { s: 44, f: C.soft }), 0.59, 9);
    s.dia(R(430, 530, 270, 120, { st: C.teal, sw: 5 }) + PA('M340 510 H520 M340 550 H520 M400 480 V580 M460 480 V580', { st: C.teal, sw: 4 }) + T(430, 632, '框架', { s: 46, f: C.teal }), 0.7, 9);
    s.dia(T(620, 530, '＋', { s: 70 }) + R(810, 530, 270, 120, { st: C.gold, sw: 5 }) + [[740, 510], [790, 550], [850, 505], [880, 555], [820, 520], [760, 558]].map(([x, y]) => CI(x, y, 13, { f: C.gold, sw: 3 })).join('') + T(810, 632, '数据', { s: 46, f: '#a8801c' }), 0.76, 9);
    s.dia(AR(970, 530, 1060, 530, { c: 'ink', sw: 7 }) + BX(1210, 530, 250, 120, '知识', { f: C.ink, s: 56 }), 0.88, 9);
    s.dia(T(800, 712, '缺了哪一样，都生不出知识', { s: 44 }), 0.9, 9);
  },
});

// ───── 六　哲学王 ─────
// 24：灵魂三分
scene(24, 24, {
  chap: '六　哲学王', cam: DCAM(),
  build(s) {
    side(s, 0);
    pla(s, [[0, -9.3, 1.0, 40, 'talk'], [0.4, -9.3, 1.0, 40, 'point']], 1.4);
    stu(s, [[0, 9.3, 1.0, -40, 'idle'], [0.5, 9.3, 1.0, -40, 'write'], [0.9, 9.3, 1.0, -40, 'nod']], 1.3);
    s.dia(T(1040, 170, '《理想国》：正义 ＝ ' + red('各就其位'), { s: 54 }), 0.2, 9);
    s.dia(PA('M520 215 C420 215 400 300 440 340 C330 380 330 640 420 680 H620 C710 640 710 380 600 340 C640 300 620 215 520 215 Z', { f: C.paper, sw: 6 }) + T(520, 720, '灵魂', { s: 44, f: C.soft }), 0.5, 9);
    [['理性', '会思考', C.teal, 280, 0.63], ['激情', '有荣誉感', C.red, 430, 0.7], ['欲望', '要吃要喝要钱', C.gold, 580, 0.76]].forEach(([n, d, c, y, t]) => s.dia(CI(520, y, 58, { f: c }) + LN(590, y, 800, y, { st: c, sw: 5 }) + BX(930, y, 240, 96, n, { f: c, s: 52, tc: c === C.gold ? C.ink : C.paper }) + T(1070, y, d, { s: 44, a: 'start' }), t, 9));
    s.dia(PA('M470 215 l10 -50 l25 30 l15 -40 l15 40 l25 -30 l10 50 z', { f: C.gold, sw: 4 }) + T(1010, 706, '理性管事 → 灵魂才正义', { s: 46, f: C.teal }), 0.84, 9);
  },
});
// 25：城邦三等，哲学王
scene(25, 25, {
  chap: '六　哲学王', cam: CAM(1, 0, 4.3),
  build(s) {
    backdrop(s, 2); s.disc(9.8, 0, 0);
    s.prop(box3(0xdcd3bb, 12.4, 0.7, 3.2), 0, 0, 0); s.prop(box3(0xcfc6ae, 7.0, 0.7, 2.6), 0, 0.7, -0.2); s.prop(box3(0xc4baa0, 2.6, 0.7, 2.0), 0, 1.4, -0.4);
    s.prop(P.sun(), -6.2, 7.2, -6, 0.85, 0, (tau, t, o) => { const k = sst(0.66, 0.8, tau); o.visible = k > 0.01; o.scale.setScalar(0.85 * k); o.rotation.z = t * 0.15; });
    const ki = who(s, 'king', 1.4, [[0, 0, -0.4, 0, 'idle', { y: 2.1 }], [0.12, 0, -0.4, 0, 'think', { y: 2.1 }], [0.68, 0, -0.4, 20, 'lookup', { y: 2.1 }], [0.9, 0, -0.4, 0, 'idle', { y: 2.1 }]]);
    const g1 = who(s, 'guard', 1.25, [[0, -2.4, 0, 10, 'idle', { y: 1.4 }], [0.3, -2.4, 0, 10, 'guard', { y: 1.4 }]]); who(s, 'guard', 1.25, [[0, 2.4, 0, -10, 'idle', { y: 1.4 }], [0.32, 2.4, 0, -10, 'guard', { y: 1.4 }]]);
    const sm = who(s, 'smith', 1.2, [[0, -4.8, 0.6, 20, 'idle', { y: 0.7 }], [0.46, -4.8, 0.6, 20, 'strike', { y: 0.7 }]]); who(s, 'folk', 1.2, [[0, 4.8, 0.6, -20, 'idle', { y: 0.7 }], [0.48, 4.8, 0.6, -20, 'carry', { y: 0.7 }]], { robe: 0xb9ae96 });
    stu(s, [[0, 8.4, 3.0, -60, 'idle'], [0.9, 8.4, 3.0, -60, 'write']], 1.25);
    s.label('城邦也分三等', [3.4, 8.3, 0], 0.02, 0.14, 'ink big');
    s.label('统治者 · <b>理性</b>', [5.2, 5.4, -0.4], 0.17, 9, ''); s.label('护卫者 · <b>勇气</b>', [6.8, 3.9, 0], 0.33, 9, ''); s.label('生产者 · <b>手艺</b>', [-7.4, 3.3, 0.6], 0.46, 9, '');
    s.label('见过<b>太阳</b>的人来统治', [3.6, 8.3, 0], 0.6, 0.88, 'big');
    s.label('<b>哲学王</b> <i>philosopher-king</i>', [3.6, 8.3, 0], 0.9, 9, 'big');
  },
});
// 26：三次去叙拉古
scene(26, 26, {
  chap: '六　哲学王', cam: CAM(1, 0, 4.5),
  build(s) {
    backdrop(s, 0); s.disc(6.6, 4.2, 0);
    s.prop(P.sea(4, 7), -7.5, -0.3, 0.5, 1, 0, P.wave);
    s.prop(P.ship(), 0, 0, 1.0, 1.1, 0, (tau, t, o) => { o.position.x = lerp(-14, -4.2, sst(0.12, 0.27, tau)); o.position.y = -0.1 + Math.sin(t * 1.6) * 0.07; o.rotation.z = Math.sin(t * 1.3) * 0.04; });
    s.prop(box3(0x8a6a48, 1.5, 0.9, 1.3), 7.2, 0, -0.6); s.prop(box3(0x6a5240, 1.5, 2.2, 0.25), 7.2, 0, -1.3); s.prop(column(2.8), 4.4, 0, -3.2); s.prop(column(2.8), 9.2, 0, -3.0);
    const ty = who(s, 'tyrant', 1.4, [[0, 7.2, -0.5, -40, 'sit', { y: 0.55 }], [0.32, 7.2, -0.5, -40, 'sitnod', { y: 0.55 }], [0.46, 6.4, 0.6, -70, 'point'], [0.54, 6.4, 0.6, -70, 'fight'], [0.62, 6.4, 0.6, -70, 'point'], [0.84, 6.4, 0.6, -30, 'laugh']]);
    const pl = pla(s, [[0.26, -3.2, 1.0, 90, 'walk'], [0.32, 2.6, 1.2, 80, 'talk'], [0.46, 2.6, 1.2, 80, 'scratch'], [0.6, 2.2, 1.6, 80, 'kneel'], [0.84, 2.2, 1.6, 20, 'sigh']], 1.45);
    who(s, 'guard', 1.25, [[0.5, 11, 2.2, -90, 'run'], [0.6, 4.0, 2.2, -90, 'guard']]);
    s.label('叙拉古 <i>Syracuse</i>', [3.6, 8.3, 0], 0.16, 0.42, 'ink big');
    s.label('僭主 狄奥尼修斯', ty, 0.3, 0.45, '', 0.4);
    s.label('没几天就<b>翻脸</b>', ty, 0.47, 0.6, 'red', 0.5);
    s.label('差点被当成<b>奴隶</b>卖掉', pl, 0.63, 0.8, '', 0.6);
    s.dia(T(520, 185, '三次去叙拉古', { s: 52 }) + [0, 1, 2].map(i => CI(790 + i * 130, 185, 50, { f: C.paper, st: C.red, sw: 5 }) + cross(790 + i * 130, 185, 1.1)).join(''), 0.81, 9);
    s.dia(R(790, 310, 760, 100, { f: C.ink }) + T(790, 312, '哲学王实验：第一次上机就崩', { s: 48, f: C.paper, halo: null }), 0.88, 9);
  },
});
// 27：统治者凭什么统治
scene(27, 27, {
  chap: '六　哲学王', cam: DCAM(),
  build(s) {
    side(s, 1);
    pla(s, [[0, -9.3, 1.0, 40, 'sigh'], [0.3, -9.3, 1.0, 40, 'think']], 1.4);
    stu(s, [[0, 9.3, 1.0, -40, 'idle'], [0.4, 9.3, 1.0, -40, 'scratch'], [0.9, 9.3, 1.0, -40, 'think']], 1.3);
    s.dia(T(800, 185, '统治者' + red('凭什么', 80) + '统治？', { s: 64 }), 0.3, 9);
    const card3 = (x, t, name, icon) => s.dia(R(x, 440, 350, 290, { sw: 5 }) + icon + T(x, 540, name, { s: 50, halo: null }), t, 9);
    card3(370, 0.56, '凭出身', PA('M290 420 l14 -84 l40 50 l26 -70 l26 70 l40 -50 l14 84 z', { f: C.gold, sw: 5 }));
    card3(800, 0.66, '凭选票', R(800, 400, 150, 100, { f: '#e9dfc8', sw: 5, r: 8 }) + PA('M760 350 h80', { sw: 9 }) + R(820, 322, 60, 70, { f: C.paper, sw: 4, r: 4 }) + tick(820, 322, 0.7));
    card3(1230, 0.76, '凭他更懂“好”', CI(1230, 380, 46, { f: C.gold, sw: 5 }) + [0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a = i / 8 * 6.283; return LN(1230 + Math.cos(a) * 62, 380 + Math.sin(a) * 62, 1230 + Math.cos(a) * 84, 380 + Math.sin(a) * 84, { st: C.gold, sw: 7 }); }).join(''));
    s.dia(T(800, 690, '从柏拉图，一直吵到今天', { s: 46, f: C.soft }), 0.92, 9);
  },
});
// 28：学园开了将近九百年
scene(28, 28, {
  chap: '六　哲学王', cam: CAM(1, 0, 4.5),
  build(s) {
    backdrop(s, 1); s.disc(9.8, 0, 0);
    s.prop(P.olive(1.5), -7.2, 0, -2.4); s.prop(P.olive(1.3), 7.4, 0, -2.2); s.prop(P.olive(1.1), -3.4, 0, -4.2); s.prop(column(2.8), -1.6, 0, -3.8); s.prop(column(2.8), 1.6, 0, -3.8); s.prop(box3(0xdcd3bb, 4.6, 0.3, 0.9), 0, 2.95, -3.8);
    pla(s, [[0, -9.5, 2.0, 90, 'walk'], [0.14, 0, -1.4, 0, 'talk'], [0.5, 0, -1.4, 0, 'point'], [0.8, 0, -1.4, 0, 'talk']], 1.5);
    [[-5.4, -0.2, 60, 0xb9ae96], [-2.9, 1.0, 35, 0xdfe6e0], [2.9, 1.0, -35, 0x9aa6ad], [5.4, -0.2, -60, 0xefe8d8]].forEach(([x, z, r, c], i) => who(s, i === 3 ? 'aristotle' : 'folk', 1.2, [[0.1 + i * 0.03, x * 1.8, z + 3, 180, 'walk'], [0.24 + i * 0.03, x, z, 180 + r, 'sit'], [0.5 + i * 0.04, x, z, 180 + r, i % 2 ? 'sitnod' : 'sitthink'], [0.8, x, z, 180 + r, i % 2 ? 'sitwave' : 'sitnod']], i === 3 ? {} : { robe: c }));
    s.dia(T(800, 172, red('学园', 76) + ' ' + en('Academy', 50), { s: 60 }), 0.32, 9);
    s.dia(LN(330, 275, 1270, 275, { st: C.grey, sw: 14 }) + T(330, 332, '公元前 387 年', { s: 40 }) + T(1270, 332, '公元 529 年', { s: 40 }) + CI(330, 275, 16, { f: C.ink }) + CI(1270, 275, 16, { f: C.ink }), 0.68, 9);
    s.dia('<path d="M330 275 H1270" fill="none" stroke="' + C.teal + '" stroke-width="14" stroke-linecap="round" class="draw"/>' + T(800, 332, '将近 ' + red('900', 60) + ' 年', { s: 46 }), 0.72, 9, { draw: 0.12 });
    s.dia(BX(800, 412, 560, 80, '比大多数帝国都长寿', { f: C.ink, s: 44 }), 0.86, 9);
  },
});

// ───── 七　麻烦和遗产 ─────
// 29：亚里士多德拆台，第三人论证
scene(29, 29, {
  chap: '七　麻烦和遗产', cam: CAM(1, 0, 4.8),
  build(s) {
    backdrop(s, 2); s.disc(9.6, 0, 0);
    s.prop(P.olive(1.4), -7.6, 0, -2.2); s.prop(column(2.8), 7.2, 0, -2.6);
    const ar = who(s, 'aristotle', 1.4, [[0, -9.5, 2.2, 90, 'walk'], [0.12, -4.2, 1.8, 60, 'write'], [0.3, -4.2, 1.8, 60, 'think'], [0.4, -4.2, 1.8, 60, 'point'], [0.8, -4.2, 1.8, 60, 'talk']]);
    pla(s, [[0, 4.4, 1.6, -60, 'talk'], [0.36, 4.4, 1.6, -60, 'idle'], [0.6, 4.4, 1.6, -60, 'scratch'], [0.84, 4.4, 1.6, -60, 'sigh']], 1.5);
    s.label('亚里士多德', ar, 0.27, 0.42, '', 0.5);
    s.dia(T(800, 190, '17 岁进学园，一学 ' + red('20', 64) + ' 年', { s: 52 }), 0.03, 0.38);
    s.dia(BX(800, 440, 360, 78, '美的东西', { s: 44 }) + AR(800, 398, 800, 366, { sw: 6 }) + BX(800, 324, 300, 78, '美本身', { f: C.gold, tc: C.ink, s: 46 }), 0.53, 9);
    s.dia(AR(800, 282, 800, 250, { c: 'red', sw: 6 }) + R(800, 208, 440, 78, { f: C.paper, st: C.red, dash: '14 10' }) + T(800, 210, '美本身的本身？', { s: 46, f: C.red, halo: null }), 0.68, 9);
    s.dia(AR(800, 166, 800, 136, { c: 'red', sw: 6 }) + T(1160, 200, '没完没了', { s: 50, f: C.red }), 0.9, 9);
    s.dia(T(400, 300, '“第三人”论证', { s: 44 }) + T(400, 352, en('Third Man', 38), { s: 38 }), 0.56, 9);
  },
});
// 30：定义是带版本的契约，米的定义改过三版
scene(30, 30, {
  chap: '七　麻烦和遗产', cam: DCAM(),
  build(s) {
    side(s, 0);
    stu(s, [[0, -9.3, 1.0, 40, 'talk'], [0.3, -9.3, 1.0, 40, 'think'], [0.6, -9.3, 1.0, 40, 'point']], 1.35);
    pla(s, [[0, 9.3, 1.0, -40, 'idle'], [0.2, 9.3, 1.0, -40, 'scratch'], [0.9, 9.3, 1.0, -40, 'nod']], 1.4);
    s.dia(T(800, 170, '定义要靠语言，语言自己' + red('会变'), { s: 52 }), 0.12, 9);
    s.dia(BX(800, 285, 660, 96, '定义 ＝ 带版本的契约', { f: C.teal, s: 52 }), 0.5, 9);
    s.dia(T(800, 392, '比如“米”的定义', { s: 42, f: C.soft }), 0.81, 9);
    [['第 1 版', '地球子午线', 0.8], ['第 2 版', '铂铱合金米原器', 0.86], ['第 3 版', '按光速来定义', 0.92]].forEach(([v, d, t], i) => { const x = 360 + i * 440; s.dia((i ? AR(x - 250, 520, x - 196, 520, { c: 'red', sw: 6 }) : '') + R(x, 520, 380, 170, { st: i === 2 ? C.red : C.ink, sw: 5 }) + T(x, 480, v, { s: 46, f: C.red, halo: null }) + T(x, 550, d, { s: d.length > 8 ? 38 : 42, halo: null }), t, 9); });
    s.dia(T(800, 700, '词没变，定义越改越稳', { s: 44, f: C.teal }), 0.985, 9);
  },
});
// 31：框架立住了；怀特海的注脚
scene(31, 31, {
  chap: '七　麻烦和遗产', cam: CAM(1, 0, 4.7),
  build(s) {
    backdrop(s, 1); s.disc(9.8, 0, 0);
    s.prop(box3(0xcfc6ae, 2.4, 0.8, 2.0), 0, 0, -1.4);
    pla(s, [[0, 0, -1.4, 0, 'talk', { y: 0.8 }], [0.57, 0, -1.4, 0, 'idle', { y: 0.8 }], [0.9, 0, -1.4, 0, 'laugh', { y: 0.8 }]], 1.7);
    const W = [['aristotle', -6.4, 0.8, {}], ['folk', -3.6, 2.2, { ...{ robe: 0x8a6a48, hat: 'cowl', hatc: 0x7a5a3c } }], ['folk', 3.6, 2.2, { robe: 0x7a5a48, hat: 'wig', hatc: 0xc9c2b4, hair: 0xc9c2b4 }], ['folk', 5.9, 0.6, { robe: 0xf3eee2, hat: 'specs', hair: 0x4a4038 }]];
    const ws = W.map(([k, x, z, o], i) => who(s, k, 1.25, [[0, x, z, -x * 8, 'idle'], [0.3, x, z, -x * 8, 'think'], [0.82 + i * 0.03, x, z, -x * 8, 'write']], o));
    const wh = who(s, 'whitehead', 1.35, [[0.5, 11, 3.2, -90, 'walk'], [0.6, 8.0, 3.4, -70, 'talk'], [0.8, 8.0, 3.4, -70, 'point']]);
    s.dia(BX(440, 190, 420, 88, '感官会骗人', { s: 46 }), 0.15, 0.57); s.dia(BX(1130, 190, 520, 88, '真理不在影子里', { s: 46 }), 0.28, 0.57);
    s.dia(AR(800, 240, 800, 276, { c: 'teal', sw: 6 }) + BX(800, 326, 640, 92, '在产生影子的结构里', { f: C.teal, s: 50 }), 0.42, 0.57);
    s.label('怀特海', wh, 0.6, 0.78, '', 0.5);
    s.dia(R(800, 245, 1060, 190, { f: C.ink }) + T(800, 205, '整个西方哲学史，不过是', { s: 48, f: C.paper, halo: null }), 0.62, 9);
    s.dia(T(800, 285, '给柏拉图做的一系列' + `<tspan fill="#f6d98a" font-size="64">注脚</tspan>`, { s: 50, f: C.paper, halo: null }), 0.8, 9);
    ws.forEach((a, i) => s.label('注脚 ' + (i + 1), a, 0.84 + i * 0.03, 9, 'teal', 0.3));
  },
});
// 32：想读原文
scene(32, 32, {
  chap: '七　麻烦和遗产', cam: DCAM(),
  build(s) {
    side(s, 1);
    pla(s, [[0, -9.3, 1.0, 30, 'write'], [0.5, -9.3, 1.0, 30, 'point']], 1.4);
    stu(s, [[0, 9.3, 1.0, -40, 'idle'], [0.5, 9.3, 1.0, -40, 'write']], 1.3);
    s.dia(T(800, 170, '想读原文', { s: 54 }), 0.03, 9);
    [['《理想国》', '第七卷 · 洞穴比喻', C.red, 0.3], ['《美诺篇》', '学习就是回忆', C.teal, 0.78]].forEach(([n, w, c, t], i) => {
      const x = 540 + i * 520;
      s.dia(R(x, 450, 360, 420, { f: c, r: 10 }) + R(x - 150, 450, 30, 420, { f: '#00000022', st: 'none', sw: 0, r: 0 }) + R(x + 12, 380, 270, 160, { f: C.paper, sw: 3, r: 6 }) + T(x + 12, 358, n, { s: 50, halo: null }) + T(x + 12, 420, '柏拉图', { s: 36, f: C.soft, halo: null }) + T(x + 12, 570, w, { s: 40, f: C.paper, halo: null }), t, 9);
    });
  },
});
// 33：下一讲，亚里士多德
scene(33, 33, {
  chap: '七　麻烦和遗产', cam: CAM(0.95, 0, 3.8),
  build(s) {
    backdrop(s, 2); s.disc(9.0, 0, 0);
    s.prop(P.cloud(0xe9e5da), -4.6, 6.6, -3, 1.2, 0, (tau, t, o) => { o.position.y = 6.6 + Math.sin(t * 1.1) * 0.08; });
    s.prop(P.flower(), 3.0, 0, 2.0, 1.5);
    s.prop(P.torus(0.8), 0, 0, 0, 1, 0, (tau, t, o) => { const u = sst(0.55, 0.86, tau); o.position.set(lerp(-4.6, 3.0, u), lerp(7.7, 1.62, u) + Math.sin(u * 3.14) * 0.6, lerp(-1.6, 2.35, u)); o.scale.setScalar(lerp(1, 0.9, u)); o.rotation.y = Math.sin(t * 0.8) * 0.4; });
    pla(s, [[0, -4.4, 1.6, 30, 'point'], [0.5, -4.4, 1.6, 60, 'lookup'], [0.82, -4.4, 1.6, 80, 'scratch']], 1.5);
    const ar = who(s, 'aristotle', 1.6, [[0, 0.4, 1.4, 0, 'idle'], [0.16, 0.4, 1.4, 0, 'think'], [0.52, 0.4, 1.4, 30, 'pull'], [0.86, 0.4, 1.4, 60, 'point']], { beard: 'short' });
    stu(s, [[0, 6.6, 2.6, -50, 'idle'], [0.84, 6.6, 2.6, -50, 'cheer']], 1.3);
    s.label('下一讲 · <b>亚里士多德</b>', [3.0, 8.3, 0], 0.03, 9, 'ink big');
    s.label('理念不必住在另一个世界', [5.8, 6.4, -2], 0.4, 0.8, '');
    s.label('它就在<b>事物之中</b>', ar, 0.85, 9, 'say', 1.1);
  },
});

boot();
