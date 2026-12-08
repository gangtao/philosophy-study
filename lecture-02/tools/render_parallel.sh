#!/bin/bash
# 分段并行渲染再拼成无声视频：tools/render_parallel.sh 输出.mp4 [进程数]
# 例：W=960 H=540 FPS=15 tools/render_parallel.sh out/preview.mp4 4
set -e
OUT=${1:-out/video.mp4}; N=${2:-4}; FPS=${FPS:-30}; DIR=out/frames_${W:-1920}_$FPS
TOTAL=$(node -e "
const {chromium}=require('playwright');const path=require('path');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage();
await p.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**',r=>r.fulfill({path:path.join(process.env.THREE_DIR||'/home/user/vendor/three',r.request().url().split('three@0.170.0/')[1]),contentType:'text/javascript'}));
await p.goto('http://127.0.0.1:${PORT:-8770}/index.html?shot=1');await p.waitForFunction(()=>window.__info);console.log(Math.ceil((await p.evaluate(()=>window.__info.total))*$FPS));await b.close();})()")
echo "total frames: $TOTAL"; rm -rf $DIR; STEP=$(( (TOTAL + N - 1) / N ))
for i in $(seq 0 $((N-1))); do A=$((i*STEP)); B=$((A+STEP)); [ $B -gt $TOTAL ] && B=$TOTAL; node tools/render.js $A $B $DIR & done; wait
ffmpeg -y -loglevel error -framerate $FPS -i $DIR/f%05d.jpg -c:v libx264 -crf 17 -pix_fmt yuv420p -r $FPS $OUT && echo "wrote $OUT"
