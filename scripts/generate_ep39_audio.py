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
        "speaker": "bagas",
        "voice": "en-US-AndrewMultilingualNeural",
        "rate": "+18%",
        "pitch": "-3Hz",
        "text": (
            "Menjelang maghrib di pinggir rawa desa, ada lapak pemancingan galatama dengan papan hadiah menyala ungu. "
            "Tiket masuk cuma dua puluh ribu, kalau berhasil menarik ikan emas langsung cair lima puluh juta tunai."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"maghrib", "rawa", "ungu"},
        "goldWords": {"galatama", "dua", "puluh", "ribu", "lima", "juta", "tunai"},
    },
    {
        "id": "pier_warn",
        "speaker": "nadia",
        "voice": "id-ID-GadisNeural",
        "rate": "+21%",
        "pitch": "-1Hz",
        "text": (
            "Jangan lempar kail ke kolam itu, Mas. Pemancingan di ujung rawa ini sudah kosong sejak pemiliknya tenggelam lima tahun lalu."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"jangan", "kosong", "tenggelam", "tahun"},
        "goldWords": {"kail", "kolam", "lima"},
    },
    {
        "id": "reel_inspect",
        "speaker": "bagas",
        "voice": "en-US-AndrewMultilingualNeural",
        "rate": "+18%",
        "pitch": "-3Hz",
        "text": (
            "Karena terdesak biaya kuliah adik yang jatuh tempo besok, aku tetap membeli kupon dan memutar gulungan pancing itu. "
            "Seketika air kolam memerah darah dan senar pancing tertarik keras ke dasar."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"memerah", "darah", "tertarik", "dasar"},
        "goldWords": {"biaya", "kuliah", "kupon", "pancing"},
    },
    {
        "id": "coupon_reveal",
        "speaker": "bagas",
        "voice": "en-US-AndrewMultilingualNeural",
        "rate": "+18%",
        "pitch": "-4Hz",
        "text": (
            "Saat kubaca kupon basah di meja saung, tanganku langsung gemetar. "
            "Lima puluh juta bukan hadiah jackpot ikan emas, melainkan upah memancing nyawaku masuk ke dasar kolam."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"gemetar", "nyawaku", "dasar"},
        "goldWords": {"kupon", "lima", "puluh", "juta", "jackpot", "upah"},
    },
    {
        "id": "keeper_voice",
        "speaker": "scammer",
        "voice": "en-AU-WilliamMultilingualNeural",
        "rate": "+11%",
        "pitch": "-9Hz",
        "text": (
            "Kailmu sudah menyangkut dan hadiah lima puluh jutamu sah, Nak. Sekarang giliranmu menggantikan umpan di kolam ini selamanya."
        ),
        "gapAfterMs": 150,
        "endHoldMs": 0,
        "crimsonWords": {"giliranmu", "umpan", "selamanya"},
        "goldWords": {"kailmu", "lima", "puluh", "jutamu", "sah"},
    },
    {
        "id": "punchline",
        "speaker": "bagas",
        "voice": "en-US-AndrewMultilingualNeural",
        "rate": "+18%",
        "pitch": "-4Hz",
        "text": (
            "Saat menoleh ke pinggir rawa, saung galatama dan mandornya lenyap ditelan gelap senja. "
            "Hanya tersisa pelampung merah di lumpur dan papan menyala Jackpot Lunas milik Bagas."
        ),
        "gapAfterMs": 0,
        "endHoldMs": 680,
        "crimsonWords": {"lenyap", "gelap", "merah", "bagas"},
        "goldWords": {"pelampung", "jackpot", "lunas"},
    },
]


