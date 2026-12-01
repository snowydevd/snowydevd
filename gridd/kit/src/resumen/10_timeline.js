/* ══════════════════════════════════════════════════════════════════════════════════════
   2 · GUION Y LÍNEA DE TIEMPO
   ─────────────────────────────────────────────────────────────────────────────────────
   Formato: «resumen del año» (temporada de recaps de diciembre) en versión honesta.
   Todo está atado a la toma A del locutor: VOZW tiene cada palabra con el segundo exacto en que se dice
   (alineación de ElevenLabs Scribe sobre esa toma). Si se graba otra toma, se cambian estos números.
   SEGS = tarjetas en orden: [nombre, duración]. T.nombre = cuándo empieza · D.nombre = cuánto dura.
   ══════════════════════════════════════════════════════════════════════════════════════ */
const VOZW = [   // [palabra, inicio, fin] en segundos
  ['Tu', 0.137, 0.16], ['2026', 0.28, 0.56], ['de', 0.64, 1.6], ['car', 1.68, 1.84], ['spotter.', 1.92, 2.76], ['Versión', 3.12, 3.44], ['honesta.', 3.52, 4.32],
  ['Juntadas', 4.72, 5.12], ['a', 5.2, 5.24], ['las', 5.28, 5.36], ['que', 5.44, 5.52], ['fuiste:', 5.56, 6.12], ['37.', 6.32, 7.36],
  ['Juntadas', 7.68, 8.16], ['a', 8.24, 8.28], ['las', 8.32, 8.4], ['que', 8.44, 8.48], ['llegaste', 8.56, 8.8], ['a', 8.88, 8.96], ['tiempo:', 9.0, 9.64], ['2.', 9.92, 10.56],
  ['Fotos', 10.944, 11.12], ['que', 11.2, 11.28], ['sacaste:', 11.32, 12.04], ['4.812.', 12.24, 14.04],
  ['Fotos', 14.4, 14.72], ['que', 14.8, 14.88], ['no', 14.96, 15.04], ['salieron', 15.12, 15.52], ['movidas:', 15.6, 16.44], ['3.', 16.48, 17.04],
  ['Horas', 17.36, 17.6], ['esperando', 17.68, 18.08], ['a', 18.12, 18.16], ['que', 18.2, 18.24], ['arranque', 18.32, 18.56], ['la', 18.64, 18.72], ['juntada:', 18.76, 19.56], ['61.', 19.6, 20.72],
  ['El', 21.04, 21.12], ['auto', 21.24, 21.36], ['que', 21.44, 21.6], ['más', 21.68, 21.76], ['fotografiaste…', 21.84, 23.08], ['el', 23.187, 23.2], ['de', 23.28, 23.36], ['tu', 23.4, 23.44], ['vecino.', 23.52, 24.413],
  ['Tu', 24.48, 24.56], ['personalidad', 24.64, 25.2], ['del', 25.28, 25.36], ['año:', 25.44, 26.091], ['el', 26.16, 26.24], ['que', 26.32, 26.4], ['se', 26.48, 26.64], ['tira', 26.72, 26.88], ['al', 27.0, 27.12], ['piso', 27.16, 27.44], ['por', 27.52, 27.6], ['el', 27.64, 27.68], ['ángulo.', 27.76, 28.647],
  ['En', 28.72, 28.8], ['2027,', 28.84, 29.973], ['que', 30.027, 30.08], ['no', 30.16, 30.24], ['se', 30.32, 30.4], ['te', 30.48, 30.56], ['pase', 30.6, 30.8], ['ninguna:', 30.88, 31.653],
  ['todas', 31.707, 31.84], ['las', 31.92, 32.0], ['juntadas', 32.04, 32.64], ['están', 32.72, 32.96], ['en', 33.0, 33.04], ['Grid.', 33.12, 33.653], ['Descargá', 33.707, 34.0], ['la', 34.04, 34.08], ['app.', 34.2, 34.56],
];
const vw = i => VOZW[i][1];                           // cuándo se dice la palabra i
const VO = {                                         // las frases (para la tecla B y por si se regraba)
  t1:  { t: 0.137,  d: 2.62, say: 'Tu 2026 de car spotter.', pages: [] },
  t2:  { t: 3.12,   d: 1.20, say: 'Versión honesta.', pages: [] },
  a1:  { t: 4.72,   d: 2.64, say: 'Juntadas a las que fuiste: 37.', pages: [] },
  a2:  { t: 7.68,   d: 2.88, say: 'Juntadas a las que llegaste a tiempo: 2.', pages: [] },
  b1:  { t: 10.944, d: 3.10, say: 'Fotos que sacaste: 4.812.', pages: [] },
  b2:  { t: 14.40,  d: 2.64, say: 'Fotos que no salieron movidas: 3.', pages: [] },
  c1:  { t: 17.36,  d: 3.36, say: 'Horas esperando a que arranque la juntada: 61.', pages: [] },
  d1:  { t: 21.04,  d: 2.04, say: 'El auto que más fotografiaste…', pages: [] },
  d2:  { t: 23.187, d: 1.23, say: 'el de tu vecino.', pages: [] },
  e1:  { t: 24.48,  d: 1.61, say: 'Tu personalidad del año:', pages: [] },
  e2:  { t: 26.16,  d: 2.49, say: 'el que se tira al piso por el ángulo.', pages: [] },
  cta: { t: 28.72,  d: 5.84, say: 'En 2027, que no se te pase ninguna: todas las juntadas están en Gridd. Descargá la app.', pages: [] },
};
const SEGS = [
  ['intro', 4.64],                                   // «Tu 2026 de car spotter» · «versión honesta»
  ['a',     6.24],                                   // juntadas: 37 · a tiempo: 2
  ['b',     6.40],                                   // fotos: 4.812 · no movidas: 3
  ['c',     3.68],                                   // horas esperando: 61
  ['d',     3.47],                                   // el auto que más fotografiaste… el de tu vecino
  ['e',     4.25],                                   // personalidad del año: el que se tira al piso
  ['fin',   7.92],                                   // en 2027… GR|DD · DESCARGÁ LA APP
];
const T = {}, D = {};
let DUR = 0;
for (const [name, d] of SEGS) { T[name] = DUR; D[name] = d; DUR += d; }
for (const k in VO) VO[k].cut = Infinity;
T.end = DUR;
const seg = (t, name) => (t - T[name]) / D[name];                        // avance 0→1 dentro de un tramo
const inSeg = (t, a, b = a) => t >= T[a] && t < T[b] + D[b];              // ¿estamos entre el tramo a y el b?

