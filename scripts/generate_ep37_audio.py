import asyncio
import json
from pathlib import Path

import numpy as np

from audio_engine import (
    FPS,
    SAMPLE_RATE,
    add_music_box_note,
    generate_narration_and_timeline,
    one_pole_lowpass,
    validate_min_shot_frames,
    write_wav_stereo,
)

ROOT_DIR = Path(__file__).resolve().parent.parent
AUDIO_OUT_DIR = ROOT_DIR / "public" / "audio"
DATA_OUT_DIR = ROOT_DIR / "src" / "data"

SCENES = [
    {
        "id": "hook",
        "speaker": "hendra",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+18%",
        "pitch": "-2Hz",
        "text": (
            "Jam tiga pagi di pinggir gang sepi, ada kios mesin koin dua puluh empat jam menyala biru. "
            "Masuk seribu keluar kembalian sepuluh juta, jadi aku berhenti."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"pagi", "sepi", "biru"},
        "goldWords": {"seribu", "kembalian", "sepuluh", "juta"},
    },
    {
        "id": "kiosk_warn",
        "speaker": "sari",
        "voice": "id-ID-GadisNeural",
        "rate": "+21%",
        "pitch": "-2Hz",
        "text": (
            "Jangan masukkan koin ke mesin itu, Mas. Kios di ujung gang ini sudah kosong sejak pemiliknya hilang bertahun-tahun lalu."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"jangan", "kosong", "hilang", "tahun"},
        "goldWords": {"koin", "mesin", "kios"},
    },
    {
        "id": "drum_inspect",
        "speaker": "hendra",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+18%",
        "pitch": "-2Hz",
        "text": (
            "Karena butuh cepat melunasi tagihan bulan ini, aku tetap memasukkan koin seribu dan menekan tombol putar. "
            "Seketika lampu neon berkedip merah darah dan mesin berputar kencang."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"merah", "darah", "berputar", "kencang"},
        "goldWords": {"tagihan", "koin", "seribu"},
    },
    {
        "id": "ticket_reveal",
        "speaker": "hendra",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+18%",
        "pitch": "-3Hz",
        "text": (
            "Saat kubaca struk dingin dari lubang mesin, lututku langsung lemas. "
            "Sepuluh juta bukan error kembalian, melainkan harga beli sisa umurku untuk menghidupkan mesin koin itu."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"lemas", "umurku", "menghidupkan"},
        "goldWords": {"struk", "sepuluh", "juta", "harga"},
    },
    {
        "id": "keeper_voice",
        "speaker": "boss",
        "voice": "en-AU-WilliamMultilingualNeural",
        "rate": "+12%",
        "pitch": "-9Hz",
        "text": (
            "Transaksi sepuluh jutamu sudah masuk dan sah, Nak. Sekarang giliranmu berputar di dalam kios ini selamanya."
        ),
        "gapAfterMs": 150,
        "endHoldMs": 0,
        "crimsonWords": {"giliranmu", "berputar", "selamanya"},
        "goldWords": {"transaksi", "sepuluh", "jutamu", "sah"},
    },
    {
        "id": "punchline",
        "speaker": "hendra",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+18%",
        "pitch": "-4Hz",
        "text": (
            "Saat menoleh ke ujung gang, kios mesin koin dan penjaganya lenyap ditelan gelap pagi. "
            "Hanya tersisa koin dingin di aspal dan papan merah menyala koin lunas milik Hendra."
        ),
        "gapAfterMs": 0,
        "endHoldMs": 680,
        "crimsonWords": {"lenyap", "gelap", "merah", "hendra"},
        "goldWords": {"koin", "lunas", "papan"},
    },
]


