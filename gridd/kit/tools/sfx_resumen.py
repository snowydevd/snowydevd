#!/usr/bin/env python3
"""Pista de efectos + música de «TU 2026 DE CAR SPOTTER», SIN la voz, mezclada para ir DEBAJO de la toma A del locutor.
   python3 sfx_resumen.py → vo_res/sfx.wav · vo_res/musica.wav · vo_res/mezcla.wav/.mp3 · out/gridd-tu-2026-efectos-tiempos.txt
   La música baja sola mientras habla el locutor (los tiempos de cada palabra están en eventos.json → X.voice),
   así que en CapCut alcanza con poner la voz al 100 % desde el segundo 0.
   Todo sintetizado (osciladores y ruido filtrado): no hay grabaciones ni música de terceros."""
import json, pathlib, subprocess, sys
import numpy as np
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from synth import *

root = pathlib.Path(__file__).resolve().parent.parent
vo = root / 'vo_res'; vo.mkdir(exist_ok=True); (root / 'out').mkdir(exist_ok=True)
ev = json.loads((vo / 'eventos.json').read_text())
T, D, X, DUR = ev['T'], ev['D'], ev['X'], ev['DUR']
TE, VW = X['TE'], X['VOZW']
vw = lambda i: VW[i][1]
N = int((DUR + 0.6) * SR)
fx = np.zeros((N, 2)); CUES = []

def put(x, t, db=0.0, pan=0.0, name=None, buf=None):
    buf = fx if buf is None else buf
    if name: CUES.append((round(t, 2), name))
    i = int(round(t * SR))
    if i >= len(buf) or i + len(x) <= 0: return
    g = 10 ** (db / 20)
    if x.ndim == 1: a = (pan + 1) * np.pi / 4; x = np.stack([x * np.cos(a), x * np.sin(a)], 1)
    x = x * g
    if i < 0: x = x[-i:]; i = 0
    x = x[:len(buf) - i]; buf[i:i + len(x)] += x
outCubic = lambda x: 1 - (1 - x) ** 3
prog = lambda t, a, b: np.clip((t - a) / (b - a), 0, 1)

# ── sonidos nuevos ──
def roll_ticks(times, f=2600, rise=0.5):                # tic de contador / odómetro en cada cambio de cifra
    for k, q in enumerate(times): put(tick(f * (1 + rise * k / max(1, len(times) - 1)) * rng.uniform(0.94, 1.06), 0.003, 0.02, 0.5), q, -28 + 3 * k / max(1, len(times) - 1), rng.uniform(-0.25, 0.25))
def changes(fn, a, b, cap=1 / 34):                       # momentos (a 60 fps) en que cambia lo que muestra fn(t), con un máximo de ~34 por segundo
    out, last, prev = [], None, -1
    for i in range(int(a * 60), int(b * 60) + 2):
        t = i / 60; v = fn(t)
        if last is not None and v != last and t - prev >= cap: out.append(t); prev = t
        last = v
    return out
def snare(d=0.13, body=190):
    t = tt(d); return norm(fade(bp(noise(d), 1200, 7000) * np.exp(-t / 0.035) + 0.5 * np.sin(2 * np.pi * body * t) * np.exp(-t / 0.025), 0.0005, 0.02))
def drumroll(d, rate=26):                                # redoble que crece (el «¿cuál será?»)
    y = np.zeros(n_(d + 0.15)); n = int(d * rate)
    for k in range(n):
        s = snare(0.09); i = n_(k / rate + rng.uniform(-0.003, 0.003)); y[i:i + len(s)] += (0.25 + 0.75 * (k / n) ** 1.6) * rng.uniform(0.8, 1) * s[:len(y) - i]
    return norm(y)
def crash(d=2.2):
    t = tt(d); y = hp(noise(d), 4200) * np.exp(-t / 0.55) + 0.35 * metal(d, 410, tau=0.7, strike=0.2) + 0.5 * bp(noise(d), 2500, 9000) * np.exp(-t / 0.08)
    return norm(fade(y, 0.0005, 0.3))
