#!/usr/bin/env python3
"""Membuat audio final (vo_mixed.wav) dengan BGM dinamis, SFX momen kunci,
dan auto-ducking agar suara narator tetap jernih di depan.

Jalankan:
    python build_audio.py
Output:
    vo_mixed.wav (Stereo 44.1kHz, siap dipakai: python render.py --out episode1.mp4 --audio vo_mixed.wav)
"""
import json
import wave
from pathlib import Path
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
    """Simple multi-tap feedback-free room/hall reverb using prime delays."""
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
    # Soften reverb tail slightly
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
        # Warm slightly detuned stereo pad (fundamental + 2nd + soft 3rd harmonic)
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
    # Smooth fade in/out envelope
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
    # Electric/felt piano timbre: fast attack, warm harmonic decay
    env = (1.0 - np.exp(-t * 140.0)) * np.exp(-t * 2.1)
    h2_env = np.exp(-t * 4.5)
    h3_env = np.exp(-t * 7.5)
    sig = (
        np.sin(2 * np.pi * hz * t)
        + 0.42 * h2_env * np.sin(2 * np.pi * 2 * hz * t)
        + 0.18 * h3_env * np.sin(2 * np.pi * 3 * hz * t)
        + 0.06 * np.exp(-t * 15.0) * np.sin(2 * np.pi * 5 * hz * t)
    )
    sig = butter_filter(sig * env, 2800.0, "low", 2) * amp
    return sig


def synth_sub_pulse(hz, dur, bpm=96.0, amp=0.16):
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float32) / SR
    beat = 60.0 / bpm
    phase = (t % beat) / beat
    pulse_env = np.exp(-phase * 4.5) * (1.0 - np.exp(-phase * 60.0))
    sig = (np.sin(2 * np.pi * hz * t) + 0.25 * np.sin(2 * np.pi * 2 * hz * t)) * pulse_env
    # Overall fade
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
def sfx_whoosh(dur=0.65, amp=0.22, f_start=180, f_peak=1400, f_end=220):
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float32) / SR
    rng = np.random.default_rng(42)
    noise = rng.standard_normal(n).astype(np.float32)
    # Time-varying bandpass via chunked crossfade
    low = butter_filter(noise, [120, 450], "band", 2)
    mid = butter_filter(noise, [400, 1600], "band", 2)
    hi = butter_filter(noise, [1200, 3600], "band", 2)
    x = t / dur
    w_mid = np.sin(np.pi * x) ** 1.5
    w_hi = np.sin(np.pi * x) ** 4.0
    sig = (0.4 * low + 0.8 * mid * w_mid + 0.55 * hi * w_hi) * (np.sin(np.pi * x) ** 1.2)
    return sig * amp


def sfx_brak_impact(amp=0.55):
    """Tabrakan bahu (thud) + gelas/minuman tumpah (splash)."""
    dur = 1.6
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float32) / SR
    rng = np.random.default_rng(101)
    # 1. Low-end punch (pitch-dropping sine 130Hz -> 36Hz)
    freq = 36.0 + 95.0 * np.exp(-t * 22.0)
    phase = 2 * np.pi * np.cumsum(freq) / SR
    thud = np.sin(phase) * np.exp(-t * 7.5)
    # 2. Mid crack transient
    crack = butter_filter(rng.standard_normal(n).astype(np.float32), [600, 3200], "band", 2) * np.exp(-t * 28.0) * 0.9
    # 3. Liquid splash (starts 0.08s after impact)
    t_sp = np.maximum(0.0, t - 0.08)
    sp_env = (t >= 0.08).astype(np.float32) * (1.0 - np.exp(-t_sp * 25.0)) * np.exp(-t_sp * 3.2)
    splash = butter_filter(rng.standard_normal(n).astype(np.float32), [1400, 6200], "band", 2) * sp_env * 0.55
    # 4. Slight glass clink
    clink = (
        np.sin(2 * np.pi * 2480 * t) * 0.25
        + np.sin(2 * np.pi * 3920 * t) * 0.18
    ) * np.exp(-t * 14.0) * (t >= 0.04)
    return (thud * 0.85 + crack * 0.55 + splash + clink * 0.35) * amp


