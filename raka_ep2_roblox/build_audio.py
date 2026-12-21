#!/usr/bin/env python3
"""Membuat audio final Episode 2 (vo_mixed.wav) dengan BGM dinamis,
SFX momen kunci (pintu terbuka, konvoi, vine boom, clink koin, kilau berlian,
lencana emas, tepuk tangan meriah, pop UI CTA), serta auto-ducking.

Jalankan:
    python build_audio.py
Output:
    vo_mixed.wav (Stereo 44.1kHz, siap dipakai: python render.py --out episode2.mp4 --audio vo_mixed.wav)
"""
import json
import wave
import numpy as np
from scipy import signal

SR = 44100


def read_wav_mono(path: str):
    with wave.open(path, "rb") as w:
        ch = w.getnchannels()
        sr = w.getframerate()
        sw = w.getsampwidth()
        raw = w.readframes(w.getnframes())
    if sw != 2:
        raise ValueError(f"Format WAV harus 16-bit PCM (ditemukan {sw*8}-bit)")
    data = np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0
    if ch > 1:
        data = data.reshape(-1, ch).mean(axis=1)
    if sr != SR:
        g = np.gcd(sr, SR)
        data = signal.resample_poly(data, SR // g, sr // g).astype(np.float32)
    return data


def write_wav_stereo(path: str, stereo: np.ndarray):
    stereo = np.clip(stereo, -0.99, 0.99)
    pcm = (stereo * 32767.0).astype(np.int16)
    with wave.open(path, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())


def butter_filter(x, cutoff, btype="low", order=3):
    nyq = 0.5 * SR
    if isinstance(cutoff, (list, tuple)):
        wn = [max(1e-4, min(0.999, c / nyq)) for c in cutoff]
    else:
        wn = max(1e-4, min(0.999, cutoff / nyq))
    b, a = signal.butter(order, wn, btype=btype)
    return signal.lfilter(b, a, x).astype(np.float32)


def add_stereo_reverb(sig_l, sig_r, mix=0.22):
    out_l = sig_l.copy()
    out_r = sig_r.copy()
    delays_l = [0.037, 0.067, 0.113, 0.179, 0.251]
    delays_r = [0.043, 0.079, 0.127, 0.193, 0.277]
    gains = [0.42, 0.30, 0.21, 0.14, 0.09]
    for dl, dr, g in zip(delays_l, delays_r, gains):
        nl = int(dl * SR)
        nr = int(dr * SR)
        out_l[nl:] += sig_l[:-nl] * (g * mix)
        out_r[nr:] += sig_r[:-nr] * (g * mix)
    out_l = (1 - mix * 0.3) * out_l + (mix * 0.3) * butter_filter(out_l, 3200, "low", 2)
    out_r = (1 - mix * 0.3) * out_r + (mix * 0.3) * butter_filter(out_r, 3200, "low", 2)
    return out_l, out_r


def midi_to_hz(m):
    return 440.0 * (2.0 ** ((m - 69.0) / 12.0))


def synth_pad_chord(freqs, dur, amp=0.12, cutoff=1200.0):
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float32) / SR
    l = np.zeros(n, dtype=np.float32)
    r = np.zeros(n, dtype=np.float32)
    for idx, f in enumerate(freqs):
        det = 0.0032 * (1 if idx % 2 == 0 else -1)
        fl = f * (1.0 + det)
        fr = f * (1.0 - det)
        vl = (
            np.sin(2 * np.pi * fl * t)
            + 0.35 * np.sin(2 * np.pi * 2 * fl * t + 0.4)
            + 0.12 * np.sin(2 * np.pi * 3 * fl * t + 1.1)
        )
        vr = (
            np.sin(2 * np.pi * fr * t + 0.2)
            + 0.35 * np.sin(2 * np.pi * 2 * fr * t + 0.9)
            + 0.12 * np.sin(2 * np.pi * 3 * fr * t + 0.3)
        )
        l += vl
        r += vr
    l /= max(1, len(freqs))
    r /= max(1, len(freqs))
    att = min(n // 3, int(0.45 * SR))
    rel = min(n // 3, int(0.55 * SR))
    env = np.ones(n, dtype=np.float32)
    if att > 0:
        env[:att] = np.linspace(0, 1, att) ** 1.5
    if rel > 0:
        env[-rel:] = np.linspace(1, 0, rel) ** 1.5
    l = butter_filter(l * env, cutoff, "low", 2) * amp
    r = butter_filter(r * env, cutoff, "low", 2) * amp
    return l, r


def synth_piano_note(hz, dur=1.8, amp=0.14):
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float32) / SR
    env = (1.0 - np.exp(-t * 140.0)) * np.exp(-t * 2.1)
    h2_env = np.exp(-t * 4.5)
    h3_env = np.exp(-t * 7.5)
    sig = (
        np.sin(2 * np.pi * hz * t)
        + 0.42 * h2_env * np.sin(2 * np.pi * 2 * hz * t)
        + 0.18 * h3_env * np.sin(2 * np.pi * 3 * hz * t)
        + 0.06 * np.exp(-t * 15.0) * np.sin(2 * np.pi * 5 * hz * t)
    )
    return butter_filter(sig * env, 2800.0, "low", 2) * amp


def synth_sub_pulse(hz, dur, bpm=96.0, amp=0.16):
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float32) / SR
    beat = 60.0 / bpm
    phase = (t % beat) / beat
    pulse_env = np.exp(-phase * 4.5) * (1.0 - np.exp(-phase * 60.0))
    sig = (np.sin(2 * np.pi * hz * t) + 0.25 * np.sin(2 * np.pi * 2 * hz * t)) * pulse_env
    att = min(n // 4, int(0.3 * SR))
    rel = min(n // 4, int(0.4 * SR))
    env = np.ones(n, dtype=np.float32)
    if att > 0:
        env[:att] = np.linspace(0, 1, att)
    if rel > 0:
        env[-rel:] = np.linspace(1, 0, rel)
    return butter_filter(sig * env, 260.0, "low", 2) * amp


def mix_at(buf_l, buf_r, t_sec, seg_l, seg_r=None, pan=0.0):
    if seg_r is None:
        gain_l = np.sqrt(0.5 * (1.0 - pan))
        gain_r = np.sqrt(0.5 * (1.0 + pan))
        seg_l, seg_r = seg_l * gain_l, seg_l * gain_r
    i0 = int(t_sec * SR)
    if i0 >= len(buf_l) or i0 + len(seg_l) <= 0:
        return
    src_start = max(0, -i0)
    dst_start = max(0, i0)
    length = min(len(seg_l) - src_start, len(buf_l) - dst_start)
    if length > 0:
        buf_l[dst_start : dst_start + length] += seg_l[src_start : src_start + length]
        buf_r[dst_start : dst_start + length] += seg_r[src_start : src_start + length]


# ---------- SFX Generators ----------
def sfx_whoosh(dur=0.65, amp=0.22):
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float32) / SR
    rng = np.random.default_rng(42)
    noise = rng.standard_normal(n).astype(np.float32)
    low = butter_filter(noise, [120, 450], "band", 2)
    mid = butter_filter(noise, [400, 1600], "band", 2)
    hi = butter_filter(noise, [1200, 3600], "band", 2)
    x = t / dur
    w_mid = np.sin(np.pi * x) ** 1.5
    w_hi = np.sin(np.pi * x) ** 4.0
    sig = (0.4 * low + 0.8 * mid * w_mid + 0.55 * hi * w_hi) * (np.sin(np.pi * x) ** 1.2)
    return sig * amp


def sfx_door_open(dur=1.25, amp=0.34):
    """Pintu kaca berat terbuka lebar: klik kunci + geseran halus + low air rush."""
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float32) / SR
    rng = np.random.default_rng(202)
    # Klik mekanis awal
    click = np.sin(2 * np.pi * 1650 * t) * np.exp(-t * 45.0) * 0.45
    # Geseran kaca + udara masuk
    noise = rng.standard_normal(n).astype(np.float32)
    rush = butter_filter(noise, [220, 1800], "band", 2) * (np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 1.1)
    # Thud lembut saat pintu mentok terbuka
    t_end = np.maximum(0.0, t - 0.88)
    thud = (t >= 0.88).astype(np.float32) * np.sin(2 * np.pi * 68 * t_end) * np.exp(-t_end * 14.0) * 0.65
    return (click + rush * 0.7 + thud) * amp


