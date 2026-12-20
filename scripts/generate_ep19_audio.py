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
        "rate": "+12%",
        "pitch": "-3Hz",
        "text": (
            "Di pinggir jalan lintas hutan pas adzan maghrib, "
            "ada warung tenda terang menjual soto hangat cuma seribu rupiah. "
            "Anehnya meski penuh lampu, tidak ada satu pun suara piring atau sendok terdengar."
        ),
        "gapAfterMs": 180,
        "endHoldMs": 0,
        "crimsonWords": {"hutan", "anehnya", "tidak"},
        "goldWords": {"warung", "soto", "seribu", "rupiah"},
    },
    {
        "id": "villager_warn",
        "speaker": "sari",
        "voice": "id-ID-GadisNeural",
        "rate": "+6%",
        "pitch": "-1Hz",
        "text": "Jangan makan di situ, Mas. Warung itu sudah sepuluh tahun rata dengan tanah karena longsor.",
        "gapAfterMs": 200,
        "endHoldMs": 0,
        "crimsonWords": {"jangan", "rata", "longsor"},
        "goldWords": {"sepuluh", "tahun", "warung"},
    },
    {
        "id": "bowl_serve",
        "speaker": "damar",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+12%",
        "pitch": "-3Hz",
        "text": (
            "Karena lapar dan mengira ia cuma bercanda, aku tetap duduk memesan semangkuk soto panas. "
            "Tapi baru sesendok kuahnya kuaduk, aroma kaldu mendadak berubah bau tanah basah."
        ),
        "gapAfterMs": 200,
        "endHoldMs": 0,
        "crimsonWords": {"berubah", "tanah", "basah"},
        "goldWords": {"semangkuk", "soto", "kuahnya"},
    },
    {
        "id": "receipt_reveal",
        "speaker": "damar",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+11%",
        "pitch": "-4Hz",
        "text": (
            "Saat kulirik nota kertas di sebelah mangkuk, bukan harga seribu yang tertulis di sana. "
            "Melainkan tanggal longsor sepuluh tahun lalu dengan catatan singkat, bayar pakai teman duduk."
        ),
        "gapAfterMs": 200,
        "endHoldMs": 0,
        "crimsonWords": {"longsor", "bayar", "teman", "duduk"},
        "goldWords": {"nota", "tanggal", "sepuluh"},
    },
    {
        "id": "vendor_voice",
        "speaker": "chef",
        "voice": "en-AU-WilliamMultilingualNeural",
        "rate": "+3%",
        "pitch": "-8Hz",
        "text": "Habiskan dulu kuahnya, Nak. Sudah sepuluh tahun warung ini sepi menunggu tamu baru.",
        "gapAfterMs": 220,
        "endHoldMs": 0,
        "crimsonWords": {"habiskan", "sepi", "tamu", "baru"},
        "goldWords": {"kuahnya", "warung"},
    },
    {
        "id": "punchline",
        "speaker": "damar",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+10%",
        "pitch": "-5Hz",
        "text": (
            "Begitu aku mundur ke jalan aspal, tenda terang dan penjualnya lenyap dalam sekejap. "
            "Di depanku cuma tersisa mangkuk tanah berisi daun kering dan papan kayu bertuliskan lokasi longsor."
        ),
        "gapAfterMs": 0,
        "endHoldMs": 750,
        "crimsonWords": {"lenyap", "daun", "kering", "longsor"},
        "goldWords": {"mangkuk", "tanah", "papan"},
    },
]


