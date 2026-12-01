# Musik und Soundeffekte für die Werbung, komplett selbst erzeugt.
import json, os, wave, sys
import numpy as np
D = os.path.dirname(os.path.abspath(__file__))
TL = json.load(open(D + "/timeline.json"))
SR = 44100; FPS = TL["fps"]; DUR = TL["total"] / FPS + .6
N = int(DUR * SR)
rng = np.random.default_rng(3)
t_ = lambda d: np.arange(int(d * SR)) / SR

def env(n, a=.002, r=None, curve=4):
    x = np.ones(n)
    na = max(1, int(a * SR)); x[:na] = np.linspace(0, 1, na)
    tail = np.linspace(1, 0, n - na) ** curve if r is None else np.exp(-np.arange(n - na) / (r * SR))
    x[na:] *= tail; return x
def lp(x, k):  # einfacher Tiefpass
    y = np.empty_like(x); acc = 0.0; a = k
    for i in range(len(x)): acc += a * (x[i] - acc); y[i] = acc
    return y
def lpf(x, cutoff):  # FFT-Tiefpass, schnell
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X[f > cutoff] *= 0; return np.fft.irfft(X, len(x))
def hpf(x, cutoff):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X[f < cutoff] *= 0; return np.fft.irfft(X, len(x))
def bpf(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X[(f < lo) | (f > hi)] *= 0; return np.fft.irfft(X, len(x))
def saw(f, t): return 2 * ((f * t) % 1) - 1
def put(buf, x, at, g=1.0):
    i = int(at * SR)
    if i >= len(buf): return
    x = x[:len(buf) - i]; buf[i:i + len(x)] += x * g

# ---------- Instrumente ----------
def kick():
    t = t_(.35); f = 45 + 110 * np.exp(-t * 28)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * env(len(t), .001, .09) * 1.1 + rng.normal(0, 1, len(t)) * env(len(t), .0005, .004) * .3
def snare():
    t = t_(.25); n = bpf(rng.normal(0, 1, len(t)), 1200, 9000) * env(len(t), .001, .06)
    tone = np.sin(2 * np.pi * 190 * t) * env(len(t), .001, .04)
    return n * .9 + tone * .5
def hat(open_=False):
    t = t_(.18 if open_ else .05); return hpf(rng.normal(0, 1, len(t)), 7000) * env(len(t), .0005, .05 if open_ else .012) * .35
def chord(root, d, drive=6):
    t = t_(d); x = np.zeros(len(t))
    for mult, g in ((1, 1), (1.4983, .8), (2, .6)):
        for det in (-.003, .004):
            x += saw(root * mult * (1 + det), t) * g
    x = np.tanh(x * drive / 3) * .5
    x = lpf(x, 3200)
    return x * env(len(t), .004, None, .6)
def bass(root, d):
    t = t_(d); x = np.tanh(saw(root / 2, t) * 2) * .6
    return lpf(x, 600) * env(len(t), .003, None, .8)

music = np.zeros(N)
BPM = 152; beat = 60 / BPM; bar = 4 * beat
E2, G2, A2, D2, C3, B2 = 82.41, 98.0, 110.0, 73.42, 130.81, 123.47
riff = [E2, E2, G2, A2, E2, E2, D2, C3 / 2 * 2 / 2 * 2]
cuts = []
segtime = lambda frame: frame / FPS
# Abschnitte aus dem Schnitt: Pause vor Legendär und Abspann
sfx = TL["sfx"]
riser_at = [s[1] / FPS for s in sfx if s[0] == "riser"][0]
boom_at = [s[1] / FPS for s in sfx if s[0] == "boom"][0]
end_at = [s[1] / FPS for s in sfx if s[0] == "screech"][-1]

def play_section(t0, t1, energy=1.0):
    nb = int((t1 - t0) / beat + .999)
    for b in range(nb):
        tb = t0 + b * beat
        if tb >= t1: break
        bi = b % 4; root = riff[(b // 4) % len(riff)]
        if bi in (0, 2): put(music, kick(), tb, .9)
        if bi == 3 and energy > 1: put(music, kick(), tb + beat / 2, .7)
        if bi in (1, 3): put(music, snare(), tb, .55)
        for e in range(2): put(music, hat(e == 1 and bi == 3), tb + e * beat / 2, .5)
        # Powerchord in Achteln
        for e in range(2):
            put(music, chord(root, beat / 2 * .92), tb + e * beat / 2, .32 * (1.15 if e == 0 else .85))
        put(music, bass(root, beat * .95), tb, .45)

play_section(0.0, riser_at, 1.0)
play_section(boom_at, end_at, 1.3)
# Abspann: zwei Schläge und ein langer Akkord
put(music, chord(E2, 3.2, drive=8), end_at + .05, .5); put(music, kick(), end_at + .05, 1.0); put(music, bass(E2, 3), end_at + .05, .5)
put(music, chord(E2, 1.0, drive=8), DUR - 1.3, .45); put(music, kick(), DUR - 1.3, 1.0)

# ---------- Effekte ----------
def whoosh():
    t = t_(.3); n = rng.normal(0, 1, len(t))
    x = bpf(n, 500, 6000) * np.sin(np.pi * np.clip(t / .3, 0, 1)) ** 2
    return x * .5
def slam():
    t = t_(.5); sub = np.sin(2 * np.pi * (40 + 60 * np.exp(-t * 20)) * t) * env(len(t), .001, .16)
    crack = bpf(rng.normal(0, 1, len(t)), 200, 5000) * env(len(t), .0005, .03)
    return sub * 1.0 + crack * .6
def hit():
    t = t_(.8); crash = hpf(rng.normal(0, 1, len(t)), 3000) * env(len(t), .001, .25) * .5
    return slam()[:len(t)] * .8 if False else np.concatenate([slam(), np.zeros(len(t) - len(slam()))]) * .8 + crash
def boom():
    t = t_(1.8); sub = np.sin(2 * np.pi * np.cumsum(30 + 90 * np.exp(-t * 6)) / SR) * env(len(t), .001, .5)
    crash = hpf(rng.normal(0, 1, len(t)), 2500) * env(len(t), .001, .6) * .6
    return np.tanh((sub * 1.4 + crash) * 1.3)
def screech():
    t = t_(.9); f = 1700 + 180 * np.sin(2 * np.pi * 9 * t) - 300 * t
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) + .4 * np.sin(2 * np.pi * np.cumsum(f * 2.01) / SR)
    x += bpf(rng.normal(0, 1, len(t)), 1500, 5000) * .8
    return np.tanh(x) * env(len(t), .02, None, 1.5) * .35
def pop():
    t = t_(.12); return np.sin(2 * np.pi * (900 - 2500 * t) * t) * env(len(t), .001, .03) * .6
def riser():
    d = (boom_at - riser_at); t = t_(d); f = 200 * (8 ** (t / d))
    x = saw(1, np.cumsum(f) / SR) * .25 + bpf(rng.normal(0, 1, len(t)), 2000, 9000) * .3 * (t / d)
    return np.tanh(x * 1.5) * (t / d) ** 1.5 * .6
def flash():
    t = t_(.55); click = rng.normal(0, 1, len(t)) * env(len(t), .0003, .004)
    whine = np.sin(2 * np.pi * np.cumsum(3000 + 7000 * t / .55) / SR) * env(len(t), .01, None, 1) * .15
    return click * .9 + whine
def count():
    out = np.zeros(int(2.0 * SR))
    for i in range(26):
        at = 1.7 * (i / 26) ** .8
        t = t_(.04); put(out, np.sin(2 * np.pi * (1500 + i * 30) * t) * env(len(t), .001, .01) * .35, at)
    t = t_(.7); ding = (np.sin(2 * np.pi * 1760 * t) + .5 * np.sin(2 * np.pi * 2637 * t)) * env(len(t), .002, .25) * .4
    put(out, ding, 1.75); return out

fx = np.zeros(N)
SFX = {"whoosh": (whoosh, .55), "slam": (slam, .9), "hit": (hit, .9), "boom": (boom, 1.0), "screech": (screech, .9),
       "pop": (pop, .7), "riser": (riser, .9), "flash": (flash, .9), "count": (count, .8)}
cache = {}
for name, frame in sfx:
    if name == "whoosh" and frame == 0: continue
    if name not in cache or name in ("whoosh", "slam", "hit"): cache[name] = SFX[name][0]()
    put(fx, cache[name], frame / FPS - (.15 if name == "whoosh" else 0), SFX[name][1])

def norm(x, peak): m = np.max(np.abs(x)) or 1; return x / m * peak
# ---------- Stimme ----------
import subprocess
VSRC = next((f for f in (D + "/stimme/voice.mp3", D + "/voice.mp3") if os.path.exists(f)), None)
vo = np.zeros(N)
if VSRC and TL.get("voice"):
    for (va, vb, at, sp) in TL["voice"]:
        raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", str(max(0, va - .03)), "-to", str(vb + .05), "-i", VSRC,
                              "-af", f"atempo={sp},highpass=f=90,acompressor=threshold=-20dB:ratio=4:attack=4:release=90",
                              "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout
        x = np.frombuffer(raw, np.float32).astype(np.float64).copy()
        k = min(len(x) // 2, int(.012 * SR)); x[:k] *= np.linspace(0, 1, k); x[-k:] *= np.linspace(1, 0, k)
        put(vo, x, at)
    # Musik leiser, solange gesprochen wird
    blk = int(.01 * SR); nb = N // blk
    pres = (np.abs(vo[:nb * blk]).reshape(nb, blk).max(1) > .02).astype(float)
    k = 18; pres = np.convolve(np.maximum.reduce([np.roll(pres, i) for i in range(-k, k)]), np.ones(10) / 10, "same")
    pres = np.clip(np.repeat(pres, blk), 0, 1); pres = np.concatenate([pres, np.zeros(N - len(pres))])
else:
    pres = np.zeros(N)
mix = norm(music, .5) * (1 - .62 * pres) + norm(fx, .7) * (1 - .3 * pres) + (norm(vo, 1.0) if vo.any() else 0)
mix = np.tanh(mix * 1.2) * .92
# leichtes Stereo: Effekte Mitte, Musik minimal verzögert rechts
L = mix; R = np.concatenate([np.zeros(12), mix[:-12]]) * .98 + 0
st = np.stack([L, R], 1)
st = (st / np.max(np.abs(st)) * .95 * 32767).astype(np.int16)
with wave.open(D + "/audio.wav", "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(st.tobytes())
# Getrennte Spuren für den späteren Mix mit Stimme
for nm, x in (("music", norm(music, .9)), ("fx", norm(fx, .9))):
    y = (np.stack([x, x], 1) * 32767).astype(np.int16)
    with wave.open(D + f"/{nm}.wav", "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(y.tobytes())
print("ok", DUR)
