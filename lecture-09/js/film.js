// 《思想的力量》第 9 讲：斯宾诺莎与莱布尼茨。解说稿和分场都在这里，布景在 sets.js，摄影机在 cine.js。
//
// 导演方案：两个人两套镜头语言。
//   斯宾诺莎（世界是一整个）：镜头不断、不停、绕着走，一个动作连到底；海那场是一镜到底。
//   莱布尼茨（世界是无数个）：机位锁死、左右对称、按钟摆的节拍硬切，一个画面只装一个；招牌镜头是从一间小屋拉出几百间。
//   第四章“命运”：上帝视角的俯拍和贴着骨牌飞的低机位。第五章“最好的世界”：地震手持，绕到背面揭穿。
import * as THREE from 'three';
import { setScript, scene, card, boot, E, LT } from './engine.js';
import { hill, pine, temple, column, build, lerp, clamp, sst, INK, WOOD, GOLD, WHITE, OUT_MID, B, mk } from './kit.js';
import { makeHorse, poseHorse, MAT } from './chibi.js';
import { T, R, BX, LN, AR, PA, CI, C, G } from './diag.js';
import { P, WHO, who, stu, GLASS, HD, pop, sized, bob, blink, gearing, en, LIGHT, box3, blk } from './props.js';
import { on, SIZE, dist, EASE } from './cine.js';
import { sign, floor, planks, wall, light, motes, shaft, flame, hall, attic, street, sea, halo, tint, clip, bez, dots, rope, rng, basic, noSh } from './sets.js';

// 解说稿：一句一个镜头。gap 是这一句后面多留的空档（秒）：一个故事讲完停 1.3，一章讲完停 1.9。
const SCRIPT = [
  /* 0 */ { text: '“白天受诅咒，夜晚受诅咒，躺下受诅咒，起身也受诅咒。”一六五六年，阿姆斯特丹的犹太会堂，把一个二十三岁的年轻人赶出了门。' },
  /* 1 */ { text: '谁也不许跟他说话，不许读他写的字，不许走到离他两米以内。他叫斯宾诺莎。', gap: 4.5 },
  /* 2 */ { text: '据说还有人在剧院门口捅了他一刀，只划破了外套。这件破外套，他留了一辈子。他靠磨镜片过日子，海德堡大学请他当教授，他也不去，怕说话不自由。', gap: 1.0 },
  /* 3 */ { text: '他到底说了什么，这么招人恨？上一讲，笛卡尔把世界劈成两半：会思考的心，占地方的身体，中间靠一个松果腺勉强缝着。' },
  /* 4 */ { text: '斯宾诺莎问：实体的意思，是不靠别人也能存在。那它凭什么有两个？只能有一个。他管它叫上帝，也叫自然。', gap: 1.0 },
  /* 5 */ { text: '万物都是它的样子，就像波浪都是海水。心和身也不是两样东西：同一件事，从里面看是思想，从外面看是身体。', gap: 1.0 },
  /* 6 */ { text: '工程师听着耳熟：笛卡尔是双写，一件事记两本账，早晚对不上。斯宾诺莎说，日志只有一份，心和身，是它的两个视图。', gap: 1.3 },
  /* 7 */ { text: '那自由呢？他说，一块被扔出去的石头，要是有意识，也会以为是自己想飞。一切都是必然的。自由不是挣脱它，是看懂它。', gap: 1.3 },
  /* 8 */ { text: '我有个疑问：先把世界定义成包含一切，它当然就是一体。换个定义，不就换个答案？那哲学还有没有对错？' },
  /* 9 */ { text: '有。看三条：前提打不打架，推论走不走得通，能不能解释眼前的世界。站得住的，才叫一套哲学。', gap: 1.9 },
  /* 10 */ { text: '一六七六年，海牙。一个戴大假发的德国人，爬上了斯宾诺莎的阁楼，两个人谈了好几天。他叫莱布尼茨，外交官，也是数学家。' },
  /* 11 */ { text: '他相信，好的符号能替人思考。今天微积分的写法，就是他那一套。为了谁先发明，他跟牛顿吵到死。他还想造一台推理机器：别吵了，坐下来算一算。' },
  /* 12 */ { text: '他用零和一写出所有的数。后来有人寄给他一张伏羲六十四卦图。他一看，阴爻阳爻，排的正是二进制。', gap: 1.3 },
  /* 13 */ { text: '世界在他眼里，也是一台算好的机器。可他的零件和斯宾诺莎正相反：不是只有一个，是有无数个。每一个，都叫单子。' },
  /* 14 */ { text: '单子没有窗户，谁也影响不了谁。那世界为什么这么整齐？因为上帝造它们的时候，早把每一个的程序写好了。像两座一开始就调准的钟，各走各的，永远同时敲响。', gap: 1.3 },
  /* 15 */ { text: '工程师管这叫无共享架构：各跑各的，不碰同一块内存。莱布尼茨更彻底，连消息都不发，全靠事先写好的协议。' },
  /* 16 */ { text: '我不服气：上帝的设定，不也是一种交互吗？他会说，那不是互相推，只是出自同一个设计师。照这么算，我问一句，你答一句，也是早就排好的。', gap: 1.9 },
  /* 17 */ { text: '这就通向了拉普拉斯妖：谁要是知道每个粒子的位置和速度，就能算出全部的过去和未来。斯宾诺莎的必然，莱布尼茨的和谐，走的是同一条线。' },
  /* 18 */ { text: '顺着这条线往回找，第一下是谁推的？亚里士多德说，是不动的推动者。后来的人，把这个位置给了上帝。' },
  /* 19 */ { text: '那我还剩多少自由？莱布尼茨说，按自己的本性行动，就是自由。可要是连本性也是写好的呢？', gap: 1.9 },
  /* 20 */ { text: '他还有一条铁律：任何事发生，都有它的理由，这叫充足理由律。系统出了异常却查不到原因，那是监控没做够。' },
  /* 21 */ { text: '顺着它往下推：上帝偏偏选了这个世界，一定有理由。上帝全知全善，所以这就是所有可能的世界里，最好的一个。', gap: 0.8 },
  /* 22 */ { text: '一七五五年，里斯本大地震，几万人死去。伏尔泰写了本小说，里面有位博士，站在废墟里还说：一切都是最好的安排。', gap: 1.0 },
  /* 23 */ { text: '莱布尼茨本人没这么天真，可这个坑是真的：把解释现状，偷换成证明现状合理。就像有人说，咱们现在的架构，已经是最优解。', gap: 1.3 },
  /* 24 */ { text: '一个说，世界是一个整体。一个说，世界是无数个体。两座楼都盖得漂亮，也都只靠推理，没怎么问过眼睛和耳朵。', gap: 1.0 },
  /* 25 */ { text: '下一讲，经验主义来敲门：洛克、贝克莱、休谟。他们要问的是地基：离开感官，我们到底知道什么？', gap: 4.3 },
];
const voice = await fetch('timing.json').then(r => r.ok ? r.json() : null).catch(() => null);
// 场景里的 τ 是按“这句话说到第几个字”的比例写的；有配音时用 timing.json 里每小段的起止把它换算成秒（engine.js 的 w）
if (voice && voice.w) SCRIPT.forEach((l, i) => { l.w = voice.w[i]; });
setScript(SCRIPT, voice && voice.durs);
card(1, 4.4, '<h1>斯宾诺莎与莱布尼茨</h1><h2>世界是一个，还是无数个</h2><div class="seal">《思想的力量》· 第 9 讲</div>');
card(25, 4.2, '<h1 style="font-size:9vh">下一讲 · 洛克、贝克莱、休谟</h1><h2>《思想的力量》· 第 9 讲完</h2>');

const TERM = (x, y, zh, enx, dark, s0 = 60) => T(x, y, zh, { s: s0, f: dark ? LIGHT : C.ink, halo: dark ? '#15131a' : C.bg }) + T(x, y + s0 * 0.98, enx, { s: 38, f: dark ? '#f0d9a0' : C.soft, it: 1, halo: dark ? '#15131a' : C.bg });
const spi = (s, keys, sc = 1.5, over) => who(s, 'spinoza', sc, keys, over);
const lei = (s, keys, sc = 1.5, over) => { const a = who(s, 'leibniz', sc, keys, over); a.o.head.add(P.bigwig()); return a; };
const VOID = { lit: 'void' };

