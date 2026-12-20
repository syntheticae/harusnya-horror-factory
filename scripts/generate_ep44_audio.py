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
        "speaker": "raka",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+18%",
        "pitch": "-2Hz",
        "text": (
            "Jam enam sore di pinggir alun-alun berkabut ungu, ada lapak sol sepatu tua berlampu redup. "
            "Cuma bayar delapan ribu, tukangnya janji sepatu rapi plus tunai tiga puluh juta."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"enam", "ungu", "tua", "redup"},
        "goldWords": {"sol", "delapan", "ribu", "tunai", "tiga", "puluh", "juta"},
    },
    {
        "id": "plaza_warn",
        "speaker": "ratna",
        "voice": "id-ID-GadisNeural",
        "rate": "+21%",
        "pitch": "-2Hz",
        "text": (
            "Jangan jahit sepatumu di situ, Mas. Tukang sol alun-alun ini sudah tiada sejak tersambar petir delapan tahun lalu."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"jangan", "tiada", "petir"},
        "goldWords": {"sepatumu", "sol", "delapan", "tahun"},
    },
    {
        "id": "wheel_inspect",
        "speaker": "raka",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+18%",
        "pitch": "-2Hz",
        "text": (
            "Karena cicilan jatuh tempo besok pagi, aku tetap membayar delapan ribu dan memutar roda poles besi itu. "
            "Seketika percikan merah menyala dan benangnya mengencang sendiri."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"merah", "menyala", "mengencang", "sendiri"},
        "goldWords": {"cicilan", "delapan", "ribu", "poles"},
    },
    {
        "id": "receipt_reveal",
        "speaker": "raka",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+18%",
        "pitch": "-3Hz",
        "text": (
            "Saat kubaca bon basah di meja kayu, kakiku langsung kaku. "
            "Tiga puluh juta bukan bonus tunai, melainkan biaya beli langkahku untuk berjaga di alun-alun."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"kaku", "langkahku", "berjaga"},
        "goldWords": {"bon", "tiga", "puluh", "juta", "biaya"},
    },
    {
        "id": "keeper_voice",
        "speaker": "stranger",
        "voice": "en-AU-WilliamMultilingualNeural",
        "rate": "+12%",
        "pitch": "-9Hz",
        "text": (
            "Sol sepatumu sudah kuat dan lunas, Nak. Mulai magrib ini kamu yang mengetuk paku di sini selamanya."
        ),
        "gapAfterMs": 150,
        "endHoldMs": 0,
        "crimsonWords": {"mengetuk", "paku", "selamanya"},
        "goldWords": {"sol", "kuat", "lunas"},
    },
    {
        "id": "punchline",
        "speaker": "raka",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+18%",
        "pitch": "-4Hz",
        "text": (
            "Saat menoleh ke pinggir lapangan, lapak sol dan tukangnya lenyap ditelan kabut senja. "
            "Hanya tertinggal palu berkarat dan papan bertuliskan Sol Sepatu Raka Lunas."
        ),
        "gapAfterMs": 0,
        "endHoldMs": 680,
        "crimsonWords": {"lenyap", "kabut", "berkarat", "raka"},
        "goldWords": {"palu", "papan", "sol", "lunas"},
    },
]


