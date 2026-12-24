/* Gambar daratan: bentuk pulau, label, pohon, rumah, landmark. */
'use strict';
ARU.blobCache = {};
ARU.blob = function (isl) {
  if (ARU.blobCache[isl.id]) return ARU.blobCache[isl.id];
  const rnd = ARU.rng(ARU.hash(isl.id) ^ ARU.SEED), pts = [];
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2, d = isl.r * (0.86 + rnd() * 0.24);
    pts.push([isl.x + Math.cos(a) * d, isl.y + Math.sin(a) * d * 0.84]);
  }
  return (ARU.blobCache[isl.id] = pts);
};
function pathBlob(ctx, pts) {
  ctx.beginPath();
  pts.forEach((p, i) => {
    if (i === 0) ctx.moveTo(p[0], p[1]);
    else { const q = pts[i - 1]; ctx.quadraticCurveTo(q[0], q[1], (q[0] + p[0]) / 2, (q[1] + p[1]) / 2); }
  });
  ctx.closePath();
}
function label(ctx, x, y, title, sub, dark) {
  ctx.save(); ctx.textAlign = 'center';
  ctx.font = '900 25px "Segoe UI",system-ui,sans-serif';
  const w = Math.max(ctx.measureText(title).width, sub ? ctx.measureText(sub).width * 0.72 : 0) + 26;
  ctx.fillStyle = dark > 0.5 ? 'rgba(3,25,44,.82)' : 'rgba(4,42,64,.78)';
  ctx.strokeStyle = 'rgba(255,211,77,.75)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.roundRect(x - w / 2, y - 24, w, sub ? 52 : 36, 12); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fff3c4'; ctx.fillText(title, x, y + 3);
  if (sub) { ctx.font = '700 15.5px "Segoe UI",system-ui,sans-serif'; ctx.fillStyle = '#bfeaf5'; ctx.fillText(sub, x, y + 23); }
  ctx.restore();
}
function warnLabel(ctx, x, y, txt, bg, fg) {
  ctx.save(); ctx.textAlign = 'center'; ctx.font = '900 19px "Segoe UI",system-ui,sans-serif';
  const w = ctx.measureText(txt).width + 24;
  ctx.fillStyle = bg; ctx.strokeStyle = '#ffd34d'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(x - w / 2, y - 17, w, 34, 10); ctx.fill(); ctx.stroke();
  ctx.fillStyle = fg; ctx.fillText(txt, x, y + 7); ctx.restore();
}
function tree(ctx, x, y, s, palm, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(0,60,30,.25)'; ctx.beginPath(); ctx.ellipse(4, 5, 15, 6, 0, 0, 7); ctx.fill();
  if (palm) {
    ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 4.5; ctx.beginPath();
    ctx.moveTo(0, 4); ctx.quadraticCurveTo(4, -12, 9, -24); ctx.stroke();
    ctx.strokeStyle = '#1e9e57'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      const a = -2.7 + i * 0.52 + Math.sin(t * 1.4 + x) * 0.05;
      ctx.beginPath(); ctx.moveTo(9, -24);
      ctx.quadraticCurveTo(9 + Math.cos(a) * 17, -24 + Math.sin(a) * 15 - 5, 9 + Math.cos(a) * 27, -24 + Math.sin(a) * 22 + 7); ctx.stroke();
    }
  } else {
    ctx.fillStyle = '#7a4a21'; ctx.fillRect(-2.5, -8, 5, 13);
    ctx.fillStyle = '#1f8a4c'; ctx.beginPath(); ctx.arc(0, -19, 15, 0, 7); ctx.fill();
    ctx.fillStyle = '#2cb866'; ctx.beginPath(); ctx.arc(-7, -26, 10, 0, 7); ctx.arc(8, -27, 9, 0, 7); ctx.fill();
  }
  ctx.restore();
}
function house(ctx, h) {
  const roofs = ['#d9552c', '#c23b4e', '#e08a1e', '#7c4dbd'];
  ctx.save(); ctx.translate(h.x, h.y); ctx.rotate(h.rot);
  ctx.fillStyle = 'rgba(0,50,30,.22)'; ctx.beginPath(); ctx.ellipse(3, 9, 19, 7, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#fff4dc'; ctx.fillRect(-13, -8, 26, 17);
  ctx.fillStyle = roofs[h.hue]; ctx.beginPath(); ctx.moveTo(-17, -7); ctx.lineTo(0, -22); ctx.lineTo(17, -7); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#6b3d16'; ctx.fillRect(-3.5, -1, 7, 10);
  ctx.fillStyle = '#ffe9a8'; ctx.fillRect(-10, -3, 5, 5); ctx.fillRect(6, -3, 5, 5);
  ctx.restore();
}
function landmark(ctx, isl, t) {
  const x = isl.x, y = isl.y - isl.r * 0.18;
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = 'rgba(0,50,30,.25)'; ctx.beginPath(); ctx.ellipse(6, 34, 52, 14, 0, 0, 7); ctx.fill();
  if (isl.kind === 'volcano') {
    ctx.fillStyle = '#6d5a52'; ctx.beginPath(); ctx.moveTo(-72, 36); ctx.lineTo(-14, -66); ctx.lineTo(16, -66); ctx.lineTo(74, 36); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#8a7468'; ctx.beginPath(); ctx.moveTo(-14, -66); ctx.lineTo(2, 36); ctx.lineTo(-40, 36); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ff6a1f'; ctx.beginPath(); ctx.ellipse(1, -66, 17, 7, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#ff8c2e'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(2, -62); ctx.quadraticCurveTo(14, -30, 8, 6); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.75)';
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(4 + i * 13, -84 - i * 13 - Math.sin(t + i) * 3, 11 + i * 4, 0, 7); ctx.fill(); }
  } else if (isl.kind === 'windmill') {
    ctx.fillStyle = '#fff4dc'; ctx.beginPath(); ctx.moveTo(-17, 36); ctx.lineTo(-10, -38); ctx.lineTo(10, -38); ctx.lineTo(17, 36); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#c23b4e'; ctx.beginPath(); ctx.moveTo(-14, -36); ctx.lineTo(0, -54); ctx.lineTo(14, -36); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.translate(0, -34); ctx.rotate(t * 0.9);
    ctx.fillStyle = '#ffe9a8'; ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) { ctx.rotate(Math.PI / 2); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(9, -46); ctx.lineTo(-3, -46); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    ctx.restore();
  } else if (isl.kind === 'temple') {
    const cols = ['#8d7b68', '#a08a72', '#b39a7d'];
    for (let i = 0; i < 4; i++) { ctx.fillStyle = cols[i % 3]; const w = 92 - i * 19; ctx.fillRect(-w / 2, 30 - i * 24, w, 22); }
    ctx.fillStyle = '#5d4a38'; ctx.beginPath(); ctx.moveTo(-11, -66); ctx.lineTo(0, -92); ctx.lineTo(11, -66); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffd34d'; ctx.beginPath(); ctx.arc(0, -94, 5, 0, 7); ctx.fill();
  } else if (isl.kind === 'crystal') {
    const cols = ['#67e8f9', '#22d3ee', '#a5f3fc'];
    [[-30, 34, 62], [0, 38, 96], [32, 34, 70]].forEach((c, i) => {
      ctx.fillStyle = cols[i]; ctx.globalAlpha = 0.92;
      ctx.beginPath(); ctx.moveTo(c[0] - 17, c[1]); ctx.lineTo(c[0], c[1] - c[2]); ctx.lineTo(c[0] + 17, c[1]); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.55)';
      ctx.beginPath(); ctx.moveTo(c[0], c[1] - c[2]); ctx.lineTo(c[0] + 17, c[1]); ctx.lineTo(c[0], c[1]); ctx.closePath(); ctx.fill();
    });
    ctx.globalAlpha = 1;
  } else if (isl.kind === 'tower') {
    ctx.fillStyle = '#e8eef2'; ctx.fillRect(-14, -78, 28, 114);
    ctx.fillStyle = '#0a7d8f'; for (let i = 0; i < 4; i++) ctx.fillRect(-14, -66 + i * 26, 28, 9);
    ctx.fillStyle = '#ffd34d'; ctx.beginPath(); ctx.arc(0, -88, 13, 0, 7); ctx.fill();
    ctx.fillStyle = '#073b57'; ctx.beginPath(); ctx.moveTo(-19, -96); ctx.lineTo(0, -116); ctx.lineTo(19, -96); ctx.closePath(); ctx.fill();
  } else if (isl.kind === 'market') {
    for (let i = -1; i <= 1; i++) {
      ctx.save(); ctx.translate(i * 46, Math.abs(i) * 8);
      ctx.fillStyle = '#8a5a2b'; ctx.fillRect(-21, 8, 42, 24);
      ctx.fillStyle = ['#e0455a', '#f28c13', '#14b8a6'][i + 1];
      ctx.beginPath(); ctx.moveTo(-27, 10); ctx.lineTo(0, -22); ctx.lineTo(27, 10); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#fff'; for (let k = -2; k <= 2; k++) ctx.fillRect(k * 10 - 2.5, -2 + Math.abs(k) * 3, 5, 11);
      ctx.restore();
    }
  } else if (isl.kind === 'harbor') {
    ctx.fillStyle = '#8a5a2b'; ctx.fillRect(-58, 22, 116, 11);
    for (let i = -2; i <= 2; i++) ctx.fillRect(i * 26 - 3, 30, 6, 18);
    ctx.strokeStyle = '#6b3d16'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(-34, 24); ctx.lineTo(-34, -44); ctx.lineTo(22, -44); ctx.stroke();
    ctx.fillStyle = '#d9552c'; ctx.fillRect(12, -44, 20, 17);
    ctx.fillStyle = '#fff4dc'; ctx.fillRect(34, -6, 34, 30);
    ctx.fillStyle = '#0a7d8f'; ctx.beginPath(); ctx.moveTo(30, -6); ctx.lineTo(51, -24); ctx.lineTo(72, -6); ctx.closePath(); ctx.fill();
  } else { /* palms / mangrove */
    tree(ctx, -26, 18, 2.1, isl.kind === 'palms', t);
    tree(ctx, 28, 22, 1.8, isl.kind === 'palms', t + 2);
    tree(ctx, 2, 30, 1.5, true, t + 4);
  }
  ctx.restore();
}
ARU.draw = { pathBlob, label, warnLabel, tree, house, landmark };