// ───── 一　被赶出门的人 ─────
const C1 = '一　被赶出门的人', C2 = '二　只有一个', C3 = '三　没有窗户', C4 = '四　谁在推', C5 = '五　最好的世界';
// 0：会堂。蜡烛一支支灭掉
scene(0, 0, { chap: C1, lit: 'candle', build(s) {
  hall(s);
  const cs = [[-1.75, 0.7, -5.4, 0.13], [1.75, 0.7, -5.4, 0.24], [-3.6, 0, -2.6, 0.33], [3.6, 0, -2.6, 0.42], [-3.8, 0, 1.6, 0.5], [3.8, 0, 1.6, 0.56]];
  cs.forEach(([x, y, z, off], i) => { let L = null; if (i < 4) { L = light(s, 0xffa850, 16, x, y + 2.3, z); L.userData.I = i < 2 ? 15 : 11; } s.prop(P.candle(1.5), x, y, z, 1, 0, flame(off, i * 1.7, L)); });
  const rab = who(s, 'rabbi', 1.6, [[0, 0, -6.6, 0, 'talk', { y: 0.6, m: 'angry' }], [0.44, 0, -6.6, 0, 'point', { y: 0.6, m: 'angry' }]]);
  for (let i = 0; i < 12; i++) { const sx = i % 2 ? 1 : -1, z = -3.6 + Math.floor(i / 2) * 1.55, x = sx * (2.7 + (i % 3) * 0.55); who(s, 'elder', 1.35 + (i % 4) * 0.06, [[0, x, z, -sx * 60, 'idle', {}], [0.46 + i * 0.012, x, z, -sx * 90, 'idle'], [0.74 + (i % 4) * 0.02, x, z, sx * 90, 'idle']], i % 3 === 0 ? { beard: 'longw' } : i % 3 === 1 ? { beard: null } : {}); }
  const sp = spi(s, [[0, 0, 0.6, 180, 'idle', { m: 'sad' }], [0.70, 0, 0.6, 180, 'idle', { m: 'sad' }], [0.74, 0, 0.6, 360, 'walk'], [1.0, 0, 8.4, 360, 'walk'], [1.4, 0, 13, 360, 'walk']], 1.45);
  shaft(s, 0, 5, 0.6, 0.5, 1.9, 10, 0, 0, 0.34, 0xa9bce8);
  // 大门：外面是白天
  wall(s, 10, 13, -6.6, 12.5, 0, 0x84745e); wall(s, 10, 13, 6.6, 12.5, 0, 0x84745e); s.prop(build(b => b.box(0x84745e, 3.4, 6, 0.3, 0, 0, 0)), 0, 10, 12.5);
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(9, 12), basic(0xfff3d8, { fog: false })); sky.position.set(0, 5, 14.5); sky.rotation.y = Math.PI; s.g.add(sky);
  const door = (sx) => { const g = new THREE.Group(); g.add(build(b => b.box(0x4a3020, 1.6, 6.8, 0.18, sx * -0.8, 3.4, 0).box(0x6a4a30, 1.2, 2.4, 0.24, sx * -0.8, 1.8, 0).box(0x6a4a30, 1.2, 2.4, 0.24, sx * -0.8, 4.9, 0))); s.prop(g, sx * 1.62, 0, 12.4, 1, 0, (tau, t, o) => { o.rotation.y = sx * 1.75 * sst(0.72, 0.84, tau); }); return g; }; door(1); door(-1);
  const DL = light(s, 0xfff0d0, 0, 0, 4, 11.5); s.props.push({ obj: DL, upd: (tau) => { DL.intensity = 70 * sst(0.73, 0.84, tau); } });
  s.sfx = { snuff: [0.13, 0.24, 0.33, 0.42] };
  return [
    // 烛火大特写，火一灭焦点落到后面念诅咒的人脸上
    { a: 0, e: 'lin', rack: [0.42, 0.62], k: [[0, { t: [-1.38, 2.78, -5.4], d: 3.1, az: 6, el: -4, fov: 30, fo: [-1.75, 2.8, -5.4], ap: 17, sh: [0.02, 0] }], [1, { t: [-1.1, 2.78, -5.4], d: 2.8, az: -2, el: -5, fov: 30, fo: [0, 2.8, -6.6], ap: 13 }]] },
    // 仰拍：从被诅咒者的高度往上看，慢慢倾斜着压过来
    { a: 0.15, e: 'lin', c0: on(rab, 'FS', 14, -15, { fov: 34, dy: 0.7, roll: -3, ap: 4 }), c1: on(rab, 'CU', 5, -20, { fov: 34, dy: 0.62, roll: -9, ap: 7, sh: [0, 0.05] }) },
    // 吊顶俯拍：他一个人站在一小块光里
    { a: 0.45, e: 'soft', c0: { t: [0, 0, -0.4], d: 25, az: 24, el: 64, fov: 34 }, c1: { t: [0, 0.6, 0.4], d: 15, az: 4, el: 47, fov: 34 } },
    // 从背后送他出门：剪影走进白光里
    { a: 0.715, e: 'soft', c0: { t: () => [0, 2.0, sp.o.fig.position.z], d: 5.4, az: 186, el: -4, fov: 38, ap: 5 }, c1: { t: () => [0, 2.7, sp.o.fig.position.z], d: 9.5, az: 179, el: -3, fov: 38, ap: 4 } },
  ];
} });
// 1：街上，人群以他为圆心让开
scene(1, 1, { chap: C1, lit: 'gold', build(s) {
  street(s);
  const sp = spi(s, [[0, -9, 0, 90, 'walk', { m: 'sad', gy: -0.5 }], [0.70, 3.6, 0, 90, 'walk', { m: 'sad', gy: -0.5 }], [0.72, 3.9, 0, 90, 'idle', { m: 'sad', gy: -0.6 }], [0.84, 3.9, 0, 90, 'idle', { m: 'calm', gx: 0, gy: 0.2 }]], 1.45);
  const r = rng(21), cols = [0xb8604a, 0x4f7090, 0x8a7a5a, 0x3f7f76, 0x7a4e6a, 0xc9a45a, 0x5a5a62];
  for (let i = 0; i < 26; i++) { const x0 = -8 + r() * 17, z0 = (r() - 0.5) * 9.4, ph = r(); const a = who(s, 'folk', 1.2 + r() * 0.3, [[0, x0, z0, r() * 360, 'idle']], { robe: cols[i % 7], trim: 0x4a4038, hat: i % 3 ? null : 'cap', hatc: 0x3a3230, hair: [0x4a3a2e, 0x8a6a48, 0x2e2824][i % 3], beard: i % 4 ? null : 'stub' });
    a.upd = (tau, t, o) => { const q = sp.o.fig.position, dx = x0 - q.x, dz = z0 - q.z || 0.01, d = Math.hypot(dx, dz), R0 = 3.9 + ph * 0.7, k = d < R0 ? R0 / d : 1; const zz = dz * k, ax = sst(0.44, 0.47, tau), lane = dx > -1 ? 2.1 + ph * 1.4 : 0; o.fig.position.x = q.x + dx * k; o.fig.position.z = q.z + lerp(zz, Math.abs(zz) < lane ? Math.sign(zz || 1) * lane : zz, ax); if (tau > 0.79 && dx > -1.5 && zz > -1) o.fig.position.z = q.z + 6 + ph * 2; const near = clamp((R0 + 1.6 - d) / 1.6, 0, 1); const away = Math.atan2(dx, dz) * 57.3, mix = near * (tau > 0.4 ? 1 : 0.92); o.fig.rotation.y = lerp(ph * 360, away, mix) / 57.3; }; }
  // 地上的圈：两米
  const ring = s.prop(dots(Array.from({ length: 46 }, (_, i) => [Math.cos(i / 46 * 6.283) * 3.2, 0.07, Math.sin(i / 46 * 6.283) * 3.2]), 0.09, 0xb8452f), 0, 0, 0, 1, 0, (tau, t, o) => { o.visible = tau < 0.7; o.position.x = sp.o.fig.position.x; o.rotation.y = t * 0.12; });
  s.label('四腕尺 ≈ 两米', () => [sp.o.fig.position.x + 0.1, 0.1, 3.5], 0.1, 0.44, 'red');
  return [
    { a: 0, e: 'soft', c0: { t: () => [sp.o.fig.position.x + 1, 0, 0], d: 19, az: 0, el: 86, fov: 34 }, c1: { t: () => [sp.o.fig.position.x + 0.5, 0, 0.4], d: 25, az: 26, el: 79, fov: 34 } },
    // 长焦跟拍：他走过来，两边全是背影
    { a: 0.47, e: 'lin', shake: 0.35, c0: on(sp, 'MS', 90, 3, { fov: 13, ap: 13, sh: [0, 0.02] }), c1: on(sp, 'MCU', 96, 2, { fov: 13, ap: 15, sh: [0, 0.03] }) },
    { a: 0.80, e: 'out', c0: on(sp, 'MCU', 58, 6, { fov: 24, ap: 11, sh: [-0.12, 0.02] }), c1: on(sp, 'CU', 74, 2, { fov: 24, ap: 14, sh: [0, 0.04] }) },
  ];
} });
// 2：刀、外套、镜片、信
scene(2, 2, { chap: C1, lit: 'night', build(s) {
  // 剧院门口（x=0）
  floor(s, 0x6a6470, 60, 0, 0); wall(s, 30, 11, 0, -3, 0, 0x8a6f62);
  s.prop(build(b => b.box(0x3a2418, 3, 4.6, 0.2, 0, 2.3, 0).box(0xc9a45a, 3.5, 0.25, 0.6, 0, 4.8, 0.2).box(0xc9a45a, 0.25, 4.8, 0.4, -1.65, 2.4, 0.1).box(0xc9a45a, 0.25, 4.8, 0.4, 1.65, 2.4, 0.1).box(0x5a3a28, 1.2, 4, 0.26, -0.7, 2.1, 0).box(0x5a3a28, 1.2, 4, 0.26, 0.7, 2.1, 0)), 0, 0, -2.8);
  const sg = sign('剧 院', 3.4, 1.1, { bg: '#5a1f1a', fg: '#f2d79a', s: 0.75 }); sg.position.set(0, 5.7, -2.6); s.g.add(sg);
  const LL = light(s, 0xffb060, 34, 2.4, 4.4, -0.6); s.prop(P.lantern(), 2.4, 4.0, -1.6, 1.6);
  const cr = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), basic(0x000000)); // 占位，避免空引用
  const sp = spi(s, [[0, 0.2, -1.8, 20, 'walk'], [0.10, 1.6, 0.6, 60, 'walk'], [0.155, 2.2, 0.9, 70, 'idle', { m: 'up' }], [0.175, 1.75, 0.5, 200, 'crouch', { m: 'up' }], [0.3, 1.75, 0.5, 200, 'crouch', { m: 'up' }]], 1.45);
  who(s, 'assassin', 1.5, [[0, -6.4, 1.3, 90, 'crouch'], [0.05, -6.4, 1.3, 90, 'walk'], [0.12, -1.6, 1.3, 100, 'run'], [0.155, 0.1, 1.1, 95, 'throw'], [0.2, 0.5, 1.1, 95, 'guard'], [0.24, -3, 2, -90, 'run'], [0.3, -9, 3, -90, 'run']], { wp: 'sabre' });
  // 墙上先爬过来的影子
  const shg = new THREE.Group(); { const a = build(b => b.sph(0x1a1218, 0.52, 0, 1.6, 0).cyl(0x1a1218, 0.3, 0.62, 1.4, 0, 0.7, 0).box(0x1a1218, 0.2, 1.0, 0.2, 0.75, 1.5, 0, [0, 0, -0.5]).box(0x1a1218, 0.09, 0.9, 0.1, 1.15, 2.3, 0, [0, 0, -0.35]), null); a.material = basic(0x2c1c22, { transparent: true, opacity: 0.8 }); shg.add(noSh(a)); }
  s.prop(shg, -6, 0, -2.8, 1, 0, (tau, t, o) => { const k = sst(0.0, 0.13, tau); o.position.x = lerp(-7, -2.6, k); o.scale.set(1.3 + k * 1.3, 1.3 + k * 1.5, 0.02); o.visible = tau < 0.17; });
  // 外套（x=60）：挂在钉子上，一道口子透着光
  const X1 = 60; wall(s, 16, 9, X1, -1.4, 0, 0x7a6a58);
  const cloak = new THREE.Group(); { const pts = [[0.36, 0], [0.55, -0.12], [0.86, -0.42], [1.0, -0.8], [1.1, -1.8], [1.28, -3.0]].map(([r, y]) => new THREE.Vector2(r, y)).reverse(), g0 = new THREE.LatheGeometry(pts, 72), P0 = g0.attributes.position; for (let i = 0; i < P0.count; i++) { const x = P0.getX(i), y = P0.getY(i), z = P0.getZ(i), a = Math.atan2(z, x), f = 1 + 0.09 * Math.sin(a * 11) * clamp(-y / 1.2, 0, 1); P0.setXYZ(i, x * f, y, z * f * 0.42); } g0.computeVertexNormals(); const m = new THREE.Mesh(g0, new THREE.MeshLambertMaterial({ color: 0x7a4632, side: THREE.DoubleSide })); m.position.y = 4.1; m.castShadow = true; cloak.add(m); cloak.add(build(b => b.cyl(0x6a2f22, 0.42, 0.38, 0.3, 0, 4.2, 0, null, 20).cyl(0x7a5a40, 0.05, 0.05, 0.5, 0, 4.42, -0.25, [1.571, 0, 0]).sph(GOLD, 0.09, 0, 4.05, 0.3))); }
  s.prop(cloak, X1, 0, -0.9, 1, 0, (tau, t, o) => { o.rotation.z = Math.sin(t * 0.9) * 0.02; });
  const slit = new THREE.Mesh(new THREE.CircleGeometry(0.5, 3), basic(0xffe2a0, { fog: false })); { const sh = new THREE.Shape(); sh.moveTo(0, 0.62); sh.quadraticCurveTo(0.13, 0, 0.03, -0.62); sh.quadraticCurveTo(-0.15, 0, 0, 0.62); slit.geometry = new THREE.ShapeGeometry(sh, 16); } slit.position.set(X1 + 0.18, 2.55, -0.33); slit.rotation.z = -0.35; s.g.add(slit);
  const L2 = light(s, 0xffc070, 14, X1 + 1.8, 4.2, 2);
  // 阁楼（x=100）：磨镜片
  const X2 = 100; attic(s, X2); const DZ = 0.2;
  s.prop(P.desk(), X2, 0, DZ + 0.4, 1.0); const gr = s.prop(P.grinder(), X2 - 0.2, 2.15, DZ + 0.75, 0.9, 0, (tau, t, o) => { o.userData.w.rotation.z = t * 5; });
  s.prop(build(b => b.box(0x5a4030, 0.14, 0.9, 0.14, -0.2, 0, 0).box(0x5a4030, 1.0, 0.12, 0.6, -0.2, -0.4, 0)), X2, 1.6, DZ + 0.6, 1, 0, (tau, t, o) => { o.visible = tau < 0.6 || tau > 0.8; });
  s.prop(P.book(0x7a4e6a, 0.8), X2 + 1.0, 1.22, DZ + 0.4, 1, 0.3); s.prop(P.pile(3), X2 + 1.1, 1.22, DZ - 0.1, 0.8);
  const sp2 = spi(s, [[0, X2 - 0.2, DZ - 0.75, 0, 'write', { m: 'flat', gy: -0.8 }], [0.60, X2 - 0.2, DZ - 0.75, 0, 'hold', { m: 'up', gy: -0.4 }], [0.8, X2 - 0.2, DZ - 0.75, 0, 'write', { m: 'calm', gy: -0.8 }]], 1.45);
  const dust = s.prop(dots(Array.from({ length: 26 }, (_, i) => [0, 0, 0]), 0.022, 0xf6efdc), X2 - 0.2, 2.15, DZ + 0.8, 1, 0, (tau, t, o) => { o.visible = tau < 0.6; o.children.forEach((q, i) => { const k = (t * 1.6 + i * 0.137) % 1, a = -0.5 - (i * 0.618 % 1) * 1.1; q.position.set(0.8 * Math.cos(a) + k * 1.3 * Math.cos(a - 1.2), 0.8 * Math.sin(a) + k * 1.0 * Math.sin(a - 1.2) - k * k * 0.8, 0.1 + (i % 5) * 0.06 * k); }); });
  const letter = s.prop(build(b => b.box(0xf6efdc, 0.95, 0.66, 0.02, 0, 0, 0).cyl(0xb8352a, 0.09, 0.09, 0.03, 0.28, -0.18, 0.02, [1.571, 0, 0])), X2 - 0.2, 1.9, DZ + 0.35, 1, 0, (tau, t, o) => { const k = sst(0.79, 0.84, tau); o.visible = tau > 0.6; o.position.set(X2 - 0.2 + k * 1.3, 2.05 - k * 0.75, DZ + 0.32 + k * 0.1); o.rotation.x = -0.35 - k * 1.2; });
  gr.userData.hide = 1; s.props.push({ obj: gr, upd: (tau) => { gr.visible = tau < 0.6 || tau > 0.8; } });
  // 窗外（同一间屋子，从窗子外面看进去）
  return [
    // 影子先到
    { a: 0, lit: 'night', e: 'soft', shake: 0.4, c0: { t: [-0.6, 2.7, -1.5], d: 13, az: 16, el: 1, fov: 34 }, c1: { t: [0.6, 2.3, 0], d: 8.6, az: 26, el: -3, fov: 34, roll: 3 } },
    { a: 0.135, lit: 'night', e: 'out', kick: [0.165], kickA: 2.2, shake: 1.2, c0: { t: [0.6, 1.9, 0.9], d: 6.2, az: 8, el: -8, fov: 40, roll: 6, ap: 2 }, c1: { t: [1.0, 1.75, 0.8], d: 5.0, az: -6, el: -10, fov: 40, roll: 11, ap: 2 } },
    // 外套上的口子，一直推进光里
    { a: 0.275, lit: 'room', e: 'in', c0: { t: [X1, 2.75, -0.8], d: 7.4, az: 20, el: 3, fov: 32, ap: 2 }, c1: { t: [X1 + 0.18, 2.55, -0.33], d: 0.95, az: 3, el: 0, fov: 32, ap: 5 } },
    // 口子的光接镜片的光：从镜片里拉出来，绕到人
    { a: 0.455, lit: 'room', e: 'soft', rack: [0.35, 0.7], c0: { t: [X2 - 0.2, 2.15, DZ + 0.8], d: 1.25, az: -4, el: 0, fov: 34, ap: 8, fo: [X2 - 0.2, 2.15, DZ + 0.9] }, c1: { t: [X2 - 0.1, 2.2, DZ], d: 5.6, az: -34, el: 7, fov: 34, ap: 8, fo: [X2 - 0.2, 2.2, DZ - 0.4] } },
    { a: 0.615, lit: 'room', e: 'soft', c0: { t: [X2 - 0.2, 2.35, DZ], d: 4.3, az: 24, el: 12, fov: 32, ap: 6 }, c1: { t: [X2, 2.2, DZ], d: 4.0, az: 34, el: 9, fov: 32, ap: 8 } },
    // 从书架这头往回看，越拉越远，屋子小小的，可是他的
    { a: 0.81, lit: 'room', e: 'lin', c0: { t: [X2 - 0.3, 1.9, -0.5], d: 8, az: 34, el: 12, fov: 34, ap: 3 }, c1: { t: [X2 - 0.2, 2.6, -1.4], d: 15.5, az: 14, el: 20, fov: 34 } },
  ];
} });
// 3：劈成两半的世界
const halfWorld = (side, c1, c2) => { const g = new THREE.Group(); const R0 = 4; g.add(build(b => {}, null)); const m1 = new THREE.Mesh(new THREE.SphereGeometry(R0, 48, 32, side > 0 ? -Math.PI / 2 + Math.PI : -Math.PI / 2, Math.PI), new THREE.MeshLambertMaterial({ color: c1 })); m1.castShadow = true; g.add(m1); const f = new THREE.Mesh(new THREE.CircleGeometry(R0, 48), new THREE.MeshLambertMaterial({ color: c2, side: THREE.DoubleSide })); f.rotation.y = Math.PI / 2; g.add(f); for (let i = 1; i < 4; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(R0 * i / 4, 0.05, 8, 60), basic(0xffffff, { transparent: true, opacity: 0.22 })); r.rotation.y = Math.PI / 2; g.add(r); } return g; };
scene(3, 3, { chap: C1, lit: 'void', build(s) {
  attic(s, 60, { night: 1 }); const sp = spi(s, [[0, 60, 0.6, 0, 'talk', { m: 'up' }]], 1.5); const L = light(s, 0xffb870, 22, 61.6, 3.2, 3);
  const gap = tau => 0.12 + 1.5 * sst(0.34, 0.44, tau);
  const A = s.prop(halfWorld(-1, 0xbcd3e6, 0x9fbdd8), 0, 0, 0, 1, 0, (tau, t, o) => { o.position.x = -gap(tau); o.rotation.z = Math.sin(t * 0.5) * 0.02; }), Bw = s.prop(halfWorld(1, 0xc08a5a, 0x9a6a44), 0, 0, 0, 1, 0, (tau, t, o) => { o.position.x = gap(tau); o.rotation.z = -Math.sin(t * 0.5) * 0.02; });
  s.prop(P.ghost(0xf4f9ff), -2.6, 3.4, 0, 1.25, 0.3, (tau, t, o) => { o.position.x = -2.0 - gap(tau); o.position.y = 3.5 + Math.sin(t * 1.4) * 0.22; });
  s.prop(P.robot(), 2.6, 3.2, 0, 1.0, -0.3, (tau, t, o) => { gearing(tau, t, o); o.position.x = 1.9 + gap(tau); o.position.y = 3.35 + Math.abs(Math.sin(t * 2.4)) * 0.06; });
  // 中间那一针：松果腺，几根线拉得紧紧的
  const pin = s.prop(build(b => { b.sph(0xb8452f, 0.34, 0, 0, 0, 0.8, 1.15, 0.8); for (let i = 0; i < 14; i++) b.cone(0xd9643a, 0.09, 0.14, Math.sin(i * 2.4) * 0.22, 0.28 - i * 0.042, Math.cos(i * 2.4) * 0.22, [Math.cos(i * 2.4) * 1.2, 0, -Math.sin(i * 2.4) * 1.2]); }), 0, 2.6, 3.0, 1, 0, (tau, t, o) => { o.rotation.z = Math.sin(t * 7) * 0.05 * sst(0.4, 0.5, tau); });
  const ths = []; for (let i = 0; i < 6; i++) for (const sx of [-1, 1]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1, 5), basic(0xf0d9a0)); s.g.add(m); ths.push([m, sx, i]); }
  s.props.push({ obj: pin, upd: (tau, t) => { const g = gap(tau); for (const [m, sx, i] of ths) { const y0 = 2.6 + (i - 2.5) * 0.09, y1 = 2.6 + (i - 2.5) * 0.3, z1 = 2.9 + (i % 2) * 0.12, a = new THREE.Vector3(sx * 0.2, y0, 3.0), b = new THREE.Vector3(sx * (g + 0.02), y1, z1 - 0.1), d = b.clone().sub(a), l = d.length(); m.position.copy(a).addScaledVector(d, 0.5); m.scale.y = l; m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); } } });
  who(s, 'descartes', 0.62, [[0, 0, 3.02, 0, 'pull', { y: 2.98, m: 'sad' }]]);
  s.label('心 <i>mind</i>', [-4.4, 5.9, 0], 0.46, 0.76, 'teal'); s.label('身 <i>body</i>', [4.5, 7.3, 0], 0.66, 0.78, '');
  s.dia(T(1180, 330, '松果腺', { s: 58, f: LIGHT, halo: '#15131a' }) + T(1180, 388, 'pineal gland', { s: 36, f: '#f0d9a0', it: 1, halo: '#15131a' }), 0.8, 9);
  return [
    { a: 0, lit: 'candle', e: 'out', c0: on(sp, 'FS', 18, 3, { fov: 30, ap: 5 }), c1: on(sp, 'CU', 4, 0, { fov: 30, ap: 9, sh: [0, 0.04] }) },
    { a: 0.235, e: 'soft', kick: [0.345], kickA: 1.4, c0: { t: [0, 0.4, 0], d: 24, az: -34, el: 46, fov: 32 }, c1: { t: [0, 2.0, 0], d: 19, az: -4, el: 13, fov: 32 } },
    { a: 0.52, e: 'soft', c0: { t: [-4.2, 4.6, 0], d: 11, az: -24, el: 6, fov: 34 }, c1: { t: [4.4, 4.8, 0], d: 11.5, az: 20, el: 6, fov: 34 } },
    { a: 0.76, e: 'out', c0: { t: [0, 2.8, 2.6], d: 11, az: 10, el: 14, fov: 32, ap: 3 }, c1: { t: [0.45, 2.92, 3.0], d: 3.6, az: -10, el: 5, fov: 32, ap: 7 } },
  ];
} });

