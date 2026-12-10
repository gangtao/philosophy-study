# opuscar 采样器（第三方代码）

`sampler.py`、`sfx.py` 拷自 [lemomo-ai/lemo-opuscar](https://github.com/lemomo-ai/lemo-opuscar) 的 `core/audio/`，MIT 许可（见 LICENSE-MIT.txt，版权 SecondFirst Pty Ltd / LemoLab）。唯一改动：`ROOT` 可用环境变量 `PHILO_SAMPLES` 指向采样包目录。

采样包不进仓库：从该项目 GitHub Releases（tag `assets`）下载 `instruments-salamander.tar`（钢琴）和 `instruments-vsco2ce.tar`（弦乐等），解开后把 `core/audio/instruments` 目录设为 `PHILO_SAMPLES`。没有采样包时 classical.py 自动退回原来的合成音色。

采样致谢：Salamander Grand Piano（Alexander Holm，CC BY 3.0）；VSCO 2 Community Edition（Versilian Studios，CC0）。
