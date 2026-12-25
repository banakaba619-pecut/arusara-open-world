/* Mode jalan kaki v3: kapten turun ke pulau, berjalan, lalu naik perahu lagi.
   Satu dunia, dua moda jelajah eksplisit: SAILING <-> ON FOOT (tombol F). */
'use strict';
ARU.nearestIsland = function (x, y) {
  let best = null, bd = 1e9;
  for (const isl of ARU.ISLANDS) {
    const d = Math.hypot(x - isl.x, y - isl.y);
    if (d < bd) { bd = d; best = isl; }
  }
  return { isl: best, d: bd };
};
/* Turun ke darat hanya bila perahu sandar dekat pulau; kapten mendarat di pantai. */
ARU.stepAshore = function () {
  if (S.mode === 'walk') return ARU.boardBoat();
  const near = ARU.nearestIsland(S.boat.x, S.boat.y);
  if (!near.isl || near.d > near.isl.r + 190) {
    toast('🚶 Terlalu jauh dari daratan — sandarkan perahu dekat pulau, lalu tekan F untuk turun berjalan.');
    return false;
  }
  const isl = near.isl;
  const a = Math.atan2(S.boat.y - isl.y, S.boat.x - isl.x);
  S.captain.x = isl.x + Math.cos(a) * isl.r * 0.72;
  S.captain.y = isl.y + Math.sin(a) * isl.r * 0.62;
  S.captain.ang = a + Math.PI;
  S.captain.island = isl.id;
  S.mode = 'walk';
  S.boat.vx = S.boat.vy = 0;
  S.target = null;
  dismissCover();
  toast('🚶 ON FOOT di ' + isl.name + ' — WASD berjalan, dekati mercusuar untuk menyalakannya, F di dekat perahu untuk berlayar lagi.');
  ARU.audio.splash();
  save();
  return true;
};
/* Naik perahu lagi hanya bila kapten dekat perahu yang terparkir. */
ARU.boardBoat = function () {
  const d = Math.hypot(S.captain.x - S.boat.x, S.captain.y - S.boat.y);
  if (d > 230) {
    toast('⛵ Perahu terparkir ' + Math.round(d / 4) + ' m dari sini — jalan kembali ke pantai dekat perahu, lalu tekan F.');
    return false;
  }
  S.mode = 'sail';
  S.captain.island = null;
  S.target = null;
  toast('⛵ SAILING lagi — 6 rute pasang surut menunggu. F untuk turun di pulau berikutnya.');
  ARU.audio.splash();
  save();
  return true;
};
ARU.toggleWalk = function () {
  return S.mode === 'walk' ? ARU.boardBoat() : ARU.stepAshore();
};
/* Gerak kapten di darat: cepat, terkurung di elips pulau, kamera mengikuti. */
ARU.walkStep = function (dt) {
  const c = S.captain, k = S.keys;
  let ax = (k.d || k.arrowright ? 1 : 0) - (k.a || k.arrowleft ? 1 : 0);
  let ay = (k.s || k.arrowdown ? 1 : 0) - (k.w || k.arrowup ? 1 : 0);
  if (S.target) {
    const dx = S.target.x - c.x, dy = S.target.y - c.y, d = Math.hypot(dx, dy);
    if (d < 18) S.target = null; else { ax = dx / d; ay = dy / d; }
  }
  const len = Math.hypot(ax, ay) || 1;
  const speed = k.shift ? 265 : 185;
  c.moving = !!(ax || ay);
  if (c.moving) {
    c.x += ax / len * speed * dt;
    c.y += ay / len * speed * dt;
    c.ang = Math.atan2(ay, ax);
    c.walkPhase += dt * 11;
    dismissCover();
  }
  c.stamina = Math.min(100, c.stamina + dt * 6);
  const isl = ARU.islandById(c.island) || ARU.nearestIsland(c.x, c.y).isl;
  if (isl) { /* tetap di darat: elips pulau 0.94 x 0.82 radius */
    const nx = (c.x - isl.x) / (isl.r * 0.94), ny = (c.y - isl.y) / (isl.r * 0.82);
    const q = nx * nx + ny * ny;
    if (q > 1) {
      const s = 1 / Math.sqrt(q);
      c.x = isl.x + (c.x - isl.x) * s;
      c.y = isl.y + (c.y - isl.y) * s;
    }
    c.island = isl.id;
    S.nearIsland = isl;
  }
  /* mercusuar menyala saat kapten mendekat di darat (juga dari perahu) */
  for (const L of ARU.LIGHTHOUSES) {
    if (!S.lit.has(L.id) && Math.hypot(c.x - L.x, c.y - L.y) < 280) {
      S.lit.add(L.id); addXp(20);
      ARU.audio.bell(); save();
      if (S.lit.size === 27) ARU.startFestival();
      else toast('🗼 ' + L.name + ' menyala dari darat! ' + S.lit.size + '/27 mercusuar');
    }
  }
  S.cam.x += (c.x - S.cam.x) * Math.min(1, dt * 3.6);
  S.cam.y += (c.y - S.cam.y) * Math.min(1, dt * 3.6);
};
/* Kapten besar terbaca: badan, kaki melangkah, topi, ransel, bayangan kontak. */
ARU.captainDraw = function (ctx, c, t, scale) {
  const s = scale || 1.55;
  ctx.save();
  ctx.translate(c.x, c.y);
  ctx.fillStyle = 'rgba(20,50,30,.35)';
  ctx.beginPath(); ctx.ellipse(0, 4, 17 * s, 6 * s, 0, 0, 7); ctx.fill();
  ctx.scale(s, s);
  const step = c.moving ? Math.sin(c.walkPhase) : 0;
  const bob = c.moving ? Math.abs(Math.sin(c.walkPhase)) * -2.2 : Math.sin(t * 2.2) * 0.8;
  ctx.translate(0, bob);
  ctx.lineCap = 'round';
  /* kaki melangkah bergantian, sol menapak garis tanah */
  ctx.strokeStyle = '#274b73'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(-3, -12); ctx.lineTo(-4 + step * 7, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(3, -12); ctx.lineTo(4 - step * 7, 0); ctx.stroke();
  ctx.fillStyle = '#5d3410';
  ctx.beginPath(); ctx.ellipse(-4 + step * 7, 1, 5, 2.6, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(4 - step * 7, 1, 5, 2.6, 0, 0, 7); ctx.fill();
  /* ransel + badan jaket teal menyatu bahu */
  ctx.fillStyle = '#f28c13';
  ctx.beginPath(); ctx.roundRect(-13, -31, 9, 17, 4); ctx.fill();
  ctx.fillStyle = '#0a7d8f';
  ctx.beginPath(); ctx.roundRect(-8, -34, 16, 24, 7); ctx.fill();
  ctx.fillStyle = '#ffd34d'; ctx.fillRect(-8, -18, 16, 4);
  /* lengan berayun berlawanan kaki */
  ctx.strokeStyle = '#0a7d8f'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(-7, -29); ctx.lineTo(-12 - step * 5, -15); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(7, -29); ctx.lineTo(12 + step * 5, -15); ctx.stroke();
  ctx.fillStyle = '#f2b183';
  ctx.beginPath(); ctx.arc(-12 - step * 5, -14, 3.6, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(12 + step * 5, -14, 3.6, 0, 7); ctx.fill();
  if (S.mode === 'glide') { /* sayap layangan raksasa + tali kendali */
    ctx.fillStyle = '#e0455a';
    ctx.beginPath(); ctx.moveTo(-46, -58); ctx.quadraticCurveTo(0, -78, 46, -58);
    ctx.quadraticCurveTo(22, -48, 0, -52); ctx.quadraticCurveTo(-22, -48, -46, -58); ctx.fill();
    ctx.fillStyle = '#ffd34d';
    ctx.beginPath(); ctx.moveTo(-46, -58); ctx.quadraticCurveTo(0, -78, 46, -58);
    ctx.quadraticCurveTo(0, -66, -46, -58); ctx.fill();
    ctx.strokeStyle = '#fff3c4'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(-40, -56); ctx.lineTo(-12, -16);
    ctx.moveTo(40, -56); ctx.lineTo(12, -16); ctx.stroke();
  }
  /* kepala + topi kapten merah */
  ctx.beginPath(); ctx.arc(0, -43, 10, 0, 7); ctx.fill();
  ctx.fillStyle = '#e0455a';
  ctx.beginPath(); ctx.arc(0, -46, 10.6, Math.PI, 0); ctx.fill();
  ctx.fillRect(-13, -47.5, 26, 4);
  ctx.fillStyle = '#22303a';
  ctx.beginPath(); ctx.arc(-3.4, -43, 1.5, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(3.6, -43, 1.5, 0, 7); ctx.fill();
  ctx.strokeStyle = '#8a4a21'; ctx.lineWidth = 1.7;
  ctx.beginPath(); ctx.arc(0, -39.5, 4.2, 0.25, Math.PI - 0.25); ctx.stroke();
  ctx.restore();
};
/* Mode ketiga v5: GLIDE layangan angin (G) — terbang cepat antar pulau,
   stamina terbatas, mendarat di pulau mana pun. Walk · Sail · Glide. */
ARU.toggleGlide = function () {
  if (S.mode === 'glide') return ARU.landGlide();
  if (S.mode !== 'walk') {
    toast('🪁 Layangan hanya bisa lepas landas dari darat — tekan F turun ke pulau, lalu G untuk glide.');
    return false;
  }
  if (S.captain.stamina < 20) { toast('🪁 Stamina layangan habis — berjalan di darat untuk memulihkannya.'); return false; }
  S.mode = 'glide'; S.target = null; dismissCover();
  toast('🪁 GLIDING! WASD mengemudi layangan, G mendarat di pulau. Stamina ' + Math.round(S.captain.stamina) + '/100');
  ARU.audio.bell(); save();
  return true;
};
ARU.landGlide = function () {
  const near = ARU.nearestIsland(S.captain.x, S.captain.y);
  if (!near.isl || near.d > near.isl.r * 1.05) {
    toast('🪁 Di bawahmu laut — glide ke atas pulau dulu, lalu G untuk mendarat.');
    return false;
  }
  S.mode = 'walk'; S.captain.island = near.isl.id; S.target = null;
  toast('🚶 Mendarat di ' + near.isl.name + ' — ON FOOT lagi. F di pantai untuk berlayar, G untuk glide.');
  ARU.audio.splash(); save();
  return true;
};
ARU.glideStep = function (dt) {
  const c = S.captain, k = S.keys;
  let ax = (k.d || k.arrowright ? 1 : 0) - (k.a || k.arrowleft ? 1 : 0);
  let ay = (k.s || k.arrowdown ? 1 : 0) - (k.w || k.arrowup ? 1 : 0);
  if (S.target) {
    const dx = S.target.x - c.x, dy = S.target.y - c.y, d = Math.hypot(dx, dy);
    if (d < 24) S.target = null; else { ax = dx / d; ay = dy / d; }
  }
  c.moving = !!(ax || ay);
  const len = Math.hypot(ax, ay) || 1, speed = 430;
  if (c.moving) {
    c.x = Math.max(60, Math.min(ARU.WORLD.w - 60, c.x + ax / len * speed * dt));
    c.y = Math.max(60, Math.min(ARU.WORLD.h - 60, c.y + ay / len * speed * dt));
    c.ang = Math.atan2(ay, ax); c.walkPhase += dt * 6;
  }
  c.stamina = Math.max(0, c.stamina - dt * 3.2);
  if (c.stamina <= 0) {
    const near = ARU.nearestIsland(c.x, c.y);
    if (near.d <= near.isl.r * 1.05) ARU.landGlide();
    else { /* jatuh ke laut dekat perahu: kembali berlayar, tanpa hukuman mati */
      S.mode = 'sail'; S.boat.x = c.x; S.boat.y = c.y;
      toast('🪁 Stamina habis — kapten mendarat di perahu. SAILING lagi!');
    }
  }
  for (const L of ARU.LIGHTHOUSES) {
    if (!S.lit.has(L.id) && Math.hypot(c.x - L.x, c.y - L.y) < 200) {
      S.lit.add(L.id); addXp(20); ARU.audio.bell(); save();
      if (S.lit.size === 27) ARU.startFestival();
      else toast('🗼 ' + L.name + ' menyala dari udara! ' + S.lit.size + '/27 mercusuar');
    }
  }
  const near = ARU.nearestIsland(c.x, c.y);
  S.nearIsland = near.d < near.isl.r + 165 ? near.isl : null;
  S.cam.x += (c.x - S.cam.x) * Math.min(1, dt * 3.6);
  S.cam.y += (c.y - S.cam.y) * Math.min(1, dt * 3.6);
};
