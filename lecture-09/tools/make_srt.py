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
def wmap(w, x):   # 第几个字 → 第几秒（timing.json 里每小段的起止）
    for p, q in zip(w, w[1:]):
        if x <= q[0]: return p[1] + (q[1] - p[1]) * (x - p[0]) / (q[0] - p[0]) if q[0] - p[0] > 1e-9 else p[1]
    return w[-1][1]
W = TL.get('warps') or [None] * len(TL['lines'])
for st, du, line, w in zip(TL['starts'], TL['durs'], TL['lines'], W):
    cs = chunks(line.strip()); tot = sum(len(c) for c in cs); segs = []; k = 0
    for c in cs:
        if w: a_, b_ = st + wmap(w, k / tot * w[-1][0] + 1e-6), st + wmap(w, (k + len(c)) / tot * w[-1][0])
        else: a_, b_ = st + du * k / tot, st + du * (k + len(c)) / tot
        segs.append([a_, b_, c]); k += len(c)
    i = 0
    while i < len(segs) - 1:
        if segs[i][1] - segs[i][0] < 1.8 or segs[i + 1][1] - segs[i + 1][0] < 1.8:
            segs[i] = [segs[i][0], segs[i + 1][1], segs[i][2] + segs[i + 1][2]]; del segs[i + 1]
        else: i += 1
    for k, (a, b, c) in enumerate(segs):
        n += 1; c = re.sub(r'[，。；：]$', '', c); b += 0.25 if k == len(segs) - 1 else 0   # 句末多留一点
        print(n); print(ts(a), '-->', ts(b)); print(c); print()
