/* Gambar aktor & bahaya: mercusuar, perahu, karang, pusaran, kembang api. */
'use strict';
function lighthouseDraw(ctx, L, lit, t, dark) {
  ctx.save(); ctx.translate(L.x, L.y);
  ctx.fillStyle = '#5b6b72'; ctx.beginPath(); ctx.ellipse(0, 14, 27, 12, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#7d8f96'; ctx.beginPath(); ctx.ellipse(-6, 9, 17, 8, -0.4, 0, 7); ctx.fill();
  if (lit && dark > 0.18) { /* berkas cahaya berputar */
    const a = t * 0.55 + L.x * 0.01;
    const g = ctx.createRadialGradient(0, -52, 4, 0, -52, 210);
    g.addColorStop(0, 'rgba(255,236,160,.5)'); g.addColorStop(1, 'rgba(255,236,160,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, -52);
    ctx.arc(0, -52, 210, a - 0.16, a + 0.16); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(0, -52); ctx.arc(0, -52, 210, a + Math.PI - 0.16, a + Math.PI + 0.16); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#f4f6f7'; ctx.beginPath(); ctx.moveTo(-11, 12); ctx.lineTo(-7, -44); ctx.lineTo(7, -44); ctx.lineTo(11, 12); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e0455a';
  ctx.beginPath(); ctx.moveTo(-9.6, -6); ctx.lineTo(9.6, -6); ctx.lineTo(8.6, -20); ctx.lineTo(-8.6, -20); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-7.8, -32); ctx.lineTo(7.8, -32); ctx.lineTo(7.2, -43); ctx.lineTo(-7.2, -43); ctx.closePath(); ctx.fill();
  ctx.fillStyle = lit ? '#ffe66d' : '#33424a';
  ctx.beginPath(); ctx.arc(0, -52, 8.5, 0, 7); ctx.fill();
  ctx.strokeStyle = '#22303a'; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.fillStyle = '#22303a'; ctx.beginPath(); ctx.moveTo(-11, -58); ctx.lineTo(0, -71); ctx.lineTo(11, -58); ctx.closePath(); ctx.fill();
  if (lit) {
    const g2 = ctx.createRadialGradient(0, -52, 2, 0, -52, 52);
    g2.addColorStop(0, 'rgba(255,230,109,.85)'); g2.addColorStop(1, 'rgba(255,230,109,0)');
    ctx.fillStyle = g2; ctx.beginPath(); ctx.arc(0, -52, 52, 0, 7); ctx.fill();
  } else { /* cincin denyut: target collect terbaca */
    ctx.strokeStyle = 'rgba(255,93,93,' + (0.55 + Math.sin(t * 3.4) * 0.3) + ')'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, -18, 34 + Math.sin(t * 3.4) * 5, 0, 7); ctx.stroke();
  }
  ctx.restore();
}
function boatDraw(ctx, b, t, isPlayer, sailColor, hull, scale) {
  ctx.save(); ctx.translate(b.x, b.y);
  if (scale) ctx.scale(scale, scale);
  const bob = Math.sin(t * 2.2 + b.x * 0.01) * 2.4;
  ctx.translate(0, bob);
  ctx.rotate(Math.sin(t * 1.7 + b.y * 0.01) * 0.035 + (isPlayer && hull !== undefined && hull < 35 ? 0.09 : 0));
  ctx.fillStyle = 'rgba(2,40,60,.32)'; ctx.beginPath(); ctx.ellipse(2, 17, 40, 11, 0, 0, 7); ctx.fill();
  const flip = Math.cos(b.ang) < 0 ? -1 : 1;
  ctx.scale(flip, 1);
  ctx.fillStyle = isPlayer ? '#9a4a1c' : '#6d4c2f';
  ctx.beginPath(); ctx.moveTo(-38, 2); ctx.quadraticCurveTo(-30, 19, 0, 20);
  ctx.quadraticCurveTo(32, 19, 42, -3); ctx.lineTo(30, -4); ctx.lineTo(-28, -4); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c97a35'; ctx.fillRect(-31, -8, 66, 6);
  ctx.strokeStyle = '#5d3410'; ctx.lineWidth = 2; ctx.strokeRect(-31, -8, 66, 6);
  if (isPlayer && hull !== undefined && hull < 70) { /* retak lambung terlihat */
    ctx.strokeStyle = '#2a1400'; ctx.lineWidth = 2.6; ctx.beginPath();
    ctx.moveTo(-18, 4); ctx.lineTo(-8, 11); ctx.lineTo(-14, 16); ctx.moveTo(10, 3); ctx.lineTo(18, 10); ctx.stroke();
  }
  ctx.strokeStyle = '#5d3410'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(2, -6); ctx.lineTo(2, -64); ctx.stroke();
  const billow = 13 + Math.sin(t * 3 + b.x * 0.02) * 3;
  ctx.fillStyle = sailColor || '#fff7e0';
  ctx.beginPath(); ctx.moveTo(5, -62); ctx.quadraticCurveTo(5 + billow + 22, -34, 6, -10); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(120,80,30,.5)'; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.fillStyle = isPlayer ? '#e0455a' : '#0a7d8f';
  ctx.beginPath(); ctx.moveTo(-1, -60); ctx.quadraticCurveTo(-20, -38, -2, -12); ctx.closePath(); ctx.fill();
  if (isPlayer) {
    ctx.fillStyle = '#f28c13'; ctx.beginPath(); ctx.arc(17, -34, 7.5, 0, 7); ctx.fill();
    ctx.strokeStyle = '#f28c13'; ctx.lineWidth = 2.4;
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; ctx.beginPath(); ctx.moveTo(17 + Math.cos(a) * 10, -34 + Math.sin(a) * 10); ctx.lineTo(17 + Math.cos(a) * 14, -34 + Math.sin(a) * 14); ctx.stroke(); }
  }
  ctx.fillStyle = '#ffd34d'; ctx.beginPath(); ctx.moveTo(2, -64);
  ctx.quadraticCurveTo(14, -67 + Math.sin(t * 6) * 2, 21, -61); ctx.quadraticCurveTo(12, -58, 2, -57); ctx.closePath(); ctx.fill();
  ctx.save(); ctx.translate(-15, -8); /* kapten */
  ctx.fillStyle = '#0a7d8f'; ctx.beginPath(); ctx.roundRect(-6, -13, 12, 14, 4); ctx.fill();
  ctx.fillStyle = '#f2b183'; ctx.beginPath(); ctx.arc(0, -19, 7, 0, 7); ctx.fill();
  ctx.fillStyle = '#e0455a'; ctx.beginPath(); ctx.arc(0, -21.5, 7.4, Math.PI, 0); ctx.fill();
  ctx.fillRect(-8.5, -22.5, 17, 3);
  ctx.fillStyle = '#22303a'; ctx.beginPath(); ctx.arc(2.6, -19, 1.3, 0, 7); ctx.fill();
  ctx.strokeStyle = '#f2b183'; ctx.lineWidth = 3.6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(5, -9); ctx.lineTo(12, -4 + Math.sin(t * 2.4) * 1.6); ctx.stroke();
  ctx.restore();
  ctx.fillStyle = '#b07a3a'; ctx.fillRect(14, -14, 13, 11);
  ctx.strokeStyle = '#7a4a21'; ctx.lineWidth = 1.6; ctx.strokeRect(14, -14, 13, 11);
  ctx.restore();
  if (isPlayer && hull !== undefined && hull < 60) { /* asap kerusakan */
    ctx.fillStyle = 'rgba(60,60,70,.55)';
    for (let i = 0; i < 3; i++) {
      const f = ((t * 0.7 + i / 3) % 1);
      ctx.globalAlpha = 0.55 * (1 - f);
      ctx.beginPath(); ctx.arc(b.x - 6 + Math.sin(t * 2 + i) * 5, b.y - 22 - f * 44, 6 + f * 11, 0, 7); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
}
/* Karang perusak lambung: duri koral + buih + label peringatan */
function reefDraw(ctx, r, t, showLabel = true) {
  ctx.save(); ctx.translate(r.x, r.y);
  ctx.strokeStyle = 'rgba(255,255,255,' + (0.5 + Math.sin(t * 3 + r.x) * 0.22) + ')'; ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.ellipse(0, 8, r.r + 14, (r.r + 14) * 0.5, 0, 0, 7); ctx.stroke();
  ctx.fillStyle = 'rgba(255,120,140,.35)';
  ctx.beginPath(); ctx.ellipse(0, 6, r.r, r.r * 0.52, 0, 0, 7); ctx.fill();
  const cols = ['#e0455a', '#f28c13', '#8a5a6b', '#ff7d9c', '#6d4c5a'];
  for (let i = 0; i < 9; i++) {
    const a = i / 9 * Math.PI * 2 + r.x * 0.01, d = (i % 3) * 15;
    const x = Math.cos(a) * d * 1.5, y = Math.sin(a) * d * 0.7, h = 30 + (i * 13) % 26;
    ctx.fillStyle = cols[i % cols.length];
    ctx.beginPath(); ctx.moveTo(x - 13, 10); ctx.lineTo(x + Math.sin(i * 2.7) * 6, 10 - h); ctx.lineTo(x + 13, 10); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.5)';
    ctx.beginPath(); ctx.moveTo(x + Math.sin(i * 2.7) * 6, 10 - h); ctx.lineTo(x + 13, 10); ctx.lineTo(x + 2, 10); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  if (showLabel) ARU.draw.warnLabel(ctx, r.x, r.y - r.r - 26, '⚠ KARANG — REEF!', 'rgba(143,20,20,.9)', '#ffe1e6');
}
/* Pusaran penyedot: spiral berputar + label */
function whirlpoolDraw(ctx, p, t, showLabel = true) {
  ctx.save(); ctx.translate(p.x, p.y);
  const g = ctx.createRadialGradient(0, 0, 4, 0, 0, p.r + 26);
  g.addColorStop(0, 'rgba(10,20,70,.85)'); g.addColorStop(0.55, 'rgba(40,60,160,.45)'); g.addColorStop(1, 'rgba(40,60,160,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 0, p.r + 26, (p.r + 26) * 0.62, 0, 0, 7); ctx.fill();
  ctx.lineCap = 'round';
  for (let ring = 0; ring < 4; ring++) {
    const rr = 18 + ring * 21, a0 = t * (2.6 - ring * 0.45) + ring * 1.4;
    ctx.strokeStyle = ring % 2 ? 'rgba(196,181,253,.9)' : 'rgba(255,255,255,.85)';
    ctx.lineWidth = 5 - ring * 0.7;
    ctx.beginPath(); ctx.ellipse(0, 0, rr, rr * 0.62, 0, a0, a0 + 3.9); ctx.stroke();
  }
  ctx.fillStyle = '#0a1440'; ctx.beginPath(); ctx.ellipse(0, 0, 15, 9, 0, 0, 7); ctx.fill();
  ctx.restore();
  if (showLabel) ARU.draw.warnLabel(ctx, p.x, p.y - p.r - 34, '🌀 PUSARAN — WHIRLPOOL!', 'rgba(49,28,110,.9)', '#e9e4ff');
}
/* Kembang api festival (koordinat layar) */
function fireworksDraw(ctx, fw) {
  ctx.save(); ctx.lineCap = 'round';
  for (const p of fw) {
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life / p.max));
    ctx.strokeStyle = p.color; ctx.lineWidth = 4.4;
    ctx.beginPath(); ctx.moveTo(p.x - p.vx * 0.09, p.y - p.vy * 0.09); ctx.lineTo(p.x, p.y); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(p.x, p.y, 3, 0, 7); ctx.fill();
  }
  ctx.restore(); ctx.globalAlpha = 1;
}
Object.assign(ARU.draw, { lighthouseDraw, boatDraw, reefDraw, whirlpoolDraw, fireworksDraw });
