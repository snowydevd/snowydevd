/* ══════════════════════════════════════════════════════════════════════════════════════
   5 · «QUERIDO PAPÁ NOEL, SOY TALLE…» (versión car spotter)
   Un perchero con etiquetas de talle: cada etiqueta entra deslizándose y se hamaca (péndulo calculado
   desde el inicio del tramo, así render(t) sigue siendo una función pura del tiempo).
   Capas: perchero (0 → xmas) · «25 DE DICIEMBRE» · el regalo (con zoom al autito) · último pedido · cierre.
   Entre capas, la banda amarilla barre de abajo hacia arriba.
   ══════════════════════════════════════════════════════════════════════════════════════ */
const GND = 1490, BAR_Y = 575, TAG = { w: 400, h: 470 };
const HERO = (o) => Object.assign({ s: 0.62, rim: true, hw: 'none' }, o);

/* ── banda amarilla entre capas ── */
const BAND = 380;
const bandY = (t, t0) => lerp(H + 40, -BAND - 40, E.inOutCubic(prog(t, t0 - 0.12, t0 + 0.26)));
function wipe(c, t, t0) {                              // [SFX] whoosh
  const p = prog(t, t0 - 0.12, t0 + 0.26); if (p <= 0 || p >= 1) return;
  const y = bandY(t, t0), a0 = c.globalAlpha; c.fillStyle = YEL; c.fillRect(0, y, W, BAND);
  c.fillStyle = BG; c.globalAlpha = a0 * 0.18; for (let i = 0; i < 6; i++) c.fillRect(0, y + 40 + i * 58, W, 6); c.globalAlpha = a0;
}
function bandClip(c, top, bot, fn) {                   // dibuja fn sólo entre top y bot (y recorta la «tinta» que se redibuja después del glow)
  if (bot <= top) return;
  c.save(); const m = c.getTransform(); c.setTransform(1, 0, 0, 1, 0, 0); c.beginPath(); c.rect(0, top, W, bot - top); c.clip(); c.setTransform(m);
  const n0 = INK.length; fn();
  for (let i = n0; i < INK.length; i++) { const f = INK[i]; INK[i] = () => { c.setTransform(1, 0, 0, 1, 0, 0); c.beginPath(); c.rect(0, top, W, bot - top); c.clip(); f(); }; }
  c.restore();
}
function groundLine(c) { c.fillStyle = K.k5; c.fillRect(40, GND, 1000, 3); const g = c.createRadialGradient(540, GND, 0, 540, GND, 520); g.addColorStop(0, 'rgba(132,132,142,0.16)'); g.addColorStop(1, 'rgba(132,132,142,0)'); c.save(); c.translate(0, GND); c.scale(1, 0.12); c.translate(0, -GND); c.fillStyle = g; c.fillRect(0, GND - 520, W, 1040); c.restore(); }
function snow(c, t, a = 1) {                           // nieve (puntos grises que caen)
  if (a <= 0) return; const a0 = c.globalAlpha;
  for (let i = 0; i < 70; i++) {
    const sp = 70 + hash(i * 2.1) * 90, y = ((hash(i * 3.7) * (H + 60) + t * sp) % (H + 60)) - 30, x = hash(i * 1.3) * W + Math.sin(t * 0.8 + i) * 22, r = 2 + hash(i * 5.3) * 4;
    c.globalAlpha = a0 * a * (0.25 + 0.35 * hash(i * 7.1)); c.fillStyle = K.k9; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
  }
  c.globalAlpha = a0;
}
/* texto centrado que sube (cartel) */
function line(c, t, str, base, size, col, tIn, tOut) { riseText(c, str, 540 - tw(str, FD(size)) / 2, base, size, col, t, tIn, tOut, { byWord: true, stg: 0.07, dur: 0.28, back: 1.6 }); }

