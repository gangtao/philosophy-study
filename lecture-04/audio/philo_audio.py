# 配乐和音效：全部程序合成，时间取自片子自己的时间轴（audio/timeline.json，由 tools/dump_timeline.js 导出）。
# dsp.py / instruments.py / sfx_gen.py 来自 claude-animated-shorts 技能（MIT）。输出 audio/mix.wav。
import json, os, sys
import numpy as np
from scipy.signal import fftconvolve
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from dsp import *
import instruments as I
import sfx_gen as G

TL = json.load(open(os.path.join(HERE, "timeline.json")))
DUR = TL["frames"] / TL["fps"]; N = ns(DUR); ST, DU, SC = TL["starts"], TL["durs"], TL["scenes"]
W = TL.get("warps") or [None] * len(ST)   # 剪过的句子：原配音秒数 → 新配音秒数的分段线性对应
def wmap(w, x):
    if x <= w[0][0]: return w[0][1] + x - w[0][0]
    for p, q in zip(w, w[1:]):
        if x <= q[0]: return p[1] + (q[1] - p[1]) * (x - p[0]) / (q[0] - p[0]) if q[0] - p[0] > 1e-9 else q[1]
    return w[-1][1] + x - w[-1][0]
LT = lambda i, f=0.0: ST[i] + (wmap(W[i], f * W[i][-1][0]) if W[i] else DU[i] * f)
R = rng(7)
r_ = lambda: rng(int(R.integers(1 << 30)))
F = I.m2f
music, sfx = np.zeros((2, N)), np.zeros((2, N))
def add(buf, x, t, p=0.0, g=1.0):
    if 0 <= t < DUR - 0.05: place(buf, pan(x, p) if np.ndim(x) == 1 else x, t, g)

# 配乐：公版西方古典曲子，按乐谱程序合成（classical.py），每讲一首。这一讲：贝多芬《月光》奏鸣曲第一乐章
import classical
PIECE, SH = "moon", 2
PENTA = [62 + SH, 64 + SH, 66 + SH, 69 + SH, 71 + SH]   # 钟琴点缀用的五个音，跟着曲子的调走
deg = lambda d: PENTA[d % 5] + 12 * (d // 5)
Q = 0.62
music += classical.music(PIECE, DUR)[:, :N]
for i, s in enumerate(SC):
    night = s.get("bg") in ("night", "cave"); cave = s.get("bg") == "cave"
    # 标签冒出来：一声很轻的钟琴
    for j, t in enumerate(sorted(s["pops"])):
        add(sfx, I.glock(F(deg(5 + (j * 2) % 6)) * 2, 0.32, r_(), dur=0.9), t + 0.02, R.uniform(-0.4, 0.4))
    # 环境：白天鸟叫，夜里虫鸣
    amb = G.crickets(s["t1"] - s["t0"], r_()) if night else G.bird_chirps(s["t1"] - s["t0"], r_(), density=0.22)
    add(sfx, amb, s["t0"], 0.0, dbg(-30 if cave else -11 if night else -15))
# 材质音效：滴墨（章节口）、毛笔扫纸（片名卡）
def ink_drop(r, big=1.0):
    n = ns(0.5); t = np.arange(n) / SR
    f = 260 + 700 * np.exp(-t / 0.018)                                   # 水滴落下那一声“嘀”：音高往下掉
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.06) * 0.7
    x += np.sin(2 * np.pi * 95 * t) * np.exp(-t / 0.09) * 0.5 * big     # 落在纸上的闷响
    x += lp(r.standard_normal(n), 1800, 2) * np.exp(-t / 0.012) * 0.25
    return x
def brush(r, dur=0.45):
    n = ns(dur); t = np.arange(n) / SR; e = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 1.5
    return hp(lp(r.standard_normal(n), 5200, 2), 900, 2) * e * 0.35
import re
CHAP = re.findall(r"chap: '([^']*)'", open(os.path.join(HERE, "..", "js", "film.js"), encoding="utf-8").read())
assert len(CHAP) == len(SC), (len(CHAP), len(SC))
TURN = ()   # 转折前的真静音：用户 12-10 说听着像技术故障、突然断了，不用
quiet = []
for i in range(1, len(SC)):
    if CHAP[i] != CHAP[i - 1]:
        add(sfx, ink_drop(r_()), SC[i]["t0"] - 0.68, 0.0, dbg(-3))   # 墨团落下的那一刻（engine.js 的 INK=0.7）
        if CHAP[i] in TURN:
            l = SC[i]["l0"]; quiet.append((ST[l - 1] + DU[l - 1] + 0.25, SC[i]["t0"] - 0.8))
# 片名和片尾卡：一个上行的琶音
for a, b in TL["cards"]:
    for k, d in enumerate([0, 2, 4, 5, 7]): add(music, I.glock(F(deg(d)) * 2, 0.5, r_(), dur=2.0), a + 0.25 + k * 0.14, -0.4 + 0.2 * k)
    add(music, classical.pad([F(50 + SH), F(57 + SH), F(66 + SH)], b - a, 0.2, r_()), a)
    add(sfx, brush(r_(), 0.5), a + 0.05, -0.3, dbg(-6))
