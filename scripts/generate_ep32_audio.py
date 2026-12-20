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
        "speaker": "bagas",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+18%",
        "pitch": "-2Hz",
        "text": (
            "Jam satu malam di pinggir jalan sepi, ada lapak besi tua pasang harga tidak masuk akal. "
            "Besi sekilo dibeli lima ratus ribu tunai, jadi aku menepi."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"malam", "sepi", "tua"},
        "goldWords": {"sekilo", "lima", "ratus", "ribu"},
    },
    {
        "id": "yard_warn",
        "speaker": "ratna",
        "voice": "id-ID-GadisNeural",
        "rate": "+21%",
        "pitch": "-2Hz",
        "text": (
            "Jangan timbang apa pun di situ, Mas. Lapak besi itu sudah tutup sejak mandornya tewas tertimbun."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"jangan", "tutup", "tewas", "tertimbun"},
        "goldWords": {"timbang", "lapak", "besi"},
    },
    {
        "id": "scale_inspect",
        "speaker": "bagas",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+18%",
        "pitch": "-2Hz",
        "text": (
            "Karena butuh bayar cicilan besok, aku tetap menaruh besi ke timbangan digital itu. "
            "Seketika layarnya berkedip merah darah dan angka melonjak ke enam puluh dua kilo."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"merah", "darah", "enam", "dua"},
        "goldWords": {"cicilan", "timbangan", "digital", "kilo"},
    },
    {
        "id": "slip_reveal",
        "speaker": "bagas",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+18%",
        "pitch": "-3Hz",
        "text": (
            "Begitu kubaca nota berkarat itu, kakiku langsung dingin. "
            "Yang dibeli bukan besi karatan itu, melainkan berat tubuhku sendiri untuk menggantikan mandor lama di bawah tanah."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"dingin", "tubuhku", "mandor", "tanah"},
        "goldWords": {"nota", "dibeli", "berat"},
    },
    {
        "id": "weigher_voice",
        "speaker": "scammer",
        "voice": "en-AU-WilliamMultilingualNeural",
        "rate": "+12%",
        "pitch": "-9Hz",
        "text": (
            "Timbangan enam puluh dua kilomu sudah pas dan lunas, Nak. Sekarang giliranmu menjaga timbangan malam ini."
        ),
        "gapAfterMs": 150,
        "endHoldMs": 0,
        "crimsonWords": {"giliranmu", "menjaga", "malam"},
        "goldWords": {"enam", "dua", "kilomu", "lunas"},
    },
    {
        "id": "punchline",
        "speaker": "bagas",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+18%",
        "pitch": "-4Hz",
        "text": (
            "Saat menoleh ke pinggir jalan, lapak rongsok dan penjaganya lenyap ditelan kabut. "
            "Hanya tersisa rantai besi dingin dan papan merah menyala berat lunas milik Bagas."
        ),
        "gapAfterMs": 0,
        "endHoldMs": 680,
        "crimsonWords": {"lenyap", "dingin", "merah", "bagas"},
        "goldWords": {"berat", "lunas", "papan"},
    },
]


