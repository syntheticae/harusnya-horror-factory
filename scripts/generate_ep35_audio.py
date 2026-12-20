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
            "Jam dua pagi di jembatan sungai tua, ada loket tol kecil menyala terang. "
            "Lewat sekali langsung dapat cashback lima ratus ribu, jadi aku berhenti."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"malam", "tua", "loket", "terang"},
        "goldWords": {"cashback", "lima", "ratus", "ribu"},
    },
    {
        "id": "bridge_warn",
        "speaker": "nadia",
        "voice": "id-ID-GadisNeural",
        "rate": "+21%",
        "pitch": "-2Hz",
        "text": (
            "Jangan ambil uang dari loket itu, Mas. Jembatan lama ini sudah ditutup sejak banjir merobohkan pos penjaganya."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"jangan", "ditutup", "banjir", "merobohkan"},
        "goldWords": {"ambil", "uang", "loket"},
    },
    {
        "id": "toll_inspect",
        "speaker": "bima",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+18%",
        "pitch": "-2Hz",
        "text": (
            "Karena kepepet bayar kontrakan besok, aku tetap menukar karcis demi amplop lima ratus ribu. "
            "Seketika lampu berkedip merah darah dan besi portal mengunci rapat."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"merah", "darah", "mengunci", "rapat"},
        "goldWords": {"kontrakan", "karcis", "lima", "ribu"},
    },
    {
        "id": "voucher_reveal",
        "speaker": "bima",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+18%",
        "pitch": "-3Hz",
        "text": (
            "Saat kubaca struk di dalam amplop, tanganku langsung membeku. "
            "Lima ratus ribu bukan bonus tol, melainkan upah abadi pengganti penjaga yang tewas terseret arus."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"membeku", "abadi", "tewas", "arus"},
        "goldWords": {"struk", "lima", "ratus", "ribu"},
    },
    {
        "id": "keeper_voice",
        "speaker": "stranger",
        "voice": "en-AU-WilliamMultilingualNeural",
        "rate": "+12%",
        "pitch": "-9Hz",
        "text": (
            "Upah lima ratus ribumu sudah cair, Nak. Sekarang giliranmu berdiri menjaga jembatan ini sampai ada pengganti."
        ),
        "gapAfterMs": 150,
        "endHoldMs": 0,
        "crimsonWords": {"giliranmu", "menjaga", "pengganti"},
        "goldWords": {"upah", "lima", "ribumu", "cair"},
    },
    {
        "id": "punchline",
        "speaker": "bima",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+18%",
        "pitch": "-4Hz",
        "text": (
            "Saat menoleh ke jembatan, loket tol dan penjaganya lenyap ditelan kabut bulan. "
            "Hanya tersisa struk basah di aspal dan papan merah menyala penjaga baru bernama Bima."
        ),
        "gapAfterMs": 0,
        "endHoldMs": 680,
        "crimsonWords": {"lenyap", "kabut", "merah", "bima"},
        "goldWords": {"struk", "penjaga", "papan"},
    },
]


