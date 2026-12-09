// 逐帧渲染：node tools/render.js 起始帧 结束帧(不含) 输出目录。环境变量 W/H 画面大小，FPS 帧率（默认 30）。
// 画面是时间的纯函数，所以可以开几个进程各渲一段（见 tools/render_parallel.sh）。
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
const VENDOR = process.env.THREE_DIR || '/home/user/vendor/three', PORT = process.env.PORT || 8770;
const [a, b, dir] = [+process.argv[2], +process.argv[3], process.argv[4] || 'out/frames'], FPS = +(process.env.FPS || 30);
(async () => {
  const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await br.newPage({ viewport: { width: +(process.env.W || 1920), height: +(process.env.H || 1080) } });
  p.on('pageerror', e => console.log('pageerror:', e.message));
  await p.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', r => r.fulfill({ path: path.join(VENDOR, r.request().url().split('three@0.170.0/')[1]), contentType: 'text/javascript' }));
  await p.goto(`http://127.0.0.1:${PORT}/index.html?shot=1`); await p.waitForFunction(() => window.__info, null, { timeout: 120000 });
  fs.mkdirSync(dir, { recursive: true }); const t0 = Date.now();
  for (let f = a; f < b; f++) { await p.evaluate(t => window.__seek(t), f / FPS); await p.screenshot({ path: `${dir}/f${String(f).padStart(5, '0')}.jpg`, quality: 92 }); }
  console.log(`frames ${a}-${b} done, ${((Date.now() - t0) / (b - a)).toFixed(0)} ms/frame`); await br.close();
})();
