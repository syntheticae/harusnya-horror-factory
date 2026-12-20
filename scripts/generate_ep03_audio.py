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
        "text": "Rumah mewah tiga miliar... dijual cuma tiga ratus juta. Katanya angker. Padahal... ini jebakan paling kejam.",
        "gapAfterMs": 260,
        "endHoldMs": 0,
        "crimsonWords": {"tiga", "miliar", "angker", "jebakan", "kejam"},
        "goldWords": {"rumah", "mewah", "ratus", "juta"},
    },
    {
        "id": "horror_cutaway",
        "text": "Setiap jam dua belas malam, warga lihat sosok berbaju putih berdiri di balkon lantai dua... sambil nangis pelan.",
        "gapAfterMs": 320,
        "endHoldMs": 0,
        "crimsonWords": {"sosok", "putih", "balkon", "nangis"},
        "goldWords": {"jam", "dua", "belas", "malam"},
    },
    {
        "id": "escalation",
        "text": "Damar nggak percaya hantu. Baginya ini cuan gila. Tanpa cek notaris, agen misterius mendesak Damar langsung transfer DP delapan puluh juta... malam itu juga.",
        "gapAfterMs": 340,
        "endHoldMs": 0,
        "crimsonWords": {"tanpa", "notaris", "mendesak", "delapan", "puluh"},
        "goldWords": {"damar", "cuan", "transfer", "juta"},
    },
    {
        "id": "forensic_reveal",
        "text": "Besoknya Damar ke kantor BPN. Lututnya langsung lemas. Sertifikat itu palsu... dan pemilik aslinya bahkan nggak pernah jual rumah itu.",
        "gapAfterMs": 380,
        "endHoldMs": 0,
        "crimsonWords": {"bpn", "lemas", "palsu", "nggak", "pernah"},
        "goldWords": {"sertifikat", "pemilik", "aslinya"},
    },
    {
        "id": "dark_finance",
        "text": "Ternyata gosip hantu itu sengaja disebar komplotan mafia tanah. Mereka bayar figuran lima ratus ribu... buat bikin korban panik lalu setor DP hangus.",
        "gapAfterMs": 400,
        "endHoldMs": 0,
        "crimsonWords": {"mafia", "tanah", "figuran", "panik", "hangus"},
        "goldWords": {"lima", "ratus", "ribu", "korban"},
    },
    {
        "id": "punchline",
        "text": "Hantu di lantai dua nggak bisa ambil uangmu. Tapi rasa serakah... bisa.",
        "gapAfterMs": 0,
        "endHoldMs": 1150,
        "crimsonWords": {"hantu", "serakah", "uangmu"},
        "goldWords": {"lantai", "dua", "bisa"},
    },
]


