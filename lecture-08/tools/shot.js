// 截图自查：node tools/shot.js 句号:百分比 ...（如 0:0.5 13:0.9），或 t=秒数；输出 out/s_<名字>.jpg
// 不带参数：每句截 0.3 和 0.9 两张，拼联系表用
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
const VENDOR = process.env.THREE_DIR || '/home/user/vendor/three', PORT = process.env.PORT || 8770;
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: +(process.env.W || 1920), height: +(process.env.H || 1080) } });
  p.on('console', m => m.type() === 'error' && console.log('console:', m.text())); p.on('pageerror', e => console.log('pageerror:', e.message));
  await p.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', r => r.fulfill({ path: path.join(VENDOR, r.request().url().split('three@0.170.0/')[1]), contentType: 'text/javascript' }));
  await p.goto(`http://127.0.0.1:${PORT}/index.html?shot=1`); await p.waitForFunction(() => window.__info, null, { timeout: 120000 });
  const info = await p.evaluate(() => window.__info); console.log('total', info.total.toFixed(1), 's', info.frames, 'frames');
  fs.mkdirSync('out', { recursive: true });
  let args = process.argv.slice(2); if (!args.length) args = info.lines.flatMap((_, i) => [`${i}:0.3`, `${i}:0.9`]);
  for (const a of args) {
    let t, name; if (a.startsWith('t=')) { t = +a.slice(2); name = 't' + t; } else { const [i, f] = a.split(':').map(Number); t = info.starts[i] + info.durs[i] * f; name = String(i).padStart(2, '0') + '_' + f; }
    await p.evaluate(t => window.__seek(t), t); await p.screenshot({ path: `out/s_${name}.jpg`, quality: 85 });
  }
  await b.close();
})();
