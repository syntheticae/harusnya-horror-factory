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
        "speaker": "citra",
        "voice": "id-ID-GadisNeural",
        "rate": "+24%",
        "pitch": "-2Hz",
        "text": (
            "Jam dua lewat tiga puluh lima seusai lembur sendirian di gedung tua, lift yang kunaiki berhenti di lantai tiga belas. "
            "Padahal tombol gedung ini melompat dari dua belas langsung ke empat belas."
        ),
        "gapAfterMs": 130,
        "endHoldMs": 0,
        "crimsonWords": {"sendirian", "tiga", "belas"},
        "goldWords": {"lembur", "lift", "lantai", "empat"},
    },
    {
        "id": "guard_warn",
        "speaker": "yusuf",
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+21%",
        "pitch": "-3Hz",
        "text": (
            "Jangan keluar dari kabin dulu, Mbak. Di monitor kamera pos lobi, liftmu baru saja mencatat beban penuh untuk dua orang."
        ),
        "gapAfterMs": 130,
        "endHoldMs": 0,
        "crimsonWords": {"jangan", "penuh", "dua"},
        "goldWords": {"monitor", "kamera", "liftmu", "orang"},
    },
    {
        "id": "lift_inspect",
        "speaker": "citra",
        "voice": "id-ID-GadisNeural",
        "rate": "+24%",
        "pitch": "-2Hz",
        "text": (
            "Padahal dari lantai atas aku naik sendirian tanpa membawa barang berat. "
            "Begitu pintu besi bergeser terbuka, alarm beban berbunyi nyaring dan lampu lorong berkedip kehijauan."
        ),
        "gapAfterMs": 130,
        "endHoldMs": 0,
        "crimsonWords": {"sendirian", "alarm", "nyaring"},
        "goldWords": {"pintu", "besi", "beban", "berkedip"},
    },
    {
        "id": "log_reveal",
        "speaker": "citra",
        "voice": "id-ID-GadisNeural",
        "rate": "+24%",
        "pitch": "-3Hz",
        "text": (
            "Saat kulihat catatan layar monitor pos satpam, napasku langsung tercekat. "
            "Kamera merekam sosok pria berseragam kantor lama berdiri tepat di belakang bahuku sejak lantai dasar."
        ),
        "gapAfterMs": 130,
        "endHoldMs": 0,
        "crimsonWords": {"tercekat", "belakang", "bahuku"},
        "goldWords": {"monitor", "kamera", "sosok", "dasar"},
    },
    {
        "id": "shadow_voice",
        "speaker": "bayu",
        "voice": "en-AU-WilliamMultilingualNeural",
        "rate": "+15%",
        "pitch": "-9Hz",
        "text": (
            "Jangan buru-buru pulang, Mbak. Laporan lemburku di lantai tiga belas belum ada yang menandatangani sejak delapan tahun lalu."
        ),
        "gapAfterMs": 140,
        "endHoldMs": 0,
        "crimsonWords": {"tiga", "belas", "delapan"},
        "goldWords": {"pulang", "lemburku", "tahun"},
    },
    {
        "id": "punchline",
        "speaker": "citra",
        "voice": "id-ID-GadisNeural",
        "rate": "+24%",
        "pitch": "-3Hz",
        "text": (
            "Begitu pintu lift kembali menutup keras, kabin di depanku mendadak kosong tanpa jejak. "
            "Namun layar kamera lobi berubah merah dengan tulisan Shift Lembur Citra Dimulai."
        ),
        "gapAfterMs": 0,
        "endHoldMs": 680,
        "crimsonWords": {"kosong", "merah", "dimulai"},
        "goldWords": {"pintu", "lift", "shift", "citra"},
    },
]


