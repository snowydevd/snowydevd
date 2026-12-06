#!/usr/bin/env python3
"""Pista de audio de «QUERIDO PAPÁ NOEL, SOY TALLE…»: efectos + Jingle Bells en versión chiptune con cascabeles.
   python3 sfx_talle.py [vo_talle | vo_talle_voces] → <carpeta>/sfx.wav · musica.wav · mezcla.wav/.mp3 · out/…-efectos-tiempos.txt
   Con voces (X.VOICE no vacío): la música baja 11 dB mientras hablan y la pista queda a niveles pensados para ir
   DEBAJO de las voces de ElevenLabs al 100 % (no se normaliza a -14 LUFS).
   Todo sintetizado (osciladores y ruido filtrado). La melodía de Jingle Bells (J. L. Pierpont, 1857) es de dominio público;
   el arreglo y la interpretación son originales."""
import json, pathlib, subprocess, sys
import numpy as np
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from synth import *

root = pathlib.Path(__file__).resolve().parent.parent
vo = root / (sys.argv[1] if len(sys.argv) > 1 else 'vo_talle'); vo.mkdir(exist_ok=True); (root / 'out').mkdir(exist_ok=True)
ev = json.loads((vo / 'eventos.json').read_text())
T, X, DUR = ev['T'], ev['X'], ev['DUR']
K, TE = X['K_'], X['TE']
VOICE = X.get('VOICE', []); VOZ = len(VOICE) > 0
NAME = 'gridd-papa-noel-voces' if VOZ else 'gridd-papa-noel'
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

# ── sonidos nuevos ──
def jingle(seed=0):                                       # una sacudida de cascabeles
    r = np.random.default_rng(seed); y = np.zeros(n_(0.22))
    for _ in range(7):
        d = 0.12; t = tt(d); f = r.uniform(3200, 7200)
        h = sum(a * np.sin(2 * np.pi * f * m * t + r.uniform(0, 6.3)) for m, a in ((1, 1), (1.47, 0.6), (2.09, 0.4), (2.56, 0.25)))
        h = h * np.exp(-t / r.uniform(0.02, 0.05)) + 0.3 * hp(noise(d), 6000) * np.exp(-t / 0.01)
        i = n_(r.uniform(0, 0.05)); y[i:i + len(h)] += r.uniform(0.5, 1) * h[:len(y) - i]
    return norm(fade(y, 0.0005, 0.03))
def hanger(d=0.5):                                        # percha que se desliza por el caño
    t = tt(d); env = np.sin(np.pi * np.clip(t / d, 0, 1)) ** 1.5
    y = bp(noise(d), 2200, 7000) * env * (0.6 + 0.4 * np.sin(2 * np.pi * 31 * t)) + 0.25 * metal(d, 1850, tau=0.08, strike=0.0) * env
    return norm(fade(y, 0.01, 0.05))
def clink(): return norm(metal(0.25, 2350, tau=0.06, strike=0.4))
def turbo():                                              # el turbo carga (silbido que sube) y sopla (pssh)
    d1 = 0.55; t = tt(d1); f = 700 * (5.2 ** (t / d1)); s = np.sin(ph(f)) * (t / d1) ** 1.4 * 0.6 + 0.15 * bp(noise(d1), 2000, 6000) * (t / d1)
    d2 = 0.32; t2 = tt(d2); b = bp(noise(d2), 1400, 7000) * np.exp(-t2 / 0.08) * (1 - np.exp(-t2 / 0.004))
    return norm(fade(np.concatenate([s, b * 1.2]), 0.01, 0.04))
def air_down(d=0.55):                                     # suspensión neumática: «psssht» que baja
    x = noise(d); n = len(x); out = np.zeros(n); seg = 12
    for k in range(seg):
        a, b = k * n // seg, (k + 1) * n // seg; fc = 3800 * (0.12 ** (k / seg)); out[a:b] = lp(x, fc)[a:b]
    t = tt(d); return norm(fade(out * np.exp(-t / 0.22) * (1 - np.exp(-t / 0.005)), 0.002, 0.04))
def bar_clank(): y = 0.7 * metal(0.6, 640, tau=0.18, strike=0.6) + boom808(0.6, 95, 42); return norm(y)
def paper_roll(d=1.0):                                    # la carta se desenrolla y rueda
    t = tt(d); y = bp(noise(d), 900, 6000) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 9 * t))) * np.exp(-t / 0.55)
    return norm(fade(y, 0.01, 0.1))
