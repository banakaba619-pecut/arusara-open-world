/* HUD: koin, lambung, counter tide raksasa di cover, banner bahaya. */
'use strict';
function refreshHud() {
  $('coins').textContent = S.coins;
  $('cargo').textContent = cargoCount() + '/' + S.cargoCap;
  $('hull').textContent = Math.round(S.hull) + '/' + S.hullMax;
  $('hullFill').style.width = Math.max(0, S.hull) + '%';
  $('pillHull').classList.toggle('hurt', S.hull < 60);
  $('lights').textContent = S.lit.size + '/27';
  $('level').textContent = S.level;
  $('day').textContent = S.dayInfo.day;
  $('clock').textContent = S.dayInfo.label;
  $('pillDay').firstChild.textContent = (S.dayInfo.dark > 0.5 ? '🌙 ' : S.dayInfo.dark > 0.2 ? '🌇 ' : '☀️ ') + 'Hari ';
  $('pillWeather').textContent = S.weather.label;
  const tide = S.tide;
  $('tideState').textContent = tide.phase + ' ' + tide.meters + ' m';
  $('tideCount').textContent = tide.openCount + '/' + tide.total + (tide.open ? ' TIDE ROUTES OPEN' : ' TIDE ROUTES CLOSED');
  $('tideNext').textContent = '⏭ ' + tide.nextWhat + ' ' + ARU.fmtClock(tide.nextIn) +
    ' · lalu +' + ARU.fmtClock(tide.forecast[1].inSec);
  $('pillTide').classList.toggle('low', !tide.open);
  /* counter RAKSASA di cover hero (terbaca thumbnail 253px) */
  $('coverTideCount').textContent = tide.openCount + '/' + tide.total;
  $('coverTideLabel').textContent = tide.open ? 'TIDE ROUTES OPEN' : 'TIDE ROUTES CLOSED';
  $('coverTideNext').textContent = (tide.open ? 'low tide closes them in ' : 'high tide opens them in ') +
    ARU.fmtClock(tide.forecast.find(f => f.what.includes('TERBUKA') || f.what.includes('TERTUTUP')).inSec) +
    ' · ' + tide.phase + ' ' + tide.meters + ' m';
  $('coverTide').classList.toggle('low', !tide.open);
  /* counter mercusuar raksasa + 27 titik data (Tufte: label langsung) */
  $('coverLightCount').textContent = S.lit.size + '/27';
  $('coverLightNext').textContent = S.lit.size >= 27
    ? 'festival! gelar Kapten Cahaya Arusara'
    : (27 - S.lit.size) + ' to go · festival at 27/27';
  const dots = $('lightDots');
  if (dots.childElementCount !== 27)
    for (let i = 0; i < 27; i++) dots.appendChild(document.createElement('i'));
  [...dots.children].forEach((el, i) => el.classList.toggle('on', i < S.lit.size));
  /* forecast eksak dua kejadian rute: tutup lalu buka (atau sebaliknya) */
  const routeEvents = tide.forecast.filter(f => f.what.includes('TERBUKA') || f.what.includes('TERTUTUP'));
  const first = routeEvents[0], second = routeEvents[1];
  $('tideForecastExact').textContent = first
    ? (tide.open ? 'closes ' : 'opens ') + ARU.fmtClock(first.inSec) +
      (second ? ' · then ' + (tide.open ? 'opens +' : 'closes +') + ARU.fmtClock(second.inSec) : '')
    : '';
  /* moda jelajah eksplisit di HUD + tombol toolbar */
  $('pillMode').innerHTML = S.mode === 'glide' ? '🪁 <b>GLIDING</b> ' + Math.round(S.captain.stamina)
    : S.mode === 'walk' ? '🚶 <b>ON FOOT</b>' : '⛵ <b>SAILING</b>';
  $('pillMode').classList.toggle('walk', S.mode !== 'sail');
  $('btnWalk').textContent = S.mode === 'glide' ? '🪁 Mendarat (G)'
    : S.mode === 'walk' ? '⛵ Naik Perahu (F) · 🪁 Glide (G)' : '🚶 Turun ke Darat (F)';
  const spd = S.mode === 'glide' ? 115 : S.mode === 'walk' ? (S.captain.moving ? 48 : 0)
    : Math.round(Math.hypot(S.boat.vx, S.boat.vy) / 4 * 3.6);
  const dirs = ['→ E', '↘ SE', '↓ S', '↙ SW', '← W', '↖ NW', '↑ N', '↗ NE'];
  const ang = S.mode === 'sail' ? S.boat.ang : S.captain.ang;
  $('pillSpeed').innerHTML = '🧭 <b>' + spd + ' km/h</b> ' + dirs[Math.round(((ang % 6.283) + 6.283) % 6.283 / 0.785) % 8];
  /* banner bahaya */
  const db = $('dangerBanner');
  if (S.dangerText && S.started) { db.hidden = false; db.textContent = S.dangerText; }
  else db.hidden = true;
  /* tombol repair mengikuti keadaan lambung + sandar */
  const need = Math.ceil(S.hullMax - S.hull), rb = $('btnRepair');
  rb.classList.toggle('need', need > 0);
  rb.textContent = need <= 0 ? '🔧 Lambung Utuh 100/100'
    : S.nearIsland ? '🔧 Repair Lambung −' + Math.min(need, S.coins) + ' 🪙 (R)'
    : '🔧 Repair di Pelabuhan (R)';
  const tgt = questTargetIsland();
  const dist = Math.round(Math.hypot(S.boat.x - tgt.x, S.boat.y - tgt.y) / 4);
  $('questDist').textContent = '📍 ' + tgt.name + ' · ' + dist + ' m · ' +
    (tide.open ? 'rute dangkal terbuka, potong jalan!' : 'surut: putar lewat laut dalam');
  $('mapPos').textContent = S.nearIsland ? '⚓ ' + S.nearIsland.name : '🌊 Laut Arusara';
  if (S.marketOpen) {
    const sig = marketIsland().id + '|' + S.dayInfo.day + '|' + S.coins + '|' + cargoCount() + '|' + Math.round(S.hull) + '|' + (S.nearIsland ? 1 : 0);
    if (sig !== S._mktSig) { S._mktSig = sig; renderMarket(); }
  }
  const hint = $('dockHint');
  if (S.nearIsland && !S.marketOpen && S.started) {
    hint.style.display = 'block';
    hint.textContent = S.mode === 'glide' ? '🪁 GLIDING di atas ' + S.nearIsland.name + ' — G mendarat · stamina ' + Math.round(S.captain.stamina) + '/100'
      : S.mode === 'walk'
      ? '🚶 Berjalan di ' + S.nearIsland.name + ' — WASD jalan · E Pasar · F naik perahu di pantai'
      : '⚓ Sandar di ' + S.nearIsland.name + ' — F turun berjalan · E Pasar Terapung' +
        (need > 0 ? ' · R Repair lambung −' + Math.min(need, S.coins) + ' 🪙' : '');
  } else hint.style.display = 'none';
}
