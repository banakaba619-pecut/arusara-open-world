/* Bahaya nyata + repair + festival mercusuar 27/27.
   Karang merusak lambung saat ditabrak, pusaran menyedot & menggerus,
   repair di pelabuhan bayar koin, 27/27 memicu festival + gelar. */
'use strict';
ARU.damageHull = function (amt, why) {
  S.hull = Math.max(0, S.hull - amt);
  S.hurtFlash = 1;
  ARU.audio.crash();
  if (S.hull <= 0) { /* diderek ke pelabuhan terdekat, bukan game over */
    let best = ARU.ISLANDS[0], bd = 1e18;
    for (const isl of ARU.ISLANDS) {
      const d = Math.hypot(S.boat.x - isl.x, S.boat.y - isl.y);
      if (d < bd) { bd = d; best = isl; }
    }
    const a = Math.atan2(S.boat.y - best.y, S.boat.x - best.x);
    S.boat.x = best.x + Math.cos(a) * (best.r + 120);
    S.boat.y = best.y + Math.sin(a) * (best.r + 100);
    S.boat.vx = S.boat.vy = 0; S.target = null;
    S.hull = 35; S.coins = Math.max(0, S.coins - 40);
    toast('🆘 Lambung jebol! Diderek ke ' + best.name + ' (−40 🪙), lambung darurat 35/100 — repair sekarang (R)!', 5200);
  } else {
    toast('💥 ' + why + ' Lambung ' + Math.round(S.hull) + '/100 — repair di pelabuhan (R)', 3600);
  }
  save();
};
/* Repair: 1 koin per 1 HP, hanya saat sandar; parsial bila koin kurang. */
ARU.repairHull = function () {
  const need = Math.ceil(S.hullMax - S.hull);
  if (need <= 0) { toast('🔧 Lambung utuh 100/100 — tidak perlu repair.'); return { ok: false, reason: 'full', hull: S.hull }; }
  if (!S.nearIsland) {
    toast('🔧 Repair hanya di pelabuhan — sandar dulu di pulau mana pun, lalu tekan R.');
    return { ok: false, reason: 'dock', hull: S.hull, cost: need };
  }
  if (S.coins <= 0) { toast('🪙 Koin habis! Dagang/quest dulu untuk biaya repair ' + need + ' 🪙.'); return { ok: false, reason: 'coins', hull: S.hull, cost: need }; }
  const heal = Math.min(need, S.coins);
  S.coins -= heal; S.hull = Math.min(S.hullMax, S.hull + heal);
  toast('🔧 Lambung diperbaiki di ' + S.nearIsland.name + ': +' + heal + ' HP (−' + heal + ' 🪙) → ' + Math.round(S.hull) + '/100');
  ARU.audio.coin(); save();
  if (S.marketOpen) renderMarket();
  return { ok: true, healed: heal, cost: heal, hull: S.hull, coins: S.coins };
};
/* Langkah bahaya tiap frame: tabrakan karang + sedotan pusaran + teks peringatan */
ARU.hazardStep = function (dt) {
  const b = S.boat, sp = Math.hypot(b.vx, b.vy);
  S.hurtFlash = Math.max(0, S.hurtFlash - dt * 1.6);
  let danger = '';
  for (const r of ARU.REEFS) {
    const dx = b.x - r.x, dy = b.y - r.y, d = Math.hypot(dx, dy);
    if (d < 240 && !danger) danger = '⚠️ REEF AHEAD — KARANG! HULL ' + Math.round(S.hull) + '/100 · REPAIR AT HARBOR (R)';
    if (d < r.r + 16 && d > 0.01) {
      b.x = r.x + dx / d * (r.r + 20); b.y = r.y + dy / d * (r.r + 20);
      b.vx = dx / d * Math.max(60, sp * 0.45); b.vy = dy / d * Math.max(60, sp * 0.45);
      if (S.t - S.hurtAt > 1.1) {
        S.hurtAt = S.t;
        ARU.damageHull(sp > 150 ? 16 : sp > 70 ? 11 : 7, 'Karang merobek lambung!');
      }
    }
  }
  for (const p of ARU.WHIRLPOOLS) {
    const dx = p.x - b.x, dy = p.y - b.y, d = Math.hypot(dx, dy);
    if (d < p.r + 120 && !danger) danger = '🌀 WHIRLPOOL — PUSARAN MENYEDOT! HULL ' + Math.round(S.hull) + '/100 · SHIFT UNTUK LOLOS';
    if (d < p.r + 34 && d > 1) { /* sedot ke pusat + putar tangensial */
      const pull = 300 * (1 - d / (p.r + 34)) + 60;
      b.vx += (dx / d * pull + -dy / d * 190) * dt;
      b.vy += (dy / d * pull + dx / d * 190) * dt;
      if (d < 58 && S.t - S.poolAt > 0.8) {
        S.poolAt = S.t;
        ARU.damageHull(5, 'Pusaran menggerus lambung!');
      }
    }
  }
  if (!danger && S.hull < 35) danger = '⚠️ HULL CRITICAL ' + Math.round(S.hull) + '/100 — REPAIR DI PELABUHAN (R) SEKARANG!';
  S.dangerText = danger;
};
/* ---------- Festival mercusuar 27/27 ---------- */
const FW_COLORS = ['#ffd34d', '#ff5d7d', '#5eead4', '#c4b5fd', '#7ef0d4', '#ffb340', '#ffffff'];
ARU.fireworkBurst = function (cx, cy, age) {
  const color = FW_COLORS[Math.floor(Math.random() * FW_COLORS.length)];
  for (let i = 0; i < 44; i++) {
    const a = i / 44 * Math.PI * 2 + Math.random() * 0.2, v = 130 + Math.random() * 200;
    const p = { x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, life: 1.5 + Math.random() * 0.9, max: 2.2, color };
    if (age) { p.x += p.vx * age; p.y += p.vy * age + 75 * age * age; p.vy += 150 * age; p.life -= age; }
    if (p.life > 0) S.fw.push(p);
  }
};
ARU.startFestival = function (opts) {
  opts = opts || {};
  const first = !S.festivalDone;
  S.festivalDone = true;
  S.title = 'Kapten Cahaya Arusara';
  if (first && !opts.noBonus) S.coins += 300;
  S.festivalUntil = S.t + 16;
  S.fwNext = S.t;
  $('festivalBanner').hidden = false;
  /* ledakan awal berumur beda: frame pertama festival langsung meriah */
  for (let i = 0; i < 8; i++)
    ARU.fireworkBurst(S.viewW * (0.1 + i * 0.115), S.viewH * (0.14 + (i % 3) * 0.13), i * 0.13);
  if (!opts.quiet) toast('🏆 27/27 MERCUSUAR MENYALA! Gelar Kapten Cahaya Arusara' + (first && !opts.noBonus ? ' +300 🪙' : ''), 6000);
  ARU.audio.fanfare(); save();
};
ARU.festivalStep = function (dt) {
  if (S.t < S.festivalUntil && S.t >= S.fwNext) {
    S.fwNext = S.t + 0.38;
    ARU.fireworkBurst(S.viewW * (0.1 + Math.random() * 0.8), S.viewH * (0.12 + Math.random() * 0.34), 0);
  }
  if (S.festivalUntil && S.t >= S.festivalUntil) {
    S.festivalUntil = 0;
    $('festivalBanner').hidden = true;
  }
  for (const p of S.fw) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 150 * dt; p.vx *= Math.exp(-0.7 * dt); p.life -= dt; }
  S.fw = S.fw.filter(p => p.life > 0);
};