def toy_horn():                                           # bocinita de juguete: «mip mip»
    a = blip(1180, 1320, 0.09, duty=0.5); g = np.zeros(n_(0.06)); return norm(np.concatenate([a, g, blip(1180, 1320, 0.11, duty=0.5)]))
def choir(d=1.1):                                         # «aaah» mágico (acorde con formantes)
    t = tt(d); y = np.zeros(len(t))
    for nm in ('C5', 'E5', 'G5', 'C6'):
        f = NOTE(nm) * (1 + 0.006 * np.sin(2 * np.pi * 5.2 * t)); y += saw(ph(f))
    y = bp(y, 550, 900) + 0.6 * bp(y, 1050, 1400) + 0.25 * bp(y, 2400, 3000)
    return norm(fade(y, 0.25, 0.35))
def rip(d=0.3): t = tt(d); return norm(fade(bp(noise(d), 1500, 7000) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 37 * t))) * np.exp(-t / 0.12), 0.002, 0.03))

# ══ INTRO ══════════════════════════════════════════════════════════════════════════════
put(sweep(0.3, 2000, 6000) * 0.5, K['l1'] - 0.05, -22, 0, 'aire: «QUERIDO PAPÁ NOEL:»')
put(thud(0.28, 170, 60, 0.3), K['l2'], -12, 0, 'golpe: «SOY TALLE…»')
put(jingle(1), K['l2'] + 0.02, -16, 0.3)
put(paper_roll(1.1), K['scroll'], -15, 0.2, 'la carta se desenrolla hasta el piso y rueda')
for k in range(4): put(thud(0.08, 260, 160, 0.1, 0.02), K['scroll'] + 0.45 + k * 0.17, -24, 0.4 + 0.1 * k)

# ══ ETIQUETAS ══════════════════════════════════════════════════════════════════════════
for k, (a, b) in enumerate(X['TAGS']):
    put(hanger(0.5), a, -15, -0.5, 'percha que se desliza por el caño' if k == 0 else None)
    put(clink(), a + 0.5, -17, 0, 'clinc: frena la etiqueta' if k == 0 else None)
    put(hanger(0.42), b, -18, 0.5)
put(turbo(), K['tags'][0] + 0.55, -12, 0.1, 'TURBO: silbido del turbo + «pssh»')
put(sparkles(0.4, 7), K['tags'][0] + 0.6, -22, -0.2)
put(metal(0.5, 1568, tau=0.18, strike=0.5), K['tags'][1] + 0.55, -18, 0.2, 'LLANTAS 18: «tin» de llanta')
put(air_down(), K['low'], -11, 0, 'BAJADO: «psssht» de suspensión (se baja él)')
put(boing(0.4, 220, 520), T['t4'] - 0.22, -17, 0, 'vuelve a subir')
put(whistle_fall(0.34), K['auto'], -14, 0, 'cae la etiqueta pesada (silbido)')
put(bar_clank(), K['auto'] + 0.34, -6, 0, 'GOLPE: AUTO. (se comba el perchero)')
put(bwomp(0.34), K['noCar'] + (1.15 if VOZ else 0), -14, 0, '«bwomp»: (TODAVÍA NO TENGO)')
if not VOZ: put(crickets(1.2), K['noCar'] + 0.35, -24, 0.4, 'grillos')

# ══ 25 DE DICIEMBRE · EL REGALO ═════════════════════════════════════════════════════════
for k, w in enumerate(X['wipes']): put(sweep(0.4, 350, 5200, 2.2), w - 0.14, -17, 0, 'whoosh: banda amarilla' if k == 0 else None)
put(bell(2093, 1.0, 0.35, 0.4), T['xmas'] + 0.06, -14, 0, '«ding»: 25 DE DICIEMBRE')
for k in range(4): put(jingle(10 + k), T['xmas'] + 0.08 + k * 0.21, -14, -0.3 + 0.2 * k, 'cascabeles' if k == 0 else None)
put(whistle_fall(0.45), K['box'], -16, 0, 'cae el regalo')
put(plastic_thunk(), K['land'], -12, 0, 'el regalo cae en las manos')
put(blip(800, 1300, 0.08), K['land'] + 0.06, -20, 0.3)
put(rip(0.3), K['open'] - 0.05, -14, 0, 'rompe el papel')
put(boing(0.35, 300, 700), K['open'] + 0.05, -18, 0.3, 'salta la tapa')
put(choir(0.8 if VOZ else 1.1), K['open'] + 0.08, -15, 0, '«aaah» mágico (rayos de luz)')
put(sparkles(0.5, 9), K['lift'], -20, 0.3)
put(toy_horn(), K['tiny'] - (0.22 if VOZ else 0), -13, 0.35, '«mip mip»: es un autito talle 1:64')
if VOZ: put(bwomp(0.34), K['zoomOut'] - 0.48, -15, 0, '«bwomp» (después de «talle uno sesenta y cuatro»)')
else: put(sad_trombone(), K['tiny'] + 0.45, -16, 0, 'trombón triste')
put(bed(1.3, 300, 1300, depth=0.5, howl=0.3)[:, 0] * 0.5, K['tiny'] + 0.3, -26, 0, 'viento (silencio incómodo)')

