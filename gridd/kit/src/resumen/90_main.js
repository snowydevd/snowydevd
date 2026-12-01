/* ══════════════════════════════════════════════════════════════════════════════════════
   RENDER: un frame = una función del tiempo
   ══════════════════════════════════════════════════════════════════════════════════════ */
function impactFx(c) {                                // «impact frame»: el cuadro se invierte en negro y amarillo
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalCompositeOperation = 'saturation'; c.fillStyle = '#808080'; c.fillRect(0, 0, W, H);
  c.globalCompositeOperation = 'difference'; c.fillStyle = '#FFFFFF'; c.fillRect(0, 0, W, H);
  c.globalCompositeOperation = 'multiply'; c.fillStyle = YEL; c.fillRect(0, 0, W, H);
  c.globalCompositeOperation = 'source-over';
  c.fillStyle = BG; for (let i = 0; i < 26; i++) { const a = hash(i * 7.3) * TAU, r0 = 330 + hash(i * 3.1) * 140; c.beginPath(); c.moveTo(540 + Math.cos(a) * r0, 960 + Math.sin(a) * r0); c.lineTo(540 + Math.cos(a + 0.03) * 1400, 960 + Math.sin(a + 0.03) * 1400); c.lineTo(540 + Math.cos(a - 0.03) * 1400, 960 + Math.sin(a - 0.03) * 1400); c.closePath(); c.fill(); }
}
function render(t, grainT = t) {
  const c = ctx;
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  c.fillStyle = BG; c.fillRect(0, 0, W, H);
  const cam = camera(t);
  worldGrid(c, cam, 0.8);
  useScreen(c, cam); drawCards(c, t);
  if (t >= T.fin - 0.15) { useScreen(c, cam); bandClip(c, bandY(t, T.fin) + BAND, H + 200, () => endCard(c, t)); }
  useScreen(c); for (const s of SECTIONS.slice(1)) wipe(c, t, T[s]); wipe(c, t, T.fin);
  c.setTransform(1, 0, 0, 1, 0, 0); progressBars(c, t);
  if (impactAt(t)) impactFx(c);
  post(c, t, grainT);
}

function buildCam() {                                 // la grilla sube despacio todo el video; las sacudidas van aparte
  camKey(0, 540, 960, 1); camKey(DUR, 540, 1320, 1, x => x); camKey(DUR + 1, 540, 1320, 1);
  // [SFX] golpes: sello, números que aterrizan, placas, revelación, 2027 y el logo
  shake(vw(5), 9);
  for (const [t0, d] of CNT) shake(t0 + d, 12);
  shake(vw(20), 14); impact(vw(20), 0.04); shake(vw(30), 14); flash(vw(30), 22, 0.3);
  shake(vw(44), 16); impact(vw(44), 0.05); flash(vw(44) + 0.05, 14, 0.35);
  shake(vw(52), 8);
  for (const q of CLICKS) flash(q, 26, 0.16);
  const e = TE(); shake(e.flip + 0.3, 10); flash(e.flip + 0.3, 16, 0.25); shake(e.t0, 7); shake(e.tC, 5);
}
const CNT = [[vw(12), 0.75], [vw(24), 1.45], [vw(38), 0.7]];        // contadores: [inicio, duración]
const CLICKS = [12.4, 12.8, 13.2, 13.6];                            // fotos de la tarjeta B
/* Momentos internos, para sincronizar el audio (tools/export_events.js los guarda en vo_res/eventos.json) */
function soundCues() {
  const e = TE();
  return { VOZW, TE: e, CNT, CLICKS,
    wipes: [...SECTIONS.slice(1).map(s => T[s]), T.fin],
    stamp: vw(5), plates: [vw(13), vw(25)], slams: [vw(20), vw(30)],
    clockA: [vw(13), T.b], tumble: vw(20) - 0.2, sharp: vw(30),
    drum: [vw(39), vw(44)], reveal: vw(44), peekClicks: [vw(44) + 0.45, vw(44) + 0.75],
    trophy: vw(51), plateE: vw(52) - 0.1, sign: vw(58), clicksE: [vw(53), vw(57), vw(60)],
    yawn: T.c, voice: VOZW.map(w => [w[1], w[2]]) };
}

/* ══════════════════════════════════════════════════════════════════════════════════════
   INICIO
   ══════════════════════════════════════════════════════════════════════════════════════ */
function init() {
  M.font = FD(200); const mh = M.measureText('H'); CAP = (mh.actualBoundingBoxAscent || 140) / 200;
  buildSubs();
  A.momS = sprCar('mom', 0.62); A.superS = sprCar('super', 0.62); A.superT = sprCar('super', 0.2);
  A.wmMini = wmGeom(30); A.wmIcon = wmGeom(40);
  WM = wmGeom(240 / CAP); let fs = 100; while (tw(CTA.txt, FD(fs)) > (WM.inkR - WM.inkL) - 84) fs--; CTA.size = fs;
  buildCam(); buildPost();
}

