# Vollgas-Werbung: Schnitt, Effekte und Texte. Schreibt Rohvideo nach ffmpeg.
import os, sys, math, random, subprocess, json
import numpy as np
from PIL import Image, ImageDraw, ImageFont

D = os.path.dirname(os.path.abspath(__file__))
CL = D + "/clips/"
FONT = D + "/fonts/Baloo2.ttf"
FPS, W, H = 30, 1080, 1920
INK = (20, 38, 56); GOLD = (242, 190, 96); RED = (214, 83, 64); CARD = (247, 235, 212)
WHITE = (255, 255, 255); NAVY = (36, 62, 80)
GREEN = (64, 178, 96); BLUE = (64, 136, 232); VIOLET = (156, 92, 226)
random.seed(7); np.random.seed(7)

# ---------- Bausteine ----------
_files = {}
def nframes(name):
    if name not in _files: _files[name] = sorted(os.listdir(CL + name))
    return len(_files[name])
_imgc = {}
def load(name, i):
    n = nframes(name); i = max(0, min(n - 1, int(i)))
    k = (name, i)
    if k not in _imgc:
        if len(_imgc) > 40: _imgc.clear()
        _imgc[k] = Image.open(CL + name + "/" + _files[name][i]).convert("RGB")
    return _imgc[k]

def font(size):
    f = ImageFont.truetype(FONT, size); f.set_variation_by_name("ExtraBold"); return f

_spr = {}
def sprite(text, size, fill, stroke=INK, rot=-4, ex=None):
    key = (text, size, fill, stroke, rot, ex)
    if key in _spr: return _spr[key]
    f = font(size); sw = max(5, size // 9); ex = max(4, size // 11) if ex is None else ex
    tmp = ImageDraw.Draw(Image.new("RGBA", (10, 10)))
    bb = tmp.textbbox((0, 0), text, font=f, stroke_width=sw)
    w = bb[2] - bb[0] + ex + 40; h = bb[3] - bb[1] + ex + 40
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0)); d = ImageDraw.Draw(img)
    ox, oy = -bb[0] + 20, -bb[1] + 20
    for i in range(ex, 0, -1):
        d.text((ox + i * .55, oy + i), text, font=f, fill=INK, stroke_width=sw, stroke_fill=INK)
    d.text((ox, oy), text, font=f, fill=fill, stroke_width=sw, stroke_fill=stroke)
    # Glanzkante oben
    if rot: img = img.rotate(rot, resample=Image.BICUBIC, expand=True)
    _spr[key] = img
    return img

def paste(base, spr, cx, cy, scale=1.0, alpha=1.0):
    if scale <= .02 or alpha <= 0: return
    s = spr if abs(scale - 1) < 1e-3 else spr.resize((max(1, int(spr.width * scale)), max(1, int(spr.height * scale))), Image.BILINEAR)
    if alpha < 1:
        a = s.getchannel("A").point(lambda v: int(v * alpha)); s = s.copy(); s.putalpha(a)
    base.paste(s, (int(cx - s.width / 2), int(cy - s.height / 2)), s)

def zoom(img, z, cx=W / 2, cy=H / 2, dx=0, dy=0):
    if abs(z - 1) < 1e-3 and not dx and not dy: return img.copy()
    w, h = W / z, H / z
    x0 = min(max(cx - w / 2 + dx, 0), W - w); y0 = min(max(cy - h / 2 + dy, 0), H - h)
    return img.resize((W, H), Image.BILINEAR, box=(x0, y0, x0 + w, y0 + h))

def ease(t): t = max(0, min(1, t)); return t * t * (3 - 2 * t)

def slam(f, dur):
    """Skalierung für reinknallende Schrift; None = unsichtbar"""
    if f < 0 or f >= dur: return None
    if f < 4: return 2.7 - (2.7 - .88) * f / 4
    if f < 8: return .88 + .12 * ease((f - 4) / 4)
    return 1 + .012 * math.sin(f * .6)