def poof(d=0.45):                                        # nubecita
    t = tt(d); return norm(fade(bp(noise(d), 250, 2200) * np.exp(-t / 0.09) * (1 - np.exp(-t / 0.006)), 0.001, 0.05))
def pop(f0=500, f1=1500, d=0.06): return blip(f0, f1, d)
def paper(): d = 0.05; t = tt(d); return norm(fade(bp(noise(d), 2000, 8000) * np.exp(-t / 0.012), 0.0005, 0.01))
def fanfare():                                           # tres notas brillantes (trofeo)
    y = np.zeros(n_(0.7))
    for k, nm in enumerate(['C6', 'E6', 'G6']):
        b = bell(NOTE(nm), 0.6 if k == 2 else 0.25, 0.25 if k == 2 else 0.08, 0.5); i = n_(k * 0.075); y[i:i + len(b)] += b[:len(y) - i]
    return norm(y)
def riser(d=1.0): return norm(fade(sweep(d, 300, 7000, 3.0, 0.5) * np.linspace(0.2, 1, n_(d)) ** 2, 0.05, 0.01))

# ══ INTRO: «TU 2026 DE CAR SPOTTER» · «VERSIÓN HONESTA» ════════════════════════════════
put(sweep(0.3, 2000, 6000) * 0.5, 0.0, -24, 0, 'aire: entra «TU»')
odo = lambda t: tuple(int(np.floor([22, 20, 22, 26][i] * outCubic(prog(t, vw(1) + i * 0.1, vw(1) + i * 0.1 + 1.0)))) for i in range(4))
roll_ticks(changes(odo, vw(1), vw(1) + 1.32), 2400, 0.6); CUES.append((round(vw(1), 2), 'odómetro: 0000 → 2026 (tics)'))
put(thud(0.3, 160, 55, 0.3), vw(1) + 1.3, -14, 0, 'golpe: aterriza «2026»')
put(sweep(0.3, 600, 3500), vw(2) - 0.05, -24, 0, 'whoosh: «DE CAR SPOTTER»')
put(riser(1.0), vw(5) - 1.0, -22, 0, 'subida hacia el sello')
put(stamp(), vw(5), -9, 0, 'SELLO: «VERSIÓN HONESTA» (entra el ritmo)')

# ══ transiciones: banda amarilla ════════════════════════════════════════════════════════
for k, w in enumerate(X['wipes']): put(sweep(0.4, 350, 5200, 2.2), w - 0.14, -17, 0, 'whoosh: banda amarilla (cambia la tarjeta)' if k == 0 else None)

# ══ A · juntadas 37 · a tiempo 2 ════════════════════════════════════════════════════════
xA = lambda t: 1180 + (700 - 1180) * outCubic(prog(t, T['a'] + 0.35, T['a'] + 2.3))
steps = changes(lambda t: int(np.floor((1180 - xA(t)) / 70)), T['a'] + 0.35, T['a'] + 2.3, 0.1)
for k, q in enumerate(steps): put(footstep(), q, -21, 0.55 - 0.08 * k, 'llega caminando con el mate' if k == 0 else None)
c0, cd = X['CNT'][0]
roll_ticks(changes(lambda t: round(37 * outCubic(prog(t, c0, c0 + cd))), c0, c0 + cd), 2900, 0.3); CUES.append((round(c0, 2), 'contador: 0 → 37'))
put(thud(0.26, 150, 52, 0.25), c0 + cd, -13, 0, 'golpe: aterriza «37»')
put(slurp(0.4), 7.38, -19, 0.25, 'sorbo de mate (en la pausa de la voz)')
put(pop(450, 900, 0.07), X['plates'][0] - 0.1, -20, 0, 'entra la placa «LLEGASTE A TIEMPO»')
put(clock_ticks(X['clockA'][1] - X['clockA'][0] - 0.1, 3.0, 9.0), X['clockA'][0] + 0.05, -24, -0.3, 'tic-tac del reloj')
put(stamp(), X['slams'][0], -10, 0, 'GOLPE: «2»')
put(bwomp(0.32), X['slams'][0] + 0.06, -15, 0, '«bwomp» (llegó a tiempo a 2)')
put(rustle(1.0), X['tumble'] + 0.05, -22, 0.4, 'pasa el cardo rodando')

