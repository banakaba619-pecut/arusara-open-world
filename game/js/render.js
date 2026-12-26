
'use strict';ARU.render=function(ctx,S,W,H){
  const D = ARU.draw, cam = S.cam, t = S.t, dark = S.dayInfo.dark;
  const sea = ctx.createLinearGradient(0, 0, 0, H);
  if (dark > 0.55) { sea.addColorStop(0, '#062a4d'); sea.addColorStop(1, '#03182e'); }
  else if (dark > 0.2) { sea.addColorStop(0, '#14607e'); sea.addColorStop(1, '#0a4468'); }
  else { sea.addColorStop(0, '#1593b8'); sea.addColorStop(0.55, '#0d77a8'); sea.addColorStop(1, '#0a5f92'); }
  ctx.fillStyle = sea; ctx.fillRect(0, 0, W, H);
  ctx.save();
  ctx.translate(W / 2, H / 2); ctx.scale(cam.scale, cam.scale); ctx.translate(-cam.x, -cam.y);
  const vx0 = cam.x - W / cam.scale / 2 - 90, vx1 = cam.x + W / cam.scale / 2 + 90;
  const vy0 = cam.y - H / cam.scale / 2 - 90, vy1 = cam.y + H / cam.scale / 2 + 90;
  const inView = (x, y, m) => x > vx0 - m && x < vx1 + m && y > vy0 - m && y < vy1 + m;
  const fitsIsland = (x,y,halfW) => { const sx=(x-cam.x)*cam.scale+W/2, sy=(y-cam.y)*cam.scale+H/2; return sx>halfW*cam.scale+10 && sx<W-halfW*cam.scale-10 && sy>34 && sy<H-24; };
  const fits = (x, y, halfW) => { const sx=(x-cam.x)*cam.scale+W/2, sy=(y-cam.y)*cam.scale+H/2; return sx>halfW*cam.scale+10 && sx<W-halfW*cam.scale-10 && sy>262 && sy<H-24; };
  ctx.strokeStyle = 'rgba(255,255,255,.13)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  for (let gx = Math.floor(vx0 / 150) * 150; gx < vx1; gx += 150)
    for (let gy = Math.floor(vy0 / 120) * 120; gy < vy1; gy += 120) {
      const ph = Math.sin(t * 1.5 + gx * 0.013 + gy * 0.021) * 9;
      ctx.beginPath(); ctx.arc(gx + ((gy / 120) % 2) * 70 + ph, gy, 21, Math.PI * 1.12, Math.PI * 1.72); ctx.stroke();
      ctx.beginPath(); ctx.arc(gx + 44 + ph, gy + 34, 14, Math.PI * 1.12, Math.PI * 1.72); ctx.stroke();
    }
  ctx.strokeStyle = 'rgba(190,240,255,.34)'; ctx.lineWidth = 3; ctx.setLineDash([3, 15]);
  for (const [a, b] of ARU.DEEP_ROUTES) {
    const A = ARU.islandById(a), B = ARU.islandById(b);
    ctx.beginPath(); ctx.moveTo(A.x, A.y);
    ctx.quadraticCurveTo((A.x + B.x) / 2, (A.y + B.y) / 2 - 70, B.x, B.y); ctx.stroke();
  }
  ctx.setLineDash([]);
  for (const s of ARU.SHALLOWS) {
    const open = S.tide.open;
    if (open) {
      ctx.strokeStyle = 'rgba(94,234,212,.95)'; ctx.lineWidth = 7; ctx.setLineDash([16, 12]);
      ctx.lineDashOffset = -t * 46;
      ctx.beginPath(); ctx.moveTo(s.x1, s.y1); ctx.lineTo(s.x2, s.y2); ctx.stroke(); ctx.setLineDash([]);
    } else { 
      const n = 11, ang = Math.atan2(s.y2 - s.y1, s.x2 - s.x1);
      for (let i = 0; i <= n; i++) {
        const f = i / n, x = s.x1 + (s.x2 - s.x1) * f, y = s.y1 + (s.y2 - s.y1) * f;
        const wob = Math.sin(i * 2.3) * 9;
        ctx.fillStyle = '#e9cf8e'; ctx.beginPath();
        ctx.ellipse(x - Math.sin(ang) * wob, y + Math.cos(ang) * wob, 42, 23, ang, 0, 7); ctx.fill();
        ctx.fillStyle = '#f7e2a4'; ctx.beginPath();
        ctx.ellipse(x - 6 - Math.sin(ang) * wob, y - 5 + Math.cos(ang) * wob, 28, 14, ang, 0, 7); ctx.fill();
        ctx.fillStyle = 'rgba(160,110,40,.5)';
        ctx.beginPath(); ctx.arc(x + Math.sin(i * 7.1) * 16, y + Math.cos(i * 5.3) * 9, 3.2, 0, 7); ctx.fill();
      }
      ctx.strokeStyle = 'rgba(255,93,93,.9)'; ctx.lineWidth = 4; ctx.setLineDash([10, 9]);
      ctx.beginPath(); ctx.moveTo(s.x1, s.y1); ctx.lineTo(s.x2, s.y2); ctx.stroke(); ctx.setLineDash([]);
    }
  }
  for (const r of ARU.ROCKS) {
    if (!inView(r.x, r.y, 0)) continue;
    ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.ellipse(r.x, r.y + 4, r.s * 1.5, r.s * 0.55, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#66787f'; ctx.beginPath(); ctx.ellipse(r.x, r.y, r.s, r.s * 0.62, 0.4, 0, 7); ctx.fill();
  }
  for (const p of ARU.WHIRLPOOLS) if (inView(p.x, p.y, 190)) D.whirlpoolDraw(ctx, p, t, false);
  for (const r of ARU.REEFS) if (inView(r.x, r.y, 150)) D.reefDraw(ctx, r, t, false);
  for (const isl of ARU.ISLANDS) {
    if (!inView(isl.x, isl.y, 360)) continue;
    const pts = ARU.blob(isl);
    ctx.fillStyle = 'rgba(120,230,255,.28)';
    ctx.save(); ctx.translate(isl.x, isl.y); ctx.scale(1.14, 1.14); ctx.translate(-isl.x, -isl.y);
    D.pathBlob(ctx, pts); ctx.fill(); ctx.restore();
    ctx.fillStyle = isl.sand; D.pathBlob(ctx, pts); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.65)'; ctx.lineWidth = 3.4; ctx.stroke();
    ctx.save(); ctx.translate(isl.x, isl.y); ctx.scale(0.84, 0.84); ctx.translate(-isl.x, -isl.y);
    ctx.fillStyle = isl.grass; D.pathBlob(ctx, pts); ctx.fill(); ctx.restore();
    ctx.save(); ctx.translate(isl.x, isl.y); ctx.scale(0.58, 0.58); ctx.translate(-isl.x, -isl.y);
    ctx.fillStyle = 'rgba(255,255,255,.13)'; D.pathBlob(ctx, pts); ctx.fill(); ctx.restore();
    const dec = ARU.decor[isl.id];
    dec.trees.forEach(tr => D.tree(ctx, tr.x, tr.y, tr.s, tr.palm, t));
    dec.houses.forEach(h => D.house(ctx, h));
    D.landmark(ctx, isl, t);
    const dockA = Math.atan2(S.boat.y - isl.y, S.boat.x - isl.x);
    const dx = isl.x + Math.cos(dockA) * isl.r * 0.98, dy = isl.y + Math.sin(dockA) * isl.r * 0.84;
    ctx.strokeStyle = 'rgba(255,211,77,.85)'; ctx.lineWidth = 3.4; ctx.setLineDash([9, 8]);
    ctx.beginPath(); ctx.arc(dx, dy, 46 + Math.sin(t * 3) * 4, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#ffd34d'; ctx.font = '22px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('⚓', dx, dy + 8);
    if (fitsIsland(isl.x, isl.y - isl.r * 0.92, 118)) D.label(ctx, isl.x, isl.y - isl.r * 0.92, isl.icon + ' ' + isl.name.toUpperCase(), isl.landmark, dark);
  }
  for (const L of ARU.LIGHTHOUSES)
    if (inView(L.x, L.y, 260)) D.lighthouseDraw(ctx, L, S.lit.has(L.id), t, dark);
  for (const s of ARU.SHALLOWS) {
    const mx=(s.x1+s.x2)/2+(S.cleanCover?-70:0), my=(s.y1+s.y2)/2+(S.cleanCover?118:-34);
    if ((!S.cleanCover || s.id==='s2') && fits(mx,my,178))
      D.warnLabel(ctx,mx,my,S.tide.open?'〰 RUTE DANGKAL TERBUKA':'⛔ SURUT — RUTE TERTUTUP',S.tide.open?'rgba(4,80,66,.88)':'rgba(110,52,4,.9)',S.tide.open?'#a7f3d0':'#ffe1b3');
  }
  if (!S.cleanCover) {
    for (const p of ARU.WHIRLPOOLS) if (fits(p.x,p.y-p.r-34,168)) D.warnLabel(ctx,p.x,p.y-p.r-34,'🌀 PUSARAN — WHIRLPOOL!','rgba(49,28,110,.9)','#e9e4ff');
    for (const r of ARU.REEFS) if (fits(r.x,r.y-r.r-26,128)) D.warnLabel(ctx,r.x,r.y-r.r-26,'⚠ KARANG — REEF!','rgba(143,20,20,.9)','#ffe1e6');
  }
  if (S.quest && S.quest.stage !== 'offer') {
    const tgt = ARU.islandById(S.quest.stage === 'pickup' ? S.quest.from : S.quest.to);
    ctx.strokeStyle = 'rgba(255,211,77,.9)'; ctx.lineWidth = 4; ctx.setLineDash([14, 11]); ctx.lineDashOffset = -t * 52;
    ctx.beginPath(); ctx.moveTo(S.boat.x, S.boat.y); ctx.lineTo(tgt.x, tgt.y); ctx.stroke(); ctx.setLineDash([]);
    ctx.save(); ctx.translate(tgt.x, tgt.y - tgt.r * 0.55 + Math.sin(t * 3.2) * 9);
    ctx.fillStyle = '#ffd34d'; ctx.strokeStyle = '#8a5a00'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, 34); ctx.quadraticCurveTo(-27, 2, -19, -18);
    ctx.arc(0, -18, 20, Math.PI, 0); ctx.quadraticCurveTo(27, 2, 0, 34); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#4a2a00'; ctx.font = '900 24px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('!', 0, -8);
    ctx.restore();
  }
  if (S.target) {
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(S.target.x, S.target.y, 15 + Math.sin(t * 5) * 4, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.arc(S.target.x, S.target.y, 3.5, 0, 7); ctx.fillStyle = '#fff'; ctx.fill();
  }
  for (const w of S.wake) {
    ctx.fillStyle = 'rgba(255,255,255,' + (w.life * 0.4) + ')';
    ctx.beginPath(); ctx.ellipse(w.x, w.y, w.r, w.r * 0.42, 0, 0, 7); ctx.fill();
  }
  for (const n of S.npcs) D.boatDraw(ctx, n, t + n.phase, false, n.sail);
  const heroScale = !S.started ? 2.45 : 1.38;
  D.boatDraw(ctx, S.boat, t, true, null, S.hull, heroScale);
  if (S.mode!=='sail') ARU.captainDraw(ctx,S.captain,t,S.mode==='glide'?2:1.7);
  const actor = S.mode === 'sail' ? S.boat : S.captain;
  const labelY = actor.y - (S.mode==='glide'?178:S.mode==='walk'?118:108*heroScale+18);
  ctx.save(); ctx.textAlign = 'center'; ctx.font = '900 17px "Segoe UI",system-ui,sans-serif';
  const nm=(S.mode==='glide'?'🪁 GLIDING · stamina '+Math.round(S.captain.stamina):S.mode==='walk'?'🚶 ON FOOT':'⛵ SAILING')+' · '+
    (S.title ? '🏆 ' + S.title : 'Kapten') + ' · Lv ' + S.level + ' · 🗼 ' + S.lit.size + '/27';
  const w = ctx.measureText(nm).width + 22;
  ctx.fillStyle = 'rgba(4,42,64,.88)';
  ctx.beginPath(); ctx.roundRect(actor.x - w / 2, labelY, w, 29, 10); ctx.fill();
  ctx.strokeStyle = '#ffd34d'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#ffe9a8'; ctx.fillText(nm, actor.x, labelY + 20); ctx.restore();
  ctx.strokeStyle = dark > 0.5 ? 'rgba(200,225,255,.8)' : 'rgba(20,50,70,.75)'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
  for (const b of S.birds) {
    const flap = Math.sin(t * 9 + b.phase) * 6;
    ctx.beginPath();
    ctx.moveTo(b.x - 13, b.y + flap); ctx.quadraticCurveTo(b.x - 4, b.y - 5, b.x, b.y);
    ctx.quadraticCurveTo(b.x + 4, b.y - 5, b.x + 13, b.y + flap); ctx.stroke();
  }
  ctx.restore();
  if (S.weather.kind === 'hujan') {
    ctx.strokeStyle = 'rgba(190,230,255,.55)'; ctx.lineWidth = 2; ctx.beginPath();
    for (let i = 0; i < 130; i++) {
      const x = ((i * 173 + t * 620) % (W + 60)) - 30, y = ((i * 311 + t * 900) % (H + 40)) - 20;
      ctx.moveTo(x, y); ctx.lineTo(x - 7, y + 21);
    }
    ctx.stroke(); ctx.fillStyle = 'rgba(30,60,90,.22)'; ctx.fillRect(0, 0, W, H);
  }
  if (dark > 0.04) {
    ctx.fillStyle = 'rgba(2,14,38,' + (dark * 0.42) + ')'; ctx.fillRect(0, 0, W, H);
    if (dark > 0.35) {
      ctx.fillStyle = 'rgba(255,255,255,.9)';
      const rnd = ARU.rng(99);
      for (let i = 0; i < 110; i++) {
        const x = rnd() * W, y = rnd() * H * 0.7, r = rnd() * 1.7 + 0.5;
        ctx.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.6 + i));
        ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#fdf6d8'; ctx.beginPath(); ctx.arc(W - 92, 96, 27, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(2,14,38,.88)'; ctx.beginPath(); ctx.arc(W - 80, 88, 23, 0, 7); ctx.fill();
    }
  }
  ctx.fillStyle = 'rgba(255,255,255,.10)';
  for (let i = 0; i < 4; i++) {
    const cx = ((i * 521 + t * 17) % (W + 420)) - 210, cy = 70 + i * 150;
    ctx.beginPath(); ctx.ellipse(cx, cy, 130, 30, 0, 0, 7); ctx.ellipse(cx + 80, cy + 12, 90, 24, 0, 0, 7); ctx.fill();
  }
  const vg = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.42, W / 2, H / 2, Math.max(W, H) * 0.78);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,18,34,.34)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  if (S.hurtFlash > 0.02) {
    ctx.fillStyle = 'rgba(220,30,30,' + (S.hurtFlash * 0.28) + ')'; ctx.fillRect(0, 0, W, H);
  }
  if (S.fw && S.fw.length) D.fireworksDraw(ctx, S.fw);
};