def sfx_convoy_rumble(dur=5.6, amp=0.30):
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float32) / SR
    rng = np.random.default_rng(303)
    growl = (
        0.55 * np.sin(2 * np.pi * (44.0 + 6.0 * t / dur) * t)
        + 0.35 * np.sin(2 * np.pi * (88.0 + 12.0 * t / dur) * t)
        + 0.25 * butter_filter(rng.standard_normal(n).astype(np.float32), [45, 190], "band", 2)
    )
    env = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 0.85
    horn = (
        0.4 * np.sin(2 * np.pi * 73.42 * t)
        + 0.3 * np.sin(2 * np.pi * 110.0 * t)
        + 0.15 * np.sin(2 * np.pi * 146.83 * t)
    )
    horn = butter_filter(horn, 420.0, "low", 2) * (np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 1.6)
    return (growl * env * 0.75 + horn * 0.6) * amp


def sfx_bass_boom(dur=2.2, amp=0.45, f0=95.0, f1=34.0):
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float32) / SR
    freq = f1 + (f0 - f1) * np.exp(-t * 9.0)
    phase = 2 * np.pi * np.cumsum(freq) / SR
    sub = np.sin(phase) * (1.0 - np.exp(-t * 80.0)) * np.exp(-t * 1.9)
    harm = 0.25 * np.sin(2 * phase) * np.exp(-t * 5.0)
    return butter_filter((sub + harm) * amp, 220.0, "low", 2)


