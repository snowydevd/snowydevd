/* ══════════════════════════════════════════════════════════════════════════════════════
   5 · LAS TARJETAS DEL RESUMEN
   Arriba: barras de progreso tipo historias (una por tarjeta). Cada tarjeta: el dato (el número
   cuenta mientras el locutor lo dice), el remate honesto en una placa que entra de golpe, y abajo
   una viñeta con el car spotter de gorro amarillo. Todo en coordenadas de pantalla.
   ══════════════════════════════════════════════════════════════════════════════════════ */
CARDEF.mom = Object.assign({}, CARDEF.hatch, { body: '#ADADB6', rimc: null, dark: true });   // el auto del vecino
const SECTIONS = ['intro', 'a', 'b', 'c', 'd', 'e'];
const GND = 1488;                                     // piso de las viñetas
const fmtMiles = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');

/* ── barras de progreso y encabezado ── */
function progressBars(c, t) {
  const a = 1 - prog(t, T.fin - 0.05, T.fin + 0.15); if (a <= 0) return;
  const n = SECTIONS.length, gap = 12, x0 = 60, w = (960 - gap * (n - 1)) / n, y = 316;
  c.save(); c.globalAlpha = a * E.outCubic(prog(t, 0.05, 0.4));
  SECTIONS.forEach((s, i) => {
    const x = x0 + i * (w + gap), f = clamp((t - T[s]) / D[s]);
    rr(c, x, y, w, 8, 4); c.fillStyle = K.k4; c.fill();
    if (f > 0) { rr(c, x, y, Math.max(8, w * f), 8, 4); c.fillStyle = f >= 1 ? K.k8 : YEL; c.fill(); }
  });
  c.font = FU(26); c.fillStyle = K.k7; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; tracked(c, 'TU 2026  ·  VERSIÓN HONESTA', 60, 372, 3);
  wordmark(c, 1020 - A.wmMini.inkR, 376, A.wmMini, 1);
  c.restore();
}
/* ── texto sincronizado con la voz: cada palabra sube cuando el locutor la dice ── */
function sync(c, t, lines, x, y0, size, color, o = {}) {
  const font = FD(size), lh = o.lh ?? size * 0.95;
  c.font = font; c.textBaseline = 'alphabetic'; c.textAlign = 'left';
  lines.forEach((ln, li) => {
    let cx = o.center ? 540 - tw(ln.map(w => w[0]).join(' '), font) / 2 : x; const base = y0 + li * lh;
    for (const [s, t0, col] of ln) {
      const ww = tw(s + ' ', font), p = prog(t, t0 - 0.09, t0 + 0.17);
      if (p > 0) {
        const dy = (1 - E.outBack(p, 1.7)) * size * 0.9;
        c.save(); c.beginPath(); c.rect(cx - 12, base - size * 1.12, ww + 24, size * 1.36); c.clip(); c.fillStyle = col || color;
        if (p < 0.6) { const a0 = c.globalAlpha; c.globalAlpha = a0 * 0.3; c.fillText(s, cx, base + dy + (1 - p) * size * 0.25); c.globalAlpha = a0; }
        c.fillText(s, cx, base + dy); c.restore();
      }
      cx += ww;
    }
  });
}
const Wd = (i, s) => [s ?? VOZW[i][0].toUpperCase().replace(/[.,:…]$/, ''), vw(i)];   // palabra i de la voz, en mayúsculas
/* ── número que cuenta hasta su valor (alineado a la izquierda, así no baila) ── */
function counter(c, t, t0, t1, value, x, base, size, col, fmt = String) {
  if (t < t0 - 0.06) return;
  const k = E.outCubic(prog(t, t0, t1)), s = fmt(Math.round(value * k)), pop = t > t1 ? 1 + 0.14 * Math.exp(-(t - t1) * 9) * Math.cos((t - t1) * 24) : 1;
  c.save(); c.translate(x, base); c.scale(pop, pop); c.font = FD(size); c.fillStyle = col; c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  if (t < t1) { const a0 = c.globalAlpha; c.globalAlpha = a0 * 0.25; c.fillText(s, 0, -size * 0.06); c.globalAlpha = a0; }
  c.fillText(s, 0, 0); c.restore();
}
/* ── odómetro: cada dígito gira hasta el final (para «2026» y «2026 → 2027») ── */
function odometer(c, t, from, to, x, base, size, col, t0, dur, spins = 1, stg = 0.09) {
  const font = FD(size), cw = tw('0', font) * 1.02, cap = size * CAP;
  c.save(); c.font = font; c.fillStyle = col; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
  for (let i = 0; i < to.length; i++) {
    const a = +from[i], b = +to[i], turns = ((b - a + 10) % 10) + 10 * spins;
    const k = E.outCubic(prog(t, t0 + i * stg, t0 + i * stg + dur)), v = a + turns * k, d0 = Math.floor(v), fr = v - d0;
    const cx = x + cw * (i + 0.5);
    c.save(); c.beginPath(); c.rect(cx - cw / 2, base - cap - size * 0.12, cw, cap + size * 0.24); c.clip();
    c.fillText(String(((d0 % 10) + 10) % 10), cx, base - fr * cap * 1.25); if (fr > 0.001) c.fillText(String((((d0 + 1) % 10) + 10) % 10), cx, base + (1 - fr) * cap * 1.25);
    c.restore();
  }
  c.restore(); return cw * to.length;
}
/* ── placa del remate: aparece oscura con el texto y en la palabra clave se pone amarilla y entra el número ── */
function punchPlate(c, t, y, h, lines, tSlam, num, o = {}) {
  const tIn = o.tIn ?? lines[0][0][1], k = E.outBack(prog(t, tIn - 0.12, tIn + 0.16), 1.6); if (k <= 0.001) return;
  const on = t >= tSlam, sl = on ? E.outBack(prog(t, tSlam, tSlam + 0.16), 2.6) : 0;
  c.save(); c.translate(540, y + h / 2); c.rotate((o.rot ?? -2.5) * RAD); c.scale(k * (on ? 1 + 0.06 * (1 - sl) : 1), k);
  rr(c, -480, -h / 2, 960, h, 22); c.fillStyle = on ? YEL : K.k3; c.fill(); if (!on) { c.lineWidth = 4; c.strokeStyle = YEL; c.stroke(); }
  const draw = () => { sync(c, t, lines, -440, -h / 2 + (o.base ?? 84), o.size ?? 64, on ? BG : K.k9, { lh: o.lh });
    if (num !== undefined && on) { c.save(); c.translate(o.numX ?? 420, h / 2 - (o.numB ?? 22)); c.scale(sl, sl); c.font = FD(o.numSize ?? 180); c.fillStyle = BG; c.textAlign = 'right'; c.fillText(num, 0, 0); c.restore(); } };
  on ? ink(c, draw) : draw();
  c.restore();
}
/* ── cada tarjeta entra desde abajo con un barrido amarillo y se va hacia arriba ── */
const BAND = 380;
const bandY = (t, t0) => lerp(H + 40, -BAND - 40, E.inOutCubic(prog(t, t0 - 0.12, t0 + 0.26)));   // borde de arriba de la banda
function wipe(c, t, t0) {                              // barrido amarillo entre tarjetas  [SFX] whoosh
  const p = prog(t, t0 - 0.12, t0 + 0.26); if (p <= 0 || p >= 1) return;
  const y = bandY(t, t0), a0 = c.globalAlpha; c.fillStyle = YEL; c.fillRect(0, y, W, BAND);
  c.fillStyle = BG; c.globalAlpha = a0 * 0.18; for (let i = 0; i < 6; i++) c.fillRect(0, y + 40 + i * 58, W, 6); c.globalAlpha = a0;
}
/* Dibuja fn sólo entre las alturas top y bot de la pantalla. También recorta la «tinta» que se redibuja después del glow. */
function bandClip(c, top, bot, fn) {
  if (bot <= top) return;
  c.save(); const m = c.getTransform(); c.setTransform(1, 0, 0, 1, 0, 0); c.beginPath(); c.rect(0, top, W, bot - top); c.clip(); c.setTransform(m);
  const n0 = INK.length; fn();
  for (let i = n0; i < INK.length; i++) { const f = INK[i]; INK[i] = () => { c.setTransform(1, 0, 0, 1, 0, 0); c.beginPath(); c.rect(0, top, W, bot - top); c.clip(); f(); }; }
  c.restore();
}
function groundLine(c) { c.fillStyle = K.k5; c.fillRect(40, GND, 1000, 3); const g = c.createRadialGradient(540, GND, 0, 540, GND, 520); g.addColorStop(0, 'rgba(132,132,142,0.16)'); g.addColorStop(1, 'rgba(132,132,142,0)'); c.save(); c.translate(0, GND); c.scale(1, 0.12); c.translate(0, -GND); c.fillStyle = g; c.fillRect(0, GND - 520, W, 1040); c.restore(); }
const HERO = (o) => Object.assign({ s: 0.64, rim: true }, o);     // el car spotter de gorro amarillo (el de siempre)

