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
            "Jam dua pagi di pinggir jalan tua, ada kios duplikat kunci kayu dengan lampu kuning temaram. "
            "Cuma bayar lima ribu, tukangnya janji kunci duplikat itu membuka ruko kosong seharga tiga ratus juta jadi milikku."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"dua", "tua", "kuning", "kosong"},
        "goldWords": {"duplikat", "lima", "ribu", "tiga", "ratus", "juta"},
    },
    {
        "id": "booth_warn",
        "speaker": "tara",
        "voice": "id-ID-GadisNeural",
        "rate": "+21%",
        "pitch": "-2Hz",
        "text": (
            "Jangan cetak kunci di kios itu, Mas. Kios pinggir jalan ini sudah tutup sejak pemiliknya terkunci di dalam gudang sepuluh tahun lalu."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"jangan", "tutup", "terkunci", "tahun"},
        "goldWords": {"kunci", "kios", "sepuluh"},
    },
    {
        "id": "grinder_inspect",
        "speaker": "raka",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+18%",
        "pitch": "-2Hz",
        "text": (
            "Karena dikejar cicilan usaha yang menumpuk, aku tetap membayar lima ribu dan memutar roda gerinda kuningan itu. "
            "Seketika percikan merah menyala dan semua kunci di dinding bergetar serentak."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"merah", "menyala", "bergetar", "serentak"},
        "goldWords": {"cicilan", "lima", "ribu", "kuningan"},
    },
    {
        "id": "receipt_reveal",
        "speaker": "raka",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+18%",
        "pitch": "-3Hz",
        "text": (
            "Saat kubaca nota kuning di meja gerinda, nafasku langsung terhenti. "
            "Tiga ratus juta bukan harga ruko impian, melainkan mahar untuk mengunci jiwaku menjaga pintu kios itu."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"terhenti", "mengunci", "jiwaku"},
        "goldWords": {"nota", "tiga", "ratus", "juta", "mahar"},
    },
    {
        "id": "keeper_voice",
        "speaker": "broker",
        "voice": "en-AU-WilliamMultilingualNeural",
        "rate": "+12%",
        "pitch": "-9Hz",
        "text": (
            "Kunci duplikatmu sudah pas dan lunas, Nak. Mulai malam ini kamu yang berjaga di balik jeruji kios ini selamanya."
        ),
        "gapAfterMs": 150,
        "endHoldMs": 0,
        "crimsonWords": {"berjaga", "jeruji", "selamanya"},
        "goldWords": {"kunci", "duplikatmu", "pas", "lunas"},
    },
    {
        "id": "punchline",
        "speaker": "raka",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+18%",
        "pitch": "-4Hz",
        "text": (
            "Saat menoleh ke pinggir jalan, kios duplikat kunci dan tukangnya lenyap ditelan kabut sepia. "
            "Hanya tersisa satu kunci dingin di aspal dan papan merah bertuliskan Kunci Raka Lunas."
        ),
        "gapAfterMs": 0,
        "endHoldMs": 680,
        "crimsonWords": {"lenyap", "kabut", "merah", "raka"},
        "goldWords": {"kunci", "lunas", "papan"},
    },
]


