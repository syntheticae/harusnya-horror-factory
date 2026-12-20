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
        "speaker": "reza",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+21%",
        "pitch": "-2Hz",
        "text": (
            "Jam satu lewat dua puluh di teras belakang, kulkas bekas empat ratus ribu yang baru kubeli mulai mendengung kencang. "
            "Padahal kabel listriknya masih tergulung di lantai dan belum pernah kucolokkan."
        ),
        "gapAfterMs": 130,
        "endHoldMs": 0,
        "crimsonWords": {"mendengung", "belum", "tergulung"},
        "goldWords": {"kulkas", "bekas", "empat", "ratus", "ribu"},
    },
    {
        "id": "warn",
        "speaker": "intan",
        "voice": "id-ID-GadisNeural",
        "rate": "+24%",
        "pitch": "-2Hz",
        "text": (
            "Jangan pernah buka pintu atasnya, Mas. Penjualnya buru-buru pergi tadi sore karena pemilik sebelumnya ditemukan membeku di dekat kulkas itu."
        ),
        "gapAfterMs": 130,
        "endHoldMs": 0,
        "crimsonWords": {"jangan", "membeku", "pergi"},
        "goldWords": {"pintu", "atasnya", "kulkas"},
    },
    {
        "id": "fridge_inspect",
        "speaker": "reza",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+21%",
        "pitch": "-2Hz",
        "text": (
            "Karena penasaran hawa es yang makin menusuk, aku tetap menarik pegangan besi pintu atasnya. "
            "Seketika bunga es merah menebal di rak dan lampu suhu turun ke minus delapan belas."
        ),
        "gapAfterMs": 130,
        "endHoldMs": 0,
        "crimsonWords": {"merah", "minus", "menusuk"},
        "goldWords": {"pegangan", "bunga", "suhu", "delapan", "belas"},
    },
    {
        "id": "label_reveal",
        "speaker": "reza",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+21%",
        "pitch": "-3Hz",
        "text": (
            "Saat kusorot label kuning yang tertempel di balik pintunya, tanganku langsung gemetar hebat. "
            "Di situ tertulis mesin pendingin rusak sejak enam tahun lalu, tapi sensornya mencatat satu detak di dalam."
        ),
        "gapAfterMs": 130,
        "endHoldMs": 0,
        "crimsonWords": {"gemetar", "rusak", "detak"},
        "goldWords": {"label", "kuning", "enam", "tahun"},
    },
    {
        "id": "owner_voice",
        "speaker": "surya",
        "voice": "en-AU-WilliamMultilingualNeural",
        "rate": "+15%",
        "pitch": "-9Hz",
        "text": (
            "Terima kasih sudah membuka pintunya, Nak. Di dalam sini terlalu sempit, sekarang gantian kamu yang merasakan dinginnya."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"sempit", "gantian", "dinginnya"},
        "goldWords": {"terima", "kasih", "pintunya"},
    },
    {
        "id": "punchline",
        "speaker": "reza",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+21%",
        "pitch": "-4Hz",
        "text": (
            "Begitu pintu kulkas membanting tertutup sendiri, sosok di ambang teras mendadak hilang tanpa jejak. "
            "Namun kaca depan freezer berembun merah dengan tulisan Suhu Minus Delapan Belas Milik Reza."
        ),
        "gapAfterMs": 0,
        "endHoldMs": 680,
        "crimsonWords": {"membanting", "merah", "minus"},
        "goldWords": {"kaca", "freezer", "milik", "reza"},
    },
]