def build_ep03_audio_assets(timeline: dict) -> None:
    dur_sec = float(timeline["totalDurationSec"])
    n = int(np.ceil(dur_sec * SAMPLE_RATE))
    t = np.arange(n, dtype=np.float64) / SAMPLE_RATE
    scenes = {s["id"]: s for s in timeline["scenes"]}

    cut_s = scenes["horror_cutaway"]["startSec"]
    esc_s = scenes["escalation"]["startSec"]
    rev_s = scenes["forensic_reveal"]["startSec"]
    fin_s = scenes["dark_finance"]["startSec"]
    punch_s = scenes["punchline"]["startSec"]

    rng = np.random.default_rng(303)

    # 1. BGM: Deep Horror Drone + Pelog Detuned Bells + Tense Heartbeat Pulse
    lfo1 = 0.5 + 0.5 * np.sin(2.0 * np.pi * 0.13 * t)
    lfo2 = 0.5 + 0.5 * np.sin(2.0 * np.pi * 0.21 * t + 0.7)

    drone_mono = (
        0.34 * np.sin(2.0 * np.pi * 36.71 * t)
        + 0.20 * np.sin(2.0 * np.pi * 73.42 * t)
        + 0.12 * np.sin(2.0 * np.pi * 55.00 * t)
    )
    pad_l = drone_mono + 0.10 * lfo1 * np.sin(2.0 * np.pi * 110.0 * t)
    pad_r = drone_mono + 0.10 * lfo1 * np.sin(2.0 * np.pi * 110.42 * t + 0.4)

    horror_mask = np.where((t >= cut_s - 0.3) & (t <= esc_s + 0.6), 1.0, 0.32)
    tension_mask = np.clip((t - (rev_s - 0.8)) / 2.4, 0.0, 1.0)
    shimmer = 0.08 * horror_mask * np.sin(2.0 * np.pi * 146.83 * t) + 0.09 * tension_mask * np.sin(2.0 * np.pi * 155.56 * t)
    pad_l += shimmer * lfo2
    pad_r += shimmer * (1.0 - lfo2)

    # Urgent 102 BPM heartbeat pulse
    beat_period = 60.0 / 102.0
    pulse = np.zeros(n, dtype=np.float64)
    bt = 0.48
    while bt < dur_sec - 1.2:
        idx = int(bt * SAMPLE_RATE)
        plen = min(int(0.22 * SAMPLE_RATE), n - idx)
        if plen > 0:
            pt = np.arange(plen, dtype=np.float64) / SAMPLE_RATE
            f_inst = 68.0 * np.exp(-pt / 0.045) + 35.0
            phase = 2.0 * np.pi * np.cumsum(f_inst) / SAMPLE_RATE
            thump = np.sin(phase) * np.exp(-pt / 0.065) * (1.0 - np.exp(-pt / 0.004))
            scale = 0.14 if bt < cut_s else (0.19 if bt < rev_s else (0.28 if bt < punch_s else 0.17))
            pulse[idx:idx + plen] += thump * scale
        bt += beat_period

    left = pad_l + pulse
    right = pad_r + pulse

    # Pelog-inspired detuned eerie metallophone / gamelan notes
    pelog_notes = [
        (cut_s + 0.15, 587.33, 2.0, 0.21, -0.35),  # D5
        (cut_s + 0.90, 622.25, 2.0, 0.19, 0.35),   # Eb5
        (cut_s + 1.65, 783.99, 2.1, 0.18, -0.25),  # G5
        (cut_s + 2.45, 554.37, 2.2, 0.20, 0.28),   # C#5
        (cut_s + 3.40, 466.16, 2.2, 0.18, -0.25),  # Bb4
        (cut_s + 4.30, 587.33, 2.0, 0.17, 0.30),   # D5
        (esc_s + 1.1, 293.66, 2.0, 0.14, -0.22),
        (esc_s + 3.6, 311.13, 2.0, 0.15, 0.25),
        (rev_s + 0.5, 277.18, 2.2, 0.16, -0.28),
        (rev_s + 2.9, 293.66, 2.2, 0.17, 0.28),
        (rev_s + 5.1, 311.13, 2.4, 0.18, -0.22),
        (fin_s + 1.3, 233.08, 2.4, 0.16, 0.20),
        (fin_s + 4.2, 293.66, 2.2, 0.15, -0.22),
        (punch_s + 0.22, 587.33, 2.5, 0.16, 0.0),
    ]
    for st, fr, dr, am, pn in pelog_notes:
        add_music_box_note(left, right, st, fr, dr, am, pn, detune_hz=2.1)

    wind = one_pole_lowpass(rng.normal(0.0, 0.036, n), 460.0)
    wind_env = np.where((t < esc_s) | ((t > rev_s) & (t < fin_s)), 1.0, 0.24)
    left += wind * wind_env
    right += np.roll(wind, 260) * wind_env

    env = np.ones(n, dtype=np.float64)
    fade_in_n = int(0.3 * SAMPLE_RATE)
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
    write_wav_stereo(AUDIO_OUT_DIR / "ep03_bgm.wav", left * norm, right * norm)

    # 2. SFX: Hook Horror Sting (1.15s)
    dur_h = 1.15
    nh = int(dur_h * SAMPLE_RATE)
    th = np.arange(nh, dtype=np.float64) / SAMPLE_RATE
    hit_t = 0.12
    hit_i = int(hit_t * SAMPLE_RATE)
    sig_h = np.zeros(nh, dtype=np.float64)
    sig_h[:hit_i] = one_pole_lowpass(rng.normal(0.0, 0.42, hit_i), 1700.0) * ((th[:hit_i] / hit_t) ** 2.0)
    bt_h = th[hit_i:] - hit_t
    f_drop = 38.0 + 78.0 * np.exp(-bt_h / 0.06)
    sub_h = np.sin(2.0 * np.pi * np.cumsum(f_drop) / SAMPLE_RATE) * np.exp(-bt_h / 0.40)
    cluster = (
        0.35 * np.sin(2.0 * np.pi * 622.25 * bt_h)
        + 0.35 * np.sin(2.0 * np.pi * 659.25 * bt_h)
        + 0.30 * np.sin(2.0 * np.pi * 932.33 * bt_h)
    ) * np.exp(-bt_h / 0.30)
    sig_h[hit_i:] += sub_h * 0.85 + cluster * 0.56
    sig_h = sig_h / max(np.max(np.abs(sig_h)), 1e-6) * 0.86
    write_wav_stereo(AUDIO_OUT_DIR / "ep03_sfx_hook_sting.wav", sig_h, np.roll(sig_h, 16))

    # 3. SFX: Haunted Balcony Ghost Wail & Night Wind (2.4s)
    dur_g = 2.4
    ng = int(dur_g * SAMPLE_RATE)
    tg = np.arange(ng, dtype=np.float64) / SAMPLE_RATE
    breath = one_pole_lowpass(rng.normal(0.0, 0.72, ng), 1200.0) - one_pole_lowpass(rng.normal(0.0, 0.65, ng), 340.0)
    wail_freq = 510.0 - 155.0 * (tg / dur_g) + 12.0 * np.sin(2.0 * np.pi * 5.2 * tg)
    wail = np.sin(2.0 * np.pi * np.cumsum(wail_freq) / SAMPLE_RATE)
    wail += 0.35 * np.sin(2.0 * np.pi * np.cumsum(wail_freq * 2.01) / SAMPLE_RATE)
    env_g = np.sin(np.pi * tg / dur_g) ** 1.4
    sig_g = (breath * 0.60 + wail * 0.40 * np.exp(-np.abs(tg - 1.1) / 0.55)) * env_g
    sig_g = sig_g / max(np.max(np.abs(sig_g)), 1e-6) * 0.76
    write_wav_stereo(AUDIO_OUT_DIR / "ep03_sfx_ghost_wail.wav", sig_g, np.roll(sig_g, 340))

    # 4. SFX: Folder Slide + DP Transfer Chime (0.8s)
    dur_f = 0.80
    nf = int(dur_f * SAMPLE_RATE)
    tf = np.arange(nf, dtype=np.float64) / SAMPLE_RATE
    slide = smooth_moving_avg(rng.normal(0.0, 0.5, nf), 7) * np.exp(-((tf - 0.14) ** 2) / (2 * 0.05 ** 2))
    ci = int(0.32 * SAMPLE_RATE)
    ct = tf[ci:] - 0.32
    ping = (
        0.55 * np.sin(2.0 * np.pi * 1760.0 * ct) * np.exp(-ct / 0.10)
        + 0.45 * np.sin(2.0 * np.pi * 2217.46 * np.maximum(0.0, ct - 0.08)) * (ct >= 0.08) * np.exp(-np.maximum(0.0, ct - 0.08) / 0.16)
    )
    sig_f = slide * 0.68
    sig_f[ci:] += ping * 0.52
    sig_f = sig_f / max(np.max(np.abs(sig_f)), 1e-6) * 0.78
    write_wav_stereo(AUDIO_OUT_DIR / "ep03_sfx_folder_slide.wav", sig_f, sig_f)

    # 5. SFX: BPN Forensic Scanner Alert + Sub Boom (1.9s)
    dur_a = 1.9
    na = int(dur_a * SAMPLE_RATE)
    ta = np.arange(na, dtype=np.float64) / SAMPLE_RATE
    ah = int(0.95 * SAMPLE_RATE)
    rt = ta[:ah]
    f_scan = 260.0 + 360.0 * (rt / 0.95)
    riser = (
        one_pole_lowpass(rng.normal(0.0, 0.42, ah), 950.0)
        + 0.36 * np.sin(2.0 * np.pi * np.cumsum(f_scan) / SAMPLE_RATE)
    ) * ((rt / 0.95) ** 2.0)
    bt_a = ta[ah:] - 0.95
    boom = np.sin(2.0 * np.pi * np.cumsum(36.0 + 60.0 * np.exp(-bt_a / 0.08)) / SAMPLE_RATE) * np.exp(-bt_a / 0.45)
    transient = one_pole_lowpass(rng.normal(0.0, 0.72, na - ah), 380.0) * np.exp(-bt_a / 0.045)
    sig_a = np.zeros(na, dtype=np.float64)
    sig_a[:ah] = riser
    sig_a[ah:] = boom * 0.95 + transient * 0.55
    sig_a = sig_a / max(np.max(np.abs(sig_a)), 1e-6) * 0.90
    write_wav_stereo(AUDIO_OUT_DIR / "ep03_sfx_bpn_alert.wav", sig_a, np.roll(sig_a, 18))


async def main() -> None:
    timeline_payload = await generate_narration_and_timeline(
        "ep03", SCENES, AUDIO_OUT_DIR, DATA_OUT_DIR
    )
    build_ep03_audio_assets(timeline_payload)
    print(json.dumps({
        "narrationWav": str(AUDIO_OUT_DIR / "ep03_narration.wav"),
        "totalDurationSec": timeline_payload["totalDurationSec"],
        "totalFrames": timeline_payload["totalFrames"],
        "scenes": timeline_payload["scenes"],
    }, indent=2))


if __name__ == "__main__":
    asyncio.run(main())
