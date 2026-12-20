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
        "rate": "+21%",
        "pitch": "-2Hz",
        "text": (
            "Jam enam lewat seperempat di taman pengadilan saat senja gelap, ada kios jasa ketik tua berlampu remang. "
            "Cuma bayar tiga ribu mengetik surat klaim, penjaganya janji dana pesangon tujuh puluh lima juta cair malam ini."
        ),
        "gapAfterMs": 130,
        "endHoldMs": 0,
        "crimsonWords": {"senja", "klaim", "malam"},
        "goldWords": {"jasa", "ketik", "tiga", "ribu", "tujuh", "puluh", "lima", "juta"},
    },
    {
        "id": "court_warn",
        "speaker": "sari",
        "voice": "id-ID-GadisNeural",
        "rate": "+22%",
        "pitch": "-2Hz",
        "text": (
            "Jangan pernah ketik namamu di meja tua itu, Mas. Tukang ketik di taman ini sudah lenyap ditagih utang sembilan tahun lalu."
        ),
        "gapAfterMs": 130,
        "endHoldMs": 0,
        "crimsonWords": {"jangan", "lenyap", "utang"},
        "goldWords": {"ketik", "sembilan", "tahun"},
    },
    {
        "id": "keys_inspect",
        "speaker": "hendra",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+21%",
        "pitch": "-2Hz",
        "text": (
            "Karena baru terkena pemutusan kerja dan butuh cicilan besok pagi, aku tetap membayar tiga ribu dan memutar rol kertas mesin tik itu. "
            "Seketika tuts besinya mengetik sendiri dengan pita semerah darah."
        ),
        "gapAfterMs": 130,
        "endHoldMs": 0,
        "crimsonWords": {"pemutusan", "sendiri", "darah"},
        "goldWords": {"tiga", "ribu", "mesin", "tik"},
    },
    {
        "id": "receipt_reveal",
        "speaker": "hendra",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+21%",
        "pitch": "-3Hz",
        "text": (
            "Saat kubaca lembar hangat dari mesin itu, napasku langsung sesak. "
            "Tujuh puluh lima juta bukan dana pesangon perusahaan, melainkan akta serah tugas jaga malam yang sah."
        ),
        "gapAfterMs": 130,
        "endHoldMs": 0,
        "crimsonWords": {"sesak", "jaga", "malam"},
        "goldWords": {"tujuh", "puluh", "lima", "juta", "akta", "sah"},
    },
    {
        "id": "keeper_voice",
        "speaker": "stranger",
        "voice": "en-AU-WilliamMultilingualNeural",
        "rate": "+14%",
        "pitch": "-9Hz",
        "text": (
            "Surat klaimmu sudah terketik rapi dan pesangonnya lunas, Nak. Mulai senja ini kamu yang mengetik daftar nama di meja ini selamanya."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"mengetik", "selamanya"},
        "goldWords": {"rapi", "pesangonnya", "lunas"},
    },
    {
        "id": "punchline",
        "speaker": "hendra",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+21%",
        "pitch": "-4Hz",
        "text": (
            "Saat menoleh ke pinggir taman senja, kios jasa ketik dan penjaganya lenyap ditelan kabut ungu. "
            "Hanya tersisa ketikan merah di ubin bertuliskan Pesangon Hendra Lunas."
        ),
        "gapAfterMs": 0,
        "endHoldMs": 680,
        "crimsonWords": {"lenyap", "merah", "kabut"},
        "goldWords": {"pesangon", "hendra", "lunas"},
    },
]


