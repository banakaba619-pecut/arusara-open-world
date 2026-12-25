/* Boot + loop + API probe pengujian otomatis. */
'use strict';
if (SHOT) stage(SHOT);
else if (!params.has('fresh') && load()) {
  dismissCover();
  toast('👋 Selamat datang kembali, ' + (S.title || 'Kapten') + '! Progress dimuat: Lv ' + S.level + ', mercusuar ' + S.lit.size + '/27, lambung ' + Math.round(S.hull) + '/100');
}
resize(); refreshQuest(); refreshHud(); save();
const ctx = canvas.getContext('2d'), mctx = $('minimap').getContext('2d');
let last = performance.now(), frames = 0, hudAt = 0;
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  step(dt);
  ARU.render(ctx, S, S.viewW, S.viewH);
  ARU.renderMinimap(mctx, S);
  if (now - hudAt > 120) { hudAt = now; refreshHud(); }
  if (++frames === 12) window.__shotReady = true;
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

window.__ARUSARA__ = {
  S, ARU,
  api: {
    teleport(x, y) { S.boat.x = x; S.boat.y = y; S.cam.x = x; S.cam.y = y; S.boat.vx = S.boat.vy = 0; },
    setTime(t) { S.t = t; },
    acceptQuest, trade, toggleMarket, save,
    toggleWalk: () => ARU.toggleWalk(), toggleGlide: () => ARU.toggleGlide(),
    toggleAtlas: f => ARU.toggleAtlas(f), routePlan: () => ARU.routePlan(),
    repair: () => ARU.repairHull(),
    state() {
      return {
        t: S.t, coins: S.coins, level: S.level, lit: S.lit.size, cargo: { ...S.cargo },
        hull: Math.round(S.hull), title: S.title, festivalDone: S.festivalDone,
        festivalActive: S.festivalUntil > S.t, fireworks: S.fw.length, danger: S.dangerText,
        boat: { x: Math.round(S.boat.x), y: Math.round(S.boat.y) },
        mode: S.mode,
        captain: { x: Math.round(S.captain.x), y: Math.round(S.captain.y), island: S.captain.island },
        tide: { phase: S.tide.phase, open: S.tide.open, openCount: S.tide.openCount, nextIn: S.tide.nextIn, nextWhat: S.tide.nextWhat },
        quest: { ...S.quest }, near: S.nearIsland ? S.nearIsland.id : null,
        day: S.dayInfo.day, clock: S.dayInfo.label, weather: S.weather.kind,
        islands: ARU.ISLANDS.length, lighthouses: ARU.LIGHTHOUSES.length, shallows: ARU.SHALLOWS.length,
        reefs: ARU.REEFS.length, whirlpools: ARU.WHIRLPOOLS.length,
      };
    },
  },
};
/* Kontrak playable-prototype: bot bisa memainkan tanpa keyboard fisik. */
window.__game = {
  actions: ['left', 'right', 'up', 'down', 'ashore', 'glide', 'atlas', 'market', 'quest'],
  state() {
    const s = window.__ARUSARA__.api.state();
    return { status: 'playing', tick: Math.round(S.t * 60), score: S.lit.size * 100 + S.coins, ...s };
  },
  start() { dismissCover(); },
  reset() { localStorage.removeItem(SAVE_KEY); location.href = location.pathname + '?fresh=1'; },
  input(action, down) {
    const map = { left: 'a', right: 'd', up: 'w', down: 's' };
    if (map[action]) S.keys[map[action]] = !!down;
    else if (down && action === 'ashore') ARU.toggleWalk();
    else if (down && action === 'glide') ARU.toggleGlide();
    else if (down && action === 'atlas') ARU.toggleAtlas();
    else if (down && action === 'market') toggleMarket();
    else if (down && action === 'quest') acceptQuest();
  },
  step(n) { for (let i = 0; i < n; i++) step(1 / 60); },
  seed() { /* dunia deterministik seed tetap ARU.SEED */ },
};
