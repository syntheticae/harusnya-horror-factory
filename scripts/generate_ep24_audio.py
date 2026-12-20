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
        "speaker": "ratna",
        "voice": "id-ID-GadisNeural",
        "rate": "+21%",
        "pitch": "-2Hz",
        "text": (
            "Menjelang Maghrib di tikungan desa berkabut, pos koperasi keliling menawarkan tunai "
            "dua puluh juta tanpa bunga tanpa cicilan. Karena usahaku hampir bangkrut, aku langsung mendekat."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"maghrib", "tanpa", "cicilan", "bangkrut"},
        "goldWords": {"koperasi", "dua", "puluh", "juta"},
    },
    {
        "id": "elder_warn",
        "speaker": "hendra",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+18%",
        "pitch": "-3Hz",
        "text": (
            "Jangan tanda tangan, Bu. Warga yang ambil uang di sini rumahnya selalu sepi besok pagi."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"jangan", "sepi", "besok"},
        "goldWords": {"tanda", "tangan", "uang"},
    },
    {
        "id": "cashbox_inspect",
        "speaker": "ratna",
        "voice": "id-ID-GadisNeural",
        "rate": "+21%",
        "pitch": "-2Hz",
        "text": (
            "Saat peti tua di atas batu dibuka, tumpukan uang seratus ribuan menyilaukan mata. Aku "
            "langsung membubuhkan cap jempol di akad sebelum langit berubah gelap pekat."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"cap", "jempol", "gelap", "pekat"},
        "goldWords": {"peti", "seratus", "ribuan", "akad"},
    },
    {
        "id": "contract_reveal",
        "speaker": "ratna",
        "voice": "id-ID-GadisNeural",
        "rate": "+21%",
        "pitch": "-3Hz",
        "text": (
            "Baru kupeluk peti itu, aku membaca ulang baris merah di bawah akad. Pinjaman dua puluh "
            "juta memang tanpa cicilan, tapi jaminannya satu keluarga jatuh tempo subuh."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"merah", "satu", "keluarga", "subuh"},
        "goldWords": {"dua", "puluh", "juta", "cicilan"},
    },
    {
        "id": "broker_voice",
        "speaker": "broker",
        "voice": "en-AU-WilliamMultilingualNeural",
        "rate": "+12%",
        "pitch": "-8Hz",
        "text": (
            "Uangnya dua puluh juta bersih buat Ibu. Kami tidak menagih uang, kami cuma menjemput jaminannya."
        ),
        "gapAfterMs": 150,
        "endHoldMs": 0,
        "crimsonWords": {"menjemput", "jaminannya"},
        "goldWords": {"dua", "puluh", "juta", "bersih"},
    },
    {
        "id": "punchline",
        "speaker": "ratna",
        "voice": "id-ID-GadisNeural",
        "rate": "+21%",
        "pitch": "-4Hz",
        "text": (
            "Saat menengok ke pinggir sawah, tenda dan petugasnya lenyap ditelan kabut senja. Uang "
            "di peti berubah menjadi daun kering kuburan, dan papan menyala merah subuh ini Ratna."
        ),
        "gapAfterMs": 0,
        "endHoldMs": 680,
        "crimsonWords": {"lenyap", "daun", "kuburan", "ratna"},
        "goldWords": {"peti", "subuh"},
    },
]


