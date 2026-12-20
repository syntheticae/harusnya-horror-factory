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
            "Jam satu malam di terminal bus kosong, ada loker koin seribu rupiah yang terkenal menggandakan uang. "
            "Masukkan lima juta, besok pagi keluar sepuluh juta tanpa syarat."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"kosong", "menggandakan", "tanpa", "syarat"},
        "goldWords": {"seribu", "lima", "juta", "sepuluh"},
    },
    {
        "id": "terminal_warn",
        "speaker": "ratna",
        "voice": "id-ID-GadisNeural",
        "rate": "+21%",
        "pitch": "-2Hz",
        "text": (
            "Jangan pernah simpan uangmu di loker tiga belas, Mas. Tidak ada uang beranak secara gratis."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"jangan", "tiga", "belas"},
        "goldWords": {"uang", "beranak", "gratis"},
    },
    {
        "id": "locker_inspect",
        "speaker": "aldi",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+18%",
        "pitch": "-2Hz",
        "text": (
            "Karena terdesak cicilan jatuh tempo, aku memasukkan amplop lima juta dan koin seribu ke loker besi. "
            "Seketika pintunya mengunci sendiri lalu terbuka membawa tumpukan sepuluh juta."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"mengunci", "sendiri", "terbuka"},
        "goldWords": {"lima", "juta", "seribu", "sepuluh"},
    },
    {
        "id": "ticket_reveal",
        "speaker": "aldi",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+18%",
        "pitch": "-3Hz",
        "text": (
            "Saat kuambil karcis loker basah di atas uang itu, tanganku gemetar hebat. "
            "Tertera stempel merah penggandaan seratus persen dibayar dengan menggantikan penghuni di dalam loker."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"merah", "menggantikan", "penghuni"},
        "goldWords": {"seratus", "persen", "karcis"},
    },
    {
        "id": "attendant_voice",
        "speaker": "scammer",
        "voice": "en-AU-WilliamMultilingualNeural",
        "rate": "+12%",
        "pitch": "-9Hz",
        "text": (
            "Uang sepuluh jutamu sudah lunas berlipat, Nak. Sekarang giliranmu menjaga loker dari dalam sana."
        ),
        "gapAfterMs": 150,
        "endHoldMs": 0,
        "crimsonWords": {"giliranmu", "menjaga", "dalam"},
        "goldWords": {"sepuluh", "jutamu", "lunas"},
    },
    {
        "id": "punchline",
        "speaker": "aldi",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+18%",
        "pitch": "-4Hz",
        "text": (
            "Begitu aku menoleh mundur, petugas terminal lenyap begitu saja dan lampu neon memerah dingin. "
            "Di gerbang peron menyala papan penjaga loker Aldi, sementara pintu besi menutup perlahan."
        ),
        "gapAfterMs": 0,
        "endHoldMs": 680,
        "crimsonWords": {"lenyap", "memerah", "aldi", "menutup"},
        "goldWords": {"penjaga", "loker", "pintu"},
    },
]


