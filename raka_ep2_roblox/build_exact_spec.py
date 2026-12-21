#!/usr/bin/env python3
"""Membangun spec.json Episode 2 (TAMAT) dengan timestamp subtitle & kejadian
yang 100% akurat berdasarkan audit audio nyata pada vo.wav (durasi 125.33 dtk).
"""
import json, shutil
from pathlib import Path

spec_path = Path("spec.json")
backup_path = Path("spec.backup.json")
if spec_path.exists() and not backup_path.exists():
    shutil.copy(spec_path, backup_path)

# Batas 7 adegan (tepat di jeda senyap nyata pada vo.wav)
B = [0.0, 16.32, 37.50, 54.38, 79.15, 98.54, 112.52, 125.33]

# Timestamp kejadian kunci (tepat saat kata pemicu diucapkan di vo.wav)
T = {
    "buka": 4.75,        # "langsung terbuka lebar!"
    "sorot": 6.13,       # "Sorot lampu dari deretan mobil hitam mewah..."
    "baris": 9.52,       # "Puluhan pengawal berjas rapi masuk berbaris,"
    "bungkuk": 12.05,    # "lalu membungkuk serentak..."
    "selamat": 14.93,    # '"Selamat datang kembali, Tuan Raka!"'
    "sunyi": 17.64,      # "seluruh restoran sunyi senyap."
    "pucat": 19.97,      # "Wajah Bram dan Nadia langsung pucat seperti kertas."
    "ngeles": 22.37,     # "Bram sempat mencoba ngeles,"
    "panik": 24.15,      # '"P-pasti ini cuma aktor bayaran, kan?!"'
    "lenyap": 26.31,     # "Tapi senyumnya langsung lenyap"
    "sertif": 28.50,     # "saat Kepala Pengawal membuka sertifikat gedung"
    "foto": 29.79,       # "dan menampilkan foto Raka tepat di atas panggung utama."
    "pemilik": 35.88,    # "pemilik tunggal Grand Aurelia!"
    "dekat": 39.22,      # "Raka berjalan pelan mendekati Bram,"
    "koin": 41.35,       # "lalu memungut satu koin receh..."
    "taruh": 44.10,      # "Dia menaruh koin itu kembali tepat di telapak tangan Bram..."
    "ambil": 47.05,      # '"Ambil lagi, buat ongkos pulangmu."'
    "batal": 49.05,      # '"Promosimu batal..."'
    "pecat": 51.30,      # '"kamu resmi dipecat!"'
    "satpam": 52.91,     # "Satpam langsung mengapit lengan Bram!"
    "nadia": 54.72,      # "Melihat itu, Nadia langsung menjatuhkan harga dirinya..."
    "berlutut": 56.40,   # "...dan berlutut memohon."
    "maaf": 58.27,       # '"Raka, maafkan aku!"'
    "bercanda": 59.74,   # '"Aku cuma bercanda tadi, kita mulai dari awal lagi ya!"'
    "mundur": 62.54,     # "Raka mundur satu langkah,"
    "bukaKotak": 63.95,  # "lalu membuka kotak kado bungkus koran..."
    "terbelalak": 66.89, # "Semua tamu terbelalak!"
    "cincin": 70.95,     # "melainkan cincin berlian biru bernilai miliaran!"
    "tadinya": 73.70,    # '"Tadinya ini untukmu..."'
    "selesai": 77.70,    # '"Kita benar-benar selesai!"'
    "tutup": 79.50,      # "Raka lalu menutup kotak itu dan berbalik menghampiri Sinta,"
    "sinta": 80.75,      # "...menghampiri Sinta, yang masih berdiri gugup..."
    "mata": 83.51,       # "Semua mata tertuju padanya."
    "lencana": 86.95,    # "Raka menyerahkan lencana emas manajer ke tangan Sinta."
    "terima": 89.60,     # '"Terima kasih sudah menolong orang..."'
    "manajer": 93.26,    # '"kamu adalah Manajer Baru Grand Aurelia!"'
    "tepuk": 96.44,      # "seluruh karyawan bertepuk tangan meriah!"
    "keluar": 100.14,    # "Bram dan Nadia digiring keluar pintu utama..."
    "jangan": 104.47,    # "Begitulah... jangan pernah menilai seseorang..."
    "kebaikan": 107.62,  # "karena kebaikan kecil selalu dibalas manis,"
    "karma": 110.67,     # "pasti bertemu karmanya sendiri!"
    "tamat": 112.82,     # "Cerita Raka resmi tamat!"
    "tanya": 114.96,     # "Nah, untuk cerita baru berikutnya..."
    "ketikA": 118.10,    # "Ketik A untuk misteri Horor Sekolah Tengah Malam,"
    "ketikB": 120.43,    # "atau ketik B untuk Siswa Miskin Ternyata Jenius!"
    "follow": 123.03,    # "Jangan lupa follow biar nggak ketinggalan..."
}

