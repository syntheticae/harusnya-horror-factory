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
        "text": "Jam tiga pagi masuk pesan undangan nikah. Baru diklik sekali... layar hape gelap, lalu tombolnya mulai mengetik sendiri.",
        "gapAfterMs": 260,
        "endHoldMs": 0,
        "crimsonWords": {"tiga", "pagi", "gelap", "mengetik", "sendiri"},
        "goldWords": {"pesan", "undangan", "nikah", "hape"},
    },
    {
        "id": "horror_cutaway",
        "text": "Bukan kesurupan. Dari balik layar yang menyala merah... jari tak kasat mata sedang menarik seluruh kode rahasia bank kamu.",
        "gapAfterMs": 320,
        "endHoldMs": 0,
        "crimsonWords": {"kesurupan", "merah", "menarik", "rahasia"},
        "goldWords": {"layar", "jari", "kode", "bank"},
    },
    {
        "id": "escalation",
        "text": "Sari setengah mengantuk. Mengira file undangan nikah cuma foto biasa, dia tekan pasang. Layar cuma berkedip kosong... lalu Sari lanjut tidur.",
        "gapAfterMs": 340,
        "endHoldMs": 0,
        "crimsonWords": {"mengantuk", "pasang", "berkedip", "kosong"},
        "goldWords": {"sari", "undangan", "foto", "tidur"},
    },
    {
        "id": "forensic_reveal",
        "text": "Bangun subuh... saldo enam puluh empat juta lenyap. Ternyata file itu aplikasi sadap titik APK... yang meneruskan SMS OTP diam-diam.",
        "gapAfterMs": 380,
        "endHoldMs": 0,
        "crimsonWords": {"empat", "juta", "lenyap", "sadap", "apk", "otp"},
        "goldWords": {"subuh", "saldo", "sms", "aplikasi"},
    },
    {
        "id": "dark_finance",
        "text": "Ini modus malware undangan APK. Sekali diizinkan akses SMS... pelaku menguras rekening tanpa perlu menyentuh hape korban.",
        "gapAfterMs": 400,
        "endHoldMs": 0,
        "crimsonWords": {"modus", "malware", "apk", "menguras", "korban"},
        "goldWords": {"undangan", "akses", "sms", "rekening"},
    },
    {
        "id": "punchline",
        "text": "Dapat file undangan atau resi titik APK? Hapus langsung. Hantu di hapemu... sedang membaca OTP.",
        "gapAfterMs": 0,
        "endHoldMs": 1150,
        "crimsonWords": {"apk", "hapus", "hantu", "otp"},
        "goldWords": {"undangan", "resi", "langsung"},
    },
]


