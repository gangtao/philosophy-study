// 《思想的力量》第 3 讲：苏格拉底。解说稿、场景、图表都在这一个文件里。
import * as THREE from 'three';
import { setScript, scene, card, boot, E } from './engine.js';
import { hill, pine, temple, column, build, lerp, clamp, sst, INK, WOOD, GOLD, WHITE, OUT_MID, B, mk } from './kit.js';
import { makeHorse, poseHorse } from './chibi.js';
import { T, R, BX, LN, AR, PA, CI, C, G } from './diag.js';

// 解说稿：一句一个镜头。gap 是这一句后面多留的空档（秒）：一个故事讲完停 1.3，一章讲完停 1.9。
const SCRIPT = [
  /* 0 */ { text: '两千四百年前的雅典市集上，有个怪人：塌鼻子，凸眼睛，大肚子，逮着人就问问题。', gap: 1.3 },
  /* 1 */ { text: '他叫苏格拉底。在他之前，哲学家都在抬头看天：世界是水，是气，是数，还是原子？', gap: 1.3 },
  /* 2 */ { text: '他问的却是另一类问题：什么是正义？什么是勇敢？人怎样活，才算活得好？', gap: 1.3 },
  /* 3 */ { text: '西塞罗说，他把哲学从天上请了下来，带进了城邦和人们的家里。', gap: 2.6 },
  /* 4 */ { text: '公元前五世纪的雅典是民主政治。公民要在大会上发言，在法庭上为自己辩护。会说话，成了生存技能。', gap: 1.3 },
  /* 5 */ { text: '于是有了一批收费的教师，叫智者派。最有名的普罗泰戈拉说：人是万物的尺度。风冷不冷，吹风的人说了算。', gap: 1.3 },
  /* 6 */ { text: '苏格拉底不同意：如果“勇敢”只是各说各话，那就和“我爱吃辣，你不爱吃辣”没区别了。他要找经得起追问的定义。', gap: 1.9 },
  /* 7 */ { text: '他的朋友去德尔斐神庙求神谕：有没有人比苏格拉底更有智慧？神谕说：没有。', gap: 1.3 },
  /* 8 */ { text: '苏格拉底不信，于是去找反例。政客名声大，却不懂自己谈的东西。诗人写得出好诗，却讲不清写了什么。手艺人懂手艺，就以为自己什么都懂。', gap: 1.3 },
  /* 9 */ { text: '他这才明白：别人不知道，却以为自己知道。我至少知道自己不知道。这就是“无知之知”。', gap: 1.3 },
  /* 10 */ { text: '用工程师的话说，最危险的不是系统报错，而是错误的假设一直静默运行。', gap: 1.9 },
  /* 11 */ { text: '苏格拉底不讲课，只提问。问“勇敢”，他有资格：他当过重装步兵，撤退时别人慌作一团，他不慌不忙，还救下了战友。', gap: 1.3 },
  /* 12 */ { text: '有位将军告诉他：勇敢，就是在战场上坚守阵地不逃跑。', gap: 1.1 },
  /* 13 */ { text: '他就问：坚守只会让全军送死，撤退算不算勇敢？水手在风暴里守住岗位，算不算？忍着病痛做对的事，又算不算？', gap: 1.3 },
  /* 14 */ { text: '这叫诘问法：下定义，推结论，找反例，看矛盾，崩了就回去改定义。像一套压力测试。', gap: 1.3 },
  /* 15 */ { text: '最后常常得不到答案，只剩困惑。但原来以为懂，现在知道不懂，这本身就是进步。', gap: 1.3 },
  /* 16 */ { text: '他自己想问题，也是这股劲。有一次在军营里，他从清晨一直站到第二天清晨。士兵们干脆搬来铺盖，围观他能站多久。', gap: 1.5 },
  /* 17 */ { text: '他说母亲是助产士，自己干的也是这一行：不生产思想，只帮别人把思想生出来，再看它是活的，还是空壳。', gap: 1.3 },
  /* 18 */ { text: '天天在外面追问别人，家里自然不太平。传说妻子克珊西帕吵完架，把一盆水浇在他头上。他擦擦脸说：打雷之后，果然要下雨。', gap: 1.9 },
  /* 19 */ { text: '他还有个著名的主张：美德即知识。没有人明知是恶，还故意作恶。人做错事，是把坏东西错当成了好东西。', gap: 1.3 },
  /* 20 */ { text: '可我们明明知道熬夜不好，还是熬。亚里士多德说，这叫意志薄弱。苏格拉底大概会反问：你那叫真知道吗？', gap: 1.3 },
  /* 21 */ { text: '他把问题换了个问法：别只骂一个人坏，要问他脑子里的模型哪里错了。', gap: 1.9 },
  /* 22 */ { text: '他在市集上追问了几十年，问得政客、将军当众下不来台。公元前 399 年，七十岁的苏格拉底被起诉：不敬神，腐蚀青年。', gap: 1.3 },
  /* 23 */ { text: '“不敬神”的由头之一，是他常说脑子里有个神灵的声音，只说“不”，从不说“要”。像一个只亮红灯的告警系统。', gap: 1.3 },
  /* 24 */ { text: '法庭上他不求饶，说自己是一只牛虻，专门叮雅典这匹迟钝的大马，让它保持清醒。', gap: 1.3 },
  /* 25 */ { text: '陪审团判他有罪，只差几十票。对方提死刑。轮到他提刑罚，他说：我是城邦的恩人，该在市政厅免费吃饭。结果，死刑。', gap: 1.3 },
  /* 26 */ { text: '朋友替他打点好了越狱的路，他不走。他说，在雅典活了七十年，就是认了这份契约。不能只在对自己有利时才认规则。', gap: 1.3 },
  /* 27 */ { text: '他喝下毒芹汁，最后一句话是：我们还欠医药之神一只公鸡，别忘了还。', gap: 1.9 },
  /* 28 */ { text: '德尔斐神庙上刻着一句话：认识你自己。它和另一个著名的谜语正好是一对。', gap: 1.3 },
  /* 29 */ { text: '斯芬克斯问：什么东西早晨四条腿，中午两条腿，晚上三条腿？俄狄浦斯答：人。', gap: 1.3 },
  /* 30 */ { text: '他答对了“人是什么”，却不知道自己是谁。苏格拉底接过来的，正是这第二问。', gap: 1.9 },
  /* 31 */ { text: '麻烦的是，苏格拉底一个字也没写。我们靠的是柏拉图、色诺芬、阿里斯托芬几份对不上的记录。这叫“苏格拉底问题”。', gap: 1.3 },
  /* 32 */ { text: '学生阿尔基比亚德说，他像市集上卖的丑雕像：外壳丑，掰开来，里面却是神像。', gap: 1.3 },
  /* 33 */ { text: '他没留下理论，留下的是一种姿态：先别急着回答，先检查自己是不是真懂了问题。未经审视的人生，不值得过。', gap: 1.9 },
  /* 34 */ { text: '想读原文，可以看柏拉图的三篇对话：《申辩篇》《克里同篇》《斐多篇》。', gap: 1.3 },
  /* 35 */ { text: '下一讲，柏拉图：感官世界一直在变，我们凭什么说自己认识了什么？', gap: 3.4 },
];
const voice = await fetch('timing.json').then(r => r.ok ? r.json() : null).catch(() => null);
setScript(SCRIPT, voice && voice.durs);
card(3, 2.5, '<h1>苏格拉底</h1><h2>哲学转向人</h2><div class="seal">《思想的力量》· 第 3 讲</div>');
card(35, 3.3, '<h1 style="font-size:10vh">下一讲 · 柏拉图</h1><h2>《思想的力量》· 第 3 讲完</h2>');

