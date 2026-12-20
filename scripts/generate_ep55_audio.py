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
        "speaker": "irfan",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+20%",
        "pitch": "-2Hz",
        "text": (
            "Jam satu empat puluh lima di simpang desa terang bulan, corong toa tua di tiang besi mendadak berbunyi mengumumkan berita duka. "
            "Anehnya seluruh kabel di kotak amplifier bawahnya sudah lama putus berkarat."
        ),
        "gapAfterMs": 130,
        "endHoldMs": 0,
        "crimsonWords": {"duka", "putus", "berkarat"},
        "goldWords": {"toa", "bulan", "kabel", "amplifier"},
    },
    {
        "id": "warn",
        "speaker": "ningrum",
        "voice": "id-ID-GadisNeural",
        "rate": "+22%",
        "pitch": "-2Hz",
        "text": (
            "Jangan dekati tiang toa itu, Mas. Pengeras suara itu dimatikan sejak lima tahun lalu waktu pengurus desa wafat saat siaran malam."
        ),
        "gapAfterMs": 130,
        "endHoldMs": 0,
        "crimsonWords": {"jangan", "wafat", "dimatikan"},
        "goldWords": {"toa", "lima", "tahun", "siaran"},
    },
    {
        "id": "amp_inspect",
        "speaker": "irfan",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+20%",
        "pitch": "-2Hz",
        "text": (
            "Karena suara kresek dari corong makin keras memanggil namaku, aku tetap membuka pintu kotak besinya. "
            "Seketika jarum meteran melonjak merah padahal saklar utama berada di posisi mati."
        ),
        "gapAfterMs": 130,
        "endHoldMs": 0,
        "crimsonWords": {"memanggil", "merah", "mati"},
        "goldWords": {"kresek", "kotak", "meteran", "saklar"},
    },
    {
        "id": "log_reveal",
        "speaker": "irfan",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+20%",
        "pitch": "-3Hz",
        "text": (
            "Di balik pintu kotak besi tertempel buku jadwal pengumuman yang mulai lembap. "
            "Nama terakhir yang tercatat di halaman malam ini ternyata namaku sendiri dengan jam pulang yang sama."
        ),
        "gapAfterMs": 130,
        "endHoldMs": 0,
        "crimsonWords": {"terakhir", "namaku", "pulang"},
        "goldWords": {"jadwal", "pengumuman", "tercatat", "malam"},
    },
    {
        "id": "announcer_voice",
        "speaker": "manto",
        "voice": "en-AU-WilliamMultilingualNeural",
        "rate": "+14%",
        "pitch": "-9Hz",
        "text": (
            "Suaranya sudah terdengar jelas kan, Mas? Sekarang giliranmu memegang mikrofon malam ini sampai subuh nanti."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"giliranmu", "mikrofon", "subuh"},
        "goldWords": {"suaranya", "jelas", "memegang"},
    },
    {
        "id": "punchline",
        "speaker": "irfan",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+20%",
        "pitch": "-3Hz",
        "text": (
            "Tiba-tiba suara kokok ayam terdengar dari kejauhan dan sosok penjaga itu lenyap ditelan kabut biru. "
            "Namun lampu merah mikrofon tetap menyala dengan papan bertuliskan Penyiar Malam Irfan."
        ),
        "gapAfterMs": 0,
        "endHoldMs": 680,
        "crimsonWords": {"lenyap", "merah", "irfan"},
        "goldWords": {"kokok", "mikrofon", "penyiar", "malam"},
    },
]


