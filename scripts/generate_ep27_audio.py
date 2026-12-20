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
        "speaker": "damar",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+18%",
        "pitch": "-2Hz",
        "text": (
            "Jam tiga pagi di lorong pasar subuh berkabut, ada kios menjual beras pulen cuma dua ribu sekilo. "
            "Karena harga normal enam belas ribu, aku langsung membeli."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"tiga", "pagi", "berkabut"},
        "goldWords": {"dua", "ribu", "enam", "belas"},
    },
    {
        "id": "market_warn",
        "speaker": "nadia",
        "voice": "id-ID-GadisNeural",
        "rate": "+21%",
        "pitch": "-2Hz",
        "text": (
            "Jangan pernah beli beras dua ribuan itu, Mas. Pasar ini sudah tutup sejak kebakaran besar."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"jangan", "tutup", "kebakaran"},
        "goldWords": {"beras", "dua", "ribuan"},
    },
    {
        "id": "scale_inspect",
        "speaker": "damar",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+18%",
        "pitch": "-2Hz",
        "text": (
            "Demi hemat tujuh puluh ribu buat lima kilo, aku menaruh selembar sepuluh ribu ke meja kayu. "
            "Seketika jarum timbangan kuningan bergetar keras dan lampunya memerah pekat."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"bergetar", "memerah", "pekat"},
        "goldWords": {"tujuh", "puluh", "ribu", "lima", "kilo"},
    },
    {
        "id": "receipt_reveal",
        "speaker": "damar",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+18%",
        "pitch": "-3Hz",
        "text": (
            "Begitu kubaca nota pasar yang terselip di karung, dadaku langsung sesak. "
            "Selisih harga tujuh puluh ribu dicatat lunas dengan potongan tujuh tahun jatah umurku."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"sesak", "potongan", "umurku"},
        "goldWords": {"tujuh", "puluh", "ribu", "tahun"},
    },
    {
        "id": "merchant_voice",
        "speaker": "broker",
        "voice": "en-AU-WilliamMultilingualNeural",
        "rate": "+12%",
        "pitch": "-9Hz",
        "text": (
            "Hemat tujuh puluh ribu sudah kamu bawa pulang, Nak. Sisanya kami potong dari napasmu."
        ),
        "gapAfterMs": 150,
        "endHoldMs": 0,
        "crimsonWords": {"potong", "napasmu", "sisanya"},
        "goldWords": {"hemat", "tujuh", "puluh", "ribu"},
    },
    {
        "id": "punchline",
        "speaker": "damar",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+18%",
        "pitch": "-4Hz",
        "text": (
            "Saat karung kujatuhkan dan aku menoleh balik, kios beras serta pedagangnya lenyap ditelan kabut subuh. "
            "Isinya berubah tanah basah, sementara papan los menyala merah pelanggan tetap Damar."
        ),
        "gapAfterMs": 0,
        "endHoldMs": 680,
        "crimsonWords": {"lenyap", "tanah", "merah", "damar"},
        "goldWords": {"kios", "beras", "pelanggan"},
    },
]


