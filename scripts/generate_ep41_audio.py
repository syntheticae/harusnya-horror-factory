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
        "speaker": "bima",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+18%",
        "pitch": "-2Hz",
        "text": (
            "Jam satu malam di pinggir tol lama saat hujan deras, ada bengkel tambal ban berlampu kuning. "
            "Cuma bayar sepuluh ribu, tukangnya janji ban bocor beres plus bonus tunai lima belas juta."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"satu", "malam", "hujan", "bocor"},
        "goldWords": {"tambal", "sepuluh", "ribu", "bonus", "lima", "belas", "juta"},
    },
    {
        "id": "stall_warn",
        "speaker": "sari",
        "voice": "id-ID-GadisNeural",
        "rate": "+21%",
        "pitch": "-2Hz",
        "text": (
            "Jangan tambal ban di situ, Mas. Bengkel pinggir tol ini tutup sejak truk menabrak tukangnya tujuh tahun lalu."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"jangan", "tutup", "truk", "menabrak"},
        "goldWords": {"bengkel", "tujuh", "tahun"},
    },
    {
        "id": "pump_inspect",
        "speaker": "bima",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+18%",
        "pitch": "-2Hz",
        "text": (
            "Karena sedang butuh uang buat bayar cicilan motor, aku tetap menyerahkan sepuluh ribu dan memutar katup kompresor itu. "
            "Jarum tekanannya langsung memerah dan berdesis kencang."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"memerah", "berdesis", "kencang"},
        "goldWords": {"cicilan", "sepuluh", "ribu", "kompresor"},
    },
    {
        "id": "receipt_reveal",
        "speaker": "bima",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+18%",
        "pitch": "-3Hz",
        "text": (
            "Begitu kubaca kuitansi basah di meja kompresor, dadaku langsung sesak. "
            "Lima belas juta bukan bonus pelanggan, melainkan uang santunan pengganti nyawa di jalan ini."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"sesak", "pengganti", "nyawa"},
        "goldWords": {"kuitansi", "lima", "belas", "juta", "santunan"},
    },
    {
        "id": "keeper_voice",
        "speaker": "hendra",
        "voice": "en-AU-WilliamMultilingualNeural",
        "rate": "+12%",
        "pitch": "-9Hz",
        "text": (
            "Banmu sudah penuh dan uangnya lunas, Nak. Sekarang giliranmu menunggu kendaraan mogok di pinggir tol ini selamanya."
        ),
        "gapAfterMs": 150,
        "endHoldMs": 0,
        "crimsonWords": {"mogok", "selamanya"},
        "goldWords": {"banmu", "penuh", "lunas"},
    },
    {
        "id": "punchline",
        "speaker": "bima",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+18%",
        "pitch": "-4Hz",
        "text": (
            "Saat menoleh di tengah hujan, bengkel dan tukangnya lenyap ditelan kabut gelap. "
            "Hanya tersisa pentil ban dingin di aspal dan papan merah bertuliskan Bengkel Bima."
        ),
        "gapAfterMs": 0,
        "endHoldMs": 680,
        "crimsonWords": {"lenyap", "kabut", "merah", "bima"},
        "goldWords": {"bengkel", "pentil", "papan"},
    },
]