// ───── 二　只有一个 ─────
// 4：把两半推回一个
scene(4, 4, { chap: C2, lit: 'void', build(s) {
  const gap = tau => 0.02 + 2.4 * (1 - sst(0.46, 0.565, tau)), join = 0.565;
  const A = s.prop(halfWorld(-1, 0xbcd3e6, 0x9fbdd8), 0, 4.2, 0, 1, 0, (tau, t, o) => { o.position.x = -gap(tau); o.visible = tau < join; }), Bw = s.prop(halfWorld(1, 0xc08a5a, 0x9a6a44), 0, 4.2, 0, 1, 0, (tau, t, o) => { o.position.x = gap(tau); o.visible = tau < join; });
  const W = s.prop(P.globe(0, 4), 0, 4.2, 0, 1, 0, (tau, t, o) => { o.visible = tau >= join; const k = sst(join, join + 0.05, tau); o.scale.setScalar(1 + 0.09 * Math.sin(k * 3.14)); o.rotation.y = t * 0.16; });
  const fl = new THREE.Mesh(new THREE.TorusGeometry(4.2, 0.07, 10, 90), basic(0xfff0c0, { transparent: true })); s.prop(fl, 0, 4.2, 0, 1, 0, (tau, t, o) => { const k = clamp((tau - join) / 0.1, 0, 1); o.visible = k > 0 && k < 1; o.scale.setScalar(1 + k * 2.2); fl.material.opacity = 1 - k; });
  const gr = new THREE.Mesh(new THREE.CircleGeometry(40, 60), new THREE.MeshLambertMaterial({ color: 0x3a3b48 })); gr.rotation.x = -Math.PI / 2; gr.position.y = -0.5; gr.receiveShadow = true; s.g.add(gr);
  const sp = spi(s, [[0, 0, 6.4, 180, 'think', { y: -0.5 }], [0.16, 0, 6.4, 180, 'lookup', { y: -0.5 }], [0.44, 0, 6.4, 180, 'push', { y: -0.5 }], [0.57, 0, 6.4, 180, 'cheer', { y: -0.5 }], [0.7, 0, 6.4, 180, 'lookup', { y: -0.5 }]], 1.4);
  const sun = halo(15, 0xffc070, 0.9), sun2 = halo(30, 0xff9a50, 0.45); for (const [q, z] of [[sun, -7], [sun2, -8]]) s.prop(q, 0, 4.2, z, 1, 0, (tau, t, o) => { const k = sst(0.66, 0.9, tau); o.visible = k > 0.01; o.material.opacity = k * (o === sun ? 0.95 : 0.5); });
  for (const [mk1, x] of [[() => P.ghost(0xf4f9ff), -0.75], [() => P.robot(), 0.85]]) s.prop(mk1(), x, 8.15, 0, x < 0 ? 0.9 : 0.72, x < 0 ? 0.5 : -0.4, (tau, t, o) => { if (x > 0) gearing(tau, t, o); o.visible = tau > join; o.position.y = 8.12 + Math.abs(Math.sin(t * 2.6 + x)) * 0.14; });
  s.dia(TERM(800, 230, '实体', 'substance', 1, 66), 0.1, 0.42);
  s.dia(T(800, 92, 'Deus sive Natura', { s: 66, f: '#ffe7ae', it: 1, halo: '#1a1418' }), 0.72, 9);
  return [
    // 从他肩后低低地仰上去
    { a: 0, e: 'lin', c0: { t: [0, 1.7, 4], d: 9.0, az: 10, el: 2, fov: 40, sh: [0, 0.0] }, c1: { t: [0, 2.6, 2], d: 13.5, az: -7, el: 1, fov: 40 } },
    { a: 0.42, e: 'io', kick: [0.565], kickA: 1.8, c0: { t: [0, 4.2, 0], d: 15, az: -58, el: 24, fov: 34 }, c1: { t: [0, 4.2, 0], d: 14.5, az: -14, el: 10, fov: 34 } },
    // 合上之后镜头不停，接着绕，太阳从后面升起来
    { a: 0.62, e: 'soft', c0: { t: [0, 4.0, 0], d: 15, az: -14, el: 9, fov: 34 }, c1: { t: [0, 4.9, 0], d: 28, az: 8, el: 0, fov: 34, sh: [0, 0] } },
  ];
} });
// 5：一镜到底：浪、人、房子都是同一片海，最后绕着一个人转半圈
scene(5, 5, { chap: C2, lit: 'gold', build(s) {
  const { H } = sea(s, 0, 0, 120, 110);
  const water = new THREE.MeshLambertMaterial({ color: 0x7fb8c8 }), foam = new THREE.MeshLambertMaterial({ color: 0xd3ecec });
  const r = rng(15); const put = (o, x, z, k, dy = -0.35, ph = 0) => s.prop(o, x, 0, z, k, r() * 6.28, (tau, t, q) => { q.position.y = H(x, z, t) + dy * k + 0.35 * Math.sin(t * 0.55 + ph) - 0.1; q.rotation.z = Math.sin(t * 0.8 + ph) * 0.07; });
  const recolor = o => { o.traverse(m => { if (m.isMesh && m.material === MAT) m.material = water; }); return o; };
  const spots = [[-3.2, 3.5], [3.5, 1.5], [-6, -3], [6.5, -5], [0.5, -7], [-11, -8], [11, -10], [-2, -14], [6, -17], [-14, -17], [15, -20], [-7, -22], [1, -27], [10, -29], [-17, -30], [20, -12], [-21, -11], [-24, -24], [24, -28], [-10, 6], [10, 7]];
  spots.forEach(([x, z], i) => { if (i % 3 === 0) { const a = who(s, 'folk', 1.5, [[0, x, z, (i * 77) % 360 - 60, ['cheer', 'lookup', 'wave', 'idle'][i % 4]]], { robe: 0x7fb8c8 + i }); tint(a, water); a.upd = (tau, t, o) => { o.fig.position.y = H(x, z, t) - 0.45 + 0.35 * Math.sin(t * 0.55 + i); }; } else put(recolor(i % 3 === 1 ? P.house() : i % 2 ? pine(1.5) : P.canal(1, 5, 3)), x, z, i % 3 === 1 ? 1.5 : i % 2 ? 1.2 : 0.6, -0.4, i); });
  // 半边是光（思想）、半边是身体的同一个人
  const X = 0, Z = 12, py = t => H(X, Z, t) - 0.05;
  const pl = new THREE.Plane(new THREE.Vector3(-1, 0, 0), X), pr = new THREE.Plane(new THREE.Vector3(1, 0, 0), -X);
  const glow = new THREE.MeshBasicMaterial({ color: 0xffe9a8 });
  const kk = [[0, X, Z, 0, 'hold', { m: 'calm' }]];
  const a1 = spi(s, kk, 1.7), a2 = spi(s, kk, 1.7); clip(a1, pl); clip(a2, pr, glow); a2.ph = a1.ph; for (const a of [a1, a2]) a.upd = (tau, t, o) => { o.fig.position.y = py(t); };
  const thought = new THREE.Group(); for (let i = 0; i < 26; i++) { const q = new THREE.Mesh(new THREE.SphereGeometry(0.05 + (i % 3) * 0.025, 10, 8), basic(0xfff2c0)); thought.add(q); } s.prop(thought, X, 0, Z, 1, 0, (tau, t, o) => { o.position.y = py(t) + 1.7; o.children.forEach((q, i) => { const k = (t * 0.22 + i * 0.137) % 1, a = i * 2.4 + t * 0.4; q.position.set(0.25 + k * 2.4 * Math.abs(Math.cos(a)), 0.4 + k * 2.2 + Math.sin(a) * 0.4, Math.sin(a) * k * 1.4); q.scale.setScalar(Math.sin(k * 3.14)); }); });
  s.label('思想 <i>thought</i>', (tau, t) => [X + 1.7, py(t) + 4.0, Z], 0.62, 0.86, 'teal'); s.label('广延 <i>extension</i>', (tau, t) => [X - 1.7, py(t) + 4.0, Z], 0.86, 9, '');
  return [{ a: 0, e: 'soft', k: [
    [0, { t: [-1.6, 1.6, 2], d: 6.4, az: -26, el: 4, fov: 36, ap: 5 }],
    [0.2, { t: [0, 0.8, -6], d: 24, az: 6, el: 12, fov: 38 }],
    [0.42, { t: [0, 0, 0], d: 42, az: 24, el: 32, fov: 38 }],
    [0.6, { t: [X, 2.1, Z], d: 9.5, az: 74, el: 9, fov: 34, ap: 3 }],
    [0.78, { t: [X, 2.4, Z], d: 7.4, az: 46, el: 4, fov: 34, ap: 5 }],
    [1, { t: [X, 2.5, Z], d: 7.4, az: -58, el: 4, fov: 34, ap: 5 }]] }];
} });
// 6：双写，对一份日志
scene(6, 6, { chap: C2, lit: 'room', build(s) {
  planks(s, 26, 14, 0, 0); wall(s, 26, 9, 0, -4.4, 0, 0xa8b0a0);
  s.prop(P.desk(), -3.6, 0, 0.6, 1.1); s.prop(P.desk(), 3.6, 0, 0.6, 1.1);
  who(s, 'monk', 1.4, [[0, -3.6, -0.5, 0, 'write'], [0.36, -3.6, -0.5, 60, 'scratch']], { robe: 0xbcd3e6, hatc: 0x9fbdd8, trim: 0x7f9dbc }); who(s, 'monk', 1.4, [[0, 3.6, -0.5, 0, 'write'], [0.36, 3.6, -0.5, -60, 'scratch']], { robe: 0xc08a5a, hatc: 0x9a6a44, trim: 0x6a4a30 });
  s.prop(P.book(0x4f7090, 1.1), -3.6, 1.36, 0.8, 1.2); s.prop(P.book(0x9a5a3a, 1.1), 3.6, 1.36, 0.8, 1.2);
  // 墙上两块账板，数字往上跳，最后对不上
  for (const [x, c] of [[-3.6, 0x4f7090], [3.6, 0x9a5a3a]]) s.prop(build(b => b.box(0x3a2a20, 3.6, 2.4, 0.16, 0, 0, 0).box(0xf6efdc, 3.3, 2.1, 0.18, 0, 0, 0.02).box(c, 3.3, 0.5, 0.2, 0, 0.82, 0.02)), x, 5.3, -4.1);
  const num = tau => Math.min(9, 4 + Math.floor(tau / 0.055));
  const digits = side => { const ms = []; for (let n = 0; n < 10; n++) { const m = sign('第 ' + n + ' 笔', 3, 1.1, { s: 0.85, fg: '#2e2824' }); m.position.set(side * 3.6, 5.05, -3.95); s.g.add(m); ms.push(m); } const m6 = sign('第 7 笔', 3, 1.1, { s: 0.85, fg: '#b8452f' }); m6.position.set(side * 3.6, 5.05, -3.95); m6.visible = false; s.g.add(m6); return [ms, m6]; };
  const [dl] = digits(-1), [dr, bad] = digits(1); s.props.push({ obj: bad, upd: (tau) => { const n = num(tau), n2 = tau > 0.17 ? 7 : n; dl.forEach((m, i) => { m.visible = i === n; }); dr.forEach((m, i) => { m.visible = i === n2 && tau < 0.3; }); bad.visible = tau >= 0.3; } });
  const eng = who(s, 'engineer', 1.45, [[0, 0, 1.6, 0, 'think', { gx: -0.8 }], [0.12, 0, 1.6, 0, 'think', { gx: 0.8 }], [0.24, 0, 1.6, 0, 'think', { gx: -0.8 }], [0.33, 0, 1.6, 0, 'scratch', { gx: 0.8, m: 'up' }]]);
  s.dia(TERM(800, 130, '双写', 'dual write', 1, 62), 0.275, 0.48);
  // 一份日志（z 方向的长卷，x=70）
  const X = 220; floor(s, 0xb9a88a, 90, X, 0); const log = build(b => { b.box(0xf6efdc, 3.4, 0.06, 64, 0, 0, 0); for (let i = 0; i < 64; i++) { const w = 1.2 + (i * 37 % 13) / 9; b.box(i % 7 === 3 ? 0xb8452f : 0x4a4038, w, 0.075, 0.13, -1.35 + w / 2, 0.005, -31 + i); b.box(0xd8b04a, 0.24, 0.08, 0.24, 1.35, 0.005, -31 + i); } }, null); log.receiveShadow = true; s.prop(log, X, 0.9, -10); s.prop(build(b => { for (let i = 0; i < 12; i++) b.box(0x5a4030, 0.2, 0.86, 0.2, -1.6, 0.43, -28 + i * 5).box(0x5a4030, 0.2, 0.86, 0.2, 1.6, 0.43, -28 + i * 5); b.box(0x7a5a40, 3.7, 0.12, 64, 0, 0.82, 0); }), X, 0, -10);
  const pen = s.prop((() => { const g = new THREE.Group(), sh = new THREE.Shape(); sh.moveTo(0, 0.45); sh.quadraticCurveTo(0.42, 0.9, 0.3, 2.0); sh.quadraticCurveTo(0.2, 2.5, 0, 2.7); sh.quadraticCurveTo(-0.2, 2.2, -0.24, 1.6); sh.quadraticCurveTo(-0.3, 0.9, 0, 0.45); const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.04, bevelEnabled: false }), new THREE.MeshLambertMaterial({ color: 0xf6f1e6 })); m.castShadow = true; g.add(m, build(b => b.cyl(0xd8c9a8, 0.02, 0.05, 2.5, 0, 1.3, 0.02).cone(INK, 0.06, 0.3, 0, 0.12, 0.02, [Math.PI, 0, 0]))); g.rotation.set(0.3, 0, -0.5); const w = new THREE.Group(); w.add(g); return w; })(), X, 1.0, 0, 1.2, 0, (tau, t, o) => { o.position.z = 14 - (t * 2.2 % 1000) % 0.001 - 34 * sst(0.45, 0.9, tau); o.position.x = X - 0.8 + Math.abs(Math.sin(t * 5)) * 1.4; });
  const frame = (x, c, ry) => { const g = new THREE.Group(); g.add(build(b => b.box(c, 5, 0.34, 0.34, 0, 5, 0).box(c, 5, 0.34, 0.34, 0, 0.9, 0).box(c, 0.34, 4.4, 0.34, -2.4, 2.95, 0).box(c, 0.34, 4.4, 0.34, 2.4, 2.95, 0).box(0x5a4030, 0.2, 1, 0.2, -1.8, 0.4, 0).box(0x5a4030, 0.2, 1, 0.2, 1.8, 0.4, 0))); const gl = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 3.9), basic(c, { transparent: true, opacity: 0.32, side: THREE.DoubleSide })); gl.position.y = 2.95; g.add(gl); s.prop(g, x, 0, -25, 1, ry); return g; };
  frame(X - 4.6, 0x6f9fc8, 0.42); frame(X + 4.6, 0xc9824a, -0.42);
  s.prop(P.ghost(0xf4f9ff), X - 4.4, 1.6, -24.4, 1.3, 0.42, (tau, t, o) => { o.position.y = 1.7 + Math.sin(t * 1.4) * 0.15; }); s.prop(P.robot(), X + 4.4, 1.0, -24.4, 1.05, -0.42, gearing);
  s.label('心', [X - 4.6, 5.9, -25], 0.8, 9, 'teal big'); s.label('身', [X + 4.6, 5.9, -25], 0.8, 9, 'big');
  s.dia(TERM(800, 92, '一份日志', 'event log', 0, 60), 0.56, 0.76);
  return [
    { a: 0, e: 'soft', c0: { t: [-3.6, 3.2, 0], d: 9, az: -18, el: 5, fov: 34 }, c1: { t: [3.4, 3.4, 0], d: 9, az: 14, el: 5, fov: 34 } },
    { a: 0.27, e: 'out', kick: [0.3], kickA: 0.7, c0: { t: [0, 3.0, 0], d: 14, az: 0, el: 6, fov: 34 }, c1: { t: [0, 3.2, 0], d: 11.6, az: 0, el: 2, fov: 34 } },
    // 贴着长卷往前飞
    { a: 0.485, lit: 'day', e: 'soft', k: [[0, { t: [X, 1.3, 7], d: 8, az: 8, el: 7, fov: 44, ap: 3 }], [0.55, { t: [X, 1.6, -13], d: 9, az: -4, el: 9, fov: 44, ap: 3 }], [1, { t: [X, 2.9, -25], d: 14.5, az: 0, el: 9, fov: 44 }]] },
  ];
} });
// 7：飞石
scene(7, 7, { chap: C2, lit: 'gold', build(s) {
  floor(s, 0xdcc9a0, 120, 0, 0); for (const [x, z, a, h, c] of [[-30, -26, 14, 7, 0x9fb59a], [-6, -34, 18, 10, 0x8aa694], [22, -28, 15, 8, 0xb5c4a8], [44, -22, 12, 6, 0x9fb59a], [-46, -20, 12, 6, 0xb5c4a8]]) s.prop(hill(a, h, c), x, -0.5, z);
  for (let i = 0; i < 16; i++) s.prop(pine(1.2 + (i % 3) * 0.4), -28 + i * 4, 0, -7 - (i * 5 % 7)); for (let i = 0; i < 7; i++) s.prop(P.house([0xc9523c, 0x4f7090, 0x9a7a52][i % 3]), -14 + i * 6, 0, -5.5 - (i % 2) * 2, 1.4, 0.2 * i);
  const A = [-18, 2.4, 0], M = [0, 21, 0], Z = [18, 0.5, 0], u = tau => clamp((tau - 0.17) / 0.66, 0, 1), pos = tau => bez(A, M, Z, u(tau));
  who(s, 'smith', 1.7, [[0, -19, 0, 90, 'guard'], [0.08, -19, 0, 90, 'throw'], [0.22, -19, 0, 90, 'lookup']]);
  const st = new THREE.Group(); { const g = new THREE.IcosahedronGeometry(0.92, 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), f = 1 + 0.1 * Math.sin(x * 4.1 + y * 2.7) + 0.08 * Math.sin(z * 5.3 - y * 3.1); p.setXYZ(i, x * f * 1.08, y * f * 0.92, z * f); } g.computeVertexNormals(); const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: 0xa39e90, flatShading: true })); m.castShadow = true; st.add(m); st.add(build(b => { for (const z of [-0.27, 0.27]) b.sph(0xfffdf6, 0.23, 0.78, 0.2, z, 0.7, 1.1, 1).sph(INK, 0.11, 0.93, 0.22, z * 0.92, 0.6, 1.1, 1).sph(0xffffff, 0.035, 1.0, 0.29, z * 0.92 + 0.03).sph(0xe8907c, 0.12, 0.8, -0.13, z * 1.85, 0.6, 0.8, 1); b.sph(0x8a3a2a, 0.1, 0.96, -0.16, 0, 0.5, 0.8, 1.2); })); st.rotation.y = -0.75; }
  const cape = build(b => b.box(0xb8452f, 1.5, 0.05, 1.0, -0.75, 0, 0).box(0xb8452f, 0.7, 0.05, 1.2, -1.6, 0, 0)); const stone = new THREE.Group(); stone.add(st); stone.add(cape); cape.position.set(-0.6, 0.35, 0);
  s.prop(stone, ...A, 1, 0, (tau, t, o) => { const p = pos(tau), q = bez(A, M, Z, Math.min(1, u(tau) + 0.02)), p0 = tau < 0.17 ? [-18.2, 3.6, 0] : p; o.position.set(...p0); o.rotation.z = u(tau) >= 0.98 ? -0.4 : Math.atan2(q[1] - p[1], q[0] - p[0]) * 0.8; cape.rotation.z = Math.sin(t * 13) * 0.13; cape.visible = u(tau) < 0.97; });
  // 早就画好的那条线
  const path = dots(Array.from({ length: 44 }, (_, i) => bez(A, M, Z, i / 43)), 0.13, 0xb8452f); s.prop(path, 0, 0, 0, 1, 0, (tau, t, o) => { o.visible = tau > 0.5; o.children.forEach((q, i) => { q.visible = i / 43 < sst(0.5, 0.62, tau) * 1.05; }); });
  s.prop(build(b => b.box(0xb8452f, 2.6, 0.06, 0.4, 0, 0.05, 0, [0, 0.785, 0]).box(0xb8452f, 2.6, 0.06, 0.4, 0, 0.05, 0, [0, -0.785, 0])), 18, 0, 0);
  const sp = spi(s, [[0, 21.2, 1.4, -80, 'scope', {}], [0.84, 21.2, 1.4, -60, 'hold', { m: 'calm' }]], 1.6);
  const lens = new THREE.Group(); lens.add(new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.07, 12, 48), basic(0x6a4a24))); lens.add(new THREE.Mesh(new THREE.CircleGeometry(0.6, 40), basic(0xcfeaf2, { transparent: true, opacity: 0.35, side: THREE.DoubleSide }))); lens.add(build(b => b.cyl(0x6a4a24, 0.06, 0.07, 0.7, 0, -0.95, 0))); s.prop(lens, 20.7, 2.0, 2.2, 1, -0.6);
  s.label('我想飞！', (tau) => { const p = pos(tau); return [p[0], p[1] + 1.9, p[2]]; }, 0.3, 0.5, 'say');
  s.dia(TERM(800, 150, '必然', 'necessity', 0, 64), 0.6, 0.8);
  const F = (dx = 0, dy = 0) => (tau) => { const p = pos(tau); return [p[0] + dx, p[1] + dy, p[2]]; };
  return [
    { a: 0, e: 'in', c0: { t: [-17.6, 2.6, 0], d: 8, az: 40, el: -6, fov: 40, ap: 2 }, c1: { t: F(0.6, 0.4), d: 8.5, az: 58, el: -13, fov: 46 } },
    // 跟着石头飞，绕着它转，背景唰唰地过
    { a: 0.215, e: 'soft', shake: 0.8, c0: { t: F(0.4, 0.3), d: 7.4, az: 74, el: -5, fov: 40, ap: 5, sh: [-0.05, -0.04] }, c1: { t: F(0.3, 0.5), d: 6.4, az: 8, el: 3, fov: 40, ap: 6, sh: [-0.05, -0.04] } },
    // 一下子退到很远：线早就画好了
    { a: 0.505, e: 'out', c0: { t: [2, 6.2, 0], d: 26, az: 2, el: 6, fov: 34 }, c1: { t: [0.5, 5.6, 0], d: 44, az: -5, el: 8, fov: 34 } },
    { a: 0.795, e: 'soft', kick: [0.832], kickA: 0.8, rack: [0.25, 0.7], c0: { t: [19.4, 1.9, 1], d: 7.6, az: 12, el: 6, fov: 32, ap: 9, fo: [18, 0.8, 0] }, c1: { t: [21.0, 1.95, 1.6], d: 4.4, az: -14, el: 2, fov: 32, ap: 10, fo: [21.2, 2, 1.8] } },
  ];
} });
// 8：我的疑问：圈越画越大
scene(8, 8, { chap: C2, lit: 'room', build(s) {
  attic(s, 0); planks(s, 60, 60, 0, 20, undefined, -0.02);
  const st = stu(s, [[0, 2.0, 2.4, -120, 'talk', { m: 'up' }], [0.13, 2.0, 2.4, -120, 'point', { m: 'up' }], [0.2, 2.0, 2.4, -100, 'idle'], [0.24, 0, 3.4, 0, 'dig', { gy: -0.8 }], [0.5, 0, 3.4, 0, 'cheer', { m: 'up' }], [0.56, 0, 3.4, 0, 'scratch', { m: 'flat' }], [0.8, 0, 3.4, 0, 'think', { m: 'sad', gy: 0.3 }]], 1.5);
  const sp = spi(s, [[0, -1.2, 0.6, 50, 'nod', { m: 'calm' }], [0.3, -1.2, 0.6, 20, 'idle', { m: 'up' }]], 1.5);
  // 三个越来越大的粉笔圈，最后把所有东西都圈进去
  const ring = (R0, a, b) => s.prop(dots(Array.from({ length: Math.round(R0 * 13) }, (_, i, n = Math.round(R0 * 13)) => { const g = i / n * 6.283; return [Math.sin(g) * R0 * (1 + 0.02 * Math.sin(g * 5)), 0.03, Math.cos(g) * R0]; }), 0.085, 0xfdf6e2), 0, 0, 2.2, 1, 0, (tau, t, o) => { const k = sst(a, b, tau); o.children.forEach((q, i) => { q.visible = i / o.children.length < k; }); });
  ring(2.6, 0.2, 0.31); ring(5.2, 0.31, 0.4); ring(9, 0.4, 0.49);
  for (const [x, z, k] of [[-6.6, 4, 0], [6.4, 5.4, 1], [-4, 8.6, 2], [3.6, 9, 3]]) s.prop([P.globe(0, 0.9), P.house(), P.robot(), P.oak()][k], x, k === 0 ? 0.95 : 0, z, k === 3 ? 0.8 : 1);
  return [
    // 过肩：从学生肩头看过去
    { a: 0, e: 'soft', c0: { t: [-0.4, 1.95, 1.0], d: 8.2, az: 41, el: 5, fov: 30, ap: 9, sh: [-0.08, 0.02], fo: [-1.2, 1.9, 0.6] }, c1: { t: [-0.4, 1.95, 1.2], d: 7.4, az: 32, el: 4, fov: 30, ap: 9, sh: [-0.08, 0.02], fo: [-1.2, 1.9, 0.6] } },
    // 头顶直升：圈跟着镜头一起变大
    { a: 0.19, e: 'soft', c0: { t: [0, 0, 3.0], d: 8, az: 0, el: 84, fov: 40 }, c1: { t: [0, 0, 2.4], d: 27, az: -22, el: 82, fov: 40 } },
    // 希区柯克变焦：人没动，背后的世界在变
    { a: 0.525, e: 'soft', zolly: 1, c0: on([0, 3.4], 'MCU', 0, 3, { fov: 13, ap: 6 }), c1: on([0, 3.4], 'MCU', 0, 3, { fov: 62, ap: 2 }) },
    { a: 0.78, e: 'soft', c0: on([0, 3.4], 'MS', 26, 14, { fov: 30, ap: 5 }), c1: on([0, 3.4], 'CU', 14, 8, { fov: 30, ap: 8, sh: [0, 0.04] }) },
  ];
} });
// 9：三段桥
scene(9, 9, { chap: C2, lit: 'gold', build(s) {
  floor(s, 0xd9c9a4, 120, 0, 0, -14);
  for (const [x, z, a, h] of [[-26, -24, 13, 16], [0, -34, 18, 20], [26, -26, 14, 17]]) s.prop(hill(a, h, 0x9fb59a), x, -14, z);
  const arch = x => { s.prop(build(b => { b.box(0xd9cbb0, 6.1, 0.5, 2.6, 0, -0.25, 0); for (let i = 0; i <= 12; i++) { const a = i / 12 * Math.PI, y = -3.2 + Math.sin(a) * 2.5; b.box(0xcbb998, 0.74, 0.62, 2.3, Math.cos(a) * -2.6, y, 0, [0, 0, Math.PI / 2 - a]); } b.box(0xcfc0a2, 0.9, 14, 2.4, -3.05, -7.2, 0).box(0xcfc0a2, 0.9, 14, 2.4, 3.05, -7.2, 0); for (const xx of [-2, -0.7, 0.7, 2]) b.box(0xc2b290, 0.6, 0.55, 0.3, xx, 0.27, -1.15); }), x, 0, 0); };
  [-6.1, 0, 6.1].forEach(arch); for (const sx of [-1, 1]) { s.prop(build(b => b.box(0xc2b290, 9, 14, 3.4, 0, -7.0, 0)), sx * 13.6, 0, 0); s.prop(pine(1.6), sx * 13, 0, -2); s.prop(pine(1.2), sx * 15, 0, -1.4); }
  const st = stu(s, [[0, -11, 0.2, 90, 'idle', { m: 'up' }], [0.17, -11, 0.2, 90, 'walk'], [0.72, 9.6, 0.2, 90, 'walk'], [0.78, 9.6, 0.2, 60, 'cheer', { m: 'up' }]], 1.45);
  const sp = spi(s, [[0, -9.6, 0.4, -40, 'nod', { m: 'calm' }], [0.15, -9.6, 0.4, 90, 'walk'], [0.70, 11.2, 0.4, 90, 'walk'], [0.76, 11.2, 0.4, -40, 'nod', { m: 'calm' }]], 1.45);
  [['自洽', -6.1, 0.24, 0x2f7d70], ['推得通', 0, 0.42, 0x4f7090], ['解释得了', 6.1, 0.58, 0xb8452f]].forEach(([n, x, t0, c]) => { const w = n.length * 0.95 + 0.6, m = sign(n, w, 1.3, { bg: '#fbf6ea', fg: '#2e2824', bd: '#' + c.toString(16), s: 0.8 }); const g = new THREE.Group(); g.add(m); m.position.set(0, 0.7, 0.03); g.add(build(b => b.box(0x6a5240, 0.14, 2.2, 0.1, 0, -0.9, -0.08))); s.prop(sized(g, 1), x, 2.7, -1.5, 1, 0, pop(t0, t0 + 0.05)); });
  return [
    { a: 0, e: 'out', c0: on(sp, 'MS', -16, 4, { fov: 26, ap: 8 }), c1: on(sp, 'CU', -34, 2, { fov: 26, ap: 10, sh: [0, 0.04] }) },
    // 平行跟拍，走一段立一块牌子
    { a: 0.165, e: 'lin', c0: { t: () => [st.o.fig.position.x + 2.2, 1.5, 0], d: 13.5, az: -22, el: 7, fov: 34 }, c1: { t: () => [st.o.fig.position.x + 0.6, 1.1, 0], d: 16.5, az: 16, el: 3, fov: 34 } },
    // 从桥底下仰上去：这桥站得住
    { a: 0.70, e: 'soft', c0: { t: [6, -2.4, 0], d: 19, az: -26, el: -14, fov: 40 }, c1: { t: [2, -1.6, 0], d: 34, az: -6, el: 3, fov: 38 } },
  ];
} });
// ───── 三　没有窗户：机位锁死，左右对称，一拍一切 ─────
const cellBox = (w, h, d, c = 0xb79a72) => build(b => { b.box(c, w + 0.3, 0.2, d, 0, -0.1, 0).box(c, w + 0.3, 0.2, d, 0, h + 0.1, 0).box(c, 0.2, h, d, -w / 2 - 0.05, h / 2, 0).box(c, 0.2, h, d, w / 2 + 0.05, h / 2, 0).box(0xe9d9b4, w, h, 0.1, 0, h / 2, -d / 2 + 0.05); });
// 10：海牙的夜，爬楼梯，烛光
scene(10, 10, { chap: C3, lit: 'night', build(s) {
  street(s, 0, { c: 0x8a8f9c });
  const lit1 = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.1), basic(0xffd27a, { fog: false })); lit1.position.set(0, 7.55, -7.55); s.g.add(lit1); const hw = halo(2.4, 0xffb050, 0.7); hw.position.set(0, 7.55, -7.3); s.g.add(hw);
  s.prop(build(b => b.box(0x4a3a30, 0.08, 1.2, 0.1, 0, 0, 0).box(0x4a3a30, 1.0, 0.08, 0.1, 0, 0, 0).box(0xe9e2d0, 1.2, 0.14, 0.24, 0, -0.62, 0.05)), 0, 7.55, -7.48);
  lei(s, [[0, -6, -4.6, 90, 'walk'], [0.27, 0.2, -5.2, 90, 'walk']], 1.6);
  const Ln = light(s, 0xffb060, 26, 3.4, 4, -5); s.prop(P.lantern(), 3.4, 3.7, -7.6, 1.7);
  // 楼梯
  const X = 60, NS = 13; for (let i = 0; i < NS; i++) s.prop(build(b => b.box(i % 2 ? 0x7a5c42 : 0x6e5239, 3.4, 0.5, 1.02, 0, 0, 0)), X, i * 0.5 - 0.25, -i * 1.0); s.prop(build(b => b.box(0x6e5239, 3.4, 0.5, 6, 0, 0, 0)), X, NS * 0.5 - 0.25, -NS - 2.5); wall(s, 30, 22, X - 1.9, -6, 1.571, 0x8f7f68, -6); wall(s, 30, 22, X + 1.9, -6, -1.571, 0x84745e, -6); wall(s, 8, 20, X, 3, Math.PI, 0x5a4c40, -8); s.prop(build(b => b.box(0x5a4030, 3.6, 0.3, 4, 0, 0, 0)), X, -0.4, 2);
  const c2 = lei(s, [[0, X, 0.6, 180, 'walk', { m: 'up' }], [0.27, X, 0.2, 180, 'walk', { m: 'up', gy: 0.5 }], [0.5, X, -9.4, 180, 'walk', { m: 'up' }]], 1.5); c2.upd = (tau, t, o) => { const z = o.fig.position.z; o.fig.position.y = clamp(-z * 0.5 + 0.1, 0, NS * 0.5) + Math.abs(Math.sin(t * 8)) * 0.05; }; c2.o.fig.children[0] && 0;
  const LS = light(s, 0xffb870, 40, X + 0.6, 10.5, -11.5);
  const c3 = s.prop(P.candle(0.4), X + 1.3, 6.5, -13.2, 1.3, 0, flame(99, 1));
  // 阁楼对谈
  const A = 120; attic(s, A, { night: 1 }); s.prop(P.table(), A, 0, 0, 1.25); s.prop(P.candle(0.35), A, 1.08, 0.1, 1.2, 0, flame(99, 0, (() => { const L = light(s, 0xffb060, 26, A, 2.6, 0.9); L.userData.I = 26; return L; })()));
  s.prop(P.pile(4), A - 1.05, 1.08, 0.15, 0.8); s.prop(P.book(0x4f7090, 0.8), A + 1.0, 1.08, 0.35, 1, 0.4);
  spi(s, [[0, A - 2.7, 0, 84, 'talk', { m: 'calm' }], [0.575, A - 2.7, 0, 84, 'nod', { m: 'calm' }]], 1.5); const L3 = lei(s, [[0, A + 2.7, 0, -84, 'nod', { m: 'up' }], [0.56, A + 2.7, 0, -84, 'talk', { m: 'up' }], [0.655, A + 2.7, 0, 0, 'hold', { m: 'calm' }]], 1.5);
  s.dia(T(400, 330, 'Gottfried Leibniz', { s: 62, f: LIGHT, it: 1, halo: '#15131a' }), 0.68, 9);
  return [
    { a: 0, lit: 'night', e: 'io', c0: { t: [-3.5, 1.6, -7], d: 13, az: 12, el: 2, fov: 36 }, c1: { t: [0, 7.3, -7.8], d: 7.5, az: 2, el: -4, fov: 36 } },
    // 从楼顶往下看：先看见一顶假发上来
    { a: 0.27, lit: 'candle', e: 'lin', c0: { t: [X, 3.6, -6.2], d: 9.5, az: 180, el: 40, fov: 40 }, c1: { t: [X, 5.3, -9.2], d: 7.0, az: 180, el: 25, fov: 40, ap: 4 } },
    { a: 0.455, lit: 'candle', e: 'lin', c0: { t: [A, 2.0, 0], d: 9.6, az: -9, el: 5, fov: 30, ap: 3 }, c1: { t: [A, 2.05, 0], d: 8.4, az: 9, el: 4, fov: 30, ap: 3 } },
    { a: 0.655, lit: 'candle', e: 'lin', c0: on(L3, 'MS', 0, 2, { fov: 26, ap: 9, sh: [0.16, 0.03] }), c1: on(L3, 'MCU', 0, 2, { fov: 26, ap: 10, sh: [0.16, 0.03] }) },
  ];
} });
// 11：积分号、决斗、推理机器
scene(11, 11, { chap: C3, lit: 'gold', build(s) {
  floor(s, 0xefe3c6, 60, 0, 0); const I = P.integral(8.4, 0x5a3a7a, 0.4); s.prop(I, 0, 4.6, 0);
  const L1 = lei(s, [[0, 2.1, 1.4, 20, 'write', { m: 'up' }], [0.26, 2.1, 1.4, 10, 'cheer', { m: 'up' }]], 1.5);
  const dx = sign('ƒ(x) dx', 6, 2.6, { s: 1.7, fg: '#5a3a7a' }); s.prop(sized(dx, 1), 5.1, 4.9, 0, 1, 0, pop(0.23, 0.28));
  // 决斗（x=60）
  const X = 200; floor(s, 0xdcb884, 60, X, 0); for (let i = 0; i < 6; i++) s.prop(P.canal(i, 6, 3.2), X - 14 + i * 5.6, 0, -13); 
  const nw = who(s, 'newton', 1.5, [[0, X - 5, 0, 66, 'guard', { m: 'angry' }], [0.55, X - 5, 0, 66, 'point', { m: 'angry' }]]), l2 = lei(s, [[0, X + 5, 0, -66, 'guard', { m: 'angry' }], [0.55, X + 5, 0, -66, 'point', { m: 'angry' }]], 1.5);
  const s1 = sign('ẏ', 2.4, 2.4, { s: 1.6, bg: '#fbf6ea', bd: '#2e2824' }), s2 = sign('dy/dx', 3.6, 2.4, { s: 1.15, bg: '#fbf6ea', bd: '#5a3a7a', fg: '#5a3a7a' }); s.prop(s1, X - 5, 4.6, -0.3); s.prop(s2, X + 5, 4.6, -0.3);
  const tum = s.prop(build(b => { for (let i = 0; i < 26; i++) { const a = i * 2.4, e = Math.acos(1 - 2 * (i + 0.5) / 26); b.cyl(0x9a7a4a, 0.03, 0.03, 1.1, Math.cos(a) * Math.sin(e) * 0.3, Math.cos(e) * 0.3, Math.sin(a) * Math.sin(e) * 0.3, [a, e, 0]); } }), X, 0.6, 2.4, 1.1, 0, (tau, t, o) => { o.position.x = X + 9 - (tau - 0.42) * 70; o.position.y = 0.6 + Math.abs(Math.sin(t * 4)) * 0.3; o.rotation.z = t * 5; });
  // 推理机器（x=120）
  const M = 400; planks(s, 30, 20, M, 0); wall(s, 30, 14, M, -4, 0, 0x8f7f68); const gs = [[-4.2, 5.4, 1.7, 14], [-1.35, 6.4, 1.35, 11], [1.5, 5.6, 1.6, 13], [4.3, 6.6, 1.35, 11], [-2.9, 2.9, 1.15, 10], [2.9, 3.1, 1.15, 10], [0.1, 3.5, 1.1, 9]];
  gs.forEach(([x, y, r, n], i) => s.prop(P.gear(r, n, i % 2 ? 0xc9973a : 0xb07a34), M + x, y, -2.6 + (i % 3) * 0.22, 1, 0, (tau, t, o) => { o.rotation.z = (i % 2 ? -1 : 1) * t * 1.5 / r; }));
  s.prop(build(b => b.box(0x6a4a30, 11.6, 0.5, 2, 0, 0.25, 0).box(0x6a4a30, 0.5, 8, 1.6, -6, 4, 0).box(0x6a4a30, 0.5, 8, 1.6, 6, 4, 0).box(0x7a5a38, 12.6, 0.6, 1.9, 0, 8.1, 0)), M, 0, -2.6);
  s.prop(P.table(), M, 0, 1.6, 1.3); s.prop(build(b => { for (let i = 0; i < 5; i++) b.cyl(GOLD, 0.24, 0.24, 0.12, -0.9 + i * 0.45, 0, 0, null, 20); b.box(0x5a4030, 2.6, 0.2, 0.7, 0, -0.14, 0); }), M, 1.4, 1.6);
  who(s, 'newton', 1.5, [[0, M - 2.7, 1.7, 80, 'guard', { m: 'angry' }], [0.86, M - 2.7, 1.7, 60, 'nod', { m: 'flat' }]]); const l3 = lei(s, [[0, M + 2.7, 1.7, -70, 'talk', { m: 'up' }], [0.8, M + 2.7, 1.7, -40, 'point', { m: 'up' }]], 1.5);
  s.dia(T(800, 130, 'Calculemus!', { s: 78, f: C.ink, it: 1, halo: C.bg }), 0.8, 9);
  return [
    // 贴着积分号的笔画爬上去，再拉开
    { a: 0, lit: 'paper', e: 'soft', k: [[0, { t: [-1.2, 1.3, 0], d: 4.4, az: -22, el: 8, fov: 34, ap: 5 }], [0.5, { t: [0.7, 7.6, 0], d: 5.4, az: 16, el: -8, fov: 34, ap: 5 }], [1, { t: [2.6, 4.3, 0], d: 17.5, az: 0, el: 3, fov: 34 }]] },
    // 西部片决斗：低机位从一个人身后看另一个人
    { a: 0.425, lit: 'gold', e: 'lin', c0: { t: [X, 2.4, 0], d: 11.5, az: -70, el: 2, fov: 40, ap: 3 }, c1: { t: [X, 2.6, 0], d: 11.0, az: -58, el: 1, fov: 40, ap: 3 } },
    { a: 0.53, lit: 'gold', e: 'out', kick: [0.545], kickA: 0.8, c0: { t: [X, 3.2, 0], d: 11, az: 0, el: 1, fov: 34 }, c1: { t: [X, 3.0, 0], d: 18, az: 0, el: 1, fov: 34 } },
    { a: 0.635, lit: 'room', e: 'soft', c0: { t: [M - 2.6, 6.0, -2.6], d: 4.2, az: -20, el: -6, fov: 36, ap: 6 }, c1: { t: [M + 2.0, 5.2, -2.6], d: 6.5, az: 12, el: -4, fov: 36, ap: 5 } },
    { a: 0.79, lit: 'room', e: 'out', c0: { t: [M, 3.4, 0], d: 9, az: 0, el: 6, fov: 36 }, c1: { t: [M, 3.5, 0], d: 14.5, az: 0, el: 8, fov: 36 } },
  ];
} });
// 12：0 和 1，六十四卦
const HEX = ['坤', '剥', '比', '观', '豫', '晋', '萃', '否'];
scene(12, 12, { chap: C3, lit: 'room', build(s) {
  planks(s, 30, 20, 0, 0); wall(s, 30, 12, 0, -4, 0, 0xa8a08a);
  // 六块翻牌：从 0 数上去
  const flips = []; for (let i = 0; i < 6; i++) { const x = -5 + i * 2; s.prop(build(b => b.box(0x3a2a20, 1.8, 2.5, 0.3, 0, 0, 0)), x, 5.0, -2.2); const z = sign('0', 1.6, 2.2, { s: 1.8, bg: '#fbf6ea' }), o = sign('1', 1.6, 2.2, { s: 1.8, bg: '#b8452f', fg: '#fff6e4' }); for (const m of [z, o]) { m.position.set(x, 5.0, -2.03); s.g.add(m); } flips.push([z, o]); }
  const num = tau => Math.floor(clamp(tau / 0.235, 0, 0.999) * 14); const dec = sign('0', 1, 1, {}); const decs = Array.from({ length: 14 }, (_, n) => { const m = sign('= ' + n, 3, 1.6, { s: 1.3 }); m.position.set(7.9, 5.0, -2.0); s.g.add(m); return m; });
  s.props.push({ obj: dec, upd: (tau) => { const n = num(tau); flips.forEach(([z, o], i) => { const b = (n >> (5 - i)) & 1; z.visible = !b; o.visible = !!b; }); decs.forEach((m, i) => { m.visible = i === n; }); } });
  lei(s, [[0, 0, 0.4, 180, 'point', { m: 'up' }], [0.2, 0, 0.4, 180, 'point']], 1.35);
  // 信到了：长卷在桌上滚开（x=60）
  const X = 200; planks(s, 40, 14, X, 0); wall(s, 40, 9, X + 4, -4.6, 0, 0xa8a08a); s.prop(build(b => b.box(0x7a5a40, 24, 0.24, 4.4, 0, 1.4, 0).box(0x5a4030, 0.3, 1.4, 0.3, -11, 0.7, 1.6).box(0x5a4030, 0.3, 1.4, 0.3, 11, 0.7, 1.6)), X + 3, 0, 0);
  const open = tau => 0.05 + 0.95 * sst(0.28, 0.46, tau), LEN = 18; const paper = s.prop(build(b => b.box(0xf6edd6, 1, 0.03, 3.1, 0.5, 0, 0).box(0xb8452f, 1, 0.032, 0.12, 0.5, 0, 1.42).box(0xb8452f, 1, 0.032, 0.12, 0.5, 0, -1.42), null), X - 6, 1.55, 0, 1, 0, (tau, t, o) => { o.scale.x = LEN * open(tau); }); s.prop(build(b => b.cyl(0x9a5a3a, 0.24, 0.24, 3.3, 0, 0, 0, [1.571, 0, 0]).cyl(0x5a3020, 0.1, 0.1, 3.9, 0, 0, 0, [1.571, 0, 0])), X - 6, 1.76, 0); s.prop(build(b => b.cyl(0xf0e4c4, 0.34, 0.34, 3.1, 0, 0, 0, [1.571, 0, 0], 28).cyl(0x5a3020, 0.1, 0.1, 3.9, 0, 0, 0, [1.571, 0, 0])), X, 1.84, 0, 1, 0, (tau, t, o) => { o.position.x = X - 6 + LEN * open(tau); o.rotation.z = -open(tau) * 26; });
  HEX.forEach((nm, n) => { const x = X - 4.6 + n * 2.15, g = new THREE.Group(); g.add(build(b => { for (let k = 0; k < 6; k++) { const bit = (n >> (5 - k)) & 1, z = 0.35 - k * 0.24; if (bit) b.box(0xb8352a, 1.2, 0.05, 0.13, 0, 0, z); else b.box(INK, 0.5, 0.05, 0.13, -0.35, 0, z).box(INK, 0.5, 0.05, 0.13, 0.35, 0, z); } }, null)); const lb = sign(n.toString(2).padStart(6, '0'), 1.7, 0.6, { s: 0.42 }); lb.rotation.x = -Math.PI / 2; lb.position.set(0, 0.03, 0.82); g.add(lb); const nl = sign(nm, 0.6, 0.5, { s: 0.38, fg: '#8a5a3a' }); nl.rotation.x = -Math.PI / 2; nl.position.set(0, 0.03, -1.15); g.add(nl); s.prop(g, x, 1.59, 0, 1, 0, (tau, t, o) => { o.visible = X - 6 + LEN * open(tau) - 0.3 > x + 0.6; lb.visible = tau > 0.6; }); });
  const l2 = lei(s, [[0, X + 1.4, -2.9, 0, 'lookup', { m: 'up' }], [0.3, X + 1.4, -2.9, 0, 'think', { m: 'flat', gy: -0.8 }], [0.8, X + 1.4, -2.9, 0, 'cheer', { m: 'up' }]], 1.5); s.prop(P.candle(0.4), X - 7.2, 1.52, -1.2, 1.3, 0, flame());
  s.dia(TERM(800, 120, '二进制', 'binary', 0, 66), 0.66, 0.8);
  return [
    { a: 0, e: 'lin', c0: { t: [1.4, 3.6, -2], d: 20, az: 0, el: 2, fov: 32 }, c1: { t: [1.4, 3.8, -2], d: 17.5, az: 0, el: 2, fov: 32 } },
    { a: 0.25, e: 'soft', c0: { t: [X - 4, 1.6, 0], d: 8, az: 0, el: 74, fov: 40 }, c1: { t: [X + 2.6, 1.6, 0], d: 14.5, az: 0, el: 62, fov: 40 } },
    // 贴着纸面横移，一卦一个数
    { a: 0.52, e: 'soft', c0: { t: [X - 4.4, 1.6, 0.1], d: 4.6, az: 6, el: 34, fov: 34, ap: 5 }, c1: { t: [X + 9.0, 1.6, 0.1], d: 5.6, az: -8, el: 36, fov: 34, ap: 5 } },
    { a: 0.80, e: 'out', c0: on(l2, 'FS', -4, 8, { fov: 30, ap: 4 }), c1: on(l2, 'CU', 0, 3, { fov: 30, ap: 8, sh: [0, 0.04] }) },
  ];
} });
// 13：招牌镜头：一间小屋，拉出去，是几百间
scene(13, 13, { chap: C3, lit: 'room', build(s) {
  // 齿轮做的宇宙（x=-80）
  const G0 = -80; { const bg = [[0, 0, 3.2, 26], [4.75, 2.1, 1.9, 15], [-4.5, 2.4, 1.75, 14], [3.9, -3.0, 1.7, 14], [-3.6, -3.4, 1.9, 15], [8.0, 0.3, 1.75, 14], [-7.8, 1.2, 1.7, 14]]; bg.forEach(([x, y, r, n], i) => s.prop(P.gear(r, n, i % 2 ? 0xb07a34 : 0xc9973a, 0.4), G0 + x, 6 + y, (i % 2) * 0.3 - 0.4, 1, 0, (tau, t, o) => { o.rotation.z = (i ? -1 : 1) * t * 1.1 / r; })); s.prop(P.globe(0, 1.5), G0, 6, 1.1, 1, 0.4, (tau, t, o) => { o.rotation.y = t * 0.5; }); wall(s, 60, 40, G0, -3, 0, 0x5a4a3c, -12); }
  // 单子墙：每间一个小人，各做各的，拍子全一样
  const NX = 33, NY = 21, W = 3.2, Hh = 3.4, N = NX * NY, mid = [(NX - 1) / 2, (NY - 1) / 2];
  const box1 = (() => { const b = new B(); b.box(0xa07c54, W, 0.2, 2.4, 0, -0.1, 0).box(0xa07c54, 0.2, Hh, 2.4, -W / 2, Hh / 2 - 0.1, 0).box(0xe6d4ac, W, Hh, 0.1, 0, Hh / 2, -1.15); return b.geo(); })();
  const man = (() => { const b = new B(); b.sph(0xf6d9bd, 0.62, 0, 1.72, 0, 1, 0.94, 0.95).hemi(0x3a2a22, 0.66, 0, 1.78, -0.05, 1, [-0.25, 0, 0]).sph(INK, 0.075, -0.2, 1.7, 0.56, 1, 1.3, 0.5).sph(INK, 0.075, 0.2, 1.7, 0.56, 1, 1.3, 0.5).sph(0xe8907c, 0.1, -0.38, 1.54, 0.48, 1, 0.8, 0.4).sph(0xe8907c, 0.1, 0.38, 1.54, 0.48, 1, 0.8, 0.4).box(0x3a2a22, 0.22, 0.3, 0.26, -0.18, 0.14, 0.05).box(0x3a2a22, 0.22, 0.3, 0.26, 0.18, 0.14, 0.05); return b.geo(); })();
  const robe = (() => { const b = new B(); b.cone(0xffffff, 0.62, 1.25, 0, 0.75, 0).cyl(0xffffff, 0.2, 0.36, 0.5, 0, 1.0, 0); return b.geo(); })();
  const arm = (() => { const b = new B(); b.cyl(0xffffff, 0.1, 0.13, 0.62, 0, 0.3, 0).sph(0xffffff, 0.13, 0, 0.66, 0); return b.geo(); })();
  const mt = () => new THREE.MeshLambertMaterial({ vertexColors: true }), ib = new THREE.InstancedMesh(box1, mt(), N), im = new THREE.InstancedMesh(man, mt(), N), ir = new THREE.InstancedMesh(robe, mt(), N), ia = new THREE.InstancedMesh(arm, mt(), N * 2); for (const m of [ib, im, ia, ir]) { m.frustumCulled = false; s.g.add(m); } ib.receiveShadow = true;
  const M4 = new THREE.Matrix4(), q = new THREE.Quaternion(), eu = new THREE.Euler(), v = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1), cl = new THREE.Color(), pal = [0xb8604a, 0x4f7090, 0x8a7a5a, 0x3f7f76, 0x7a4e6a, 0xc9a45a, 0x5a7a9a, 0xa8503f], r = rng(17);
  const at = k => [((k % NX) - mid[0]) * W, (Math.floor(k / NX) - mid[1]) * Hh]; const col = [];
  for (let k = 0; k < N; k++) { const [x, y] = at(k); ib.setMatrixAt(k, M4.makeTranslation(x, y, 0)); const c = k === Math.floor(N / 2) ? 0x7a4e9a : pal[Math.floor(r() * 8)]; col.push(c); cl.setHex(c).lerp(new THREE.Color(0xffffff), 0.12); ir.setColorAt(k, cl); ia.setColorAt(k * 2, cl); ia.setColorAt(k * 2 + 1, cl); }
  s.props.push({ obj: ib, upd: (tau, t) => { if (!s.g.visible) return; const p = t * 1.55 * Math.PI, sw = Math.sin(p), hop = Math.abs(Math.sin(p)) * 0.16, up = 0.5 + 0.5 * Math.sin(p * 0.5); for (let k = 0; k < N; k++) { const [x, y] = at(k); q.setFromEuler(eu.set(0, sw * 0.35, sw * 0.12)); im.setMatrixAt(k, M4.compose(v.set(x, y + hop, 0), q, one)); ir.setMatrixAt(k, M4); for (const sx of [-1, 1]) { q.setFromEuler(eu.set(0, 0, sx * -(2.5 - 2.1 * (sx > 0 ? up : 1 - up)))); ia.setMatrixAt(k * 2 + (sx > 0 ? 1 : 0), M4.compose(v.set(x + sx * 0.36, y + 1.12 + hop, 0.12), q, one)); } } im.instanceMatrix.needsUpdate = ir.instanceMatrix.needsUpdate = ia.instanceMatrix.needsUpdate = true; } });
  s.dia('<rect x="560" y="225" width="480" height="270" rx="10" fill="#fbf6ea" stroke="#2e2824" stroke-width="5"/>' + TERM(800, 340, '单子', 'monad', 0, 116), 0.84, 9);
  return [
    { a: 0, lit: 'room', e: 'lin', c0: { t: [G0, 6, 1], d: 5, az: 0, el: 0, fov: 34, ap: 3 }, c1: { t: [G0, 6, 0], d: 17, az: 0, el: 0, fov: 34 } },
    { a: 0.30, lit: 'cells', e: 'lin', c0: { t: [0, 1.45, 0], d: 5.4, az: 0, el: 0, fov: 34 }, c1: { t: [0, 1.5, 0], d: 6.6, az: 0, el: 0, fov: 34 } },
    // 一直往后退，退到看不完
    { a: 0.545, lit: 'cells', e: 'in', c0: { t: [0, 1.5, 0], d: 6.6, az: 0, el: 0, fov: 34 }, c1: { t: [0, 1.0, 0], d: 82, az: 0, el: 0, fov: 34 } },
  ];
} });
// 14：隔壁听不见；一起做；上帝放剧本；两座钟
scene(14, 14, { chap: C3, lit: 'day', build(s) {
  floor(s, 0xe9dcc0, 70, 0, 0);
  for (const sx of [-1, 1]) s.prop(cellBox(5, 4.6, 4), sx * 2.62, 0.2, 0);
  const kn = who(s, 'boy', 1.6, [[0, -1.0, 0.4, 90, 'push', { y: 0.2, m: 'up' }], [0.14, -1.0, 0.4, 90, 'push', { y: 0.2, m: 'sad' }]], { robe: 0x4f7090 }); who(s, 'monk', 1.6, [[0, 2.8, 0.3, 20, 'sit', { y: 0.2, m: 'calm' }]], { robe: 0xb8604a, hatc: 0x9a4a3a });
  s.label('咚！咚！', [-1.6, 5.35, 0], 0.03, 0.2, 'say'); s.label('……', [2.8, 5.35, 0], 0.07, 0.2, 'say');
  // 五间房，同一个动作（x=50）
  const X = 200; floor(s, 0xe9dcc0, 70, X, 0); const rb = [0xb8604a, 0x4f7090, 0x7a4e9a, 0x3f7f76, 0xc9a45a], heads = [];
  for (let i = 0; i < 5; i++) { s.prop(cellBox(3.6, 4.4, 3.4), X + (i - 2) * 3.95, 0.2, 0); const a = who(s, 'folk', 1.45, [[0, X + (i - 2) * 3.95, 0.2, 0, 'cheer', { y: 0.2, m: 'up' }], [0.29, X + (i - 2) * 3.95, 0.2, 0, 'wave', { y: 0.2, m: 'up' }], [0.35, X + (i - 2) * 3.95, 0.2, 0, 'nod', { y: 0.2, m: 'calm' }]], { robe: rb[i], trim: 0x4a4038, hair: [0x4a3a2e, 0x8a6a48, 0x2e2824, 0x6a4a3a, 0xb9a07a][i] }); a.ph = 0; }
  // 上帝的手，一人发一卷剧本（x=100，俯拍）
  const Y = 400; floor(s, 0xcdbb98, 70, Y, 0); for (let i = 0; i < 6; i++) { const x = Y + (i - 2.5) * 3.6; s.prop(build(b => b.box(0xa07c54, 3.4, 0.3, 0.2, 0, 0.15, -1.6).box(0xa07c54, 3.4, 0.3, 0.2, 0, 0.15, 1.6).box(0xa07c54, 0.2, 0.3, 3.4, -1.7, 0.15, 0).box(0xa07c54, 0.2, 0.3, 3.4, 1.7, 0.15, 0).box(0xe9d9b4, 3.3, 0.06, 3.1, 0, 0.04, 0)), x, 0, 0); const tt = 0.36 + i * 0.038; who(s, 'folk', 1.3, [[0, x, 0, 0, 'lookup', { m: 'flat' }], [tt + 0.03, x, 0, 0, 'hold', { m: 'up' }]], { robe: rb[i % 5], trim: 0x4a4038 }); s.prop(build(b => b.cyl(0xfbf6ea, 0.2, 0.2, 1.2, 0, 0, 0, [0, 0, 1.571]).cyl(0xb8452f, 0.215, 0.215, 0.2, 0, 0, 0, [0, 0, 1.571])), x, 0, 0.9, 1, 0, (tau, t, o) => { o.visible = tau > tt - 0.03; o.position.y = lerp(6, 1.35, sst(tt - 0.03, tt + 0.02, tau)); }); }
  s.prop(P.hand(), Y - 9, 6.6, -1.5, 0.95, 0, (tau, t, o) => { const k = clamp((tau - 0.35) / 0.23, 0, 1), i = k * 6; o.position.x = Y - 9 + k * 21.6; o.position.y = 3.4 + Math.abs(Math.cos(i * Math.PI)) * 1.2; });
  // 两座钟（x=160）
  const K = 600; floor(s, 0xdccfae, 90, K, 0); const beat = 0.62; const cks = [[-6.6, 0xb8604a], [6.6, 0x4f7090]].map(([x, c], i) => s.prop(P.clock(c), K + x, 0, -1, 1, 0, (tau, t, o) => { const u = o.userData, a = Math.sin(t * Math.PI / beat), st = tau > 0.9 ? 1 : 0; u.pen.rotation.z = a * 0.34; const mm = tau > 0.9 ? 0 : -6 * (0.9 - tau) / 0.28 * 0.1; u.M.rotation.z = -(mm); u.H.rotation.z = 0.0 + (tau > 0.9 ? 0 : 0.05); u.bell.rotation.z = st * Math.sin(t * 9) * 0.42 * Math.exp(-(tau - 0.9) * 6); }));
  for (const sx of [-1, 1]) s.prop(pine(1.8), K + sx * 12, 0, -3); for (const [x, z, a, h] of [[-20, -30, 14, 8], [16, -34, 17, 10]]) s.prop(hill(a, h, 0xa8bca0), K + x, -0.5, z);
  const rings = [-6.6, 6.6].flatMap(x => [0, 1, 2].map(i => { const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.045, 8, 60), basic(0xb8862f, { transparent: true })); return s.prop(m, K + x, 12.6, 0, 1, 0, (tau, t, o) => { const k = ((tau - 0.9) * 7 - i * 0.28); o.visible = k > 0 && k < 1; o.scale.setScalar(0.8 + k * 4); m.material.opacity = 1 - k; }); }));
  s.dia(TERM(800, 250, '前定和谐', 'pre-established harmony', 0, 66), 0.79, 9);
  return [
    { a: 0, e: 'lin', c0: { t: [0, 2.7, 0], d: 13.4, az: 0, el: 1, fov: 30 }, c1: { t: [0, 2.7, 0], d: 12.4, az: 0, el: 1, fov: 30 } },
    { a: 0.215, e: 'lin', c0: { t: [X, 2.7, 0], d: 19, az: 0, el: 1, fov: 32 }, c1: { t: [X, 2.6, 0], d: 16.4, az: 0, el: 1, fov: 32 } },
    { a: 0.345, e: 'lin', c0: { t: [Y - 5, 0.6, -0.6], d: 15.5, az: 0, el: 60, fov: 38 }, c1: { t: [Y + 4.4, 0.6, -0.6], d: 15.5, az: 0, el: 60, fov: 38 } },
    { a: 0.605, e: 'lin', c0: { t: [K - 6.6, 6.3, 0.6], d: 6.4, az: 0, el: 0, fov: 36 }, c1: { t: [K - 6.6, 6.3, 0.6], d: 6.0, az: 0, el: 0, fov: 36 } },
    { a: 0.69, e: 'lin', c0: { t: [K + 6.6, 6.3, 0.6], d: 6.4, az: 0, el: 0, fov: 36 }, c1: { t: [K + 6.6, 6.3, 0.6], d: 6.0, az: 0, el: 0, fov: 36 } },
    { a: 0.775, e: 'lin', kick: [0.9], kickA: 0.7, c0: { t: [K, 6.2, 0], d: 24, az: 0, el: -3, fov: 36 }, c1: { t: [K, 6.6, 0], d: 21, az: 0, el: -5, fov: 36 } },
  ];
} });
// 15：机房
const rackRow = (s, x0, z0, n, sx, over = {}) => { for (let i = 0; i < n; i++) { const g = P.rack(), leds = []; for (let k = 0; k < 9; k++) for (let j = 0; j < 4; j++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 0.04), basic([0x7fe08a, 0x7fe08a, 0xf6d04a, 0x6fc0ff][j], { fog: false })); m.position.set(-0.65 + j * 0.2, 0.6 + k * 0.56, 0.85); g.add(m); leds.push(m); } s.prop(g, x0, 0, z0 - i * 2.3, 1, sx > 0 ? -1.571 : 1.571, (tau, t) => leds.forEach((m, q) => { m.visible = Math.sin(t * (2 + q * 7 % 5) + q * 1.3 + i * 2.1) > -0.45 && !(over.off && over.off(tau, i)); })); } };
scene(15, 15, { chap: C3, lit: 'night', build(s) {
  floor(s, 0x555c70, 90, 0, -10); rackRow(s, -3, 4, 14, -1); rackRow(s, 3, 4, 14, 1); for (let i = 0; i < 7; i++) { const L = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.06, 0.3), basic(0xdfeaff, { fog: false })); L.position.set(0, 7, 2 - i * 4.6); s.g.add(L); }
  s.prop(build(b => b.box(0x2a3040, 9, 0.2, 40, 0, 7.2, -10)), 0, 0, 0); const L0 = light(s, 0xcfe0ff, 60, 0, 6, -6);
  const Lf = light(s, 0xffe8cc, 34, 0, 3.4, 0); const eg = who(s, 'engineer', 1.4, [[0, 0, -16, 0, 'walk', { m: 'calm' }], [0.42, 0, -8, 0, 'walk', { m: 'calm' }], [0.55, 0, -6, 0, 'talk', { m: 'calm' }]]); eg.upd = (tau, t, o) => { Lf.position.z = o.fig.position.z + 4.5; };
  s.dia(TERM(800, 140, '无共享架构', 'shared nothing', 1, 66), 0.1, 0.44);
  // 两台机器中间的线被拔掉（x=60）
  const X = 220; floor(s, 0x6a7084, 90, X, 0); const mk2 = x => { const g = P.rack(), leds = []; for (let k = 0; k < 9; k++) for (let j = 0; j < 4; j++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 0.04), basic([0x7fe08a, 0x7fe08a, 0xf6d04a, 0x6fc0ff][j], { fog: false })); m.position.set(-0.65 + j * 0.2, 0.6 + k * 0.56, 0.85); g.add(m); leds.push(m); } s.prop(g, X + x, 0, -1, 1.1, 0, (tau, t) => leds.forEach((m, q) => { m.visible = Math.sin(t * (2 + q * 7 % 5) + q * 1.3) > -0.45; })); }; mk2(-4.4); mk2(4.4);
  const cut = 0.745, cable = (side) => { const g = new THREE.Group(), ms = []; for (let i = 0; i < 70; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), basic(0xe07a3a)); g.add(m); ms.push(m); } s.prop(g, 0, 0, 0, 1, 0, (tau, t) => { const k = sst(cut, cut + 0.05, tau); ms.forEach((m, i) => { const u = i / 69, x0 = X + side * lerp(3.3, 0, u), y0 = 3.2 - Math.sin(u * 1.571) * 0.9, x1 = X + side * lerp(3.3, 1.5, u), y1 = Math.max(0.12, 3.2 - u * u * 6 - Math.sin(u * 3) * 0.3); m.position.set(lerp(x0, x1, k), lerp(y0, y1, k), 0.1); }); }); g.add(build(b => {})); return g; }; cable(-1); cable(1);
  const l1 = lei(s, [[0, X, 1.5, 0, 'pull', { m: 'flat' }], [cut - 0.05, X, 1.5, 0, 'grab', { m: 'angry' }], [cut + 0.02, X, 1.5, 0, 'cheer', { m: 'up' }], [0.86, X, 1.5, 0, 'hold', { m: 'calm' }]], 1.5);
  for (const sx of [-1, 1]) { const pg = new THREE.Group(); pg.add(build(b => b.box(0xfbf6ea, 1.5, 2.1, 0.05, 0, 0, 0).cyl(0x9a5a3a, 0.1, 0.1, 1.8, 0, 1.08, 0, [0, 0, 1.571]).cyl(0x9a5a3a, 0.1, 0.1, 1.8, 0, -1.08, 0, [0, 0, 1.571]))); const tx = sign('协 议\n甲 乙\n永不改', 1.4, 1.9, { s: 0.36, fg: '#8a3a2a' }); tx.position.z = 0.04; pg.add(tx); s.prop(sized(pg, 1), X + sx * 4.4, 3.1, 0.05, 1, 0, pop(0.8, 0.85)); }
  const L1 = light(s, 0xffe0b0, 70, X, 3.6, 5);
  return [
    { a: 0, e: 'lin', c0: { t: [0, 2.8, -14], d: 21, az: 0, el: 1, fov: 46 }, c1: { t: [0, 2.6, -16], d: 13, az: 0, el: 1, fov: 46 } },
    { a: 0.545, e: 'lin', c0: { t: [X, 3.0, 0], d: 14.5, az: 0, el: 1, fov: 32 }, c1: { t: [X, 3.0, 0], d: 13.5, az: 0, el: 1, fov: 32 } },
    { a: 0.70, e: 'out', kick: [cut], kickA: 1, c0: on(l1, 'MS', 0, -4, { fov: 30, ap: 3 }), c1: on(l1, 'FS', 0, -2, { fov: 30, ap: 2 }) },
    { a: 0.795, e: 'lin', c0: { t: [X, 3.0, 0], d: 15, az: 0, el: 1, fov: 32 }, c1: { t: [X, 3.0, 0], d: 14, az: 0, el: 1, fov: 32 } },
  ];
} });
// 16：正反打，最后发现两个人都站在八音盒上
scene(16, 16, { chap: C3, lit: 'room', build(s) {
  const D = new THREE.Group(); const rotA = t => 0; const spin = tau => sst(0.62, 0.72, tau);
  floor(s, 0xa98e68, 60, 0, 0, -2.6);
  s.prop(build(b => b.cyl(0x8a5a34, 4.6, 4.8, 0.5, 0, -0.25, 0, null, 64).cyl(GOLD, 4.66, 4.66, 0.12, 0, -0.12, 0, null, 64).cyl(0xd9b98a, 4.4, 4.4, 0.04, 0, 0.0, 0, null, 64)), 0, 0, 0, 1, 0, (tau, t, o) => { o.rotation.y = 0; });
  s.prop(build(b => b.box(0x6a3f28, 11.5, 0.3, 11.5, 0, -2.5, 0).box(0x7a4a30, 11.5, 2.0, 0.3, 0, -1.5, -5.6).box(0x7a4a30, 0.3, 2.0, 11.5, -5.6, -1.5, 0).box(0x7a4a30, 0.3, 2.0, 11.5, 5.6, -1.5, 0).box(GOLD, 11.7, 0.12, 0.4, 0, -0.45, -5.6).box(GOLD, 0.4, 0.12, 11.7, -5.6, -0.45, 0).box(GOLD, 0.4, 0.12, 11.7, 5.6, -0.45, 0).box(0x7a4a30, 11.5, 0.5, 0.3, 0, -2.2, 5.6)));
  [[0, -1.5, 5.0, 1.0, 12], [-2.6, -1.5, 4.9, 1.05, 12], [2.5, -1.4, 4.9, 1.0, 12]].forEach(([x, y, z, r, n], i) => s.prop(P.gear(r, n, i % 2 ? 0xb07a34 : 0xc9973a), x, y, z, 1, 0, (tau, t, o) => { o.rotation.z = (i ? -1 : 1) * t * 1.3; }));
  s.prop(P.gear(0.95, 11, 0xd8a634), 5.95, -1.3, 1.5, 1, 1.571, (tau, t, o) => { o.rotation.z = t * 1.3; }); s.prop(build(b => b.cyl(GOLD, 0.14, 0.14, 1.4, 0, 0, 0, [0, 0, 1.571]).cyl(GOLD, 0.7, 0.7, 0.2, 0.9, 0.55, 0, [1.571, 0, 0], 24).cyl(GOLD, 0.7, 0.7, 0.2, 0.9, -0.55, 0, [1.571, 0, 0], 24)), 6.6, -1.3, -1.5, 1, 0, (tau, t, o) => { o.rotation.x = t * 1.8; });
  wall(s, 60, 24, 0, -14, 0, 0x9a8a70, -3); s.prop(P.shelf(), -9.5, -2.6, -12.5, 2.2); s.prop(P.shelf(), 9.5, -2.6, -12.5, 2.2); s.prop(P.globe(0, 2.6), 0, 1, -12, 1);
  const st = stu(s, [[0, -1.9, 0, 78, 'talk', { m: 'angry' }], [0.33, -1.9, 0, 78, 'idle', { m: 'flat' }], [0.66, -1.9, 0, 78, 'talk', { m: 'flat' }], [0.77, -1.9, 0, 78, 'idle', { m: 'flat' }], [0.86, -1.9, 0, 78, 'talk', { m: 'flat' }], [0.95, -1.9, 0, 78, 'idle']], 1.5), le = lei(s, [[0, 1.9, 0, -78, 'idle', { m: 'calm' }], [0.35, 1.9, 0, -78, 'talk', { m: 'calm' }], [0.64, 1.9, 0, -78, 'nod', { m: 'calm' }], [0.77, 1.9, 0, -78, 'talk', { m: 'calm' }], [0.86, 1.9, 0, -78, 'idle', { m: 'calm' }], [0.95, 1.9, 0, -78, 'talk', { m: 'up' }]], 1.5);
  for (const a of [st, le]) a.upd = (tau, t, o) => { if (tau < 0.62) return; const g = Math.max(0, t - a.t0s()) * 0.42, x = a.keys[0][1], z = 0; o.fig.position.set(x * Math.cos(g) + z * Math.sin(g), 0, -x * Math.sin(g)); o.fig.rotation.y += g; }; const tf = () => LT(16, 0.62); st.t0s = le.t0s = tf;
  const pins = s.prop(dots(Array.from({ length: 24 }, (_, i) => [Math.cos(i / 24 * 6.283) * 4.0, 0.06, Math.sin(i / 24 * 6.283) * 4.0]), 0.09, 0x8a5a34), 0, 0, 0, 1, 0, (tau, t, o) => { o.rotation.y = Math.max(0, t - tf()) * 0.42; });
  s.label('？', () => { const p = st.o.fig.position; return [p.x, 3.6, p.z]; }, 0.67, 0.76, 'say'); s.label('！', () => { const p = le.o.fig.position; return [p.x, 3.8, p.z]; }, 0.78, 0.86, 'say'); s.label('？', () => { const p = st.o.fig.position; return [p.x, 3.6, p.z]; }, 0.87, 0.94, 'say'); s.label('！', () => { const p = le.o.fig.position; return [p.x, 3.8, p.z]; }, 0.95, 9, 'say');
  return [
    { a: 0, e: 'lin', c0: on(st, 'MS', 38, 3, { fov: 26, ap: 8, sh: [-0.1, 0.03] }), c1: on(st, 'CU', 44, 2, { fov: 26, ap: 10, sh: [-0.08, 0.04] }) },
    { a: 0.335, e: 'lin', c0: on(le, 'MS', -38, 3, { fov: 26, ap: 8, sh: [0.1, 0.03] }), c1: on(le, 'CU', -44, 2, { fov: 26, ap: 10, sh: [0.08, 0.04] }) },
    { a: 0.635, e: 'soft', k: [[0, { t: [0, 1.7, 0], d: 9.4, az: 0, el: 3, fov: 32 }], [0.35, { t: [0, 1.4, 0], d: 11, az: -4, el: 8, fov: 32 }], [1, { t: [0, 0.4, 0], d: 25, az: -24, el: 23, fov: 34 }]] },
  ];
} });
// ───── 四　谁在推：上帝视角和贴地飞 ─────
const DOM = 0.74; // 骨牌间距
const fall = (o, k) => { o.rotation.z = -1.16 * k; };
// 17：拉普拉斯妖
scene(17, 17, { chap: C4, lit: 'void', build(s) {
  // 粒子阵，每个都带一支箭头；妖从后面俯身看下来
  const g0 = new THREE.Mesh(new THREE.CircleGeometry(60, 60), new THREE.MeshLambertMaterial({ color: 0x23243a })); g0.rotation.x = -Math.PI / 2; g0.receiveShadow = true; s.g.add(g0);
  const r = rng(8), cs = [0xf0c860, 0x7fc8d8, 0xe07a5a, 0x9fd88a]; for (let i = 0; i < 70; i++) { const x = (r() - 0.5) * 24, z = (r() - 0.5) * 16 + 2, a = r() * 6.283, v = 0.5 + r() * 0.8, c = cs[i % 4]; const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 12), new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: 0.35 })); m.castShadow = true; g.add(m); g.add(build(b => b.cyl(c, 0.035, 0.035, 0.7 + v * 0.5, 0, 0, 0.35 + v * 0.25, [1.571, 0, 0], 8).cone(c, 0.12, 0.26, 0, 0, 0.8 + v * 0.5, [1.571, 0, 0]), null)); s.prop(g, x, 0.35, z, 1, a, (tau, t, o) => { const d = Math.sin(t * 0.35 * v + i) * 1.6; o.position.x = x + Math.sin(a) * d; o.position.z = z + Math.cos(a) * d; }); }
  const dm = build(b => { const c = 0x40283e, c2 = 0x5e3650, k = 0x1a1016; b.sph(c, 1.15, 0, 0.5, -0.1, 1.25, 1.0, 0.9).sph(c2, 0.74, 0, 2.0, 0.05, 1.08, 1, 1).sph(c2, 0.2, -0.78, 2.05, 0, 0.6, 1.3, 1).sph(c2, 0.2, 0.78, 2.05, 0, 0.6, 1.3, 1); for (const sx of [-1, 1]) { b.cone(k, 0.2, 0.6, sx * 0.46, 2.72, 0, [0, 0, -sx * 0.5]).cone(k, 0.13, 0.5, sx * 0.72, 3.06, 0, [0, 0, sx * 0.25]).sph(0xffd24a, 0.19, sx * 0.29, 2.1, 0.7, 1.15, 0.8, 0.5).sph(k, 0.075, sx * 0.27, 2.09, 0.79, 0.6, 1.3, 0.5).box(k, 0.42, 0.09, 0.14, sx * 0.3, 2.32, 0.72, [0, 0, sx * 0.32]).sph(c2, 0.34, sx * 1.5, 0.72, 1.15, 1, 0.8, 1); for (let i = 0; i < 4; i++) b.sph(c2, 0.13, sx * (1.24 + i * 0.17), 0.5, 1.42, 0.9, 0.8, 1.5, [0.5, 0, 0]).cone(k, 0.06, 0.18, sx * (1.24 + i * 0.17), 0.4, 1.62, [2.3, 0, 0]); b.cyl(c, 0.26, 0.4, 1.3, sx * 1.35, 0.75, 0.5, [1.2, 0, -sx * 0.35]); } b.box(k, 0.62, 0.09, 0.14, 0, 1.72, 0.7); for (let i = 0; i < 4; i++) b.cone(0xf6efdc, 0.05, 0.12, -0.22 + i * 0.147, 1.67, 0.77, [Math.PI, 0, 0]); }, OUT_MID); s.prop(dm, 0, -1.4, -13, 7, 0, (tau, t, o) => { o.position.y = -3.4 + 2.2 * sst(0.0, 0.2, tau) + Math.sin(t * 0.9) * 0.2; o.rotation.x = 0.16 + Math.sin(t * 0.7) * 0.02; o.rotation.y = Math.sin(t * 0.5) * 0.12; }); const Le = light(s, 0xffb080, 150, 0, 5, 0);
  s.dia(T(300, 250, 'Laplace’s demon', { s: 62, f: LIGHT, it: 1, halo: '#15131a' }), 0.12, 0.41);
  // 时间线：一条骨牌长龙（x 方向）
  const X = 300; floor(s, 0x3a3c4e, 90, X, 0); const line = []; const N = 74, wave = tau => -30 + 58 * sst(0.44, 1.02, tau);
  for (let i = 0; i < N; i++) { const x = -27 + i * DOM; const c = i < N / 2 ? 0xe9e2d0 : 0xe9e2d0; const d = P.domino(c); s.prop(d, X + x, 0, 0, 1, 0, (tau, t, o) => { fall(o, clamp((wave(tau) - x) / 1.1, 0, 1)); }); }
  s.prop(build(b => b.box(0xb8452f, 56, 0.05, 1.2, 0, 0.03, 0), null), X, 0, 0);
  for (const [n, x] of [['过去', -13], ['未来', 13]]) { const m = sign(n, 5, 2.6, { s: 1.9, fg: '#f0d9a0' }); m.rotation.x = -Math.PI / 2; m.position.set(X + x, 0.05, 4.2); s.g.add(m); }
  spi(s, [[0, X - 5, -2.6, 20, 'idle', { m: 'calm' }], [0.66, X - 5, -2.6, 40, 'point', { m: 'calm' }], [0.8, X - 5, -2.6, 60, 'nod', { m: 'calm' }]], 1.5); lei(s, [[0, X + 5, -2.6, -20, 'idle', { m: 'calm' }], [0.78, X + 5, -2.6, -40, 'point', { m: 'up' }], [0.94, X + 5, -2.6, -60, 'nod', { m: 'calm' }]], 1.5);
  s.sfx = { domino: [0.44, 1.0] };
  return [
    // 从一颗粒子抬起头，看见它
    { a: 0, e: 'soft', c0: { t: [0.5, 0.5, 4], d: 5, az: 6, el: 18, fov: 42, ap: 4 }, c1: { t: [0, 7.0, -9], d: 27, az: 0, el: -3, fov: 42 } },
    // 换成它的眼睛往下看：过去未来是一条线
    { a: 0.42, e: 'lin', c0: { t: [X - 13, 0, 1.6], d: 21, az: 0, el: 84, fov: 40 }, c1: { t: [X + 9, 0, 1.6], d: 27, az: 0, el: 82, fov: 40, roll: 5 } },
    { a: 0.625, e: 'lin', c0: { t: [X - 4, 1.3, 0], d: 9.4, az: -52, el: 5, fov: 36, ap: 5 }, c1: { t: [X + 1, 1.3, 0], d: 9, az: -38, el: 7, fov: 36, ap: 5 } },
    { a: 0.775, e: 'soft', c0: { t: [X + 2.5, 1.4, -0.8], d: 9.4, az: 30, el: 6, fov: 36, ap: 4 }, c1: { t: [X, 1.3, 0], d: 21, az: 4, el: 24, fov: 36 } },
  ];
} });
// 18：倒着找第一下
scene(18, 18, { chap: C4, lit: 'void', build(s) {
  floor(s, 0x3a3c4e, 140, 0, 0); s.prop(build(b => b.box(0xb8452f, 110, 0.05, 1.2, 55, 0.03, 0), null), 0, 0, 0);
  for (let i = 0; i < 110; i++) s.prop(P.domino(0xe9e2d0), i * DOM, 0, 0, 1, 0, (tau, t, o) => { fall(o, 1); });
  // 第一块前面：一把空椅子，高台，光
  s.prop(build(b => { for (let i = 0; i < 5; i++) b.box(i % 2 ? 0xcfc3a8 : 0xdacfb6, 7 - i * 1.1, 0.5, 5 - i * 0.7, 0, 0.25 + i * 0.5, 0); b.box(0xd8b04a, 2.2, 0.3, 1.7, 0, 3.6, 0).box(0xd8b04a, 2.2, 3.4, 0.3, 0, 4.9, -0.8).box(0xd8b04a, 0.25, 1.1, 1.5, -1.05, 4.1, 0).box(0xd8b04a, 0.25, 1.1, 1.5, 1.05, 4.1, 0).box(0x8a2f26, 1.8, 0.16, 1.4, 0, 3.8, 0.05).box(0x8a2f26, 1.8, 2.7, 0.1, 0, 5.1, -0.62).sph(0xd8b04a, 0.26, -1.05, 6.8, -0.8).sph(0xd8b04a, 0.26, 1.05, 6.8, -0.8).cone(0xd8b04a, 0.5, 0.8, 0, 7.0, -0.8).box(0x9a8a6a, 2, 1.1, 1.5, 0, 3.0, 0); }), -7.4, 0, -0.4, 1, 0.6);
  shaft(s, -7.4, 10, -0.4, 1.4, 3.6, 18, 0, 0, 0.3, 0xffe2a0); const Lt = light(s, 0xffd890, 90, -5.4, 8, 4); const hl = halo(7, 0xffc860, 0.5); s.prop(hl, -7.6, 5.4, -2.6, 1, 0, (tau, t, o) => { o.material.opacity = 0.2 + 0.5 * sst(0.72, 0.9, tau); });
  const ar = who(s, 'aristotle', 1.6, [[0, -2.6, 2.1, 60, 'think', { m: 'flat' }], [0.42, -2.6, 2.1, 30, 'talk', { m: 'calm' }], [0.6, -2.6, 2.1, -90, 'point', { m: 'calm' }], [0.8, -2.6, 2.1, -120, 'lookup', { m: 'calm' }]]);
  s.label('？', [-1.0, 2.6, 0], 0.24, 0.4, 'red big'); s.dia(TERM(1180, 300, '不动的推动者', 'unmoved mover', 1, 62), 0.46, 0.74);
  return [
    // 贴着倒下的骨牌飞回去，越飞越快，到第一块前面刹住
    { a: 0, e: 'io', c0: { t: [50, 0.7, 0], d: 7, az: 62, el: 7, fov: 50 }, c1: { t: [1.6, 0.8, 0], d: 7.5, az: 48, el: 10, fov: 38, ap: 3 } },
    { a: 0.42, e: 'soft', c0: on(ar, 'FS', 18, 2, { fov: 32, ap: 7, sh: [-0.14, 0.02] }), c1: on(ar, 'MS', 8, 2, { fov: 32, ap: 9, sh: [-0.14, 0.02] }) },
    // 低机位升起来：椅子上没有人，只有光
    { a: 0.735, e: 'soft', c0: { t: [-7.2, 2.4, 0], d: 11, az: 28, el: -7, fov: 40 }, c1: { t: [-7.4, 5.0, 0], d: 14, az: 20, el: -3, fov: 40 } },
  ];
} });
// 19：提线
scene(19, 19, { chap: C4, lit: 'void', build(s) {
  floor(s, 0x3a3c4e, 140, 0, 0); shaft(s, 0, 8, 0, 1.0, 3.4, 16, 0, 0, 0.32, 0xdfe6ff); const Lt = light(s, 0xffe6c0, 46, 1.5, 6, 4);
  const st = stu(s, [[0, 0, 0, 0, 'lookup', { m: 'sad' }], [0.2, 0, 0, 0, 'think', { m: 'flat' }], [0.26, 0, 0, 40, 'idle', { m: 'flat' }], [0.6, 0, 0, 0, 'idle', { m: 'up' }], [0.66, 0, 0, 0, 'cheer', { m: 'up' }], [0.82, 0, 0, 0, 'lookup', { m: 'sad' }]], 1.5);
  const le = lei(s, [[0, 2.9, 0.8, -40, 'idle', { vis: false }], [0.23, 2.9, 0.8, -40, 'talk', { m: 'calm' }], [0.6, 2.9, 0.8, -40, 'talk', { vis: false }]], 1.5);
  // 线和天上的提线板
  const TOPY = 13.4, bar = new THREE.Group(); bar.add(build(b => b.box(0x7a5a38, 6, 0.3, 0.5, 0, 0, 0).box(0x7a5a38, 0.5, 0.3, 4.2, 0, 0.02, 0))); s.prop(bar, 0, TOPY, 0, 1, 0, (tau, t, o) => { o.visible = tau > 0.6; o.rotation.z = Math.sin(t * 1.4) * 0.09; o.rotation.x = Math.sin(t * 1.1) * 0.06; });
  const ends = [[-0.95, 2.3, 0.35, -2.8, 0], [0.95, 2.3, 0.35, 2.8, 0], [0, 2.62, 0, 0, 0], [-0.4, 0.9, -0.5, 0, -1.9], [0.4, 0.9, -0.5, 0, -1.7]], ln = ends.map(() => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 1, 6), basic(0xf6ead0, { fog: false })); s.g.add(m); return m; });
  const va = new THREE.Vector3(), vb = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0); s.props.push({ obj: bar, upd: (tau, t) => ln.forEach((m, i) => { m.visible = tau > 0.6; const e = ends[i]; if (i < 2) { const h = i ? st.o.armL : st.o.armR; va.set(0, -0.42, 0); h.updateWorldMatrix(true, false); h.localToWorld(va); if (i === 0 && va.x > 0 || i === 1 && va.x < 0) va.x = va.x; } else va.set(e[0], e[1], e[2]); vb.set((i < 2 ? Math.sign(va.x || 1) * 2.8 : e[3]), TOPY + Math.sin(t * 1.4) * (i < 2 ? Math.sign(va.x) * 0.25 : 0), e[4]); const d = vb.clone().sub(va), l = d.length(); m.position.copy(va).addScaledVector(d, 0.5); m.scale.y = l; m.quaternion.setFromUnitVectors(up, d.normalize()); }) });
  const hd = P.hand(); s.prop(hd, 0, TOPY + 1.6, 0.4, 2.0, 0, (tau, t, o) => { o.visible = tau > 0.6; o.position.y = TOPY + 1.7 + Math.sin(t * 1.4) * 0.2; }); const Lh = light(s, 0xffe0b0, 90, 0, TOPY - 2.5, 8);
  return [
    // 吊在高处看：小小一个人
    { a: 0, e: 'soft', c0: { t: [0, 0.8, 0], d: 8, az: 20, el: 40, fov: 34 }, c1: { t: [0, 0.4, 0], d: 24, az: -6, el: 62, fov: 34 } },
    { a: 0.235, e: 'lin', c0: { t: [1.5, 1.7, 0.4], d: 9.6, az: -6, el: 3, fov: 30, ap: 3 }, c1: { t: [1.6, 1.8, 0.4], d: 8.2, az: 8, el: 3, fov: 30, ap: 3 } },
    // 顺着线往上摇
    { a: 0.625, e: 'soft', k: [[0, { t: [0, 1.7, 0], d: 5.6, az: 0, el: 3, fov: 38, ap: 3 }], [0.3, { t: [0, 2.2, 0], d: 7, az: 0, el: 0, fov: 38, ap: 2 }], [0.8, { t: [0, TOPY - 0.5, 0], d: 15, az: 10, el: -20, fov: 42 }], [1, { t: [0, TOPY - 1.6, 0], d: 21, az: 14, el: -18, fov: 42 }]] },
  ];
} });

