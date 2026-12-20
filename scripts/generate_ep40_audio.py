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
            "Jam dua belas malam di lapangan tua pinggir desa, ada layar tancap menyala perak di bawah sinar bulan. "
            "Tiket masuk cuma lima ribu, siapa yang sanggup menonton sampai habis langsung dibayar dua puluh lima juta tunai."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"malam", "tua", "perak", "bulan"},
        "goldWords": {"tiket", "lima", "ribu", "dua", "puluh", "juta", "tunai"},
    },
    {
        "id": "booth_warn",
        "speaker": "ratna",
        "voice": "id-ID-GadisNeural",
        "rate": "+21%",
        "pitch": "-2Hz",
        "text": (
            "Jangan beli tiket layar tancap itu, Mas. Lapangan ini sudah kosong sejak proyektornya terbakar dua puluh tahun lalu."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"jangan", "kosong", "terbakar", "tahun"},
        "goldWords": {"tiket", "layar", "dua", "puluh"},
    },
    {
        "id": "reel_inspect",
        "speaker": "damar",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+18%",
        "pitch": "-2Hz",
        "text": (
            "Karena butuh uang cepat untuk menutup utang kontrakan bulan ini, aku tetap membeli tiket dan memutar engkol proyektor tua itu. "
            "Seketika sorot lampu berubah merah darah dan gulungan film berputar kencang."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"merah", "darah", "berputar", "kencang"},
        "goldWords": {"uang", "utang", "kontrakan", "tiket"},
    },
    {
        "id": "ticket_reveal",
        "speaker": "damar",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+18%",
        "pitch": "-3Hz",
        "text": (
            "Saat kubaca karcis dingin di tanganku, darahku langsung membeku. "
            "Dua puluh lima juta bukan hadiah penonton setia, melainkan bayaran untuk merekam wajahku menjadi pemeran film itu."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"membeku", "merekam", "wajahku"},
        "goldWords": {"karcis", "dua", "puluh", "lima", "juta", "bayaran"},
    },
    {
        "id": "keeper_voice",
        "speaker": "stranger",
        "voice": "en-AU-WilliamMultilingualNeural",
        "rate": "+12%",
        "pitch": "-9Hz",
        "text": (
            "Karcis baris depanmu sudah disobek dan lunas, Nak. Duduk yang tenang, film malam ini memutar hidupmu selamanya."
        ),
        "gapAfterMs": 150,
        "endHoldMs": 0,
        "crimsonWords": {"memutar", "hidupmu", "selamanya"},
        "goldWords": {"karcis", "baris", "lunas"},
    },
    {
        "id": "punchline",
        "speaker": "damar",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+18%",
        "pitch": "-4Hz",
        "text": (
            "Saat menoleh ke tengah lapangan, layar tancap dan operatornya lenyap ditelan kabut bulan. "
            "Hanya tersisa gulungan pita film dingin di rumput dan papan merah bertuliskan Pemeran Utama Damar."
        ),
        "gapAfterMs": 0,
        "endHoldMs": 680,
        "crimsonWords": {"lenyap", "kabut", "merah", "damar"},
        "goldWords": {"pita", "film", "papan", "utama"},
    },
]


