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
  $('tideNext').textContent = '⏭ ' + tide.nextWhat + ' dalam ' + ARU.fmtClock(tide.nextIn) +
    ' · lalu ' + tide.forecast[1].what + ' +' + ARU.fmtClock(tide.forecast[1].inSec);
  $('pillTide').classList.toggle('low', !tide.open);
  /* counter RAKSASA di cover hero (terbaca thumbnail 253px) */
  $('coverTideCount').textContent = tide.openCount + '/' + tide.total;
  $('coverTideLabel').textContent = tide.open ? 'TIDE ROUTES OPEN' : 'TIDE ROUTES CLOSED';
  $('coverTideNext').textContent = (tide.open ? 'low tide closes them in ' : 'high tide opens them in ') +
    ARU.fmtClock(tide.forecast.find(f => f.what.includes('TERBUKA') || f.what.includes('TERTUTUP')).inSec) +
    ' · ' + tide.phase + ' ' + tide.meters + ' m';
  $('coverTide').classList.toggle('low', !tide.open);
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
    hint.textContent = '⚓ Sandar di ' + S.nearIsland.name + ' — E Pasar Terapung' +
      (need > 0 ? ' · R Repair lambung −' + Math.min(need, S.coins) + ' 🪙' : '');
  } else hint.style.display = 'none';
}
