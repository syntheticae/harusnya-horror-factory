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
        "speaker": "raka",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+18%",
        "pitch": "-2Hz",
        "text": (
            "Jam sebelas malam di pinggir hutan berkabut, ada lelang kayu jati tua berharga gila. "
            "Satu batang utuh cuma lima puluh ribu tunai, jadi aku berhenti."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"malam", "hutan", "berkabut", "gila"},
        "goldWords": {"jati", "lima", "puluh", "ribu"},
    },
    {
        "id": "forest_warn",
        "speaker": "sari",
        "voice": "id-ID-GadisNeural",
        "rate": "+21%",
        "pitch": "-2Hz",
        "text": (
            "Jangan beli kayu di situ, Mas. Penebangan hutan itu sudah ditutup sejak longsor dua puluh tahun lalu."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"jangan", "ditutup", "longsor", "tahun"},
        "goldWords": {"beli", "kayu", "hutan"},
    },
    {
        "id": "timber_inspect",
        "speaker": "raka",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+18%",
        "pitch": "-2Hz",
        "text": (
            "Tergiur untung belasan juta buat melunasi utang, aku tetap menyerahkan lima puluh ribu tunai. "
            "Begitu kayunya ditandai kapur, getah merah kental langsung merembes dari retakan batang."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"getah", "merah", "kental", "retakan"},
        "goldWords": {"belasan", "juta", "utang", "ribu"},
    },
    {
        "id": "permit_reveal",
        "speaker": "raka",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+18%",
        "pitch": "-3Hz",
        "text": (
            "Saat kubaca surat jalan kayu itu, napasku langsung terhenti. "
            "Lima puluh ribu bukan harga beli jati, melainkan sewa papan peti mati yang sudah memahat namaku."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"terhenti", "peti", "mati", "namaku"},
        "goldWords": {"surat", "lima", "puluh", "ribu"},
    },
    {
        "id": "broker_voice",
        "speaker": "broker",
        "voice": "en-AU-WilliamMultilingualNeural",
        "rate": "+12%",
        "pitch": "-9Hz",
        "text": (
            "Kayu jati lima puluh ribumu sudah resmi jadi rumah barumu, Nak. Malam ini kami antar sampai liang."
        ),
        "gapAfterMs": 150,
        "endHoldMs": 0,
        "crimsonWords": {"rumah", "barumu", "liang"},
        "goldWords": {"jati", "lima", "ribumu", "resmi"},
    },
    {
        "id": "punchline",
        "speaker": "raka",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+18%",
        "pitch": "-4Hz",
        "text": (
            "Saat menoleh ke hutan, tumpukan kayu dan penjaganya lenyap ditelan kabut gelap. "
            "Hanya tersisa serbuk gergaji basah dan papan merah menyala peti lunas milik Raka."
        ),
        "gapAfterMs": 0,
        "endHoldMs": 680,
        "crimsonWords": {"lenyap", "gelap", "merah", "raka"},
        "goldWords": {"peti", "lunas", "papan"},
    },
]