def sfx_riser(dur=1.8, amp=0.20):
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float32) / SR
    x = t / dur
    rng = np.random.default_rng(55)
    noise = butter_filter(rng.standard_normal(n).astype(np.float32), [500, 3200], "band", 2)
    sweep_f = 110.0 * (2.0 ** (2.5 * x))
    tone = np.sin(2 * np.pi * np.cumsum(sweep_f) / SR)
    env = (x ** 2.4) * np.clip((1.0 - x) * 18.0, 0, 1)
    return (0.45 * noise + 0.55 * tone) * env * amp


def sfx_coin_clink(amp=0.38, base_f=4450.0):
    """Bunyi logam koin tajam & bersih (*clink*)."""
    dur = 0.75
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float32) / SR
    rng = np.random.default_rng(88)
    ring = (
        np.sin(2 * np.pi * base_f * t) * np.exp(-t * 11.0)
        + 0.65 * np.sin(2 * np.pi * (base_f * 1.48) * t) * np.exp(-t * 16.0)
        + 0.42 * np.sin(2 * np.pi * (base_f * 2.11) * t) * np.exp(-t * 22.0)
    )
    tap = butter_filter(rng.standard_normal(n).astype(np.float32), [2800, 7800], "band", 2) * np.exp(-t * 85.0) * 0.45
    return (ring * 0.65 + tap) * amp


def sfx_diamond_shimmer(amp=0.30):
    """Kilau berlian biru magis: arpeggio kristal tinggi + stereo sparkle."""
    dur = 2.4
    n = int(dur * SR)
    out_l = np.zeros(n, dtype=np.float32)
    out_r = np.zeros(n, dtype=np.float32)
    notes = [1046.50, 1318.51, 1567.98, 2093.00, 2637.02, 3135.96, 3520.00]
    for idx, f in enumerate(notes):
        t0 = idx * 0.085
        m = int(1.2 * SR)
        tt = np.arange(m, dtype=np.float32) / SR
        bell = (
            np.sin(2 * np.pi * f * tt)
            + 0.35 * np.sin(2 * np.pi * f * 2.0 * tt) * np.exp(-tt * 6.0)
        ) * np.exp(-tt * 4.2) * (1.0 - np.exp(-tt * 140.0))
        pan = -0.55 + (idx / max(1, len(notes) - 1)) * 1.1
        mix_at(out_l, out_r, t0, bell * (amp * 0.45), pan=pan)
    return out_l, out_r


