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
        "voice": "id-ID-ArdiNeural",
        "rate": "+10%",
        "pitch": "-3Hz",
        "text": (
            "Jam sebelas malam di jalan hujan kilometer sembilan belas, "
            "aku melihat seorang wanita berdiri sendirian di halte tua... "
            "padahal bus terakhir sudah lewat dua jam lalu."
        ),
        "gapAfterMs": 220,
        "endHoldMs": 0,
        "crimsonWords": {"sendirian", "halte", "terakhir"},
        "goldWords": {"sebelas", "kilometer", "wanita"},
    },
    {
        "id": "dialogue_meet",
        "speaker": "woman",
        "voice": "id-ID-GadisNeural",
        "rate": "-1%",
        "pitch": "-1Hz",
        "text": "Mas... boleh temani aku jalan sampai jembatan depan? Lampu jalannya mati semua.",
        "gapAfterMs": 240,
        "endHoldMs": 0,
        "crimsonWords": {"mati", "jembatan"},
        "goldWords": {"temani", "lampu"},
    },
    {
        "id": "walk_clue",
        "speaker": "narrator",
        "voice": "id-ID-ArdiNeural",
        "rate": "+10%",
        "pitch": "-3Hz",
        "text": (
            "Aku mengiyakan dan berjalan di sampingnya menembus hujan. "
            "Tapi baru lima puluh langkah, aku sadar ada yang ganjil... "
            "bajunya kering sempurna, dan tidak ada suara langkah kaki di sebelahku."
        ),
        "gapAfterMs": 240,
        "endHoldMs": 0,
        "crimsonWords": {"ganjil", "kering", "sempurna", "tidak"},
        "goldWords": {"hujan", "lima", "langkah"},
    },
    {
        "id": "dialogue_leave",
        "speaker": "woman",
        "voice": "id-ID-GadisNeural",
        "rate": "-2%",
        "pitch": "-3Hz",
        "text": "Aku turun di sini saja ya, Mas... tolong simpan amplop ini.",
        "gapAfterMs": 240,
        "endHoldMs": 0,
        "crimsonWords": {"turun", "amplop"},
        "goldWords": {"simpan"},
    },
    {
        "id": "evidence_reveal",
        "speaker": "narrator",
        "voice": "id-ID-ArdiNeural",
        "rate": "+9%",
        "pitch": "-4Hz",
        "text": (
            "Saat aku menyorotkan senter, tidak ada siapa-siapa di sampingku. "
            "Hanya amplop bersegel lilin merah di tanganku... "
            "berisi catatan longsor jembatan kilometer sembilan belas, tepat delapan tahun lalu."
        ),
        "gapAfterMs": 260,
        "endHoldMs": 0,
        "crimsonWords": {"lilin", "merah", "longsor", "delapan"},
        "goldWords": {"senter", "amplop", "catatan"},
    },
    {
        "id": "punchline",
        "speaker": "narrator",
        "voice": "id-ID-ArdiNeural",
        "rate": "+7%",
        "pitch": "-5Hz",
        "text": (
            "Aku mundur dari jembatan yang sudah runtuh itu. "
            "Tapi begitu menoleh ke belakang... di bawah lampu halte tadi, "
            "dia sudah berdiri lagi menunggu orang berikutnya."
        ),
        "gapAfterMs": 0,
        "endHoldMs": 950,
        "crimsonWords": {"runtuh", "berdiri", "menunggu", "berikutnya"},
        "goldWords": {"mundur", "menoleh", "halte"},
    },
]


