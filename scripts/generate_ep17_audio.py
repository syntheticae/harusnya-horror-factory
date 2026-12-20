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
        "speaker": "raka",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+12%",
        "pitch": "-3Hz",
        "text": (
            "Di pinggir jalan hujan jam satu malam, "
            "ada loket gadai tua menawarkan pinjaman seratus juta bunga nol persen. "
            "Syaratnya cuma satu, titipkan jam tangan milikmu sendiri."
        ),
        "gapAfterMs": 180,
        "endHoldMs": 0,
        "crimsonWords": {"satu", "nol", "syaratnya"},
        "goldWords": {"loket", "gadai", "seratus", "juta"},
    },
    {
        "id": "passerby_warn",
        "speaker": "tara",
        "voice": "id-ID-GadisNeural",
        "rate": "+5%",
        "pitch": "-1Hz",
        "text": "Jangan masuk, Mas. Orang yang pinjam di situ pulang dengan wajah mendadak tua.",
        "gapAfterMs": 200,
        "endHoldMs": 0,
        "crimsonWords": {"jangan", "mendadak", "tua"},
        "goldWords": {"pinjam", "pulang"},
    },
    {
        "id": "watch_pawn",
        "speaker": "raka",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+12%",
        "pitch": "-3Hz",
        "text": (
            "Karena butuh uang malam itu juga, aku tetap menyerahkan jam tanganku. "
            "Tapi begitu diletakkan di loket batu, "
            "jarum jamnya mendadak berputar mundur dengan cepat."
        ),
        "gapAfterMs": 200,
        "endHoldMs": 0,
        "crimsonWords": {"berputar", "mundur", "cepat"},
        "goldWords": {"loket", "jarum", "jamnya"},
    },
    {
        "id": "deed_reveal",
        "speaker": "raka",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+11%",
        "pitch": "-4Hz",
        "text": (
            "Di surat gadai yang kubaca ulang tertulis bunga uang memang nol persen. "
            "Namun setiap satu hari telat bayar, "
            "jaminan yang dipotong adalah satu tahun sisa usiamu."
        ),
        "gapAfterMs": 200,
        "endHoldMs": 0,
        "crimsonWords": {"telat", "dipotong", "usiamu"},
        "goldWords": {"surat", "gadai", "satu", "tahun"},
    },
    {
        "id": "keeper_voice",
        "speaker": "scammer",
        "voice": "en-AU-WilliamMultilingualNeural",
        "rate": "+3%",
        "pitch": "-8Hz",
        "text": "Uangnya sudah cair, Pak. Jangan lupa, jatuh tempomu tinggal dua belas menit lagi.",
        "gapAfterMs": 220,
        "endHoldMs": 0,
        "crimsonWords": {"cair", "dua", "belas", "menit"},
        "goldWords": {"jatuh", "tempomu"},
    },
    {
        "id": "punchline",
        "speaker": "raka",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+10%",
        "pitch": "-5Hz",
        "text": (
            "Saat aku menoleh ke loket hujan, penjaga itu sudah lenyap di balik teralis besi. "
            "Di papan lampu atas menyala tulisan merah, "
            "sisa waktu hidupmu tinggal sebelas menit."
        ),
        "gapAfterMs": 0,
        "endHoldMs": 750,
        "crimsonWords": {"lenyap", "merah", "sebelas", "menit"},
        "goldWords": {"teralis", "papan", "waktu"},
    },
]