def build_ep06_audio_assets(timeline: dict) -> None:
    dur_sec = float(timeline["totalDurationSec"])
    n = int(np.ceil(dur_sec * SAMPLE_RATE))
    t = np.arange(n, dtype=np.float64) / SAMPLE_RATE
    scenes = {s["id"]: s for s in timeline["scenes"]}

    cut_s = scenes["horror_cutaway"]["startSec"]
    esc_s = scenes["escalation"]["startSec"]
    rev_s = scenes["forensic_reveal"]["startSec"]
    fin_s = scenes["dark_finance"]["startSec"]
    punch_s = scenes["punchline"]["startSec"]

    rng = np.random.default_rng(606)

    # 1. BGM: 3 AM Digital Static Bed + Cyber-Thriller Sub-Drone + Eerie Minor Chimes
    lfo1 = 0.5 + 0.5 * np.sin(2.0 * np.pi * 0.15 * t)
    lfo2 = 0.5 + 0.5 * np.sin(2.0 * np.pi * 0.25 * t + 0.5)

    drone = (
        0.34 * np.sin(2.0 * np.pi * 41.20 * t)  # E1
        + 0.18 * np.sin(2.0 * np.pi * 82.41 * t)
        + 0.12 * np.sin(2.0 * np.pi * 61.74 * t)  # B1
    )
    pad_l = drone + 0.09 * lfo1 * np.sin(2.0 * np.pi * 123.47 * t)
    pad_r = drone + 0.09 * lfo1 * np.sin(2.0 * np.pi * 124.05 * t + 0.35)

    horror_mask = np.where((t >= cut_s - 0.3) & (t <= esc_s + 0.5), 1.0, 0.26)
    tension_mask = np.clip((t - (rev_s - 0.8)) / 2.2, 0.0, 1.0)
    shimmer = (
        0.08 * horror_mask * np.sin(2.0 * np.pi * 174.61 * t)
        + 0.08 * tension_mask * np.sin(2.0 * np.pi * 164.81 * t)
    )
    pad_l += shimmer * lfo2
    pad_r += shimmer * (1.0 - lfo2)

    beat_period = 60.0 / 110.0
    pulse = np.zeros(n, dtype=np.float64)
    bt = 0.40
    while bt < dur_sec - 1.2:
        idx = int(bt * SAMPLE_RATE)
        plen = min(int(0.18 * SAMPLE_RATE), n - idx)
        if plen > 0:
            pt = np.arange(plen, dtype=np.float64) / SAMPLE_RATE
            f_inst = 74.0 * np.exp(-pt / 0.036) + 36.0
            phase = 2.0 * np.pi * np.cumsum(f_inst) / SAMPLE_RATE
            thump = np.sin(phase) * np.exp(-pt / 0.056) * (1.0 - np.exp(-pt / 0.004))
            scale = 0.14 if bt < cut_s else (0.20 if bt < rev_s else (0.30 if bt < punch_s else 0.17))
            pulse[idx : idx + plen] += thump * scale
        bt += beat_period

    left = pad_l + pulse
    right = pad_r + pulse

    chimes = [
        (cut_s + 0.18, 659.25, 1.8, 0.18, -0.30),
        (cut_s + 0.92, 698.46, 1.9, 0.19, 0.30),
        (cut_s + 1.72, 523.25, 2.0, 0.18, -0.25),
        (cut_s + 2.68, 493.88, 2.1, 0.17, 0.25),
        (esc_s + 1.0, 329.63, 2.0, 0.14, -0.22),
        (esc_s + 3.4, 349.23, 2.0, 0.15, 0.24),
        (rev_s + 0.6, 293.66, 2.2, 0.16, -0.24),
        (rev_s + 3.0, 311.13, 2.2, 0.17, 0.24),
        (fin_s + 1.1, 246.94, 2.3, 0.15, -0.20),
        (fin_s + 3.6, 329.63, 2.2, 0.15, 0.22),
        (punch_s + 0.18, 659.25, 2.4, 0.16, 0.0),
    ]
    for st, fr, dr, am, pn in chimes:
        add_music_box_note(left, right, st, fr, dr, am, pn, detune_hz=1.8)

    static_bed = one_pole_lowpass(rng.normal(0.0, 0.025, n), 1400.0) - one_pole_lowpass(rng.normal(0.0, 0.022, n), 450.0)
    static_env = np.where((t < esc_s) | ((t > rev_s) & (t < fin_s)), 1.0, 0.24)
    left += static_bed * static_env
    right += np.roll(static_bed, 210) * static_env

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
    write_wav_stereo(AUDIO_OUT_DIR / "ep06_bgm.wav", left * norm, right * norm)

    # 2. SFX: Uncanny WhatsApp Double Chime -> Digital Glitch Drop (1.25s)
    dur_s1 = 1.25
    n1 = int(dur_s1 * SAMPLE_RATE)
    t1 = np.arange(n1, dtype=np.float64) / SAMPLE_RATE
    sig1 = np.zeros(n1, dtype=np.float64)
    for dt_s, freq_c in [(0.04, 1567.98), (0.18, 1760.0)]:
        ci = int(dt_s * SAMPLE_RATE)
        clen = min(int(0.18 * SAMPLE_RATE), n1 - ci)
        tc = np.arange(clen, dtype=np.float64) / SAMPLE_RATE
        sig1[ci : ci + clen] += 0.45 * np.sin(2.0 * np.pi * freq_c * tc) * np.exp(-tc / 0.09)
    gi = int(0.45 * SAMPLE_RATE)
    tg = t1[gi:] - 0.45
    glitch_crush = np.sign(np.sin(2.0 * np.pi * 420.0 * tg * np.exp(-tg / 0.25))) * 0.22 * np.exp(-tg / 0.16)
    sub1 = np.sin(2.0 * np.pi * np.cumsum(38.0 + 75.0 * np.exp(-tg / 0.06)) / SAMPLE_RATE) * np.exp(-tg / 0.36)
    sig1[gi:] += glitch_crush + sub1 * 0.85
    sig1 = sig1 / max(np.max(np.abs(sig1)), 1e-6) * 0.86
    write_wav_stereo(AUDIO_OUT_DIR / "ep06_sfx_wa_glitch.wav", sig1, np.roll(sig1, 18))

    # 3. SFX: Rapid Phantom Glass/Screen Taps + Whispering Data Static (2.1s)
    dur_s2 = 2.10
    n2 = int(dur_s2 * SAMPLE_RATE)
    t2 = np.arange(n2, dtype=np.float64) / SAMPLE_RATE
    sig2 = np.zeros(n2, dtype=np.float64)
    for pt_s in (0.16, 0.34, 0.50, 0.72, 0.90, 1.12):
        pi = int(pt_s * SAMPLE_RATE)
        plen = min(int(0.08 * SAMPLE_RATE), n2 - pi)
        tp_l = np.arange(plen, dtype=np.float64) / SAMPLE_RATE
        tap = np.sin(2.0 * np.pi * 1650.0 * tp_l * np.exp(-tp_l / 0.02)) * np.exp(-tp_l / 0.015)
        sig2[pi : pi + plen] += tap * 0.52 + one_pole_lowpass(rng.normal(0.0, 0.4, plen), 2200.0) * np.exp(-tp_l / 0.008)
    sweep_env = np.clip((t2 - 0.85) / 0.35, 0.0, 1.0) * np.exp(-np.maximum(0.0, t2 - 1.50) / 0.38)
    data_sweep = (one_pole_lowpass(rng.normal(0.0, 0.55, n2), 1800.0) - one_pole_lowpass(rng.normal(0.0, 0.50, n2), 420.0))
    sig2 += data_sweep * sweep_env * 0.60
    sig2 = sig2 / max(np.max(np.abs(sig2)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep06_sfx_ghost_taps.wav", sig2, np.roll(sig2, 130))

    # 4. SFX: Soft Install Tap + Ominous Dark Confirmation Hum (0.85s)
    dur_s3 = 0.85
    n3 = int(dur_s3 * SAMPLE_RATE)
    t3 = np.arange(n3, dtype=np.float64) / SAMPLE_RATE
    tap3 = one_pole_lowpass(rng.normal(0.0, 0.65, n3), 1800.0) * np.exp(-t3 / 0.008)
    hum3 = 0.48 * np.sin(2.0 * np.pi * (110.0 * np.exp(-t3 / 0.6) + 55.0) * t3) * np.exp(-t3 / 0.42)
    sig3 = tap3 * 0.45 + hum3 * 0.65
    sig3 = sig3 / max(np.max(np.abs(sig3)), 1e-6) * 0.78
    write_wav_stereo(AUDIO_OUT_DIR / "ep06_sfx_install_click.wav", sig3, sig3)

    # 5. SFX: Triple Urgent SMS OTP Ping + Deep Realization Drop (1.9s)
    dur_s4 = 1.90
    n4 = int(dur_s4 * SAMPLE_RATE)
    t4 = np.arange(n4, dtype=np.float64) / SAMPLE_RATE
    sig4 = np.zeros(n4, dtype=np.float64)
    for st_p in (0.08, 0.34, 0.60):
        si = int(st_p * SAMPLE_RATE)
        slen = min(int(0.18 * SAMPLE_RATE), n4 - si)
        ts = np.arange(slen, dtype=np.float64) / SAMPLE_RATE
        ping = (0.52 * np.sin(2.0 * np.pi * 1174.66 * ts) + 0.32 * np.sin(2.0 * np.pi * 1760.0 * ts)) * np.exp(-ts / 0.09)
        sig4[si : si + slen] += ping
    drop_i = int(0.88 * SAMPLE_RATE)
    td = t4[drop_i:] - 0.88
    boom = np.sin(2.0 * np.pi * np.cumsum(36.0 + 68.0 * np.exp(-td / 0.08)) / SAMPLE_RATE) * np.exp(-td / 0.45)
    trans = one_pole_lowpass(rng.normal(0.0, 0.68, n4 - drop_i), 380.0) * np.exp(-td / 0.045)
    sig4[drop_i:] += boom * 0.92 + trans * 0.52
    sig4 = sig4 / max(np.max(np.abs(sig4)), 1e-6) * 0.90
    write_wav_stereo(AUDIO_OUT_DIR / "ep06_sfx_otp_drain.wav", sig4, np.roll(sig4, 22))


async def main() -> None:
    timeline_payload = await generate_narration_and_timeline(
        "ep06", SCENES, AUDIO_OUT_DIR, DATA_OUT_DIR
    )
    build_ep06_audio_assets(timeline_payload)
    print(
        json.dumps(
            {
                "narrationWav": str(AUDIO_OUT_DIR / "ep06_narration.wav"),
                "totalDurationSec": timeline_payload["totalDurationSec"],
                "totalFrames": timeline_payload["totalFrames"],
                "scenes": timeline_payload["scenes"],
            },
            indent=2,
        )
    )


if __name__ == "__main__":
    asyncio.run(main())
