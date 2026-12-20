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
        "speaker": "tari",
        "voice": "id-ID-GadisNeural",
        "rate": "+24%",
        "pitch": "-2Hz",
        "text": (
            "Menjelang maghrib di tikungan berkabut ungu, aku menyetop angkot biru trayek kosong enam yang melintas pelan. "
            "Anehnya meski bangkunya penuh penumpang, tidak ada satu pun suara obrolan di dalam kabin."
        ),
        "gapAfterMs": 130,
        "endHoldMs": 0,
        "crimsonWords": {"penuh", "tidak", "kabin"},
        "goldWords": {"maghrib", "angkot", "biru", "enam"},
    },
    {
        "id": "warn",
        "speaker": "budi",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+21%",
        "pitch": "-2Hz",
        "text": (
            "Jangan naik angkot biru itu, Neng. Trayek kosong enam sudah dihapus lima tahun lalu sejak satu unitnya masuk jurang pas maghrib."
        ),
        "gapAfterMs": 130,
        "endHoldMs": 0,
        "crimsonWords": {"jangan", "dihapus", "jurang"},
        "goldWords": {"angkot", "enam", "lima", "tahun"},
    },
    {
        "id": "angkot_inspect",
        "speaker": "tari",
        "voice": "id-ID-GadisNeural",
        "rate": "+24%",
        "pitch": "-2Hz",
        "text": (
            "Karena hari makin gelap dan ponselku mati total, aku tetap melangkah ke pintu sampingnya. "
            "Seketika lampu kabin memerah dan kaca spion hanya memantulkan bangku kosong."
        ),
        "gapAfterMs": 130,
        "endHoldMs": 0,
        "crimsonWords": {"mati", "memerah", "kosong"},
        "goldWords": {"gelap", "pintu", "kabin", "spion"},
    },
    {
        "id": "notice_reveal",
        "speaker": "tari",
        "voice": "id-ID-GadisNeural",
        "rate": "+24%",
        "pitch": "-3Hz",
        "text": (
            "Saat kulihat stiker izin trayek yang terkelupas di kaca samping, jantungku langsung berdegup kencang. "
            "Tanggal berlakunya berakhir lima tahun lalu tepat di malam kecelakaan tujuh penumpang."
        ),
        "gapAfterMs": 130,
        "endHoldMs": 0,
        "crimsonWords": {"berdegup", "kecelakaan", "tujuh"},
        "goldWords": {"stiker", "izin", "trayek", "tahun"},
    },
    {
        "id": "driver_voice",
        "speaker": "karto",
        "voice": "en-AU-WilliamMultilingualNeural",
        "rate": "+15%",
        "pitch": "-9Hz",
        "text": (
            "Duduk saja yang rapi, Neng. Ongkosnya tidak usah dibayar, cukup temani kami sampai ujung tikungan gelap di depan."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"temani", "gelap", "tikungan"},
        "goldWords": {"duduk", "ongkosnya", "dibayar"},
    },
    {
        "id": "punchline",
        "speaker": "tari",
        "voice": "id-ID-GadisNeural",
        "rate": "+24%",
        "pitch": "-3Hz",
        "text": (
            "Begitu adzan maghrib berkumandang dari jauh, angkot biru dan sopirnya mendadak lenyap ditelan kabut senja. "
            "Namun di tiang rambu jalan tergantung karcis merah bertuliskan Penumpang Terakhir Tari."
        ),
        "gapAfterMs": 0,
        "endHoldMs": 680,
        "crimsonWords": {"lenyap", "merah", "terakhir"},
        "goldWords": {"adzan", "angkot", "karcis", "tari"},
    },
]