/* ── el gorro de Papá Noel (en el marco de la cabeza) ── */
function santaHat(c, g, t) {
  const sw = Math.sin(t * 3.1) * 4;
  c.save(); c.translate(g.HC[0], g.HC[1]); c.rotate(g.ha);
  c.fillStyle = YEL; c.beginPath(); c.moveTo(-82, -32); c.bezierCurveTo(-74, -118, -4, -152, 58, -150 + sw);
  c.bezierCurveTo(104, -148, 128, -120, 124, -86 + sw); c.lineTo(104, -88 + sw * 0.6); c.bezierCurveTo(98, -112, 66, -112, 52, -96); c.bezierCurveTo(70, -74, 80, -52, 82, -32); c.closePath(); c.fill();
  c.fillStyle = 'rgba(11,11,12,0.16)'; c.beginPath(); c.moveTo(30, -40); c.bezierCurveTo(48, -70, 56, -100, 52, -96); c.bezierCurveTo(70, -74, 80, -52, 82, -32); c.closePath(); c.fill();
  c.fillStyle = K.k9; c.beginPath(); c.arc(118, -80 + sw, 21, 0, TAU); c.fill();                       // pompón
  rr(c, -90, -50, 180, 38, 19); c.fill();                                                               // ribete
  c.fillStyle = K.k8; for (let i = 0; i < 7; i++) { c.beginPath(); c.arc(-72 + i * 24, -31 + (i % 2) * 6, 6, 0, TAU); c.fill(); }
  c.restore();
}

/* ── el perchero y las etiquetas de talle ── */
function rack(c, sag = 0) {
  c.fillStyle = K.k6; c.fillRect(96, BAR_Y - 6, 12, 26); c.fillRect(972, BAR_Y - 6, 12, 26);
  c.strokeStyle = K.k8; c.lineWidth = 12; c.lineCap = 'round'; c.beginPath(); c.moveTo(110, BAR_Y); c.quadraticCurveTo(540, BAR_Y + sag * 2, 970, BAR_Y); c.stroke();
  c.strokeStyle = K.k9; c.lineWidth = 3; c.beginPath(); c.moveTo(118, BAR_Y - 3); c.quadraticCurveTo(540, BAR_Y - 3 + sag * 2, 962, BAR_Y - 3); c.stroke();
}
/* movimiento de una etiqueta: entra por la izquierda (atrasada, como una percha que se desliza), frena y se hamaca;
   al salir se va por la derecha. Analítico: render(t) sigue siendo una función pura del tiempo. */