/* ── subtítulos (sólo los remates): palabra por palabra, centrados en la franja de abajo ── */
function parsePages(cue) {
  const words = []; let total = 0;
  cue.pages.forEach((pg, pi) => {
    let hl = false, line = 0, cur = '', curHl = false;
    const push = () => { if (!cur) return; const end = cur[cur.length - 1];
      const pause = end === '…' ? 5 : '.?!:'.includes(end) ? 4 : end === ',' ? 2.5 : 0;
      const w = { s: cur, hl: curHl, page: pi, line, w0: total, wt: cur.replace(/[^\p{L}\p{N}]/gu, '').length + 1.5 }; total += w.wt + pause; words.push(w); cur = ''; };
    for (const ch of pg) {
      if (ch === '*') { hl = !hl; continue; }
      if (ch === ' ') { push(); continue; }
      if (ch === '|') { push(); line++; continue; }
      if (!cur) curHl = hl; cur += ch;
    }
    push();
  });
  if (cue.ph) {                                       // frases medidas en el audio: las palabras se reparten dentro de cada frase
    let i = 0;
    for (const [a, b, n] of cue.ph) { const ws = words.slice(i, i + n), tot = ws.reduce((s, w) => s + w.wt, 0); let acc = 0; for (const w of ws) { w.t = cue.t + a + (b - a) * (acc / tot); acc += w.wt; } i += n; }
    for (; i < words.length; i++) words[i].t = cue.t + cue.d;
  } else for (const w of words) { w.t = cue.t + cue.d * (w.w0 / Math.max(1, total)); }
  cue.words = words; cue.npages = cue.pages.length;
}
for (const k in VO) parsePages(VO[k]);
const SUBS = { on: qs.get('subs') !== '0', top: 1352, max: 118 };
function layCaption(text, max = SUBS.max) {          // tamaño que entra en 944 px y posición de cada palabra (centrado)
  let fs = max; while (Math.max(...text.map(s => tw(s, FD(fs)))) > 944) fs -= 2;
  return { fs, x0: text.map(s => 540 - tw(s, FD(fs)) / 2) };
}
function buildSubs() {
  for (const k in VO) {
    const cue = VO[k]; cue.lay = [];
    for (let p = 0; p < cue.npages; p++) {
      const ws = cue.words.filter(w => w.page === p), lines = [];
      for (const w of ws) (lines[w.line] = lines[w.line] || []).push(w);
      const text = lines.map(l => l.map(w => w.s).join(' ')), L0 = layCaption(text);
      lines.forEach((l, li) => { const L = lay(text[li], FD(L0.fs)); let ci = 0; for (const w of l) { w.x = L0.x0[li] + L.g[ci].x; ci += w.s.length + 1; } });
      const next = cue.words.find(w => w.page === p + 1);
      cue.lay.push({ fs: L0.fs, lines, text, t0: ws[0].t, t1: next ? next.t - 0.07 : cue.t + cue.d + 0.45 });
    }
  }
  const cues = Object.values(VO).filter(q => q.lay && q.lay.length).sort((a, b) => a.t - b.t);
  cues.forEach((q, i) => { const last = q.lay[q.lay.length - 1]; if (cues[i + 1]) last.t1 = Math.min(last.t1, cues[i + 1].t - 0.16); last.t1 = Math.min(last.t1, q.cut - 0.13); });
}
function drawWordsLine(c, l, base, S, t, out) {
  c.font = FD(S); c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round';
  for (const w of l) {
    const p = prog(t, w.t - 0.09, w.t + 0.17); if (p <= 0) continue;
    const dy = (1 - E.outBack(p, 1.6)) * S * 1.08 + out * S * 1.25;
    c.lineWidth = S * 0.16; c.strokeStyle = BG; c.strokeText(w.s, w.x, base + dy);                // contorno negro: se lee sobre cualquier fondo
    c.fillStyle = w.hl ? YEL : K.k9;
    if (p < 0.5) { c.globalAlpha = 0.3; c.fillText(w.s, w.x, base + dy + (1 - p) * S * 0.3); c.globalAlpha = 1; }   // smear
    c.fillText(w.s, w.x, base + dy);
  }
}
function drawSubs(c, t) {                             // [VO] una página a la vez, palabra por palabra, al ritmo de la voz
  if (!SUBS.on) return;
  for (const k in VO) {
    const cue = VO[k]; if (!cue.lay || t < cue.t - 0.2 || t > cue.t + cue.d + 0.7) continue;
    for (const pg of cue.lay) {
      if (t < pg.t0 - 0.12 || t > pg.t1 + 0.12) continue;
      const S = pg.fs, cap = S * CAP, out = E.inCubic(prog(t, pg.t1, pg.t1 + 0.1));
      pg.lines.forEach((l, li) => {
        const base = SUBS.top + cap + li * (cap + 26);
        c.save(); c.beginPath(); c.rect(0, base - S * 1.4, W, S * 1.4 + S * 0.22); c.clip();
        drawWordsLine(c, l, base, S, t, out); c.restore();
      });
    }
  }
}
/* Cartel sin voz (mismo estilo que los subtítulos): str con «|» y *amarillo*, palabras repartidas en dur segundos */
const _capt = new Map();
function caption(c, t, t0, t1, str, o = {}) {
  if (t < t0 - 0.12 || t > t1 + 0.12) return;
  let C = _capt.get(str + '|' + t0);
  if (!C) {
    const cue = { pages: [str], t: t0, d: o.dur ?? 0.5 }; parsePages(cue);
    const lines = []; for (const w of cue.words) (lines[w.line] = lines[w.line] || []).push(w);
    const text = lines.map(l => l.map(w => w.s).join(' ')), L0 = layCaption(text, o.max || SUBS.max);
    lines.forEach((l, li) => { const L = lay(text[li], FD(L0.fs)); let ci = 0; for (const w of l) { w.x = L0.x0[li] + L.g[ci].x; ci += w.s.length + 1; } });
    C = { lines, fs: L0.fs }; _capt.set(str + '|' + t0, C);
  }
  const S = C.fs, cap = S * CAP, out = E.inCubic(prog(t, t1, t1 + 0.1)), top = o.top ?? SUBS.top;
  C.lines.forEach((l, li) => {
    const base = top + cap + li * (cap + 26);
    c.save(); c.beginPath(); c.rect(0, base - S * 1.4, W, S * 1.4 + S * 0.22); c.clip(); drawWordsLine(c, l, base, S, t, out); c.restore();
  });
}

