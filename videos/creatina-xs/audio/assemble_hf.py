"""
Edita la pista de Higgsfield/ElevenLabs Music (assets/hf/music_a.mp3, 139.98 BPM) "a la imagen":
corta en límites de beat (misma posición dentro del compás) para que su drop caiga en el hook,
en el drop 1 y en el drop 2 del video; aplica tape-stop, break filtrado, stutter y silencio;
y mezcla encima los SFX sincronizados (out/sfx.wav, generado por audio/synth.py).

Uso:  python3 audio/synth.py && python3 audio/assemble_hf.py
Salida: out/mix.wav (la versión sintetizada se conserva como out/mix_synth.wav)
"""
import json, os, shutil, subprocess
import numpy as np
from scipy import signal
from scipy.io import wavfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "out")
TL = json.load(open(os.path.join(ROOT, "src", "timeline.json")))
SR = 48000
VB = 60.0 / TL["bpm"]                 # beat del video
SB, SO = 60.0 / 139.98, 0.034         # beat y origen medidos en la pista fuente
N = int(round(TL["totalBeats"] * VB * SR))
vt = lambda b: b * VB
st = lambda b: SO + b * SB

raw = subprocess.run(["ffmpeg", "-v", "error", "-i", os.path.join(ROOT, "assets", "hf", "music_a.mp3"), "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"],
                     capture_output=True, check=True).stdout
src = np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).T.astype(np.float64)

# (beat inicio video, beat fin video, beat inicio fuente) — fuente ≡ video (mód 4)
SEGMENTS = [
    (0, 4, 32),    # hook: arranca con el drop de la pista
    (4, 8, 28),    # build (compás 7 de la fuente, agudos en ascenso)
    (8, 34, 32),   # drop 1 + groove de ingredientes
    (34, 44, 42),  # afirmación: sigue el drop
    (44, 49, 32),  # stutter (se recorta a golpes)
    (49, 52, 29),  # build 2
    (52, 64, 32),  # drop 2 + CTA
    (64, 66, 64),  # cierre/cola original de la pista
]
XF = int(0.006 * SR)  # crossfade de 6 ms en cada corte
music = np.zeros((2, N + SR))
for v0, v1, s0 in SEGMENTS:
    a = int(round(st(s0) * SR)) - XF // 2
    n = int(round((vt(v1) - vt(v0)) * SR)) + XF
    chunk = np.zeros((2, n)); seg_ = src[:, max(0, a):max(0, a) + n]; chunk[:, :seg_.shape[1]] = seg_
    w = np.ones(n); w[:XF] = np.sin(np.linspace(0, np.pi / 2, XF)) ** 2; w[-XF:] = np.cos(np.linspace(0, np.pi / 2, XF)) ** 2
    i = int(round(vt(v0) * SR)) - XF // 2
    j0 = max(0, -i); music[:, max(0, i):max(0, i) + n - j0] += chunk[:, j0:] * w[j0:]
music = music[:, :N]
I = lambda b: int(round(vt(b) * SR))

# glitch del hook (repite 1/32 de beat, como el visual)
g0, g1, sl = I(2.9), I(3.6), int(VB / 8 * SR)
src_g = music[:, g0:g0 + sl].copy()
for k, i in enumerate(range(g0, g1, sl)):
    n_ = min(sl, g1 - i); music[:, i:i + n_] = src_g[:, :n_] * (0.95 if k % 2 == 0 else 0.0)

# tape stop al final del drop 1 → break filtrado (como si se fuera "bajo el agua")
ts0, ts1 = TL["cues"]["tapeStop"]; i0, i1 = I(ts0), I(ts1); n = i1 - i0
seg_ = music[:, i0:i1].copy(); pos = np.cumsum(np.linspace(1, 0.05, n)); pos = pos / pos[-1] * (n * 0.55)
for c in range(2): music[c, i0:i1] = np.interp(pos, np.arange(n), seg_[c]) * np.linspace(1, 0.15, n)
k0, k1 = I(14.0), I(16.0)
br = signal.sosfiltfilt(signal.butter(4, 420, "low", fs=SR, output="sos"), music[:, k0:k1], axis=1)
music[:, k0:k1] = br * 0.6 * np.minimum(1, np.arange(k1 - k0) / (0.03 * SR))