def build_ep11_audio_assets(timeline: dict) -> None:
    dur_sec = float(timeline["totalDurationSec"])
    n = int(np.ceil(dur_sec * SAMPLE_RATE))
    t = np.arange(n, dtype=np.float64) / SAMPLE_RATE
    scenes = {s["id"]: s for s in timeline["scenes"]}

    meet_s = scenes["dialogue_meet"]["startSec"]
    walk_s = scenes["walk_clue"]["startSec"]
    rev_s = scenes["evidence_reveal"]["startSec"]
    punch_s = scenes["punchline"]["startSec"]

    rng = np.random.default_rng(1119)

    # 1. Steady rainy asphalt ambiance bed (warm filtered pink-ish rain + stereo drops)
    rain_raw_l = rng.normal(0.0, 0.35, n)
    rain_raw_r = rng.normal(0.0, 0.35, n)
    rain_l = one_pole_lowpass(rain_raw_l, 2600.0) - one_pole_lowpass(rain_raw_l, 420.0)
    rain_r = one_pole_lowpass(rain_raw_r, 2600.0) - one_pole_lowpass(rain_raw_r, 420.0)

    # Nocturnal E-minor low strings / sub pad
    lfo = 0.5 + 0.5 * np.sin(2.0 * np.pi * 0.16 * t)
    pad = (
        0.28 * np.sin(2.0 * np.pi * 41.20 * t)  # E1
        + 0.16 * np.sin(2.0 * np.pi * 61.74 * t)  # B1
        + 0.09 * np.sin(2.0 * np.pi * 98.00 * t)  # G2
    )
    eerie_mask = np.clip((t - (walk_s - 0.5)) / 3.0, 0.25, 1.0)
    pad_l = pad * eerie_mask + 0.06 * lfo * np.sin(2.0 * np.pi * 123.47 * t)
    pad_r = pad * eerie_mask + 0.06 * (1.0 - lfo) * np.sin(2.0 * np.pi * 124.10 * t + 0.4)

    # Subtle muffled heartbeat pulse starting at walk_clue -> evidence_reveal
    pulse = np.zeros(n, dtype=np.float64)
    bt = walk_s + 0.4
    period = 60.0 / 92.0
    while bt < dur_sec - 1.0:
        idx = int(bt * SAMPLE_RATE)
        plen = min(int(0.18 * SAMPLE_RATE), n - idx)
        if plen > 0:
            pt = np.arange(plen, dtype=np.float64) / SAMPLE_RATE
            freq_curve = 66.0 * np.exp(-pt / 0.035) + 34.0
            ph = 2.0 * np.pi * np.cumsum(freq_curve) / SAMPLE_RATE
            thump = np.sin(ph) * np.exp(-pt / 0.055) * (1.0 - np.exp(-pt / 0.004))
            amp = 0.16 if bt < rev_s else (0.28 if bt < punch_s else 0.18)
            pulse[idx : idx + plen] += thump * amp
        bt += period

    left = rain_l * 0.22 + pad_l + pulse
    right = rain_r * 0.22 + pad_r + pulse

    # Distant cold nocturnal chimes sparingly at key emotional turns
    for st, fr, dr, am, pn in [
        (meet_s + 0.15, 659.25, 1.8, 0.12, -0.25),
        (rev_s + 0.35, 493.88, 2.2, 0.15, 0.25),
        (rev_s + 2.40, 523.25, 2.0, 0.14, -0.22),
        (punch_s + 0.25, 329.63, 2.5, 0.16, 0.0),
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
    write_wav_stereo(AUDIO_OUT_DIR / "ep11_bgm.wav", left * norm, right * norm)

    # 2. Hook Stinger: Distant rain thunder snap + streetlamp hum + sub drop (1.35s)
    dur_h = 1.35
    nh = int(dur_h * SAMPLE_RATE)
    th = np.arange(nh, dtype=np.float64) / SAMPLE_RATE
    thunder = one_pole_lowpass(rng.normal(0.0, 0.9, nh), 220.0) * np.exp(-th / 0.42)
    hum = 0.18 * np.sin(2.0 * np.pi * 100.0 * th) * np.exp(-th / 0.65)
    sub = np.sin(2.0 * np.pi * np.cumsum(38.0 + 70.0 * np.exp(-th / 0.08)) / SAMPLE_RATE) * np.exp(-th / 0.45)
    sig_h = thunder * 0.72 + hum + sub * 0.82
    sig_h = sig_h / max(np.max(np.abs(sig_h)), 1e-6) * 0.86
    write_wav_stereo(AUDIO_OUT_DIR / "ep11_hook_stinger.wav", sig_h, np.roll(sig_h, 24))

    # 3. Evidence Reveal SFX: Flashlight click + cold eerie chord swell (1.65s)
    dur_r = 1.65
    nr = int(dur_r * SAMPLE_RATE)
    tr = np.arange(nr, dtype=np.float64) / SAMPLE_RATE
    click_len = min(int(0.03 * SAMPLE_RATE), nr)
    sig_r = np.zeros(nr, dtype=np.float64)
    tc = np.arange(click_len, dtype=np.float64) / SAMPLE_RATE
    sig_r[:click_len] += np.sin(2.0 * np.pi * 1450.0 * tc) * np.exp(-tc / 0.006) * 0.85
    swell_env = np.clip((tr - 0.12) / 0.45, 0.0, 1.0) * np.exp(-np.maximum(0.0, tr - 0.95) / 0.35)
    chord = (
        0.45 * np.sin(2.0 * np.pi * 164.81 * tr)
        + 0.32 * np.sin(2.0 * np.pi * 246.94 * tr)
        + 0.25 * np.sin(2.0 * np.pi * 311.13 * tr)
    ) * swell_env
    sig_r += chord * 0.75
    sig_r = sig_r / max(np.max(np.abs(sig_r)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep11_reveal_sfx.wav", sig_r, np.roll(sig_r, 36))


async def main() -> None:
    timeline_payload = await generate_narration_and_timeline(
        "ep11", SCENES, AUDIO_OUT_DIR, DATA_OUT_DIR
    )
    scene_map = {s["id"]: s for s in timeline_payload["scenes"]}
    total_frames = int(timeline_payload["totalFrames"])

    # Mirror planned SceneDirectorEp11 cut boundaries so <45f cuts fail loudly pre-render
    s_hook = scene_map["hook"]
    s_walk = scene_map["walk_clue"]
    s_rev = scene_map["evidence_reveal"]
    planned_cuts = [
        ("hook_road", s_hook["startFrame"]),
        ("hook_halte", s_hook["startFrame"] + round(s_hook["durationFrames"] * 0.48)),
        ("dialogue_meet", scene_map["dialogue_meet"]["startFrame"]),
        ("walk_3a", s_walk["startFrame"]),
        ("walk_3b_clue", s_walk["startFrame"] + round(s_walk["durationFrames"] * 0.52)),
        ("dialogue_leave", scene_map["dialogue_leave"]["startFrame"]),
        ("reveal_5a_empty", s_rev["startFrame"]),
        ("reveal_5b_macro", s_rev["startFrame"] + round(s_rev["durationFrames"] * 0.42)),
        ("punchline", scene_map["punchline"]["startFrame"]),
    ]
    validate_min_shot_frames(planned_cuts, total_frames, min_frames=45)

    build_ep11_audio_assets(timeline_payload)
    print(
        json.dumps(
            {
                "narrationWav": str(AUDIO_OUT_DIR / "ep11_narration.wav"),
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
