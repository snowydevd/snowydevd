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
  useScreen(c, cam); snow(c, t, prog(t, T.xmas, T.xmas + 0.4));
  drawLayers(c, t, cam);
  if (t >= T.fin - 0.15) { useScreen(c, cam); bandClip(c, bandY(t, T.fin) + BAND, H + 200, () => endCard(c, t)); }
  useScreen(c); for (const L of LAYERS) if (L.a > 0) wipe(c, t, L.a); wipe(c, t, T.fin);
  if (impactAt(t)) impactFx(c);
  post(c, t, grainT);
}

function buildCam() {                                 // la grilla sube despacio; en el regalo, zoom al autito
  const z = { x: 610, y: 1110, z: 2.3 };
  camKey(0, 540, 960, 1); camKey(K_.zoom, 540, 960 + (K_.zoom / DUR) * 300, 1, x => x);
  camKey(K_.zoom + 0.35, z.x, z.y, z.z, E.outExpo); camKey(K_.zoomOut, z.x + 6, z.y - 4, z.z * 1.04, x => x);
  camKey(K_.zoomOut + 0.35, 540, 960 + ((K_.zoomOut + 0.35) / DUR) * 300, 1, E.inOutCubic); camKey(DUR, 540, 1260, 1, x => x); camKey(DUR + 1, 540, 1260, 1);
  // [SFX] golpes y destellos
  for (const g of TAGS) shake(g.tIn + 0.5, 4);
  shake(K_.low, 6); shake(K_.auto + 0.34, 16); impact(K_.auto + 0.34, 0.05); shake(K_.noCar, 5);
  flash(T.xmas + 0.05, 14, 0.3); shake(K_.land, 7); flash(K_.open + 0.05, 12, 0.35); shake(K_.tiny, 4);
  shake(K_.tag5 + 0.5, 5); flash(K_.tag5 + 0.5, 16, 0.2);
  const e = TE(); shake(e.t0, 7); shake(e.tC, 5);
}
/* Momentos internos, para sincronizar el audio (tools/export_events.js los guarda en vo_talle/eventos.json) */
function soundCues() { return { K_, TE: TE(), VOICE, TAGS: TAGS.map(g => [g.tIn, g.tOut]), wipes: [...LAYERS.filter(L => L.a > 0).map(L => L.a), T.fin] }; }

/* ══════════════════════════════════════════════════════════════════════════════════════
   INICIO
   ══════════════════════════════════════════════════════════════════════════════════════ */
function init() {
  M.font = FD(200); const mh = M.measureText('H'); CAP = (mh.actualBoundingBoxAscent || 140) / 200;
  buildSubs();
  A.gtTag = sprCar('gt', 0.5); A.toy = sprCar('super', 0.11);
  A.wmTag = wmGeom(64);
  WM = wmGeom(240 / CAP); let fs = 100; while (tw(CTA.txt, FD(fs)) > (WM.inkR - WM.inkL) - 84) fs--; CTA.size = fs;
  buildCam(); buildPost();
}

/* ══════════════════════════════════════════════════════════════════════════════════════
   REPRODUCTOR
   Dos pistas que arrancan en el segundo 0: la de efectos y música (incrustada, si se armó con audio)
   y un audio propio (voz o canción) que se suma con «Sumar audio». Suenan juntas y «Grabar video» graba las dos.
   ══════════════════════════════════════════════════════════════════════════════════════ */
const $ = id => document.getElementById(id);
const P = { t: 0, playing: false, start: 0, ended: false, hud: false, poster: false };
let peekTimer = 0, recorder = null, vozTimer = 0;
const PTR = { x: 0, y: 0, x0: 0, y0: 0, quiet: 0 };          // puntero: para que un temblor del mouse no destape los botones al grabar

