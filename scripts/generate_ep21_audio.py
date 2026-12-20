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
        "speaker": "dimas",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+13%",
        "pitch": "-3Hz",
        "text": (
            "Di jalur hutan hujan jam satu malam, "
            "ada pom bensin tua terang menjual bensin cuma empat ribu lima ratus rupiah seliter. "
            "Anehnya seluruh selang pompanya berkarat tanpa satu pun petugas terlihat."
        ),
        "gapAfterMs": 160,
        "endHoldMs": 0,
        "crimsonWords": {"anehnya", "berkarat", "tanpa"},
        "goldWords": {"empat", "ribu", "lima", "ratus", "seliter"},
    },
    {
        "id": "rider_warn",
        "speaker": "tara",
        "voice": "id-ID-GadisNeural",
        "rate": "+8%",
        "pitch": "-1Hz",
        "text": "Jangan isi di situ, Mas. Pom bensin itu sudah tutup setelah meledak delapan belas tahun lalu.",
        "gapAfterMs": 170,
        "endHoldMs": 0,
        "crimsonWords": {"jangan", "tutup", "meledak"},
        "goldWords": {"delapan", "belas", "tahun"},
    },
    {
        "id": "pump_fill",
        "speaker": "dimas",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+13%",
        "pitch": "-3Hz",
        "text": (
            "Karena tangki hampir habis, aku tetap menarik tuas pompa tua itu. "
            "Tapi baru beberapa detik mengalir, bau hangus menyengat keluar dan angka layarnya mendadak berputar mundur."
        ),
        "gapAfterMs": 170,
        "endHoldMs": 0,
        "crimsonWords": {"hangus", "menyengat", "mundur"},
        "goldWords": {"pompa", "layarnya", "berputar"},
    },
    {
        "id": "receipt_reveal",
        "speaker": "dimas",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+12%",
        "pitch": "-4Hz",
        "text": (
            "Di struk kertas hangus yang keluar tertulis harga empat ribu lima ratus rupiah. "
            "Namun tanggal cetaknya empat belas Mei dua ribu delapan dengan catatan, kendaraan ini tidak pernah keluar."
        ),
        "gapAfterMs": 170,
        "endHoldMs": 0,
        "crimsonWords": {"hangus", "tidak", "pernah", "keluar"},
        "goldWords": {"empat", "belas", "mei", "delapan"},
    },
    {
        "id": "attendant_voice",
        "speaker": "stranger",
        "voice": "en-AU-WilliamMultilingualNeural",
        "rate": "+4%",
        "pitch": "-8Hz",
        "text": "Tangkinya sudah penuh, Pak. Dari dulu siapa pun yang isi di sini tidak pernah sampai ke kota.",
        "gapAfterMs": 180,
        "endHoldMs": 0,
        "crimsonWords": {"tidak", "pernah", "sampai"},
        "goldWords": {"tangkinya", "penuh", "kota"},
    },
    {
        "id": "punchline",
        "speaker": "dimas",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+11%",
        "pitch": "-5Hz",
        "text": (
            "Saat aku menoleh ke kanopi hujan, petugas dan lampu terangnya lenyap seketika. "
            "Di depanku cuma tersisa pompa hangus berkarat dan papan besi bertuliskan bekas kebakaran dua ribu delapan."
        ),
        "gapAfterMs": 0,
        "endHoldMs": 700,
        "crimsonWords": {"lenyap", "hangus", "kebakaran", "delapan"},
        "goldWords": {"pompa", "berkarat", "papan"},
    },
]