def build_ep39_audio_assets(timeline: dict) -> None:
    dur_sec = float(timeline["totalDurationSec"])
    n = int(np.ceil(dur_sec * SAMPLE_RATE))
    t = np.arange(n, dtype=np.float64) / SAMPLE_RATE
    scenes = {s["id"]: s for s in timeline["scenes"]}

    reel_s = scenes["reel_inspect"]["startSec"]
    rev_s = scenes["coupon_reveal"]["startSec"]
    keep_s = scenes["keeper_voice"]["startSec"]
    punch_s = scenes["punchline"]["startSec"]

    rng = np.random.default_rng(3911)

    # 1. C Minor Marsh Dusk Crickets/Water Ripple Bed + Sub Drone + Eerie Music Box + Heartbeat
    cricket_pulse = (
        0.5 + 0.5 * np.sin(2.0 * np.pi * 2.1 * t)
    ) * (0.04 * np.sin(2.0 * np.pi * 3850.0 * t)) * (t < punch_s)
    water_l = (
        one_pole_lowpass(rng.normal(0.0, 0.24, n), 980.0)
        - one_pole_lowpass(rng.normal(0.0, 0.24, n), 180.0)
    ) * 0.45
    water_r = (
        one_pole_lowpass(rng.normal(0.0, 0.24, n), 980.0)
        - one_pole_lowpass(rng.normal(0.0, 0.24, n), 180.0)
    ) * 0.45

    drone = (
        0.26 * np.sin(2.0 * np.pi * 32.70 * t)  # C1
        + 0.15 * np.sin(2.0 * np.pi * 49.00 * t)  # G1
        + 0.08 * np.clip((t - reel_s) / 2.2, 0.2, 1.0) * np.sin(2.0 * np.pi * 77.78 * t)  # Eb2
    )

    pulse = np.zeros(n, dtype=np.float64)
    bt = 0.50
    period = 60.0 / 69.0
    while bt < dur_sec - 0.85:
        idx = int(bt * SAMPLE_RATE)
        plen = min(int(0.16 * SAMPLE_RATE), n - idx)
        if plen > 0:
            pt = np.arange(plen, dtype=np.float64) / SAMPLE_RATE
            f_curve = 57.0 * np.exp(-pt / 0.032) + 31.0
            ph = 2.0 * np.pi * np.cumsum(f_curve) / SAMPLE_RATE
            thump = np.sin(ph) * np.exp(-pt / 0.055) * (1.0 - np.exp(-pt / 0.004))
            amp = 0.11 if bt < reel_s else (0.24 if bt < punch_s else 0.19)
            pulse[idx : idx + plen] += thump * amp
        bt += period

    left = cricket_pulse + water_l * 0.24 + drone + pulse
    right = cricket_pulse + water_r * 0.24 + drone + pulse

    for st, fr, dr, am, pn in [
        (0.45, 523.25, 1.8, 0.10, 0.18),          # C5
        (reel_s + 0.25, 493.88, 1.7, 0.12, -0.22),  # B4 tense half-step
        (rev_s + 0.25, 392.00, 2.0, 0.14, 0.24),    # G4
        (keep_s + 0.16, 311.13, 1.9, 0.14, -0.18),  # Eb4
        (punch_s + 0.25, 261.63, 2.5, 0.16, 0.0),   # C4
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
    write_wav_stereo(AUDIO_OUT_DIR / "ep39_bgm.wav", left * norm, right * norm)

    # 2. Dusk Marsh Splash + Lantern Hum Intro (1.7s)
    dur_sp = 1.7
    nsp = int(dur_sp * SAMPLE_RATE)
    tsp = np.arange(nsp, dtype=np.float64) / SAMPLE_RATE
    splash = (
        one_pole_lowpass(rng.normal(0.0, 0.85, nsp), 1800.0)
        * (np.exp(-((tsp - 0.24) ** 2) / (2.0 * 0.11 ** 2)) + 0.55 * np.exp(-((tsp - 0.55) ** 2) / (2.0 * 0.14 ** 2)))
    ) * 0.60
    plop = np.sin(2.0 * np.pi * (420.0 + 260.0 * np.exp(-tsp / 0.08)) * tsp) * np.exp(-((tsp - 0.22) ** 2) / (2.0 * 0.04 ** 2)) * 0.42
    sig_sp = splash + plop
    sig_sp = sig_sp / max(np.max(np.abs(sig_sp)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep39_splash_sfx.wav", sig_sp, np.roll(sig_sp, 22))

    # 3. Fishing Reel Ratchet Zing + Tight Line Snap (1.6s)
    dur_rl = 1.6
    nrl = int(dur_rl * SAMPLE_RATE)
    trl = np.arange(nrl, dtype=np.float64) / SAMPLE_RATE
    ratchet = (
        one_pole_lowpass(rng.normal(0.0, 0.75, nrl), 3400.0)
        * (0.5 + 0.5 * np.sin(2.0 * np.pi * 24.0 * trl))
        * np.clip((trl - 0.18) / 0.15, 0.0, 1.0)
        * np.exp(-np.maximum(0.0, trl - 0.95) / 0.25)
    ) * 0.62
    zing = np.sin(2.0 * np.pi * np.cumsum(110.0 + 240.0 * np.clip((trl - 0.22) / 0.85, 0.0, 1.0)) / SAMPLE_RATE)
    zing *= np.clip((trl - 0.22) / 0.14, 0.0, 1.0) * np.exp(-np.maximum(0.0, trl - 1.0) / 0.22) * 0.52
    sig_rl = ratchet + zing
    sig_rl = sig_rl / max(np.max(np.abs(sig_rl)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep39_reel_sfx.wav", sig_rl, np.roll(sig_rl, 18))

    # 4. Eerie Wet Coupon Reveal Chord (1.6s)
    dur_rev = 1.6
    nrev = int(dur_rev * SAMPLE_RATE)
    trev = np.arange(nrev, dtype=np.float64) / SAMPLE_RATE
    sw_env = np.clip(trev / 0.34, 0.0, 1.0) * np.exp(-np.maximum(0.0, trev - 0.80) / 0.36)
    chord = (
        0.46 * np.sin(2.0 * np.pi * 130.81 * trev)  # C3
        + 0.34 * np.sin(2.0 * np.pi * 155.56 * trev)  # Eb3
        + 0.24 * np.sin(2.0 * np.pi * 196.00 * trev)  # G3
    ) * sw_env
    sig_rev = chord / max(np.max(np.abs(chord)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep39_reveal_sfx.wav", sig_rev, np.roll(sig_rev, 28))

    # 5. Deep Underwater Plunge Drop (1.65s)
    dur_pl = 1.65
    npl = int(dur_pl * SAMPLE_RATE)
    tpl = np.arange(npl, dtype=np.float64) / SAMPLE_RATE
    wash = one_pole_lowpass(rng.normal(0.0, 0.85, npl), 1400.0) * np.exp(-((tpl - 0.26) ** 2) / (2.0 * 0.14 ** 2)) * 0.58
    drop = np.sin(2.0 * np.pi * np.cumsum(340.0 * np.exp(-tpl / 0.44) + 32.0) / SAMPLE_RATE) * np.exp(-tpl / 0.62) * 0.64
    sig_pl = wash + drop
    sig_pl = sig_pl / max(np.max(np.abs(sig_pl)), 1e-6) * 0.85
    write_wav_stereo(AUDIO_OUT_DIR / "ep39_plunge_sfx.wav", sig_pl, np.roll(sig_pl, 24))


async def main() -> None:
    timeline_payload = await generate_narration_and_timeline(
        "ep39", SCENES, AUDIO_OUT_DIR, DATA_OUT_DIR
    )
    scene_map = {s["id"]: s for s in timeline_payload["scenes"]}
    total_frames = int(timeline_payload["totalFrames"])

    s_hook = scene_map["hook"]
    s_reel = scene_map["reel_inspect"]
    s_rev = scene_map["coupon_reveal"]
    planned_cuts = [
        ("hook_pier", s_hook["startFrame"]),
        ("hook_bagas", s_hook["startFrame"] + round(s_hook["durationFrames"] * 0.48)),
        ("pier_warn", scene_map["pier_warn"]["startFrame"]),
        ("reel_3a_walk", s_reel["startFrame"]),
        ("reel_3b_macro", s_reel["startFrame"] + round(s_reel["durationFrames"] * 0.50)),
        ("coupon_4a_macro", s_rev["startFrame"]),
        ("coupon_4b_shock", s_rev["startFrame"] + round(s_rev["durationFrames"] * 0.52)),
        ("keeper_voice", scene_map["keeper_voice"]["startFrame"]),
        ("punchline", scene_map["punchline"]["startFrame"]),
    ]
    validate_min_shot_frames(planned_cuts, total_frames, min_frames=45)

    build_ep39_audio_assets(timeline_payload)
    print(
        json.dumps(
            {
                "narrationWav": str(AUDIO_OUT_DIR / "ep39_narration.wav"),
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
