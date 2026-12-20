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
            "Jam setengah satu malam di pinggir jalan kantor lama, ada kios tukang stempel kilat berlampu neon hijau. "
            "Cuma bayar lima ribu sekali cap, penjaganya janji surat tunggakan bank enam puluh juta langsung sah lunas."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"setengah", "neon", "tunggakan"},
        "goldWords": {"stempel", "lima", "ribu", "enam", "puluh", "juta", "lunas"},
    },
    {
        "id": "office_warn",
        "speaker": "nadia",
        "voice": "id-ID-GadisNeural",
        "rate": "+21%",
        "pitch": "-2Hz",
        "text": (
            "Jangan pernah cap dokumenmu di kios itu, Mas. Tukang stempel di sudut jalan ini sudah lenyap dililit utang koperasi sebelas tahun lalu."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"jangan", "lenyap", "utang"},
        "goldWords": {"stempel", "koperasi", "sebelas", "tahun"},
    },
    {
        "id": "press_inspect",
        "speaker": "dimas",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+18%",
        "pitch": "-2Hz",
        "text": (
            "Karena besok pagi rumah keluargaku terancam disita, aku tetap membayar lima ribu dan menekan gagang stempel besi itu. "
            "Seketika bantal tintanya memerah pekat dan roda tanggalnya berputar sendiri."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"disita", "memerah", "sendiri"},
        "goldWords": {"lima", "ribu", "stempel", "roda"},
    },
    {
        "id": "receipt_reveal",
        "speaker": "dimas",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+18%",
        "pitch": "-3Hz",
        "text": (
            "Saat kubaca bekas cap basah di surat itu, darahku langsung membeku. "
            "Enam puluh juta bukan penghapusan utang bank, melainkan akta pelunasan kontrak kerja arwahku yang sah."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"membeku", "kontrak", "arwahku"},
        "goldWords": {"enam", "puluh", "juta", "akta", "sah"},
    },
    {
        "id": "keeper_voice",
        "speaker": "boss",
        "voice": "en-AU-WilliamMultilingualNeural",
        "rate": "+12%",
        "pitch": "-9Hz",
        "text": (
            "Cap lunasmu sudah kering dan utangmu beres, Nak. Mulai malam ini kamu yang menekan stempel di kios ini selamanya."
        ),
        "gapAfterMs": 150,
        "endHoldMs": 0,
        "crimsonWords": {"menekan", "selamanya"},
        "goldWords": {"lunasmu", "beres", "stempel"},
    },
    {
        "id": "punchline",
        "speaker": "dimas",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+18%",
        "pitch": "-4Hz",
        "text": (
            "Saat menoleh ke pinggir trotoar berkabut, kios stempel dan penjaganya lenyap ditelan dingin malam. "
            "Hanya tersisa surat bercap merah di aspal bertuliskan Kontrak Dimas Lunas."
        ),
        "gapAfterMs": 0,
        "endHoldMs": 680,
        "crimsonWords": {"lenyap", "merah", "kontrak"},
        "goldWords": {"dimas", "lunas", "trotoar"},
    },
]


