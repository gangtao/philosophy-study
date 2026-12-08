// 截封面：node cover/shot.js（先在仓库根目录起静态服务，PORT 默认 8772），输出 cover/cover-A.jpg 等
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } }); p.on('pageerror', e => console.log('pageerror:', e.message));
  await p.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', r => r.fulfill({ path: path.join(process.env.THREE_DIR || '/home/user/vendor/three', r.request().url().split('three@0.170.0/')[1]), contentType: 'text/javascript' }));
  for (const v of (process.argv[2] || 'A,B').split(',')) { await p.goto(`http://127.0.0.1:${process.env.PORT || 8772}/cover/index.html?shot=1&v=${v}`); await p.waitForFunction(() => window.__info, null, { timeout: 120000 }); await p.evaluate(() => window.__seek(2)); await p.screenshot({ path: path.join(__dirname, `cover-${v}.jpg`), quality: 92 }); console.log('cover-' + v); }
  await b.close();
})();
