"""
Audio 100% original para el promo de Creatina+ XS™ (sin samples ni música de terceros).
Música trap/híbrida 140 BPM en Fa menor + diseño sonoro sincronizado con src/timeline.json.

Salidas (out/):
  mix.wav            música + SFX, normalizado a -14 LUFS (redes sociales)
  mix_sfx_only.wav   solo SFX (para usar con una pista de Amway Signature Tracks)
  music.wav / sfx.wav stems
Uso: python3 audio/synth.py
"""
import json, os, subprocess, re
import numpy as np
from scipy import signal

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "out"); os.makedirs(OUT, exist_ok=True)
TL = json.load(open(os.path.join(ROOT, "src", "timeline.json")))
SR = 48000
BPM = TL["bpm"]; BEAT = 60.0 / BPM; BAR = 4 * BEAT; STEP = BEAT / 4
DUR = TL["totalBeats"] * BEAT
N = int(round(DUR * SR))
rng = np.random.default_rng(1120)
b = lambda n: n * BEAT


# ───────────────────────── utilidades ─────────────────────────
def tt(d): return np.arange(int(d * SR)) / SR
def noise(d): return rng.standard_normal(int(d * SR))
def sos(kind, f, order=4):
    return signal.butter(order, f, btype=kind, fs=SR, output="sos")
def filt(x, kind, f, order=4): return signal.sosfilt(sos(kind, f, order), x)
def pan(x, p=0.0):
    l = np.cos((p + 1) * np.pi / 4); r = np.sin((p + 1) * np.pi / 4)
    return np.stack([x * l * 1.414, x * r * 1.414])
def mono2(x): return np.stack([x, x])
def add(buf, x, t, g=1.0):
    if x.ndim == 1: x = mono2(x)
    i = int(round(t * SR))
    if i >= buf.shape[1] or i + x.shape[1] <= 0: return
    j0 = max(0, -i); i0 = max(0, i); n = min(x.shape[1] - j0, buf.shape[1] - i0)
    buf[:, i0:i0 + n] += g * x[:, j0:j0 + n]
def adsr(n, a=0.003, r=0.03):
    e = np.ones(n); na = max(1, int(a * SR)); nr = max(1, int(r * SR))
    e[:na] = np.linspace(0, 1, na); e[-nr:] *= np.linspace(1, 0, nr); return e
def polyblep(ph, dt):
    out = np.zeros_like(ph)
    m = ph < dt; x = ph[m] / dt[m]; out[m] = x + x - x * x - 1
    m2 = ph > 1 - dt; x2 = (ph[m2] - 1) / dt[m2]; out[m2] = x2 * x2 + x2 + x2 + 1
    return out
def saw(freq, d, phase0=0.0):
    n = int(d * SR); f = np.full(n, freq) if np.isscalar(freq) else freq
    dt = f / SR; ph = (phase0 + np.cumsum(dt)) % 1.0
    return 2 * ph - 1 - polyblep(ph, dt)
def sine_sweep(f, d):
    n = int(d * SR); f = np.full(n, f) if np.isscalar(f) else f
    return np.sin(2 * np.pi * np.cumsum(f) / SR)
def lp_sweep(x, f_start, f_end, curve=3.0):
    """Paso-bajo con barrido exponencial (filtro de 1 polo en cascada x2, con bucle simple)."""
    n = len(x); k = np.linspace(0, 1, n) ** (1 / curve)
    fc = f_start * (f_end / f_start) ** k
    a = 1 - np.exp(-2 * np.pi * fc / SR)
    y1 = np.empty(n); y2 = np.empty(n); s1 = s2 = 0.0
    for i in range(n):
        s1 += a[i] * (x[i] - s1); s2 += a[i] * (s1 - s2); y1[i] = s1; y2[i] = s2
    return y2
def make_ir(d=1.8, decay=3.2, bright=6500):
    n = int(d * SR); e = np.exp(-np.arange(n) / SR * decay)
    l = filt(rng.standard_normal(n), "low", bright, 2) * e; r = filt(rng.standard_normal(n), "low", bright, 2) * e
    l[: int(0.012 * SR)] *= np.linspace(0, 1, int(0.012 * SR)); r[: int(0.017 * SR)] *= np.linspace(0, 1, int(0.017 * SR))
    ir = np.stack([l, r]); return ir / np.sqrt((ir ** 2).sum()) * 0.9