def sfx_gold_chime(amp=0.28):
    """Kilau hangat lencana emas manajer."""
    dur = 1.6
    n = int(dur * SR)
    out_l = np.zeros(n, dtype=np.float32)
    out_r = np.zeros(n, dtype=np.float32)
    for idx, f in enumerate([698.46, 880.0, 1046.50, 1396.91]):
        t0 = idx * 0.09
        m = int(1.0 * SR)
        tt = np.arange(m, dtype=np.float32) / SR
        bell = (np.sin(2 * np.pi * f * tt) + 0.3 * np.sin(2 * np.pi * 2 * f * tt)) * np.exp(-tt * 4.5) * (1.0 - np.exp(-tt * 120.0))
        mix_at(out_l, out_r, t0, bell * (amp * 0.45), pan=(-0.3 if idx % 2 == 0 else 0.3))
    return out_l, out_r


def sfx_applause(dur=4.4, amp=0.30):
    """Tepuk tangan meriah karyawan restoran (stereo layered claps)."""
    n = int(dur * SR)
    out_l = np.zeros(n, dtype=np.float32)
    out_r = np.zeros(n, dtype=np.float32)
    rng = np.random.default_rng(512)
    # 14 orang bertepuk tangan dengan ritme & posisi stereo bervariasi
    for person in range(14):
        pan = float(rng.uniform(-0.85, 0.85))
        rate = float(rng.uniform(3.2, 5.2))
        t_cur = float(rng.uniform(0.0, 0.35))
        tone_lo = float(rng.uniform(750, 1150))
        tone_hi = float(rng.uniform(2400, 3800))
        while t_cur < dur - 0.2:
            m = int(0.085 * SR)
            tt = np.arange(m, dtype=np.float32) / SR
            clap = butter_filter(rng.standard_normal(m).astype(np.float32), [tone_lo, tone_hi], "band", 2)
            clap *= (1.0 - np.exp(-tt * 350.0)) * np.exp(-tt * 42.0)
            g = float(rng.uniform(0.55, 1.0)) * (amp * 0.28)
            mix_at(out_l, out_r, t_cur, clap * g, pan=pan)
            t_cur += (1.0 / rate) * float(rng.uniform(0.82, 1.18))
    # Overall fade in & smooth fade out
    t_all = np.arange(n, dtype=np.float32) / SR
    env = np.clip(t_all / 0.35, 0, 1) * np.clip((dur - t_all) / 1.1, 0, 1)
    return out_l * env, out_r * env


def sfx_ui_pop(amp=0.22, f0=520.0, f1=980.0):
    """Pop ringan & bersih untuk munculnya kartu pilihan A/B & CTA."""
    dur = 0.18
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float32) / SR
    freq = f0 + (f1 - f0) * (1.0 - np.exp(-t * 32.0))
    phase = 2 * np.pi * np.cumsum(freq) / SR
    env = (1.0 - np.exp(-t * 180.0)) * np.exp(-t * 24.0)
    return np.sin(phase) * env * amp


