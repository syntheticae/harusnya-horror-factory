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
            "Jam sebelas malam di pinggir jalan hujan, ada lapak tukar uang baru bertarif gila. "
            "Tukar seratus ribu dapat seratus lima puluh ribu, jadi aku langsung berhenti."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"malam", "hujan", "gila"},
        "goldWords": {"seratus", "ribu", "lima", "puluh"},
    },
    {
        "id": "street_warn",
        "speaker": "sari",
        "voice": "id-ID-GadisNeural",
        "rate": "+21%",
        "pitch": "-2Hz",
        "text": (
            "Jangan pernah tukar uang di lapak itu, Mas. Kertasnya dingin bukan cetakan bank."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"jangan", "dingin", "bukan"},
        "goldWords": {"tukar", "uang", "bank"},
    },
    {
        "id": "stand_inspect",
        "speaker": "raka",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+18%",
        "pitch": "-2Hz",
        "text": (
            "Demi untung cepat lima puluh ribu, aku tetap menyerahkan selembar merah ke meja kayu. "
            "Seketika tiga lembar barunya terasa sedingin kain kafan dan lampu berkedip."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"kain", "kafan", "berkedip"},
        "goldWords": {"lima", "puluh", "ribu", "tiga"},
    },
    {
        "id": "note_reveal",
        "speaker": "raka",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+18%",
        "pitch": "-3Hz",
        "text": (
            "Saat kusorot lampu jalan, tanda tangan uang itu berubah menjadi cap merah lunas tukar nama. "
            "Nomor serinya persis tanggal lahirku dan malam ini."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"merah", "lunas", "tukar", "nama"},
        "goldWords": {"tanggal", "lahirku", "malam"},
    },
    {
        "id": "dealer_voice",
        "speaker": "dealer",
        "voice": "en-AU-WilliamMultilingualNeural",
        "rate": "+12%",
        "pitch": "-9Hz",
        "text": (
            "Untung lima puluh ribu sudah masuk dompetmu, Nak. Sekarang giliran kami mengambil selisihnya."
        ),
        "gapAfterMs": 150,
        "endHoldMs": 0,
        "crimsonWords": {"giliran", "kami", "selisihnya"},
        "goldWords": {"lima", "puluh", "ribu", "dompetmu"},
    },
    {
        "id": "punchline",
        "speaker": "raka",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+18%",
        "pitch": "-4Hz",
        "text": (
            "Saat menoleh balik ke pinggir jalan, lapak dan pedagangnya lenyap ditelan hujan. "
            "Uang di tanganku berubah jadi daun kamboja basah, sementara spanduk menyala merah transaksi lunas Raka."
        ),
        "gapAfterMs": 0,
        "endHoldMs": 680,
        "crimsonWords": {"lenyap", "kamboja", "merah", "raka"},
        "goldWords": {"daun", "transaksi", "lunas"},
    },
]


