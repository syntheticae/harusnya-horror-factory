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
        "speaker": "aldi",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+18%",
        "pitch": "-2Hz",
        "text": (
            "Saat senja di lapangan pasar malam tua, satu tenda undian menyala terang. "
            "Beli kupon lima ribu langsung menang lima puluh juta tunai, jadi aku mendekat."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"senja", "tua", "undian"},
        "goldWords": {"lima", "ribu", "puluh", "juta"},
    },
    {
        "id": "fair_warn",
        "speaker": "tara",
        "voice": "id-ID-GadisNeural",
        "rate": "+21%",
        "pitch": "-2Hz",
        "text": (
            "Jangan putar roda di tenda itu, Mas. Pasar malam ini sudah tutup sejak kebakaran sepuluh tahun lalu."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"jangan", "tutup", "kebakaran", "tahun"},
        "goldWords": {"putar", "roda", "tenda"},
    },
    {
        "id": "wheel_inspect",
        "speaker": "aldi",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+18%",
        "pitch": "-2Hz",
        "text": (
            "Karena butuh modal usaha cepat, aku tetap membayar lima ribu dan memutar roda undiannya. "
            "Seketika lampu berkedip merah darah dan jarum berhenti di nomor tiga belas."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"merah", "darah", "tiga", "belas"},
        "goldWords": {"modal", "usaha", "lima", "ribu"},
    },
    {
        "id": "ticket_reveal",
        "speaker": "aldi",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+18%",
        "pitch": "-3Hz",
        "text": (
            "Saat kubaca kupon hadiah itu, tanganku langsung gemetar. "
            "Lima puluh juta bukan hadiah undian, melainkan bayaran kontrak pengganti penjaga tenda yang tewas terbakar."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"gemetar", "kontrak", "tewas", "terbakar"},
        "goldWords": {"kupon", "lima", "puluh", "juta"},
    },
    {
        "id": "keeper_voice",
        "speaker": "boss",
        "voice": "en-AU-WilliamMultilingualNeural",
        "rate": "+12%",
        "pitch": "-9Hz",
        "text": (
            "Selamat atas hadiah lima puluh jutamu, Nak. Sekarang giliranmu berdiri menjaga tenda ini sampai ada pengganti."
        ),
        "gapAfterMs": 150,
        "endHoldMs": 0,
        "crimsonWords": {"giliranmu", "menjaga", "pengganti"},
        "goldWords": {"hadiah", "lima", "puluh", "jutamu"},
    },
    {
        "id": "punchline",
        "speaker": "aldi",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+18%",
        "pitch": "-4Hz",
        "text": (
            "Saat menoleh ke lapangan, tenda undian dan penjaganya lenyap ditelan gelap senja. "
            "Hanya tersisa kupon hangus di tanah dan papan merah menyala penjaga baru bernama Aldi."
        ),
        "gapAfterMs": 0,
        "endHoldMs": 680,
        "crimsonWords": {"lenyap", "gelap", "merah", "aldi"},
        "goldWords": {"kupon", "penjaga", "papan"},
    },
]