def build_ep52_audio_assets(timeline: dict) -> None:
    dur_sec = float(timeline["totalDurationSec"])
    n = int(np.ceil(dur_sec * SAMPLE_RATE))
    t = np.arange(n, dtype=np.float64) / SAMPLE_RATE
    scenes = {s["id"]: s for s in timeline["scenes"]}

    insp_s = scenes["lift_inspect"]["startSec"]
    rev_s = scenes["log_reveal"]["startSec"]
    shd_s = scenes["shadow_voice"]["startSec"]
    punch_s = scenes["punchline"]["startSec"]

    rng = np.random.default_rng(5211)

    # 1. F# Minor Fluorescent Corridor Ambience (ballast hum + ventilation + drone + heartbeat + music box)
    ballast = (
        0.064 * np.sin(2.0 * np.pi * 100.0 * t)
        + 0.028 * np.sin(2.0 * np.pi * 200.0 * t)
    ) * (0.76 + 0.24 * np.sin(2.0 * np.pi * 0.42 * t))
    vent_l = one_pole_lowpass(rng.normal(0.0, 0.21, n), 520.0) * 0.36
    vent_r = one_pole_lowpass(rng.normal(0.0, 0.21, n), 520.0) * 0.36

    drone = (
        0.24 * np.sin(2.0 * np.pi * 46.25 * t)  # F#1
        + 0.14 * np.sin(2.0 * np.pi * 69.30 * t)  # C#2
        + 0.08 * np.clip((t - insp_s) / 2.2, 0.2, 1.0) * np.sin(2.0 * np.pi * 110.00 * t)  # A2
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

    left = ballast + vent_l + drone + pulse
    right = ballast + vent_r + drone + pulse

    for st, fr, dr, am, pn in [
        (0.45, 739.99, 1.8, 0.10, 0.18),              # F#5
        (insp_s + 0.25, 698.46, 1.7, 0.12, -0.22),    # F5 tense
        (rev_s + 0.25, 554.37, 2.0, 0.14, 0.24),      # C#5
        (shd_s + 0.16, 440.00, 1.9, 0.14, -0.18),     # A4
        (punch_s + 0.25, 369.99, 2.5, 0.16, 0.0),     # F#4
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
    write_wav_stereo(AUDIO_OUT_DIR / "ep52_bgm.wav", left * norm, right * norm)

    # 2. Metallic Elevator Arrival Chime (880 -> 660 Hz) + Brake Clunk (1.7s)
    dur_l = 1.7
    nl = int(dur_l * SAMPLE_RATE)
    tl = np.arange(nl, dtype=np.float64) / SAMPLE_RATE
    clunk = (
        one_pole_lowpass(rng.normal(0.0, 0.90, nl), 880.0)
        * np.exp(-((tl - 0.18) ** 2) / (2.0 * 0.04 ** 2))
        * 0.56
    )
    chime1 = np.sin(2.0 * np.pi * 880.0 * np.maximum(0.0, tl - 0.36)) * np.exp(-np.maximum(0.0, tl - 0.36) / 0.38) * (tl >= 0.36) * 0.44
    chime2 = np.sin(2.0 * np.pi * 660.0 * np.maximum(0.0, tl - 0.72)) * np.exp(-np.maximum(0.0, tl - 0.72) / 0.44) * (tl >= 0.72) * 0.46
    sig_l = clunk + chime1 + chime2
    sig_l = sig_l / max(np.max(np.abs(sig_l)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep52_lift_sfx.wav", sig_l, np.roll(sig_l, 20))

    # 3. Sliding Steel Door Scrape + Urgent Overload Buzzer (1.6s)
    dur_a = 1.6
    na = int(dur_a * SAMPLE_RATE)
    ta = np.arange(na, dtype=np.float64) / SAMPLE_RATE
    scrape = (
        one_pole_lowpass(rng.normal(0.0, 0.86, na), 2400.0)
        * np.clip(ta / 0.18, 0.0, 1.0)
        * np.exp(-np.maximum(0.0, ta - 0.48) / 0.24)
        * 0.42
    )
    buzz_gate = ((np.sin(2.0 * np.pi * 4.5 * ta) > 0.0) & (ta >= 0.45) & (ta < 1.45)).astype(np.float64)
    buzzer = (
        0.48 * np.sin(2.0 * np.pi * 440.0 * ta)
        + 0.30 * np.sin(2.0 * np.pi * 880.0 * ta)
    ) * buzz_gate * 0.56
    sig_a = scrape + buzzer
    sig_a = sig_a / max(np.max(np.abs(sig_a)), 1e-6) * 0.85
    write_wav_stereo(AUDIO_OUT_DIR / "ep52_alarm_sfx.wav", sig_a, np.roll(sig_a, 16))

    # 4. F#-Minor Horror Tritone Chord Swell (1.6s)
    dur_rev = 1.6
    nrev = int(dur_rev * SAMPLE_RATE)
    trev = np.arange(nrev, dtype=np.float64) / SAMPLE_RATE
    sw_env = np.clip(trev / 0.32, 0.0, 1.0) * np.exp(-np.maximum(0.0, trev - 0.78) / 0.36)
    chord = (
        0.46 * np.sin(2.0 * np.pi * 185.00 * trev)  # F#3
        + 0.34 * np.sin(2.0 * np.pi * 220.00 * trev)  # A3
        + 0.26 * np.sin(2.0 * np.pi * 261.63 * trev)  # C4
    ) * sw_env
    sig_rev = chord / max(np.max(np.abs(chord)), 1e-6) * 0.84
    write_wav_stereo(AUDIO_OUT_DIR / "ep52_reveal_sfx.wav", sig_rev, np.roll(sig_rev, 28))

    # 5. Heavy Hydraulic Elevator Door Slam + Ballast Drop + Sub-Bass Drop (1.65s)
    dur_sl = 1.65
    nsl = int(dur_sl * SAMPLE_RATE)
    tsl = np.arange(nsl, dtype=np.float64) / SAMPLE_RATE
    slam = (
        one_pole_lowpass(rng.normal(0.0, 0.96, nsl), 2200.0)
        * np.exp(-((tsl - 0.20) ** 2) / (2.0 * 0.035 ** 2))
        * 0.68
        + np.sin(2.0 * np.pi * 92.0 * tsl)
        * np.exp(-np.maximum(0.0, tsl - 0.20) / 0.14)
        * (tsl >= 0.20)
        * 0.50
    )
    drop = (
        np.sin(2.0 * np.pi * np.cumsum(280.0 * np.exp(-tsl / 0.42) + 33.0) / SAMPLE_RATE)
        * np.exp(-tsl / 0.62)
        * 0.58
    )
    sig_sl = slam + drop
    sig_sl = sig_sl / max(np.max(np.abs(sig_sl)), 1e-6) * 0.85
    write_wav_stereo(AUDIO_OUT_DIR / "ep52_slam_sfx.wav", sig_sl, np.roll(sig_sl, 24))


async def main() -> None:
    import sys

    if "--bgm-only" in sys.argv:
        timeline_path = DATA_OUT_DIR / "ep52_timeline.json"
        timeline_payload = json.loads(timeline_path.read_text(encoding="utf-8"))
        build_ep52_audio_assets(timeline_payload)
        print(
            json.dumps(
                {
                    "bgmOnly": True,
                    "episode": "ep52",
                    "totalFrames": timeline_payload["totalFrames"],
                }
            )
        )
        return

    timeline_payload = await generate_narration_and_timeline(
        "ep52", SCENES, AUDIO_OUT_DIR, DATA_OUT_DIR
    )
    scene_map = {s["id"]: s for s in timeline_payload["scenes"]}
    total_frames = int(timeline_payload["totalFrames"])

    s_hook = scene_map["hook"]
    s_insp = scene_map["lift_inspect"]
    s_rev = scene_map["log_reveal"]
    planned_cuts = [
        ("hook_wide", s_hook["startFrame"]),
        ("hook_citra", s_hook["startFrame"] + round(s_hook["durationFrames"] * 0.48)),
        ("guard_warn", scene_map["guard_warn"]["startFrame"]),
        ("lift_walk", s_insp["startFrame"]),
        ("lift_macro", s_insp["startFrame"] + round(s_insp["durationFrames"] * 0.50)),
        ("log_macro", s_rev["startFrame"]),
        ("log_shock", s_rev["startFrame"] + round(s_rev["durationFrames"] * 0.52)),
        ("shadow_voice", scene_map["shadow_voice"]["startFrame"]),
        ("punchline", scene_map["punchline"]["startFrame"]),
    ]
    validate_min_shot_frames(planned_cuts, total_frames, min_frames=45)

    build_ep52_audio_assets(timeline_payload)
    print(
        json.dumps(
            {
                "narrationWav": str(AUDIO_OUT_DIR / "ep52_narration.wav"),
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
