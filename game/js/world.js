/* Arusara — data dunia deterministik (seed tetap). */
'use strict';
const ARU = window.ARU = window.ARU || {};
ARU.SEED = 20261224;
ARU.WORLD = { w: 3400, h: 2300 };
/* RNG deterministik mulberry32 */
ARU.rng = function (seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
ARU.hash = function (str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };

/* 9 pulau bernama + landmark khas. x,y pusat; r radius darat. */
ARU.ISLANDS = [
  { id: 'arunika', name: 'Arunika', landmark: 'Pelabuhan Fajar', icon: '⚓', kind: 'harbor', x: 520, y: 1620, r: 215, grass: '#3fae6a', sand: '#f2d492', spec: 'rempah' },
  { id: 'bara', name: 'Bara', landmark: 'Gunung Bara', icon: '🌋', kind: 'volcano', x: 1180, y: 1880, r: 205, grass: '#5d9c52', sand: '#e8c98a', spec: 'kopi' },
  { id: 'cakra', name: 'Cakrawala', landmark: 'Menara Langit', icon: '🗼', kind: 'tower', x: 1850, y: 1720, r: 195, grass: '#46b08a', sand: '#f6dd9e', spec: 'kain' },
  { id: 'dara', name: 'Dara', landmark: 'Kincir Angin Dara', icon: '🎡', kind: 'windmill', x: 2620, y: 1800, r: 210, grass: '#63bb5e', sand: '#f2d492', spec: 'kayu' },
  { id: 'embun', name: 'Embun', landmark: 'Hutan Bakau Embun', icon: '🌿', kind: 'mangrove', x: 760, y: 980, r: 200, grass: '#2f9e63', sand: '#ecd096', spec: 'ikan' },
  { id: 'fajar', name: 'Fajar', landmark: 'Pasar Terapung Fajar', icon: '🛶', kind: 'market', x: 1560, y: 1120, r: 225, grass: '#4cb56e', sand: '#f7e2a4', spec: 'rempah' },
  { id: 'giri', name: 'Giri', landmark: 'Candi Giri', icon: '🛕', kind: 'temple', x: 2380, y: 1020, r: 205, grass: '#55a86b', sand: '#eed49a', spec: 'mutiara' },
  { id: 'harsa', name: 'Harsa', landmark: 'Kebun Kelapa Harsa', icon: '🥥', kind: 'palms', x: 1080, y: 430, r: 195, grass: '#3dbb7d', sand: '#f8e6ac', spec: 'kopi' },
  { id: 'intan', name: 'Intan', landmark: 'Kristal Intan', icon: '💎', kind: 'crystal', x: 2050, y: 420, r: 200, grass: '#4aa88f', sand: '#f2dca6', spec: 'mutiara' },
];
ARU.islandById = id => ARU.ISLANDS.find(i => i.id === id);

/* Rute dangkal (signature): gerbang pasir antar pulau.
   Terbuka saat PASANG, tertutup gundukan pasir saat SURUT. */
ARU.SHALLOWS = [
  { id: 's1', a: 'arunika', b: 'embun', x1: 560, y1: 1330, x2: 740, y2: 1210 },
  { id: 's2', a: 'bara', b: 'fajar', x1: 1300, y1: 1620, x2: 1480, y2: 1380 },
  { id: 's3', a: 'fajar', b: 'giri', x1: 1800, y1: 1080, x2: 2160, y2: 1040 },
  { id: 's4', a: 'embun', b: 'harsa', x1: 880, y1: 760, x2: 1000, y2: 640 },
  { id: 's5', a: 'harsa', b: 'intan', x1: 1300, y1: 430, x2: 1830, y2: 420 },
  { id: 's6', a: 'cakra', b: 'dara', x1: 2060, y1: 1760, x2: 2400, y2: 1790 },
];
/* Rute laut dalam (selalu terbuka) untuk minimap */
ARU.DEEP_ROUTES = [
  ['arunika', 'bara'], ['bara', 'cakra'], ['fajar', 'cakra'], ['giri', 'dara'],
  ['embun', 'fajar'], ['intan', 'giri'], ['arunika', 'embun'], ['harsa', 'fajar'],
];

/* 27 mercusuar: 3 per pulau di titik karang pesisir (deterministik). */
ARU.LIGHTHOUSES = [];
ARU.ISLANDS.forEach((isl, ii) => {
  const rnd = ARU.rng(ARU.SEED + ii * 977);
  for (let k = 0; k < 3; k++) {
    const ang = (k / 3) * Math.PI * 2 + ii * 0.7 + rnd() * 0.5;
    const dist = isl.r + 95 + rnd() * 70;
    ARU.LIGHTHOUSES.push({
      id: 'L' + (ii * 3 + k + 1), island: isl.id,
      name: 'Mercusuar ' + isl.name + ' ' + ['Utara', 'Timur', 'Selatan'][k],
      x: Math.round(isl.x + Math.cos(ang) * dist),
      y: Math.round(isl.y + Math.sin(ang) * dist),
    });
  }
});

/* Dekorasi deterministik per pulau: pohon & rumah */
ARU.decor = {};
ARU.ISLANDS.forEach((isl, ii) => {
  const rnd = ARU.rng(ARU.SEED * 3 + ii * 131);
  const trees = [], houses = [];
  for (let i = 0; i < 26; i++) {
    const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * isl.r * 0.78;
    trees.push({ x: isl.x + Math.cos(a) * d, y: isl.y + Math.sin(a) * d * 0.82, s: 0.75 + rnd() * 0.7, palm: rnd() > 0.45 });
  }
  for (let i = 0; i < 7; i++) {
    const a = rnd() * Math.PI * 2, d = isl.r * (0.35 + rnd() * 0.45);
    houses.push({ x: isl.x + Math.cos(a) * d, y: isl.y + Math.sin(a) * d * 0.8, rot: rnd() * 0.6 - 0.3, hue: Math.floor(rnd() * 4) });
  }
  ARU.decor[isl.id] = { trees, houses };
});
/* Bui & karang laut (dekorasi kecil) */
ARU.ROCKS = (() => {
  const rnd = ARU.rng(ARU.SEED + 55), out = [];
  for (let i = 0; i < 46; i++) out.push({ x: 120 + rnd() * (ARU.WORLD.w - 240), y: 120 + rnd() * (ARU.WORLD.h - 240), s: 8 + rnd() * 22 });
  return out;
})();

/* BAHAYA NYATA v2: 12 karang perusak lambung + 3 pusaran penyedot.
   Posisi tetap di laut terbuka (jauh dari dermaga), selalu berlabel ⚠. */
ARU.REEFS = [
  [1090, 1340], [1380, 860], [1960, 1420], [2850, 1450], [420, 760], [1620, 560],
  [2680, 640], [920, 2050], [2200, 2050], [3100, 1050], [300, 1250], [2380, 1420],
].map((p, i) => ({ id: 'reef' + (i + 1), x: p[0], y: p[1], r: 48 }));
ARU.WHIRLPOOLS = [
  [1240, 1180], [2280, 760], [640, 2050],
].map((p, i) => ({ id: 'pool' + (i + 1), x: p[0], y: p[1], r: 88 }));
