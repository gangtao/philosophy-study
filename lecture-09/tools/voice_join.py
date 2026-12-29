# 把逐句的配音小段拼成每句解说一个文件，并写出 timing.json（每句时长），画面据此重新排时间。
# 用法：python3 tools/voice_join.py 配音目录（里面是 L00_1.wav、L00_2a.wav …）
# 停顿不指望语音合成自己停：句号、问号之间固定加 0.46 秒，冒号后 0.34 秒，逗号处切开的小段之间 0.24 秒。
import sys, os, re, json, glob
import numpy as np
from scipy.signal import resample_poly
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'audio'))
from dsp import read_wav, write_wav, SR
src = sys.argv[1]; out = os.path.join(HERE, '..', 'voice'); os.makedirs(out, exist_ok=True)
sb = json.load(open(os.path.join(out, 'storyboard.json'), encoding='utf-8'))
def load(f):
    x, sr = read_wav(f); x = x.mean(0)
    if sr != SR: x = resample_poly(x, SR, sr)
    a = np.abs(x); th = max(1e-4, a.max() * 0.02); idx = np.where(a > th)[0]   # 掐掉头尾的静音
    return x[max(0, idx[0] - int(0.02 * SR)): idx[-1] + int(0.06 * SR)]
durs, warps = [], []   # warps：每句里“第几个字 → 第几秒”的分段对应（小段的起止），场景里按字数比例写的 τ 靠它落到对应的词上
for sc in sb['scenes']:
    parts, w, ch, tt = [], [[0, 0.0]], 0, 0.0
    for k, ln in enumerate(sc['lines']):
        x = load(os.path.join(src, ln['id'] + '.wav'))
        if k:
            prev = sc['lines'][k - 1]; same = re.sub(r'[a-f]$', '', prev['id']) == re.sub(r'[a-f]$', '', ln['id'])
            gap = 0.24 if same else 0.34 if prev['text'].endswith('：') else 0.46
            parts.append(np.zeros(int(gap * SR))); tt += int(gap * SR) / SR; w.append([ch, round(tt, 3)])
        parts.append(x); ch += len(ln['text']); tt += len(x) / SR; w.append([ch, round(tt, 3)])
    y = np.concatenate(parts); write_wav(os.path.join(out, sc['id'] + '.wav'), np.stack([y, y])); durs.append(round(len(y) / SR, 3)); warps.append(w)
json.dump({'durs': durs, 'w': warps}, open(os.path.join(HERE, '..', 'timing.json'), 'w'))
print('lines', len(durs), 'voice total', round(sum(durs), 1), 's')
