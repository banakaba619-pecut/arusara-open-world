/* Quest antar barang: terima → muat di asal → antar ke tujuan. */
'use strict';
function questTargetIsland() {
  if (!S.quest || S.quest.stage === 'offer') return ARU.islandById(S.quest ? S.quest.from : 'arunika');
  return ARU.islandById(S.quest.stage === 'pickup' ? S.quest.from : S.quest.to);
}
function acceptQuest() {
  if (!S.quest || S.quest.stage !== 'offer') return false;
  S.quest.stage = 'pickup';
  const g = ARU.goodById(S.quest.good);
  toast('🧭 Quest diterima: ambil ' + S.quest.qty + ' ' + g.name + ' di ' + ARU.islandById(S.quest.from).name);
  ARU.audio.quest(); save(); refreshQuest(); return true;
}
function checkQuestDock() {
  if (!S.quest || !S.nearIsland) return;
  const g = ARU.goodById(S.quest.good);
  if (S.quest.stage === 'pickup' && S.nearIsland.id === S.quest.from) {
    if (cargoCount() + S.quest.qty > S.cargoCap) { toast('📦 Muatan penuh! Jual dulu di pasar terapung.'); return; }
    S.cargo[S.quest.good] = (S.cargo[S.quest.good] || 0) + S.quest.qty;
    S.quest.stage = 'deliver';
    toast('📦 ' + S.quest.qty + ' ' + g.name + ' dimuat! Antar ke ' + ARU.islandById(S.quest.to).name + ' ' + ARU.islandById(S.quest.to).icon);
    ARU.audio.splash(); save(); refreshQuest();
  } else if (S.quest.stage === 'deliver' && S.nearIsland.id === S.quest.to) {
    S.cargo[S.quest.good] = Math.max(0, (S.cargo[S.quest.good] || 0) - S.quest.qty);
    S.coins += S.quest.reward; addXp(35);
    toast('🎉 Quest selesai! +' + S.quest.reward + ' 🪙 dari ' + ARU.islandById(S.quest.to).name);
    ARU.audio.coin();
    S.questIndex++; S.quest = ARU.questAt(S.questIndex);
    save(); refreshQuest();
  }
}
function refreshQuest() {
  const q = S.quest, g = ARU.goodById(q.good);
  const from = ARU.islandById(q.from), to = ARU.islandById(q.to);
  $('questReward').textContent = '+' + q.reward + ' 🪙';
  $('questText').textContent =
    q.stage === 'offer' ? 'Ambil ' + q.qty + ' ' + g.icon + ' ' + g.name + ' di ' + from.name + ' → antar ke ' + to.name :
    q.stage === 'pickup' ? '⛵ Berlayar ke ' + from.name + ' — muat ' + q.qty + ' ' + g.icon + ' ' + g.name :
    '📦 Antar ' + q.qty + ' ' + g.icon + ' ' + g.name + ' ke ' + to.name + ' ' + to.icon;
  $('btnQuest').textContent = q.stage === 'offer' ? 'Terima Quest (Q)' : '🧭 Ikuti penanda emas di peta';
  $('btnQuest').disabled = q.stage !== 'offer';
}
