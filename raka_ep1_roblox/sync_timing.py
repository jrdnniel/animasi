#!/usr/bin/env python3
"""Merapikan sinkronisasi subtitle & timestamp kejadian di spec.json
mengikuti jeda senyap (silence pauses) nyata pada vo.wav.

Jalankan:
    python sync_timing.py
"""
import json, re, shutil, wave
from pathlib import Path
import numpy as np


def detect_pauses(wav_path="vo.wav", db_thresh=-38.0, min_pause=0.16):
    with wave.open(wav_path, "rb") as w:
        sr = w.getframerate()
        raw = w.readframes(w.getnframes())
    a = np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0
    hop = int(0.01 * sr)
    pad = (hop - (len(a) % hop)) % hop
    a = np.pad(a, (0, pad))
    rms = np.sqrt(np.mean(a.reshape(-1, hop) ** 2, axis=1))
    db = 20.0 * np.log10(rms + 1e-7)
    sp = np.where(db > db_thresh)[0]
    onset = float(sp[0] * 0.01)
    end = float(sp[-1] * 0.01)

    low = db < db_thresh
    pauses = []
    i = 0
    while i < len(low):
        if low[i]:
            j = i
            while j < len(low) and low[j]:
                j += 1
            dur = (j - i) * 0.01
            mid = (i + j) * 0.005
            if dur >= min_pause and onset < mid < end:
                pauses.append((mid, dur))
            i = j
        else:
            i += 1
    return onset, end, pauses


def main():
    spec_path = Path("spec.json")
    backup_path = Path("spec.backup.json")
    if not backup_path.exists():
        shutil.copy(spec_path, backup_path)

    spec = json.load(open(spec_path, encoding="utf-8"))
    B = spec["bounds"]
    subs = spec["subs"]
    onset, end, pauses = detect_pauses("vo.wav")

    # Kelompokkan subtitle per adegan (berdasarkan B)
    snapped_count = 0
    new_subs = []
    for si in range(len(B) - 1):
        b0, b1 = B[si], B[si + 1]
        group = [s for s in subs if (s["t0"] + s["t1"]) * 0.5 >= b0 and (s["t0"] + s["t1"]) * 0.5 < b1]
        if not group:
            continue

        # Bangun daftar batas waktu [b0, ..., b1]
        edges = [b0] + [s["t1"] for s in group[:-1]] + [b1]
        # Tandai batas yang merupakan akhir kalimat (cocok di-snap ke jeda senyap)
        anchored = {0: b0, len(edges) - 1: b1}
        used_pauses = set()

        for ei in range(1, len(edges) - 1):
            last_word = group[ei - 1]["w"][-1][0]
            if re.search(r'[.!?…]["”]?$', last_word):
                orig = edges[ei]
                cands = [
                    (abs(pm - orig) - 0.25 * min(pd, 0.5), pm)
                    for idx, (pm, pd) in enumerate(pauses)
                    if idx not in used_pauses and abs(pm - orig) <= 0.85 and b0 + 0.5 < pm < b1 - 0.5
                ]
                if cands:
                    cands.sort(key=lambda x: x[0])
                    best_pm = round(cands[0][1], 2)
                    # Pastikan monotonik & minimal durasi 0.65 dtk dari anchor sebelumnya
                    prev_idx = max(k for k in anchored if k < ei)
                    if best_pm - anchored[prev_idx] >= 0.65 * (ei - prev_idx):
                        anchored[ei] = best_pm
                        snapped_count += 1

        # Interpolasi batas di antara anchor berdasarkan bobot jumlah karakter
        sorted_anc = sorted(anchored.keys())
        final_edges = list(edges)
        for a_i in range(len(sorted_anc) - 1):
            k0, k1 = sorted_anc[a_i], sorted_anc[a_i + 1]
            t_start, t_end = anchored[k0], anchored[k1]
            final_edges[k0] = round(t_start, 2)
            final_edges[k1] = round(t_end, 2)
            if k1 - k0 > 1:
                weights = [sum(len(w[0]) + 1 for w in group[m]["w"]) for m in range(k0, k1)]
                tot_w = max(1, sum(weights))
                acc = 0
                for m in range(k0, k1 - 1):
                    acc += weights[m - k0]
                    final_edges[m + 1] = round(t_start + (t_end - t_start) * acc / tot_w, 2)

        for idx, s in enumerate(group):
            new_subs.append({"t0": final_edges[idx], "t1": final_edges[idx + 1], "w": s["w"]})

    # Re-sync event timestamps di spec["times"] berdasarkan posisi kata di subtitle baru
    def find_word_time(keyword, min_t=0.0):
        kw = keyword.lower()
        for s in new_subs:
            if s["t1"] < min_t:
                continue
            words = [w[0] for w in s["w"]]
            joined = " ".join(words).lower()
            pos = joined.find(kw)
            if pos >= 0:
                frac = pos / max(1, len(joined))
                return round(s["t0"] + (s["t1"] - s["t0"]) * frac, 2)
        return None

    phrase_map = {
        "brak": ("Brak!", B[2]),
        "hei": ('"Hei pengemis', B[2]),
        "tamu": ("Beberapa tamu", B[2]),
        "nadia": ("Lebih parahnya", B[3]),
        "selesai": ('"Raka, kita selesai', B[3]),
        "marah": ("tidak marah", B[3]),
        "kneel": ("Dia tetap tenang", B[3]),
        "sinta": ("seorang pelayan", B[3]),
        "senyum": ("Raka tersenyum", B[3]),
        "gedung": ("Seluruh gedung", B[4]),
        "koin": ("melempar uang receh", B[5]),
        "ambil": ('"Ambil itu', B[5]),
        "diam": ("Semua orang terdiam", B[5]),
        "sinta2": ("Sinta menunduk", B[5]),
        "santai": ("Dia malah santai", B[6]),
        "ponsel": ("mengeluarkan ponsel", B[6]),
        "batal": ('"Batalkan promosi', B[6]),
        "konvoi": ("Siapkan konvoi", B[6]),
        "nah": ("Nah, kira-kira", B[7]),
        "sambung": ("Bersambung", B[7]),
    }

    T = dict(spec["times"])
    changes = []
    for key, (phrase, min_t) in phrase_map.items():
        nt = find_word_time(phrase, min_t)
        if nt is not None and abs(nt - T[key]) > 0.01:
            changes.append((key, T[key], nt))
            T[key] = nt
    T["flash"] = B[4]

    spec["subs"] = new_subs
    spec["times"] = T
    json.dump(spec, open(spec_path, "w", encoding="utf-8"), ensure_ascii=False)

    print(f"Sinkronisasi selesai: {snapped_count} batas kalimat di-snap ke jeda suara nyata.")
    print(f"Event timing diperbarui ({len(changes)} momen):")
    for k, old_t, new_t in changes:
        print(f"  - {k:8s}: {old_t:6.2f}s -> {new_t:6.2f}s ({new_t - old_t:+.2f}s)")


if __name__ == "__main__":
    main()
