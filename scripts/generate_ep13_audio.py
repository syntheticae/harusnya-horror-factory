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
        "speaker": "narrator",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+12%",
        "pitch": "-3Hz",
        "text": (
            "Jam dua belas kurang dua belas di stasiun sepi, "
            "pengumuman memanggil kereta menuju gerbong empat. "
            "Padahal papan jadwal menulis kereta malam cuma tiga gerbong."
        ),
        "gapAfterMs": 180,
        "endHoldMs": 0,
        "crimsonWords": {"gerbong", "empat", "cuma"},
        "goldWords": {"stasiun", "jadwal", "tiga"},
    },
    {
        "id": "announcement",
        "speaker": "attendant",
        "voice": "id-ID-GadisNeural",
        "rate": "+2%",
        "pitch": "-2Hz",
        "text": "Penumpang terakhir, pintu gerbong empat segera ditutup. Jangan menengok ke jendela.",
        "gapAfterMs": 200,
        "endHoldMs": 0,
        "crimsonWords": {"jangan", "jendela", "ditutup"},
        "goldWords": {"gerbong", "empat"},
    },
    {
        "id": "boarding_clue",
        "speaker": "narrator",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+12%",
        "pitch": "-3Hz",
        "text": (
            "Aku melangkah mendekati pintu besi itu. "
            "Di balik kaca, penumpang duduk diam menghadap belakang, "
            "dan wajahku tak memantul sama sekali."
        ),
        "gapAfterMs": 200,
        "endHoldMs": 0,
        "crimsonWords": {"diam", "belakang", "tak", "memantul"},
        "goldWords": {"kaca", "penumpang"},
    },
    {
        "id": "ticket_reveal",
        "speaker": "narrator",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+11%",
        "pitch": "-4Hz",
        "text": (
            "Seorang petugas menarikku mundur sebelum pintu tertutup. "
            "Di lantai jatuh karcis lusuh segel merah, "
            "bertanggal kecelakaan gerbong empat, dua belas tahun lalu."
        ),
        "gapAfterMs": 200,
        "endHoldMs": 0,
        "crimsonWords": {"merah", "kecelakaan", "gerbong"},
        "goldWords": {"karcis", "petugas", "dua"},
    },
    {
        "id": "officer_warn",
        "speaker": "officer",
        "voice": "en-AU-WilliamMultilingualNeural",
        "rate": "+4%",
        "pitch": "-7Hz",
        "text": "Untung kamu belum naik, Nak. Stasiun ini sudah tutup sejak jam sepuluh.",
        "gapAfterMs": 220,
        "endHoldMs": 0,
        "crimsonWords": {"tutup", "sepuluh"},
        "goldWords": {"untung", "stasiun"},
    },
    {
        "id": "punchline",
        "speaker": "narrator",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+9%",
        "pitch": "-5Hz",
        "text": (
            "Aku berbalik ingin berterima kasih, "
            "tapi peron di belakangku kosong melompong. "
            "Di papan jadwal atas, muncul baris baru, "
            "gerbong empat masih menunggu satu penumpang."
        ),
        "gapAfterMs": 0,
        "endHoldMs": 800,
        "crimsonWords": {"kosong", "menunggu", "penumpang"},
        "goldWords": {"peron", "jadwal", "baris"},
    },
]


