import asyncio
import json
from pathlib import Path

import numpy as np

from audio_engine import (
    SAMPLE_RATE,
    add_music_box_note,
    generate_narration_and_timeline,
    one_pole_lowpass,
    smooth_moving_avg,
    write_wav_stereo,
)

ROOT_DIR = Path(__file__).resolve().parent.parent
AUDIO_OUT_DIR = ROOT_DIR / "public" / "audio"
DATA_OUT_DIR = ROOT_DIR / "src" / "data"

SCENES = [
    {
        "id": "hook",
        "text": "Jam satu malam... hape lo bunyi. Masuk transfer lima puluh juta. Jangan senang dulu... itu umpan.",
        "gapAfterMs": 260,
        "endHoldMs": 0,
        "crimsonWords": {"satu", "malam", "lima", "puluh", "juta", "umpan"},
        "goldWords": {"hape", "transfer", "jangan"},
    },
    {
        "id": "horror_cutaway",
        "text": "Semenit kemudian... pintu kamar diketuk tiga kali. Dan suara bisikan dingin di telepon memaksa uang itu dikembalikan sekarang.",
        "gapAfterMs": 320,
        "endHoldMs": 0,
        "crimsonWords": {"diketuk", "tiga", "kali", "bisikan", "memaksa"},
        "goldWords": {"pintu", "telepon", "dikembalikan"},
    },
    {
        "id": "escalation",
        "text": "Nadia panik. Pengirim mengaku salah pencet nomor rekening buat biaya rumah sakit. Karena kasihan, Nadia langsung transfer balik... ke rekening lain yang diminta.",
        "gapAfterMs": 340,
        "endHoldMs": 0,
        "crimsonWords": {"panik", "salah", "transfer", "balik", "rekening"},
        "goldWords": {"nadia", "rumah", "sakit", "kasihan"},
    },
    {
        "id": "forensic_reveal",
        "text": "Dua hari kemudian... rekening Nadia diblokir bank dan ditagih pinjol ilegal. Ternyata uang awal itu... pinjaman atas nama KTP dia sendiri.",
        "gapAfterMs": 380,
        "endHoldMs": 0,
        "crimsonWords": {"diblokir", "ditagih", "pinjol", "ilegal", "ktp"},
        "goldWords": {"rekening", "nadia", "pinjaman"},
    },
    {
        "id": "dark_finance",
        "text": "Ini modus salah transfer pinjol ilegal. Pelaku cairkan pinjaman pakai data bocor... lalu suruh korban transfer balik ke rekening penipu.",
        "gapAfterMs": 400,
        "endHoldMs": 0,
        "crimsonWords": {"modus", "pinjol", "ilegal", "bocor", "penipu"},
        "goldWords": {"pelaku", "data", "korban", "rekening"},
    },
    {
        "id": "punchline",
        "text": "Kalau dapat transfer nyasar... jangan disentuh, langsung lapor bank. Gratis itu... jebakan.",
        "gapAfterMs": 0,
        "endHoldMs": 1150,
        "crimsonWords": {"nyasar", "jangan", "gratis", "jebakan"},
        "goldWords": {"transfer", "lapor", "bank"},
    },
]


