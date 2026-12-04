/* ══════════════════════════════════════════════════════════════════════════════════════
   CIERRE · «ESA ES FÁCIL: TODAS LAS JUNTADAS ESTÁN EN» · GR|DD · DESCARGÁ LA APP · gridd.app
   ══════════════════════════════════════════════════════════════════════════════════════ */
const CTA = { y: 1142, h: 116, size: 90, txt: 'DESCARGÁ LA APP' }, URLT = 'gridd.app';
let WM = null;
const TE = () => ({ a: T.fin + 0.18, small: T.fin + 0.85, tB: T.fin + 1.4, t0: T.fin + 1.75, tC: T.fin + 2.3, tU: T.fin + 2.85 });   // [SFX]
function endCard(c, t) {
  const e = TE(), g = WM, base = 1082;
  line(c, t, 'ESA ES FÁCIL:', 620, 150, YEL, e.a);
  // «TODAS LAS JUNTADAS ESTÁN EN» (palabra por palabra)
  if (t >= e.small - 0.1) {
    const sl = 'TODAS LAS JUNTADAS ESTÁN EN', words = sl.split(' ');
    c.font = FU(44); c.fillStyle = K.k8; c.textBaseline = 'alphabetic'; c.textAlign = 'left';
    const tr = 4, full = tw(sl, c.font) + tr * (sl.length - 1); let x = 540 - full / 2;
    words.forEach((w, i) => { const p = E.outCubic(prog(t, e.small + i * 0.09, e.small + i * 0.09 + 0.18)); const a0 = c.globalAlpha; c.globalAlpha = a0 * p; x = tracked(c, w + ' ', x, 780 + (1 - p) * 16, tr) + x; c.globalAlpha = a0; });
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
  // placa DESCARGÁ LA APP
  const xa = 540 + g.inkL, xb = 540 + g.inkR, bw = xb - xa, cp = E.outBack(prog(t, tC - 0.07, tC + 0.2), 1.25);
  if (cp > 0) {
    c.fillStyle = YEL; c.fillRect(540 - bw / 2 * cp, CTA.y, bw * cp, CTA.h);
    const S = CTA.size, w = tw(CTA.txt, FD(S));
    ink(c, () => { c.save(); c.beginPath(); c.rect(540 - bw / 2 * cp, CTA.y, bw * cp, CTA.h); c.clip();
      riseText(c, CTA.txt, 540 - w / 2, CTA.y + CTA.h / 2 + S * CAP / 2, S, BG, t, tC + 0.07, undefined, { byWord: true, stg: 0.05, dur: 0.26, back: 1.3 }); c.restore(); });
  }
  // gridd.app se escribe solo  [SFX] tecleo
  if (t >= tU - 0.02) {
    const n = Math.floor(prog(t, tU - 0.02, tU + 0.3) * URLT.length + 0.001);
    c.font = FU(72); c.textBaseline = 'alphabetic'; c.textAlign = 'left'; c.fillStyle = K.k9;
    const tr = 3, full = tw(URLT, c.font) + tr * (URLT.length - 1), sx = 540 - full / 2, s = URLT.slice(0, n), w = n ? tracked(c, s, sx, 1376, tr) : 0;
    if (n < URLT.length || Math.floor((t - tU) * 2.4) % 2 === 0) { c.fillStyle = YEL; c.fillRect(sx + w + 6, 1376 - 52, 6, 56); }
  }
}