# ══ B · fotos 4.812 · no movidas 3 ══════════════════════════════════════════════════════
c0, cd = X['CNT'][1]
roll_ticks(changes(lambda t: round(4812 * outCubic(prog(t, c0, c0 + cd))), c0, c0 + cd), 3100, 0.2); CUES.append((round(c0, 2), 'contador: 0 → 4.812'))
for k, q in enumerate(X['CLICKS']): put(shutter(), q, -15, 0.35, 'CLIC: saca fotos' if k == 0 else None)
for i in range(9): put(paper(), c0 + (i + 1) / 9 * cd, -26, -0.4)
put(thud(0.26, 150, 52, 0.25), c0 + cd, -13, 0, 'golpe: aterriza «4.812»')
put(pop(450, 900, 0.07), X['plates'][1] - 0.1, -20, 0, 'entra la placa «NO SALIERON MOVIDAS»')
put(stamp(), X['slams'][1], -10, 0, 'GOLPE: «3»')
put(bell(2093, 0.6, 0.2, 0.3), X['sharp'] + 0.04, -18, -0.3, '«ding»: la única foto nítida')
put(sparkles(0.4, 7), X['sharp'] + 0.08, -22, -0.3)

# ══ C · 61 horas esperando (y queda en esqueleto) ═══════════════════════════════════════
c0, cd = X['CNT'][2]
for k in range(7):
    q = T['c'] + (2 * k + 1) * np.pi / 18
    if q < c0: put(footstep(), q, -27, 0.4, 'golpecitos con el pie (esperando)' if k == 0 else None)
roll_ticks(changes(lambda t: round(61 * outCubic(prog(t, c0, c0 + cd))), c0, c0 + cd), 2700, 0.3); CUES.append((round(c0, 2), 'contador: 0 → 61'))
put(poof(), c0 + 0.05, -15, 0.4, 'POOF: queda en esqueleto')
put(bell(147, 1.6, 0.6, 0.25), c0 + 0.08, -16, 0, '«dong» grave')
put(thud(0.26, 150, 52, 0.25), c0 + cd, -15, 0, 'golpe: aterriza «61»')
put(whistle_fall(0.5), c0 + 0.32, -24, 0.1, 'baja la araña')
put(crickets(1.2), c0 + 0.2, -26, 0.4, 'grillos')

# ══ D · el auto que más fotografiaste… el de tu vecino ═════════════════════════════════
for i in range(3): put(blip(700 + 200 * i, 1100 + 200 * i, 0.07), vw(39) + 0.2 + i * 0.32, -21, -0.3 + 0.3 * i, 'aparecen los «?»' if i == 0 else None)
a, b = X['drum']; put(drumroll(b - a - 0.02), a, -17, 0, 'REDOBLE (la música se corta)')
put(crash(), X['reveal'], -14, 0.15, 'PLATILLO: «el de tu vecino»')
put(boom808(1.0, 110, 44), X['reveal'], -12, 0, 'golpe grave del «impact frame»')
put(sweep(0.5, 500, 4000), X['reveal'] + 0.02, -18, -0.3, 'vuela la lona')
for k, q in enumerate(X['peekClicks']): put(shutter(), q, -15, 0.5, 'CLIC CLIC: le saca fotos por arriba de la cerca' if k == 0 else None)