function tagMotion(t, tIn, tOut) {
  const ti = 0.5, to = 0.42, sw = u => -0.17 * Math.exp(-2.2 * u) * Math.sin(8.2 * u);
  if (t < tIn) return { x: -360, th: 0.3 };
  if (t < tIn + ti) { const p = prog(t, tIn, tIn + ti); return { x: lerp(-360, 540, E.outCubic(p)), th: 0.3 * (1 - p) * (1 - p) }; }
  if (t < tOut) return { x: 540, th: sw(t - tIn - ti) };
  const p = prog(t, tOut, tOut + to); return { x: lerp(540, 1500, E.inCubic(p)), th: sw(tOut - tIn - ti) * (1 - p) + 0.3 * p };
}
function tagShape(c, w, h) { const ch = 58; c.beginPath(); c.moveTo(-w / 2 + ch, 0); c.lineTo(w / 2 - ch, 0); c.lineTo(w / 2, ch); c.lineTo(w / 2, h); c.lineTo(-w / 2, h); c.lineTo(-w / 2, ch); c.closePath(); }
/* etiqueta colgando de (hx, hy) con ángulo th. o = { lines, fill, icon(c, cx, cy), foot, footT, sub } */
function drawTag(c, t, hx, hy, th, o) {
  const w = o.w || TAG.w, h = o.h || TAG.h, str = 46;
  c.save(); c.translate(hx, hy); c.rotate(th);
  c.strokeStyle = K.k7; c.lineWidth = 3; c.beginPath(); c.moveTo(0, -8); c.lineTo(0, str + 28); c.stroke();        // hilo
  c.strokeStyle = K.k8; c.lineWidth = 6; c.beginPath(); c.arc(0, -2, 13, Math.PI * 1.05, Math.PI * 2.2); c.stroke(); // gancho
  c.translate(0, str);
  c.save(); c.translate(6, 8); tagShape(c, w, h); c.fillStyle = 'rgba(0,0,0,0.35)'; c.fill(); c.restore();            // sombra
  tagShape(c, w, h); c.fillStyle = o.fill || K.k9; c.fill();
  c.fillStyle = BG; c.beginPath(); c.arc(0, 38, 15, 0, TAU); c.fill(); c.strokeStyle = K.k7; c.lineWidth = 4; c.beginPath(); c.arc(0, 38, 21, 0, TAU); c.stroke();   // ojal
  let body = () => {
    c.fillStyle = BG; c.font = FU(30); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; tracked(c, 'TALLE', 0, 102, 7, 'center');
    c.fillRect(-w / 2 + 40, 118, w - 80, 4);
    const ls = o.lines; let fs = o.size || 150; while (ls.some(s => tw(s, FD(fs)) > w - 64) || ls.length * fs * 0.93 > (o.icon ? 205 : o.brand ? 220 : 300)) fs -= 2;
    const top = 136 + fs * CAP; ls.forEach((s, i) => { c.font = FD(fs); c.fillText(s, 0, top + i * fs * 0.93); });
    if (o.foot && t >= o.footT) { const k = E.outBack(prog(t, o.footT, o.footT + 0.2), 2); c.save(); c.translate(0, h - 40); c.rotate(-0.06); c.scale(k, k); c.font = FD(40); c.fillStyle = BG; c.fillText(o.foot, 0, 0); c.restore(); }
  };
  if (o.brand) { const b0 = body; body = () => { b0(); const g = A.wmTag; c.font = g.font; c.textAlign = 'left'; c.fillStyle = BG; const bs = h - 46;
    c.fillText('G', g.grX, bs); c.fillText('R', g.rX, bs); c.fillText('D', g.ddX, bs); c.fillText('D', g.d2X, bs); c.fillRect(-g.bw / 2, bs - g.cap - g.ext, g.bw, g.barH); c.fillRect(-w / 2 + 40, bs - g.cap - 30, w - 80, 4); }; }
  if (o.fill === YEL) ink(c, body); else body();
  if (o.icon) o.icon(c, 0, h - (o.foot ? 150 : 112));
  c.restore();
}
/* íconos (negro sobre la etiqueta clara) */
function turboIcon(c, x, y) {
  c.save(); c.translate(x, y); c.strokeStyle = BG; c.fillStyle = BG; c.lineCap = 'round';
  c.lineWidth = 12; c.beginPath(); c.arc(0, 0, 52, 0, TAU); c.stroke();
  c.lineWidth = 7; c.beginPath(); for (let a = 0; a < 4.2 * Math.PI; a += 0.1) { const r = 6 + a * 2.9; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.stroke();
  c.fillRect(40, -60, 64, 26); c.fillRect(-64, -10, 18, 70);                                 // salida y entrada
  c.restore();
}
function rimIcon(c, x, y, rot = 0) {
  c.save(); c.translate(x, y); c.rotate(rot); c.strokeStyle = BG; c.fillStyle = BG; c.lineCap = 'round';
  c.lineWidth = 14; c.beginPath(); c.arc(0, 0, 58, 0, TAU); c.stroke(); c.lineWidth = 4; c.beginPath(); c.arc(0, 0, 42, 0, TAU); c.stroke();
  c.lineWidth = 11; for (let i = 0; i < 5; i++) { const a = i * TAU / 5; c.beginPath(); c.moveTo(Math.cos(a) * 12, Math.sin(a) * 12); c.lineTo(Math.cos(a) * 40, Math.sin(a) * 40); c.stroke(); }
  c.beginPath(); c.arc(0, 0, 11, 0, TAU); c.fill(); c.restore();
}
function lowIcon(c, x, y) {                            // auto bajado: carrocería pegada al piso + flecha
  c.save(); c.translate(x, y); c.fillStyle = BG;
  c.beginPath(); c.moveTo(-120, 30); c.lineTo(-112, 6); c.lineTo(-60, 0); c.lineTo(-30, -26); c.lineTo(40, -26); c.lineTo(72, -2); c.lineTo(118, 6); c.lineTo(124, 30); c.closePath(); c.fill();
  c.fillStyle = K.k9; c.beginPath(); c.arc(-66, 30, 17, Math.PI, TAU); c.arc(70, 30, 17, Math.PI, TAU); c.fill();
  c.fillStyle = BG; c.fillRect(-140, 36, 280, 6);
  c.beginPath(); c.moveTo(-14, -84); c.lineTo(14, -84); c.lineTo(14, -60); c.lineTo(30, -60); c.lineTo(0, -34); c.lineTo(-30, -60); c.lineTo(-14, -60); c.closePath(); c.fill();
  c.restore();
}
function carIcon(c, x, y) { drawCar(c, A.gtTag, x - A.gtTag.sc * 320, y + 44, {}); }
function giftBox(c, x, y, s, lid = 0, t = 0) {         // (x, y) = centro de la base · lid 0→1: la tapa vuela
  c.save(); c.translate(x, y); c.scale(s, s);
  rr(c, -115, -150, 230, 150, 8); c.fillStyle = YEL; c.fill();
  c.fillStyle = K.k7; c.fillRect(-16, -150, 32, 150);
  c.fillStyle = 'rgba(11,11,12,0.18)'; c.fillRect(-115, -150, 230, 18);
  if (lid < 1) {
    const e = E.inCubic(lid); c.save(); c.translate(e * 260, -160 - e * 900); c.rotate(e * 2.6);
    rr(c, -126, -34, 252, 40, 8); c.fillStyle = YEL; c.fill(); c.fillStyle = K.k7; c.fillRect(-16, -34, 32, 40);
    c.fillStyle = K.k8; c.beginPath(); c.ellipse(-34, -48, 38, 20, -0.5, 0, TAU); c.ellipse(34, -48, 38, 20, 0.5, 0, TAU); c.fill();   // moño
    c.fillStyle = K.k7; c.beginPath(); c.arc(0, -40, 13, 0, TAU); c.fill(); c.restore();
  }
  c.restore();
}
function miniTag(c, x, y, rot) {                       // la etiquetita del autito: TALLE 1:64
  c.save(); c.translate(x, y); c.rotate(rot);
  c.strokeStyle = K.k7; c.lineWidth = 1.5; c.beginPath(); c.moveTo(0, -18); c.lineTo(0, 6); c.stroke();
  c.translate(0, 6); tagShape(c, 74, 92); c.fillStyle = K.k9; c.fill();
  c.fillStyle = BG; c.beginPath(); c.arc(0, 9, 4, 0, TAU); c.fill();
  c.font = FU(11); c.textAlign = 'center'; tracked(c, 'TALLE', 0, 32, 2, 'center'); c.font = FD(34); c.fillText('1:64', 0, 72);
  c.restore();
}

/* ═══ CAPA 1 · el perchero (intro + cuatro pedidos) ═══ */
const TAGS = [
  { tIn: T.t1, tOut: T.t2 - 0.05, lines: ['TURBO'], icon: turboIcon },
  { tIn: T.t2, tOut: T.t3 - 0.05, lines: ['LLANTAS 18'], icon: (c, x, y) => rimIcon(c, x, y, 0) },
  { tIn: T.t3, tOut: T.t4 - 0.25, lines: ['BAJADO'], icon: lowIcon },
];
function heroPose(t, base) {                           // gestos del car spotter según el pedido
  const p = HERO(Object.assign({ x: 540, y: GND, hL: [-34, -286], hR: [34, -286], mouth: 'smile', blink: blinkAt(t, 2), lx: 0, ly: -0.6 }, base));
  if (t >= T.t1 + 0.3 && t < T.t2) { p.wide = 0.45; p.mouth = 'big'; }                               // TURBO: ojos brillando
  if (t >= T.t2 + 0.3 && t < T.t3) { p.tilt = Math.sin((t - T.t2) * 9) * 0.06; p.mouth = 'smile'; }      // LLANTAS: asiente
  if (t >= K_.low) { const k = t < T.t4 ? E.outBack(prog(t, K_.low, K_.low + 0.2), 2.5) : 1 - E.outBack(prog(t, T.t4 - 0.2, T.t4 + 0.05), 2); p.sq = -0.3 * k; p.mouth = 'smirk'; p.lid = 0.35 * k; }   // BAJADO: se baja él
  if (t >= K_.auto) { p.wide = t < K_.noCar ? 0.55 : 0; p.mouth = t < K_.noCar ? 'O' : 'flat'; p.lid = t < K_.noCar ? 0 : 0.55; p.ly = t < K_.noCar ? -0.8 : 0; p.lx = 0; p.sq = 0; }
  return p;
}
function letter(c, t) {                                // la carta: cuelga de las manos, llega al piso y se va rodando
  const k = E.outCubic(prog(t, K_.scroll, K_.scroll + 0.3)), r = E.outCubic(prog(t, K_.scroll + 0.25, K_.scroll + 1.15));
  const sq = heroPose(t, {}).sq || 0, top = GND - 0.62 * 286 * (1 + sq) - 22, x0 = 506, wv = 68;
  c.fillStyle = K.k9; rr(c, 474, top, 132, 74, 6); c.fill();                            // la hoja en las manos
  c.fillStyle = K.k6; c.fillRect(486, top + 14, 70, 5); for (let i = 0; i < 3; i++) c.fillRect(486, top + 28 + i * 13, 108 - i * 18, 4);
  if (k > 0) {
    const yb = lerp(top + 74, GND - 6, k); c.fillStyle = K.k9; c.fillRect(x0, top + 70, wv, yb - top - 70);
    c.fillStyle = K.k6; for (let y = top + 86; y < yb - 8; y += 16) c.fillRect(x0 + 10, y, wv - 22 - (y % 3) * 6, 4);
    if (r > 0) {
      const xr = lerp(x0 + wv, 1260, r); c.fillStyle = K.k9; c.fillRect(x0, GND - 16, xr - x0, 14);
      c.fillStyle = K.k6; for (let x = x0 + 80; x < xr - 30; x += 46) c.fillRect(x, GND - 11, 26, 3);
      c.save(); c.translate(xr, GND - 26); c.rotate(r * 22); c.fillStyle = K.k9; c.beginPath(); c.arc(0, 0, 24, 0, TAU); c.fill();
      c.strokeStyle = K.k6; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, 14, 0, 4.5); c.stroke(); c.restore();
    } else { c.fillStyle = K.k9; c.beginPath(); c.arc(x0 + wv / 2, GND - 26, 26, 0, TAU); c.fill(); }
  } else { c.fillStyle = K.k8; c.beginPath(); c.ellipse(x0 + wv / 2, top + 78, 40, 13, 0, 0, TAU); c.fill(); }   // el rollo todavía cerrado
}
function rackScene(c, t) {
  line(c, t, 'QUERIDO PAPÁ NOEL:', 400, 80, K.k9, K_.l1);
  line(c, t, 'SOY TALLE…', 530, 130, YEL, K_.l2);
  // el perchero: se comba cuando cae la etiqueta pesada
  const u = t - (K_.auto + 0.34), sag = u > 0 ? 22 * Math.exp(-u * 5) * Math.cos(u * 20) + 6 : 0;
  rack(c, sag);
  for (const g of TAGS) {
    if (t < g.tIn - 0.05 || t > g.tOut + 0.5) continue;
    const s = tagMotion(t, g.tIn, g.tOut); drawTag(c, t, s.x, BAR_Y, s.th, { lines: g.lines, icon: g.icon });
  }
  // AUTO: cae de arriba, pesada  [SFX] silbido + golpe
  if (t >= K_.auto) {
    const d = t - K_.auto, fall = 0.34, y = d < fall ? lerp(-700, BAR_Y, E.inQuad(d / fall)) : BAR_Y + sag * 1.6;
    drawTag(c, t, 540, y, d < fall ? 0 : 0.05 * Math.exp(-(d - fall) * 3) * Math.sin((d - fall) * 9), { lines: ['AUTO.'], icon: carIcon, foot: '(TODAVÍA NO TENGO)', footT: K_.noCar });
    if (d > fall) puffs(c, 540, BAR_Y + 30, t, K_.auto + fall, 8, 260, K.k7);
  }
  groundLine(c);
  const m0 = c.getTransform();
  npc(c, heroPose(t, {}), (cc) => { cc.save(); cc.setTransform(m0); letter(cc, t); cc.restore(); }, (cc, g) => santaHat(cc, g, t));
  if (t >= T.t1 + 0.35 && t < T.t2) { sparkle(c, 470, GND - 268, 22 + 6 * Math.sin(t * 14)); sparkle(c, 612, GND - 286, 16 + 5 * Math.sin(t * 11)); }
}