def build_ep27_audio_assets(timeline: dict) -> None:
    dur_sec = float(timeline["totalDurationSec"])
    n = int(np.ceil(dur_sec * SAMPLE_RATE))
    t = np.arange(n, dtype=np.float64) / SAMPLE_RATE
    scenes = {s["id"]: s for s in timeline["scenes"]}

    scale_s = scenes["scale_inspect"]["startSec"]
    rev_s = scenes["receipt_reveal"]["startSec"]
    mer_s = scenes["merchant_voice"]["startSec"]
    punch_s = scenes["punchline"]["startSec"]

    rng = np.random.default_rng(2707)

    # 1. Pre-dawn Misty Alley Wind + C Minor Heavy Brass Drone + Music Box
    wind_l = (
        one_pole_lowpass(rng.normal(0.0, 0.24, n), 740.0)
        - one_pole_lowpass(rng.normal(0.0, 0.24, n), 130.0)
    ) * (0.65 + 0.35 * np.sin(2.0 * np.pi * 0.22 * t))
    wind_r = (
        one_pole_lowpass(rng.normal(0.0, 0.24, n), 740.0)
        - one_pole_lowpass(rng.normal(0.0, 0.24, n), 130.0)
    ) * (0.65 + 0.35 * np.cos(2.0 * np.pi * 0.22 * t))

    drone = (
        0.27 * np.sin(2.0 * np.pi * 32.70 * t)  # C1
        + 0.17 * np.sin(2.0 * np.pi * 49.00 * t)  # G1
        + 0.08 * np.clip((t - scale_s) / 2.2, 0.2, 1.0) * np.sin(2.0 * np.pi * 77.78 * t)  # Eb2
    )

    pulse = np.zeros(n, dtype=np.float64)
    bt = 0.55
    period = 60.0 / 68.0
    while bt < dur_sec - 0.85:
        idx = int(bt * SAMPLE_RATE)
        plen = min(int(0.16 * SAMPLE_RATE), n - idx)
        if plen > 0:
            pt = np.arange(plen, dtype=np.float64) / SAMPLE_RATE
            f_curve = 54.0 * np.exp(-pt / 0.034) + 31.0
            ph = 2.0 * np.pi * np.cumsum(f_curve) / SAMPLE_RATE
            thump = np.sin(ph) * np.exp(-pt / 0.058) * (1.0 - np.exp(-pt / 0.004))
            amp = 0.11 if bt < scale_s else (0.24 if bt < punch_s else 0.19)
            pulse[idx : idx + plen] += thump * amp
        bt += period

    left = wind_l * 0.22 + drone + pulse
    right = wind_r * 0.22 + drone + pulse

    for st, fr, dr, am, pn in [
        (0.42, 523.25, 1.7, 0.10, 0.18),
        (scale_s + 0.32, 466.16, 1.9, 0.12, -0.22),
        (rev_s + 0.25, 392.00, 2.0, 0.14, 0.24),
        (mer_s + 0.15, 311.13, 1.9, 0.14, -0.18),
        (punch_s + 0.25, 261.63, 2.5, 0.16, 0.0),
    ]:
        add_music_box_note(left, right, st, fr, dr, am, pn, detune_hz=1.5)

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
    write_wav_stereo(AUDIO_OUT_DIR / "ep27_bgm.wav", left * norm, right * norm)

    # 2. Pre-dawn Alley Draft + Grain Scoop Rustle Intro (1.7s)
    dur_m = 1.7
    nm = int(dur_m * SAMPLE_RATE)
    tm = np.arange(nm, dtype=np.float64) / SAMPLE_RATE
    draft = (
        one_pole_lowpass(rng.normal(0.0, 0.82, nm), 880.0)
        - one_pole_lowpass(rng.normal(0.0, 0.82, nm), 150.0)
    ) * np.clip(tm / 0.24, 0.0, 1.0) * np.exp(-np.maximum(0.0, tm - 0.52) / 0.50)
    wood_creak = np.sin(2.0 * np.pi * (128.0 + 22.0 * np.sin(2.0 * np.pi * 4.5 * tm)) * tm) * np.exp(-tm / 0.58) * 0.30
    grain = (
        one_pole_lowpass(rng.normal(0.0, 0.65, nm), 3600.0)
        - one_pole_lowpass(rng.normal(0.0, 0.65, nm), 1100.0)
    ) * np.clip((tm - 0.40) / 0.14, 0.0, 1.0) * np.exp(-np.maximum(0.0, tm - 0.72) / 0.35) * 0.45
    sig_m = draft * 0.60 + wood_creak + grain
    sig_m = sig_m / max(np.max(np.abs(sig_m)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep27_market_sfx.wav", sig_m, np.roll(sig_m, 26))

    # 3. Brass Balance Scale Rattle + Metal Weight Drop (1.6s)
    dur_sc = 1.6
    nsc = int(dur_sc * SAMPLE_RATE)
    tsc = np.arange(nsc, dtype=np.float64) / SAMPLE_RATE
    pan_ring = (
        0.58 * np.sin(2.0 * np.pi * 740.0 * tsc) * np.exp(-tsc / 0.32)
        + 0.42 * np.sin(2.0 * np.pi * 1185.0 * tsc) * np.exp(-tsc / 0.22)
        + 0.26 * np.sin(2.0 * np.pi * 310.0 * tsc) * np.exp(-tsc / 0.28)
    )
    clatter = (
        one_pole_lowpass(rng.normal(0.0, 0.75, nsc), 2800.0)
        * (0.5 + 0.5 * np.sin(2.0 * np.pi * 16.0 * tsc))
        * np.exp(-np.maximum(0.0, tsc - 0.18) / 0.42)
        * 0.38
    )
    sig_sc = pan_ring + clatter
    sig_sc = sig_sc / max(np.max(np.abs(sig_sc)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep27_scale_sfx.wav", sig_sc, np.roll(sig_sc, 20))

    # 4. Eerie Sepia Market Receipt Reveal Chord (1.6s)
    dur_rev = 1.6
    nrev = int(dur_rev * SAMPLE_RATE)
    trev = np.arange(nrev, dtype=np.float64) / SAMPLE_RATE
    sw_env = np.clip(trev / 0.34, 0.0, 1.0) * np.exp(-np.maximum(0.0, trev - 0.80) / 0.36)
    chord = (
        0.46 * np.sin(2.0 * np.pi * 130.81 * trev)
        + 0.34 * np.sin(2.0 * np.pi * 196.00 * trev)
        + 0.24 * np.sin(2.0 * np.pi * 233.08 * trev)
    ) * sw_env
    sig_rev = chord / max(np.max(np.abs(chord)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep27_reveal_sfx.wav", sig_rev, np.roll(sig_rev, 28))

    # 5. Heavy Sack Drop + Wet Soil Spill (1.65s)
    dur_sk = 1.65
    nsk = int(dur_sk * SAMPLE_RATE)
    tsk = np.arange(nsk, dtype=np.float64) / SAMPLE_RATE
    thud_i = int(0.14 * SAMPLE_RATE)
    t_th = np.arange(nsk - thud_i, dtype=np.float64) / SAMPLE_RATE
    thud = np.sin(2.0 * np.pi * np.cumsum(38.0 + 72.0 * np.exp(-t_th / 0.05)) / SAMPLE_RATE) * np.exp(-t_th / 0.24)
    soil = (
        one_pole_lowpass(rng.normal(0.0, 0.9, nsk), 2200.0)
        - one_pole_lowpass(rng.normal(0.0, 0.9, nsk), 320.0)
    ) * np.clip((tsk - 0.18) / 0.10, 0.0, 1.0) * np.exp(-np.maximum(0.0, tsk - 0.55) / 0.42)
    sig_sk = soil * 0.58
    sig_sk[thud_i:] += thud * 0.86
    sig_sk = sig_sk / max(np.max(np.abs(sig_sk)), 1e-6) * 0.85
    write_wav_stereo(AUDIO_OUT_DIR / "ep27_sack_sfx.wav", sig_sk, np.roll(sig_sk, 24))


async def main() -> None:
    timeline_payload = await generate_narration_and_timeline(
        "ep27", SCENES, AUDIO_OUT_DIR, DATA_OUT_DIR
    )
    scene_map = {s["id"]: s for s in timeline_payload["scenes"]}
    total_frames = int(timeline_payload["totalFrames"])

    s_hook = scene_map["hook"]
    s_scale = scene_map["scale_inspect"]
    s_rev = scene_map["receipt_reveal"]
    planned_cuts = [
        ("hook_market", s_hook["startFrame"]),
        ("hook_damar", s_hook["startFrame"] + round(s_hook["durationFrames"] * 0.48)),
        ("market_warn", scene_map["market_warn"]["startFrame"]),
        ("scale_3a_pay", s_scale["startFrame"]),
        ("scale_3b_macro", s_scale["startFrame"] + round(s_scale["durationFrames"] * 0.50)),
        ("receipt_4a_macro", s_rev["startFrame"]),
        ("receipt_4b_shock", s_rev["startFrame"] + round(s_rev["durationFrames"] * 0.52)),
        ("merchant_voice", scene_map["merchant_voice"]["startFrame"]),
        ("punchline", scene_map["punchline"]["startFrame"]),
    ]
    validate_min_shot_frames(planned_cuts, total_frames, min_frames=45)

    build_ep27_audio_assets(timeline_payload)
    print(
        json.dumps(
            {
                "narrationWav": str(AUDIO_OUT_DIR / "ep27_narration.wav"),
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