# ---------- BGM Score Builder ----------
def build_bgm(total_dur, B, T):
    n = int(total_dur * SR)
    bgm_l = np.zeros(n, dtype=np.float32)
    bgm_r = np.zeros(n, dtype=np.float32)

    def add_section_chords(t_start, t_end, chords_midi, chord_dur=3.4, pad_amp=0.11, cutoff=1200.0, piano_amp=0.085, pulse_bpm=None, pulse_amp=0.12):
        t = t_start
        ci = 0
        while t < t_end - 0.25:
            d = min(chord_dur + 0.4, t_end - t + 0.3)
            notes = chords_midi[ci % len(chords_midi)]
            freqs = [midi_to_hz(m) for m in notes]
            pl, pr = synth_pad_chord(freqs, d, amp=pad_amp, cutoff=cutoff)
            mix_at(bgm_l, bgm_r, t, pl, pr)
            if piano_amp > 0:
                step = chord_dur / 4.0
                for k, m in enumerate(notes[:4]):
                    nt = t + k * step
                    if nt < t_end - 0.15:
                        pn = synth_piano_note(midi_to_hz(m + 12), dur=min(1.9, t_end - nt), amp=piano_amp)
                        mix_at(bgm_l, bgm_r, nt, pn, pan=(-0.25 if k % 2 == 0 else 0.25))
            if pulse_bpm:
                sub = synth_sub_pulse(midi_to_hz(notes[0] - 12), min(chord_dur, t_end - t), bpm=pulse_bpm, amp=pulse_amp)
                mix_at(bgm_l, bgm_r, t, sub, sub)
            t += chord_dur
            ci += 1

    DM = [50, 57, 62, 65]     # Dm
    BB = [46, 53, 58, 62]     # Bb
    GM = [43, 50, 55, 58]     # Gm
    A7 = [45, 52, 57, 61]     # A
    F_MAJ = [41, 48, 53, 57]  # F
    C_MAJ = [48, 55, 60, 64]  # C
    G_MAJ = [43, 50, 55, 59]  # G
    AM = [45, 52, 57, 60]     # Am

    # 0a. 0.00 - T.buka: Tegang menanti pintu terbuka
    add_section_chords(B[0], T["buka"], [DM, A7], chord_dur=2.4, pad_amp=0.10, cutoff=950, piano_amp=0.05, pulse_bpm=106, pulse_amp=0.12)
    # 0b. T.buka - B[1]: Konvoi & pengawal berbaris membungkuk — Epik & Megah!
    add_section_chords(T["buka"], B[1], [DM, BB, C_MAJ, DM], chord_dur=2.9, pad_amp=0.16, cutoff=1950, piano_amp=0.08, pulse_bpm=116, pulse_amp=0.19)

    # 1a. B[1] - T.sertif: Sunyi senyap -> tegang saat Bram mencoba ngeles
    add_section_chords(T["pucat"], T["sertif"] - 0.3, [DM, GM, A7], chord_dur=2.8, pad_amp=0.09, cutoff=820, piano_amp=0.05, pulse_bpm=92, pulse_amp=0.10)
    # 1b. T.sertif - B[2]: Sertifikat terbuka — Pemilik Tunggal Grand Aurelia!
    add_section_chords(T["sertif"], B[2], [DM, BB, C_MAJ, DM], chord_dur=2.6, pad_amp=0.16, cutoff=1850, piano_amp=0.085, pulse_bpm=114, pulse_amp=0.18)

    # 2. B[2] - B[3]: Karma Bram (Koin & Resmi Dipecat!) — Mantap & Memuaskan
    add_section_chords(B[2], B[3], [DM, GM, BB, A7], chord_dur=3.1, pad_amp=0.13, cutoff=1300, piano_amp=0.075, pulse_bpm=104, pulse_amp=0.15)

    # 3a. B[3] - T.cincin: Nadia berlutut memohon (Piano emosional)
    add_section_chords(B[3], T["terbelalak"], [DM, BB, F_MAJ, C_MAJ], chord_dur=3.2, pad_amp=0.11, cutoff=1050, piano_amp=0.10)
    # 3b. T.terbelalak - B[4]: Cincin Berlian Biru & Kita Selesai!
    add_section_chords(T["terbelalak"], B[4], [BB, C_MAJ, DM, A7], chord_dur=2.9, pad_amp=0.15, cutoff=1750, piano_amp=0.095, pulse_bpm=100, pulse_amp=0.13)

    # 4. B[4] - B[5]: Pengangkatan Sinta jadi Manajer Baru — Hangat, Haru & Inspiratif!
    add_section_chords(B[4], B[5], [F_MAJ, C_MAJ, BB, C_MAJ, F_MAJ, G_MAJ], chord_dur=3.2, pad_amp=0.14, cutoff=1750, piano_amp=0.105)

    # 5. B[5] - B[6]: Bram & Nadia keluar + Pesan moral bijak & elegan
    add_section_chords(B[5], B[6], [F_MAJ, AM, BB, C_MAJ], chord_dur=3.4, pad_amp=0.12, cutoff=1450, piano_amp=0.09)

    # 6. B[6] - B[7]: Layar Tamat & CTA Pilihan Cerita A/B — Ceria & Energik!
    add_section_chords(B[6], B[7] - 0.3, [C_MAJ, G_MAJ, AM, F_MAJ], chord_dur=2.5, pad_amp=0.14, cutoff=1850, piano_amp=0.105, pulse_bpm=112, pulse_amp=0.11)

    bgm_l, bgm_r = add_stereo_reverb(bgm_l, bgm_r, mix=0.24)
    return bgm_l, bgm_r