/* ══════════════════════════════════════════════════════════════════════════════════════
   REPRODUCTOR
   Dos pistas que arrancan en el segundo 0: la de efectos y música (incrustada, si se armó con audio)
   y la voz del locutor, que se carga con «Cargar voz». Suenan juntas y «Grabar video» graba las dos.
   ══════════════════════════════════════════════════════════════════════════════════════ */
const $ = id => document.getElementById(id);
const P = { t: 0, playing: false, start: 0, ended: false, hud: false, poster: false };
let peekTimer = 0, recorder = null, vozTimer = 0;
const PTR = { x: 0, y: 0, x0: 0, y0: 0, quiet: 0 };          // puntero: para que un temblor del mouse no destape los botones al grabar

const VOZ_SRC = '/*__VOZ__*/';                               // efectos + música (sin voz)
const TRK = [];                                              // pistas cargadas: { el, src }
const hasAudio = () => TRK.some(k => k.on);
function vozPlay(from, delay = 0) {
  clearTimeout(vozTimer); if (!hasAudio()) return;
  for (const k of TRK) if (k.on) k.el.pause();
  vozTimer = setTimeout(() => { for (const k of TRK) if (k.on) { try { k.el.currentTime = Math.max(0, from); const pr = k.el.play(); if (pr && pr.catch) pr.catch(() => {}); } catch (e) {} } }, delay * 1000);
}
function vozStop() { clearTimeout(vozTimer); for (const k of TRK) if (k.on) k.el.pause(); }

function setPlaying(v) { P.playing = v; document.body.classList.toggle('playing', v); }
function play(from = 0, preroll = 0.35) {                   // preroll: un instante de negro para arrancar la grabación limpio
  P.poster = false; $('replaylabel').textContent = 'Replay';
  P.ended = false; P.t = from; P.start = performance.now() + preroll * 1000 - from * 1000; setPlaying(true); document.body.classList.remove('peek');
  PTR.x0 = PTR.x; PTR.y0 = PTR.y; PTR.quiet = performance.now() + 1500;
  vozPlay(from, preroll);
}
function pause() {
  if (P.poster) return play();                              // en la portada, Espacio arranca desde el principio
  if (P.playing) { setPlaying(false); vozStop(); }
  else if (!P.ended) { P.start = performance.now() - P.t * 1000; setPlaying(true); vozPlay(P.t); }
  else play();
}
function seek(t) { setPlaying(false); vozStop(); P.ended = false; P.poster = false; P.t = clamp(t, 0, DUR); for (const k of TRK) if (k.on) { try { k.el.currentTime = P.t; } catch (e) {} } render(P.t); hud(); }
function hud() {                                             // tecla B: en qué tarjeta estamos y qué dice el locutor
  if (!P.hud) return;
  const t = P.t; let sg = SEGS[0][0]; for (const s of SEGS) if (t >= T[s[0]]) sg = s[0];
  let line = '—'; for (const k in VO) if (t >= VO[k].t && t < VO[k].t + VO[k].d) line = VO[k].say;
  const el = $('hud'); el.classList.toggle('on', line !== '—');
  el.innerHTML = `<b>${t.toFixed(3).padStart(6, '0')} s</b> / ${DUR.toFixed(2)}  f ${String(Math.round(t * FPS)).padStart(4, '0')}\ntarjeta <b>${sg}</b>  (+${(t - T[sg]).toFixed(2)} s)\nlocutor: ${line}`;
}
let lastKey = '';
function loop(now) {
  if (P.playing) {
    P.t = Math.max(0, (now - P.start) / 1000);
    for (const k of TRK) if (k.on && !k.el.paused && Math.abs(k.el.currentTime - P.t) > 0.12 && P.t > 0.3 && P.t < k.el.duration - 0.1) { try { k.el.currentTime = P.t; } catch (e) {} }   // si una pista se corre, se reengancha
    if (P.t >= DUR) { P.t = DUR; P.ended = true; setPlaying(false); vozStop(); if (recorder) setTimeout(() => recorder && recorder.state === 'recording' && recorder.stop(), 350); }
  }
  const gt = P.playing || P.ended ? now / 1000 : P.t;          // el grano sigue vivo sobre el último frame
  const key = P.t + '|' + Math.floor(gt * 30);
  if (key !== lastKey) { lastKey = key; render(P.t, gt); hud(); }
  requestAnimationFrame(loop);
}