def sfx_coins_scatter(amp=0.35):
    """Beberapa koin logam jatuh & memantul di lantai marmer."""
    dur = 1.8
    n = int(dur * SR)
    out_l = np.zeros(n, dtype=np.float32)
    out_r = np.zeros(n, dtype=np.float32)
    rng = np.random.default_rng(77)
    hits = [
        (0.00, 4100, -0.4, 1.0),
        (0.09, 4650, 0.3, 0.9),
        (0.16, 3850, -0.2, 0.85),
        (0.24, 5120, 0.5, 0.75),
        (0.31, 4320, -0.5, 0.65),
        (0.41, 4880, 0.1, 0.55),
        (0.52, 3980, -0.3, 0.42),
        (0.66, 4720, 0.4, 0.32),
        (0.84, 5200, 0.0, 0.22),
    ]
    for t0, base_f, pan, g in hits:
        d = 0.45
        m = int(d * SR)
        tt = np.arange(m, dtype=np.float32) / SR
        # Metallic inharmonic partials
        ring = (
            np.sin(2 * np.pi * base_f * tt) * np.exp(-tt * 13.0)
            + 0.65 * np.sin(2 * np.pi * (base_f * 1.47) * tt) * np.exp(-tt * 18.0)
            + 0.40 * np.sin(2 * np.pi * (base_f * 2.13) * tt) * np.exp(-tt * 24.0)
        )
        # Tiny tap transient
        tap = butter_filter(rng.standard_normal(m).astype(np.float32), [2500, 7500], "band", 2) * np.exp(-tt * 90.0) * 0.4
        seg = (ring * 0.6 + tap) * (g * amp)
        mix_at(out_l, out_r, t0, seg, pan=pan)
    return out_l, out_r


def sfx_bass_boom(dur=2.2, amp=0.45, f0=95.0, f1=34.0):
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float32) / SR
    freq = f1 + (f0 - f1) * np.exp(-t * 9.0)
    phase = 2 * np.pi * np.cumsum(freq) / SR
    sub = np.sin(phase) * (1.0 - np.exp(-t * 80.0)) * np.exp(-t * 1.9)
    harm = 0.25 * np.sin(2 * phase) * np.exp(-t * 5.0)
    return butter_filter((sub + harm) * amp, 220.0, "low", 2)


def sfx_phone_gold_chime(amp=0.28):
    """Kilau lembut ponsel emas + nada rekam pesan suara."""
    dur = 1.4
    n = int(dur * SR)
    out = np.zeros(n, dtype=np.float32)
    # 1. Soft gold shimmer arpeggio (D6 - F#6 - A6)
    for idx, f in enumerate([1174.66, 1479.98, 1760.0]):
        t0 = idx * 0.06
        m = int(0.6 * SR)
        tt = np.arange(m, dtype=np.float32) / SR
        bell = np.sin(2 * np.pi * f * tt) * np.exp(-tt * 8.0) * (1 - np.exp(-tt * 150))
        i0 = int(t0 * SR)
        out[i0 : i0 + m] += bell * (amp * 0.45)
    # 2. Clean modern voice-note start beep at 0.55s
    m = int(0.22 * SR)
    tt = np.arange(m, dtype=np.float32) / SR
    beep = np.sin(2 * np.pi * 880.0 * tt) * np.exp(-tt * 16.0) * (1 - np.exp(-tt * 200))
    i0 = int(0.55 * SR)
    out[i0 : i0 + m] += beep * (amp * 0.75)
    return out


