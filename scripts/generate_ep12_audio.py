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
        "speaker": "narrator",
        "voice": "id-ID-ArdiNeural",
        "rate": "+10%",
        "pitch": "-3Hz",
        "text": (
            "Tepat jam dua pagi di pos ronda ujung hutan, "
            "kentongan bambu berbunyi tiga kali dari balik kabut... "
            "padahal kentongan di depanku tergantung diam tak tersentuh."
        ),
        "gapAfterMs": 220,
        "endHoldMs": 0,
        "crimsonWords": {"tiga", "kali", "kabut", "diam"},
        "goldWords": {"dua", "pagi", "pos", "kentongan"},
    },
    {
        "id": "warning_rt",
        "speaker": "pak_rt",
        "voice": "id-ID-ArdiNeural",
        "rate": "+0%",
        "pitch": "-9Hz",
        "text": (
            "Ingat pesan saya, Nak... kalau kentongan hutan berbunyi tiga kali, "
            "jangan keluar pos, dan jangan pernah buka kotak besi di bawah bangku."
        ),
        "gapAfterMs": 240,
        "endHoldMs": 0,
        "crimsonWords": {"jangan", "keluar", "kotak", "besi"},
        "goldWords": {"ingat", "pesan", "tiga"},
    },
    {
        "id": "forest_search",
        "speaker": "narrator",
        "voice": "id-ID-ArdiNeural",
        "rate": "+10%",
        "pitch": "-3Hz",
        "text": (
            "Karena penasaran, aku melangkah ke tepi hutan berkabut membawa senter. "
            "Sepi tanpa siapa pun... "
            "tapi saat aku berbalik, pintu kotak besi di bawah bangku sudah terbuka sendiri."
        ),
        "gapAfterMs": 240,
        "endHoldMs": 0,
        "crimsonWords": {"terbuka", "sendiri", "kotak", "besi"},
        "goldWords": {"senter", "berbalik", "hutan"},
    },
    {
        "id": "vault_reveal",
        "speaker": "narrator",
        "voice": "id-ID-ArdiNeural",
        "rate": "+9%",
        "pitch": "-4Hz",
        "text": (
            "Di dalam kotak besi berkarat itu tersimpan buku ronda bersegel lilin merah. "
            "Begitu kubuka... "
            "semua tanda tangan penjaga sampai malam ini ternyata tulisanku sendiri."
        ),
        "gapAfterMs": 260,
        "endHoldMs": 0,
        "crimsonWords": {"lilin", "merah", "tulisanku", "sendiri"},
        "goldWords": {"buku", "catatan", "tanda", "tangan"},
    },
    {
        "id": "whisper_twist",
        "speaker": "whisper",
        "voice": "id-ID-GadisNeural",
        "rate": "-2%",
        "pitch": "-3Hz",
        "text": "Giliranmu belum selesai... jangan lupa ketuk kentongannya tiga kali.",
        "gapAfterMs": 260,
        "endHoldMs": 0,
        "crimsonWords": {"ketuk", "tiga", "kali"},
        "goldWords": {"giliranmu", "selesai"},
    },
    {
        "id": "punchline",
        "speaker": "narrator",
        "voice": "id-ID-ArdiNeural",
        "rate": "+7%",
        "pitch": "-5Hz",
        "text": (
            "Aku langsung menoleh ke kabut di belakangku... hutan itu kosong sunyi. "
            "Tapi saat menunduk, tanganku sendiri sudah memegang pemukul kentongan itu."
        ),
        "gapAfterMs": 0,
        "endHoldMs": 950,
        "crimsonWords": {"kosong", "memegang", "pemukul", "kentongan"},
        "goldWords": {"menoleh", "menunduk", "tanganku"},
    },
]


