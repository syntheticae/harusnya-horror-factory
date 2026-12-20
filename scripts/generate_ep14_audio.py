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
        "speaker": "narrator",
        "voice": "id-ID-GadisNeural",
        "rate": "+12%",
        "pitch": "-2Hz",
        "text": (
            "Saat maghrib langit memerah, "
            "sebuah kotak kayu bersegel merah sudah tergeletak di teras rumahku. "
            "Padahal pagar besi depan masih tergembok dari dalam."
        ),
        "gapAfterMs": 180,
        "endHoldMs": 0,
        "crimsonWords": {"merah", "tergembok", "dalam"},
        "goldWords": {"maghrib", "kotak", "pagar"},
    },
    {
        "id": "neighbor_call",
        "speaker": "neighbor",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+8%",
        "pitch": "-2Hz",
        "text": "Mbak Nadia, paket dari siapa? Dari sore tidak ada kurir lewat depan rumah.",
        "gapAfterMs": 200,
        "endHoldMs": 0,
        "crimsonWords": {"kurir", "tidak", "lewat"},
        "goldWords": {"nadia", "paket"},
    },
    {
        "id": "box_inspect",
        "speaker": "narrator",
        "voice": "id-ID-GadisNeural",
        "rate": "+12%",
        "pitch": "-2Hz",
        "text": (
            "Aku membawa kotak berat itu masuk ke lorong depan yang gelap. "
            "Di tutupnya tertempel resi tua, "
            "bertuliskan namaku dengan tinta merah yang masih basah."
        ),
        "gapAfterMs": 200,
        "endHoldMs": 0,
        "crimsonWords": {"gelap", "tinta", "basah"},
        "goldWords": {"resi", "namaku"},
    },
    {
        "id": "receipt_reveal",
        "speaker": "narrator",
        "voice": "id-ID-GadisNeural",
        "rate": "+10%",
        "pitch": "-3Hz",
        "text": (
            "Begitu segel lilin kubuka, isinya bukan barang belanjaan. "
            "Melainkan kunci gembok pagarku sendiri, "
            "dan surat bertuliskan pengirimnya, aku sudah di dalam."
        ),
        "gapAfterMs": 200,
        "endHoldMs": 0,
        "crimsonWords": {"kunci", "gembok", "dalam"},
        "goldWords": {"surat", "pengirimnya", "lilin"},
    },
    {
        "id": "voice_inside",
        "speaker": "stranger",
        "voice": "en-AU-WilliamMultilingualNeural",
        "rate": "+2%",
        "pitch": "-9Hz",
        "text": "Pagarnya sudah kukunci dari dalam, Nadia. Pintunya jangan lupa ditutup.",
        "gapAfterMs": 220,
        "endHoldMs": 0,
        "crimsonWords": {"kukunci", "dalam", "ditutup"},
        "goldWords": {"pagarnya", "nadia"},
    },
    {
        "id": "punchline",
        "speaker": "narrator",
        "voice": "id-ID-GadisNeural",
        "rate": "+9%",
        "pitch": "-4Hz",
        "text": (
            "Aku menoleh ke lorong belakang rumah yang gelap gulita, "
            "kosong tanpa siapa pun. "
            "Tapi tepat di belakangku, "
            "gerendel pintu depan baru saja dikunci pelan."
        ),
        "gapAfterMs": 0,
        "endHoldMs": 800,
        "crimsonWords": {"gelap", "gerendel", "dikunci", "pelan"},
        "goldWords": {"menoleh", "lorong", "pintu"},
    },
]


