# Arusara: Walk, Sail & Glide 9 Islands — 27 Lighthouses, 6 Tide Routes, 54 Market Forecasts

[![make.fun](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/c/best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/banakaba619-pecut/arusara-open-world/reward.svg)](https://make.fun/c/best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/banakaba619-pecut/arusara-open-world/rank.svg)](https://make.fun/c/best-open-world-game-20261224-0000)

Open world **on foot, by boat and by kite-glide** in HTML5 canvas: sail
between 9 named islands, press **F** to step ashore and walk, press **G**
to launch a kite and glide fast between islands on limited stamina, then
land anywhere. Press **M** for the **Atlas & Progress** screen: percent
of the archipelago restored, eight progress counters, and a **3-route
planner** (shallow shortcut vs deep-sea detour vs kite glide) with exact
distance and ETA to your quest target.
High tide opens six shallow routes, low tide closes them with sandbars —
the cover shows the before/after with an exact forecast (closes in 0:37,
then reopens +1:27) and a giant 3/27 lighthouse counter with 27 dots.
Trade at floating markets, deliver cargo, dodge reefs and whirlpools that
tear your hull, repair at any harbor, and light all 27 lighthouses —
from the boat or on foot — across a 3400×2300 world.

## Cara main
- **WASD / panah / klik** — berlayar di laut, berjalan di darat (Shift = cepat)
- **F** — turun ke darat / naik perahu · **G** — layangan glide antar pulau (stamina) · **M** — Atlas & perencana 3 rute (moda HUD: ⛵ SAILING ↔ 🚶 ON FOOT ↔ 🪁 GLIDING)
- **E** — pasar terapung · **Q** — quest antar barang · **R** — repair lambung di pelabuhan
- Dekati mercusuar — dari perahu atau jalan kaki — untuk menyalakannya (27 total, counter raksasa + 27 titik di cover).
  Menyalakan **27/27 memicu Festival Mercusuar**: kembang api, banner,
  gelar **Kapten Cahaya Arusara**, +300 koin.
- **Pasang surut (signature):** siklus 100 detik. Saat PASANG, 6 rute dangkal
  terbuka (garis hijau); saat SURUT gundukan pasir menutupnya dan perahu
  terhalang fisik — putar lewat laut dalam atau tunggu. Cover + HUD
  menampilkan counter raksasa `6/6 TIDE ROUTES OPEN / 0/6 CLOSED`
  + forecast persis kejadian berikutnya.
- **Bahaya nyata:** 12 karang berlabel ⚠ merobek lambung saat ditabrak
  (7–16 HP tergantung kecepatan), 3 pusaran 🌀 menyedot perahu dan
  menggerus lambung. Hull HP + bar selalu terlihat di HUD, banner
  peringatan saat dekat bahaya, asap + retak saat rusak, lambung jebol =
  diderek ke pelabuhan terdekat (−40 koin). **Repair 1 koin/HP** di
  pelabuhan mana pun (tombol R / toolbar / baris repair di pasar).
- **Pasar terapung:** 6 komoditas, harga deterministik per pulau per hari
  (pulau produsen ⭐ selalu murah) + ramalan harga besok persis untuk
  semua 9 pulau. Beli murah, jual mahal, kapasitas muatan 20.
- Quest antar barang berurutan dengan penanda emas + garis rute, hadiah
  koin & XP. Level kapten, siklus hari/malam, cuaca (cerah/angin/hujan —
  angin mendorong perahu), NPC perahu dagang, burung, ombak.
- Progress tersimpan otomatis di `localStorage` (koin, level, mercusuar,
  muatan, quest, lambung, gelar) — tombol 💾 menunjukkan status tersimpan.
- Audio prosedural WebAudio (ombak, lonceng, koin, tabrakan, fanfare), mute default.
- Frame pertama = cover hero: perahu + kapten besar di tengah dunia,
  counter 6/6 tide + 3/27 mercusuar raksasa, panel sebelum–sesudah
  pasang/surut dengan forecast eksak, peta berlabel 9 pulau.

## Struktur (semua file JS < 10 KB, tanpa build, tanpa dependensi)
- `index.html` + `css/style.css` — HUD, cover hero, quest, peta, pasar, banner
- `js/world.js` — 9 pulau + landmark, 6 rute dangkal, 27 mercusuar, 12 karang, 3 pusaran
- `js/tide.js` — pasang surut + forecast, cuaca, siklus hari
- `js/trade.js` — harga & ramalan pasar deterministik
- `js/quest.js` — quest antar barang deterministik
- `js/audio.js` — audio prosedural
- `js/draw-land.js` — pulau, label, pohon, rumah, landmark
- `js/draw-actors.js` — mercusuar, perahu, karang, pusaran, kembang api
- `js/render.js` — render dunia + cuaca/malam
- `js/minimap.js` — peta dunia berlabel (hero + minimap)
- `js/state.js` — state, toast, XP, save/load
- `js/hazard.js` — damage lambung, repair, festival 27/27
- `js/questplay.js` — alur quest · `js/market.js` — UI pasar
- `js/walk.js` — jalan kaki + layangan glide: turun/naik, gerak kapten, sayap layangan
- `js/atlas.js` — Atlas & Progress: % restored, 8 counter, perencana 3 rute eksak
- `js/physics.js` — gerak & tabrakan · `js/hud.js` — HUD, counter, forecast
- `js/input.js` — keyboard/klik/tombol · `js/stage.js` — staging screenshot
- `js/main.js` — boot, loop, API probe + kontrak `window.__game` untuk bot

Dunia deterministik (seed tetap): harga, quest, cuaca, dan jadwal pasang
sama untuk semua pemain. Buka `index.html` langsung atau sajikan statis.
Staging screenshot: `?shot=cover|glide|hazard|atlas` (festival tetap ada).
