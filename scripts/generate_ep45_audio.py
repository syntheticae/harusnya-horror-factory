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
        "speaker": "damar",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+18%",
        "pitch": "-2Hz",
        "text": (
            "Jam dua belas malam di pinggir jalan terang bulan, ada kios cetak pelat nomor tua berlampu biru. "
            "Cuma bayar lima belas ribu, tukangnya janji nomor baru plus cashback lima puluh juta."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"dua", "belas", "malam", "biru"},
        "goldWords": {"pelat", "lima", "belas", "ribu", "puluh", "juta"},
    },
    {
        "id": "road_warn",
        "speaker": "sari",
        "voice": "id-ID-GadisNeural",
        "rate": "+21%",
        "pitch": "-2Hz",
        "text": (
            "Jangan cetak pelat di kios itu, Mas. Tukang cetak jalan ini sudah tiada sejak tertabrak mobil balap lima tahun lalu."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"jangan", "tiada", "tertabrak", "balap"},
        "goldWords": {"pelat", "lima", "tahun"},
    },
    {
        "id": "press_inspect",
        "speaker": "damar",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+18%",
        "pitch": "-2Hz",
        "text": (
            "Karena tunggakan angsuran mobil makin mencekik, aku tetap membayar lima belas ribu dan memutar roda pres besi itu. "
            "Seketika pelat logam membara merah dan bergetar sendiri."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"membara", "merah", "bergetar", "sendiri"},
        "goldWords": {"angsuran", "lima", "belas", "ribu", "besi"},
    },
    {
        "id": "receipt_reveal",
        "speaker": "damar",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+18%",
        "pitch": "-3Hz",
        "text": (
            "Saat kubaca faktur dingin di meja besi, tengkukku langsung merinding. "
            "Lima puluh juta bukan cashback pelanggan, melainkan uang tebusan pelat nomor kendaraan arwah milikku."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"merinding", "tebusan", "arwah"},
        "goldWords": {"faktur", "lima", "puluh", "juta", "pelat"},
    },
    {
        "id": "keeper_voice",
        "speaker": "broker",
        "voice": "en-AU-WilliamMultilingualNeural",
        "rate": "+12%",
        "pitch": "-9Hz",
        "text": (
            "Nomor pelatmu sudah tercetak dan lunas, Nak. Mulai malam ini kamu yang mengetok pelat di pinggir jalan selamanya."
        ),
        "gapAfterMs": 150,
        "endHoldMs": 0,
        "crimsonWords": {"mengetok", "selamanya"},
        "goldWords": {"pelatmu", "tercetak", "lunas"},
    },
    {
        "id": "punchline",
        "speaker": "damar",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+18%",
        "pitch": "-4Hz",
        "text": (
            "Saat menoleh ke pinggir trotoar, kios cetak dan tukangnya lenyap di bawah cahaya bulan. "
            "Hanya tersisa pelat merah di aspal bertuliskan Pelat Damar Lunas."
        ),
        "gapAfterMs": 0,
        "endHoldMs": 680,
        "crimsonWords": {"lenyap", "merah", "damar"},
        "goldWords": {"bulan", "pelat", "lunas"},
    },
]