def build_ep14_audio_assets(timeline: dict) -> None:
    dur_sec = float(timeline["totalDurationSec"])
    n = int(np.ceil(dur_sec * SAMPLE_RATE))
    t = np.arange(n, dtype=np.float64) / SAMPLE_RATE
    scenes = {s["id"]: s for s in timeline["scenes"]}

    box_s = scenes["box_inspect"]["startSec"]
    rev_s = scenes["receipt_reveal"]["startSec"]
    voice_s = scenes["voice_inside"]["startSec"]
    punch_s = scenes["punchline"]["startSec"]

    rng = np.random.default_rng(1414)

    # 1. Dusk wind + subtle maghrib insect chirps fading indoors + D minor twilight cello drone
    wind_l = one_pole_lowpass(rng.normal(0.0, 0.28, n), 760.0) - one_pole_lowpass(rng.normal(0.0, 0.28, n), 130.0)
    wind_r = one_pole_lowpass(rng.normal(0.0, 0.28, n), 760.0) - one_pole_lowpass(rng.normal(0.0, 0.28, n), 130.0)
    outdoor_mask = np.clip((box_s + 0.8 - t) / 1.4, 0.15, 1.0)
    cicada = (
        np.sin(2.0 * np.pi * 4320.0 * t) * (np.sin(2.0 * np.pi * 21.0 * t) > 0.4) * outdoor_mask * 0.022
    )

    drone = (
        0.30 * np.sin(2.0 * np.pi * 36.71 * t)  # D1
        + 0.17 * np.sin(2.0 * np.pi * 55.00 * t)  # A1
        + 0.09 * np.clip((t - box_s) / 2.5, 0.2, 1.0) * np.sin(2.0 * np.pi * 103.83 * t)  # G#2 tension
    )

    pulse = np.zeros(n, dtype=np.float64)
    bt = box_s + 0.35
    period = 60.0 / 94.0
    while bt < dur_sec - 1.0:
        idx = int(bt * SAMPLE_RATE)
        plen = min(int(0.18 * SAMPLE_RATE), n - idx)
        if plen > 0:
            pt = np.arange(plen, dtype=np.float64) / SAMPLE_RATE
            f_curve = 68.0 * np.exp(-pt / 0.033) + 35.0
            ph = 2.0 * np.pi * np.cumsum(f_curve) / SAMPLE_RATE
            thump = np.sin(ph) * np.exp(-pt / 0.055) * (1.0 - np.exp(-pt / 0.004))
            amp = 0.15 if bt < rev_s else (0.27 if bt < punch_s else 0.18)
            pulse[idx : idx + plen] += thump * amp
        bt += period

    left = wind_l * 0.24 * outdoor_mask + cicada * 0.8 + drone + pulse
    right = wind_r * 0.24 * outdoor_mask + cicada * 1.1 + drone + pulse

    for st, fr, dr, am, pn in [
        (box_s + 0.4, 440.00, 1.9, 0.13, -0.22),
        (rev_s + 0.4, 329.63, 2.2, 0.15, 0.24),
        (voice_s + 0.2, 587.33, 2.0, 0.14, 0.0),
        (punch_s + 0.3, 293.66, 2.5, 0.16, 0.0),
    ]:
        add_music_box_note(left, right, st, fr, dr, am, pn, detune_hz=1.4)

    env = np.ones(n, dtype=np.float64)
    fin = int(0.25 * SAMPLE_RATE)
    env[:fin] = np.linspace(0.25, 1.0, fin)
    d0 = int(max(0.0, punch_s - 0.45) * SAMPLE_RATE)
    d1 = int(punch_s * SAMPLE_RATE)
    d2 = int(min(dur_sec, punch_s + 0.35) * SAMPLE_RATE)
    if d0 < d1 < d2 <= n:
        env[d0:d1] *= np.linspace(1.0, 0.12, d1 - d0)
        env[d1:d2] *= np.linspace(0.12, 0.88, d2 - d1)
    fout = int(0.85 * SAMPLE_RATE)
    env[-fout:] *= np.linspace(1.0, 0.0, fout)

    left *= env
    right *= env
    norm = 0.66 / max(np.max(np.abs(left)), np.max(np.abs(right)), 1e-6)
    write_wav_stereo(AUDIO_OUT_DIR / "ep14_bgm.wav", left * norm, right * norm)

    # 2. Dusk Stinger: Iron padlock clink + maghrib sub-boom (1.4s)
    dur_s = 1.4
    ns = int(dur_s * SAMPLE_RATE)
    ts = np.arange(ns, dtype=np.float64) / SAMPLE_RATE
    clink = (
        0.55 * np.sin(2.0 * np.pi * 1680.0 * ts) + 0.35 * np.sin(2.0 * np.pi * 2420.0 * ts)
    ) * np.exp(-ts / 0.06)
    sub = np.sin(2.0 * np.pi * np.cumsum(38.0 + 70.0 * np.exp(-ts / 0.08)) / SAMPLE_RATE) * np.exp(-ts / 0.45)
    sig_s = clink * 0.55 + sub * 0.85
    sig_s = sig_s / max(np.max(np.abs(sig_s)), 1e-6) * 0.86
    write_wav_stereo(AUDIO_OUT_DIR / "ep14_dusk_stinger.wav", sig_s, np.roll(sig_s, 20))

    # 3. Wooden Crate Hinge Creak + Wax Seal Crack (1.45s)
    dur_k = 1.45
    nk = int(dur_k * SAMPLE_RATE)
    tk = np.arange(nk, dtype=np.float64) / SAMPLE_RATE
    f_creak = 148.0 + 44.0 * np.sin(2.0 * np.pi * 2.2 * tk)
    ph_k = 2.0 * np.pi * np.cumsum(f_creak) / SAMPLE_RATE
    creak = (np.sin(ph_k) + 0.5 * np.sin(ph_k * 2.04) + 0.3 * np.sin(ph_k * 3.12)) * np.sin(np.pi * tk / dur_k)
    wax_crack = one_pole_lowpass(rng.normal(0.0, 0.9, nk), 2200.0) * np.exp(-tk / 0.04)
    sig_k = creak * 0.65 + wax_crack * 0.45
    sig_k = sig_k / max(np.max(np.abs(sig_k)), 1e-6) * 0.82
    write_wav_stereo(AUDIO_OUT_DIR / "ep14_crate_creak.wav", sig_k, np.roll(sig_k, 28))

    # 4. Crisp Door Deadbolt Slide + Heavy Brass Lock KLIK (1.5s)
    dur_l = 1.5
    nl = int(dur_l * SAMPLE_RATE)
    tl = np.arange(nl, dtype=np.float64) / SAMPLE_RATE
    sig_l = np.zeros(nl, dtype=np.float64)
    for hit_s, freq in ((0.22, 620.0), (0.68, 1280.0)):
        idx = int(hit_s * SAMPLE_RATE)
        hlen = min(int(0.18 * SAMPLE_RATE), nl - idx)
        th = np.arange(hlen, dtype=np.float64) / SAMPLE_RATE
        sig_l[idx : idx + hlen] += (
            0.7 * np.sin(2.0 * np.pi * freq * th) + 0.4 * np.sin(2.0 * np.pi * 2650.0 * th)
        ) * np.exp(-th / 0.025)
    si = int(0.66 * SAMPLE_RATE)
    tsub = np.arange(nl - si, dtype=np.float64) / SAMPLE_RATE
    sig_l[si:] += np.sin(2.0 * np.pi * 42.0 * tsub) * np.exp(-tsub / 0.40) * 0.65
    sig_l = sig_l / max(np.max(np.abs(sig_l)), 1e-6) * 0.86
    write_wav_stereo(AUDIO_OUT_DIR / "ep14_lock_click.wav", sig_l, np.roll(sig_l, 16))