# Strahlenkranz-Hintergrund (90er-Werbung)
_ray = None
def rays(f, c1, c2, speed=.6):
    global _ray
    if _ray is None or _ray[0] != (c1, c2):
        S = 2300; im = Image.new("RGB", (S, S), c1); d = ImageDraw.Draw(im); n = 24
        for i in range(n):
            if i % 2: continue
            a0 = 2 * math.pi * i / n; a1 = 2 * math.pi * (i + 1) / n
            d.polygon([(S / 2, S / 2), (S / 2 + S * math.cos(a0), S / 2 + S * math.sin(a0)), (S / 2 + S * math.cos(a1), S / 2 + S * math.sin(a1))], fill=c2)
        _ray = ((c1, c2), im)
    im = _ray[1].rotate(f * speed, resample=Image.BILINEAR)
    S = im.width
    return im.crop(((S - W) // 2, (S - H) // 2, (S - W) // 2 + W, (S - H) // 2 + H))

def speedlines(img, f, n=26, col=(255, 255, 255), strength=1.0):
    ov = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(ov)
    rnd = random.Random(f * 13 + 5)
    for _ in range(n):
        a = rnd.uniform(0, 2 * math.pi); r0 = rnd.uniform(520, 760); r1 = r0 + rnd.uniform(260, 700)
        cx, cy = W / 2, H * .45
        wd = rnd.randint(4, 12)
        d.line([(cx + r0 * math.cos(a) * 1.0, cy + r0 * math.sin(a) * 1.6), (cx + r1 * math.cos(a), cy + r1 * math.sin(a) * 1.6)], fill=col + (int(170 * strength),), width=wd)
    img.paste(ov, (0, 0), ov)

# ---------- Ablauf ----------
segs = []; texts = []; shakes = []; flashes = []; glitches = []; sfx = []
T = 0
def seg(dur, fn, cut_fx=True):
    global T
    segs.append((T, dur, fn))
    if cut_fx: glitches.append(T); sfx.append(("whoosh", T))
    T += dur
def txt(at, dur, spr, cx, cy, boom=True, sound="slam"):
    texts.append((at, dur, spr, cx, cy))
    if boom: shakes.append((at + 3, 14)); flashes.append((at + 2, .35))
    if sound: sfx.append((sound, at + 2))

def clip(name, s0, speed=1.0, z0=1.0, z1=1.0, cx=W / 2, cy=H / 2, lines=0, dur=None):
    def fn(lf):
        img = load(name, s0 + lf * speed)
        z = z0 + (z1 - z0) * ease(lf / max(1, dur_[0] - 1))
        out = zoom(img, z, cx, cy)
        if lines: speedlines(out, lf, strength=lines)
        return out
    dur_ = [dur or 30]
    return fn, dur_

def add(name, dur, s0=0, speed=1.0, z0=1, z1=1, cx=W / 2, cy=H / 2, lines=0, cut_fx=True):
    fn, d = clip(name, s0, speed, z0, z1, cx, cy, lines, dur); d[0] = dur
    t0 = T; seg(dur, fn, cut_fx); return t0

# 1 Kaltstart: Kombi groß, Reifen quietschen
t = add("drive", 60, s0=10, z0=2.5, z1=2.1, cx=270, cy=1650, lines=.7)
sfx.append(("screech", t)); flashes.append((t, 1.0)); shakes.append((t, 20))
txt(t + 4, 30, sprite("7 FRAGEN.", 150, GOLD), 540, 560)
txt(t + 32, 28, sprite("KEINE GNADE!", 140, RED, rot=4), 540, 760)
# 2 Totale, Tempo
t = add("drive", 30, s0=70, z0=1.0, z1=1.18, cx=400, cy=1500, lines=1.0)
txt(t + 2, 28, sprite("30 SEKUNDEN!", 132, WHITE), 540, 700)
# 3 Tippen
t = add("type", 90, s0=0, speed=78 / 90, z0=1.1, z1=1.18, cx=540, cy=720)
txt(t + 40, 26, sprite("NORMALE ANTWORT?", 92, WHITE, rot=-3), 540, 1430, boom=False, sound="pop")
txt(t + 66, 24, sprite("LANGWEILIG!", 150, RED, rot=-8), 540, 1430)
# 4-6 Stufen
t = add("cut-rare", 38, s0=6, z0=1.15, z1=1.35, cx=540, cy=700); flashes.append((t, .7)); shakes.append((t + 2, 10)); sfx.append(("hit", t + 2))
t = add("cut-vrare", 38, s0=6, z0=1.2, z1=1.4, cx=540, cy=700); flashes.append((t, .7)); shakes.append((t + 2, 12)); sfx.append(("hit", t + 2))
t = add("cut-epic", 44, s0=6, z0=1.25, z1=1.45, cx=540, cy=700); flashes.append((t, .8)); shakes.append((t + 2, 16)); sfx.append(("hit", t + 2))
# 7 Spannungspause
def pause(lf):
    img = rays(lf * 2, (30, 22, 40), (55, 30, 60), speed=.4)
    return img
t0 = T; seg(32, pause); sfx.append(("riser", t0))
txt(t0 + 2, 30, sprite("UND DANN …", 130, WHITE, rot=0), 540, 900, boom=False, sound="pop")
# 8 Legendär in Zeitlupe
def legend(lf):
    src = 3 + lf * .45 if lf < 70 else 3 + 70 * .45 + (lf - 70)
    img = load("cut-legend", src)
    z = 1.05 + .25 * ease(lf / 120)
    return zoom(img, z, 540, 760)
t = T; seg(124, legend); flashes.append((t + 4, 1.0)); shakes.append((t + 4, 26)); sfx.append(("flash", t + 3)); sfx.append(("boom", t + 4))
txt(t + 84, 40, sprite("300 KM/H!!!", 150, GOLD, rot=-6), 540, 1440)
# 9 Ergebnis zählt hoch
t = add("result", 86, s0=2, z0=1.3, z1=1.42, cx=540, cy=820)
sfx.append(("count", t + 2))
txt(t + 56, 30, sprite("748 KM!!!", 170, GOLD, rot=5), 540, 360)
# 10 Garage
t = add("garage", 78, s0=10, speed=62 / 78, z0=1.08, z1=1.12, cx=540, cy=1000)
txt(t + 6, 70, sprite("AUTOS", 120, WHITE, rot=-5), 540, 1380)
txt(t + 22, 54, sprite("FREISCHALTEN!", 112, GOLD, rot=-5), 540, 1520)
# 11 Jeden Tag neu
t = add("drive", 64, s0=40, z0=1.6, z1=1.3, cx=300, cy=1500, lines=.8)
txt(t + 3, 60, sprite("JEDEN TAG", 140, WHITE), 540, 560)
txt(t + 26, 38, sprite("NEUE FRAGEN!", 128, RED, rot=4), 540, 760)
# 12 Abspann
def endcard(lf):
    img = rays(lf, (214, 83, 64), (232, 120, 70), speed=.5)
    # Auto vom Spiel als Ausschnitt
    car = load("drive", 120).crop((40, 1500, 470, 1780))
    k = 1.9; car = car.resize((int(car.width * k), int(car.height * k)), Image.BILINEAR)
    m = Image.new("L", car.size, 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, car.width, car.height), 40, fill=255)
    x = int(-car.width + (W / 2 + car.width / 2) * ease(lf / 14)) if lf < 14 else int(W / 2 - car.width / 2)
    fr = Image.new("RGB", (car.width + 24, car.height + 24), INK)
    img.paste(fr, (x - 12, 1060 - 12)); img.paste(car, (x, 1060), m)
    return img
t = T; seg(132, endcard); sfx.append(("screech", t))
txt(t + 10, 122, sprite("VOLLGAS", 250, GOLD, rot=-6, ex=26), 540, 520)
txt(t + 30, 102, sprite("Das Quiz, bei dem SELTEN gewinnt.", 58, WHITE, rot=-3, ex=6), 540, 760, boom=False, sound="pop")
txt(t + 52, 80, sprite("LINK IN BIO", 96, CARD, rot=3), 540, 920, sound="slam")
TOTAL = T
DISC = [sprite("Seltenheitswerte geschätzt. Bitte nicht im echten Straßenverkehr nachmachen.", 26, WHITE, rot=0, ex=2), sprite("Batterien nicht enthalten. Auto auch nicht.", 26, WHITE, rot=0, ex=2)]

# ---------- Nachbearbeitung: Videokassetten-Look ----------
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
vig = 1 - .38 * (((xx - W / 2) / (W / 2)) ** 2 + ((yy - H / 2) / (H / 2)) ** 2) ** 1.3
vig = np.clip(vig, .55, 1)[..., None].astype(np.float32)
scan = np.ones((H, 1, 1), np.float32); scan[::3] = .9
grains = [np.random.normal(0, 7, (H // 2, W // 2, 1)).astype(np.float32).repeat(2, 0).repeat(2, 1) for _ in range(6)]

def post(img, f):
    # Wackeln
    sh = 0
    for (s, amp) in shakes:
        if 0 <= f - s < 10: sh = max(sh, amp * (1 - (f - s) / 10))
    if sh:
        r = random.Random(f)
        img = zoom(img, 1.05, dx=r.uniform(-sh, sh), dy=r.uniform(-sh, sh))
    a = np.asarray(img, dtype=np.float32)
    # Kontrast / Farbe
    g = a.mean(axis=2, keepdims=True)
    a = g + (a - g) * 1.18
    a = (a - 128) * 1.06 + 128
    # Farbsäume
    out = np.empty_like(a)
    out[..., 0] = np.roll(a[..., 0], 4, axis=1); out[..., 1] = a[..., 1]; out[..., 2] = np.roll(a[..., 2], -4, axis=1)
    a = out
    # Bandstörung an Schnitten
    for gstart in glitches:
        if 0 <= f - gstart < 3 and gstart > 0:
            r = random.Random(f * 7)
            for _ in range(3):
                y0 = r.randint(0, H - 120); hgt = r.randint(30, 140)
                a[y0:y0 + hgt] = np.roll(a[y0:y0 + hgt], r.randint(-60, 60), axis=1) * 1.08
    # Blitz
    fl = 0
    for (s, k) in flashes:
        if 0 <= f - s < 6: fl = max(fl, k * (1 - (f - s) / 6))
    if fl: a = a * (1 - fl) + 255 * fl
    a = a * scan * vig + grains[f % len(grains)]
    return np.clip(a, 0, 255).astype(np.uint8)

def render(f):
    for (s, d, fn) in segs:
        if s <= f < s + d: img = fn(f - s); break
    img = img.convert("RGB")
    for (s, d, spr, cx, cy) in texts:
        sc = slam(f - s, d)
        if sc is not None:
            out = f - s > d - 3
            paste(img, spr, cx, cy, sc * (1.25 if out else 1), .0 if out else 1)
    if f >= TOTAL - 72:
        for i, dsp in enumerate(DISC): paste(img, dsp, 540, 1650 + i * 40, 1, min(1, (f - (TOTAL - 72)) / 4))
    return post(img, f)

if __name__ == "__main__":
    out = sys.argv[1] if len(sys.argv) > 1 else D + "/video.mp4"
    only = [int(x) for x in sys.argv[2].split(",")] if len(sys.argv) > 2 else None
    json.dump({"fps": FPS, "total": TOTAL, "sfx": sfx}, open(D + "/timeline.json", "w"))
    if only:
        for f in only: Image.fromarray(render(f)).save(D + f"/still_{f}.jpg", quality=88)
        sys.exit()
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                          "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p", out], stdin=subprocess.PIPE)
    for f in range(TOTAL):
        p.stdin.write(render(f).tobytes())
        if f % 60 == 0: print(f, "/", TOTAL, flush=True)
    p.stdin.close(); p.wait()
    print("total frames", TOTAL)
