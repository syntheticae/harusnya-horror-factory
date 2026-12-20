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
        "speaker": "dina",
        "voice": "id-ID-GadisNeural",
        "rate": "+24%",
        "pitch": "-2Hz",
        "text": (
            "Jam dua empat puluh saat hujan deras di jalur pesan mobil yang sepi, bel tiang interkom terus berbunyi nyaring. "
            "Anehnya saat kulihat keluar ke aspal basah, tidak ada satu pun kendaraan di depannya."
        ),
        "gapAfterMs": 130,
        "endHoldMs": 0,
        "crimsonWords": {"sepi", "tidak", "nyaring"},
        "goldWords": {"hujan", "interkom", "mobil", "aspal"},
    },
    {
        "id": "warn",
        "speaker": "eko",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+21%",
        "pitch": "-2Hz",
        "text": (
            "Jangan tekan tombol jawab itu, Mbak. Sejak kecelakaan mobil hitam empat tahun lalu, tiang interkom itu sering memesan sendiri pas hujan deras."
        ),
        "gapAfterMs": 130,
        "endHoldMs": 0,
        "crimsonWords": {"jangan", "kecelakaan", "sendiri"},
        "goldWords": {"tombol", "empat", "tahun", "interkom"},
    },
    {
        "id": "post_inspect",
        "speaker": "dina",
        "voice": "id-ID-GadisNeural",
        "rate": "+24%",
        "pitch": "-2Hz",
        "text": (
            "Karena suara statis dari pengeras suara tidak berhenti, aku tetap melangkah ke tiang interkom membawa senter. "
            "Seketika layar pesanan memerah menampilkan antrean satu mobil tepat di belakang punggungku."
        ),
        "gapAfterMs": 130,
        "endHoldMs": 0,
        "crimsonWords": {"memerah", "belakang", "punggungku"},
        "goldWords": {"statis", "senter", "layar", "antrean"},
    },
    {
        "id": "receipt_reveal",
        "speaker": "dina",
        "voice": "id-ID-GadisNeural",
        "rate": "+24%",
        "pitch": "-3Hz",
        "text": (
            "Saat kuambil kertas struk yang mendadak keluar dari celah mesin, tanganku langsung gemetar dingin. "
            "Di baris alamat tertera nama pengemudi yang sudah meninggal dengan catatan menjemput kasir shift malam."
        ),
        "gapAfterMs": 130,
        "endHoldMs": 0,
        "crimsonWords": {"gemetar", "meninggal", "menjemput"},
        "goldWords": {"struk", "alamat", "pengemudi", "kasir"},
    },
    {
        "id": "voice_reveal",
        "speaker": "pramono",
        "voice": "en-AU-WilliamMultilingualNeural",
        "rate": "+15%",
        "pitch": "-9Hz",
        "text": (
            "Pesanan saya sudah siap kan, Mbak? Tolong antarkan langsung ke kursi depan karena hujan di luar makin dingin."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"antarkan", "dingin", "depan"},
        "goldWords": {"pesanan", "kursi", "hujan"},
    },
    {
        "id": "punchline",
        "speaker": "dina",
        "voice": "id-ID-GadisNeural",
        "rate": "+24%",
        "pitch": "-3Hz",
        "text": (
            "Begitu lampu jalan padam sekejap tersambar petir, sosok pemesan itu lenyap tanpa jejak di aspal basah. "
            "Namun layar tiang interkom menyala merah dengan tulisan Pesanan Selesai Shift Dina."
        ),
        "gapAfterMs": 0,
        "endHoldMs": 680,
        "crimsonWords": {"lenyap", "merah", "dina"},
        "goldWords": {"petir", "interkom", "pesanan", "selesai"},
    },
]


