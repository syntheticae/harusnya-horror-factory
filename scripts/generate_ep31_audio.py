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
            "Jam satu malam di ujung gang hujan, ada konter pulsa tua dengan promo saldo tidak masuk akal. "
            "Isi sepuluh ribu langsung masuk saldo satu juta, jadi aku berhenti."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"malam", "hujan", "tua"},
        "goldWords": {"sepuluh", "ribu", "satu", "juta"},
    },
    {
        "id": "alley_warn",
        "speaker": "nadia",
        "voice": "id-ID-GadisNeural",
        "rate": "+21%",
        "pitch": "-2Hz",
        "text": (
            "Jangan pernah isi saldo di konter gang itu, Mas. Kiosnya sudah kosong sejak lima tahun lalu."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"jangan", "kosong", "lima", "tahun"},
        "goldWords": {"isi", "saldo", "konter"},
    },
    {
        "id": "booth_inspect",
        "speaker": "dimas",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+18%",
        "pitch": "-2Hz",
        "text": (
            "Karena butuh bayar tagihan besok pagi, aku tetap menyerahkan sepuluh ribu dan mengetik nomorku. "
            "Seketika layar konter berkedip merah darah dan struk panjang keluar tanpa henti."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"merah", "darah", "tanpa", "henti"},
        "goldWords": {"tagihan", "sepuluh", "ribu", "struk"},
    },
    {
        "id": "receipt_reveal",
        "speaker": "dimas",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+18%",
        "pitch": "-3Hz",
        "text": (
            "Begitu kubaca struk basah itu, tanganku langsung kaku. "
            "Saldo satu juta bukan berasal dari bank, melainkan penukaran otomatis seluruh sisa hari di kalender hidupku."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"kaku", "penukaran", "sisa", "hidupku"},
        "goldWords": {"saldo", "satu", "juta", "kalender"},
    },
    {
        "id": "keeper_voice",
        "speaker": "dealer",
        "voice": "en-AU-WilliamMultilingualNeural",
        "rate": "+12%",
        "pitch": "-9Hz",
        "text": (
            "Saldo satu jutamu sudah masuk ke akunmu, Nak. Sekarang waktumu resmi berpindah ke kami."
        ),
        "gapAfterMs": 150,
        "endHoldMs": 0,
        "crimsonWords": {"waktumu", "berpindah", "kami"},
        "goldWords": {"saldo", "satu", "jutamu", "resmi"},
    },
    {
        "id": "punchline",
        "speaker": "dimas",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+18%",
        "pitch": "-4Hz",
        "text": (
            "Saat menoleh balik ke depan gang, konter tua dan penjaganya lenyap ditelan hujan malam. "
            "Layar ponselku mati dingin, sementara papan gang menyala merah saldo lunas milik Dimas."
        ),
        "gapAfterMs": 0,
        "endHoldMs": 680,
        "crimsonWords": {"lenyap", "mati", "merah", "dimas"},
        "goldWords": {"saldo", "lunas", "konter"},
    },
]


