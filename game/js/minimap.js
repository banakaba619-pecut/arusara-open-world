/* Peta dunia berlabel — besar di cover hero, ringkas saat bermain.
   Kanvas internal 528×358; semua ukuran diskala dari lebar kanvas. */
'use strict';
ARU.renderMinimap = function (ctx, S) {
  const W = ctx.canvas.width, H = ctx.canvas.height, k = W / 264;
  const sx = W / ARU.WORLD.w, sy = H / ARU.WORLD.h;
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#0d77a8'); g.addColorStop(1, '#084a73');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(190,240,255,.4)'; ctx.lineWidth = 1.4 * k; ctx.setLineDash([2 * k, 5 * k]);
  for (const [a, b] of ARU.DEEP_ROUTES) {
    const A = ARU.islandById(a), B = ARU.islandById(b);
    ctx.beginPath(); ctx.moveTo(A.x * sx, A.y * sy); ctx.lineTo(B.x * sx, B.y * sy); ctx.stroke();
  }
  ctx.strokeStyle = S.tide.open ? '#5eead4' : '#ff5d5d'; ctx.lineWidth = 2.6 * k; ctx.setLineDash([5 * k, 4 * k]);
  for (const s of ARU.SHALLOWS) { ctx.beginPath(); ctx.moveTo(s.x1 * sx, s.y1 * sy); ctx.lineTo(s.x2 * sx, s.y2 * sy); ctx.stroke(); }
  ctx.setLineDash([]);
  for (const isl of ARU.ISLANDS) {
    ctx.fillStyle = isl.sand; ctx.beginPath(); ctx.arc(isl.x * sx, isl.y * sy, isl.r * sx, 0, 7); ctx.fill();
    ctx.fillStyle = isl.grass; ctx.beginPath(); ctx.arc(isl.x * sx, isl.y * sy, isl.r * sx * 0.72, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '900 ' + (10.5 * k) + 'px "Segoe UI",sans-serif'; ctx.textAlign = 'center';
    ctx.shadowColor = '#000'; ctx.shadowBlur = 3 * k;
    ctx.fillText(isl.name, isl.x * sx, isl.y * sy + 3.5 * k); ctx.shadowBlur = 0;
  }
  for (const L of ARU.LIGHTHOUSES) {
    ctx.fillStyle = S.lit.has(L.id) ? '#ffe66d' : '#ff5d5d';
    ctx.beginPath(); ctx.arc(L.x * sx, L.y * sy, 2.7 * k, 0, 7); ctx.fill();
  }
  /* bahaya di peta: segitiga karang + lingkaran pusaran */
  for (const r of ARU.REEFS) {
    ctx.fillStyle = '#ff5d7d'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.1 * k;
    ctx.beginPath();
    ctx.moveTo(r.x * sx, r.y * sy - 6 * k); ctx.lineTo(r.x * sx - 5.5 * k, r.y * sy + 4.5 * k);
    ctx.lineTo(r.x * sx + 5.5 * k, r.y * sy + 4.5 * k); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  for (const p of ARU.WHIRLPOOLS) {
    ctx.strokeStyle = '#c4b5fd'; ctx.lineWidth = 2.2 * k;
    ctx.beginPath(); ctx.arc(p.x * sx, p.y * sy, 6.5 * k, 0, 5.2); ctx.stroke();
    ctx.fillStyle = '#e9e4ff'; ctx.beginPath(); ctx.arc(p.x * sx, p.y * sy, 1.8 * k, 0, 7); ctx.fill();
  }
  if (S.quest && S.quest.stage !== 'offer') {
    const tgt = ARU.islandById(S.quest.stage === 'pickup' ? S.quest.from : S.quest.to);
    ctx.fillStyle = '#ffd34d'; ctx.strokeStyle = '#8a5a00'; ctx.lineWidth = 1.4 * k;
    ctx.beginPath(); ctx.arc(tgt.x * sx, tgt.y * sy - 13 * k, 8 * k, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#4a2a00'; ctx.font = '900 ' + (11 * k) + 'px sans-serif';
    ctx.fillText('!', tgt.x * sx, tgt.y * sy - 9 * k);
  }
  ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 1.4 * k;
  const vw = (S.viewW / S.cam.scale) * sx, vh = (S.viewH / S.cam.scale) * sy;
  ctx.strokeRect(S.cam.x * sx - vw / 2, S.cam.y * sy - vh / 2, vw, vh);
  ctx.save(); ctx.translate(S.boat.x * sx, S.boat.y * sy); ctx.rotate(S.boat.ang); ctx.scale(k, k);
  ctx.fillStyle = '#fff'; ctx.strokeStyle = '#f28c13'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(8, 0); ctx.lineTo(-6, -5); ctx.lineTo(-3, 0); ctx.lineTo(-6, 5); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
};