def build_ep53_audio_assets(timeline: dict) -> None:
    dur_sec = float(timeline["totalDurationSec"])
    n = int(np.ceil(dur_sec * SAMPLE_RATE))
    t = np.arange(n, dtype=np.float64) / SAMPLE_RATE
    scenes = {s["id"]: s for s in timeline["scenes"]}

    insp_s = scenes["fridge_inspect"]["startSec"]
    rev_s = scenes["label_reveal"]["startSec"]
    own_s = scenes["owner_voice"]["startSec"]
    punch_s = scenes["punchline"]["startSec"]

    rng = np.random.default_rng(5311)

    # 1. D-Minor Vintage Fridge Compressor Ambience (sepia hum + wind + drone + heartbeat + music box)
    compressor = (
        0.072 * np.sin(2.0 * np.pi * 60.0 * t)
        + 0.032 * np.sin(2.0 * np.pi * 120.0 * t)
        + 0.016 * np.sin(2.0 * np.pi * 180.0 * t)
    ) * (0.78 + 0.22 * np.sin(2.0 * np.pi * 0.35 * t))
    wind_l = one_pole_lowpass(rng.normal(0.0, 0.20, n), 460.0) * 0.34
    wind_r = one_pole_lowpass(rng.normal(0.0, 0.20, n), 460.0) * 0.34

    drone = (
        0.24 * np.sin(2.0 * np.pi * 36.71 * t)  # D1
        + 0.14 * np.sin(2.0 * np.pi * 55.00 * t)  # A1
        + 0.08 * np.clip((t - insp_s) / 2.2, 0.2, 1.0) * np.sin(2.0 * np.pi * 87.31 * t)  # F2
    )

    pulse = np.zeros(n, dtype=np.float64)
    bt = 0.50
    period = 60.0 / 64.0
    while bt < dur_sec - 0.85:
        idx = int(bt * SAMPLE_RATE)
        plen = min(int(0.16 * SAMPLE_RATE), n - idx)
        if plen > 0:
            pt = np.arange(plen, dtype=np.float64) / SAMPLE_RATE
            f_curve = 52.0 * np.exp(-pt / 0.034) + 30.0
            ph = 2.0 * np.pi * np.cumsum(f_curve) / SAMPLE_RATE
            thump = np.sin(ph) * np.exp(-pt / 0.055) * (1.0 - np.exp(-pt / 0.004))
            amp = 0.11 if bt < insp_s else (0.24 if bt < punch_s else 0.19)
            pulse[idx : idx + plen] += thump * amp
        bt += period

    left = compressor + wind_l + drone + pulse
    right = compressor + wind_r + drone + pulse

    for st, fr, dr, am, pn in [
        (0.45, 587.33, 1.8, 0.10, 0.18),              # D5
        (insp_s + 0.25, 554.37, 1.7, 0.12, -0.22),    # C#5 tense
        (rev_s + 0.25, 440.00, 2.0, 0.14, 0.24),      # A4
        (own_s + 0.16, 349.23, 1.9, 0.14, -0.18),     # F4
        (punch_s + 0.25, 293.66, 2.5, 0.16, 0.0),     # D4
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
    write_wav_stereo(AUDIO_OUT_DIR / "ep53_bgm.wav", left * norm, right * norm)

    # 2. Compressor Rattle Startup + Metallic Ping (1.7s)
    dur_h = 1.7
    nh = int(dur_h * SAMPLE_RATE)
    th = np.arange(nh, dtype=np.float64) / SAMPLE_RATE
    rattle = (
        one_pole_lowpass(rng.normal(0.0, 0.90, nh), 920.0)
        * (0.55 + 0.45 * np.sin(2.0 * np.pi * 19.0 * th))
        * np.clip(th / 0.16, 0.0, 1.0)
        * np.exp(-np.maximum(0.0, th - 0.55) / 0.45)
        * 0.54
    )
    ping = (
        np.sin(2.0 * np.pi * 620.0 * th)
        * np.exp(-((th - 0.28) ** 2) / (2.0 * 0.06 ** 2))
        * 0.42
    )
    sig_h = rattle + ping
    sig_h = sig_h / max(np.max(np.abs(sig_h)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep53_hum_sfx.wav", sig_h, np.roll(sig_h, 18))

    # 3. Magnetic Seal Pull + Frost Crackle + Freezer Door Creak (1.6s)
    dur_c = 1.6
    nc = int(dur_c * SAMPLE_RATE)
    tc = np.arange(nc, dtype=np.float64) / SAMPLE_RATE
    pop = (
        one_pole_lowpass(rng.normal(0.0, 0.96, nc), 1800.0)
        * np.exp(-((tc - 0.18) ** 2) / (2.0 * 0.025 ** 2))
        * 0.62
    )
    crackle = (
        one_pole_lowpass(rng.normal(0.0, 0.62, nc), 3600.0)
        * (np.sin(2.0 * np.pi * 24.0 * tc) > 0.55)
        * np.clip((tc - 0.30) / 0.12, 0.0, 1.0)
        * np.exp(-np.maximum(0.0, tc - 0.85) / 0.30)
        * 0.44
    )
    creak = (
        np.sin(2.0 * np.pi * (420.0 - 110.0 * tc) * tc)
        * np.clip((tc - 0.24) / 0.15, 0.0, 1.0)
        * np.exp(-np.maximum(0.0, tc - 0.68) / 0.25)
        * 0.26
    )
    sig_c = pop + crackle + creak
    sig_c = sig_c / max(np.max(np.abs(sig_c)), 1e-6) * 0.85
    write_wav_stereo(AUDIO_OUT_DIR / "ep53_creak_sfx.wav", sig_c, np.roll(sig_c, 16))

    # 4. D-Minor Horror Chord Swell (1.6s)
    dur_rev = 1.6
    nrev = int(dur_rev * SAMPLE_RATE)
    trev = np.arange(nrev, dtype=np.float64) / SAMPLE_RATE
    sw_env = np.clip(trev / 0.32, 0.0, 1.0) * np.exp(-np.maximum(0.0, trev - 0.78) / 0.36)
    chord = (
        0.46 * np.sin(2.0 * np.pi * 146.83 * trev)  # D3
        + 0.34 * np.sin(2.0 * np.pi * 174.61 * trev)  # F3
        + 0.26 * np.sin(2.0 * np.pi * 207.65 * trev)  # Ab3 tritone
    ) * sw_env
    sig_rev = chord / max(np.max(np.abs(chord)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep53_reveal_sfx.wav", sig_rev, np.roll(sig_rev, 28))

    # 5. Heavy Freezer Door Slam + Glass Frost Crack + Sub-Bass Drop (1.65s)
    dur_sl = 1.65
    nsl = int(dur_sl * SAMPLE_RATE)
    tsl = np.arange(nsl, dtype=np.float64) / SAMPLE_RATE
    slam = (
        one_pole_lowpass(rng.normal(0.0, 0.96, nsl), 2000.0)
        * np.exp(-((tsl - 0.20) ** 2) / (2.0 * 0.032 ** 2))
        * 0.70
        + np.sin(2.0 * np.pi * 84.0 * tsl)
        * np.exp(-np.maximum(0.0, tsl - 0.20) / 0.14)
        * (tsl >= 0.20)
        * 0.48
    )
    drop = (
        np.sin(2.0 * np.pi * np.cumsum(260.0 * np.exp(-tsl / 0.42) + 32.0) / SAMPLE_RATE)
        * np.exp(-tsl / 0.62)
        * 0.56
    )
    sig_sl = slam + drop
    sig_sl = sig_sl / max(np.max(np.abs(sig_sl)), 1e-6) * 0.85
    write_wav_stereo(AUDIO_OUT_DIR / "ep53_slam_sfx.wav", sig_sl, np.roll(sig_sl, 24))


async def main() -> None:
    import sys

    if "--bgm-only" in sys.argv:
        timeline_path = DATA_OUT_DIR / "ep53_timeline.json"
        timeline_payload = json.loads(timeline_path.read_text(encoding="utf-8"))
        build_ep53_audio_assets(timeline_payload)
        print(
            json.dumps(
                {
                    "bgmOnly": True,
                    "episode": "ep53",
                    "totalFrames": timeline_payload["totalFrames"],
                }
            )
        )
        return

    timeline_payload = await generate_narration_and_timeline(
        "ep53", SCENES, AUDIO_OUT_DIR, DATA_OUT_DIR
    )
    scene_map = {s["id"]: s for s in timeline_payload["scenes"]}
    total_frames = int(timeline_payload["totalFrames"])

    s_hook = scene_map["hook"]
    s_insp = scene_map["fridge_inspect"]
    s_rev = scene_map["label_reveal"]
    planned_cuts = [
        ("hook_wide", s_hook["startFrame"]),
        ("hook_reza", s_hook["startFrame"] + round(s_hook["durationFrames"] * 0.48)),
        ("warn", scene_map["warn"]["startFrame"]),
        ("fridge_walk", s_insp["startFrame"]),
        ("fridge_macro", s_insp["startFrame"] + round(s_insp["durationFrames"] * 0.50)),
        ("label_macro", s_rev["startFrame"]),
        ("label_shock", s_rev["startFrame"] + round(s_rev["durationFrames"] * 0.52)),
        ("owner_voice", scene_map["owner_voice"]["startFrame"]),
        ("punchline", scene_map["punchline"]["startFrame"]),
    ]
    validate_min_shot_frames(planned_cuts, total_frames, min_frames=45)

    build_ep53_audio_assets(timeline_payload)
    print(
        json.dumps(
            {
                "narrationWav": str(AUDIO_OUT_DIR / "ep53_narration.wav"),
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
