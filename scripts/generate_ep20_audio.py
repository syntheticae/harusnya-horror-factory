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
        "rate": "+14%",
        "pitch": "-2Hz",
        "text": (
            "Di pinggir kota ada rumah kontrakan sewa cuma tiga ratus ribu sebulan. "
            "Syarat dari pemiliknya cuma satu, jangan pernah menengok ke sumur tua di halaman belakang lewat jam dua pagi."
        ),
        "gapAfterMs": 150,
        "endHoldMs": 0,
        "crimsonWords": {"jangan", "sumur", "tua", "dua"},
        "goldWords": {"kontrakan", "tiga", "ratus", "ribu"},
    },
    {
        "id": "neighbor_warn",
        "speaker": "hendra",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+10%",
        "pitch": "-2Hz",
        "text": "Pindah besok pagi, Mbak. Tiga penyewa sebelum kamu semuanya pergi tanpa sempat mengambil barangnya.",
        "gapAfterMs": 160,
        "endHoldMs": 0,
        "crimsonWords": {"pindah", "pergi", "tanpa"},
        "goldWords": {"tiga", "penyewa", "barangnya"},
    },
    {
        "id": "well_crank",
        "speaker": "ratna",
        "voice": "id-ID-GadisNeural",
        "rate": "+15%",
        "pitch": "-2Hz",
        "text": (
            "Malam itu tepat jam dua pagi, aku terbangun karena suara katrol sumur berderit sendiri di luar. "
            "Begitu kusorot pakai senter, ember besinya naik pelan padahal tidak ada siapa pun di sana."
        ),
        "gapAfterMs": 160,
        "endHoldMs": 0,
        "crimsonWords": {"berderit", "sendiri", "tidak"},
        "goldWords": {"katrol", "sumur", "ember"},
    },
    {
        "id": "note_reveal",
        "speaker": "ratna",
        "voice": "id-ID-GadisNeural",
        "rate": "+15%",
        "pitch": "-3Hz",
        "text": (
            "Di dalam ember basah itu bukan air, melainkan tiga kunci kamar dan secarik pesan lusuh. "
            "Isinya cuma satu kalimat, kalau ember naik sendiri berarti pemilik lama ingin kamu masuk."
        ),
        "gapAfterMs": 160,
        "endHoldMs": 0,
        "crimsonWords": {"kunci", "sendiri", "masuk"},
        "goldWords": {"tiga", "pesan", "ember"},
    },
    {
        "id": "landlord_voice",
        "speaker": "broker",
        "voice": "en-AU-WilliamMultilingualNeural",
        "rate": "+6%",
        "pitch": "-8Hz",
        "text": "Sudah bangun, Neng? Makanya sewanya murah, soalnya yang di bawah cuma butuh teman ngobrol tiap malam.",
        "gapAfterMs": 180,
        "endHoldMs": 0,
        "crimsonWords": {"bawah", "teman", "ngobrol"},
        "goldWords": {"bangun", "sewanya", "murah"},
    },
    {
        "id": "punchline",
        "speaker": "ratna",
        "voice": "id-ID-GadisNeural",
        "rate": "+13%",
        "pitch": "-4Hz",
        "text": (
            "Saat aku menoleh ke arah gerbang, pemilik rumah sudah lenyap dan gembok pagar terkunci rapat dari luar. "
            "Sementara di papan tembok sumur muncul goresan merah, penyewa keempat, Ratna."
        ),
        "gapAfterMs": 0,
        "endHoldMs": 700,
        "crimsonWords": {"lenyap", "terkunci", "merah", "ratna"},
        "goldWords": {"gerbang", "keempat", "sumur"},
    },
]