IR = make_ir()
def reverb(x, wet=0.25):
    if x.ndim == 1: x = mono2(x)
    y = np.stack([signal.fftconvolve(x[0], IR[0])[: x.shape[1] + IR.shape[1] - 1], signal.fftconvolve(x[1], IR[1])[: x.shape[1] + IR.shape[1] - 1]])
    out = np.zeros_like(y); out[:, : x.shape[1]] += x * (1 - wet); out += y * wet; return out
def nf(name):  # nota → Hz
    notes = {"C": 0, "Db": 1, "D": 2, "Eb": 3, "E": 4, "F": 5, "Gb": 6, "G": 7, "Ab": 8, "A": 9, "Bb": 10, "B": 11}
    m = re.match(r"([A-G]b?)(-?\d)", name); return 440.0 * 2 ** ((notes[m.group(1)] + 12 * (int(m.group(2)) + 1) - 69) / 12)


# ───────────────────────── instrumentos ─────────────────────────
def kick(g=1.0):
    t = tt(0.5); f = 44 + 120 * np.exp(-t * 30) + 40 * np.exp(-t * 120)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 6.5)
    click = filt(noise(0.5), "high", 2500) * np.exp(-t * 260) * 1.3
    return np.tanh(1.6 * (body + click)) * g * 0.62
def bass808(freq, d, glide_from=None, g=1.0):
    t = tt(d); f = np.full(len(t), freq)
    if glide_from: f = freq + (glide_from - freq) * np.exp(-t * 22)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 0.9) * adsr(len(t), 0.004, 0.05)
    x = np.tanh(4.2 * x) * 0.85 + 0.15 * x
    x = x + 0.35 * np.tanh(3 * np.sin(4 * np.pi * np.cumsum(f) / SR)) * np.exp(-t * 1.4)  # armónicos audibles en celular
    return filt(x, "low", 2600, 2) * g * 0.55
def clap(g=1.0):
    d = 0.45; t = tt(d); n = filt(noise(d), "band", [900, 6000], 2)
    env = np.zeros(len(t))
    for k, off in enumerate([0, 0.009, 0.018, 0.026]):
        i = int(off * SR); seg_ = np.exp(-(t[: len(t) - i]) * (110 if k < 3 else 13)); env[i:] += seg_ * (0.7 if k < 3 else 1.0)
    body = np.sin(2 * np.pi * 185 * t) * np.exp(-t * 35) * 0.5
    return reverb(pan((n * env + body) * 1.6 * g, 0.0), 0.22)
def hat(open_=False, g=1.0, p=0.0):
    d = 0.32 if open_ else 0.07; t = tt(d)
    x = filt(noise(d), "high", 7200, 4) * np.exp(-t * (9 if open_ else 70))
    return pan(x * 1.25 * g, p)
def supersaw(freqs, d, voices=7, detune=0.012, g=1.0, bright=(7000, 900), stereo=0.7):
    L = np.zeros(int(d * SR)); R = np.zeros(int(d * SR))
    for f in freqs:
        for v in range(voices):
            dv = (v - (voices - 1) / 2) / ((voices - 1) / 2) * detune
            s = saw(f * (1 + dv), d, rng.random())
            pv = (v / (voices - 1) - 0.5) * 2 * stereo
            L += s * np.cos((pv + 1) * np.pi / 4); R += s * np.sin((pv + 1) * np.pi / 4)
    L = lp_sweep(L, bright[0], bright[1]); R = lp_sweep(R, bright[0], bright[1])
    e = adsr(len(L), 0.004, 0.06) * np.exp(-tt(d) * 2.2)
    return np.stack([L * e, R * e]) / (len(freqs) * voices) * 3.0 * g
def pluck(f, d=0.22, g=1.0, p=0.0):
    s = saw(f, d) * 0.6 + saw(f * 2.003, d) * 0.25
    s = lp_sweep(s, 5200, 600, 2.0) * np.exp(-tt(d) * 9) * adsr(int(d * SR), 0.002, 0.02)
    return pan(s * g, p)
def pad(freqs, d, g=1.0):
    L = np.zeros(int(d * SR)); R = np.zeros(int(d * SR))
    for f in freqs:
        for v, dv in enumerate([-0.007, -0.003, 0.0, 0.004, 0.008]):
            s = saw(f * (1 + dv), d, rng.random()); w = (v - 2) / 2 * 0.8
            L += s * np.cos((w + 1) * np.pi / 4); R += s * np.sin((w + 1) * np.pi / 4)
    L = filt(L, "low", 1500, 2); R = filt(R, "low", 1500, 2)
    e = adsr(len(L), min(0.35, d * 0.4), min(0.4, d * 0.3))
    return np.stack([L * e, R * e]) / (len(freqs) * 5) * 2.2 * g
