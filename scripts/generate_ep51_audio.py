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
        "speaker": "galih",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+21%",
        "pitch": "-2Hz",
        "text": (
            "Jam dua lewat lima belas saat hujan deras mengguyur teras kos, meteran listrik kamar sebelah terus berbunyi nyaring. "
            "Padahal kamar nomor sembilan sudah digembok kosong sejak empat tahun lalu."
        ),
        "gapAfterMs": 130,
        "endHoldMs": 0,
        "crimsonWords": {"hujan", "nyaring", "kosong"},
        "goldWords": {"meteran", "listrik", "sembilan", "empat", "tahun"},
    },
    {
        "id": "neighbor_warn",
        "speaker": "wulan",
        "voice": "id-ID-GadisNeural",
        "rate": "+24%",
        "pitch": "-2Hz",
        "text": (
            "Jangan pernah isi token untuk kamar sembilan itu, Mas. Penghuni lamanya meninggal sendirian saat listrik padam di malam hujan seperti ini."
        ),
        "gapAfterMs": 130,
        "endHoldMs": 0,
        "crimsonWords": {"jangan", "meninggal", "padam"},
        "goldWords": {"token", "sembilan", "listrik"},
    },
    {
        "id": "meter_inspect",
        "speaker": "galih",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+21%",
        "pitch": "-2Hz",
        "text": (
            "Karena tidak bisa tidur dan butuh lembur tugas besok pagi, aku tetap memasukkan kode token dua puluh ribu agar bunyinya berhenti. "
            "Seketika layar meteran berkedip merah dan tombol angkanya tertekan sendiri."
        ),
        "gapAfterMs": 130,
        "endHoldMs": 0,
        "crimsonWords": {"merah", "sendiri", "tertekan"},
        "goldWords": {"token", "dua", "puluh", "ribu", "meteran"},
    },
    {
        "id": "token_reveal",
        "speaker": "galih",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+21%",
        "pitch": "-3Hz",
        "text": (
            "Saat kubaca ulang struk pembelian token di bawah lampu teras, tengkukku langsung merinding. "
            "Di kolom pemakaian tercatat daya mengalir penuh, padahal saklar utama kamar sembilan sudah dicabut sejak lama."
        ),
        "gapAfterMs": 130,
        "endHoldMs": 0,
        "crimsonWords": {"merinding", "penuh", "dicabut"},
        "goldWords": {"struk", "token", "daya", "sembilan"},
    },
    {
        "id": "door_voice",
        "speaker": "darmo",
        "voice": "en-AU-WilliamMultilingualNeural",
        "rate": "+15%",
        "pitch": "-9Hz",
        "text": (
            "Terima kasih sudah menyalakan lampu kamarku lagi, Nak. Sekarang giliran kamarmu yang kugantikan gelapnya malam ini."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"kamarmu", "gelapnya", "malam"},
        "goldWords": {"terima", "kasih", "lampu"},
    },
    {
        "id": "punchline",
        "speaker": "galih",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+21%",
        "pitch": "-4Hz",
        "text": (
            "Begitu petir menyambar di luar pagar, pintu kamar sembilan kembali terkunci berkarat tanpa ada siapa pun. "
            "Namun meteran di depan kamarku sendiri mendadak mati total dengan layar bertuliskan Terima Kasih Galih."
        ),
        "gapAfterMs": 0,
        "endHoldMs": 680,
        "crimsonWords": {"petir", "mati", "total"},
        "goldWords": {"terima", "kasih", "galih", "meteran"},
    },
]


