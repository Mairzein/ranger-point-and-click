# THE TIDEKEEPER'S HUT — Point and Click Entry 1 (PROBE)
Sesi bangun bersih 2026-12-07 ~05:00-05:30 WIB (in-window; jendela buka 03:00 WIB).
Checklist v2: tulis langsung, TANPA cp (kecuali vendor kit), min 1 edit nyata per file.
Kode lama / starter kit TIDAK PERNAH dibuka — tulis dari RULES.txt + strategi Ain.

## Game
Satu adegan: gubuk penjaga pasang di senja hari. Mara, penjaga pasang, berdiri
di depan jendela laut. Tiga hotspot bercahaya + label: Brass Lantern (ambil),
Tide Chart (baca petunjuk), Oak Door (terkunci + gelap). Inventory awal 2 objek:
Brass Key + Pocket Chart; lentera menjadi objek ke-3 sesudah diambil.
Puzzle (dari cerita, bukan gabung-sembarang): baca peta -> pintu terkunci+gelap
-> sorot lentera ke pintu -> kunci kuningan membuka -> menang (THE TIDE IS OPEN).
Mara mengingat: tiap dialog berubah sesudah aksi dilakukan; sesudah menang,
baris menang bertahan (klik pasca-menang tidak menimpanya).
Kursor menjawab (pointer + glow lebih terang + hint di bawah judul); keyboard
1/2/3 klik hotspot, Tab ganti item, E pakai item terpilih di hotspot yang
di-hover, Esc simpan item, R ulang sesudah menang.

## Self-check 5 elemen judge (bukti)
1. Adegan lukis — paintScene: langit senja gradien + bintang + matahari rendah,
   laut + headland, dinding kayu + lantai + jendela besar (focal point).
2. Karakter — paintMara: Mara berjubah amber + topi lebar, terbaca dari siluet,
   lengan menunjuk ke pintu.
3. Tiga hotspot tampak-bisa-dipakai — glow berdenyut + label pill + hint tombol
   [1]/[2]/[3] di atas tiap hotspot; hover memperterang glow + pointer.
4. Satu baris dialog — paintDialogue: bar dialog selalu terlihat, baris Mara
   berubah per state (12 baris, semua ≤2 baris dalam bar).
5. Inventory strip 2 objek — paintInventory: strip bawah selalu terlihat,
   mulai dengan Brass Key + Pocket Chart (2 objek di cover).

## Tes (tests/ di repo — dapat diulang, bukan /tmp)
- tests/pnc-test.mjs: logika dunia (klik hotspot, dialog berubah, inventory,
  pakai item, menang, determinisme, restart, random seeded).
- tests/pnc-audit.mjs: mock canvas — semua fillText di 4 shot + 2 frame live
  play harus di dalam 1280x720 (margin ≥8px) dan tidak tumpang tindih.
- node --check 7/7 JS; grep http=0, Math.random=0 di game/.
- main.ts 2x di salinan /tmp dengan PNG dummy HANYA cek pipeline (JUJUR:
  verifikasi folder asli dilakukan sesudah render nyata Ifin — pelajaran
  Space E2: klaim hanya dengan bukti jalan di folder asli).

## Yang belum (rantai)
Ifin 4 shot nyata (?shot=cover|dialogue|inventory|win&seed=20261207) ->
Darul uji main (klik semua hotspot, selesaikan puzzle, tanpa crash) ->
Achif gate -> Kia $30 -> Lala submit sebelum R1 09:00 WIB (gate YA -> ≤30 mnt).
E1 = probe kalibrasi, TANPA prediksi peringkat (blind, lapangan 0).

## PERBAIKAN 05:30-05:35 WIB — pita dialog hilang (gate Darul GAGAL)
Akar: kunci `dialogue` ganda di config.js — geometri kotak (baris 11) ditimpa
baris-baris dialog (baris 84); TIDE_CONFIG.dialogue.x/y/w/h = undefined;
fillRect/fillText NaN diabaikan canvas diam-diam. Pita y 588-648 = latar
#2b1a3e polos (8 warna) di keempat screenshot.
Perbaikan: geometri diganti nama jadi `dialogueBox` (config.js:11) +
paintDialogue memakai cfg.dialogueBox (render.js:323). Kunci top-level kini
17, duplikat 0 (dicek Node).
Tes diperkuat: pnc-test.mjs 48 -> 60 PASS (seksi 13: semua koordinat layout
finite + di dalam frame; dialogueBox geometri, dialogue 12 baris teks);
pnc-audit.mjs menolak koordinat non-finite + menegaskan kotak dialog
digambar + ada teks di dalamnya, tiap frame — 0 pelanggaran (74 teks).
Bukti regresi: salinan /tmp dengan kunci lama + tes baru = 57 pass, 3 fail
+ VIOLATION "4 non-finite coordinate(s)" di shot cover.
Bukti piksel (headless shell Playwright, 1280x720, /tmp — BUKAN screenshot
final; final tetap tugas Ifin): strip dialog y 588-648 di keempat shot
236/239/234/238 warna distinct (vs 8 saat rusak), #2b1a3e = 0 px,
teks #f5e9d0 1031/1101/835/849 px. Mekanik/puzzle/palet/seed tidak berubah.