# stutter: solo el golpe de cada beat
for b in range(44, 49):
    a, z = I(b), I(b + 1); keep = int(0.17 * SR)
    env = np.zeros(z - a); env[:keep] = 1; env[keep - int(0.012 * SR):keep] = np.linspace(1, 0, int(0.012 * SR))
    music[:, a:z] *= env

# build 2: abre el filtro de graves poco a poco + silencio justo antes del drop 2
b0, b1 = I(49), I(51.75)
hp = signal.sosfiltfilt(signal.butter(2, 300, "high", fs=SR, output="sos"), music[:, b0:b1], axis=1)
mixk = np.linspace(0.0, 0.85, b1 - b0); music[:, b0:b1] = music[:, b0:b1] * (1 - mixk) + hp * mixk
s0_, s1_ = I(51.75), I(52); music[:, s0_ - int(0.01 * SR):s0_] *= np.linspace(1, 0, int(0.01 * SR)); music[:, s0_:s1_] = 0

# mezcla con SFX
sr_, sfx = wavfile.read(os.path.join(OUT, "sfx.wav")); sfx = sfx.T.astype(np.float64) / 32768
sfx = sfx[:, :N] if sfx.shape[1] >= N else np.pad(sfx, ((0, 0), (0, N - sfx.shape[1])))
# EQ para celulares: shelf de sub-graves (−5 dB < 70 Hz) + presencia (+2 dB, 2–6 kHz)
music = music - 0.45 * signal.sosfiltfilt(signal.butter(2, 70, "low", fs=SR, output="sos"), music, axis=1)
music = music + 0.26 * signal.sosfiltfilt(signal.butter(2, [2000, 6000], "band", fs=SR, output="sos"), music, axis=1)
music = music / (np.abs(music).max() + 1e-9)
duck = np.ones(N)
for bt in TL["cues"]["impact"] + TL["cues"]["hit"]:
    i = I(bt); n_ = min(int(0.3 * SR), N - i)
    if n_ > 0: duck[i:i + n_] = np.minimum(duck[i:i + n_], 1 - 0.3 * np.exp(-np.arange(n_) / SR * 9))