def lead(notes, g=1.0):
    """notes: lista (t_inicio_beats, dur_beats, nota) → buffer con portamento"""
    t_end = max(n[0] + n[1] for n in notes); d = t_end * BEAT + 0.3; n_ = int(d * SR)
    f = np.zeros(n_); a = np.zeros(n_); prev = nf(notes[0][2])
    for st, du, nm in notes:
        i0 = int(st * BEAT * SR); i1 = int((st + du) * BEAT * SR); tgt = nf(nm)
        seg_t = np.arange(i1 - i0) / SR
        f[i0:i1] = tgt + (prev - tgt) * np.exp(-seg_t * 40); a[i0:i1] = 1; prev = tgt
    a = signal.sosfiltfilt(sos("low", 30, 2), a)
    vib = 1 + 0.004 * np.sin(2 * np.pi * 5.5 * np.arange(n_) / SR) * np.clip(np.arange(n_) / SR - 0.2, 0, 1)
    s = (saw(f * vib, d) + saw(f * vib * 1.005, d) + 0.5 * saw(f * vib * 0.5, d)) / 2.5
    s = filt(s, "low", 4200, 2) * a
    return reverb(pan(s * g, 0.0), 0.3)

# ───────────────────────── SFX ─────────────────────────
def impact(big=False, g=1.0):
    d = 2.2 if big else 1.4; t = tt(d)
    f = (32 + 90 * np.exp(-t * (5 if big else 8)))
    boom = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * (1.6 if big else 2.6))
    crack = filt(noise(d), "band", [300, 7000], 2) * np.exp(-t * (14 if big else 22))
    x = np.tanh(1.8 * (boom * 0.6 + crack * 1.1))
    return reverb(pan(x * g, 0.0), 0.35 if big else 0.25)
def stab_hit(freqs, g=1.0):
    s = supersaw(freqs, 0.6, voices=5, g=1.3, bright=(9000, 1400))
    k = kick(0.8); s[:, : len(k)] += mono2(k) * 0.7
    return reverb(s * g, 0.3)
def whoosh(d=0.42, g=1.0, rising=True):
    t = tt(d); n = noise(d); k = t / d
    env = (k ** 2.2 if rising else (1 - k) ** 2) * (1 - np.exp(-(d - t) * 60))
    fc_lo, fc_hi = (300, 5500) if rising else (5500, 300)
    y = lp_sweep(n, fc_lo, fc_hi, 1.0) - lp_sweep(n, fc_lo * 0.3, fc_hi * 0.3, 1.0)
    y = y / (np.abs(y).max() + 1e-9) * env
    p = np.linspace(-0.7, 0.7, len(y))
    return np.stack([y * np.cos((p + 1) * np.pi / 4), y * np.sin((p + 1) * np.pi / 4)]) * 1.2 * g
def riser(d, g=1.0):
    t = tt(d); k = t / d
    n = lp_sweep(noise(d), 400, 9000, 0.7) * k ** 2.5
    tone = sine_sweep(110 * 2 ** (k * 3), d) * k ** 2 * 0.35 + saw(220 * 2 ** (k * 2), d) * k ** 3 * 0.08
    y = n * 0.8 + tone
    return reverb(pan(y / (np.abs(y).max() + 1e-9) * g, 0.0), 0.25)
def tick(g=1.0, f=2400):
    t = tt(0.05); return pan(np.sin(2 * np.pi * f * t) * np.exp(-t * 90) * 0.7 * g + filt(noise(0.05), "high", 4000) * np.exp(-t * 400) * 0.3 * g, 0.2)
def pop(g=1.0):
    t = tt(0.16); f = 300 + 900 * np.exp(-t * 40)
    return reverb(pan(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 26) * g, 0.0), 0.2)
def glitch(d, g=1.0):
    n = int(d * SR); y = np.zeros(n); i = 0
    while i < n:
        L = int(rng.uniform(0.012, 0.05) * SR); f = rng.uniform(200, 3000); tt_ = np.arange(min(L, n - i)) / SR
        chunk = np.sign(np.sin(2 * np.pi * f * tt_)) * 0.4 if rng.random() < 0.5 else rng.standard_normal(len(tt_)) * 0.5
        chunk = np.round(chunk * 6) / 6  # bitcrush
        if rng.random() < 0.75: y[i:i + len(tt_)] = chunk
        i += L
    return pan(filt(y, "band", [200, 9000], 2) * g, 0.0)
