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
        "speaker": "aldi",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+18%",
        "pitch": "-2Hz",
        "text": (
            "Jam dua belas malam di gang pasar tua, ada kios giling kopi bermesin neon hijau. "
            "Cuma beli tiga ribu, kupon di bawah gelasnya berhadiah modal usaha empat puluh juta."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"dua", "belas", "malam", "tua"},
        "goldWords": {"kopi", "tiga", "ribu", "kupon", "empat", "puluh", "juta"},
    },
    {
        "id": "alley_warn",
        "speaker": "tara",
        "voice": "id-ID-GadisNeural",
        "rate": "+21%",
        "pitch": "-2Hz",
        "text": (
            "Jangan pesan kopi di kios itu, Mas. Kios gang ini sudah kosong sejak pemiliknya ambruk karena utang rentenir enam tahun lalu."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"jangan", "kosong", "ambruk", "rentenir"},
        "goldWords": {"kopi", "utang", "enam", "tahun"},
    },
    {
        "id": "mill_inspect",
        "speaker": "aldi",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+18%",
        "pitch": "-2Hz",
        "text": (
            "Karena tabungan sudah menipis akhir bulan, aku tetap membayar tiga ribu dan memutar roda gilingan besi itu. "
            "Tiba-tiba lampu neon berkedip merah dan uap pekat menyembur."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"merah", "pekat", "menyembur"},
        "goldWords": {"tabungan", "tiga", "ribu", "gilingan"},
    },
    {
        "id": "voucher_reveal",
        "speaker": "aldi",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+18%",
        "pitch": "-3Hz",
        "text": (
            "Saat kubalik kupon lembap di meja besi, tanganku langsung gemetar. "
            "Empat puluh juta bukan hadiah undian, melainkan saldo utang almarhum yang dialihkan ke namaku."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"gemetar", "almarhum", "dialihkan"},
        "goldWords": {"kupon", "empat", "puluh", "juta", "saldo"},
    },
    {
        "id": "keeper_voice",
        "speaker": "dealer",
        "voice": "en-AU-WilliamMultilingualNeural",
        "rate": "+12%",
        "pitch": "-9Hz",
        "text": (
            "Kopimu sudah digiling dan kuponnya sah, Nak. Mulai malam ini kamu yang melunasi tagihan sambil menjaga kios ini."
        ),
        "gapAfterMs": 150,
        "endHoldMs": 0,
        "crimsonWords": {"tagihan", "menjaga"},
        "goldWords": {"kopimu", "kuponnya", "sah", "melunasi"},
    },
    {
        "id": "punchline",
        "speaker": "aldi",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+18%",
        "pitch": "-4Hz",
        "text": (
            "Begitu menoleh ke ujung gang, kios kopi dan penjualnya hilang ditelan kabut hijau. "
            "Hanya tersisa gelas dingin di aspal dan papan merah bertuliskan Kopi Aldi Lunas."
        ),
        "gapAfterMs": 0,
        "endHoldMs": 680,
        "crimsonWords": {"hilang", "kabut", "merah", "aldi"},
        "goldWords": {"kopi", "lunas", "papan"},
    },
]