def build_ep19_audio_assets(timeline: dict) -> None:
    dur_sec = float(timeline["totalDurationSec"])
    n = int(np.ceil(dur_sec * SAMPLE_RATE))
    t = np.arange(n, dtype=np.float64) / SAMPLE_RATE
    scenes = {s["id"]: s for s in timeline["scenes"]}

    bowl_s = scenes["bowl_serve"]["startSec"]
    rev_s = scenes["receipt_reveal"]["startSec"]
    vend_s = scenes["vendor_voice"]["startSec"]
    punch_s = scenes["punchline"]["startSec"]

    rng = np.random.default_rng(1901)

    # 1. Forest Dusk Wind + Brooding E Minor Pad + Slow Heartbeat Pulse + Gamelan/Box Chimes
    wind_l = one_pole_lowpass(rng.normal(0.0, 0.28, n), 1400.0) - one_pole_lowpass(
        rng.normal(0.0, 0.28, n), 240.0
    )
    wind_r = one_pole_lowpass(rng.normal(0.0, 0.28, n), 1400.0) - one_pole_lowpass(
        rng.normal(0.0, 0.28, n), 240.0
    )
    drone = (
        0.28 * np.sin(2.0 * np.pi * 41.20 * t)  # E1
        + 0.18 * np.sin(2.0 * np.pi * 61.74 * t)  # B1
        + 0.08 * np.clip((t - bowl_s) / 2.0, 0.2, 1.0) * np.sin(2.0 * np.pi * 92.50 * t)
    )

    pulse = np.zeros(n, dtype=np.float64)
    bt = 0.55
    period = 60.0 / 74.0
    while bt < dur_sec - 0.85:
        idx = int(bt * SAMPLE_RATE)
        plen = min(int(0.16 * SAMPLE_RATE), n - idx)
        if plen > 0:
            pt = np.arange(plen, dtype=np.float64) / SAMPLE_RATE
            f_curve = 60.0 * np.exp(-pt / 0.032) + 34.0
            ph = 2.0 * np.pi * np.cumsum(f_curve) / SAMPLE_RATE
            thump = np.sin(ph) * np.exp(-pt / 0.056) * (1.0 - np.exp(-pt / 0.004))
            amp = 0.11 if bt < bowl_s else (0.25 if bt < punch_s else 0.18)
            pulse[idx : idx + plen] += thump * amp
        bt += period

    left = wind_l * 0.22 + drone + pulse
    right = wind_r * 0.22 + drone + pulse

    for st, fr, dr, am, pn in [
        (bowl_s + 0.35, 659.25, 1.8, 0.11, -0.22),
        (rev_s + 0.25, 493.88, 2.0, 0.14, 0.22),
        (vend_s + 0.15, 392.00, 1.9, 0.14, -0.18),
        (punch_s + 0.25, 311.13, 2.5, 0.16, 0.0),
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
    fout = int(0.75 * SAMPLE_RATE)
    env[-fout:] *= np.linspace(1.0, 0.0, fout)

    left *= env
    right *= env
    norm = 0.65 / max(np.max(np.abs(left)), np.max(np.abs(right)), 1e-6)
    write_wav_stereo(AUDIO_OUT_DIR / "ep19_bgm.wav", left * norm, right * norm)

    # 2. Dusk Roadside Breeze + Warm Lamp Buzz + Intro Swell (1.7s)
    dur_dk = 1.7
    ndk = int(dur_dk * SAMPLE_RATE)
    tdk = np.arange(ndk, dtype=np.float64) / SAMPLE_RATE
    breeze = (
        one_pole_lowpass(rng.normal(0.0, 0.85, ndk), 1600.0)
        - one_pole_lowpass(rng.normal(0.0, 0.85, ndk), 280.0)
    ) * np.clip(tdk / 0.25, 0.0, 1.0) * np.exp(-np.maximum(0.0, tdk - 0.45) / 0.55)
    buzz = 0.22 * np.sin(2.0 * np.pi * 100.0 * tdk) * np.exp(-tdk / 0.8)
    sub_i = int(0.45 * SAMPLE_RATE)
    tsub = np.arange(ndk - sub_i, dtype=np.float64) / SAMPLE_RATE
    sub = np.sin(2.0 * np.pi * np.cumsum(38.0 + 64.0 * np.exp(-tsub / 0.07)) / SAMPLE_RATE) * np.exp(-tsub / 0.4)
    sig_dk = breeze * 0.6 + buzz
    sig_dk[sub_i:] += sub * 0.72
    sig_dk = sig_dk / max(np.max(np.abs(sig_dk)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep19_dusk_sfx.wav", sig_dk, np.roll(sig_dk, 26))

    # 3. Ceramic Bowl Spoon Stir -> Wet Mud Squelch (1.5s)
    dur_sp = 1.5
    nsp = int(dur_sp * SAMPLE_RATE)
    sig_sp = np.zeros(nsp, dtype=np.float64)
    for cl_t, fq in ((0.14, 2420.0), (0.48, 2280.0)):
        idx = int(cl_t * SAMPLE_RATE)
        cl_len = min(int(0.18 * SAMPLE_RATE), nsp - idx)
        tcl = np.arange(cl_len, dtype=np.float64) / SAMPLE_RATE
        clink = (
            0.7 * np.sin(2.0 * np.pi * fq * tcl) + 0.3 * np.sin(2.0 * np.pi * (fq * 1.54) * tcl)
        ) * np.exp(-tcl / 0.028)
        sig_sp[idx : idx + cl_len] += clink
    sq_i = int(0.68 * SAMPLE_RATE)
    tsq = np.arange(nsp - sq_i, dtype=np.float64) / SAMPLE_RATE
    squelch = one_pole_lowpass(rng.normal(0.0, 0.9, nsp - sq_i), 520.0) * np.clip(tsq / 0.1, 0.0, 1.0) * np.exp(-tsq / 0.34)
    sig_sp[sq_i:] += squelch * 0.85
    sig_sp = sig_sp / max(np.max(np.abs(sig_sp)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep19_spoon_sfx.wav", sig_sp, np.roll(sig_sp, 20))

    # 4. Receipt Date Reveal Chord Swell (1.6s)
    dur_rv = 1.6
    nrv = int(dur_rv * SAMPLE_RATE)
    trv = np.arange(nrv, dtype=np.float64) / SAMPLE_RATE
    swell_env = np.clip(trv / 0.34, 0.0, 1.0) * np.exp(-np.maximum(0.0, trv - 0.80) / 0.36)
    chord = (
        0.46 * np.sin(2.0 * np.pi * 164.81 * trv)
        + 0.34 * np.sin(2.0 * np.pi * 246.94 * trv)
        + 0.24 * np.sin(2.0 * np.pi * 311.13 * trv)
    ) * swell_env
    sig_rv = chord / max(np.max(np.abs(chord)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep19_reveal_sfx.wav", sig_rv, np.roll(sig_rv, 30))

    # 5. Warung Tent Sudden Gust Vanish + Hollow Wood Thud (1.7s)
    dur_vn = 1.7
    nvn = int(dur_vn * SAMPLE_RATE)
    tvn = np.arange(nvn, dtype=np.float64) / SAMPLE_RATE
    gust = (
        one_pole_lowpass(rng.normal(0.0, 0.95, nvn), 2600.0)
        - one_pole_lowpass(rng.normal(0.0, 0.95, nvn), 320.0)
    ) * np.clip(tvn / 0.16, 0.0, 1.0) * np.exp(-np.maximum(0.0, tvn - 0.88) / 0.25)
    thud_i = int(1.02 * SAMPLE_RATE)
    tth = np.arange(nvn - thud_i, dtype=np.float64) / SAMPLE_RATE
    thud = np.sin(2.0 * np.pi * np.cumsum(46.0 + 82.0 * np.exp(-tth / 0.045)) / SAMPLE_RATE) * np.exp(-tth / 0.20)
    sig_vn = gust * 0.56
    sig_vn[thud_i:] += thud * 0.90
    sig_vn = sig_vn / max(np.max(np.abs(sig_vn)), 1e-6) * 0.86
    write_wav_stereo(AUDIO_OUT_DIR / "ep19_vanish_sfx.wav", sig_vn, np.roll(sig_vn, 24))


async def main() -> None:
    timeline_payload = await generate_narration_and_timeline(
        "ep19", SCENES, AUDIO_OUT_DIR, DATA_OUT_DIR
    )
    scene_map = {s["id"]: s for s in timeline_payload["scenes"]}
    total_frames = int(timeline_payload["totalFrames"])

    s_hook = scene_map["hook"]
    s_bowl = scene_map["bowl_serve"]
    s_rev = scene_map["receipt_reveal"]
    planned_cuts = [
        ("hook_road", s_hook["startFrame"]),
        ("hook_warung", s_hook["startFrame"] + round(s_hook["durationFrames"] * 0.48)),
        ("villager_warn", scene_map["villager_warn"]["startFrame"]),
        ("bowl_3a_walk", s_bowl["startFrame"]),
        ("bowl_3b_mud", s_bowl["startFrame"] + round(s_bowl["durationFrames"] * 0.50)),
        ("receipt_4a_macro", s_rev["startFrame"]),
        ("receipt_4b_shock", s_rev["startFrame"] + round(s_rev["durationFrames"] * 0.52)),
        ("vendor_voice", scene_map["vendor_voice"]["startFrame"]),
        ("punchline", scene_map["punchline"]["startFrame"]),
    ]
    validate_min_shot_frames(planned_cuts, total_frames, min_frames=45)

    build_ep19_audio_assets(timeline_payload)
    print(
        json.dumps(
            {
                "narrationWav": str(AUDIO_OUT_DIR / "ep19_narration.wav"),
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