def build_ep55_audio_assets(timeline: dict) -> None:
    dur_sec = float(timeline["totalDurationSec"])
    n = int(np.ceil(dur_sec * SAMPLE_RATE))
    t = np.arange(n, dtype=np.float64) / SAMPLE_RATE
    scenes = {s["id"]: s for s in timeline["scenes"]}

    insp_s = scenes["amp_inspect"]["startSec"]
    rev_s = scenes["log_reveal"]["startSec"]
    ann_s = scenes["announcer_voice"]["startSec"]
    punch_s = scenes["punchline"]["startSec"]

    rng = np.random.default_rng(5511)

    # 1. D-Minor Moonlight Village Ambience (night crickets/breeze + hollow drone + heartbeat + music box)
    breeze_l = one_pole_lowpass(rng.normal(0.0, 0.24, n), 520.0) * 0.34
    breeze_r = one_pole_lowpass(rng.normal(0.0, 0.24, n), 520.0) * 0.34
    hum = 0.042 * np.sin(2.0 * np.pi * 100.0 * t) * (0.7 + 0.3 * np.sin(2.0 * np.pi * 0.45 * t))

    drone = (
        0.24 * np.sin(2.0 * np.pi * 36.71 * t)  # D1
        + 0.14 * np.sin(2.0 * np.pi * 55.00 * t)  # A1
        + 0.08 * np.clip((t - insp_s) / 2.2, 0.2, 1.0) * np.sin(2.0 * np.pi * 87.31 * t)  # F2
    )

    pulse = np.zeros(n, dtype=np.float64)
    bt = 0.48
    period = 60.0 / 66.0
    while bt < dur_sec - 0.85:
        idx = int(bt * SAMPLE_RATE)
        plen = min(int(0.16 * SAMPLE_RATE), n - idx)
        if plen > 0:
            pt = np.arange(plen, dtype=np.float64) / SAMPLE_RATE
            f_curve = 58.0 * np.exp(-pt / 0.036) + 33.0
            ph = 2.0 * np.pi * np.cumsum(f_curve) / SAMPLE_RATE
            thump = np.sin(ph) * np.exp(-pt / 0.056) * (1.0 - np.exp(-pt / 0.004))
            amp = 0.11 if bt < insp_s else (0.24 if bt < punch_s else 0.19)
            pulse[idx : idx + plen] += thump * amp
        bt += period

    left = breeze_l + hum + drone + pulse
    right = breeze_r + hum + drone + pulse

    for st, fr, dr, am, pn in [
        (0.45, 587.33, 1.9, 0.10, 0.20),              # D5
        (insp_s + 0.25, 554.37, 1.7, 0.12, -0.22),    # C#5 tense
        (rev_s + 0.25, 440.00, 2.0, 0.14, 0.24),      # A4
        (ann_s + 0.16, 349.23, 1.9, 0.14, -0.18),     # F4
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
    write_wav_stereo(AUDIO_OUT_DIR / "ep55_bgm.wav", left * norm, right * norm)

    # 2. Horn Loudspeaker Static Burst + Hollow Distant Chime (1.7s)
    dur_s = 1.7
    ns = int(dur_s * SAMPLE_RATE)
    ts = np.arange(ns, dtype=np.float64) / SAMPLE_RATE
    static_raw = one_pole_lowpass(rng.normal(0.0, 0.92, ns), 2600.0)
    gate = (0.4 + 0.6 * (np.sin(2.0 * np.pi * 17.0 * ts) > -0.2)) * np.clip(ts / 0.08, 0.0, 1.0)
    gate *= np.exp(-np.maximum(0.0, ts - 0.52) / 0.28)
    chime = (
        (0.55 * np.sin(2.0 * np.pi * 784.0 * ts) + 0.32 * np.sin(2.0 * np.pi * 1174.6 * ts))
        * np.exp(-np.maximum(0.0, ts - 0.48) / 0.42)
        * (ts >= 0.48)
        * 0.58
    )
    sig_s = static_raw * gate * 0.48 + chime
    sig_s = sig_s / max(np.max(np.abs(sig_s)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep55_static_sfx.wav", sig_s, np.roll(sig_s, 18))

    # 3. Metal Cabinet Latch Creak + Electrical Hum Surge (1.6s)
    dur_b = 1.6
    nb = int(dur_b * SAMPLE_RATE)
    tb = np.arange(nb, dtype=np.float64) / SAMPLE_RATE
    creak = (
        np.sin(2.0 * np.pi * (420.0 + 180.0 * np.sin(2.0 * np.pi * 5.0 * tb)) * tb)
        * np.clip(tb / 0.14, 0.0, 1.0)
        * np.exp(-np.maximum(0.0, tb - 0.42) / 0.22)
        * 0.34
    )
    surge = (
        (0.5 * np.sin(2.0 * np.pi * 120.0 * tb) + 0.3 * np.sin(2.0 * np.pi * 240.0 * tb))
        * np.clip((tb - 0.58) / 0.08, 0.0, 1.0)
        * np.exp(-np.maximum(0.0, tb - 0.96) / 0.26)
        * 0.58
    )
    latch = (
        one_pole_lowpass(rng.normal(0.0, 0.96, nb), 3400.0)
        * np.exp(-((tb - 0.18) ** 2) / (2.0 * 0.022 ** 2))
        * 0.62
    )
    sig_b = creak + surge + latch
    sig_b = sig_b / max(np.max(np.abs(sig_b)), 1e-6) * 0.85
    write_wav_stereo(AUDIO_OUT_DIR / "ep55_box_sfx.wav", sig_b, np.roll(sig_b, 14))

    # 4. D-Minor Horror Tritone Chord Swell (1.6s)
    dur_rev = 1.6
    nrev = int(dur_rev * SAMPLE_RATE)
    trev = np.arange(nrev, dtype=np.float64) / SAMPLE_RATE
    sw_env = np.clip(trev / 0.30, 0.0, 1.0) * np.exp(-np.maximum(0.0, trev - 0.78) / 0.36)
    chord = (
        0.46 * np.sin(2.0 * np.pi * 146.83 * trev)  # D3
        + 0.34 * np.sin(2.0 * np.pi * 174.61 * trev)  # F3
        + 0.26 * np.sin(2.0 * np.pi * 207.65 * trev)  # Ab3
    ) * sw_env
    sig_rev = chord / max(np.max(np.abs(chord)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep55_reveal_sfx.wav", sig_rev, np.roll(sig_rev, 28))

    # 5. Metallic Door Slam + Night Wind Sweep + Sub-Bass Drop (1.65s)
    dur_w = 1.65
    nw = int(dur_w * SAMPLE_RATE)
    tw = np.arange(nw, dtype=np.float64) / SAMPLE_RATE
    slam = (
        one_pole_lowpass(rng.normal(0.0, 0.96, nw), 2200.0)
        * np.exp(-((tw - 0.20) ** 2) / (2.0 * 0.028 ** 2))
        * 0.68
    )
    whoosh = (
        one_pole_lowpass(rng.normal(0.0, 0.84, nw), 820.0)
        * np.clip((tw - 0.22) / 0.22, 0.0, 1.0)
        * np.exp(-np.maximum(0.0, tw - 0.54) / 0.42)
        * 0.54
    )
    drop = (
        np.sin(2.0 * np.pi * np.cumsum(240.0 * np.exp(-tw / 0.40) + 33.0) / SAMPLE_RATE)
        * np.exp(-tw / 0.64)
        * 0.56
    )
    sig_w = slam + whoosh + drop
    sig_w = sig_w / max(np.max(np.abs(sig_w)), 1e-6) * 0.85
    write_wav_stereo(AUDIO_OUT_DIR / "ep55_vanish_sfx.wav", sig_w, np.roll(sig_w, 22))


async def main() -> None:
    import sys

    if "--bgm-only" in sys.argv:
        timeline_path = DATA_OUT_DIR / "ep55_timeline.json"
        timeline_payload = json.loads(timeline_path.read_text(encoding="utf-8"))
        build_ep55_audio_assets(timeline_payload)
        print(
            json.dumps(
                {
                    "bgmOnly": True,
                    "episode": "ep55",
                    "totalFrames": timeline_payload["totalFrames"],
                }
            )
        )
        return

    timeline_payload = await generate_narration_and_timeline(
        "ep55", SCENES, AUDIO_OUT_DIR, DATA_OUT_DIR
    )
    scene_map = {s["id"]: s for s in timeline_payload["scenes"]}
    total_frames = int(timeline_payload["totalFrames"])

    s_hook = scene_map["hook"]
    s_insp = scene_map["amp_inspect"]
    s_rev = scene_map["log_reveal"]
    planned_cuts = [
        ("hook_wide", s_hook["startFrame"]),
        ("hook_irfan", s_hook["startFrame"] + round(s_hook["durationFrames"] * 0.48)),
        ("warn", scene_map["warn"]["startFrame"]),
        ("amp_walk", s_insp["startFrame"]),
        ("amp_macro", s_insp["startFrame"] + round(s_insp["durationFrames"] * 0.50)),
        ("log_macro", s_rev["startFrame"]),
        ("log_shock", s_rev["startFrame"] + round(s_rev["durationFrames"] * 0.52)),
        ("announcer_voice", scene_map["announcer_voice"]["startFrame"]),
        ("punchline", scene_map["punchline"]["startFrame"]),
    ]
    validate_min_shot_frames(planned_cuts, total_frames, min_frames=45)

    build_ep55_audio_assets(timeline_payload)
    print(
        json.dumps(
            {
                "narrationWav": str(AUDIO_OUT_DIR / "ep55_narration.wav"),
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