def build_ep42_audio_assets(timeline: dict) -> None:
    dur_sec = float(timeline["totalDurationSec"])
    n = int(np.ceil(dur_sec * SAMPLE_RATE))
    t = np.arange(n, dtype=np.float64) / SAMPLE_RATE
    scenes = {s["id"]: s for s in timeline["scenes"]}

    mill_s = scenes["mill_inspect"]["startSec"]
    rev_s = scenes["voucher_reveal"]["startSec"]
    keep_s = scenes["keeper_voice"]["startSec"]
    punch_s = scenes["punchline"]["startSec"]

    rng = np.random.default_rng(4211)

    # 1. C# Minor Neon 100Hz Fluorescent Hum + Damp Market Alley Air + Drone + Heartbeat + Music Box
    neon_hum = (
        0.095 * np.sin(2.0 * np.pi * 100.0 * t)
        + 0.045 * np.sin(2.0 * np.pi * 200.0 * t)
    ) * (0.78 + 0.22 * np.sin(2.0 * np.pi * 0.45 * t))
    air_l = (
        one_pole_lowpass(rng.normal(0.0, 0.22, n), 1250.0)
        - one_pole_lowpass(rng.normal(0.0, 0.22, n), 210.0)
    ) * 0.42
    air_r = (
        one_pole_lowpass(rng.normal(0.0, 0.22, n), 1250.0)
        - one_pole_lowpass(rng.normal(0.0, 0.22, n), 210.0)
    ) * 0.42

    drone = (
        0.25 * np.sin(2.0 * np.pi * 34.65 * t)  # C#1
        + 0.15 * np.sin(2.0 * np.pi * 51.91 * t)  # G#1
        + 0.08 * np.clip((t - mill_s) / 2.2, 0.2, 1.0) * np.sin(2.0 * np.pi * 82.41 * t)  # E2
    )

    pulse = np.zeros(n, dtype=np.float64)
    bt = 0.50
    period = 60.0 / 69.0
    while bt < dur_sec - 0.85:
        idx = int(bt * SAMPLE_RATE)
        plen = min(int(0.16 * SAMPLE_RATE), n - idx)
        if plen > 0:
            pt = np.arange(plen, dtype=np.float64) / SAMPLE_RATE
            f_curve = 55.0 * np.exp(-pt / 0.032) + 31.0
            ph = 2.0 * np.pi * np.cumsum(f_curve) / SAMPLE_RATE
            thump = np.sin(ph) * np.exp(-pt / 0.055) * (1.0 - np.exp(-pt / 0.004))
            amp = 0.11 if bt < mill_s else (0.24 if bt < punch_s else 0.19)
            pulse[idx : idx + plen] += thump * amp
        bt += period

    left = neon_hum + air_l * 0.22 + drone + pulse
    right = neon_hum + air_r * 0.22 + drone + pulse

    for st, fr, dr, am, pn in [
        (0.45, 554.37, 1.8, 0.10, 0.18),            # C#5
        (mill_s + 0.25, 523.25, 1.7, 0.12, -0.22),  # C5 tense
        (rev_s + 0.25, 415.30, 2.0, 0.14, 0.24),    # G#4
        (keep_s + 0.16, 329.63, 1.9, 0.14, -0.18),  # E4
        (punch_s + 0.25, 277.18, 2.5, 0.16, 0.0),   # C#4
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
    write_wav_stereo(AUDIO_OUT_DIR / "ep42_bgm.wav", left * norm, right * norm)

    # 2. Neon Flicker Buzz + Porcelain Cup Clink Intro (1.7s)
    dur_n = 1.7
    nn = int(dur_n * SAMPLE_RATE)
    tn = np.arange(nn, dtype=np.float64) / SAMPLE_RATE
    flicker = (
        np.sin(2.0 * np.pi * 100.0 * tn) * 0.45 + np.sin(2.0 * np.pi * 300.0 * tn) * 0.20
    ) * (0.4 + 0.6 * ((np.sin(2.0 * np.pi * 9.0 * tn) > 0).astype(np.float64))) * np.exp(-np.maximum(0.0, tn - 0.85) / 0.38)
    clink = (
        np.sin(2.0 * np.pi * 2940.0 * tn) + 0.45 * np.sin(2.0 * np.pi * 4320.0 * tn)
    ) * np.exp(-((tn - 0.38) ** 2) / (2.0 * 0.055 ** 2)) * 0.52
    sig_n = flicker + clink
    sig_n = sig_n / max(np.max(np.abs(sig_n)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep42_neon_sfx.wav", sig_n, np.roll(sig_n, 20))

    # 3. Roasted Bean Grinder Crunch/Whirr + Hot Steam Burst (1.6s)
    dur_m = 1.6
    nm = int(dur_m * SAMPLE_RATE)
    tm = np.arange(nm, dtype=np.float64) / SAMPLE_RATE
    grate = np.sin(2.0 * np.pi * np.cumsum(72.0 + 180.0 * np.clip((tm - 0.24) / 0.85, 0.0, 1.0)) / SAMPLE_RATE)
    grate *= (0.7 + 0.3 * np.sin(2.0 * np.pi * 16.0 * tm)) * np.clip((tm - 0.24) / 0.14, 0.0, 1.0) * np.exp(-np.maximum(0.0, tm - 0.96) / 0.25) * 0.56
    steam = (
        one_pole_lowpass(rng.normal(0.0, 0.9, nm), 4800.0)
        - one_pole_lowpass(rng.normal(0.0, 0.9, nm), 1500.0)
    ) * np.exp(-((tm - 0.82) ** 2) / (2.0 * 0.20 ** 2)) * 0.46
    sig_m = grate + steam
    sig_m = sig_m / max(np.max(np.abs(sig_m)), 1e-6) * 0.85
    write_wav_stereo(AUDIO_OUT_DIR / "ep42_mill_sfx.wav", sig_m, np.roll(sig_m, 18))

    # 4. Eerie Kupon Reveal Minor Chord (1.6s)
    dur_rev = 1.6
    nrev = int(dur_rev * SAMPLE_RATE)
    trev = np.arange(nrev, dtype=np.float64) / SAMPLE_RATE
    sw_env = np.clip(trev / 0.34, 0.0, 1.0) * np.exp(-np.maximum(0.0, trev - 0.80) / 0.36)
    chord = (
        0.46 * np.sin(2.0 * np.pi * 138.59 * trev)  # C#3
        + 0.34 * np.sin(2.0 * np.pi * 164.81 * trev)  # E3
        + 0.24 * np.sin(2.0 * np.pi * 207.65 * trev)  # G#3
    ) * sw_env
    sig_rev = chord / max(np.max(np.abs(chord)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep42_reveal_sfx.wav", sig_rev, np.roll(sig_rev, 28))

    # 5. Steel Cart Clang + Sub Shutdown Drop (1.65s)
    dur_sh = 1.65
    nsh = int(dur_sh * SAMPLE_RATE)
    tsh = np.arange(nsh, dtype=np.float64) / SAMPLE_RATE
    clang = (
        one_pole_lowpass(rng.normal(0.0, 0.85, nsh), 2800.0) * np.exp(-((tsh - 0.20) ** 2) / (2.0 * 0.04 ** 2)) * 0.56
        + np.sin(2.0 * np.pi * 840.0 * tsh) * np.exp(-np.maximum(0.0, tsh - 0.20) / 0.07) * (tsh >= 0.20) * 0.42
    )
    drop = np.sin(2.0 * np.pi * np.cumsum(300.0 * np.exp(-tsh / 0.42) + 33.0) / SAMPLE_RATE) * np.exp(-tsh / 0.60) * 0.62
    sig_sh = clang + drop
    sig_sh = sig_sh / max(np.max(np.abs(sig_sh)), 1e-6) * 0.85
    write_wav_stereo(AUDIO_OUT_DIR / "ep42_shutter_sfx.wav", sig_sh, np.roll(sig_sh, 24))


async def main() -> None:
    timeline_payload = await generate_narration_and_timeline(
        "ep42", SCENES, AUDIO_OUT_DIR, DATA_OUT_DIR
    )
    scene_map = {s["id"]: s for s in timeline_payload["scenes"]}
    total_frames = int(timeline_payload["totalFrames"])

    s_hook = scene_map["hook"]
    s_mill = scene_map["mill_inspect"]
    s_rev = scene_map["voucher_reveal"]
    planned_cuts = [
        ("hook_booth", s_hook["startFrame"]),
        ("hook_aldi", s_hook["startFrame"] + round(s_hook["durationFrames"] * 0.48)),
        ("alley_warn", scene_map["alley_warn"]["startFrame"]),
        ("mill_3a_walk", s_mill["startFrame"]),
        ("mill_3b_macro", s_mill["startFrame"] + round(s_mill["durationFrames"] * 0.50)),
        ("voucher_4a_macro", s_rev["startFrame"]),
        ("voucher_4b_shock", s_rev["startFrame"] + round(s_rev["durationFrames"] * 0.52)),
        ("keeper_voice", scene_map["keeper_voice"]["startFrame"]),
        ("punchline", scene_map["punchline"]["startFrame"]),
    ]
    validate_min_shot_frames(planned_cuts, total_frames, min_frames=45)

    build_ep42_audio_assets(timeline_payload)
    print(
        json.dumps(
            {
                "narrationWav": str(AUDIO_OUT_DIR / "ep42_narration.wav"),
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