def build_ep47_audio_assets(timeline: dict) -> None:
    dur_sec = float(timeline["totalDurationSec"])
    n = int(np.ceil(dur_sec * SAMPLE_RATE))
    t = np.arange(n, dtype=np.float64) / SAMPLE_RATE
    scenes = {s["id"]: s for s in timeline["scenes"]}

    press_s = scenes["press_inspect"]["startSec"]
    rev_s = scenes["receipt_reveal"]["startSec"]
    keep_s = scenes["keeper_voice"]["startSec"]
    punch_s = scenes["punchline"]["startSec"]

    rng = np.random.default_rng(4711)

    # 1. D Minor Teal Fluorescent Ballast Buzz + Night Street Wind + Drone + Heartbeat + Music Box
    ballast_bed = (
        0.075 * np.sin(2.0 * np.pi * 120.0 * t)
        + 0.032 * np.sin(2.0 * np.pi * 180.0 * t)
    ) * (0.78 + 0.22 * np.sin(2.0 * np.pi * 0.42 * t))
    wind_l = one_pole_lowpass(rng.normal(0.0, 0.20, n), 520.0) * 0.36
    wind_r = one_pole_lowpass(rng.normal(0.0, 0.20, n), 520.0) * 0.36

    drone = (
        0.24 * np.sin(2.0 * np.pi * 36.71 * t)  # D1
        + 0.14 * np.sin(2.0 * np.pi * 55.00 * t)  # A1
        + 0.08 * np.clip((t - press_s) / 2.2, 0.2, 1.0) * np.sin(2.0 * np.pi * 87.31 * t)  # F2
    )

    pulse = np.zeros(n, dtype=np.float64)
    bt = 0.50
    period = 60.0 / 66.0
    while bt < dur_sec - 0.85:
        idx = int(bt * SAMPLE_RATE)
        plen = min(int(0.16 * SAMPLE_RATE), n - idx)
        if plen > 0:
            pt = np.arange(plen, dtype=np.float64) / SAMPLE_RATE
            f_curve = 54.0 * np.exp(-pt / 0.034) + 31.0
            ph = 2.0 * np.pi * np.cumsum(f_curve) / SAMPLE_RATE
            thump = np.sin(ph) * np.exp(-pt / 0.056) * (1.0 - np.exp(-pt / 0.004))
            amp = 0.11 if bt < press_s else (0.24 if bt < punch_s else 0.19)
            pulse[idx : idx + plen] += thump * amp
        bt += period

    left = ballast_bed + wind_l + drone + pulse
    right = ballast_bed + wind_r + drone + pulse

    for st, fr, dr, am, pn in [
        (0.45, 587.33, 1.8, 0.10, 0.18),               # D5
        (press_s + 0.25, 523.25, 1.7, 0.12, -0.22),    # C5 tense
        (rev_s + 0.25, 440.00, 2.0, 0.14, 0.24),       # A4
        (keep_s + 0.16, 349.23, 1.9, 0.14, -0.18),     # F4
        (punch_s + 0.25, 293.66, 2.5, 0.16, 0.0),      # D4
    ]:
        add_music_box_note(left, right, st, fr, dr, am, pn, detune_hz=2.1)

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
    write_wav_stereo(AUDIO_OUT_DIR / "ep47_bgm.wav", left * norm, right * norm)

    # 2. Neon Tube Flicker Crack + Night Office Wind (1.7s)
    dur_n = 1.7
    nn = int(dur_n * SAMPLE_RATE)
    tn = np.arange(nn, dtype=np.float64) / SAMPLE_RATE
    buzz = (np.sin(2.0 * np.pi * 120.0 * tn) + 0.45 * np.sin(2.0 * np.pi * 360.0 * tn)) * (
        np.clip(tn / 0.12, 0.0, 1.0) * np.exp(-np.maximum(0.0, tn - 0.55) / 0.45) * 0.48
    )
    flicker = one_pole_lowpass(rng.normal(0.0, 0.85, nn), 3200.0) * (
        np.exp(-((tn - 0.36) ** 2) / (2.0 * 0.025 ** 2)) + 0.7 * np.exp(-((tn - 0.62) ** 2) / (2.0 * 0.02 ** 2))
    ) * 0.45
    sig_n = buzz + flicker
    sig_n = sig_n / max(np.max(np.abs(sig_n)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep47_neon_sfx.wav", sig_n, np.roll(sig_n, 20))

    # 3. Date-Dial Metallic Ratchet Clicks + Heavy Rubber Stamp Thud (1.6s)
    dur_s = 1.6
    ns = int(dur_s * SAMPLE_RATE)
    ts = np.arange(ns, dtype=np.float64) / SAMPLE_RATE
    ratchet = one_pole_lowpass(rng.normal(0.0, 0.90, ns), 4200.0) * (np.maximum(0.0, np.sin(2.0 * np.pi * 14.0 * ts)) ** 8)
    ratchet *= np.clip((ts - 0.16) / 0.08, 0.0, 1.0) * np.exp(-np.maximum(0.0, ts - 0.75) / 0.20) * 0.50
    stamp_thud = (
        np.sin(2.0 * np.pi * np.cumsum(190.0 * np.exp(-np.maximum(0.0, ts - 0.88) / 0.05) + 46.0) / SAMPLE_RATE)
        * np.exp(-np.maximum(0.0, ts - 0.88) / 0.09)
        * (ts >= 0.88)
        * 0.68
    )
    sig_s = ratchet + stamp_thud
    sig_s = sig_s / max(np.max(np.abs(sig_s)), 1e-6) * 0.85
    write_wav_stereo(AUDIO_OUT_DIR / "ep47_stamp_sfx.wav", sig_s, np.roll(sig_s, 18))

    # 4. Eerie Soul Contract Stamp Reveal Chord (1.6s)
    dur_rev = 1.6
    nrev = int(dur_rev * SAMPLE_RATE)
    trev = np.arange(nrev, dtype=np.float64) / SAMPLE_RATE
    sw_env = np.clip(trev / 0.34, 0.0, 1.0) * np.exp(-np.maximum(0.0, trev - 0.80) / 0.36)
    chord = (
        0.46 * np.sin(2.0 * np.pi * 146.83 * trev)  # D3
        + 0.34 * np.sin(2.0 * np.pi * 174.61 * trev)  # F3
        + 0.24 * np.sin(2.0 * np.pi * 220.00 * trev)  # A3
    ) * sw_env
    sig_rev = chord / max(np.max(np.abs(chord)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep47_reveal_sfx.wav", sig_rev, np.roll(sig_rev, 28))

    # 5. Heavy Iron Stamp Lever Slam + Shutdown Drop (1.65s)
    dur_dr = 1.65
    ndr = int(dur_dr * SAMPLE_RATE)
    tdr = np.arange(ndr, dtype=np.float64) / SAMPLE_RATE
    slam = (
        one_pole_lowpass(rng.normal(0.0, 0.88, ndr), 2200.0) * np.exp(-((tdr - 0.20) ** 2) / (2.0 * 0.04 ** 2)) * 0.56
        + np.sin(2.0 * np.pi * 540.0 * tdr) * np.exp(-np.maximum(0.0, tdr - 0.20) / 0.075) * (tdr >= 0.20) * 0.42
    )
    drop = np.sin(2.0 * np.pi * np.cumsum(290.0 * np.exp(-tdr / 0.42) + 33.0) / SAMPLE_RATE) * np.exp(-tdr / 0.60) * 0.62
    sig_dr = slam + drop
    sig_dr = sig_dr / max(np.max(np.abs(sig_dr)), 1e-6) * 0.85
    write_wav_stereo(AUDIO_OUT_DIR / "ep47_drop_sfx.wav", sig_dr, np.roll(sig_dr, 24))


async def main() -> None:
    timeline_payload = await generate_narration_and_timeline(
        "ep47", SCENES, AUDIO_OUT_DIR, DATA_OUT_DIR
    )
    scene_map = {s["id"]: s for s in timeline_payload["scenes"]}
    total_frames = int(timeline_payload["totalFrames"])

    s_hook = scene_map["hook"]
    s_press = scene_map["press_inspect"]
    s_rev = scene_map["receipt_reveal"]
    planned_cuts = [
        ("hook_stall", s_hook["startFrame"]),
        ("hook_dimas", s_hook["startFrame"] + round(s_hook["durationFrames"] * 0.48)),
        ("office_warn", scene_map["office_warn"]["startFrame"]),
        ("press_3a_walk", s_press["startFrame"]),
        ("press_3b_macro", s_press["startFrame"] + round(s_press["durationFrames"] * 0.50)),
        ("receipt_4a_macro", s_rev["startFrame"]),
        ("receipt_4b_shock", s_rev["startFrame"] + round(s_rev["durationFrames"] * 0.52)),
        ("keeper_voice", scene_map["keeper_voice"]["startFrame"]),
        ("punchline", scene_map["punchline"]["startFrame"]),
    ]
    validate_min_shot_frames(planned_cuts, total_frames, min_frames=45)

    build_ep47_audio_assets(timeline_payload)
    print(
        json.dumps(
            {
                "narrationWav": str(AUDIO_OUT_DIR / "ep47_narration.wav"),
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
