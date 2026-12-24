/* Pasang surut — signature mechanic Arusara.
   Siklus 100 dtk: PASANG 40 (rute dangkal terbuka) → SURUT 40 (tertutup)
   diselingi transisi 10+10. Forecast persis: kejadian berikut + jamnya. */
'use strict';
ARU.TIDE_CYCLE = 100;
ARU.tideAt = function (t) {
  const p = ((t % ARU.TIDE_CYCLE) + ARU.TIDE_CYCLE) % ARU.TIDE_CYCLE;
  let level, phase;
  if (p < 40) { level = 1; phase = 'PASANG'; }
  else if (p < 50) { level = 1 - (p - 40) / 10 * 2; phase = 'MENURUN'; }
  else if (p < 90) { level = -1; phase = 'SURUT'; }
  else { level = -1 + (p - 90) / 10 * 2; phase = 'MENAIK'; }
  const open = level > 0.05;
  /* forecast persis: 3 kejadian berikutnya dari jadwal siklus tetap */
  const EVENTS = [
    [40, 'air mulai surut'], [45, 'rute dangkal TERTUTUP'],
    [90, 'air mulai pasang'], [95, 'rute dangkal TERBUKA'],
  ];
  const upcoming = [];
  for (let cycle = 0; cycle < 3 && upcoming.length < 3; cycle++)
    for (const [at, what] of EVENTS) {
      const d = at + cycle * ARU.TIDE_CYCLE - p;
      if (d > 0) upcoming.push({ inSec: Math.ceil(d), what });
    }
  const forecast = upcoming.slice(0, 3);
  return {
    p, level, phase, open,
    openCount: open ? ARU.SHALLOWS.length : 0,
    total: ARU.SHALLOWS.length,
    meters: (level * 1.8).toFixed(1).replace('.', ','),
    nextIn: forecast[0].inSec, nextWhat: forecast[0].what,
    forecast,
  };
};
ARU.fmtClock = function (sec) {
  sec = Math.max(0, Math.round(sec));
  return Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0');
};
/* Cuaca deterministik per segmen 45 dtk: cerah / angin / hujan */
ARU.weatherAt = function (t) {
  const seg = Math.floor(t / 45);
  const r = ARU.rng(ARU.SEED + 6000 + seg * 17)();
  if (r < 0.5) return { kind: 'cerah', label: '🌤️ Cerah', wind: 0 };
  if (r < 0.78) return { kind: 'angin', label: '💨 Angin timur', wind: 26 };
  return { kind: 'hujan', label: '🌧️ Hujan', wind: 10 };
};
/* Siklus hari 180 dtk = 24 jam game; mulai 08:00 */
ARU.DAY_LEN = 180;
ARU.dayAt = function (t) {
  const day = Math.floor(t / ARU.DAY_LEN) + 1;
  const frac = ((t % ARU.DAY_LEN) / ARU.DAY_LEN + 8 / 24) % 1;
  const hh = Math.floor(frac * 24), mm = Math.floor((frac * 24 - hh) * 60);
  /* kegelapan 0 siang .. 1 malam */
  const sun = Math.sin((frac - 0.25) * Math.PI * 2);
  const dark = Math.min(1, Math.max(0, 0.55 - sun * 0.85));
  return { day, hh, mm, frac, dark, label: String(hh).padStart(2, '0') + ':' + String(mm).padStart(2, '0') };
};
