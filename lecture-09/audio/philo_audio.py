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

# 配乐：公版西方古典曲子，按乐谱程序合成（classical.py），每讲一首。这一讲：巴赫《耶稣，世人仰望的喜悦》（BWV 147）
import classical
PIECE, SH = "jesu", -7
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
run = lambda i, f, ds, db=-9, step=0.1: [fx(I.glock(F(deg(d)) * 2, 0.4, r_(), dur=1.2), LT(i, f) + k * step, db, -0.2 + 0.1 * k) for k, d in enumerate(ds)]
W_ = lambda i, f, db=-13, p=0.0: fx(G.whoosh(0.8, r_(), peak=0.4, f_lo=500, f_hi=3200), LT(i, f), db, p)
TH = lambda i, f, db=-10, p=0.0: fx(G.push_thump(r_()), LT(i, f), db, p)
fx(G.clink(r_(), 2200), LT(0, 0.66), -11, 0.3); fx(tymp(38, 0.5, 2.6), LT(0, 0.9), -11)        # 拔剑；对手亮相
for k in range(3): TH(1, 0.5 + k * 0.07, -11, 0.3)                                              # 拆大厦
run(1, 0.86, [0, 2, 4], -10)
TH(2, 0.5, -11); fx(G.creak(1.2, r_()), LT(2, 0.8), -12, 0.4)                                   # 打叉；房子歪了
run(3, 0.45, [0, 4], -10); run(3, 0.7, [0, 2, 4, 7], -10)                                       # 点；曲线
run(4, 0.6, [0], -9); run(4, 0.75, [2], -9); run(4, 0.9, [4], -9)                               # 公理 推理 全部知识
fx(G.clink(r_(), 1400), LT(5, 0.35), -11, -0.2); run(5, 0.62, [0, 4], -10)                      # 关卡；零信任
W_(6, 0.03); run(6, 0.3, [2, 0], -10)                                                           # 第一刀
run(7, 0.2, [0, 2], -10); run(7, 0.8, [2, 0], -10)
W_(8, 0.03); fx(classical.pad([F(57 + SH), F(64 + SH), F(69 + SH)], 5.0, 0.3, r_()), LT(8, 0.4), -12)   # 第二刀；梦
W_(9, 0.03, -11); fx(tymp(36, 0.6, 3.0), LT(9, 0.45), -10, 0.3); run(9, 0.85, [9, 7, 4, 2, 0], -12, 0.07)   # 第三刀；恶魔；模拟
TH(10, 0.08, -11); run(10, 0.45, [0, 4, 7], -9, 0.14)                                           # 拆光；拆不掉的那一块
fx(tymp(38, 0.6, 2.8), LT(11, 0.02), -10); run(11, 0.82, [0, 2, 4, 7], -10)                     # 我思故我在；走出学院
run(12, 0.2, [0, 4], -10); fx(G.clink(r_(), 1800), LT(12, 0.72), -11, 0.2)                      # 可信内核
run(13, 0.3, [4, 2], -10); run(13, 0.5, [2, 0], -10); run(13, 0.8, [0], -10)                    # 三个不保证
run(14, 0.3, [0, 2], -10); W_(14, 0.5, -14, 0.3)
run(15, 0.15, [0], -9); run(15, 0.45, [2], -9); TH(15, 0.6, -11, 0.2); run(15, 0.9, [4, 2], -10)   # 两层；断电
run(16, 0.4, [0, 4], -10); TH(16, 0.62, -11, 0.2); TH(16, 0.76, -11, 0.2)                       # 规矩；积木请回来
W_(17, 0.1, -13, 0.3); fx(classical.pad([F(62 + SH), F(66 + SH), F(69 + SH)], 5.0, 0.3, r_()), LT(17, 0.4), -11)   # 恶魔；那道光
run(18, 0.3, [0, 2], -10); run(18, 0.55, [2, 0], -10); fx(tymp(40, 0.5, 2.4), LT(18, 0.8), -11)   # 证明 担保；循环
run(19, 0.2, [0, 0], -10, 0.25); run(19, 0.55, [4, 0], -10); run(19, 0.85, [2], -10)
run(20, 0.3, [7, 9], -10); fx(G.hammer_hit(r_(), 0.5), LT(20, 0.6), -12, 0.3); fx(tymp(40, 0.5, 2.4), LT(20, 0.9), -11)   # 心灵；机器；二元论
run(21, 0.2, [0, 4], -10); W_(21, 0.75, -13)                                                    # 穿过去了
run(22, 0.12, [4], -10); TH(22, 0.4, -11); fx(G.clink(r_(), 1400), LT(22, 0.8), -11, 0.2)       # 松果腺；搬家；接口
run(23, 0.3, [0, 2, 4], -11, 0.3); fx(tymp(36, 0.4, 3.0), LT(23, 0.62), -12)                    # 转手；博物馆
run(24, 0.3, [0, 2, 4], -10, 0.14); run(24, 0.7, [4, 7, 9], -9, 0.14)                           # 转向
run(25, 0.3, [0, 4], -10); run(25, 0.7, [0, 1, 0, 1], -11, 0.12)                                # 下一讲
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
