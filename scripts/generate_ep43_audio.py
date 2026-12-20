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
        "rate": "+18%",
        "pitch": "-2Hz",
        "text": (
            "Jam satu pagi di pinggir jalan kota lama, ada kios vermak mesin jahit tua berlampu kuning redup. "
            "Cuma bayar lima ribu untuk jahit saku jaket, tukangnya janji saku itu selalu terisi tunai enam puluh juta."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"satu", "tua", "redup"},
        "goldWords": {"vermak", "lima", "ribu", "enam", "puluh", "juta"},
    },
    {
        "id": "sidewalk_warn",
        "speaker": "nadia",
        "voice": "id-ID-GadisNeural",
        "rate": "+21%",
        "pitch": "-2Hz",
        "text": (
            "Jangan jahit bajumu di kios itu, Mas. Tukang vermak jalan ini sudah tiada sejak tertusuk jarum mesinnya sembilan tahun lalu."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"jangan", "tiada", "tertusuk", "jarum"},
        "goldWords": {"vermak", "sembilan", "tahun"},
    },
    {
        "id": "wheel_inspect",
        "speaker": "dimas",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+18%",
        "pitch": "-2Hz",
        "text": (
            "Karena terdesak tagihan kontrakan bulan ini, aku tetap membayar lima ribu dan memutar roda mesin jahit besi itu. "
            "Seketika benangnya memerah dan jarumnya bergerak sendiri dengan cepat."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"memerah", "sendiri", "cepat"},
        "goldWords": {"kontrakan", "lima", "ribu", "jahit"},
    },
    {
        "id": "receipt_reveal",
        "speaker": "dimas",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+18%",
        "pitch": "-3Hz",
        "text": (
            "Saat kubaca nota jahit di meja kayu, darahku langsung dingin. "
            "Enam puluh juta bukan uang di saku jaket, melainkan upah penjahit yang mengikat bayanganku di kios ini."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"dingin", "mengikat", "bayanganku"},
        "goldWords": {"nota", "enam", "puluh", "juta", "upah"},
    },
    {
        "id": "keeper_voice",
        "speaker": "boss",
        "voice": "en-AU-WilliamMultilingualNeural",
        "rate": "+12%",
        "pitch": "-9Hz",
        "text": (
            "Jahitan sakumu sudah rapi dan lunas, Nak. Mulai malam ini kamu yang mengayuh mesin jahit tua ini selamanya."
        ),
        "gapAfterMs": 150,
        "endHoldMs": 0,
        "crimsonWords": {"mengayuh", "selamanya"},
        "goldWords": {"jahitan", "rapi", "lunas"},
    },
    {
        "id": "punchline",
        "speaker": "dimas",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+18%",
        "pitch": "-4Hz",
        "text": (
            "Saat menoleh ke pinggir trotoar, kios vermak dan penjahitnya lenyap ditelan kabut sepia. "
            "Hanya tersisa gulungan benang merah di lantai dan papan bertuliskan Vermak Dimas Lunas."
        ),
        "gapAfterMs": 0,
        "endHoldMs": 680,
        "crimsonWords": {"lenyap", "kabut", "merah", "dimas"},
        "goldWords": {"vermak", "lunas", "papan"},
    },
]


