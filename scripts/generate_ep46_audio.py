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
            "Jam satu malam di pinggir jalan kampus saat hujan deras, ada kios fotokopi tua berlampu kuning. "
            "Cuma bayar dua ribu untuk salin identitas, penjaganya janji dana talangan cair empat puluh lima juta."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"satu", "hujan", "tua"},
        "goldWords": {"fotokopi", "dua", "ribu", "empat", "puluh", "lima", "juta"},
    },
    {
        "id": "campus_warn",
        "speaker": "tara",
        "voice": "id-ID-GadisNeural",
        "rate": "+21%",
        "pitch": "-2Hz",
        "text": (
            "Jangan salin datamu di kios itu, Mas. Kios kampus ini sudah tutup sejak penjaganya lenyap dililit utang sepuluh tahun lalu."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"jangan", "tutup", "lenyap", "utang"},
        "goldWords": {"kampus", "sepuluh", "tahun"},
    },
    {
        "id": "roller_inspect",
        "speaker": "bagas",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+18%",
        "pitch": "-2Hz",
        "text": (
            "Karena butuh biaya berobat orang tua malam ini, aku tetap membayar dua ribu dan menekan tombol rol mesin fotokopi itu. "
            "Seketika lampu pemindainya memerah dan kertas meluncur sendiri."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"memerah", "meluncur", "sendiri"},
        "goldWords": {"berobat", "dua", "ribu", "fotokopi"},
    },
    {
        "id": "receipt_reveal",
        "speaker": "bagas",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+18%",
        "pitch": "-3Hz",
        "text": (
            "Saat kubaca lembar hangat dari mesin itu, napasku langsung tertahan. "
            "Empat puluh lima juta bukan dana talangan cair, melainkan akta gadai nama dan nyawaku yang sah."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"tertahan", "gadai", "nyawaku"},
        "goldWords": {"empat", "puluh", "lima", "juta", "sah"},
    },
    {
        "id": "keeper_voice",
        "speaker": "scammer",
        "voice": "en-AU-WilliamMultilingualNeural",
        "rate": "+12%",
        "pitch": "-9Hz",
        "text": (
            "Salinan identitasmu sudah rapi dan dananya lunas, Nak. Mulai malam ini kamu yang menjaga mesin fotokopi ini selamanya."
        ),
        "gapAfterMs": 150,
        "endHoldMs": 0,
        "crimsonWords": {"menjaga", "selamanya"},
        "goldWords": {"salinan", "rapi", "lunas"},
    },
    {
        "id": "punchline",
        "speaker": "bagas",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+18%",
        "pitch": "-4Hz",
        "text": (
            "Saat menoleh ke pinggir trotoar basah, kios fotokopi dan penjaganya lenyap ditelan hujan malam. "
            "Hanya tersisa lembaran merah di aspal bertuliskan Gadai Bagas Lunas."
        ),
        "gapAfterMs": 0,
        "endHoldMs": 680,
        "crimsonWords": {"lenyap", "merah", "bagas"},
        "goldWords": {"gadai", "lunas", "hujan"},
    },
]


