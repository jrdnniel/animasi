#!/usr/bin/env python3
"""Membangun spec.json dengan timestamp subtitle & kejadian yang 100% akurat
berdasarkan segmen suara nyata hasil audit audio vo.wav.
"""
import json

# Batas 8 adegan (tepat di jeda senyap nyata pada vo.wav)
B = [0.0, 15.05, 25.60, 47.70, 72.50, 84.40, 103.65, 121.35, 129.01]

# Timestamp kejadian kunci (tepat saat kata pemicu diucapkan di vo.wav)
T = {
    "brak": 32.09,
    "tumpah": 35.06,
    "tawa": 40.48,
    "hei": 41.76,
    "tamu": 45.79,
    "nadia": 47.94,
    "gandeng": 49.70,
    "jijik": 51.54,
    "selesai": 54.41,
    "marah": 59.00,
    "kneel": 61.05,
    "sinta": 63.45,
    "bisik": 67.82,
    "senyum": 69.66,
    "flash": 72.50,
    "turun": 75.65,
    "gedung": 78.49,
    "milik": 81.72,
    "bram2": 84.45,
    "koin": 88.94,
    "tunjuk": 90.71,
    "ambil": 93.16,
    "enyah": 97.61,
    "diam": 99.67,
    "sinta2": 101.44,
    "santai": 104.70,
    "ponsel": 109.70,
    "pesan": 112.28,
    "batal": 115.34,
    "konvoi": 116.48,
    "limamenit": 118.69,
    "nah": 121.49,
    "sambung": 126.09,
}