# ══ E · personalidad del año ═══════════════════════════════════════════════════════════
put(fanfare(), X['trophy'], -21, 0.4, 'trofeo')
put(pop(450, 900, 0.07), X['plateE'], -20, 0, 'entra la placa')
for k, q in enumerate(X['clicksE']): put(shutter(), q, -16, -0.2, 'CLIC: fotos desde el piso' if k == 0 else None)
put(boing(0.4, 200, 420), X['sign'], -16, 0.5, 'BOING: cartel LOMO DE BURRO')

# ══ CIERRE ═════════════════════════════════════════════════════════════════════════════
put(thud(0.25, 140, 55, 0.2), TE['en'], -16, 0, '«EN 2026»')
put(tick(2200, 0.004, 0.03, 0.5), TE['flip'] + 0.12, -20, 0.2, 'el 6 gira a 7')
put(bell(1568, 0.9, 0.3, 0.35), TE['flip'] + 0.32, -15, 0.2, '«ding»: 2027')
put(sparkles(0.35, 6), TE['flip'] + 0.35, -22, 0.3)
put(thud(0.35, 140, 52, 0.25), TE['tB'], -12, 0, 'cae la barra del logo')
put(sweep(0.32, 500, 3600), TE['t0'] - 0.1, -16, 0, 'salen las letras GR|DD')
put(boom808(1.4, 110, 42), TE['t0'] + 0.2, -11, 0, 'las letras se asientan')
put(stamp(), TE['tC'], -13, 0, 'placa DESCARGÁ LA APP')
put(ticks(9, 0.3, 3000), TE['tU'], -25, 0, 'tecleo: gridd.app')

# ══ MÚSICA: synth-pop original, 124 BPM, Do mayor (Cmaj7–G–Am7–Fmaj7) ═══════════════════
BPM = 124; beat = 60 / BPM; e8 = beat / 2
CH = [(['C4', 'E4', 'G4', 'B4'], 'C3', ['C5', 'E5', 'G5', 'B5']), (['B3', 'D4', 'G4', 'D5'], 'G2', ['B4', 'D5', 'G5', 'D6']),
      (['A3', 'C4', 'E4', 'G4'], 'A2', ['A4', 'C5', 'E5', 'G5']), (['A3', 'C4', 'E4', 'F4'], 'F2', ['A4', 'C5', 'F5', 'E5'])]
ARP = [0, 1, 2, 3, 2, 1, 2, 0]
def pluck(f, d=0.4):
    t = tt(d); y = sum((1 / k) * np.sin(2 * np.pi * f * k * t + 0.3 * k) * np.exp(-t / (0.22 / k ** 0.8)) for k in range(1, 12) if f * k < 14000)
    return fade(y, 0.001, 0.03)
def padnote(f, d, cutoff=1500):
    t = tt(d); y = sum(saw(2 * np.pi * f * (1 + det) * t + rng.uniform(0, 6.28)) for det in (-0.006, 0.0, 0.0065))
    return fade(lp(y, cutoff), 0.07, 0.2)
def bassnote(f, d):
    t = tt(d); y = np.sin(2 * np.pi * f * t) + 0.35 * lp(saw(2 * np.pi * f * t), 900)
    return fade(y * (0.6 + 0.4 * np.exp(-t / 0.08)), 0.003, 0.03)
def clap():
    y = np.zeros(n_(0.2))
    for k in range(3): s = bp(noise(0.02), 900, 3200) * np.exp(-tt(0.02) / 0.004); i = n_(k * 0.009); y[i:i + len(s)] += s
    tl = bp(noise(0.18), 900, 3200) * np.exp(-tt(0.18) / 0.05); y[n_(0.02):n_(0.02) + len(tl)] += 0.6 * tl[:len(y) - n_(0.02)]
    return norm(y)
