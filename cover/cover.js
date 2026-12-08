// 合集封面：用片子里的人物和场景搭一张静帧。?v=A|B|C 选版式，截图见 README。
import { setScript, scene, boot } from '../lecture-02/js/engine.js';
import { hill, pine, temple } from '../lecture-02/js/kit.js';
const v = new URLSearchParams(location.search).get('v') || 'A'; document.body.classList.add(v);
setScript([{ text: '封面' }], [4]);
const G = { thales: ['greek2', { sash: 0x4f7fb0, beard: 'full', hair: 0x4a4038 }], pyth: ['greek', {}], hera: ['greek2', { robe: 0x9a8a7a, trim: 0x5a4a3c, sash: 0xc9523c, beard: 'full', brow: 'angry', hair: 0x2e2824 }], soc: ['greek2', { hair: 0, beard: 'stub', sash: 0x8f8a6a, robe: 0xe6dfcf }], zeno: ['greek3', { sash: 0xd8a634, beard: 'stub' }], locke: ['locke', {}], newton: ['newton', {}], monk: ['monk', {}], sci: ['scientist', {}] };
const put = (s, k, sc, x, z, ry, p) => s.actor(G[k][0], sc, [[0, x, z, ry, p]], G[k][1]);
if (v === 'B') scene(0, 0, {
  cam: [[0, -2.5, 5.6, 30, -2.5, 4.2, 0], [9, -2.5, 5.6, 30, -2.5, 4.2, 0]],
  build(s) {
    for (const [x, z, r, h, c] of [[12, -20, 12, 7.5, 0x9fc0b0], [-4, -22, 9, 4.2, 0xb5cdbb]]) s.prop(hill(r, h, c), x, -0.5, z);
    for (const [x, z, k] of [[-0.6, -6, 1.5], [-2.0, -4.4, 1.1]]) s.prop(pine(k), x, -0.5, z);
    s.disc(6.4, 4.6, 0); s.prop(temple(), 4.9, 0, -3.6);
    put(s, 'soc', 2.1, 5.6, 0.8, -30, 'talk'); s.actor('student', 1.85, [[0, 2.3, 2.0, 50, 'think']]);
  },
});
else scene(0, 0, {
  cam: [[0, 0, 5.4, 30, 0, 5.3, 0], [9, 0, 5.4, 30, 0, 5.3, 0]],
  build(s) {
    for (const [x, z, r, h, c] of [[-17, -16, 9, 5.0, 0x9fc0b0], [15, -20, 12, 7, 0x86ad9c], [3, -18, 7, 3.2, 0xb5cdbb]]) s.prop(hill(r, h, c), x, -0.5, z);
    for (const [x, z, k] of [[-11.5, -6, 1.5], [-13, -4, 1.1], [11.5, -6, 1.6], [13.2, -4, 1.2]]) s.prop(pine(k), x, -0.5, z);
    s.disc(10.5); s.prop(temple(), 0, 0, -4.4);
    put(s, 'thales', 1.55, -7.6, 0.2, 40, 'lookup'); put(s, 'pyth', 1.55, -5.2, -0.9, 30, 'point'); put(s, 'hera', 1.55, -3.1, -0.6, 20, 'idle');
    put(s, 'soc', 1.9, 0.9, 0.3, -15, 'talk'); s.actor('student', 1.7, [[0, -0.9, 3.2, 35, 'think']]);
    put(s, 'monk', 1.55, 3.4, -0.6, -20, 'idle'); put(s, 'locke', 1.55, 5.6, 0.0, -30, 'hold'); put(s, 'newton', 1.55, 7.8, 0.4, -40, 'cheer');
  },
});
await boot(); window.__seek && window.__seek(2);
