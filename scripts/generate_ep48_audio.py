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
        "speaker": "ratna",
        "voice": "id-ID-GadisNeural",
        "rate": "+24%",
        "pitch": "-2Hz",
        "text": (
            "Jam dua dini hari di gang stasiun lama, ada kios pas foto berlampu redup kecokelatan. "
            "Bayar empat ribu cetak pas foto, penjaganya janji kredit modal delapan puluh juta langsung lolos."
        ),
        "gapAfterMs": 130,
        "endHoldMs": 0,
        "crimsonWords": {"redup", "kredit", "lolos"},
        "goldWords": {"pas", "foto", "empat", "ribu", "delapan", "puluh", "juta"},
    },
    {
        "id": "alley_warn",
        "speaker": "raka",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+21%",
        "pitch": "-2Hz",
        "text": (
            "Jangan difoto di kios tua itu, Mbak. Tukang foto pojok gang ini sudah hilang terjerat utang dua belas tahun lalu."
        ),
        "gapAfterMs": 130,
        "endHoldMs": 0,
        "crimsonWords": {"jangan", "hilang", "utang"},
        "goldWords": {"foto", "dua", "belas", "tahun"},
    },
    {
        "id": "camera_inspect",
        "speaker": "ratna",
        "voice": "id-ID-GadisNeural",
        "rate": "+24%",
        "pitch": "-2Hz",
        "text": (
            "Demi modal menyelamatkan warung keluarga besok, aku membayar empat ribu dan memutar engkol rol film kamera tua itu. "
            "Seketika lampu kilatnya menyala merah dan selembar foto meluncur sendiri."
        ),
        "gapAfterMs": 130,
        "endHoldMs": 0,
        "crimsonWords": {"merah", "meluncur", "sendiri"},
        "goldWords": {"warung", "empat", "ribu", "kamera"},
    },
    {
        "id": "receipt_reveal",
        "speaker": "ratna",
        "voice": "id-ID-GadisNeural",
        "rate": "+24%",
        "pitch": "-3Hz",
        "text": (
            "Saat kulihat foto merah hangat di tanganku, jantungku langsung berhenti. "
            "Di belakang wajahku berdiri penjaga kios dan delapan puluh juta itu tertulis sebagai mahar arwah yang sah."
        ),
        "gapAfterMs": 130,
        "endHoldMs": 0,
        "crimsonWords": {"berhenti", "penjaga", "arwah"},
        "goldWords": {"delapan", "puluh", "juta", "mahar", "sah"},
    },
    {
        "id": "keeper_voice",
        "speaker": "broker",
        "voice": "en-AU-WilliamMultilingualNeural",
        "rate": "+14%",
        "pitch": "-9Hz",
        "text": (
            "Potretmu sudah tercetak rapi dan modalnya cair, Nak. Mulai malam ini bayanganmu yang menjaga kamera ini selamanya."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"menjaga", "selamanya"},
        "goldWords": {"potretmu", "cair", "kamera"},
    },
    {
        "id": "punchline",
        "speaker": "ratna",
        "voice": "id-ID-GadisNeural",
        "rate": "+24%",
        "pitch": "-4Hz",
        "text": (
            "Saat menoleh ke gang sepi, kios pas foto dan penjaganya lenyap ditelan kabut malam. "
            "Hanya tersisa foto merah di paving bertuliskan Kredit Ratna Lunas."
        ),
        "gapAfterMs": 0,
        "endHoldMs": 680,
        "crimsonWords": {"lenyap", "merah", "kredit"},
        "goldWords": {"ratna", "lunas", "foto"},
    },
]