# 几处点题的音效
fx = lambda x, t, db=-8, p=0.0: add(sfx, x, t, p, dbg(db))
tymp = lambda m, v, d: classical.S.note('timpani', m, d, vel=v) if classical.S else I.timpani(F(m), v, r_(), dur=d)   # 有采样包用真定音鼓
fx(G.hammer_hit(r_(), 0.9), LT(0, 0.42), -8); fx(G.hammer_hit(r_(), 0.9), LT(0, 0.42) + 0.3, -10)      # 法槌：死刑
for k, d in enumerate([4, 7, 9]): fx(I.glock(F(deg(d)) * 2, 0.4, r_(), dur=1.4), LT(3, 0.56) + k * 0.1, -9, -0.2 + 0.2 * k)  # 天上的理念亮起来
for k, d in enumerate([0, 2, 4, 7]): fx(I.glock(F(deg(d)) * 2, 0.4, r_(), dur=1.2), LT(6, 0.3) + k * 0.1, -9, 0.1 * k)       # 圆本身
fx(G.whoosh(0.8, r_(), peak=0.4, f_lo=300, f_hi=1600), LT(11, 0.4), -11, 0.4)                    # 转身看见火
fx(G.whoosh(1.6, r_(), peak=0.5, f_lo=600, f_hi=3200), LT(12, 0.1), -12)                           # 出洞，阳光刺眼
fx(G.oof(r_()), LT(14, 0.34), -12, 0.1)                                                            # 回洞看不清
fx(tymp(38, 0.8, 2.4), LT(15, 0.66), -7)                                          # 就是苏格拉底
for k, d in enumerate([0, 2, 4, 5, 7]): fx(I.glock(F(deg(d)) * 2, 0.4, r_(), dur=1.2), LT(18, 0.9) + k * 0.09, -9, -0.2 + 0.1 * k)  # 男孩找到了
fx(tymp(43, 0.7, 2.0), LT(20, 0.9), -8)                                         # 哲学王
fx(G.splash_big(r_()), LT(21, 0.12), -14, -0.5)                                                   # 船出海
fx(G.push_thump(r_()), LT(21, 0.6), -9, 0.3)                                                     # 被拿下
fx(G.wood_crack(r_()), LT(21, 0.88), -10)                                                         # 上机就崩
for k in range(6): fx(I.glock(F(deg(k)) * 2, 0.3, r_(), dur=0.9), LT(22, 0.72) + k * DU[22] * 0.02, -11, -0.5 + 0.2 * k)   # 九百年的时间条
for f in (0.53, 0.68, 0.9): fx(G.hammer_hit(r_(), 0.4), LT(23, f), -14, 0.0)                        # 一层一层往上摞
fx(G.whoosh(1.4, r_(), peak=0.4, f_lo=300, f_hi=1800), LT(27, 0.55), -12, -0.2)                     # 理念落到事物里
fx(I.glock(F(deg(7)) * 2, 0.5, r_(), dur=1.6), LT(27, 0.86), -8, 0.2)
# 配音：voice/L00.wav … 每句一个文件（tools/voice_join.py 拼好的），放在各句的起点；有配音时配乐让一让
VO = os.path.join(HERE, "..", "voice"); voice = np.zeros((2, N)); has_voice = False
for i in range(len(ST)):
    f = os.path.join(VO, "L%02d.wav" % i)
    if os.path.exists(f):
        x, _sr = read_wav(f); add(voice, x.mean(0), ST[i]); has_voice = True
room = make_ir(1.4, 9, pre=0.01, hf=1.6)
music = music + 0.3 * convolve_st(music.mean(0), room); sfx = hp(sfx + 0.2 * convolve_st(sfx.mean(0), room), 40, 2)
def hush(n_, spans, floor=-60.0, ramp=0.25):
    g = np.zeros(n_)
    for a, b in spans:
        i0, i1 = ns(a), ns(b); g[i0:i1] = 1.0
    k = ns(ramp); g = np.clip(fftconvolve(g, np.hanning(2 * k) / k, "same"), 0, 1)
    return dbg(floor * g)[None, :]
H = hush(N, quiet); music = music * dbg(-19.0 - integrated(music)) * H; sfx = sfx * H
print("静音段", [(round(a, 2), round(b, 2)) for a, b in quiet]); sfx = sfx * dbg(-27.0 - integrated(sfx))
if has_voice:
    voice = voice * dbg(-16.0 - integrated(voice))
    env = (np.abs(voice).max(0) > 1e-3).astype(float); k = ns(0.35); env = np.clip(fftconvolve(env, np.hanning(2 * k) / k, "same"), 0, 1)
    music = music * dbg(-27.0 - integrated(music)) * dbg(-4.0 * env)[None, :]; sfx = sfx * dbg(-6.0)
    mix = voice + music + sfx; mix = mix * dbg(-14.5 - integrated(mix))
else:
    mix = music + sfx; mix = mix * dbg(-18.0 - integrated(mix))
peak = np.max(np.abs(mix))
if peak > dbg(-1.5): mix = np.tanh(mix / peak * 1.5) / np.tanh(1.5) * dbg(-1.5)
f = ns(0.4); mix[:, :f] *= np.linspace(0, 1, f)[None, :]; f = ns(1.5); mix[:, -f:] *= np.linspace(1, 0, f)[None, :]
write_wav(os.path.join(HERE, "mix.wav"), mix)
print("mix", round(integrated(mix), 1), "LUFS  peak", round(20 * np.log10(np.max(np.abs(mix))), 1), "dB  dur", mix.shape[1] / SR)