def build_ep54_audio_assets(timeline: dict) -> None:
    dur_sec = float(timeline["totalDurationSec"])
    n = int(np.ceil(dur_sec * SAMPLE_RATE))
    t = np.arange(n, dtype=np.float64) / SAMPLE_RATE
    scenes = {s["id"]: s for s in timeline["scenes"]}

    insp_s = scenes["angkot_inspect"]["startSec"]
    rev_s = scenes["notice_reveal"]["startSec"]
    drv_s = scenes["driver_voice"]["startSec"]
    punch_s = scenes["punchline"]["startSec"]

    rng = np.random.default_rng(5411)

    # 1. C-Minor Twilight Dusk Roadside Ambience (diesel idle + breeze + drone + heartbeat + music box)
    engine = (
        0.068 * np.sin(2.0 * np.pi * 52.0 * t)
        + 0.030 * np.sin(2.0 * np.pi * 104.0 * t)
    ) * (0.72 + 0.28 * np.sin(2.0 * np.pi * 6.5 * t))
    breeze_l = one_pole_lowpass(rng.normal(0.0, 0.22, n), 580.0) * 0.36
    breeze_r = one_pole_lowpass(rng.normal(0.0, 0.22, n), 580.0) * 0.36

    drone = (
        0.24 * np.sin(2.0 * np.pi * 32.70 * t)  # C1
        + 0.14 * np.sin(2.0 * np.pi * 49.00 * t)  # G1
        + 0.08 * np.clip((t - insp_s) / 2.2, 0.2, 1.0) * np.sin(2.0 * np.pi * 77.78 * t)  # Eb2
    )

    pulse = np.zeros(n, dtype=np.float64)
    bt = 0.50
    period = 60.0 / 68.0
    while bt < dur_sec - 0.85:
        idx = int(bt * SAMPLE_RATE)
        plen = min(int(0.16 * SAMPLE_RATE), n - idx)
        if plen > 0:
            pt = np.arange(plen, dtype=np.float64) / SAMPLE_RATE
            f_curve = 55.0 * np.exp(-pt / 0.034) + 31.0
            ph = 2.0 * np.pi * np.cumsum(f_curve) / SAMPLE_RATE
            thump = np.sin(ph) * np.exp(-pt / 0.055) * (1.0 - np.exp(-pt / 0.004))
            amp = 0.11 if bt < insp_s else (0.24 if bt < punch_s else 0.19)
            pulse[idx : idx + plen] += thump * amp
        bt += period

    left = engine + breeze_l + drone + pulse
    right = engine + breeze_r + drone + pulse

    for st, fr, dr, am, pn in [
        (0.45, 523.25, 1.8, 0.10, 0.18),              # C5
        (insp_s + 0.25, 493.88, 1.7, 0.12, -0.22),    # B4 tense
        (rev_s + 0.25, 392.00, 2.0, 0.14, 0.24),      # G4
        (drv_s + 0.16, 311.13, 1.9, 0.14, -0.18),     # Eb4
        (punch_s + 0.25, 261.63, 2.5, 0.16, 0.0),     # C4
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
    write_wav_stereo(AUDIO_OUT_DIR / "ep54_bgm.wav", left * norm, right * norm)

    # 2. Angkot Brake Squeal + Dual Low Horn (1.7s)
    dur_b = 1.7
    nb = int(dur_b * SAMPLE_RATE)
    tb = np.arange(nb, dtype=np.float64) / SAMPLE_RATE
    squeal = (
        np.sin(2.0 * np.pi * (1680.0 - 240.0 * tb) * tb)
        * np.clip(tb / 0.12, 0.0, 1.0)
        * np.exp(-np.maximum(0.0, tb - 0.36) / 0.25)
        * 0.26
    )
    horn = (
        (0.46 * np.sin(2.0 * np.pi * 246.94 * tb) + 0.40 * np.sin(2.0 * np.pi * 311.13 * tb))
        * np.clip((tb - 0.56) / 0.05, 0.0, 1.0)
        * np.exp(-np.maximum(0.0, tb - 1.02) / 0.22)
        * (tb >= 0.56)
        * 0.54
    )
    sig_b = squeal + horn
    sig_b = sig_b / max(np.max(np.abs(sig_b)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep54_horn_sfx.wav", sig_b, np.roll(sig_b, 20))

    # 3. Sliding Van Door Rail Scrape + Cabin Relay Click (1.6s)
    dur_d = 1.6
    nd = int(dur_d * SAMPLE_RATE)
    td = np.arange(nd, dtype=np.float64) / SAMPLE_RATE
    slide = (
        one_pole_lowpass(rng.normal(0.0, 0.88, nd), 1950.0)
        * np.clip(td / 0.18, 0.0, 1.0)
        * np.exp(-np.maximum(0.0, td - 0.65) / 0.24)
        * 0.48
    )
    latch = (
        one_pole_lowpass(rng.normal(0.0, 0.96, nd), 3200.0)
        * np.exp(-((td - 0.92) ** 2) / (2.0 * 0.02 ** 2))
        * 0.68
    )
    sig_d = slide + latch
    sig_d = sig_d / max(np.max(np.abs(sig_d)), 1e-6) * 0.85
    write_wav_stereo(AUDIO_OUT_DIR / "ep54_door_sfx.wav", sig_d, np.roll(sig_d, 16))

    # 4. C-Minor Horror Tritone Chord Swell (1.6s)
    dur_rev = 1.6
    nrev = int(dur_rev * SAMPLE_RATE)
    trev = np.arange(nrev, dtype=np.float64) / SAMPLE_RATE
    sw_env = np.clip(trev / 0.32, 0.0, 1.0) * np.exp(-np.maximum(0.0, trev - 0.78) / 0.36)
    chord = (
        0.46 * np.sin(2.0 * np.pi * 130.81 * trev)  # C3
        + 0.34 * np.sin(2.0 * np.pi * 155.56 * trev)  # Eb3
        + 0.26 * np.sin(2.0 * np.pi * 185.00 * trev)  # F#3
    ) * sw_env
    sig_rev = chord / max(np.max(np.abs(chord)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep54_reveal_sfx.wav", sig_rev, np.roll(sig_rev, 28))

    # 5. Distant Sunset Wind Whoosh + Van Door Slam + Sub-Bass Drop (1.65s)
    dur_w = 1.65
    nw = int(dur_w * SAMPLE_RATE)
    tw = np.arange(nw, dtype=np.float64) / SAMPLE_RATE
    slam = (
        one_pole_lowpass(rng.normal(0.0, 0.96, nw), 2100.0)
        * np.exp(-((tw - 0.22) ** 2) / (2.0 * 0.032 ** 2))
        * 0.68
    )
    whoosh = (
        one_pole_lowpass(rng.normal(0.0, 0.85, nw), 780.0)
        * np.clip((tw - 0.24) / 0.22, 0.0, 1.0)
        * np.exp(-np.maximum(0.0, tw - 0.56) / 0.42)
        * 0.54
    )
    drop = (
        np.sin(2.0 * np.pi * np.cumsum(250.0 * np.exp(-tw / 0.42) + 31.0) / SAMPLE_RATE)
        * np.exp(-tw / 0.64)
        * 0.56
    )
    sig_w = slam + whoosh + drop
    sig_w = sig_w / max(np.max(np.abs(sig_w)), 1e-6) * 0.85
    write_wav_stereo(AUDIO_OUT_DIR / "ep54_vanish_sfx.wav", sig_w, np.roll(sig_w, 24))


async def main() -> None:
    import sys

    if "--bgm-only" in sys.argv:
        timeline_path = DATA_OUT_DIR / "ep54_timeline.json"
        timeline_payload = json.loads(timeline_path.read_text(encoding="utf-8"))
        build_ep54_audio_assets(timeline_payload)
        print(
            json.dumps(
                {
                    "bgmOnly": True,
                    "episode": "ep54",
                    "totalFrames": timeline_payload["totalFrames"],
                }
            )
        )
        return

    timeline_payload = await generate_narration_and_timeline(
        "ep54", SCENES, AUDIO_OUT_DIR, DATA_OUT_DIR
    )
    scene_map = {s["id"]: s for s in timeline_payload["scenes"]}
    total_frames = int(timeline_payload["totalFrames"])

    s_hook = scene_map["hook"]
    s_insp = scene_map["angkot_inspect"]
    s_rev = scene_map["notice_reveal"]
    planned_cuts = [
        ("hook_wide", s_hook["startFrame"]),
        ("hook_tari", s_hook["startFrame"] + round(s_hook["durationFrames"] * 0.48)),
        ("warn", scene_map["warn"]["startFrame"]),
        ("angkot_walk", s_insp["startFrame"]),
        ("angkot_macro", s_insp["startFrame"] + round(s_insp["durationFrames"] * 0.50)),
        ("notice_macro", s_rev["startFrame"]),
        ("notice_shock", s_rev["startFrame"] + round(s_rev["durationFrames"] * 0.52)),
        ("driver_voice", scene_map["driver_voice"]["startFrame"]),
        ("punchline", scene_map["punchline"]["startFrame"]),
    ]
    validate_min_shot_frames(planned_cuts, total_frames, min_frames=45)

    build_ep54_audio_assets(timeline_payload)
    print(
        json.dumps(
            {
                "narrationWav": str(AUDIO_OUT_DIR / "ep54_narration.wav"),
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