def build_ep33_audio_assets(timeline: dict) -> None:
    dur_sec = float(timeline["totalDurationSec"])
    n = int(np.ceil(dur_sec * SAMPLE_RATE))
    t = np.arange(n, dtype=np.float64) / SAMPLE_RATE
    scenes = {s["id"]: s for s in timeline["scenes"]}

    timb_s = scenes["timber_inspect"]["startSec"]
    rev_s = scenes["permit_reveal"]["startSec"]
    brok_s = scenes["broker_voice"]["startSec"]
    punch_s = scenes["punchline"]["startSec"]

    rng = np.random.default_rng(3311)

    # 1. D Minor Forest Wind + Nocturnal Drone + Pulse + Music Box
    wind_l = (
        one_pole_lowpass(rng.normal(0.0, 0.25, n), 1300.0)
        - one_pole_lowpass(rng.normal(0.0, 0.25, n), 180.0)
    ) * (0.68 + 0.32 * np.sin(2.0 * np.pi * 0.19 * t))
    wind_r = (
        one_pole_lowpass(rng.normal(0.0, 0.25, n), 1300.0)
        - one_pole_lowpass(rng.normal(0.0, 0.25, n), 180.0)
    ) * (0.68 + 0.32 * np.cos(2.0 * np.pi * 0.19 * t))

    drone = (
        0.26 * np.sin(2.0 * np.pi * 36.71 * t)  # D1
        + 0.16 * np.sin(2.0 * np.pi * 55.00 * t)  # A1
        + 0.08 * np.clip((t - timb_s) / 2.2, 0.2, 1.0) * np.sin(2.0 * np.pi * 87.31 * t)  # F2
    )

    pulse = np.zeros(n, dtype=np.float64)
    bt = 0.55
    period = 60.0 / 69.0
    while bt < dur_sec - 0.85:
        idx = int(bt * SAMPLE_RATE)
        plen = min(int(0.16 * SAMPLE_RATE), n - idx)
        if plen > 0:
            pt = np.arange(plen, dtype=np.float64) / SAMPLE_RATE
            f_curve = 54.0 * np.exp(-pt / 0.032) + 31.0
            ph = 2.0 * np.pi * np.cumsum(f_curve) / SAMPLE_RATE
            thump = np.sin(ph) * np.exp(-pt / 0.055) * (1.0 - np.exp(-pt / 0.004))
            amp = 0.11 if bt < timb_s else (0.24 if bt < punch_s else 0.19)
            pulse[idx : idx + plen] += thump * amp
        bt += period

    left = wind_l * 0.23 + drone + pulse
    right = wind_r * 0.23 + drone + pulse

    for st, fr, dr, am, pn in [
        (0.45, 587.33, 1.8, 0.10, 0.18),  # D5
        (timb_s + 0.28, 523.25, 1.8, 0.12, -0.20),  # C5
        (rev_s + 0.25, 440.00, 2.0, 0.14, 0.22),  # A4
        (brok_s + 0.16, 349.23, 1.9, 0.14, -0.18),  # F4
        (punch_s + 0.25, 293.66, 2.5, 0.16, 0.0),  # D4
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
    write_wav_stereo(AUDIO_OUT_DIR / "ep33_bgm.wav", left * norm, right * norm)

    # 2. Forest Mist Gust + Timber Creak Intro (1.7s)
    dur_f = 1.7
    nf = int(dur_f * SAMPLE_RATE)
    tf = np.arange(nf, dtype=np.float64) / SAMPLE_RATE
    gust = (
        one_pole_lowpass(rng.normal(0.0, 0.88, nf), 1450.0)
        - one_pole_lowpass(rng.normal(0.0, 0.88, nf), 210.0)
    ) * np.clip(tf / 0.26, 0.0, 1.0) * np.exp(-np.maximum(0.0, tf - 0.65) / 0.45)
    creak = np.sin(2.0 * np.pi * (145.0 - 38.0 * tf) * tf) * np.exp(-((tf - 0.48) ** 2) / (2.0 * 0.14 ** 2)) * 0.36
    sig_f = gust * 0.72 + creak
    sig_f = sig_f / max(np.max(np.abs(sig_f)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep33_forest_sfx.wav", sig_f, np.roll(sig_f, 24))

    # 3. Sharp Wood Crack + Sap Ooze Hiss (1.6s)
    dur_c = 1.6
    nc = int(dur_c * SAMPLE_RATE)
    sig_c = np.zeros(nc, dtype=np.float64)
    for st_k, base_f in ((0.14, 240.0), (0.36, 185.0)):
        idx = int(st_k * SAMPLE_RATE)
        clen = min(int(0.22 * SAMPLE_RATE), nc - idx)
        if clen > 0:
            tc = np.arange(clen, dtype=np.float64) / SAMPLE_RATE
            burst = (
                one_pole_lowpass(rng.normal(0.0, 0.9, clen), 2800.0) * np.exp(-tc / 0.035) * 0.65
                + np.sin(2.0 * np.pi * base_f * tc) * np.exp(-tc / 0.06) * 0.45
            )
            sig_c[idx : idx + clen] += burst
    ooze_i = int(0.55 * SAMPLE_RATE)
    toz = np.arange(nc - ooze_i, dtype=np.float64) / SAMPLE_RATE
    ooze = one_pole_lowpass(rng.normal(0.0, 0.65, len(toz)), 3400.0) * np.clip(toz / 0.25, 0.0, 1.0) * np.exp(-np.maximum(0.0, toz - 0.45) / 0.30) * 0.52
    sig_c[ooze_i:] += ooze
    sig_c = sig_c / max(np.max(np.abs(sig_c)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep33_crack_sfx.wav", sig_c, np.roll(sig_c, 20))

    # 4. Eerie Timber Permit Reveal Chord (1.6s)
    dur_rev = 1.6
    nrev = int(dur_rev * SAMPLE_RATE)
    trev = np.arange(nrev, dtype=np.float64) / SAMPLE_RATE
    sw_env = np.clip(trev / 0.34, 0.0, 1.0) * np.exp(-np.maximum(0.0, trev - 0.80) / 0.36)
    chord = (
        0.46 * np.sin(2.0 * np.pi * 146.83 * trev)  # D3
        + 0.34 * np.sin(2.0 * np.pi * 220.00 * trev)  # A3
        + 0.24 * np.sin(2.0 * np.pi * 261.63 * trev)  # C4
    ) * sw_env
    sig_rev = chord / max(np.max(np.abs(chord)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep33_reveal_sfx.wav", sig_rev, np.roll(sig_rev, 28))

    # 5. Fog Vanish Whoosh + Cold Knock Drop (1.65s)
    dur_v = 1.65
    nv = int(dur_v * SAMPLE_RATE)
    tv = np.arange(nv, dtype=np.float64) / SAMPLE_RATE
    whoosh = one_pole_lowpass(rng.normal(0.0, 0.8, nv), 1800.0) * np.exp(-((tv - 0.38) ** 2) / (2.0 * 0.24 ** 2)) * 0.58
    drop = np.sin(2.0 * np.pi * np.cumsum(340.0 * np.exp(-tv / 0.45) + 38.0) / SAMPLE_RATE) * np.exp(-tv / 0.65) * 0.62
    sig_v = whoosh + drop
    sig_v = sig_v / max(np.max(np.abs(sig_v)), 1e-6) * 0.85
    write_wav_stereo(AUDIO_OUT_DIR / "ep33_vanish_sfx.wav", sig_v, np.roll(sig_v, 24))


async def main() -> None:
    timeline_payload = await generate_narration_and_timeline(
        "ep33", SCENES, AUDIO_OUT_DIR, DATA_OUT_DIR
    )
    scene_map = {s["id"]: s for s in timeline_payload["scenes"]}
    total_frames = int(timeline_payload["totalFrames"])

    s_hook = scene_map["hook"]
    s_timb = scene_map["timber_inspect"]
    s_rev = scene_map["permit_reveal"]
    planned_cuts = [
        ("hook_forest", s_hook["startFrame"]),
        ("hook_raka", s_hook["startFrame"] + round(s_hook["durationFrames"] * 0.48)),
        ("forest_warn", scene_map["forest_warn"]["startFrame"]),
        ("timber_3a_walk", s_timb["startFrame"]),
        ("timber_3b_macro", s_timb["startFrame"] + round(s_timb["durationFrames"] * 0.50)),
        ("permit_4a_macro", s_rev["startFrame"]),
        ("permit_4b_shock", s_rev["startFrame"] + round(s_rev["durationFrames"] * 0.52)),
        ("broker_voice", scene_map["broker_voice"]["startFrame"]),
        ("punchline", scene_map["punchline"]["startFrame"]),
    ]
    validate_min_shot_frames(planned_cuts, total_frames, min_frames=45)

    build_ep33_audio_assets(timeline_payload)
    print(
        json.dumps(
            {
                "narrationWav": str(AUDIO_OUT_DIR / "ep33_narration.wav"),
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
