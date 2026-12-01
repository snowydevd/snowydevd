/* ══════════════════════════════════════════════════════════════════════════════════════
   CIERRE · «En 2027 (el 6 gira a 7), que no se te pase ninguna: todas las juntadas están en
   GR|DD. Descargá la app.» · gridd.app
   Todo atado a las palabras del locutor (VOZW).
   ══════════════════════════════════════════════════════════════════════════════════════ */
const CTA = { y: 1142, h: 116, size: 90, txt: 'DESCARGÁ LA APP' }, URLT = 'gridd.app';
let WM = null;
const TE = () => ({ en: vw(61), yr: vw(62), flip: vw(62) + 0.42, line: vw(63), small: vw(69), tB: vw(72), t0: vw(74), tC: vw(75), tU: vw(77) + 0.5 });   // [SFX]
function endCard(c, t) {
  const e = TE(), g = WM, base = 1082;
  // «EN 2026» → el último dígito gira a 7  [SFX] tic-tic + golpe
  const S1 = 210, f1 = FD(S1), wEn = tw('EN ', f1), wYr = tw('0', f1) * 1.02 * 4, x0 = 540 - (wEn + wYr) / 2;
  sync(c, t, [[['EN', e.en]]], x0, 580, S1, K.k9);
  if (t >= e.yr - 0.09) {
    const k = E.outBack(prog(t, e.yr - 0.09, e.yr + 0.17), 1.7), dy = (1 - k) * S1 * 0.9;
    c.save(); c.beginPath(); c.rect(x0 + wEn - 20, 580 - S1 * 1.12, wYr + 40, S1 * 1.36); c.clip(); c.translate(0, dy);
    odometer(c, t, '2026', '2027', x0 + wEn, 580, S1, YEL, e.flip, 0.34, 0, 0);
    c.restore();
    if (t > e.flip + 0.3) sparkle(c, x0 + wEn + wYr + 24, 580 - S1 * CAP - 10, 30 * E.outBack(prog(t, e.flip + 0.3, e.flip + 0.5), 2) * (1 - prog(t, e.flip + 0.9, e.flip + 1.2)));
  }
  // «QUE NO SE TE PASE NINGUNA:»
  sync(c, t, [[Wd(63), Wd(64), Wd(65), Wd(66), Wd(67), Wd(68, 'NINGUNA:')]], 0, 696, 86, K.k9, { center: true });
  // «TODAS LAS JUNTADAS ESTÁN EN»
  if (t >= e.small - 0.1) {
    const sl = 'TODAS LAS JUNTADAS ESTÁN EN', ws = [69, 70, 71, 72, 73];
    c.font = FU(44); c.fillStyle = K.k8; c.textBaseline = 'alphabetic'; c.textAlign = 'left';
    const words = sl.split(' '), tr = 4, full = tw(sl, c.font) + tr * (sl.length - 1); let x = 540 - full / 2;
    words.forEach((w, i) => { const p = E.outCubic(prog(t, vw(ws[i]) - 0.06, vw(ws[i]) + 0.12)); const a0 = c.globalAlpha; c.globalAlpha = a0 * p; x = tracked(c, w + ' ', x, 780 + (1 - p) * 16, tr) + x; c.globalAlpha = a0; });
  }
  // GR|DD: primero la barra, después las letras salen de atrás  [SFX] barra · letras
  const { tB, t0, tC, tU } = e;
  const bh = E.outBack(prog(t, tB, tB + 0.34), 2), rel = t >= t0 ? Math.exp(-(t - t0) * 12) * Math.cos((t - t0) * 28) : 0;
  if (bh > 0) { c.fillStyle = YEL; const hh = g.barH * bh, ww = g.bw * (1 - 0.1 * rel); c.fillRect(540 - ww / 2, base - g.cap / 2 - hh / 2, ww, hh); }
  if (t >= tB && t < tB + 0.6) { const a0 = c.globalAlpha; c.globalAlpha = a0 * 0.8 * Math.exp(-(t - tB) * 7); c.fillStyle = YEL; c.fillRect(540 - 1.5, 720, 3, 760); c.globalAlpha = a0; }
  const travel = -g.inkL - g.bw / 2 + 40;
  const eIn = tt => E.outBack(prog(tt, t0, t0 + 0.38), 1.35), eOut = tt => E.outBack(prog(tt, t0, t0 + 0.38), 2.5);
  c.font = g.font; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillStyle = K.k9;
  const side = (sgn, tt, a) => { const dI = (1 - eIn(tt)) * travel, dO = (1 - eOut(tt)) * travel, a0 = c.globalAlpha; c.globalAlpha = a0 * a;
    if (sgn < 0) { c.fillText('R', 540 + g.rX + dI, base); c.fillText('G', 540 + g.grX + dO, base); } else { c.fillText('D', 540 + g.ddX - dI, base); c.fillText('D', 540 + g.d2X - dO, base); } c.globalAlpha = a0; };
  if (t >= t0) for (const sgn of [-1, 1]) {
    c.save(); c.beginPath(); if (sgn < 0) c.rect(-300, base - 320, 540 - g.bw / 2 + 300, 400); else c.rect(540 + g.bw / 2, base - 320, 900, 400); c.clip();
    if (t < t0 + 0.2) for (let k = 3; k >= 1; k--) side(sgn, t - k * DT * 0.4, 0.2);
    side(sgn, t, 1); c.restore();
  }
  // placa DESCARGÁ LA APP (palabra por palabra con la voz)
  const xa = 540 + g.inkL, xb = 540 + g.inkR, bw = xb - xa, cp = E.outBack(prog(t, tC - 0.1, tC + 0.17), 1.25);
  if (cp > 0) {
    c.fillStyle = YEL; c.fillRect(540 - bw / 2 * cp, CTA.y, bw * cp, CTA.h);
    const S = CTA.size, words = [[Wd(75, 'DESCARGÁ'), Wd(76), Wd(77, 'APP')]], w = tw(CTA.txt, FD(S));
    ink(c, () => { c.save(); c.beginPath(); c.rect(540 - bw / 2 * cp, CTA.y, bw * cp, CTA.h); c.clip();
      sync(c, t, words, 540 - w / 2, CTA.y + CTA.h / 2 + S * CAP / 2, S, BG); c.restore(); });
  }
  // gridd.app se escribe solo  [SFX] tecleo
  if (t >= tU - 0.02) {
    const n = Math.floor(prog(t, tU - 0.02, tU + 0.3) * URLT.length + 0.001);
    c.font = FU(72); c.textBaseline = 'alphabetic'; c.textAlign = 'left'; c.fillStyle = K.k9;
    const tr = 3, full = tw(URLT, c.font) + tr * (URLT.length - 1), sx = 540 - full / 2, s = URLT.slice(0, n), w = n ? tracked(c, s, sx, 1376, tr) : 0;
    if (n < URLT.length || Math.floor((t - tU) * 2.4) % 2 === 0) { c.fillStyle = YEL; c.fillRect(sx + w + 6, 1376 - 52, 6, 56); }
  }
}
