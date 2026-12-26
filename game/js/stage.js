/* Staging screenshot deterministik v6: in-world full-frame, HUD ramping. */
  document.body.classList.add('shot');
'use strict';
function stage(name) {
  document.body.dataset.shot = name;
  S.mode = 'sail'; S.cleanCover = name === 'cover';
  if (name === 'cover') { /* hero: perahu+kapten besar, counter, sebelum-sesudah */
    S.zoomMul = 1.28;
    S.t = 8; S.boat.x = 1210; S.boat.y = 1540; S.boat.ang = -0.35;
    S.quest.stage = 'deliver'; S.cargo = { rempah: 3 }; S.coins = 186; S.xp = 120; S.level = 2; S.hull = 100;
    ['L1', 'L2', 'L16'].forEach(id => S.lit.add(id));
    showCover();
  } else if (name === 'glide' || name === 'walk') { /* GLIDING layangan di atas laut Fajar */
    S.zoomMul = 1.34;
    S.t = 18;
    S.boat.x = 1325; S.boat.y = 1245; S.boat.ang = 0.5;
    S.captain.x = 1410; S.captain.y = 1145; S.captain.island = 'fajar';
    S.captain.moving = true; S.captain.walkPhase = 1.2; S.captain.ang = -0.4;
    S.captain.stamina = 72;
    S.mode = 'glide';
    S.quest = { index: 1, from: 'fajar', to: 'intan', good: 'kopi', qty: 4, reward: 84, stage: 'deliver' };
    S.cargo = { kopi: 4 }; S.coins = 342; S.xp = 260; S.level = 3; S.hull = 88;
    ARU.LIGHTHOUSES.slice(0, 9).forEach(L => S.lit.add(L.id));
    dismissCover();
  } else if (name === 'hazard' || name === 'tide') { /* surut 0/6 + karang + pusaran */
    S.zoomMul = 1.08;
    S.t = 365; /* SURUT, pagi hari ke-3 */
    S.boat.x = 972; S.boat.y = 1432; S.boat.ang = 0.5;
    S.quest = { index: 1, from: 'bara', to: 'fajar', good: 'kopi', qty: 4, reward: 84, stage: 'deliver' };
    S.cargo = { kopi: 4 }; S.coins = 342; S.xp = 260; S.level = 3; S.hull = 58;
    ARU.LIGHTHOUSES.slice(0, 9).forEach(L => S.lit.add(L.id));
    dismissCover();
  } else if (name === 'market') { /* pasar ramalan + repair */
    S.t = 22; S.boat.x = 1560; S.boat.y = 1470; S.boat.ang = -1.2;
    S.quest = { index: 3, from: 'fajar', to: 'giri', good: 'rempah', qty: 3, reward: 88, stage: 'deliver' };
    S.cargo = { rempah: 3, mutiara: 2 }; S.coins = 428; S.xp = 310; S.level = 4; S.hull = 64;
    ARU.LIGHTHOUSES.slice(0, 12).forEach(L => S.lit.add(L.id));
    ['L16', 'L17', 'L18'].forEach(id => S.lit.add(id));
    dismissCover(); toggleMarket(true);
  } else if (name === 'atlas') { /* atlas 70% + perencana 3 rute */
    S.t = 40;
    S.boat.x = 900; S.boat.y = 900; S.boat.ang = -0.35; S.dangerText = '';
    S.quest = { index: 4, from: 'arunika', to: 'giri', good: 'mutiara', qty: 3, reward: 96, stage: 'deliver' };
    S.questIndex = 4;
    S.cargo = { mutiara: 3 }; S.coins = 642; S.xp = 430; S.level = 5; S.hull = 86;
    ARU.LIGHTHOUSES.slice(0, 19).forEach(L => S.lit.add(L.id));
    dismissCover(); ARU.toggleAtlas(true);
  } else if (name === 'festival' || name === 'night') { /* malam 27/27 */
    S.zoomMul = 0.95;
    S.t = 105; /* 22:00, pasang */
    S.boat.x = 1980; S.boat.y = 1080; S.boat.ang = 0.1;
    S.quest = { index: 2, from: 'fajar', to: 'giri', good: 'kain', qty: 3, reward: 92, stage: 'deliver' };
    S.cargo = { kain: 3 }; S.coins = 910; S.xp = 520; S.level = 6; S.hull = 92;
    ARU.LIGHTHOUSES.forEach(L => S.lit.add(L.id));
    dismissCover();
    ARU.startFestival({ noBonus: true, quiet: true });
  }
  const actor = S.mode === 'sail' ? S.boat : S.captain;
  S.cam.x = actor.x - (name === 'cover' ? 190 : 0); S.cam.y = actor.y - (name === 'cover' ? 55 : 0);
  S.tide = ARU.tideAt(S.t); S.dayInfo = ARU.dayAt(S.t); S.weather = ARU.weatherAt(S.t);
}
