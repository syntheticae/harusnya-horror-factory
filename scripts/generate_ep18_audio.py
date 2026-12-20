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
        "speaker": "nadia",
        "voice": "id-ID-GadisNeural",
        "rate": "+12%",
        "pitch": "-2Hz",
        "text": (
            "Di kawasan industri sepi, "
            "ada lowongan jaga gudang kosong dengan gaji dua puluh lima juta seminggu. "
            "Syaratnya cuma satu, jangan pernah membuka buku muatan jam dua pagi."
        ),
        "gapAfterMs": 180,
        "endHoldMs": 0,
        "crimsonWords": {"kosong", "jangan", "dua"},
        "goldWords": {"gaji", "lima", "juta", "seminggu"},
    },
    {
        "id": "prev_guard_warn",
        "speaker": "bagas",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+8%",
        "pitch": "-2Hz",
        "text": "Berhenti sekarang, Mbak. Gaji besar itu bukan upah kerja, tapi uang tutup mulut.",
        "gapAfterMs": 200,
        "endHoldMs": 0,
        "crimsonWords": {"berhenti", "bukan", "tutup", "mulut"},
        "goldWords": {"gaji", "besar", "upah"},
    },
    {
        "id": "dock_inspect",
        "speaker": "nadia",
        "voice": "id-ID-GadisNeural",
        "rate": "+12%",
        "pitch": "-2Hz",
        "text": (
            "Karena terdesak cicilan, aku tetap mengambil shift malam itu. "
            "Tepat jam dua pagi terdengar ketukan dari dalam kontainer besi, "
            "dan peti daftar muatan terbuka sendiri di depanku."
        ),
        "gapAfterMs": 200,
        "endHoldMs": 0,
        "crimsonWords": {"ketukan", "terbuka", "sendiri"},
        "goldWords": {"cicilan", "kontainer", "peti"},
    },
    {
        "id": "manifest_reveal",
        "speaker": "nadia",
        "voice": "id-ID-GadisNeural",
        "rate": "+11%",
        "pitch": "-3Hz",
        "text": (
            "Di lembar manifest itu tertulis bukan nama barang dagangan, "
            "melainkan polis asuransi jiwa tiga koma lima miliar "
            "atas nama setiap penjaga malam sebelumnya."
        ),
        "gapAfterMs": 200,
        "endHoldMs": 0,
        "crimsonWords": {"asuransi", "jiwa", "miliar"},
        "goldWords": {"manifest", "polis", "tiga", "lima"},
    },
    {
        "id": "boss_voice",
        "speaker": "boss",
        "voice": "en-AU-WilliamMultilingualNeural",
        "rate": "+3%",
        "pitch": "-8Hz",
        "text": "Gajimu sudah cair ke keluargamu, Neng. Mulai malam ini giliran namamu masuk daftar pengiriman.",
        "gapAfterMs": 220,
        "endHoldMs": 0,
        "crimsonWords": {"giliran", "namamu", "pengiriman"},
        "goldWords": {"gajimu", "cair", "keluargamu"},
    },
    {
        "id": "punchline",
        "speaker": "nadia",
        "voice": "id-ID-GadisNeural",
        "rate": "+10%",
        "pitch": "-4Hz",
        "text": (
            "Saat aku berlari ke gerbang depan, mandor itu sudah menghilang di balik kabut neon. "
            "Di papan absensi atas muncul namaku menyala merah, "
            "status klaim tiga setengah miliar sudah dicairkan."
        ),
        "gapAfterMs": 0,
        "endHoldMs": 750,
        "crimsonWords": {"menghilang", "merah", "klaim", "dicairkan"},
        "goldWords": {"papan", "namaku", "miliar"},
    },
]


