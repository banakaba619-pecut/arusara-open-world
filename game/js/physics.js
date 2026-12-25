/* Fisika & dunia: gerak perahu, tabrakan, mercusuar, NPC, kamera. */
'use strict';
function segDist(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1, dy = y2 - y1, L2 = dx * dx + dy * dy;
  let f = L2 ? ((px - x1) * dx + (py - y1) * dy) / L2 : 0;
  f = Math.max(0, Math.min(1, f));
  return { d: Math.hypot(px - (x1 + dx * f), py - (y1 + dy * f)), x: x1 + dx * f, y: y1 + dy * f };
}
let blockedToastAt = -99;
function step(dt) {
  S.t += dt;
  S.tide = ARU.tideAt(S.t); S.dayInfo = ARU.dayAt(S.t); S.weather = ARU.weatherAt(S.t);
  if (S.mode === 'walk' || S.mode === 'glide') { /* darat/udara: kapten aktif, perahu terparkir */
    if (S.mode === 'glide') ARU.glideStep(dt); else ARU.walkStep(dt);
    checkQuestDock();
    ARU.festivalStep(dt);
    for (const n of S.npcs) {
      n.f += n.dir * n.speed * dt;
      if (n.f > 1) { n.f = 1; n.dir = -1; } if (n.f < 0) { n.f = 0; n.dir = 1; }
      const A = ARU.islandById(n.a), B = ARU.islandById(n.b), px = n.x, py = n.y;
      n.x = A.x + (B.x - A.x) * n.f; n.y = A.y + (B.y - A.y) * n.f - Math.sin(n.f * Math.PI) * 80;
      if (px) n.ang = Math.atan2(n.y - py, n.x - px);
    }
    for (const bd of S.birds) {
      const a = S.t * bd.sp + bd.phase;
      bd.x = bd.cx + Math.cos(a) * bd.r; bd.y = bd.cy + Math.sin(a) * bd.r * 0.45;
    }
    return;
  }
  const b = S.boat, k = S.keys;
  let ax = (k.d || k.arrowright ? 1 : 0) - (k.a || k.arrowleft ? 1 : 0);
  let ay = (k.s || k.arrowdown ? 1 : 0) - (k.w || k.arrowup ? 1 : 0);
  if (ax || ay) { S.target = null; dismissCover(); }
  if (S.target) {
    const dx = S.target.x - b.x, dy = S.target.y - b.y, d = Math.hypot(dx, dy);
    if (d < 26) S.target = null; else { ax = dx / d; ay = dy / d; }
  }
  const boost = k.shift ? 1.55 : 1, ACC = 340 * boost;
  b.vx += ax * ACC * dt; b.vy += ay * ACC * dt;
  b.vx += S.weather.wind * dt * 0.55; /* angin mendorong perahu */
  const drag = Math.exp(-1.15 * dt);
  b.vx *= drag; b.vy *= drag;
  ARU.hazardStep(dt); /* karang + pusaran (sebelum clamp kecepatan) */
  const sp = Math.hypot(b.vx, b.vy), MAX = 255 * boost;
  if (sp > MAX) { b.vx *= MAX / sp; b.vy *= MAX / sp; }
  if (sp > 14) b.ang = Math.atan2(b.vy, b.vx);
  b.x += b.vx * dt; b.y += b.vy * dt;
  b.x = Math.max(60, Math.min(ARU.WORLD.w - 60, b.x));
  b.y = Math.max(60, Math.min(ARU.WORLD.h - 60, b.y));
  for (const isl of ARU.ISLANDS) { /* tabrakan pulau */
    const nx = (b.x - isl.x) / (isl.r * 1.04), ny = (b.y - isl.y) / (isl.r * 0.88);
    const q = nx * nx + ny * ny;
    if (q < 1 && q > 0.0001) {
      const s = 1 / Math.sqrt(q);
      b.x = isl.x + (b.x - isl.x) * s; b.y = isl.y + (b.y - isl.y) * s;
      b.vx *= 0.4; b.vy *= 0.4;
    }
  }
  if (!S.tide.open) { /* gundukan pasir surut menutup rute dangkal */
    for (const s of ARU.SHALLOWS) {
      const r = segDist(b.x, b.y, s.x1, s.y1, s.x2, s.y2);
      if (r.d < 52 && r.d > 0.01) {
        b.x = r.x + (b.x - r.x) / r.d * 52; b.y = r.y + (b.y - r.y) / r.d * 52;
        if (S.t - blockedToastAt > 6) {
          blockedToastAt = S.t;
          toast('⛔ Rute dangkal ' + ARU.islandById(s.a).name + '–' + ARU.islandById(s.b).name +
            ' tertutup gundukan pasir. ' + S.tide.nextWhat + ' dalam ' + ARU.fmtClock(S.tide.nextIn) + ' — atau putar lewat laut dalam!');
        }
      }
    }
  }
  for (const L of ARU.LIGHTHOUSES) { /* nyalakan mercusuar saat mendekat */
    if (!S.lit.has(L.id) && Math.hypot(b.x - L.x, b.y - L.y) < 86) {
      S.lit.add(L.id); addXp(20);
      ARU.audio.bell(); save();
      if (S.lit.size === 27) ARU.startFestival();
      else toast('🗼 ' + L.name + ' menyala! ' + S.lit.size + '/27 mercusuar');
    }
  }
  S.nearIsland = null;
  for (const isl of ARU.ISLANDS)
    if (Math.hypot(b.x - isl.x, b.y - isl.y) < isl.r + 165) { S.nearIsland = isl; break; }
  checkQuestDock();
  ARU.festivalStep(dt);
  for (const n of S.npcs) {
    n.f += n.dir * n.speed * dt;
    if (n.f > 1) { n.f = 1; n.dir = -1; } if (n.f < 0) { n.f = 0; n.dir = 1; }
    const A = ARU.islandById(n.a), B = ARU.islandById(n.b), px = n.x, py = n.y;
    n.x = A.x + (B.x - A.x) * n.f; n.y = A.y + (B.y - A.y) * n.f - Math.sin(n.f * Math.PI) * 80;
    if (px) n.ang = Math.atan2(n.y - py, n.x - px);
  }
  for (const bd of S.birds) {
    const a = S.t * bd.sp + bd.phase;
    bd.x = bd.cx + Math.cos(a) * bd.r; bd.y = bd.cy + Math.sin(a) * bd.r * 0.45;
  }
  if (sp > 40 && Math.random() < 0.75) S.wake.push({ x: b.x - Math.cos(b.ang) * 34, y: b.y - Math.sin(b.ang) * 34 + 8, r: 9, life: 1 });
  S.wake = S.wake.filter(w => (w.life -= dt * 0.85) > 0);
  S.wake.forEach(w => w.r += dt * 26);
  /* cover hero: perahu digeser ke celah tengah antara panel & peta */
  const heroOff = !S.started ? Math.min(110, S.viewW * 0.075) / S.cam.scale : 0;
  S.cam.x += (b.x - heroOff - S.cam.x) * Math.min(1, dt * 3.2);
  S.cam.y += (b.y - heroOff * 0.3 - S.cam.y) * Math.min(1, dt * 3.2);
}
