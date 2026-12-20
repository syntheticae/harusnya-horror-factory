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
        "text": "Jam dua pagi di ATM sepi... kartu lo mendadak tertelan mesin. Lampu kedip... lalu muncul bayangan di balik kaca.",
        "gapAfterMs": 260,
        "endHoldMs": 0,
        "crimsonWords": {"dua", "pagi", "tertelan", "bayangan", "kaca"},
        "goldWords": {"atm", "kartu", "lampu"},
    },
    {
        "id": "horror_cutaway",
        "text": "Sosok itu diam menatap dari luar. Sementara di atas tanganmu... satu titik merah kecil berkedip dingin dalam gelap.",
        "gapAfterMs": 320,
        "endHoldMs": 0,
        "crimsonWords": {"sosok", "menatap", "merah", "berkedip", "gelap"},
        "goldWords": {"diam", "luar", "tanganmu", "dingin"},
    },
    {
        "id": "escalation",
        "text": "Bagas panik. Pria asing mengetuk kaca, menunjuk stiker call center di mesin. Bagas langsung menelepon... lalu tanpa sadar menyebut PIN.",
        "gapAfterMs": 340,
        "endHoldMs": 0,
        "crimsonWords": {"panik", "asing", "stiker", "menyebut", "pin"},
        "goldWords": {"bagas", "kaca", "call", "center"},
    },
    {
        "id": "forensic_reveal",
        "text": "Empat menit kemudian... saldo tiga puluh delapan juta ludes. Ternyata slot itu dipasangi alat ganjal... dan stiker nomor penipu.",
        "gapAfterMs": 380,
        "endHoldMs": 0,
        "crimsonWords": {"delapan", "juta", "ludes", "ganjal", "penipu"},
        "goldWords": {"empat", "menit", "saldo", "stiker"},
    },
    {
        "id": "dark_finance",
        "text": "Ini modus ganjal ATM dan kamera mikro. Modal pelaku tiga ratus lima puluh ribu... menguras tabungan seumur hidup.",
        "gapAfterMs": 400,
        "endHoldMs": 0,
        "crimsonWords": {"modus", "ganjal", "kamera", "mikro", "menguras"},
        "goldWords": {"atm", "modal", "pelaku", "tabungan"},
    },
    {
        "id": "punchline",
        "text": "Kartu tertelan? Blokir lewat aplikasi resmi, abaikan stiker tempelan. Yang mengintip... bukan hantu.",
        "gapAfterMs": 0,
        "endHoldMs": 1150,
        "crimsonWords": {"tertelan", "mengintip", "hantu"},
        "goldWords": {"blokir", "aplikasi", "resmi", "abaikan"},
    },
]