const VOZ_SRC = '/*__VOZ__*/';                               // efectos + música (sin voz)
const TRK = [];                                              // pistas cargadas: { el, on, off } (off = segundo del video en que arranca)
const OFFS = typeof SANTA0 !== 'undefined' ? [0, SANTA0] : [0, 0];   // «Sumar audio» con dos archivos: el más largo en 0, el más corto acá
const hasAudio = () => TRK.some(k => k.on);
function vozPlay(from, delay = 0) {
  clearTimeout(vozTimer); if (!hasAudio()) return;
  for (const k of TRK) if (k.on) k.el.pause();
  const go = k => { try { const pr = k.el.play(); if (pr && pr.catch) pr.catch(() => {}); } catch (e) {} };
  vozTimer = setTimeout(() => { for (const k of TRK) if (k.on) { const s0 = from - (k.off || 0); try { k.el.currentTime = Math.max(0, s0); } catch (e) {} if (s0 >= 0) go(k); else k.wait = setTimeout(() => go(k), -s0 * 1000); } }, delay * 1000);
}
function vozStop() { clearTimeout(vozTimer); for (const k of TRK) { clearTimeout(k.wait); if (k.on) k.el.pause(); } }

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
function seek(t) { setPlaying(false); vozStop(); P.ended = false; P.poster = false; P.t = clamp(t, 0, DUR); for (const k of TRK) if (k.on) { try { k.el.currentTime = Math.max(0, P.t - (k.off || 0)); } catch (e) {} } render(P.t); hud(); }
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
    for (const k of TRK) { const lt = P.t - (k.off || 0); if (k.on && !k.el.paused && Math.abs(k.el.currentTime - lt) > 0.12 && lt > 0.3 && lt < k.el.duration - 0.1) { try { k.el.currentTime = lt; } catch (e) {} } }   // si una pista se corre, se reengancha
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
    for (const k of TRK) if (k.on && !k.el._node) { k.el._node = ac.createMediaElementSource(k.el); k.el._node.connect(acDest); k.el._node.connect(ac.destination); }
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
    a.href = URL.createObjectURL(blob); a.download = 'gridd-papa-noel.' + (mime.includes('mp4') ? 'mp4' : 'webm'); a.click();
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
  $('vozfile').multiple = true;
  $('vozfile').addEventListener('change', async e => {        // audio propio (voz o canción). Con dos archivos: el más largo arranca en 0 y el más corto en OFFS[1]
    const fs = [...(e.target.files || [])].slice(0, 2); if (!fs.length) return;
    for (const k of TRK.splice(1)) { k.el.pause(); if (k.el.src.startsWith('blob:')) URL.revokeObjectURL(k.el.src); }
    const els = await Promise.all(fs.map(f => new Promise(r => { const el = fs.length > 1 ? new Audio() : $('voz'); el.preload = 'auto'; el.src = URL.createObjectURL(f);
      el.onloadedmetadata = () => r({ el, f, d: el.duration || 0 }); el.onerror = () => r({ el, f, d: 0 }); })));
    els.sort((a, b) => b.d - a.d).forEach((x, i) => TRK.push({ el: x.el, on: true, off: OFFS[i] || 0 }));
    const nm = fs.length > 1 ? fs.length + ' audios' : fs[0].name; $('vozlabel').textContent = nm.length > 22 ? nm.slice(0, 20) + '…' : nm; play();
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
  window.GRIDD = { ready: true, seek, play, pause, render, T, D, VO, DUR, FPS, X: soundCues(), trk: () => TRK.map(k => ({ on: k.on, off: k.off || 0, t: +k.el.currentTime.toFixed(2), paused: k.el.paused, d: +(k.el.duration || 0).toFixed(2) })) };
  const calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (qs.has('t')) seek(parseFloat(qs.get('t')) || 0);
  else if (calm) { seek(DUR); P.ended = true; }
  else if (bed.on) {                                         // con audio: si el navegador no deja sonar sin un clic, espera en la portada
    const vol = bed.el.volume; bed.el.volume = 0; let pr = null; try { pr = bed.el.play(); } catch (e) {}
    const go = ok => { bed.el.pause(); bed.el.volume = vol; try { bed.el.currentTime = 0; } catch (e) {} if (ok) play(0, 0.25); else { seek(2.0); P.poster = true; $('replaylabel').textContent = 'Reproducir'; } };
    if (pr && pr.then) pr.then(() => go(true), () => go(false)); else go(false);
  } else play(0, 0.25);
  requestAnimationFrame(loop);
}
const loadFonts = () => document.fonts && document.fonts.load
  ? Promise.race([Promise.all([document.fonts.load(FD(64), 'GRÍD¿?'), document.fonts.load(FU(32), 'gridd.app')]), new Promise(r => setTimeout(r, 2500))])
  : Promise.resolve();
const domReady = new Promise(r => document.readyState === 'loading' ? addEventListener('DOMContentLoaded', r, { once: true }) : r());
domReady.then(loadFonts).then(boot, boot);