def build_ep24_audio_assets(timeline: dict) -> None:
    dur_sec = float(timeline["totalDurationSec"])
    n = int(np.ceil(dur_sec * SAMPLE_RATE))
    t = np.arange(n, dtype=np.float64) / SAMPLE_RATE
    scenes = {s["id"]: s for s in timeline["scenes"]}

    box_s = scenes["cashbox_inspect"]["startSec"]
    rev_s = scenes["contract_reveal"]["startSec"]
    brk_s = scenes["broker_voice"]["startSec"]
    punch_s = scenes["punchline"]["startSec"]

    rng = np.random.default_rng(2404)

    # 1. Dusk Rice-Field Wind + F Minor Sub Drone + Gamelan-like Detuned Bell Notes
    wind_l = one_pole_lowpass(rng.normal(0.0, 0.24, n), 1400.0) - one_pole_lowpass(
        rng.normal(0.0, 0.24, n), 240.0
    )
    wind_r = one_pole_lowpass(rng.normal(0.0, 0.24, n), 1400.0) - one_pole_lowpass(
        rng.normal(0.0, 0.24, n), 240.0
    )
    drone = (
        0.28 * np.sin(2.0 * np.pi * 43.65 * t)  # F1
        + 0.17 * np.sin(2.0 * np.pi * 65.41 * t)  # C2
        + 0.08 * np.clip((t - box_s) / 2.2, 0.2, 1.0) * np.sin(2.0 * np.pi * 103.83 * t)
    )

    pulse = np.zeros(n, dtype=np.float64)
    bt = 0.55
    period = 60.0 / 72.0
    while bt < dur_sec - 0.85:
        idx = int(bt * SAMPLE_RATE)
        plen = min(int(0.16 * SAMPLE_RATE), n - idx)
        if plen > 0:
            pt = np.arange(plen, dtype=np.float64) / SAMPLE_RATE
            f_curve = 60.0 * np.exp(-pt / 0.032) + 34.0
            ph = 2.0 * np.pi * np.cumsum(f_curve) / SAMPLE_RATE
            thump = np.sin(ph) * np.exp(-pt / 0.056) * (1.0 - np.exp(-pt / 0.004))
            amp = 0.11 if bt < box_s else (0.24 if bt < punch_s else 0.19)
            pulse[idx : idx + plen] += thump * amp
        bt += period

    left = wind_l * 0.22 + drone + pulse
    right = wind_r * 0.22 + drone + pulse

    for st, fr, dr, am, pn in [
        (0.42, 698.46, 1.7, 0.10, 0.18),
        (box_s + 0.35, 523.25, 1.9, 0.12, -0.22),
        (rev_s + 0.25, 415.30, 2.0, 0.14, 0.24),
        (brk_s + 0.15, 349.23, 1.9, 0.14, -0.18),
        (punch_s + 0.25, 261.63, 2.5, 0.16, 0.0),
    ]:
        add_music_box_note(left, right, st, fr, dr, am, pn, detune_hz=2.1)

    env = np.ones(n, dtype=np.float64)
    fin = int(0.25 * SAMPLE_RATE)
    env[:fin] = np.linspace(0.25, 1.0, fin)
    d0 = int(max(0.0, punch_s - 0.45) * SAMPLE_RATE)
    d1 = int(punch_s * SAMPLE_RATE)
    d2 = int(min(dur_sec, punch_s + 0.35) * SAMPLE_RATE)
    if d0 < d1 < d2 <= n:
        env[d0:d1] *= np.linspace(1.0, 0.12, d1 - d0)
        env[d1:d2] *= np.linspace(0.12, 0.88, d2 - d1)
    fout = int(0.70 * SAMPLE_RATE)
    env[-fout:] *= np.linspace(1.0, 0.0, fout)

    left *= env
    right *= env
    norm = 0.65 / max(np.max(np.abs(left)), np.max(np.abs(right)), 1e-6)
    write_wav_stereo(AUDIO_OUT_DIR / "ep24_bgm.wav", left * norm, right * norm)

    # 2. Dusk Roadside Breeze + Distant Maghrib Bell Intro (1.7s)
    dur_d = 1.7
    nd = int(dur_d * SAMPLE_RATE)
    td = np.arange(nd, dtype=np.float64) / SAMPLE_RATE
    breeze = (
        one_pole_lowpass(rng.normal(0.0, 0.82, nd), 1450.0)
        - one_pole_lowpass(rng.normal(0.0, 0.82, nd), 240.0)
    ) * np.clip(td / 0.24, 0.0, 1.0) * np.exp(-np.maximum(0.0, td - 0.48) / 0.52)
    bell = np.sin(2.0 * np.pi * 622.25 * td) * np.exp(-td / 0.55) * 0.26
    sub_i = int(0.45 * SAMPLE_RATE)
    ts = np.arange(nd - sub_i, dtype=np.float64) / SAMPLE_RATE
    sub = np.sin(2.0 * np.pi * np.cumsum(36.0 + 58.0 * np.exp(-ts / 0.08)) / SAMPLE_RATE) * np.exp(-ts / 0.42)
    sig_d = breeze * 0.55 + bell
    sig_d[sub_i:] += sub * 0.68
    sig_d = sig_d / max(np.max(np.abs(sig_d)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep24_dusk_sfx.wav", sig_d, np.roll(sig_d, 26))

    # 3. Brass Chest Latch Snap + Heavy Lid Creak (1.6s)
    dur_l = 1.6
    nl = int(dur_l * SAMPLE_RATE)
    tl = np.arange(nl, dtype=np.float64) / SAMPLE_RATE
    snap = (
        0.72 * np.sin(2.0 * np.pi * 1240.0 * tl) * np.exp(-tl / 0.032)
        + 0.48 * np.sin(2.0 * np.pi * 380.0 * tl) * np.exp(-tl / 0.065)
    )
    crk_i = int(0.18 * SAMPLE_RATE)
    tc = np.arange(nl - crk_i, dtype=np.float64) / SAMPLE_RATE
    creak = (
        np.sin(2.0 * np.pi * (165.0 + 38.0 * np.sin(2.0 * np.pi * 6.5 * tc)) * tc)
        * np.exp(-tc / 0.48)
        * 0.55
    )
    sig_l = snap.copy()
    sig_l[crk_i:] += creak
    sig_l = sig_l / max(np.max(np.abs(sig_l)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep24_latch_sfx.wav", sig_l, np.roll(sig_l, 22))

    # 4. Contract Reveal Dissonant Chord Swell (1.6s)
    dur_r = 1.6
    nr = int(dur_r * SAMPLE_RATE)
    tr = np.arange(nr, dtype=np.float64) / SAMPLE_RATE
    sw_env = np.clip(tr / 0.34, 0.0, 1.0) * np.exp(-np.maximum(0.0, tr - 0.80) / 0.36)
    chord = (
        0.46 * np.sin(2.0 * np.pi * 138.59 * tr)
        + 0.34 * np.sin(2.0 * np.pi * 207.65 * tr)
        + 0.24 * np.sin(2.0 * np.pi * 261.63 * tr)
    ) * sw_env
    sig_r = chord / max(np.max(np.abs(chord)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep24_reveal_sfx.wav", sig_r, np.roll(sig_r, 30))

    # 5. Dry Dead Grave Leaves Rustle + Eerie Gust (1.65s)
    dur_rs = 1.65
    nrs = int(dur_rs * SAMPLE_RATE)
    trs = np.arange(nrs, dtype=np.float64) / SAMPLE_RATE
    gust = (
        one_pole_lowpass(rng.normal(0.0, 0.65, nrs), 2200.0)
        * np.clip(trs / 0.16, 0.0, 1.0)
        * np.exp(-np.maximum(0.0, trs - 0.90) / 0.30)
        * 0.36
    )
    for st_r in (0.18, 0.52, 0.88):
        idx = int(st_r * SAMPLE_RATE)
        rlen = min(int(0.28 * SAMPLE_RATE), nrs - idx)
        tr_sub = np.arange(rlen, dtype=np.float64) / SAMPLE_RATE
        crackle = (
            (one_pole_lowpass(rng.normal(0.0, 1.0, rlen), 5200.0)
             - one_pole_lowpass(rng.normal(0.0, 1.0, rlen), 1600.0))
            * np.exp(-tr_sub / 0.11)
        )
        gust[idx : idx + rlen] += crackle * 0.85
    sig_rs = gust / max(np.max(np.abs(gust)), 1e-6) * 0.85
    write_wav_stereo(AUDIO_OUT_DIR / "ep24_rustle_sfx.wav", sig_rs, np.roll(sig_rs, 24))


async def main() -> None:
    timeline_payload = await generate_narration_and_timeline(
        "ep24", SCENES, AUDIO_OUT_DIR, DATA_OUT_DIR
    )
    scene_map = {s["id"]: s for s in timeline_payload["scenes"]}
    total_frames = int(timeline_payload["totalFrames"])

    s_hook = scene_map["hook"]
    s_box = scene_map["cashbox_inspect"]
    s_rev = scene_map["contract_reveal"]
    planned_cuts = [
        ("hook_bend", s_hook["startFrame"]),
        ("hook_ratna", s_hook["startFrame"] + round(s_hook["durationFrames"] * 0.48)),
        ("elder_warn", scene_map["elder_warn"]["startFrame"]),
        ("cashbox_3a_open", s_box["startFrame"]),
        ("cashbox_3b_bills", s_box["startFrame"] + round(s_box["durationFrames"] * 0.50)),
        ("contract_4a_macro", s_rev["startFrame"]),
        ("contract_4b_shock", s_rev["startFrame"] + round(s_rev["durationFrames"] * 0.52)),
        ("broker_voice", scene_map["broker_voice"]["startFrame"]),
        ("punchline", scene_map["punchline"]["startFrame"]),
    ]
    validate_min_shot_frames(planned_cuts, total_frames, min_frames=45)

    build_ep24_audio_assets(timeline_payload)
    print(
        json.dumps(
            {
                "narrationWav": str(AUDIO_OUT_DIR / "ep24_narration.wav"),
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
