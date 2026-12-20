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
        "speaker": "bima",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+18%",
        "pitch": "-2Hz",
        "text": (
            "Saat senja di ujung dermaga pelabuhan lama, ada lapak beli emas tanpa surat dengan harga gila. "
            "Emas sepuluh gram dibayar tiga puluh juta tunai, dua kali lipat harga toko."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"senja", "tanpa", "surat", "gila"},
        "goldWords": {"emas", "sepuluh", "tiga", "puluh", "juta"},
    },
    {
        "id": "harbor_warn",
        "speaker": "tara",
        "voice": "id-ID-GadisNeural",
        "rate": "+21%",
        "pitch": "-2Hz",
        "text": (
            "Jangan pernah jual cincinmu ke lapak pelabuhan itu, Mas. Pembelinya tidak memakai uang hidup."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"jangan", "tidak", "uang", "hidup"},
        "goldWords": {"jual", "pelabuhan"},
    },
    {
        "id": "case_inspect",
        "speaker": "bima",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+18%",
        "pitch": "-2Hz",
        "text": (
            "Karena butuh dana cepat bayar utang, aku tetap menaruh kalung emas sepuluh gram ke kotak beludru. "
            "Seketika layar timbangan digital berkedip merah dan emasnya berubah hitam pekat."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"merah", "hitam", "pekat"},
        "goldWords": {"kalung", "emas", "sepuluh", "gram"},
    },
    {
        "id": "slip_reveal",
        "speaker": "bima",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+18%",
        "pitch": "-3Hz",
        "text": (
            "Begitu kubuka kwitansi pelabuhan di dalam kotak, nafasku langsung terhenti. "
            "Selisih lima belas juta dicatat sebagai uang muka pembelian tubuh dan nama pemilik kalung."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"terhenti", "tubuh", "pemilik"},
        "goldWords": {"lima", "belas", "juta", "muka"},
    },
    {
        "id": "buyer_voice",
        "speaker": "boss",
        "voice": "en-AU-WilliamMultilingualNeural",
        "rate": "+12%",
        "pitch": "-9Hz",
        "text": (
            "Tiga puluh jutamu sudah lunas dibayar, Nak. Sekarang pemilik kalungnya ikut berlayar bersama kami."
        ),
        "gapAfterMs": 150,
        "endHoldMs": 0,
        "crimsonWords": {"berlayar", "bersama", "kami"},
        "goldWords": {"tiga", "puluh", "jutamu", "lunas"},
    },
    {
        "id": "punchline",
        "speaker": "bima",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+18%",
        "pitch": "-4Hz",
        "text": (
            "Saat menoleh balik ke pinggir dermaga, lapak emas dan pembelinya lenyap ditelan kabut senja. "
            "Uang di tanganku berubah besi berkarat, sementara papan pelabuhan menyala merah muatan baru Bima."
        ),
        "gapAfterMs": 0,
        "endHoldMs": 680,
        "crimsonWords": {"lenyap", "berkarat", "merah", "bima"},
        "goldWords": {"muatan", "baru", "pelabuhan"},
    },
]