# Daftar (t0, t1, daftar_kata_dengan_highlight) terkunci langsung ke segmen suara vo.wav.
# Untuk segmen panjang (>3 detik), dibagi proporsional per karakter HANYA di dalam segmen pendek itu sendiri.
RAW_SEGMENTS = [
    # --- Adegan 1 (0.00 - 15.05): Lobi & Tawa ---
    (0.01, 4.96, [
        [["Semua", False], ["tamu", False], ["dan", False], ["pelayan", False], ["di", False], ["Restoran", False]],
        [["Grand", False], ["Aurelia", False], ["langsung", False], ["menertawakan", True], ["Raka", True]],
        [["begitu", False], ["dia", False], ["melangkah", False], ["masuk", False], ["ke", False], ["lobi.", False]],
    ]),
    (5.55, 8.37, [
        [["Maklum,", False], ["di", False], ["saat", False], ["semua", False], ["orang", False], ["pakai", False]],
        [["jas", False], ["mahal", False], ["dan", False], ["gaun", False], ["berkilau,", False]],
    ]),
    (8.63, 14.37, [
        [["Raka", False], ["malah", False], ["datang", False], ["santai", False], ["memakai", False], ["kaus", True], ["lusuh,", True]],
        [["sandal", False], ["jepit,", False], ["dan", False], ["menenteng", False], ["kotak", False], ["kado", False]],
        [["kecil", False], ["yang", False], ["dibungkus", False], ["koran.", False]],
    ]),

    # --- Adegan 2 (15.05 - 25.60): Close-up Raka Menyamar ---
    (15.19, 16.97, [
        [["Tapi,", False], ["tidak", False], ["ada", False], ["satu", False], ["pun", False], ["yang", False], ["tahu", False]],
        [["kenapa", False], ["dia", False], ["ada", False], ["di", False], ["sana.", False]],
    ]),
    (17.32, 20.82, [
        [["Malam", False], ["itu,", False], ["Raka", False], ["sengaja", False], ["menyamar", False], ["jadi", False]],
        [["pria", True], ["miskin", True], ["nol", True], ["Robux", True], ["untuk", False], ["melihat", False], ["sendiri", False]],
    ]),
    (21.04, 22.11, [
        [["siapa", False], ["yang", False], ["benar-benar", False], ["tulus,", False]],
    ]),
    (22.42, 23.87, [
        [["termasuk", False], ["tunangannya", False], ["sendiri,", False], ["Nadia,", True]],
    ]),
    (24.09, 25.31, [
        [["dan", False], ["para", False], ["staf", False], ["di", False], ["restoran", False], ["mewah", False], ["itu.", False]],
    ]),

    # --- Adegan 3 (25.60 - 47.70): Bram & Tumpahan ---
    (25.93, 28.79, [
        [["Tiba-tiba,", False], ["muncul", False], ["Bram,", True], ["manajer", False], ["restoran", False]],
        [["yang", False], ["terkenal", False], ["paling", False], ["sombong.", False]],
    ]),
    (29.14, 31.74, [
        [["Bram", False], ["berjalan", False], ["angkuh", False], ["merapikan", False], ["dasinya", False]],
        [["sambil", False], ["membawa", False], ["gelas", False], ["minuman.", False]],
    ]),
    (32.05, 32.72, [
        [["Brak!", True]],
    ]),
    (32.82, 34.75, [
        [["Tanpa", False], ["sengaja—atau", False], ["mungkin", False], ["sengaja—", False]],
    ]),
    (35.06, 37.58, [
        [["Bram", False], ["menyenggol", False], ["bahu", False], ["Raka", False], ["sampai", False]],
        [["minuman", False], ["itu", False], ["tumpah", True], ["membasahi", False], ["bajunya", False]],
    ]),
    (37.76, 38.92, [
        [["dan", False], ["kotak", True], ["kadonya", True], ["jatuh", False], ["ke", False], ["lantai.", False]],
    ]),
    (39.41, 41.35, [
        [["Bukannya", False], ["minta", False], ["maaf,", False]],
        [["Bram", False], ["malah", False], ["tertawa", False], ["keras!", False]],
    ]),
    (41.76, 43.32, [
        [['"Hei', False], ["pengemis,", False], ["salah", False], ['tempat!', False]],
    ]),
    (43.71, 45.37, [
        [["Bau", False], ["bajumu", False], ["bikin", False], ["tamu", False], ["VIP", False], ['kabur!"', False]],
    ]),
    (45.79, 47.49, [
        [["Beberapa", False], ["tamu", False], ["di", False], ["belakang", False], ["ikut", False], ["menertawakan", False], ["Raka.", False]],
    ]),

    # --- Adegan 4 (47.70 - 72.50): Nadia & Sinta ---
    (47.94, 51.18, [
        [["Lebih", False], ["parahnya", False], ["lagi,", False], ["Nadia", True], ["berjalan", False], ["mendekat", False]],
        [["lalu", False], ["langsung", False], ["menggandeng", False], ["lengan", False], ["Bram.", False]],
    ]),
    (51.54, 53.85, [
        [["Bukannya", False], ["membela,", False], ["Nadia", False], ["malah", False], ["menatap", False], ["jijik", False], ["dan", False], ["berkata,", False]],
    ]),
    (54.41, 55.55, [
        [['"Raka,', False], ["kita", True], ['selesai!', True]],
    ]),
    (55.87, 58.44, [
        [["Aku", False], ["butuh", False], ["masa", False], ["depan", False], ["jelas,", False]],
        [["bukan", False], ["pria", False], ["yang", False], ["beli", False], ["makan", False], ["saja", False], ['susah!"', False]],
    ]),
    (59.00, 60.79, [
        [["Anehnya,", False], ["Raka", False], ["sama", False], ["sekali", False], ["tidak", True], ["marah.", True]],
    ]),
    (61.05, 62.96, [
        [["Dia", False], ["tetap", False], ["tenang", False], ["berlutut", False], ["memungut", False], ["kotaknya", False], ["yang", False], ["penyok.", False]],
    ]),
    (63.45, 67.50, [
        [["Di", False], ["saat", False], ["semua", False], ["orang", False], ["mengejek,", False], ["seorang", False], ["pelayan", False]],
        [["baru", False], ["bernama", False], ["Sinta", True], ["diam-diam", False], ["menghampiri", False]],
        [["dan", False], ["membantunya", False], ["dengan", False], ["tisu.", False]],
    ]),
    (67.82, 69.29, [
        [["Sinta", False], ["berbisik", False], ["pelan", False], ["menyuruh", False], ["Raka", False], ["bersabar.", False]],
    ]),
    (69.66, 72.24, [
        [["Raka", False], ["tersenyum", False], ["hangat,", False], ["lalu", False], ["mengingat", False]],
        [["nama", False], ["Sinta", True], ["baik-baik", False], ["di", False], ["dalam", False], ["hatinya.", False]],
    ]),

    # --- Adegan 5 (72.50 - 84.40): Flashback CEO ---
    (72.65, 74.39, [
        [["Karena", False], ["mereka", False], ["sama", False], ["sekali", False], ["tidak", True], ["sadar.", True]],
    ]),
    (74.55, 75.47, [
        [["Satu", False], ["jam", False], ["sebelumnya,", False]],
    ]),
    (75.65, 78.18, [
        [["Raka", False], ["baru", False], ["saja", False], ["turun", False], ["dari", False], ["mobil", False], ["mewah", False]],
        [["memakai", False], ["jas", False], ["hitam", False], ["dan", False], ["jam", True], ["emas.", True]],
    ]),
    (78.49, 81.51, [
        [["Seluruh", False], ["gedung", False], ["restoran", False], ["bintang", False], ["lima", False]],
        [["tempat", False], ["mereka", False], ["bekerja", False], ["dan", False], ["pamer", False], ["kekayaan", False], ["itu…", False]],
    ]),
    (81.72, 83.60, [
        [["sebenarnya", False], ["adalah", False], ["milik", True], ["Raka", True], ["sendiri!", True]],
    ]),

    # --- Adegan 6 (84.40 - 103.65): Koin & Penghinaan ---
    (84.45, 86.65, [
        [["Tidak", False], ["lama", False], ["kemudian,", False], ["Bram", False], ["kembali", False], ["menghampiri", False], ["dengan", False], ["wajah", False], ["kesal.", False]],
    ]),
    (87.14, 88.61, [
        [["Karena", False], ["merasa", False], ["Raka", False], ["terlalu", False], ["lambat,", False]],
    ]),
    (88.94, 90.34, [
        [["dia", False], ["melempar", False], ["uang", True], ["receh", True], ["ke", False], ["lantai,", False]],
    ]),
    (90.71, 92.69, [
        [["menunjuk", False], ["pintu", False], ["keluar,", False], ["lalu", False], ["membual", False], ["dengan", False], ["angkuh.", False]],
    ]),
    (93.16, 94.24, [
        [['"Ambil', False], ["itu", False], ["buat", False], ["ongkos", False], ["pulang!", False]],
    ]),
    (94.43, 97.29, [
        [["Malam", False], ["ini", False], ["pemilik", False], ["asli", False], ["gedung", False], ["ini", False]],
        [["akan", False], ["datang", False], ["mengangkatku", False], ["jadi", False], ["Direktur.", True]],
    ]),
    (97.61, 98.86, [
        [["Jadi,", False], ["enyah", True], ["dari", False], ['sini!"', False]],
    ]),
    (99.67, 100.82, [
        [["Semua", False], ["orang", False], ["terdiam", False], ["kaget.", False]],
    ]),
    (101.44, 103.31, [
        [["Sinta", False], ["menunduk", False], ["sedih", False], ["melihat", False], ["kejadian", False], ["itu.", False]],
    ]),

    # --- Adegan 7 (103.65 - 121.35): Pesan Suara & Konvoi ---
    (103.71, 104.30, [
        [["Tapi", False], ["Raka?", True]],
    ]),
    (104.70, 107.53, [
        [["Dia", False], ["malah", False], ["santai", False], ["menepuk", False], ["debu", False], ["di", False], ["bahunya", False]],
        [["sambil", False], ["tersenyum", False], ["tipis.", False]],
    ]),
    (108.26, 109.43, [
        [["Tepat", False], ["sebelum", False], ["keluar", False], ["dari", False], ["lobi,", False]],
    ]),
    (109.70, 111.91, [
        [["Raka", False], ["mengeluarkan", False], ["ponsel", True], ["berlapis", True], ["emas", True], ["dari", False], ["saku", False], ["celananya,", False]],
    ]),
    (112.28, 114.69, [
        [["lalu", False], ["mengirim", False], ["satu", False], ["pesan", False], ["suara", False], ["singkat", False]],
        [["ke", False], ["sekretaris", False], ["utamanya:", False]],
    ]),
    (115.34, 116.18, [
        [['"Batalkan', True], ["promosi", True], ["Bram.", True]],
    ]),
    (116.48, 118.27, [
        [["Siapkan", False], ["konvoi", True], ["di", False], ["depan", False], ["pintu", False], ["utama", False], ["sekarang", False], ["juga.", False]],
    ]),
    (118.69, 120.60, [
        [["Lima", False], ["menit", False], ["lagi,", False], ["aku", False], ["masuk", False], ["sebagai", False], ["pemilik", True], ['asli."', True]],
    ]),

    # --- Adegan 8 (121.35 - 129.01): Cliffhanger ---
    (121.49, 125.51, [
        [["Nah,", False], ["kira-kira", False], ["bagaimana", False], ["ya", False], ["reaksi", True], ["Bram", True]],
        [["dan", True], ["Nadia", True], ["saat", False], ["tahu", False], ["siapa", False], ["Raka", False], ["sebenarnya?", False]],
    ]),
    (126.09, 127.35, [
        [["Bersambung", False], ["ke", False], ["episode", True], ["dua!", True]],
    ]),
    (127.64, 128.91, [
        [["Jangan", False], ["lupa,", False], ["komentar", False], ["tebakanmu", False], ["ya!", False]],
    ]),
]

subs = []
for t0, t1, cues in RAW_SEGMENTS:
    tot = sum(len(w[0]) + 1 for c in cues for w in c)
    acc = 0
    for c in cues:
        n = sum(len(w[0]) + 1 for w in c)
        c0 = round(t0 + (t1 - t0) * acc / tot, 2)
        c1 = round(t0 + (t1 - t0) * (acc + n) / tot, 2)
        subs.append({"t0": c0, "t1": c1, "w": c})
        acc += n

spec = {"bounds": B, "times": T, "subs": subs}
json.dump(spec, open("spec.json", "w", encoding="utf-8"), ensure_ascii=False)
print(f"spec.json baru berhasil dibuat: {len(subs)} cue subtitle, {len(T)} momen kejadian.")