def build_ep28_audio_assets(timeline: dict) -> None:
    dur_sec = float(timeline["totalDurationSec"])
    n = int(np.ceil(dur_sec * SAMPLE_RATE))
    t = np.arange(n, dtype=np.float64) / SAMPLE_RATE
    scenes = {s["id"]: s for s in timeline["scenes"]}

    lock_s = scenes["locker_inspect"]["startSec"]
    rev_s = scenes["ticket_reveal"]["startSec"]
    att_s = scenes["attendant_voice"]["startSec"]
    punch_s = scenes["punchline"]["startSec"]

    rng = np.random.default_rng(2808)

    # 1. Terminal Fluorescent 50Hz/100Hz Hum + E Minor Cold Sub Drone + Music Box
    hum = (
        0.10 * np.sin(2.0 * np.pi * 50.0 * t)
        + 0.06 * np.sin(2.0 * np.pi * 100.0 * t)
    ) * (0.75 + 0.25 * np.sin(2.0 * np.pi * 0.45 * t))
    air_l = one_pole_lowpass(rng.normal(0.0, 0.18, n), 580.0)
    air_r = one_pole_lowpass(rng.normal(0.0, 0.18, n), 580.0)

    drone = (
        0.26 * np.sin(2.0 * np.pi * 41.20 * t)  # E1
        + 0.16 * np.sin(2.0 * np.pi * 61.74 * t)  # B1
        + 0.08 * np.clip((t - lock_s) / 2.2, 0.2, 1.0) * np.sin(2.0 * np.pi * 98.00 * t)  # G2
    )

    pulse = np.zeros(n, dtype=np.float64)
    bt = 0.55
    period = 60.0 / 71.0
    while bt < dur_sec - 0.85:
        idx = int(bt * SAMPLE_RATE)
        plen = min(int(0.16 * SAMPLE_RATE), n - idx)
        if plen > 0:
            pt = np.arange(plen, dtype=np.float64) / SAMPLE_RATE
            f_curve = 57.0 * np.exp(-pt / 0.032) + 33.0
            ph = 2.0 * np.pi * np.cumsum(f_curve) / SAMPLE_RATE
            thump = np.sin(ph) * np.exp(-pt / 0.056) * (1.0 - np.exp(-pt / 0.004))
            amp = 0.11 if bt < lock_s else (0.24 if bt < punch_s else 0.19)
            pulse[idx : idx + plen] += thump * amp
        bt += period

    left = air_l * 0.20 + hum + drone + pulse
    right = air_r * 0.20 + hum + drone + pulse

    for st, fr, dr, am, pn in [
        (0.42, 659.25, 1.7, 0.10, 0.18),
        (lock_s + 0.30, 587.33, 1.8, 0.12, -0.22),
        (rev_s + 0.25, 493.88, 2.0, 0.14, 0.24),
        (att_s + 0.15, 392.00, 1.9, 0.14, -0.18),
        (punch_s + 0.25, 329.63, 2.5, 0.16, 0.0),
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
    write_wav_stereo(AUDIO_OUT_DIR / "ep28_bgm.wav", left * norm, right * norm)

    # 2. Fluorescent Tube Buzz + Empty Terminal Air Intro (1.7s)
    dur_h = 1.7
    nh = int(dur_h * SAMPLE_RATE)
    th = np.arange(nh, dtype=np.float64) / SAMPLE_RATE
    tube_buzz = (
        0.46 * np.sin(2.0 * np.pi * 100.0 * th)
        + 0.34 * np.sin(2.0 * np.pi * 200.0 * th)
        + 0.22 * np.sin(2.0 * np.pi * 400.0 * th)
    ) * (0.4 + 0.6 * np.sin(2.0 * np.pi * 14.0 * th)) * np.clip(th / 0.20, 0.0, 1.0) * np.exp(-np.maximum(0.0, th - 0.55) / 0.48)
    concourse = one_pole_lowpass(rng.normal(0.0, 0.65, nh), 920.0) * np.exp(-np.maximum(0.0, th - 0.40) / 0.52) * 0.45
    sig_h = tube_buzz + concourse
    sig_h = sig_h / max(np.max(np.abs(sig_h)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep28_hum_sfx.wav", sig_h, np.roll(sig_h, 24))

    # 3. Coin Drop + Locker Lock Latch + Steel Door Creak Open (1.6s)
    dur_l = 1.6
    nl = int(dur_l * SAMPLE_RATE)
    tl = np.arange(nl, dtype=np.float64) / SAMPLE_RATE
    coin = (
        0.60 * np.sin(2.0 * np.pi * 1860.0 * tl) * np.exp(-tl / 0.18)
        + 0.42 * np.sin(2.0 * np.pi * 2980.0 * tl) * np.exp(-tl / 0.12)
    )
    latch_i = int(0.32 * SAMPLE_RATE)
    t_la = np.arange(nl - latch_i, dtype=np.float64) / SAMPLE_RATE
    latch = np.sin(2.0 * np.pi * 165.0 * t_la) * np.exp(-t_la / 0.11) + one_pole_lowpass(rng.normal(0.0, 0.8, len(t_la)), 2200.0) * np.exp(-t_la / 0.04) * 0.6
    creak_i = int(0.58 * SAMPLE_RATE)
    t_cr = np.arange(nl - creak_i, dtype=np.float64) / SAMPLE_RATE
    creak = np.sin(2.0 * np.pi * (340.0 + 45.0 * np.sin(2.0 * np.pi * 6.0 * t_cr)) * t_cr) * np.exp(-t_cr / 0.42) * 0.36
    sig_l = coin
    sig_l[latch_i:] += latch * 0.72
    sig_l[creak_i:] += creak
    sig_l = sig_l / max(np.max(np.abs(sig_l)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep28_locker_sfx.wav", sig_l, np.roll(sig_l, 22))

    # 4. Eerie Teal Locker Ticket Reveal Chord (1.6s)
    dur_rev = 1.6
    nrev = int(dur_rev * SAMPLE_RATE)
    trev = np.arange(nrev, dtype=np.float64) / SAMPLE_RATE
    sw_env = np.clip(trev / 0.32, 0.0, 1.0) * np.exp(-np.maximum(0.0, trev - 0.82) / 0.36)
    chord = (
        0.46 * np.sin(2.0 * np.pi * 164.81 * trev)
        + 0.34 * np.sin(2.0 * np.pi * 246.94 * trev)
        + 0.24 * np.sin(2.0 * np.pi * 311.13 * trev)
    ) * sw_env
    sig_rev = chord / max(np.max(np.abs(chord)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep28_reveal_sfx.wav", sig_rev, np.roll(sig_rev, 28))

    # 5. Slow Metallic Locker Door Swing & Hollow Latch Thud (1.65s)
    dur_sl = 1.65
    nsl = int(dur_sl * SAMPLE_RATE)
    tsl = np.arange(nsl, dtype=np.float64) / SAMPLE_RATE
    metal_groan = np.sin(2.0 * np.pi * (285.0 - 55.0 * np.clip(tsl / 1.0, 0.0, 1.0)) * tsl) * np.clip(tsl / 0.14, 0.0, 1.0) * np.exp(-np.maximum(0.0, tsl - 0.65) / 0.35) * 0.38
    clang_i = int(0.95 * SAMPLE_RATE)
    t_cl = np.arange(nsl - clang_i, dtype=np.float64) / SAMPLE_RATE
    clang = (
        np.sin(2.0 * np.pi * np.cumsum(48.0 + 92.0 * np.exp(-t_cl / 0.06)) / SAMPLE_RATE) * np.exp(-t_cl / 0.28) * 0.78
        + np.sin(2.0 * np.pi * 420.0 * t_cl) * np.exp(-t_cl / 0.18) * 0.36
    )
    sig_sl = metal_groan
    sig_sl[clang_i:] += clang
    sig_sl = sig_sl / max(np.max(np.abs(sig_sl)), 1e-6) * 0.85
    write_wav_stereo(AUDIO_OUT_DIR / "ep28_slam_sfx.wav", sig_sl, np.roll(sig_sl, 24))


async def main() -> None:
    timeline_payload = await generate_narration_and_timeline(
        "ep28", SCENES, AUDIO_OUT_DIR, DATA_OUT_DIR
    )
    scene_map = {s["id"]: s for s in timeline_payload["scenes"]}
    total_frames = int(timeline_payload["totalFrames"])

    s_hook = scene_map["hook"]
    s_lock = scene_map["locker_inspect"]
    s_rev = scene_map["ticket_reveal"]
    planned_cuts = [
        ("hook_terminal", s_hook["startFrame"]),
        ("hook_aldi", s_hook["startFrame"] + round(s_hook["durationFrames"] * 0.48)),
        ("terminal_warn", scene_map["terminal_warn"]["startFrame"]),
        ("locker_3a_pay", s_lock["startFrame"]),
        ("locker_3b_macro", s_lock["startFrame"] + round(s_lock["durationFrames"] * 0.50)),
        ("ticket_4a_macro", s_rev["startFrame"]),
        ("ticket_4b_shock", s_rev["startFrame"] + round(s_rev["durationFrames"] * 0.52)),
        ("attendant_voice", scene_map["attendant_voice"]["startFrame"]),
        ("punchline", scene_map["punchline"]["startFrame"]),
    ]
    validate_min_shot_frames(planned_cuts, total_frames, min_frames=45)

    build_ep28_audio_assets(timeline_payload)
    print(
        json.dumps(
            {
                "narrationWav": str(AUDIO_OUT_DIR / "ep28_narration.wav"),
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