def build_ep45_audio_assets(timeline: dict) -> None:
    dur_sec = float(timeline["totalDurationSec"])
    n = int(np.ceil(dur_sec * SAMPLE_RATE))
    t = np.arange(n, dtype=np.float64) / SAMPLE_RATE
    scenes = {s["id"]: s for s in timeline["scenes"]}

    press_s = scenes["press_inspect"]["startSec"]
    rev_s = scenes["receipt_reveal"]["startSec"]
    keep_s = scenes["keeper_voice"]["startSec"]
    punch_s = scenes["punchline"]["startSec"]

    rng = np.random.default_rng(4511)

    # 1. F# Minor Moonlit Wind + Cool Bulb Hum + Drone + Heartbeat + Music Box
    bulb_bed = (
        0.088 * np.sin(2.0 * np.pi * 100.0 * t)
        + 0.042 * np.sin(2.0 * np.pi * 150.0 * t)
    ) * (0.80 + 0.20 * np.sin(2.0 * np.pi * 0.35 * t))
    wind_l = (
        one_pole_lowpass(rng.normal(0.0, 0.23, n), 1300.0)
        - one_pole_lowpass(rng.normal(0.0, 0.23, n), 240.0)
    ) * 0.44
    wind_r = (
        one_pole_lowpass(rng.normal(0.0, 0.23, n), 1300.0)
        - one_pole_lowpass(rng.normal(0.0, 0.23, n), 240.0)
    ) * 0.44

    drone = (
        0.25 * np.sin(2.0 * np.pi * 46.25 * t)  # F#1
        + 0.15 * np.sin(2.0 * np.pi * 69.30 * t)  # C#2
        + 0.08 * np.clip((t - press_s) / 2.2, 0.2, 1.0) * np.sin(2.0 * np.pi * 110.00 * t)  # A2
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
            amp = 0.11 if bt < press_s else (0.24 if bt < punch_s else 0.19)
            pulse[idx : idx + plen] += thump * amp
        bt += period

    left = bulb_bed + wind_l * 0.23 + drone + pulse
    right = bulb_bed + wind_r * 0.23 + drone + pulse

    for st, fr, dr, am, pn in [
        (0.45, 739.99, 1.8, 0.10, 0.18),              # F#5
        (press_s + 0.25, 698.46, 1.7, 0.12, -0.22),   # F5 tense
        (rev_s + 0.25, 554.37, 2.0, 0.14, 0.24),      # C#5
        (keep_s + 0.16, 440.00, 1.9, 0.14, -0.18),    # A4
        (punch_s + 0.25, 369.99, 2.5, 0.16, 0.0),     # F#4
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
    write_wav_stereo(AUDIO_OUT_DIR / "ep45_bgm.wav", left * norm, right * norm)

    # 2. Metal Die Stamp Clink + Cool Blue Bulb Hum Intro (1.7s)
    dur_m = 1.7
    nm = int(dur_m * SAMPLE_RATE)
    tm = np.arange(nm, dtype=np.float64) / SAMPLE_RATE
    clink = (
        (np.sin(2.0 * np.pi * 1680.0 * tm) + 0.5 * np.sin(2.0 * np.pi * 3140.0 * tm))
        * np.exp(-((tm - 0.26) ** 2) / (2.0 * 0.03 ** 2))
        + (np.sin(2.0 * np.pi * 1790.0 * tm) + 0.5 * np.sin(2.0 * np.pi * 3320.0 * tm))
        * np.exp(-((tm - 0.52) ** 2) / (2.0 * 0.03 ** 2))
    ) * 0.54
    hum = np.sin(2.0 * np.pi * 100.0 * tm) * np.clip(tm / 0.22, 0.0, 1.0) * np.exp(-np.maximum(0.0, tm - 0.72) / 0.45) * 0.35
    sig_m = clink + hum
    sig_m = sig_m / max(np.max(np.abs(sig_m)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep45_stamp_sfx.wav", sig_m, np.roll(sig_m, 20))

    # 3. Iron Plate Press Crank + Hot Aluminum Sizzle (1.6s)
    dur_s = 1.6
    ns = int(dur_s * SAMPLE_RATE)
    ts = np.arange(ns, dtype=np.float64) / SAMPLE_RATE
    crank_rate = 10.0 + 16.0 * np.clip((ts - 0.20) / 0.85, 0.0, 1.0)
    crank = (
        np.maximum(0.0, np.sin(2.0 * np.pi * np.cumsum(crank_rate) / SAMPLE_RATE)) ** 6
        * one_pole_lowpass(rng.normal(0.0, 0.90, ns), 3200.0)
        * np.clip((ts - 0.20) / 0.14, 0.0, 1.0)
        * np.exp(-np.maximum(0.0, ts - 1.05) / 0.24)
        * 0.60
    )
    sizzle = one_pole_lowpass(rng.normal(0.0, 0.80, ns), 4800.0) * np.clip((ts - 0.30) / 0.16, 0.0, 1.0) * np.exp(-np.maximum(0.0, ts - 1.02) / 0.24) * 0.45
    sig_s = crank + sizzle
    sig_s = sig_s / max(np.max(np.abs(sig_s)), 1e-6) * 0.85
    write_wav_stereo(AUDIO_OUT_DIR / "ep45_press_sfx.wav", sig_s, np.roll(sig_s, 18))

    # 4. Eerie License Invoice Reveal Chord (1.6s)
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
    write_wav_stereo(AUDIO_OUT_DIR / "ep45_reveal_sfx.wav", sig_rev, np.roll(sig_rev, 28))

    # 5. Metal Plate Clang + Shutdown Drop (1.65s)
    dur_dr = 1.65
    ndr = int(dur_dr * SAMPLE_RATE)
    tdr = np.arange(ndr, dtype=np.float64) / SAMPLE_RATE
    clang = (
        one_pole_lowpass(rng.normal(0.0, 0.85, ndr), 3000.0) * np.exp(-((tdr - 0.20) ** 2) / (2.0 * 0.035 ** 2)) * 0.56
        + np.sin(2.0 * np.pi * 920.0 * tdr) * np.exp(-np.maximum(0.0, tdr - 0.20) / 0.085) * (tdr >= 0.20) * 0.42
    )
    drop = np.sin(2.0 * np.pi * np.cumsum(315.0 * np.exp(-tdr / 0.42) + 34.0) / SAMPLE_RATE) * np.exp(-tdr / 0.60) * 0.62
    sig_dr = clang + drop
    sig_dr = sig_dr / max(np.max(np.abs(sig_dr)), 1e-6) * 0.85
    write_wav_stereo(AUDIO_OUT_DIR / "ep45_drop_sfx.wav", sig_dr, np.roll(sig_dr, 24))


async def main() -> None:
    timeline_payload = await generate_narration_and_timeline(
        "ep45", SCENES, AUDIO_OUT_DIR, DATA_OUT_DIR
    )
    scene_map = {s["id"]: s for s in timeline_payload["scenes"]}
    total_frames = int(timeline_payload["totalFrames"])

    s_hook = scene_map["hook"]
    s_press = scene_map["press_inspect"]
    s_rev = scene_map["receipt_reveal"]
    planned_cuts = [
        ("hook_stall", s_hook["startFrame"]),
        ("hook_damar", s_hook["startFrame"] + round(s_hook["durationFrames"] * 0.48)),
        ("road_warn", scene_map["road_warn"]["startFrame"]),
        ("press_3a_walk", s_press["startFrame"]),
        ("press_3b_macro", s_press["startFrame"] + round(s_press["durationFrames"] * 0.50)),
        ("receipt_4a_macro", s_rev["startFrame"]),
        ("receipt_4b_shock", s_rev["startFrame"] + round(s_rev["durationFrames"] * 0.52)),
        ("keeper_voice", scene_map["keeper_voice"]["startFrame"]),
        ("punchline", scene_map["punchline"]["startFrame"]),
    ]
    validate_min_shot_frames(planned_cuts, total_frames, min_frames=45)

    build_ep45_audio_assets(timeline_payload)
    print(
        json.dumps(
            {
                "narrationWav": str(AUDIO_OUT_DIR / "ep45_narration.wav"),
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
