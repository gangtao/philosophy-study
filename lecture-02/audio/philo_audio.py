# 配乐和音效：全部程序合成，时间取自片子自己的时间轴（audio/timeline.json，由 tools/dump_timeline.js 导出）。
# dsp.py / instruments.py / sfx_gen.py 来自 claude-animated-shorts 技能（MIT）。输出 audio/mix.wav。
import json, os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from dsp import *
import instruments as I
import sfx_gen as G

TL = json.load(open(os.path.join(HERE, "timeline.json")))
DUR = TL["frames"] / TL["fps"]; N = ns(DUR); ST, DU, SC = TL["starts"], TL["durs"], TL["scenes"]
LT = lambda i, f=0.0: ST[i] + DU[i] * f
R = rng(7)
r_ = lambda: rng(int(R.integers(1 << 30)))
F = I.m2f
music, sfx = np.zeros((2, N)), np.zeros((2, N))
def add(buf, x, t, p=0.0, g=1.0):
    if 0 <= t < DUR - 0.05: place(buf, pan(x, p) if np.ndim(x) == 1 else x, t, g)

# 五声音阶（D 宫：D E F# A B），慢板，拨弦像古琴，每个场景一段，句子之间留气口
PENTA = [62, 64, 66, 69, 71]
deg = lambda d: PENTA[d % 5] + 12 * (d // 5)
PHRASES = [
    [(0, 2), (2, 1), (3, 1), (4, 2), (3, 1), (2, 1), (0, 3), (None, 1)],
    [(3, 2), (4, 1), (5, 1), (4, 2), (2, 1), (3, 1), (1, 3), (None, 1)],
    [(5, 1), (4, 1), (3, 2), (2, 1), (3, 1), (4, 2), (2, 1), (1, 1), (0, 3), (None, 1)],
    [(0, 1), (2, 1), (4, 2), (5, 1), (7, 1), (5, 2), (4, 1), (3, 1), (2, 3), (None, 1)],
]
Q = 0.62
def tune(t0, t1, k0=0, vel=0.5, oct=0, night=False):
    t, k = t0, k0
    while t < t1 - 2.0:
        for d, q in PHRASES[k % 4]:
            dur = q * Q
            if t >= t1 - 1.0: break
            if d is not None:
                f = F(deg(d) + 12 * oct - (2 if night else 0))
                add(music, I.pluck(f, vel * R.uniform(0.8, 1.0), r_(), dur=max(1.4, dur * 2.2), bright=0.42 if night else 0.55), t + R.uniform(-0.012, 0.012), R.uniform(-0.25, 0.25))
                if q >= 2: add(music, I.pluck(f / 2, vel * 0.55, r_(), dur=2.4, bright=0.3), t, -0.1)
            t += dur
        k += 1
for i, s in enumerate(SC):
    night = s.get("bg") == "night"
    tune(s["t0"] + 0.4, s["t1"], i, 0.5, 0, night)
    roots = [50, 45, 47, 43] if not night else [47, 42]
    t, k = s["t0"], 0
    while t < s["t1"] - 1:
        d = min(8 * Q, s["t1"] - t); r = roots[k % len(roots)]
        add(music, I.pad([F(r), F(r + 7), F(r + 12 + (4 if not night else 3))], d + 0.6, 0.3, r_()), t); t += d; k += 1
    # 标签冒出来：一声很轻的钟琴
    for j, t in enumerate(sorted(s["pops"])):
        add(sfx, I.glock(F(deg(5 + (j * 2) % 6)) * 2, 0.32, r_(), dur=0.9), t + 0.02, R.uniform(-0.4, 0.4))
    # 环境：白天鸟叫，夜里虫鸣
    amb = G.crickets(s["t1"] - s["t0"], r_()) if night else G.bird_chirps(s["t1"] - s["t0"], r_(), density=0.22)
    add(sfx, amb, s["t0"], 0.0, dbg(-11 if night else -15))
# 片名和片尾卡：一个上行的琶音
for a, b in TL["cards"]:
    for k, d in enumerate([0, 2, 4, 5, 7]): add(music, I.glock(F(deg(d)) * 2, 0.5, r_(), dur=2.0), a + 0.25 + k * 0.14, -0.4 + 0.2 * k)
    add(music, I.pad([F(50), F(57), F(66)], b - a, 0.35, r_()), a)
# 几处点题的音效
fx = lambda x, t, db=-8, p=0.0: add(sfx, x, t, p, dbg(db))
fx(G.water_bed(DU[0] + 0.5, r_(), 0.4), LT(0), -21)                                             # 米利都的海边
fx(I.timpani(F(36), 0.9, r_(), dur=2.2), LT(1, 0.25), -6, -0.4); fx(G.whoosh(0.5, r_(), peak=0.6, f_lo=800, f_hi=4000), LT(1, 0.24), -10, -0.4)  # 打雷
fx(G.water_bed(DU[1] * 0.6, r_(), 0.6), LT(1, 0.4), -18, 0.4); fx(G.splash_big(r_()), LT(1, 0.62), -12, 0.4)  # 翻船
for k in range(7): fx(G.clink(r_()), LT(5, 0.81) + k * 0.11, -12, 0.0)                          # 金币
fx(G.whoosh(0.5, r_(), peak=0.4, f_lo=400, f_hi=2000), LT(9, 0.63), -12, -0.2); fx(G.whoosh(0.5, r_(), peak=0.4, f_lo=400, f_hi=2000), LT(9, 0.79), -12, 0.2)  # 接力棒
for frac, ratio in [(0.07, 1), (0.21, 2), (0.57, 1.5), (0.81, 4 / 3)]:                          # 琴弦：基准音、八度、五度、四度
    fx(I.pluck(F(50) * ratio, 0.9, r_(), dur=2.6, bright=0.6), LT(11, frac), -3, 0.0)
fx(G.push_thump(r_()), LT(13, 0.72), -8, -0.3); fx(G.splash_big(r_()), LT(13, 0.95), -9, 0.4)    # 希帕索斯落水
fx(G.water_bed(DU[14] + 0.4, r_(), 0.7, slosh_rate=1.2), LT(14), -19)                           # 河
for k in range(int(DU[19] * 0.7 / 0.17)): fx(G.stroll_step(r_(), 0.3), LT(19, 0.2) + k * 0.17, -16, -0.5 + k * 0.03)  # 阿基里斯在跑
fx(G.hammer_hit(r_(), 0.5), LT(21, 0.8), -12); fx(G.hammer_hit(r_(), 0.5), LT(21, 0.96), -12)    # 积木落位
fx(I.timpani(F(33), 0.9, r_(), dur=2.6), LT(23, 0.57), -5); fx(G.whoosh(0.9, r_(), peak=0.6, f_lo=200, f_hi=1500), LT(23, 0.57), -9)  # 火山喷
fx(G.clink(r_(), bright=0.7), LT(23, 0.86), -6, -0.5)                                           # 铜鞋落地
for k in range(9): fx(G.clink(r_(), bright=1.3), LT(25, 0.12) + k * DU[25] * 0.05, -20, R.uniform(-0.5, 0.2))  # 原子相碰
# 配音：voice/L00.wav … 每句一个文件（tools/voice_join.py 拼好的），放在各句的起点；有配音时配乐让一让
VO = os.path.join(HERE, "..", "voice"); voice = np.zeros((2, N)); has_voice = False
for i in range(len(ST)):
    f = os.path.join(VO, "L%02d.wav" % i)
    if os.path.exists(f):
        x, _sr = read_wav(f); add(voice, x.mean(0), ST[i]); has_voice = True
room = make_ir(0.9, 9, pre=0.01, hf=1.6)
music = music + 0.3 * convolve_st(music.mean(0), room); sfx = hp(sfx + 0.2 * convolve_st(sfx.mean(0), room), 40, 2)
music = music * dbg(-19.0 - integrated(music)); sfx = sfx * dbg(-27.0 - integrated(sfx))
if has_voice:
    voice = voice * dbg(-16.0 - integrated(voice))
    env = (np.abs(voice).max(0) > 1e-3).astype(float); k = ns(0.35); env = np.clip(np.convolve(env, np.hanning(2 * k) / k, "same"), 0, 1)
    music = music * dbg(-27.0 - integrated(music)) * dbg(-4.0 * env)[None, :]; sfx = sfx * dbg(-6.0)
    mix = voice + music + sfx; mix = mix * dbg(-14.5 - integrated(mix))
else:
    mix = music + sfx; mix = mix * dbg(-18.0 - integrated(mix))
peak = np.max(np.abs(mix))
if peak > dbg(-1.5): mix = np.tanh(mix / peak * 1.5) / np.tanh(1.5) * dbg(-1.5)
f = ns(0.4); mix[:, :f] *= np.linspace(0, 1, f)[None, :]; f = ns(1.5); mix[:, -f:] *= np.linspace(1, 0, f)[None, :]
write_wav(os.path.join(HERE, "mix.wav"), mix)
print("mix", round(integrated(mix), 1), "LUFS  peak", round(20 * np.log10(np.max(np.abs(mix))), 1), "dB  dur", mix.shape[1] / SR)