def build_ep35_audio_assets(timeline: dict) -> None:
    dur_sec = float(timeline["totalDurationSec"])
    n = int(np.ceil(dur_sec * SAMPLE_RATE))
    t = np.arange(n, dtype=np.float64) / SAMPLE_RATE
    scenes = {s["id"]: s for s in timeline["scenes"]}

    toll_s = scenes["toll_inspect"]["startSec"]
    rev_s = scenes["voucher_reveal"]["startSec"]
    keep_s = scenes["keeper_voice"]["startSec"]
    punch_s = scenes["punchline"]["startSec"]

    rng = np.random.default_rng(3511)

    # 1. A Minor Moonlight River Breeze + Cold Drone + Eerie Music Box + Heartbeat
    wind_l = (
        one_pole_lowpass(rng.normal(0.0, 0.25, n), 1250.0)
        - one_pole_lowpass(rng.normal(0.0, 0.25, n), 180.0)
    ) * (0.68 + 0.32 * np.sin(2.0 * np.pi * 0.19 * t))
    wind_r = (
        one_pole_lowpass(rng.normal(0.0, 0.25, n), 1250.0)
        - one_pole_lowpass(rng.normal(0.0, 0.25, n), 180.0)
    ) * (0.68 + 0.32 * np.cos(2.0 * np.pi * 0.19 * t))

    drone = (
        0.26 * np.sin(2.0 * np.pi * 27.50 * t)  # A0
        + 0.16 * np.sin(2.0 * np.pi * 55.00 * t)  # A1
        + 0.08 * np.clip((t - toll_s) / 2.2, 0.2, 1.0) * np.sin(2.0 * np.pi * 65.41 * t)  # C2
    )

    pulse = np.zeros(n, dtype=np.float64)
    bt = 0.50
    period = 60.0 / 69.0
    while bt < dur_sec - 0.85:
        idx = int(bt * SAMPLE_RATE)
        plen = min(int(0.16 * SAMPLE_RATE), n - idx)
        if plen > 0:
            pt = np.arange(plen, dtype=np.float64) / SAMPLE_RATE
            f_curve = 54.0 * np.exp(-pt / 0.032) + 32.0
            ph = 2.0 * np.pi * np.cumsum(f_curve) / SAMPLE_RATE
            thump = np.sin(ph) * np.exp(-pt / 0.055) * (1.0 - np.exp(-pt / 0.004))
            amp = 0.11 if bt < toll_s else (0.24 if bt < punch_s else 0.19)
            pulse[idx : idx + plen] += thump * amp
        bt += period

    left = wind_l * 0.24 + drone + pulse
    right = wind_r * 0.24 + drone + pulse

    for st, fr, dr, am, pn in [
        (0.45, 440.00, 1.8, 0.10, 0.18),       # A4
        (toll_s + 0.25, 415.30, 1.7, 0.12, -0.22),  # G#4 tense half-step
        (rev_s + 0.25, 329.63, 2.0, 0.14, 0.24),    # E4
        (keep_s + 0.16, 261.63, 1.9, 0.14, -0.18),  # C4
        (punch_s + 0.25, 220.00, 2.5, 0.16, 0.0),   # A3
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
    write_wav_stereo(AUDIO_OUT_DIR / "ep35_bgm.wav", left * norm, right * norm)

    # 2. River Bridge Night Breeze + Water Rush Intro (1.7s)
    dur_r = 1.7
    nr = int(dur_r * SAMPLE_RATE)
    tr = np.arange(nr, dtype=np.float64) / SAMPLE_RATE
    river = (
        one_pole_lowpass(rng.normal(0.0, 0.85, nr), 1400.0)
        - one_pole_lowpass(rng.normal(0.0, 0.85, nr), 210.0)
    ) * np.clip(tr / 0.24, 0.0, 1.0) * np.exp(-np.maximum(0.0, tr - 0.60) / 0.46)
    hum = np.sin(2.0 * np.pi * 68.0 * tr) * np.exp(-tr / 0.72) * 0.26
    sig_r = river * 0.78 + hum
    sig_r = sig_r / max(np.max(np.abs(sig_r)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep35_river_sfx.wav", sig_r, np.roll(sig_r, 22))

    # 3. Toll Portal Latch Slam + Metallic Lock Click (1.6s)
    dur_g = 1.6
    ng = int(dur_g * SAMPLE_RATE)
    tg = np.arange(ng, dtype=np.float64) / SAMPLE_RATE
    latch_1 = np.sin(2.0 * np.pi * 920.0 * tg) * np.exp(-((tg - 0.14) ** 2) / (2.0 * 0.014 ** 2)) * 0.55
    slam = np.sin(2.0 * np.pi * np.cumsum(190.0 * np.exp(-np.maximum(0.0, tg - 0.64) / 0.06) + 52.0) / SAMPLE_RATE)
    slam *= np.exp(-np.maximum(0.0, tg - 0.64) / 0.22) * (tg >= 0.64)
    lock = (one_pole_lowpass(rng.normal(0.0, 0.6, ng), 2400.0) * np.exp(-((tg - 0.66) ** 2) / (2.0 * 0.03 ** 2))) * 0.45
    sig_g = latch_1 + slam * 0.72 + lock
    sig_g = sig_g / max(np.max(np.abs(sig_g)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep35_gate_sfx.wav", sig_g, np.roll(sig_g, 18))

    # 4. Eerie Voucher Reveal Chord (1.6s)
    dur_rev = 1.6
    nrev = int(dur_rev * SAMPLE_RATE)
    trev = np.arange(nrev, dtype=np.float64) / SAMPLE_RATE
    sw_env = np.clip(trev / 0.34, 0.0, 1.0) * np.exp(-np.maximum(0.0, trev - 0.80) / 0.36)
    chord = (
        0.46 * np.sin(2.0 * np.pi * 110.00 * trev)  # A2
        + 0.34 * np.sin(2.0 * np.pi * 164.81 * trev)  # E3
        + 0.24 * np.sin(2.0 * np.pi * 207.65 * trev)  # G#3
    ) * sw_env
    sig_rev = chord / max(np.max(np.abs(chord)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep35_reveal_sfx.wav", sig_rev, np.roll(sig_rev, 28))

    # 5. River Surge Wash + Power Cutout Drop (1.65s)
    dur_sp = 1.65
    nsp = int(dur_sp * SAMPLE_RATE)
    tsp = np.arange(nsp, dtype=np.float64) / SAMPLE_RATE
    splash = one_pole_lowpass(rng.normal(0.0, 0.72, nsp), 2600.0) * np.exp(-((tsp - 0.32) ** 2) / (2.0 * 0.17 ** 2)) * 0.56
    drop = np.sin(2.0 * np.pi * np.cumsum(340.0 * np.exp(-tsp / 0.45) + 38.0) / SAMPLE_RATE) * np.exp(-tsp / 0.62) * 0.62
    sig_sp = splash + drop
    sig_sp = sig_sp / max(np.max(np.abs(sig_sp)), 1e-6) * 0.85
    write_wav_stereo(AUDIO_OUT_DIR / "ep35_splash_sfx.wav", sig_sp, np.roll(sig_sp, 24))


async def main() -> None:
    timeline_payload = await generate_narration_and_timeline(
        "ep35", SCENES, AUDIO_OUT_DIR, DATA_OUT_DIR
    )
    scene_map = {s["id"]: s for s in timeline_payload["scenes"]}
    total_frames = int(timeline_payload["totalFrames"])

    s_hook = scene_map["hook"]
    s_toll = scene_map["toll_inspect"]
    s_rev = scene_map["voucher_reveal"]
    planned_cuts = [
        ("hook_bridge", s_hook["startFrame"]),
        ("hook_bima", s_hook["startFrame"] + round(s_hook["durationFrames"] * 0.48)),
        ("bridge_warn", scene_map["bridge_warn"]["startFrame"]),
        ("toll_3a_walk", s_toll["startFrame"]),
        ("toll_3b_macro", s_toll["startFrame"] + round(s_toll["durationFrames"] * 0.50)),
        ("voucher_4a_macro", s_rev["startFrame"]),
        ("voucher_4b_shock", s_rev["startFrame"] + round(s_rev["durationFrames"] * 0.52)),
        ("keeper_voice", scene_map["keeper_voice"]["startFrame"]),
        ("punchline", scene_map["punchline"]["startFrame"]),
    ]
    validate_min_shot_frames(planned_cuts, total_frames, min_frames=45)

    build_ep35_audio_assets(timeline_payload)
    print(
        json.dumps(
            {
                "narrationWav": str(AUDIO_OUT_DIR / "ep35_narration.wav"),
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
