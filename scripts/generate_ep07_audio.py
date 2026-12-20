import asyncio
import json
from pathlib import Path

import numpy as np

from audio_engine import (
    SAMPLE_RATE,
    add_music_box_note,
    generate_narration_and_timeline,
    one_pole_lowpass,
    write_wav_stereo,
)

ROOT_DIR = Path(__file__).resolve().parent.parent
AUDIO_OUT_DIR = ROOT_DIR / "public" / "audio"
DATA_OUT_DIR = ROOT_DIR / "src" / "data"

SCENES = [
    {
        "id": "hook",
        "text": "Jam sebelas malam... puluhan pembeli pindai QRIS apotek. Tapi setiap bunyi notifikasi... stiker di kasir seperti terkelupas sendiri, dan saldo toko nol rupiah.",
        "gapAfterMs": 260,
        "endHoldMs": 0,
        "crimsonWords": {"sebelas", "malam", "terkelupas", "sendiri", "nol", "rupiah"},
        "goldWords": {"pembeli", "qris", "apotek", "stiker", "saldo"},
    },
    {
        "id": "horror_cutaway",
        "text": "Bukan tuyul atau uang gaib. Di balik stiker QRIS yang ditempel dobel... ada saluran gelap yang menyedot tiap rupiah langsung ke rekening asing.",
        "gapAfterMs": 320,
        "endHoldMs": 0,
        "crimsonWords": {"tuyul", "gaib", "dobel", "gelap", "menyedot", "asing"},
        "goldWords": {"stiker", "qris", "saluran", "rupiah", "rekening"},
    },
    {
        "id": "escalation",
        "text": "Tara jaga apotek sendirian. Tadi sore pria berjaket gelap pura-pura menanyakan obat... lalu diam-diam menempel stiker palsu di papan QRIS kasir.",
        "gapAfterMs": 340,
        "endHoldMs": 0,
        "crimsonWords": {"sendirian", "gelap", "diam-diam", "palsu"},
        "goldWords": {"tara", "apotek", "obat", "stiker", "qris"},
    },
    {
        "id": "forensic_reveal",
        "text": "Saat tutup kasir... omzet empat belas juta lenyap. Begitu sudut stiker dikelupas... di bawahnya tersembunyi QRIS asli toko yang ditimpa pelaku.",
        "gapAfterMs": 380,
        "endHoldMs": 0,
        "crimsonWords": {"empat", "belas", "juta", "lenyap", "ditimpa", "pelaku"},
        "goldWords": {"omzet", "stiker", "dikelupas", "qris", "asli"},
    },
    {
        "id": "dark_finance",
        "text": "Ini modus QRIS tempel. Pelaku menimpa kode kasir dengan rekening palsu... sehingga setiap pembayaran pembeli mengalir tanpa disadari pemilik.",
        "gapAfterMs": 400,
        "endHoldMs": 0,
        "crimsonWords": {"modus", "tempel", "palsu", "mengalir", "disadari"},
        "goldWords": {"qris", "kode", "rekening", "pembayaran", "pemilik"},
    },
    {
        "id": "punchline",
        "text": "Punya usaha pakai QRIS? Raba tepi stikernya tiap hari... dan cek nama toko. Karena hantu kasirmu... cuma selembar stiker.",
        "gapAfterMs": 0,
        "endHoldMs": 1150,
        "crimsonWords": {"hantu", "kasirmu", "selembar", "stiker"},
        "goldWords": {"qris", "raba", "tepi", "nama", "toko"},
    },
]


