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
            "Tengah malam di dermaga kayu sungai berkabut, ada perahu penyeberangan bertarif dua "
            "ribu rupiah. Demi hemat tol delapan puluh lima ribu, aku memilih naik perahu terakhir."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"tengah", "malam", "terakhir"},
        "goldWords": {"dua", "ribu", "delapan", "puluh", "lima"},
    },
    {
        "id": "pier_warn",
        "speaker": "tara",
        "voice": "id-ID-GadisNeural",
        "rate": "+21%",
        "pitch": "-2Hz",
        "text": (
            "Jangan pernah bayar uang pas dua ribu, Mas. Penumpang yang bayar pas tidak pernah "
            "kembali dari seberang."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"jangan", "pas", "kembali"},
        "goldWords": {"uang", "dua", "ribu"},
    },
    {
        "id": "farebox_inspect",
        "speaker": "bagas",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+18%",
        "pitch": "-2Hz",
        "text": (
            "Karena cuma tersisa satu lembar dua ribuan, aku memasukkannya ke kotak besi dermaga. "
            "Seketika air sungai berhenti mengalir dan lampu haluan perahu berkedip biru dingin."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"berhenti", "biru", "dingin"},
        "goldWords": {"dua", "ribuan", "kotak", "besi"},
    },
    {
        "id": "ledger_reveal",
        "speaker": "bagas",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+18%",
        "pitch": "-3Hz",
        "text": (
            "Saat buku dermaga terbuka tertiup angin, catatannya membuat darahku membeku. Dermaga "
            "ini sudah ditutup sejak tragedi kapal tenggelam dua ribu sebelas, uang pas tiket satu arah."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"membeku", "tenggelam", "satu", "arah"},
        "goldWords": {"dua", "ribu", "sebelas", "tiket"},
    },
    {
        "id": "ferryman_voice",
        "speaker": "stranger",
        "voice": "en-AU-WilliamMultilingualNeural",
        "rate": "+12%",
        "pitch": "-9Hz",
        "text": (
            "Ongkosmu pas dua ribu, Nak. Artinya kamu tidak perlu kembalian untuk menyeberang selamanya."
        ),
        "gapAfterMs": 150,
        "endHoldMs": 0,
        "crimsonWords": {"pas", "menyeberang", "selamanya"},
        "goldWords": {"dua", "ribu", "kembalian"},
    },
    {
        "id": "punchline",
        "speaker": "bagas",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+18%",
        "pitch": "-4Hz",
        "text": (
            "Begitu menoleh ke ujung kayu, perahu dan pengemudinya lenyap ditelan kabut sungai. Di "
            "gapura menyala papan merah penumpang baru Bagas, sementara suara dayung mendekat dari kegelapan."
        ),
        "gapAfterMs": 0,
        "endHoldMs": 680,
        "crimsonWords": {"lenyap", "merah", "bagas", "mendekat"},
        "goldWords": {"penumpang", "baru", "dayung"},
    },
]