// ───── 五　最好的世界 ─────
// 20：脚印和报警灯
scene(20, 20, { chap: C5, lit: 'day', build(s) {
  floor(s, 0xf1eee4, 90, 0, 0); for (let i = 0; i < 9; i++) s.prop(pine(1.2 + (i % 3) * 0.5, 0x7fa894), -16 + i * 5, 0, -8 - (i * 5 % 6)); s.prop(P.house(0xb8604a), 13, 0, -4, 2.0, -0.5);
  // 雪地上一串猫脚印，通向打碎的花瓶
  const px = i => -13 + i * 0.95, pz = i => Math.sin(i * 0.42) * 0.7 + (i % 2 ? 0.24 : -0.24); const NP = 23;
  for (let i = 0; i < NP; i++) s.prop(build(b => { b.sph(0x8a94a8, 0.15, 0, 0, 0, 1, 0.12, 0.9); for (let k = 0; k < 4; k++) b.sph(0x8a94a8, 0.06, 0.18 - Math.abs(k - 1.5) * 0.03, 0, -0.14 + k * 0.095, 1, 0.2, 1); }, null), px(i), 0.03, pz(i), 1.35, 0);
  s.prop(build(b => { const c = 0x4f7fb0; b.cyl(c, 0.42, 0.3, 0.7, 0, 0.3, 0, [0, 0, 1.3]).sph(0xf3eee2, 0.2, 0.55, 0.2, 0.4, 1, 0.3, 0.8); for (let i = 0; i < 9; i++) b.box(i % 3 ? c : 0xf3eee2, 0.36, 0.05, 0.26, 0.9 + Math.cos(i * 2.4) * (0.3 + i * 0.07), 0.05 + (i % 2) * 0.04, Math.sin(i * 2.4) * (0.3 + i * 0.07), [0.2 * (i % 3), i, 0.15]); for (let i = 0; i < 3; i++) b.cyl(0x5f9a58, 0.03, 0.03, 0.9, 0.6 + i * 0.1, 0.12, 0.5 + i * 0.12, [0, i * 0.3, 1.4]).sph([0xe07a5a, 0xf0c860, 0xc97aa0][i], 0.14, 1.05 + i * 0.1, 0.16, 0.5 + i * 0.2); }), 8.8, 0, 0.8, 1.3);
  s.prop(build(b => { const c = 0xe0955a, w = 0xf6eedc; b.sph(c, 0.5, 0, 0.62, 0, 0.85, 1.2, 0.85).sph(c, 0.46, 0, 1.45, 0.08).sph(w, 0.28, 0, 0.6, 0.27, 0.9, 1.2, 0.7).cone(c, 0.17, 0.34, -0.26, 1.88, 0.05, [0, 0, 0.25]).cone(c, 0.17, 0.34, 0.26, 1.88, 0.05, [0, 0, -0.25]).sph(INK, 0.075, -0.17, 1.5, 0.48, 1, 1.4, 0.5).sph(INK, 0.075, 0.17, 1.5, 0.48, 1, 1.4, 0.5).sph(0xd98f78, 0.05, 0, 1.38, 0.53).sph(w, 0.16, -0.09, 1.31, 0.42, 1, 0.7, 0.6).sph(w, 0.16, 0.09, 1.31, 0.42, 1, 0.7, 0.6).sph(w, 0.14, -0.2, 0.1, 0.36).sph(w, 0.14, 0.2, 0.1, 0.36); for (let i = 0; i < 8; i++) b.sph(i > 5 ? w : c, 0.13, 0.45 + Math.sin(i * 0.4) * 0.34, 0.14 + i * 0.12, -0.3); }), 10.4, 0, 0.1, 1.35, -0.35, (tau, t, o) => { o.rotation.z = Math.sin(t * 1.5) * 0.03; });
  s.label('喵？', [10.4, 3.5, 0.1], 0.36, 0.5, 'say'); s.dia(TERM(480, 260, '充足理由律', 'principle of sufficient reason', 0, 66), 0.17, 0.525);
  // 黑机房：手电找到一盏红灯，又找不到原因（x=300）
  const X = 300; floor(s, 0x4a4f62, 90, X, -10); const bad = 3; for (let i = 0; i < 6; i++) { const g = P.rack(), leds = []; for (let k = 0; k < 9; k++) for (let j = 0; j < 4; j++) { const hot = i === bad && k > 2 && k < 7, m = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 0.04), basic(hot ? 0xff4a3a : [0x6fc07a, 0x6fc07a, 0xd8b84a, 0x5fa8d8][j], { fog: false })); m.position.set(-0.65 + j * 0.2, 0.6 + k * 0.56, 0.85); m.userData.hot = hot; g.add(m); leds.push(m); } s.prop(g, X + (i - 2.5) * 2.3, 0, -3, 1, 0, (tau, t) => leds.forEach((m, q) => { m.visible = m.userData.hot ? Math.sin(t * 9) > -0.2 : Math.sin(t * (2 + q % 5) + q) > -0.3; })); }
  const Lr = light(s, 0xff4030, 60, X + 1.15, 3.4, 0.4); s.props.push({ obj: Lr, upd: (tau, t) => { Lr.intensity = 26 + 40 * (Math.sin(t * 9) > -0.2 ? 1 : 0); } });
  const en1 = who(s, 'engineer', 1.5, [[0, X - 1.6, 1.0, 150, 'point', { m: 'up' }], [0.64, X - 1.6, 1.0, 40, 'scratch', { m: 'sad' }], [0.8, X - 1.6, 1.0, 180, 'cheer', { m: 'up' }]]); s.label('为什么？', en1, 0.6, 0.79, 'say', 0.35);
  // 监控大屏亮起来
  const scr = new THREE.Group(); scr.add(build(b => b.box(0x1a1e26, 9.4, 4.6, 0.3, 0, 0, 0).box(0x3a4048, 9.7, 0.2, 0.34, 0, 2.35, 0).box(0x3a4048, 9.7, 0.2, 0.34, 0, -2.35, 0))); { const pts = Array.from({ length: 30 }, (_, i) => [-4.1 + i * 0.283, -0.9 + Math.sin(i * 0.9) * 0.16 + (i > 19 && i < 24 ? 2.3 * Math.sin((i - 19) / 5 * 3.14) : 0), 0.2]); for (let i = 0; i < 29; i++) { const m = rope(pts[i], pts[i + 1], 0.055, i > 17 && i < 24 ? 0xff5a44 : 0x7fe08a); m.userData.i = i; scr.add(m); } const m2 = sign('原因：缓存写满', 5, 0.9, { s: 0.6, fg: '#ffb09a' }); m2.position.set(-1.6, 1.55, 0.2); scr.add(m2); for (let i = 1; i < 4; i++) scr.add(rope([-4.3, -1.8 + i * 0.85, 0.17], [4.3, -1.8 + i * 0.85, 0.17], 0.012, 0x4a5262)); }
  s.prop(sized(scr, 1), X, 7.6, -3.4, 1, 0, (tau, t, o) => { o.visible = tau > 0.81; const k = sst(0.81, 0.93, tau); o.children.forEach(m => { if (m.userData.i != null) m.visible = m.userData.i / 29 < k; }); });
  return [
    // 贴着地面，跟着脚印走，抬头看见“原因”
    { a: 0, lit: 'day', e: 'soft', c0: { t: [-11, 0.1, 0], d: 5.4, az: -62, el: 14, fov: 42, ap: 6 }, c1: { t: [10.2, 1.5, 0.3], d: 7.6, az: -24, el: 7, fov: 36, ap: 4 } },
    { a: 0.525, lit: 'candle', e: 'soft', shake: 0.9, c0: { t: [X + 1.0, 3.2, -2.6], d: 4.4, az: 18, el: 4, fov: 38, ap: 5 }, c1: { t: [X - 0.6, 2.4, -0.4], d: 11, az: -14, el: 6, fov: 38, ap: 2 } },
    { a: 0.80, lit: 'night', e: 'out', c0: { t: [X, 5.0, -2], d: 11, az: -10, el: -9, fov: 42 }, c1: { t: [X, 5.2, -2], d: 16, az: 0, el: -5, fov: 42 } },
  ];
} });
// 21：货架上的世界
scene(21, 21, { chap: C5, lit: 'night', build(s) {
  const NW = 15, sp0 = 3.0, wx = i => (i - 7) * sp0; s.prop(build(b => { for (const y of [0, 4.4, 8.8]) b.box(0x6a4a34, 50, 0.35, 3.0, 0, y, 0); b.box(0x4a3426, 50, 16, 0.3, 0, 5, -1.6); for (let i = -8; i <= 8; i++) b.box(0x5a3e2a, 0.2, 14, 2.6, i * sp0 - 1.5, 5, -0.2); }), 0, 0, 0);
  const pick = 9; for (let row = 0; row < 3; row++) for (let i = 0; i < NW; i++) { const n = row * NW + i; if (row === 1 && i === pick) continue; s.prop(P.globe(1 + (n * 5 + row) % 6, 0.95), wx(i), row * 4.4 + 1.3 - (row === 0 ? 0 : 0), 0.1, 1, i, (tau, t, o) => { o.rotation.y = i + t * 0.25; }); }
  const lift = tau => sst(0.46, 0.6, tau); const our = s.prop(P.globe(0, 0.95), wx(pick), 5.7, 0.1, 1, 0, (tau, t, o) => { const k = lift(tau); o.position.set(wx(pick), 5.7 + k * 0.5, 0.1 + k * 4.4); o.rotation.y = t * 0.5; o.scale.setScalar(1 + k * 0.25); });
  s.prop(P.hand(), 0, 0, 0, 0.72, 0, (tau, t, o) => { const k = sst(0.16, 0.42, tau), l = lift(tau), x = lerp(wx(3), wx(pick), k) + Math.sin(tau * 40) * 0.12 * (1 - k); const dn = sst(0.4, 0.46, tau); o.position.set(x, 8.1 - dn * 0.35 + l * 0.75 + Math.abs(Math.sin(k * 3.14 * 3)) * 0.4 * (1 - dn), 1.5 + l * 4.0); o.rotation.set(1.2, 0, 0); });
  const gl = halo(3.4, 0xffd880, 0.7); s.prop(gl, 0, 0, 0, 1, 0, (tau, t, o) => { const k = lift(tau); o.position.copy(our.position); o.position.z -= 1.2; o.material.opacity = 0.65 * k; }); const Lg = light(s, 0xffdca0, 60, wx(pick), 7, 8); const Lw = light(s, 0xffc890, 60, wx(3), 7, 6);
  s.dia(T(800, 120, 'the best of all possible worlds', { s: 58, f: LIGHT, it: 1, halo: '#15131a' }), 0.66, 9);
  return [
    { a: 0, e: 'lin', c0: { t: [wx(1), 5.6, 0], d: 8, az: 34, el: 3, fov: 34, ap: 6 }, c1: { t: [wx(7.6), 5.8, 0], d: 9.4, az: 20, el: 3, fov: 34, ap: 6 } },
    { a: 0.43, e: 'soft', c0: { t: [wx(pick), 6.0, 0.5], d: 9, az: -10, el: 2, fov: 34, ap: 6, fo: [wx(pick), 5.7, 0.8] }, c1: { t: [wx(pick), 6.1, 4], d: 6.6, az: 8, el: 0, fov: 34, ap: 13, fo: [wx(pick), 6.2, 5.2], sh: [0, -0.02] } },
  ];
} });
// 22：里斯本，《老实人》
scene(22, 22, { chap: C5, lit: 'storm', build(s) {
  floor(s, 0xcbb590, 90, 0, 0); const Q = tau => sst(0.03, 0.09, tau) * (1 - sst(0.3, 0.36, tau)); const r = rng(5);
  // 会倒的房子
  for (let i = 0; i < 9; i++) for (const sd of [-1, 1]) { const o = P.canal(i * 2 + (sd > 0 ? 3 : 0), 5 + (i * 5 % 4), 3.2), x = -14 + i * 3.6, t0 = 0.1 + r() * 0.12, dir = r() > 0.5 ? 1 : -1, w = new THREE.Group(); w.add(o); s.prop(w, x, 0, sd > 0 ? 9 : -8, 1, sd > 0 ? Math.PI : 0, (tau, t, g) => { const k = sst(t0, t0 + 0.13, tau); g.rotation.z = dir * k * k * 0.75 + Math.sin(t * 31 + i) * 0.02 * Q(tau); g.position.y = -k * k * 3.4; g.visible = sd < 0 || tau < 0.5; }); }
  for (let i = 0; i < 46; i++) { const x = (r() - 0.5) * 30, z = (r() - 0.5) * 13, t0 = 0.06 + r() * 0.2, h = 0.35 + r() * 0.6, o = build(b => b.box([0xb8604a, 0xd8c8a4, 0x8f6a56, 0xcdb890][i % 4], h * 1.3, h, h, 0, 0, 0)); if (Math.abs(x) < 2.2 && z > -3 && z < 4) continue; s.prop(o, x, 0, z, 1, r() * 6, (tau, t, g) => { const k = clamp((tau - t0) / 0.06, 0, 1); g.visible = tau > t0; g.position.y = lerp(12, h / 2, k * k); g.rotation.x = (1 - k) * 5; }); }
  for (let i = 0; i < 10; i++) { const x = -11 + i * 2.4, z = (i % 3) * 2 - 2; who(s, 'folk', 1.4, [[0, x, z, 90, 'idle', { m: 'flat' }], [0.05, x, z, i % 2 ? 90 : -90, 'run', { m: 'sad' }], [0.3, x + (i % 2 ? 16 : -16), z + 2, i % 2 ? 90 : -90, 'run', { m: 'sad' }], [0.32, 0, 0, 0, 'idle', { vis: false }]], { robe: [0xb8604a, 0x4f7090, 0x8a7a5a, 0x3f7f76, 0x7a4e6a][i % 5], trim: 0x4a4038, hair: [0x4a3a2e, 0x8a6a48, 0x2e2824, 0xb9a07a, 0x6a4a3a][(i * 3) % 5], hat: i % 4 === 1 ? 'cap' : null, hatc: 0x5a4a3a }); }
  const dust = new THREE.Group(); for (let i = 0; i < 16; i++) { const h = halo(3.4, 0xd8c4a0, 0.3); h.material.blending = THREE.NormalBlending; h.userData.k = [r(), r(), r()]; dust.add(h); } s.prop(dust, 0, 0, 0, 1, 0, (tau, t, o) => { const k = sst(0.08, 0.2, tau) * (1 - 0.5 * sst(0.5, 0.7, tau)); o.children.forEach((h, i) => { const [a, b, c] = h.userData.k; h.position.set((a - 0.5) * 30 + t * 0.2 % 3, 0.8 + b * 3.4, (c - 0.7) * 14); h.material.opacity = 0.34 * k; }); });
  // 废墟里纹丝不动的博士
  const pg = who(s, 'pangloss', 1.6, [[0, 0, 0.8, 0, 'talk', { vis: false }], [0.5, 0, 0.8, 0, 'talk', { m: 'calm' }], [0.8, 0, 0.8, 0, 'cheer', { m: 'calm' }]]); s.prop(build(b => b.box(0xcdb890, 2.6, 0.4, 2, 0, 0.0, 0).box(0xb8604a, 1.4, 0.4, 1, 1.4, 0.1, 0.8, [0, 0.5, 0.2])), 0, 0, 0.2);
  s.prop(P.stool(), -2.3, 0, 1.6, 1.0, 0, (tau, t, o) => { o.rotation.z = 1.5; o.position.y = 0.4; });
  const br = s.prop(build(b => b.box(0xb8604a, 0.9, 0.5, 0.5, 0, 0, 0)), 1.9, 0, 1.6, 1, 0.4, (tau, t, o) => { const k = clamp((tau - 0.83) / 0.03, 0, 1); o.visible = tau > 0.8; o.position.y = lerp(9, 0.3, k * k); o.rotation.z = (1 - k) * 3; }); void br;
  // 伏尔泰的书桌（x=300）
  const X = 300; attic(s, X, { night: 1 }); s.prop(P.desk(), X, 0, 0.9, 1); s.prop(P.candle(0.35), X + 1.2, 1.22, 0.7, 1.1, 0, flame(99, 0, (() => { const L = light(s, 0xffb060, 26, X + 1, 2.8, 2.2); L.userData.I = 26; return L; })())); const vt = who(s, 'voltaire', 1.5, [[0, X, -0.1, 0, 'write', { m: 'flat', gy: -0.6 }], [0.47, X, -0.1, 0, 'write', { m: 'up' }]]);
  const cov = new THREE.Group(); cov.add(build(b => b.box(0x8a2f26, 1.5, 0.16, 1.05, 0, 0.08, 0))); const ct = sign('Candide', 1.4, 0.6, { s: 0.36, fg: '#f2d79a' }); ct.rotation.x = -Math.PI / 2; ct.position.y = 0.17; cov.add(ct); s.prop(cov, X - 0.35, 1.22, 1.15, 1, 0.08);
  s.dia(T(420, 320, '《老实人》', { s: 66, f: LIGHT, halo: '#15131a' }) + T(420, 388, 'Candide, 1759', { s: 42, f: '#f0d9a0', it: 1, halo: '#15131a' }), 0.367, 0.585);
  s.label('Pangloss 潘格洛斯', pg, 0.62, 9, '', 0.45);
  s.sfx = { quake: [0.05], brick: [0.86] };
  return [
    // 手持、荷兰角、往后退着跑
    { a: 0, lit: 'storm', e: 'lin', shake: 5, kick: [0.06, 0.11, 0.16, 0.21], kickA: 2.6, c0: { t: [-3, 2.6, 0], d: 14, az: 66, el: 7, fov: 44, roll: -4 }, c1: { t: [0, 2.4, 0], d: 18, az: 82, el: 9, fov: 44, roll: 10 } },
    { a: 0.18, lit: 'storm', e: 'lin', shake: 6, kick: [0.19, 0.25, 0.3], kickA: 2.2, c0: { t: [2, 2.6, -4], d: 13, az: -30, el: -3, fov: 50, roll: 9 }, c1: { t: [0, 2.2, -4], d: 12, az: -12, el: -6, fov: 50, roll: -8 } },
    { a: 0.365, lit: 'candle', e: 'lin', c0: on(vt, 'FS', 14, 14, { fov: 30, ap: 6, sh: [0.15, 0.03] }), c1: on(vt, 'MS', 6, 16, { fov: 30, ap: 8, sh: [0.15, 0.03] }) },
    // 绕着他慢慢转，他在一片废墟里站得笔直
    { a: 0.585, lit: 'storm', e: 'soft', kick: [0.86], kickA: 0.6, c0: { t: [0, 1.9, 0.8], d: 6.2, az: -38, el: -3, fov: 34, ap: 6 }, c1: { t: [0, 2.0, 0.8], d: 14, az: 30, el: 8, fov: 34, ap: 1 } },
  ];
} });
// 23：把解释换成辩护；绕到背面
scene(23, 23, { chap: C5, lit: 'room', build(s) {
  planks(s, 40, 20, 0, 0); wall(s, 40, 12, 0, -5, 0, 0xa8a08a); const le = lei(s, [[0, -3.4, 1.0, 20, 'scratch', { m: 'sad' }], [0.2, -3.4, 1.0, 60, 'point', { m: 'flat' }]], 1.5);
  // 一块会翻面的牌子：正面“为什么会这样”，背面“所以就该这样”
  const fl = new THREE.Group(); const f1 = sign('为什么会这样', 5.6, 1.9, { s: 0.8, bg: '#fbf6ea', bd: '#2f7d70' }), f2 = sign('所以就该这样', 5.6, 1.9, { s: 0.8, bg: '#b8452f', fg: '#fff6e4', bd: '#7a2a1e' }); f1.position.z = 0.09; f2.position.z = -0.09; f2.rotation.x = Math.PI; fl.add(f1, f2, build(b => b.box(0x5a4030, 5.8, 2.1, 0.14, 0, 0, 0))); s.prop(fl, 2.2, 3.7, -0.6, 1, 0, (tau, t, o) => { const k = EASE.io(clamp((tau - 0.41) / 0.09, 0, 1)); o.rotation.x = k * Math.PI; }); s.prop(build(b => b.box(0x5a4030, 0.2, 4.6, 0.2, -3.1, 2.3, 0).box(0x5a4030, 0.2, 4.6, 0.2, 3.1, 2.3, 0).cyl(0x5a4030, 0.06, 0.06, 6.2, 0, 3.7, 0, [0, 0, 1.571])), 2.2, 0, -0.6);
  // 门面（x=300）：正面气派，背面全靠木棍撑着
  const X = 300; floor(s, 0xdccfae, 90, X, 0); s.prop(build(b => { b.box(0xf3eee2, 12, 7.4, 0.24, 0, 3.7, 0).box(0xe0d4ba, 12.6, 0.5, 0.6, 0, 7.5, 0.1).box(0xd0c2a4, 12.6, 0.5, 1, 0, 0.25, 0.4); for (const x of [-5, -3, 3, 5]) b.cyl(0xfffaf0, 0.36, 0.42, 6.6, x, 3.8, 0.5, null, 20).box(0xe0d4ba, 1.1, 0.3, 0.9, x, 7.1, 0.45); b.box(0x7a4a30, 2.4, 4, 0.2, 0, 2.2, 0.16).box(GOLD, 0.14, 0.5, 0.1, -0.25, 2.2, 0.3).box(GOLD, 0.14, 0.5, 0.1, 0.25, 2.2, 0.3); }), X, 0, 0);
  { const sh = new THREE.Shape(); sh.moveTo(-6.3, 0); sh.lineTo(6.3, 0); sh.lineTo(0, 2.3); const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.5, bevelEnabled: false }), new THREE.MeshLambertMaterial({ color: 0xe0d4ba })); m.castShadow = true; s.prop(m, X, 7.75, -0.15); }
  const bn = sign('最 优 架 构', 8, 1.5, { s: 0.95, bg: '#b8452f', fg: '#fff2d0', bd: '#d8b04a' }); bn.position.set(X, 5.9, 0.98); s.g.add(bn);
  s.prop(build(b => { for (const [x, a] of [[-5, 0.5], [-2.6, 0.62], [0.2, 0.52], [2.8, 0.6], [5, 0.48]]) b.box(0x9a7a52, 0.24, 7.6, 0.24, x, 3.1, -2.0, [a, 0, (x * 7 % 3) * 0.05]); b.box(0x9a7a52, 11, 0.2, 0.2, 0, 2.2, -2.6, [0, 0, 0.06]).box(0x8a6a48, 9, 0.2, 0.2, 0.5, 4.4, -1.4, [0, 0, -0.08]); for (let i = 0; i < 6; i++) b.box([0xe9d86a, 0xf0a0a0, 0xa0d0e0][i % 3], 0.6, 0.6, 0.04, -4 + i * 1.5, 3.2 + (i * 5 % 3) * 0.9, -0.15, [0, 0, (i % 3 - 1) * 0.16]); }), X, 0, 0);
  s.prop(P.server(), X - 2.4, 0, -2.9, 1.0, Math.PI + 0.25, blink).rotation.z = 0.14; s.prop(P.server(), X + 3.0, 0, -3.1, 1.0, Math.PI - 0.3, blink).rotation.z = -0.1; for (let i = 0; i < 6; i++) { const c = [0xe07a3a, 0x4f9ad8, 0x6fc07a][i % 3]; let p0 = [X - 3 + i * 0.4, 2.6 - i * 0.2, -2.6]; for (let k = 1; k <= 10; k++) { const p = [X - 3 + i * 0.4 + k * 0.62 + Math.sin(k * 1.7 + i) * 0.4, Math.max(0.1, 1.6 + Math.sin(k * 0.9 + i) * 1.3), -2.9 + Math.cos(k * 1.3 + i * 2) * 0.8]; s.g.add(rope(p0, p, 0.045, c)); p0 = p; } }
  const fr = s.prop(new THREE.Group(), X + 3.0, 2.9, -3.1, 1, 0, (tau, t, o) => { o.children.forEach((h, i) => { const k = (t * 0.6 + i * 0.2) % 1; h.position.y = k * 2.6; h.material.opacity = 0.4 * (1 - k); h.scale.setScalar(0.6 + k * 1.6); }); }); for (let i = 0; i < 5; i++) { const h = halo(0.8, 0x6a625a, 0.4); h.material.blending = THREE.NormalBlending; fr.add(h); }
  who(s, 'boss', 1.6, [[0, X - 1.2, 2.6, 0, 'cheer', { m: 'calm' }], [0.72, X - 1.2, 2.6, 0, 'talk', { m: 'calm' }]]); who(s, 'engineer', 1.45, [[0, X + 0.4, -1.5, 10, 'push', { m: 'sad' }]]); for (let i = 0; i < 3; i++) who(s, 'folk', 1.35, [[0, X + 1.2 + i * 1.3, 4.4 + (i % 2) * 0.6, 200, 'cheer', { m: 'calm' }]], { robe: [0x4f7090, 0x3f7f76, 0x7a4e6a][i], trim: 0x4a4038 });
  return [
    { a: 0, lit: 'room', e: 'soft', c0: on(le, 'MCU', 10, 3, { fov: 28, ap: 9, sh: [-0.08, 0.03] }), c1: on(le, 'MS', 4, 3, { fov: 28, ap: 8, sh: [-0.14, 0.03] }) },
    { a: 0.215, lit: 'room', e: 'lin', kick: [0.49], kickA: 0.9, c0: { t: [0.4, 2.6, 0], d: 14.5, az: -6, el: 3, fov: 32 }, c1: { t: [1.2, 3.1, 0], d: 11.5, az: 3, el: 2, fov: 32 } },
    // 正面看是宫殿，绕过去看是木棍
    { a: 0.62, lit: 'gold', e: 'soft', k: [[0, { t: [X, 3.7, 0], d: 17, az: -4, el: 1, fov: 36 }], [0.3, { t: [X, 3.8, 0], d: 16, az: 12, el: 2, fov: 36 }], [0.85, { t: [X, 3.2, -1], d: 18, az: 146, el: 10, fov: 38 }], [1, { t: [X, 3.0, -1.4], d: 16.5, az: 158, el: 10, fov: 38 }]] },
  ];
} });
// 24：两座楼
scene(24, 24, { chap: C5, lit: 'gold', build(s) {
  floor(s, 0xe3d3ac, 140, 0, 0); for (const [x, z, a, h] of [[-34, -34, 18, 11], [0, -44, 22, 13], [34, -34, 18, 11]]) s.prop(hill(a, h, 0xaab890), x, -0.5, z);
  // 一整块的楼：一根没有缝的曲面塔
  { const pts = Array.from({ length: 40 }, (_, i) => { const u = i / 39; return new THREE.Vector2(3.4 - 1.5 * u + 0.5 * Math.sin(u * 7) * (1 - u * 0.4), u * 22); }); pts.push(new THREE.Vector2(0.001, 24)); const g = new THREE.LatheGeometry(pts, 64), m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: 0x86b9c6 })); m.castShadow = m.receiveShadow = true; s.prop(m, -7.5, 0, -2); s.prop(build(b => b.sph(GOLD, 0.6, 0, 24.3, 0)), -7.5, 0, -2); }
  // 几百个格子的楼
  { const W = 9, H = 17, D2 = 3, N = W * H * 2 + D2 * H * 2, geo = (() => { const b = new B(); b.box(0xffffff, 0.62, 1.16, 0.5, 0, 0, 0).box(0x5a4030, 0.4, 0.7, 0.06, 0, 0, 0.24).sph(0xffe2a0, 0.14, 0, -0.08, 0.27, 1, 1.2, 0.3); return b.geo(); })(), im = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true }), N), M = new THREE.Matrix4(), c = new THREE.Color(), pal = [0xc9604a, 0xd8a85a, 0x8f6fae, 0x5f8fae, 0x6fa88a, 0xe0c890]; let n = 0; const r = rng(3); for (let y = 0; y < H; y++) { for (let x = 0; x < W; x++) for (const z of [1.6, -1.6]) { M.makeRotationY(z < 0 ? Math.PI : 0).setPosition((x - 4) * 0.7, 0.75 + y * 1.28, z); im.setMatrixAt(n, M); im.setColorAt(n++, c.setHex(pal[Math.floor(r() * 6)])); } for (let k = 0; k < D2; k++) for (const x of [1, -1]) { M.makeRotationY(x * Math.PI / 2).setPosition(x * 3.0, 0.75 + y * 1.28, (k - 1) * 0.85); im.setMatrixAt(n, M); im.setColorAt(n++, c.setHex(pal[Math.floor(r() * 6)])); } } im.castShadow = im.receiveShadow = true; im.frustumCulled = false; s.prop(im, 7.5, 0, -2); s.prop(build(b => { b.box(0x6a5240, 6.0, 21.6, 3.1, 0, 10.8, 0).box(0x5a4030, 7, 0.4, 4.2, 0, 22.0, 0).cone(0x7a4e9a, 5, 3, 0, 23.7, 0, [0, 0.785, 0], 0.6); }), 7.5, 0, -2); }
  spi(s, [[0, -7.5, 3.4, 0, 'hold', { m: 'calm' }]], 1.5); lei(s, [[0, 7.5, 2.6, 0, 'hold', { m: 'calm' }]], 1.5);
  // 门口长椅上，没人理的眼睛和耳朵
  const bench = build(b => b.box(0x8a6a48, 4.2, 0.2, 1.1, 0, 0.9, 0).box(0x6a5240, 0.2, 0.9, 0.9, -1.7, 0.45, 0).box(0x6a5240, 0.2, 0.9, 0.9, 1.7, 0.45, 0)); s.prop(bench, 0, 0, 5.2);
  const eyeB = new THREE.Group(); { const b1 = new THREE.Mesh(new THREE.SphereGeometry(0.75, 32, 24), new THREE.MeshLambertMaterial({ color: 0xfffdf6 })); b1.castShadow = true; const ir = new THREE.Mesh(new THREE.SphereGeometry(0.4, 24, 16), new THREE.MeshLambertMaterial({ color: 0x4f8fa8 })); ir.scale.z = 0.35; ir.position.z = 0.63; const pu = new THREE.Mesh(new THREE.SphereGeometry(0.2, 20, 14), basic(INK)); pu.scale.z = 0.4; pu.position.z = 0.74; const sh = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), basic(0xffffff)); sh.position.set(0.1, 0.12, 0.82); eyeB.add(b1, ir, pu, sh); const lid = new THREE.Mesh(new THREE.SphereGeometry(0.79, 32, 16, 0, 6.283, 0, 1.25), new THREE.MeshLambertMaterial({ color: 0xf0c8a8 })); lid.rotation.x = -0.35; eyeB.add(lid); } s.prop(eyeB, -0.95, 1.75, 5.2, 1, 0.2, (tau, t, o) => { o.rotation.y = 0.1 + Math.sin(t * 1.1) * 0.35; o.position.y = 1.75 + Math.abs(Math.sin(t * 1.7)) * 0.05; });
  { const sh = new THREE.Shape(); sh.moveTo(-0.1, -0.85); sh.bezierCurveTo(0.5, -0.9, 0.35, -0.3, 0.55, 0.1); sh.bezierCurveTo(0.85, 0.75, 0.3, 1.1, -0.1, 1.0); sh.bezierCurveTo(-0.6, 0.85, -0.5, 0.2, -0.4, -0.2); sh.bezierCurveTo(-0.35, -0.6, -0.4, -0.8, -0.1, -0.85); const e = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.25, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.12, bevelSegments: 5, curveSegments: 20 }), new THREE.MeshLambertMaterial({ color: 0xf0c8a8 })); e.castShadow = true; const g = new THREE.Group(); g.add(e); const t1 = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.09, 10, 30, 4.4), new THREE.MeshLambertMaterial({ color: 0xd99a80 })); t1.position.set(0.08, 0.42, 0.42); t1.rotation.z = -0.6; const t2 = new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 10), new THREE.MeshLambertMaterial({ color: 0xa8604a })); t2.position.set(0.02, 0.05, 0.36); t2.scale.z = 0.4; g.add(t1, t2); s.prop(g, 0.95, 1.95, 5.1, 1, -0.2, (tau, t, o) => { o.rotation.z = Math.sin(t * 1.3) * 0.06; }); }
  s.label('……', [0, 3.6, 5.2], 0.82, 9, 'say'); s.dia(TERM(800, 130, '理性主义', 'rationalism', 0, 70), 0.5, 0.74);
  return [
    { a: 0, e: 'lin', c0: { t: [-7.5, 2.2, 0], d: 9.5, az: -16, el: -5, fov: 44 }, c1: { t: [-7.5, 15.5, 0], d: 13, az: 14, el: -14, fov: 44 } },
    { a: 0.205, e: 'lin', c0: { t: [7.5, 2.4, 0], d: 9.5, az: 0, el: 0, fov: 44 }, c1: { t: [7.5, 15.0, 0], d: 9.5, az: 0, el: 0, fov: 44 } },
    { a: 0.42, e: 'soft', c0: { t: [0, 9, 0], d: 30, az: -10, el: 3, fov: 40 }, c1: { t: [0, 11, 0], d: 38, az: 8, el: 0, fov: 40 } },
    { a: 0.735, e: 'soft', c0: { t: [0, 2.0, 5.2], d: 5.4, az: 0, el: 6, fov: 32, ap: 8 }, c1: { t: [0, 2.3, 5.2], d: 12, az: 8, el: 5, fov: 36, ap: 4 } },
  ];
} });
// 25：穿过地面，看见地基
scene(25, 25, { chap: C5, lit: 'gold', build(s) {
  // 剖面：地面在 y=0，前面切开；下面是土和地基
  const top = build(b => b.box(0xe3d3ac, 80, 0.6, 20, 0, -0.3, -10.0).box(0x9a7a56, 80, 0.5, 20, 0, -0.85, -10.02)); top.receiveShadow = true; s.prop(top, 0, 0, 0); s.prop(build(b => { b.box(0x5a4434, 80, 16, 1, 0, -9, -9.5); const r = rng(6); for (let i = 0; i < 70; i++) b.sph([0x6a5240, 0x4e3a2c, 0x7a6248][i % 3], 0.3 + r() * 0.6, (r() - 0.5) * 60, -1.8 - r() * 12, -8.9, 1.3, 0.8, 0.4); b.box(0x4a382c, 80, 1, 20, 0, -12.6, -2); }), 0, 0, 0);
  { const pts = Array.from({ length: 30 }, (_, i) => { const u = i / 29; return new THREE.Vector2(3.0 - 1.2 * u + 0.4 * Math.sin(u * 7), u * 18); }); const m = new THREE.Mesh(new THREE.LatheGeometry(pts, 60), new THREE.MeshLambertMaterial({ color: 0x86b9c6 })); m.castShadow = true; s.prop(m, -6.5, 0, -4.5); }
  s.prop(build(b => { const pal = [0xc9604a, 0xd8a85a, 0x8f6fae, 0x5f8fae, 0x6fa88a, 0xe0c890], r = rng(3); b.box(0x6a5240, 6, 18, 3, 0, 9, 0); for (let y = 0; y < 13; y++) for (let x = 0; x < 8; x++) b.box(pal[Math.floor(r() * 6)], 0.64, 1.16, 0.4, (x - 3.5) * 0.74, 0.8 + y * 1.3, 1.6); }), 6.5, 0, -4.5);
  // 地基：几根桩，几块石头，中间空着
  s.prop(build(b => { for (const x of [-8.4, -4.6, 4.6, 8.4]) b.box(0xb8a684, 1.3, 7.2, 1.6, x, -4.6, -4.5); b.box(0xa89672, 18.6, 1.1, 2.4, 0, -1.6, -4.5); for (let i = 0; i < 12; i++) b.box(i % 2 ? 0x9a8868 : 0xa89672, 1.5, 1.0, 2.0, -8.3 + i * 1.5, -8.6, -4.5); }), 0, 0, 0);
  const gap = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 5.4), basic(0x17120f)); gap.position.set(0, -5.2, -8.3); s.g.add(gap); const qm = sign('？', 4, 4, { s: 2.4, fg: '#c9a05a' }); qm.position.set(0.5, -5.2, -8.2); s.g.add(qm);
  for (let i = 0; i < 5; i++) { let p = [(i - 2) * 1.2, -2.15, -3.25]; for (let k = 0; k < 4; k++) { const q = [p[0] + Math.sin(i * 3 + k * 2) * 0.3, p[1] + 0.26, -3.25]; s.g.add(rope(p, q, 0.03, 0x4a3828)); p = q; } }
  const FY = -12.1; const FL = { y: FY }; void FL;
  who(s, 'locke2', 1.5, [[0, -5.4, -2.2, 90, 'walk', { y: FY }], [0.42, -3.0, -2.2, 90, 'idle', { y: FY, m: 'calm' }], [0.6, -3.0, -2.2, 60, 'lookup', { y: FY, m: 'calm' }]]); who(s, 'berkeley', 1.45, [[0, -2.6, -1.6, 90, 'walk', { y: FY }], [0.42, 0.0, -1.6, 0, 'think', { y: FY, m: 'calm' }], [0.6, 0, -1.6, 0, 'think', { y: FY, m: 'up' }]]);
  const hu = who(s, 'hume', 1.55, [[0, 0.4, -2.2, 90, 'walk', { y: FY }], [0.38, 3.2, -2.2, 90, 'strike', { y: FY, m: 'flat' }], [0.62, 3.2, -2.2, -30, 'lookup', { y: FY, m: 'up' }]]); void hu;
  s.prop(build(b => { for (let i = 0; i < 3; i++) b.box(i % 2 ? 0x9a8868 : 0xb8a684, 2.0 - i * 0.2, 1.0, 1.6, 0, 0.5 + i * 1.0, 0); }), 5.4, FY, -2.4);
  const La = light(s, 0xffb860, 70, -1.2, FY + 3.4, 0.4), Lb = light(s, 0xffc880, 60, 0, -5, 1); void Lb; s.prop(P.lantern(), -1.5, FY + 2.5, -1.2, 1.5, 0, (tau, t, o) => { o.rotation.z = Math.sin(t * 1.6) * 0.12; o.position.x = lerp(-3.6, -1.5, sst(0, 0.42, tau)); La.position.x = o.position.x; La.intensity = 66 + Math.sin(t * 13) * 5; }); const hl = halo(1.8, 0xffb050, 0.7); s.prop(hl, -1.5, FY + 2.9, -1.1, 1, 0, (tau, t, o) => { o.position.x = lerp(-3.6, -1.5, sst(0, 0.42, tau)); }); 
  spi(s, [[0, -3.0, -1.4, 0, 'lookup', { m: 'calm' }], [0.12, -3.0, -1.4, 0, 'idle', { m: 'up', gy: -0.8 }]], 1.5); lei(s, [[0, 3.0, -1.4, 0, 'lookup', { m: 'calm' }], [0.12, 3.0, -1.4, 0, 'idle', { m: 'up', gy: -0.8 }]], 1.5);
  s.label('Locke', [-3.0, FY + 3.6, -2.2], 0.3, 9, 'plain'); s.label('Berkeley', [0.0, FY + 3.9, -1.6], 0.34, 9, 'plain'); s.label('Hume', [3.2, FY + 3.7, -2.2], 0.38, 9, 'plain'); s.label('咚咚咚', [0, 3.8, -1.4], 0.05, 0.2, 'say');
  s.sfx = { knock: [0.08, 0.42] };
  return [
    // 从楼顶一路降下来，穿过地面
    { a: 0, lit: 'gold', lit2: 'candle', mix: [0.36, 0.6], e: 'soft', k: [[0, { t: [0, 8.5, -4], d: 25, az: 0, el: 1, fov: 40 }], [0.33, { t: [0, 2.2, -2], d: 14.5, az: 0, el: 1, fov: 40 }], [0.72, { t: [0, FY + 2.6, -2.2], d: 13, az: 0, el: 2, fov: 40 }], [1, { t: [0.2, FY + 2.8, -2.2], d: 11.4, az: 0, el: 1, fov: 40 }]] },
    { a: 0.62, lit: 'candle', e: 'soft', c0: { t: [0.2, FY + 2.5, -2.2], d: 9.6, az: 10, el: -8, fov: 42, ap: 2 }, c1: { t: [0, FY + 5.0, -3.5], d: 17, az: -4, el: -16, fov: 42 } },
  ];
} });
boot();
