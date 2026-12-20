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
        "text": "Sudah dua tahun aku kerja jadi koki di restoran mewah yang tidak pernah punya satu pun pembeli. Anehnya... tiap jam dua belas malam, mesin kasir di depan selalu mencetak ratusan struk pesanan sendiri.",
        "gapAfterMs": 260,
        "endHoldMs": 0,
        "crimsonWords": {"dua", "malam", "kasir", "mencetak", "sendiri"},
        "goldWords": {"koki", "restoran", "mewah", "pembeli", "struk"},
    },
    {
        "id": "horror_cutaway",
        "text": "Bukan restoran berhantu. Di balik gulungan struk yang tak pernah berhenti keluar... uang tunai kotor mengalir masuk lewat mesin kasir, lalu keluar menjadi saldo bank yang bersih.",
        "gapAfterMs": 320,
        "endHoldMs": 0,
        "crimsonWords": {"berhantu", "kotor", "mengalir", "keluar"},
        "goldWords": {"struk", "uang", "tunai", "kasir", "bank", "bersih"},
    },
    {
        "id": "escalation",
        "text": "Setiap pagi dapurku selalu bersih tanpa satu pun piring kotor. Tapi tiap aku pulang... bosku selalu membayarku tepat waktu dan berpesan: jangan pernah menyalakan kompor, dan jangan melayani tamu yang datang.",
        "gapAfterMs": 340,
        "endHoldMs": 0,
        "crimsonWords": {"jangan", "menyalakan", "kompor", "melayani", "tamu"},
        "goldWords": {"piring", "bosku", "membayarku", "waktu"},
    },
    {
        "id": "twist_reveal",
        "text": "Malam ini aku diam-diam mengecek layar kasir. Nol piring keluar dari dapur... tapi empat ratus dua puluh transaksi tunai fiktif tercetak dalam semalam, senilai sembilan puluh tiga juta.",
        "gapAfterMs": 380,
        "endHoldMs": 0,
        "crimsonWords": {"nol", "fiktif", "sembilan", "tiga", "juta"},
        "goldWords": {"layar", "kasir", "empat", "puluh", "tunai"},
    },
    {
        "id": "ledger_twist",
        "text": "Dalam sebulan, restoran kosong ini mencatat omzet dua koma delapan miliar. Dipotong gaji dan sewa seratus delapan puluh juta... tersisa dua koma enam miliar uang kotor yang berhasil dicuci bersih.",
        "gapAfterMs": 400,
        "endHoldMs": 0,
        "crimsonWords": {"kosong", "kotor", "dicuci", "bersih"},
        "goldWords": {"omzet", "dua", "delapan", "miliar", "enam"},
    },
    {
        "id": "punchline",
        "text": "Barusan lonceng pintu depan berbunyi. Aku baru sadar kenapa kompor tidak boleh dinyalakan... karena satu-satunya tamu restoran ini baru saja masuk membawa koper hitam.",
        "gapAfterMs": 0,
        "endHoldMs": 1200,
        "crimsonWords": {"lonceng", "berbunyi", "tamu", "koper", "hitam"},
        "goldWords": {"pintu", "sadar", "kompor", "masuk"},
    },
]


