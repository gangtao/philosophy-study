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

# 配乐：公版西方古典曲子，按乐谱程序合成（classical.py），每讲一首。这一讲：巴赫《G 大调第一号无伴奏大提琴组曲》前奏曲（BWV 1007）
import classical
PIECE, SH = "suite", -7
PENTA = [62 + SH, 64 + SH, 66 + SH, 69 + SH, 71 + SH]   # 钟琴点缀用的五个音，跟着曲子的调走
deg = lambda d: PENTA[d % 5] + 12 * (d // 5)
Q = 0.62
music += classical.music(PIECE, DUR)[:, :N]
for i, s in enumerate(SC):
    bg = s.get("bg"); night = bg in ("night", "candle"); void = bg == "void"
    # 标签冒出来：一声很轻的钟琴
    for j, t in enumerate(sorted(s["pops"])):
        add(sfx, I.glock(F(deg(5 + (j * 2) % 6)) * 2, 0.32, r_(), dur=0.9), t + 0.02, R.uniform(-0.4, 0.4))
    # 环境：白天鸟叫，夜里虫鸣，海边水声；虚空和风暴另配
    L = s["t1"] - s["t0"]
    if s["l0"] == 5: add(sfx, G.water_bed(L, r_(), close=0.6), s["t0"], 0.0, dbg(-12))
    elif s["l0"] == 15: add(sfx, lp(r_().standard_normal(ns(L)), 420, 2) * 0.5, s["t0"], 0.0, dbg(-20))   # 机房的风扇
    elif void or bg == "storm": add(sfx, G.breeze(L, r_()), s["t0"], 0.0, dbg(-20))
    elif night: add(sfx, G.crickets(L, r_()), s["t0"], 0.0, dbg(-16))
    elif bg in ("day", "gold"): add(sfx, G.bird_chirps(L, r_(), density=0.2), s["t0"], 0.0, dbg(-16))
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
CHAP = [s["chap"] for s in SC]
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
def click(r, f=900, big=1.0):   # 一声木头响：骨牌、翻牌、敲门都用它，音高和分量不同
    n = ns(0.16); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * f * t) * np.exp(-t / 0.018) + 0.6 * np.sin(2 * np.pi * f * 2.3 * t) * np.exp(-t / 0.009) + 0.4 * lp(r.standard_normal(n), 4000, 2) * np.exp(-t / 0.006)) * 0.5 * big + big * 0.35 * np.sin(2 * np.pi * f * 0.28 * t) * np.exp(-t / 0.04) * (big > 1)
def puff(r):   # 烛火被吹灭
    n = ns(0.45); t = np.arange(n) / SR; return lp(hp(r.standard_normal(n), 300, 2), 2400, 2) * np.exp(-t / 0.1) * np.clip(t / 0.02, 0, 1) * 0.5
def rumble(r, dur):
    n = ns(dur); t = np.arange(n) / SR; x = lp(r.standard_normal(n), 90, 4); x /= np.abs(x).max(); return x * np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 0.6 * (0.75 + 0.25 * np.sin(2 * np.pi * 7 * t))
def bell(m_, v=0.5, d=3.0):   # 钟：几个不成整数倍的泛音，各自衰减
    n = ns(d); t = np.arange(n) / SR; f = F(m_)
    return v * 0.5 * np.clip(t / 0.003, 0, 1) * sum(a * np.sin(2 * np.pi * f * k * t) * np.exp(-t / (d * q)) for k, a, q in ((0.5, 0.5, 0.5), (1, 1, 0.38), (1.19, 0.5, 0.3), (1.5, 0.35, 0.25), (2, 0.6, 0.2), (2.74, 0.3, 0.12), (4.1, 0.2, 0.06)))
