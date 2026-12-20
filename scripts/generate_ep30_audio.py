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
        "speaker": "hendra",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+18%",
        "pitch": "-2Hz",
        "text": (
            "Tengah malam di lapangan parkir kosong bermandikan bulan, ada lelang motor tarikan seharga satu setengah juta. "
            "Padahal harga normal dua puluh dua juta, jadi aku langsung menawar."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"tengah", "malam", "kosong"},
        "goldWords": {"satu", "setengah", "juta", "dua", "puluh"},
    },
    {
        "id": "yard_warn",
        "speaker": "sari",
        "voice": "id-ID-GadisNeural",
        "rate": "+21%",
        "pitch": "-2Hz",
        "text": (
            "Jangan pernah ambil kunci motor lot tujuh itu, Mas. Pemilik aslinya belum turun dari joknya."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"jangan", "belum", "turun", "joknya"},
        "goldWords": {"kunci", "motor", "lot", "tujuh"},
    },
    {
        "id": "lot_inspect",
        "speaker": "hendra",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+18%",
        "pitch": "-2Hz",
        "text": (
            "Demi hemat dua puluh juta untuk kerja harian, aku tetap membayar tunai dan mengambil kuncinya. "
            "Seketika lampu depan motor menyala biru dingin lalu mesinnya meraung sendiri tanpa pengemudi."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"biru", "dingin", "meraung", "sendiri"},
        "goldWords": {"dua", "puluh", "juta", "tunai"},
    },
    {
        "id": "stnk_reveal",
        "speaker": "hendra",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+18%",
        "pitch": "-3Hz",
        "text": (
            "Begitu kubaca surat lelang lusuh di bawah jok, darahku langsung membeku. "
            "Motor ini barang bukti tabrakan maut kilometer empat puluh dua, selisih harganya dibayar nyawa pengendara."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"membeku", "tabrakan", "maut", "nyawa"},
        "goldWords": {"empat", "puluh", "dua", "surat"},
    },
    {
        "id": "auctioneer_voice",
        "speaker": "stranger",
        "voice": "en-AU-WilliamMultilingualNeural",
        "rate": "+12%",
        "pitch": "-9Hz",
        "text": (
            "Motor satu setengah jutamu sudah sah jadi milikmu, Nak. Sekarang gantian kamu yang memboncengnya."
        ),
        "gapAfterMs": 150,
        "endHoldMs": 0,
        "crimsonWords": {"gantian", "memboncengnya"},
        "goldWords": {"satu", "setengah", "jutamu", "sah"},
    },
    {
        "id": "punchline",
        "speaker": "hendra",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+18%",
        "pitch": "-4Hz",
        "text": (
            "Saat menoleh balik ke lapangan kerikil, petugas lelang dan motor itu lenyap ditelan kabut bulan. "
            "Kunci di tanganku berlumur tanah basah, sementara papan gerbang menyala merah pemenang lot Hendra."
        ),
        "gapAfterMs": 0,
        "endHoldMs": 680,
        "crimsonWords": {"lenyap", "tanah", "merah", "hendra"},
        "goldWords": {"pemenang", "lot", "kunci"},
    },
]


