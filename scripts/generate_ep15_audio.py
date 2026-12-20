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
        "rate": "+12%",
        "pitch": "-3Hz",
        "text": (
            "Di lelang gudang jam sebelas malam, "
            "sebuah brankas besi tertutup dilepas murah cuma lima belas juta. "
            "Syaratnya satu, tidak boleh dibuka sebelum lunas."
        ),
        "gapAfterMs": 180,
        "endHoldMs": 0,
        "crimsonWords": {"sebelas", "murah", "syaratnya"},
        "goldWords": {"brankas", "lima", "belas", "juta"},
    },
    {
        "id": "warning_whisper",
        "speaker": "ratna",
        "voice": "id-ID-GadisNeural",
        "rate": "+4%",
        "pitch": "-1Hz",
        "text": "Jangan dibeli, Mas. Tiga pemenang sebelumnya sudah menghilang setelah buka brankas itu.",
        "gapAfterMs": 200,
        "endHoldMs": 0,
        "crimsonWords": {"jangan", "menghilang", "tiga"},
        "goldWords": {"pemenang", "brankas"},
    },
    {
        "id": "vault_open",
        "speaker": "damar",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+12%",
        "pitch": "-3Hz",
        "text": (
            "Karena tergiur untung cepat, aku tetap melunasinya. "
            "Begitu pintu besi tua itu kubuka, "
            "isinya bukan emas atau uang tunai."
        ),
        "gapAfterMs": 200,
        "endHoldMs": 0,
        "crimsonWords": {"tergiur", "bukan", "emas"},
        "goldWords": {"untung", "pintu", "tunai"},
    },
    {
        "id": "ledger_reveal",
        "speaker": "damar",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+11%",
        "pitch": "-4Hz",
        "text": (
            "Melainkan akta pengalihan utang empat koma delapan miliar. "
            "Di pasal terakhir tertulis, siapa pun yang membayar lelang, "
            "otomatis menjadi penanggungnya."
        ),
        "gapAfterMs": 200,
        "endHoldMs": 0,
        "crimsonWords": {"utang", "miliar", "penanggungnya"},
        "goldWords": {"akta", "empat", "delapan", "pasal"},
    },
    {
        "id": "auctioneer_voice",
        "speaker": "dealer",
        "voice": "en-AU-WilliamMultilingualNeural",
        "rate": "+3%",
        "pitch": "-8Hz",
        "text": "Terima kasih, Pak. Kuitansi lunasmu baru saja mengikat tiga generasi.",
        "gapAfterMs": 220,
        "endHoldMs": 0,
        "crimsonWords": {"mengikat", "tiga", "generasi"},
        "goldWords": {"kuitansi", "lunasmu"},
    },
    {
        "id": "punchline",
        "speaker": "damar",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+10%",
        "pitch": "-5Hz",
        "text": (
            "Saat aku menoleh ke pintu gudang, juru lelang itu sudah lenyap. "
            "Di papan belakang hanya tersisa satu tulisan baru, "
            "lot sepuluh menunggu pemenang berikutnya."
        ),
        "gapAfterMs": 0,
        "endHoldMs": 750,
        "crimsonWords": {"lenyap", "sepuluh", "menunggu"},
        "goldWords": {"papan", "tulisan", "pemenang"},
    },
]