def build_ep49_audio_assets(timeline: dict) -> None:
    dur_sec = float(timeline["totalDurationSec"])
    n = int(np.ceil(dur_sec * SAMPLE_RATE))
    t = np.arange(n, dtype=np.float64) / SAMPLE_RATE
    scenes = {s["id"]: s for s in timeline["scenes"]}

    keys_s = scenes["keys_inspect"]["startSec"]
    rev_s = scenes["receipt_reveal"]["startSec"]
    keep_s = scenes["keeper_voice"]["startSec"]
    punch_s = scenes["punchline"]["startSec"]

    rng = np.random.default_rng(4911)

    # 1. C Minor Dusk Breeze + Filament Hum + Drone + Heartbeat + Music Box
    bulb_bed = (
        0.070 * np.sin(2.0 * np.pi * 100.0 * t)
        + 0.030 * np.sin(2.0 * np.pi * 150.0 * t)
    ) * (0.80 + 0.20 * np.sin(2.0 * np.pi * 0.28 * t))
    wind_l = one_pole_lowpass(rng.normal(0.0, 0.22, n), 740.0) * 0.36
    wind_r = one_pole_lowpass(rng.normal(0.0, 0.22, n), 740.0) * 0.36

    drone = (
        0.25 * np.sin(2.0 * np.pi * 32.70 * t)  # C1
        + 0.15 * np.sin(2.0 * np.pi * 49.00 * t)  # G1
        + 0.08 * np.clip((t - keys_s) / 2.2, 0.2, 1.0) * np.sin(2.0 * np.pi * 77.78 * t)  # Eb2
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
            thump = np.sin(ph) * np.exp(-pt / 0.055) * (1.0 - np.exp(-pt / 0.004))
            amp = 0.11 if bt < keys_s else (0.24 if bt < punch_s else 0.19)
            pulse[idx : idx + plen] += thump * amp
        bt += period

    left = bulb_bed + wind_l + drone + pulse
    right = bulb_bed + wind_r + drone + pulse

    for st, fr, dr, am, pn in [
        (0.45, 523.25, 1.8, 0.10, 0.18),               # C5
        (keys_s + 0.25, 493.88, 1.7, 0.12, -0.22),     # B4 tense
        (rev_s + 0.25, 392.00, 2.0, 0.14, 0.24),       # G4
        (keep_s + 0.16, 311.13, 1.9, 0.14, -0.18),     # Eb4
        (punch_s + 0.25, 261.63, 2.5, 0.16, 0.0),      # C4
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
    write_wav_stereo(AUDIO_OUT_DIR / "ep49_bgm.wav", left * norm, right * norm)

    # 2. Dusk Courtyard Bell Chime + Evening Gust (1.7s)
    dur_d = 1.7
    nd = int(dur_d * SAMPLE_RATE)
    td = np.arange(nd, dtype=np.float64) / SAMPLE_RATE
    gust = one_pole_lowpass(rng.normal(0.0, 0.86, nd), 580.0) * np.clip(td / 0.20, 0.0, 1.0) * np.exp(-np.maximum(0.0, td - 0.55) / 0.48) * 0.54
    chime = (np.sin(2.0 * np.pi * 440.0 * td) + 0.5 * np.sin(2.0 * np.pi * 660.0 * td)) * np.exp(-np.maximum(0.0, td - 0.22) / 0.35) * (td >= 0.22) * 0.36
    sig_d = gust + chime
    sig_d = sig_d / max(np.max(np.abs(sig_d)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep49_dusk_sfx.wav", sig_d, np.roll(sig_d, 22))

    # 3. Rapid Mechanical Typewriter Keys + Carriage Return Bell Ding (1.6s)
    dur_k = 1.6
    nk = int(dur_k * SAMPLE_RATE)
    tk = np.arange(nk, dtype=np.float64) / SAMPLE_RATE
    clack = one_pole_lowpass(rng.normal(0.0, 0.96, nk), 4600.0) * (np.maximum(0.0, np.sin(2.0 * np.pi * 16.5 * tk)) ** 10)
    clack *= np.clip((tk - 0.14) / 0.08, 0.0, 1.0) * (tk < 0.96) * 0.58
    ding = (np.sin(2.0 * np.pi * 1860.0 * tk) + 0.4 * np.sin(2.0 * np.pi * 3720.0 * tk)) * np.exp(-np.maximum(0.0, tk - 1.02) / 0.14) * (tk >= 1.02) * 0.48
    sig_k = clack + ding
    sig_k = sig_k / max(np.max(np.abs(sig_k)), 1e-6) * 0.85
    write_wav_stereo(AUDIO_OUT_DIR / "ep49_keys_sfx.wav", sig_k, np.roll(sig_k, 16))

    # 4. Eerie Severance Deed Reveal Chord (1.6s)
    dur_rev = 1.6
    nrev = int(dur_rev * SAMPLE_RATE)
    trev = np.arange(nrev, dtype=np.float64) / SAMPLE_RATE
    sw_env = np.clip(trev / 0.34, 0.0, 1.0) * np.exp(-np.maximum(0.0, trev - 0.80) / 0.36)
    chord = (
        0.46 * np.sin(2.0 * np.pi * 130.81 * trev)  # C3
        + 0.34 * np.sin(2.0 * np.pi * 155.56 * trev)  # Eb3
        + 0.24 * np.sin(2.0 * np.pi * 196.00 * trev)  # G3
    ) * sw_env
    sig_rev = chord / max(np.max(np.abs(chord)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep49_reveal_sfx.wav", sig_rev, np.roll(sig_rev, 28))

    # 5. Heavy Typewriter Carriage Slam + Shutdown Drop (1.65s)
    dur_dr = 1.65
    ndr = int(dur_dr * SAMPLE_RATE)
    tdr = np.arange(ndr, dtype=np.float64) / SAMPLE_RATE
    slam = (
        one_pole_lowpass(rng.normal(0.0, 0.88, ndr), 2600.0) * np.exp(-((tdr - 0.20) ** 2) / (2.0 * 0.04 ** 2)) * 0.56
        + np.sin(2.0 * np.pi * 640.0 * tdr) * np.exp(-np.maximum(0.0, tdr - 0.20) / 0.075) * (tdr >= 0.20) * 0.40
    )
    drop = np.sin(2.0 * np.pi * np.cumsum(300.0 * np.exp(-tdr / 0.42) + 33.0) / SAMPLE_RATE) * np.exp(-tdr / 0.60) * 0.62
    sig_dr = slam + drop
    sig_dr = sig_dr / max(np.max(np.abs(sig_dr)), 1e-6) * 0.85
    write_wav_stereo(AUDIO_OUT_DIR / "ep49_drop_sfx.wav", sig_dr, np.roll(sig_dr, 24))


async def main() -> None:
    import sys

    if "--bgm-only" in sys.argv:
        timeline_path = DATA_OUT_DIR / "ep49_timeline.json"
        timeline_payload = json.loads(timeline_path.read_text(encoding="utf-8"))
        build_ep49_audio_assets(timeline_payload)
        print(json.dumps({"bgmOnly": True, "episode": "ep49", "totalFrames": timeline_payload["totalFrames"]}))
        return

    timeline_payload = await generate_narration_and_timeline(
        "ep49", SCENES, AUDIO_OUT_DIR, DATA_OUT_DIR
    )
    scene_map = {s["id"]: s for s in timeline_payload["scenes"]}
    total_frames = int(timeline_payload["totalFrames"])

    s_hook = scene_map["hook"]
    s_keys = scene_map["keys_inspect"]
    s_rev = scene_map["receipt_reveal"]
    planned_cuts = [
        ("hook_stall", s_hook["startFrame"]),
        ("hook_hendra", s_hook["startFrame"] + round(s_hook["durationFrames"] * 0.48)),
        ("court_warn", scene_map["court_warn"]["startFrame"]),
        ("keys_3a_walk", s_keys["startFrame"]),
        ("keys_3b_macro", s_keys["startFrame"] + round(s_keys["durationFrames"] * 0.50)),
        ("receipt_4a_macro", s_rev["startFrame"]),
        ("receipt_4b_shock", s_rev["startFrame"] + round(s_rev["durationFrames"] * 0.52)),
        ("keeper_voice", scene_map["keeper_voice"]["startFrame"]),
        ("punchline", scene_map["punchline"]["startFrame"]),
    ]
    validate_min_shot_frames(planned_cuts, total_frames, min_frames=45)

    build_ep49_audio_assets(timeline_payload)
    print(
        json.dumps(
            {
                "narrationWav": str(AUDIO_OUT_DIR / "ep49_narration.wav"),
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