def build_ep18_audio_assets(timeline: dict) -> None:
    dur_sec = float(timeline["totalDurationSec"])
    n = int(np.ceil(dur_sec * SAMPLE_RATE))
    t = np.arange(n, dtype=np.float64) / SAMPLE_RATE
    scenes = {s["id"]: s for s in timeline["scenes"]}

    dock_s = scenes["dock_inspect"]["startSec"]
    rev_s = scenes["manifest_reveal"]["startSec"]
    boss_s = scenes["boss_voice"]["startSec"]
    punch_s = scenes["punchline"]["startSec"]

    rng = np.random.default_rng(1818)

    # 1. Fluorescent Neon Buzz + Industrial Steel Dock Hum + D Minor Sub Pulse
    air_l = one_pole_lowpass(rng.normal(0.0, 0.24, n), 1200.0) - one_pole_lowpass(
        rng.normal(0.0, 0.24, n), 170.0
    )
    air_r = one_pole_lowpass(rng.normal(0.0, 0.24, n), 1200.0) - one_pole_lowpass(
        rng.normal(0.0, 0.24, n), 170.0
    )
    neon_hum = 0.042 * np.sin(2.0 * np.pi * 100.0 * t) + 0.022 * np.sin(2.0 * np.pi * 200.0 * t)
    drone = (
        0.29 * np.sin(2.0 * np.pi * 36.71 * t)  # D1
        + 0.17 * np.sin(2.0 * np.pi * 55.00 * t)  # A1
        + 0.08 * np.clip((t - dock_s) / 2.2, 0.2, 1.0) * np.sin(2.0 * np.pi * 103.83 * t)
    )

    pulse = np.zeros(n, dtype=np.float64)
    bt = dock_s + 0.25
    period = 60.0 / 86.0
    while bt < dur_sec - 0.85:
        idx = int(bt * SAMPLE_RATE)
        plen = min(int(0.18 * SAMPLE_RATE), n - idx)
        if plen > 0:
            pt = np.arange(plen, dtype=np.float64) / SAMPLE_RATE
            f_curve = 62.0 * np.exp(-pt / 0.032) + 33.0
            ph = 2.0 * np.pi * np.cumsum(f_curve) / SAMPLE_RATE
            thump = np.sin(ph) * np.exp(-pt / 0.056) * (1.0 - np.exp(-pt / 0.004))
            amp = 0.14 if bt < rev_s else (0.27 if bt < punch_s else 0.19)
            pulse[idx : idx + plen] += thump * amp
        bt += period

    left = air_l * 0.19 + neon_hum + drone + pulse
    right = air_r * 0.19 + neon_hum + drone + pulse

    for st, fr, dr, am, pn in [
        (dock_s + 0.35, 587.33, 1.8, 0.11, -0.22),
        (rev_s + 0.25, 440.00, 2.0, 0.15, 0.24),
        (boss_s + 0.15, 349.23, 1.9, 0.14, -0.20),
        (punch_s + 0.25, 293.66, 2.5, 0.16, 0.0),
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
    write_wav_stereo(AUDIO_OUT_DIR / "ep18_bgm.wav", left * norm, right * norm)

    # 2. Flickering Neon Ballast Buzz + Intro Sub Drop (1.7s)
    dur_n = 1.7
    nn = int(dur_n * SAMPLE_RATE)
    tn = np.arange(nn, dtype=np.float64) / SAMPLE_RATE
    buzz = (
        0.55 * np.sin(2.0 * np.pi * 100.0 * tn)
        + 0.35 * np.sin(2.0 * np.pi * 300.0 * tn)
        + one_pole_lowpass(rng.normal(0.0, 0.4, nn), 3400.0) * 0.25
    ) * (0.4 + 0.6 * ((np.sin(2.0 * np.pi * 14.0 * tn) > 0).astype(np.float64))) * np.exp(-tn / 0.9)
    si = int(0.55 * SAMPLE_RATE)
    ts = np.arange(nn - si, dtype=np.float64) / SAMPLE_RATE
    sub = np.sin(2.0 * np.pi * np.cumsum(35.0 + 62.0 * np.exp(-ts / 0.08)) / SAMPLE_RATE) * np.exp(-ts / 0.42)
    sig_n = buzz * 0.55
    sig_n[si:] += sub * 0.72
    sig_n = sig_n / max(np.max(np.abs(sig_n)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep18_neon_sfx.wav", sig_n, np.roll(sig_n, 22))

    # 3. Hollow Metallic Container Knocks (1.5s)
    dur_k = 1.5
    nk = int(dur_k * SAMPLE_RATE)
    sig_k = np.zeros(nk, dtype=np.float64)
    for st_k, amp_k in ((0.12, 0.82), (0.44, 0.95), (0.76, 1.0)):
        idx = int(st_k * SAMPLE_RATE)
        klen = min(int(0.28 * SAMPLE_RATE), nk - idx)
        tk = np.arange(klen, dtype=np.float64) / SAMPLE_RATE
        knock = (
            0.65 * np.sin(2.0 * np.pi * 135.0 * tk) * np.exp(-tk / 0.055)
            + 0.38 * np.sin(2.0 * np.pi * 285.0 * tk) * np.exp(-tk / 0.032)
        ) * (1.0 - np.exp(-tk / 0.002))
        sig_k[idx : idx + klen] += knock * amp_k
    sig_k = sig_k / max(np.max(np.abs(sig_k)), 1e-6) * 0.86
    write_wav_stereo(AUDIO_OUT_DIR / "ep18_knock_sfx.wav", sig_k, np.roll(sig_k, 24))

    # 4. Insurance Manifest Reveal Chord Swell (1.6s)
    dur_r = 1.6
    nr = int(dur_r * SAMPLE_RATE)
    tr = np.arange(nr, dtype=np.float64) / SAMPLE_RATE
    swell_env = np.clip(tr / 0.34, 0.0, 1.0) * np.exp(-np.maximum(0.0, tr - 0.80) / 0.36)
    chord = (
        0.46 * np.sin(2.0 * np.pi * 146.83 * tr)
        + 0.34 * np.sin(2.0 * np.pi * 207.65 * tr)
        + 0.24 * np.sin(2.0 * np.pi * 277.18 * tr)
    ) * swell_env
    sig_r = chord / max(np.max(np.abs(chord)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep18_reveal_sfx.wav", sig_r, np.roll(sig_r, 32))

    # 5. Motorized Iron Barrier Gate Clanking Shut (1.75s)
    dur_g = 1.75
    ng = int(dur_g * SAMPLE_RATE)
    tg = np.arange(ng, dtype=np.float64) / SAMPLE_RATE
    motor = (0.45 * np.sin(2.0 * np.pi * 118.0 * tg) + one_pole_lowpass(rng.normal(0.0, 0.6, ng), 1600.0) * 0.35)
    motor *= np.clip(tg / 0.14, 0.0, 1.0) * np.exp(-np.maximum(0.0, tg - 1.12) / 0.22)
    clank_i = int(1.22 * SAMPLE_RATE)
    tcl = np.arange(ng - clank_i, dtype=np.float64) / SAMPLE_RATE
    clank = np.sin(2.0 * np.pi * np.cumsum(42.0 + 74.0 * np.exp(-tcl / 0.05)) / SAMPLE_RATE) * np.exp(-tcl / 0.19)
    sig_g = motor * 0.52
    sig_g[clank_i:] += clank * 0.90
    sig_g = sig_g / max(np.max(np.abs(sig_g)), 1e-6) * 0.86
    write_wav_stereo(AUDIO_OUT_DIR / "ep18_gate_sfx.wav", sig_g, np.roll(sig_g, 20))


async def main() -> None:
    timeline_payload = await generate_narration_and_timeline(
        "ep18", SCENES, AUDIO_OUT_DIR, DATA_OUT_DIR
    )
    scene_map = {s["id"]: s for s in timeline_payload["scenes"]}
    total_frames = int(timeline_payload["totalFrames"])

    s_hook = scene_map["hook"]
    s_dock = scene_map["dock_inspect"]
    s_rev = scene_map["manifest_reveal"]
    planned_cuts = [
        ("hook_dock", s_hook["startFrame"]),
        ("hook_board", s_hook["startFrame"] + round(s_hook["durationFrames"] * 0.48)),
        ("prev_guard_warn", scene_map["prev_guard_warn"]["startFrame"]),
        ("dock_3a_walk", s_dock["startFrame"]),
        ("dock_3b_manifest", s_dock["startFrame"] + round(s_dock["durationFrames"] * 0.50)),
        ("deed_4a_macro", s_rev["startFrame"]),
        ("deed_4b_shock", s_rev["startFrame"] + round(s_rev["durationFrames"] * 0.52)),
        ("boss_voice", scene_map["boss_voice"]["startFrame"]),
        ("punchline", scene_map["punchline"]["startFrame"]),
    ]
    validate_min_shot_frames(planned_cuts, total_frames, min_frames=45)

    build_ep18_audio_assets(timeline_payload)
    print(
        json.dumps(
            {
                "narrationWav": str(AUDIO_OUT_DIR / "ep18_narration.wav"),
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