# Daftar (t0, t1, daftar_cue_kata_dengan_highlight) terkunci langsung ke segmen suara vo.wav.
RAW_SEGMENTS = [
    # --- Adegan 0 (0.00 - 16.32): Konvoi & Pengawal ---
    (0.05, 2.71, [
        [["Tepat", False], ["lima", False], ["detik", False], ["setelah", False], ["Raka", False], ["menutup", False], ["ponselnya,", False]],
    ]),
    (3.11, 5.65, [
        [["pintu", False], ["kaca", False], ["Restoran", False], ["Grand", False], ["Aurelia", False]],
        [["langsung", False], ["terbuka", True], ["lebar!", True]],
    ]),
    (6.13, 8.85, [
        [["Sorot", False], ["lampu", False], ["dari", False], ["deretan", False], ["mobil", True], ["hitam", True]],
        [["mewah", True], ["menembus", False], ["lobi.", False]],
    ]),
    (9.52, 11.58, [
        [["Puluhan", False], ["pengawal", False], ["berjas", False], ["rapi", False], ["masuk", False], ["berbaris,", False]],
    ]),
    (11.87, 14.33, [
        [["lalu", False], ["membungkuk", False], ["serentak", False], ["di", False], ["depan", False]],
        [["pria", False], ["berkaus", False], ["lusuh", False], ["itu.", False]],
    ]),
    (14.93, 16.02, [
        [['"Selamat', False], ["datang", False], ["kembali,", False], ["Tuan", True], ['Raka!"', True]],
    ]),

    # --- Adegan 1 (16.32 - 37.50): Syok & Sertifikat ---
    (16.62, 19.30, [
        [["Seketika,", False], ["seluruh", False], ["restoran", False], ["sunyi", True], ["senyap.", True]],
    ]),
    (19.97, 22.06, [
        [["Wajah", False], ["Bram", False], ["dan", False], ["Nadia", False], ["langsung", False], ["pucat", False], ["seperti", False], ["kertas.", False]],
    ]),
    (22.37, 23.83, [
        [["Bram", False], ["sempat", False], ["mencoba", False], ["ngeles,", False]],
    ]),
    (24.15, 25.79, [
        [['"P-pasti', False], ["ini", False], ["cuma", False], ["aktor", False], ["bayaran,", False], ['kan?!"', False]],
    ]),
    (26.31, 27.43, [
        [["Tapi", False], ["senyumnya", False], ["langsung", False], ["lenyap", False]],
    ]),
    (27.66, 29.62, [
        [["saat", False], ["Kepala", False], ["Pengawal", False], ["membuka", False], ["sertifikat", True], ["gedung", True]],
    ]),
    (29.79, 32.34, [
        [["dan", False], ["menampilkan", False], ["foto", False], ["Raka", False]],
        [["tepat", False], ["di", False], ["atas", False], ["panggung", False], ["utama.", False]],
    ]),
    (33.02, 35.71, [
        [["Benar…", False], ["pria", False], ["yang", False], ["baru", False], ["saja", False], ["dia", False], ["hina", False], ["itu", False], ["adalah", False]],
    ]),
    (35.88, 37.04, [
        [["pemilik", True], ["tunggal", True], ["Grand", False], ["Aurelia!", False]],
    ]),

    # --- Adegan 2 (37.50 - 54.38): Karma Bram (Koin & Pecat) ---
    (37.98, 40.44, [
        [["Tanpa", False], ["teriak", False], ["sedikit", False], ["pun,", False]],
        [["Raka", False], ["berjalan", False], ["pelan", False], ["mendekati", False], ["Bram,", False]],
    ]),
    (40.92, 43.16, [
        [["lalu", False], ["memungut", False], ["satu", False], ["koin", True], ["receh", True]],
        [["yang", False], ["tadi", False], ["dilempar", False], ["ke", False], ["lantai.", False]],
    ]),
    (43.77, 46.41, [
        [["Dia", False], ["menaruh", False], ["koin", False], ["itu", False], ["kembali", False]],
        [["tepat", False], ["di", False], ["telapak", False], ["tangan", False], ["Bram", False], ["yang", False], ["gemetar.", False]],
    ]),
    (47.05, 48.45, [
        [['"Ambil', False], ["lagi", False], ["buat", False], ["ongkos", True], ["pulangmu.", True]],
    ]),
    (49.05, 50.85, [
        [["Promosimu", False], ["batal…", False], ["dan", False], ["mulai", False], ["detik", False], ["ini,", False]],
    ]),
    (51.30, 52.24, [
        [["kamu", False], ["resmi", True], ['dipecat!"', True]],
    ]),
    (52.91, 54.04, [
        [["Satpam", False], ["langsung", False], ["mengapit", False], ["lengan", False], ["Bram!", False]],
    ]),

    # --- Adegan 3 (54.38 - 79.15): Karma Nadia & Berlian Biru ---
    (54.72, 57.61, [
        [["Melihat", False], ["itu,", False], ["Nadia", True], ["langsung", False], ["menjatuhkan", False], ["harga", False]],
        [["dirinya", False], ["dan", False], ["berlutut", False], ["memohon.", False]],
    ]),
    (58.27, 59.30, [
        [['"Raka,', False], ["maafkan", False], ["aku!", False]],
    ]),
    (59.74, 61.84, [
        [["Aku", False], ["cuma", False], ["bercanda", False], ["tadi,", False]],
        [["kita", False], ["mulai", False], ["dari", False], ["awal", False], ["lagi", False], ['ya!"', False]],
    ]),
    (62.54, 63.41, [
        [["Raka", False], ["mundur", False], ["satu", False], ["langkah,", False]],
    ]),
    (63.85, 66.37, [
        [["lalu", False], ["membuka", False], ["kotak", True], ["kado", True], ["bungkus", True], ["koran", True]],
        [["yang", False], ["sempat", False], ["diinjak", False], ["dan", False], ["dibuang", False], ["tadi.", False]],
    ]),
    (66.89, 68.44, [
        [["Semua", False], ["tamu", False], ["terbelalak!", False]],
    ]),
    (68.99, 70.41, [
        [["Di", False], ["dalamnya", False], ["ternyata", False], ["bukan", False], ["barang", False], ["murahan,", False]],
    ]),
    (70.68, 72.94, [
        [["melainkan", False], ["cincin", True], ["berlian", True], ["biru", True], ["bernilai", False], ["miliaran!", False]],
    ]),
    (73.70, 74.77, [
        [['"Tadinya', False], ["ini", False], ["untukmu…", False]],
    ]),
    (75.35, 77.16, [
        [["tapi", False], ["kamu", False], ["lebih", False], ["memilih", False], ["penampilan", False], ["dibanding", False], ["ketulusan.", False]],
    ]),
    (77.70, 78.77, [
        [["Kita", False], ["benar-benar", False], ['selesai!"', True]],
    ]),

    # --- Adegan 4 (79.15 - 98.54): Pengangkatan Sinta Jadi Manajer ---
    (79.50, 81.55, [
        [["Raka", False], ["lalu", False], ["menutup", False], ["kotak", False], ["itu", False], ["dan", False], ["berbalik", False], ["menghampiri", False], ["Sinta,", True]],
    ]),
    (81.77, 83.00, [
        [["yang", False], ["masih", False], ["berdiri", False], ["gugup", False], ["di", False], ["sudut", False], ["lobi.", False]],
    ]),
    (83.51, 85.06, [
        [["Semua", False], ["mata", False], ["tertuju", False], ["padanya.", False]],
    ]),
    (85.74, 88.85, [
        [["Dengan", False], ["senyum", False], ["tulus,", False], ["Raka", False], ["menyerahkan", False]],
        [["lencana", True], ["emas", True], ["manajer", False], ["ke", False], ["tangan", False], ["Sinta.", False]],
    ]),
    (89.60, 91.74, [
        [['"Terima', False], ["kasih", False], ["sudah", False], ["menolong", False], ["orang", False]],
        [["yang", False], ["kamu", False], ["anggap", False], ["tak", False], ["punya", False], ["apa-apa.", False]],
    ]),
    (92.36, 95.01, [
        [["Mulai", False], ["malam", False], ["ini,", False], ["kamu", False], ["adalah", False]],
        [["Manajer", True], ["Baru", True], ["Grand", False], ['Aurelia!"', False]],
    ]),
    (95.63, 98.38, [
        [["Seketika,", False], ["seluruh", False], ["karyawan", False], ["bertepuk", True], ["tangan", True], ["meriah!", True]],
    ]),

    # --- Adegan 5 (98.54 - 112.52): Bram & Nadia Keluar + Pesan Moral ---
    (98.95, 102.44, [
        [["Di", False], ["sisi", False], ["lain,", False], ["Bram", False], ["dan", False], ["Nadia", False]],
        [["digiring", False], ["keluar", False], ["pintu", False], ["utama", False]],
    ]),
    (102.44, 103.89, [
        [["dengan", False], ["wajah", False], ["penuh", False], ["penyesalan.", False]],
    ]),
    (104.47, 107.28, [
        [["Begitulah…", False], ["jangan", False], ["pernah", False], ["menilai", False], ["seseorang", False]],
        [["dari", False], ["penampilan", True], ["luarnya,", True]],
    ]),
    (107.62, 109.47, [
        [["karena", False], ["kebaikan", False], ["kecil", False], ["selalu", False], ["dibalas", False], ["manis,", False]],
    ]),
    (109.70, 112.21, [
        [["dan", False], ["kesombongan", False], ["pasti", False], ["bertemu", False], ["karmanya", True], ["sendiri!", False]],
    ]),

    # --- Adegan 6 (112.52 - 125.33): Layar Tamat & CTA Pilihan Cerita ---
    (112.82, 114.26, [
        [["Cerita", False], ["Raka", False], ["resmi", False], ["tamat!", True]],
    ]),
    (114.96, 117.74, [
        [["Nah,", False], ["untuk", False], ["cerita", True], ["baru", True], ["berikutnya,", False]],
        [["kamu", False], ["paling", False], ["penasaran", False], ["lihat", False], ["yang", False], ["mana", False], ["nih?", False]],
    ]),
    (118.10, 120.15, [
        [["Ketik", False], ["A", True], ["untuk", False], ["misteri", False], ["Horor", True], ["Sekolah", True], ["Tengah", True], ["Malam,", True]],
    ]),
    (120.43, 122.69, [
        [["atau", False], ["ketik", False], ["B", True], ["untuk", False], ["Siswa", True], ["Miskin", True], ["Ternyata", True], ["Jenius!", True]],
    ]),
    (123.03, 125.27, [
        [["Jangan", False], ["lupa", False], ["follow", True], ["biar", False], ["nggak", False], ["ketinggalan", False]],
        [["episode", False], ["perdana", False], ["selanjutnya!", False]],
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

badges = [
    "PEMILIK ASLI!",
    "TERBONGKAR!",
    "DIPECAT!",
    "BERLIAN MILIARAN!",
    "MANAJER BARU!",
    "KARMA INSTAN",
    "A: HOROR | B: JENIUS",
]

spec = {"bounds": B, "times": T, "subs": subs, "badges": badges}
json.dump(spec, open(spec_path, "w", encoding="utf-8"), ensure_ascii=False)
print(f"spec.json Episode 2 berhasil dibuat: {len(subs)} cue subtitle, {len(T)} momen kejadian, durasi {B[-1]:.2f}s.")