def build_ep44_audio_assets(timeline: dict) -> None:
    dur_sec = float(timeline["totalDurationSec"])
    n = int(np.ceil(dur_sec * SAMPLE_RATE))
    t = np.arange(n, dtype=np.float64) / SAMPLE_RATE
    scenes = {s["id"]: s for s in timeline["scenes"]}

    wheel_s = scenes["wheel_inspect"]["startSec"]
    rev_s = scenes["receipt_reveal"]["startSec"]
    keep_s = scenes["keeper_voice"]["startSec"]
    punch_s = scenes["punchline"]["startSec"]

    rng = np.random.default_rng(4411)

    # 1. D Minor Twilight Breeze + Dusk Bulb Hum + Drone + Heartbeat + Music Box
    bulb_bed = (
        0.085 * np.sin(2.0 * np.pi * 100.0 * t)
        + 0.038 * np.sin(2.0 * np.pi * 150.0 * t)
    ) * (0.82 + 0.18 * np.sin(2.0 * np.pi * 0.36 * t))
    wind_l = (
        one_pole_lowpass(rng.normal(0.0, 0.24, n), 1250.0)
        - one_pole_lowpass(rng.normal(0.0, 0.24, n), 220.0)
    ) * 0.45
    wind_r = (
        one_pole_lowpass(rng.normal(0.0, 0.24, n), 1250.0)
        - one_pole_lowpass(rng.normal(0.0, 0.24, n), 220.0)
    ) * 0.45

    drone = (
        0.25 * np.sin(2.0 * np.pi * 36.71 * t)  # D1
        + 0.15 * np.sin(2.0 * np.pi * 55.00 * t)  # A1
        + 0.08 * np.clip((t - wheel_s) / 2.2, 0.2, 1.0) * np.sin(2.0 * np.pi * 87.31 * t)  # F2
    )

    pulse = np.zeros(n, dtype=np.float64)
    bt = 0.50
    period = 60.0 / 68.0
    while bt < dur_sec - 0.85:
        idx = int(bt * SAMPLE_RATE)
        plen = min(int(0.16 * SAMPLE_RATE), n - idx)
        if plen > 0:
            pt = np.arange(plen, dtype=np.float64) / SAMPLE_RATE
            f_curve = 56.0 * np.exp(-pt / 0.032) + 32.0
            ph = 2.0 * np.pi * np.cumsum(f_curve) / SAMPLE_RATE
            thump = np.sin(ph) * np.exp(-pt / 0.055) * (1.0 - np.exp(-pt / 0.004))
            amp = 0.11 if bt < wheel_s else (0.24 if bt < punch_s else 0.19)
            pulse[idx : idx + plen] += thump * amp
        bt += period

    left = bulb_bed + wind_l * 0.24 + drone + pulse
    right = bulb_bed + wind_r * 0.24 + drone + pulse

    for st, fr, dr, am, pn in [
        (0.45, 587.33, 1.8, 0.10, 0.18),             # D5
        (wheel_s + 0.25, 554.37, 1.7, 0.12, -0.22),  # C#5 tense
        (rev_s + 0.25, 440.00, 2.0, 0.14, 0.24),     # A4
        (keep_s + 0.16, 349.23, 1.9, 0.14, -0.18),   # F4
        (punch_s + 0.25, 293.66, 2.5, 0.16, 0.0),    # D4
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
    write_wav_stereo(AUDIO_OUT_DIR / "ep44_bgm.wav", left * norm, right * norm)

    # 2. Double Cobbler Hammer Tap + Dusk Bulb Hum Intro (1.7s)
    dur_h = 1.7
    nh = int(dur_h * SAMPLE_RATE)
    th = np.arange(nh, dtype=np.float64) / SAMPLE_RATE
    tap = (
        (np.sin(2.0 * np.pi * 1120.0 * th) + 0.55 * np.sin(2.0 * np.pi * 2380.0 * th))
        * np.exp(-((th - 0.24) ** 2) / (2.0 * 0.025 ** 2))
        + (np.sin(2.0 * np.pi * 1180.0 * th) + 0.55 * np.sin(2.0 * np.pi * 2460.0 * th))
        * np.exp(-((th - 0.48) ** 2) / (2.0 * 0.025 ** 2))
    ) * 0.56
    hum = np.sin(2.0 * np.pi * 100.0 * th) * np.clip(th / 0.20, 0.0, 1.0) * np.exp(-np.maximum(0.0, th - 0.72) / 0.45) * 0.34
    sig_h = tap + hum
    sig_h = sig_h / max(np.max(np.abs(sig_h)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep44_hammer_sfx.wav", sig_h, np.roll(sig_h, 20))

    # 3. Spinning Buffing Wheel Whirr + Red Spark Sizzle (1.6s)
    dur_s = 1.6
    ns = int(dur_s * SAMPLE_RATE)
    ts = np.arange(ns, dtype=np.float64) / SAMPLE_RATE
    whirr = np.sin(2.0 * np.pi * np.cumsum(110.0 + 230.0 * np.clip((ts - 0.20) / 0.85, 0.0, 1.0)) / SAMPLE_RATE)
    whirr *= np.clip((ts - 0.20) / 0.16, 0.0, 1.0) * np.exp(-np.maximum(0.0, ts - 1.05) / 0.25) * 0.52
    spark = one_pole_lowpass(rng.normal(0.0, 0.90, ns), 4200.0) * np.clip((ts - 0.25) / 0.12, 0.0, 1.0) * np.exp(-np.maximum(0.0, ts - 1.00) / 0.24) * 0.48
    sig_s = whirr + spark
    sig_s = sig_s / max(np.max(np.abs(sig_s)), 1e-6) * 0.85
    write_wav_stereo(AUDIO_OUT_DIR / "ep44_buff_sfx.wav", sig_s, np.roll(sig_s, 18))

    # 4. Eerie Cobbler Receipt Reveal Chord (1.6s)
    dur_rev = 1.6
    nrev = int(dur_rev * SAMPLE_RATE)
    trev = np.arange(nrev, dtype=np.float64) / SAMPLE_RATE
    sw_env = np.clip(trev / 0.34, 0.0, 1.0) * np.exp(-np.maximum(0.0, trev - 0.80) / 0.36)
    chord = (
        0.46 * np.sin(2.0 * np.pi * 146.83 * trev)  # D3
        + 0.34 * np.sin(2.0 * np.pi * 174.61 * trev)  # F3
        + 0.24 * np.sin(2.0 * np.pi * 220.00 * trev)  # A3
    ) * sw_env
    sig_rev = chord / max(np.max(np.abs(chord)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep44_reveal_sfx.wav", sig_rev, np.roll(sig_rev, 28))

    # 5. Heavy Iron Shoe Anvil Clank + Shutdown Drop (1.65s)
    dur_dr = 1.65
    ndr = int(dur_dr * SAMPLE_RATE)
    tdr = np.arange(ndr, dtype=np.float64) / SAMPLE_RATE
    clank = (
        one_pole_lowpass(rng.normal(0.0, 0.85, ndr), 2800.0) * np.exp(-((tdr - 0.20) ** 2) / (2.0 * 0.035 ** 2)) * 0.56
        + np.sin(2.0 * np.pi * 790.0 * tdr) * np.exp(-np.maximum(0.0, tdr - 0.20) / 0.08) * (tdr >= 0.20) * 0.42
    )
    drop = np.sin(2.0 * np.pi * np.cumsum(300.0 * np.exp(-tdr / 0.42) + 33.0) / SAMPLE_RATE) * np.exp(-tdr / 0.60) * 0.62
    sig_dr = clank + drop
    sig_dr = sig_dr / max(np.max(np.abs(sig_dr)), 1e-6) * 0.85
    write_wav_stereo(AUDIO_OUT_DIR / "ep44_drop_sfx.wav", sig_dr, np.roll(sig_dr, 24))


async def main() -> None:
    timeline_payload = await generate_narration_and_timeline(
        "ep44", SCENES, AUDIO_OUT_DIR, DATA_OUT_DIR
    )
    scene_map = {s["id"]: s for s in timeline_payload["scenes"]}
    total_frames = int(timeline_payload["totalFrames"])

    s_hook = scene_map["hook"]
    s_wheel = scene_map["wheel_inspect"]
    s_rev = scene_map["receipt_reveal"]
    planned_cuts = [
        ("hook_stall", s_hook["startFrame"]),
        ("hook_raka", s_hook["startFrame"] + round(s_hook["durationFrames"] * 0.48)),
        ("plaza_warn", scene_map["plaza_warn"]["startFrame"]),
        ("wheel_3a_walk", s_wheel["startFrame"]),
        ("wheel_3b_macro", s_wheel["startFrame"] + round(s_wheel["durationFrames"] * 0.50)),
        ("receipt_4a_macro", s_rev["startFrame"]),
        ("receipt_4b_shock", s_rev["startFrame"] + round(s_rev["durationFrames"] * 0.52)),
        ("keeper_voice", scene_map["keeper_voice"]["startFrame"]),
        ("punchline", scene_map["punchline"]["startFrame"]),
    ]
    validate_min_shot_frames(planned_cuts, total_frames, min_frames=45)

    build_ep44_audio_assets(timeline_payload)
    print(
        json.dumps(
            {
                "narrationWav": str(AUDIO_OUT_DIR / "ep44_narration.wav"),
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
