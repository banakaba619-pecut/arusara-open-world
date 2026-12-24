/* Staging screenshot deterministik v2: cover hero, bahaya, pasar, festival. */
'use strict';
function stage(name) {
  if (name === 'cover') { /* hero skala dunia: peta besar + counter 6/6 raksasa */
    S.zoomMul = 0.58;
    S.t = 8; S.boat.x = 900; S.boat.y = 1560; S.boat.ang = -0.45;
    S.quest.stage = 'deliver'; S.cargo = { rempah: 3 }; S.coins = 186; S.xp = 120; S.level = 2; S.hull = 100;
    ['L1', 'L2', 'L16'].forEach(id => S.lit.add(id));
    showCover();
  } else if (name === 'hazard') { /* surut 0/6 + karang + pusaran + lambung rusak */
    S.zoomMul = 0.86;
    S.t = 365; /* SURUT, pagi hari ke-3 */
    S.boat.x = 972; S.boat.y = 1432; S.boat.ang = 0.5;
    S.quest = { index: 1, from: 'bara', to: 'fajar', good: 'kopi', qty: 4, reward: 84, stage: 'deliver' };
    S.cargo = { kopi: 4 }; S.coins = 342; S.xp = 260; S.level = 3; S.hull = 58;
    ARU.LIGHTHOUSES.slice(0, 9).forEach(L => S.lit.add(L.id));
    dismissCover();
  } else if (name === 'market') { /* pasar ramalan + baris repair lambung rusak */
    S.t = 22; S.boat.x = 1560; S.boat.y = 1470; S.boat.ang = -1.2;
    S.quest = { index: 3, from: 'fajar', to: 'giri', good: 'rempah', qty: 3, reward: 88, stage: 'deliver' };
    S.cargo = { rempah: 3, mutiara: 2 }; S.coins = 428; S.xp = 310; S.level = 4; S.hull = 64;
    ARU.LIGHTHOUSES.slice(0, 12).forEach(L => S.lit.add(L.id));
    ['L16', 'L17', 'L18'].forEach(id => S.lit.add(id));
    dismissCover(); toggleMarket(true);
  } else if (name === 'festival') { /* malam 27/27 + kembang api + gelar */
    S.zoomMul = 0.9;
    S.t = 105; /* 22:00, pasang */
    S.boat.x = 1980; S.boat.y = 1080; S.boat.ang = 0.1;
    S.quest = { index: 2, from: 'fajar', to: 'giri', good: 'kain', qty: 3, reward: 92, stage: 'deliver' };
    S.cargo = { kain: 3 }; S.coins = 910; S.xp = 520; S.level = 6; S.hull = 92;
    ARU.LIGHTHOUSES.forEach(L => S.lit.add(L.id));
    dismissCover();
    ARU.startFestival({ noBonus: true, quiet: true });
  } else if (name === 'tide') { /* alias lama: surut */
    stage('hazard'); return;
  } else if (name === 'night') { /* alias lama: festival malam */
    stage('festival'); return;
  }
  S.cam.x = S.boat.x; S.cam.y = S.boat.y;
  S.tide = ARU.tideAt(S.t); S.dayInfo = ARU.dayAt(S.t); S.weather = ARU.weatherAt(S.t);
}