span = lambda i, a, b: LT(i, b) - LT(i, a)
for f in (0.13, 0.24, 0.33, 0.42): fx(puff(r_()), LT(0, f), -3, -0.2)                          # 蜡烛一支支灭
fx(tymp(38, 0.5, 3.0), LT(0, 0.45), -11); fx(G.creak(1.4, r_()), LT(0, 0.72), -11)              # 吊顶俯拍；大门打开
run(1, 0.86, [0, 2, 4, 7], -10)                                                                 # 亮相
fx(tymp(36, 0.45, 2.4), LT(2, 0.02), -12); W_(2, 0.13, -9); fx(G.push_thump(r_()), LT(2, 0.165), -8)   # 影子；一刀
fx(classical.pad([F(55), F(62), F(67)], 4.0, 0.3, r_()), LT(2, 0.34), -13); run(2, 0.9, [4, 2, 0], -12, 0.16)
fx(G.creak(1.0, r_()), LT(3, 0.33), -9); TH(3, 0.345, -8); fx(G.stick_slip(0.8, 60, r_()), LT(3, 0.78), -20)   # 劈开；缝线绷紧
W_(4, 0.46, -11); TH(4, 0.565, -6); fx(tymp(43, 0.55, 3.0), LT(4, 0.565), -9); fx(classical.pad([F(55), F(62), F(67), F(71)], 5.0, 0.35, r_()), LT(4, 0.66), -10)   # 合成一个；太阳
run(5, 0.62, [4, 7], -11); run(5, 0.86, [2, 4], -11)
for k in range(5): fx(click(r_(), 1500, 0.6), LT(6, 0.03 + k * 0.05), -16, -0.4 + 0.2 * (k % 2) * 4)   # 两边记账
run(6, 0.3, [2, 0], -9, 0.18); W_(6, 0.485, -14); fx(I.brush(0.4, r_(), 1.0, swish=True), LT(6, 0.55), -4)
W_(7, 0.16, -8); fx(G.breeze(3.0, r_()), LT(7, 0.22), -10); run(7, 0.52, [0, 1, 2, 3, 4, 5, 6, 7], -13, 0.09); TH(7, 0.832, -6)   # 扔；飞；线早画好；落地
for f in (0.2, 0.31, 0.4): fx(I.brush(0.4, r_(), 0.7, swish=True), LT(8, f), 0)               # 三个粉笔圈
for k, f in enumerate((0.17, 0.32, 0.48)): TH(9, f + 0.02, -11, -0.3 + 0.3 * k); run(9, f + 0.02, [k * 2], -10)   # 三块牌子
fx(tymp(43, 0.4, 2.4), LT(9, 0.78), -13)
for k in range(5): fx(click(r_(), 260, 1.3), LT(10, 0.28) + k * 0.36, -14)                      # 上楼梯
run(10, 0.68, [0, 4, 7], -10, 0.12)
run(11, 0.12, [0, 2, 4, 7], -11, 0.14); fx(G.clink(r_(), 1500), LT(11, 0.5), -12, 0.3); fx(G.clink(r_(), 1200), LT(11, 0.56), -12, -0.3)
for k in range(8): fx(click(r_(), 700, 0.7), LT(11, 0.68) + k * 0.31, -17)                      # 推理机的齿轮
for k in range(14): fx(click(r_(), 1000 + 40 * (k % 3), 0.8), LT(12, 0.235 * k / 14), -15, -0.3 + 0.045 * k)   # 翻牌数数
fx(I.brush(0.5, r_(), 1.2, swish=True), LT(12, 0.29), -2); run(12, 0.82, [4, 7, 9], -9, 0.11)   # 长卷滚开；认出二进制
for k in range(7): fx(click(r_(), 600, 0.7), LT(13, 0.02) + k * 0.4, -17)
W_(13, 0.56, -12); fx(classical.pad([F(55), F(59), F(62), F(67), F(74)], 5.0, 0.35, r_()), LT(13, 0.58), -9); run(13, 0.6, [0, 2, 4, 5, 7, 9, 10, 12], -12, 0.2)   # 拉远
for f in (0.03, 0.05, 0.10, 0.12): fx(click(r_(), 230, 1.6), LT(14, f), -9, -0.2)               # 敲墙，隔壁听不见
for k in range(6): run(14, 0.36 + k * 0.038, [k], -13)                                          # 一人一卷剧本
for k in range(int(span(14, 0.605, 0.9) / 0.62)): fx(click(r_(), 1300 if k % 2 else 1000, 0.7), LT(14, 0.605) + k * 0.62, -13, -0.4 if LT(14, 0.605) + k * 0.62 < LT(14, 0.69) else 0.4)   # 钟摆
for k in range(3): fx(bell(67, 0.5, 3.0), LT(14, 0.9) + k * 0.7, -9, -0.5); fx(bell(67, 0.5, 3.0), LT(14, 0.9) + k * 0.7, -9, 0.5)   # 同时敲响
fx(G.wood_crack(r_()), LT(15, 0.745), -12); TH(15, 0.83, -12, -0.4); TH(15, 0.83, -12, 0.4)     # 拔线；两份协议
for k in range(18): fx(I.musicbox(F([79, 83, 86, 83, 81, 86, 90, 86, 83, 79, 86, 83, 81, 78, 74, 78, 79, 79][k]), 0.45, r_()), LT(16, 0.64) + k * 0.24, -11, -0.2 + 0.4 * (k % 2))   # 八音盒
fx(tymp(33, 0.6, 3.4), LT(17, 0.1), -8); fx(rumble(r_(), 3.0), LT(17, 0.08), -14)               # 妖抬起头
t0_, t1_ = LT(17, 0.44), LT(17, 1.0) + 0.4
for k in range(int((t1_ - t0_) / 0.085)): fx(click(r_(), 1150 + 90 * R.uniform(-1, 1), 0.8), t0_ + k * 0.085, -17, -0.7 + 1.4 * k * 0.085 / (t1_ - t0_))   # 骨牌
W_(18, 0.02, -12); W_(18, 0.2, -12); fx(tymp(38, 0.45, 3.0), LT(18, 0.38), -11)                 # 往回飞；停在第一块前
fx(classical.pad([F(50), F(57), F(62), F(66)], 5.0, 0.32, r_()), LT(18, 0.74), -10)             # 空椅子
fx(G.creak(1.4, r_()), LT(19, 0.63), -11); fx(tymp(36, 0.45, 3.4), LT(19, 0.84), -10)           # 提线
for k in range(7): fx(G.stroll_step(r_()), LT(20, 0.04) + k * 0.34, -18, -0.5 + 0.15 * k)
run(20, 0.34, [9, 7], -12, 0.12)
for f in (0.56, 0.62, 0.68): fx(np.sin(2 * np.pi * 880 * np.arange(ns(0.16)) / SR) * np.hanning(ns(0.16)) * 0.5, LT(20, f), -16)   # 报警灯
run(20, 0.84, [0, 2, 4, 7], -10)
run(21, 0.1, [0, 2, 1, 3], -13, 0.32); fx(classical.pad([F(55), F(62), F(67), F(71)], 5.5, 0.35, r_()), LT(21, 0.5), -10); run(21, 0.62, [4, 7, 9, 11], -10, 0.14)   # 挑一个
fx(rumble(r_(), span(22, 0.03, 0.36) + 0.5), LT(22, 0.03), -3)                                  # 地震
for k in range(9): fx(G.wood_crack(r_()) if k % 3 == 0 else G.push_thump(r_()), LT(22, 0.07 + k * 0.03), -10 - (k % 3) * 2, R.uniform(-0.6, 0.6))
TH(22, 0.86, -7, 0.3)                                                                           # 掉下来的砖
W_(23, 0.47, -11); TH(23, 0.5, -9); fx(G.creak(1.6, r_()), LT(23, 0.86), -11, 0.3)              # 牌子翻面；背后的木棍
run(24, 0.02, [0, 1, 2, 3, 4, 5], -13, 0.2); 
for k in range(9): fx(I.glock(F(deg(k % 6 + 2)) * 2, 0.35, r_(), dur=0.5), LT(24, 0.21) + k * 0.16, -13, -0.3 + 0.07 * k)
for f in (0.03, 0.055): fx(click(r_(), 170, 2.2), LT(25, f), -5)                                # 敲门
W_(25, 0.2, -13); run(25, 0.9, [0, 1, 0, 1], -11, 0.12)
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
