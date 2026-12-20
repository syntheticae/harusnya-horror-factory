import asyncio
import json
from pathlib import Path

import numpy as np

from audio_engine import (
    SAMPLE_RATE,
    add_music_box_note,
    generate_narration_and_timeline,
    one_pole_lowpass,
    write_wav_stereo,
)

ROOT_DIR = Path(__file__).resolve().parent.parent
AUDIO_OUT_DIR = ROOT_DIR / "public" / "audio"
DATA_OUT_DIR = ROOT_DIR / "src" / "data"

SCENES = [
    {
        "id": "hook",
        "text": "Jam sebelas malam... emas batangan dua puluh lima gram baru dibeli. Tapi saat didekatkan ke magnet... batang emas itu melompat menempel sendiri.",
        "gapAfterMs": 260,
        "endHoldMs": 0,
        "crimsonWords": {"sebelas", "malam", "magnet", "melompat", "menempel", "sendiri"},
        "goldWords": {"emas", "batangan", "lima", "gram"},
    },
    {
        "id": "horror_cutaway",
        "text": "Bukan emas berpenghuni. Di balik lapisan kuning mengilap setipis rambut... tersembunyi inti besi murahan yang dicetak di ruang gelap.",
        "gapAfterMs": 320,
        "endHoldMs": 0,
        "crimsonWords": {"berpenghuni", "inti", "besi", "murahan", "gelap"},
        "goldWords": {"emas", "lapisan", "kuning", "mengilap", "dicetak"},
    },
    {
        "id": "escalation",
        "text": "Hendra tergiur iklan emas butuh uang cepat... sepuluh juta di bawah harga pasar. Penjualnya memberi kemasan segel utuh dan kode QR yang tampak resmi.",
        "gapAfterMs": 340,
        "endHoldMs": 0,
        "crimsonWords": {"tergiur", "cepat", "bawah", "resmi"},
        "goldWords": {"hendra", "emas", "sepuluh", "juta", "segel", "qr"},
    },
    {
        "id": "forensic_reveal",
        "text": "Saat diperiksa ulang... kode QR mengarah ke situs palsu. Dan saat segel dibelah... emas empat puluh dua juta itu cuma besi berlapis tipis.",
        "gapAfterMs": 380,
        "endHoldMs": 0,
        "crimsonWords": {"palsu", "dibelah", "empat", "dua", "juta", "besi"},
        "goldWords": {"qr", "situs", "segel", "emas", "tipis"},
    },
    {
        "id": "dark_finance",
        "text": "Ini modus emas batangan palsu. Diskon sepuluh juta bukan rezeki... melainkan umpan menukar tabunganmu dengan sepotong besi.",
        "gapAfterMs": 400,
        "endHoldMs": 0,
        "crimsonWords": {"modus", "palsu", "umpan", "menukar", "besi"},
        "goldWords": {"emas", "diskon", "sepuluh", "juta", "tabunganmu"},
    },
    {
        "id": "punchline",
        "text": "Beli emas selalu uji keaslian di butik resmi... bukan dari situs QR penjual. Emas asli tidak menempel magnet... dan tidak dijual terlalu murah.",
        "gapAfterMs": 0,
        "endHoldMs": 1150,
        "crimsonWords": {"palsu", "magnet", "murah", "bukan"},
        "goldWords": {"emas", "uji", "butik", "resmi", "asli"},
    },
]