def build_ep43_audio_assets(timeline: dict) -> None:
    dur_sec = float(timeline["totalDurationSec"])
    n = int(np.ceil(dur_sec * SAMPLE_RATE))
    t = np.arange(n, dtype=np.float64) / SAMPLE_RATE
    scenes = {s["id"]: s for s in timeline["scenes"]}

    wheel_s = scenes["wheel_inspect"]["startSec"]
    rev_s = scenes["receipt_reveal"]["startSec"]
    keep_s = scenes["keeper_voice"]["startSec"]
    punch_s = scenes["punchline"]["startSec"]

    rng = np.random.default_rng(4311)

    # 1. E Minor Warm Sepia Bulb Hum + Old-Town Night Breeze + Drone + Heartbeat + Music Box
    bulb_bed = (
        0.088 * np.sin(2.0 * np.pi * 100.0 * t)
        + 0.040 * np.sin(2.0 * np.pi * 150.0 * t)
    ) * (0.80 + 0.20 * np.sin(2.0 * np.pi * 0.34 * t))
    air_l = (
        one_pole_lowpass(rng.normal(0.0, 0.22, n), 1150.0)
        - one_pole_lowpass(rng.normal(0.0, 0.22, n), 200.0)
    ) * 0.44
    air_r = (
        one_pole_lowpass(rng.normal(0.0, 0.22, n), 1150.0)
        - one_pole_lowpass(rng.normal(0.0, 0.22, n), 200.0)
    ) * 0.44

    drone = (
        0.25 * np.sin(2.0 * np.pi * 41.20 * t)  # E1
        + 0.15 * np.sin(2.0 * np.pi * 61.74 * t)  # B1
        + 0.08 * np.clip((t - wheel_s) / 2.2, 0.2, 1.0) * np.sin(2.0 * np.pi * 98.00 * t)  # G2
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

    left = bulb_bed + air_l * 0.22 + drone + pulse
    right = bulb_bed + air_r * 0.22 + drone + pulse

    for st, fr, dr, am, pn in [
        (0.45, 659.25, 1.8, 0.10, 0.18),             # E5
        (wheel_s + 0.25, 622.25, 1.7, 0.12, -0.22),  # D#5 tense
        (rev_s + 0.25, 493.88, 2.0, 0.14, 0.24),     # B4
        (keep_s + 0.16, 392.00, 1.9, 0.14, -0.18),   # G4
        (punch_s + 0.25, 329.63, 2.5, 0.16, 0.0),    # E4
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
    write_wav_stereo(AUDIO_OUT_DIR / "ep43_bgm.wav", left * norm, right * norm)

    # 2. Tailor Scissors Snip + Filament Bulb Hum Intro (1.7s)
    dur_b = 1.7
    nb = int(dur_b * SAMPLE_RATE)
    tb = np.arange(nb, dtype=np.float64) / SAMPLE_RATE
    snip = (
        (np.sin(2.0 * np.pi * 3200.0 * tb) + 0.5 * np.sin(2.0 * np.pi * 4850.0 * tb))
        * np.exp(-((tb - 0.24) ** 2) / (2.0 * 0.03 ** 2))
        + (np.sin(2.0 * np.pi * 3400.0 * tb) + 0.5 * np.sin(2.0 * np.pi * 5100.0 * tb))
        * np.exp(-((tb - 0.42) ** 2) / (2.0 * 0.03 ** 2))
    ) * 0.54
    hum = np.sin(2.0 * np.pi * 100.0 * tb) * np.clip(tb / 0.22, 0.0, 1.0) * np.exp(-np.maximum(0.0, tb - 0.72) / 0.45) * 0.36
    sig_b = snip + hum
    sig_b = sig_b / max(np.max(np.abs(sig_b)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep43_bulb_sfx.wav", sig_b, np.roll(sig_b, 20))

    # 3. Rapid Sewing Machine Stitch Ratchet + Cast-Iron Flywheel Whirr (1.6s)
    dur_s = 1.6
    ns = int(dur_s * SAMPLE_RATE)
    ts = np.arange(ns, dtype=np.float64) / SAMPLE_RATE
    stitch_rate = 14.0 + 18.0 * np.clip((ts - 0.20) / 0.9, 0.0, 1.0)
    ratchet = (
        np.maximum(0.0, np.sin(2.0 * np.pi * np.cumsum(stitch_rate) / SAMPLE_RATE)) ** 8
        * (one_pole_lowpass(rng.normal(0.0, 0.95, ns), 3600.0))
        * np.clip((ts - 0.20) / 0.14, 0.0, 1.0)
        * np.exp(-np.maximum(0.0, ts - 1.05) / 0.24)
        * 0.65
    )
    whirr = np.sin(2.0 * np.pi * np.cumsum(95.0 + 190.0 * np.clip((ts - 0.20) / 0.9, 0.0, 1.0)) / SAMPLE_RATE)
    whirr *= np.clip((ts - 0.20) / 0.18, 0.0, 1.0) * np.exp(-np.maximum(0.0, ts - 1.05) / 0.24) * 0.44
    sig_s = ratchet + whirr
    sig_s = sig_s / max(np.max(np.abs(sig_s)), 1e-6) * 0.85
    write_wav_stereo(AUDIO_OUT_DIR / "ep43_sew_sfx.wav", sig_s, np.roll(sig_s, 18))

    # 4. Eerie Tailor Receipt Reveal Chord (1.6s)
    dur_rev = 1.6
    nrev = int(dur_rev * SAMPLE_RATE)
    trev = np.arange(nrev, dtype=np.float64) / SAMPLE_RATE
    sw_env = np.clip(trev / 0.34, 0.0, 1.0) * np.exp(-np.maximum(0.0, trev - 0.80) / 0.36)
    chord = (
        0.46 * np.sin(2.0 * np.pi * 164.81 * trev)  # E3
        + 0.34 * np.sin(2.0 * np.pi * 196.00 * trev)  # G3
        + 0.24 * np.sin(2.0 * np.pi * 246.94 * trev)  # B3
    ) * sw_env
    sig_rev = chord / max(np.max(np.abs(chord)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep43_reveal_sfx.wav", sig_rev, np.roll(sig_rev, 28))

    # 5. Heavy Cast-Iron Pedal Clunk + Shutdown Drop (1.65s)
    dur_dr = 1.65
    ndr = int(dur_dr * SAMPLE_RATE)
    tdr = np.arange(ndr, dtype=np.float64) / SAMPLE_RATE
    clunk = (
        one_pole_lowpass(rng.normal(0.0, 0.85, ndr), 2600.0) * np.exp(-((tdr - 0.20) ** 2) / (2.0 * 0.04 ** 2)) * 0.58
        + np.sin(2.0 * np.pi * 680.0 * tdr) * np.exp(-np.maximum(0.0, tdr - 0.20) / 0.07) * (tdr >= 0.20) * 0.40
    )
    drop = np.sin(2.0 * np.pi * np.cumsum(310.0 * np.exp(-tdr / 0.42) + 34.0) / SAMPLE_RATE) * np.exp(-tdr / 0.60) * 0.62
    sig_dr = clunk + drop
    sig_dr = sig_dr / max(np.max(np.abs(sig_dr)), 1e-6) * 0.85
    write_wav_stereo(AUDIO_OUT_DIR / "ep43_drop_sfx.wav", sig_dr, np.roll(sig_dr, 24))


async def main() -> None:
    timeline_payload = await generate_narration_and_timeline(
        "ep43", SCENES, AUDIO_OUT_DIR, DATA_OUT_DIR
    )
    scene_map = {s["id"]: s for s in timeline_payload["scenes"]}
    total_frames = int(timeline_payload["totalFrames"])

    s_hook = scene_map["hook"]
    s_wheel = scene_map["wheel_inspect"]
    s_rev = scene_map["receipt_reveal"]
    planned_cuts = [
        ("hook_stall", s_hook["startFrame"]),
        ("hook_dimas", s_hook["startFrame"] + round(s_hook["durationFrames"] * 0.48)),
        ("sidewalk_warn", scene_map["sidewalk_warn"]["startFrame"]),
        ("wheel_3a_walk", s_wheel["startFrame"]),
        ("wheel_3b_macro", s_wheel["startFrame"] + round(s_wheel["durationFrames"] * 0.50)),
        ("receipt_4a_macro", s_rev["startFrame"]),
        ("receipt_4b_shock", s_rev["startFrame"] + round(s_rev["durationFrames"] * 0.52)),
        ("keeper_voice", scene_map["keeper_voice"]["startFrame"]),
        ("punchline", scene_map["punchline"]["startFrame"]),
    ]
    validate_min_shot_frames(planned_cuts, total_frames, min_frames=45)

    build_ep43_audio_assets(timeline_payload)
    print(
        json.dumps(
            {
                "narrationWav": str(AUDIO_OUT_DIR / "ep43_narration.wav"),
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
