"""Backsound Kisah Siddhartha, disintesis dari nol (gratis, bebas lisensi, tanpa kredit ElevenLabs).
Mengikuti momen Eps 1: intro, Lumbini, 7 langkah (7 denting naik), Asita (melembut), Raja (sedikit tegang), bersambung.

pakai: python3 tools/backsound.py <A|B|C|D> <keluar.wav> [durasi] [momen.json]
  momen.json (opsional): {"lumbini":4.45,"langkah":9.95,"asita":15.4,"raja":26.35,"akhir":30.1,"langkah_mulai":10.9,"langkah_jarak":.66}
  A = Kecapi Lumbini   (kecapi petik + pad hangat + mangkuk bernyanyi)
  B = Dongeng Ceria    (lonceng kecil + petikan bas + pad, lebih riang)
  C = Hening Meditasi  (dengung lembut + mangkuk bernyanyi + suling pelan)
  D = Kecapi Riang     (seperti A, tempo lebih cepat + kendang kecil & shaker lembut, supaya tidak mengantuk)
"""
import sys, wave
import numpy as np

SR = 48000
GAYA = sys.argv[1].upper()
OUT = sys.argv[2]
DUR = float(sys.argv[3]) if len(sys.argv) > 3 else 30.0
import json
MOMEN = {'lumbini': 2.9, 'langkah': 8.8, 'asita': 14.6, 'raja': 23.8, 'akhir': 27.1, 'langkah_mulai': 9.2, 'langkah_jarak': .72}
if len(sys.argv) > 4: MOMEN.update(json.load(open(sys.argv[4])))
# "bagian": urutan suasana bebas, mis. [[0,"intro"],[4.4,"asita"],[10.8,"lumbini"],...]
#   intro = pembuka, lumbini = riang biasa, langkah = 7 denting naik, asita = lembut/sedih, raja = penasaran/tegang, akhir = penutup
if 'bagian' not in MOMEN:
    MOMEN['bagian'] = [[0, 'intro'], [MOMEN['lumbini'], 'lumbini'], [MOMEN['langkah'], 'langkah'], [MOMEN['asita'], 'asita'],
                       [MOMEN['raja'], 'raja'], [MOMEN['akhir'], 'akhir']]
BAGIAN = MOMEN['bagian']
for s, k in reversed(BAGIAN): MOMEN[k] = s          # waktu kemunculan pertama tiap jenis
M = MOMEN
N = int(SR * (DUR + 3))
L = np.zeros(N); R = np.zeros(N)
rng = np.random.default_rng(7)

def hz(m): return 440.0 * 2 ** ((m - 69) / 12)
def tt(d): return np.arange(int(SR * d)) / SR

def tambah(sig, t, pan=0.0, gain=1.0):
    i = int(t * SR)
    if i >= N or i < 0: return
    sig = sig[: N - i] * gain
    L[i:i + len(sig)] += sig * np.sqrt((1 - pan) / 2)
    R[i:i + len(sig)] += sig * np.sqrt((1 + pan) / 2)

# ---------------- instrumen ----------------
def kecapi(m, dur=2.2, terang=.5):
    """Karplus-Strong: dawai dipetik (mirip kecapi/kacapi)."""
    f = hz(m); P = max(2, int(round(SR / f))); n = int(SR * dur)
    y = np.zeros(n + P)
    y[:P] = rng.uniform(-1, 1, P)
    y[:P] = np.convolve(y[:P], np.ones(3) / 3, mode='same') * (0.6 + terang)
    d = 0.996
    for s in range(P, n + P, P):
        e = min(s + P, n + P)
        prev = y[s - P:e - P]; prev1 = np.concatenate(([y[s - P - 1] if s - P - 1 >= 0 else 0], prev[:-1]))
        y[s:e] = d * 0.5 * (prev + prev1)
    y = y[P:]
    env = np.minimum(1, tt(dur)[:len(y)] / .002)
    return y * env * 0.6