def build_ep17_audio_assets(timeline: dict) -> None:
    dur_sec = float(timeline["totalDurationSec"])
    n = int(np.ceil(dur_sec * SAMPLE_RATE))
    t = np.arange(n, dtype=np.float64) / SAMPLE_RATE
    scenes = {s["id"]: s for s in timeline["scenes"]}

    watch_s = scenes["watch_pawn"]["startSec"]
    rev_s = scenes["deed_reveal"]["startSec"]
    keep_s = scenes["keeper_voice"]["startSec"]
    punch_s = scenes["punchline"]["startSec"]

    rng = np.random.default_rng(1701)

    # 1. Rainy Street Noir Hiss + Dark C# Minor Bass Pad + Mechanical Ticking Clock Pulse
    rain_l = one_pole_lowpass(rng.normal(0.0, 0.34, n), 2400.0) - one_pole_lowpass(
        rng.normal(0.0, 0.34, n), 380.0
    )
    rain_r = one_pole_lowpass(rng.normal(0.0, 0.34, n), 2400.0) - one_pole_lowpass(
        rng.normal(0.0, 0.34, n), 380.0
    )
    drone = (
        0.29 * np.sin(2.0 * np.pi * 34.65 * t)  # C#1
        + 0.17 * np.sin(2.0 * np.pi * 51.91 * t)  # G#1
        + 0.08 * np.clip((t - watch_s) / 2.0, 0.2, 1.0) * np.sin(2.0 * np.pi * 98.00 * t)
    )

    pulse = np.zeros(n, dtype=np.float64)
    bt = 0.45
    period = 60.0 / 76.0
    while bt < dur_sec - 0.85:
        idx = int(bt * SAMPLE_RATE)
        plen = min(int(0.14 * SAMPLE_RATE), n - idx)
        if plen > 0:
            pt = np.arange(plen, dtype=np.float64) / SAMPLE_RATE
            tick = np.sin(2.0 * np.pi * 1650.0 * pt) * np.exp(-pt / 0.012) * 0.22
            f_curve = 58.0 * np.exp(-pt / 0.030) + 33.0
            ph = 2.0 * np.pi * np.cumsum(f_curve) / SAMPLE_RATE
            thump = np.sin(ph) * np.exp(-pt / 0.055) * (1.0 - np.exp(-pt / 0.004))
            amp = 0.10 if bt < watch_s else (0.24 if bt < punch_s else 0.18)
            pulse[idx : idx + plen] += thump * amp + tick * (0.45 if bt < watch_s else 0.78)
        bt += period

    left = rain_l * 0.20 + drone + pulse
    right = rain_r * 0.20 + drone + pulse

    for st, fr, dr, am, pn in [
        (watch_s + 0.35, 554.37, 1.8, 0.11, -0.22),
        (rev_s + 0.25, 415.30, 2.0, 0.14, 0.24),
        (keep_s + 0.15, 392.00, 1.9, 0.14, -0.20),
        (punch_s + 0.25, 277.18, 2.5, 0.16, 0.0),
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
    fout = int(0.75 * SAMPLE_RATE)
    env[-fout:] *= np.linspace(1.0, 0.0, fout)

    left *= env
    right *= env
    norm = 0.65 / max(np.max(np.abs(left)), np.max(np.abs(right)), 1e-6)
    write_wav_stereo(AUDIO_OUT_DIR / "ep17_bgm.wav", left * norm, right * norm)

    # 2. Hook Rain & Distant Thunder Swell (1.8s)
    dur_rn = 1.8
    nrn = int(dur_rn * SAMPLE_RATE)
    trn = np.arange(nrn, dtype=np.float64) / SAMPLE_RATE
    thunder = one_pole_lowpass(rng.normal(0.0, 1.0, nrn), 130.0) * np.clip(
        trn / 0.18, 0.0, 1.0
    ) * np.exp(-np.maximum(0.0, trn - 0.35) / 0.45)
    splash = (one_pole_lowpass(rng.normal(0.0, 0.7, nrn), 2800.0) - one_pole_lowpass(rng.normal(0.0, 0.7, nrn), 600.0)) * 0.25
    sig_rn = (thunder * 0.85 + splash)
    sig_rn = sig_rn / max(np.max(np.abs(sig_rn)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep17_rain_sfx.wav", sig_rn, np.roll(sig_rn, 28))

    # 3. Reverse Mechanical Pocket-Watch Whirring + Metallic Chime (1.6s)
    dur_ck = 1.6
    nck = int(dur_ck * SAMPLE_RATE)
    tck = np.arange(nck, dtype=np.float64) / SAMPLE_RATE
    sig_ck = np.zeros(nck, dtype=np.float64)
    for k in range(11):
        st_k = 0.08 + k * 0.105
        idx = int(st_k * SAMPLE_RATE)
        klen = min(int(0.055 * SAMPLE_RATE), nck - idx)
        if klen > 0:
            tk = np.arange(klen, dtype=np.float64) / SAMPLE_RATE
            freq_k = 1900.0 - k * 90.0
            click = (
                0.70 * np.sin(2.0 * np.pi * freq_k * tk)
                + 0.30 * np.sin(2.0 * np.pi * (freq_k * 1.48) * tk)
            ) * np.exp(-tk / 0.014)
            sig_ck[idx : idx + klen] += click
    chime_i = int(1.05 * SAMPLE_RATE)
    tch = np.arange(nck - chime_i, dtype=np.float64) / SAMPLE_RATE
    sig_ck[chime_i:] += np.sin(2.0 * np.pi * 659.25 * tch) * np.exp(-tch / 0.24) * 0.55
    sig_ck = sig_ck / max(np.max(np.abs(sig_ck)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep17_clock_sfx.wav", sig_ck, np.roll(sig_ck, 18))

    # 4. Pawn Deed Clause Reveal Chord Swell (1.6s)
    dur_rv = 1.6
    nrv = int(dur_rv * SAMPLE_RATE)
    trv = np.arange(nrv, dtype=np.float64) / SAMPLE_RATE
    swell_env = np.clip(trv / 0.34, 0.0, 1.0) * np.exp(-np.maximum(0.0, trv - 0.80) / 0.36)
    chord = (
        0.46 * np.sin(2.0 * np.pi * 138.59 * trv)
        + 0.34 * np.sin(2.0 * np.pi * 207.65 * trv)
        + 0.24 * np.sin(2.0 * np.pi * 261.63 * trv)
    ) * swell_env
    sig_rv = chord / max(np.max(np.abs(chord)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep17_reveal_sfx.wav", sig_rv, np.roll(sig_rv, 30))

    # 5. Iron Booth Shutter Slam (1.6s)
    dur_sh = 1.6
    nsh = int(dur_sh * SAMPLE_RATE)
    tsh = np.arange(nsh, dtype=np.float64) / SAMPLE_RATE
    slide = (one_pole_lowpass(rng.normal(0.0, 0.9, nsh), 2100.0) - one_pole_lowpass(rng.normal(0.0, 0.9, nsh), 260.0))
    slide *= np.clip(tsh / 0.12, 0.0, 1.0) * np.exp(-np.maximum(0.0, tsh - 0.95) / 0.22)
    bang_i = int(1.08 * SAMPLE_RATE)
    tb = np.arange(nsh - bang_i, dtype=np.float64) / SAMPLE_RATE
    bang = np.sin(2.0 * np.pi * np.cumsum(44.0 + 78.0 * np.exp(-tb / 0.045)) / SAMPLE_RATE) * np.exp(-tb / 0.18)
    sig_sh = slide * 0.50
    sig_sh[bang_i:] += bang * 0.90
    sig_sh = sig_sh / max(np.max(np.abs(sig_sh)), 1e-6) * 0.86
    write_wav_stereo(AUDIO_OUT_DIR / "ep17_shutter_sfx.wav", sig_sh, np.roll(sig_sh, 22))


async def main() -> None:
    timeline_payload = await generate_narration_and_timeline(
        "ep17", SCENES, AUDIO_OUT_DIR, DATA_OUT_DIR
    )
    scene_map = {s["id"]: s for s in timeline_payload["scenes"]}
    total_frames = int(timeline_payload["totalFrames"])

    s_hook = scene_map["hook"]
    s_watch = scene_map["watch_pawn"]
    s_rev = scene_map["deed_reveal"]
    planned_cuts = [
        ("hook_street", s_hook["startFrame"]),
        ("hook_booth", s_hook["startFrame"] + round(s_hook["durationFrames"] * 0.48)),
        ("passerby_warn", scene_map["passerby_warn"]["startFrame"]),
        ("watch_3a_walk", s_watch["startFrame"]),
        ("watch_3b_reverse", s_watch["startFrame"] + round(s_watch["durationFrames"] * 0.50)),
        ("deed_4a_macro", s_rev["startFrame"]),
        ("deed_4b_shock", s_rev["startFrame"] + round(s_rev["durationFrames"] * 0.52)),
        ("keeper_voice", scene_map["keeper_voice"]["startFrame"]),
        ("punchline", scene_map["punchline"]["startFrame"]),
    ]
    validate_min_shot_frames(planned_cuts, total_frames, min_frames=45)

    build_ep17_audio_assets(timeline_payload)
    print(
        json.dumps(
            {
                "narrationWav": str(AUDIO_OUT_DIR / "ep17_narration.wav"),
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