def build_ep05_audio_assets(timeline: dict) -> None:
    dur_sec = float(timeline["totalDurationSec"])
    n = int(np.ceil(dur_sec * SAMPLE_RATE))
    t = np.arange(n, dtype=np.float64) / SAMPLE_RATE
    scenes = {s["id"]: s for s in timeline["scenes"]}

    cut_s = scenes["horror_cutaway"]["startSec"]
    esc_s = scenes["escalation"]["startSec"]
    rev_s = scenes["forensic_reveal"]["startSec"]
    fin_s = scenes["dark_finance"]["startSec"]
    punch_s = scenes["punchline"]["startSec"]

    rng = np.random.default_rng(505)

    # 1. BGM: Cold ATM Fluorescent Hum + Deep Midnight Sub-Drone + Mechanical Pulse
    lfo1 = 0.5 + 0.5 * np.sin(2.0 * np.pi * 0.14 * t)
    lfo2 = 0.5 + 0.5 * np.sin(2.0 * np.pi * 0.23 * t + 0.8)

    # Deep D#1 (38.89 Hz) + A#1 (58.27 Hz) + subtle fluorescent 100 Hz booth hum
    drone = (
        0.34 * np.sin(2.0 * np.pi * 38.89 * t)
        + 0.18 * np.sin(2.0 * np.pi * 77.78 * t)
        + 0.12 * np.sin(2.0 * np.pi * 58.27 * t)
    )
    neon_hum = 0.032 * np.sin(2.0 * np.pi * 100.0 * t) + 0.018 * np.sin(2.0 * np.pi * 200.0 * t)
    pad_l = drone + neon_hum + 0.09 * lfo1 * np.sin(2.0 * np.pi * 116.54 * t)
    pad_r = drone + neon_hum + 0.09 * lfo1 * np.sin(2.0 * np.pi * 117.10 * t + 0.4)

    horror_mask = np.where((t >= cut_s - 0.35) & (t <= esc_s + 0.55), 1.0, 0.25)
    tension_mask = np.clip((t - (rev_s - 0.8)) / 2.2, 0.0, 1.0)
    shimmer = (
        0.08 * horror_mask * np.sin(2.0 * np.pi * 164.81 * t)
        + 0.08 * tension_mask * np.sin(2.0 * np.pi * 155.56 * t)
    )
    pad_l += shimmer * lfo2
    pad_r += shimmer * (1.0 - lfo2)

    beat_period = 60.0 / 104.0
    pulse = np.zeros(n, dtype=np.float64)
    bt = 0.45
    while bt < dur_sec - 1.2:
        idx = int(bt * SAMPLE_RATE)
        plen = min(int(0.18 * SAMPLE_RATE), n - idx)
        if plen > 0:
            pt = np.arange(plen, dtype=np.float64) / SAMPLE_RATE
            f_inst = 68.0 * np.exp(-pt / 0.038) + 34.0
            phase = 2.0 * np.pi * np.cumsum(f_inst) / SAMPLE_RATE
            thump = np.sin(phase) * np.exp(-pt / 0.058) * (1.0 - np.exp(-pt / 0.004))
            scale = 0.14 if bt < cut_s else (0.18 if bt < rev_s else (0.28 if bt < punch_s else 0.16))
            pulse[idx : idx + plen] += thump * scale
        bt += beat_period

    left = pad_l + pulse
    right = pad_r + pulse

    chimes = [
        (cut_s + 0.18, 659.25, 1.8, 0.18, -0.30),
        (cut_s + 0.95, 622.25, 1.9, 0.19, 0.30),
        (cut_s + 1.80, 554.37, 2.0, 0.17, -0.25),
        (cut_s + 2.75, 466.16, 2.1, 0.16, 0.25),
        (esc_s + 1.1, 311.13, 2.0, 0.14, -0.22),
        (esc_s + 3.4, 329.63, 2.0, 0.15, 0.24),
        (rev_s + 0.6, 277.18, 2.2, 0.16, -0.24),
        (rev_s + 3.1, 293.66, 2.2, 0.17, 0.24),
        (fin_s + 1.2, 246.94, 2.3, 0.15, -0.20),
        (fin_s + 3.7, 311.13, 2.2, 0.15, 0.22),
        (punch_s + 0.20, 622.25, 2.4, 0.16, 0.0),
    ]
    for st, fr, dr, am, pn in chimes:
        add_music_box_note(left, right, st, fr, dr, am, pn, detune_hz=1.8)

    rain = one_pole_lowpass(rng.normal(0.0, 0.028, n), 780.0)
    rain_env = np.where((t < esc_s + 0.4) | ((t > rev_s) & (t < fin_s)), 1.0, 0.28)
    left += rain * rain_env
    right += np.roll(rain, 260) * rain_env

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
    write_wav_stereo(AUDIO_OUT_DIR / "ep05_bgm.wav", left * norm, right * norm)

    # 2. SFX: Card Jam Whir + ATM Error Double-Beep + Flicker Zap (1.3s)
    dur_s1 = 1.30
    n1 = int(dur_s1 * SAMPLE_RATE)
    t1 = np.arange(n1, dtype=np.float64) / SAMPLE_RATE
    whir_mask = (t1 >= 0.02) & (t1 <= 0.28)
    whir = whir_mask * (0.28 * np.sin(2.0 * np.pi * (240.0 - 110.0 * t1) * t1) + 0.14 * one_pole_lowpass(rng.normal(0.0, 0.6, n1), 950.0))
    sig1 = whir.copy()
    for bt_err in (0.34, 0.52):
        bi = int(bt_err * SAMPLE_RATE)
        blen = min(int(0.11 * SAMPLE_RATE), n1 - bi)
        tl = np.arange(blen, dtype=np.float64) / SAMPLE_RATE
        sig1[bi : bi + blen] += 0.45 * np.sin(2.0 * np.pi * 880.0 * tl) * np.exp(-tl / 0.07)
    zap_i = int(0.72 * SAMPLE_RATE)
    tz = t1[zap_i:] - 0.72
    zap_noise = one_pole_lowpass(rng.normal(0.0, 0.65, n1 - zap_i), 1800.0) * np.exp(-tz / 0.04)
    sub1 = np.sin(2.0 * np.pi * np.cumsum(38.0 + 70.0 * np.exp(-tz / 0.06)) / SAMPLE_RATE) * np.exp(-tz / 0.35)
    sig1[zap_i:] += zap_noise * 0.45 + sub1 * 0.85
    sig1 = sig1 / max(np.max(np.abs(sig1)), 1e-6) * 0.86
    write_wav_stereo(AUDIO_OUT_DIR / "ep05_sfx_atm_swallow.wav", sig1, np.roll(sig1, 16))

    # 3. SFX: 3 Wet Glass Taps + Cold Pinhole Lens Whine (2.1s)
    dur_s2 = 2.10
    n2 = int(dur_s2 * SAMPLE_RATE)
    t2 = np.arange(n2, dtype=np.float64) / SAMPLE_RATE
    sig2 = np.zeros(n2, dtype=np.float64)
    for gt in (0.14, 0.56, 0.98):
        gi = int(gt * SAMPLE_RATE)
        glen = min(int(0.22 * SAMPLE_RATE), n2 - gi)
        gtl = np.arange(glen, dtype=np.float64) / SAMPLE_RATE
        glass_ping = (0.55 * np.sin(2.0 * np.pi * 1240.0 * gtl) + 0.45 * np.sin(2.0 * np.pi * 320.0 * gtl)) * np.exp(-gtl / 0.042)
        tap_n = one_pole_lowpass(rng.normal(0.0, 0.55, glen), 2400.0) * np.exp(-gtl / 0.010)
        sig2[gi : gi + glen] += glass_ping * 0.68 + tap_n * 0.45
    whine_env = np.clip((t2 - 0.95) / 0.35, 0.0, 1.0) * np.exp(-np.maximum(0.0, t2 - 1.55) / 0.35)
    whine = 0.24 * np.sin(2.0 * np.pi * (1480.0 + 35.0 * np.sin(2.0 * np.pi * 5.0 * t2)) * t2)
    cold_wind = (one_pole_lowpass(rng.normal(0.0, 0.45, n2), 1100.0) - one_pole_lowpass(rng.normal(0.0, 0.40, n2), 320.0))
    sig2 += (whine + cold_wind * 0.55) * whine_env
    sig2 = sig2 / max(np.max(np.abs(sig2)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep05_sfx_glass_tap.wav", sig2, np.roll(sig2, 140))

    # 4. SFX: 4 Rushed Keypad Beeps + Call Hangup Tone (1.2s)
    dur_s3 = 1.20
    n3 = int(dur_s3 * SAMPLE_RATE)
    sig3 = np.zeros(n3, dtype=np.float64)
    beep_freqs = [(0.08, 697.0, 1209.0), (0.26, 770.0, 1336.0), (0.44, 852.0, 1477.0), (0.62, 697.0, 1477.0)]
    for bt_s, f1, f2 in beep_freqs:
        bi = int(bt_s * SAMPLE_RATE)
        blen = min(int(0.09 * SAMPLE_RATE), n3 - bi)
        tl = np.arange(blen, dtype=np.float64) / SAMPLE_RATE
        dtmf = (np.sin(2.0 * np.pi * f1 * tl) + np.sin(2.0 * np.pi * f2 * tl)) * np.exp(-tl / 0.055)
        sig3[bi : bi + blen] += dtmf * 0.42
    hang_i = int(0.84 * SAMPLE_RATE)
    th = np.arange(n3 - hang_i, dtype=np.float64) / SAMPLE_RATE
    sig3[hang_i:] += 0.52 * np.sin(2.0 * np.pi * 425.0 * th) * np.exp(-th / 0.16)
    sig3 = sig3 / max(np.max(np.abs(sig3)), 1e-6) * 0.78
    write_wav_stereo(AUDIO_OUT_DIR / "ep05_sfx_keypad_beep.wav", sig3, sig3)

    # 5. SFX: SMS Drain Alert Chime + Deep Realization Boom (1.9s)
    dur_s4 = 1.90
    n4 = int(dur_s4 * SAMPLE_RATE)
    t4 = np.arange(n4, dtype=np.float64) / SAMPLE_RATE
    split_n = int(0.92 * SAMPLE_RATE)
    rt = t4[:split_n]
    alarm_pulse = 0.5 + 0.5 * np.sign(np.sin(2.0 * np.pi * 6.8 * rt))
    buzz = 0.34 * alarm_pulse * (np.sin(2.0 * np.pi * 659.25 * rt) + 0.55 * np.sin(2.0 * np.pi * 987.77 * rt))
    riser = one_pole_lowpass(rng.normal(0.0, 0.40, split_n), 950.0) * ((rt / 0.92) ** 2.0)
    bt4 = t4[split_n:] - 0.92
    boom = np.sin(2.0 * np.pi * np.cumsum(35.0 + 65.0 * np.exp(-bt4 / 0.08)) / SAMPLE_RATE) * np.exp(-bt4 / 0.45)
    trans = one_pole_lowpass(rng.normal(0.0, 0.70, n4 - split_n), 380.0) * np.exp(-bt4 / 0.045)
    sig4 = np.zeros(n4, dtype=np.float64)
    sig4[:split_n] = buzz * 0.54 + riser * 0.85
    sig4[split_n:] = boom * 0.95 + trans * 0.55
    sig4 = sig4 / max(np.max(np.abs(sig4)), 1e-6) * 0.90
    write_wav_stereo(AUDIO_OUT_DIR / "ep05_sfx_drain_alarm.wav", sig4, np.roll(sig4, 22))


async def main() -> None:
    timeline_payload = await generate_narration_and_timeline(
        "ep05", SCENES, AUDIO_OUT_DIR, DATA_OUT_DIR
    )
    build_ep05_audio_assets(timeline_payload)
    print(
        json.dumps(
            {
                "narrationWav": str(AUDIO_OUT_DIR / "ep05_narration.wav"),
                "totalDurationSec": timeline_payload["totalDurationSec"],
                "totalFrames": timeline_payload["totalFrames"],
                "scenes": timeline_payload["scenes"],
            },
            indent=2,
        )
    )


if __name__ == "__main__":
    asyncio.run(main())