def build_ep51_audio_assets(timeline: dict) -> None:
    dur_sec = float(timeline["totalDurationSec"])
    n = int(np.ceil(dur_sec * SAMPLE_RATE))
    t = np.arange(n, dtype=np.float64) / SAMPLE_RATE
    scenes = {s["id"]: s for s in timeline["scenes"]}

    insp_s = scenes["meter_inspect"]["startSec"]
    rev_s = scenes["token_reveal"]["startSec"]
    door_s = scenes["door_voice"]["startSec"]
    punch_s = scenes["punchline"]["startSec"]

    rng = np.random.default_rng(5111)

    # 1. E Minor Rainstorm Ambience (rain bed + porch hum + drone + heartbeat + music box)
    rain_l = one_pole_lowpass(rng.normal(0.0, 0.28, n), 950.0) * 0.40
    rain_r = one_pole_lowpass(rng.normal(0.0, 0.28, n), 950.0) * 0.40
    porch_hum = (
        0.058 * np.sin(2.0 * np.pi * 100.0 * t)
        + 0.025 * np.sin(2.0 * np.pi * 200.0 * t)
    ) * (0.82 + 0.18 * np.sin(2.0 * np.pi * 0.30 * t))

    drone = (
        0.24 * np.sin(2.0 * np.pi * 41.20 * t)  # E1
        + 0.15 * np.sin(2.0 * np.pi * 61.74 * t)  # B1
        + 0.08 * np.clip((t - insp_s) / 2.2, 0.2, 1.0) * np.sin(2.0 * np.pi * 98.00 * t)  # G2
    )

    pulse = np.zeros(n, dtype=np.float64)
    bt = 0.50
    period = 60.0 / 66.0
    while bt < dur_sec - 0.85:
        idx = int(bt * SAMPLE_RATE)
        plen = min(int(0.16 * SAMPLE_RATE), n - idx)
        if plen > 0:
            pt = np.arange(plen, dtype=np.float64) / SAMPLE_RATE
            f_curve = 54.0 * np.exp(-pt / 0.034) + 31.0
            ph = 2.0 * np.pi * np.cumsum(f_curve) / SAMPLE_RATE
            thump = np.sin(ph) * np.exp(-pt / 0.055) * (1.0 - np.exp(-pt / 0.004))
            amp = 0.11 if bt < insp_s else (0.24 if bt < punch_s else 0.19)
            pulse[idx : idx + plen] += thump * amp
        bt += period

    left = porch_hum + rain_l + drone + pulse
    right = porch_hum + rain_r + drone + pulse

    for st, fr, dr, am, pn in [
        (0.45, 659.25, 1.8, 0.10, 0.18),              # E5
        (insp_s + 0.25, 622.25, 1.7, 0.12, -0.22),    # D#5 tense
        (rev_s + 0.25, 493.88, 2.0, 0.14, 0.24),      # B4
        (door_s + 0.16, 392.00, 1.9, 0.14, -0.18),    # G4
        (punch_s + 0.25, 329.63, 2.5, 0.16, 0.0),     # E4
    ]:
        add_music_box_note(left, right, st, fr, dr, am, pn, detune_hz=2.0)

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
    write_wav_stereo(AUDIO_OUT_DIR / "ep51_bgm.wav", left * norm, right * norm)

    # 2. Rain Burst + Rapid PLN Prepaid Meter Low-Credit Beeps (1.7s)
    dur_b = 1.7
    nb = int(dur_b * SAMPLE_RATE)
    tb = np.arange(nb, dtype=np.float64) / SAMPLE_RATE
    burst = (
        one_pole_lowpass(rng.normal(0.0, 0.85, nb), 1200.0)
        * np.clip(tb / 0.14, 0.0, 1.0)
        * np.exp(-np.maximum(0.0, tb - 0.65) / 0.50)
        * 0.36
    )
    beeps = np.zeros(nb, dtype=np.float64)
    for bt0 in (0.14, 0.46, 0.78, 1.10):
        mask = (tb >= bt0) & (tb < bt0 + 0.14)
        dt = np.maximum(0.0, tb - bt0)
        beep_env = np.clip(dt / 0.008, 0.0, 1.0) * np.clip((0.14 - dt) / 0.012, 0.0, 1.0)
        beeps += np.sin(2.0 * np.pi * 2400.0 * dt) * beep_env * mask * 0.48
    sig_b = burst + beeps
    sig_b = sig_b / max(np.max(np.abs(sig_b)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep51_beep_sfx.wav", sig_b, np.roll(sig_b, 20))

    # 3. Keypad Clicks + Ominous Relay Clunk & Electrical Hum Surge (1.6s)
    dur_k = 1.6
    nk = int(dur_k * SAMPLE_RATE)
    tk = np.arange(nk, dtype=np.float64) / SAMPLE_RATE
    clicks = np.zeros(nk, dtype=np.float64)
    for ct, cf in ((0.12, 1180.0), (0.30, 1460.0), (0.48, 1320.0), (0.68, 1620.0)):
        m = (tk >= ct) & (tk < ct + 0.08)
        dt = np.maximum(0.0, tk - ct)
        clicks += np.sin(2.0 * np.pi * cf * dt) * np.exp(-dt / 0.025) * m * 0.45
    clunk = (
        one_pole_lowpass(rng.normal(0.0, 0.96, nk), 3400.0)
        * np.exp(-((tk - 0.88) ** 2) / (2.0 * 0.02 ** 2))
        * 0.65
    )
    hum = (
        (0.5 * np.sin(2.0 * np.pi * 100.0 * tk) + 0.3 * np.sin(2.0 * np.pi * 300.0 * tk))
        * np.clip((tk - 0.88) / 0.08, 0.0, 1.0)
        * np.exp(-np.maximum(0.0, tk - 1.15) / 0.25)
        * 0.44
    )
    sig_k = clicks + clunk + hum
    sig_k = sig_k / max(np.max(np.abs(sig_k)), 1e-6) * 0.85
    write_wav_stereo(AUDIO_OUT_DIR / "ep51_keypad_sfx.wav", sig_k, np.roll(sig_k, 16))

    # 4. E-Minor Horror Chord Swell (1.6s)
    dur_rev = 1.6
    nrev = int(dur_rev * SAMPLE_RATE)
    trev = np.arange(nrev, dtype=np.float64) / SAMPLE_RATE
    sw_env = np.clip(trev / 0.32, 0.0, 1.0) * np.exp(-np.maximum(0.0, trev - 0.78) / 0.36)
    chord = (
        0.46 * np.sin(2.0 * np.pi * 164.81 * trev)  # E3
        + 0.34 * np.sin(2.0 * np.pi * 196.00 * trev)  # G3
        + 0.26 * np.sin(2.0 * np.pi * 233.08 * trev)  # Bb3
    ) * sw_env
    sig_rev = chord / max(np.max(np.abs(chord)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep51_reveal_sfx.wav", sig_rev, np.roll(sig_rev, 28))

    # 5. Distant Thunder Crack + Heavy MCB Breaker Snap-Off + Sub-Bass Drop (1.65s)
    dur_br = 1.65
    nbr = int(dur_br * SAMPLE_RATE)
    tbr = np.arange(nbr, dtype=np.float64) / SAMPLE_RATE
    thunder = (
        one_pole_lowpass(rng.normal(0.0, 0.95, nbr), 480.0)
        * np.clip(tbr / 0.06, 0.0, 1.0)
        * np.exp(-tbr / 0.65)
        * 0.64
    )
    snap = (
        one_pole_lowpass(rng.normal(0.0, 0.98, nbr), 3800.0)
        * np.exp(-((tbr - 0.24) ** 2) / (2.0 * 0.015 ** 2))
        * 0.72
    )
    drop = (
        np.sin(2.0 * np.pi * np.cumsum(260.0 * np.exp(-tbr / 0.42) + 33.0) / SAMPLE_RATE)
        * np.exp(-tbr / 0.62)
        * 0.56
    )
    sig_br = thunder + snap + drop
    sig_br = sig_br / max(np.max(np.abs(sig_br)), 1e-6) * 0.85
    write_wav_stereo(AUDIO_OUT_DIR / "ep51_breaker_sfx.wav", sig_br, np.roll(sig_br, 24))


async def main() -> None:
    import sys

    if "--bgm-only" in sys.argv:
        timeline_path = DATA_OUT_DIR / "ep51_timeline.json"
        timeline_payload = json.loads(timeline_path.read_text(encoding="utf-8"))
        build_ep51_audio_assets(timeline_payload)
        print(
            json.dumps(
                {
                    "bgmOnly": True,
                    "episode": "ep51",
                    "totalFrames": timeline_payload["totalFrames"],
                }
            )
        )
        return

    timeline_payload = await generate_narration_and_timeline(
        "ep51", SCENES, AUDIO_OUT_DIR, DATA_OUT_DIR
    )
    scene_map = {s["id"]: s for s in timeline_payload["scenes"]}
    total_frames = int(timeline_payload["totalFrames"])

    s_hook = scene_map["hook"]
    s_insp = scene_map["meter_inspect"]
    s_rev = scene_map["token_reveal"]
    planned_cuts = [
        ("hook_wide", s_hook["startFrame"]),
        ("hook_galih", s_hook["startFrame"] + round(s_hook["durationFrames"] * 0.48)),
        ("neighbor_warn", scene_map["neighbor_warn"]["startFrame"]),
        ("meter_walk", s_insp["startFrame"]),
        ("meter_macro", s_insp["startFrame"] + round(s_insp["durationFrames"] * 0.50)),
        ("token_macro", s_rev["startFrame"]),
        ("token_shock", s_rev["startFrame"] + round(s_rev["durationFrames"] * 0.52)),
        ("door_voice", scene_map["door_voice"]["startFrame"]),
        ("punchline", scene_map["punchline"]["startFrame"]),
    ]
    validate_min_shot_frames(planned_cuts, total_frames, min_frames=45)

    build_ep51_audio_assets(timeline_payload)
    print(
        json.dumps(
            {
                "narrationWav": str(AUDIO_OUT_DIR / "ep51_narration.wav"),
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