def sfx_convoy_rumble(dur=5.2, amp=0.30):
    """Deru mesin mobil mewah + cinematic low brass swell mendekat."""
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float32) / SR
    rng = np.random.default_rng(303)
    # Low engine growl (48Hz + 72Hz + filtered noise)
    growl = (
        0.55 * np.sin(2 * np.pi * (44.0 + 6.0 * t / dur) * t)
        + 0.35 * np.sin(2 * np.pi * (88.0 + 12.0 * t / dur) * t)
        + 0.25 * butter_filter(rng.standard_normal(n).astype(np.float32), [45, 190], "band", 2)
    )
    # Smooth swell in, hold, fade out
    env = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 0.85
    # Cinematic horn-like fifth (D2 + A2) swelling at peak
    horn = (
        0.4 * np.sin(2 * np.pi * 73.42 * t)
        + 0.3 * np.sin(2 * np.pi * 110.0 * t)
        + 0.15 * np.sin(2 * np.pi * 146.83 * t)
    )
    horn = butter_filter(horn, 420.0, "low", 2) * (np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 1.6)
    return (growl * env * 0.75 + horn * 0.6) * amp


def sfx_riser(dur=2.4, amp=0.22):
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float32) / SR
    x = t / dur
    rng = np.random.default_rng(55)
    noise = butter_filter(rng.standard_normal(n).astype(np.float32), [500, 3200], "band", 2)
    sweep_f = 110.0 * (2.0 ** (2.5 * x))
    tone = np.sin(2 * np.pi * np.cumsum(sweep_f) / SR)
    env = (x ** 2.4) * np.clip((1.0 - x) * 18.0, 0, 1)
    return (0.45 * noise + 0.55 * tone) * env * amp