# ══ ÚLTIMO PEDIDO ══════════════════════════════════════════════════════════════════════
put(thud(0.22, 170, 70, 0.2), K['last'] + 0.3, -15, 0, '«SOY TALLE…»')
put(hanger(0.5), K['tag5'], -15, -0.5, 'última etiqueta (amarilla)')
put(clink(), K['tag5'] + 0.5, -17, 0)
put(chip_seq([NOTE('G5'), NOTE('C6'), NOTE('E6'), NOTE('G6')], 0.06, 0.45, 0.25), K['tag5'] + 0.5, -14, 0, '«ta-da»: NO PERDERME NINGUNA JUNTADA')
put(sparkles(0.5, 8), K['tag5'] + 0.55, -20, 0)

# ══ CIERRE ═════════════════════════════════════════════════════════════════════════════
put(thud(0.3, 160, 55, 0.25), TE['a'], -13, 0, '«ESA ES FÁCIL:»')
put(thud(0.35, 140, 52, 0.25), TE['tB'], -12, 0, 'cae la barra del logo')
put(sweep(0.32, 500, 3600), TE['t0'] - 0.1, -16, 0, 'salen las letras GR|DD')
put(boom808(1.4, 110, 42), TE['t0'] + 0.2, -16 if VOZ else -10, 0, 'las letras se asientan')
put(stamp(), TE['tC'], -16 if VOZ else -12, 0, 'placa DESCARGÁ LA APP')
if TE.get('jo'): put(jingle(40), TE['jo'], -17, 0.3, 'cascabeles: ¡JO, JO, JO!')
put(ticks(9, 0.3, 3000), TE['tU'], -24, 0, 'tecleo: gridd.app')
for k in range(3): put(jingle(30 + k), TE['t0'] + 0.25 + k * 0.25, -18, -0.3 + 0.3 * k)

# ══ MÚSICA: Jingle Bells (dominio público) en chiptune, 150 BPM, Do mayor ═══════════════
BPM = 150; beat = 60 / BPM
A_ = [('E5', 1), ('E5', 1), ('E5', 2), ('E5', 1), ('E5', 1), ('E5', 2), ('E5', 1), ('G5', 1), ('C5', 1.5), ('D5', 0.5), ('E5', 4)]
B1 = [('F5', 1), ('F5', 1), ('F5', 1.5), ('F5', 0.5), ('F5', 1), ('E5', 1), ('E5', 1), ('E5', 0.5), ('E5', 0.5), ('E5', 1), ('D5', 1), ('D5', 1), ('E5', 1), ('D5', 2), ('G5', 2)]
B2 = [('F5', 1), ('F5', 1), ('F5', 1.5), ('F5', 0.5), ('F5', 1), ('E5', 1), ('E5', 1), ('E5', 0.5), ('E5', 0.5), ('G5', 1), ('G5', 1), ('F5', 1), ('D5', 1), ('C5', 4)]
MEL = A_ + B1 + A_ + B2
HAR = ['C', 'C', 'C', 'C', 'F', 'C', 'D', 'G', 'C', 'C', 'C', 'C', 'F', 'C', 'G', 'C']      # un acorde por compás
CHN = {'C': ('C3', 'G2'), 'F': ('F2', 'C3'), 'D': ('D3', 'A2'), 'G': ('G2', 'D3')}
CHORD = {'C': ['E4', 'G4', 'C5'], 'F': ['F4', 'A4', 'C5'], 'D': ['F#4', 'A4', 'D5'], 'G': ['D4', 'G4', 'B4']}
L = int(round(64 * beat * SR)); mel = np.zeros(L); bas = np.zeros(L); stb = np.zeros(L); kick = np.zeros(L); snr = np.zeros(L); bells = np.zeros(L)
def addn(buf, x, t): i = int(round(t * SR)); buf[i:i + len(x)] += x[:max(0, len(buf) - i)]
def tone(f, d, kind='pulse', duty=0.25, rel=0.03, sus=0.7):
    t = tt(d); p = 2 * np.pi * f * t; w = lp(square(p, duty), 5200) if kind == 'pulse' else tri(p)
    env = np.where(t < 0.01, t / 0.01, sus + (1 - sus) * np.exp(-(t - 0.01) / 0.05)); return fade(w * env, 0.002, rel)