def reverse_cymbal(d, g=1.0):
    t = tt(d); x = filt(noise(d), "high", 4000, 2) * (t / d) ** 3
    return reverb(pan(x * g, 0.0), 0.3)


# ───────────────────────── arreglo musical ─────────────────────────
music = np.zeros((2, N + SR * 3)); drums = np.zeros_like(music); sfx = np.zeros_like(music)
PROG = [  # (raíz 808, acorde)
    ("F2", ["F3", "Ab3", "C4"]), ("Db2", ["Db3", "F3", "Ab3"]), ("Bb1", ["Bb2", "Db3", "F3"]), ("C2", ["C3", "E3", "G3"]),
]
def chord(bar): return PROG[bar % 4]
nbars = int(np.ceil(TL["totalBeats"] / 4))

def section(beat):
    if beat < 4: return "hook"
    if beat < 8: return "build1"
    if beat < 14: return "drop1"
    if beat < 16: return "break"
    if beat < 34: return "groove"
    if beat < 44: return "lift"
    if beat < 49: return "stutter"
    if beat < 52: return "build2"
    if beat < 64: return "drop2"
    return "end"

KICK = [0, 7, 10]; SNARE = [8]
for bar in range(nbars):
    root, ch = chord(bar)
    for step in range(16):
        beat = bar * 4 + step / 4; t = b(beat); sec = section(beat)
        if beat >= TL["totalBeats"] - 2: continue
        # ── batería ──
        if sec in ("drop1", "groove", "lift", "drop2") or (sec == "hook" and beat >= 0):
            if sec == "hook":
                if beat in (0, 1): add(drums, kick(1.0), t)
                if beat == 2: add(drums, clap(1.1), t)
            else:
                if step in KICK: add(drums, kick(1.0), t)
                if step in SNARE: add(drums, clap(1.0), t)
                if step % 2 == 0: add(drums, hat(False, 0.8 if step % 4 == 0 else 0.55, 0.25), t)
                if bar % 2 == 1 and step >= 12: add(drums, hat(False, 0.45, -0.25), t + STEP / 2)
                if step == 6 and sec in ("drop2", "lift"): add(drums, hat(True, 0.5, -0.2), t)
        if sec == "hook" and step % 2 == 0 and beat < 2.9: add(drums, hat(False, 0.5, 0.25), t)
        if sec == "build1":
            if step == 0: add(drums, kick(0.9), t)
            if beat >= 6:  # redoble acelerando
                n_sub = 2 if beat < 7 else 4
                for k in range(n_sub): add(drums, clap(0.35 + 0.5 * (beat - 6) / 2), t + k * STEP / n_sub)
            elif step % 2 == 0: add(drums, hat(False, 0.5), t)
        if sec == "break" and beat >= 15:
            for k in range(2): add(drums, hat(False, 0.35 + 0.4 * (beat - 15), 0.3 * (-1) ** k), t + k * STEP / 2)
        if sec == "stutter" and step == 0:
            add(drums, kick(1.0), t)
        if sec == "build2":
            n_sub = 2 if beat < 50 else (4 if beat < 51 else 8)
            if beat < 51.75:
                for k in range(n_sub): add(drums, clap(0.3 + 0.6 * (beat - 49) / 3), t + k * STEP / n_sub)
        # ── 808 ──
        if sec in ("drop1", "groove", "lift", "drop2") and step in KICK:
            nxt = [s for s in KICK if s > step]; dur = ((nxt[0] if nxt else 16) - step) * STEP
            glide = nf(root) * 1.5 if step == 10 and bar % 2 == 1 else None
            add(music, mono2(bass808(nf(root), dur + 0.05, glide, 0.95)), t)
        if sec == "hook" and step == 0 and bar == 0: add(music, mono2(bass808(nf("F2"), BAR * 0.98, None, 1.0)), t)
        if sec == "build1" and step == 0: add(music, mono2(bass808(nf(root), BAR * 0.9, nf(root) * 2, 0.7)), t)
        if sec == "stutter" and step == 0: add(music, mono2(bass808(nf(root), BEAT * 0.8, None, 0.9)), t)
        # ── armonía ──
        freqs = [nf(n) for n in ch]
        if sec in ("drop1", "drop2") and step in (0, 3, 6, 10, 12):
            add(music, supersaw([f * 2 for f in freqs], 0.32, g=1.35), t)
        if sec in ("groove", "lift") and step % 1 == 0:
            arp = [freqs[0] * 2, freqs[1] * 2, freqs[2] * 2, freqs[1] * 4]
            add(music, pluck(arp[step % 4], 0.2, 0.8 if sec == "groove" else 0.95, 0.4 * (-1) ** step), t)
        if sec == "stutter" and step == 0:
            add(music, stab_hit([f * 2 for f in freqs], 1.2), t)
    # pads por compás
    t_bar = b(bar * 4); sec0 = section(bar * 4)
    if sec0 in ("hook", "build1", "break", "lift", "end") or (bar * 4 <= 14 < bar * 4 + 4):
        add(music, pad([nf(n) for n in chord(bar)[1]], BAR + 0.3, 1.1), t_bar)