def build_ep08_audio_assets(timeline: dict) -> None:
    dur_sec = float(timeline["totalDurationSec"])
    n = int(np.ceil(dur_sec * SAMPLE_RATE))
    t = np.arange(n, dtype=np.float64) / SAMPLE_RATE
    scenes = {s["id"]: s for s in timeline["scenes"]}

    cut_s = scenes["horror_cutaway"]["startSec"]
    esc_s = scenes["escalation"]["startSec"]
    rev_s = scenes["forensic_reveal"]["startSec"]
    fin_s = scenes["dark_finance"]["startSec"]
    punch_s = scenes["punchline"]["startSec"]

    rng = np.random.default_rng(808)

    # 1. BGM: Midnight Velvet-Room Forge Drone + Metallic Overtones + Heavy Tension Pulse
    lfo1 = 0.5 + 0.5 * np.sin(2.0 * np.pi * 0.13 * t)
    lfo2 = 0.5 + 0.5 * np.sin(2.0 * np.pi * 0.22 * t + 0.6)

    drone = (
        0.35 * np.sin(2.0 * np.pi * 38.89 * t)  # Eb1
        + 0.18 * np.sin(2.0 * np.pi * 77.78 * t)
        + 0.12 * np.sin(2.0 * np.pi * 58.27 * t)  # Bb1
    )
    pad_l = drone + 0.08 * lfo1 * np.sin(2.0 * np.pi * 116.54 * t)
    pad_r = drone + 0.08 * lfo1 * np.sin(2.0 * np.pi * 117.12 * t + 0.35)

    horror_mask = np.where((t >= cut_s - 0.3) & (t <= esc_s + 0.5), 1.0, 0.24)
    tension_mask = np.clip((t - (rev_s - 0.8)) / 2.2, 0.0, 1.0)
    shimmer = (
        0.075 * horror_mask * np.sin(2.0 * np.pi * 174.61 * t)
        + 0.075 * tension_mask * np.sin(2.0 * np.pi * 155.56 * t)
    )
    pad_l += shimmer * lfo2
    pad_r += shimmer * (1.0 - lfo2)

    beat_period = 60.0 / 106.0
    pulse = np.zeros(n, dtype=np.float64)
    bt = 0.42
    while bt < dur_sec - 1.2:
        idx = int(bt * SAMPLE_RATE)
        plen = min(int(0.19 * SAMPLE_RATE), n - idx)
        if plen > 0:
            pt = np.arange(plen, dtype=np.float64) / SAMPLE_RATE
            f_inst = 70.0 * np.exp(-pt / 0.038) + 34.0
            phase = 2.0 * np.pi * np.cumsum(f_inst) / SAMPLE_RATE
            thump = np.sin(phase) * np.exp(-pt / 0.058) * (1.0 - np.exp(-pt / 0.004))
            scale = 0.15 if bt < cut_s else (0.21 if bt < rev_s else (0.31 if bt < punch_s else 0.18))
            pulse[idx : idx + plen] += thump * scale
        bt += beat_period

    left = pad_l + pulse
    right = pad_r + pulse

    chimes = [
        (cut_s + 0.22, 622.25, 1.9, 0.17, -0.28),
        (cut_s + 0.98, 659.25, 2.0, 0.18, 0.28),
        (cut_s + 1.82, 466.16, 2.0, 0.17, -0.24),
        (cut_s + 2.75, 493.88, 2.1, 0.16, 0.24),
        (esc_s + 1.0, 311.13, 2.0, 0.14, -0.22),
        (esc_s + 3.5, 329.63, 2.0, 0.14, 0.24),
        (rev_s + 0.6, 277.18, 2.2, 0.16, -0.24),
        (rev_s + 3.1, 293.66, 2.2, 0.17, 0.24),
        (fin_s + 1.1, 233.08, 2.3, 0.15, -0.20),
        (fin_s + 3.6, 311.13, 2.2, 0.15, 0.22),
        (punch_s + 0.18, 622.25, 2.4, 0.16, 0.0),
    ]
    for st, fr, dr, am, pn in chimes:
        add_music_box_note(left, right, st, fr, dr, am, pn, detune_hz=1.8)

    env = np.ones(n, dtype=np.float64)
    fade_in_n = int(0.28 * SAMPLE_RATE)
    env[:fade_in_n] = np.linspace(0.25, 1.0, fade_in_n)

    drop_start = int(max(0.0, punch_s - 0.50) * SAMPLE_RATE)
    drop_mid = int(punch_s * SAMPLE_RATE)
    drop_rec = int(min(dur_sec, punch_s + 0.30) * SAMPLE_RATE)
    if drop_start < drop_mid < drop_rec <= n:
        env[drop_start:drop_mid] *= np.linspace(1.0, 0.08, drop_mid - drop_start)
        env[drop_mid:drop_rec] *= np.linspace(0.08, 0.85, drop_rec - drop_mid)

    fade_out_n = int(0.85 * SAMPLE_RATE)
    env[-fade_out_n:] *= np.linspace(1.0, 0.0, fade_out_n)

    left *= env
    right *= env
    peak = max(np.max(np.abs(left)), np.max(np.abs(right)), 1e-6)
    norm = 0.65 / peak
    write_wav_stereo(AUDIO_OUT_DIR / "ep08_bgm.wav", left * norm, right * norm)

    # 2. SFX: Metallic Magnetic Snap-Clack + 920/1840 Hz Ring + Sub-Drop (1.25s)
    dur_s1 = 1.25
    n1 = int(dur_s1 * SAMPLE_RATE)
    t1 = np.arange(n1, dtype=np.float64) / SAMPLE_RATE
    sig1 = np.zeros(n1, dtype=np.float64)
    si = int(0.18 * SAMPLE_RATE)
    ts = t1[si:] - 0.18
    clack = (one_pole_lowpass(rng.normal(0.0, 0.85, len(ts)), 3800.0) - one_pole_lowpass(rng.normal(0.0, 0.8, len(ts)), 600.0)) * np.exp(-ts / 0.015)
    ring = (0.48 * np.sin(2.0 * np.pi * 920.0 * ts) + 0.28 * np.sin(2.0 * np.pi * 1840.0 * ts)) * np.exp(-ts / 0.28)
    sub1 = np.sin(2.0 * np.pi * np.cumsum(36.0 + 82.0 * np.exp(-ts / 0.055)) / SAMPLE_RATE) * np.exp(-ts / 0.38)
    sig1[si:] += clack * 0.62 + ring * 0.50 + sub1 * 0.90
    sig1 = sig1 / max(np.max(np.abs(sig1)), 1e-6) * 0.88
    write_wav_stereo(AUDIO_OUT_DIR / "ep08_hook_stinger.wav", sig1, np.roll(sig1, 16))

    # 3. SFX: Gold Foil Rip/Crack + Iron Grind + Forge Sub-Rumble (2.15s)
    dur_s2 = 2.15
    n2 = int(dur_s2 * SAMPLE_RATE)
    t2 = np.arange(n2, dtype=np.float64) / SAMPLE_RATE
    foil_crk = (one_pole_lowpass(rng.normal(0.0, 0.72, n2), 3400.0) - one_pole_lowpass(rng.normal(0.0, 0.68, n2), 880.0)) * np.exp(-t2 / 0.42)
    grind_env = np.clip((t2 - 0.28) / 0.40, 0.0, 1.0) * np.exp(-np.maximum(0.0, t2 - 1.35) / 0.35)
    grind = np.sign(np.sin(2.0 * np.pi * (95.0 + 25.0 * np.sin(2.0 * np.pi * 3.0 * t2)) * t2)) * 0.16
    grind_filt = one_pole_lowpass(grind + rng.normal(0.0, 0.35, n2), 680.0) * grind_env
    rumble = np.sin(2.0 * np.pi * 44.0 * t2) * grind_env * 0.55
    sig2 = foil_crk * 0.45 + grind_filt * 0.75 + rumble
    sig2 = sig2 / max(np.max(np.abs(sig2)), 1e-6) * 0.86
    write_wav_stereo(AUDIO_OUT_DIR / "ep08_cutaway_sfx.wav", sig2, np.roll(sig2, 130))

    # 4. SFX: Blister Shell Crack + Sharp Magnetic Iron Clank (1.75s)
    dur_s3 = 1.75
    n3 = int(dur_s3 * SAMPLE_RATE)
    t3 = np.arange(n3, dtype=np.float64) / SAMPLE_RATE
    sig3 = np.zeros(n3, dtype=np.float64)
    ci = int(0.08 * SAMPLE_RATE)
    tc = t3[ci:] - 0.08
    snap = one_pole_lowpass(rng.normal(0.0, 0.8, len(tc)), 4200.0) * np.exp(-tc / 0.014)
    sig3[ci:] += snap * 0.55
    ki = int(0.55 * SAMPLE_RATE)
    tk = t3[ki:] - 0.55
    clank = (0.50 * np.sin(2.0 * np.pi * 680.0 * tk) + 0.32 * np.sin(2.0 * np.pi * 1390.0 * tk)) * np.exp(-tk / 0.22)
    drop3 = np.sin(2.0 * np.pi * np.cumsum(35.0 + 70.0 * np.exp(-tk / 0.07)) / SAMPLE_RATE) * np.exp(-tk / 0.45)
    sig3[ki:] += clank * 0.58 + drop3 * 0.90
    sig3 = sig3 / max(np.max(np.abs(sig3)), 1e-6) * 0.88
    write_wav_stereo(AUDIO_OUT_DIR / "ep08_sfx_crack.wav", sig3, np.roll(sig3, 20))


async def main() -> None:
    timeline_payload = await generate_narration_and_timeline(
        "ep08", SCENES, AUDIO_OUT_DIR, DATA_OUT_DIR
    )
    build_ep08_audio_assets(timeline_payload)
    print(
        json.dumps(
            {
                "narrationWav": str(AUDIO_OUT_DIR / "ep08_narration.wav"),
                "totalDurationSec": timeline_payload["totalDurationSec"],
                "totalFrames": timeline_payload["totalFrames"],
                "scenes": timeline_payload["scenes"],
            },
            indent=2,
        )
    )


if __name__ == "__main__":
    asyncio.run(main())