def build_ep15_audio_assets(timeline: dict) -> None:
    dur_sec = float(timeline["totalDurationSec"])
    n = int(np.ceil(dur_sec * SAMPLE_RATE))
    t = np.arange(n, dtype=np.float64) / SAMPLE_RATE
    scenes = {s["id"]: s for s in timeline["scenes"]}

    open_s = scenes["vault_open"]["startSec"]
    rev_s = scenes["ledger_reveal"]["startSec"]
    auc_s = scenes["auctioneer_voice"]["startSec"]
    punch_s = scenes["punchline"]["startSec"]

    rng = np.random.default_rng(1509)

    # 1. Warm Sepia Noir Dark Cello Drone + Warehouse Hum + Sparse Tension Ticks
    air_l = one_pole_lowpass(rng.normal(0.0, 0.22, n), 850.0) - one_pole_lowpass(
        rng.normal(0.0, 0.22, n), 140.0
    )
    air_r = one_pole_lowpass(rng.normal(0.0, 0.22, n), 850.0) - one_pole_lowpass(
        rng.normal(0.0, 0.22, n), 140.0
    )
    lamp_hum = 0.036 * np.sin(2.0 * np.pi * 100.0 * t) + 0.018 * np.sin(2.0 * np.pi * 200.0 * t)
    drone = (
        0.30 * np.sin(2.0 * np.pi * 36.71 * t)  # D1
        + 0.18 * np.sin(2.0 * np.pi * 55.00 * t)  # A1
        + 0.09 * np.clip((t - open_s) / 2.2, 0.2, 1.0) * np.sin(2.0 * np.pi * 103.83 * t)  # G#2
    )

    pulse = np.zeros(n, dtype=np.float64)
    bt = open_s + 0.25
    period = 60.0 / 88.0
    while bt < dur_sec - 0.9:
        idx = int(bt * SAMPLE_RATE)
        plen = min(int(0.18 * SAMPLE_RATE), n - idx)
        if plen > 0:
            pt = np.arange(plen, dtype=np.float64) / SAMPLE_RATE
            f_curve = 60.0 * np.exp(-pt / 0.032) + 32.0
            ph = 2.0 * np.pi * np.cumsum(f_curve) / SAMPLE_RATE
            thump = np.sin(ph) * np.exp(-pt / 0.058) * (1.0 - np.exp(-pt / 0.004))
            amp = 0.14 if bt < rev_s else (0.27 if bt < punch_s else 0.19)
            pulse[idx : idx + plen] += thump * amp
        bt += period

    left = air_l * 0.18 + lamp_hum + drone + pulse
    right = air_r * 0.18 + lamp_hum + drone + pulse

    for st, fr, dr, am, pn in [
        (open_s + 0.35, 587.33, 1.8, 0.11, -0.22),
        (rev_s + 0.25, 440.00, 2.1, 0.15, 0.24),
        (auc_s + 0.15, 349.23, 2.0, 0.14, -0.20),
        (punch_s + 0.25, 293.66, 2.5, 0.16, 0.0),
    ]:
        add_music_box_note(left, right, st, fr, dr, am, pn, detune_hz=1.4)

    env = np.ones(n, dtype=np.float64)
    fin = int(0.25 * SAMPLE_RATE)
    env[:fin] = np.linspace(0.25, 1.0, fin)
    d0 = int(max(0.0, punch_s - 0.45) * SAMPLE_RATE)
    d1 = int(punch_s * SAMPLE_RATE)
    d2 = int(min(dur_sec, punch_s + 0.35) * SAMPLE_RATE)
    if d0 < d1 < d2 <= n:
        env[d0:d1] *= np.linspace(1.0, 0.12, d1 - d0)
        env[d1:d2] *= np.linspace(0.12, 0.88, d2 - d1)
    fout = int(0.80 * SAMPLE_RATE)
    env[-fout:] *= np.linspace(1.0, 0.0, fout)

    left *= env
    right *= env
    norm = 0.65 / max(np.max(np.abs(left)), np.max(np.abs(right)), 1e-6)
    write_wav_stereo(AUDIO_OUT_DIR / "ep15_bgm.wav", left * norm, right * norm)

    # 2. Wooden Gavel Double-Strike + Sub Drop (1.5s)
    dur_g = 1.5
    ng = int(dur_g * SAMPLE_RATE)
    sig_g = np.zeros(ng, dtype=np.float64)
    for st_g, amp_g in ((0.06, 0.85), (0.36, 1.0)):
        idx = int(st_g * SAMPLE_RATE)
        glen = min(int(0.32 * SAMPLE_RATE), ng - idx)
        tg = np.arange(glen, dtype=np.float64) / SAMPLE_RATE
        knock = (
            0.68 * np.sin(2.0 * np.pi * 195.0 * tg) * np.exp(-tg / 0.036)
            + 0.35 * np.sin(2.0 * np.pi * 430.0 * tg) * np.exp(-tg / 0.018)
        ) * (1.0 - np.exp(-tg / 0.002))
        sig_g[idx : idx + glen] += knock * amp_g
    si = int(0.40 * SAMPLE_RATE)
    ts = np.arange(ng - si, dtype=np.float64) / SAMPLE_RATE
    sig_g[si:] += (
        np.sin(2.0 * np.pi * np.cumsum(36.0 + 62.0 * np.exp(-ts / 0.09)) / SAMPLE_RATE)
        * np.exp(-ts / 0.42)
        * 0.68
    )
    sig_g = sig_g / max(np.max(np.abs(sig_g)), 1e-6) * 0.86
    write_wav_stereo(AUDIO_OUT_DIR / "ep15_gavel_sfx.wav", sig_g, np.roll(sig_g, 20))

    # 3. Heavy Steel Safe Latch Clunk + Creak (1.6s)
    dur_v = 1.6
    nv = int(dur_v * SAMPLE_RATE)
    tv = np.arange(nv, dtype=np.float64) / SAMPLE_RATE
    latch = np.sin(2.0 * np.pi * 118.0 * tv) * np.exp(-tv / 0.045) * 0.72
    creak_f = 240.0 + 140.0 * np.sin(2.0 * np.pi * 3.8 * tv)
    creak = (
        np.sin(2.0 * np.pi * np.cumsum(creak_f) / SAMPLE_RATE)
        + 0.45 * np.sin(2.0 * np.pi * np.cumsum(creak_f * 2.02) / SAMPLE_RATE)
    )
    creak_env = np.clip((tv - 0.18) / 0.14, 0.0, 1.0) * np.exp(-np.maximum(0.0, tv - 0.45) / 0.35)
    sig_v = latch + creak * creak_env * 0.46
    sig_v = sig_v / max(np.max(np.abs(sig_v)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep15_vault_sfx.wav", sig_v, np.roll(sig_v, 28))

    # 4. Debt Deed Reveal Tense Chord (1.65s)
    dur_r = 1.65
    nr = int(dur_r * SAMPLE_RATE)
    tr = np.arange(nr, dtype=np.float64) / SAMPLE_RATE
    swell_env = np.clip(tr / 0.36, 0.0, 1.0) * np.exp(-np.maximum(0.0, tr - 0.82) / 0.36)
    chord = (
        0.46 * np.sin(2.0 * np.pi * 146.83 * tr)
        + 0.34 * np.sin(2.0 * np.pi * 207.65 * tr)
        + 0.24 * np.sin(2.0 * np.pi * 277.18 * tr)
    ) * swell_env
    sig_r = chord / max(np.max(np.abs(chord)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep15_reveal_sfx.wav", sig_r, np.roll(sig_r, 32))

    # 5. Corrugated Rolling Shutter Slamming Down (2.0s)
    dur_sh = 2.0
    nsh = int(dur_sh * SAMPLE_RATE)
    tsh = np.arange(nsh, dtype=np.float64) / SAMPLE_RATE
    rattle = one_pole_lowpass(rng.normal(0.0, 1.0, nsh), 1800.0) - one_pole_lowpass(
        rng.normal(0.0, 1.0, nsh), 220.0
    )
    rattle *= (0.45 + 0.55 * np.abs(np.sin(2.0 * np.pi * 16.0 * tsh))) * np.clip(
        tsh / 0.15, 0.0, 1.0
    ) * np.exp(-np.maximum(0.0, tsh - 1.25) / 0.22)
    slam_i = int(1.52 * SAMPLE_RATE)
    tsl = np.arange(nsh - slam_i, dtype=np.float64) / SAMPLE_RATE
    slam = np.sin(2.0 * np.pi * np.cumsum(42.0 + 75.0 * np.exp(-tsl / 0.05)) / SAMPLE_RATE) * np.exp(
        -tsl / 0.18
    )
    sig_sh = rattle * 0.55
    sig_sh[slam_i:] += slam * 0.92
    sig_sh = sig_sh / max(np.max(np.abs(sig_sh)), 1e-6) * 0.86
    write_wav_stereo(AUDIO_OUT_DIR / "ep15_shutter_sfx.wav", sig_sh, np.roll(sig_sh, 24))


async def main() -> None:
    timeline_payload = await generate_narration_and_timeline(
        "ep15", SCENES, AUDIO_OUT_DIR, DATA_OUT_DIR
    )
    scene_map = {s["id"]: s for s in timeline_payload["scenes"]}
    total_frames = int(timeline_payload["totalFrames"])

    s_hook = scene_map["hook"]
    s_open = scene_map["vault_open"]
    s_rev = scene_map["ledger_reveal"]
    planned_cuts = [
        ("hook_vault", s_hook["startFrame"]),
        ("hook_auction", s_hook["startFrame"] + round(s_hook["durationFrames"] * 0.48)),
        ("warning_whisper", scene_map["warning_whisper"]["startFrame"]),
        ("vault_3a_walk", s_open["startFrame"]),
        ("vault_3b_open", s_open["startFrame"] + round(s_open["durationFrames"] * 0.50)),
        ("deed_4a_macro", s_rev["startFrame"]),
        ("deed_4b_shock", s_rev["startFrame"] + round(s_rev["durationFrames"] * 0.52)),
        ("auctioneer_voice", scene_map["auctioneer_voice"]["startFrame"]),
        ("punchline", scene_map["punchline"]["startFrame"]),
    ]
    validate_min_shot_frames(planned_cuts, total_frames, min_frames=45)

    build_ep15_audio_assets(timeline_payload)
    print(
        json.dumps(
            {
                "narrationWav": str(AUDIO_OUT_DIR / "ep15_narration.wav"),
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