tb = 0.0
for nm, b in MEL: addn(mel, tone(NOTE(nm), b * beat * 0.9, 'pulse', 0.25), tb * beat); tb += b
for bar, hc in enumerate(HAR):
    t0 = bar * 4 * beat; r1, r2 = CHN[hc]
    for q in range(4): addn(bas, tone(NOTE(r1 if q % 2 == 0 else r2), beat * 0.8, 'tri', rel=0.02, sus=0.85), t0 + q * beat)
    for q in (1, 3):
        for nm in CHORD[hc]: addn(stb, tone(NOTE(nm), 0.1, 'pulse', 0.5, rel=0.02, sus=0.4), t0 + q * beat)
    for q in (0, 2): addn(kick, thud(0.15, 150, 45, 0.15, 0.05), t0 + q * beat)
    for q in (1, 3): dd = 0.12; s = bp(noise(dd), 1200, 7000) * np.exp(-tt(dd) / 0.035) + 0.5 * np.sin(2 * np.pi * 190 * tt(dd)) * np.exp(-tt(dd) / 0.03); addn(snr, fade(s, 0.001, 0.02), t0 + q * beat)
    for q in range(8): addn(bells, jingle(bar * 8 + q) * (1 if q % 2 else 0.55), t0 + q * beat / 2)
nr = lambda x: x / (np.abs(x).max() + 1e-12)
loopm = 0.36 * nr(mel) + 0.38 * nr(bas) + 0.10 * nr(stb) + 0.42 * nr(kick) + 0.22 * nr(snr) + 0.20 * nr(bells)
loopm = np.tanh(1.15 * loopm) / np.tanh(1.15)
loopS = np.stack([loopm + 0.06 * nr(bells), loopm - 0.06 * nr(bells)], 1)
def section(t_in, t_out, start_beat=0.0, end='cut'):
    d = t_out - t_in; i0 = int(round(start_beat * beat * SR)); y = np.concatenate([loopS[i0:], loopS, loopS])[:n_(d)].copy()
    if end == 'tape':                                     # «tape stop»: la música se frena como un casete
        k = n_(0.4); seg = y[-k:]; u = np.linspace(0, 1, k); pos = np.cumsum(1 - u); pos = pos / pos[-1] * (k * 0.5)
        y[-k:] = np.stack([np.interp(pos, np.arange(k), seg[:, c]) for c in range(2)], 1) * (1 - u[:, None] ** 2)
    else: k = n_(0.015); y[-k:] *= np.linspace(1, 0, k)[:, None]
    y[:n_(0.01)] *= np.linspace(0, 1, n_(0.01))[:, None]; return y
mus = np.zeros((N, 2))
SECS = [(0.0, K['auto'] + 0.34, 0, 'tape', 'música: Jingle Bells chiptune (se frena de golpe con la etiqueta AUTO)'),
        (T['xmas'] + 0.05, K['tiny'], 0, 'cut', 'música vuelve con el 25 de diciembre (se corta con el autito)'),
        (T['ultimo'] + 0.05, TE['t0'] + 0.2, 32, 'cut', 'música vuelve: último pedido, hasta el logo')]
for a, b, sb, e, nm in SECS: put(section(a, b, sb, e), a, 0, name=nm, buf=mus)
fin = np.zeros(n_(3.2)); ft = tt(3.2)                    # acorde final cuando se asienta el logo
for nm in ['C4', 'E4', 'G4', 'C5', 'E5']: fin += lp(square(2 * np.pi * NOTE(nm) * ft, 0.5), 3000) * np.exp(-ft / 0.9)
fin += 1.2 * thud(3.2, 140, 45, 0.3, 0.3)
put(nr(fade(fin, 0.002, 0.4)), TE['t0'] + 0.2, -6, 0, 'acorde final', buf=mus)