def build_ep30_audio_assets(timeline: dict) -> None:
    dur_sec = float(timeline["totalDurationSec"])
    n = int(np.ceil(dur_sec * SAMPLE_RATE))
    t = np.arange(n, dtype=np.float64) / SAMPLE_RATE
    scenes = {s["id"]: s for s in timeline["scenes"]}

    lot_s = scenes["lot_inspect"]["startSec"]
    rev_s = scenes["stnk_reveal"]["startSec"]
    auc_s = scenes["auctioneer_voice"]["startSec"]
    punch_s = scenes["punchline"]["startSec"]

    rng = np.random.default_rng(3010)

    # 1. Moonlit Gravel Yard Night Wind + B Minor Cold Tension Drone + Music Box
    wind_l = (
        one_pole_lowpass(rng.normal(0.0, 0.24, n), 820.0)
        - one_pole_lowpass(rng.normal(0.0, 0.24, n), 140.0)
    ) * (0.62 + 0.38 * np.sin(2.0 * np.pi * 0.26 * t))
    wind_r = (
        one_pole_lowpass(rng.normal(0.0, 0.24, n), 820.0)
        - one_pole_lowpass(rng.normal(0.0, 0.24, n), 140.0)
    ) * (0.62 + 0.38 * np.cos(2.0 * np.pi * 0.26 * t))

    drone = (
        0.26 * np.sin(2.0 * np.pi * 30.87 * t)  # B0
        + 0.17 * np.sin(2.0 * np.pi * 46.25 * t)  # F#1
        + 0.08 * np.clip((t - lot_s) / 2.2, 0.2, 1.0) * np.sin(2.0 * np.pi * 73.42 * t)  # D2
    )

    pulse = np.zeros(n, dtype=np.float64)
    bt = 0.55
    period = 60.0 / 70.0
    while bt < dur_sec - 0.85:
        idx = int(bt * SAMPLE_RATE)
        plen = min(int(0.16 * SAMPLE_RATE), n - idx)
        if plen > 0:
            pt = np.arange(plen, dtype=np.float64) / SAMPLE_RATE
            f_curve = 56.0 * np.exp(-pt / 0.032) + 32.0
            ph = 2.0 * np.pi * np.cumsum(f_curve) / SAMPLE_RATE
            thump = np.sin(ph) * np.exp(-pt / 0.056) * (1.0 - np.exp(-pt / 0.004))
            amp = 0.11 if bt < lot_s else (0.24 if bt < punch_s else 0.19)
            pulse[idx : idx + plen] += thump * amp
        bt += period

    left = wind_l * 0.22 + drone + pulse
    right = wind_r * 0.22 + drone + pulse

    for st, fr, dr, am, pn in [
        (0.42, 587.33, 1.7, 0.10, 0.18),
        (lot_s + 0.32, 493.88, 1.8, 0.12, -0.22),
        (rev_s + 0.25, 392.00, 2.0, 0.14, 0.24),
        (auc_s + 0.15, 329.63, 1.9, 0.14, -0.18),
        (punch_s + 0.25, 246.94, 2.5, 0.16, 0.0),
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
    write_wav_stereo(AUDIO_OUT_DIR / "ep30_bgm.wav", left * norm, right * norm)

    # 2. Night Gravel Crunch + Chain Fence Wind Intro (1.7s)
    dur_w = 1.7
    nw = int(dur_w * SAMPLE_RATE)
    tw = np.arange(nw, dtype=np.float64) / SAMPLE_RATE
    wind_s = (
        one_pole_lowpass(rng.normal(0.0, 0.80, nw), 920.0)
        - one_pole_lowpass(rng.normal(0.0, 0.80, nw), 180.0)
    ) * np.clip(tw / 0.24, 0.0, 1.0) * np.exp(-np.maximum(0.0, tw - 0.50) / 0.50)
    gravel = (
        one_pole_lowpass(rng.normal(0.0, 0.85, nw), 3200.0)
        * (0.4 + 0.6 * np.sin(2.0 * np.pi * 8.0 * tw))
        * np.exp(-np.maximum(0.0, tw - 0.35) / 0.42)
        * 0.45
    )
    sig_w = wind_s * 0.62 + gravel
    sig_w = sig_w / max(np.max(np.abs(sig_w)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep30_wind_sfx.wav", sig_w, np.roll(sig_w, 24))

    # 3. Ghost Motorcycle Engine Rev + Cold Switch Click (1.6s)
    dur_r = 1.6
    nr = int(dur_r * SAMPLE_RATE)
    tr = np.arange(nr, dtype=np.float64) / SAMPLE_RATE
    click = np.sin(2.0 * np.pi * 1640.0 * tr) * np.exp(-tr / 0.04) * 0.55
    rev_f = 58.0 + 96.0 * np.exp(-((tr - 0.65) ** 2) / (2.0 * 0.22 ** 2))
    ph_r = 2.0 * np.pi * np.cumsum(rev_f) / SAMPLE_RATE
    growl = (
        0.55 * np.sin(ph_r)
        + 0.35 * np.sin(2.0 * ph_r)
        + 0.22 * np.sin(3.0 * ph_r)
    ) * np.clip((tr - 0.16) / 0.14, 0.0, 1.0) * np.exp(-np.maximum(0.0, tr - 0.85) / 0.35)
    sig_r = click + growl
    sig_r = sig_r / max(np.max(np.abs(sig_r)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep30_rev_sfx.wav", sig_r, np.roll(sig_r, 22))

    # 4. Eerie Moonlight File Reveal Chord (1.6s)
    dur_rev = 1.6
    nrev = int(dur_rev * SAMPLE_RATE)
    trev = np.arange(nrev, dtype=np.float64) / SAMPLE_RATE
    sw_env = np.clip(trev / 0.34, 0.0, 1.0) * np.exp(-np.maximum(0.0, trev - 0.80) / 0.36)
    chord = (
        0.46 * np.sin(2.0 * np.pi * 123.47 * trev)
        + 0.34 * np.sin(2.0 * np.pi * 185.00 * trev)
        + 0.24 * np.sin(2.0 * np.pi * 233.08 * trev)
    ) * sw_env
    sig_rev = chord / max(np.max(np.abs(chord)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep30_reveal_sfx.wav", sig_rev, np.roll(sig_rev, 28))

    # 5. Metallic Key Drop on Gravel + Low Engine Echo Fade (1.65s)
    dur_k = 1.65
    nk = int(dur_k * SAMPLE_RATE)
    tk = np.arange(nk, dtype=np.float64) / SAMPLE_RATE
    echo = np.sin(2.0 * np.pi * np.cumsum(42.0 + 48.0 * np.exp(-tk / 0.25)) / SAMPLE_RATE) * np.exp(-tk / 0.65) * 0.56
    for st_k, amp_k in ((0.24, 0.72), (0.38, 0.90)):
        idx = int(st_k * SAMPLE_RATE)
        klen = min(int(0.28 * SAMPLE_RATE), nk - idx)
        tk_sub = np.arange(klen, dtype=np.float64) / SAMPLE_RATE
        key_ring = (
            0.55 * np.sin(2.0 * np.pi * 2420.0 * tk_sub) * np.exp(-tk_sub / 0.09)
            + 0.40 * np.sin(2.0 * np.pi * 3680.0 * tk_sub) * np.exp(-tk_sub / 0.06)
        )
        echo[idx : idx + klen] += key_ring * amp_k
    sig_k = echo / max(np.max(np.abs(echo)), 1e-6) * 0.85
    write_wav_stereo(AUDIO_OUT_DIR / "ep30_key_sfx.wav", sig_k, np.roll(sig_k, 24))


async def main() -> None:
    timeline_payload = await generate_narration_and_timeline(
        "ep30", SCENES, AUDIO_OUT_DIR, DATA_OUT_DIR
    )
    scene_map = {s["id"]: s for s in timeline_payload["scenes"]}
    total_frames = int(timeline_payload["totalFrames"])

    s_hook = scene_map["hook"]
    s_lot = scene_map["lot_inspect"]
    s_rev = scene_map["stnk_reveal"]
    planned_cuts = [
        ("hook_yard", s_hook["startFrame"]),
        ("hook_hendra", s_hook["startFrame"] + round(s_hook["durationFrames"] * 0.48)),
        ("yard_warn", scene_map["yard_warn"]["startFrame"]),
        ("lot_3a_pay", s_lot["startFrame"]),
        ("lot_3b_macro", s_lot["startFrame"] + round(s_lot["durationFrames"] * 0.50)),
        ("stnk_4a_macro", s_rev["startFrame"]),
        ("stnk_4b_shock", s_rev["startFrame"] + round(s_rev["durationFrames"] * 0.52)),
        ("auctioneer_voice", scene_map["auctioneer_voice"]["startFrame"]),
        ("punchline", scene_map["punchline"]["startFrame"]),
    ]
    validate_min_shot_frames(planned_cuts, total_frames, min_frames=45)

    build_ep30_audio_assets(timeline_payload)
    print(
        json.dumps(
            {
                "narrationWav": str(AUDIO_OUT_DIR / "ep30_narration.wav"),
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