def pad(m, dur, a=1.6, r=2.0):
    t = tt(dur + r); f = hz(m); s = np.zeros_like(t)
    for det, g in ((-.0018, .5), (0, .7), (.0021, .5)):
        ff = f * (1 + det)
        s += g * (np.sin(2 * np.pi * ff * t) + .28 * np.sin(4 * np.pi * ff * t) + .1 * np.sin(6 * np.pi * ff * t))
    env = np.minimum(1, t / a) * np.where(t > dur, np.exp(-(t - dur) / (r / 3)), 1)
    return s * env * 0.12

def mangkuk(m, dur=7.0):
    """mangkuk bernyanyi (singing bowl): parsial tak harmonis + denyut pelan."""
    t = tt(dur); f = hz(m); s = np.zeros_like(t)
    for k, g, dk in ((1, 1, 6.5), (2.76, .5, 4.0), (5.40, .25, 2.4), (8.93, .1, 1.4)):
        s += g * (np.sin(2 * np.pi * f * k * t) + .8 * np.sin(2 * np.pi * (f * k + 1.3) * t)) * np.exp(-t / dk)
    return s * np.minimum(1, t / .01) * 0.18

def lonceng(m, dur=1.8):
    t = tt(dur); f = hz(m)
    s = np.sin(2 * np.pi * f * t) * np.exp(-t * 2.6) + .35 * np.sin(2 * np.pi * f * 3.98 * t) * np.exp(-t * 7) + .15 * np.sin(2 * np.pi * f * 2.01 * t) * np.exp(-t * 4)
    return s * np.minimum(1, t / .002) * 0.32

def bas(m, dur=1.2):
    t = tt(dur); f = hz(m)
    s = np.sin(2 * np.pi * f * t) + .3 * np.sin(4 * np.pi * f * t) * np.exp(-t * 6)
    return s * np.minimum(1, t / .005) * np.exp(-t * 2.2) * 0.35

def suling(m, dur, a=.25):
    t = tt(dur + .6); f = hz(m)
    vib = 1 + .006 * np.sin(2 * np.pi * 5.0 * t) * np.minimum(1, t / .6)
    ph = 2 * np.pi * np.cumsum(f * vib) / SR
    s = np.sin(ph) + .18 * np.sin(2 * ph) + .06 * np.sin(3 * ph)
    napas = np.convolve(rng.normal(0, 1, len(t)), np.ones(24) / 24, mode='same') * .05
    env = np.minimum(1, t / a) * np.where(t > dur, np.exp(-(t - dur) / .2), 1)
    return (s + napas) * env * 0.16

def kendang(tinggi=False, dur=.35):
    t = tt(dur)
    if tinggi:   # "tak": ketukan tinggi pendek
        s = rng.normal(0, 1, len(t)); s = s - np.convolve(s, np.ones(6) / 6, mode='same')
        return (s * np.exp(-t * 60) * .5 + np.sin(2 * np.pi * 420 * t) * np.exp(-t * 30) * .6) * 0.35
    f = 170 * np.exp(-t * 6) + 95      # "dung": nada turun
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-t * 9) * np.minimum(1, t / .002) * 0.6

def shaker(dur=.12):
    t = tt(dur); s = rng.normal(0, 1, len(t))
    s = s - np.convolve(s, np.ones(4) / 4, mode='same')
    return s * np.minimum(1, t / .015) * np.exp(-t * 35) * 0.09

def dengung(m, dur):
    t = tt(dur); f = hz(m)
    s = np.sin(2 * np.pi * f * t) + .5 * np.sin(2 * np.pi * f * 1.5 * t) + .25 * np.sin(2 * np.pi * f * 2 * t)
    lfo = .75 + .25 * np.sin(2 * np.pi * .11 * t)
    return s * lfo * np.minimum(1, t / 2.5) * np.minimum(1, (dur - t) / 2.5).clip(0, 1) * 0.07

