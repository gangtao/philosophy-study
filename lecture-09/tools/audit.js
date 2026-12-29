// 重叠自查：每 0.2 秒看一遍，报出 标签压标签、标签压左上角章节牌、标签压字幕、标签出画。
// node tools/audit.js   （无输出即通过）
const { chromium } = require('playwright'); const path = require('path');
const VENDOR = process.env.THREE_DIR || '/home/user/vendor/three', PORT = process.env.PORT || 8770;
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  await p.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', r => r.fulfill({ path: path.join(VENDOR, r.request().url().split('three@0.170.0/')[1]), contentType: 'text/javascript' }));
  await p.goto(`http://127.0.0.1:${PORT}/index.html?shot=1&nodraw=1`); await p.waitForFunction(() => window.__info, null, { timeout: 120000 });
  const info = await p.evaluate(() => window.__info), seen = {};
  const [pi, pn] = (process.env.PART || '0/1').split('/').map(Number), t00 = info.total * pi / pn;   // PART=0/4 … 3/4 四份并行
  for (let t = t00; t < info.total * (pi + 1) / pn; t += 0.2) {
    const hits = await p.evaluate(t => {
      window.__seek(t); const out = [], vis = e => e.style.display !== 'none' && +(e.style.opacity || 1) > 0.5 && e.textContent.trim();
      if (document.getElementById('card').style.display !== 'none') return out;
      const R = e => { const r = e.getBoundingClientRect(); return { n: e.textContent.trim().slice(0, 14), l: r.left, t: r.top, r: r.right, b: r.bottom }; };
      const dvis = e => { for (let n = e; n && n.tagName !== 'BODY'; n = n.parentNode) if (n.style && (n.style.display === 'none' || +(n.style.opacity || 1) < 0.5)) return false; return e.textContent.trim(); };
      const labs = [...document.querySelectorAll('.lab')].filter(vis).map(R).concat([...document.querySelectorAll('svg.board text:not(.deco)')].filter(dvis).map(e => { const o = R(e); o.l += 3; o.r -= 3; o.t += 6; o.b -= 6; return o; })), fixed = ['chap', 'sub'].map(id => document.getElementById(id)).filter(vis).map(e => { const o = R(e); if (e.id === 'sub') { const rg = document.createRange(); rg.selectNodeContents(e); const r = rg.getBoundingClientRect(); Object.assign(o, { l: r.left, r: r.right, t: r.top, b: r.bottom }); } o.n = '[' + e.id + ']'; return o; });
      const ov = (a, b) => Math.min(a.r, b.r) - Math.max(a.l, b.l) > 4 && Math.min(a.b, b.b) - Math.max(a.t, b.t) > 4;
      labs.forEach((a, i) => { if (a.l < 4 || a.t < 4 || a.r > innerWidth - 4 || a.b > innerHeight - 4) out.push(a.n + ' 出画'); for (const f of fixed) if (ov(a, f)) out.push(a.n + ' 压 ' + f.n); for (let j = i + 1; j < labs.length; j++) if (ov(a, labs[j])) out.push(a.n + ' 压 ' + labs[j].n); });
      return out;
    }, t);
    for (const h of hits) (seen[h] ||= []).push(t);
  }
  for (const [h, ts] of Object.entries(seen)) console.log(`${ts[0].toFixed(1)}–${ts.at(-1).toFixed(1)}s  ${h}`);
  console.log(Object.keys(seen).length ? `共 ${Object.keys(seen).length} 处` : '通过：没有重叠');
  await b.close();
})();