# lead en la sección de la afirmación (lift) y en el drop 2
LEAD_A = [(0, 1, "C5"), (1, 0.5, "Ab4"), (1.5, 0.5, "C5"), (2, 1.5, "Db5"), (3.5, 0.5, "C5"), (4, 1, "Bb4"), (5, 0.5, "Ab4"), (5.5, 0.5, "Bb4"),
          (6, 2, "C5"), (8, 1, "E5"), (9, 1, "G5")]
add(music, lead(LEAD_A, 0.9), b(34))
LEAD_B = [(0, 0.5, "F5"), (0.5, 0.5, "Eb5"), (1, 1, "C5"), (2, 0.5, "Ab4"), (2.5, 1.5, "C5"), (4, 0.5, "F5"), (4.5, 0.5, "G5"), (5, 1, "Ab5")]
add(music, lead(LEAD_B, 0.85), b(52))
add(music, lead([(0, 0.5, "F5"), (0.5, 0.5, "Eb5"), (1, 1, "C5"), (2, 2, "F5")], 0.75), b(58))
# final
add(music, mono2(bass808(nf("F2"), 1.6, nf("F3"), 1.0)), b(TL["cues"]["finalHit"]))
add(music, supersaw([nf("F4"), nf("Ab4"), nf("C5")], 1.2, g=0.7, bright=(9000, 700)), b(TL["cues"]["finalHit"]))
add(drums, kick(1.1), b(TL["cues"]["finalHit"]))

