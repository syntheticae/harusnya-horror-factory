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
            "Tengah malam di tengah hujan deras, ada lapak grosir kembang melati buka sendirian. "
            "Modal sepuluh ribu bisa dijual dua juta besok pagi, jadi aku mendekat."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"malam", "hujan", "sendirian"},
        "goldWords": {"sepuluh", "ribu", "dua", "juta"},
    },
    {
        "id": "stall_warn",
        "speaker": "ratna",
        "voice": "id-ID-GadisNeural",
        "rate": "+21%",
        "pitch": "-2Hz",
        "text": (
            "Jangan beli kembang di lapak itu, Mas. Pasar bunga pinggir jalan ini sudah digusur sejak kebakaran lima tahun lalu."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"jangan", "digusur", "kebakaran", "tahun"},
        "goldWords": {"beli", "kembang", "lapak"},
    },
    {
        "id": "basket_inspect",
        "speaker": "dimas",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+18%",
        "pitch": "-2Hz",
        "text": (
            "Demi untung cepat buat menutup utang kartu kredit, aku tetap membayar sepuluh ribu dan mengangkat bakul melati. "
            "Seketika kelopak putih berubah merah darah dan baunya menyengat."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"merah", "darah", "menyengat"},
        "goldWords": {"utang", "kredit", "sepuluh", "ribu"},
    },
    {
        "id": "receipt_reveal",
        "speaker": "dimas",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+18%",
        "pitch": "-3Hz",
        "text": (
            "Begitu kubaca nota basah di bawah bakul, napasku langsung sesak. "
            "Sepuluh ribu bukan modal dagang bunga, melainkan uang muka kembang tabur untuk pemakamanku malam ini."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"sesak", "tabur", "pemakamanku", "malam"},
        "goldWords": {"nota", "sepuluh", "ribu", "modal"},
    },
    {
        "id": "dealer_voice",
        "speaker": "dealer",
        "voice": "en-AU-WilliamMultilingualNeural",
        "rate": "+12%",
        "pitch": "-9Hz",
        "text": (
            "Pesanan kembang tabur sepuluh ribumu sudah lunas, Nak. Wangi melatinya akan menuntunmu pulang ke liang malam ini."
        ),
        "gapAfterMs": 150,
        "endHoldMs": 0,
        "crimsonWords": {"melatinya", "liang", "malam"},
        "goldWords": {"pesanan", "sepuluh", "ribumu", "lunas"},
    },
    {
        "id": "punchline",
        "speaker": "dimas",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+18%",
        "pitch": "-4Hz",
        "text": (
            "Saat menoleh ke pinggir jalan, lapak bunga dan penjualnya lenyap ditelan hujan malam. "
            "Hanya tersisa kelopak melati basah di aspal dan papan merah menyala pesanan lunas milik Dimas."
        ),
        "gapAfterMs": 0,
        "endHoldMs": 680,
        "crimsonWords": {"lenyap", "hujan", "merah", "dimas"},
        "goldWords": {"melati", "pesanan", "papan"},
    },
]