def build_ep56_audio_assets(timeline: dict) -> None:
    dur_sec = float(timeline["totalDurationSec"])
    n = int(np.ceil(dur_sec * SAMPLE_RATE))
    t = np.arange(n, dtype=np.float64) / SAMPLE_RATE
    scenes = {s["id"]: s for s in timeline["scenes"]}

    insp_s = scenes["post_inspect"]["startSec"]
    rev_s = scenes["receipt_reveal"]["startSec"]
    voi_s = scenes["voice_reveal"]["startSec"]
    punch_s = scenes["punchline"]["startSec"]

    rng = np.random.default_rng(5611)

    # 1. F-Minor Amber Rain Drive-Thru Ambience (steady rain hiss + dark synth drone + heartbeat + music box)
    rain_l = one_pole_lowpass(rng.normal(0.0, 0.28, n), 1450.0) * 0.36
    rain_r = one_pole_lowpass(rng.normal(0.0, 0.28, n), 1450.0) * 0.36

    drone = (
        0.24 * np.sin(2.0 * np.pi * 43.65 * t)  # F1
        + 0.14 * np.sin(2.0 * np.pi * 65.41 * t)  # C2
        + 0.08 * np.clip((t - insp_s) / 2.2, 0.2, 1.0) * np.sin(2.0 * np.pi * 103.83 * t)  # Ab2
    )

    pulse = np.zeros(n, dtype=np.float64)
    bt = 0.50
    period = 60.0 / 69.0
    while bt < dur_sec - 0.85:
        idx = int(bt * SAMPLE_RATE)
        plen = min(int(0.16 * SAMPLE_RATE), n - idx)
        if plen > 0:
            pt = np.arange(plen, dtype=np.float64) / SAMPLE_RATE
            f_curve = 56.0 * np.exp(-pt / 0.035) + 32.0
            ph = 2.0 * np.pi * np.cumsum(f_curve) / SAMPLE_RATE
            thump = np.sin(ph) * np.exp(-pt / 0.055) * (1.0 - np.exp(-pt / 0.004))
            amp = 0.11 if bt < insp_s else (0.24 if bt < punch_s else 0.19)
            pulse[idx : idx + plen] += thump * amp
        bt += period

    left = rain_l + drone + pulse
    right = rain_r + drone + pulse

    for st, fr, dr, am, pn in [
        (0.45, 698.46, 1.8, 0.09, 0.18),              # F5
        (insp_s + 0.25, 659.25, 1.7, 0.11, -0.22),    # E5 tense
        (rev_s + 0.25, 523.25, 2.0, 0.13, 0.24),      # C5
        (voi_s + 0.16, 415.30, 1.9, 0.14, -0.18),     # Ab4
        (punch_s + 0.25, 349.23, 2.5, 0.15, 0.0),     # F4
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
    write_wav_stereo(AUDIO_OUT_DIR / "ep56_bgm.wav", left * norm, right * norm)

    # 2. Intercom Order-Bell Chime + Static Hiss (1.7s)
    dur_c = 1.7
    nc = int(dur_c * SAMPLE_RATE)
    tc = np.arange(nc, dtype=np.float64) / SAMPLE_RATE
    bell1 = np.sin(2.0 * np.pi * 880.0 * tc) * np.exp(-tc / 0.32) * 0.44
    bell2 = np.sin(2.0 * np.pi * 659.25 * np.maximum(0.0, tc - 0.36)) * np.exp(-np.maximum(0.0, tc - 0.36) / 0.45) * (tc >= 0.36) * 0.48
    hiss = one_pole_lowpass(rng.normal(0.0, 0.55, nc), 2400.0) * np.exp(-tc / 0.9) * 0.30
    sig_c = bell1 + bell2 + hiss
    sig_c = sig_c / max(np.max(np.abs(sig_c)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep56_chime_sfx.wav", sig_c, np.roll(sig_c, 18))

    # 3. Thermal Receipt Printer Buzz + Static Pop (1.6s)
    dur_p = 1.6
    np_len = int(dur_p * SAMPLE_RATE)
    tp = np.arange(np_len, dtype=np.float64) / SAMPLE_RATE
    buzz = (
        one_pole_lowpass(rng.normal(0.0, 0.88, np_len), 2800.0)
        * (0.55 + 0.45 * np.sin(2.0 * np.pi * 42.0 * tp))
        * np.clip(tp / 0.12, 0.0, 1.0)
        * np.exp(-np.maximum(0.0, tp - 0.85) / 0.22)
        * 0.52
    )
    pop = (
        one_pole_lowpass(rng.normal(0.0, 0.98, np_len), 3600.0)
        * np.exp(-((tp - 1.02) ** 2) / (2.0 * 0.018 ** 2))
        * 0.72
    )
    sig_p = buzz + pop
    sig_p = sig_p / max(np.max(np.abs(sig_p)), 1e-6) * 0.85
    write_wav_stereo(AUDIO_OUT_DIR / "ep56_printer_sfx.wav", sig_p, np.roll(sig_p, 16))

    # 4. F-Minor Horror Tritone Chord Swell (1.6s)
    dur_rev = 1.6
    nrev = int(dur_rev * SAMPLE_RATE)
    trev = np.arange(nrev, dtype=np.float64) / SAMPLE_RATE
    sw_env = np.clip(trev / 0.30, 0.0, 1.0) * np.exp(-np.maximum(0.0, trev - 0.78) / 0.36)
    chord = (
        0.46 * np.sin(2.0 * np.pi * 174.61 * trev)  # F3
        + 0.34 * np.sin(2.0 * np.pi * 207.65 * trev)  # Ab3
        + 0.26 * np.sin(2.0 * np.pi * 246.94 * trev)  # B3
    ) * sw_env
    sig_rev = chord / max(np.max(np.abs(chord)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep56_reveal_sfx.wav", sig_rev, np.roll(sig_rev, 28))

    # 5. Distant Thunder Crack + Rain-Flap Snap + Sub-Bass Drop (1.65s)
    dur_w = 1.65
    nw = int(dur_w * SAMPLE_RATE)
    tw = np.arange(nw, dtype=np.float64) / SAMPLE_RATE
    crack = (
        one_pole_lowpass(rng.normal(0.0, 0.98, nw), 2400.0)
        * np.exp(-((tw - 0.16) ** 2) / (2.0 * 0.045 ** 2))
        * 0.72
    )
    rumble = (
        one_pole_lowpass(rng.normal(0.0, 0.9, nw), 320.0)
        * np.clip((tw - 0.18) / 0.16, 0.0, 1.0)
        * np.exp(-np.maximum(0.0, tw - 0.42) / 0.56)
        * 0.62
    )
    drop = (
        np.sin(2.0 * np.pi * np.cumsum(230.0 * np.exp(-tw / 0.42) + 32.0) / SAMPLE_RATE)
        * np.exp(-tw / 0.64)
        * 0.54
    )
    sig_w = crack + rumble + drop
    sig_w = sig_w / max(np.max(np.abs(sig_w)), 1e-6) * 0.85
    write_wav_stereo(AUDIO_OUT_DIR / "ep56_thunder_sfx.wav", sig_w, np.roll(sig_w, 24))


async def main() -> None:
    import sys

    if "--bgm-only" in sys.argv:
        timeline_path = DATA_OUT_DIR / "ep56_timeline.json"
        timeline_payload = json.loads(timeline_path.read_text(encoding="utf-8"))
        build_ep56_audio_assets(timeline_payload)
        print(
            json.dumps(
                {
                    "bgmOnly": True,
                    "episode": "ep56",
                    "totalFrames": timeline_payload["totalFrames"],
                }
            )
        )
        return

    timeline_payload = await generate_narration_and_timeline(
        "ep56", SCENES, AUDIO_OUT_DIR, DATA_OUT_DIR
    )
    scene_map = {s["id"]: s for s in timeline_payload["scenes"]}
    total_frames = int(timeline_payload["totalFrames"])

    s_hook = scene_map["hook"]
    s_insp = scene_map["post_inspect"]
    s_rev = scene_map["receipt_reveal"]
    planned_cuts = [
        ("hook_wide", s_hook["startFrame"]),
        ("hook_dina", s_hook["startFrame"] + round(s_hook["durationFrames"] * 0.48)),
        ("warn", scene_map["warn"]["startFrame"]),
        ("post_walk", s_insp["startFrame"]),
        ("post_macro", s_insp["startFrame"] + round(s_insp["durationFrames"] * 0.50)),
        ("receipt_macro", s_rev["startFrame"]),
        ("receipt_shock", s_rev["startFrame"] + round(s_rev["durationFrames"] * 0.52)),
        ("voice_reveal", scene_map["voice_reveal"]["startFrame"]),
        ("punchline", scene_map["punchline"]["startFrame"]),
    ]
    validate_min_shot_frames(planned_cuts, total_frames, min_frames=45)

    build_ep56_audio_assets(timeline_payload)
    print(
        json.dumps(
            {
                "narrationWav": str(AUDIO_OUT_DIR / "ep56_narration.wav"),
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
