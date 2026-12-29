// 把片子的时间轴导出给配乐脚本：node tools/dump_timeline.js > audio/timeline.json
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const p = await b.newPage();
  await p.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', r => r.fulfill({ path: path.join(process.env.THREE_DIR || '/home/user/vendor/three', r.request().url().split('three@0.170.0/')[1]), contentType: 'text/javascript' }));
  await p.goto(`http://127.0.0.1:${process.env.PORT || 8770}/index.html?shot=1`); await p.waitForFunction(() => window.__info);
  console.log(JSON.stringify(await p.evaluate(() => window.__info), null, 1)); await b.close();
})();