def build_ep36_audio_assets(timeline: dict) -> None:
    dur_sec = float(timeline["totalDurationSec"])
    n = int(np.ceil(dur_sec * SAMPLE_RATE))
    t = np.arange(n, dtype=np.float64) / SAMPLE_RATE
    scenes = {s["id"]: s for s in timeline["scenes"]}

    bask_s = scenes["basket_inspect"]["startSec"]
    rev_s = scenes["receipt_reveal"]["startSec"]
    deal_s = scenes["dealer_voice"]["startSec"]
    punch_s = scenes["punchline"]["startSec"]

    rng = np.random.default_rng(3611)

    # 1. D Minor Steady Rain Bed + Drone + Eerie Javanese-Minor Music Box + Heartbeat
    rain_l = (
        one_pole_lowpass(rng.normal(0.0, 0.28, n), 2400.0)
        - one_pole_lowpass(rng.normal(0.0, 0.28, n), 320.0)
    ) * (0.74 + 0.26 * np.sin(2.0 * np.pi * 0.17 * t))
    rain_r = (
        one_pole_lowpass(rng.normal(0.0, 0.28, n), 2400.0)
        - one_pole_lowpass(rng.normal(0.0, 0.28, n), 320.0)
    ) * (0.74 + 0.26 * np.cos(2.0 * np.pi * 0.17 * t))

    drone = (
        0.25 * np.sin(2.0 * np.pi * 36.71 * t)  # D1
        + 0.15 * np.sin(2.0 * np.pi * 55.00 * t)  # A1
        + 0.08 * np.clip((t - bask_s) / 2.2, 0.2, 1.0) * np.sin(2.0 * np.pi * 87.31 * t)  # F2
    )

    pulse = np.zeros(n, dtype=np.float64)
    bt = 0.55
    period = 60.0 / 72.0
    while bt < dur_sec - 0.85:
        idx = int(bt * SAMPLE_RATE)
        plen = min(int(0.16 * SAMPLE_RATE), n - idx)
        if plen > 0:
            pt = np.arange(plen, dtype=np.float64) / SAMPLE_RATE
            f_curve = 56.0 * np.exp(-pt / 0.032) + 34.0
            ph = 2.0 * np.pi * np.cumsum(f_curve) / SAMPLE_RATE
            thump = np.sin(ph) * np.exp(-pt / 0.055) * (1.0 - np.exp(-pt / 0.004))
            amp = 0.11 if bt < bask_s else (0.24 if bt < punch_s else 0.19)
            pulse[idx : idx + plen] += thump * amp
        bt += period

    left = rain_l * 0.23 + drone + pulse
    right = rain_r * 0.23 + drone + pulse

    for st, fr, dr, am, pn in [
        (0.45, 587.33, 1.8, 0.10, 0.18),        # D5
        (bask_s + 0.25, 554.37, 1.7, 0.12, -0.22),  # C#5 eerie half-step
        (rev_s + 0.25, 440.00, 2.0, 0.14, 0.24),    # A4
        (deal_s + 0.16, 349.23, 1.9, 0.14, -0.18),  # F4
        (punch_s + 0.25, 293.66, 2.5, 0.16, 0.0),   # D4
    ]:
        add_music_box_note(left, right, st, fr, dr, am, pn, detune_hz=2.1)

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
    write_wav_stereo(AUDIO_OUT_DIR / "ep36_bgm.wav", left * norm, right * norm)

    # 2. Heavy Rain + Stall Tarp Patter Intro (1.7s)
    dur_r = 1.7
    nr = int(dur_r * SAMPLE_RATE)
    tr = np.arange(nr, dtype=np.float64) / SAMPLE_RATE
    patter = (
        one_pole_lowpass(rng.normal(0.0, 0.88, nr), 2600.0)
        - one_pole_lowpass(rng.normal(0.0, 0.88, nr), 350.0)
    ) * np.clip(tr / 0.22, 0.0, 1.0) * np.exp(-np.maximum(0.0, tr - 0.62) / 0.44)
    sig_r = patter / max(np.max(np.abs(patter)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep36_rain_sfx.wav", sig_r, np.roll(sig_r, 20))

    # 3. Wicker Basket Creak + Damp Floral Squelch/Hiss (1.6s)
    dur_b = 1.6
    nb = int(dur_b * SAMPLE_RATE)
    tb = np.arange(nb, dtype=np.float64) / SAMPLE_RATE
    creak = (
        np.sin(2.0 * np.pi * (240.0 + 95.0 * np.sin(2.0 * np.pi * 6.5 * tb)) * tb)
        * np.exp(-((tb - 0.30) ** 2) / (2.0 * 0.11 ** 2))
        * 0.52
    )
    hiss = one_pole_lowpass(rng.normal(0.0, 0.65, nb), 2200.0) * np.exp(-((tb - 0.85) ** 2) / (2.0 * 0.20 ** 2)) * 0.56
    sig_b = creak + hiss
    sig_b = sig_b / max(np.max(np.abs(sig_b)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep36_basket_sfx.wav", sig_b, np.roll(sig_b, 18))

    # 4. Eerie Receipt Reveal Chord (1.6s)
    dur_rev = 1.6
    nrev = int(dur_rev * SAMPLE_RATE)
    trev = np.arange(nrev, dtype=np.float64) / SAMPLE_RATE
    sw_env = np.clip(trev / 0.34, 0.0, 1.0) * np.exp(-np.maximum(0.0, trev - 0.80) / 0.36)
    chord = (
        0.46 * np.sin(2.0 * np.pi * 146.83 * trev)  # D3
        + 0.34 * np.sin(2.0 * np.pi * 220.00 * trev)  # A3
        + 0.24 * np.sin(2.0 * np.pi * 261.63 * trev)  # C4
    ) * sw_env
    sig_rev = chord / max(np.max(np.abs(chord)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep36_reveal_sfx.wav", sig_rev, np.roll(sig_rev, 28))

    # 5. Distant Thunder Rumble + Rain Swell (1.65s)
    dur_th = 1.65
    nth = int(dur_th * SAMPLE_RATE)
    tth = np.arange(nth, dtype=np.float64) / SAMPLE_RATE
    rumble = one_pole_lowpass(rng.normal(0.0, 0.85, nth), 190.0) * np.exp(-np.maximum(0.0, tth - 0.18) / 0.52) * 0.72
    drop = np.sin(2.0 * np.pi * np.cumsum(310.0 * np.exp(-tth / 0.45) + 36.0) / SAMPLE_RATE) * np.exp(-tth / 0.62) * 0.56
    sig_th = rumble + drop
    sig_th = sig_th / max(np.max(np.abs(sig_th)), 1e-6) * 0.85
    write_wav_stereo(AUDIO_OUT_DIR / "ep36_thunder_sfx.wav", sig_th, np.roll(sig_th, 24))


async def main() -> None:
    timeline_payload = await generate_narration_and_timeline(
        "ep36", SCENES, AUDIO_OUT_DIR, DATA_OUT_DIR
    )
    scene_map = {s["id"]: s for s in timeline_payload["scenes"]}
    total_frames = int(timeline_payload["totalFrames"])

    s_hook = scene_map["hook"]
    s_bask = scene_map["basket_inspect"]
    s_rev = scene_map["receipt_reveal"]
    planned_cuts = [
        ("hook_stall", s_hook["startFrame"]),
        ("hook_dimas", s_hook["startFrame"] + round(s_hook["durationFrames"] * 0.48)),
        ("stall_warn", scene_map["stall_warn"]["startFrame"]),
        ("basket_3a_walk", s_bask["startFrame"]),
        ("basket_3b_macro", s_bask["startFrame"] + round(s_bask["durationFrames"] * 0.50)),
        ("receipt_4a_macro", s_rev["startFrame"]),
        ("receipt_4b_shock", s_rev["startFrame"] + round(s_rev["durationFrames"] * 0.52)),
        ("dealer_voice", scene_map["dealer_voice"]["startFrame"]),
        ("punchline", scene_map["punchline"]["startFrame"]),
    ]
    validate_min_shot_frames(planned_cuts, total_frames, min_frames=45)

    build_ep36_audio_assets(timeline_payload)
    print(
        json.dumps(
            {
                "narrationWav": str(AUDIO_OUT_DIR / "ep36_narration.wav"),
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
