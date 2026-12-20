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
        "speaker": "rama",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+20%",
        "pitch": "-2Hz",
        "text": (
            "Jam satu tiga puluh di beranda klinik lama yang sepi, mesin nomor antrean mendadak berbunyi memanggil nomor tiga belas. "
            "Anehnya seluruh pintu poli di belakangnya sudah digembok gelap sejak enam tahun lalu."
        ),
        "gapAfterMs": 130,
        "endHoldMs": 0,
        "crimsonWords": {"tiga", "belas", "digembok"},
        "goldWords": {"klinik", "antrean", "nomor", "enam"},
    },
    {
        "id": "warn",
        "speaker": "sinta",
        "voice": "id-ID-GadisNeural",
        "rate": "+23%",
        "pitch": "-2Hz",
        "text": (
            "Jangan ambil karcis antrean itu, Mas. Klinik ini ditutup permanen sejak dokter jaga malamnya wafat saat bertugas."
        ),
        "gapAfterMs": 130,
        "endHoldMs": 0,
        "crimsonWords": {"jangan", "wafat", "ditutup"},
        "goldWords": {"karcis", "antrean", "dokter", "klinik"},
    },
    {
        "id": "kiosk_inspect",
        "speaker": "rama",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+20%",
        "pitch": "-2Hz",
        "text": (
            "Karena layar neon hijaunya terus berkedip memanggil namaku, aku tetap melangkah mendekati mesin antrean. "
            "Seketika layar berubah merah menampilkan giliran pemeriksaan tepat sekarang."
        ),
        "gapAfterMs": 130,
        "endHoldMs": 0,
        "crimsonWords": {"memanggil", "merah", "sekarang"},
        "goldWords": {"neon", "mesin", "giliran", "pemeriksaan"},
    },
    {
        "id": "card_reveal",
        "speaker": "rama",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+20%",
        "pitch": "-3Hz",
        "text": (
            "Saat kuambil karcis kertas hangat yang keluar dari celah mesin, dadaku langsung sesak. "
            "Di atas nomor tiga belas tertulis nama pasien Rama dengan jadwal periksa jam satu tiga puluh."
        ),
        "gapAfterMs": 130,
        "endHoldMs": 0,
        "crimsonWords": {"sesak", "rama", "pasien"},
        "goldWords": {"karcis", "hangat", "jadwal", "periksa"},
    },
    {
        "id": "doctor_voice",
        "speaker": "widodo",
        "voice": "en-AU-WilliamMultilingualNeural",
        "rate": "+15%",
        "pitch": "-9Hz",
        "text": (
            "Nomor tiga belas silakan masuk, Mas. Ruang periksa sudah saya siapkan sejak enam tahun lalu."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"masuk", "siapkan", "enam"},
        "goldWords": {"nomor", "ruang", "periksa"},
    },
    {
        "id": "punchline",
        "speaker": "rama",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+20%",
        "pitch": "-3Hz",
        "text": (
            "Begitu lampu neon koridor berkedip mati sekejap, sosok dokter berjas putih itu lenyap ditelan kabut hijau. "
            "Namun papan antrean tetap menyala merah bertuliskan Pasien Terakhir Rama."
        ),
        "gapAfterMs": 0,
        "endHoldMs": 680,
        "crimsonWords": {"lenyap", "merah", "terakhir"},
        "goldWords": {"neon", "dokter", "papan", "rama"},
    },
]


