#!/usr/bin/env python3
"""Mezcla final con voces: pista de efectos y música (ya pensada para ir debajo de las voces) + una o más voces
   en sus segundos exactos, y la pega al video sin recomprimir la imagen.
   python3 mezcla_voces.py --pista vo_x/mezcla.wav --voz voz1.mp3@0 [--voz voz2.mp3@23.85] --video in.mp4 --salida out.mp4 [--mp3 vo_x/final.mp3]
   · Cada voz se nivela (las frases dichas en voz baja no quedan tapadas) y se lleva a -16 LUFS.
   · El total se lleva a -14 LUFS con limitador a -1 dBFS."""
import argparse, pathlib, subprocess, tempfile
import numpy as np
SR = 48000
ap = argparse.ArgumentParser()
ap.add_argument('--pista', required=True); ap.add_argument('--voz', action='append', required=True)
ap.add_argument('--video', required=True); ap.add_argument('--salida', required=True); ap.add_argument('--mp3')
a = ap.parse_args()
tmp = pathlib.Path(tempfile.mkdtemp())
def dec(path, filt=None):
    cmd = ['ffmpeg', '-v', 'error', '-i', str(path)] + (['-af', filt] if filt else []) + ['-f', 'f32le', '-ac', '2', '-ar', str(SR), '-']
    return np.frombuffer(subprocess.run(cmd, capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).astype(np.float64)
def write(path, y): subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f64le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'pcm_s16le', str(path)], input=np.ascontiguousarray(y).tobytes(), check=True)
def lufs(y):
    p = tmp / 'm.wav'; write(p, y)
    out = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', str(p), '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return float([l for l in out.splitlines() if l.strip().startswith('I:')][-1].split()[1])
bed = dec(a.pista); out = bed.copy(); info = []
for spec in a.voz:
    path, off = spec.rsplit('@', 1); off = float(off)
    v = dec(path, 'dynaudnorm=f=200:g=11:p=0.9:m=8:s=12')            # nivelador: sube las frases bajas sin bombear
    l0 = lufs(v); v *= 10 ** ((-16 - l0) / 20)
    i = int(round(off * SR)); n = min(len(v), len(out) - i)
    if n < len(v): out = np.vstack([out, np.zeros((len(v) - n, 2))])
    out[i:i + len(v)] += v; info.append('%s @ %.2f s (%.1f → -16 LUFS)' % (pathlib.Path(path).parent.name + '/' + pathlib.Path(path).name, off, l0))
g = -14 - lufs(out); out *= 10 ** (g / 20)
crudo = tmp / 'crudo.wav'; write(crudo, np.clip(out, -1, 1)); final = tmp / 'final.wav'
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(crudo), '-af', 'alimiter=limit=0.891:attack=3:release=60:level=false', '-c:a', 'pcm_s16le', str(final)], check=True)
if a.mp3: subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(final), '-c:a', 'libmp3lame', '-b:a', '160k', a.mp3], check=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', a.video, '-i', str(final), '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-movflags', '+faststart', '-shortest', a.salida], check=True)
res = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', a.salida, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
I = [l for l in res.splitlines() if l.strip().startswith('I:')][-1].split()[1]; P = [l for l in res.splitlines() if l.strip().startswith('Peak:')][-1].split()[1]
print('\n'.join(info)); print('%s · %s LUFS · pico %s dBFS' % (a.salida, I, P))