async def main() -> None:
    timeline_payload = await generate_narration_and_timeline(
        "ep14", SCENES, AUDIO_OUT_DIR, DATA_OUT_DIR
    )
    scene_map = {s["id"]: s for s in timeline_payload["scenes"]}
    total_frames = int(timeline_payload["totalFrames"])

    s_hook = scene_map["hook"]
    s_box = scene_map["box_inspect"]
    s_rev = scene_map["receipt_reveal"]
    planned_cuts = [
        ("hook_crate", s_hook["startFrame"]),
        ("hook_doorway", s_hook["startFrame"] + round(s_hook["durationFrames"] * 0.48)),
        ("neighbor_call", scene_map["neighbor_call"]["startFrame"]),
        ("inspect_3a_carry", s_box["startFrame"]),
        ("inspect_3b_lid", s_box["startFrame"] + round(s_box["durationFrames"] * 0.50)),
        ("reveal_4a_macro", s_rev["startFrame"]),
        ("reveal_4b_shock", s_rev["startFrame"] + round(s_rev["durationFrames"] * 0.52)),
        ("voice_inside", scene_map["voice_inside"]["startFrame"]),
        ("punchline", scene_map["punchline"]["startFrame"]),
    ]
    validate_min_shot_frames(planned_cuts, total_frames, min_frames=45)

    build_ep14_audio_assets(timeline_payload)
    print(
        json.dumps(
            {
                "narrationWav": str(AUDIO_OUT_DIR / "ep14_narration.wav"),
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
