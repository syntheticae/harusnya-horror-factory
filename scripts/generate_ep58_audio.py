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
        "speaker": "laras",
        "voice": "id-ID-GadisNeural",
        "rate": "+25%",
        "pitch": "-2Hz",
        "text": (
            "Jam nol lewat lima puluh lima di lorong pasar loak yang sudah tutup, radio tabung tua di atas meja kayu mendadak menyala menyiarkan langkah kaki. "
            "Anehnya seluruh kios di belakangnya sudah gelap tanpa aliran listrik."
        ),
        "gapAfterMs": 130,
        "endHoldMs": 0,
        "crimsonWords": {"menyala", "langkah", "gelap"},
        "goldWords": {"lorong", "radio", "tabung", "listrik"},
    },
    {
        "id": "warn",
        "speaker": "agus",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+21%",
        "pitch": "-2Hz",
        "text": (
            "Jangan sentuh radio tua itu, Mbak. Pemiliknya penyiar radio lama yang wafat saat siaran tengah malam sembilan tahun lalu."
        ),
        "gapAfterMs": 130,
        "endHoldMs": 0,
        "crimsonWords": {"jangan", "wafat", "malam"},
        "goldWords": {"radio", "penyiar", "siaran", "sembilan"},
    },
    {
        "id": "radio_inspect",
        "speaker": "laras",
        "voice": "id-ID-GadisNeural",
        "rate": "+25%",
        "pitch": "-2Hz",
        "text": (
            "Karena jarum frekuensinya terus bergeser memanggil namaku, aku tetap mendekati radio antik itu. "
            "Seketika panel dial berubah merah menampilkan siaran langsung tepat di belakangku."
        ),
        "gapAfterMs": 130,
        "endHoldMs": 0,
        "crimsonWords": {"memanggil", "merah", "belakangku"},
        "goldWords": {"jarum", "frekuensinya", "dial", "siaran"},
    },
    {
        "id": "note_reveal",
        "speaker": "laras",
        "voice": "id-ID-GadisNeural",
        "rate": "+25%",
        "pitch": "-3Hz",
        "text": (
            "Begitu tutup belakang kubuka, ruang baterainya kosong berkarat tanpa satu pun kabel listrik. "
            "Di balik penutupnya terselip catatan jadwal siaran bertuliskan Pendengar Terakhir Laras."
        ),
        "gapAfterMs": 130,
        "endHoldMs": 0,
        "crimsonWords": {"kosong", "terakhir", "laras"},
        "goldWords": {"baterainya", "berkarat", "catatan", "siaran"},
    },
    {
        "id": "ghost_voice",
        "speaker": "slamet",
        "voice": "en-AU-WilliamMultilingualNeural",
        "rate": "+15%",
        "pitch": "-9Hz",
        "text": (
            "Frekuensinya sudah pas, Mbak. Jangan dimatikan dulu, siaran malam ini khusus untuk kamu."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"jangan", "dimatikan", "kamu"},
        "goldWords": {"frekuensinya", "siaran", "malam"},
    },
    {
        "id": "punchline",
        "speaker": "laras",
        "voice": "id-ID-GadisNeural",
        "rate": "+25%",
        "pitch": "-3Hz",
        "text": (
            "Begitu lampu lorong berkedip mati sekejap, sosok penyiar tua itu lenyap ditelan kabut sepia. "
            "Namun papan lorong tetap menyala merah bertuliskan Pendengar Terakhir Laras."
        ),
        "gapAfterMs": 0,
        "endHoldMs": 680,
        "crimsonWords": {"lenyap", "merah", "terakhir"},
        "goldWords": {"lorong", "penyiar", "papan", "laras"},
    },
]