// ───── 人物 ─────
const WHO = {
  socrates: ['greek2', { hair: 0, beard: 'full', fat: 1.32, nose: 0xd98f78, sash: 0x8f8a6a, robe: 0xe6dfcf, brow: 'flat' }],
  thales: ['greek2', { sash: 0x4f7fb0, beard: 'full', hair: 0x4a4038 }],
  cicero: ['greek3', { robe: 0xf3eee2, sash: 0x8c2b22, hair: 0x9a978c }],
  protagoras: ['greek', { robe: 0x7a4e6d, trim: 0x4a2e44, sash: 0xd8a634, beard: 'goateeg', hair: 0x9a978c }],
  chaerephon: ['greek3', { sash: 0x5f9a78, hair: 0x6a5240, beard: 'stub' }],
  pythia: ['plain', { robe: 0xf3eee2, trim: 0xd8a634, hat: 'cowl', hatc: 0xf3eee2 }],
  general: ['officer', { robe: 0xb8452f, tass: 0xc8402e, beard: 'short', wp: 'spear', shield: 1 }],
  aristotle: ['greek2', { sash: 0x4f7fb0, beard: 'short', hair: 0x4a4038, robe: 0xefe8d8 }],
  alcibiades: ['greek3', { robe: 0xe9dcc0, sash: 0x7a4e9a, hair: 0xd8a634, hat: 'laurel' }],
  xanthippe: ['plain', { robe: 0xb87a8a, trim: 0x7a4a5a, hat: 'turban', hatc: 0xf1e6c8, brow: 'angry' }],
  hoplite: ['officer', { robe: 0xe6dfcf, hat: 'helmet', tass: 0xc8402e, hair: 0, beard: 'full', fat: 1.32, nose: 0xd98f78, wp: 'spear', shield: 1, armor: 1, brow: 'flat' }],
  soldier: ['officer', { robe: 0x9aa6ad, tass: 0x4a78a8, wp: 'spear' }],
  meletus: ['greek3', { robe: 0x9a8a7a, sash: 0x2e2824, hair: 0x2e2824, brow: 'angry' }],
  crito: ['greek2', { sash: 0x2f7d70, beard: 'short', hair: 0x9a978c, robe: 0xdfe6e0 }],
  phaedo: ['greek3', { sash: 0x4f7fb0, hair: 0x6a5240 }],
  plato: ['greek2', { sash: 0x2f4f78, beard: 'short', hair: 0x4a4038, robe: 0xf1ece0 }],
  oedipus: ['greek3', { robe: 0xc9523c, trim: 0x8c2b22, sash: 0xd8a634, hat: 'crown', hair: 0x2e2824 }],
  politician: ['greek3', { robe: 0x7a4e9a, trim: 0x4a2e6a, sash: 0xd8a634, hat: 'laurel', hair: 0x4a4038 }],
  poet: ['greek', { robe: 0xdfe6e0, sash: 0xc9523c, beard: 'goatee', hair: 0x6a5240, wp: 'scroll' }],
  smith: ['plain', { robe: 0x9a7a52, trim: 0x5a4028, beard: 'stub', hair: 0x2e2824 }],
  pythagoras: ['greek', {}],
  democritus: ['greek2', { sash: 0xd8a634, beard: 'short', hair: 0x4a4038, robe: 0xf1e6c8 }],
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

// ───── 一　市集上的怪人 ─────
// 0：两千四百年前的雅典市集上，有个怪
scene(0, 0, {
  chap: '一　市集上的怪人', cam: CAM(1, 0, 3.4),
  build(s) {
    agora(s);
    const so = soc(s, [[0, -9.5, 2.0, 90, 'walk'], [0.36, -1.6, 1.8, 20, 'idle'], [0.84, -1.6, 1.8, 20, 'idle'], [0.88, -1.6, 1.8, 70, 'point'], [0.95, -1.6, 1.8, 70, 'talk']], 1.9);
    who(s, 'folk', 1.25, [[0, -5.6, -0.6, 20, 'talk'], [0.4, -5.6, -0.6, 60, 'lookup']], { robe: 0xb9ae96 });
    who(s, 'folk', 1.25, [[0, 6.0, -0.4, -30, 'point'], [0.45, 6.0, -0.4, -70, 'scratch']], { robe: 0x9aa6ad });
    const pa = who(s, 'folk', 1.3, [[0, 11, 2.6, -90, 'walk'], [0.6, 11, 2.6, -90, 'walk'], [0.86, 2.2, 2.4, -90, 'idle'], [0.94, 2.2, 2.4, 90, 'run'], [1.0, 12, 2.8, 90, 'run'], [1.01, 12, 2.8, 90, 'run', { vis: false }]], { robe: 0xd8b04a });
    s.label('约 2400 年前 · 雅典市集', [0, 8.3, 0], 0.03, 0.46, 'ink big');
    tag(s, '有个怪人', so, 0.36, 0.5);
    s.label('塌鼻子', [-4.6, 5.0, 1.8], 0.49, 0.86, 'red'); s.label('凸眼睛', [-1.6, 6.0, 1.8], 0.62, 0.86, 'red'); s.label('大肚子', [1.4, 5.0, 1.8], 0.75, 0.86, 'red');
    s.label('请问，什么是<b>勇敢</b>？', so, 0.89, 9, 'say big', 1.3);
  },
});
// 1：他叫苏格拉底。在他之前，哲学家都
scene(1, 1, {
  chap: '一　市集上的怪人', bg: 'night', cam: CAM(1, 0, 3.8),
  build(s) {
    s.prop(hill(10, 5, 0x5a6f80), -18, -0.5, -16); s.prop(hill(11, 6, 0x4f6474), 18, -0.5, -19);
    s.disc(9.2, 0, 0);
    const so = soc(s, [[0, -6.4, 2.4, 40, 'idle'], [0.2, -6.4, 2.4, 60, 'scratch']], 1.5);
    who(s, 'thales', 1.4, [[0, -2.2, 0.6, 0, 'lookup'], [0.6, -2.2, 0.6, 0, 'point']]);
    who(s, 'pythagoras', 1.4, [[0, 1.2, 0.2, 0, 'lookup'], [0.8, 1.2, 0.2, 0, 'think']]);
    who(s, 'democritus', 1.4, [[0, 4.6, 0.8, 0, 'scope'], [0.9, 4.6, 0.8, 0, 'lookup']]);
    for (const [x, y] of [[250, 200], [420, 330], [1330, 180], [1180, 380], [760, 150], [1450, 330], [600, 400], [980, 420]]) s.dia(PA(`M${x - 9} ${y} h18 M${x} ${y - 9} v18`, { st: '#f6e7b0', sw: 4 }), 0, 9, { still: true, upd: (tau, t, g) => { g.style.opacity = 0.5 + 0.5 * Math.sin(t * 2 + x); } });
    tag(s, '他叫苏格拉底', so, 0.02, 0.2);
    s.dia(T(800, 180, '在他之前：世界由什么构成？', { s: 54, f: C.paper, halo: null }), 0.22, 9);
    [['水', C.water, 0.64], ['气', '#8fb5a2', 0.73], ['数', C.gold, 0.82], ['原子', C.grey, 0.92]].forEach(([n, c, t], i) => s.dia(CT(440 + i * 240, 310, 78, n, { f: c, s: n.length > 1 ? 52 : 76 }), t, 9));
  },
});
// 2：他问的却是另一类问题：什么是正义
scene(2, 2, {
  chap: '一　市集上的怪人', cam: DCAM(),
  build(s) {
    side(s, 1);
    soc(s, [[0, -9.3, 1.0, 30, 'idle'], [0.3, -9.3, 1.0, 30, 'talk'], [0.75, -9.3, 1.0, 30, 'point']]);
    stu(s, [[0, 9.3, 1.0, -40, 'idle'], [0.75, 9.3, 1.0, -40, 'think']], 1.3);
    s.dia(BX(430, 210, 440, 96, '看天：世界是什么', { st: C.grey, tc: C.grey, s: 46 }), 0.02, 9);
    s.dia(AR(670, 210, 900, 210, { c: 'red', sw: 7 }) + BX(1150, 210, 460, 96, '看人：人怎么活', { f: C.red, s: 48 }), 0.14, 9);
    s.dia(BX(500, 390, 460, 104, '什么是正义？', { st: C.teal, s: 52 }), 0.32, 9);
    s.dia(BX(1100, 390, 460, 104, '什么是勇敢？', { st: C.teal, s: 52 }), 0.53, 9);
    s.dia(R(800, 590, 860, 124, { st: C.red, sw: 6 }) + T(800, 592, '人怎样活，才算' + red('活得好') + '？', { s: 60, halo: null }), 0.74, 9);
    tag(s, '苏格拉底', s.actors[0], 0.06, 0.3);
  },
});
// 3：西塞罗说，他把哲学从天上请了下来
scene(3, 3, {
  chap: '一　市集上的怪人', cam: CAM(1, 0, 3.6),
  build(s) {
    backdrop(s, 1); s.disc(9.5, 0, 0);
    for (const [x, z, c, r] of [[-2.2, -2.6, 0xc9523c, 0.2], [0.6, -3.4, 0x8a6a48, -0.2], [3.0, -2.2, 0xc9523c, 0.3], [-4.6, -1.0, 0x8a6a48, 0.5]]) s.prop(P.house(c), x, 0, z, 1.35, r);
    s.prop(P.cloud(0xe9e5da), -1.0, 8.0, -3, 1.3, 0, (tau, t, o) => { o.position.y = 8.0 + Math.sin(t * 1.1) * 0.1; });
    const ci = who(s, 'cicero', 1.45, [[0, 7.0, 1.6, -40, 'idle'], [0.1, 7.0, 1.6, -40, 'point'], [0.62, 7.0, 1.6, -40, 'talk']]);
    soc(s, [[0, -0.8, 1.4, 10, 'lookup'], [0.45, -0.8, 1.4, 10, 'pull'], [0.72, -0.8, 1.4, 10, 'talk']], 1.5);
    who(s, 'folk', 1.3, [[0, -3.4, 2.4, 50, 'idle'], [0.75, -3.4, 2.4, 50, 'nod']], { robe: 0xb9ae96 });
    who(s, 'folk', 1.3, [[0, 1.8, 2.6, -40, 'idle'], [0.8, 1.8, 2.6, -40, 'think']], { robe: 0x9aa6ad });
    stu(s, [[0, -6.6, 2.2, 50, 'lookup'], [0.8, -6.6, 2.2, 50, 'cheer']], 1.3);
    s.label('哲学', (tau) => [-1.0, lerp(8.4, 4.6, sst(0.36, 0.7, tau)), -1], 0.1, 9, 'huge');
    tag(s, '西塞罗', ci, 0.04, 0.5);
    s.label('从天上，请到城邦和家里', [3.2, 7.6, 0], 0.68, 9, 'ink big');
  },
});

// ───── 二　会说话的时代 ─────
// 4：公元前五世纪的雅典是民主政治。公
scene(4, 4, {
  chap: '二　会说话的时代', cam: CAM(1, 0, 4.5),
  build(s) {
    backdrop(s, 0); s.disc(9.6, 0, 0);
    s.prop(column(3.0), -7.4, 0, -3.4); s.prop(column(3.0), 7.4, 0, -3.4);
    s.prop(box3(0xcfc6ae, 2.6, 0.8, 1.8), 0, 0, -1.6); s.prop(box3(0xdcd3bb, 3.4, 0.35, 2.4), 0, 0, -1.6);
    who(s, 'folk', 1.4, [[0, 0, -1.6, 0, 'idle', { y: 0.8 }], [0.3, 0, -1.6, 0, 'talk', { y: 0.8 }], [0.56, 0, -1.6, 0, 'point', { y: 0.8 }], [0.8, 0, -1.6, 0, 'talk', { y: 0.8 }]], { robe: 0xe9dcc0, sash: 0xc9523c });
    const cols = [0xb9ae96, 0x9aa6ad, 0xd8b04a, 0xa8b0a8, 0xb87a8a, 0x8fa39c, 0xc9a27a, 0x9a8a7a, 0xb9ae96, 0x9aa6ad];
    [[-6.4, -0.4], [-4.6, 0.9], [-2.8, 0.2], [-1.2, 1.3], [1.2, 1.3], [2.8, 0.2], [4.6, 0.9], [6.4, -0.4], [-7.8, 0.8], [7.8, 0.8]].forEach(([x, z], i) => who(s, 'folk', 1.15, [[0, x, z, 180 - x * 6, 'idle'], [0.36 + i * 0.02, x, z, 180 - x * 6, i % 3 ? 'nod' : 'cheer'], [0.6 + i * 0.02, x, z, 180 - x * 6, i % 2 ? 'idle' : 'point'], [0.82, x, z, 180 - x * 6, i % 2 ? 'cheer' : 'nod']], { robe: cols[i] }));
    s.dia(T(800, 165, '公元前 5 世纪 · 雅典 · ' + red('民主政治'), { s: 52 }), 0.03, 9);
    s.dia(BX(470, 262, 400, 92, '公民大会：要发言', { f: C.teal, s: 44 }), 0.36, 9);
    s.dia(BX(1130, 262, 460, 92, '法庭：自己为自己辩护', { f: C.blue, s: 42 }), 0.56, 9);
    s.dia(AR(470, 312, 640, 356, { c: 'red' }) + AR(1130, 312, 960, 356, { c: 'red' }) + R(800, 396, 700, 100, { f: C.red }) + T(800, 398, '会说话 ＝ 生存技能', { s: 56, f: C.paper, halo: null }), 0.8, 9);
  },
});
// 5：于是有了一批收费的教师，叫智者派
scene(5, 5, {
  chap: '二　会说话的时代', cam: DCAM(),
  build(s) {
    side(s, 1);
    who(s, 'protagoras', 1.4, [[0, -9.3, 1.0, 30, 'idle'], [0.4, -9.3, 1.0, 30, 'talk'], [0.8, -9.3, 1.0, 30, 'point']]);
    who(s, 'folk', 1.25, [[0, 8.6, 0.6, -30, 'idle'], [0.82, 8.6, 0.6, -30, 'sigh']], { robe: 0x9aa6ad });
    who(s, 'folk', 1.25, [[0, 10.0, 1.4, -40, 'idle'], [0.82, 10.0, 1.4, -40, 'cheer']], { robe: 0xd8b04a });
    for (let i = 0; i < 3; i++) s.prop(P.ball(0xf6d04a, 0.16), 0, 0, 1, 1, 0, (tau, t, o) => { const u = clamp((tau - 0.12 - i * 0.07) / 0.14, 0, 1); o.visible = u > 0 && u < 1; o.position.set(lerp(8.6, -8.6, u), 1.6 + Math.sin(u * Math.PI) * 3.2, 1.0); });
    s.dia(T(800, 175, red('智者派') + ' ' + en('Sophists', 44) + '：收费教人说话', { s: 56 }), 0.22, 9);
    s.dia(R(800, 330, 820, 130, { f: C.ink }) + T(800, 332, '“人是万物的尺度”', { s: 68, f: C.paper, halo: null }) + T(800, 432, '普罗泰戈拉 ' + en('Protagoras', 38), { s: 42, f: C.soft }), 0.62, 9);
    s.dia(PA('M700 560 q40 -30 80 0 t80 0 M720 610 q40 -30 80 0 t80 0', { st: C.grey, sw: 6 }) + BX(470, 585, 380, 100, '甲：这风真冷', { st: C.blue, s: 46 }) + BX(1130, 585, 380, 100, '乙：这风不冷', { st: C.fire, s: 46 }), 0.8, 9);
    s.dia(T(800, 715, '两个都对 → ' + red('相对主义') + ' ' + en('relativism'), { s: 48 }), 0.93, 9);
  },
});
// 6：苏格拉底不同意：如果“勇敢”只是
scene(6, 6, {
  chap: '二　会说话的时代', cam: DCAM(),
  build(s) {
    side(s, 0);
    soc(s, [[0, -9.3, 1.0, 30, 'sigh'], [0.12, -9.3, 1.0, 30, 'talk'], [0.8, -9.3, 1.0, 30, 'point']]);
    stu(s, [[0, 9.3, 1.0, -40, 'idle'], [0.5, 9.3, 1.0, -40, 'scratch'], [0.85, 9.3, 1.0, -40, 'nod']], 1.3);
    const xa = 500, xb = 1100;
    s.dia(BX(xa, 190, 460, 92, '口味', { f: C.gold, s: 52 }) + BX(xb, 190, 460, 92, '勇敢', { f: C.teal, s: 52 }), 0.1, 9);
    s.dia(BX(xa, 310, 460, 88, '我爱吃辣', { s: 46 }) + BX(xa, 414, 460, 88, '你不爱吃辣', { s: 46 }), 0.42, 9);
    s.dia(T(xa - 30, 520, '各说各话，没问题', { s: 44, f: C.teal }) + tick(xa + 190, 518), 0.6, 9);
    s.dia(BX(xb, 310, 460, 88, '甲：这样才算', { s: 46 }) + BX(xb, 414, 460, 88, '乙：那样才算', { s: 46 }), 0.22, 9);
    s.dia(T(xb - 30, 520, '也各说各话？', { s: 44, f: C.red }) + cross(xb + 150, 520), 0.68, 9);
    s.dia(R(800, 655, 820, 112, { f: C.red }) + T(800, 657, '要找：经得起追问的定义', { s: 56, f: C.paper, halo: null }), 0.8, 9);
  },
});

// ───── 三　无知之知 ─────
// 7：他的朋友去德尔斐神庙求神谕：有没
scene(7, 7, {
  chap: '三　无知之知', cam: CAM(1, 0, 3.8),
  build(s) {
    backdrop(s, 2); s.disc(9.5, 0, 0);
    s.prop(temple(), 0.5, 0, -3.2, 1.35);
    s.prop(P.fire(), 0.5, 0, 0.2, 1.1, 0, (tau, t, o) => { o.scale.y = 1.1 * (1 + Math.sin(t * 9) * 0.12); });
    const py = who(s, 'pythia', 1.45, [[0, 0.5, -1.6, 0, 'pray'], [0.86, 0.5, -1.6, 0, 'pray'], [0.93, 0.5, -1.6, -20, 'talk']]);
    const ch = who(s, 'chaerephon', 1.4, [[0, -9.5, 3.2, 90, 'walk'], [0.26, -3.6, 2.2, 70, 'bow'], [0.4, -3.6, 2.2, 70, 'talk'], [0.8, -3.6, 2.2, 70, 'lookup']]);
    stu(s, [[0, 6.4, 2.6, -50, 'idle'], [0.86, 6.4, 2.6, -50, 'scratch']], 1.3);
    s.label('德尔斐神庙', [0.5, 8.2, -3.2], 0.12, 0.42, 'ink');
    tag(s, '朋友凯勒丰', ch, 0.04, 0.3);
    s.label('有人比苏格拉底<b>更有智慧</b>吗？', ch, 0.42, 0.82, 'say', 1.1);
    s.label('没有。', py, 0.94, 9, 'say big', 1.5);
  },
});
// 8：苏格拉底不信，于是去找反例。政客
scene(8, 8, {
  chap: '三　无知之知', cam: CAM(1, 0, 3.6),
  build(s) {
    agora(s, 1);
    for (const x of [-6, 0, 6]) s.prop(box3(0xcfc6ae, 2.2, 0.6, 1.8), x, 0, -0.4);
    const so = soc(s, [[0, -9.6, 2.6, 90, 'walk'], [0.18, -8.2, 2.4, 70, 'talk'], [0.34, -8.2, 2.4, 70, 'think'], [0.42, -8.2, 2.4, 90, 'walk'], [0.5, -2.4, 2.6, 70, 'talk'], [0.66, -2.4, 2.6, 70, 'think'], [0.72, -2.4, 2.6, 90, 'walk'], [0.79, 3.6, 2.6, 70, 'talk'], [0.92, 3.6, 2.6, 30, 'scratch']], 1.4);
    const A = [['politician', '政客', '名声大', '不懂自己谈的东西', 0.22, 0.31], ['poet', '诗人', '写得出好诗', '讲不清写了什么', 0.51, 0.62], ['smith', '手艺人', '懂手艺', '以为自己什么都懂', 0.79, 0.88]];
    A.forEach(([k, n, good, bad, t1, t2], i) => {
      const x = -6 + i * 6;
      who(s, k, 1.3, [[0, x, -0.4, 0, 'idle', { y: 0.6 }], [t1, x, -0.4, -20, 'cheer', { y: 0.6 }], [t2, x, -0.4, -20, 'scratch', { y: 0.6 }], [t2 + 0.06, x, -0.4, 0, 'sigh', { y: 0.6 }]]);
      s.label(n, [x, 6.9, -0.4], 0.04, 9, 'ink');
      s.label(good, [x, 5.7, -0.4], t1, 9, 'teal');
      s.label(bad, [x, 4.6, -0.4], t2, 9, 'red');
    });
    s.label('不信，去找<b>反例</b>', [0, 8.4, 0], 0.03, 9, 'plain');
  },
});
// 9：他这才明白：别人不知道，却以为自
scene(9, 9, {
  chap: '三　无知之知', cam: DCAM(),
  build(s) {
    side(s, 0);
    soc(s, [[0, 9.3, 1.0, -30, 'think'], [0.5, 9.3, 1.0, -30, 'talk'], [0.82, 9.3, 1.0, -30, 'laugh']]);
    stu(s, [[0, -9.3, 1.0, 40, 'idle'], [0.84, -9.3, 1.0, 40, 'cheer']], 1.3);
    s.dia(T(480, 170, '别人', { s: 54 }) + CI(480, 380, 160, { f: '#efc9b8', st: C.red, sw: 5 }) + T(480, 282, '以为知道', { s: 42, f: C.red, halo: null }) + CI(480, 430, 70, { f: C.teal }) + T(480, 432, '真知道', { s: 38, f: C.paper, halo: null }) + T(480, 590, '把不知道，当成知道', { s: 42, f: C.red }), 0.16, 9);
    s.dia(T(1120, 170, '苏格拉底', { s: 54 }) + DASH(1120, 380, 160) + T(1120, 282, '不知道', { s: 42, f: C.soft, halo: null }) + CI(1120, 430, 70, { f: C.teal }) + T(1120, 432, '真知道', { s: 38, f: C.paper, halo: null }) + T(1120, 590, '知道边界在哪', { s: 42, f: C.teal }), 0.52, 9);
    s.dia(R(800, 690, 520, 104, { f: C.red }) + T(800, 692, '无 知 之 知', { s: 62, f: C.paper, halo: null }), 0.8, 9);
  },
});
// 10：用工程师的话说，最危险的不是系统
scene(10, 10, {
  chap: '三　无知之知', cam: DCAM(),
  build(s) {
    side(s, 1);
    stu(s, [[0, -9.3, 1.0, 40, 'talk'], [0.4, -9.3, 1.0, 40, 'point'], [0.9, -9.3, 1.0, 40, 'think']], 1.35);
    soc(s, [[0, 9.3, 1.0, -30, 'idle'], [0.85, 9.3, 1.0, -30, 'nod']]);
    s.dia(T(800, 165, '用工程师的话说', { s: 50, f: C.soft }), 0.02, 9);
    s.dia(R(470, 400, 500, 340, { st: C.teal, sw: 5 }) + PA('M470 262 l62 106 h-124 z', { f: C.gold, st: C.ink, sw: 5 }) + T(470, 338, '!', { s: 60, halo: null }) + T(470, 430, '系统报错', { s: 56, halo: null }) + T(470, 492, '看得见，有人修', { s: 40, f: C.teal, halo: null }), 0.3, 9);
    s.dia(R(1130, 400, 500, 340, { st: C.red, sw: 6 }) + [0, 1, 2].map(i => R(1040 + i * 90, 300, 70, 54, { f: '#e6dfcf', st: C.grey, sw: 3, r: 8 }) + tick(1040 + i * 90, 300, 0.7, C.grey)).join('') + T(1130, 400, '错误的假设', { s: 56, f: C.red, halo: null }) + T(1130, 466, '一直静默运行', { s: 46, halo: null }) + T(1130, 524, '没人验证，没人发现', { s: 40, f: C.red, halo: null }), 0.6, 9);
    s.dia(T(800, 380, '＜', { s: 80, f: C.red }) + R(800, 690, 620, 100, { f: C.ink }) + T(800, 692, '这个，你验证过吗？', { s: 52, f: C.paper, halo: null }), 0.88, 9);
  },
});

// ───── 四　诘问法 ─────
// 11：苏格拉底不讲课，只提问。问“勇敢
scene(11, 11, {
  chap: '四　诘问法', bg: 'dusk', cam: CAM(1, 0, 3.4),
  build(s) {
    s.prop(hill(10, 5, 0x9fb0a8), -19, -0.5, -17); s.prop(hill(11, 6, 0x8fa39c), 19, -0.5, -20);
    s.disc(9.6, 0, 0);
    for (const [x, z, r] of [[-5, -2.5, 0.5], [4.4, -3, -0.4], [7, 1.5, 0.7], [-7.4, 0.6, -0.6]]) s.prop(build(b => b.cyl(WOOD, 0.04, 0.04, 2.2, 0, 1.0, 0, [0, 0, r], 6)), x, 0, z);
    const so = who(s, 'hoplite', 1.6, [[0, 2.4, 1.6, -30, 'think'], [0.36, 2.4, 1.6, -30, 'guard'], [0.56, 2.4, 1.6, -90, 'guard'], [0.74, 2.4, 1.6, -90, 'walk'], [0.9, -1.4, 1.8, -60, 'guard']]);
    who(s, 'alcibiades', 1.35, [[0, -2.6, 1.6, 90, 'kneel', { fall: 1 }], [0.92, -2.6, 1.6, 90, 'kneel', { fall: 1 }], [0.99, -2.6, 1.6, 60, 'kneel']], { hat: 'helmet', armor: 1 });
    [[0, 2.8, 0x9aa6ad], [0.03, 0.6, 0xb8452f], [0.07, 3.6, 0xd8a634], [0.1, -0.8, 0x9aa6ad]].forEach(([d, z, c], i) => who(s, 'soldier', 1.25, [[0, 12, z, -90, 'run'], [0.54 + d, 12, z, -90, 'run'], [0.78 + d, -12, z + 0.4, -90, 'run'], [0.79 + d, -12, z, -90, 'run', { vis: false }]], { robe: c }));
    s.label('不讲课，只<b>提问</b>', [0, 8.3, 0], 0.02, 0.2, 'ink big');
    s.label('问“勇敢”，他有资格', [0, 8.3, 0], 0.22, 0.52, 'ink big');
    s.label('<b>重装步兵</b> <i>hoplite</i>', so, 0.38, 0.56, '', 0.9);
    s.label('撤退时，别人慌作一团', [-4.6, 6.2, 0], 0.58, 0.8, 'red');
    s.label('他不慌不忙', so, 0.76, 0.9, 'teal', 0.9);
    s.label('还救下了战友', [0, 8.3, 0], 0.9, 9, 'ink big');
  },
});
// 12：有位将军告诉他：勇敢，就是在战场
scene(12, 12, {
  chap: '四　诘问法', cam: CAM(1, 0, 3.4),
  build(s) {
    backdrop(s, 0); s.disc(8.6, 0, 0);
    s.prop(column(3.0), -6.6, 0, -2.6); s.prop(column(3.0), 6.6, 0, -2.6);
    const so = soc(s, [[0, -2.6, 1.4, 60, 'talk'], [0.3, -2.6, 1.4, 60, 'think'], [0.9, -2.6, 1.4, 60, 'scratch']], 1.55);
    const g = who(s, 'general', 1.5, [[0, 2.8, 1.4, -60, 'idle'], [0.3, 2.8, 1.4, -60, 'talk'], [0.9, 2.8, 1.4, -60, 'guard']]);
    stu(s, [[0, -6.2, 2.6, 60, 'idle'], [0.5, -6.2, 2.6, 60, 'write']], 1.3);
    s.label('什么是勇敢？', so, 0.02, 0.3, 'say', 1.1);
    tag(s, '一位将军', g, 0.04, 0.3);
    s.label('勇敢 ＝ 坚守阵地，<b>不逃跑</b>', g, 0.36, 9, 'say big', 1.3);
  },
});
// 13：他就问：坚守只会让全军送死，撤退
scene(13, 13, {
  chap: '四　诘问法', cam: DCAM(),
  build(s) {
    side(s, 0);
    soc(s, [[0, -9.3, 1.0, 30, 'point'], [0.4, -9.3, 1.0, 30, 'talk'], [0.7, -9.3, 1.0, 30, 'point']]);
    who(s, 'general', 1.35, [[0, 9.3, 1.0, -40, 'idle'], [0.3, 9.3, 1.0, -40, 'scratch'], [0.9, 9.3, 1.0, -40, 'sigh']]);
    s.dia(R(800, 195, 800, 100, { f: C.ink }) + T(800, 197, '定义：勇敢 ＝ 坚守不逃', { s: 54, f: C.paper, halo: null }), 0.02, 9);
    [['撤退，才能保住全军', '不坚守，也勇敢？', 0.1], ['水手在风暴里守住岗位', '不在战场，也勇敢？', 0.5], ['忍着病痛做对的事', '不打仗，也勇敢？', 0.78]].forEach(([a, b, t], i) => {
      const y = 330 + i * 122;
      s.dia(T(288, y, '反例 ' + (i + 1), { s: 38, f: C.red }) + BX(640, y, 520, 92, a, { st: C.teal, s: 42 }) + AR(912, y, 960, y, { c: 'red' }) + T(1160, y, b, { s: 42, f: C.red }), t, 9);
    });
    s.dia(T(800, 700, '定义' + red('太窄') + '了，回去改', { s: 54 }), 0.94, 9);
  },
});
// 14：这叫诘问法：下定义，推结论，找反
scene(14, 14, {
  chap: '四　诘问法', cam: DCAM(),
  build(s) {
    side(s, 1);
    soc(s, [[0, -9.3, 1.0, 30, 'talk'], [0.5, -9.3, 1.0, 30, 'point']]);
    stu(s, [[0, 9.3, 1.0, -40, 'write'], [0.84, 9.3, 1.0, -40, 'cheer']], 1.3);
    s.dia(T(800, 180, red('诘问法') + ' ' + en('elenchus', 48), { s: 68 }), 0.06, 9);
    const X = [250, 525, 800, 1075, 1350], N = ['① 下定义', '② 推结论', '③ 找反例', '④ 看矛盾', '⑤ 改定义'], TT = [0.19, 0.29, 0.39, 0.49, 0.7];
    N.forEach((n, i) => s.dia((i ? AR(X[i - 1] + 112, 350, X[i] - 112, 350) : '') + BX(X[i], 350, 210, 110, n, { st: i === 3 ? C.red : C.teal, s: 42 }), TT[i], 9));
    s.dia(PA('M1350 408 V500 H250 V416', { st: C.red, sw: 6, dash: '18 12', ar: 'red' }) + T(800, 548, '崩了，回到起点', { s: 44, f: C.red }), 0.58, 9);
    s.dia(R(800, 655, 760, 110, { f: C.teal }) + T(800, 657, '＝ 给想法做压力测试', { s: 56, f: C.paper, halo: null }), 0.84, 9);
  },
});
// 15：最后常常得不到答案，只剩困惑。但
scene(15, 15, {
  chap: '四　诘问法', cam: DCAM(),
  build(s) {
    side(s, 0);
    who(s, 'general', 1.35, [[0, -9.3, 1.0, 30, 'scratch'], [0.6, -9.3, 1.0, 30, 'think']]);
    soc(s, [[0, 9.3, 1.0, -30, 'idle'], [0.7, 9.3, 1.0, -30, 'laugh']]);
    s.dia(T(800, 185, '结局常常是：' + red('困惑', 76) + ' ' + en('aporia', 48), { s: 56 }), 0.26, 9);
    s.dia(BX(440, 390, 440, 130, '以为自己懂', { st: C.grey, tc: C.grey, s: 52 }), 0.48, 9);
    s.dia(AR(676, 390, 904, 390, { c: 'teal', sw: 7 }) + T(790, 338, '追问', { s: 42, f: C.soft }) + BX(1150, 390, 460, 130, '知道自己不懂', { st: C.teal, s: 52, sw: 6 }), 0.66, 9);
    s.dia(T(800, 545, '没拿到答案，但清掉了一个“假知道”', { s: 44, f: C.soft }) + R(800, 670, 520, 104, { f: C.teal }) + T(800, 672, '这就是进步', { s: 56, f: C.paper, halo: null }), 0.84, 9);
  },
});
// 16：他自己想问题，也是这股劲。有一次
scene(16, 16, {
  chap: '四　诘问法', bg: 'dusk', cam: CAM(0.95, 0, 3.6),
  build(s) {
    s.prop(hill(10, 5, 0x9fb0a8), -19, -0.5, -17); s.prop(hill(11, 6, 0x8fa39c), 19, -0.5, -20);
    s.disc(9.2, 0, 0);
    s.prop(P.tent(), -5.6, 0, -2.6, 1.5); s.prop(P.tent(0xd9cfb8), 5.4, 0, -3.0, 1.6, 0.4);
    s.prop(P.fire(), 3.6, 0, 2.2, 1, 0, (tau, t, o) => { o.scale.y = 1 + Math.sin(t * 9) * 0.12; });
    const so = who(s, 'hoplite', 1.6, [[0, 0, 1.2, 0, 'idle'], [0.2, 0, 1.2, 0, 'think']]);
    who(s, 'soldier', 1.3, [[0, 10.5, 2.6, -90, 'walk'], [0.64, 10.5, 2.6, -90, 'walk'], [0.8, 4.6, 2.9, -70, 'sit']]);
    who(s, 'soldier', 1.3, [[0, -10.8, 2.8, 90, 'walk'], [0.68, -10.8, 2.8, 90, 'walk'], [0.84, -4.4, 3.0, 70, 'sit']], { tass: 0xd8a634 });
    who(s, 'soldier', 1.25, [[0, -10.8, 1.0, 90, 'walk'], [0.72, -10.8, 1.0, 90, 'walk'], [0.9, -6.6, 1.6, 70, 'sitpoint']], { robe: 0xb8452f });
    for (const [x, z, t0] of [[4.6, 3.6, 0.8], [-4.4, 3.8, 0.84], [-6.6, 2.4, 0.9]]) s.prop(build(b => b.box(0xc9523c, 1.5, 0.12, 0.9, 0, 0.06, 0).box(0xf3eee2, 0.4, 0.16, 0.9, -0.55, 0.14, 0)), x, 0, z, 1, 0, (tau, t, o) => { o.visible = tau > t0; });
    const sky = tau => sst(0.3, 0.62, tau);
    s.prop(P.ball(0xf6d04a, 0.7), 0, 0, -8, 1, 0, (tau, t, o) => { const u = sky(tau) * 2; o.visible = tau > 0.26 && u < 1; o.position.set(-11 + u * 22, 3.9 + Math.sin(u * Math.PI) * 0.9, -8); });
    s.prop(P.ball(0xf3eee2, 0.55), 0, 0, -8, 1, 0, (tau, t, o) => { const u = sky(tau) * 2 - 1; o.visible = u > 0 && u < 1; o.position.set(-11 + u * 22, 3.9 + Math.sin(u * Math.PI) * 0.9, -8); });
    s.label('想问题，也是这股劲', [0, 8.3, 0], 0.03, 0.24, 'ink big');
    s.dia(R(800, 190, 1000, 64, { f: C.paper, r: 32 }) + T(800, 262, '清晨　　　　　　中午　　　　　　夜里　　　　　　第二天清晨', { s: 40 }), 0.26, 9);
    s.dia('<rect x="306" y="164" width="0" height="52" rx="26" fill="' + C.red + '"/>', 0.26, 9, { still: true, upd: (tau, t, g) => g.firstChild.setAttribute('width', 988 * sky(tau)) });
    s.label('一动不动，站了<b>一天一夜</b>', so, 0.5, 0.82, 'ink', 0.9);
    s.label('士兵搬来铺盖<b>围观</b>', [-6.6, 4.2, 2], 0.72, 9, '');
    s.label('进程挂起：CPU 没停，就是不返回', [1.0, 5.1, 1.2], 0.86, 9, 'ink');
  },
});
// 17：他说母亲是助产士，自己干的也是这
scene(17, 17, {
  chap: '四　诘问法', cam: CAM(0.92, 0, 3.2),
  build(s) {
    backdrop(s, 1); s.disc(8.2, 0, 0);
    const so = soc(s, [[0, -2.4, 1.2, 60, 'talk'], [0.37, -2.4, 1.2, 60, 'point'], [0.55, -2.4, 1.2, 60, 'pull'], [0.75, -2.4, 1.2, 60, 'hold'], [0.86, -2.4, 1.2, 60, 'scope']], 1.55);
    const st = stu(s, [[0, 2.6, 1.2, -60, 'idle'], [0.34, 2.6, 1.2, -60, 'think'], [0.7, 2.6, 1.2, -60, 'lookup']], 1.45);
    const pos = tau => { const u = sst(0.55, 0.75, tau); return [lerp(2.6, -1.0, u), lerp(4.4, 3.1, u) + Math.sin(u * Math.PI) * 1.2, 1.3]; };
    s.prop(P.ball(), 2.6, 4.4, 1.3, 1, 0, (tau, t, o) => { const p = pos(tau); o.position.set(p[0], p[1] + Math.sin(t * 3) * 0.06, p[2]); o.visible = tau > 0.44; o.scale.setScalar(sst(0.44, 0.52, tau)); });
    s.label('母亲是<b>助产士</b>，我干的也是这一行', so, 0.03, 0.37, 'say', 1.1);
    s.label('<b>产婆术</b> <i>maieutics</i>', [0, 8.2, 0], 0.39, 9, 'ink big');
    s.label('思想', (tau) => { const p = pos(tau); return [p[0], p[1] + 0.95, p[2]]; }, 0.5, 0.84, 'plain');
    s.label('是活的，还是空壳？', so, 0.86, 9, 'say', 1.1);
  },
});
// 18：天天在外面追问别人，家里自然不太
scene(18, 18, {
  chap: '四　诘问法', cam: CAM(0.9, 0, 3.4),
  build(s) {
    backdrop(s, 0); s.disc(8.4, 0, 0);
    s.prop(P.house(0xc9523c), 4.6, 0, -2.8, 2.0, -0.2);
    s.prop(P.amphora(), 7.2, 0, 0.4, 1.2); s.prop(P.amphora(0x9a7a52), 6.4, 0, 1.2, 1.0);
    const so = soc(s, [[0, -9.5, 1.8, 90, 'walk'], [0.2, -2.0, 1.6, 40, 'sit'], [0.68, -2.0, 1.6, 40, 'sit'], [0.72, -2.0, 1.6, 20, 'scratch'], [0.86, -2.0, 1.6, 10, 'talk']], 1.6);
    const xa = who(s, 'xanthippe', 1.5, [[0, 3.2, 0.4, -70, 'idle'], [0.3, 2.6, 1.2, -70, 'talk'], [0.4, 2.6, 1.2, -70, 'point'], [0.5, 0.2, 1.4, -80, 'carry'], [0.6, 0.2, 1.4, -80, 'throw'], [0.7, 0.2, 1.4, -80, 'idle']]);
    s.prop(P.basin(), 0, 0, 1.6, 1.3, 0, (tau, t, o) => { const u = sst(0.44, 0.52, tau), k = sst(0.58, 0.63, tau); o.visible = tau > 0.44 && tau < 0.76; o.position.set(lerp(1.9, -0.6, u) - k * 0.4, 2.2 + k * 1.2, 1.7); o.rotation.z = k * 1.9; });
    s.prop(P.drop(), -2.0, 3.0, 1.6, 1.1, 0, (tau, t, o) => { const u = clamp((tau - 0.61) / 0.09, 0, 1); o.visible = u > 0 && u < 1; o.position.y = lerp(4.6, 1.4, u); });
    s.prop(P.cloud(), 2.6, 5.2, 0.6, 0.6, 0, (tau, t, o) => { o.visible = tau > 0.3 && tau < 0.56; });
    s.prop(P.bolt(), 2.9, 3.2, 1.2, 0.5, 0, (tau, t, o) => { o.visible = tau > 0.34 && tau < 0.5 && Math.floor(t * 10) % 3 !== 0; });
    s.label('在外面追问别人，家里也不太平', [0, 8.3, 0], 0.03, 0.4, 'ink big');
    s.label('妻子克珊西帕', [5.6, 6.6, 0], 0.32, 0.56, '');
    s.label('打雷之后，果然要<b>下雨</b>', so, 0.87, 9, 'say big', 1.3);
  },
});

// ───── 五　美德即知识 ─────
// 19：他还有个著名的主张：美德即知识。
scene(19, 19, {
  chap: '五　美德即知识', cam: DCAM(),
  build(s) {
    side(s, 1);
    soc(s, [[0, -9.3, 1.0, 30, 'talk'], [0.3, -9.3, 1.0, 30, 'point'], [0.64, -9.3, 1.0, 30, 'talk']]);
    stu(s, [[0, 9.3, 1.0, -40, 'idle'], [0.5, 9.3, 1.0, -40, 'scratch']], 1.3);
    s.dia(R(800, 200, 640, 116, { f: C.red }) + T(800, 202, '美德即知识', { s: 68, f: C.paper, halo: null }), 0.2, 9);
    s.dia(AR(800, 264, 800, 312) + BX(800, 366, 880, 100, '没有人明知是恶，还故意作恶', { s: 48 }), 0.36, 9);
    s.dia(AR(800, 420, 800, 468) + BX(800, 522, 880, 100, '做错事 ＝ 把坏东西错当成好东西', { st: C.teal, s: 46 }), 0.66, 9);
    s.dia(T(800, 668, '所以：作恶，是一种' + red('无知'), { s: 52 }), 0.9, 9);
  },
});
// 20：可我们明明知道熬夜不好，还是熬。
scene(20, 20, {
  chap: '五　美德即知识', cam: DCAM(),
  build(s) {
    side(s, 0);
    who(s, 'aristotle', 1.4, [[0, -9.3, 1.0, 30, 'idle'], [0.34, -9.3, 1.0, 30, 'talk'], [0.66, -9.3, 1.0, 30, 'idle']]);
    soc(s, [[0, 9.3, 1.0, -30, 'idle'], [0.66, 9.3, 1.0, -30, 'point']]);
    s.dia(T(800, 170, '可是：明知熬夜不好，还是熬', { s: 54 }), 0.03, 9);
    s.dia(LN(360, 330, 1240, 330, { sw: 9, st: C.earth }) + LN(800, 286, 800, 374, { sw: 4, st: C.grey, dash: '8 8' }) + BX(300, 330, 220, 110, '理性', { f: C.teal, s: 52 }) + BX(1300, 330, 220, 110, '欲望', { f: C.red, s: 52 }) + T(300, 420, '该睡了', { s: 40, f: C.teal }) + T(1300, 420, '再刷一集', { s: 40, f: C.red }), 0.06, 9);
    s.dia(CI(800, 330, 22, { f: C.red }), 0.06, 9, { still: true, upd: (tau, t, g) => g.setAttribute('transform', `translate(${sst(0.08, 0.32, tau) * 210 + Math.sin(t * 9) * 5} 0)`) });
    s.dia(R(800, 540, 900, 104, {}) + T(800, 542, '亚里士多德：这叫' + red('意志薄弱') + ' ' + en('akrasia'), { s: 48, halo: null }), 0.38, 9);
    s.dia(R(800, 672, 760, 100, { f: C.ink }) + T(800, 674, '苏格拉底：你那叫“真知道”吗？', { s: 46, f: C.paper, halo: null }), 0.7, 9);
  },
});
// 21：他把问题换了个问法：别只骂一个人
scene(21, 21, {
  chap: '五　美德即知识', cam: DCAM(),
  build(s) {
    side(s, 1);
    soc(s, [[0, -9.3, 1.0, 30, 'talk'], [0.5, -9.3, 1.0, 30, 'point']]);
    stu(s, [[0, 9.3, 1.0, -40, 'idle'], [0.6, 9.3, 1.0, -40, 'nod'], [0.9, 9.3, 1.0, -40, 'cheer']], 1.3);
    s.dia(T(800, 170, '把问题换个问法', { s: 54 }), 0.03, 9);
    s.dia(R(450, 340, 440, 200, { st: C.grey }) + T(450, 318, '“这个人真坏”', { s: 50, f: C.grey, halo: null }) + cross(450, 396, 1.1), 0.36, 9);
    s.dia(AR(690, 340, 790, 340, { c: 'teal', sw: 7 }) + R(1100, 340, 580, 200, { st: C.teal, sw: 6 }) + T(1100, 306, '他脑子里的' + red('模型'), { s: 50, halo: null }) + T(1100, 374, '哪里错了？', { s: 50, halo: null }), 0.6, 9);
    s.dia(T(800, 520, '工程师很熟悉这个思路', { s: 40, f: C.soft }) + BX(510, 620, 400, 96, '用户总点错按钮', { s: 44 }) + AR(726, 620, 786, 620, { c: 'teal' }) + BX(1070, 620, 540, 96, '先查界面，别急着怪用户', { st: C.teal, s: 42 }), 0.84, 9);
  },
});

// ───── 六　审判与毒酒 ─────
// 22：他在市集上追问了几十年，问得政客
scene(22, 22, {
  chap: '六　审判与毒酒', cam: CAM(1, 0, 4.2),
  build(s) {
    agora(s);
    const so = soc(s, [[0, -1.0, 0.9, 60, 'talk'], [0.2, -1.0, 0.9, 60, 'point'], [0.5, -1.0, 0.9, 30, 'idle'], [0.56, -1.0, 0.9, -40, 'lookup']], 1.5);
    who(s, 'politician', 1.35, [[0, 2.2, 0.5, -60, 'talk'], [0.24, 2.2, 0.5, -60, 'scratch'], [0.4, 2.2, 0.5, -60, 'sigh']]);
    who(s, 'general', 1.35, [[0, 4.6, 1.4, -70, 'idle'], [0.34, 4.6, 1.4, -70, 'sigh']]);
    who(s, 'folk', 1.2, [[0, -4.6, 1.6, 60, 'idle'], [0.3, -4.6, 1.6, 60, 'laugh']], { robe: 0xb9ae96 });
    who(s, 'folk', 1.2, [[0, -6.4, 0.5, 60, 'idle'], [0.36, -6.4, 0.5, 60, 'laugh']], { robe: 0x9aa6ad });
    who(s, 'meletus', 1.35, [[0, 11, 0.4, -90, 'walk'], [0.5, 11, 0.4, -90, 'walk'], [0.62, 7.0, 0.0, -70, 'point']], { wp: 'scroll' });
    s.dia(T(1000, 170, '在市集上追问了' + red('几十年'), { s: 54 }), 0.03, 0.5);
    s.dia(T(1000, 250, '政客、将军，当众下不来台', { s: 44, f: C.red }), 0.26, 0.5);
    s.dia(R(800, 290, 860, 280, { sw: 6 }) + T(800, 200, '起诉书 · 公元前 ' + red('399', 64) + ' 年', { s: 52, halo: null }) + LN(410, 250, 1190, 250, { st: '#cfc6ae', sw: 3 }) + T(800, 300, '被告：苏格拉底，' + red('70') + ' 岁', { s: 46, halo: null }), 0.52, 9);
    s.dia(T(800, 374, '① 不敬城邦的神　② 腐蚀青年', { s: 46, f: C.red, halo: null }), 0.85, 9);
  },
});
// 23：“不敬神”的由头之一，是他常说脑
scene(23, 23, {
  chap: '六　审判与毒酒', cam: DCAM(),
  build(s) {
    side(s, 1);
    soc(s, [[0, -9.3, 1.0, 30, 'think'], [0.3, -9.3, 1.0, 30, 'lookup'], [0.7, -9.3, 1.0, 30, 'talk']]);
    who(s, 'meletus', 1.3, [[0, 9.3, 1.0, -40, 'point'], [0.5, 9.3, 1.0, -40, 'scratch']]);
    s.dia(T(830, 170, '“不敬神”的由头：' + red('神灵的声音') + ' ' + en('daimonion', 44), { s: 52 }), 0.06, 9);
    s.dia(R(480, 440, 190, 450, { f: C.ink, r: 44 }) + CI(480, 300, 58, { f: '#5a3a34', st: '#1e1a18' }) + CI(480, 440, 58, { f: '#4a463c', st: '#1e1a18' }) + CI(480, 580, 58, { f: '#3c4a40', st: '#1e1a18' }), 0.3, 9);
    s.dia(CI(480, 300, 58, { f: '#e2452f', st: '#1e1a18' }) + CI(480, 300, 76, { f: 'none', st: '#e2452f', sw: 5, op: 0.55 }), 0.5, 9, { still: true, upd: (tau, t, g) => { g.style.opacity = 0.65 + 0.35 * Math.sin(t * 6); } });
    s.dia(LN(590, 300, 700, 300, { st: C.red, sw: 5 }) + T(730, 300, '只说“不”', { s: 60, f: C.red, a: 'start' }), 0.52, 9);
    s.dia(LN(590, 580, 700, 580, { st: C.grey, sw: 5 }) + T(730, 580, '从不说“要”', { s: 60, f: C.grey, a: 'start' }), 0.6, 9);
    s.dia(BX(1000, 440, 560, 104, '只亮红灯的告警系统', { st: C.red, s: 48, sw: 6 }), 0.78, 9);
  },
});
// 24：法庭上他不求饶，说自己是一只牛虻
scene(24, 24, {
  chap: '六　审判与毒酒', cam: CAM(0.95, 0, 3.4),
  build(s) {
    backdrop(s, 1); s.disc(9, 0, 0);
    const so = soc(s, [[0, -5.4, 2.0, 60, 'idle'], [0.12, -5.4, 2.0, 60, 'talk'], [0.36, -5.4, 2.0, 60, 'point'], [0.8, -5.4, 2.0, 60, 'laugh']], 1.55);
    const H = makeHorse(0x9a7a5a, false); H.g.scale.setScalar(3.6); H.g.rotation.y = -1.1; H.g.position.set(2.6, 0, 0.6); s.g.add(H.g);
    const fly = tau => { const a = tau * 30; return [0.8 + Math.cos(a) * 1.1, 4.5 + Math.sin(a * 1.7) * 0.5, 2.2 + Math.sin(a) * 0.8]; };
    s.prop(P.fly(), 0, 0, 0, 1.1, 0, (tau, t, o) => { const p = fly(tau + t * 0.004); o.position.set(p[0], p[1], p[2]); o.visible = tau > 0.3; const j = sst(0.78, 0.84, tau) * (1 - sst(0.9, 0.97, tau)); poseHorse(H, tau < 0.76 ? 'graze' : 'idle', t); H.g.position.y = j * 0.7; });
    who(s, 'folk', 1.25, [[0, 7.6, 3.0, -60, 'idle'], [0.86, 7.6, 3.0, -60, 'cheer']], { robe: 0x9aa6ad });
    s.label('法庭上，他<b>不求饶</b>', [0, 8.3, 0], 0.03, 0.3, 'ink big');
    s.label('我是一只<b>牛虻</b>', so, 0.28, 0.74, 'say', 1.1);
    s.label('牛虻 ＝ 苏格拉底', (tau, t) => { const p = fly(tau + t * 0.004); return [p[0], p[1] + 0.8, p[2]]; }, 0.4, 0.74, 'red');
    s.label('雅典：一匹迟钝的大马', [6.6, 7.3, 0.6], 0.56, 0.82, '');
    s.label('叮它一下，让它<b>保持清醒</b>', [1.0, 8.3, 0], 0.85, 9, 'ink big');
  },
});
// 25：陪审团判他有罪，只差几十票。对方
scene(25, 25, {
  chap: '六　审判与毒酒', cam: DCAM(),
  build(s) {
    side(s, 1);
    who(s, 'meletus', 1.35, [[0, -9.3, 1.0, 30, 'idle'], [0.24, -9.3, 1.0, 30, 'point'], [0.4, -9.3, 1.0, 30, 'idle']]);
    soc(s, [[0, 9.3, 1.0, -30, 'idle'], [0.58, 9.3, 1.0, -30, 'talk'], [0.9, 9.3, 1.0, -30, 'idle']]);
    const k = 1.9, x0 = 420;
    s.dia(T(800, 165, '陪审团 约 ' + red('500') + ' 人', { s: 52 }), 0.02, 9);
    s.dia(T(x0 - 20, 250, '有罪', { s: 46, a: 'end' }) + R(x0 + 280 * k / 2, 250, 280 * k, 62, { f: C.red, r: 8 }) + T(x0 + 280 * k + 20, 250, '约 280 票', { s: 44, a: 'start' }), 0.05, 9);
    s.dia(T(x0 - 20, 336, '无罪', { s: 46, a: 'end' }) + R(x0 + 220 * k / 2, 336, 220 * k, 62, { f: C.teal, r: 8 }) + T(x0 + 220 * k + 20, 336, '约 220 票', { s: 44, a: 'start' }), 0.09, 9);
    s.dia(T(800, 420, '再有约 ' + red('30', 60) + ' 票改主意，他就无罪', { s: 44 }), 0.14, 9);
    s.dia(BX(480, 540, 400, 100, '控方：死刑', { f: C.ink, s: 50 }), 0.24, 9);
    s.dia(T(730, 540, '对', { s: 44, f: C.soft }) + BX(1070, 540, 560, 100, '他：市政厅免费吃饭', { st: C.teal, s: 46, sw: 6 }), 0.6, 9);
    s.dia(R(800, 680, 420, 108, { f: C.red }) + T(800, 682, '判：死刑', { s: 62, f: C.paper, halo: null }), 0.91, 9);
  },
});
// 26：朋友替他打点好了越狱的路，他不走
scene(26, 26, {
  chap: '六　审判与毒酒', bg: 'dusk', cam: CAM(0.9, 0, 4.1),
  build(s) {
    s.prop(hill(10, 5, 0x9fb0a8), -19, -0.5, -17); s.prop(hill(11, 6, 0x8fa39c), 19, -0.5, -20);
    s.disc(8.4, 0, 0);
    s.prop(P.wall(), 0, 0, -3.6, 1.2);
    s.prop(box3(0x3a332e, 1.5, 2.8, 0.2), -3.6, 0, -3.2); s.prop(box3(0x8a6a48, 0.2, 2.8, 1.4), -4.5, 0, -2.5);
    s.prop(P.bed(), 1.4, 0, -0.4, 1.5);
    const so = soc(s, [[0, 1.4, 0, -20, 'sit', { y: 0.95 }], [0.2, 1.4, 0, -30, 'sitwave', { y: 0.95 }], [0.34, 1.4, 0, -10, 'sitpoint', { y: 0.95 }], [0.9, 1.4, 0, 0, 'sit', { y: 0.95 }]], 1.5);
    const cr = who(s, 'crito', 1.4, [[0, -3.6, -2.0, 30, 'walk'], [0.08, -2.4, 0.2, 70, 'pull'], [0.3, -2.4, 0.2, 70, 'sigh'], [0.7, -2.4, 0.2, 70, 'nod']]);
    s.label('路都打点好了，快走！', cr, 0.06, 0.26, 'say', 1.1);
    s.label('不走。', so, 0.22, 0.36, 'say big', 1.2);
    s.dia(T(800, 165, '在雅典活了 ' + red('70', 64) + ' 年', { s: 48 }) + R(800, 232, 900, 52, { f: '#e6dfcf', r: 26 }), 0.36, 9);
    s.dia('<rect x="353" y="209" width="0" height="46" rx="23" fill="' + C.teal + '"/>', 0.36, 9, { still: true, upd: (tau, t, g) => g.firstChild.setAttribute('width', 894 * sst(0.38, 0.56, tau)) });
    s.dia(BX(800, 324, 520, 88, '＝ 认了这份' + red('契约'), { s: 48 }), 0.58, 9);
    s.dia(R(800, 428, 880, 92, { f: C.ink }) + T(800, 430, '不能只在对自己有利时才认规则', { s: 44, f: C.paper, halo: null }), 0.73, 9);
  },
});
// 27：他喝下毒芹汁，最后一句话是：我们
scene(27, 27, {
  chap: '六　审判与毒酒', bg: 'dusk', cam: CAM(0.9, 0, 3.2),
  build(s) {
    s.prop(hill(10, 5, 0x9fb0a8), -19, -0.5, -17); s.prop(hill(11, 6, 0x8fa39c), 19, -0.5, -20);
    s.disc(8.4, 0, 0);
    s.prop(P.wall(), 0, 0, -3.6, 1.2);
    s.prop(P.bed(), 0, 0, 0.6, 1.5);
    const so = soc(s, [[0, 0, 1.0, 0, 'sit', { y: 0.95 }], [0.1, 0, 1.0, 0, 'hold', { y: 0.95 }], [0.3, 0, 1.0, 0, 'sit', { y: 0.95 }], [0.5, 0, 1.0, 20, 'sitpoint', { y: 0.95 }], [0.92, 0, 1.0, 0, 'sit', { y: 0.95 }]], 1.5);
    s.prop(P.cup(), 0, 0, 0, 1.6, 0, (tau, t, o) => { const u = sst(0.04, 0.12, tau), d = sst(0.24, 0.32, tau); o.position.set(lerp(-2.4, -0.2, u) + d * 2.2, lerp(1.0, 3.0, u) - d * 3.0 + (d >= 1 ? 0 : 0), lerp(2.4, 2.0, u) + d * 0.6); o.rotation.z = d * 1.4; });
    who(s, 'crito', 1.35, [[0, 3.6, 2.2, -60, 'idle'], [0.3, 3.6, 2.2, -60, 'sigh'], [0.6, 3.6, 2.2, -60, 'nod']]);
    who(s, 'phaedo', 1.3, [[0, -3.8, 2.4, 60, 'kneel'], [0.3, -3.8, 2.4, 60, 'kneel']]);
    s.prop(P.rooster(), 6.0, 0, 2.6, 1.5, -1.0, (tau, t, o) => { o.visible = tau > 0.56; o.position.y = Math.abs(Math.sin(t * 5)) * 0.12; });
    s.label('<b>毒芹汁</b> <i>hemlock</i>', [-3.4, 6.4, 0], 0.08, 0.42, 'ink');
    s.label('我们还欠医药之神一只<b>公鸡</b>，别忘了还', [0, 7.2, 0], 0.5, 9, 'say');
    s.label('出自《斐多篇》', [-6.8, 5.0, 0], 0.7, 9, 'plain');
  },
});

// ───── 七　认识你自己 ─────
// 28：德尔斐神庙上刻着一句话：认识你自
scene(28, 28, {
  chap: '七　认识你自己', cam: CAM(1, 0, 4.0),
  build(s) {
    backdrop(s, 2); s.disc(9.5, 0, 0);
    s.prop(temple(), 0, 0, -2.6, 1.5);
    stu(s, [[0, -3.0, 2.6, 20, 'lookup'], [0.5, -3.0, 2.6, 20, 'think'], [0.62, -3.0, 2.6, 60, 'scratch']], 1.4);
    soc(s, [[0, 3.2, 2.4, -30, 'lookup'], [0.4, 3.2, 2.4, -30, 'point'], [0.62, 3.2, 2.4, -50, 'talk']], 1.5);
    s.label('德尔斐神庙', [-7.4, 6.4, -2.6], 0.03, 0.6, '');
    s.label('认识你自己', [0, 8.5, -2.6], 0.36, 9, 'huge');
    s.label('<i>Know thyself</i>', [7.2, 6.6, -2.6], 0.42, 0.6, 'plain');
    s.label('它和一个著名的<b>谜语</b>，正好是一对', [0, 5.3, 0], 0.62, 9, 'ink big');
  },
});
// 29：斯芬克斯问：什么东西早晨四条腿，
scene(29, 29, {
  chap: '七　认识你自己', cam: DCAM(),
  build(s) {
    lowland(s, 0); s.disc(3.8, -9.4, 0.6); s.disc(3.2, 9.4, 0.6);
    s.prop(P.sphinx(), -8.7, 0, 1.0, 0.9, 0.35);
    const oe = who(s, 'oedipus', 1.4, [[0, 9.3, 1.0, -40, 'think'], [0.8, 9.3, 1.0, -40, 'point']]);
    s.dia(T(800, 170, '斯芬克斯之谜：什么东西……', { s: 52 }), 0.04, 9);
    [['早晨', 4, 0.26, '婴儿爬'], ['中午', 2, 0.45, '成人走'], ['晚上', 3, 0.62, '老人拄拐']].forEach(([n, k, t, w], i) => {
      const x = 400 + i * 400;
      s.dia(man(x, 350, k) + T(x, 500, n + ' · ' + red(k, 64) + ' 条腿', { s: 48 }) + T(x, 566, w, { s: 38, f: C.soft }), t, 9);
    });
    s.dia(LN(300, 620, 1300, 620, { st: '#cfc6ae', sw: 3 }) + R(800, 690, 520, 104, { f: C.red }) + T(800, 692, '俄狄浦斯答：人', { s: 56, f: C.paper, halo: null }), 0.93, 9);
  },
});
// 30：他答对了“人是什么”，却不知道自
scene(30, 30, {
  chap: '七　认识你自己', cam: DCAM(),
  build(s) {
    side(s, 1);
    who(s, 'oedipus', 1.4, [[0, -9.3, 1.0, 30, 'cheer'], [0.3, -9.3, 1.0, 30, 'scratch'], [0.5, -9.3, 1.0, 30, 'sigh']]);
    soc(s, [[0, 9.3, 1.0, -30, 'idle'], [0.6, 9.3, 1.0, -30, 'talk'], [0.8, 9.3, 1.0, -30, 'point']]);
    s.dia(BX(400, 250, 400, 104, '斯芬克斯之谜', { f: C.ink, s: 46 }) + AR(608, 250, 660, 250) + BX(850, 250, 360, 104, '人是什么？', { s: 48 }) + T(1160, 250, '答对了', { s: 46, f: C.teal }) + tick(1280, 248), 0.06, 9);
    s.dia(BX(400, 420, 400, 104, '德尔斐神谕', { f: C.teal, s: 46 }) + AR(608, 420, 660, 420) + BX(850, 420, 360, 104, '你是谁？', { s: 48 }) + T(1160, 420, '没答上', { s: 46, f: C.red }) + cross(1280, 420), 0.3, 9);
    s.dia(AR(850, 480, 850, 568, { c: 'red', sw: 7 }) + R(800, 640, 860, 110, { f: C.red }) + T(800, 642, '苏格拉底接过来的，是这第二问', { s: 50, f: C.paper, halo: null }), 0.6, 9);
  },
});

// ───── 八　他留下了什么 ─────
// 31：麻烦的是，苏格拉底一个字也没写。
scene(31, 31, {
  chap: '八　他留下了什么', cam: DCAM(),
  build(s) {
    side(s, 0);
    soc(s, [[0, -9.3, 1.0, 30, 'idle'], [0.1, -9.3, 1.0, 30, 'laugh']]);
    who(s, 'plato', 1.35, [[0, 9.3, 1.0, -40, 'write']]);
    s.dia(T(800, 185, '他自己写下的字：' + red('0', 110), { s: 56 }), 0.12, 9);
    [['柏拉图', '学生 · 哲学对话', 0.4], ['色诺芬', '学生 · 回忆录', 0.48], ['阿里斯托芬', '喜剧里拿他开涮', 0.57]].forEach(([n, w, t], i) => {
      const x = 390 + i * 410;
      s.dia((i ? T(x - 205, 390, '≠', { s: 70, f: C.red }) : '') + BX(x, 390, 310, 116, n, { st: C.teal, s: 48, sw: 5 }) + T(x, 486, w, { s: 38, f: C.soft }), t, 9);
    });
    s.dia(R(800, 640, 900, 112, { f: C.ink }) + T(800, 642, '“苏格拉底问题” <tspan font-style="italic" font-size="40" fill="#e6dfcf">Socratic problem</tspan>', { s: 52, f: C.paper, halo: null }), 0.86, 9);
  },
});
// 32：学生阿尔基比亚德说，他像市集上卖
scene(32, 32, {
  chap: '八　他留下了什么', cam: CAM(0.9, 0, 3.4),
  build(s) {
    agora(s, 1);
    soc(s, [[0, -2.8, 1.6, 20, 'idle'], [0.84, -2.8, 1.6, 30, 'laugh']], 2.0);
    const al = who(s, 'alcibiades', 1.45, [[0, 6.6, 2.4, -60, 'talk'], [0.34, 6.6, 2.4, -60, 'point'], [0.72, 6.6, 2.4, -60, 'cheer']]);
    s.prop(box3(0xcfc6ae, 1.6, 0.5, 1.4), 2.8, 0, 0.8);
    const open = tau => sst(0.72, 0.84, tau);
    s.prop(P.idol(), 2.8, 0.5, 0.8, 1.25, 0, (tau, t, o) => { o.visible = tau > 0.71; o.rotation.y = t * 0.8; });
    s.prop(P.shell(-1), 2.8, 0.5, 0.8, 1.25, 0, (tau, t, o) => { o.position.x = 2.8 - open(tau) * 1.0; o.rotation.z = open(tau) * 0.5; });
    s.prop(P.shell(1), 2.8, 0.5, 0.8, 1.25, 0, (tau, t, o) => { o.position.x = 2.8 + open(tau) * 1.0; o.rotation.z = -open(tau) * 0.5; });
    tag(s, '学生阿尔基比亚德', al, 0.03, 0.32);
    s.label('他像市集上卖的<b>丑雕像</b>', [1.0, 8.3, 0], 0.3, 0.82, 'ink big');
    s.label('掰开来，里面是<b>神像</b>', [1.0, 8.3, 0], 0.86, 9, 'ink big');
  },
});
// 33：他没留下理论，留下的是一种姿态：
scene(33, 33, {
  chap: '八　他留下了什么', cam: CAM(0.95, 0, 3.6),
  build(s) {
    backdrop(s, 0); s.disc(9, 0, 0);
    s.prop(column(3.2), -7.0, 0, -2.4); s.prop(column(3.2), 7.0, 0, -2.4);
    const so = soc(s, [[0, -1.6, 1.6, 30, 'idle'], [0.3, -1.6, 1.6, 30, 'talk'], [0.52, -1.6, 1.6, 30, 'think'], [0.78, -1.6, 1.6, 10, 'point']], 1.6);
    stu(s, [[0, 2.4, 1.8, -50, 'idle'], [0.34, 2.4, 1.8, -50, 'talk'], [0.42, 2.4, 1.8, -50, 'think'], [0.8, 2.4, 1.8, -50, 'nod']], 1.45);
    s.label('没留下理论，留下一种<b>姿态</b>', [0, 8.3, 0], 0.03, 0.7, 'ink big');
    s.label('先别急着回答', so, 0.32, 0.48, 'say', 1.1);
    s.label('我真懂这个<b>问题</b>了吗？', so, 0.5, 0.76, 'say', 1.1);
    s.label('未经审视的人生<br>不值得过', [0, 7.2, 0], 0.78, 9, 'huge');
  },
});
// 34：想读原文，可以看柏拉图的三篇对话
scene(34, 34, {
  chap: '八　他留下了什么', cam: DCAM(),
  build(s) {
    side(s, 1);
    who(s, 'plato', 1.35, [[0, -9.3, 1.0, 30, 'write'], [0.5, -9.3, 1.0, 30, 'point']]);
    stu(s, [[0, 9.3, 1.0, -40, 'idle'], [0.5, 9.3, 1.0, -40, 'write']], 1.3);
    s.dia(T(800, 170, '想读原文：柏拉图的三篇对话', { s: 52 }), 0.03, 9);
    [['《申辩篇》', '法庭上的自辩', C.red, 0.56], ['《克里同篇》', '为什么不越狱', C.teal, 0.7], ['《斐多篇》', '最后一天', C.blue, 0.84]].forEach(([n, w, c, t], i) => {
      const x = 400 + i * 400;
      s.dia(R(x, 440, 320, 400, { f: c, r: 10 }) + R(x - 130, 440, 30, 400, { f: '#00000022', st: 'none', sw: 0, r: 0 }) + R(x + 12, 370, 240, 150, { f: C.paper, sw: 3, r: 6 }) + T(x + 12, 348, n, { s: n.length > 5 ? 42 : 48, halo: null }) + T(x + 12, 408, '柏拉图', { s: 34, f: C.soft, halo: null }) + T(x + 12, 560, w, { s: 38, f: C.paper, halo: null }), t, 9);
    });
    s.dia(T(800, 700, '审判 → 狱中 → 临终', { s: 42, f: C.soft }), 0.94, 9);
  },
});
// 35：下一讲，柏拉图：感官世界一直在变
scene(35, 35, {
  chap: '八　他留下了什么', cam: CAM(0.95, 0, 3.4),
  build(s) {
    backdrop(s, 1); s.disc(8.6, 0, 0);
    s.prop(P.sea(3, 7), 0, -0.2, -5.2, 1, 0, P.wave);
    const pl = who(s, 'plato', 1.6, [[0, 0.8, 1.4, -10, 'idle'], [0.22, 0.8, 1.4, -10, 'lookup'], [0.56, 0.8, 1.4, -10, 'think']]);
    soc(s, [[0, -4.6, 2.2, 60, 'idle'], [0.2, -4.6, 2.2, 60, 'point']], 1.45);
    stu(s, [[0, 5.2, 2.4, -50, 'idle'], [0.6, 5.2, 2.4, -50, 'scratch']], 1.35);
    s.label('下一讲 · <b>柏拉图</b>', [0, 8.3, 0], 0.03, 9, 'ink big');
    tag(s, '柏拉图', pl, 0.12, 0.3);
    s.label('感官世界一直在变', [-6.4, 5.6, -5.2], 0.32, 9, '');
    s.label('凭什么说自己<b>认识</b>了什么？', pl, 0.6, 9, 'say', 1.2);
  },
});

boot();