def build_ep38_audio_assets(timeline: dict) -> None:
    dur_sec = float(timeline["totalDurationSec"])
    n = int(np.ceil(dur_sec * SAMPLE_RATE))
    t = np.arange(n, dtype=np.float64) / SAMPLE_RATE
    scenes = {s["id"]: s for s in timeline["scenes"]}

    grind_s = scenes["grinder_inspect"]["startSec"]
    rev_s = scenes["receipt_reveal"]["startSec"]
    keep_s = scenes["keeper_voice"]["startSec"]
    punch_s = scenes["punchline"]["startSec"]

    rng = np.random.default_rng(3811)

    # 1. D Minor Warm Sepia Bulb Hum + Night Street Breeze + Eerie Music Box + Heartbeat
    bulb_bed = (
        0.09 * np.sin(2.0 * np.pi * 100.0 * t)
        + 0.04 * np.sin(2.0 * np.pi * 150.0 * t)
    ) * (0.78 + 0.22 * np.sin(2.0 * np.pi * 0.35 * t))
    air_l = (
        one_pole_lowpass(rng.normal(0.0, 0.22, n), 1150.0)
        - one_pole_lowpass(rng.normal(0.0, 0.22, n), 200.0)
    ) * 0.44
    air_r = (
        one_pole_lowpass(rng.normal(0.0, 0.22, n), 1150.0)
        - one_pole_lowpass(rng.normal(0.0, 0.22, n), 200.0)
    ) * 0.44

    drone = (
        0.25 * np.sin(2.0 * np.pi * 36.71 * t)  # D1
        + 0.15 * np.sin(2.0 * np.pi * 55.00 * t)  # A1
        + 0.08 * np.clip((t - grind_s) / 2.2, 0.2, 1.0) * np.sin(2.0 * np.pi * 87.31 * t)  # F2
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
            amp = 0.11 if bt < grind_s else (0.24 if bt < punch_s else 0.19)
            pulse[idx : idx + plen] += thump * amp
        bt += period

    left = bulb_bed + air_l * 0.22 + drone + pulse
    right = bulb_bed + air_r * 0.22 + drone + pulse

    for st, fr, dr, am, pn in [
        (0.45, 587.33, 1.8, 0.10, 0.18),          # D5
        (grind_s + 0.25, 554.37, 1.7, 0.12, -0.22),  # C#5 tense
        (rev_s + 0.25, 440.00, 2.0, 0.14, 0.24),    # A4
        (keep_s + 0.16, 349.23, 1.9, 0.14, -0.18),  # F4
        (punch_s + 0.25, 293.66, 2.5, 0.16, 0.0),   # D4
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
    write_wav_stereo(AUDIO_OUT_DIR / "ep38_bgm.wav", left * norm, right * norm)

    # 2. Brass Keys Jingle + Hanging Bulb Hum Intro (1.7s)
    dur_j = 1.7
    nj = int(dur_j * SAMPLE_RATE)
    tj = np.arange(nj, dtype=np.float64) / SAMPLE_RATE
    jingle = (
        (np.sin(2.0 * np.pi * 2780.0 * tj) + 0.5 * np.sin(2.0 * np.pi * 4190.0 * tj))
        * np.exp(-((tj - 0.22) ** 2) / (2.0 * 0.08 ** 2))
        + (np.sin(2.0 * np.pi * 3140.0 * tj) + 0.45 * np.sin(2.0 * np.pi * 4620.0 * tj))
        * np.exp(-((tj - 0.48) ** 2) / (2.0 * 0.09 ** 2))
    ) * 0.52
    hum = np.sin(2.0 * np.pi * 100.0 * tj) * np.clip(tj / 0.25, 0.0, 1.0) * np.exp(-np.maximum(0.0, tj - 0.7) / 0.45) * 0.38
    sig_j = jingle + hum
    sig_j = sig_j / max(np.max(np.abs(sig_j)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep38_jingle_sfx.wav", sig_j, np.roll(sig_j, 20))

    # 3. Brass Coin Clink + Grinder Wheel Spin & Metal Spark Burst (1.6s)
    dur_g = 1.6
    ng = int(dur_g * SAMPLE_RATE)
    tg = np.arange(ng, dtype=np.float64) / SAMPLE_RATE
    clink = (
        np.sin(2.0 * np.pi * 2380.0 * tg) + 0.55 * np.sin(2.0 * np.pi * 3590.0 * tg)
    ) * np.exp(-np.maximum(0.0, tg - 0.12) / 0.05) * (tg >= 0.12) * 0.50
    whirr = np.sin(2.0 * np.pi * np.cumsum(90.0 + 210.0 * np.clip((tg - 0.38) / 0.9, 0.0, 1.0)) / SAMPLE_RATE)
    whirr *= np.clip((tg - 0.38) / 0.18, 0.0, 1.0) * np.exp(-np.maximum(0.0, tg - 1.1) / 0.24) * 0.58
    sparks = (
        one_pole_lowpass(rng.normal(0.0, 0.9, ng), 4200.0)
        - one_pole_lowpass(rng.normal(0.0, 0.9, ng), 1400.0)
    ) * np.exp(-((tg - 0.75) ** 2) / (2.0 * 0.22 ** 2)) * 0.42
    sig_g = clink + whirr + sparks
    sig_g = sig_g / max(np.max(np.abs(sig_g)), 1e-6) * 0.85
    write_wav_stereo(AUDIO_OUT_DIR / "ep38_grind_sfx.wav", sig_g, np.roll(sig_g, 18))

    # 4. Eerie Nota Reveal Chord (1.6s)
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
    write_wav_stereo(AUDIO_OUT_DIR / "ep38_reveal_sfx.wav", sig_rev, np.roll(sig_rev, 28))

    # 5. Heavy Iron Deadbolt Slam + Shutdown Drop (1.65s)
    dur_lk = 1.65
    nlk = int(dur_lk * SAMPLE_RATE)
    tlk = np.arange(nlk, dtype=np.float64) / SAMPLE_RATE
    bolt = (
        one_pole_lowpass(rng.normal(0.0, 0.85, nlk), 2900.0) * np.exp(-((tlk - 0.22) ** 2) / (2.0 * 0.04 ** 2)) * 0.58
        + np.sin(2.0 * np.pi * 920.0 * tlk) * np.exp(-np.maximum(0.0, tlk - 0.22) / 0.06) * (tlk >= 0.22) * 0.40
    )
    drop = np.sin(2.0 * np.pi * np.cumsum(310.0 * np.exp(-tlk / 0.42) + 34.0) / SAMPLE_RATE) * np.exp(-tlk / 0.60) * 0.62
    sig_lk = bolt + drop
    sig_lk = sig_lk / max(np.max(np.abs(sig_lk)), 1e-6) * 0.85
    write_wav_stereo(AUDIO_OUT_DIR / "ep38_lock_sfx.wav", sig_lk, np.roll(sig_lk, 24))


async def main() -> None:
    timeline_payload = await generate_narration_and_timeline(
        "ep38", SCENES, AUDIO_OUT_DIR, DATA_OUT_DIR
    )
    scene_map = {s["id"]: s for s in timeline_payload["scenes"]}
    total_frames = int(timeline_payload["totalFrames"])

    s_hook = scene_map["hook"]
    s_grind = scene_map["grinder_inspect"]
    s_rev = scene_map["receipt_reveal"]
    planned_cuts = [
        ("hook_booth", s_hook["startFrame"]),
        ("hook_raka", s_hook["startFrame"] + round(s_hook["durationFrames"] * 0.48)),
        ("booth_warn", scene_map["booth_warn"]["startFrame"]),
        ("grinder_3a_walk", s_grind["startFrame"]),
        ("grinder_3b_macro", s_grind["startFrame"] + round(s_grind["durationFrames"] * 0.50)),
        ("receipt_4a_macro", s_rev["startFrame"]),
        ("receipt_4b_shock", s_rev["startFrame"] + round(s_rev["durationFrames"] * 0.52)),
        ("keeper_voice", scene_map["keeper_voice"]["startFrame"]),
        ("punchline", scene_map["punchline"]["startFrame"]),
    ]
    validate_min_shot_frames(planned_cuts, total_frames, min_frames=45)

    build_ep38_audio_assets(timeline_payload)
    print(
        json.dumps(
            {
                "narrationWav": str(AUDIO_OUT_DIR / "ep38_narration.wav"),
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