# ── voz en off (opcional): voz/lineas/NN.mp3 según src/vo.json ──
VO = json.load(open(os.path.join(ROOT, "src", "vo.json")))
vo = np.zeros((2, N)); vo_env = np.zeros(N); vo_report = []
for k, ln in enumerate(VO["lines"], start=1):
    f = os.path.join(ROOT, "voz", "lineas", f"{k:02d}.mp3")
    if not os.path.exists(f): continue
    # recorta silencios de inicio/fin y mide
    raw_ = subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-af",
                           "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.02,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05,areverse",
                           "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    x = np.frombuffer(raw_, dtype=np.float32).astype(np.float64)
    dur = len(x) / SR; win = vt(ln["until"]) - vt(ln["beat"])
    tempo = min(1.3, max(1.0, dur / win))
    if tempo > 1.001:
        p_ = subprocess.run(["ffmpeg", "-v", "error", "-f", "f32le", "-ac", "1", "-ar", str(SR), "-i", "-", "-af", f"atempo={tempo:.4f}",
                             "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], input=x.astype(np.float32).tobytes(), capture_output=True, check=True).stdout
        x = np.frombuffer(p_, dtype=np.float32).astype(np.float64)
    # cadena de voz: paso-alto, presencia, compresión suave
    x = signal.sosfilt(signal.butter(2, 95, "high", fs=SR, output="sos"), x)
    x = x + 0.35 * signal.sosfiltfilt(signal.butter(2, [2500, 5500], "band", fs=SR, output="sos"), x)
    env_ = np.sqrt(signal.sosfiltfilt(signal.butter(1, 12, "low", fs=SR, output="sos"), x ** 2).clip(1e-12))
    g_ = np.minimum(1.6, (0.2 / np.maximum(env_, 1e-6)) ** 0.65); x = x * g_  # nivelador: voz pareja y presente
    x = x / (np.abs(x).max() + 1e-9) * 0.9
    i = I(ln["beat"]); n_ = min(len(x), N - i)
    vo[:, i:i + n_] += x[:n_]; vo_env[i:i + n_] = np.maximum(vo_env[i:i + n_], 1.0)
    vo_report.append((k, round(dur, 2), round(win, 2), round(tempo, 2), round(len(x) / SR - win, 2)))
if vo_report:
    a_, r_ = 1 - np.exp(-1 / (0.04 * SR)), 1 - np.exp(-1 / (0.25 * SR))
    sm = np.zeros(N); acc_ = 0.0
    for i in range(N):
        acc_ += (a_ if vo_env[i] > acc_ else r_) * (vo_env[i] - acc_); sm[i] = acc_
    duck = duck * (1 - 0.68 * sm)          # música −10 dB bajo la voz
    sfx = sfx * (1 - 0.5 * sm)             # SFX −6 dB bajo la voz
    for k, d_, w_, t_, o_ in vo_report:
        print(f"  voz {k:02d}: {d_:.2f}s en ventana {w_:.2f}s → x{t_:.2f}" + (f"  ⚠ se pasa {o_:.2f}s" if o_ > 0.05 else ""))
mix = music * duck + sfx * 0.55 + vo * (1.0 if vo_report else 0)
if vo_report:
    bed = music * duck + sfx * 0.55; m_ = vo_env > 0
    r_db = 20 * np.log10(np.sqrt(((vo[:, m_] * 1.0) ** 2).mean()) / np.sqrt((bed[:, m_] ** 2).mean()))
    ends = []
    for k, ln in enumerate(VO["lines"], start=1): pass
    print(f"  voz sobre música+SFX mientras habla: {r_db:+.1f} dB (objetivo ≥ +6 dB)")
    wavfile.write(os.path.join(OUT, "vo.wav"), SR, (np.clip(vo.T * 1.0, -1, 1) * 32767).astype(np.int16))
mix = signal.sosfilt(signal.butter(2, 30, "high", fs=SR, output="sos"), mix, axis=1)
mix = np.tanh(1.2 * mix) / np.tanh(1.2)
fade = np.ones(N); nf = int(0.25 * SR); fade[-nf:] = np.linspace(1, 0, nf) ** 1.5; mix *= fade
mix = mix / (np.abs(mix).max() + 1e-9) * 0.89

if os.path.exists(os.path.join(OUT, "mix.wav")) and not os.path.exists(os.path.join(OUT, "mix_synth.wav")):
    shutil.copy(os.path.join(OUT, "mix.wav"), os.path.join(OUT, "mix_synth.wav"))
tmp = os.path.join(OUT, "_hf_raw.wav"); wavfile.write(tmp, SR, (np.clip(mix.T, -1, 1) * 32767).astype(np.int16))
r = subprocess.run(["ffmpeg", "-hide_banner", "-i", tmp, "-af", "loudnorm=I=-14:TP=-1.0:LRA=11:print_format=json", "-f", "null", "-"], capture_output=True, text=True)
m = json.loads(r.stderr[r.stderr.rfind("{"):r.stderr.rfind("}") + 1])
af = (f"loudnorm=I=-14:TP=-1.0:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:"
      f"measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true")
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", tmp, "-af", af, "-ar", str(SR), os.path.join(OUT, "mix.wav")], check=True)
os.remove(tmp)
print("✔ out/mix.wav (música Higgsfield editada a la imagen + SFX" + (" + voz" if vo_report else "") + ")")
# versión sin música (voz + SFX) para usar con Amway Signature Tracks
if vo_report:
    nm = sfx * 0.55 + vo
    nm = np.tanh(1.1 * nm) / np.tanh(1.1); nm *= fade; nm = nm / (np.abs(nm).max() + 1e-9) * 0.89
    tmp2 = os.path.join(OUT, "_nm_raw.wav"); wavfile.write(tmp2, SR, (np.clip(nm.T, -1, 1) * 32767).astype(np.int16))
    r = subprocess.run(["ffmpeg", "-hide_banner", "-i", tmp2, "-af", "loudnorm=I=-16:TP=-1.0:LRA=11:print_format=json", "-f", "null", "-"], capture_output=True, text=True)
    m = json.loads(r.stderr[r.stderr.rfind("{"):r.stderr.rfind("}") + 1])
    af = (f"loudnorm=I=-16:TP=-1.0:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:"
          f"measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true")
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", tmp2, "-af", af, "-ar", str(SR), os.path.join(OUT, "mix_sfx_only.wav")], check=True)
    os.remove(tmp2); print("✔ out/mix_sfx_only.wav (voz + SFX, sin música)")