# ---------------- akor per momen (D mayor pentatonik) ----------------
AKOR = {  # bas, nada akor
    'D': (38, [62, 66, 69]), 'G': (43, [62, 67, 71]), 'A': (45, [61, 64, 69]),
    'Bm': (47, [62, 66, 71]), 'Em': (40, [64, 67, 71]), 'Dsus': (38, [62, 64, 69]),
}
AKOR_JENIS = {'intro': ['Dsus'], 'lumbini': ['D', 'G'], 'langkah': ['D', 'A'], 'asita': ['Bm', 'G', 'D'], 'raja': ['Em', 'A'], 'akhir': ['D']}
URUT = []
for i, (s, k) in enumerate(BAGIAN):
    e = BAGIAN[i + 1][0] if i + 1 < len(BAGIAN) else DUR
    ak = AKOR_JENIS[k]
    for j, n in enumerate(ak): URUT.append((s + (e - s) * j / len(ak), n))
LANGKAH = [M['langkah_mulai'] + i * M['langkah_jarak'] for i in range(7)]
if 'langkah_list' in M:   # beberapa rangkaian 7 denting: [[mulai, jarak], ...]
    LANGKAH = [m + i * j for m, j in M['langkah_list'] for i in range(7)]
NADA_LANGKAH = [74, 76, 78, 81, 83, 86, 88]          # D5 E5 F#5 A5 B5 D6 E6
NADA_LANGKAH = NADA_LANGKAH * max(1, len(LANGKAH) // 7)
PENTA = [62, 64, 66, 69, 71, 74, 76, 78, 81]

def akor_di(t):
    k = URUT[0][1]
    for s, n in URUT:
        if t >= s: k = n
    return k

def seksi(t):
    k = BAGIAN[0][1]
    for s, n in BAGIAN:
        if t >= s: k = n
    return k

# pad untuk tiap akor (semua gaya)
for i, (s, n) in enumerate(URUT):
    e = URUT[i + 1][0] if i + 1 < len(URUT) else DUR
    b, nada = AKOR[n]
    g = {'A': .9, 'B': .7, 'C': 1.0, 'D': .85}[GAYA] * (.75 if seksi(s) == 'asita' else 1)
    for j, m in enumerate(nada):
        tambah(pad(m, e - s + .3), s, pan=(j - 1) * .4, gain=g)
    if GAYA != 'B':
        tambah(pad(b + 12, e - s + .3, a=2.2), s, gain=.55 * g)

if GAYA in ('A', 'D'):
    # kecapi: arpeggio (A 72 BPM, D 86 BPM), jarang saat narasi sedih
    BPM = 86 if GAYA == 'D' else 72
    step = 60 / BPM / 2; t = .2; k = 0
    while t < DUR - .3:
        sk = seksi(t); b, nada = AKOR[akor_di(t)]
        pola = [b + 24, nada[0] + 12, nada[1] + 12, nada[2] + 12, nada[1] + 12, nada[2] + 12, nada[0] + 12, nada[1] + 12]
        main = True
        if sk == 'langkah': main = k % 4 == 0             # beri ruang untuk 7 denting
        if sk == 'asita': main = k % 2 == 0
        if sk == 'raja': main = k % 2 == 0
        if main:
            tambah(kecapi(pola[k % 8] - 12, 2.0), t, pan=((k % 3) - 1) * .35, gain=.55 if sk == 'asita' else .7)
        if GAYA == 'D' and sk in ('lumbini', 'langkah', 'akhir'):
            if k % 4 == 0: tambah(kendang(), t, pan=-.15, gain=.9)
            if k % 8 == 3 or k % 8 == 6: tambah(kendang(True), t, pan=.25, gain=.8)
            tambah(shaker(), t, pan=.4, gain=1.0 if k % 2 else .6)
        if GAYA == 'D' and sk == 'raja' and k % 4 == 0:
            tambah(kendang(), t, gain=.6)
        t += step; k += 1
    for t, m in zip(LANGKAH, NADA_LANGKAH):
        tambah(kecapi(m, 2.4, terang=.9), t, pan=-.5 + (m - 74) / 14, gain=.95)
        tambah(lonceng(m + 12, 1.4), t, gain=.25)
    tambah(mangkuk(62, 8), 0.05, gain=1.0)
    tambah(mangkuk(62, 6), M['akhir'], gain=.9)
    for i, m in enumerate([81, 78, 76, 74]):               # melodi penutup kecil
        tambah(kecapi(m, 2.4, terang=.8), M['akhir'] + .3 + i * .55, gain=.8)

elif GAYA == 'B':
    beat = 60 / 84; t = 0.0; k = 0
    while t < DUR - .3:
        sk = seksi(t); b, nada = AKOR[akor_di(t)]
        if sk != 'intro' and k % 2 == 0:
            tambah(bas(b + 12 if k % 4 == 0 else b + 19), t, gain=.6 if sk == 'asita' else .8)
        if sk in ('lumbini', 'akhir', 'intro') or (sk == 'raja' and k % 2 == 0):
            mel = PENTA[(k * 3 + (k // 4)) % len(PENTA)] + 12
            if k % 2 == 1 or sk == 'intro': tambah(lonceng(mel, 1.6), t, pan=((k % 5) - 2) * .2, gain=.55)
        if sk == 'asita' and k % 4 == 0:
            tambah(lonceng(nada[k // 4 % 3] + 12, 2.2), t, gain=.35)
        t += beat / 2; k += 1
    for t, m in zip(LANGKAH, NADA_LANGKAH):
        tambah(lonceng(m + 12, 1.8), t, pan=-.5 + (m - 74) / 14, gain=1.0)
        tambah(lonceng(m, 1.2), t, gain=.35)
    for i, m in enumerate([74, 78, 81, 86]):
        tambah(lonceng(m + 12, 2.2), M['akhir'] + .2 + i * .32, gain=.8)

elif GAYA == 'C':
    tambah(dengung(38, DUR + 1), 0, gain=1.0)
    for t in (0.05, M['langkah'], M['asita'], M['akhir']):
        tambah(mangkuk(62 if t != M['asita'] else 57, 8), t, gain=1.0 if t in (0.05, M['akhir']) else .7)
    melodi = [(3.2, 69, 1.4), (4.8, 71, .8), (5.8, 74, 2.2), (15.2, 71, 1.6), (17.2, 69, 1.2), (18.6, 66, 2.6),
              (21.4, 64, 1.0), (22.6, 62, 1.8), (24.2, 64, 1.2), (25.6, 67, 1.4)]
    for t, m, d in melodi:
        tambah(suling(m + 12, d), t, pan=.15, gain=.9)
    for t, m in zip(LANGKAH, NADA_LANGKAH):
        tambah(lonceng(m + 12, 2.2), t, pan=-.5 + (m - 74) / 14, gain=.75)
    tambah(suling(78, 1.0), M['akhir'] + .5, gain=.8); tambah(suling(74, 2.0), M['akhir'] + 1.4, gain=.8)

# ---------------- gema (reverb) & akhir ----------------
def gema(x, panjang=2.6, waktu=1.1, seed=1):
    r = np.random.default_rng(seed); t = tt(panjang)
    ir = r.normal(0, 1, len(t)) * np.exp(-t / (waktu / 3)); ir[0] = 0
    ir = np.convolve(ir, np.ones(8) / 8, mode='same'); ir /= np.sqrt(np.sum(ir ** 2))
    n = len(x) + len(ir); F = 1 << (n - 1).bit_length()
    y = np.fft.irfft(np.fft.rfft(x, F) * np.fft.rfft(ir, F), F)[:len(x)]
    return y

basah = .42 if GAYA != 'B' else .3
Lw, Rw = gema(L, seed=1), gema(R, seed=2)
L2 = L * (1 - basah) + Lw * basah * .6
R2 = R * (1 - basah) + Rw * basah * .6
out = np.stack([L2, R2], 1)[: int(SR * DUR)]
fade = int(SR * 1.2); out[-fade:] *= np.linspace(1, 0, fade)[:, None]
out[: int(SR * .05)] *= np.linspace(0, 1, int(SR * .05))[:, None]
out /= np.max(np.abs(out)) / 0.89
with wave.open(OUT, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((out * 32767).astype('<i2').tobytes())
print(OUT, f'{DUR:.1f} dtk')
