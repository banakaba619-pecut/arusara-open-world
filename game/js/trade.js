/* Pasar terapung — harga deterministik per pulau per hari + ramalan besok persis. */
'use strict';
ARU.GOODS = [
  { id: 'rempah', name: 'Rempah', icon: '🌶️', base: 22 },
  { id: 'kopi', name: 'Kopi', icon: '☕', base: 16 },
  { id: 'kain', name: 'Kain Tenun', icon: '🧵', base: 18 },
  { id: 'mutiara', name: 'Mutiara', icon: '🦪', base: 34 },
  { id: 'kayu', name: 'Kayu Jati', icon: '🪵', base: 12 },
  { id: 'ikan', name: 'Ikan Asin', icon: '🐟', base: 9 },
];
ARU.goodById = id => ARU.GOODS.find(g => g.id === id);
/* Harga pasti: seed + pulau + barang + hari. Spesialisasi pulau = murah. */
ARU.priceAt = function (islandId, goodId, day) {
  const isl = ARU.islandById(islandId), good = ARU.goodById(goodId);
  const r = ARU.rng(ARU.hash(islandId + '|' + goodId + '|' + day) ^ ARU.SEED)();
  /* produsen selalu murah (0,52×–0,80×), pulau lain 0,85×–1,55× */
  const mult = isl.spec === goodId ? 0.52 + r * 0.28 : 0.85 + r * 0.7;
  return Math.max(3, Math.round(good.base * mult));
};
/* Ramalan besok untuk semua pulau + penanda termurah/termahal */
ARU.forecast = function (goodId, day) {
  const rows = ARU.ISLANDS.map(isl => ({
    island: isl, today: ARU.priceAt(isl.id, goodId, day),
    tomorrow: ARU.priceAt(isl.id, goodId, day + 1),
  }));
  const max = Math.max(...rows.map(r => r.tomorrow));
  const min = Math.min(...rows.map(r => r.tomorrow));
  rows.forEach(r => { r.bestSell = r.tomorrow === max; r.bestBuy = r.tomorrow === min; });
  return rows;
};
ARU.bestSellToday = function (goodId, day) {
  let best = null;
  for (const isl of ARU.ISLANDS) {
    const p = ARU.priceAt(isl.id, goodId, day);
    if (!best || p > best.price) best = { island: isl, price: p };
  }
  return best;
};
