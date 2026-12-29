# 公版西方古典曲子的配乐：按乐谱程序合成（不用任何录音）。music(piece, dur) 返回立体声。
# moon = 贝多芬《月光》奏鸣曲第一乐章开头；bach = 巴赫 C 大调前奏曲 BWV 846；satie = 萨蒂《裸体歌舞》第一号开头主题；canon = 帕赫贝尔 D 大调卡农
import numpy as np
from dsp import *
import instruments as I
F = I.m2f
NOTE = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
def m(s):
    k = NOTE[s[0]]; s = s[1:]
    while s[0] in '#b': k += 1 if s[0] == '#' else -1; s = s[1:]
    return k + 12 * (int(s) + 1)
# 有采样包（环境变量 PHILO_SAMPLES）就用真钢琴 Salamander 和 VSCO 弦乐，没有就退回合成音色
import os, sys
S = None
if os.environ.get('PHILO_SAMPLES') and os.path.isdir(os.environ['PHILO_SAMPLES']):
    os.environ.setdefault('LEMO_FETCH', '0')
    sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'opuscar'))
    import sampler as S
def f2m(f): return 69 + 12 * np.log2(f / 440.0)
def key(f, vel, r, dur, bright=0.3):
    if S: return S.note('piano', round(float(f2m(f))), dur * 0.55, vel=float(np.clip(0.18 + vel * 1.1, 0.1, 0.95)))
    return I.pluck(f, vel, r, dur=dur, bright=bright, pos=0.12)
def pad(freqs, dur, vel, r, att=0.4, rel=0.8):
    if S:
        out = None
        for f in freqs:
            mm = round(float(f2m(f))); x = S.note('violas' if mm < 64 else 'violins', mm, dur, vel=float(np.clip(vel * 2.2, 0.2, 0.8)), attack=att, release=rel)
            out = x if out is None else (np.pad(out, (0, max(0, len(x) - len(out)))) + np.pad(x, (0, max(0, len(out) - len(x)))))
        return out * 0.6
    return I.pad(freqs, dur, vel, r, att=att, rel=rel)

BACH = ['C4 E4 G4 C5 E5', 'C4 D4 A4 D5 F5', 'B3 D4 G4 D5 F5', 'C4 E4 G4 C5 E5', 'C4 E4 A4 E5 A5', 'C4 D4 F#4 A4 D5', 'B3 D4 G4 D5 G5',
        'B3 C4 E4 G4 C5', 'A3 C4 E4 G4 C5', 'D3 A3 D4 F#4 C5', 'G3 B3 D4 G4 B4', 'G3 Bb3 E4 G4 C#5', 'F3 A3 D4 A4 D5', 'F3 Ab3 D4 F4 B4',
        'E3 G3 C4 G4 C5', 'E3 F3 A3 C4 F4', 'D3 F3 A3 C4 F4', 'G2 D3 G3 B3 F4', 'C3 E3 G3 C4 E4']
def bach(dur, R, add, step=0.235):
    t, b = 0.6, 0
    while t < dur - 4:
        n = [m(x) for x in BACH[b % len(BACH)].split()]
        for rep in range(2):
            for j, k in enumerate([0, 1, 2, 3, 4, 2, 3, 4]):
                v = (0.5 if j == 0 else 0.34) * R.uniform(0.85, 1.0)
                add(key(F(n[k]), v, R, 3.2 if j < 2 else 1.6), t + R.uniform(-0.008, 0.008), -0.3 + 0.15 * k)
                t += step
        b += 1