def build_ep48_audio_assets(timeline: dict) -> None:
    dur_sec = float(timeline["totalDurationSec"])
    n = int(np.ceil(dur_sec * SAMPLE_RATE))
    t = np.arange(n, dtype=np.float64) / SAMPLE_RATE
    scenes = {s["id"]: s for s in timeline["scenes"]}

    cam_s = scenes["camera_inspect"]["startSec"]
    rev_s = scenes["receipt_reveal"]["startSec"]
    keep_s = scenes["keeper_voice"]["startSec"]
    punch_s = scenes["punchline"]["startSec"]

    rng = np.random.default_rng(4811)

    # 1. E Minor Sepia Alley Breeze + Bulb Hum + Drone + Heartbeat + Music Box
    bulb_bed = (
        0.072 * np.sin(2.0 * np.pi * 100.0 * t)
        + 0.032 * np.sin(2.0 * np.pi * 150.0 * t)
    ) * (0.82 + 0.18 * np.sin(2.0 * np.pi * 0.30 * t))
    breeze_l = one_pole_lowpass(rng.normal(0.0, 0.22, n), 620.0) * 0.38
    breeze_r = one_pole_lowpass(rng.normal(0.0, 0.22, n), 620.0) * 0.38

    drone = (
        0.24 * np.sin(2.0 * np.pi * 41.20 * t)  # E1
        + 0.14 * np.sin(2.0 * np.pi * 61.74 * t)  # B1
        + 0.08 * np.clip((t - cam_s) / 2.2, 0.2, 1.0) * np.sin(2.0 * np.pi * 98.00 * t)  # G2
    )

    pulse = np.zeros(n, dtype=np.float64)
    bt = 0.50
    period = 60.0 / 67.0
    while bt < dur_sec - 0.85:
        idx = int(bt * SAMPLE_RATE)
        plen = min(int(0.16 * SAMPLE_RATE), n - idx)
        if plen > 0:
            pt = np.arange(plen, dtype=np.float64) / SAMPLE_RATE
            f_curve = 55.0 * np.exp(-pt / 0.033) + 32.0
            ph = 2.0 * np.pi * np.cumsum(f_curve) / SAMPLE_RATE
            thump = np.sin(ph) * np.exp(-pt / 0.055) * (1.0 - np.exp(-pt / 0.004))
            amp = 0.11 if bt < cam_s else (0.24 if bt < punch_s else 0.19)
            pulse[idx : idx + plen] += thump * amp
        bt += period

    left = bulb_bed + breeze_l + drone + pulse
    right = bulb_bed + breeze_r + drone + pulse

    for st, fr, dr, am, pn in [
        (0.45, 659.25, 1.8, 0.10, 0.18),               # E5
        (cam_s + 0.25, 587.33, 1.7, 0.12, -0.22),      # D5 tense
        (rev_s + 0.25, 493.88, 2.0, 0.14, 0.24),       # B4
        (keep_s + 0.16, 392.00, 1.9, 0.14, -0.18),     # G4
        (punch_s + 0.25, 329.63, 2.5, 0.16, 0.0),      # E4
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
    write_wav_stereo(AUDIO_OUT_DIR / "ep48_bgm.wav", left * norm, right * norm)

    # 2. Distant Station Rail Rumble + Alley Wind (1.7s)
    dur_a = 1.7
    na = int(dur_a * SAMPLE_RATE)
    ta = np.arange(na, dtype=np.float64) / SAMPLE_RATE
    rail = one_pole_lowpass(rng.normal(0.0, 0.90, na), 240.0) * np.clip(ta / 0.22, 0.0, 1.0) * np.exp(-np.maximum(0.0, ta - 0.55) / 0.50) * 0.56
    horn = (np.sin(2.0 * np.pi * 277.0 * ta) + 0.6 * np.sin(2.0 * np.pi * 349.0 * ta)) * np.exp(-((ta - 0.48) ** 2) / (2.0 * 0.11 ** 2)) * 0.32
    sig_a = rail + horn
    sig_a = sig_a / max(np.max(np.abs(sig_a)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep48_alley_sfx.wav", sig_a, np.roll(sig_a, 24))

    # 3. Brass Film Crank Wind + Flash Capacitor Whine + Shutter Snap (1.6s)
    dur_c = 1.6
    nc = int(dur_c * SAMPLE_RATE)
    tc = np.arange(nc, dtype=np.float64) / SAMPLE_RATE
    crank = one_pole_lowpass(rng.normal(0.0, 0.90, nc), 3600.0) * (np.maximum(0.0, np.sin(2.0 * np.pi * 12.0 * tc)) ** 8)
    crank *= np.clip((tc - 0.15) / 0.10, 0.0, 1.0) * np.exp(-np.maximum(0.0, tc - 0.72) / 0.20) * 0.48
    whine = np.sin(2.0 * np.pi * np.cumsum(900.0 + 1800.0 * np.clip(tc / 0.88, 0.0, 1.0)) / SAMPLE_RATE)
    whine *= np.clip((tc - 0.22) / 0.18, 0.0, 1.0) * (tc < 0.90) * 0.24
    shutter = one_pole_lowpass(rng.normal(0.0, 1.0, nc), 4800.0) * np.exp(-((tc - 0.92) ** 2) / (2.0 * 0.016 ** 2)) * 0.72
    sig_c = crank + whine + shutter
    sig_c = sig_c / max(np.max(np.abs(sig_c)), 1e-6) * 0.85
    write_wav_stereo(AUDIO_OUT_DIR / "ep48_camera_sfx.wav", sig_c, np.roll(sig_c, 16))

    # 4. Eerie Sepia Photo Reveal Chord (1.6s)
    dur_rev = 1.6
    nrev = int(dur_rev * SAMPLE_RATE)
    trev = np.arange(nrev, dtype=np.float64) / SAMPLE_RATE
    sw_env = np.clip(trev / 0.34, 0.0, 1.0) * np.exp(-np.maximum(0.0, trev - 0.80) / 0.36)
    chord = (
        0.46 * np.sin(2.0 * np.pi * 164.81 * trev)  # E3
        + 0.34 * np.sin(2.0 * np.pi * 196.00 * trev)  # G3
        + 0.24 * np.sin(2.0 * np.pi * 246.94 * trev)  # B3
    ) * sw_env
    sig_rev = chord / max(np.max(np.abs(chord)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep48_reveal_sfx.wav", sig_rev, np.roll(sig_rev, 28))

    # 5. Heavy Box Camera Door Slam + Low Drop (1.65s)
    dur_dr = 1.65
    ndr = int(dur_dr * SAMPLE_RATE)
    tdr = np.arange(ndr, dtype=np.float64) / SAMPLE_RATE
    slam = (
        one_pole_lowpass(rng.normal(0.0, 0.88, ndr), 2400.0) * np.exp(-((tdr - 0.20) ** 2) / (2.0 * 0.04 ** 2)) * 0.56
        + np.sin(2.0 * np.pi * 580.0 * tdr) * np.exp(-np.maximum(0.0, tdr - 0.20) / 0.075) * (tdr >= 0.20) * 0.40
    )
    drop = np.sin(2.0 * np.pi * np.cumsum(300.0 * np.exp(-tdr / 0.42) + 33.0) / SAMPLE_RATE) * np.exp(-tdr / 0.60) * 0.62
    sig_dr = slam + drop
    sig_dr = sig_dr / max(np.max(np.abs(sig_dr)), 1e-6) * 0.85
    write_wav_stereo(AUDIO_OUT_DIR / "ep48_drop_sfx.wav", sig_dr, np.roll(sig_dr, 24))


async def main() -> None:
    timeline_payload = await generate_narration_and_timeline(
        "ep48", SCENES, AUDIO_OUT_DIR, DATA_OUT_DIR
    )
    scene_map = {s["id"]: s for s in timeline_payload["scenes"]}
    total_frames = int(timeline_payload["totalFrames"])

    s_hook = scene_map["hook"]
    s_cam = scene_map["camera_inspect"]
    s_rev = scene_map["receipt_reveal"]
    planned_cuts = [
        ("hook_stall", s_hook["startFrame"]),
        ("hook_ratna", s_hook["startFrame"] + round(s_hook["durationFrames"] * 0.48)),
        ("alley_warn", scene_map["alley_warn"]["startFrame"]),
        ("camera_3a_walk", s_cam["startFrame"]),
        ("camera_3b_macro", s_cam["startFrame"] + round(s_cam["durationFrames"] * 0.50)),
        ("receipt_4a_macro", s_rev["startFrame"]),
        ("receipt_4b_shock", s_rev["startFrame"] + round(s_rev["durationFrames"] * 0.52)),
        ("keeper_voice", scene_map["keeper_voice"]["startFrame"]),
        ("punchline", scene_map["punchline"]["startFrame"]),
    ]
    validate_min_shot_frames(planned_cuts, total_frames, min_frames=45)

    build_ep48_audio_assets(timeline_payload)
    print(
        json.dumps(
            {
                "narrationWav": str(AUDIO_OUT_DIR / "ep48_narration.wav"),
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
