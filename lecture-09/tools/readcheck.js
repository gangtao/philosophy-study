// 阅读时间自查（借鉴 lemo-opuscar 的 readcheck）：每 0.1 秒看一遍画面上的字，统计每块字连续可见多久。
// 规矩：字幕每段至少 1.8 秒；标签和图表文字至少“字数 ÷ 4.5 + 1.5”秒（一张图表按整组算字数）；片名卡至少 4 秒。
// node tools/readcheck.js   （最后一行“通过”才算过）
const { chromium } = require('playwright'); const path = require('path');
const VENDOR = process.env.THREE_DIR || '/home/user/vendor/three', PORT = process.env.PORT || 8770, DT = 0.1;
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  await p.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', r => r.fulfill({ path: path.join(VENDOR, r.request().url().split('three@0.170.0/')[1]), contentType: 'text/javascript' }));
  await p.goto(`http://127.0.0.1:${PORT}/index.html?shot=1&nodraw=1`); await p.waitForFunction(() => window.__info, null, { timeout: 120000 });
  const info = await p.evaluate(() => window.__info);
  const open = {}, done = [];
  for (let t = 0; t < info.total; t += DT) {
    const vis = await p.evaluate(t => {
      window.__seek(t); const out = {};
      const shown = e => { for (let n = e; n && n.tagName !== 'BODY'; n = n.parentNode) if (n.style && (n.style.display === 'none' || +(n.style.opacity === '' ? 1 : n.style.opacity) < 0.5)) return false; return true; };
      const card = document.getElementById('card'); if (card.style.display !== 'none' && +card.style.opacity > 0.5) { out['卡|' + card.textContent.trim().slice(0, 12)] = card.textContent.replace(/\s/g, ''); return out; }
      const sub = document.getElementById('sub'); if (sub.textContent.trim() && +sub.style.opacity > 0.5) out['字幕|' + sub.textContent.trim()] = sub.textContent.trim();
      document.querySelectorAll('.lab').forEach((e, i) => { if (shown(e) && e.textContent.trim()) out['标签' + i + '|' + e.textContent.trim()] = e.textContent.trim(); });
      document.querySelectorAll('svg.board g.dg').forEach((g, i) => { const txt = [...g.querySelectorAll('text:not(.deco)')].filter(shown).map(e => e.textContent.trim()).join(''); if (txt && shown(g)) out['图' + i + '|' + txt.slice(0, 16)] = txt; });
      return out;
    }, t);
    for (const k of Object.keys(open)) if (!(k in vis)) { done.push({ k, ...open[k], t1: t }); delete open[k]; }
    for (const [k, txt] of Object.entries(vis)) if (!(k in open)) open[k] = { t0: t, txt };
  }
  const n = s => (s.match(/[㐀-鿿]/g) || []).length + (s.match(/[A-Za-z]+/g) || []).length + (s.match(/\d+/g) || []).length;
  let bad = 0;
  for (const d of done) {
    const kind = d.k.split('|')[0], dur = d.t1 - d.t0;
    const need = kind === '字幕' ? 1.8 : kind === '卡' ? 4 : n(d.txt) / 4.5 + 1.5;
    if (dur + DT < need) { bad++; console.log(`${d.t0.toFixed(1)}s  停 ${dur.toFixed(1)} 秒，要 ${need.toFixed(1)} 秒  ${kind.replace(/\d+/, '')}：${d.txt.slice(0, 30)}`); }
  }
  console.log(bad ? `共 ${bad} 处太短` : '通过：所有文字都停够了');
  await b.close();
})();