# ══ MEZCLA ══════════════════════════════════════════════════════════════════════════════
def write(path, y): subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f64le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'pcm_s16le', str(path)], input=np.ascontiguousarray(y).tobytes(), check=True)
def softclip(y, lim): return np.where(np.abs(y) > lim * 0.75, np.sign(y) * (lim * 0.75 + lim * 0.25 * np.tanh((np.abs(y) - lim * 0.75) / (lim * 0.25))), y)
lufs = lambda f: float([l for l in subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', str(f), '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr.splitlines() if l.strip().startswith('I:')][-1].split()[1])
hop = 480; nb = int(np.ceil(N / hop)); tb = np.arange(nb) * hop / SR
env = np.abs(fx).max(axis=1); blk = np.array([env[i:i + hop].max() for i in range(0, N, hop)]); e = 0.0; ed = np.empty(len(blk))
for i, b in enumerate(blk): e = b + (e - b) * (0.5 if b > e else 0.93); ed[i] = e
def smooth_gain(target_db, att=0.04, rel=0.25):
    g = np.empty(len(target_db)); e = target_db[0]
    for i, v in enumerate(target_db): k = np.exp(-hop / SR / (att if v < e else rel)); e = v + (e - v) * k; g[i] = e
    return np.repeat(10 ** (g / 20), hop)[:N]
if VOZ:
    talk = np.zeros(nb, bool)
    for a, b in VOICE: talk |= (tb >= a - 0.06) & (tb <= b + 0.12)
    duck = smooth_gain(np.where(talk, -11.0, 0.0) - 4 * np.clip(ed / 0.25, 0, 1))
    fxd = smooth_gain(np.where(talk, -3.0, 0.0))
    MUS = 10 ** (-22 / 20) / np.sqrt((loopS ** 2).mean()); FXG = 10 ** (-6 / 20) / np.abs(fx).max()
    fx = fx * FXG * fxd[:, None]; mm = MUS * mus * duck[:, None]
    out = fx + mm
    out[:n_(0.02)] *= np.linspace(0, 1, n_(0.02))[:, None]; out[-n_(0.4):] *= np.linspace(1, 0, n_(0.4))[:, None]
    crudo = vo / 'mezcla_cruda.wav'; write(crudo, softclip(out, 10 ** (-0.5 / 20)))
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(crudo), '-af', 'alimiter=limit=0.891:attack=3:release=60:level=false', '-c:a', 'pcm_s16le', str(vo / 'mezcla.wav')], check=True)
    write(vo / 'sfx.wav', softclip(fx, 10 ** (-1 / 20))); write(vo / 'musica.wav', softclip(mm, 10 ** (-1 / 20)))
else:
    duck = np.repeat(10 ** (-7 * np.clip(ed / 0.25, 0, 1) / 20), hop)[:N]          # la música baja bajo los golpes
    MUS = 10 ** (-17 / 20)
    out = fx + MUS * mus * duck[:, None]
    out[:n_(0.02)] *= np.linspace(0, 1, n_(0.02))[:, None]; out[-n_(0.4):] *= np.linspace(1, 0, n_(0.4))[:, None]
    crudo = vo / 'mezcla_cruda.wav'; write(crudo, softclip(out, 10 ** (-0.5 / 20)))
    l0 = lufs(crudo); g_db = max(-12.0, min(12.0, -14.0 - l0))
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(crudo), '-af', f'volume={g_db:.2f}dB,alimiter=limit=0.891:attack=3:release=60:level=false', '-c:a', 'pcm_s16le', str(vo / 'mezcla.wav')], check=True)
    g = 10 ** (g_db / 20)                                # la pista «solo efectos» con la misma ganancia (para sumarle un audio de Instagram)
    write(vo / 'sfx.wav', softclip(fx * g, 10 ** (-1 / 20))); write(vo / 'musica.wav', softclip(MUS * mus * duck[:, None] * g, 10 ** (-1 / 20)))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(vo / 'mezcla.wav'), '-c:a', 'libmp3lame', '-b:a', '160k', str(vo / 'mezcla.mp3')], check=True)
CUES.sort()
mmss = lambda t: '%d:%05.2f' % (int(t // 60), t % 60)
(root / 'out' / (NAME + '-efectos-tiempos.txt')).write_text('GRIDD · «QUERIDO PAPÁ NOEL, SOY TALLE…»' + (' (con voces)' if VOZ else '') + ' · dónde va cada efecto (min:seg desde el inicio del video)\n' + '─' * 96 + '\n' + '\n'.join('%s   %s' % (mmss(t), n) for t, n in CUES) + '\n', encoding='utf-8')
print('eventos: %d · pista: %.1f LUFS%s' % (len(CUES), lufs(vo / 'mezcla.wav'), ' (sin voces; va debajo de ellas)' if VOZ else ''))