def build_ep29_audio_assets(timeline: dict) -> None:
    dur_sec = float(timeline["totalDurationSec"])
    n = int(np.ceil(dur_sec * SAMPLE_RATE))
    t = np.arange(n, dtype=np.float64) / SAMPLE_RATE
    scenes = {s["id"]: s for s in timeline["scenes"]}

    case_s = scenes["case_inspect"]["startSec"]
    rev_s = scenes["slip_reveal"]["startSec"]
    buy_s = scenes["buyer_voice"]["startSec"]
    punch_s = scenes["punchline"]["startSec"]

    rng = np.random.default_rng(2909)

    # 1. Twilight Stone Quay Swell + D# Minor Harbor Drone + Music Box
    sea_l = (
        one_pole_lowpass(rng.normal(0.0, 0.25, n), 780.0)
        - one_pole_lowpass(rng.normal(0.0, 0.25, n), 140.0)
    ) * (0.65 + 0.35 * np.sin(2.0 * np.pi * 0.18 * t))
    sea_r = (
        one_pole_lowpass(rng.normal(0.0, 0.25, n), 780.0)
        - one_pole_lowpass(rng.normal(0.0, 0.25, n), 140.0)
    ) * (0.65 + 0.35 * np.cos(2.0 * np.pi * 0.18 * t))

    drone = (
        0.26 * np.sin(2.0 * np.pi * 38.89 * t)  # D#1
        + 0.16 * np.sin(2.0 * np.pi * 58.27 * t)  # A#1
        + 0.08 * np.clip((t - case_s) / 2.2, 0.2, 1.0) * np.sin(2.0 * np.pi * 92.50 * t)  # F#2
    )

    pulse = np.zeros(n, dtype=np.float64)
    bt = 0.55
    period = 60.0 / 69.0
    while bt < dur_sec - 0.85:
        idx = int(bt * SAMPLE_RATE)
        plen = min(int(0.16 * SAMPLE_RATE), n - idx)
        if plen > 0:
            pt = np.arange(plen, dtype=np.float64) / SAMPLE_RATE
            f_curve = 55.0 * np.exp(-pt / 0.032) + 32.0
            ph = 2.0 * np.pi * np.cumsum(f_curve) / SAMPLE_RATE
            thump = np.sin(ph) * np.exp(-pt / 0.056) * (1.0 - np.exp(-pt / 0.004))
            amp = 0.11 if bt < case_s else (0.24 if bt < punch_s else 0.19)
            pulse[idx : idx + plen] += thump * amp
        bt += period

    left = sea_l * 0.22 + drone + pulse
    right = sea_r * 0.22 + drone + pulse

    for st, fr, dr, am, pn in [
        (0.42, 622.25, 1.7, 0.10, 0.18),
        (case_s + 0.32, 554.37, 1.8, 0.12, -0.22),
        (rev_s + 0.25, 466.16, 2.0, 0.14, 0.24),
        (buy_s + 0.15, 369.99, 1.9, 0.14, -0.18),
        (punch_s + 0.25, 311.13, 2.5, 0.16, 0.0),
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
    write_wav_stereo(AUDIO_OUT_DIR / "ep29_bgm.wav", left * norm, right * norm)

    # 2. Harbor Sea Wind + Rope Quay Creak Intro (1.7s)
    dur_h = 1.7
    nh = int(dur_h * SAMPLE_RATE)
    th = np.arange(nh, dtype=np.float64) / SAMPLE_RATE
    quay_wave = (
        one_pole_lowpass(rng.normal(0.0, 0.85, nh), 960.0)
        - one_pole_lowpass(rng.normal(0.0, 0.85, nh), 170.0)
    ) * np.clip(th / 0.24, 0.0, 1.0) * np.exp(-np.maximum(0.0, th - 0.50) / 0.50)
    rope = np.sin(2.0 * np.pi * (152.0 + 30.0 * np.sin(2.0 * np.pi * 4.2 * th)) * th) * np.exp(-th / 0.58) * 0.34
    sig_h = quay_wave * 0.60 + rope
    sig_h = sig_h / max(np.max(np.abs(sig_h)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep29_harbor_sfx.wav", sig_h, np.roll(sig_h, 24))

    # 3. Digital Gold Scale Beep + Velvet Case Slam (1.6s)
    dur_sc = 1.6
    nsc = int(dur_sc * SAMPLE_RATE)
    tsc = np.arange(nsc, dtype=np.float64) / SAMPLE_RATE
    clink = (
        0.52 * np.sin(2.0 * np.pi * 1480.0 * tsc) * np.exp(-tsc / 0.20)
        + 0.36 * np.sin(2.0 * np.pi * 2340.0 * tsc) * np.exp(-tsc / 0.14)
    )
    beep_i = int(0.45 * SAMPLE_RATE)
    t_b = np.arange(nsc - beep_i, dtype=np.float64) / SAMPLE_RATE
    beep = (
        0.48 * np.sin(2.0 * np.pi * 880.0 * t_b) * (0.5 + 0.5 * np.sin(2.0 * np.pi * 7.5 * t_b))
        * np.exp(-t_b / 0.50)
    )
    sig_sc = clink
    sig_sc[beep_i:] += beep
    sig_sc = sig_sc / max(np.max(np.abs(sig_sc)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep29_scale_sfx.wav", sig_sc, np.roll(sig_sc, 20))

    # 4. Eerie Dusk Slip Reveal Chord (1.6s)
    dur_rev = 1.6
    nrev = int(dur_rev * SAMPLE_RATE)
    trev = np.arange(nrev, dtype=np.float64) / SAMPLE_RATE
    sw_env = np.clip(trev / 0.34, 0.0, 1.0) * np.exp(-np.maximum(0.0, trev - 0.80) / 0.36)
    chord = (
        0.46 * np.sin(2.0 * np.pi * 155.56 * trev)
        + 0.34 * np.sin(2.0 * np.pi * 233.08 * trev)
        + 0.24 * np.sin(2.0 * np.pi * 293.66 * trev)
    ) * sw_env
    sig_rev = chord / max(np.max(np.abs(chord)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep29_reveal_sfx.wav", sig_rev, np.roll(sig_rev, 28))

    # 5. Distant Deep Cargo Ship Foghorn + Rust Clank (1.65s)
    dur_ho = 1.65
    nho = int(dur_ho * SAMPLE_RATE)
    tho = np.arange(nho, dtype=np.float64) / SAMPLE_RATE
    horn_env = np.clip(tho / 0.24, 0.0, 1.0) * np.exp(-np.maximum(0.0, tho - 0.82) / 0.36)
    horn = (
        0.54 * np.sin(2.0 * np.pi * 77.78 * tho)
        + 0.36 * np.sin(2.0 * np.pi * 116.54 * tho)
        + 0.20 * np.sin(2.0 * np.pi * 155.56 * tho)
    ) * horn_env
    rust_i = int(0.18 * SAMPLE_RATE)
    tr_sub = np.arange(nho - rust_i, dtype=np.float64) / SAMPLE_RATE
    clank = np.sin(2.0 * np.pi * 410.0 * tr_sub) * np.exp(-tr_sub / 0.14) * 0.36
    sig_ho = horn
    sig_ho[rust_i:] += clank
    sig_ho = sig_ho / max(np.max(np.abs(sig_ho)), 1e-6) * 0.85
    write_wav_stereo(AUDIO_OUT_DIR / "ep29_horn_sfx.wav", sig_ho, np.roll(sig_ho, 24))


async def main() -> None:
    timeline_payload = await generate_narration_and_timeline(
        "ep29", SCENES, AUDIO_OUT_DIR, DATA_OUT_DIR
    )
    scene_map = {s["id"]: s for s in timeline_payload["scenes"]}
    total_frames = int(timeline_payload["totalFrames"])

    s_hook = scene_map["hook"]
    s_case = scene_map["case_inspect"]
    s_rev = scene_map["slip_reveal"]
    planned_cuts = [
        ("hook_quay", s_hook["startFrame"]),
        ("hook_bima", s_hook["startFrame"] + round(s_hook["durationFrames"] * 0.48)),
        ("harbor_warn", scene_map["harbor_warn"]["startFrame"]),
        ("case_3a_pay", s_case["startFrame"]),
        ("case_3b_macro", s_case["startFrame"] + round(s_case["durationFrames"] * 0.50)),
        ("slip_4a_macro", s_rev["startFrame"]),
        ("slip_4b_shock", s_rev["startFrame"] + round(s_rev["durationFrames"] * 0.52)),
        ("buyer_voice", scene_map["buyer_voice"]["startFrame"]),
        ("punchline", scene_map["punchline"]["startFrame"]),
    ]
    validate_min_shot_frames(planned_cuts, total_frames, min_frames=45)

    build_ep29_audio_assets(timeline_payload)
    print(
        json.dumps(
            {
                "narrationWav": str(AUDIO_OUT_DIR / "ep29_narration.wav"),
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