def hat(op=False): d = 0.12 if op else 0.035; t = tt(d); return norm(fade(hp(noise(d), 7500) * np.exp(-t / (0.04 if op else 0.008)), 0.0005, 0.01))
KICK = thud(0.24, 140, 46, 0.22, 0.06)
bars = 4; L = int(round(bars * 4 * beat * SR))
pad, bas, arp, kck, clp, hts = (np.zeros(L) for _ in range(6))
def addn(buf, x, t): i = int(round(t * SR)); buf[i:i + len(x)] += x[:max(0, len(buf) - i)]
for b in range(bars):
    t0 = b * 4 * beat; ch, rootn, hi = CH[b % 4]
    for nm in ch: addn(pad, padnote(NOTE(nm), 4 * beat), t0)
    for q in range(8): addn(bas, bassnote(NOTE(rootn) * (2 if q in (3, 7) else 1), e8 * 0.85), t0 + q * e8)
    for q in range(8): addn(arp, pluck(NOTE(hi[ARP[q]]), 0.35), t0 + q * e8)
    for q in range(4): addn(kck, KICK, t0 + q * beat)
    for q in (1, 3): addn(clp, clap(), t0 + q * beat)
    for q in range(8): addn(hts, hat(q % 2 == 1) * (1 if q % 2 else 0.4), t0 + q * e8)
tl = np.arange(L) / SR; pump = 1 - 0.55 * np.exp(-((tl % beat)) / 0.11)         # «sidechain» del pad con el bombo
nr = lambda x: x / (np.abs(x).max() + 1e-12)
loopm = 0.30 * nr(pad) * pump + 0.42 * nr(bas) * pump + 0.16 * nr(arp) + 0.52 * nr(kck) + 0.24 * nr(clp) + 0.08 * nr(hts)
loopm = np.tanh(1.1 * loopm) / np.tanh(1.1)
spread = lp(nr(arp), 6000) * 0.08
loopS = np.stack([loopm + spread, loopm - spread], 1)
def section(t_in, t_out, end='cut', fade_in=0.01):
    d = t_out - t_in; reps = int(np.ceil(d * SR / L)) + 1; y = np.concatenate([loopS] * reps)[:n_(d)].copy()
    k = n_(0.35 if end == 'fade' else 0.02); y[-k:] *= np.linspace(1, 0, k)[:, None]
    k = n_(fade_in); y[:k] *= np.linspace(0, 1, k)[:, None]
    return y
mus = np.zeros((N, 2))
# intro: sólo el colchón, filtrado, y entra todo con el sello
ti = vw(5); intro = np.zeros(n_(ti + 0.1))
for k, (ch, rootn, hi) in enumerate(CH[:2]):
    for nm in ch: addn(intro, padnote(NOTE(nm), ti / 2 + 0.2, 700), k * ti / 2)
intro = nr(intro) * np.linspace(0.25, 1, len(intro)) ** 1.5
put(np.stack([intro, intro], 1) * 0.5, 0.0, 0, name='música: colchón de la intro', buf=mus)
SECS = [(ti, X['drum'][0] - 0.02, 'cut', 'música: entra el ritmo con el sello (se corta para el redoble)'),
        (T['e'] + 0.02, TE['t0'] + 0.2, 'cut', 'música vuelve con la tarjeta E, hasta el logo')]
for a, b, e, nm in SECS: put(section(a, b, e), a, 0, name=nm, buf=mus)
fin = np.zeros(n_(3.4)); ft = tt(3.4)                    # acorde final cuando se asienta el logo (Cmaj9)
for nm in ['C3', 'G3', 'B3', 'D4', 'E4']: fin += 0.6 * fade(lp(sum(saw(2 * np.pi * NOTE(nm) * (1 + d) * ft) for d in (-0.005, 0.005)), 1800), 0.005, 0.4) * np.exp(-ft / 1.4)
for k, nm in enumerate(['C5', 'E5', 'G5', 'B5', 'D6']): p = pluck(NOTE(nm), 1.2); i = n_(k * 0.06); fin[i:i + len(p)] += 0.5 * p[:len(fin) - i]
fin += 1.0 * thud(3.4, 140, 45, 0.3, 0.3)
put(nr(fade(fin, 0.002, 0.5)), TE['t0'] + 0.2, -6, 0, 'acorde final', buf=mus)