/* ═══ INTRO · «Tu 2026 de car spotter» · «Versión honesta» ═══ */
function cardIntro(c, t) {
  sync(c, t, [[Wd(0)]], 64, 520, 130, K.k9);
  if (t >= vw(1) - 0.05) odometer(c, t, '0000', '2026', 54, 870, 400, YEL, vw(1), 1.0, 2, 0.1);
  sync(c, t, [[Wd(2), Wd(3), Wd(4, 'SPOTTER')]], 64, 1000, 122, K.k9);
  // «versión honesta»: sello  [SFX] golpe
  const ts = vw(5), k = E.outBack(prog(t, ts - 0.04, ts + 0.14), 2.6);
  if (k > 0) { const sw = tw('VERSIÓN HONESTA', FD(92)) + 72; c.save(); c.translate(560, 1096); c.rotate(-5 * RAD); c.scale(lerp(1.8, 1, Math.min(1, k)), lerp(1.8, 1, Math.min(1, k))); rr(c, -sw / 2, -62, sw, 124, 14); c.fillStyle = YEL; c.fill();
    ink(c, () => { c.fillStyle = BG; c.font = FD(92); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText('VERSIÓN HONESTA', 0, 92 * CAP / 2); }); c.restore(); }
  // viñeta: saluda… hasta que dice «honesta»
  groundLine(c);
  const hon = t >= vw(6) - 0.1, wave = Math.sin(t * 9) * (hon ? 0 : 1);
  const p = HERO({ x: 540, y: GND, mouth: hon ? 'flat' : 'big', lid: hon ? 0.55 : 0, lx: hon ? 0 : 0.3, blink: blinkAt(t, 1), hR: hon ? [70, -170] : [96 + 12 * wave, -470], wide: hon ? 0 : 0.3 });
  npc(c, p, (cc) => drawCamera(cc, -6, -236, 0.74, 0));
}
/* ═══ A · juntadas: 37 · a tiempo: 2 ═══ */
function cardA(c, t) {
  sync(c, t, [[Wd(7), Wd(8), Wd(9)], [Wd(10), Wd(11, 'FUISTE:')]], 64, 520, 104, K.k9);
  counter(c, t, vw(12), vw(12) + 0.75, 37, 54, 950, 400, YEL);
  punchPlate(c, t, 990, 150, [[Wd(17, 'LLEGASTE'), Wd(18), Wd(19, 'TIEMPO:')]], vw(20), '2', { size: 70, base: 98, numSize: 170, numB: 14, tIn: vw(13) });
  // viñeta: llega tarde, con el mate, a un lugar vacío; el reloj gira
  groundLine(c);
  const kw = prog(t, T.a + 0.35, T.a + 2.3), x = lerp(1180, 700, E.outCubic(kw)), f = kw < 1 ? walkFeet((1180 - x) / 70, 70, 24) : { fL: [-36, 0], fR: [36, 0], bob: 0 }, late = t >= vw(20) - 0.05;
  npc(c, HERO({ x, y: GND - f.bob * 0.64, face: -1, fL: f.fL, fR: f.fR, hR: [62, -300], hL: [-46, -250], lx: late ? 0 : 0.6, lid: late ? 0.6 : 0, mouth: late ? 'flat' : 'smile', blink: blinkAt(t, 2) }),
    (cc) => { drawTermo(cc, -50, -262, 0.92, 0.12); drawMate(cc, 62, -300, 1, 0); });
  if (t > vw(13)) clockIcon(c, x - 150, GND - 236, 44, (t - vw(13)) * 9);
  const tu = prog(t, vw(20) - 0.2, vw(20) + 1.0); if (tu > 0 && tu < 1) tumbleweed(c, lerp(-80, 1160, tu), GND - 34 - Math.abs(Math.sin(tu * 14)) * 26, 34, tu * 22);
}
/* ═══ B · fotos: 4.812 · no movidas: 3 ═══ */
function photoThumb(c, x, y, rot, blur, t) {
  c.save(); c.translate(x, y); c.rotate(rot); c.fillStyle = '#D6D6DA'; c.fillRect(-82, -58, 164, 116); c.fillStyle = BG; c.fillRect(-74, -50, 148, 92);
  c.save(); c.beginPath(); c.rect(-74, -50, 148, 92); c.clip();
  for (let k = 0; k < 8; k++) { c.fillStyle = k % 3 ? K.k4 : yel(0.6); c.fillRect(-80 + hash(k * 3.1 + x) * 150, -44 + hash(k * 7.7 + x) * 70, 40 + hash(k) * 80, 2 + hash(k * 9.1) * 3); }
  const sp = A.superT, x0 = -sp.sc * 320; if (blur) { const a0 = c.globalAlpha; c.globalAlpha = a0 * 0.26; for (let g = -3; g <= 3; g++) drawCar(c, sp, x0 + g * 9, 36, {}); c.globalAlpha = a0; } else drawCar(c, sp, x0, 36, {});
  c.restore(); c.restore();
}
function cardB(c, t) {
  sync(c, t, [[Wd(21), Wd(22), Wd(23, 'SACASTE:')]], 64, 540, 110, K.k9);
  counter(c, t, vw(24), vw(24) + 1.45, 4812, 54, 880, 330, YEL, fmtMiles);
  punchPlate(c, t, 960, 150, [[Wd(27, 'NO'), Wd(28), Wd(29, 'MOVIDAS:')]], vw(30), '3', { size: 70, base: 98, numSize: 170, numB: 14, tIn: vw(25) });
  groundLine(c);
  // viñeta: una pila de fotos movidas que crece mientras cuenta; en el «3», una nítida
  const n = Math.floor(clamp((t - vw(24)) / 1.45) * 9);
  for (let i = 0; i < n; i++) photoThumb(c, 150 + (i % 3) * 120 + hash(i * 2.3) * 30, GND - 70 - Math.floor(i / 3) * 34 - hash(i * 5.1) * 20, (hash(i * 7.7) - 0.5) * 0.5, true, t);
  const sharp = E.outBack(prog(t, vw(30), vw(30) + 0.25), 2.2);
  if (sharp > 0) { c.save(); c.translate(300, GND - 250); c.scale(1.25 * sharp, 1.25 * sharp); photoThumb(c, 0, 0, -0.06, false, t); c.restore(); sparkle(c, 396, GND - 316, 40 * Math.min(1, sharp)); }
  const cl = [12.4, 12.8, 13.2, 13.6].some(q => t > q && t < q + 0.06);
  npc(c, HERO({ x: 800, y: GND, face: -1, hL: [70, -404], hR: [40, -394], lx: 0.9, mouth: t > vw(30) ? 'big' : 'grit', blink: blinkAt(t, 3) }), (cc) => drawCameraSide(cc, 66, -412, 0.9, 0));
  if (cl) sparkle(c, 800 - 110, GND - 268, 34);
}
/* ═══ C · horas esperando a que arranque: 61 ═══ */
function cardC(c, t) {
  sync(c, t, [[Wd(31), Wd(32)], [Wd(33), Wd(34), Wd(35)], [Wd(36), Wd(37, 'JUNTADA:')]], 64, 500, 92, K.k9);
  counter(c, t, vw(38), vw(38) + 0.7, 61, 54, 1030, 400, YEL);
  // viñeta: espera, bosteza… y a los 61 queda en esqueleto
  const u = t - T.c;
  groundLine(c);
  const dead = t >= vw(38) + 0.05, tap = !dead && Math.sin(u * 18) > 0, yawn = !dead && Math.sin(u * 1.7 - 0.6) > 0.55;
  npc(c, HERO({ x: 760, y: GND, hL: [30, -300], hR: [-36, -292], fR: [36, tap ? -10 : 0], mouth: yawn ? 'O' : 'flat', lid: dead ? 0 : 0.5, lx: -0.4, blink: dead ? 0 : blinkAt(t, 4), skull: dead ? 1 : 0, tilt: dead ? -0.12 : 0 }));
  if (yawn) { c.font = FD(40); c.fillStyle = K.k8; c.textAlign = 'left'; c.fillText('Z', 850, GND - 330); c.font = FD(30); c.fillText('Z', 880, GND - 366); }
  if (dead) {                                          // telaraña entre el globo y el gorro, y una araña que baja  [SFX] «poof»
    const w = E.outCubic(prog(t, vw(38) + 0.1, vw(38) + 0.5)), a0 = c.globalAlpha; c.globalAlpha = a0 * 0.8 * w; c.strokeStyle = K.k8; c.lineWidth = 2;
    const ox = 640, oy = 1176; c.beginPath();
    for (let i = 0; i < 6; i++) { const an = 0.15 + i * 0.27; c.moveTo(ox, oy); c.lineTo(ox + Math.cos(an) * 150, oy + Math.sin(an) * 150); }
    for (const r of [40, 80, 120]) { for (let i = 0; i < 6; i++) { const an = 0.15 + i * 0.27, x = ox + Math.cos(an) * r, y = oy + Math.sin(an) * r; i ? c.lineTo(x, y) : c.moveTo(x, y); } }
    c.stroke(); const sy = oy + 20 + 90 * E.outBack(prog(t, vw(38) + 0.3, vw(38) + 0.9), 1.4); c.beginPath(); c.moveTo(560, oy); c.lineTo(560, sy); c.stroke();
    c.fillStyle = K.k9; c.beginPath(); c.arc(560, sy + 8, 9, 0, TAU); c.fill(); c.globalAlpha = a0;
    puff(c, 760, GND - 250, 70 * w + 20, (1 - w) * 0.6);
  }
  bubble(c, 330, 1092, 330, 84, [690, 1190], { col: K.k9, r: 26 });
  c.fillStyle = BG; c.font = FD(44); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText('¿YA ARRANCA?', 495, 1150);
}
/* ═══ D · el auto que más fotografiaste… el de tu vecino ═══ */
function cardD(c, t) {
  sync(c, t, [[Wd(39), Wd(40), Wd(41), Wd(42)], [Wd(43, 'FOTOGRAFIASTE…')]], 64, 520, 108, K.k9);
  // la placa del remate
  const tr = vw(44), k = E.outBack(prog(t, tr - 0.04, tr + 0.16), 2.4);
  if (k > 0) { c.save(); c.translate(540, 800); c.rotate(-3 * RAD); c.scale(lerp(1.6, 1, Math.min(1, k)), lerp(1.6, 1, Math.min(1, k))); rr(c, -440, -92, 880, 184, 22); c.fillStyle = YEL; c.fill();
    ink(c, () => sync(c, t, [[Wd(44, 'EL'), Wd(45), Wd(46), Wd(47, 'VECINO.')]], -400, 52, 128, BG)); c.restore(); }
  // viñeta: la casa, la ventana, el buzón y el auto tapado con una lona… hasta que se revela
  c.fillStyle = K.k2; c.fillRect(40, 1190, 1000, GND - 1190);
  c.fillStyle = K.k3; rr(c, 790, 1230, 170, 120, 8); c.fill();
  if (t > tr + 0.3) { const e = E.outCubic(prog(t, tr + 0.3, tr + 0.6)); c.fillStyle = BG; rr(c, 800, 1240, 150, 100, 6); c.fill(); c.fillStyle = K.k9; for (const ex of [850, 900]) { c.beginPath(); c.ellipse(ex, 1290, 12, 16 * e, 0, 0, TAU); c.fill(); } c.fillStyle = BG; for (const ex of [850, 900]) { c.beginPath(); c.arc(ex - 4, 1292, 6 * e, 0, TAU); c.fill(); } }
  c.fillStyle = K.k5; c.fillRect(790, 1232, 170, 6);
  groundLine(c);
  const tail = 150, sp = A.momS, reveal = prog(t, tr, tr + 0.55);
  drawCar(c, sp, tail, GND, {});
  if (reveal < 1) {                                    // la lona vuela
    const e = E.inCubic(reveal); c.save(); c.translate(tail + sp.w * 0.42 + e * 300, GND - 70 - e * 520); c.rotate(-e * 2.4); c.globalAlpha = 1 - e * 0.6;
    c.fillStyle = K.k6; c.beginPath(); c.moveTo(-250, 60); c.quadraticCurveTo(-240, -110, -40, -120); c.quadraticCurveTo(160, -124, 250, 60); c.closePath(); c.fill();
    c.strokeStyle = K.k5; c.lineWidth = 4; for (const fx of [-120, 0, 110]) { c.beginPath(); c.moveTo(fx, -100); c.quadraticCurveTo(fx + 20, -20, fx - 10, 56); c.stroke(); } c.restore();
    if (t < tr) for (let i = 0; i < 3; i++) mark(c, '?', tail + 120 + i * 130, GND - 260 - (i % 2) * 40, t, vw(39) + 0.2 + i * 0.32, 1.6, 70);
  }
  for (let x = 60; x < 1040; x += 46) { c.fillStyle = K.k6; c.fillRect(x, GND - 96, 12, 96); } c.fillRect(40, GND - 82, 1000, 10); c.fillRect(40, GND - 40, 1000, 10);   // cerca
  c.fillStyle = K.k5; c.fillRect(678, GND - 190, 10, 190); c.fillStyle = YEL; rr(c, 630, GND - 240, 106, 58, 8); c.fill();
  ink(c, () => { c.fillStyle = BG; c.font = FD(30); c.textAlign = 'center'; c.fillText('VECINO', 683, GND - 200); });
  const peek = E.outBack(prog(t, tr + 0.1, tr + 0.4), 2), cl = [tr + 0.45, tr + 0.75].some(q => t > q && t < q + 0.06);
  if (peek > 0) { c.save(); c.beginPath(); c.rect(0, 0, W, GND - 40); c.clip(); npc(c, HERO({ x: 960, y: GND + 160 - 120 * peek, face: -1, hL: [60, -404], hR: [36, -394], lx: 0.9, mouth: 'smile', blink: 0 }), (cc) => drawCameraSide(cc, 62, -412, 0.9, 0)); c.restore(); if (cl) sparkle(c, 860, GND - 230, 40); }
}
/* ═══ E · tu personalidad del año: el que se tira al piso por el ángulo ═══ */
function trophy(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = YEL;
  c.beginPath(); c.moveTo(-50, -70); c.lineTo(50, -70); c.quadraticCurveTo(50, 10, 0, 22); c.quadraticCurveTo(-50, 10, -50, -70); c.fill();
  c.lineWidth = 10; c.strokeStyle = YEL; c.beginPath(); c.arc(-56, -38, 22, Math.PI * 0.5, Math.PI * 1.5); c.stroke(); c.beginPath(); c.arc(56, -38, 22, -Math.PI * 0.5, Math.PI * 0.5); c.stroke();
  c.fillRect(-10, 20, 20, 34); rr(c, -42, 52, 84, 22, 6); c.fill(); c.restore();
}
function cardE(c, t) {
  sync(c, t, [[Wd(48), Wd(49)], [Wd(50), Wd(51, 'AÑO:')]], 64, 520, 112, K.k9);
  const tk = E.outBack(prog(t, vw(51), vw(51) + 0.3), 2.2); if (tk > 0) { trophy(c, 850, 620, tk * 1.2); if (t > vw(52)) sparkle(c, 918, 528, 26 + 8 * Math.sin(t * 9)); }
  const k = E.outBack(prog(t, vw(52) - 0.1, vw(52) + 0.14), 1.8);
  if (k > 0) { c.save(); c.translate(540, 870); c.rotate(-2 * RAD); c.scale(k, k); rr(c, -480, -118, 960, 236, 22); c.fillStyle = YEL; c.fill();
    ink(c, () => sync(c, t, [[Wd(52, 'EL'), Wd(53), Wd(54), Wd(55), Wd(56)], [Wd(57), Wd(58), Wd(59), Wd(60, 'ÁNGULO.')]], -440, -24, 96, BG, { lh: 100 })); c.restore(); }
  // viñeta: tirado en el piso frente al súper, con el cartel de LOMO DE BURRO
  groundLine(c);
  drawCar(c, A.superS, 20, GND, {});
  c.save(); c.translate(955, GND); c.scale(0.6, 0.6); lomoSign(c, 0, 0, E.outBack(prog(t, vw(58), vw(58) + 0.3), 1.8)); c.restore();
  const th = -Math.PI / 2, ox = 800, oy = GND - 70 * 0.64, cl = [vw(53), vw(57), vw(60)].some(q => t > q && t < q + 0.06);
  c.save(); c.translate(ox, oy + (cl ? 1 : 0)); c.rotate(th);
  npc(c, HERO({ x: 0, y: 0, face: -1, hlock: th, lx: 0.9, mouth: 'grit', hL: [-14, -452], hR: [14, -444], blink: blinkAt(t, 6) }), (cc) => drawCameraSide(cc, 0, -470, 0.9, -Math.PI / 2));
  c.restore();
  if (cl) sparkle(c, ox - 0.64 * 520, oy - 6, 40);
}
/* ═══ armado de las tarjetas ═══ */
const CARDS = { intro: cardIntro, a: cardA, b: cardB, c: cardC, d: cardD, e: cardE };
function drawCards(c, t) {
  for (const s of SECTIONS) {
    const a = T[s], b = a + D[s]; if (t < a - 0.13 || t > b + 0.27) continue;
    const top = s === 'intro' ? -200 : bandY(t, a) + BAND, bot = bandY(t, b);
    const dy = (s === 'intro' ? 0 : (1 - E.outCubic(prog(t, a - 0.06, a + 0.4))) * 150) - E.inCubic(prog(t, b - 0.1, b + 0.26)) * 150;
    bandClip(c, top, bot, () => { c.translate(0, dy); CARDS[s](c, t); });
  }
}