def build_ep40_audio_assets(timeline: dict) -> None:
    dur_sec = float(timeline["totalDurationSec"])
    n = int(np.ceil(dur_sec * SAMPLE_RATE))
    t = np.arange(n, dtype=np.float64) / SAMPLE_RATE
    scenes = {s["id"]: s for s in timeline["scenes"]}

    reel_s = scenes["reel_inspect"]["startSec"]
    rev_s = scenes["ticket_reveal"]["startSec"]
    keep_s = scenes["keeper_voice"]["startSec"]
    punch_s = scenes["punchline"]["startSec"]

    rng = np.random.default_rng(4011)

    # 1. E Minor 35mm Projector Shutter Flutter + Moonlight Field Wind + Music Box + Heartbeat
    shutter_bed = (
        0.07 * np.sin(2.0 * np.pi * 48.0 * t)
        + 0.04 * np.sin(2.0 * np.pi * 96.0 * t)
    ) * (0.7 + 0.3 * np.sin(2.0 * np.pi * 12.0 * t)) * (t < punch_s)
    wind_l = (
        one_pole_lowpass(rng.normal(0.0, 0.22, n), 1200.0)
        - one_pole_lowpass(rng.normal(0.0, 0.22, n), 190.0)
    ) * 0.45
    wind_r = (
        one_pole_lowpass(rng.normal(0.0, 0.22, n), 1200.0)
        - one_pole_lowpass(rng.normal(0.0, 0.22, n), 190.0)
    ) * 0.45

    drone = (
        0.25 * np.sin(2.0 * np.pi * 41.20 * t)  # E1
        + 0.15 * np.sin(2.0 * np.pi * 61.74 * t)  # B1
        + 0.08 * np.clip((t - reel_s) / 2.2, 0.2, 1.0) * np.sin(2.0 * np.pi * 98.00 * t)  # G2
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
            amp = 0.11 if bt < reel_s else (0.24 if bt < punch_s else 0.19)
            pulse[idx : idx + plen] += thump * amp
        bt += period

    left = shutter_bed + wind_l * 0.22 + drone + pulse
    right = shutter_bed + wind_r * 0.22 + drone + pulse

    for st, fr, dr, am, pn in [
        (0.45, 659.25, 1.8, 0.10, 0.18),          # E5
        (reel_s + 0.25, 622.25, 1.7, 0.12, -0.22),  # D#5 tense half-step
        (rev_s + 0.25, 493.88, 2.0, 0.14, 0.24),    # B4
        (keep_s + 0.16, 392.00, 1.9, 0.14, -0.18),  # G4
        (punch_s + 0.25, 329.63, 2.5, 0.16, 0.0),   # E4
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
    write_wav_stereo(AUDIO_OUT_DIR / "ep40_bgm.wav", left * norm, right * norm)

    # 2. 35mm Projector Shutter Click-Whirr Intro (1.7s)
    dur_p = 1.7
    np_len = int(dur_p * SAMPLE_RATE)
    tp = np.arange(np_len, dtype=np.float64) / SAMPLE_RATE
    clicks = (
        one_pole_lowpass(rng.normal(0.0, 0.85, np_len), 3600.0)
        * (0.5 + 0.5 * np.sin(2.0 * np.pi * 18.0 * tp))
        * np.clip(tp / 0.15, 0.0, 1.0)
        * np.exp(-np.maximum(0.0, tp - 0.8) / 0.4)
    ) * 0.56
    lamp_hum = np.sin(2.0 * np.pi * 120.0 * tp) * np.clip(tp / 0.25, 0.0, 1.0) * np.exp(-np.maximum(0.0, tp - 0.7) / 0.45) * 0.40
    sig_p = clicks + lamp_hum
    sig_p = sig_p / max(np.max(np.abs(sig_p)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep40_projector_sfx.wav", sig_p, np.roll(sig_p, 20))

    # 3. Accelerating Film Reel Crank + Arc Crackle (1.6s)
    dur_rl = 1.6
    nrl = int(dur_rl * SAMPLE_RATE)
    trl = np.arange(nrl, dtype=np.float64) / SAMPLE_RATE
    crank = (
        one_pole_lowpass(rng.normal(0.0, 0.8, nrl), 3400.0)
        * np.exp(-((trl - 0.24) ** 2) / (2.0 * 0.09 ** 2))
    ) * 0.52
    spin = np.sin(2.0 * np.pi * np.cumsum(75.0 + 195.0 * np.clip((trl - 0.36) / 0.9, 0.0, 1.0)) / SAMPLE_RATE)
    spin *= np.clip((trl - 0.36) / 0.16, 0.0, 1.0) * np.exp(-np.maximum(0.0, trl - 1.1) / 0.24) * 0.65
    sig_rl = crank + spin
    sig_rl = sig_rl / max(np.max(np.abs(sig_rl)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep40_reel_sfx.wav", sig_rl, np.roll(sig_rl, 18))

    # 4. Eerie Cinema Ticket Reveal Chord (1.6s)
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
    write_wav_stereo(AUDIO_OUT_DIR / "ep40_reveal_sfx.wav", sig_rev, np.roll(sig_rev, 28))

    # 5. Film Strip Snap + Projector Power Shutdown Drop (1.65s)
    dur_sn = 1.65
    nsn = int(dur_sn * SAMPLE_RATE)
    tsn = np.arange(nsn, dtype=np.float64) / SAMPLE_RATE
    snap = one_pole_lowpass(rng.normal(0.0, 0.85, nsn), 4200.0) * np.exp(-((tsn - 0.20) ** 2) / (2.0 * 0.035 ** 2)) * 0.62
    drop = np.sin(2.0 * np.pi * np.cumsum(350.0 * np.exp(-tsn / 0.42) + 36.0) / SAMPLE_RATE) * np.exp(-tsn / 0.60) * 0.62
    sig_sn = snap + drop
    sig_sn = sig_sn / max(np.max(np.abs(sig_sn)), 1e-6) * 0.85
    write_wav_stereo(AUDIO_OUT_DIR / "ep40_snap_sfx.wav", sig_sn, np.roll(sig_sn, 24))


async def main() -> None:
    timeline_payload = await generate_narration_and_timeline(
        "ep40", SCENES, AUDIO_OUT_DIR, DATA_OUT_DIR
    )
    scene_map = {s["id"]: s for s in timeline_payload["scenes"]}
    total_frames = int(timeline_payload["totalFrames"])

    s_hook = scene_map["hook"]
    s_reel = scene_map["reel_inspect"]
    s_rev = scene_map["ticket_reveal"]
    planned_cuts = [
        ("hook_booth", s_hook["startFrame"]),
        ("hook_damar", s_hook["startFrame"] + round(s_hook["durationFrames"] * 0.48)),
        ("booth_warn", scene_map["booth_warn"]["startFrame"]),
        ("reel_3a_walk", s_reel["startFrame"]),
        ("reel_3b_macro", s_reel["startFrame"] + round(s_reel["durationFrames"] * 0.50)),
        ("ticket_4a_macro", s_rev["startFrame"]),
        ("ticket_4b_shock", s_rev["startFrame"] + round(s_rev["durationFrames"] * 0.52)),
        ("keeper_voice", scene_map["keeper_voice"]["startFrame"]),
        ("punchline", scene_map["punchline"]["startFrame"]),
    ]
    validate_min_shot_frames(planned_cuts, total_frames, min_frames=45)

    build_ep40_audio_assets(timeline_payload)
    print(
        json.dumps(
            {
                "narrationWav": str(AUDIO_OUT_DIR / "ep40_narration.wav"),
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