/* ═══ CAPA 2 · 25 DE DICIEMBRE ═══ */
function xmasCard(c, t) {
  const k = E.outBack(prog(t, T.xmas + 0.05, T.xmas + 0.3), 1.8);
  c.save(); c.translate(540, 1040); c.scale(lerp(1.5, 1, Math.min(1, k)), lerp(1.5, 1, Math.min(1, k))); c.globalAlpha *= Math.min(1, k * 1.5);
  c.font = FD(470); c.fillStyle = YEL; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText('25', 0, 120); c.restore();
  line(c, t, 'DE DICIEMBRE', 1290, 110, K.k9, T.xmas + 0.22);
}

/* ═══ CAPA 3 · el regalo y el autito talle 1:64 ═══ */
const GIFT = { x: 540, s: 0.9 };
function giftScene(c, t) {
  groundLine(c);
  const S = GIFT.s, hand = (lx, ly) => [GIFT.x + lx * S, GND + ly * S];
  const by = hand(0, -200)[1] + 8, land = prog(t, K_.box, K_.land), boxY = land < 1 ? lerp(-260, by, E.inQuad(land)) : by + 18 * Math.exp(-(t - K_.land) * 9) * Math.sin((t - K_.land) * 30);
  const opened = t >= K_.open, lifted = E.inOutCubic(prog(t, K_.lift, K_.lift + 0.35)), deadpan = t >= K_.tiny;
  const p = HERO({ x: GIFT.x, y: GND, s: S, hL: [-96, -200], hR: [96, -200], mouth: 'big', wide: 0.35, ly: -0.2, blink: blinkAt(t, 5) });
  if (land < 1) { p.hL = [-70, -330]; p.hR = [70, -330]; p.ly = -1; p.mouth = 'O'; }
  if (opened) { p.hR = mixP([96, -200], [156, -392], lifted); p.lx = 0.75 * lifted; p.ly = -0.15 * lifted; }
  if (deadpan) { p.mouth = 'flat'; p.wide = 0; p.lid = 0.55; p.lx = 0.6; p.ly = -0.25; }
  // rayos de luz que salen de la caja al abrirse
  if (opened && t < K_.tiny + 0.2) {
    const a = 1 - prog(t, K_.lift + 0.2, K_.tiny + 0.2), a0 = c.globalAlpha; c.globalAlpha = a0 * 0.16 * a; c.fillStyle = YEL;
    for (let i = 0; i < 7; i++) { const an = -Math.PI / 2 + (i - 3) * 0.2; c.beginPath(); c.moveTo(GIFT.x - 50, boxY - 112); c.lineTo(GIFT.x + Math.cos(an - 0.05) * 620, boxY - 112 + Math.sin(an - 0.05) * 620); c.lineTo(GIFT.x + Math.cos(an + 0.05) * 620, boxY - 112 + Math.sin(an + 0.05) * 620); c.lineTo(GIFT.x + 50, boxY - 112); c.closePath(); c.fill(); }
    c.globalAlpha = a0;
  }
  // el autito en la mano derecha (y la etiquetita TALLE 1:64)
  const toyDraw = (cc) => { if (!opened || lifted <= 0) return; const [hx, hy] = [p.hR[0], p.hR[1]]; cc.save(); cc.translate(hx + 4, hy - 16); cc.scale(1 / S, 1 / S); drawCar(cc, A.toy, -A.toy.sc * 320, 0, {}); if (t >= K_.tiny) miniTag(cc, 18, 4, 0.18 * Math.sin((t - K_.tiny) * 6) * Math.exp(-(t - K_.tiny) * 1.5) + 0.1); cc.restore(); };
  const m0 = c.getTransform();
  npc(c, p, (cc) => { if (t < K_.box) return; cc.save(); cc.setTransform(m0); giftBox(cc, GIFT.x, boxY, 0.75, prog(t, K_.open, K_.open + 0.6), t); cc.restore(); }, (cc, g) => { santaHat(cc, g, t); toyDraw(cc); });
  if (opened && lifted > 0.6 && t < K_.tiny) sparkle(c, hand(156, -392)[0] + 30, hand(156, -392)[1] - 40, 18 * Math.sin(Math.PI * prog(t, K_.lift + 0.2, K_.tiny)));
  if (deadpan) sweat(c, GIFT.x - 70, GND - S * 470, t, K_.tiny + 0.35);
  if (land >= 1 && t < K_.open) { mark(c, '!', GIFT.x + 120, GND - S * 520, t, K_.land + 0.05, 0.6, 110); }
}