def build_ep13_audio_assets(timeline: dict) -> None:
    dur_sec = float(timeline["totalDurationSec"])
    n = int(np.ceil(dur_sec * SAMPLE_RATE))
    t = np.arange(n, dtype=np.float64) / SAMPLE_RATE
    scenes = {s["id"]: s for s in timeline["scenes"]}

    board_s = scenes["boarding_clue"]["startSec"]
    rev_s = scenes["ticket_reveal"]["startSec"]
    warn_s = scenes["officer_warn"]["startSec"]
    punch_s = scenes["punchline"]["startSec"]

    rng = np.random.default_rng(1304)

    # 1. Cold empty train station neon hum (100Hz + 200Hz), distant steel rail rumble, C# minor pad
    air_l = one_pole_lowpass(rng.normal(0.0, 0.25, n), 1100.0) - one_pole_lowpass(rng.normal(0.0, 0.25, n), 160.0)
    air_r = one_pole_lowpass(rng.normal(0.0, 0.25, n), 1100.0) - one_pole_lowpass(rng.normal(0.0, 0.25, n), 160.0)
    neon_hum = 0.045 * np.sin(2.0 * np.pi * 100.0 * t) + 0.025 * np.sin(2.0 * np.pi * 200.0 * t)
    rail_rumble = one_pole_lowpass(rng.normal(0.0, 0.45, n), 95.0) * (0.35 + 0.35 * np.sin(2.0 * np.pi * 0.19 * t))

    drone = (
        0.30 * np.sin(2.0 * np.pi * 34.65 * t)  # C#1
        + 0.17 * np.sin(2.0 * np.pi * 51.91 * t)  # G#1
        + 0.08 * np.clip((t - board_s) / 2.5, 0.2, 1.0) * np.sin(2.0 * np.pi * 98.00 * t)  # G2 dissonance
    )

    pulse = np.zeros(n, dtype=np.float64)
    bt = board_s + 0.3
    period = 60.0 / 90.0
    while bt < dur_sec - 1.0:
        idx = int(bt * SAMPLE_RATE)
        plen = min(int(0.18 * SAMPLE_RATE), n - idx)
        if plen > 0:
            pt = np.arange(plen, dtype=np.float64) / SAMPLE_RATE
            f_curve = 62.0 * np.exp(-pt / 0.032) + 34.0
            ph = 2.0 * np.pi * np.cumsum(f_curve) / SAMPLE_RATE
            thump = np.sin(ph) * np.exp(-pt / 0.055) * (1.0 - np.exp(-pt / 0.004))
            amp = 0.14 if bt < rev_s else (0.26 if bt < punch_s else 0.18)
            pulse[idx : idx + plen] += thump * amp
        bt += period

    left = air_l * 0.20 + neon_hum + rail_rumble * 0.42 + drone + pulse
    right = air_r * 0.20 + neon_hum + rail_rumble * 0.42 + drone + pulse

    for st, fr, dr, am, pn in [
        (board_s + 0.4, 554.37, 1.9, 0.12, -0.22),
        (rev_s + 0.3, 415.30, 2.2, 0.15, 0.24),
        (warn_s + 0.2, 392.00, 2.0, 0.14, -0.20),
        (punch_s + 0.3, 277.18, 2.6, 0.16, 0.0),
    ]:
        add_music_box_note(left, right, st, fr, dr, am, pn, detune_hz=1.5)

    env = np.ones(n, dtype=np.float64)
    fin = int(0.25 * SAMPLE_RATE)
    env[:fin] = np.linspace(0.25, 1.0, fin)
    d0 = int(max(0.0, punch_s - 0.45) * SAMPLE_RATE)
    d1 = int(punch_s * SAMPLE_RATE)
    d2 = int(min(dur_sec, punch_s + 0.35) * SAMPLE_RATE)
    if d0 < d1 < d2 <= n:
        env[d0:d1] *= np.linspace(1.0, 0.12, d1 - d0)
        env[d1:d2] *= np.linspace(0.12, 0.88, d2 - d1)
    fout = int(0.85 * SAMPLE_RATE)
    env[-fout:] *= np.linspace(1.0, 0.0, fout)

    left *= env
    right *= env
    norm = 0.66 / max(np.max(np.abs(left)), np.max(np.abs(right)), 1e-6)
    write_wav_stereo(AUDIO_OUT_DIR / "ep13_bgm.wav", left * norm, right * norm)

    # 2. Hook Station 3-Tone PA Chime + Deep Sub Drop (1.8s)
    dur_c = 1.8
    nc = int(dur_c * SAMPLE_RATE)
    sig_c = np.zeros(nc, dtype=np.float64)
    for st_s, freq in ((0.06, 523.25), (0.34, 659.25), (0.62, 783.99)):
        idx = int(st_s * SAMPLE_RATE)
        clen = min(int(0.65 * SAMPLE_RATE), nc - idx)
        tc = np.arange(clen, dtype=np.float64) / SAMPLE_RATE
        tone = (
            0.70 * np.sin(2.0 * np.pi * freq * tc) + 0.22 * np.sin(2.0 * np.pi * freq * 2.0 * tc)
        ) * np.exp(-tc / 0.24) * (1.0 - np.exp(-tc / 0.004))
        sig_c[idx : idx + clen] += tone
    si = int(0.65 * SAMPLE_RATE)
    ts = np.arange(nc - si, dtype=np.float64) / SAMPLE_RATE
    sig_c[si:] += np.sin(2.0 * np.pi * np.cumsum(38.0 + 68.0 * np.exp(-ts / 0.08)) / SAMPLE_RATE) * np.exp(-ts / 0.45) * 0.72
    sig_c = sig_c / max(np.max(np.abs(sig_c)), 1e-6) * 0.86
    write_wav_stereo(AUDIO_OUT_DIR / "ep13_chime_sfx.wav", sig_c, np.roll(sig_c, 22))

    # 3. Pneumatic Steel Sliding Door Hiss + Clunk (1.45s)
    dur_d = 1.45
    nd = int(dur_d * SAMPLE_RATE)
    td = np.arange(nd, dtype=np.float64) / SAMPLE_RATE
    hiss = (one_pole_lowpass(rng.normal(0.0, 0.8, nd), 3200.0) - one_pole_lowpass(rng.normal(0.0, 0.8, nd), 900.0))
    hiss *= np.clip(td / 0.12, 0.0, 1.0) * np.exp(-np.maximum(0.0, td - 0.35) / 0.32)
    clunk_i = int(0.88 * SAMPLE_RATE)
    tcl = np.arange(nd - clunk_i, dtype=np.float64) / SAMPLE_RATE
    clunk = np.sin(2.0 * np.pi * 112.0 * tcl) * np.exp(-tcl / 0.05) * 0.85
    sig_d = hiss * 0.65
    sig_d[clunk_i:] += clunk
    sig_d = sig_d / max(np.max(np.abs(sig_d)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep13_door_sfx.wav", sig_d, np.roll(sig_d, 26))

    # 4. Evidence Reveal Chord Swell (1.65s)
    dur_r = 1.65
    nr = int(dur_r * SAMPLE_RATE)
    tr = np.arange(nr, dtype=np.float64) / SAMPLE_RATE
    swell_env = np.clip(tr / 0.38, 0.0, 1.0) * np.exp(-np.maximum(0.0, tr - 0.85) / 0.38)
    chord = (
        0.46 * np.sin(2.0 * np.pi * 138.59 * tr)
        + 0.34 * np.sin(2.0 * np.pi * 207.65 * tr)
        + 0.24 * np.sin(2.0 * np.pi * 261.63 * tr)
    ) * swell_env
    sig_r = chord / max(np.max(np.abs(chord)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep13_reveal_sfx.wav", sig_r, np.roll(sig_r, 34))


async def main() -> None:
    timeline_payload = await generate_narration_and_timeline(
        "ep13", SCENES, AUDIO_OUT_DIR, DATA_OUT_DIR
    )
    scene_map = {s["id"]: s for s in timeline_payload["scenes"]}
    total_frames = int(timeline_payload["totalFrames"])

    s_hook = scene_map["hook"]
    s_board = scene_map["boarding_clue"]
    s_rev = scene_map["ticket_reveal"]
    planned_cuts = [
        ("hook_platform", s_hook["startFrame"]),
        ("hook_door04", s_hook["startFrame"] + round(s_hook["durationFrames"] * 0.48)),
        ("announcement", scene_map["announcement"]["startFrame"]),
        ("board_3a_walk", s_board["startFrame"]),
        ("board_3b_glass", s_board["startFrame"] + round(s_board["durationFrames"] * 0.50)),
        ("ticket_4a_macro", s_rev["startFrame"]),
        ("ticket_4b_shock", s_rev["startFrame"] + round(s_rev["durationFrames"] * 0.52)),
        ("officer_warn", scene_map["officer_warn"]["startFrame"]),
        ("punchline", scene_map["punchline"]["startFrame"]),
    ]
    validate_min_shot_frames(planned_cuts, total_frames, min_frames=45)

    build_ep13_audio_assets(timeline_payload)
    print(
        json.dumps(
            {
                "narrationWav": str(AUDIO_OUT_DIR / "ep13_narration.wav"),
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