/* Grabación directa del lienzo: sale a 1080×1920 reales aunque la ventana sea más chica (con las pistas que haya). */
let ac = null, acDest = null;
function audioTracks() {
  if (!hasAudio()) return [];
  try {
    if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); acDest = ac.createMediaStreamDestination(); }
    for (const k of TRK) if (k.on && !k.node) { k.node = ac.createMediaElementSource(k.el); k.node.connect(acDest); k.node.connect(ac.destination); }
    if (ac.state === 'suspended') ac.resume();
    return acDest.stream.getAudioTracks();
  } catch (e) { return []; }
}
function record() {
  if (recorder || !cv.captureStream || !window.MediaRecorder) return;
  const au = audioTracks();
  const kinds = au.length ? ['video/mp4;codecs=avc1.64002A,mp4a.40.2', 'video/mp4', 'video/webm;codecs=h264,opus', 'video/webm;codecs=vp9,opus', 'video/webm']
                          : ['video/mp4;codecs=avc1.64002A', 'video/mp4', 'video/webm;codecs=h264', 'video/webm;codecs=vp9', 'video/webm'];
  const mime = kinds.find(m => MediaRecorder.isTypeSupported(m)); if (!mime) return;
  const chunks = [], vs = cv.captureStream(FPS), stream = new MediaStream([...vs.getVideoTracks(), ...au]);
  recorder = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 24e6, audioBitsPerSecond: 192e3 });
  recorder.ondataavailable = e => e.data.size && chunks.push(e.data);
  recorder.onstop = () => {
    const blob = new Blob(chunks, { type: mime.split(';')[0] }), a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'gridd-tu-2026.' + (mime.includes('mp4') ? 'mp4' : 'webm'); a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000); vs.getTracks().forEach(tr => tr.stop()); recorder = null; $('recdot').hidden = true;
  };
  $('recdot').hidden = false; recorder.start(); play(0, 0.5);
}

function boot() {
  init();
  const bed = { el: $('bed'), on: false }, voz = { el: $('voz'), on: false }; TRK.push(bed, voz);
  if (VOZ_SRC.length > 20) { bed.el.src = VOZ_SRC; bed.on = true; }
  $('replay').addEventListener('click', () => play());
  $('rec').addEventListener('click', record);
  if (!cv.captureStream || !window.MediaRecorder) $('rec').hidden = true;
  $('vozbtn').addEventListener('click', () => $('vozfile').click());
  $('vozfile').addEventListener('change', e => {              // la voz del locutor (toma A): arranca en el segundo 0, sobre los efectos
    const f = e.target.files && e.target.files[0]; if (!f) return;
    if (voz.el.src && voz.el.src.startsWith('blob:')) URL.revokeObjectURL(voz.el.src);
    voz.el.src = URL.createObjectURL(f); voz.on = true; $('vozlabel').textContent = f.name.length > 22 ? f.name.slice(0, 20) + '…' : f.name; play();
  });
  const peek = () => { document.body.classList.add('peek'); clearTimeout(peekTimer); peekTimer = setTimeout(() => document.body.classList.remove('peek'), 1400); };
  addEventListener('mousemove', e => {
    PTR.x = e.clientX; PTR.y = e.clientY;
    if (performance.now() < PTR.quiet && Math.hypot(PTR.x - PTR.x0, PTR.y - PTR.y0) < 60) return;
    if (e.clientY > innerHeight * 0.74) peek();
  });
  addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') peek(); });
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key.toLowerCase();
    if (k === 'r') play();
    else if (k === ' ') { e.preventDefault(); pause(); }
    else if (k === 'arrowright' || k === 'arrowleft') { e.preventDefault(); seek(Math.round(P.t * FPS + (k === 'arrowright' ? 1 : -1) * (e.shiftKey ? 10 : 1)) / FPS); }
    else if (k === 'g') $('guides').hidden = !$('guides').hidden;
    else if (k === 'b') { P.hud = !P.hud; $('hud').hidden = !P.hud; hud(); }
    else if (k === 'h') document.body.classList.toggle('noui');
    else if (k === 'f') { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen && document.documentElement.requestFullscreen(); }
  });
  if (qs.has('guides')) $('guides').hidden = false;
  if (qs.has('hud')) { P.hud = true; $('hud').hidden = false; }
  if (qs.has('noui')) document.body.classList.add('noui');
  window.GRIDD = { ready: true, seek, play, pause, render, T, D, VO, DUR, FPS, X: soundCues() };
  const calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (qs.has('t')) seek(parseFloat(qs.get('t')) || 0);
  else if (calm) { seek(DUR); P.ended = true; }
  else if (bed.on) {                                         // con audio: si el navegador no deja sonar sin un clic, espera en la portada
    const vol = bed.el.volume; bed.el.volume = 0; let pr = null; try { pr = bed.el.play(); } catch (e) {}
    const go = ok => { bed.el.pause(); bed.el.volume = vol; try { bed.el.currentTime = 0; } catch (e) {} if (ok) play(0, 0.25); else { seek(3.9); P.poster = true; $('replaylabel').textContent = 'Reproducir'; } };
    if (pr && pr.then) pr.then(() => go(true), () => go(false)); else go(false);
  } else play(0, 0.25);
  requestAnimationFrame(loop);
}
const loadFonts = () => document.fonts && document.fonts.load
  ? Promise.race([Promise.all([document.fonts.load(FD(64), 'GRÍD¿?'), document.fonts.load(FU(32), 'gridd.app')]), new Promise(r => setTimeout(r, 2500))])
  : Promise.resolve();
const domReady = new Promise(r => document.readyState === 'loading' ? addEventListener('DOMContentLoaded', r, { once: true }) : r());
domReady.then(loadFonts).then(boot, boot);