# ---------- BGM Score Builder ----------
def build_bgm(total_dur, B, T):
    n = int(total_dur * SR)
    bgm_l = np.zeros(n, dtype=np.float32)
    bgm_r = np.zeros(n, dtype=np.float32)

    def add_section_chords(t_start, t_end, chords_midi, chord_dur=3.6, pad_amp=0.11, cutoff=1150.0, piano_amp=0.09, pulse_bpm=None, pulse_amp=0.12):
        t = t_start
        ci = 0
        while t < t_end - 0.3:
            d = min(chord_dur + 0.4, t_end - t + 0.3)
            notes = chords_midi[ci % len(chords_midi)]
            freqs = [midi_to_hz(m) for m in notes]
            pl, pr = synth_pad_chord(freqs, d, amp=pad_amp, cutoff=cutoff)
            mix_at(bgm_l, bgm_r, t, pl, pr)
            # Gentle piano arpeggio on top
            if piano_amp > 0:
                step = chord_dur / 4.0
                for k, m in enumerate(notes[:4]):
                    nt = t + k * step
                    if nt < t_end - 0.2:
                        pn = synth_piano_note(midi_to_hz(m + 12), dur=min(1.9, t_end - nt), amp=piano_amp)
                        mix_at(bgm_l, bgm_r, nt, pn, pan=(-0.25 if k % 2 == 0 else 0.25))
            if pulse_bpm:
                sub = synth_sub_pulse(midi_to_hz(notes[0] - 12), min(chord_dur, t_end - t), bpm=pulse_bpm, amp=pulse_amp)
                mix_at(bgm_l, bgm_r, t, sub, sub)
            t += chord_dur
            ci += 1

    # Chords in D minor (dramatic & emotional)
    DM = [50, 57, 62, 65]     # Dm
    BB = [46, 53, 58, 62]     # Bb
    GM = [43, 50, 55, 58]     # Gm
    A7 = [45, 52, 57, 61]     # A
    F_MAJ = [41, 48, 53, 57]  # F
    C_MAJ = [48, 55, 60, 64]  # C

    # 1. 0:00 - 15.09: Lobi mewah & misteri
    add_section_chords(B[0], B[1], [DM, BB, GM, A7], chord_dur=3.75, pad_amp=0.11, cutoff=1100, piano_amp=0.085)

    # 2. 15.09 - 25.63: Close-up Raka menyamar (tenang & misterius)
    add_section_chords(B[1], B[2], [DM, C_MAJ, BB, A7], chord_dur=3.5, pad_amp=0.10, cutoff=900, piano_amp=0.075)

    # 3. 25.63 - 47.72: Bram sombong & tabrakan (tegang + pulse rendah)
    add_section_chords(B[2], T["brak"] - 0.15, [DM, GM, A7], chord_dur=2.4, pad_amp=0.11, cutoff=1050, piano_amp=0.0, pulse_bpm=104, pulse_amp=0.13)
    add_section_chords(T["brak"] + 0.4, B[3], [DM, BB, GM, A7], chord_dur=3.0, pad_amp=0.12, cutoff=1000, piano_amp=0.05, pulse_bpm=92, pulse_amp=0.12)

    # 4a. 47.72 - 63.36: Nadia memutuskan Raka (sedih & emosional)
    add_section_chords(B[3], T["sinta"], [DM, BB, F_MAJ, C_MAJ], chord_dur=3.9, pad_amp=0.12, cutoff=950, piano_amp=0.095)

    # 4b. 63.36 - 72.46: Sinta membantu dengan tisu (hangat & haru)
    add_section_chords(T["sinta"], B[4], [F_MAJ, C_MAJ, BB, C_MAJ], chord_dur=3.0, pad_amp=0.12, cutoff=1350, piano_amp=0.10)

    # 5. 72.46 - 86.77: Flashback CEO & Pemilik Asli (Epik & Megah!)
    add_section_chords(B[4] + 0.1, B[5], [DM, BB, C_MAJ, DM], chord_dur=3.5, pad_amp=0.16, cutoff=1800, piano_amp=0.09, pulse_bpm=112, pulse_amp=0.18)

    # 6. 86.77 - 104.36: Bram lempar koin (tegang kembali)
    add_section_chords(B[5], T["diam"], [DM, GM, BB, A7], chord_dur=3.2, pad_amp=0.11, cutoff=980, piano_amp=0.04, pulse_bpm=96, pulse_amp=0.12)
    add_section_chords(T["diam"], B[6], [DM], chord_dur=3.2, pad_amp=0.09, cutoff=750, piano_amp=0.06)

    # 7. 104.36 - 121.73: Ponsel emas & konvoi (Boss Comeback!)
    add_section_chords(B[6], T["batal"], [DM, C_MAJ, BB, A7], chord_dur=2.8, pad_amp=0.12, cutoff=1300, piano_amp=0.08, pulse_bpm=108, pulse_amp=0.14)
    add_section_chords(T["batal"], B[7], [DM, BB, C_MAJ], chord_dur=2.2, pad_amp=0.17, cutoff=2000, piano_amp=0.08, pulse_bpm=118, pulse_amp=0.20)

    # 8. 121.73 - 129.01: Cliffhanger Episode 2
    add_section_chords(B[7], B[8] - 0.4, [DM, A7, DM], chord_dur=2.5, pad_amp=0.14, cutoff=1500, piano_amp=0.09)

    # Apply subtle hall reverb to BGM
    bgm_l, bgm_r = add_stereo_reverb(bgm_l, bgm_r, mix=0.24)
    return bgm_l, bgm_r