def build_ep10_audio_assets(timeline: dict) -> None:
    dur_sec = float(timeline["totalDurationSec"])
    n = int(np.ceil(dur_sec * SAMPLE_RATE))
    t = np.arange(n, dtype=np.float64) / SAMPLE_RATE
    scenes = {s["id"]: s for s in timeline["scenes"]}

    cut_s = scenes["horror_cutaway"]["startSec"]
    esc_s = scenes["escalation"]["startSec"]
    rev_s = scenes["twist_reveal"]["startSec"]
    fin_s = scenes["ledger_twist"]["startSec"]
    punch_s = scenes["punchline"]["startSec"]

    rng = np.random.default_rng(1010)

    # 1. BGM: Empty Luxury Hall Sub-Drone (D1/A1) + Distant Crystal Chimes + Tense Pulse
    lfo1 = 0.5 + 0.5 * np.sin(2.0 * np.pi * 0.14 * t)
    lfo2 = 0.5 + 0.5 * np.sin(2.0 * np.pi * 0.23 * t + 0.4)

    drone = (
        0.34 * np.sin(2.0 * np.pi * 36.71 * t)  # D1
        + 0.18 * np.sin(2.0 * np.pi * 73.42 * t)
        + 0.12 * np.sin(2.0 * np.pi * 55.00 * t)  # A1
    )
    pad_l = drone + 0.08 * lfo1 * np.sin(2.0 * np.pi * 110.00 * t)
    pad_r = drone + 0.08 * lfo1 * np.sin(2.0 * np.pi * 110.55 * t + 0.35)

    horror_mask = np.where((t >= cut_s - 0.3) & (t <= esc_s + 0.5), 1.0, 0.24)
    tension_mask = np.clip((t - (rev_s - 0.8)) / 2.2, 0.0, 1.0)
    shimmer = (
        0.075 * horror_mask * np.sin(2.0 * np.pi * 164.81 * t)
        + 0.075 * tension_mask * np.sin(2.0 * np.pi * 146.83 * t)
    )
    pad_l += shimmer * lfo2
    pad_r += shimmer * (1.0 - lfo2)

    beat_period = 60.0 / 104.0
    pulse = np.zeros(n, dtype=np.float64)
    bt = 0.40
    while bt < dur_sec - 1.2:
        idx = int(bt * SAMPLE_RATE)
        plen = min(int(0.18 * SAMPLE_RATE), n - idx)
        if plen > 0:
            pt = np.arange(plen, dtype=np.float64) / SAMPLE_RATE
            f_inst = 70.0 * np.exp(-pt / 0.036) + 35.0
            phase = 2.0 * np.pi * np.cumsum(f_inst) / SAMPLE_RATE
            thump = np.sin(phase) * np.exp(-pt / 0.056) * (1.0 - np.exp(-pt / 0.004))
            scale = 0.14 if bt < cut_s else (0.20 if bt < rev_s else (0.30 if bt < punch_s else 0.18))
            pulse[idx : idx + plen] += thump * scale
        bt += beat_period

    left = pad_l + pulse
    right = pad_r + pulse

    chimes = [
        (cut_s + 0.20, 587.33, 1.9, 0.17, -0.28),
        (cut_s + 0.96, 622.25, 2.0, 0.18, 0.28),
        (cut_s + 1.80, 440.00, 2.0, 0.17, -0.24),
        (esc_s + 1.1, 329.63, 2.0, 0.14, -0.22),
        (esc_s + 3.6, 349.23, 2.0, 0.14, 0.24),
        (rev_s + 0.6, 293.66, 2.2, 0.16, -0.24),
        (rev_s + 3.2, 311.13, 2.2, 0.17, 0.24),
        (fin_s + 1.1, 220.00, 2.3, 0.15, -0.20),
        (fin_s + 3.6, 293.66, 2.2, 0.15, 0.22),
        (punch_s + 0.20, 587.33, 2.5, 0.16, 0.0),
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
    write_wav_stereo(AUDIO_OUT_DIR / "ep10_bgm.wav", left * norm, right * norm)

    # 2. SFX: Mechanical Thermal Printer Chatter + Crimson Sub-Drop (1.25s)
    dur_s1 = 1.25
    n1 = int(dur_s1 * SAMPLE_RATE)
    t1 = np.arange(n1, dtype=np.float64) / SAMPLE_RATE
    sig1 = np.zeros(n1, dtype=np.float64)
    # 5 rapid stepper-motor printer clicks
    for k in range(6):
        pi = int((0.04 + k * 0.065) * SAMPLE_RATE)
        plen = min(int(0.045 * SAMPLE_RATE), n1 - pi)
        tp = np.arange(plen, dtype=np.float64) / SAMPLE_RATE
        buzz = np.sign(np.sin(2.0 * np.pi * 620.0 * tp)) * 0.25 * np.exp(-tp / 0.025)
        sig1[pi : pi + plen] += buzz + one_pole_lowpass(rng.normal(0.0, 0.5, plen), 3000.0) * np.exp(-tp / 0.01)
    si = int(0.42 * SAMPLE_RATE)
    ts = t1[si:] - 0.42
    sub1 = np.sin(2.0 * np.pi * np.cumsum(36.0 + 78.0 * np.exp(-ts / 0.06)) / SAMPLE_RATE) * np.exp(-ts / 0.40)
    sig1[si:] += sub1 * 0.90
    sig1 = sig1 / max(np.max(np.abs(sig1)), 1e-6) * 0.88
    write_wav_stereo(AUDIO_OUT_DIR / "ep10_hook_stinger.wav", sig1, np.roll(sig1, 16))

    # 3. SFX: Paper Feed Whirr + Cash-Wash Rush + Low Throb (2.15s)
    dur_s2 = 2.15
    n2 = int(dur_s2 * SAMPLE_RATE)
    t2 = np.arange(n2, dtype=np.float64) / SAMPLE_RATE
    whirr = (one_pole_lowpass(rng.normal(0.0, 0.68, n2), 3200.0) - one_pole_lowpass(rng.normal(0.0, 0.65, n2), 750.0)) * np.exp(-t2 / 0.65)
    motor = 0.22 * np.sin(2.0 * np.pi * (240.0 + 40.0 * np.sin(2.0 * np.pi * 12.0 * t2)) * t2) * np.exp(-t2 / 0.70)
    rush_env = np.clip((t2 - 0.35) / 0.40, 0.0, 1.0) * np.exp(-np.maximum(0.0, t2 - 1.35) / 0.36)
    throb = np.sin(2.0 * np.pi * 48.0 * t2) * rush_env * 0.55
    sig2 = whirr * 0.45 + motor + throb
    sig2 = sig2 / max(np.max(np.abs(sig2)), 1e-6) * 0.86
    write_wav_stereo(AUDIO_OUT_DIR / "ep10_cutaway_sfx.wav", sig2, np.roll(sig2, 130))

    # 4. SFX: Brass Shop Doorbell Ding-Ding + Ominous Heavy Drop (1.85s)
    dur_s3 = 1.85
    n3 = int(dur_s3 * SAMPLE_RATE)
    t3 = np.arange(n3, dtype=np.float64) / SAMPLE_RATE
    sig3 = np.zeros(n3, dtype=np.float64)
    for b_s, b_f in [(0.06, 1318.51), (0.28, 1046.50)]:
        bi = int(b_s * SAMPLE_RATE)
        blen = min(int(0.45 * SAMPLE_RATE), n3 - bi)
        tb = np.arange(blen, dtype=np.float64) / SAMPLE_RATE
        bell = (0.52 * np.sin(2.0 * np.pi * b_f * tb) + 0.24 * np.sin(2.0 * np.pi * (b_f * 2.01) * tb)) * np.exp(-tb / 0.18)
        sig3[bi : bi + blen] += bell
    di = int(0.62 * SAMPLE_RATE)
    td = t3[di:] - 0.62
    drop3 = np.sin(2.0 * np.pi * np.cumsum(34.0 + 74.0 * np.exp(-td / 0.07)) / SAMPLE_RATE) * np.exp(-td / 0.48)
    sig3[di:] += drop3 * 0.92
    sig3 = sig3 / max(np.max(np.abs(sig3)), 1e-6) * 0.88
    write_wav_stereo(AUDIO_OUT_DIR / "ep10_sfx_bell.wav", sig3, np.roll(sig3, 22))


async def main() -> None:
    timeline_payload = await generate_narration_and_timeline(
        "ep10", SCENES, AUDIO_OUT_DIR, DATA_OUT_DIR
    )
    build_ep10_audio_assets(timeline_payload)
    print(
        json.dumps(
            {
                "narrationWav": str(AUDIO_OUT_DIR / "ep10_narration.wav"),
                "totalDurationSec": timeline_payload["totalDurationSec"],
                "totalFrames": timeline_payload["totalFrames"],
                "scenes": timeline_payload["scenes"],
            },
            indent=2,
        )
    )


if __name__ == "__main__":
    asyncio.run(main())
