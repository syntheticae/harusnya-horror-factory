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
        "text": "Kakakku tertawa paling keras waktu dapat rumah empat miliar dari surat wasiat ayah. Sedangkan aku... cuma dikasih buku tabungan tua bersaldo lima puluh ribu, dan selembar kertas terlipat.",
        "gapAfterMs": 260,
        "endHoldMs": 0,
        "crimsonWords": {"tertawa", "rumah", "miliar", "kertas", "terlipat"},
        "goldWords": {"wasiat", "ayah", "buku", "tabungan", "lima", "ribu"},
    },
    {
        "id": "metaphor_cutaway",
        "text": "Di ruang notaris yang dingin itu, semua orang mengira aku kalah. Mereka tidak melihat retakan gelap di balik kunci rumah mewah yang baru saja kakakku rebut.",
        "gapAfterMs": 320,
        "endHoldMs": 0,
        "crimsonWords": {"dingin", "kalah", "retakan", "gelap", "rebut"},
        "goldWords": {"notaris", "kunci", "rumah", "mewah"},
    },
    {
        "id": "escalation",
        "text": "Kakakku langsung pamer kunci rumah sambil menyindirku yang cuma sibuk merawat ayah waktu sakit. Aku diam saja... lalu membuka kertas terlipat di dalam buku tabungan tuaku.",
        "gapAfterMs": 340,
        "endHoldMs": 0,
        "crimsonWords": {"pamer", "menyindirku", "sakit", "diam"},
        "goldWords": {"kunci", "merawat", "ayah", "kertas", "tabungan"},
    },
    {
        "id": "twist_reveal",
        "text": "Besok paginya... kakakku baru menerima surat bank. Rumah empat miliar itu masih terikat utang empat koma tujuh miliar yang jatuh tempo bulan depan... dan siap disita.",
        "gapAfterMs": 380,
        "endHoldMs": 0,
        "crimsonWords": {"utang", "tujuh", "miliar", "jatuh", "tempo", "disita"},
        "goldWords": {"surat", "bank", "rumah", "empat"},
    },
    {
        "id": "ledger_twist",
        "text": "Sementara kertas di buku tabunganku ternyata akses brankas deposito tiga koma dua miliar atas namaku. Ayah tidak pernah membenciku... dia cuma mengetes siapa yang paling serakah.",
        "gapAfterMs": 400,
        "endHoldMs": 0,
        "crimsonWords": {"membenciku", "mengetes", "paling", "serakah"},
        "goldWords": {"brankas", "deposito", "tiga", "dua", "miliar", "ayah"},
    },
    {
        "id": "punchline",
        "text": "Hari ini kakakku menelepon sambil menangis minta tolong bayar cicilan. Aku cuma membaca pesan terakhir ayah... jangan pernah kasih emas ke orang yang cuma datang waktu kamu mati.",
        "gapAfterMs": 0,
        "endHoldMs": 1200,
        "crimsonWords": {"menangis", "cicilan", "mati", "jangan"},
        "goldWords": {"pesan", "ayah", "emas", "kasih"},
    },
]