/* ═══ CAPA 4 · ÚLTIMO PEDIDO ═══ */
function lastScene(c, t) {
  line(c, t, 'BUENO. ÚLTIMO PEDIDO:', 400, 80, K.k9, K_.last);
  line(c, t, 'SOY TALLE…', 530, 130, YEL, K_.last + 0.3);
  rack(c);
  const s = tagMotion(t, K_.tag5, DUR + 5);
  if (t >= K_.tag5 - 0.05) drawTag(c, t, s.x, BAR_Y, s.th, { lines: ['NO PERDERME', 'NINGUNA', 'JUNTADA'], fill: YEL, w: 470, h: 500, brand: true });
  if (t > K_.tag5 + 0.55) { const q = t - K_.tag5 - 0.55; sparkle(c, 330, 690, 20 * Math.abs(Math.sin(q * 5))); sparkle(c, 760, 1010, 16 * Math.abs(Math.sin(q * 4 + 1))); }
  groundLine(c);
  const hope = t >= K_.tag5 + 0.4;
  const p = HERO({ x: 540, y: GND, hL: [-40, -250], hR: [64, -330], mouth: hope ? 'big' : 'smile', wide: hope ? 0.3 : 0, ly: -0.7, blink: blinkAt(t, 3) });
  npc(c, p, null, (cc, g) => { santaHat(cc, g, t); cc.save(); cc.translate(64 + 4, -346); cc.scale(1 / 0.62, 1 / 0.62); drawCar(cc, A.toy, -A.toy.sc * 320, 0, {}); cc.restore(); });
}

/* ═══ armado de capas ═══ */
const LAYERS = [
  { a: -1, b: T.xmas, fn: rackScene },
  { a: T.xmas, b: T.regalo, fn: xmasCard },
  { a: T.regalo, b: T.ultimo, fn: giftScene, cam: true },
  { a: T.ultimo, b: T.fin, fn: lastScene },
];
function drawLayers(c, t, cam) {
  for (const L of LAYERS) {
    if (t < L.a - 0.13 || t > L.b + 0.27) continue;
    const top = L.a < 0 ? -200 : bandY(t, L.a) + BAND, bot = bandY(t, L.b);
    bandClip(c, top, bot, () => { if (L.cam) useCam(c, cam); else useScreen(c, cam); L.fn(c, t); });
  }
}