def build_ep04_audio_assets(timeline: dict) -> None:
    dur_sec = float(timeline["totalDurationSec"])
    n = int(np.ceil(dur_sec * SAMPLE_RATE))
    t = np.arange(n, dtype=np.float64) / SAMPLE_RATE
    scenes = {s["id"]: s for s in timeline["scenes"]}

    cut_s = scenes["horror_cutaway"]["startSec"]
    esc_s = scenes["escalation"]["startSec"]
    rev_s = scenes["forensic_reveal"]["startSec"]
    fin_s = scenes["dark_finance"]["startSec"]
    punch_s = scenes["punchline"]["startSec"]

    rng = np.random.default_rng(404)

    # 1. BGM: Midnight Digital-Thriller Drone + Urgent 108 BPM Heartbeat + Cold Synth Chimes
    lfo1 = 0.5 + 0.5 * np.sin(2.0 * np.pi * 0.16 * t)
    lfo2 = 0.5 + 0.5 * np.sin(2.0 * np.pi * 0.27 * t + 0.6)

    drone_mono = (
        0.34 * np.sin(2.0 * np.pi * 36.71 * t)
        + 0.21 * np.sin(2.0 * np.pi * 73.42 * t)
        + 0.12 * np.sin(2.0 * np.pi * 55.00 * t)
    )
    pad_l = drone_mono + 0.10 * lfo1 * np.sin(2.0 * np.pi * 116.54 * t)
    pad_r = drone_mono + 0.10 * lfo1 * np.sin(2.0 * np.pi * 117.02 * t + 0.35)

    horror_mask = np.where((t >= cut_s - 0.3) & (t <= esc_s + 0.6), 1.0, 0.30)
    tension_mask = np.clip((t - (rev_s - 0.9)) / 2.2, 0.0, 1.0)
    shimmer = 0.08 * horror_mask * np.sin(2.0 * np.pi * 155.56 * t) + 0.09 * tension_mask * np.sin(2.0 * np.pi * 164.81 * t)
    pad_l += shimmer * lfo2
    pad_r += shimmer * (1.0 - lfo2)

    beat_period = 60.0 / 108.0
    pulse = np.zeros(n, dtype=np.float64)
    bt = 0.42
    while bt < dur_sec - 1.2:
        idx = int(bt * SAMPLE_RATE)
        plen = min(int(0.20 * SAMPLE_RATE), n - idx)
        if plen > 0:
            pt = np.arange(plen, dtype=np.float64) / SAMPLE_RATE
            f_inst = 72.0 * np.exp(-pt / 0.042) + 35.0
            phase = 2.0 * np.pi * np.cumsum(f_inst) / SAMPLE_RATE
            thump = np.sin(phase) * np.exp(-pt / 0.062) * (1.0 - np.exp(-pt / 0.004))
            scale = 0.15 if bt < cut_s else (0.20 if bt < rev_s else (0.30 if bt < punch_s else 0.18))
            pulse[idx:idx + plen] += thump * scale
        bt += beat_period

    left = pad_l + pulse
    right = pad_r + pulse

    chimes = [
        (cut_s + 0.20, 622.25, 1.8, 0.18, -0.32),
        (cut_s + 1.00, 587.33, 1.9, 0.19, 0.32),
        (cut_s + 1.85, 554.37, 2.0, 0.18, -0.24),
        (cut_s + 2.85, 440.00, 2.1, 0.17, 0.28),
        (esc_s + 1.0, 293.66, 2.0, 0.14, -0.20),
        (esc_s + 3.5, 311.13, 2.0, 0.15, 0.25),
        (rev_s + 0.6, 277.18, 2.2, 0.16, -0.25),
        (rev_s + 3.0, 293.66, 2.2, 0.17, 0.26),
        (fin_s + 1.1, 233.08, 2.3, 0.16, -0.20),
        (fin_s + 3.8, 293.66, 2.2, 0.15, 0.22),
        (punch_s + 0.22, 587.33, 2.4, 0.16, 0.0),
    ]
    for st, fr, dr, am, pn in chimes:
        add_music_box_note(left, right, st, fr, dr, am, pn, detune_hz=1.7)

    air = one_pole_lowpass(rng.normal(0.0, 0.032, n), 520.0)
    air_env = np.where((t < esc_s) | ((t > rev_s) & (t < fin_s)), 1.0, 0.24)
    left += air * air_env
    right += np.roll(air, 220) * air_env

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
    write_wav_stereo(AUDIO_OUT_DIR / "ep04_bgm.wav", left * norm, right * norm)

    # 2. SFX: Smartphone Double-Vibrate + Chime Warped into Horror Sub-Drop (1.2s)
    dur_p = 1.20
    np_len = int(dur_p * SAMPLE_RATE)
    tp = np.arange(np_len, dtype=np.float64) / SAMPLE_RATE
    sig_p = np.zeros(np_len, dtype=np.float64)
    # Vibrate buzz burst (0.04..0.22)
    vib_mask = ((tp >= 0.03) & (tp <= 0.18))
    sig_p += vib_mask * 0.42 * np.sin(2.0 * np.pi * 168.0 * tp) * (0.6 + 0.4 * np.sin(2.0 * np.pi * 28.0 * tp))
    # Notification chime + horror sub-drop at 0.24s
    di = int(0.24 * SAMPLE_RATE)
    dt_p = tp[di:] - 0.24
    ding = (
        0.48 * np.sin(2.0 * np.pi * 1318.5 * dt_p)
        + 0.32 * np.sin(2.0 * np.pi * 1396.9 * dt_p)
    ) * np.exp(-dt_p / 0.22)
    sub_drop = np.sin(2.0 * np.pi * np.cumsum(38.0 + 75.0 * np.exp(-dt_p / 0.06)) / SAMPLE_RATE) * np.exp(-dt_p / 0.42)
    sig_p[di:] += ding * 0.55 + sub_drop * 0.85
    sig_p = sig_p / max(np.max(np.abs(sig_p)), 1e-6) * 0.86
    write_wav_stereo(AUDIO_OUT_DIR / "ep04_sfx_phone_sting.wav", sig_p, np.roll(sig_p, 14))

    # 3. SFX: 3 Heavy Hollow Wooden Door Knocks + Cold Phone Whisper (2.3s)
    dur_k = 2.30
    nk = int(dur_k * SAMPLE_RATE)
    tk = np.arange(nk, dtype=np.float64) / SAMPLE_RATE
    sig_k = np.zeros(nk, dtype=np.float64)
    for kt in (0.14, 0.58, 1.04):
        ki = int(kt * SAMPLE_RATE)
        klen = min(int(0.28 * SAMPLE_RATE), nk - ki)
        if klen > 0:
            kt_loc = np.arange(klen, dtype=np.float64) / SAMPLE_RATE
            f_knock = 115.0 * np.exp(-kt_loc / 0.03) + 64.0
            wood_thump = np.sin(2.0 * np.pi * np.cumsum(f_knock) / SAMPLE_RATE) * np.exp(-kt_loc / 0.075)
            crack = one_pole_lowpass(rng.normal(0.0, 0.6, klen), 1600.0) * np.exp(-kt_loc / 0.014)
            sig_k[ki:ki + klen] += wood_thump * 0.85 + crack * 0.45
    # Cold phone line whisper wash after knocks
    whisper = (one_pole_lowpass(rng.normal(0.0, 0.55, nk), 1400.0) - one_pole_lowpass(rng.normal(0.0, 0.50, nk), 380.0))
    w_env = np.clip((tk - 0.85) / 0.4, 0.0, 1.0) * np.exp(-np.maximum(0.0, tk - 1.45) / 0.45)
    sig_k += whisper * w_env * 0.48
    sig_k = sig_k / max(np.max(np.abs(sig_k)), 1e-6) * 0.86
    write_wav_stereo(AUDIO_OUT_DIR / "ep04_sfx_door_knocks.wav", sig_k, np.roll(sig_k, 160))

    # 4. SFX: Crisp Tap + Ominous Transfer Send Chime (0.8s)
    dur_t = 0.80
    nt = int(dur_t * SAMPLE_RATE)
    tt = np.arange(nt, dtype=np.float64) / SAMPLE_RATE
    click = np.zeros(nt, dtype=np.float64)
    cl_n = int(0.025 * SAMPLE_RATE)
    click[:cl_n] = rng.normal(0.0, 0.65, cl_n) * np.exp(-tt[:cl_n] / 0.004)
    f_send = 1480.0 * np.exp(-tt / 0.55) + 420.0
    chime_t = np.sin(2.0 * np.pi * np.cumsum(f_send) / SAMPLE_RATE) * np.exp(-tt / 0.22)
    sig_t = click * 0.55 + chime_t * 0.50
    sig_t = sig_t / max(np.max(np.abs(sig_t)), 1e-6) * 0.78
    write_wav_stereo(AUDIO_OUT_DIR / "ep04_sfx_transfer_send.wav", sig_t, sig_t)

    # 5. SFX: Bank Account Block Digital Alarm + Deep Realization Boom (1.9s)
    dur_b = 1.90
    nb = int(dur_b * SAMPLE_RATE)
    tb = np.arange(nb, dtype=np.float64) / SAMPLE_RATE
    bh = int(0.95 * SAMPLE_RATE)
    rt = tb[:bh]
    alarm_pulse = 0.5 + 0.5 * np.sign(np.sin(2.0 * np.pi * 6.5 * rt))
    buzz = 0.34 * alarm_pulse * (np.sin(2.0 * np.pi * 622.25 * rt) + 0.6 * np.sin(2.0 * np.pi * 880.0 * rt))
    riser = one_pole_lowpass(rng.normal(0.0, 0.42, bh), 900.0) * ((rt / 0.95) ** 2.0)
    bt_b = tb[bh:] - 0.95
    boom = np.sin(2.0 * np.pi * np.cumsum(36.0 + 62.0 * np.exp(-bt_b / 0.08)) / SAMPLE_RATE) * np.exp(-bt_b / 0.45)
    transient = one_pole_lowpass(rng.normal(0.0, 0.72, nb - bh), 380.0) * np.exp(-bt_b / 0.045)
    sig_b = np.zeros(nb, dtype=np.float64)
    sig_b[:bh] = buzz * 0.55 + riser * 0.85
    sig_b[bh:] = boom * 0.95 + transient * 0.55
    sig_b = sig_b / max(np.max(np.abs(sig_b)), 1e-6) * 0.90
    write_wav_stereo(AUDIO_OUT_DIR / "ep04_sfx_block_alarm.wav", sig_b, np.roll(sig_b, 20))


async def main() -> None:
    timeline_payload = await generate_narration_and_timeline(
        "ep04", SCENES, AUDIO_OUT_DIR, DATA_OUT_DIR
    )
    build_ep04_audio_assets(timeline_payload)
    print(json.dumps({
        "narrationWav": str(AUDIO_OUT_DIR / "ep04_narration.wav"),
        "totalDurationSec": timeline_payload["totalDurationSec"],
        "totalFrames": timeline_payload["totalFrames"],
        "scenes": timeline_payload["scenes"],
    }, indent=2))


if __name__ == "__main__":
    asyncio.run(main())