def build_sfx(total_dur, B, T):
    n = int(total_dur * SR)
    sfx_l = np.zeros(n, dtype=np.float32)
    sfx_r = np.zeros(n, dtype=np.float32)

    # Transisi adegan halus
    for t_scene in [B[2], B[3], B[4], B[5]]:
        mix_at(sfx_l, sfx_r, max(0.0, t_scene - 0.3), sfx_whoosh(0.55, amp=0.13))

    # Pintu kaca terbuka lebar + deru konvoi
    mix_at(sfx_l, sfx_r, T["buka"] - 0.08, sfx_door_open(1.25, amp=0.38))
    mix_at(sfx_l, sfx_r, T["buka"] + 0.15, sfx_convoy_rumble(5.6, amp=0.32))

    # Pengawal membungkuk & "Selamat datang kembali, Tuan Raka!"
    mix_at(sfx_l, sfx_r, T["bungkuk"], sfx_whoosh(0.5, amp=0.16))
    mix_at(sfx_l, sfx_r, T["selamat"], sfx_bass_boom(2.0, amp=0.40))

    # Restoran sunyi senyap -> vine boom dramatis
    mix_at(sfx_l, sfx_r, T["sunyi"] - 0.05, sfx_bass_boom(1.8, amp=0.38, f0=86.0, f1=32.0))

    # Sertifikat dibuka -> riser + big reveal boom
    mix_at(sfx_l, sfx_r, T["sertif"] - 1.3, sfx_riser(1.3, amp=0.19))
    mix_at(sfx_l, sfx_r, T["sertif"], sfx_bass_boom(2.4, amp=0.46))
    mix_at(sfx_l, sfx_r, T["pemilik"], sfx_bass_boom(1.8, amp=0.36))

    # Koin dipungut & ditaruh di telapak tangan Bram (*clink!*)
    mix_at(sfx_l, sfx_r, T["koin"] + 0.35, sfx_coin_clink(amp=0.38, base_f=4450.0), pan=-0.15)
    mix_at(sfx_l, sfx_r, T["taruh"] + 0.45, sfx_coin_clink(amp=0.42, base_f=4850.0), pan=0.1)

    # "kamu resmi dipecat!" -> big karma impact boom!
    mix_at(sfx_l, sfx_r, T["pecat"], sfx_bass_boom(2.2, amp=0.50, f0=102.0, f1=32.0))
    mix_at(sfx_l, sfx_r, T["satpam"], sfx_whoosh(0.45, amp=0.18))

    # Kotak kado dibuka -> kilau berlian biru (*shimmer*) + reveal boom
    mix_at(sfx_l, sfx_r, T["bukaKotak"] + 0.4, sfx_whoosh(0.5, amp=0.16))
    dl, dr = sfx_diamond_shimmer(amp=0.34)
    mix_at(sfx_l, sfx_r, T["terbelalak"] - 0.1, dl, dr)
    dl2, dr2 = sfx_diamond_shimmer(amp=0.30)
    mix_at(sfx_l, sfx_r, T["cincin"] - 0.15, dl2, dr2)
    mix_at(sfx_l, sfx_r, T["cincin"], sfx_bass_boom(1.8, amp=0.34, f0=82.0, f1=38.0))
    mix_at(sfx_l, sfx_r, T["selesai"], sfx_bass_boom(1.5, amp=0.32, f0=78.0, f1=36.0))

    # Lencana emas diserahkan ke Sinta -> chime emas hangat
    gl, gr = sfx_gold_chime(amp=0.32)
    mix_at(sfx_l, sfx_r, T["lencana"], gl, gr)
    gl2, gr2 = sfx_gold_chime(amp=0.26)
    mix_at(sfx_l, sfx_r, T["manajer"], gl2, gr2)

    # Karyawan bertepuk tangan meriah!
    al, ar = sfx_applause(dur=4.4, amp=0.34)
    mix_at(sfx_l, sfx_r, T["tepuk"] - 0.1, al, ar)

    # Layar Tamat & Pop CTA pilihan A / B / Follow
    mix_at(sfx_l, sfx_r, T["tamat"], sfx_ui_pop(amp=0.26, f0=460, f1=880))
    mix_at(sfx_l, sfx_r, T["ketikA"], sfx_ui_pop(amp=0.24, f0=520, f1=980), pan=-0.35)
    mix_at(sfx_l, sfx_r, T["ketikB"], sfx_ui_pop(amp=0.24, f0=580, f1=1100), pan=0.35)
    mix_at(sfx_l, sfx_r, T["follow"], sfx_ui_pop(amp=0.26, f0=660, f1=1320))

    sfx_l, sfx_r = add_stereo_reverb(sfx_l, sfx_r, mix=0.16)
    return sfx_l, sfx_r


