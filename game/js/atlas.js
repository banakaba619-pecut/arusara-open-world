/* Atlas & Progress v5: peta penuh + counter progres + perencana 3 rute eksak.
   Menjawab pola sampel 51-100: atlas % restored dan pilihan rute berjarak/waktu. */
'use strict';
ARU.routePlan = function () {
  const tgt = questTargetIsland();
  const from = S.mode === 'sail' ? S.boat : S.captain;
  const px = Math.hypot(tgt.x - from.x, tgt.y - from.y);
  const m = Math.round(px * 0.9); /* skala dunia: 3400px ≈ 3,1 km */
  const eta = sec => Math.floor(sec / 60) + ':' + String(Math.round(sec % 60)).padStart(2, '0');
  const routeEv = S.tide.forecast.find(f => f.what.includes('TERBUKA') || f.what.includes('TERTUTUP'));
  return [
    { icon: '⛵', name: '1 · SHALLOW SHORTCUT', dist: m, eta: eta(m / 16),
      note: S.tide.open ? '6/6 open · closes in ' + ARU.fmtClock(routeEv.inSec) : '0/6 closed · opens in ' + ARU.fmtClock(routeEv.inSec),
      best: S.tide.open },
    { icon: '🌊', name: '2 · DEEP-SEA DETOUR', dist: Math.round(m * 1.35), eta: eta(m * 1.35 / 16),
      note: 'always open · +35% · dodges sandbars', best: !S.tide.open },
    { icon: '🪁', name: '3 · KITE GLIDE (G)', dist: m, eta: eta(m / 32),
      note: 'fastest · stamina ' + Math.round(S.captain.stamina) + '/100 · land on any island', best: false },
  ];
};
ARU.renderAtlas = function () {
  const pct = Math.round(S.lit.size / 27 * 100);
  $('atlasPct').textContent = pct + '%';
  $('atlasRing').style.background =
    'conic-gradient(#ffd34d ' + pct * 3.6 + 'deg,#ffffff26 0)';
  $('atlasRank').textContent = S.lit.size >= 27 ? '🏆 Kapten Cahaya Arusara'
    : 'Rank ' + (1 + Math.floor(S.lit.size / 5)) + ' · Lv ' + S.level + ' · ' + S.coins + ' 🪙';
  const tiles = [
    [S.lit.size + '/27', 'LIGHTHOUSES', '#e0455a'],
    ['9/9', 'ISLANDS · WALK·SAIL·GLIDE', '#f28c13'],
    [S.tide.openCount + '/6', 'TIDE ROUTES ' + (S.tide.open ? 'OPEN' : 'CLOSED'), '#0a9d8f'],
    ['54', 'MARKET FORECASTS', '#7c5cd6'],
    ['12', 'REEFS ⚠', '#d6336c'],
    ['3', 'WHIRLPOOLS 🌀', '#5b5bd6'],
    ['#' + (S.questIndex + 1), 'DELIVERY QUEST', '#b8860b'],
    [Math.round(S.hull) + '/100', 'HULL HP', '#2f9e44'],
  ];
  $('atlasTiles').innerHTML = tiles.map(t =>
    '<div class="atile" style="background:' + t[2] + '"><b>' + t[0] + '</b><span>' + t[1] + '</span></div>').join('');
  const tgt = questTargetIsland();
  $('atlasRouteHead').textContent = '🧭 ROUTE PLANNER → ' + tgt.name.toUpperCase() +
    ' · quest #' + (S.questIndex + 1) + ' · reward +' + S.quest.reward + ' 🪙';
  $('atlasRoutes').innerHTML = ARU.routePlan().map(r =>
    '<div class="aroute' + (r.best ? ' best' : '') + '"><b>' + r.icon + ' ' + r.name + '</b>' +
    '<strong>' + r.dist.toLocaleString('id-ID') + ' m · ETA ' + r.eta + '</strong>' +
    '<span>' + r.note + '</span></div>').join('');
  ARU.renderMinimap($('atlasMap').getContext('2d'), S);
};
ARU.toggleAtlas = function (force) {
  const el = $('atlas');
  const open = force !== undefined ? force : el.hidden;
  el.hidden = !open;
  S.atlasOpen = open;
  if (open) { dismissCover(); ARU.renderAtlas(); }
  return open;
};