def build_ep09_audio_assets(timeline: dict) -> None:
    dur_sec = float(timeline["totalDurationSec"])
    n = int(np.ceil(dur_sec * SAMPLE_RATE))
    t = np.arange(n, dtype=np.float64) / SAMPLE_RATE
    scenes = {s["id"]: s for s in timeline["scenes"]}

    cut_s = scenes["metaphor_cutaway"]["startSec"]
    esc_s = scenes["escalation"]["startSec"]
    rev_s = scenes["twist_reveal"]["startSec"]
    fin_s = scenes["ledger_twist"]["startSec"]
    punch_s = scenes["punchline"]["startSec"]

    rng = np.random.default_rng(909)

    # 1. BGM: Dark-Thriller Elegy Drone (C#1/G#1) + Soft Clock Tick + Tense Minor Chimes
    lfo1 = 0.5 + 0.5 * np.sin(2.0 * np.pi * 0.13 * t)
    lfo2 = 0.5 + 0.5 * np.sin(2.0 * np.pi * 0.21 * t + 0.5)

    drone = (
        0.34 * np.sin(2.0 * np.pi * 34.65 * t)  # C#1
        + 0.18 * np.sin(2.0 * np.pi * 69.30 * t)
        + 0.13 * np.sin(2.0 * np.pi * 51.91 * t)  # G#1
    )
    pad_l = drone + 0.08 * lfo1 * np.sin(2.0 * np.pi * 103.83 * t)
    pad_r = drone + 0.08 * lfo1 * np.sin(2.0 * np.pi * 104.35 * t + 0.35)

    tension_mask = np.clip((t - (rev_s - 0.8)) / 2.4, 0.0, 1.0)
    meta_mask = np.where((t >= cut_s - 0.3) & (t <= esc_s + 0.4), 1.0, 0.25)
    shimmer = (
        0.075 * meta_mask * np.sin(2.0 * np.pi * 155.56 * t)
        + 0.075 * tension_mask * np.sin(2.0 * np.pi * 138.59 * t)
    )
    pad_l += shimmer * lfo2
    pad_r += shimmer * (1.0 - lfo2)

    beat_period = 60.0 / 98.0
    pulse = np.zeros(n, dtype=np.float64)
    bt = 0.45
    while bt < dur_sec - 1.2:
        idx = int(bt * SAMPLE_RATE)
        plen = min(int(0.18 * SAMPLE_RATE), n - idx)
        if plen > 0:
            pt = np.arange(plen, dtype=np.float64) / SAMPLE_RATE
            f_inst = 68.0 * np.exp(-pt / 0.036) + 34.0
            phase = 2.0 * np.pi * np.cumsum(f_inst) / SAMPLE_RATE
            thump = np.sin(phase) * np.exp(-pt / 0.058) * (1.0 - np.exp(-pt / 0.004))
            # Delicate mechanical clock tick on top
            tick = one_pole_lowpass(rng.normal(0.0, 0.28, plen), 3200.0) * np.exp(-pt / 0.006)
            scale = 0.14 if bt < cut_s else (0.19 if bt < rev_s else (0.29 if bt < punch_s else 0.16))
            pulse[idx : idx + plen] += thump * scale + tick * 0.09
        bt += beat_period

    left = pad_l + pulse
    right = pad_r + pulse

    chimes = [
        (cut_s + 0.22, 554.37, 2.0, 0.16, -0.26),
        (cut_s + 1.10, 587.33, 2.1, 0.17, 0.26),
        (cut_s + 2.05, 415.30, 2.2, 0.16, -0.22),
        (esc_s + 1.0, 311.13, 2.0, 0.14, -0.22),
        (esc_s + 3.6, 329.63, 2.0, 0.14, 0.22),
        (rev_s + 0.6, 277.18, 2.2, 0.16, -0.24),
        (rev_s + 3.2, 293.66, 2.2, 0.17, 0.24),
        (fin_s + 1.0, 415.30, 2.3, 0.16, -0.20),
        (fin_s + 3.5, 554.37, 2.3, 0.16, 0.22),
        (punch_s + 0.20, 415.30, 2.6, 0.17, 0.0),
    ]
    for st, fr, dr, am, pn in chimes:
        add_music_box_note(left, right, st, fr, dr, am, pn, detune_hz=1.6)

    env = np.ones(n, dtype=np.float64)
    fade_in_n = int(0.30 * SAMPLE_RATE)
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
    write_wav_stereo(AUDIO_OUT_DIR / "ep09_bgm.wav", left * norm, right * norm)

    # 2. SFX: Notary Seal Stamp Thud + Deep Cello Sub-Drop (1.25s)
    dur_s1 = 1.25
    n1 = int(dur_s1 * SAMPLE_RATE)
    t1 = np.arange(n1, dtype=np.float64) / SAMPLE_RATE
    thud = one_pole_lowpass(rng.normal(0.0, 0.85, n1), 900.0) * np.exp(-t1 / 0.025)
    si = int(0.14 * SAMPLE_RATE)
    ts = t1[si:] - 0.14
    cello = (0.42 * np.sin(2.0 * np.pi * 138.59 * ts) + 0.25 * np.sin(2.0 * np.pi * 207.65 * ts)) * np.exp(-ts / 0.42)
    sub1 = np.sin(2.0 * np.pi * np.cumsum(34.0 + 72.0 * np.exp(-ts / 0.06)) / SAMPLE_RATE) * np.exp(-ts / 0.44)
    sig1 = thud * 0.55
    sig1[si:] += cello * 0.48 + sub1 * 0.90
    sig1 = sig1 / max(np.max(np.abs(sig1)), 1e-6) * 0.88
    write_wav_stereo(AUDIO_OUT_DIR / "ep09_hook_stinger.wav", sig1, np.roll(sig1, 16))

    # 3. SFX: House Stone Fracture + Heavy Debt Chains + Dark Thriller Swell (2.2s)
    dur_s2 = 2.20
    n2 = int(dur_s2 * SAMPLE_RATE)
    t2 = np.arange(n2, dtype=np.float64) / SAMPLE_RATE
    crack = (one_pole_lowpass(rng.normal(0.0, 0.78, n2), 2600.0) - one_pole_lowpass(rng.normal(0.0, 0.72, n2), 550.0)) * np.exp(-t2 / 0.18)
    chains = np.zeros(n2, dtype=np.float64)
    for cl_s in (0.32, 0.58, 0.86, 1.15):
        ci = int(cl_s * SAMPLE_RATE)
        clen = min(int(0.16 * SAMPLE_RATE), n2 - ci)
        tc = np.arange(clen, dtype=np.float64) / SAMPLE_RATE
        chains[ci : ci + clen] += (0.4 * np.sin(2.0 * np.pi * 1120.0 * tc) + 0.35 * np.sin(2.0 * np.pi * 1690.0 * tc)) * np.exp(-tc / 0.07)
    swell_env = np.clip((t2 - 0.30) / 0.45, 0.0, 1.0) * np.exp(-np.maximum(0.0, t2 - 1.40) / 0.38)
    swell = np.sin(2.0 * np.pi * 46.0 * t2) * swell_env * 0.58
    sig2 = crack * 0.45 + chains * 0.42 + swell
    sig2 = sig2 / max(np.max(np.abs(sig2)), 1e-6) * 0.86
    write_wav_stereo(AUDIO_OUT_DIR / "ep09_cutaway_sfx.wav", sig2, np.roll(sig2, 130))

    # 4. SFX: Crisp Paper Unfold + Vault Safe Tumbler Click + Deep Realization Drop (1.8s)
    dur_s3 = 1.80
    n3 = int(dur_s3 * SAMPLE_RATE)
    t3 = np.arange(n3, dtype=np.float64) / SAMPLE_RATE
    paper = (one_pole_lowpass(rng.normal(0.0, 0.65, n3), 3800.0) - one_pole_lowpass(rng.normal(0.0, 0.62, n3), 900.0)) * np.exp(-t3 / 0.16)
    sig3 = paper * 0.38
    for v_s, v_f in [(0.34, 1480.0), (0.56, 1980.0)]:
        vi = int(v_s * SAMPLE_RATE)
        vlen = min(int(0.12 * SAMPLE_RATE), n3 - vi)
        tv = np.arange(vlen, dtype=np.float64) / SAMPLE_RATE
        sig3[vi : vi + vlen] += 0.48 * np.sin(2.0 * np.pi * v_f * tv) * np.exp(-tv / 0.05)
    di = int(0.68 * SAMPLE_RATE)
    td = t3[di:] - 0.68
    drop3 = np.sin(2.0 * np.pi * np.cumsum(35.0 + 70.0 * np.exp(-td / 0.07)) / SAMPLE_RATE) * np.exp(-td / 0.45)
    sig3[di:] += drop3 * 0.90
    sig3 = sig3 / max(np.max(np.abs(sig3)), 1e-6) * 0.88
    write_wav_stereo(AUDIO_OUT_DIR / "ep09_sfx_reveal.wav", sig3, np.roll(sig3, 20))


async def main() -> None:
    timeline_payload = await generate_narration_and_timeline(
        "ep09", SCENES, AUDIO_OUT_DIR, DATA_OUT_DIR
    )
    build_ep09_audio_assets(timeline_payload)
    print(
        json.dumps(
            {
                "narrationWav": str(AUDIO_OUT_DIR / "ep09_narration.wav"),
                "totalDurationSec": timeline_payload["totalDurationSec"],
                "totalFrames": timeline_payload["totalFrames"],
                "scenes": timeline_payload["scenes"],
            },
            indent=2,
        )
    )


if __name__ == "__main__":
    asyncio.run(main())
