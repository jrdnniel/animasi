# Miliarder di Balik Baju Lusuh — Episode 1 (paket render)

Animasi 3D blocky bergaya Roblox, 1080×1920 (9:16), 30 fps, durasi mengikuti VO (129,01 dtk).
Dibangun di atas skill `claude-animation-skills/roblox` (Three.js). Subtitle pil gelap dengan kata kunci kuning sudah menyatu di video.

## Cara render (di komputer Anda)
Syarat: Python 3.9+, ffmpeg, dan Playwright.

    pip install playwright
    playwright install chromium
    python3 render.py --out episode1.mp4 --audio vo.wav

Satu frame di komputer berGPU biasanya 0,1–0,5 dtk, jadi total sekitar 10–30 menit (3.870 frame).
Tanpa GPU (WebGL software) satu frame bisa 6–20 dtk, sehingga render penuh makan berjam-jam.
Cek cepat tanpa render penuh: `python3 render.py --snap 6,33,65,118` (PNG masuk folder snaps/).
Potongan: `python3 render.py --from 0 --to 15 --out bagian1.mp4` (tanpa audio, gabungkan dengan ffmpeg concat, lalu tempel vo.wav).

## Batas adegan (dari VO)
0:00–0:15,1 lobi & tawa · 0:15,1–0:25,6 close-up Raka · 0:25,6–0:47,7 Bram & tumpahan · 0:47,7–1:12,5 Nadia & Sinta
1:12,5–1:26,8 flashback CEO · 1:26,8–1:44,4 koin · 1:44,4–2:01,7 pesan suara & konvoi · 2:01,7–2:09,0 cliffhanger

## Catatan akurasi (jujur)
- Parakeet-tdt-0.6b-v2 hanya mengenal bahasa Inggris, jadi transkripnya berantakan untuk VO Indonesia. Hasilnya dipakai hanya sebagai jangkar waktu,
  lalu naskah diselaraskan ke VO lewat jeda senyap + kecepatan bicara. Perkiraan galat batas adegan dan kejadian: sekitar 1–2 detik.
  Waktu subtitle dibagi proporsional per kalimat, bukan per kata. Jika ada yang melenceng, ubah angka di `spec.json` (bounds / times / subs).
- Belum ada: musik latar, SFX (Brak!, koin, deru konvoi), dan lip-sync per kata. VO adalah narator, jadi mulut karakter hanya bergerak saat dialog mereka.
- Pendekatan visual: sandal jepit, celana tambalan, dan jam emas disederhanakan menjadi warna/blok; adegan flashback memakai kamera menengadah ke menara, bukan limusin utuh.
- Prompt Kling di file .md tidak dipakai di paket ini karena tidak ada koneksi Kling di sesi ini; seluruh visual dirender langsung oleh Three.js.