def build_ep37_audio_assets(timeline: dict) -> None:
    dur_sec = float(timeline["totalDurationSec"])
    n = int(np.ceil(dur_sec * SAMPLE_RATE))
    t = np.arange(n, dtype=np.float64) / SAMPLE_RATE
    scenes = {s["id"]: s for s in timeline["scenes"]}

    drum_s = scenes["drum_inspect"]["startSec"]
    rev_s = scenes["ticket_reveal"]["startSec"]
    keep_s = scenes["keeper_voice"]["startSec"]
    punch_s = scenes["punchline"]["startSec"]

    rng = np.random.default_rng(3711)

    # 1. F# Minor Neon Fluorescent 100Hz Buzz + Cold Drone + Eerie Music Box + Heartbeat
    buzz_bed = (
        0.10 * np.sin(2.0 * np.pi * 100.0 * t)
        + 0.05 * np.sin(2.0 * np.pi * 200.0 * t)
    ) * (0.75 + 0.25 * np.sin(2.0 * np.pi * 0.4 * t))
    air_l = (
        one_pole_lowpass(rng.normal(0.0, 0.22, n), 1300.0)
        - one_pole_lowpass(rng.normal(0.0, 0.22, n), 220.0)
    ) * 0.45
    air_r = (
        one_pole_lowpass(rng.normal(0.0, 0.22, n), 1300.0)
        - one_pole_lowpass(rng.normal(0.0, 0.22, n), 220.0)
    ) * 0.45

    drone = (
        0.25 * np.sin(2.0 * np.pi * 46.25 * t)  # F#1
        + 0.15 * np.sin(2.0 * np.pi * 69.30 * t)  # C#2
        + 0.08 * np.clip((t - drum_s) / 2.2, 0.2, 1.0) * np.sin(2.0 * np.pi * 110.00 * t)  # A2
    )

    pulse = np.zeros(n, dtype=np.float64)
    bt = 0.50
    period = 60.0 / 70.0
    while bt < dur_sec - 0.85:
        idx = int(bt * SAMPLE_RATE)
        plen = min(int(0.16 * SAMPLE_RATE), n - idx)
        if plen > 0:
            pt = np.arange(plen, dtype=np.float64) / SAMPLE_RATE
            f_curve = 58.0 * np.exp(-pt / 0.032) + 33.0
            ph = 2.0 * np.pi * np.cumsum(f_curve) / SAMPLE_RATE
            thump = np.sin(ph) * np.exp(-pt / 0.055) * (1.0 - np.exp(-pt / 0.004))
            amp = 0.11 if bt < drum_s else (0.24 if bt < punch_s else 0.19)
            pulse[idx : idx + plen] += thump * amp
        bt += period

    left = buzz_bed + air_l * 0.22 + drone + pulse
    right = buzz_bed + air_r * 0.22 + drone + pulse

    for st, fr, dr, am, pn in [
        (0.45, 554.37, 1.8, 0.10, 0.18),        # C#5
        (drum_s + 0.25, 523.25, 1.7, 0.12, -0.22),  # C5 tense half-step
        (rev_s + 0.25, 440.00, 2.0, 0.14, 0.24),    # A4
        (keep_s + 0.16, 369.99, 1.9, 0.14, -0.18),  # F#4
        (punch_s + 0.25, 277.18, 2.5, 0.16, 0.0),   # C#4
    ]:
        add_music_box_note(left, right, st, fr, dr, am, pn, detune_hz=2.0)

    env = np.ones(n, dtype=np.float64)
    fin = int(0.25 * SAMPLE_RATE)
    env[:fin] = np.linspace(0.25, 1.0, fin)
    d0 = int(max(0.0, punch_s - 0.45) * SAMPLE_RATE)
    d1 = int(punch_s * SAMPLE_RATE)
    d2 = int(min(dur_sec, punch_s + 0.35) * SAMPLE_RATE)
    if d0 < d1 < d2 <= n:
        env[d0:d1] *= np.linspace(1.0, 0.12, d1 - d0)
        env[d1:d2] *= np.linspace(0.12, 0.88, d2 - d1)
    fout = int(0.70 * SAMPLE_RATE)
    env[-fout:] *= np.linspace(1.0, 0.0, fout)

    left *= env
    right *= env
    norm = 0.65 / max(np.max(np.abs(left)), np.max(np.abs(right)), 1e-6)
    write_wav_stereo(AUDIO_OUT_DIR / "ep37_bgm.wav", left * norm, right * norm)

    # 2. Fluorescent Starter Flicker + Cold Neon Hum Intro (1.7s)
    dur_f = 1.7
    nf = int(dur_f * SAMPLE_RATE)
    tf = np.arange(nf, dtype=np.float64) / SAMPLE_RATE
    flicker = (
        np.exp(-((tf - 0.16) ** 2) / (2.0 * 0.015 ** 2))
        + 0.9 * np.exp(-((tf - 0.36) ** 2) / (2.0 * 0.014 ** 2))
    ) * one_pole_lowpass(rng.normal(0.0, 0.9, nf), 3200.0) * 0.55
    hum = np.sin(2.0 * np.pi * 100.0 * tf) * np.clip(tf / 0.25, 0.0, 1.0) * np.exp(-np.maximum(0.0, tf - 0.7) / 0.45) * 0.48
    sig_f = flicker + hum
    sig_f = sig_f / max(np.max(np.abs(sig_f)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep37_neon_sfx.wav", sig_f, np.roll(sig_f, 20))

    # 3. Brass Coin Drop Clink + Drum Rapid Spin-Up Hum (1.6s)
    dur_s = 1.6
    ns = int(dur_s * SAMPLE_RATE)
    ts = np.arange(ns, dtype=np.float64) / SAMPLE_RATE
    clink = (
        np.sin(2.0 * np.pi * 2450.0 * ts) + 0.55 * np.sin(2.0 * np.pi * 3680.0 * ts)
    ) * np.exp(-np.maximum(0.0, ts - 0.12) / 0.05) * (ts >= 0.12) * 0.55
    spin = np.sin(2.0 * np.pi * np.cumsum(70.0 + 185.0 * np.clip((ts - 0.42) / 0.9, 0.0, 1.0)) / SAMPLE_RATE)
    spin *= np.clip((ts - 0.42) / 0.18, 0.0, 1.0) * np.exp(-np.maximum(0.0, ts - 1.1) / 0.24) * 0.65
    sig_s = clink + spin
    sig_s = sig_s / max(np.max(np.abs(sig_s)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep37_spin_sfx.wav", sig_s, np.roll(sig_s, 18))

    # 4. Eerie Receipt Reveal Chord (1.6s)
    dur_rev = 1.6
    nrev = int(dur_rev * SAMPLE_RATE)
    trev = np.arange(nrev, dtype=np.float64) / SAMPLE_RATE
    sw_env = np.clip(trev / 0.34, 0.0, 1.0) * np.exp(-np.maximum(0.0, trev - 0.80) / 0.36)
    chord = (
        0.46 * np.sin(2.0 * np.pi * 138.59 * trev)  # C#3
        + 0.34 * np.sin(2.0 * np.pi * 185.00 * trev)  # F#3
        + 0.24 * np.sin(2.0 * np.pi * 220.00 * trev)  # A3
    ) * sw_env
    sig_rev = chord / max(np.max(np.abs(chord)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep37_reveal_sfx.wav", sig_rev, np.roll(sig_rev, 28))

    # 5. Electric Arc Short + Power Shutdown Drop (1.65s)
    dur_sh = 1.65
    nsh = int(dur_sh * SAMPLE_RATE)
    tsh = np.arange(nsh, dtype=np.float64) / SAMPLE_RATE
    arc = one_pole_lowpass(rng.normal(0.0, 0.8, nsh), 3600.0) * np.exp(-((tsh - 0.24) ** 2) / (2.0 * 0.09 ** 2)) * 0.56
    drop = np.sin(2.0 * np.pi * np.cumsum(360.0 * np.exp(-tsh / 0.42) + 38.0) / SAMPLE_RATE) * np.exp(-tsh / 0.60) * 0.62
    sig_sh = arc + drop
    sig_sh = sig_sh / max(np.max(np.abs(sig_sh)), 1e-6) * 0.85
    write_wav_stereo(AUDIO_OUT_DIR / "ep37_short_sfx.wav", sig_sh, np.roll(sig_sh, 24))


async def main() -> None:
    timeline_payload = await generate_narration_and_timeline(
        "ep37", SCENES, AUDIO_OUT_DIR, DATA_OUT_DIR
    )
    scene_map = {s["id"]: s for s in timeline_payload["scenes"]}
    total_frames = int(timeline_payload["totalFrames"])

    s_hook = scene_map["hook"]
    s_drum = scene_map["drum_inspect"]
    s_rev = scene_map["ticket_reveal"]
    planned_cuts = [
        ("hook_kiosk", s_hook["startFrame"]),
        ("hook_hendra", s_hook["startFrame"] + round(s_hook["durationFrames"] * 0.48)),
        ("kiosk_warn", scene_map["kiosk_warn"]["startFrame"]),
        ("drum_3a_walk", s_drum["startFrame"]),
        ("drum_3b_macro", s_drum["startFrame"] + round(s_drum["durationFrames"] * 0.50)),
        ("ticket_4a_macro", s_rev["startFrame"]),
        ("ticket_4b_shock", s_rev["startFrame"] + round(s_rev["durationFrames"] * 0.52)),
        ("keeper_voice", scene_map["keeper_voice"]["startFrame"]),
        ("punchline", scene_map["punchline"]["startFrame"]),
    ]
    validate_min_shot_frames(planned_cuts, total_frames, min_frames=45)

    build_ep37_audio_assets(timeline_payload)
    print(
        json.dumps(
            {
                "narrationWav": str(AUDIO_OUT_DIR / "ep37_narration.wav"),
                "totalDurationSec": timeline_payload["totalDurationSec"],
                "totalFrames": total_frames,
                "fps": FPS,
                "scenes": timeline_payload["scenes"],
            },
            indent=2,
        )
    )


if __name__ == "__main__":
    asyncio.run(main())
