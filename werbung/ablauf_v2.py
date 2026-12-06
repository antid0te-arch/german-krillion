# Ablauf passend zur Sprecheraufnahme (Zeiten in Sekunden, s = Bild bei 30 fps)
VOICE = []  # (von, bis, Einsatz im Video, Tempo)
def v(a, b, at, sp=1.1): VOICE.append((a, b, at, sp))
F = lambda sec: int(round(sec * FPS))

# 1 Kaltstart: Kombi groß  | "Sieben Fragen!" "Keine Gnade!"
t = add("drive", F(2.45), s0=10, z0=2.5, z1=2.1, cx=270, cy=1650, lines=.7)
sfx.append(("screech", t)); flashes.append((t, 1.0)); shakes.append((t, 20))
v(0.00, 1.26, 0.15); v(1.58, 2.72, 1.33)
txt(F(0.15), F(1.15), sprite("7 FRAGEN.", 150, GOLD), 540, 560)
txt(F(1.33), F(1.1), sprite("KEINE GNADE!", 140, RED, rot=4), 540, 760)
# 2 Totale | "Dreißig Sekunden!"
t = add("drive", F(1.25), s0=80, z0=1.0, z1=1.18, cx=400, cy=1500, lines=1.0)
v(3.05, 4.31, 2.50)
txt(t + 1, F(1.2), sprite("30 SEKUNDEN!", 132, WHITE), 540, 700)
# 3 Tippen | "Normale Antworten?" "Langweilig!"
t = add("type", F(2.6), s0=0, speed=1.0, z0=1.1, z1=1.18, cx=540, cy=720)
v(4.58, 5.76, 3.85); v(5.97, 7.31, 4.98)
txt(F(3.85), F(1.1), sprite("NORMALE ANTWORT?", 92, WHITE, rot=-3), 540, 1430, boom=False, sound="pop")
txt(F(5.0), F(1.3), sprite("LANGWEILIG!", 150, RED, rot=-8), 540, 1430)
# 4-6 Stufen | "Selten!" "Sehr selten!" "Episch!"
t = add("cut-rare", F(1.0), s0=6, z0=1.15, z1=1.35, cx=540, cy=700); flashes.append((t, .7)); shakes.append((t + 2, 10)); sfx.append(("hit", t + 2))
v(7.49, 8.24, 6.40)
t = add("cut-vrare", F(1.15), s0=6, z0=1.2, z1=1.4, cx=540, cy=700); flashes.append((t, .7)); shakes.append((t + 2, 12)); sfx.append(("hit", t + 2))
v(8.41, 9.57, 7.38)
t = add("cut-epic", F(1.3), s0=6, z0=1.25, z1=1.45, cx=540, cy=700); flashes.append((t, .8)); shakes.append((t + 2, 16)); sfx.append(("hit", t + 2))
v(9.75, 10.98, 8.52)
# 7 Spannungspause | "Und dann …"
def pause(lf): return rays(lf * 2, (30, 22, 40), (55, 30, 60), speed=.4)
t0 = T; seg(F(1.0), pause); sfx.append(("riser", t0))
v(11.22, 11.93, 9.95, 1.0)
txt(t0 + 4, F(0.95), sprite("UND DANN …", 130, WHITE, rot=0), 540, 900, boom=False, sound=None)
# 8 Legendär | "Legendär!" "Geblitzt mit dreihundert!"
def legend(lf):
    src = 3 + lf * .45 if lf < 70 else 3 + 70 * .45 + (lf - 70)
    return zoom(load("cut-legend", src), 1.05 + .25 * ease(lf / 120), 540, 760)
t = T; seg(F(4.0), legend); flashes.append((t + 4, 1.0)); shakes.append((t + 4, 26)); sfx.append(("flash", t + 3)); sfx.append(("boom", t + 4))
v(12.22, 14.13, 10.85, 1.0); v(14.40, 16.27, 12.85)
txt(F(13.9), F(0.85), sprite("300 KM/H!!!", 150, GOLD, rot=-6), 540, 1440)
# 9 Ergebnis | "Siebenhundertachtundvierzig Kilometer!"
t = add("result", F(2.5), s0=2, z0=1.3, z1=1.42, cx=540, cy=820)
sfx.append(("count", t + 2))
v(16.47, 18.84, 14.95)
txt(t + 38, F(1.2), sprite("748 KM!!!", 170, GOLD, rot=5), 540, 360)
# 10 Garage | "Fahr Kilometer! Schalte Autos frei!"
t = add("garage", F(2.35), s0=10, speed=.85, z0=1.08, z1=1.12, cx=540, cy=1000)
v(19.04, 21.40, 17.35)
txt(t + 30, F(1.3), sprite("AUTOS", 120, WHITE, rot=-5), 540, 1380)
txt(t + 42, F(0.9), sprite("FREISCHALTEN!", 112, GOLD, rot=-5), 540, 1520)
# 11 Jeden Tag neu | "Jeden Tag!" "Neue!" "Fragen!"
t = add("drive", F(2.15), s0=40, z0=1.6, z1=1.3, cx=300, cy=1500, lines=.8)
v(21.60, 22.51, 19.68); v(22.60, 23.11, 20.55); v(23.26, 23.88, 21.05)
txt(t + 2, F(2.1), sprite("JEDEN TAG", 140, WHITE), 540, 560)
txt(t + 28, F(1.2), sprite("NEUE FRAGEN!", 128, RED, rot=4), 540, 760)
# 12 Abspann | (altes "Vollgas!" aus der Stimme rausgeschnitten) "Das Quiz, bei dem selten gewinnt!" "Link in Bio!" + Kleingedrucktes
t = T; seg(F(6.15), endcard); sfx.append(("screech", t))
v(25.34, 27.44, 22.95); v(27.58, 28.43, 24.95, 1.05); v(28.73, 31.21, 25.80, 1.4)
txt(t + 4, F(6.0), sprite("BRUMMO", 185, GOLD, rot=-6, ex=22), 540, 520)
txt(F(22.95), F(4.9), sprite("Das Quiz, bei dem SELTEN gewinnt.", 58, WHITE, rot=-3, ex=6), 540, 760, boom=False, sound="pop")
txt(F(24.95), F(2.9), sprite("LINK IN BIO", 96, CARD, rot=3), 540, 920, sound="slam")
DISC_AT = F(25.7)