def build_ep12_audio_assets(timeline: dict) -> None:
    dur_sec = float(timeline["totalDurationSec"])
    n = int(np.ceil(dur_sec * SAMPLE_RATE))
    t = np.arange(n, dtype=np.float64) / SAMPLE_RATE
    scenes = {s["id"]: s for s in timeline["scenes"]}

    search_s = scenes["forest_search"]["startSec"]
    rev_s = scenes["vault_reveal"]["startSec"]
    whisp_s = scenes["whisper_twist"]["startSec"]
    punch_s = scenes["punchline"]["startSec"]

    rng = np.random.default_rng(1202)

    # 1. Cold forest night wind + subtle wooden hollow drone (C1/G1)
    wind_l = one_pole_lowpass(rng.normal(0.0, 0.35, n), 780.0) - one_pole_lowpass(rng.normal(0.0, 0.3, n), 140.0)
    wind_r = one_pole_lowpass(rng.normal(0.0, 0.35, n), 780.0) - one_pole_lowpass(rng.normal(0.0, 0.3, n), 140.0)
    wind_mod = 0.55 + 0.45 * np.sin(2.0 * np.pi * 0.11 * t)

    # Subtle forest night cricket trills
    cricket = np.sin(2.0 * np.pi * 4120.0 * t) * (np.sin(2.0 * np.pi * 19.0 * t) > 0.35) * (
        0.5 + 0.5 * np.sin(2.0 * np.pi * 0.38 * t)
    )
    cricket_bed = cricket * np.where(t < whisp_s, 0.025, 0.008)

    drone = (
        0.30 * np.sin(2.0 * np.pi * 32.70 * t)  # C1
        + 0.18 * np.sin(2.0 * np.pi * 49.00 * t)  # G1
        + 0.08 * np.clip((t - (rev_s - 1.0)) / 2.5, 0.2, 1.0) * np.sin(2.0 * np.pi * 92.50 * t)  # F#2
    )
    left = wind_l * wind_mod * 0.35 + cricket_bed * 0.7 + drone
    right = wind_r * (1.1 - wind_mod * 0.5) * 0.35 + cricket_bed * 1.1 + drone

    for st, fr, dr, am, pn in [
        (search_s + 0.4, 392.00, 1.9, 0.13, -0.25),
        (rev_s + 0.5, 293.66, 2.2, 0.16, 0.22),
        (rev_s + 2.8, 369.99, 2.1, 0.15, -0.20),
        (whisp_s + 0.2, 587.33, 2.0, 0.15, 0.0),
        (punch_s + 0.3, 246.94, 2.6, 0.17, 0.0),
    ]:
        add_music_box_note(left, right, st, fr, dr, am, pn, detune_hz=1.6)

    env = np.ones(n, dtype=np.float64)
    fin = int(0.25 * SAMPLE_RATE)
    env[:fin] = np.linspace(0.25, 1.0, fin)
    d0 = int(max(0.0, punch_s - 0.45) * SAMPLE_RATE)
    d1 = int(punch_s * SAMPLE_RATE)
    d2 = int(min(dur_sec, punch_s + 0.32) * SAMPLE_RATE)
    if d0 < d1 < d2 <= n:
        env[d0:d1] *= np.linspace(1.0, 0.1, d1 - d0)
        env[d1:d2] *= np.linspace(0.1, 0.88, d2 - d1)
    fout = int(0.85 * SAMPLE_RATE)
    env[-fout:] *= np.linspace(1.0, 0.0, fout)

    left *= env
    right *= env
    norm = 0.65 / max(np.max(np.abs(left)), np.max(np.abs(right)), 1e-6)
    write_wav_stereo(AUDIO_OUT_DIR / "ep12_bgm.wav", left * norm, right * norm)

    # 2. Hollow Bamboo Kentongan 3 Knocks (TOK - TOK - TOK) + Sub Drop (2.1s)
    dur_k = 2.1
    nk = int(dur_k * SAMPLE_RATE)
    sig_k = np.zeros(nk, dtype=np.float64)
    for hit_s in (0.10, 0.72, 1.34):
        hi = int(hit_s * SAMPLE_RATE)
        hlen = min(int(0.45 * SAMPLE_RATE), nk - hi)
        th = np.arange(hlen, dtype=np.float64) / SAMPLE_RATE
        knock = (
            0.65 * np.sin(2.0 * np.pi * 412.0 * th)
            + 0.38 * np.sin(2.0 * np.pi * 858.0 * th)
            + 0.18 * np.sin(2.0 * np.pi * 1290.0 * th)
        ) * np.exp(-th / 0.075) * (1.0 - np.exp(-th / 0.002))
        sig_k[hi : hi + hlen] += knock
    si = int(1.38 * SAMPLE_RATE)
    ts = np.arange(nk - si, dtype=np.float64) / SAMPLE_RATE
    sig_k[si:] += np.sin(2.0 * np.pi * np.cumsum(36.0 + 68.0 * np.exp(-ts / 0.08)) / SAMPLE_RATE) * np.exp(-ts / 0.42) * 0.75
    sig_k = sig_k / max(np.max(np.abs(sig_k)), 1e-6) * 0.88
    write_wav_stereo(AUDIO_OUT_DIR / "ep12_kentongan_sfx.wav", sig_k, np.roll(sig_k, 18))

    # 3. Rusty Iron Vault Hinge Creak (1.45s)
    dur_v = 1.45
    nv = int(dur_v * SAMPLE_RATE)
    tv = np.arange(nv, dtype=np.float64) / SAMPLE_RATE
    f_creak = 138.0 + 48.0 * np.sin(2.0 * np.pi * 2.1 * tv)
    ph_c = 2.0 * np.pi * np.cumsum(f_creak) / SAMPLE_RATE
    creak = (np.sin(ph_c) + 0.55 * np.sin(ph_c * 2.03) + 0.35 * np.sin(ph_c * 3.11)) * np.sin(np.pi * tv / dur_v)
    scrape = one_pole_lowpass(rng.normal(0.0, 0.35, nv), 1600.0) * np.exp(-tv / 0.6)
    sig_v = creak * 0.65 + scrape
    sig_v = sig_v / max(np.max(np.abs(sig_v)), 1e-6) * 0.82
    write_wav_stereo(AUDIO_OUT_DIR / "ep12_vault_creak_sfx.wav", sig_v, np.roll(sig_v, 32))

    # 4. Eerie Forest Whisper Wind Swell (1.6s)
    dur_w = 1.6
    nw = int(dur_w * SAMPLE_RATE)
    tw = np.arange(nw, dtype=np.float64) / SAMPLE_RATE
    w_env = np.clip(tw / 0.45, 0.0, 1.0) * np.exp(-np.maximum(0.0, tw - 0.7) / 0.42)
    sig_w = (
        one_pole_lowpass(rng.normal(0.0, 0.5, nw), 2400.0) - one_pole_lowpass(rng.normal(0.0, 0.5, nw), 650.0)
    ) * w_env * 0.8 + 0.32 * np.sin(2.0 * np.pi * 698.46 * tw) * w_env
    sig_w = sig_w / max(np.max(np.abs(sig_w)), 1e-6) * 0.82
    write_wav_stereo(AUDIO_OUT_DIR / "ep12_whisper_swell_sfx.wav", sig_w, np.roll(sig_w, 48))