def build_ep26_audio_assets(timeline: dict) -> None:
    dur_sec = float(timeline["totalDurationSec"])
    n = int(np.ceil(dur_sec * SAMPLE_RATE))
    t = np.arange(n, dtype=np.float64) / SAMPLE_RATE
    scenes = {s["id"]: s for s in timeline["scenes"]}

    stand_s = scenes["stand_inspect"]["startSec"]
    rev_s = scenes["note_reveal"]["startSec"]
    deal_s = scenes["dealer_voice"]["startSec"]
    punch_s = scenes["punchline"]["startSec"]

    rng = np.random.default_rng(2606)

    # 1. Roadside Rain Bed + D Minor Tension Drone + Music Box Notes
    rain_l = (
        one_pole_lowpass(rng.normal(0.0, 0.28, n), 2400.0)
        - one_pole_lowpass(rng.normal(0.0, 0.28, n), 360.0)
    ) * (0.72 + 0.28 * np.sin(2.0 * np.pi * 0.25 * t))
    rain_r = (
        one_pole_lowpass(rng.normal(0.0, 0.28, n), 2400.0)
        - one_pole_lowpass(rng.normal(0.0, 0.28, n), 360.0)
    ) * (0.72 + 0.28 * np.cos(2.0 * np.pi * 0.25 * t))

    drone = (
        0.26 * np.sin(2.0 * np.pi * 36.71 * t)  # D1
        + 0.16 * np.sin(2.0 * np.pi * 55.00 * t)  # A1
        + 0.08 * np.clip((t - stand_s) / 2.2, 0.2, 1.0) * np.sin(2.0 * np.pi * 87.31 * t)  # F2
    )

    pulse = np.zeros(n, dtype=np.float64)
    bt = 0.55
    period = 60.0 / 72.0
    while bt < dur_sec - 0.85:
        idx = int(bt * SAMPLE_RATE)
        plen = min(int(0.16 * SAMPLE_RATE), n - idx)
        if plen > 0:
            pt = np.arange(plen, dtype=np.float64) / SAMPLE_RATE
            f_curve = 58.0 * np.exp(-pt / 0.032) + 33.0
            ph = 2.0 * np.pi * np.cumsum(f_curve) / SAMPLE_RATE
            thump = np.sin(ph) * np.exp(-pt / 0.055) * (1.0 - np.exp(-pt / 0.004))
            amp = 0.11 if bt < stand_s else (0.24 if bt < punch_s else 0.19)
            pulse[idx : idx + plen] += thump * amp
        bt += period

    left = rain_l * 0.24 + drone + pulse
    right = rain_r * 0.24 + drone + pulse

    for st, fr, dr, am, pn in [
        (0.40, 587.33, 1.7, 0.10, 0.18),
        (stand_s + 0.30, 523.25, 1.8, 0.12, -0.22),
        (rev_s + 0.25, 440.00, 2.0, 0.14, 0.24),
        (deal_s + 0.15, 349.23, 1.9, 0.14, -0.18),
        (punch_s + 0.25, 293.66, 2.5, 0.16, 0.0),
    ]:
        add_music_box_note(left, right, st, fr, dr, am, pn, detune_hz=1.6)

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
    write_wav_stereo(AUDIO_OUT_DIR / "ep26_bgm.wav", left * norm, right * norm)

    # 2. Roadside Downpour + Passing Car Tire Splash Intro (1.7s)
    dur_r = 1.7
    nr = int(dur_r * SAMPLE_RATE)
    tr = np.arange(nr, dtype=np.float64) / SAMPLE_RATE
    rain_hit = (
        one_pole_lowpass(rng.normal(0.0, 0.9, nr), 2600.0)
        - one_pole_lowpass(rng.normal(0.0, 0.9, nr), 320.0)
    ) * np.clip(tr / 0.22, 0.0, 1.0) * np.exp(-np.maximum(0.0, tr - 0.62) / 0.50)
    tire_pass = (
        one_pole_lowpass(rng.normal(0.0, 0.8, nr), 920.0)
        * np.exp(-((tr - 0.56) ** 2) / (2.0 * 0.19 ** 2))
    )
    sig_r = rain_hit * 0.58 + tire_pass * 0.72
    sig_r = sig_r / max(np.max(np.abs(sig_r)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep26_rain_sfx.wav", sig_r, np.roll(sig_r, 24))

    # 3. Crisp Banknote Snap + Cold Wind Bulb Flicker (1.6s)
    dur_c = 1.6
    nc = int(dur_c * SAMPLE_RATE)
    tc = np.arange(nc, dtype=np.float64) / SAMPLE_RATE
    sig_c = (
        one_pole_lowpass(rng.normal(0.0, 0.45, nc), 1400.0)
        * np.clip(tc / 0.14, 0.0, 1.0)
        * np.exp(-np.maximum(0.0, tc - 0.78) / 0.36)
        * 0.26
    )
    for st_snap, amp_snap in ((0.18, 0.72), (0.36, 0.84), (0.54, 0.95)):
        idx = int(st_snap * SAMPLE_RATE)
        slen = min(int(0.16 * SAMPLE_RATE), nc - idx)
        ts = np.arange(slen, dtype=np.float64) / SAMPLE_RATE
        snap = (
            one_pole_lowpass(rng.normal(0.0, 1.0, slen), 3400.0) * np.exp(-ts / 0.032) * 0.78
            + np.sin(2.0 * np.pi * 620.0 * ts) * np.exp(-ts / 0.045) * 0.28
        )
        sig_c[idx : idx + slen] += snap * amp_snap
    buzz_i = int(0.76 * SAMPLE_RATE)
    tb = np.arange(nc - buzz_i, dtype=np.float64) / SAMPLE_RATE
    buzz = (
        0.38 * np.sin(2.0 * np.pi * 120.0 * tb)
        + 0.28 * np.sin(2.0 * np.pi * 240.0 * tb)
    ) * (0.5 + 0.5 * np.sin(2.0 * np.pi * 19.0 * tb)) * np.exp(-tb / 0.38)
    sig_c[buzz_i:] += buzz
    sig_c = sig_c / max(np.max(np.abs(sig_c)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep26_cash_sfx.wav", sig_c, np.roll(sig_c, 22))

    # 4. Crimson Stamp & Note Reveal Tension Chord (1.6s)
    dur_rev = 1.6
    nrev = int(dur_rev * SAMPLE_RATE)
    trev = np.arange(nrev, dtype=np.float64) / SAMPLE_RATE
    sw_env = np.clip(trev / 0.32, 0.0, 1.0) * np.exp(-np.maximum(0.0, trev - 0.82) / 0.36)
    chord = (
        0.46 * np.sin(2.0 * np.pi * 146.83 * trev)
        + 0.34 * np.sin(2.0 * np.pi * 220.00 * trev)
        + 0.24 * np.sin(2.0 * np.pi * 277.18 * trev)
    ) * sw_env
    sig_rev = chord / max(np.max(np.abs(chord)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep26_reveal_sfx.wav", sig_rev, np.roll(sig_rev, 28))

    # 5. Distant Thunder Rumble + Wet Kamboja Leaf Rustle (1.65s)
    dur_th = 1.65
    nth = int(dur_th * SAMPLE_RATE)
    tth = np.arange(nth, dtype=np.float64) / SAMPLE_RATE
    rumble = one_pole_lowpass(rng.normal(0.0, 1.0, nth), 240.0) * np.clip(tth / 0.14, 0.0, 1.0) * np.exp(-np.maximum(0.0, tth - 0.35) / 0.58)
    rustle = (
        one_pole_lowpass(rng.normal(0.0, 0.7, nth), 3200.0)
        - one_pole_lowpass(rng.normal(0.0, 0.7, nth), 850.0)
    ) * np.clip((tth - 0.42) / 0.15, 0.0, 1.0) * np.exp(-np.maximum(0.0, tth - 0.75) / 0.35) * 0.45
    sig_th = rumble * 0.78 + rustle
    sig_th = sig_th / max(np.max(np.abs(sig_th)), 1e-6) * 0.85
    write_wav_stereo(AUDIO_OUT_DIR / "ep26_thunder_sfx.wav", sig_th, np.roll(sig_th, 26))


async def main() -> None:
    timeline_payload = await generate_narration_and_timeline(
        "ep26", SCENES, AUDIO_OUT_DIR, DATA_OUT_DIR
    )
    scene_map = {s["id"]: s for s in timeline_payload["scenes"]}
    total_frames = int(timeline_payload["totalFrames"])

    s_hook = scene_map["hook"]
    s_stand = scene_map["stand_inspect"]
    s_rev = scene_map["note_reveal"]
    planned_cuts = [
        ("hook_road", s_hook["startFrame"]),
        ("hook_raka", s_hook["startFrame"] + round(s_hook["durationFrames"] * 0.48)),
        ("street_warn", scene_map["street_warn"]["startFrame"]),
        ("stand_3a_pay", s_stand["startFrame"]),
        ("stand_3b_macro", s_stand["startFrame"] + round(s_stand["durationFrames"] * 0.50)),
        ("note_4a_macro", s_rev["startFrame"]),
        ("note_4b_shock", s_rev["startFrame"] + round(s_rev["durationFrames"] * 0.52)),
        ("dealer_voice", scene_map["dealer_voice"]["startFrame"]),
        ("punchline", scene_map["punchline"]["startFrame"]),
    ]
    validate_min_shot_frames(planned_cuts, total_frames, min_frames=45)

    build_ep26_audio_assets(timeline_payload)
    print(
        json.dumps(
            {
                "narrationWav": str(AUDIO_OUT_DIR / "ep26_narration.wav"),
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