# ══ MEZCLA ═════════════════════════════════════════════════════════════════════════════
def write(path, y): subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f64le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'pcm_s16le', str(path)], input=np.ascontiguousarray(y).tobytes(), check=True)
def softclip(y, lim): return np.where(np.abs(y) > lim * 0.75, np.sign(y) * (lim * 0.75 + lim * 0.25 * np.tanh((np.abs(y) - lim * 0.75) / (lim * 0.25))), y)
hop = 480
def smooth_gain(target_db, att=0.03, rel=0.2):           # curva de ganancia suavizada (bloques de 10 ms)
    g = np.empty(len(target_db)); e = target_db[0]
    for i, v in enumerate(target_db): k = np.exp(-hop / SR / (att if v < e else rel)); e = v + (e - v) * k; g[i] = e
    return np.repeat(10 ** (g / 20), hop)[:N]
nb = int(np.ceil(N / hop)); tb = np.arange(nb) * hop / SR
talk = np.zeros(nb, bool)
for a, b in X['voice']: talk |= (tb >= a - 0.06) & (tb <= b + 0.12)
VOICE_DUCK = -11.0                                       # la música baja 11 dB mientras habla el locutor
env = np.abs(fx).max(axis=1); blk = np.array([env[i:i + hop].max() for i in range(0, N, hop)]); e = 0.0; ed = np.empty(len(blk))
for i, b in enumerate(blk): e = b + (e - b) * (0.5 if b > e else 0.93); ed[i] = e
duck = smooth_gain(np.where(talk, VOICE_DUCK, 0.0) - 4 * np.clip(ed / 0.25, 0, 1), 0.04, 0.25)
# Niveles fijos, pensados para la voz de ElevenLabs al 100 % (~ -16 LUFS): la música sin bajar queda en -22 dBFS RMS
# y el golpe más fuerte de los efectos en -6 dBFS de pico. Así voz + pista suman ≈ -15 LUFS.
MUS = 10 ** (-22 / 20) / np.sqrt((loopS ** 2).mean()); FXG = 10 ** (-6 / 20) / np.abs(fx).max()
fx *= FXG
out = fx + MUS * mus * duck[:, None]
out[:n_(0.02)] *= np.linspace(0, 1, n_(0.02))[:, None]; out[-n_(0.5):] *= np.linspace(1, 0, n_(0.5))[:, None]
write(vo / 'sfx.wav', softclip(fx, 10 ** (-1 / 20))); write(vo / 'musica.wav', softclip(MUS * mus * duck[:, None], 10 ** (-1 / 20)))
crudo = vo / 'mezcla_cruda.wav'; write(crudo, softclip(out, 10 ** (-0.5 / 20)))
lufs = lambda f: float([l for l in subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', str(f), '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr.splitlines() if l.strip().startswith('I:')][-1].split()[1])
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(crudo), '-af', 'alimiter=limit=0.891:attack=3:release=60:level=false', '-c:a', 'pcm_s16le', str(vo / 'mezcla.wav')], check=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(vo / 'mezcla.wav'), '-c:a', 'libmp3lame', '-b:a', '160k', str(vo / 'mezcla.mp3')], check=True)
CUES.sort()
mmss = lambda t: '%d:%05.2f' % (int(t // 60), t % 60)
(root / 'out' / 'gridd-tu-2026-efectos-tiempos.txt').write_text('GRIDD · «TU 2026 DE CAR SPOTTER» · dónde va cada efecto (min:seg desde el inicio del video)\n' + '─' * 96 + '\n' + '\n'.join('%s   %s' % (mmss(t), n) for t, n in CUES) + '\n', encoding='utf-8')
print('eventos: %d · pista sin voz: %.1f LUFS · pico efectos %.1f dBFS' % (len(CUES), lufs(vo / 'mezcla.wav'), 20 * np.log10(np.abs(fx).max() + 1e-12)))