def build_sfx(total_dur, B, T):
    n = int(total_dur * SR)
    sfx_l = np.zeros(n, dtype=np.float32)
    sfx_r = np.zeros(n, dtype=np.float32)

    # Scene transition whooshes (halus)
    for t_scene in [B[1], B[2], B[3], B[5], B[6]]:
        mix_at(sfx_l, sfx_r, max(0.0, t_scene - 0.3), sfx_whoosh(0.55, amp=0.14))

    # Brak! tabrakan + tumpahan minuman
    mix_at(sfx_l, sfx_r, T["brak"], sfx_brak_impact(amp=0.58))

    # Nadia "Raka, kita selesai!" -> soft dramatic sub hit
    mix_at(sfx_l, sfx_r, T["selesai"], sfx_bass_boom(1.4, amp=0.28, f0=80, f1=38))

    # Flashback CEO -> riser + big cinematic bass drop
    mix_at(sfx_l, sfx_r, T["flash"] - 1.2, sfx_riser(1.2, amp=0.18))
    mix_at(sfx_l, sfx_r, T["flash"], sfx_whoosh(0.7, amp=0.26))
    mix_at(sfx_l, sfx_r, T["flash"], sfx_bass_boom(2.4, amp=0.48))

    # Gedung milik Raka sendiri -> accent boom
    mix_at(sfx_l, sfx_r, T.get("milik", T["gedung"] + 3.2), sfx_bass_boom(1.8, amp=0.38))

    # Koin dilempar ke lantai
    cl, cr = sfx_coins_scatter(amp=0.36)
    mix_at(sfx_l, sfx_r, T["koin"] + 0.15, cl, cr)

    # Ponsel emas + pesan suara
    mix_at(sfx_l, sfx_r, T["ponsel"], sfx_phone_gold_chime(amp=0.30))

    # "Batalkan promosi Bram" -> bass boom
    mix_at(sfx_l, sfx_r, T["batal"], sfx_bass_boom(1.8, amp=0.40))

    # Konvoi mobil mewah datang di depan pintu
    mix_at(sfx_l, sfx_r, T["konvoi"] - 0.3, sfx_convoy_rumble(5.2, amp=0.34))

    # Cliffhanger "Bersambung ke episode dua!" -> riser + final hit
    mix_at(sfx_l, sfx_r, T["sambung"] - 1.5, sfx_riser(1.5, amp=0.20))
    mix_at(sfx_l, sfx_r, T["sambung"], sfx_bass_boom(2.6, amp=0.46))

    sfx_l, sfx_r = add_stereo_reverb(sfx_l, sfx_r, mix=0.16)
    return sfx_l, sfx_r


def compute_ducking_gain(vo: np.ndarray, bgm_base=0.82, bgm_ducked=0.34):
    """Turunkan volume BGM dengan mulus saat narator berbicara."""
    # Envelope follower berbasis blok 10ms agar cepat & ringan
    hop = int(0.01 * SR)
    pad = (hop - (len(vo) % hop)) % hop
    v = np.pad(vo, (0, pad))
    rms = np.sqrt(np.mean(v.reshape(-1, hop) ** 2, axis=1))
    # Threshold suara narator
    active = np.clip((rms - 0.015) / 0.045, 0.0, 1.0)
    # Smooth attack (cepat: ~40ms) dan release (lambat: ~420ms)
    env = np.zeros_like(active)
    att_a = 1.0 - np.exp(-0.01 / 0.04)
    rel_a = 1.0 - np.exp(-0.01 / 0.42)
    cur = 0.0
    for i, a in enumerate(active):
        cur = cur + (a - cur) * (att_a if a > cur else rel_a)
        env[i] = cur
    # Interpolasi balik ke panjang sampel penuh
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

    # Bersihkan rumble sub-80Hz pada VO dan normalisasi ke -3 dBFS
    vo = butter_filter(vo, 80.0, "high", 2)
    peak = np.max(np.abs(vo)) + 1e-6
    vo = vo * (0.76 / peak)

    print("Membuat BGM dinamis...")
    bgm_l, bgm_r = build_bgm(total_dur, B, T)

    print("Membuat SFX momen kunci...")
    sfx_l, sfx_r = build_sfx(total_dur, B, T)

    print("Menerapkan auto-ducking & mixing...")
    duck = compute_ducking_gain(vo, bgm_base=0.80, bgm_ducked=0.33)
    mix_l = vo + bgm_l * duck + sfx_l * 0.85
    mix_r = vo + bgm_r * duck + sfx_r * 0.85

    # Fade out halus di 0.8 detik terakhir
    fade_n = int(0.8 * SR)
    fade = np.linspace(1.0, 0.0, fade_n, dtype=np.float32)
    mix_l[-fade_n:] *= fade
    mix_r[-fade_n:] *= fade

    # Soft limiter (tanh) agar bebas clipping
    stereo = np.stack([mix_l, mix_r], axis=1)
    stereo = np.tanh(stereo * 1.05) / np.tanh(1.05) * 0.94

    out_path = "vo_mixed.wav"
    write_wav_stereo(out_path, stereo)
    print(f"Selesai! Audio tersimpan di {out_path} ({total_dur:.2f} dtk, Stereo {SR} Hz)")


if __name__ == "__main__":
    main()