def build_ep46_audio_assets(timeline: dict) -> None:
    dur_sec = float(timeline["totalDurationSec"])
    n = int(np.ceil(dur_sec * SAMPLE_RATE))
    t = np.arange(n, dtype=np.float64) / SAMPLE_RATE
    scenes = {s["id"]: s for s in timeline["scenes"]}

    roller_s = scenes["roller_inspect"]["startSec"]
    rev_s = scenes["receipt_reveal"]["startSec"]
    keep_s = scenes["keeper_voice"]["startSec"]
    punch_s = scenes["punchline"]["startSec"]

    rng = np.random.default_rng(4611)

    # 1. C# Minor Heavy Rain Patter + Amber Bulb Hum + Drone + Heartbeat + Music Box
    bulb_bed = (
        0.082 * np.sin(2.0 * np.pi * 100.0 * t)
        + 0.036 * np.sin(2.0 * np.pi * 150.0 * t)
    ) * (0.80 + 0.20 * np.sin(2.0 * np.pi * 0.34 * t))
    rain_l = (
        one_pole_lowpass(rng.normal(0.0, 0.28, n), 2400.0)
        - one_pole_lowpass(rng.normal(0.0, 0.28, n), 360.0)
    ) * 0.42
    rain_r = (
        one_pole_lowpass(rng.normal(0.0, 0.28, n), 2400.0)
        - one_pole_lowpass(rng.normal(0.0, 0.28, n), 360.0)
    ) * 0.42

    drone = (
        0.25 * np.sin(2.0 * np.pi * 34.65 * t)  # C#1
        + 0.15 * np.sin(2.0 * np.pi * 51.91 * t)  # G#1
        + 0.08 * np.clip((t - roller_s) / 2.2, 0.2, 1.0) * np.sin(2.0 * np.pi * 82.41 * t)  # E2
    )

    pulse = np.zeros(n, dtype=np.float64)
    bt = 0.50
    period = 60.0 / 68.0
    while bt < dur_sec - 0.85:
        idx = int(bt * SAMPLE_RATE)
        plen = min(int(0.16 * SAMPLE_RATE), n - idx)
        if plen > 0:
            pt = np.arange(plen, dtype=np.float64) / SAMPLE_RATE
            f_curve = 56.0 * np.exp(-pt / 0.032) + 32.0
            ph = 2.0 * np.pi * np.cumsum(f_curve) / SAMPLE_RATE
            thump = np.sin(ph) * np.exp(-pt / 0.055) * (1.0 - np.exp(-pt / 0.004))
            amp = 0.11 if bt < roller_s else (0.24 if bt < punch_s else 0.19)
            pulse[idx : idx + plen] += thump * amp
        bt += period

    left = bulb_bed + rain_l * 0.26 + drone + pulse
    right = bulb_bed + rain_r * 0.26 + drone + pulse

    for st, fr, dr, am, pn in [
        (0.45, 554.37, 1.8, 0.10, 0.18),               # C#5
        (roller_s + 0.25, 523.25, 1.7, 0.12, -0.22),   # C5 tense
        (rev_s + 0.25, 415.30, 2.0, 0.14, 0.24),       # G#4
        (keep_s + 0.16, 329.63, 1.9, 0.14, -0.18),     # E4
        (punch_s + 0.25, 277.18, 2.5, 0.16, 0.0),      # C#4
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
    write_wav_stereo(AUDIO_OUT_DIR / "ep46_bgm.wav", left * norm, right * norm)

    # 2. Rain Thunder Rumble + Copier Scanner Startup Beep (1.7s)
    dur_r = 1.7
    nr = int(dur_r * SAMPLE_RATE)
    tr = np.arange(nr, dtype=np.float64) / SAMPLE_RATE
    rumble = one_pole_lowpass(rng.normal(0.0, 0.90, nr), 220.0) * np.clip(tr / 0.18, 0.0, 1.0) * np.exp(-np.maximum(0.0, tr - 0.55) / 0.48) * 0.56
    beep = np.sin(2.0 * np.pi * 1980.0 * tr) * np.exp(-((tr - 0.38) ** 2) / (2.0 * 0.04 ** 2)) * 0.42
    sig_r = rumble + beep
    sig_r = sig_r / max(np.max(np.abs(sig_r)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep46_rain_sfx.wav", sig_r, np.roll(sig_r, 22))

    # 3. Copier Roller Whirr + Rapid Paper Feed Rattle (1.6s)
    dur_c = 1.6
    nc = int(dur_c * SAMPLE_RATE)
    tc = np.arange(nc, dtype=np.float64) / SAMPLE_RATE
    whirr = np.sin(2.0 * np.pi * np.cumsum(140.0 + 180.0 * np.clip((tc - 0.20) / 0.85, 0.0, 1.0)) / SAMPLE_RATE)
    whirr *= np.clip((tc - 0.20) / 0.15, 0.0, 1.0) * np.exp(-np.maximum(0.0, tc - 1.05) / 0.24) * 0.52
    feed = one_pole_lowpass(rng.normal(0.0, 0.95, nc), 3400.0) * (np.maximum(0.0, np.sin(2.0 * np.pi * 18.0 * tc)) ** 6)
    feed *= np.clip((tc - 0.26) / 0.12, 0.0, 1.0) * np.exp(-np.maximum(0.0, tc - 1.04) / 0.22) * 0.54
    sig_c = whirr + feed
    sig_c = sig_c / max(np.max(np.abs(sig_c)), 1e-6) * 0.85
    write_wav_stereo(AUDIO_OUT_DIR / "ep46_copy_sfx.wav", sig_c, np.roll(sig_c, 18))

    # 4. Eerie Pawn Deed Reveal Chord (1.6s)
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
    write_wav_stereo(AUDIO_OUT_DIR / "ep46_reveal_sfx.wav", sig_rev, np.roll(sig_rev, 28))

    # 5. Heavy Copier Lid Slam + Shutdown Drop (1.65s)
    dur_dr = 1.65
    ndr = int(dur_dr * SAMPLE_RATE)
    tdr = np.arange(ndr, dtype=np.float64) / SAMPLE_RATE
    slam = (
        one_pole_lowpass(rng.normal(0.0, 0.88, ndr), 2400.0) * np.exp(-((tdr - 0.20) ** 2) / (2.0 * 0.04 ** 2)) * 0.58
        + np.sin(2.0 * np.pi * 620.0 * tdr) * np.exp(-np.maximum(0.0, tdr - 0.20) / 0.075) * (tdr >= 0.20) * 0.40
    )
    drop = np.sin(2.0 * np.pi * np.cumsum(305.0 * np.exp(-tdr / 0.42) + 33.0) / SAMPLE_RATE) * np.exp(-tdr / 0.60) * 0.62
    sig_dr = slam + drop
    sig_dr = sig_dr / max(np.max(np.abs(sig_dr)), 1e-6) * 0.85
    write_wav_stereo(AUDIO_OUT_DIR / "ep46_drop_sfx.wav", sig_dr, np.roll(sig_dr, 24))


async def main() -> None:
    timeline_payload = await generate_narration_and_timeline(
        "ep46", SCENES, AUDIO_OUT_DIR, DATA_OUT_DIR
    )
    scene_map = {s["id"]: s for s in timeline_payload["scenes"]}
    total_frames = int(timeline_payload["totalFrames"])

    s_hook = scene_map["hook"]
    s_roller = scene_map["roller_inspect"]
    s_rev = scene_map["receipt_reveal"]
    planned_cuts = [
        ("hook_stall", s_hook["startFrame"]),
        ("hook_bagas", s_hook["startFrame"] + round(s_hook["durationFrames"] * 0.48)),
        ("campus_warn", scene_map["campus_warn"]["startFrame"]),
        ("roller_3a_walk", s_roller["startFrame"]),
        ("roller_3b_macro", s_roller["startFrame"] + round(s_roller["durationFrames"] * 0.50)),
        ("receipt_4a_macro", s_rev["startFrame"]),
        ("receipt_4b_shock", s_rev["startFrame"] + round(s_rev["durationFrames"] * 0.52)),
        ("keeper_voice", scene_map["keeper_voice"]["startFrame"]),
        ("punchline", scene_map["punchline"]["startFrame"]),
    ]
    validate_min_shot_frames(planned_cuts, total_frames, min_frames=45)

    build_ep46_audio_assets(timeline_payload)
    print(
        json.dumps(
            {
                "narrationWav": str(AUDIO_OUT_DIR / "ep46_narration.wav"),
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