def build_ep58_audio_assets(timeline: dict) -> None:
    dur_sec = float(timeline["totalDurationSec"])
    n = int(np.ceil(dur_sec * SAMPLE_RATE))
    t = np.arange(n, dtype=np.float64) / SAMPLE_RATE
    scenes = {s["id"]: s for s in timeline["scenes"]}

    insp_s = scenes["radio_inspect"]["startSec"]
    rev_s = scenes["note_reveal"]["startSec"]
    ghost_s = scenes["ghost_voice"]["startSec"]
    punch_s = scenes["punchline"]["startSec"]

    rng = np.random.default_rng(5812)

    # 1. D-Minor Warm Vacuum-Tube Hum + Vintage Radio Static + Drone + Pulse + Music Box
    hum_l = 0.044 * np.sin(2.0 * np.pi * 60.0 * t) + 0.025 * np.sin(2.0 * np.pi * 120.0 * t)
    hum_r = 0.044 * np.sin(2.0 * np.pi * 60.0 * t + 0.2) + 0.025 * np.sin(2.0 * np.pi * 120.0 * t)
    hiss_l = one_pole_lowpass(rng.normal(0.0, 0.16, n), 1450.0) * 0.22
    hiss_r = one_pole_lowpass(rng.normal(0.0, 0.16, n), 1450.0) * 0.22

    drone = (
        0.24 * np.sin(2.0 * np.pi * 36.71 * t)  # D1
        + 0.14 * np.sin(2.0 * np.pi * 55.00 * t)  # A1
        + 0.09 * np.clip((t - insp_s) / 2.4, 0.2, 1.0) * np.sin(2.0 * np.pi * 87.31 * t)  # F2
    )

    pulse = np.zeros(n, dtype=np.float64)
    bt = 0.52
    period = 60.0 / 66.0
    while bt < dur_sec - 0.85:
        idx = int(bt * SAMPLE_RATE)
        plen = min(int(0.16 * SAMPLE_RATE), n - idx)
        if plen > 0:
            pt = np.arange(plen, dtype=np.float64) / SAMPLE_RATE
            f_curve = 54.0 * np.exp(-pt / 0.036) + 31.0
            ph = 2.0 * np.pi * np.cumsum(f_curve) / SAMPLE_RATE
            thump = np.sin(ph) * np.exp(-pt / 0.056) * (1.0 - np.exp(-pt / 0.004))
            amp = 0.11 if bt < insp_s else (0.23 if bt < punch_s else 0.19)
            pulse[idx : idx + plen] += thump * amp
        bt += period

    left = hum_l + hiss_l + drone + pulse
    right = hum_r + hiss_r + drone + pulse

    for st, fr, dr, am, pn in [
        (0.42, 587.33, 1.8, 0.09, 0.16),             # D5
        (insp_s + 0.24, 554.37, 1.7, 0.11, -0.22),   # C#5 tense
        (rev_s + 0.24, 440.00, 2.0, 0.13, 0.22),     # A4
        (ghost_s + 0.18, 349.23, 1.9, 0.14, -0.18),  # F4
        (punch_s + 0.26, 293.66, 2.5, 0.15, 0.0),    # D4
    ]:
        add_music_box_note(left, right, st, fr, dr, am, pn, detune_hz=2.2)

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
    write_wav_stereo(AUDIO_OUT_DIR / "ep58_bgm.wav", left * norm, right * norm)

    # 2. Vintage AM Radio Tuning Sweep + Static Burst (1.7s)
    dur_t = 1.7
    nt = int(dur_t * SAMPLE_RATE)
    tt = np.arange(nt, dtype=np.float64) / SAMPLE_RATE
    heterodyne = (
        np.sin(2.0 * np.pi * np.cumsum(380.0 + 1450.0 * np.exp(-tt / 0.55) + 120.0 * np.sin(2.0 * np.pi * 6.0 * tt)) / SAMPLE_RATE)
        * np.clip(tt / 0.08, 0.0, 1.0)
        * np.exp(-tt / 0.85)
        * 0.36
    )
    crackle = one_pole_lowpass(rng.normal(0.0, 0.72, nt), 2800.0) * (0.4 + 0.6 * np.exp(-tt / 0.6)) * 0.48
    sig_tune = heterodyne + crackle
    sig_tune = sig_tune / max(np.max(np.abs(sig_tune)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep58_tune_sfx.wav", sig_tune, np.roll(sig_tune, 18))

    # 3. Hinged Battery Bay Cover Snap & Hollow Rust Clack (1.6s)
    dur_l = 1.6
    nl = int(dur_l * SAMPLE_RATE)
    tl = np.arange(nl, dtype=np.float64) / SAMPLE_RATE
    scrape = (
        one_pole_lowpass(rng.normal(0.0, 0.82, nl), 1900.0)
        * np.clip(tl / 0.14, 0.0, 1.0)
        * np.exp(-np.maximum(0.0, tl - 0.55) / 0.24)
        * 0.48
    )
    snap = (
        one_pole_lowpass(rng.normal(0.0, 0.98, nl), 3400.0)
        * np.exp(-((tl - 0.68) ** 2) / (2.0 * 0.015 ** 2))
        * 0.80
    )
    spring_ping = (
        np.sin(2.0 * np.pi * 415.0 * np.maximum(0.0, tl - 0.72))
        * np.exp(-np.maximum(0.0, tl - 0.72) / 0.26)
        * (tl >= 0.72)
        * 0.38
    )
    sig_l = scrape + snap + spring_ping
    sig_l = sig_l / max(np.max(np.abs(sig_l)), 1e-6) * 0.85
    write_wav_stereo(AUDIO_OUT_DIR / "ep58_lid_sfx.wav", sig_l, np.roll(sig_l, 15))

    # 4. D-Minor Tritone Chord Swell (1.6s)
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
    write_wav_stereo(AUDIO_OUT_DIR / "ep58_reveal_sfx.wav", sig_rev, np.roll(sig_rev, 26))

    # 5. Old Broadcast Studio Chime + Warm Tube Drop (1.65s)
    dur_c = 1.65
    nc = int(dur_c * SAMPLE_RATE)
    tc = np.arange(nc, dtype=np.float64) / SAMPLE_RATE
    ch1 = np.sin(2.0 * np.pi * 523.25 * tc) * np.exp(-tc / 0.42) * 0.42
    ch2 = (
        np.sin(2.0 * np.pi * 415.30 * np.maximum(0.0, tc - 0.32))
        * np.exp(-np.maximum(0.0, tc - 0.32) / 0.56)
        * (tc >= 0.32)
        * 0.48
    )
    pop = (
        one_pole_lowpass(rng.normal(0.0, 0.92, nc), 2400.0)
        * np.exp(-((tc - 0.08) ** 2) / (2.0 * 0.020 ** 2))
        * 0.42
    )
    drop = (
        np.sin(2.0 * np.pi * np.cumsum(190.0 * np.exp(-tc / 0.46) + 32.0) / SAMPLE_RATE)
        * np.exp(-tc / 0.68)
        * 0.46
    )
    sig_c = ch1 + ch2 + pop + drop
    sig_c = sig_c / max(np.max(np.abs(sig_c)), 1e-6) * 0.85
    write_wav_stereo(AUDIO_OUT_DIR / "ep58_chime_sfx.wav", sig_c, np.roll(sig_c, 22))


async def main() -> None:
    import sys

    if "--bgm-only" in sys.argv:
        timeline_path = DATA_OUT_DIR / "ep58_timeline.json"
        timeline_payload = json.loads(timeline_path.read_text(encoding="utf-8"))
        build_ep58_audio_assets(timeline_payload)
        print(
            json.dumps(
                {
                    "bgmOnly": True,
                    "episode": "ep58",
                    "totalFrames": timeline_payload["totalFrames"],
                }
            )
        )
        return

    timeline_payload = await generate_narration_and_timeline(
        "ep58", SCENES, AUDIO_OUT_DIR, DATA_OUT_DIR
    )
    scene_map = {s["id"]: s for s in timeline_payload["scenes"]}
    total_frames = int(timeline_payload["totalFrames"])

    s_hook = scene_map["hook"]
    s_insp = scene_map["radio_inspect"]
    s_rev = scene_map["note_reveal"]
    planned_cuts = [
        ("hook_wide", s_hook["startFrame"]),
        ("hook_laras", s_hook["startFrame"] + round(s_hook["durationFrames"] * 0.48)),
        ("warn", scene_map["warn"]["startFrame"]),
        ("radio_walk", s_insp["startFrame"]),
        ("radio_macro", s_insp["startFrame"] + round(s_insp["durationFrames"] * 0.50)),
        ("note_macro", s_rev["startFrame"]),
        ("note_shock", s_rev["startFrame"] + round(s_rev["durationFrames"] * 0.52)),
        ("ghost_voice", scene_map["ghost_voice"]["startFrame"]),
        ("punchline", scene_map["punchline"]["startFrame"]),
    ]
    validate_min_shot_frames(planned_cuts, total_frames, min_frames=45)

    build_ep58_audio_assets(timeline_payload)
    print(
        json.dumps(
            {
                "narrationWav": str(AUDIO_OUT_DIR / "ep58_narration.wav"),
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