def build_ep21_audio_assets(timeline: dict) -> None:
    dur_sec = float(timeline["totalDurationSec"])
    n = int(np.ceil(dur_sec * SAMPLE_RATE))
    t = np.arange(n, dtype=np.float64) / SAMPLE_RATE
    scenes = {s["id"]: s for s in timeline["scenes"]}

    pump_s = scenes["pump_fill"]["startSec"]
    rev_s = scenes["receipt_reveal"]["startSec"]
    att_s = scenes["attendant_voice"]["startSec"]
    punch_s = scenes["punchline"]["startSec"]

    rng = np.random.default_rng(2101)

    # 1. Midnight Forecourt Rain + C Minor Sub Drone + Fuel Counter Clicks + Music Box
    rain_l = one_pole_lowpass(rng.normal(0.0, 0.30, n), 2300.0) - one_pole_lowpass(
        rng.normal(0.0, 0.30, n), 340.0
    )
    rain_r = one_pole_lowpass(rng.normal(0.0, 0.30, n), 2300.0) - one_pole_lowpass(
        rng.normal(0.0, 0.30, n), 340.0
    )
    drone = (
        0.29 * np.sin(2.0 * np.pi * 32.70 * t)  # C1
        + 0.17 * np.sin(2.0 * np.pi * 49.00 * t)  # G1
        + 0.08 * np.clip((t - pump_s) / 2.0, 0.2, 1.0) * np.sin(2.0 * np.pi * 92.50 * t)
    )

    pulse = np.zeros(n, dtype=np.float64)
    bt = 0.50
    period = 60.0 / 80.0
    while bt < dur_sec - 0.85:
        idx = int(bt * SAMPLE_RATE)
        plen = min(int(0.16 * SAMPLE_RATE), n - idx)
        if plen > 0:
            pt = np.arange(plen, dtype=np.float64) / SAMPLE_RATE
            tick = np.sin(2.0 * np.pi * 1380.0 * pt) * np.exp(-pt / 0.011) * 0.16
            f_curve = 60.0 * np.exp(-pt / 0.030) + 33.0
            ph = 2.0 * np.pi * np.cumsum(f_curve) / SAMPLE_RATE
            thump = np.sin(ph) * np.exp(-pt / 0.055) * (1.0 - np.exp(-pt / 0.004))
            amp = 0.11 if bt < pump_s else (0.25 if bt < punch_s else 0.18)
            pulse[idx : idx + plen] += thump * amp + (tick if bt >= pump_s else tick * 0.35)
        bt += period

    left = rain_l * 0.21 + drone + pulse
    right = rain_r * 0.21 + drone + pulse

    for st, fr, dr, am, pn in [
        (pump_s + 0.35, 523.25, 1.8, 0.11, -0.22),
        (rev_s + 0.25, 392.00, 2.0, 0.14, 0.22),
        (att_s + 0.15, 311.13, 1.9, 0.14, -0.18),
        (punch_s + 0.25, 261.63, 2.5, 0.16, 0.0),
    ]:
        add_music_box_note(left, right, st, fr, dr, am, pn, detune_hz=1.5)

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
    write_wav_stereo(AUDIO_OUT_DIR / "ep21_bgm.wav", left * norm, right * norm)

    # 2. Forecourt Rain & Distant Canopy Hum (1.7s)
    dur_rn = 1.7
    nrn = int(dur_rn * SAMPLE_RATE)
    trn = np.arange(nrn, dtype=np.float64) / SAMPLE_RATE
    thunder = one_pole_lowpass(rng.normal(0.0, 1.0, nrn), 140.0) * np.clip(
        trn / 0.18, 0.0, 1.0
    ) * np.exp(-np.maximum(0.0, trn - 0.38) / 0.45)
    splash = (
        one_pole_lowpass(rng.normal(0.0, 0.7, nrn), 2600.0)
        - one_pole_lowpass(rng.normal(0.0, 0.7, nrn), 550.0)
    ) * 0.28
    sig_rn = thunder * 0.82 + splash
    sig_rn = sig_rn / max(np.max(np.abs(sig_rn)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep21_rain_sfx.wav", sig_rn, np.roll(sig_rn, 26))

    # 3. Mechanical Fuel Dispenser Clack + Reverse Meter Glitch (1.6s)
    dur_pm = 1.6
    npm = int(dur_pm * SAMPLE_RATE)
    sig_pm = np.zeros(npm, dtype=np.float64)
    for k in range(10):
        st_k = 0.08 + k * 0.115
        idx = int(st_k * SAMPLE_RATE)
        klen = min(int(0.055 * SAMPLE_RATE), npm - idx)
        if klen > 0:
            tk = np.arange(klen, dtype=np.float64) / SAMPLE_RATE
            freq_k = 1480.0 - k * 65.0
            clack = (
                0.68 * np.sin(2.0 * np.pi * freq_k * tk)
                + 0.32 * np.sin(2.0 * np.pi * (freq_k * 1.42) * tk)
            ) * np.exp(-tk / 0.015)
            sig_pm[idx : idx + klen] += clack
    zap_i = int(1.08 * SAMPLE_RATE)
    tz = np.arange(npm - zap_i, dtype=np.float64) / SAMPLE_RATE
    sig_pm[zap_i:] += (np.sin(2.0 * np.pi * 240.0 * tz) + 0.5 * np.sin(2.0 * np.pi * 620.0 * tz)) * np.exp(-tz / 0.18) * 0.55
    sig_pm = sig_pm / max(np.max(np.abs(sig_pm)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep21_pump_sfx.wav", sig_pm, np.roll(sig_pm, 20))

    # 4. Charred Receipt Reveal Chord Swell (1.6s)
    dur_rv = 1.6
    nrv = int(dur_rv * SAMPLE_RATE)
    trv = np.arange(nrv, dtype=np.float64) / SAMPLE_RATE
    swell_env = np.clip(trv / 0.34, 0.0, 1.0) * np.exp(-np.maximum(0.0, trv - 0.80) / 0.36)
    chord = (
        0.46 * np.sin(2.0 * np.pi * 130.81 * trv)
        + 0.34 * np.sin(2.0 * np.pi * 196.00 * trv)
        + 0.24 * np.sin(2.0 * np.pi * 261.63 * trv)
    ) * swell_env
    sig_rv = chord / max(np.max(np.abs(chord)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep21_reveal_sfx.wav", sig_rv, np.roll(sig_rv, 30))

    # 5. Canopy Blackout Fuse Pop + Thunderous Rain Gust (1.7s)
    dur_bk = 1.7
    nbk = int(dur_bk * SAMPLE_RATE)
    tbk = np.arange(nbk, dtype=np.float64) / SAMPLE_RATE
    buzz = (0.45 * np.sin(2.0 * np.pi * 120.0 * tbk) + one_pole_lowpass(rng.normal(0.0, 0.8, nbk), 2200.0) * 0.35)
    buzz *= np.clip(tbk / 0.10, 0.0, 1.0) * np.exp(-np.maximum(0.0, tbk - 0.85) / 0.22)
    pop_i = int(0.95 * SAMPLE_RATE)
    tp = np.arange(nbk - pop_i, dtype=np.float64) / SAMPLE_RATE
    pop = np.sin(2.0 * np.pi * np.cumsum(42.0 + 84.0 * np.exp(-tp / 0.045)) / SAMPLE_RATE) * np.exp(-tp / 0.22)
    sig_bk = buzz * 0.52
    sig_bk[pop_i:] += pop * 0.90
    sig_bk = sig_bk / max(np.max(np.abs(sig_bk)), 1e-6) * 0.86
    write_wav_stereo(AUDIO_OUT_DIR / "ep21_blackout_sfx.wav", sig_bk, np.roll(sig_bk, 24))


async def main() -> None:
    timeline_payload = await generate_narration_and_timeline(
        "ep21", SCENES, AUDIO_OUT_DIR, DATA_OUT_DIR
    )
    scene_map = {s["id"]: s for s in timeline_payload["scenes"]}
    total_frames = int(timeline_payload["totalFrames"])

    s_hook = scene_map["hook"]
    s_pump = scene_map["pump_fill"]
    s_rev = scene_map["receipt_reveal"]
    planned_cuts = [
        ("hook_canopy", s_hook["startFrame"]),
        ("hook_forecourt", s_hook["startFrame"] + round(s_hook["durationFrames"] * 0.48)),
        ("rider_warn", scene_map["rider_warn"]["startFrame"]),
        ("pump_3a_walk", s_pump["startFrame"]),
        ("pump_3b_screen", s_pump["startFrame"] + round(s_pump["durationFrames"] * 0.50)),
        ("receipt_4a_macro", s_rev["startFrame"]),
        ("receipt_4b_shock", s_rev["startFrame"] + round(s_rev["durationFrames"] * 0.52)),
        ("attendant_voice", scene_map["attendant_voice"]["startFrame"]),
        ("punchline", scene_map["punchline"]["startFrame"]),
    ]
    validate_min_shot_frames(planned_cuts, total_frames, min_frames=45)

    build_ep21_audio_assets(timeline_payload)
    print(
        json.dumps(
            {
                "narrationWav": str(AUDIO_OUT_DIR / "ep21_narration.wav"),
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
