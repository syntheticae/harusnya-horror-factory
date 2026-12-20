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
        "speaker": "fajar",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+21%",
        "pitch": "-2Hz",
        "text": (
            "Jam satu lewat empat puluh di perlintasan rel tua ujung desa, aplikasi kurirku berbunyi nyaring. "
            "Ada paket bayar di tempat dengan bonus antar empat ratus ribu asal sampai sebelum jam dua."
        ),
        "gapAfterMs": 130,
        "endHoldMs": 0,
        "crimsonWords": {"rel", "tempat", "dua"},
        "goldWords": {"paket", "bonus", "empat", "ratus", "ribu"},
    },
    {
        "id": "crossing_warn",
        "speaker": "maya",
        "voice": "id-ID-GadisNeural",
        "rate": "+24%",
        "pitch": "-2Hz",
        "text": (
            "Jangan seberangi rel itu malam ini, Bang. Pak Harun di rumah ujung sudah tujuh hari dimakamkan sejak tertabrak di perlintasan ini."
        ),
        "gapAfterMs": 130,
        "endHoldMs": 0,
        "crimsonWords": {"jangan", "dimakamkan", "tertabrak"},
        "goldWords": {"harun", "tujuh", "hari", "perlintasan"},
    },
    {
        "id": "parcel_inspect",
        "speaker": "fajar",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+21%",
        "pitch": "-2Hz",
        "text": (
            "Karena cicilan motor jatuh tempo besok pagi, aku tetap membuka boks bagasi di pinggir rel yang berkabut. "
            "Seketika lampu sinyal perlintasan berkedip merah dan paket kardus itu sedingin es."
        ),
        "gapAfterMs": 130,
        "endHoldMs": 0,
        "crimsonWords": {"cicilan", "merah", "es"},
        "goldWords": {"motor", "boks", "sinyal", "paket"},
    },
    {
        "id": "waybill_reveal",
        "speaker": "fajar",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+21%",
        "pitch": "-3Hz",
        "text": (
            "Saat kubaca resi basah di bawah lampu motor, darahku langsung membeku. "
            "Kolom penerima sudah tertanda tangan atas nama almarhum dengan bukti foto motorku berdiri di tengah rel."
        ),
        "gapAfterMs": 130,
        "endHoldMs": 0,
        "crimsonWords": {"membeku", "almarhum", "rel"},
        "goldWords": {"resi", "penerima", "foto", "motorku"},
    },
    {
        "id": "recipient_voice",
        "speaker": "harun",
        "voice": "en-AU-WilliamMultilingualNeural",
        "rate": "+15%",
        "pitch": "-9Hz",
        "text": (
            "Terima kasih sudah mengantar tepat waktu, Nak. Uang tunainya sudah kusiapkan di seberang rel sebelum kereta malam lewat."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"seberang", "kereta", "malam"},
        "goldWords": {"tepat", "waktu", "tunainya"},
    },
    {
        "id": "punchline",
        "speaker": "fajar",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+21%",
        "pitch": "-4Hz",
        "text": (
            "Begitu peluit kereta menggelegar dari balik kabut, sosok di seberang rel lenyap tanpa jejak. "
            "Di layar motorku status paket berubah selesai dengan foto punggungku yang baru diambil dari belakang."
        ),
        "gapAfterMs": 0,
        "endHoldMs": 680,
        "crimsonWords": {"lenyap", "punggungku", "belakang"},
        "goldWords": {"peluit", "kereta", "selesai", "foto"},
    },
]