def build_ep32_audio_assets(timeline: dict) -> None:
    dur_sec = float(timeline["totalDurationSec"])
    n = int(np.ceil(dur_sec * SAMPLE_RATE))
    t = np.arange(n, dtype=np.float64) / SAMPLE_RATE
    scenes = {s["id"]: s for s in timeline["scenes"]}

    scale_s = scenes["scale_inspect"]["startSec"]
    rev_s = scenes["slip_reveal"]["startSec"]
    weigh_s = scenes["weigher_voice"]["startSec"]
    punch_s = scenes["punchline"]["startSec"]

    rng = np.random.default_rng(3211)

    # 1. E Minor Drone + Industrial Scrap Fluorescent Hum + Sub Pulse + Music Box
    hum_l = (
        one_pole_lowpass(rng.normal(0.0, 0.24, n), 1400.0)
        - one_pole_lowpass(rng.normal(0.0, 0.24, n), 240.0)
    ) * (0.72 + 0.28 * np.sin(2.0 * np.pi * 0.22 * t))
    hum_r = (
        one_pole_lowpass(rng.normal(0.0, 0.24, n), 1400.0)
        - one_pole_lowpass(rng.normal(0.0, 0.24, n), 240.0)
    ) * (0.72 + 0.28 * np.cos(2.0 * np.pi * 0.22 * t))

    elec_buzz = 0.035 * np.sin(2.0 * np.pi * 100.0 * t) + 0.02 * np.sin(2.0 * np.pi * 200.0 * t)
    drone = (
        0.26 * np.sin(2.0 * np.pi * 41.20 * t)  # E1
        + 0.16 * np.sin(2.0 * np.pi * 61.74 * t)  # B1
        + 0.08 * np.clip((t - scale_s) / 2.0, 0.2, 1.0) * np.sin(2.0 * np.pi * 98.00 * t)  # G2
        + elec_buzz
    )

    pulse = np.zeros(n, dtype=np.float64)
    bt = 0.55
    period = 60.0 / 70.0
    while bt < dur_sec - 0.85:
        idx = int(bt * SAMPLE_RATE)
        plen = min(int(0.16 * SAMPLE_RATE), n - idx)
        if plen > 0:
            pt = np.arange(plen, dtype=np.float64) / SAMPLE_RATE
            f_curve = 55.0 * np.exp(-pt / 0.032) + 32.0
            ph = 2.0 * np.pi * np.cumsum(f_curve) / SAMPLE_RATE
            thump = np.sin(ph) * np.exp(-pt / 0.055) * (1.0 - np.exp(-pt / 0.004))
            amp = 0.11 if bt < scale_s else (0.24 if bt < punch_s else 0.19)
            pulse[idx : idx + plen] += thump * amp
        bt += period

    left = hum_l * 0.22 + drone + pulse
    right = hum_r * 0.22 + drone + pulse

    for st, fr, dr, am, pn in [
        (0.45, 659.25, 1.7, 0.10, 0.18),  # E5
        (scale_s + 0.28, 587.33, 1.8, 0.12, -0.20),  # D5
        (rev_s + 0.25, 493.88, 2.0, 0.14, 0.22),  # B4
        (weigh_s + 0.18, 392.00, 1.9, 0.14, -0.18),  # G4
        (punch_s + 0.25, 329.63, 2.4, 0.16, 0.0),  # E4
    ]:
        add_music_box_note(left, right, st, fr, dr, am, pn, detune_hz=1.7)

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
    write_wav_stereo(AUDIO_OUT_DIR / "ep32_bgm.wav", left * norm, right * norm)

    # 2. Yard Wind + Distant Fluorescent Lamp Buzz Intro (1.7s)
    dur_y = 1.7
    ny = int(dur_y * SAMPLE_RATE)
    ty = np.arange(ny, dtype=np.float64) / SAMPLE_RATE
    wind = (
        one_pole_lowpass(rng.normal(0.0, 0.85, ny), 1200.0)
        - one_pole_lowpass(rng.normal(0.0, 0.85, ny), 190.0)
    ) * np.clip(ty / 0.24, 0.0, 1.0) * np.exp(-np.maximum(0.0, ty - 0.60) / 0.48)
    flicker_hum = (
        np.sin(2.0 * np.pi * 120.0 * ty) * (0.35 + 0.65 * np.clip(np.sin(2.0 * np.pi * 7.5 * ty), 0.0, 1.0)) * 0.25
    ) * np.exp(-np.maximum(0.0, ty - 0.45) / 0.55)
    sig_y = wind * 0.72 + flicker_hum
    sig_y = sig_y / max(np.max(np.abs(sig_y)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep32_yard_sfx.wav", sig_y, np.roll(sig_y, 22))

    # 3. Digital Scale Beep + Heavy Iron Thud + Red Overload Buzz (1.6s)
    dur_s = 1.6
    ns = int(dur_s * SAMPLE_RATE)
    sig_s = np.zeros(ns, dtype=np.float64)
    # Heavy metal clank onto scale platform at 0.12s
    clank_len = min(int(0.38 * SAMPLE_RATE), ns - int(0.12 * SAMPLE_RATE))
    if clank_len > 0:
        tc = np.arange(clank_len, dtype=np.float64) / SAMPLE_RATE
        clank = (
            0.55 * np.sin(2.0 * np.pi * 165.0 * tc) * np.exp(-tc / 0.08)
            + 0.40 * np.sin(2.0 * np.pi * 540.0 * tc) * np.exp(-tc / 0.06)
            + 0.25 * np.sin(2.0 * np.pi * 1180.0 * tc) * np.exp(-tc / 0.04)
        )
        i0 = int(0.12 * SAMPLE_RATE)
        sig_s[i0 : i0 + clank_len] += clank
    # Overload warning beeps
    for st_k, freq_k in ((0.56, 1480.0), (0.78, 1480.0), (1.02, 820.0)):
        idx = int(st_k * SAMPLE_RATE)
        blen = min(int(0.14 * SAMPLE_RATE), ns - idx)
        if blen > 0:
            tb = np.arange(blen, dtype=np.float64) / SAMPLE_RATE
            sig_s[idx : idx + blen] += np.sin(2.0 * np.pi * freq_k * tb) * np.exp(-tb / 0.05) * 0.65
    sig_s = sig_s / max(np.max(np.abs(sig_s)), 1e-6) * 0.85
    write_wav_stereo(AUDIO_OUT_DIR / "ep32_scale_sfx.wav", sig_s, np.roll(sig_s, 18))

    # 4. Eerie Rusted Slip Reveal Chord (1.6s)
    dur_rev = 1.6
    nrev = int(dur_rev * SAMPLE_RATE)
    trev = np.arange(nrev, dtype=np.float64) / SAMPLE_RATE
    sw_env = np.clip(trev / 0.34, 0.0, 1.0) * np.exp(-np.maximum(0.0, trev - 0.80) / 0.36)
    chord = (
        0.46 * np.sin(2.0 * np.pi * 164.81 * trev)  # E3
        + 0.34 * np.sin(2.0 * np.pi * 246.94 * trev)  # B3
        + 0.24 * np.sin(2.0 * np.pi * 293.66 * trev)  # D4
    ) * sw_env
    sig_rev = chord / max(np.max(np.abs(chord)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep32_reveal_sfx.wav", sig_rev, np.roll(sig_rev, 28))

    # 5. Cold Chain Drop + Metallic Ring + Low Power-Down (1.65s)
    dur_ch = 1.65
    nch = int(dur_ch * SAMPLE_RATE)
    tch = np.arange(nch, dtype=np.float64) / SAMPLE_RATE
    ring = (
        0.48 * np.sin(2.0 * np.pi * 680.0 * tch) * np.exp(-tch / 0.22)
        + 0.36 * np.sin(2.0 * np.pi * 1120.0 * tch) * np.exp(-tch / 0.16)
    )
    sub_drop = np.sin(2.0 * np.pi * np.cumsum(320.0 * np.exp(-tch / 0.45) + 42.0) / SAMPLE_RATE) * np.exp(-tch / 0.60) * 0.62
    sig_ch = ring + sub_drop
    sig_ch = sig_ch / max(np.max(np.abs(sig_ch)), 1e-6) * 0.85
    write_wav_stereo(AUDIO_OUT_DIR / "ep32_chain_sfx.wav", sig_ch, np.roll(sig_ch, 24))


async def main() -> None:
    timeline_payload = await generate_narration_and_timeline(
        "ep32", SCENES, AUDIO_OUT_DIR, DATA_OUT_DIR
    )
    scene_map = {s["id"]: s for s in timeline_payload["scenes"]}
    total_frames = int(timeline_payload["totalFrames"])

    s_hook = scene_map["hook"]
    s_scale = scene_map["scale_inspect"]
    s_rev = scene_map["slip_reveal"]
    planned_cuts = [
        ("hook_yard", s_hook["startFrame"]),
        ("hook_bagas", s_hook["startFrame"] + round(s_hook["durationFrames"] * 0.48)),
        ("yard_warn", scene_map["yard_warn"]["startFrame"]),
        ("scale_3a_walk", s_scale["startFrame"]),
        ("scale_3b_macro", s_scale["startFrame"] + round(s_scale["durationFrames"] * 0.50)),
        ("slip_4a_macro", s_rev["startFrame"]),
        ("slip_4b_shock", s_rev["startFrame"] + round(s_rev["durationFrames"] * 0.52)),
        ("weigher_voice", scene_map["weigher_voice"]["startFrame"]),
        ("punchline", scene_map["punchline"]["startFrame"]),
    ]
    validate_min_shot_frames(planned_cuts, total_frames, min_frames=45)

    build_ep32_audio_assets(timeline_payload)
    print(
        json.dumps(
            {
                "narrationWav": str(AUDIO_OUT_DIR / "ep32_narration.wav"),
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
