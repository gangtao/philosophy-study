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

# 配乐：公版西方古典曲子，按乐谱程序合成（classical.py），每讲一首。这一讲：佩措尔德 G 大调小步舞曲（BWV Anh. 114）
import classical
PIECE, SH = "minuet", 0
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
# 开头改过稿的句子：音效点仍按旧稿的比例写，这里换算（同 engine.js 的 re）
RE = {11: [16, 28, 54, 66], 14: [0, 13, 44, 57], 16: [8, 16, 53, 61], 17: [0, 13, 41, 54], 19: [0, 11, 66, 77]}
_LT = LT
def LT(i, f=0.0):
    if i in RE:
        r, p, a, b = RE[i]; c = f * a; f = (c * p / r if c < r else c - r + p) / b
    return _LT(i, f)
run = lambda i, f, ds, db=-9, step=0.1: [fx(I.glock(F(deg(d)) * 2, 0.4, r_(), dur=1.2), LT(i, f) + k * step, db, -0.2 + 0.1 * k) for k, d in enumerate(ds)]
fx(G.push_thump(r_()), LT(1, 0.62), -10, 0.3)                                                # 拆台：石板抽走，老师掉下一级
for f in (0.46, 0.8, 0.86): fx(I.glock(F(deg(7)) * 2, 0.45, r_(), dur=1.4), LT(2, f), -9, 0.2)   # 天上的金色副本一个个冒出来
fx(G.whoosh(1.4, r_(), peak=0.4, f_lo=300, f_hi=1800), LT(3, 0.12), -12, -0.2); run(3, 0.34, [0, 2, 4, 7])   # 形式落回橡树
for f in (0.22, 0.27): fx(G.hammer_hit(r_(), 0.7), LT(4, f), -10)                               # 打青铜
run(4, 0.4, [4, 7], -10); run(4, 0.54, [2, 5], -10)
for f in (0.6, 0.66): fx(G.hammer_hit(r_(), 0.6), LT(7, f), -11, 0.3)                           # 谁做的：雕塑家
for k in range(3): fx(G.push_thump(r_()), LT(9, 0.64) + k * 0.9, -17, 0.3)                      # 心跳
run(12, 0.72, [0, 1, 2, 3, 4, 5, 7], -10, 0.16)                                                # 橡子长成橡树
for k, d in enumerate([0, 2, 4, 2, 5, 4, 7, 5]): fx(I.pluck(F(deg(d)), 0.5, r_(), dur=1.6, bright=0.5, pos=0.2), LT(16, 0.66) + k * 0.3, -9, 0.2)   # 琴师弹琴
t0, t1 = LT(19, 0.58), LT(19, 0.96)
for k in range(int((t1 - t0) / 0.48)): fx(G.stroll_step(r_(), 0.4), t0 + k * 0.48, -17, -0.3 + 0.6 * k * 0.48 / (t1 - t0))   # 回廊里的脚步
fx(G.whoosh(0.9, r_(), peak=0.45, f_lo=500, f_hi=3000), LT(20, 0.64), -12); fx(tymp(43, 0.7, 2.0), LT(20, 0.68), -8)   # 王子长成大帝
fx(G.hammer_hit(r_(), 0.9), LT(21, 0.24), -9); fx(tymp(38, 0.8, 2.4), LT(21, 0.57), -7)        # 罪名：不敬神
fx(tymp(40, 0.5, 2.6), LT(22, 0.18), -11)                                                    # 我不让雅典人……
fx(G.push_thump(r_()), LT(23, 0.92), -8, 0.5)                                                # 两个球同时落地
run(24, 0.9, [0, 2, 4, 7], -10)
fx(tymp(36, 0.8, 3.0), LT(26, 0.3), -9, -0.3)                                                # 乱世的雷
for k, f in enumerate((0.66, 0.71, 0.76)): fx(I.glock(F(deg(4 + k * 2)) * 2, 0.45, r_(), dur=1.4), LT(26, f), -8, -0.4 + 0.4 * k)   # 三家药房开张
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