def build_ep50_audio_assets(timeline: dict) -> None:
    dur_sec = float(timeline["totalDurationSec"])
    n = int(np.ceil(dur_sec * SAMPLE_RATE))
    t = np.arange(n, dtype=np.float64) / SAMPLE_RATE
    scenes = {s["id"]: s for s in timeline["scenes"]}

    insp_s = scenes["parcel_inspect"]["startSec"]
    rev_s = scenes["waybill_reveal"]["startSec"]
    rec_s = scenes["recipient_voice"]["startSec"]
    punch_s = scenes["punchline"]["startSec"]

    rng = np.random.default_rng(5011)

    # 1. D Minor Moonlit Railway Ambience (cold wind + distant rail hum + drone + heartbeat + music box)
    rail_hum = (
        0.068 * np.sin(2.0 * np.pi * 55.0 * t)
        + 0.032 * np.sin(2.0 * np.pi * 110.0 * t)
    ) * (0.78 + 0.22 * np.sin(2.0 * np.pi * 0.24 * t))
    wind_l = one_pole_lowpass(rng.normal(0.0, 0.23, n), 620.0) * 0.36
    wind_r = one_pole_lowpass(rng.normal(0.0, 0.23, n), 620.0) * 0.36

    drone = (
        0.25 * np.sin(2.0 * np.pi * 36.71 * t)  # D1
        + 0.15 * np.sin(2.0 * np.pi * 55.00 * t)  # A1
        + 0.08 * np.clip((t - insp_s) / 2.2, 0.2, 1.0) * np.sin(2.0 * np.pi * 87.31 * t)  # F2
    )

    pulse = np.zeros(n, dtype=np.float64)
    bt = 0.50
    period = 60.0 / 66.0
    while bt < dur_sec - 0.85:
        idx = int(bt * SAMPLE_RATE)
        plen = min(int(0.16 * SAMPLE_RATE), n - idx)
        if plen > 0:
            pt = np.arange(plen, dtype=np.float64) / SAMPLE_RATE
            f_curve = 54.0 * np.exp(-pt / 0.034) + 31.0
            ph = 2.0 * np.pi * np.cumsum(f_curve) / SAMPLE_RATE
            thump = np.sin(ph) * np.exp(-pt / 0.055) * (1.0 - np.exp(-pt / 0.004))
            amp = 0.11 if bt < insp_s else (0.24 if bt < punch_s else 0.19)
            pulse[idx : idx + plen] += thump * amp
        bt += period

    left = rail_hum + wind_l + drone + pulse
    right = rail_hum + wind_r + drone + pulse

    for st, fr, dr, am, pn in [
        (0.45, 587.33, 1.8, 0.10, 0.18),              # D5
        (insp_s + 0.25, 554.37, 1.7, 0.12, -0.22),    # C#5 tense
        (rev_s + 0.25, 440.00, 2.0, 0.14, 0.24),      # A4
        (rec_s + 0.16, 349.23, 1.9, 0.14, -0.18),     # F4
        (punch_s + 0.25, 293.66, 2.5, 0.16, 0.0),     # D4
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
    write_wav_stereo(AUDIO_OUT_DIR / "ep50_bgm.wav", left * norm, right * norm)

    # 2. Cool Wind Gust + 3 Metallic Rail Crossing Warning Bells (1.7s)
    dur_r = 1.7
    nr = int(dur_r * SAMPLE_RATE)
    tr = np.arange(nr, dtype=np.float64) / SAMPLE_RATE
    gust = (
        one_pole_lowpass(rng.normal(0.0, 0.84, nr), 560.0)
        * np.clip(tr / 0.18, 0.0, 1.0)
        * np.exp(-np.maximum(0.0, tr - 0.65) / 0.48)
        * 0.42
    )
    bells = np.zeros(nr, dtype=np.float64)
    for bt0 in (0.14, 0.62, 1.10):
        mask = tr >= bt0
        dt = np.maximum(0.0, tr - bt0)
        bells += (
            (np.sin(2.0 * np.pi * 760.0 * dt) + 0.46 * np.sin(2.0 * np.pi * 1520.0 * dt))
            * np.exp(-dt / 0.18)
            * mask
            * 0.42
        )
    sig_r = gust + bells
    sig_r = sig_r / max(np.max(np.abs(sig_r)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep50_rail_sfx.wav", sig_r, np.roll(sig_r, 22))

    # 3. Metallic Cargo Box Latch Snap + Eerie Crossing Relay Buzz (1.6s)
    dur_l = 1.6
    nl = int(dur_l * SAMPLE_RATE)
    tl = np.arange(nl, dtype=np.float64) / SAMPLE_RATE
    snap = (
        one_pole_lowpass(rng.normal(0.0, 0.96, nl), 4200.0)
        * np.exp(-((tl - 0.18) ** 2) / (2.0 * 0.018 ** 2))
        * 0.68
        + np.sin(2.0 * np.pi * 1240.0 * tl)
        * np.exp(-np.maximum(0.0, tl - 0.18) / 0.06)
        * (tl >= 0.18)
        * 0.42
    )
    buzz = (
        (0.45 * np.sin(2.0 * np.pi * 120.0 * tl) + 0.30 * np.sin(2.0 * np.pi * 240.0 * tl))
        * (0.65 + 0.35 * np.sin(2.0 * np.pi * 14.0 * tl))
        * np.clip((tl - 0.34) / 0.08, 0.0, 1.0)
        * np.exp(-np.maximum(0.0, tl - 0.92) / 0.28)
        * 0.42
    )
    sig_l = snap + buzz
    sig_l = sig_l / max(np.max(np.abs(sig_l)), 1e-6) * 0.85
    write_wav_stereo(AUDIO_OUT_DIR / "ep50_latch_sfx.wav", sig_l, np.roll(sig_l, 16))

    # 4. D-Minor Tritone Waybill Reveal Chord Swell (1.6s)
    dur_rev = 1.6
    nrev = int(dur_rev * SAMPLE_RATE)
    trev = np.arange(nrev, dtype=np.float64) / SAMPLE_RATE
    sw_env = np.clip(trev / 0.32, 0.0, 1.0) * np.exp(-np.maximum(0.0, trev - 0.78) / 0.36)
    chord = (
        0.46 * np.sin(2.0 * np.pi * 146.83 * trev)  # D3
        + 0.34 * np.sin(2.0 * np.pi * 174.61 * trev)  # F3
        + 0.26 * np.sin(2.0 * np.pi * 207.65 * trev)  # Ab3
    ) * sw_env
    sig_rev = chord / max(np.max(np.abs(chord)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep50_reveal_sfx.wav", sig_rev, np.roll(sig_rev, 28))

    # 5. Haunting Freight Train Dual-Horn + Sub-Bass Drop (1.65s)
    dur_t = 1.65
    nt = int(dur_t * SAMPLE_RATE)
    tt = np.arange(nt, dtype=np.float64) / SAMPLE_RATE
    horn_raw = (
        0.52 * np.sin(2.0 * np.pi * 277.0 * tt)
        + 0.44 * np.sin(2.0 * np.pi * 330.0 * tt)
        + 0.24 * np.sin(2.0 * np.pi * 554.0 * tt)
        + 0.16 * np.sin(2.0 * np.pi * 660.0 * tt)
    )
    horn = (
        one_pole_lowpass(horn_raw, 1150.0)
        * np.clip(tt / 0.12, 0.0, 1.0)
        * np.exp(-np.maximum(0.0, tt - 0.58) / 0.36)
        * 0.62
    )
    drop = (
        np.sin(2.0 * np.pi * np.cumsum(290.0 * np.exp(-tt / 0.42) + 33.0) / SAMPLE_RATE)
        * np.exp(-tt / 0.60)
        * 0.58
    )
    sig_t = horn + drop
    sig_t = sig_t / max(np.max(np.abs(sig_t)), 1e-6) * 0.85
    write_wav_stereo(AUDIO_OUT_DIR / "ep50_train_sfx.wav", sig_t, np.roll(sig_t, 24))


async def main() -> None:
    import sys

    if "--bgm-only" in sys.argv:
        timeline_path = DATA_OUT_DIR / "ep50_timeline.json"
        timeline_payload = json.loads(timeline_path.read_text(encoding="utf-8"))
        build_ep50_audio_assets(timeline_payload)
        print(
            json.dumps(
                {
                    "bgmOnly": True,
                    "episode": "ep50",
                    "totalFrames": timeline_payload["totalFrames"],
                }
            )
        )
        return

    timeline_payload = await generate_narration_and_timeline(
        "ep50", SCENES, AUDIO_OUT_DIR, DATA_OUT_DIR
    )
    scene_map = {s["id"]: s for s in timeline_payload["scenes"]}
    total_frames = int(timeline_payload["totalFrames"])

    s_hook = scene_map["hook"]
    s_insp = scene_map["parcel_inspect"]
    s_rev = scene_map["waybill_reveal"]
    planned_cuts = [
        ("hook_wide", s_hook["startFrame"]),
        ("hook_fajar", s_hook["startFrame"] + round(s_hook["durationFrames"] * 0.48)),
        ("crossing_warn", scene_map["crossing_warn"]["startFrame"]),
        ("parcel_walk", s_insp["startFrame"]),
        ("parcel_macro", s_insp["startFrame"] + round(s_insp["durationFrames"] * 0.50)),
        ("waybill_macro", s_rev["startFrame"]),
        ("waybill_shock", s_rev["startFrame"] + round(s_rev["durationFrames"] * 0.52)),
        ("recipient_voice", scene_map["recipient_voice"]["startFrame"]),
        ("punchline", scene_map["punchline"]["startFrame"]),
    ]
    validate_min_shot_frames(planned_cuts, total_frames, min_frames=45)

    build_ep50_audio_assets(timeline_payload)
    print(
        json.dumps(
            {
                "narrationWav": str(AUDIO_OUT_DIR / "ep50_narration.wav"),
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
