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
        "rate": "+12%",
        "pitch": "-2Hz",
        "text": (
            "Di pinggir desa berkabut, "
            "sebidang tanah seluas seribu meter dijual cuma empat puluh juta. "
            "Padahal harga pasar di sebelahnya sudah tembus dua miliar."
        ),
        "gapAfterMs": 180,
        "endHoldMs": 0,
        "crimsonWords": {"berkabut", "empat", "puluh"},
        "goldWords": {"seribu", "juta", "dua", "miliar"},
    },
    {
        "id": "broker_pitch",
        "speaker": "broker",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+7%",
        "pitch": "-2Hz",
        "text": "Ambil malam ini, Mbak. Besok pagi harganya naik tiga kali lipat.",
        "gapAfterMs": 200,
        "endHoldMs": 0,
        "crimsonWords": {"malam", "naik"},
        "goldWords": {"tiga", "lipat"},
    },
    {
        "id": "marker_inspect",
        "speaker": "sari",
        "voice": "id-ID-GadisNeural",
        "rate": "+12%",
        "pitch": "-2Hz",
        "text": (
            "Aku menyorotkan senter ke barisan patok beton di tengah lahan. "
            "Makin dekat, bentuknya bukan patok batas tanah, "
            "melainkan deretan batu nisan tua."
        ),
        "gapAfterMs": 200,
        "endHoldMs": 0,
        "crimsonWords": {"bukan", "batu", "nisan"},
        "goldWords": {"senter", "patok", "beton"},
    },
    {
        "id": "deed_reveal",
        "speaker": "sari",
        "voice": "id-ID-GadisNeural",
        "rate": "+10%",
        "pitch": "-3Hz",
        "text": (
            "Di buku riwayat kavling, tanah ini sudah berpindah tangan enam kali dalam setahun. "
            "Harganya selalu empat puluh juta, "
            "dan setiap pembeli selalu balik menjualnya di hari ketujuh."
        ),
        "gapAfterMs": 200,
        "endHoldMs": 0,
        "crimsonWords": {"enam", "menjualnya", "ketujuh"},
        "goldWords": {"riwayat", "kavling", "empat", "juta"},
    },
    {
        "id": "elder_warning",
        "speaker": "hendra",
        "voice": "en-AU-WilliamMultilingualNeural",
        "rate": "+2%",
        "pitch": "-8Hz",
        "text": "Jangan tanda tangan, Neng. Di sini bukan tanah yang kamu beli, tapi giliran namamu di patok berikutnya.",
        "gapAfterMs": 220,
        "endHoldMs": 0,
        "crimsonWords": {"jangan", "giliran", "namamu"},
        "goldWords": {"tanah", "patok"},
    },
    {
        "id": "punchline",
        "speaker": "sari",
        "voice": "id-ID-GadisNeural",
        "rate": "+10%",
        "pitch": "-4Hz",
        "text": (
            "Waktu aku berbalik, calo tadi sudah menghilang di balik kabut. "
            "Dan di batu paling ujung yang masih kosong, "
            "namaku baru saja terpahat bersama tulisan hari pertama."
        ),
        "gapAfterMs": 0,
        "endHoldMs": 750,
        "crimsonWords": {"menghilang", "terpahat", "pertama"},
        "goldWords": {"namaku", "batu", "hari"},
    },
]