# glitch (stutter de la música en el hook)
g0, g1 = int(b(2.9) * SR), int(b(3.6) * SR); sl = int(STEP / 2 * SR)
for bus in (music, drums):
    src = bus[:, g0:g0 + sl].copy()
    for i in range(g0, g1, sl):
        n_ = min(sl, g1 - i); bus[:, i:i + n_] = src[:, :n_] * (0.9 if ((i - g0) // sl) % 2 == 0 else 0.0)

# tape stop al final del drop 1
ts0, ts1 = TL["cues"]["tapeStop"]
i0, i1 = int(b(ts0) * SR), int(b(ts1) * SR)
for bus in (music, drums):
    seg_ = bus[:, i0:i1].copy(); n = i1 - i0
    rate = np.linspace(1, 0.05, n); pos = np.cumsum(rate); pos = pos / pos[-1] * (n * 0.55)
    for c in range(2): bus[c, i0:i1] = np.interp(pos, np.arange(n), seg_[c]) * np.linspace(1, 0.2, n)
    bus[:, i1:int(b(14.02) * SR)] *= 0
# break limpio: solo pad/agudos tras el tape stop (sin colas de 808)
k0, k1 = int(b(14.02) * SR), int(b(16) * SR)
music[:, k0:k1] = signal.sosfiltfilt(sos("high", 140, 4), music[:, k0:k1], axis=1) * np.minimum(1, np.arange(k1 - k0) / (0.01 * SR))

# hueco de silencio antes del drop 2
s0, s1 = int(b(51.75) * SR), int(b(52) * SR)
music[:, s0:s1] *= np.linspace(1, 0, s1 - s0) ** 4; drums[:, s0:s1] = 0

# ───────────────────────── SFX desde la línea de tiempo ─────────────────────────
cue = TL["cues"]
for bt in cue["impact"]:
    if bt in cue["bigImpact"]: continue
    add(sfx, impact(False, 0.7 if bt == 0 else 0.62), b(bt))
for bt in cue["bigImpact"]: add(sfx, impact(True, 0.9), b(bt))
for bt in cue["hit"]: add(sfx, impact(False, 0.35), b(bt))
for bt in cue["whoosh"]: d = b(0.5) + 0.02; add(sfx, whoosh(d, 0.55), b(bt))
for a_, z in cue["riser"]: add(sfx, riser(b(z - a_), 0.5), b(a_))
for a_, z, n in cue["ticks"]:
    for k in range(n): add(sfx, tick(0.5, 2200 + 120 * k), b(a_) + (b(z) - b(a_)) * (1 - (1 - (k + 1) / n) ** 1.8))
for bt in cue["pops"]: add(sfx, pop(0.42), b(bt))
for a_, z in cue["glitch"]: add(sfx, glitch(b(z - a_), 0.32), b(a_))
add(sfx, reverse_cymbal(b(2), 0.35), b(14))
add(sfx, impact(True, 1.0), b(cue["finalHit"]))

# ───────────────────────── mezcla ─────────────────────────
music, drums, sfx = music[:, :N], drums[:, :N], sfx[:, :N]
# sidechain: la música "respira" con el bombo
kick_env = np.zeros(N)
for bar in range(nbars):
    for step in KICK:
        beat = bar * 4 + step / 4
        if section(beat) in ("drop1", "groove", "lift", "drop2"):
            i = int(b(beat) * SR); n = min(int(0.25 * SR), N - i)
            if n > 0: kick_env[i:i + n] = np.maximum(kick_env[i:i + n], np.exp(-np.arange(n) / SR * 14))
duck = 1 - 0.45 * kick_env
music_b = music * duck * 0.85 + drums * 0.9
sfx_duck = np.zeros(N)
for bt in cue["impact"] + cue["hit"]:
    i = int(b(bt) * SR); n = min(int(0.35 * SR), N - i)
    if n > 0: sfx_duck[i:i + n] = np.maximum(sfx_duck[i:i + n], np.exp(-np.arange(n) / SR * 8))
music_b *= (1 - 0.25 * sfx_duck)

def master(x, drive=1.25):
    x = signal.sosfilt(sos("high", 32, 2), x, axis=1)
    x = x - 0.45 * signal.sosfilt(sos("low", 85, 2), x, axis=1)  # shelf de graves −5 dB
    x = np.tanh(drive * x) / np.tanh(drive)
    f = np.ones(N); nf_ = int(0.25 * SR); f[-nf_:] = np.linspace(1, 0, nf_) ** 1.5
    x = x * f; return x / (np.abs(x).max() + 1e-9) * 0.89
def write_wav(path, x):
    from scipy.io import wavfile
    wavfile.write(path, SR, (np.clip(x.T, -1, 1) * 32767).astype(np.int16))
def loudnorm(src, dst, target=-14.0):
    r = subprocess.run(["ffmpeg", "-hide_banner", "-i", src, "-af", f"loudnorm=I={target}:TP=-1.0:LRA=11:print_format=json", "-f", "null", "-"], capture_output=True, text=True)
    m = json.loads(r.stderr[r.stderr.rfind("{"):r.stderr.rfind("}") + 1])
    af = (f"loudnorm=I={target}:TP=-1.0:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:"
          f"measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true")
    subprocess.run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-i", src, "-af", af, "-ar", str(SR), dst], check=True)
    r2 = subprocess.run(["ffmpeg", "-hide_banner", "-i", dst, "-af", "loudnorm=print_format=json", "-f", "null", "-"], capture_output=True, text=True)
    m2 = json.loads(r2.stderr[r2.stderr.rfind("{"):r2.stderr.rfind("}") + 1])
    print(f"  {os.path.basename(dst)}: {m2['input_i']} LUFS, pico {m2['input_tp']} dBTP")

full = master(music_b + sfx * 0.95)
sfx_only = master(sfx * 1.0 + drums * 0.0, drive=1.1)
write_wav(os.path.join(OUT, "music.wav"), master(music_b))
write_wav(os.path.join(OUT, "sfx.wav"), sfx_only)
write_wav(os.path.join(OUT, "_mix_raw.wav"), full)
write_wav(os.path.join(OUT, "_sfx_raw.wav"), sfx_only)
loudnorm(os.path.join(OUT, "_mix_raw.wav"), os.path.join(OUT, "mix.wav"), -14.0)
loudnorm(os.path.join(OUT, "_sfx_raw.wav"), os.path.join(OUT, "mix_sfx_only.wav"), -18.0)
for f in ("_mix_raw.wav", "_sfx_raw.wav"): os.remove(os.path.join(OUT, f))
print(f"✔ audio {DUR:.2f} s → out/mix.wav, out/mix_sfx_only.wav")