def build_ep25_audio_assets(timeline: dict) -> None:
    dur_sec = float(timeline["totalDurationSec"])
    n = int(np.ceil(dur_sec * SAMPLE_RATE))
    t = np.arange(n, dtype=np.float64) / SAMPLE_RATE
    scenes = {s["id"]: s for s in timeline["scenes"]}

    box_s = scenes["farebox_inspect"]["startSec"]
    rev_s = scenes["ledger_reveal"]["startSec"]
    fer_s = scenes["ferryman_voice"]["startSec"]
    punch_s = scenes["punchline"]["startSec"]

    rng = np.random.default_rng(2505)

    # 1. Midnight River Water Lap + Moonlight C# Minor Sub Drone + Music Box Notes
    water_l = (
        one_pole_lowpass(rng.normal(0.0, 0.25, n), 980.0)
        - one_pole_lowpass(rng.normal(0.0, 0.25, n), 180.0)
    ) * (0.65 + 0.35 * np.sin(2.0 * np.pi * 0.32 * t))
    water_r = (
        one_pole_lowpass(rng.normal(0.0, 0.25, n), 980.0)
        - one_pole_lowpass(rng.normal(0.0, 0.25, n), 180.0)
    ) * (0.65 + 0.35 * np.cos(2.0 * np.pi * 0.32 * t))
    drone = (
        0.27 * np.sin(2.0 * np.pi * 34.65 * t)  # C#1
        + 0.17 * np.sin(2.0 * np.pi * 51.91 * t)  # G#1
        + 0.08 * np.clip((t - box_s) / 2.2, 0.2, 1.0) * np.sin(2.0 * np.pi * 82.41 * t)
    )

    pulse = np.zeros(n, dtype=np.float64)
    bt = 0.55
    period = 60.0 / 70.0
    while bt < dur_sec - 0.85:
        idx = int(bt * SAMPLE_RATE)
        plen = min(int(0.16 * SAMPLE_RATE), n - idx)
        if plen > 0:
            pt = np.arange(plen, dtype=np.float64) / SAMPLE_RATE
            f_curve = 56.0 * np.exp(-pt / 0.032) + 32.0
            ph = 2.0 * np.pi * np.cumsum(f_curve) / SAMPLE_RATE
            thump = np.sin(ph) * np.exp(-pt / 0.056) * (1.0 - np.exp(-pt / 0.004))
            amp = 0.11 if bt < box_s else (0.24 if bt < punch_s else 0.19)
            pulse[idx : idx + plen] += thump * amp
        bt += period

    left = water_l * 0.22 + drone + pulse
    right = water_r * 0.22 + drone + pulse

    for st, fr, dr, am, pn in [
        (0.42, 659.25, 1.7, 0.10, 0.18),
        (box_s + 0.35, 554.37, 1.9, 0.12, -0.22),
        (rev_s + 0.25, 415.30, 2.0, 0.14, 0.24),
        (fer_s + 0.15, 329.63, 1.9, 0.14, -0.18),
        (punch_s + 0.25, 277.18, 2.5, 0.16, 0.0),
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
    write_wav_stereo(AUDIO_OUT_DIR / "ep25_bgm.wav", left * norm, right * norm)

    # 2. River Lap + Wooden Pier Plank Creak Intro (1.7s)
    dur_rv = 1.7
    nrv = int(dur_rv * SAMPLE_RATE)
    trv = np.arange(nrv, dtype=np.float64) / SAMPLE_RATE
    lap = (
        one_pole_lowpass(rng.normal(0.0, 0.85, nrv), 1150.0)
        - one_pole_lowpass(rng.normal(0.0, 0.85, nrv), 210.0)
    ) * np.clip(trv / 0.24, 0.0, 1.0) * np.exp(-np.maximum(0.0, trv - 0.48) / 0.52)
    creak = np.sin(2.0 * np.pi * (142.0 + 28.0 * np.sin(2.0 * np.pi * 5.0 * trv)) * trv) * np.exp(-trv / 0.55) * 0.32
    sub_i = int(0.46 * SAMPLE_RATE)
    ts = np.arange(nrv - sub_i, dtype=np.float64) / SAMPLE_RATE
    sub = np.sin(2.0 * np.pi * np.cumsum(35.0 + 56.0 * np.exp(-ts / 0.08)) / SAMPLE_RATE) * np.exp(-ts / 0.42)
    sig_rv = lap * 0.55 + creak
    sig_rv[sub_i:] += sub * 0.68
    sig_rv = sig_rv / max(np.max(np.abs(sig_rv)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep25_river_sfx.wav", sig_rv, np.roll(sig_rv, 26))

    # 3. Iron Fare Box Clank + Cold Water Shimmer (1.6s)
    dur_c = 1.6
    nc = int(dur_c * SAMPLE_RATE)
    tc = np.arange(nc, dtype=np.float64) / SAMPLE_RATE
    clank = (
        0.62 * np.sin(2.0 * np.pi * 195.0 * tc) * np.exp(-tc / 0.24)
        + 0.44 * np.sin(2.0 * np.pi * 520.0 * tc) * np.exp(-tc / 0.14)
    )
    shim = (
        0.38 * np.sin(2.0 * np.pi * 1046.5 * tc)
        + 0.24 * np.sin(2.0 * np.pi * 1052.0 * tc)
    ) * np.clip(tc / 0.18, 0.0, 1.0) * np.exp(-np.maximum(0.0, tc - 0.40) / 0.48)
    sig_c = clank + shim
    sig_c = sig_c / max(np.max(np.abs(sig_c)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep25_coin_sfx.wav", sig_c, np.roll(sig_c, 22))

    # 4. Eerie Moonlight Ledger Reveal Chord Swell (1.6s)
    dur_rev = 1.6
    nrev = int(dur_rev * SAMPLE_RATE)
    trev = np.arange(nrev, dtype=np.float64) / SAMPLE_RATE
    sw_env = np.clip(trev / 0.34, 0.0, 1.0) * np.exp(-np.maximum(0.0, trev - 0.80) / 0.36)
    chord = (
        0.46 * np.sin(2.0 * np.pi * 130.81 * trev)
        + 0.34 * np.sin(2.0 * np.pi * 196.00 * trev)
        + 0.24 * np.sin(2.0 * np.pi * 246.94 * trev)
    ) * sw_env
    sig_rev = chord / max(np.max(np.abs(chord)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep25_reveal_sfx.wav", sig_rev, np.roll(sig_rev, 28))

    # 5. Three Rhythmic Wet Wooden Oar Splashes in Darkness (1.65s)
    dur_o = 1.65
    no = int(dur_o * SAMPLE_RATE)
    to = np.arange(no, dtype=np.float64) / SAMPLE_RATE
    sig_o = (
        one_pole_lowpass(rng.normal(0.0, 0.48, no), 1200.0)
        * np.clip(to / 0.16, 0.0, 1.0)
        * np.exp(-np.maximum(0.0, to - 0.96) / 0.28)
        * 0.30
    )
    for st_o, amp_o in ((0.18, 0.74), (0.64, 0.88), (1.10, 1.0)):
        idx = int(st_o * SAMPLE_RATE)
        olen = min(int(0.32 * SAMPLE_RATE), no - idx)
        to_sub = np.arange(olen, dtype=np.float64) / SAMPLE_RATE
        splash = (
            one_pole_lowpass(rng.normal(0.0, 1.0, olen), 2400.0) * np.exp(-to_sub / 0.11) * 0.65
            + np.sin(2.0 * np.pi * 110.0 * np.exp(-to_sub / 0.16) * to_sub) * np.exp(-to_sub / 0.12) * 0.52
        )
        sig_o[idx : idx + olen] += splash * amp_o
    sig_o = sig_o / max(np.max(np.abs(sig_o)), 1e-6) * 0.85
    write_wav_stereo(AUDIO_OUT_DIR / "ep25_oar_sfx.wav", sig_o, np.roll(sig_o, 24))


async def main() -> None:
    timeline_payload = await generate_narration_and_timeline(
        "ep25", SCENES, AUDIO_OUT_DIR, DATA_OUT_DIR
    )
    scene_map = {s["id"]: s for s in timeline_payload["scenes"]}
    total_frames = int(timeline_payload["totalFrames"])

    s_hook = scene_map["hook"]
    s_box = scene_map["farebox_inspect"]
    s_rev = scene_map["ledger_reveal"]
    planned_cuts = [
        ("hook_pier", s_hook["startFrame"]),
        ("hook_bagas", s_hook["startFrame"] + round(s_hook["durationFrames"] * 0.48)),
        ("pier_warn", scene_map["pier_warn"]["startFrame"]),
        ("farebox_3a_pay", s_box["startFrame"]),
        ("farebox_3b_blue", s_box["startFrame"] + round(s_box["durationFrames"] * 0.50)),
        ("ledger_4a_macro", s_rev["startFrame"]),
        ("ledger_4b_shock", s_rev["startFrame"] + round(s_rev["durationFrames"] * 0.52)),
        ("ferryman_voice", scene_map["ferryman_voice"]["startFrame"]),
        ("punchline", scene_map["punchline"]["startFrame"]),
    ]
    validate_min_shot_frames(planned_cuts, total_frames, min_frames=45)

    build_ep25_audio_assets(timeline_payload)
    print(
        json.dumps(
            {
                "narrationWav": str(AUDIO_OUT_DIR / "ep25_narration.wav"),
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