/* ══════════════════════════════════════════════════════════════════════════════════════
   3 · CÁMARA, VISTA Y MUNDO
   La cámara mira un punto del mundo (x, y) con un zoom z (claves con easing + sacudidas aparte).
   VIEW agrega una transformación de pantalla: sirve para meter la escena entera en un casillero
   de la grilla (zoom de entrada y de salida) sin que cada escena tenga que saberlo.
   ══════════════════════════════════════════════════════════════════════════════════════ */
const CAMK = [], SHAKES = [], FLASHES = [], IMPACTS = [];
const camKey = (t, x, y, z, e = E.inOutCubic) => CAMK.push({ t, x, y, z, e });
const shake = (t, amp, k = 16) => SHAKES.push({ t, amp, k });
const flash = (t, k = 30, a = 1) => FLASHES.push({ t, k, a });
const impact = (t, dur = 0.05) => IMPACTS.push({ t, dur });                // «impact frame»: el cuadro se invierte en amarillo y negro
const CUT = x => 0;                                  // easing «corte»: se queda quieta hasta la clave y salta
function camera(t) {
  let i = 0; while (i < CAMK.length - 2 && t >= CAMK[i + 1].t) i++;
  const a = CAMK[i], b = CAMK[i + 1], u = b.e(prog(t, a.t, b.t));
  const cam = { x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u), z: Math.exp(lerp(Math.log(a.z), Math.log(b.z), u)), sx: 0, sy: 0 };
  for (const s of SHAKES) if (t >= s.t) { const d = t - s.t, e = s.amp * Math.exp(-d * s.k), f = Math.floor(d * FPS + 0.001); cam.sx += e * (hash(f * 3.1 + s.t) * 2 - 1); cam.sy += e * (hash(f * 5.7 + s.t + 9) * 2 - 1); }
  return cam;
}
const CAM0 = { x: 540, y: 960, z: 1, sx: 0, sy: 0 };
const flashAt = t => { let a = 0; for (const f of FLASHES) if (t >= f.t) a = Math.max(a, f.a * Math.exp(-(t - f.t) * f.k)); return a; };
const impactAt = t => IMPACTS.some(f => t >= f.t && t < f.t + f.dur);
const VIEW = { s: 1, ox: 0, oy: 0 };
function useCam(c, cam, par = 1) {                    // par < 1 = capa lejana (parallax)
  const z = cam.z, tx = W / 2 - (540 + (cam.x - 540) * par) * z + cam.sx, ty = H / 2 - (960 + (cam.y - 960) * par) * z + cam.sy;
  c.setTransform(VIEW.s * z, 0, 0, VIEW.s * z, VIEW.ox + VIEW.s * tx, VIEW.oy + VIEW.s * ty);
}
function useScreen(c, cam) { const sx = cam ? cam.sx : 0, sy = cam ? cam.sy : 0; c.setTransform(VIEW.s, 0, 0, VIEW.s, VIEW.ox + VIEW.s * sx, VIEW.oy + VIEW.s * sy); }
/* congelado («freeze frame»): el tiempo de la escena se queda quieto entre a y b */
const freeze = (t, a, b) => t < a ? t : t < b ? a : t - (b - a);