def build_ep41_audio_assets(timeline: dict) -> None:
    dur_sec = float(timeline["totalDurationSec"])
    n = int(np.ceil(dur_sec * SAMPLE_RATE))
    t = np.arange(n, dtype=np.float64) / SAMPLE_RATE
    scenes = {s["id"]: s for s in timeline["scenes"]}

    pump_s = scenes["pump_inspect"]["startSec"]
    rev_s = scenes["receipt_reveal"]["startSec"]
    keep_s = scenes["keeper_voice"]["startSec"]
    punch_s = scenes["punchline"]["startSec"]

    rng = np.random.default_rng(4111)

    # 1. F# Minor Rainy Highway Wind + Steady Rain Hiss + Sub Drone + Heartbeat + Eerie Music Box
    rain_l = (
        one_pole_lowpass(rng.normal(0.0, 0.28, n), 3400.0)
        - one_pole_lowpass(rng.normal(0.0, 0.28, n), 520.0)
    ) * 0.42
    rain_r = (
        one_pole_lowpass(rng.normal(0.0, 0.28, n), 3400.0)
        - one_pole_lowpass(rng.normal(0.0, 0.28, n), 520.0)
    ) * 0.42
    wind_bed = (
        one_pole_lowpass(rng.normal(0.0, 0.25, n), 480.0)
        - one_pole_lowpass(rng.normal(0.0, 0.25, n), 95.0)
    ) * (0.34 + 0.14 * np.sin(2.0 * np.pi * 0.22 * t))

    drone = (
        0.25 * np.sin(2.0 * np.pi * 46.25 * t)  # F#1
        + 0.15 * np.sin(2.0 * np.pi * 69.30 * t)  # C#2
        + 0.08 * np.clip((t - pump_s) / 2.2, 0.2, 1.0) * np.sin(2.0 * np.pi * 110.00 * t)  # A2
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
            amp = 0.11 if bt < pump_s else (0.24 if bt < punch_s else 0.19)
            pulse[idx : idx + plen] += thump * amp
        bt += period

    left = rain_l * 0.34 + wind_bed * 0.26 + drone + pulse
    right = rain_r * 0.34 + wind_bed * 0.26 + drone + pulse

    for st, fr, dr, am, pn in [
        (0.45, 739.99, 1.8, 0.10, 0.18),            # F#5
        (pump_s + 0.25, 698.46, 1.7, 0.12, -0.22),  # F5 tense
        (rev_s + 0.25, 554.37, 2.0, 0.14, 0.24),    # C#5
        (keep_s + 0.16, 440.00, 1.9, 0.14, -0.18),  # A4
        (punch_s + 0.25, 369.99, 2.5, 0.16, 0.0),   # F#4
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
    write_wav_stereo(AUDIO_OUT_DIR / "ep41_bgm.wav", left * norm, right * norm)

    # 2. Distant Highway Thunder Rumble + Heavy Rain Splash Intro (1.7s)
    dur_r = 1.7
    nr = int(dur_r * SAMPLE_RATE)
    tr = np.arange(nr, dtype=np.float64) / SAMPLE_RATE
    thunder = one_pole_lowpass(rng.normal(0.0, 1.0, nr), 160.0) * np.exp(-((tr - 0.36) ** 2) / (2.0 * 0.24 ** 2)) * 0.95
    splash = (
        one_pole_lowpass(rng.normal(0.0, 0.65, nr), 4200.0)
        - one_pole_lowpass(rng.normal(0.0, 0.65, nr), 900.0)
    ) * np.clip(tr / 0.14, 0.0, 1.0) * np.exp(-np.maximum(0.0, tr - 0.85) / 0.45) * 0.42
    sig_r = thunder + splash
    sig_r = sig_r / max(np.max(np.abs(sig_r)), 1e-6) * 0.85
    write_wav_stereo(AUDIO_OUT_DIR / "ep41_rain_sfx.wav", sig_r, np.roll(sig_r, 24))

    # 3. Brass Valve Clink + Air Compressor Hiss + Pressure Gauge Snap (1.6s)
    dur_p = 1.6
    np_len = int(dur_p * SAMPLE_RATE)
    tp = np.arange(np_len, dtype=np.float64) / SAMPLE_RATE
    clink = (
        np.sin(2.0 * np.pi * 2460.0 * tp) + 0.55 * np.sin(2.0 * np.pi * 3710.0 * tp)
    ) * np.exp(-np.maximum(0.0, tp - 0.10) / 0.05) * (tp >= 0.10) * 0.48
    hiss = (
        one_pole_lowpass(rng.normal(0.0, 0.95, np_len), 5200.0)
        - one_pole_lowpass(rng.normal(0.0, 0.95, np_len), 1600.0)
    ) * np.clip((tp - 0.28) / 0.14, 0.0, 1.0) * np.exp(-np.maximum(0.0, tp - 0.95) / 0.26) * 0.55
    motor = np.sin(2.0 * np.pi * 84.0 * tp) * np.clip((tp - 0.28) / 0.18, 0.0, 1.0) * np.exp(-np.maximum(0.0, tp - 1.05) / 0.24) * 0.44
    sig_p = clink + hiss + motor
    sig_p = sig_p / max(np.max(np.abs(sig_p)), 1e-6) * 0.85
    write_wav_stereo(AUDIO_OUT_DIR / "ep41_pump_sfx.wav", sig_p, np.roll(sig_p, 18))

    # 4. Eerie Receipt Reveal Minor Swell Chord (1.6s)
    dur_rev = 1.6
    nrev = int(dur_rev * SAMPLE_RATE)
    trev = np.arange(nrev, dtype=np.float64) / SAMPLE_RATE
    sw_env = np.clip(trev / 0.34, 0.0, 1.0) * np.exp(-np.maximum(0.0, trev - 0.80) / 0.36)
    chord = (
        0.46 * np.sin(2.0 * np.pi * 185.00 * trev)  # F#3
        + 0.34 * np.sin(2.0 * np.pi * 220.00 * trev)  # A3
        + 0.24 * np.sin(2.0 * np.pi * 277.18 * trev)  # C#4
    ) * sw_env
    sig_rev = chord / max(np.max(np.abs(chord)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep41_reveal_sfx.wav", sig_rev, np.roll(sig_rev, 28))

    # 5. Sudden Tire Air Blowout + Sub Shutdown Drop (1.65s)
    dur_sl = 1.65
    nsl = int(dur_sl * SAMPLE_RATE)
    tsl = np.arange(nsl, dtype=np.float64) / SAMPLE_RATE
    blowout = (
        one_pole_lowpass(rng.normal(0.0, 0.9, nsl), 3100.0) * np.exp(-((tsl - 0.18) ** 2) / (2.0 * 0.04 ** 2)) * 0.58
        + (one_pole_lowpass(rng.normal(0.0, 0.65, nsl), 4200.0) - one_pole_lowpass(rng.normal(0.0, 0.65, nsl), 1200.0))
        * np.exp(-np.maximum(0.0, tsl - 0.18) / 0.18) * (tsl >= 0.18) * 0.40
    )
    drop = np.sin(2.0 * np.pi * np.cumsum(300.0 * np.exp(-tsl / 0.42) + 34.0) / SAMPLE_RATE) * np.exp(-tsl / 0.60) * 0.62
    sig_sl = blowout + drop
    sig_sl = sig_sl / max(np.max(np.abs(sig_sl)), 1e-6) * 0.85
    write_wav_stereo(AUDIO_OUT_DIR / "ep41_slam_sfx.wav", sig_sl, np.roll(sig_sl, 22))


async def main() -> None:
    timeline_payload = await generate_narration_and_timeline(
        "ep41", SCENES, AUDIO_OUT_DIR, DATA_OUT_DIR
    )
    scene_map = {s["id"]: s for s in timeline_payload["scenes"]}
    total_frames = int(timeline_payload["totalFrames"])

    s_hook = scene_map["hook"]
    s_pump = scene_map["pump_inspect"]
    s_rev = scene_map["receipt_reveal"]
    planned_cuts = [
        ("hook_stall", s_hook["startFrame"]),
        ("hook_bima", s_hook["startFrame"] + round(s_hook["durationFrames"] * 0.48)),
        ("stall_warn", scene_map["stall_warn"]["startFrame"]),
        ("pump_3a_walk", s_pump["startFrame"]),
        ("pump_3b_macro", s_pump["startFrame"] + round(s_pump["durationFrames"] * 0.50)),
        ("receipt_4a_macro", s_rev["startFrame"]),
        ("receipt_4b_shock", s_rev["startFrame"] + round(s_rev["durationFrames"] * 0.52)),
        ("keeper_voice", scene_map["keeper_voice"]["startFrame"]),
        ("punchline", scene_map["punchline"]["startFrame"]),
    ]
    validate_min_shot_frames(planned_cuts, total_frames, min_frames=45)

    build_ep41_audio_assets(timeline_payload)
    print(
        json.dumps(
            {
                "narrationWav": str(AUDIO_OUT_DIR / "ep41_narration.wav"),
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