def build_ep34_audio_assets(timeline: dict) -> None:
    dur_sec = float(timeline["totalDurationSec"])
    n = int(np.ceil(dur_sec * SAMPLE_RATE))
    t = np.arange(n, dtype=np.float64) / SAMPLE_RATE
    scenes = {s["id"]: s for s in timeline["scenes"]}

    wheel_s = scenes["wheel_inspect"]["startSec"]
    rev_s = scenes["ticket_reveal"]["startSec"]
    keep_s = scenes["keeper_voice"]["startSec"]
    punch_s = scenes["punchline"]["startSec"]

    rng = np.random.default_rng(3411)

    # 1. C Minor Eerie Detuned Carnival Music Box + Dusk Wind + Drone + Pulse
    dusk_l = (
        one_pole_lowpass(rng.normal(0.0, 0.24, n), 1350.0)
        - one_pole_lowpass(rng.normal(0.0, 0.24, n), 190.0)
    ) * (0.70 + 0.30 * np.sin(2.0 * np.pi * 0.21 * t))
    dusk_r = (
        one_pole_lowpass(rng.normal(0.0, 0.24, n), 1350.0)
        - one_pole_lowpass(rng.normal(0.0, 0.24, n), 190.0)
    ) * (0.70 + 0.30 * np.cos(2.0 * np.pi * 0.21 * t))

    drone = (
        0.26 * np.sin(2.0 * np.pi * 32.70 * t)  # C1
        + 0.16 * np.sin(2.0 * np.pi * 49.00 * t)  # G1
        + 0.08 * np.clip((t - wheel_s) / 2.2, 0.2, 1.0) * np.sin(2.0 * np.pi * 77.78 * t)  # Eb2
    )

    pulse = np.zeros(n, dtype=np.float64)
    bt = 0.55
    period = 60.0 / 71.0
    while bt < dur_sec - 0.85:
        idx = int(bt * SAMPLE_RATE)
        plen = min(int(0.16 * SAMPLE_RATE), n - idx)
        if plen > 0:
            pt = np.arange(plen, dtype=np.float64) / SAMPLE_RATE
            f_curve = 56.0 * np.exp(-pt / 0.032) + 33.0
            ph = 2.0 * np.pi * np.cumsum(f_curve) / SAMPLE_RATE
            thump = np.sin(ph) * np.exp(-pt / 0.055) * (1.0 - np.exp(-pt / 0.004))
            amp = 0.11 if bt < wheel_s else (0.24 if bt < punch_s else 0.19)
            pulse[idx : idx + plen] += thump * amp
        bt += period

    left = dusk_l * 0.22 + drone + pulse
    right = dusk_r * 0.22 + drone + pulse

    for st, fr, dr, am, pn in [
        (0.45, 523.25, 1.8, 0.10, 0.18),  # C5
        (wheel_s + 0.25, 493.88, 1.7, 0.12, -0.22),  # B4 eerie carnival half-step
        (rev_s + 0.25, 392.00, 2.0, 0.14, 0.24),  # G4
        (keep_s + 0.16, 311.13, 1.9, 0.14, -0.18),  # Eb4
        (punch_s + 0.25, 261.63, 2.5, 0.16, 0.0),  # C4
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
    write_wav_stereo(AUDIO_OUT_DIR / "ep34_bgm.wav", left * norm, right * norm)

    # 2. Fairground Dusk Breeze + Tent Canvas Flap Intro (1.7s)
    dur_d = 1.7
    nd = int(dur_d * SAMPLE_RATE)
    td = np.arange(nd, dtype=np.float64) / SAMPLE_RATE
    breeze = (
        one_pole_lowpass(rng.normal(0.0, 0.86, nd), 1500.0)
        - one_pole_lowpass(rng.normal(0.0, 0.86, nd), 220.0)
    ) * np.clip(td / 0.24, 0.0, 1.0) * np.exp(-np.maximum(0.0, td - 0.60) / 0.46)
    flap = one_pole_lowpass(rng.normal(0.0, 0.7, nd), 700.0) * np.exp(-((td - 0.42) ** 2) / (2.0 * 0.09 ** 2)) * 0.40
    sig_d = breeze * 0.70 + flap
    sig_d = sig_d / max(np.max(np.abs(sig_d)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep34_dusk_sfx.wav", sig_d, np.roll(sig_d, 22))

    # 3. Spinning Prize Wheel Wooden Peg Clicks Decelerating to Hard Stop on 13 (1.6s)
    dur_w = 1.6
    nw = int(dur_w * SAMPLE_RATE)
    sig_w = np.zeros(nw, dtype=np.float64)
    peg_times = [0.06, 0.14, 0.23, 0.34, 0.47, 0.63, 0.83, 1.08, 1.34]
    for k, pt_s in enumerate(peg_times):
        idx = int(pt_s * SAMPLE_RATE)
        plen = min(int(0.045 * SAMPLE_RATE), nw - idx)
        if plen > 0:
            tp = np.arange(plen, dtype=np.float64) / SAMPLE_RATE
            freq_p = 760.0 if k < len(peg_times) - 1 else 210.0
            click = np.sin(2.0 * np.pi * freq_p * tp) * np.exp(-tp / (0.012 if k < len(peg_times) - 1 else 0.035))
            sig_w[idx : idx + plen] += click * (0.58 if k < len(peg_times) - 1 else 0.85)
    sig_w = sig_w / max(np.max(np.abs(sig_w)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep34_wheel_sfx.wav", sig_w, np.roll(sig_w, 18))

    # 4. Eerie Prize Coupon Reveal Chord (1.6s)
    dur_rev = 1.6
    nrev = int(dur_rev * SAMPLE_RATE)
    trev = np.arange(nrev, dtype=np.float64) / SAMPLE_RATE
    sw_env = np.clip(trev / 0.34, 0.0, 1.0) * np.exp(-np.maximum(0.0, trev - 0.80) / 0.36)
    chord = (
        0.46 * np.sin(2.0 * np.pi * 130.81 * trev)  # C3
        + 0.34 * np.sin(2.0 * np.pi * 196.00 * trev)  # G3
        + 0.24 * np.sin(2.0 * np.pi * 233.08 * trev)  # Bb3
    ) * sw_env
    sig_rev = chord / max(np.max(np.abs(chord)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep34_reveal_sfx.wav", sig_rev, np.roll(sig_rev, 28))

    # 5. Ember Ash Crackle + Lamp Cutout Power Drop (1.65s)
    dur_b = 1.65
    nb = int(dur_b * SAMPLE_RATE)
    tb = np.arange(nb, dtype=np.float64) / SAMPLE_RATE
    ash = one_pole_lowpass(rng.normal(0.0, 0.72, nb), 3100.0) * np.exp(-((tb - 0.30) ** 2) / (2.0 * 0.16 ** 2)) * 0.55
    drop = np.sin(2.0 * np.pi * np.cumsum(380.0 * np.exp(-tb / 0.45) + 40.0) / SAMPLE_RATE) * np.exp(-tb / 0.62) * 0.62
    sig_b = ash + drop
    sig_b = sig_b / max(np.max(np.abs(sig_b)), 1e-6) * 0.85
    write_wav_stereo(AUDIO_OUT_DIR / "ep34_burn_sfx.wav", sig_b, np.roll(sig_b, 24))


async def main() -> None:
    timeline_payload = await generate_narration_and_timeline(
        "ep34", SCENES, AUDIO_OUT_DIR, DATA_OUT_DIR
    )
    scene_map = {s["id"]: s for s in timeline_payload["scenes"]}
    total_frames = int(timeline_payload["totalFrames"])

    s_hook = scene_map["hook"]
    s_wheel = scene_map["wheel_inspect"]
    s_rev = scene_map["ticket_reveal"]
    planned_cuts = [
        ("hook_fair", s_hook["startFrame"]),
        ("hook_aldi", s_hook["startFrame"] + round(s_hook["durationFrames"] * 0.48)),
        ("fair_warn", scene_map["fair_warn"]["startFrame"]),
        ("wheel_3a_walk", s_wheel["startFrame"]),
        ("wheel_3b_macro", s_wheel["startFrame"] + round(s_wheel["durationFrames"] * 0.50)),
        ("ticket_4a_macro", s_rev["startFrame"]),
        ("ticket_4b_shock", s_rev["startFrame"] + round(s_rev["durationFrames"] * 0.52)),
        ("keeper_voice", scene_map["keeper_voice"]["startFrame"]),
        ("punchline", scene_map["punchline"]["startFrame"]),
    ]
    validate_min_shot_frames(planned_cuts, total_frames, min_frames=45)

    build_ep34_audio_assets(timeline_payload)
    print(
        json.dumps(
            {
                "narrationWav": str(AUDIO_OUT_DIR / "ep34_narration.wav"),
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
