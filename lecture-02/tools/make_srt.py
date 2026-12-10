# 从 audio/timeline.json 导出字幕 srt：每句按标点切成小段，时间按字数分配，短于 1.8 秒的并到下一段。
# 用法：python3 tools/make_srt.py > out/philosophy-NN.srt
import json, os, re, sys
TL = json.load(open(os.path.join(os.path.dirname(__file__), '..', 'audio', 'timeline.json'), encoding='utf-8'))
def ts(t):
    t = max(0.0, t); h, r = divmod(t, 3600); m, s = divmod(r, 60)
    return '%02d:%02d:%02d,%03d' % (h, m, int(s), round((s - int(s)) * 1000) % 1000)
def chunks(line, maxc=18):
    parts = [p for p in re.split(r'(?<=[，。？！；：])', line) if p.strip()]
    out = []
    for p in parts:
        if out and len(out[-1]) + len(p) <= maxc: out[-1] += p
        else: out.append(p)
    return out
n = 0
for st, du, line in zip(TL['starts'], TL['durs'], TL['lines']):
    cs = chunks(line.strip()); tot = sum(len(c) for c in cs); t = st; segs = []
    for c in cs:
        d = du * len(c) / tot; segs.append([t, t + d, c]); t += d
    i = 0
    while i < len(segs) - 1:
        if segs[i][1] - segs[i][0] < 1.8 or segs[i + 1][1] - segs[i + 1][0] < 1.8:
            segs[i] = [segs[i][0], segs[i + 1][1], segs[i][2] + segs[i + 1][2]]; del segs[i + 1]
        else: i += 1
    for k, (a, b, c) in enumerate(segs):
        n += 1; c = re.sub(r'[，。；：]$', '', c); b += 0.25 if k == len(segs) - 1 else 0   # 句末多留一点
        print(n); print(ts(a), '-->', ts(b)); print(c); print()