def build_ep57_audio_assets(timeline: dict) -> None:
    dur_sec = float(timeline["totalDurationSec"])
    n = int(np.ceil(dur_sec * SAMPLE_RATE))
    t = np.arange(n, dtype=np.float64) / SAMPLE_RATE
    scenes = {s["id"]: s for s in timeline["scenes"]}

    insp_s = scenes["kiosk_inspect"]["startSec"]
    rev_s = scenes["card_reveal"]["startSec"]
    doc_s = scenes["doctor_voice"]["startSec"]
    punch_s = scenes["punchline"]["startSec"]

    rng = np.random.default_rng(5711)

    # 1. E-Minor Clinical Fluorescent Hum + Drone + Heartbeat + Music Box
    hum_l = 0.048 * np.sin(2.0 * np.pi * 100.0 * t) + 0.022 * np.sin(2.0 * np.pi * 200.0 * t)
    hum_r = 0.048 * np.sin(2.0 * np.pi * 100.0 * t + 0.15) + 0.022 * np.sin(2.0 * np.pi * 200.0 * t)
    air_l = one_pole_lowpass(rng.normal(0.0, 0.20, n), 620.0) * 0.28
    air_r = one_pole_lowpass(rng.normal(0.0, 0.20, n), 620.0) * 0.28

    drone = (
        0.24 * np.sin(2.0 * np.pi * 41.20 * t)  # E1
        + 0.14 * np.sin(2.0 * np.pi * 61.74 * t)  # B1
        + 0.08 * np.clip((t - insp_s) / 2.2, 0.2, 1.0) * np.sin(2.0 * np.pi * 98.00 * t)  # G2
    )

    pulse = np.zeros(n, dtype=np.float64)
    bt = 0.48
    period = 60.0 / 68.0
    while bt < dur_sec - 0.85:
        idx = int(bt * SAMPLE_RATE)
        plen = min(int(0.16 * SAMPLE_RATE), n - idx)
        if plen > 0:
            pt = np.arange(plen, dtype=np.float64) / SAMPLE_RATE
            f_curve = 58.0 * np.exp(-pt / 0.035) + 33.0
            ph = 2.0 * np.pi * np.cumsum(f_curve) / SAMPLE_RATE
            thump = np.sin(ph) * np.exp(-pt / 0.055) * (1.0 - np.exp(-pt / 0.004))
            amp = 0.11 if bt < insp_s else (0.24 if bt < punch_s else 0.19)
            pulse[idx : idx + plen] += thump * amp
        bt += period

    left = hum_l + air_l + drone + pulse
    right = hum_r + air_r + drone + pulse

    for st, fr, dr, am, pn in [
        (0.45, 659.25, 1.8, 0.09, 0.18),              # E5
        (insp_s + 0.25, 622.25, 1.7, 0.11, -0.22),    # D#5 tense
        (rev_s + 0.25, 493.88, 2.0, 0.13, 0.24),      # B4
        (doc_s + 0.16, 392.00, 1.9, 0.14, -0.18),     # G4
        (punch_s + 0.25, 329.63, 2.5, 0.15, 0.0),     # E4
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
    write_wav_stereo(AUDIO_OUT_DIR / "ep57_bgm.wav", left * norm, right * norm)

    # 2. Clinic Queue Ding-Dong + Fluorescent Buzz (1.7s)
    dur_d = 1.7
    nd = int(dur_d * SAMPLE_RATE)
    td = np.arange(nd, dtype=np.float64) / SAMPLE_RATE
    ding = np.sin(2.0 * np.pi * 783.99 * td) * np.exp(-td / 0.36) * 0.48
    dong = (
        np.sin(2.0 * np.pi * 587.33 * np.maximum(0.0, td - 0.38))
        * np.exp(-np.maximum(0.0, td - 0.38) / 0.52)
        * (td >= 0.38)
        * 0.52
    )
    buzz = one_pole_lowpass(rng.normal(0.0, 0.5, nd), 2100.0) * np.exp(-td / 0.7) * 0.22
    sig_d = ding + dong + buzz
    sig_d = sig_d / max(np.max(np.abs(sig_d)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep57_ding_sfx.wav", sig_d, np.roll(sig_d, 18))

    # 3. Thermal Ticket Dispenser Feed + Relay Click (1.6s)
    dur_t = 1.6
    nt = int(dur_t * SAMPLE_RATE)
    tt = np.arange(nt, dtype=np.float64) / SAMPLE_RATE
    feed = (
        one_pole_lowpass(rng.normal(0.0, 0.85, nt), 2700.0)
        * (0.55 + 0.45 * np.sin(2.0 * np.pi * 38.0 * tt))
        * np.clip(tt / 0.12, 0.0, 1.0)
        * np.exp(-np.maximum(0.0, tt - 0.82) / 0.22)
        * 0.50
    )
    click = (
        one_pole_lowpass(rng.normal(0.0, 0.96, nt), 3800.0)
        * np.exp(-((tt - 0.96) ** 2) / (2.0 * 0.016 ** 2))
        * 0.72
    )
    sig_t = feed + click
    sig_t = sig_t / max(np.max(np.abs(sig_t)), 1e-6) * 0.85
    write_wav_stereo(AUDIO_OUT_DIR / "ep57_ticket_sfx.wav", sig_t, np.roll(sig_t, 14))

    # 4. E-Minor Tritone Chord Swell (1.6s)
    dur_rev = 1.6
    nrev = int(dur_rev * SAMPLE_RATE)
    trev = np.arange(nrev, dtype=np.float64) / SAMPLE_RATE
    sw_env = np.clip(trev / 0.30, 0.0, 1.0) * np.exp(-np.maximum(0.0, trev - 0.78) / 0.36)
    chord = (
        0.46 * np.sin(2.0 * np.pi * 164.81 * trev)  # E3
        + 0.34 * np.sin(2.0 * np.pi * 196.00 * trev)  # G3
        + 0.26 * np.sin(2.0 * np.pi * 233.08 * trev)  # Bb3
    ) * sw_env
    sig_rev = chord / max(np.max(np.abs(chord)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep57_reveal_sfx.wav", sig_rev, np.roll(sig_rev, 28))

    # 5. Neon Ballast Pop + Metal Flap Snap + Sub-Bass Drop (1.65s)
    dur_w = 1.65
    nw = int(dur_w * SAMPLE_RATE)
    tw = np.arange(nw, dtype=np.float64) / SAMPLE_RATE
    pop = (
        one_pole_lowpass(rng.normal(0.0, 0.98, nw), 3200.0)
        * np.exp(-((tw - 0.16) ** 2) / (2.0 * 0.022 ** 2))
        * 0.74
    )
    whoosh = (
        one_pole_lowpass(rng.normal(0.0, 0.84, nw), 780.0)
        * np.clip((tw - 0.20) / 0.20, 0.0, 1.0)
        * np.exp(-np.maximum(0.0, tw - 0.52) / 0.44)
        * 0.52
    )
    drop = (
        np.sin(2.0 * np.pi * np.cumsum(235.0 * np.exp(-tw / 0.42) + 33.0) / SAMPLE_RATE)
        * np.exp(-tw / 0.64)
        * 0.56
    )
    sig_w = pop + whoosh + drop
    sig_w = sig_w / max(np.max(np.abs(sig_w)), 1e-6) * 0.85
    write_wav_stereo(AUDIO_OUT_DIR / "ep57_flicker_sfx.wav", sig_w, np.roll(sig_w, 22))


async def main() -> None:
    import sys

    if "--bgm-only" in sys.argv:
        timeline_path = DATA_OUT_DIR / "ep57_timeline.json"
        timeline_payload = json.loads(timeline_path.read_text(encoding="utf-8"))
        build_ep57_audio_assets(timeline_payload)
        print(
            json.dumps(
                {
                    "bgmOnly": True,
                    "episode": "ep57",
                    "totalFrames": timeline_payload["totalFrames"],
                }
            )
        )
        return

    timeline_payload = await generate_narration_and_timeline(
        "ep57", SCENES, AUDIO_OUT_DIR, DATA_OUT_DIR
    )
    scene_map = {s["id"]: s for s in timeline_payload["scenes"]}
    total_frames = int(timeline_payload["totalFrames"])

    s_hook = scene_map["hook"]
    s_insp = scene_map["kiosk_inspect"]
    s_rev = scene_map["card_reveal"]
    planned_cuts = [
        ("hook_wide", s_hook["startFrame"]),
        ("hook_rama", s_hook["startFrame"] + round(s_hook["durationFrames"] * 0.48)),
        ("warn", scene_map["warn"]["startFrame"]),
        ("kiosk_walk", s_insp["startFrame"]),
        ("kiosk_macro", s_insp["startFrame"] + round(s_insp["durationFrames"] * 0.50)),
        ("card_macro", s_rev["startFrame"]),
        ("card_shock", s_rev["startFrame"] + round(s_rev["durationFrames"] * 0.52)),
        ("doctor_voice", scene_map["doctor_voice"]["startFrame"]),
        ("punchline", scene_map["punchline"]["startFrame"]),
    ]
    validate_min_shot_frames(planned_cuts, total_frames, min_frames=45)

    build_ep57_audio_assets(timeline_payload)
    print(
        json.dumps(
            {
                "narrationWav": str(AUDIO_OUT_DIR / "ep57_narration.wav"),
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