def build_ep07_audio_assets(timeline: dict) -> None:
    dur_sec = float(timeline["totalDurationSec"])
    n = int(np.ceil(dur_sec * SAMPLE_RATE))
    t = np.arange(n, dtype=np.float64) / SAMPLE_RATE
    scenes = {s["id"]: s for s in timeline["scenes"]}

    cut_s = scenes["horror_cutaway"]["startSec"]
    esc_s = scenes["escalation"]["startSec"]
    rev_s = scenes["forensic_reveal"]["startSec"]
    fin_s = scenes["dark_finance"]["startSec"]
    punch_s = scenes["punchline"]["startSec"]

    rng = np.random.default_rng(707)

    # 1. BGM: Midnight Pharmacy Fluorescent Hum + Sub-Bass Drone + Haunting Chimes
    lfo1 = 0.5 + 0.5 * np.sin(2.0 * np.pi * 0.14 * t)
    lfo2 = 0.5 + 0.5 * np.sin(2.0 * np.pi * 0.24 * t + 0.7)

    drone = (
        0.34 * np.sin(2.0 * np.pi * 43.65 * t)  # F1
        + 0.17 * np.sin(2.0 * np.pi * 87.31 * t)
        + 0.12 * np.sin(2.0 * np.pi * 65.41 * t)  # C2
    )
    pad_l = drone + 0.08 * lfo1 * np.sin(2.0 * np.pi * 130.81 * t)
    pad_r = drone + 0.08 * lfo1 * np.sin(2.0 * np.pi * 131.42 * t + 0.4)

    horror_mask = np.where((t >= cut_s - 0.3) & (t <= esc_s + 0.5), 1.0, 0.24)
    tension_mask = np.clip((t - (rev_s - 0.8)) / 2.2, 0.0, 1.0)
    shimmer = (
        0.075 * horror_mask * np.sin(2.0 * np.pi * 185.00 * t)
        + 0.075 * tension_mask * np.sin(2.0 * np.pi * 174.61 * t)
    )
    pad_l += shimmer * lfo2
    pad_r += shimmer * (1.0 - lfo2)

    # Clinical clock-tick + sub heartbeat pulse
    beat_period = 60.0 / 108.0
    pulse = np.zeros(n, dtype=np.float64)
    bt = 0.38
    while bt < dur_sec - 1.2:
        idx = int(bt * SAMPLE_RATE)
        plen = min(int(0.18 * SAMPLE_RATE), n - idx)
        if plen > 0:
            pt = np.arange(plen, dtype=np.float64) / SAMPLE_RATE
            f_inst = 72.0 * np.exp(-pt / 0.036) + 36.0
            phase = 2.0 * np.pi * np.cumsum(f_inst) / SAMPLE_RATE
            thump = np.sin(phase) * np.exp(-pt / 0.055) * (1.0 - np.exp(-pt / 0.004))
            scale = 0.14 if bt < cut_s else (0.20 if bt < rev_s else (0.30 if bt < punch_s else 0.17))
            pulse[idx : idx + plen] += thump * scale
        bt += beat_period

    left = pad_l + pulse
    right = pad_r + pulse

    chimes = [
        (cut_s + 0.20, 698.46, 1.8, 0.17, -0.28),
        (cut_s + 0.96, 739.99, 1.9, 0.18, 0.28),
        (cut_s + 1.78, 523.25, 2.0, 0.17, -0.24),
        (cut_s + 2.70, 554.37, 2.1, 0.16, 0.24),
        (esc_s + 1.0, 349.23, 2.0, 0.14, -0.22),
        (esc_s + 3.5, 369.99, 2.0, 0.14, 0.24),
        (rev_s + 0.6, 311.13, 2.2, 0.16, -0.24),
        (rev_s + 3.1, 329.63, 2.2, 0.17, 0.24),
        (fin_s + 1.1, 261.63, 2.3, 0.15, -0.20),
        (fin_s + 3.6, 349.23, 2.2, 0.15, 0.22),
        (punch_s + 0.18, 698.46, 2.4, 0.16, 0.0),
    ]
    for st, fr, dr, am, pn in chimes:
        add_music_box_note(left, right, st, fr, dr, am, pn, detune_hz=1.8)

    # Faint fluorescent tube 100 Hz buzz texture
    fluo = 0.012 * np.sin(2.0 * np.pi * 120.0 * t) + one_pole_lowpass(rng.normal(0.0, 0.015, n), 900.0)
    left += fluo * 0.55
    right += fluo * 0.55

    env = np.ones(n, dtype=np.float64)
    fade_in_n = int(0.28 * SAMPLE_RATE)
    env[:fade_in_n] = np.linspace(0.25, 1.0, fade_in_n)

    drop_start = int(max(0.0, punch_s - 0.50) * SAMPLE_RATE)
    drop_mid = int(punch_s * SAMPLE_RATE)
    drop_rec = int(min(dur_sec, punch_s + 0.30) * SAMPLE_RATE)
    if drop_start < drop_mid < drop_rec <= n:
        env[drop_start:drop_mid] *= np.linspace(1.0, 0.08, drop_mid - drop_start)
        env[drop_mid:drop_rec] *= np.linspace(0.08, 0.85, drop_rec - drop_mid)

    fade_out_n = int(0.85 * SAMPLE_RATE)
    env[-fade_out_n:] *= np.linspace(1.0, 0.0, fade_out_n)

    left *= env
    right *= env
    peak = max(np.max(np.abs(left)), np.max(np.abs(right)), 1e-6)
    norm = 0.65 / peak
    write_wav_stereo(AUDIO_OUT_DIR / "ep07_bgm.wav", left * norm, right * norm)

    # 2. SFX: 2400 Hz Barcode/QR Scan Beep -> Pitch-Drop Glitch + Sub-Drop (1.20s)
    dur_s1 = 1.20
    n1 = int(dur_s1 * SAMPLE_RATE)
    t1 = np.arange(n1, dtype=np.float64) / SAMPLE_RATE
    sig1 = np.zeros(n1, dtype=np.float64)
    b_end = int(0.22 * SAMPLE_RATE)
    tb = t1[:b_end]
    sig1[:b_end] += 0.55 * np.sin(2.0 * np.pi * 2400.0 * tb) * np.exp(-tb / 0.14)
    gi = int(0.28 * SAMPLE_RATE)
    tg = t1[gi:] - 0.28
    freq_drop = 2100.0 * np.exp(-tg / 0.12) + 180.0
    pitch_sweep = np.sin(2.0 * np.pi * np.cumsum(freq_drop) / SAMPLE_RATE) * 0.36 * np.exp(-tg / 0.18)
    glitch_crush = np.sign(np.sin(2.0 * np.pi * 340.0 * tg)) * 0.18 * np.exp(-tg / 0.14)
    sub1 = np.sin(2.0 * np.pi * np.cumsum(38.0 + 78.0 * np.exp(-tg / 0.055)) / SAMPLE_RATE) * np.exp(-tg / 0.38)
    sig1[gi:] += pitch_sweep + glitch_crush + sub1 * 0.88
    sig1 = sig1 / max(np.max(np.abs(sig1)), 1e-6) * 0.88
    write_wav_stereo(AUDIO_OUT_DIR / "ep07_hook_stinger.wav", sig1, np.roll(sig1, 16))

    # 3. SFX: Peeling Vinyl Sticker Crackles + Siphon Vacuum Whoosh + Low Pulse (2.15s)
    dur_s2 = 2.15
    n2 = int(dur_s2 * SAMPLE_RATE)
    t2 = np.arange(n2, dtype=np.float64) / SAMPLE_RATE
    sig2 = np.zeros(n2, dtype=np.float64)
    # Adhesive peel crackle band (0.05..0.95s)
    peel_raw = one_pole_lowpass(rng.normal(0.0, 0.75, n2), 3600.0) - one_pole_lowpass(rng.normal(0.0, 0.72, n2), 950.0)
    peel_env = np.where((t2 >= 0.04) & (t2 <= 0.95), np.sin(np.pi * np.clip((t2 - 0.04) / 0.91, 0, 1)), 0.0)
    sig2 += peel_raw * peel_env * (0.45 + 0.55 * np.maximum(0.0, np.sin(2.0 * np.pi * 16.0 * t2))) * 0.58
    # Vacuum siphon whoosh (0.55..1.85s)
    wh_env = np.clip((t2 - 0.50) / 0.45, 0.0, 1.0) * np.exp(-np.maximum(0.0, t2 - 1.35) / 0.36)
    siphon_noise = one_pole_lowpass(rng.normal(0.0, 0.65, n2), 1400.0) - one_pole_lowpass(rng.normal(0.0, 0.60, n2), 260.0)
    low_pulse = np.sin(2.0 * np.pi * 52.0 * t2) * wh_env * 0.42
    sig2 += siphon_noise * wh_env * 0.65 + low_pulse
    sig2 = sig2 / max(np.max(np.abs(sig2)), 1e-6) * 0.85
    write_wav_stereo(AUDIO_OUT_DIR / "ep07_cutaway_sfx.wav", sig2, np.roll(sig2, 140))

    # 4. SFX: Double Error Cash Register Chime + Static Burst + Low Drop (1.75s)
    dur_s3 = 1.75
    n3 = int(dur_s3 * SAMPLE_RATE)
    t3 = np.arange(n3, dtype=np.float64) / SAMPLE_RATE
    sig3 = np.zeros(n3, dtype=np.float64)
    for dt_e, freq_e in [(0.06, 987.77), (0.30, 739.99)]:
        ei = int(dt_e * SAMPLE_RATE)
        elen = min(int(0.22 * SAMPLE_RATE), n3 - ei)
        te = np.arange(elen, dtype=np.float64) / SAMPLE_RATE
        tone = (0.50 * np.sin(2.0 * np.pi * freq_e * te) + 0.25 * np.sin(2.0 * np.pi * (freq_e * 1.49) * te)) * np.exp(-te / 0.09)
        sig3[ei : ei + elen] += tone
    di = int(0.62 * SAMPLE_RATE)
    td = t3[di:] - 0.62
    static_b = (one_pole_lowpass(rng.normal(0.0, 0.6, len(td)), 2800.0) - one_pole_lowpass(rng.normal(0.0, 0.55, len(td)), 500.0)) * np.exp(-td / 0.12)
    drop3 = np.sin(2.0 * np.pi * np.cumsum(36.0 + 68.0 * np.exp(-td / 0.07)) / SAMPLE_RATE) * np.exp(-td / 0.45)
    sig3[di:] += static_b * 0.42 + drop3 * 0.90
    sig3 = sig3 / max(np.max(np.abs(sig3)), 1e-6) * 0.88
    write_wav_stereo(AUDIO_OUT_DIR / "ep07_sfx_scan_glitch.wav", sig3, np.roll(sig3, 20))


async def main() -> None:
    timeline_payload = await generate_narration_and_timeline(
        "ep07", SCENES, AUDIO_OUT_DIR, DATA_OUT_DIR
    )
    build_ep07_audio_assets(timeline_payload)
    print(
        json.dumps(
            {
                "narrationWav": str(AUDIO_OUT_DIR / "ep07_narration.wav"),
                "totalDurationSec": timeline_payload["totalDurationSec"],
                "totalFrames": timeline_payload["totalFrames"],
                "scenes": timeline_payload["scenes"],
            },
            indent=2,
        )
    )


if __name__ == "__main__":
    asyncio.run(main())
