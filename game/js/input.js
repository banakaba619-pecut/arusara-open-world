/* Input: keyboard, klik tujuan, tombol, resize. */
'use strict';
function dismissCover() {
  if (S.started) return;
  S.started = true;
  $('cover').classList.add('gone');
  document.body.classList.remove('hero');
  S.zoomMul = 1; resize();
}
function showCover() {
  S.started = false;
  $('cover').classList.remove('gone');
  document.body.classList.add('hero');
}
addEventListener('keydown', e => {
  const key = e.key.toLowerCase();
  S.keys[key] = true; if (e.key === 'Shift') S.keys.shift = true;
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) e.preventDefault();
  if (key === 'e') toggleMarket();
  if (key === 'm') ARU.toggleAtlas();
  if (key === 'g') ARU.toggleGlide();
  if (key === 'q') acceptQuest();
  if (key === 'r') ARU.repairHull();
  if (key === 'f') ARU.toggleWalk();
  if (key === 'escape') { toggleMarket(false); ARU.toggleAtlas(false); }
});
addEventListener('keyup', e => { S.keys[e.key.toLowerCase()] = false; if (e.key === 'Shift') S.keys.shift = false; });
const canvas = $('game');
canvas.addEventListener('pointerdown', e => {
  dismissCover();
  S.target = {
    x: S.cam.x + (e.clientX - S.viewW / 2) / S.cam.scale,
    y: S.cam.y + (e.clientY - S.viewH / 2) / S.cam.scale,
  };
  ARU.audio.splash();
});
$('btnStart').addEventListener('click', () => { dismissCover(); acceptQuest(); toast('⛵ Layar terkembang! Ikuti garis emas ke ' + questTargetIsland().name); });
$('btnQuest').addEventListener('click', acceptQuest);
$('btnWalk').addEventListener('click', () => ARU.toggleWalk());
$('btnAtlas').addEventListener('click', () => ARU.toggleAtlas());
$('btnCloseAtlas').addEventListener('click', () => ARU.toggleAtlas(false));
$('btnMarket').addEventListener('click', () => toggleMarket());
$('btnRepair').addEventListener('click', () => ARU.repairHull());
$('btnRepairMarket').addEventListener('click', () => ARU.repairHull());
$('btnCloseMarket').addEventListener('click', () => toggleMarket(false));
$('btnSound').addEventListener('click', () => { $('btnSound').textContent = ARU.audio.toggle() ? '🔊 Suara' : '🔇 Suara'; });
$('btnSave').addEventListener('click', () => save(true));
$('btnReset').addEventListener('click', () => { localStorage.removeItem(SAVE_KEY); location.href = location.pathname + '?fresh=1'; });

function resize() {
  const dpr = Math.min(2, devicePixelRatio || 1);
  S.viewW = innerWidth; S.viewH = innerHeight;
  canvas.width = innerWidth * dpr; canvas.height = innerHeight * dpr;
  canvas.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0);
  S.cam.scale = Math.max(0.34, Math.min(1.25, Math.min(innerWidth / 1180, innerHeight / 780))) * (S.zoomMul || 1);
}
addEventListener('resize', resize);
