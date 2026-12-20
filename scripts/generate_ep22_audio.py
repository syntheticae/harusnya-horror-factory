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
        "speaker": "sari",
        "voice": "id-ID-GadisNeural",
        "rate": "+18%",
        "pitch": "-2Hz",
        "text": (
            "Di sudut pasar loak malam ada lapak tua menjual cermin jati antik cuma lima puluh ribu rupiah. "
            "Syarat penjualnya cuma satu, jangan pernah berkaca di depan cermin itu lewat tengah malam."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"jangan", "tengah", "malam"},
        "goldWords": {"cermin", "antik", "lima", "puluh", "ribu"},
    },
    {
        "id": "shopper_warn",
        "speaker": "aldi",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+13%",
        "pitch": "-2Hz",
        "text": "Jangan dibeli, Mbak. Pembeli minggu lalu sekarang cuma duduk mematung sambil terus menatap kaca.",
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"jangan", "mematung", "kaca"},
        "goldWords": {"pembeli", "minggu", "lalu"},
    },
    {
        "id": "mirror_gaze",
        "speaker": "sari",
        "voice": "id-ID-GadisNeural",
        "rate": "+18%",
        "pitch": "-2Hz",
        "text": (
            "Karena harganya murah dan ukirannya indah, aku tetap berdiri mematut diri tepat jam dua belas malam. "
            "Tapi saat aku menoleh ke kiri, bayanganku di kaca tetap menatap lurus dan tersenyum lebar."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"tetap", "lurus", "tersenyum", "lebar"},
        "goldWords": {"jam", "dua", "belas", "bayanganku"},
    },
    {
        "id": "tag_reveal",
        "speaker": "sari",
        "voice": "id-ID-GadisNeural",
        "rate": "+17%",
        "pitch": "-3Hz",
        "text": (
            "Di balik bingkai kayu yang kubalik menempel label kuning lusuh bertuliskan empat pemilik sebelumnya. "
            "Di bagian bawah ada catatan merah, sosok di dalam cermin menunggu bertukar tempat."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"merah", "menunggu", "bertukar", "tempat"},
        "goldWords": {"empat", "pemilik", "label"},
    },
    {
        "id": "dealer_voice",
        "speaker": "dealer",
        "voice": "en-AU-WilliamMultilingualNeural",
        "rate": "+8%",
        "pitch": "-8Hz",
        "text": "Sudah cocok sama bayangannya, Neng? Tenang saja, sebentar lagi gantian kamu yang tinggal di dalam.",
        "gapAfterMs": 150,
        "endHoldMs": 0,
        "crimsonWords": {"gantian", "tinggal", "dalam"},
        "goldWords": {"cocok", "bayangannya"},
    },
    {
        "id": "punchline",
        "speaker": "sari",
        "voice": "id-ID-GadisNeural",
        "rate": "+17%",
        "pitch": "-4Hz",
        "text": (
            "Begitu aku menoleh ke gang sepi, lapak dan penjualnya lenyap ditelan kabut malam. "
            "Di papan kayu muncul tulisan merah pemilik baru Sari, sementara bayanganku mulai mengetuk dari dalam kaca."
        ),
        "gapAfterMs": 0,
        "endHoldMs": 680,
        "crimsonWords": {"lenyap", "merah", "sari", "mengetuk"},
        "goldWords": {"pemilik", "baru", "kaca"},
    },
]


