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
    night = s["bg"] == "night"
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
fx(G.whoosh(DU[1] * 0.6, r_(), peak=0.5, f_lo=500, f_hi=2400), LT(1, 0.0), -10, 0.0)          # 那张纸飞过大海
fx(G.water_bed(LT(1, 0.7) - LT(0), r_(), 0.4), LT(0), -20)                                      # 海
fx(G.applause(1.6, r_(), people=6), LT(1, 0.62), -16, 0.3)                                      # 签字桌边
for k in range(16): fx(G.stroll_step(r_(), 0.4), LT(3, 0.06) + k * 0.26, -15, -0.6 + k * 0.08)  # 跟着错的念头齐步走
fx(G.whoosh(0.7, r_(), peak=0.4, f_lo=300, f_hi=1800), LT(9, 0.3), -10)                         # 掀幕布
fx(I.glock(F(86), 0.7, r_()), LT(10, 0.8), -4)                                                  # “之后”变“之上”
fx(G.rattle(DU[13] * 0.56, r_(), density=22, heavy=True), LT(13, 0.3), -14, -0.4)               # 电车
fx(I.timpani(F(38), 0.7, r_(), dur=1.6), LT(13, 0.86), -8)                                      # 定格
fx(G.creak(0.5, r_()), LT(15, 0.06), -12, -0.3)                                                 # 工具箱开盖
for k in range(10): fx(G.clink(r_()), LT(15, 0.2) + k * 0.33, -16, -0.3)                        # 齿轮
fx(I.timpani(F(45), 0.5, r_(), dur=0.8), LT(17, 0.2), -10, -0.4)                                # 苹果落地
for k in range(14): fx(G.stroll_step(r_(), 0.5), LT(18, 0.32) + k * 0.3, -15, k * 0.05)         # 背着包袱出门
# 配音：voice/L00.wav … 每句一个文件（tools/voice_join.py 拼好的），放在各句的起点；有配音时配乐让一让
VO = os.path.join(HERE, "..", "voice"); voice = np.zeros((2, N)); has_voice = False
for i in range(len(ST)):
    f = os.path.join(VO, "L%02d.wav" % i)
    if os.path.exists(f):
        x = read_wav(f); x = x.mean(0) if np.ndim(x) == 2 else x; add(voice, x, ST[i]); has_voice = True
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