def compute_ducking_gain(vo: np.ndarray, bgm_base=0.82, bgm_ducked=0.33):
    hop = int(0.01 * SR)
    pad = (hop - (len(vo) % hop)) % hop
    v = np.pad(vo, (0, pad))
    rms = np.sqrt(np.mean(v.reshape(-1, hop) ** 2, axis=1))
    active = np.clip((rms - 0.015) / 0.045, 0.0, 1.0)
    env = np.zeros_like(active)
    att_a = 1.0 - np.exp(-0.01 / 0.04)
    rel_a = 1.0 - np.exp(-0.01 / 0.42)
    cur = 0.0
    for i, a in enumerate(active):
        cur = cur + (a - cur) * (att_a if a > cur else rel_a)
        env[i] = cur
    gain_blocks = bgm_base - (bgm_base - bgm_ducked) * env
    x_blk = np.arange(len(gain_blocks)) * hop
    x_full = np.arange(len(vo))
    return np.interp(x_full, x_blk, gain_blocks).astype(np.float32)


def main():
    spec = json.load(open("spec.json", encoding="utf-8"))
    B = spec["bounds"]
    T = spec["times"]

    vo = read_wav_mono("vo.wav")
    total_dur = len(vo) / SR

    vo = butter_filter(vo, 80.0, "high", 2)
    peak = np.max(np.abs(vo)) + 1e-6
    vo = vo * (0.76 / peak)

    print("Membuat BGM dinamis Episode 2...")
    bgm_l, bgm_r = build_bgm(total_dur, B, T)

    print("Membuat SFX momen kunci Episode 2...")
    sfx_l, sfx_r = build_sfx(total_dur, B, T)

    print("Menerapkan auto-ducking & mixing...")
    duck = compute_ducking_gain(vo, bgm_base=0.80, bgm_ducked=0.33)
    mix_l = vo + bgm_l * duck + sfx_l * 0.85
    mix_r = vo + bgm_r * duck + sfx_r * 0.85

    fade_n = int(0.8 * SR)
    fade = np.linspace(1.0, 0.0, fade_n, dtype=np.float32)
    mix_l[-fade_n:] *= fade
    mix_r[-fade_n:] *= fade

    stereo = np.stack([mix_l, mix_r], axis=1)
    stereo = np.tanh(stereo * 1.05) / np.tanh(1.05) * 0.94

    out_path = "vo_mixed.wav"
    write_wav_stereo(out_path, stereo)
    print(f"Selesai! Audio tersimpan di {out_path} ({total_dur:.2f} dtk, Stereo {SR} Hz)")


if __name__ == "__main__":
    main()