async def main() -> None:
    timeline_payload = await generate_narration_and_timeline(
        "ep12", SCENES, AUDIO_OUT_DIR, DATA_OUT_DIR
    )
    scene_map = {s["id"]: s for s in timeline_payload["scenes"]}
    total_frames = int(timeline_payload["totalFrames"])

    s_search = scene_map["forest_search"]
    s_rev = scene_map["vault_reveal"]
    planned_cuts = [
        ("hook", scene_map["hook"]["startFrame"]),
        ("warning_rt", scene_map["warning_rt"]["startFrame"]),
        ("forest_walk_3a", s_search["startFrame"]),
        ("forest_turn_3b", s_search["startFrame"] + round(s_search["durationFrames"] * 0.52)),
        ("vault_macro_4a", s_rev["startFrame"]),
        ("vault_shock_4b", s_rev["startFrame"] + round(s_rev["durationFrames"] * 0.56)),
        ("whisper_twist", scene_map["whisper_twist"]["startFrame"]),
        ("punchline", scene_map["punchline"]["startFrame"]),
    ]
    validate_min_shot_frames(planned_cuts, total_frames, min_frames=45)

    build_ep12_audio_assets(timeline_payload)
    print(
        json.dumps(
            {
                "narrationWav": str(AUDIO_OUT_DIR / "ep12_narration.wav"),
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
