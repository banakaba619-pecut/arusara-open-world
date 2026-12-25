/* State permainan, toast, XP, save/load localStorage. */
'use strict';
const $ = id => document.getElementById(id);
const params = new URLSearchParams(location.search);
const SHOT = params.get('shot');
const SAVE_KEY = 'arusara-save-v1';

const S = {
  t: 8, coins: 120, xp: 0, level: 1, cargo: {}, cargoCap: 20,
  hull: 100, hullMax: 100, hurtAt: -99, poolAt: -99, hurtFlash: 0, dangerText: '',
  title: '', festivalDone: false, festivalUntil: 0, fw: [], fwNext: 0,
  lit: new Set(), quest: ARU.firstQuest(), questIndex: 0,
  boat: { x: 880, y: 1510, vx: 0, vy: 0, ang: -0.5 },
  mode: 'sail', /* 'sail' berlayar | 'walk' jalan kaki di pulau (F) */
  captain: { x: 700, y: 1560, ang: 0, island: null, moving: false, walkPhase: 0, stamina: 100 }, atlasOpen: false,
  cam: { x: 880, y: 1510, scale: 1 }, target: null, wake: [],
  npcs: [], birds: [], keys: {}, nearIsland: null, selGood: 'rempah',
  marketOpen: false, started: false, viewW: innerWidth, viewH: innerHeight,
};
S.tide = ARU.tideAt(S.t); S.dayInfo = ARU.dayAt(S.t); S.weather = ARU.weatherAt(S.t);

/* NPC perahu dagang antar pulau + burung */
[['arunika', 'bara', '#ffd9a8'], ['fajar', 'giri', '#b8f1e4'], ['embun', 'harsa', '#ffc4d6'],
 ['cakra', 'dara', '#c9d8ff'], ['harsa', 'intan', '#fff3c4'], ['bara', 'fajar', '#d9f7c4']].forEach((r, i) => {
  S.npcs.push({ a: r[0], b: r[1], sail: r[2], f: (i * 0.17) % 1, dir: i % 2 ? 1 : -1, speed: 0.016 + i * 0.002, x: 0, y: 0, ang: 0, phase: i * 1.7 });
});
for (let i = 0; i < 14; i++) S.birds.push({ cx: 500 + (i * 211) % 2600, cy: 350 + (i * 173) % 1500, r: 90 + (i * 37) % 160, sp: 0.12 + (i % 5) * 0.03, phase: i * 1.31, x: 0, y: 0 });

function cargoCount() { return Object.values(S.cargo).reduce((a, b) => a + b, 0); }
let toastTimer = 0;
function toast(msg, ms) {
  const el = $('toast'); el.textContent = msg; el.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), ms || 3200);
}
function addXp(n) {
  S.xp += n;
  const lv = 1 + Math.floor(S.xp / 100);
  if (lv > S.level) { S.level = lv; toast('⭐ Naik Level ' + lv + '! Kapten Arusara makin disegani.'); ARU.audio.quest(); }
}
function save(show) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({
      coins: S.coins, xp: S.xp, lit: [...S.lit], cargo: S.cargo,
      quest: S.quest, questIndex: S.questIndex, t: S.t,
      hull: Math.round(S.hull), title: S.title, festivalDone: S.festivalDone,
      boat: { x: S.boat.x, y: S.boat.y },
      mode: S.mode, captain: { x: S.captain.x, y: S.captain.y, island: S.captain.island, stamina: Math.round(S.captain.stamina) },
    }));
    $('btnSave').textContent = '💾 Tersimpan · Lv ' + S.level + ' · 🗼 ' + S.lit.size + '/27';
    if (show) toast('💾 Progress tersimpan — Lv ' + S.level + ', ' + S.coins + ' koin, mercusuar ' + S.lit.size + '/27, lambung ' + Math.round(S.hull) + '/100');
  } catch (e) { /* localStorage tak tersedia: game tetap jalan */ }
}
function load() {
  try {
    const d = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
    if (!d) return false;
    S.coins = d.coins; S.xp = d.xp; S.level = 1 + Math.floor(S.xp / 100);
    S.lit = new Set(d.lit); S.cargo = d.cargo || {}; S.quest = d.quest;
    S.questIndex = d.questIndex || 0; S.t = d.t || 8;
    S.hull = d.hull === undefined ? 100 : d.hull;
    S.title = d.title || ''; S.festivalDone = !!d.festivalDone;
    if (d.boat) { S.boat.x = d.boat.x; S.boat.y = d.boat.y; S.cam.x = d.boat.x; S.cam.y = d.boat.y; }
    if ((d.mode === 'walk' || d.mode === 'glide') && d.captain) {
      S.mode = d.mode; S.captain.stamina = d.captain.stamina === undefined ? 100 : d.captain.stamina;
      S.captain.x = d.captain.x; S.captain.y = d.captain.y; S.captain.island = d.captain.island;
      S.cam.x = d.captain.x; S.cam.y = d.captain.y;
    }
    return true;
  } catch (e) { return false; }
}
