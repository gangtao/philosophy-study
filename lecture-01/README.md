# 第 1 讲：什么是哲学

《思想的力量》第 1 讲的水墨 Q 版讲解短片。横屏 1920×1080，约 3 分钟，字幕、配乐和音效，没有配音。

- `storyboard.md`：分镜和解说稿。
- `index.html` + `js/`：片子本身，一个 three.js 页面。
  - `js/film.js`：解说稿、14 个场景、人物走位、标签、镜头。
  - `js/engine.js`：时间轴。解说一句一句排时间，所有东西都写成“第几句的百分之几”，画面是时间的纯函数。
  - `js/chibi.js`：Q 版人物（取自三国沙盘，加了哲学人物和姿态）。`js/kit.js`：圆台、远山、松树、神庙。
- `audio/philo_audio.py`：配乐和音效，全部程序合成，时间取自 `audio/timeline.json`。
- `tools/`：截图、联系表、重叠自查、分段并行渲染。

## 看

在本目录起一个静态服务，浏览器打开 `index.html` 就会播放；`?t=60` 从第 60 秒开始。

```
python3 -m http.server 8770
```

## 出片

需要 node、playwright、ffmpeg，python 需要 numpy、scipy、Pillow。three.js 0.170 走 CDN；渲染脚本把 CDN 请求转到本地（`THREE_DIR` 指向解压后的 three 包）。

```
node tools/audit.js                                   # 标签重叠、出画自查，应输出“通过”
node tools/shot.js && python3 tools/sheet.py          # 每句两张截图，拼联系表
node tools/dump_timeline.js > audio/timeline.json
python3 audio/philo_audio.py                          # 出 audio/mix.wav
tools/render_parallel.sh out/video.mp4 4              # 四个进程分段渲染
ffmpeg -i out/video.mp4 -i audio/mix.wav -map 0:v -map 1:a -c:v libx264 -crf 20 -c:a aac -shortest out/philosophy-01.mp4
```

## 改稿和加配音

- 改解说：改 `js/film.js` 开头的 `SCRIPT`，时间自动重排。
- 加配音：把每句的起止秒数写进 `timing.json`（`{"lines": [[起, 止], ...]}`），镜头、字幕、配乐都会跟着对齐。
- 新标签加完跑一遍 `tools/audit.js`。左上角有章节牌，标签要避开；标签高度超过 8 左右会出画。


## 网页版

`index.html` 直接能看：声音用 `audio/mix.m4a`（由 `audio/mix.wav` 转出：`ffmpeg -i audio/mix.wav -c:a aac -b:a 128k audio/mix.m4a`），画面时间跟着声音走。带 `?shot=1` 时不显示播放按钮和进度条，给截图和渲染工具用。