/* La grilla del mundo: en coordenadas de mundo (acompaña zoom y paneos), dos capas con parallax. */
function worldGrid(c, cam, a) {
  if (a <= 0.004) return;
  const z = cam.z, lw = 2 / z, lm = 1.5 / z;
  c.fillStyle = YEL;
  for (const far of [true, false]) {
    const par = far ? 0.62 : 1; useCam(c, cam, par);
    const cx = 540 + (cam.x - 540) * par, cy = 960 + (cam.y - 960) * par;
    const x0 = cx - W / 2 / z - 60, x1 = cx + W / 2 / z + 60, y0 = cy - H / 2 / z - 60, y1 = cy + H / 2 / z + 60;
    if (far) {
      c.globalAlpha = a * 0.06;
      for (let x = Math.floor(x0 / GC) * GC; x <= x1; x += GC) c.fillRect(x - lm / 2, y0, lm, y1 - y0);
      for (let y = Math.floor(y0 / GC) * GC; y <= y1; y += GC) c.fillRect(x0, y - lm / 2, x1 - x0, lm);
    } else {
      const sx = Math.floor((x0 - GO) / GC) * GC + GO, sy = Math.floor((y0 - GO) / GC) * GC + GO, k = 8 / Math.sqrt(z);
      c.globalAlpha = a * 0.17;
      for (let x = sx; x <= x1; x += GC) c.fillRect(x - lw / 2, y0, lw, y1 - y0);
      for (let y = sy; y <= y1; y += GC) c.fillRect(x0, y - lw / 2, x1 - x0, lw);
      c.globalAlpha = a * 0.3;
      for (let x = sx; x <= x1; x += GC) for (let y = sy; y <= y1; y += GC) { c.fillRect(x - k, y - lw / 2, k * 2, lw); c.fillRect(x - lw / 2, y - k, lw, k * 2); }
    }
  }
  c.globalAlpha = 1;
}
/* Piso, charco de luz, onomatopeyas y líneas de impacto */
function ground(c, x0, x1, a = 1) { c.globalAlpha = a; c.fillStyle = K.k5; c.fillRect(x0, GYW, x1 - x0, 3); c.globalAlpha = 1; }
function spot(c, x, y, rx, a = 1) {
  c.save(); c.translate(x, y + 4); c.scale(1, 0.16);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, `rgba(132,132,142,${0.34 * a})`); g.addColorStop(1, 'rgba(132,132,142,0)');
  c.fillStyle = g; c.beginPath(); c.arc(0, 0, rx, 0, TAU); c.fill(); c.restore();
}
function boom(c, txt, x, y, t, t0, o = {}) {          // [SFX] la onomatopeya marca dónde va cada efecto
  const dur = o.dur || 0.7, p = prog(t, t0, t0 + dur); if (p <= 0 || p >= 1) return;
  const s = lerp(1.7, 1, E.outBack(prog(t, t0, t0 + 0.16), 2.4)), S = o.size || 110, a = 1 - E.inCubic(prog(t, t0 + dur - 0.14, t0 + dur));
  c.save(); c.translate(x + jit(77, t, o.jit ?? 3, 24), y + jit(78, t, o.jit ?? 3, 24) - p * (o.rise ?? 26)); c.rotate((o.rot ?? -8) * RAD); c.scale(s, s); c.globalAlpha *= a;
  c.font = FD(S); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round';
  c.lineWidth = S * 0.16; c.strokeStyle = BG; c.strokeText(txt, 0, 0); c.fillStyle = o.col || YEL; c.fillText(txt, 0, 0); c.restore();
}
function burst(c, x, y, t, t0, o = {}) {
  const p = prog(t, t0, t0 + (o.dur || 0.32)); if (p <= 0 || p >= 1) return;
  const n = o.n || 9, r0 = (o.r || 40) + E.outCubic(p) * (o.grow || 70), len = (o.len || 34) * (1 - p);
  c.save(); c.strokeStyle = o.col || YEL; c.lineWidth = o.w || 6; c.lineCap = 'round'; c.globalAlpha *= 1 - p * p;
  for (let i = 0; i < n; i++) { const a = (o.a0 ?? -Math.PI) + (o.arc ?? Math.PI) * (i / (n - 1)); c.beginPath(); c.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0); c.lineTo(x + Math.cos(a) * (r0 + len), y + Math.sin(a) * (r0 + len)); c.stroke(); }
  c.restore();
}
function puff(c, x, y, r, a) { if (a <= 0.004) return; c.globalAlpha = a; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.globalAlpha = 1; }