def build_ep31_audio_assets(timeline: dict) -> None:
    dur_sec = float(timeline["totalDurationSec"])
    n = int(np.ceil(dur_sec * SAMPLE_RATE))
    t = np.arange(n, dtype=np.float64) / SAMPLE_RATE
    scenes = {s["id"]: s for s in timeline["scenes"]}

    booth_s = scenes["booth_inspect"]["startSec"]
    rev_s = scenes["receipt_reveal"]["startSec"]
    keep_s = scenes["keeper_voice"]["startSec"]
    punch_s = scenes["punchline"]["startSec"]

    rng = np.random.default_rng(3111)

    # 1. Alley Rain Downpour + F Minor Neon Drone + Music Box
    rain_l = (
        one_pole_lowpass(rng.normal(0.0, 0.27, n), 2300.0)
        - one_pole_lowpass(rng.normal(0.0, 0.27, n), 340.0)
    ) * (0.70 + 0.30 * np.sin(2.0 * np.pi * 0.24 * t))
    rain_r = (
        one_pole_lowpass(rng.normal(0.0, 0.27, n), 2300.0)
        - one_pole_lowpass(rng.normal(0.0, 0.27, n), 340.0)
    ) * (0.70 + 0.30 * np.cos(2.0 * np.pi * 0.24 * t))

    drone = (
        0.26 * np.sin(2.0 * np.pi * 43.65 * t)  # F1
        + 0.16 * np.sin(2.0 * np.pi * 65.41 * t)  # C2
        + 0.08 * np.clip((t - booth_s) / 2.2, 0.2, 1.0) * np.sin(2.0 * np.pi * 103.83 * t)  # G#2
    )

    pulse = np.zeros(n, dtype=np.float64)
    bt = 0.55
    period = 60.0 / 72.0
    while bt < dur_sec - 0.85:
        idx = int(bt * SAMPLE_RATE)
        plen = min(int(0.16 * SAMPLE_RATE), n - idx)
        if plen > 0:
            pt = np.arange(plen, dtype=np.float64) / SAMPLE_RATE
            f_curve = 57.0 * np.exp(-pt / 0.032) + 33.0
            ph = 2.0 * np.pi * np.cumsum(f_curve) / SAMPLE_RATE
            thump = np.sin(ph) * np.exp(-pt / 0.055) * (1.0 - np.exp(-pt / 0.004))
            amp = 0.11 if bt < booth_s else (0.24 if bt < punch_s else 0.19)
            pulse[idx : idx + plen] += thump * amp
        bt += period

    left = rain_l * 0.23 + drone + pulse
    right = rain_r * 0.23 + drone + pulse

    for st, fr, dr, am, pn in [
        (0.42, 698.46, 1.7, 0.10, 0.18),
        (booth_s + 0.30, 622.25, 1.8, 0.12, -0.22),
        (rev_s + 0.25, 523.25, 2.0, 0.14, 0.24),
        (keep_s + 0.15, 415.30, 1.9, 0.14, -0.18),
        (punch_s + 0.25, 349.23, 2.5, 0.16, 0.0),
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
    write_wav_stereo(AUDIO_OUT_DIR / "ep31_bgm.wav", left * norm, right * norm)

    # 2. Alley Gutter Rain + Flickering Counter Bulb Intro (1.7s)
    dur_r = 1.7
    nr = int(dur_r * SAMPLE_RATE)
    tr = np.arange(nr, dtype=np.float64) / SAMPLE_RATE
    rain_g = (
        one_pole_lowpass(rng.normal(0.0, 0.90, nr), 2500.0)
        - one_pole_lowpass(rng.normal(0.0, 0.90, nr), 310.0)
    ) * np.clip(tr / 0.22, 0.0, 1.0) * np.exp(-np.maximum(0.0, tr - 0.62) / 0.48)
    drip = np.sin(2.0 * np.pi * (860.0 + 380.0 * np.exp(-tr / 0.08)) * tr) * np.exp(-tr / 0.22) * 0.30
    sig_r = rain_g * 0.68 + drip
    sig_r = sig_r / max(np.max(np.abs(sig_r)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep31_rain_sfx.wav", sig_r, np.roll(sig_r, 24))

    # 3. EDC Keypad Beeps + Rapid Thermal Receipt Printer Chatter (1.6s)
    dur_p = 1.6
    np_len = int(dur_p * SAMPLE_RATE)
    tp = np.arange(np_len, dtype=np.float64) / SAMPLE_RATE
    sig_p = np.zeros(np_len, dtype=np.float64)
    for st_k, freq_k in ((0.10, 1720.0), (0.24, 1980.0), (0.38, 1720.0)):
        idx = int(st_k * SAMPLE_RATE)
        blen = min(int(0.08 * SAMPLE_RATE), np_len - idx)
        tb = np.arange(blen, dtype=np.float64) / SAMPLE_RATE
        sig_p[idx : idx + blen] += np.sin(2.0 * np.pi * freq_k * tb) * np.exp(-tb / 0.03) * 0.65
    print_i = int(0.56 * SAMPLE_RATE)
    t_pr = np.arange(np_len - print_i, dtype=np.float64) / SAMPLE_RATE
    chatter = (
        one_pole_lowpass(rng.normal(0.0, 0.85, len(t_pr)), 3600.0)
        * (0.45 + 0.55 * np.sin(2.0 * np.pi * 28.0 * t_pr))
        * np.exp(-np.maximum(0.0, t_pr - 0.68) / 0.26)
        * 0.58
    )
    sig_p[print_i:] += chatter
    sig_p = sig_p / max(np.max(np.abs(sig_p)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep31_printer_sfx.wav", sig_p, np.roll(sig_p, 20))

    # 4. Eerie Neon Receipt Reveal Chord (1.6s)
    dur_rev = 1.6
    nrev = int(dur_rev * SAMPLE_RATE)
    trev = np.arange(nrev, dtype=np.float64) / SAMPLE_RATE
    sw_env = np.clip(trev / 0.34, 0.0, 1.0) * np.exp(-np.maximum(0.0, trev - 0.80) / 0.36)
    chord = (
        0.46 * np.sin(2.0 * np.pi * 174.61 * trev)
        + 0.34 * np.sin(2.0 * np.pi * 261.63 * trev)
        + 0.24 * np.sin(2.0 * np.pi * 311.13 * trev)
    ) * sw_env
    sig_rev = chord / max(np.max(np.abs(chord)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep31_reveal_sfx.wav", sig_rev, np.roll(sig_rev, 28))

    # 5. Phone Screen Die Power-Down + Cold Static Burst (1.65s)
    dur_st = 1.65
    nst = int(dur_st * SAMPLE_RATE)
    tst = np.arange(nst, dtype=np.float64) / SAMPLE_RATE
    drop = np.sin(2.0 * np.pi * np.cumsum(420.0 * np.exp(-tst / 0.45) + 42.0) / SAMPLE_RATE) * np.exp(-tst / 0.65) * 0.62
    burst = one_pole_lowpass(rng.normal(0.0, 0.72, nst), 3400.0) * np.exp(-((tst - 0.28) ** 2) / (2.0 * 0.14 ** 2)) * 0.55
    sig_st = drop + burst
    sig_st = sig_st / max(np.max(np.abs(sig_st)), 1e-6) * 0.85
    write_wav_stereo(AUDIO_OUT_DIR / "ep31_static_sfx.wav", sig_st, np.roll(sig_st, 24))


async def main() -> None:
    timeline_payload = await generate_narration_and_timeline(
        "ep31", SCENES, AUDIO_OUT_DIR, DATA_OUT_DIR
    )
    scene_map = {s["id"]: s for s in timeline_payload["scenes"]}
    total_frames = int(timeline_payload["totalFrames"])

    s_hook = scene_map["hook"]
    s_booth = scene_map["booth_inspect"]
    s_rev = scene_map["receipt_reveal"]
    planned_cuts = [
        ("hook_alley", s_hook["startFrame"]),
        ("hook_dimas", s_hook["startFrame"] + round(s_hook["durationFrames"] * 0.48)),
        ("alley_warn", scene_map["alley_warn"]["startFrame"]),
        ("booth_3a_pay", s_booth["startFrame"]),
        ("booth_3b_macro", s_booth["startFrame"] + round(s_booth["durationFrames"] * 0.50)),
        ("receipt_4a_macro", s_rev["startFrame"]),
        ("receipt_4b_shock", s_rev["startFrame"] + round(s_rev["durationFrames"] * 0.52)),
        ("keeper_voice", scene_map["keeper_voice"]["startFrame"]),
        ("punchline", scene_map["punchline"]["startFrame"]),
    ]
    validate_min_shot_frames(planned_cuts, total_frames, min_frames=45)

    build_ep31_audio_assets(timeline_payload)
    print(
        json.dumps(
            {
                "narrationWav": str(AUDIO_OUT_DIR / "ep31_narration.wav"),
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