SATIE = [None, 'F#5', 'A5', 'G5', 'F#5', 'C#5', 'B4', 'C#5', 'D5', 'A4', None, None] + ['F#4'] + [None] * 11   # 第 5 到 12 小节，每格一拍
def satie(dur, R, add, q=0.92):
    t, bar = 0.6, 0
    while t < dur - 4:
        g = bar % 2 == 0
        add(key(F(m('G2' if g else 'D2')), 0.6, R, 4.0, 0.2), t, -0.15)
        for x in (['B3', 'D4', 'F#4'] if g else ['A3', 'C#4', 'F#4']): add(key(F(m(x)), 0.3, R, 3.2, 0.25), t + q + R.uniform(0, 0.012), 0.1)
        k = bar % 16
        if k >= 4:
            for j in range(3):
                x = SATIE[((k - 4) % 8) * 3 + j]
                if x: add(key(F(m(x)), 0.55, R, 6.0 if x == 'F#4' else 3.0 if x == 'A4' else 2.2, 0.4), t + j * q, 0.2)
        t += 3 * q; bar += 1

CH = [('D3', 'D4 F#4 A4'), ('A2', 'C#4 E4 A4'), ('B2', 'B3 D4 F#4'), ('F#2', 'A3 C#4 F#4'), ('G2', 'B3 D4 G4'), ('D3', 'A3 D4 F#4'), ('G2', 'B3 D4 G4'), ('A2', 'C#4 E4 A4')]
V1 = 'F#5 E5 D5 C#5 B4 A4 B4 C#5'.split(); V2 = 'D5 C#5 B4 A4 G4 F#4 G4 E4'.split()
V3 = 'D5 F#5 A5 G5 F#5 D5 F#5 E5 D5 B4 D5 A5 G5 B5 A5 G5'.split()
def canon(dur, R, add, h=1.5):
    t, c = 0.6, 0
    while t < dur - 4:
        k = c % 8; var = (c // 8) % 3; b, ch = CH[k]
        add(key(F(m(b)), 0.55, R, 3.5, 0.2), t, -0.2)
        add(pad([F(m(x)) for x in ch.split()], h, 0.22, R, att=0.4, rel=0.8), t)
        if var < 2:
            add(key(F(m(V1[k])), 0.5, R, 3.0, 0.4), t, 0.2)
            if var == 1: add(key(F(m(V2[k])), 0.38, R, 3.0, 0.35), t, -0.05)
        else:
            for j in range(2): add(key(F(m(V3[k * 2 + j])), 0.48, R, 2.2, 0.42), t + j * h / 2, 0.2)
        t += h; c += 1

MOON = [('C#2 C#3', ['G#3 C#4 E4'] * 4), ('B1 B2', ['G#3 C#4 E4'] * 4), ('A1 A2', ['A3 C#4 E4'] * 2), ('F#1 F#2', ['A3 D4 F#4'] * 2),
        ('G#1 G#2', ['G#3 B#3 F#4', 'G#3 C#4 E4']), ('G#1 G#2', ['G#3 C#4 D#4', 'F#3 B#3 D#4']), ('C#2 C#3', ['E3 G#3 C#4', 'G#3 C#4 E4', 'G#3 C#4 E4', 'G#3 C#4 E4'])]
def moon(dur, R, add, step=0.4):
    t, c = 0.6, 0
    while t < dur - 5:
        bass, grp = MOON[c % len(MOON)]
        for x in bass.split(): add(key(F(m(x)), 0.5, R, 5.0, 0.18), t, -0.2)
        if c % len(MOON) == 6: add(key(F(m('G#4')), 0.5, R, 4.0, 0.4), t + 9 * step, 0.2)   # 主题那个 G#
        for g in grp:
            for j, x in enumerate(g.split()):
                add(key(F(m(x)), (0.36 if j == 0 else 0.3) * R.uniform(0.88, 1.0), R, 2.4, 0.26), t + R.uniform(-0.008, 0.008), 0.05 + 0.1 * j); t += step
        c += 1

# 佩措尔德 G 大调小步舞曲（《安娜·玛格达莱娜·巴赫笔记本》BWV Anh. 114）。每小节六个八分音符，“音:时值”
MIN_R = ['D5:2 G4 A4 B4 C5', 'D5:2 G4:2 G4:2', 'E5:2 C5 D5 E5 F#5', 'G5:2 G4:2 G4:2', 'C5:2 D5 C5 B4 A4', 'B4:2 C5 B4 A4 G4', 'F#4:2 G4 A4 B4 G4', 'A4:6',
         'D5:2 G4 A4 B4 C5', 'D5:2 G4:2 G4:2', 'E5:2 C5 D5 E5 F#5', 'G5:2 G4:2 G4:2', 'C5:2 D5 C5 B4 A4', 'B4:2 C5 B4 A4 G4', 'A4:2 B4 A4 G4 F#4', 'G4:6',
         'B5:2 G5 A5 B5 G5', 'A5:2 D5 E5 F#5 D5', 'G5:2 E5 F#5 G5 D5', 'C#5:2 B4 C#5 A4:2', 'A4 B4 C#5 D5 E5 F#5', 'G5:2 F#5:2 E5:2', 'F#5:2 A4:2 C#5:2', 'D5:6',
         'D5:2 G4 F#4 G4:2', 'E5:2 G4 F#4 G4:2', 'D5:2 C5:2 B4:2', 'A4 G4 F#4 G4 A4:2', 'D4 E4 F#4 G4 A4 B4', 'C5:2 B4:2 A4:2', 'B4 D5 G4:2 F#4:2', 'G4:6']
MIN_L = ['G3:4 A3:2', 'B3:6', 'C4:6', 'B3:6', 'A3:6', 'G3:6', 'D4:2 B3:2 G3:2', 'D4:2 D3 C4 B3 A3',
         'B3:4 A3:2', 'G3:2 B3:2 G3:2', 'C4:6', 'B3:2 C4 B3 A3 G3', 'A3:4 F#3:2', 'G3:4 B3:2', 'C4:2 D4:2 D3:2', 'G3:4 G2:2',
         'G3:6', 'F#3:6', 'E3:2 G3:2 E3:2', 'A3:4 A2:2', 'A3:6', 'B3:2 D4:2 C#4:2', 'D4:2 F#3:2 A3:2', 'D4:2 D3:2 C4:2',
         'B3:4 B3:2', 'C4:4 C4:2', 'B3:2 A3:2 G3:2', 'D4:6', 'D3:6', 'E4:2 G4:2 F#4:2', 'G4:2 B3:2 D4:2', 'G3:2 D3:2 G2:2']
def minuet(dur, R, add, e=0.33):
    t, bar = 0.6, 0
    while t < dur - 4:
        k = bar % 32; rep = bar // 32
        for src, vel, pn, br in ((MIN_R[k], 0.5, 0.18, 0.4), (MIN_L[k], 0.36, -0.18, 0.22)):
            u = 0
            for tok in src.split():
                n, _, d = tok.partition(':'); d = int(d or 1)
                add(key(F(m(n)), vel * R.uniform(0.9, 1.0) * (1.08 if u == 0 else 1.0), R, max(1.6, d * e * 1.6), br), t + u * e + R.uniform(-0.006, 0.006), pn); u += d
        if rep % 2 == 1:   # 第二遍起隔一遍垫一层弦乐：低音和旋律各取小节第一个音
            add(pad([F(m(MIN_L[k].split()[0].split(':')[0]) - 12), F(m(MIN_R[k].split()[0].split(':')[0]) - 12)], 6 * e, 0.16, R, att=0.5, rel=0.9), t)
        t += 6 * e; bar += 1

# 勃拉姆斯《摇篮曲》Op.49 No.4（1868，公版），移到 C 大调；每小节 6 个八分音符
LUL_R = ['G4:3 E4 E4:2', 'G4:4 E4 G4', 'C5:2 B4:3 A4', 'A4:2 G4:2 D4 E4', 'F4:2 D4:2 D4 E4', 'F4:4 D4 F4', 'B4 A4 G4:2 B4:2', 'C5:4 C4 C4',
         'C5:4 A4 F4', 'G4:4 E4 C4', 'F4:2 G4:2 A4:2', 'G4:4 C4 C4', 'C5:4 A4 F4', 'G4:4 E4 C4', 'F4:2 E4:2 D4:2', 'C4:4 E4 E4']
LUL_C = 'C C C C G G G C F C G C F C G C'.split()
LUL_L = {'C': ['C3', 'G3', 'E4'], 'G': ['G2', 'F3', 'B3'], 'F': ['F2', 'C3', 'A3']}
def lullaby(dur, R, add, e=0.36):
    t, bar = 0.6, 0
    for u in (0, 1): add(key(F(m('E4')), 0.4, R, 1.6, 0.35), t + u * e, 0.18)   # 弱起的两个音
    t += 2 * e
    while t < dur - 4:
        k = bar % 16; rep = bar // 16; up = 12 if rep % 3 == 2 else 0   # 每三遍有一遍旋律高八度
        u = 0
        for tok in LUL_R[k].split():
            n, _, d = tok.partition(':'); d = int(d or 1)
            add(key(F(m(n) + up), 0.46 * R.uniform(0.9, 1.0) * (1.08 if u == 0 else 1.0), R, max(1.8, d * e * 1.7), 0.35), t + u * e + R.uniform(-0.006, 0.006), 0.18); u += d
        for j, n in enumerate(LUL_L[LUL_C[k]]):
            add(key(F(m(n)), (0.34 if j == 0 else 0.26) * R.uniform(0.9, 1.0), R, 2.2, 0.2), t + j * 2 * e + R.uniform(-0.006, 0.006), -0.18)
        if rep % 2 == 1:
            c = LUL_L[LUL_C[k]]; add(pad([F(m(c[0])), F(m(c[1])), F(m(c[2]))], 6 * e, 0.15, R, att=0.5, rel=0.9), t)
        t += 6 * e; bar += 1

# 《绿袖子》（Greensleeves，十六世纪英国民谣，公版），a 小调；每小节 6 个八分音符，时值可以是小数
GRN_A = ['C5:2 D5 E5:1.5 F5:.5 E5', 'D5:2 B4 G4:1.5 A4:.5 B4', 'C5:2 A4 A4:1.5 G#4:.5 A4', 'B4:2 G#4 E4:2 A4',
         'C5:2 D5 E5:1.5 F5:.5 E5', 'D5:2 B4 G4:1.5 A4:.5 B4', 'C5:1.5 B4:.5 A4 G#4:1.5 F#4:.5 G#4', 'A4:3 A4:3']
GRN_B = ['G5:3 G5:1.5 F5:.5 E5', 'D5:2 B4 G4:1.5 A4:.5 B4', 'C5:2 A4 A4:1.5 G#4:.5 A4', 'B4:2 G#4 E4:3',
         'G5:3 G5:1.5 F5:.5 E5', 'D5:2 B4 G4:1.5 A4:.5 B4', 'C5:1.5 B4:.5 A4 G#4:1.5 F#4:.5 G#4', 'A4:3 A4:2 A4']
GRN_R = GRN_A + GRN_B
GRN_C = 'Am G Am E Am G Am+E Am C G Am E C G Am+E Am'.split()
GRN_L = {'Am': ['A2', 'E3', 'A3', 'C4'], 'G': ['G2', 'D3', 'G3', 'B3'], 'E': ['E2', 'B2', 'E3', 'G#3'], 'C': ['C3', 'G3', 'C4', 'E4']}
def greensleeves(dur, R, add, e=0.34):
    t, bar = 0.6, 0
    add(key(F(m('A4')), 0.4, R, 1.6, 0.35), t, 0.18); t += e
    while t < dur - 4:
        k = bar % 16; rep = bar // 16; u = 0.0
        for tok in GRN_R[k].split():
            n, _, d = tok.partition(':'); d = float(d or 1)
            add(key(F(m(n)), 0.46 * R.uniform(0.9, 1.0) * (1.08 if u == 0 else 1.0), R, max(1.6, d * e * 1.7), 0.35), t + u * e + R.uniform(-0.006, 0.006), 0.18); u += d
        halves = GRN_C[k].split('+')
        for h, ch in enumerate(halves):
            c = GRN_L[ch]; span = 6 // len(halves)
            order = [0, 1, 2, 3, 2, 1][:span] if len(halves) == 1 else [0, 2, 3]
            for j, idx in enumerate(order):
                add(key(F(m(c[idx])), (0.32 if j == 0 else 0.22) * R.uniform(0.9, 1.0), R, 2.0, 0.2), t + (h * span + j) * e + R.uniform(-0.006, 0.006), -0.18)
            if rep % 2 == 1: add(pad([F(m(c[0])), F(m(c[1])), F(m(c[3]))], span * e, 0.14, R, att=0.4, rel=0.8), t + h * span * e)
        t += 6 * e; bar += 1

# 巴赫《耶稣，世人仰望的喜悦》（康塔塔 BWV 147 第十曲，1723，公版）开头的三连音旋律，G 大调；每小节 9 个音，低音一拍一个
JESU_R = ['B4 D5 C5 C5 E5 D5 D5 G5 F#5', 'G5 D5 B4 G4 A4 B4 C5 D5 E5', 'D5 C5 B4 A4 B4 G4 F#4 G4 A4', 'D4 F#4 A4 C5 B4 A4 B4 G4 A4',
          'B4 D5 C5 C5 E5 D5 D5 G5 F#5', 'G5 D5 B4 G4 A4 B4 E5 D5 C5', 'B4 A4 G4 D4 G4 F#4 G4 B4 D5', 'G5 D5 B4 G4:4 G4 A4']
JESU_L = ['G2 C3 B2', 'G2 E3 C3', 'B2 C3 D3', 'D3 D3 G2', 'G2 C3 B2', 'G2 E3 C3', 'B2 D3 G2', 'G2 D3 G2']
def jesu(dur, R, add, e=0.3):
    t, bar = 0.6, 0
    for j, n in enumerate(('G4', 'A4')): add(key(F(m(n)), 0.4, R, 1.6, 0.35), t + j * e, 0.18)
    t += 2 * e
    while t < dur - 4:
        k = bar % 8; rep = bar // 8; u = 0
        for tok in JESU_R[k].split():
            n, _, d = tok.partition(':'); d = int(d or 1)
            add(key(F(m(n)), 0.44 * R.uniform(0.9, 1.0) * (1.1 if u % 3 == 0 else 1.0), R, max(1.6, d * e * 1.7), 0.35), t + u * e + R.uniform(-0.006, 0.006), 0.18); u += d
        for j, n in enumerate(JESU_L[k].split()):
            add(key(F(m(n)), 0.3 * R.uniform(0.9, 1.0), R, 2.2, 0.2), t + j * 3 * e + R.uniform(-0.006, 0.006), -0.18)
            add(key(F(m(n) + 12), 0.16, R, 1.8, 0.2), t + j * 3 * e + 1.5 * e, -0.1)
        if rep % 2 == 1: add(pad([F(m(JESU_L[k].split()[0])), F(m(JESU_L[k].split()[0]) + 7), F(m(JESU_R[k].split()[0].split(':')[0]) - 12)], 9 * e, 0.14, R, att=0.5, rel=0.9), t)
        t += 9 * e; bar += 1

# 巴赫《G 大调第一号无伴奏大提琴组曲》前奏曲（BWV 1007，约 1720，公版）前 19 小节；每小节 16 个音，写一半的表示后半重复
# 流动的十六分音符用钢琴，低音用真大提琴拉长音；第二遍起中提琴、大提琴垫和声
SUITE = ['G2 D3 B3 A3 B3 D3 B3 D3', 'G2 E3 C4 B3 C4 E3 C4 E3', 'G2 F#3 C4 B3 C4 F#3 C4 F#3', 'G2 G3 B3 A3 B3 G3 B3 G3 G2 G3 B3 A3 B3 G3 B3 F#3',
         'G2 E3 B3 A3 B3 G3 F#3 G3 E3 G3 F#3 G3 B2 D3 C#3 B2', 'C#3 G3 A3 G3 A3 G3 A3 G3', 'F#3 A3 D4 C#4 D4 A3 G3 A3 F#3 A3 G3 A3 D3 F#3 E3 D3', 'E2 B2 G3 F#3 G3 B2 G3 B2',
         'E2 C#3 D3 E3 D3 C#3 B2 A2 G3 F#3 E3 D4 C#4 B3 A3 G3', 'F#3 E3 D3 D4 A3 D4 F#3 A3 D3 E3 F#3 A3 G3 F#3 E3 D3', 'G#3 D3 F3 E3 F3 D3 G#3 D3 B3 D3 F3 E3 F3 D3 G#3 D3',
         'C3 E3 A3 B3 C4 A3 E3 D3 C3 E3 A3 B3 C4 A3 F#3 E3', 'D#3 F#3 D#3 F#3 A3 F#3 A3 F#3', 'G3 F#3 E3 G3 F#3 G3 A3 F#3 G3 F#3 E3 D3 C3 B2 A2 G2', 'F#2 C3 D3 C3 D3 C3 D3 C3',
         'G2 B2 F3 E3 F3 B2 F3 B2', 'G2 C3 E3 D3 E3 C3 E3 C3', 'G2 F#3 C4 B3 C4 F#3 C4 F#3', 'G2 D3 B3 A3 B3 G3 F#3 E3 D3 C3 B2 A2 G2 F#2 E2 D2']
def suite(dur, R, add, e=0.25):
    t, bar = 0.6, 0
    while t < dur - 4:
        ns_ = SUITE[bar % 19].split(); rep = bar // 19; ns_ = ns_ * 2 if len(ns_) == 8 else ns_
        br = 0.03 * np.sin(np.pi * (bar % 4) / 3)   # 每四小节轻轻推一下、收一下，不像节拍器
        ts = np.cumsum([0] + [e * (1 + br * (0.5 - k / 15)) for k in range(16)])
        for k, n in enumerate(ns_):
            v = (0.42 if k % 8 == 0 else 0.33 if k % 4 == 0 else 0.27) * R.uniform(0.9, 1.05)
            add(key(F(m(n)), v, R, 2.4 if k % 8 == 0 else 1.5, 0.3), t + ts[k] + R.uniform(-0.007, 0.007), 0.14 * (1 if k % 2 else -1))
        for h in (0, 8):   # 低音：大提琴
            f = m(ns_[h]); f = f - 12 if f > 52 else f
            x = S.note('cellos', f, 8 * e + 0.25, vel=0.42, attack=0.12, release=0.5) * 0.75 if S else I.pad([F(f)], 8 * e + 0.2, 0.3, R, att=0.15, rel=0.5)
            add(x, t + ts[h] - 0.03, -0.25)
        if rep % 2 == 1:
            c = sorted({m(n) for n in ns_})[-4:]; add(pad([F(c[0]), F(c[-1])], 16 * e, 0.13, R, att=0.7, rel=1.0), t, 0.2)
        t += ts[-1]; bar += 1
    add(key(F(43), 0.4, R, 3.5, 0.2), t, 0.0); add(key(F(59), 0.3, R, 3.5, 0.2), t + 0.05, 0.1)

PIECES = {'suite': suite, 'moon': moon, 'bach': bach, 'satie': satie, 'canon': canon, 'minuet': minuet, 'lullaby': lullaby, 'greensleeves': greensleeves, 'jesu': jesu}
def music(piece, dur, seed=11):
    R = rng(seed); buf = np.zeros((2, ns(dur)))
    def add(x, t, p=0.0):
        if 0 <= t < dur - 0.05: place(buf, pan(x, p) if np.ndim(x) == 1 else x, t, 1.0)
    PIECES[piece](dur, R, add)
    if S:   # 采样版和合成版响度对齐，philo_audio.py 里的配乐音量不用改
        global S_
        S_, s0 = S, None
        try:
            globals()['S'] = None; ref = music(piece, min(dur, 60.0), seed)
        finally:
            globals()['S'] = S_
        a = np.sqrt(np.mean(ref ** 2)); b = np.sqrt(np.mean(buf[:, :ref.shape[1]] ** 2))
        if b > 0: buf *= a / b
    return buf
