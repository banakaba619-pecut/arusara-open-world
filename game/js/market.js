/* Pasar terapung UI: harga, ramalan besok 9 pulau, baris repair. */
'use strict';
function marketIsland() {
  if (S.nearIsland) return S.nearIsland;
  let best = null, bd = 1e9;
  for (const isl of ARU.ISLANDS) { const d = Math.hypot(S.boat.x - isl.x, S.boat.y - isl.y); if (d < bd) { bd = d; best = isl; } }
  return best;
}
function renderMarket() {
  const isl = marketIsland(), day = S.dayInfo.day;
  $('marketIsland').textContent = isl.name + ' ' + isl.icon;
  $('marketSub').textContent = (S.nearIsland ? 'Sandar di ' + isl.landmark : 'Harga ' + isl.name + ' (berlayar lebih dekat untuk sandar)') +
    ' · Hari ' + day + ' · koin ' + S.coins + ' · muatan ' + cargoCount() + '/' + S.cargoCap;
  const need = Math.ceil(S.hullMax - S.hull);
  $('repairRow').classList.toggle('ok', need <= 0);
  $('repairText').textContent = need <= 0
    ? '🔧 Lambung 100/100 — utuh, siap berlayar'
    : '🔧 Lambung ' + Math.round(S.hull) + '/100 rusak — repair penuh ' + need + ' 🪙' + (S.nearIsland ? ' di ' + isl.name : ' (sandar dulu!)');
  $('btnRepairMarket').textContent = need <= 0 ? 'Utuh ✓' : 'Repair −' + Math.min(need, S.coins) + ' 🪙';
  $('btnRepairMarket').disabled = need <= 0;
  $('marketRows').innerHTML = ARU.GOODS.map(g => {
    const p = ARU.priceAt(isl.id, g.id, day), tomorrow = ARU.priceAt(isl.id, g.id, day + 1);
    const best = ARU.bestSellToday(g.id, day), own = S.cargo[g.id] || 0;
    const arrow = tomorrow > p ? '▲' : tomorrow < p ? '▼' : '▬';
    return '<div class="mrow' + (S.selGood === g.id ? ' sel' : '') + '" data-good="' + g.id + '">' +
      '<span class="ic">' + g.icon + '</span>' +
      '<span class="nm">' + g.name + (isl.spec === g.id ? ' ⭐produsen' : '') +
      '<small>punya ' + own + ' · jual termahal hari ini: ' + best.island.name + ' ' + best.price + ' 🪙</small></span>' +
      '<span class="pr">' + p + ' 🪙<small>besok ' + arrow + ' ' + tomorrow + '</small></span>' +
      '<button data-buy="' + g.id + '">Beli</button>' +
      '<button class="sell" data-sell="' + g.id + '">Jual</button></div>';
  }).join('');
  $('fcName').textContent = ARU.goodById(S.selGood).name;
  $('forecast').innerHTML = ARU.forecast(S.selGood, day).map(r =>
    '<div class="fc' + (r.bestSell ? ' best' : '') + '">' + r.island.icon + ' ' + r.island.name +
    '<b>' + r.tomorrow + ' 🪙</b><small>hari ini ' + r.today + (r.bestSell ? ' · ⭐ jual di sini besok' : r.bestBuy ? ' · termurah besok' : '') + '</small></div>'
  ).join('');
  const g = ARU.goodById(S.selGood), best = ARU.bestSellToday(S.selGood, day);
  $('marketFoot').textContent = '💡 Rute untung ' + g.name + ': beli di pulau produsen ⭐, jual hari ini termahal di ' +
    best.island.name + ' (' + best.price + ' 🪙). Ramalan besok di atas persis — harga ditentukan seed dunia, bukan tebakan.';
  document.querySelectorAll('#marketRows .mrow').forEach(row => {
    row.addEventListener('click', e => { if (e.target.tagName !== 'BUTTON') { S.selGood = row.dataset.good; renderMarket(); } });
  });
  document.querySelectorAll('[data-buy]').forEach(b => b.addEventListener('click', () => trade(b.dataset.buy, 1)));
  document.querySelectorAll('[data-sell]').forEach(b => b.addEventListener('click', () => trade(b.dataset.sell, -1)));
}
function trade(goodId, dir) {
  const isl = marketIsland(), g = ARU.goodById(goodId);
  const price = ARU.priceAt(isl.id, goodId, S.dayInfo.day);
  if (dir > 0) {
    if (S.coins < price) { toast('🪙 Koin kurang: ' + g.name + ' seharga ' + price + ' di ' + isl.name); return false; }
    if (cargoCount() >= S.cargoCap) { toast('📦 Muatan penuh ' + S.cargoCap + '/' + S.cargoCap); return false; }
    S.coins -= price; S.cargo[goodId] = (S.cargo[goodId] || 0) + 1;
    toast('🛒 Beli 1 ' + g.icon + ' ' + g.name + ' di ' + isl.name + ' — ' + price + ' 🪙');
  } else {
    if (!(S.cargo[goodId] > 0)) { toast('📦 Kamu tidak membawa ' + g.name); return false; }
    S.cargo[goodId]--; S.coins += price;
    toast('💰 Jual 1 ' + g.icon + ' ' + g.name + ' di ' + isl.name + ' — +' + price + ' 🪙');
  }
  ARU.audio.coin(); save(); renderMarket(); return true;
}
function toggleMarket(force) {
  S.marketOpen = force !== undefined ? force : !S.marketOpen;
  $('market').hidden = !S.marketOpen;
  if (S.marketOpen) renderMarket();
}