def build_ep22_audio_assets(timeline: dict) -> None:
    dur_sec = float(timeline["totalDurationSec"])
    n = int(np.ceil(dur_sec * SAMPLE_RATE))
    t = np.arange(n, dtype=np.float64) / SAMPLE_RATE
    scenes = {s["id"]: s for s in timeline["scenes"]}

    gaze_s = scenes["mirror_gaze"]["startSec"]
    rev_s = scenes["tag_reveal"]["startSec"]
    deal_s = scenes["dealer_voice"]["startSec"]
    punch_s = scenes["punchline"]["startSec"]

    rng = np.random.default_rng(2202)

    # 1. Night Market Alley Breeze + Haunting G Minor Sub Drone + Antique Music Box Notes
    wind_l = one_pole_lowpass(rng.normal(0.0, 0.25, n), 1350.0) - one_pole_lowpass(
        rng.normal(0.0, 0.25, n), 220.0
    )
    wind_r = one_pole_lowpass(rng.normal(0.0, 0.25, n), 1350.0) - one_pole_lowpass(
        rng.normal(0.0, 0.25, n), 220.0
    )
    drone = (
        0.28 * np.sin(2.0 * np.pi * 49.00 * t)  # G1
        + 0.17 * np.sin(2.0 * np.pi * 73.42 * t)  # D2
        + 0.08 * np.clip((t - gaze_s) / 2.2, 0.2, 1.0) * np.sin(2.0 * np.pi * 116.54 * t)
    )

    pulse = np.zeros(n, dtype=np.float64)
    bt = 0.55
    period = 60.0 / 76.0
    while bt < dur_sec - 0.85:
        idx = int(bt * SAMPLE_RATE)
        plen = min(int(0.16 * SAMPLE_RATE), n - idx)
        if plen > 0:
            pt = np.arange(plen, dtype=np.float64) / SAMPLE_RATE
            f_curve = 62.0 * np.exp(-pt / 0.032) + 35.0
            ph = 2.0 * np.pi * np.cumsum(f_curve) / SAMPLE_RATE
            thump = np.sin(ph) * np.exp(-pt / 0.056) * (1.0 - np.exp(-pt / 0.004))
            amp = 0.11 if bt < gaze_s else (0.25 if bt < punch_s else 0.19)
            pulse[idx : idx + plen] += thump * amp
        bt += period

    left = wind_l * 0.22 + drone + pulse
    right = wind_r * 0.22 + drone + pulse

    for st, fr, dr, am, pn in [
        (0.40, 783.99, 1.6, 0.10, 0.18),
        (gaze_s + 0.35, 587.33, 1.9, 0.12, -0.22),
        (rev_s + 0.25, 466.16, 2.0, 0.14, 0.24),
        (deal_s + 0.15, 392.00, 1.9, 0.14, -0.18),
        (punch_s + 0.25, 293.66, 2.5, 0.16, 0.0),
    ]:
        add_music_box_note(left, right, st, fr, dr, am, pn, detune_hz=1.7)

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
    write_wav_stereo(AUDIO_OUT_DIR / "ep22_bgm.wav", left * norm, right * norm)

    # 2. Night Alley Lantern Creak + Eerie Wind Intro (1.7s)
    dur_al = 1.7
    nal = int(dur_al * SAMPLE_RATE)
    tal = np.arange(nal, dtype=np.float64) / SAMPLE_RATE
    breeze = (
        one_pole_lowpass(rng.normal(0.0, 0.85, nal), 1500.0)
        - one_pole_lowpass(rng.normal(0.0, 0.85, nal), 260.0)
    ) * np.clip(tal / 0.24, 0.0, 1.0) * np.exp(-np.maximum(0.0, tal - 0.48) / 0.52)
    chime = np.sin(2.0 * np.pi * 880.0 * tal) * np.exp(-tal / 0.45) * 0.24
    sub_i = int(0.48 * SAMPLE_RATE)
    ts = np.arange(nal - sub_i, dtype=np.float64) / SAMPLE_RATE
    sub = np.sin(2.0 * np.pi * np.cumsum(38.0 + 60.0 * np.exp(-ts / 0.08)) / SAMPLE_RATE) * np.exp(-ts / 0.42)
    sig_al = breeze * 0.56 + chime
    sig_al[sub_i:] += sub * 0.70
    sig_al = sig_al / max(np.max(np.abs(sig_al)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep22_alley_sfx.wav", sig_al, np.roll(sig_al, 26))

    # 3. Eerie Antique Glass Ring + Cold Whisper Swell (1.6s)
    dur_gl = 1.6
    ngl = int(dur_gl * SAMPLE_RATE)
    tgl = np.arange(ngl, dtype=np.float64) / SAMPLE_RATE
    ring = (
        0.52 * np.sin(2.0 * np.pi * 1174.66 * tgl)
        + 0.32 * np.sin(2.0 * np.pi * 1179.00 * tgl)
        + 0.20 * np.sin(2.0 * np.pi * 2349.32 * tgl)
    ) * np.clip(tgl / 0.22, 0.0, 1.0) * np.exp(-np.maximum(0.0, tgl - 0.45) / 0.48)
    whis = (
        one_pole_lowpass(rng.normal(0.0, 0.7, ngl), 3100.0)
        - one_pole_lowpass(rng.normal(0.0, 0.7, ngl), 900.0)
    ) * 0.30 * np.clip(tgl / 0.3, 0.0, 1.0) * np.exp(-tgl / 0.75)
    sig_gl = ring + whis
    sig_gl = sig_gl / max(np.max(np.abs(sig_gl)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep22_glass_sfx.wav", sig_gl, np.roll(sig_gl, 22))

    # 4. Yellow Auction Tag Reveal Chord Swell (1.6s)
    dur_rv = 1.6
    nrv = int(dur_rv * SAMPLE_RATE)
    trv = np.arange(nrv, dtype=np.float64) / SAMPLE_RATE
    swell_env = np.clip(trv / 0.34, 0.0, 1.0) * np.exp(-np.maximum(0.0, trv - 0.80) / 0.36)
    chord = (
        0.46 * np.sin(2.0 * np.pi * 155.56 * trv)
        + 0.34 * np.sin(2.0 * np.pi * 233.08 * trv)
        + 0.24 * np.sin(2.0 * np.pi * 293.66 * trv)
    ) * swell_env
    sig_rv = chord / max(np.max(np.abs(chord)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep22_reveal_sfx.wav", sig_rv, np.roll(sig_rv, 30))

    # 5. Hollow Knuckles Knocking Inside Glass Mirror + Gust (1.65s)
    dur_kn = 1.65
    nkn = int(dur_kn * SAMPLE_RATE)
    tkn = np.arange(nkn, dtype=np.float64) / SAMPLE_RATE
    sig_kn = (
        one_pole_lowpass(rng.normal(0.0, 0.55, nkn), 1800.0)
        * np.clip(tkn / 0.14, 0.0, 1.0)
        * np.exp(-np.maximum(0.0, tkn - 0.95) / 0.28)
        * 0.35
    )
    for st_k, amp_k in ((0.22, 0.78), (0.58, 0.92), (0.94, 1.0)):
        idx = int(st_k * SAMPLE_RATE)
        klen = min(int(0.24 * SAMPLE_RATE), nkn - idx)
        tk = np.arange(klen, dtype=np.float64) / SAMPLE_RATE
        knock = (
            0.62 * np.sin(2.0 * np.pi * 215.0 * tk) * np.exp(-tk / 0.042)
            + 0.36 * np.sin(2.0 * np.pi * 490.0 * tk) * np.exp(-tk / 0.025)
        ) * (1.0 - np.exp(-tk / 0.002))
        sig_kn[idx : idx + klen] += knock * amp_k
    sig_kn = sig_kn / max(np.max(np.abs(sig_kn)), 1e-6) * 0.86
    write_wav_stereo(AUDIO_OUT_DIR / "ep22_knock_sfx.wav", sig_kn, np.roll(sig_kn, 24))


async def main() -> None:
    timeline_payload = await generate_narration_and_timeline(
        "ep22", SCENES, AUDIO_OUT_DIR, DATA_OUT_DIR
    )
    scene_map = {s["id"]: s for s in timeline_payload["scenes"]}
    total_frames = int(timeline_payload["totalFrames"])

    s_hook = scene_map["hook"]
    s_gaze = scene_map["mirror_gaze"]
    s_rev = scene_map["tag_reveal"]
    planned_cuts = [
        ("hook_alley", s_hook["startFrame"]),
        ("hook_mirror", s_hook["startFrame"] + round(s_hook["durationFrames"] * 0.48)),
        ("shopper_warn", scene_map["shopper_warn"]["startFrame"]),
        ("mirror_3a_walk", s_gaze["startFrame"]),
        ("mirror_3b_grin", s_gaze["startFrame"] + round(s_gaze["durationFrames"] * 0.50)),
        ("tag_4a_macro", s_rev["startFrame"]),
        ("tag_4b_shock", s_rev["startFrame"] + round(s_rev["durationFrames"] * 0.52)),
        ("dealer_voice", scene_map["dealer_voice"]["startFrame"]),
        ("punchline", scene_map["punchline"]["startFrame"]),
    ]
    validate_min_shot_frames(planned_cuts, total_frames, min_frames=45)

    build_ep22_audio_assets(timeline_payload)
    print(
        json.dumps(
            {
                "narrationWav": str(AUDIO_OUT_DIR / "ep22_narration.wav"),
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