def build_ep16_audio_assets(timeline: dict) -> None:
    dur_sec = float(timeline["totalDurationSec"])
    n = int(np.ceil(dur_sec * SAMPLE_RATE))
    t = np.arange(n, dtype=np.float64) / SAMPLE_RATE
    scenes = {s["id"]: s for s in timeline["scenes"]}

    insp_s = scenes["marker_inspect"]["startSec"]
    rev_s = scenes["deed_reveal"]["startSec"]
    elder_s = scenes["elder_warning"]["startSec"]
    punch_s = scenes["punchline"]["startSec"]

    rng = np.random.default_rng(1640)

    # 1. Moonlight Fog Plot: Cold Wind Ambience + Low C Minor Pad + Hollow Bell Pulse
    wind_l = one_pole_lowpass(rng.normal(0.0, 0.35, n), 680.0) - one_pole_lowpass(
        rng.normal(0.0, 0.35, n), 130.0
    )
    wind_r = one_pole_lowpass(rng.normal(0.0, 0.35, n), 680.0) - one_pole_lowpass(
        rng.normal(0.0, 0.35, n), 130.0
    )
    gust = 0.42 + 0.32 * np.sin(2.0 * np.pi * 0.14 * t) + 0.18 * np.sin(2.0 * np.pi * 0.31 * t)

    drone = (
        0.28 * np.sin(2.0 * np.pi * 32.70 * t)  # C1
        + 0.16 * np.sin(2.0 * np.pi * 49.00 * t)  # G1
        + 0.08 * np.clip((t - insp_s) / 2.2, 0.2, 1.0) * np.sin(2.0 * np.pi * 92.50 * t)  # F#2 dissonance
    )

    pulse = np.zeros(n, dtype=np.float64)
    bt = insp_s + 0.3
    period = 60.0 / 84.0
    while bt < dur_sec - 0.9:
        idx = int(bt * SAMPLE_RATE)
        plen = min(int(0.18 * SAMPLE_RATE), n - idx)
        if plen > 0:
            pt = np.arange(plen, dtype=np.float64) / SAMPLE_RATE
            f_curve = 58.0 * np.exp(-pt / 0.034) + 31.0
            ph = 2.0 * np.pi * np.cumsum(f_curve) / SAMPLE_RATE
            thump = np.sin(ph) * np.exp(-pt / 0.06) * (1.0 - np.exp(-pt / 0.004))
            amp = 0.14 if bt < rev_s else (0.25 if bt < punch_s else 0.18)
            pulse[idx : idx + plen] += thump * amp
        bt += period

    left = wind_l * gust * 0.28 + drone + pulse
    right = wind_r * gust * 0.28 + drone + pulse

    for st, fr, dr, am, pn in [
        (insp_s + 0.4, 523.25, 2.0, 0.11, -0.24),
        (rev_s + 0.3, 392.00, 2.2, 0.14, 0.22),
        (elder_s + 0.2, 369.99, 2.1, 0.13, -0.18),
        (punch_s + 0.3, 261.63, 2.6, 0.16, 0.0),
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
    fout = int(0.80 * SAMPLE_RATE)
    env[-fout:] *= np.linspace(1.0, 0.0, fout)

    left *= env
    right *= env
    norm = 0.65 / max(np.max(np.abs(left)), np.max(np.abs(right)), 1e-6)
    write_wav_stereo(AUDIO_OUT_DIR / "ep16_bgm.wav", left * norm, right * norm)

    # 2. Night Fog Wind Sweep + Sub Sting (1.75s)
    dur_w = 1.75
    nw = int(dur_w * SAMPLE_RATE)
    tw = np.arange(nw, dtype=np.float64) / SAMPLE_RATE
    whoosh = one_pole_lowpass(rng.normal(0.0, 1.0, nw), 1400.0) - one_pole_lowpass(
        rng.normal(0.0, 1.0, nw), 190.0
    )
    whoosh *= np.clip(tw / 0.25, 0.0, 1.0) * np.exp(-np.maximum(0.0, tw - 0.55) / 0.38)
    si = int(0.45 * SAMPLE_RATE)
    ts = np.arange(nw - si, dtype=np.float64) / SAMPLE_RATE
    sub = np.sin(2.0 * np.pi * np.cumsum(34.0 + 56.0 * np.exp(-ts / 0.09)) / SAMPLE_RATE) * np.exp(
        -ts / 0.44
    )
    sig_w = whoosh * 0.52
    sig_w[si:] += sub * 0.72
    sig_w = sig_w / max(np.max(np.abs(sig_w)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep16_wind_sfx.wav", sig_w, np.roll(sig_w, 26))

    # 3. Deed Reveal Cold Chord (1.65s)
    dur_r = 1.65
    nr = int(dur_r * SAMPLE_RATE)
    tr = np.arange(nr, dtype=np.float64) / SAMPLE_RATE
    swell_env = np.clip(tr / 0.36, 0.0, 1.0) * np.exp(-np.maximum(0.0, tr - 0.85) / 0.36)
    chord = (
        0.46 * np.sin(2.0 * np.pi * 130.81 * tr)
        + 0.34 * np.sin(2.0 * np.pi * 185.00 * tr)
        + 0.24 * np.sin(2.0 * np.pi * 246.94 * tr)
    ) * swell_env
    sig_r = chord / max(np.max(np.abs(chord)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep16_reveal_sfx.wav", sig_r, np.roll(sig_r, 34))

    # 4. Sharp Stone Chisel Scrape Etch for Carved Name Reveal (1.5s)
    dur_ch = 1.5
    nch = int(dur_ch * SAMPLE_RATE)
    tch = np.arange(nch, dtype=np.float64) / SAMPLE_RATE
    sig_ch = np.zeros(nch, dtype=np.float64)
    for st_c, f_base in ((0.08, 1380.0), (0.34, 1540.0), (0.60, 1720.0)):
        idx = int(st_c * SAMPLE_RATE)
        clen = min(int(0.22 * SAMPLE_RATE), nch - idx)
        tc = np.arange(clen, dtype=np.float64) / SAMPLE_RATE
        scrape = (
            one_pole_lowpass(rng.normal(0.0, 1.0, clen), 4200.0)
            - one_pole_lowpass(rng.normal(0.0, 1.0, clen), 1100.0)
        ) * 0.55 + 0.42 * np.sin(2.0 * np.pi * f_base * tc)
        scrape *= np.exp(-tc / 0.075) * (1.0 - np.exp(-tc / 0.002))
        sig_ch[idx : idx + clen] += scrape
    sig_ch = sig_ch / max(np.max(np.abs(sig_ch)), 1e-6) * 0.82
    write_wav_stereo(AUDIO_OUT_DIR / "ep16_chisel_sfx.wav", sig_ch, np.roll(sig_ch, 18))


async def main() -> None:
    timeline_payload = await generate_narration_and_timeline(
        "ep16", SCENES, AUDIO_OUT_DIR, DATA_OUT_DIR
    )
    scene_map = {s["id"]: s for s in timeline_payload["scenes"]}
    total_frames = int(timeline_payload["totalFrames"])

    s_hook = scene_map["hook"]
    s_insp = scene_map["marker_inspect"]
    s_rev = scene_map["deed_reveal"]
    planned_cuts = [
        ("hook_sign", s_hook["startFrame"]),
        ("hook_walk", s_hook["startFrame"] + round(s_hook["durationFrames"] * 0.48)),
        ("broker_pitch", scene_map["broker_pitch"]["startFrame"]),
        ("inspect_3a_walk", s_insp["startFrame"]),
        ("inspect_3b_stone", s_insp["startFrame"] + round(s_insp["durationFrames"] * 0.50)),
        ("deed_4a_macro", s_rev["startFrame"]),
        ("deed_4b_shock", s_rev["startFrame"] + round(s_rev["durationFrames"] * 0.52)),
        ("elder_warning", scene_map["elder_warning"]["startFrame"]),
        ("punchline", scene_map["punchline"]["startFrame"]),
    ]
    validate_min_shot_frames(planned_cuts, total_frames, min_frames=45)

    build_ep16_audio_assets(timeline_payload)
    print(
        json.dumps(
            {
                "narrationWav": str(AUDIO_OUT_DIR / "ep16_narration.wav"),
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
