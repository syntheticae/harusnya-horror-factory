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
            "Di bawah gedung tua kosong, gerbang parkir basement menyala dengan papan gratis "
            "dua puluh empat jam. Demi hemat lima belas ribu per jam, aku masuk tengah malam."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"kosong", "gratis", "tengah", "malam"},
        "goldWords": {"parkir", "lima", "belas", "ribu"},
    },
    {
        "id": "commuter_warn",
        "speaker": "nadia",
        "voice": "id-ID-GadisNeural",
        "rate": "+20%",
        "pitch": "-2Hz",
        "text": (
            "Jangan diambil, Mas. Tiga mobil yang parkir minggu lalu belum pernah keluar dari bawah."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"jangan", "belum", "keluar"},
        "goldWords": {"tiga", "mobil"},
    },
    {
        "id": "dispenser_inspect",
        "speaker": "dimas",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+18%",
        "pitch": "-2Hz",
        "text": (
            "Karena mesinnya hijau menyala, aku menekan tombol karcis tepat jam dua belas kurang "
            "dua. Seketika layar nol rupiah berkedip merah dan palang besi mengunci jalan."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"merah", "mengunci"},
        "goldWords": {"nol", "rupiah", "karcis", "dua", "belas"},
    },
    {
        "id": "ticket_reveal",
        "speaker": "dimas",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+18%",
        "pitch": "-3Hz",
        "text": (
            "Saat karcis kubaca di bawah neon, tarifnya memang nol rupiah. Tapi di bawah tertulis "
            "denda lewat tengah malam satu pengemudi dengan sisa kuota keluar nol."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"denda", "satu", "pengemudi", "nol"},
        "goldWords": {"karcis", "tarifnya", "rupiah", "kuota"},
    },
    {
        "id": "guard_voice",
        "speaker": "boss",
        "voice": "en-AU-WilliamMultilingualNeural",
        "rate": "+12%",
        "pitch": "-8Hz",
        "text": (
            "Parkir di sini memang nol rupiah, Nak. Tapi lewat tengah malam bayarnya bukan pakai uang."
        ),
        "gapAfterMs": 150,
        "endHoldMs": 0,
        "crimsonWords": {"tengah", "malam", "uang"},
        "goldWords": {"nol", "rupiah"},
    },
    {
        "id": "punchline",
        "speaker": "dimas",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+18%",
        "pitch": "-4Hz",
        "text": (
            "Begitu menoleh ke pos loket, penjaganya lenyap ditelan kabut beton. Papan atas menyala "
            "merah gerbang terkunci lunas Dimas, sementara mesin terus mencetak struk baru."
        ),
        "gapAfterMs": 0,
        "endHoldMs": 680,
        "crimsonWords": {"lenyap", "merah", "terkunci", "dimas"},
        "goldWords": {"lunas", "mesin", "struk"},
    },
]


