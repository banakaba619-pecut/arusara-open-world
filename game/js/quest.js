/* Quest antar barang — urutan deterministik, penanda emas, hadiah skala jarak. */
'use strict';
ARU.questAt = function (index) {
  const rnd = ARU.rng(ARU.SEED + 4242 + index * 7919);
  const from = ARU.ISLANDS[Math.floor(rnd() * 9)];
  let to = ARU.ISLANDS[Math.floor(rnd() * 9)];
  if (to.id === from.id) to = ARU.ISLANDS[(ARU.ISLANDS.indexOf(from) + 3) % 9];
  const good = ARU.GOODS[Math.floor(rnd() * ARU.GOODS.length)];
  const qty = 2 + Math.floor(rnd() * 4);
  const dist = Math.hypot(to.x - from.x, to.y - from.y);
  const reward = Math.round(30 + dist / 28 + qty * 4);
  return { index, from: from.id, to: to.id, good: good.id, qty, reward, stage: 'offer' };
};
/* Quest pembuka tetap: staging cover langsung terbaca */
ARU.firstQuest = function () {
  return { index: 0, from: 'arunika', to: 'fajar', good: 'rempah', qty: 3, reward: 78, stage: 'offer' };
};
