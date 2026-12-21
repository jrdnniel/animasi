# Miliarder di Balik Baju Lusuh — Episode 2 (TAMAT) — paket render

Animasi 3D blocky bergaya Roblox, 1080×1920 (9:16), 30 fps, durasi mengikuti VO (125,33 dtk).
Subtitle pil gelap dengan kata kunci kuning, badge pop-up per adegan, dan layar pilihan cerita (A/B) sudah menyatu di video.

## Cara render (di komputer Anda)
Syarat: Python 3.9+, ffmpeg, Playwright.

    pip install playwright
    playwright install chromium
    python3 render.py --out episode2.mp4 --audio vo.wav

Dengan GPU, satu frame sekitar 0,1–0,5 dtk, jadi total sekitar 10–30 menit (3.760 frame). Tanpa GPU (WebGL software) satu frame bisa 6–20 dtk dan render penuh makan berjam-jam.
Cek cepat: `python3 render.py --snap 7,29,57,119` (PNG ke folder snaps/).
Potongan: `python3 render.py --from 0 --to 16.33 --out bagian1.mp4` (tanpa audio; gabungkan dengan ffmpeg concat, lalu tempel vo.wav).

## Batas adegan (dari VO)
0:00–0:16,3 konvoi & pengawal · –0:37,5 syok & sertifikat · –0:52,6 koin & pecat · –1:17,5 Nadia & cincin
–1:38,6 Sinta jadi manajer · –1:50,6 Bram & Nadia keluar · –2:05,3 layar tamat & CTA

## Perbaikan dari catatan Episode 1 (sudah diterapkan)
Spasi subtitle di sekitar kata sorot; lengan lebih natural (tidak kaku ke depan); kamera menarik/mendekat agar kotak kado, cincin, sertifikat, dan koin terbaca;
wajah Bram & Nadia dikunci pucat/kaget sampai adegan berganti; konvoi dibuat dengan kamera sudut tinggi agar barisan pengawal terlihat.

## Catatan akurasi (jujur)
- Timing adegan/kejadian dari penyelarasan naskah ke VO (jeda senyap + kecepatan bicara), bukan transkrip kata. Perkiraan galat sekitar 1–2 dtk; waktu subtitle proporsional per kalimat.
  Parakeet-tdt-0.6b-v2 hanya berbahasa Inggris, jadi tidak dipakai lagi untuk Episode 2. Jika ada yang melenceng, ubah angka di `spec.json` (bounds / times / subs).
- Belum ada musik latar, SFX (vine boom, clink koin, tepuk tangan, dll.), dan lip-sync per kata.
- Konvoi digambar sebagai siluet mobil dengan lampu di kaca pintu (bukan model 3D penuh), dan papan restoran belum tampil di adegan konvoi.
- Raka tetap berbaju lusuh sepanjang episode; lencana, sertifikat, dan koin diperbesar agar jelas di layar.
- Prompt Kling di file .md tidak dipakai; semua visual dirender langsung oleh Three.js.