def build_ep23_audio_assets(timeline: dict) -> None:
    dur_sec = float(timeline["totalDurationSec"])
    n = int(np.ceil(dur_sec * SAMPLE_RATE))
    t = np.arange(n, dtype=np.float64) / SAMPLE_RATE
    scenes = {s["id"]: s for s in timeline["scenes"]}

    disp_s = scenes["dispenser_inspect"]["startSec"]
    rev_s = scenes["ticket_reveal"]["startSec"]
    guard_s = scenes["guard_voice"]["startSec"]
    punch_s = scenes["punchline"]["startSec"]

    rng = np.random.default_rng(2303)

    # 1. Fluorescent 60Hz/120Hz basement hum + F# minor sub drone + haunting music box notes
    hum_noise = one_pole_lowpass(rng.normal(0.0, 0.22, n), 1100.0) - one_pole_lowpass(
        rng.normal(0.0, 0.22, n), 190.0
    )
    hum_tone = (
        0.045 * np.sin(2.0 * np.pi * 120.0 * t)
        + 0.025 * np.sin(2.0 * np.pi * 240.0 * t)
    )
    drone = (
        0.26 * np.sin(2.0 * np.pi * 46.25 * t)  # F#1
        + 0.16 * np.sin(2.0 * np.pi * 69.30 * t)  # C#2
        + 0.08 * np.clip((t - disp_s) / 2.2, 0.2, 1.0) * np.sin(2.0 * np.pi * 110.0 * t)
    )

    pulse = np.zeros(n, dtype=np.float64)
    bt = 0.55
    period = 60.0 / 74.0
    while bt < dur_sec - 0.85:
        idx = int(bt * SAMPLE_RATE)
        plen = min(int(0.16 * SAMPLE_RATE), n - idx)
        if plen > 0:
            pt = np.arange(plen, dtype=np.float64) / SAMPLE_RATE
            f_curve = 58.0 * np.exp(-pt / 0.032) + 33.0
            ph = 2.0 * np.pi * np.cumsum(f_curve) / SAMPLE_RATE
            thump = np.sin(ph) * np.exp(-pt / 0.055) * (1.0 - np.exp(-pt / 0.004))
            amp = 0.11 if bt < disp_s else (0.24 if bt < punch_s else 0.19)
            pulse[idx : idx + plen] += thump * amp
        bt += period

    left = hum_noise * 0.20 + hum_tone + drone + pulse
    right = np.roll(hum_noise, 32) * 0.20 + hum_tone + drone + pulse

    for st, fr, dr, am, pn in [
        (0.42, 739.99, 1.6, 0.10, 0.18),
        (disp_s + 0.35, 554.37, 1.9, 0.12, -0.22),
        (rev_s + 0.25, 440.00, 2.0, 0.14, 0.24),
        (guard_s + 0.15, 369.99, 1.9, 0.14, -0.18),
        (punch_s + 0.25, 277.18, 2.5, 0.16, 0.0),
    ]:
        add_music_box_note(left, right, st, fr, dr, am, pn, detune_hz=1.8)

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
    write_wav_stereo(AUDIO_OUT_DIR / "ep23_bgm.wav", left * norm, right * norm)

    # 2. Fluorescent Neon Buzz + Concrete Vent Wind Intro (1.7s)
    dur_n = 1.7
    nn = int(dur_n * SAMPLE_RATE)
    tn = np.arange(nn, dtype=np.float64) / SAMPLE_RATE
    buzz = (
        0.34 * np.sin(2.0 * np.pi * 120.0 * tn)
        + 0.22 * np.sin(2.0 * np.pi * 240.0 * tn)
        + 0.12 * np.sin(2.0 * np.pi * 360.0 * tn)
    ) * (0.6 + 0.4 * np.sin(2.0 * np.pi * 14.0 * tn) * np.exp(-tn / 0.9))
    vent = (
        one_pole_lowpass(rng.normal(0.0, 0.8, nn), 1200.0)
        - one_pole_lowpass(rng.normal(0.0, 0.8, nn), 220.0)
    ) * np.clip(tn / 0.2, 0.0, 1.0) * np.exp(-np.maximum(0.0, tn - 0.5) / 0.5)
    sig_n = buzz * 0.42 + vent * 0.55
    sig_n = sig_n / max(np.max(np.abs(sig_n)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep23_neon_sfx.wav", sig_n, np.roll(sig_n, 24))

    # 3. Hydraulic Steel Barrier Clang + Red LED Beep (1.6s)
    dur_g = 1.6
    ng = int(dur_g * SAMPLE_RATE)
    tg = np.arange(ng, dtype=np.float64) / SAMPLE_RATE
    beep = (
        np.sin(2.0 * np.pi * 1320.0 * tg) * np.exp(-tg / 0.14) * 0.45
    )
    clang_i = int(0.32 * SAMPLE_RATE)
    tc = np.arange(ng - clang_i, dtype=np.float64) / SAMPLE_RATE
    clang = (
        0.65 * np.sin(2.0 * np.pi * 148.0 * tc) * np.exp(-tc / 0.34)
        + 0.40 * np.sin(2.0 * np.pi * 412.0 * tc) * np.exp(-tc / 0.18)
        + 0.35 * np.sin(2.0 * np.pi * np.cumsum(42.0 + 75.0 * np.exp(-tc / 0.07)) / SAMPLE_RATE) * np.exp(-tc / 0.42)
    )
    sig_g = beep.copy()
    sig_g[clang_i:] += clang * 0.85
    sig_g = sig_g / max(np.max(np.abs(sig_g)), 1e-6) * 0.85
    write_wav_stereo(AUDIO_OUT_DIR / "ep23_gate_sfx.wav", sig_g, np.roll(sig_g, 20))

    # 4. Ticket Reveal Tense Chord Swell (1.6s)
    dur_r = 1.6
    nr = int(dur_r * SAMPLE_RATE)
    tr = np.arange(nr, dtype=np.float64) / SAMPLE_RATE
    sw_env = np.clip(tr / 0.34, 0.0, 1.0) * np.exp(-np.maximum(0.0, tr - 0.80) / 0.36)
    chord = (
        0.46 * np.sin(2.0 * np.pi * 146.83 * tr)
        + 0.34 * np.sin(2.0 * np.pi * 220.00 * tr)
        + 0.24 * np.sin(2.0 * np.pi * 277.18 * tr)
    ) * sw_env
    sig_r = chord / max(np.max(np.abs(chord)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep23_reveal_sfx.wav", sig_r, np.roll(sig_r, 28))

    # 5. Endless Rapid Thermal Ticket Printer Burst + Cold Draft (1.65s)
    dur_p = 1.65
    np_len = int(dur_p * SAMPLE_RATE)
    tp = np.arange(np_len, dtype=np.float64) / SAMPLE_RATE
    sig_p = (
        one_pole_lowpass(rng.normal(0.0, 0.45, np_len), 1800.0)
        * np.clip(tp / 0.14, 0.0, 1.0)
        * np.exp(-np.maximum(0.0, tp - 1.0) / 0.28)
        * 0.32
    )
    for st_p in (0.12, 0.34, 0.56, 0.78, 1.00, 1.22):
        idx = int(st_p * SAMPLE_RATE)
        blen = min(int(0.14 * SAMPLE_RATE), np_len - idx)
        tb = np.arange(blen, dtype=np.float64) / SAMPLE_RATE
        chirp = (
            0.55 * np.sin(2.0 * np.pi * 1760.0 * tb) * np.exp(-tb / 0.032)
            + 0.45 * one_pole_lowpass(rng.normal(0.0, 1.0, blen), 4200.0) * np.exp(-tb / 0.055)
        )
        sig_p[idx : idx + blen] += chirp * 0.75
    sig_p = sig_p / max(np.max(np.abs(sig_p)), 1e-6) * 0.85
    write_wav_stereo(AUDIO_OUT_DIR / "ep23_printer_sfx.wav", sig_p, np.roll(sig_p, 22))


async def main() -> None:
    timeline_payload = await generate_narration_and_timeline(
        "ep23", SCENES, AUDIO_OUT_DIR, DATA_OUT_DIR
    )
    scene_map = {s["id"]: s for s in timeline_payload["scenes"]}
    total_frames = int(timeline_payload["totalFrames"])

    s_hook = scene_map["hook"]
    s_disp = scene_map["dispenser_inspect"]
    s_rev = scene_map["ticket_reveal"]
    planned_cuts = [
        ("hook_gantry", s_hook["startFrame"]),
        ("hook_walk", s_hook["startFrame"] + round(s_hook["durationFrames"] * 0.48)),
        ("commuter_warn", scene_map["commuter_warn"]["startFrame"]),
        ("disp_3a_approach", s_disp["startFrame"]),
        ("disp_3b_lock", s_disp["startFrame"] + round(s_disp["durationFrames"] * 0.50)),
        ("ticket_4a_macro", s_rev["startFrame"]),
        ("ticket_4b_shock", s_rev["startFrame"] + round(s_rev["durationFrames"] * 0.52)),
        ("guard_voice", scene_map["guard_voice"]["startFrame"]),
        ("punchline", scene_map["punchline"]["startFrame"]),
    ]
    validate_min_shot_frames(planned_cuts, total_frames, min_frames=45)

    build_ep23_audio_assets(timeline_payload)
    print(
        json.dumps(
            {
                "narrationWav": str(AUDIO_OUT_DIR / "ep23_narration.wav"),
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