def build_ep20_audio_assets(timeline: dict) -> None:
    dur_sec = float(timeline["totalDurationSec"])
    n = int(np.ceil(dur_sec * SAMPLE_RATE))
    t = np.arange(n, dtype=np.float64) / SAMPLE_RATE
    scenes = {s["id"]: s for s in timeline["scenes"]}

    crank_s = scenes["well_crank"]["startSec"]
    rev_s = scenes["note_reveal"]["startSec"]
    land_s = scenes["landlord_voice"]["startSec"]
    punch_s = scenes["punchline"]["startSec"]

    rng = np.random.default_rng(2020)

    # 1. Moonlit Courtyard Wind + Deep F Minor Sub Drone + Slow Water Drip Echo + Box Chimes
    air_l = one_pole_lowpass(rng.normal(0.0, 0.24, n), 1300.0) - one_pole_lowpass(
        rng.normal(0.0, 0.24, n), 220.0
    )
    air_r = one_pole_lowpass(rng.normal(0.0, 0.24, n), 1300.0) - one_pole_lowpass(
        rng.normal(0.0, 0.24, n), 220.0
    )
    drone = (
        0.29 * np.sin(2.0 * np.pi * 43.65 * t)  # F1
        + 0.17 * np.sin(2.0 * np.pi * 65.41 * t)  # C2
        + 0.08 * np.clip((t - crank_s) / 2.2, 0.2, 1.0) * np.sin(2.0 * np.pi * 103.83 * t)
    )

    pulse = np.zeros(n, dtype=np.float64)
    bt = 0.60
    period = 60.0 / 78.0
    while bt < dur_sec - 0.85:
        idx = int(bt * SAMPLE_RATE)
        plen = min(int(0.16 * SAMPLE_RATE), n - idx)
        if plen > 0:
            pt = np.arange(plen, dtype=np.float64) / SAMPLE_RATE
            drip = np.sin(2.0 * np.pi * (980.0 + 360.0 * pt) * pt) * np.exp(-pt / 0.014) * 0.14
            f_curve = 64.0 * np.exp(-pt / 0.032) + 33.0
            ph = 2.0 * np.pi * np.cumsum(f_curve) / SAMPLE_RATE
            thump = np.sin(ph) * np.exp(-pt / 0.056) * (1.0 - np.exp(-pt / 0.004))
            amp = 0.11 if bt < crank_s else (0.26 if bt < punch_s else 0.19)
            pulse[idx : idx + plen] += thump * amp + (drip if bt >= crank_s else drip * 0.4)
        bt += period

    left = air_l * 0.21 + drone + pulse
    right = air_r * 0.21 + drone + pulse

    for st, fr, dr, am, pn in [
        (crank_s + 0.35, 698.46, 1.8, 0.11, -0.22),
        (rev_s + 0.25, 523.25, 2.0, 0.14, 0.24),
        (land_s + 0.15, 415.30, 1.9, 0.14, -0.20),
        (punch_s + 0.25, 329.63, 2.5, 0.16, 0.0),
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
    write_wav_stereo(AUDIO_OUT_DIR / "ep20_bgm.wav", left * norm, right * norm)

    # 2. Nocturnal Courtyard Wind + Deep Well Echo Drip (1.7s)
    dur_n = 1.7
    nn = int(dur_n * SAMPLE_RATE)
    tn = np.arange(nn, dtype=np.float64) / SAMPLE_RATE
    breeze = (
        one_pole_lowpass(rng.normal(0.0, 0.85, nn), 1500.0)
        - one_pole_lowpass(rng.normal(0.0, 0.85, nn), 240.0)
    ) * np.clip(tn / 0.25, 0.0, 1.0) * np.exp(-np.maximum(0.0, tn - 0.5) / 0.55)
    sig_n = breeze * 0.52
    for d_t, amp_d in ((0.36, 0.72), (0.68, 0.44), (1.02, 0.26)):
        di = int(d_t * SAMPLE_RATE)
        dlen = min(int(0.18 * SAMPLE_RATE), nn - di)
        td = np.arange(dlen, dtype=np.float64) / SAMPLE_RATE
        sig_n[di : di + dlen] += np.sin(2.0 * np.pi * (820.0 + 480.0 * td) * td) * np.exp(-td / 0.025) * amp_d
    si = int(0.50 * SAMPLE_RATE)
    ts = np.arange(nn - si, dtype=np.float64) / SAMPLE_RATE
    sig_n[si:] += np.sin(2.0 * np.pi * np.cumsum(38.0 + 58.0 * np.exp(-ts / 0.08)) / SAMPLE_RATE) * np.exp(-ts / 0.42) * 0.68
    sig_n = sig_n / max(np.max(np.abs(sig_n)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep20_night_sfx.wav", sig_n, np.roll(sig_n, 24))

    # 3. Self-Turning Timber Windlass Creak + Wet Bucket Pull (1.7s)
    dur_cr = 1.7
    ncr = int(dur_cr * SAMPLE_RATE)
    tcr = np.arange(ncr, dtype=np.float64) / SAMPLE_RATE
    creak = (
        one_pole_lowpass(rng.normal(0.0, 0.9, ncr), 920.0)
        * (0.45 + 0.55 * np.abs(np.sin(2.0 * np.pi * 2.8 * tcr)))
        * np.clip(tcr / 0.12, 0.0, 1.0)
        * np.exp(-np.maximum(0.0, tcr - 1.1) / 0.30)
    )
    sig_cr = creak * 0.58 + 0.26 * np.sin(2.0 * np.pi * 195.0 * tcr) * np.sin(2.0 * np.pi * 4.2 * tcr) * np.exp(-tcr / 1.1)
    for k in range(5):
        ki = int((0.18 + k * 0.25) * SAMPLE_RATE)
        klen = min(int(0.07 * SAMPLE_RATE), ncr - ki)
        tk = np.arange(klen, dtype=np.float64) / SAMPLE_RATE
        sig_cr[ki : ki + klen] += np.sin(2.0 * np.pi * (460.0 - k * 22.0) * tk) * np.exp(-tk / 0.018) * 0.65
    sig_cr = sig_cr / max(np.max(np.abs(sig_cr)), 1e-6) * 0.86
    write_wav_stereo(AUDIO_OUT_DIR / "ep20_crank_sfx.wav", sig_cr, np.roll(sig_cr, 20))

    # 4. Damp Tenant Note Reveal Chord Swell (1.6s)
    dur_r = 1.6
    nr = int(dur_r * SAMPLE_RATE)
    tr = np.arange(nr, dtype=np.float64) / SAMPLE_RATE
    swell_env = np.clip(tr / 0.34, 0.0, 1.0) * np.exp(-np.maximum(0.0, tr - 0.80) / 0.36)
    chord = (
        0.46 * np.sin(2.0 * np.pi * 174.61 * tr)
        + 0.34 * np.sin(2.0 * np.pi * 261.63 * tr)
        + 0.24 * np.sin(2.0 * np.pi * 329.63 * tr)
    ) * swell_env
    sig_r = chord / max(np.max(np.abs(chord)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep20_reveal_sfx.wav", sig_r, np.roll(sig_r, 32))

    # 5. Courtyard Iron Gate Creak & Padlock Clank (1.65s)
    dur_lk = 1.65
    nlk = int(dur_lk * SAMPLE_RATE)
    tlk = np.arange(nlk, dtype=np.float64) / SAMPLE_RATE
    gate = (
        0.38 * np.sin(2.0 * np.pi * (310.0 - 90.0 * tlk) * tlk)
        + one_pole_lowpass(rng.normal(0.0, 0.65, nlk), 1800.0) * 0.32
    ) * np.clip(tlk / 0.14, 0.0, 1.0) * np.exp(-np.maximum(0.0, tlk - 0.96) / 0.22)
    snap_i = int(1.06 * SAMPLE_RATE)
    tsn = np.arange(nlk - snap_i, dtype=np.float64) / SAMPLE_RATE
    snap = (
        np.sin(2.0 * np.pi * 1120.0 * tsn) * np.exp(-tsn / 0.025) * 0.55
        + np.sin(2.0 * np.pi * np.cumsum(44.0 + 78.0 * np.exp(-tsn / 0.05)) / SAMPLE_RATE) * np.exp(-tsn / 0.19) * 0.90
    )
    sig_lk = gate * 0.48
    sig_lk[snap_i:] += snap
    sig_lk = sig_lk / max(np.max(np.abs(sig_lk)), 1e-6) * 0.86
    write_wav_stereo(AUDIO_OUT_DIR / "ep20_lock_sfx.wav", sig_lk, np.roll(sig_lk, 22))


async def main() -> None:
    timeline_payload = await generate_narration_and_timeline(
        "ep20", SCENES, AUDIO_OUT_DIR, DATA_OUT_DIR
    )
    scene_map = {s["id"]: s for s in timeline_payload["scenes"]}
    total_frames = int(timeline_payload["totalFrames"])

    s_hook = scene_map["hook"]
    s_crank = scene_map["well_crank"]
    s_rev = scene_map["note_reveal"]
    planned_cuts = [
        ("hook_courtyard", s_hook["startFrame"]),
        ("hook_ratna", s_hook["startFrame"] + round(s_hook["durationFrames"] * 0.48)),
        ("neighbor_warn", scene_map["neighbor_warn"]["startFrame"]),
        ("well_3a_approach", s_crank["startFrame"]),
        ("well_3b_bucket", s_crank["startFrame"] + round(s_crank["durationFrames"] * 0.50)),
        ("note_4a_macro", s_rev["startFrame"]),
        ("note_4b_shock", s_rev["startFrame"] + round(s_rev["durationFrames"] * 0.52)),
        ("landlord_voice", scene_map["landlord_voice"]["startFrame"]),
        ("punchline", scene_map["punchline"]["startFrame"]),
    ]
    validate_min_shot_frames(planned_cuts, total_frames, min_frames=45)

    build_ep20_audio_assets(timeline_payload)
    print(
        json.dumps(
            {
                "narrationWav": str(AUDIO_OUT_DIR / "ep20_narration.wav"),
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
