import json
import wave
from pathlib import Path

import numpy as np

SAMPLE_RATE = 48000
ROOT_DIR = Path(__file__).resolve().parent.parent
TIMELINE_PATH = ROOT_DIR / "src" / "data" / "timeline.json"
AUDIO_OUT_DIR = ROOT_DIR / "public" / "audio"


def write_wav_stereo(path: Path, left: np.ndarray, right: np.ndarray) -> None:
    l_clipped = np.clip(left, -0.98, 0.98)
    r_clipped = np.clip(right, -0.98, 0.98)
    interleaved = np.column_stack((l_clipped, r_clipped))
    pcm = (interleaved * 32767.0).astype("<i2")
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SAMPLE_RATE)
        wf.writeframes(pcm.tobytes())


def one_pole_lowpass(signal: np.ndarray, cutoff_hz: float) -> np.ndarray:
    rc = 1.0 / (2.0 * np.pi * cutoff_hz)
    dt = 1.0 / SAMPLE_RATE
    alpha = dt / (rc + dt)
    out = np.empty_like(signal)
    acc = 0.0
    for idx in range(signal.shape[0]):
        acc = acc + alpha * (signal[idx] - acc)
        out[idx] = acc
    return out


def smooth_moving_avg(signal: np.ndarray, window: int) -> np.ndarray:
    if window <= 1:
        return signal
    kernel = np.ones(window, dtype=np.float64) / window
    return np.convolve(signal, kernel, mode="same")


def add_bell_note(
    buf_l: np.ndarray,
    buf_r: np.ndarray,
    start_sec: float,
    freq_hz: float,
    dur_sec: float,
    amp: float,
    pan: float = 0.0,
) -> None:
    start_idx = int(start_sec * SAMPLE_RATE)
    n = int(dur_sec * SAMPLE_RATE)
    if start_idx >= len(buf_l) or n <= 0:
        return
    end_idx = min(len(buf_l), start_idx + n)
    actual_n = end_idx - start_idx
    t = np.arange(actual_n, dtype=np.float64) / SAMPLE_RATE

    # Warm felt-piano / dark celesta harmonic recipe
    env = (1.0 - np.exp(-t / 0.014)) * np.exp(-t / (dur_sec * 0.34))
    tone = (
        0.68 * np.sin(2.0 * np.pi * freq_hz * t)
        + 0.22 * np.sin(2.0 * np.pi * (freq_hz * 2.0) * t) * np.exp(-t / 0.35)
        + 0.10 * np.sin(2.0 * np.pi * (freq_hz * 3.005) * t) * np.exp(-t / 0.18)
    ) * env * amp

    gain_l = np.sqrt(0.5 * (1.0 - pan))
    gain_r = np.sqrt(0.5 * (1.0 + pan))
    buf_l[start_idx:end_idx] += tone * gain_l
    buf_r[start_idx:end_idx] += tone * gain_r

    # Subtle stereo echo tap (~340ms)
    echo_delay = int(0.34 * SAMPLE_RATE)
    echo_start = start_idx + echo_delay
    if echo_start < len(buf_l):
        e_end = min(len(buf_l), echo_start + actual_n)
        e_len = e_end - echo_start
        buf_l[echo_start:e_end] += tone[:e_len] * gain_r * 0.26
        buf_r[echo_start:e_end] += tone[:e_len] * gain_l * 0.26


def build_bgm(timeline: dict) -> None:
    dur_sec = float(timeline["totalDurationSec"])
    n = int(np.ceil(dur_sec * SAMPLE_RATE))
    t = np.arange(n, dtype=np.float64) / SAMPLE_RATE

    scenes = {s["id"]: s for s in timeline["scenes"]}
    reveal_s = scenes["reveal"]["startSec"]
    twist_s = scenes["twist"]["startSec"]
    punch_s = scenes["punchline"]["startSec"]

    # 1. Deep D-minor dark ambient pad + sub drone
    lfo1 = 0.5 + 0.5 * np.sin(2.0 * np.pi * 0.11 * t)
    lfo2 = 0.5 + 0.5 * np.sin(2.0 * np.pi * 0.17 * t + 1.3)

    d1 = 36.71
    a1 = 55.00
    d2 = 73.42
    f2 = 87.31
    a2 = 110.00
    bb2 = 116.54

    drone_mono = (
        0.34 * np.sin(2.0 * np.pi * d1 * t)
        + 0.20 * np.sin(2.0 * np.pi * d2 * t)
        + 0.14 * np.sin(2.0 * np.pi * a1 * t)
    )
    pad_l = (
        drone_mono
        + 0.10 * lfo1 * np.sin(2.0 * np.pi * a2 * t + 0.2 * np.sin(2.0 * np.pi * 0.25 * t))
        + 0.08 * lfo2 * np.sin(2.0 * np.pi * f2 * t)
    )
    pad_r = (
        drone_mono
        + 0.10 * lfo1 * np.sin(2.0 * np.pi * (a2 * 1.003) * t + 0.4)
        + 0.08 * lfo2 * np.sin(2.0 * np.pi * (bb2 if False else f2 * 0.997) * t + 0.5)
    )

    # Dark minor-6th tension swell starting around reveal -> twist
    tension_mask = np.clip((t - (reveal_s - 1.5)) / 3.0, 0.0, 1.0)
    tension_tone = 0.09 * tension_mask * np.sin(2.0 * np.pi * bb2 * t)
    pad_l += tension_tone * (0.6 + 0.4 * lfo2)
    pad_r += tension_tone * (0.6 + 0.4 * (1.0 - lfo2))

    # 2. Muted heartbeat bass pulse (92 BPM = 0.652s beat)
    beat_period = 60.0 / 92.0
    pulse = np.zeros(n, dtype=np.float64)
    bt = 0.6
    while bt < dur_sec - 1.5:
        idx = int(bt * SAMPLE_RATE)
        plen = min(int(0.24 * SAMPLE_RATE), n - idx)
        if plen > 0:
            pt = np.arange(plen, dtype=np.float64) / SAMPLE_RATE
            f_inst = 68.0 * np.exp(-pt / 0.05) + 34.0
            phase = 2.0 * np.pi * np.cumsum(f_inst) / SAMPLE_RATE
            thump = np.sin(phase) * np.exp(-pt / 0.07) * (1.0 - np.exp(-pt / 0.004))
            # Intensify slightly after trap & reveal
            scale = 0.18 if bt < scenes["trap"]["startSec"] else (0.28 if bt < punch_s else 0.20)
            pulse[idx:idx + plen] += thump * scale
        bt += beat_period

    left = pad_l + pulse
    right = pad_r + pulse

    # 3. Sparse haunting felt-piano notes (D4, Eb4, A3, F4, C#4)
    motif = [
        (0.5, 293.66, 2.2, 0.14, -0.25),
        (2.4, 311.13, 2.0, 0.13, 0.25),
        (4.6, 220.00, 2.4, 0.15, -0.15),
        (7.5, 293.66, 2.2, 0.14, 0.20),
        (9.4, 349.23, 2.0, 0.14, -0.25),
        (12.2, 311.13, 2.2, 0.15, 0.30),
        (14.8, 293.66, 2.2, 0.15, -0.20),
        (17.5, 220.00, 2.4, 0.16, 0.15),
        (20.2, 293.66, 2.4, 0.17, -0.28),
        (22.1, 311.13, 2.2, 0.18, 0.28),
        (24.5, 277.18, 2.4, 0.18, -0.20),
        (28.0, 293.66, 2.4, 0.16, 0.22),
        (31.2, 311.13, 2.2, 0.16, -0.25),
        (34.5, 220.00, 2.4, 0.15, 0.15),
        (39.1, 293.66, 3.0, 0.18, 0.0),
    ]
    for st, fr, dr, am, pn in motif:
        add_bell_note(left, right, st, fr, dr, am, pn)

    # 4. Warm analog room air
    rng = np.random.default_rng(42)
    air_l = smooth_moving_avg(rng.normal(0.0, 0.004, n), 12)
    air_r = smooth_moving_avg(rng.normal(0.0, 0.004, n), 12)
    left += air_l
    right += air_r

    # 5. Master dynamic envelope: dramatic silent drop right before punchline, clean fade in/out
    env = np.ones(n, dtype=np.float64)
    fade_in_n = int(0.8 * SAMPLE_RATE)
    env[:fade_in_n] = np.linspace(0.0, 1.0, fade_in_n)

    # Dramatic tension gap right before punchline ("Setan paling seram...")
    drop_start = int(max(0.0, punch_s - 0.55) * SAMPLE_RATE)
    drop_mid = int(punch_s * SAMPLE_RATE)
    drop_recover = int(min(dur_sec, punch_s + 0.35) * SAMPLE_RATE)
    if drop_start < drop_mid < drop_recover <= n:
        env[drop_start:drop_mid] *= np.linspace(1.0, 0.08, drop_mid - drop_start)
        env[drop_mid:drop_recover] *= np.linspace(0.08, 0.85, drop_recover - drop_mid)

    # Gentle fade out over final 0.9s
    fade_out_n = int(0.9 * SAMPLE_RATE)
    env[-fade_out_n:] *= np.linspace(1.0, 0.0, fade_out_n)

    left *= env
    right *= env

    # Normalize safely to peak ~ -3 dBFS
    peak = max(np.max(np.abs(left)), np.max(np.abs(right)), 1e-6)
    norm = 0.65 / peak
    write_wav_stereo(AUDIO_OUT_DIR / "bgm_dark_thriller.wav", left * norm, right * norm)


def build_fluorescent_buzz() -> None:
    dur = 4.0
    n = int(dur * SAMPLE_RATE)
    t = np.arange(n, dtype=np.float64) / SAMPLE_RATE
    rng = np.random.default_rng(7)

    hum = (
        0.22 * np.sin(2.0 * np.pi * 100.0 * t)
        + 0.16 * np.sin(2.0 * np.pi * 200.0 * t)
        + 0.07 * np.sin(2.0 * np.pi * 300.0 * t)
    )
    hiss = smooth_moving_avg(rng.normal(0.0, 0.04, n), 4)
    sig = hum + hiss

    # Add two subtle electrical ballast flicker clicks
    for fc in (1.15, 2.75):
        idx = int(fc * SAMPLE_RATE)
        clen = int(0.045 * SAMPLE_RATE)
        ct = np.arange(clen, dtype=np.float64) / SAMPLE_RATE
        flicker = (
            0.35 * np.sin(2.0 * np.pi * 1450.0 * ct) + rng.normal(0.0, 0.25, clen)
        ) * np.exp(-ct / 0.008)
        sig[idx:idx + clen] += flicker

    # Smooth loop boundary fade
    fade = int(0.08 * SAMPLE_RATE)
    sig[:fade] *= np.linspace(0.0, 1.0, fade)
    sig[-fade:] *= np.linspace(1.0, 0.0, fade)
    sig *= 0.45
    write_wav_stereo(AUDIO_OUT_DIR / "sfx_fluorescent_buzz.wav", sig, sig * 0.96)


def build_cash_clink() -> None:
    dur = 0.75
    n = int(dur * SAMPLE_RATE)
    t = np.arange(n, dtype=np.float64) / SAMPLE_RATE
    rng = np.random.default_rng(11)

    sig = np.zeros(n, dtype=np.float64)
    # Tin latch tap + 2 bright coin clinks
    for offset, freqs, decay in [
        (0.02, [480.0, 910.0, 1420.0], 0.045),
        (0.11, [2420.0, 3890.0, 5610.0], 0.11),
        (0.24, [2680.0, 4120.0, 6080.0], 0.14),
    ]:
        idx = int(offset * SAMPLE_RATE)
        clen = n - idx
        ct = np.arange(clen, dtype=np.float64) / SAMPLE_RATE
        partials = sum(np.sin(2.0 * np.pi * f * ct) for f in freqs) / len(freqs)
        burst = rng.normal(0.0, 0.25, clen) * np.exp(-ct / 0.006)
        sig[idx:] += (partials * np.exp(-ct / decay) + burst) * 0.6

    sig = sig / max(np.max(np.abs(sig)), 1e-6) * 0.78
    write_wav_stereo(AUDIO_OUT_DIR / "sfx_cash_clink.wav", sig, np.roll(sig, 18))


def build_camera_click() -> None:
    dur = 0.55
    n = int(dur * SAMPLE_RATE)
    rng = np.random.default_rng(19)
    sig = np.zeros(n, dtype=np.float64)

    # Tactile click at 0.01s
    c1 = int(0.01 * SAMPLE_RATE)
    l1 = int(0.03 * SAMPLE_RATE)
    t1 = np.arange(l1, dtype=np.float64) / SAMPLE_RATE
    sig[c1:c1 + l1] += (
        0.5 * np.sin(2.0 * np.pi * 1650.0 * t1) + rng.normal(0.0, 0.5, l1)
    ) * np.exp(-t1 / 0.004)

    # Clean double recording beep at 0.13s and 0.26s
    for b_start, freq in [(0.13, 1980.0), (0.26, 2340.0)]:
        idx = int(b_start * SAMPLE_RATE)
        blen = int(0.085 * SAMPLE_RATE)
        bt = np.arange(blen, dtype=np.float64) / SAMPLE_RATE
        env = np.minimum(1.0, bt / 0.004) * np.exp(-bt / 0.032)
        sig[idx:idx + blen] += 0.42 * np.sin(2.0 * np.pi * freq * bt) * env

    sig = sig / max(np.max(np.abs(sig)), 1e-6) * 0.75
    write_wav_stereo(AUDIO_OUT_DIR / "sfx_camera_click.wav", sig, sig)


def build_door_creak() -> None:
    dur = 1.45
    n = int(dur * SAMPLE_RATE)
    t = np.arange(n, dtype=np.float64) / SAMPLE_RATE
    rng = np.random.default_rng(29)

    sig = np.zeros(n, dtype=np.float64)
    # Metallic lock bolt clack at 0.04s
    k_idx = int(0.04 * SAMPLE_RATE)
    k_len = int(0.06 * SAMPLE_RATE)
    kt = np.arange(k_len, dtype=np.float64) / SAMPLE_RATE
    sig[k_idx:k_idx + k_len] += (
        0.6 * np.sin(2.0 * np.pi * 620.0 * kt)
        + 0.4 * np.sin(2.0 * np.pi * 1190.0 * kt)
        + rng.normal(0.0, 0.3, k_len)
    ) * np.exp(-kt / 0.012)

    # Slow eerie wood/hinge creak from 0.20s to 1.35s
    s_idx = int(0.20 * SAMPLE_RATE)
    s_len = int(1.15 * SAMPLE_RATE)
    st = np.arange(s_len, dtype=np.float64) / SAMPLE_RATE
    # Irregular stick-slip frequency curve
    f_creak = 165.0 + 48.0 * np.sin(2.0 * np.pi * 2.3 * st) + 22.0 * np.sin(2.0 * np.pi * 9.5 * st)
    phase = 2.0 * np.pi * np.cumsum(f_creak) / SAMPLE_RATE
    grate = np.tanh(2.4 * np.sin(phase) + 0.9 * np.sin(2.1 * phase))
    creak_env = (1.0 - np.exp(-st / 0.12)) * np.exp(-np.maximum(0.0, st - 0.65) / 0.25)
    sig[s_idx:s_idx + s_len] += one_pole_lowpass(grate * creak_env, 950.0) * 0.55

    sig = sig / max(np.max(np.abs(sig)), 1e-6) * 0.80
    write_wav_stereo(AUDIO_OUT_DIR / "sfx_door_creak.wav", sig * 0.95, np.roll(sig, 24))


def build_twist_boom() -> None:
    dur = 2.2
    n = int(dur * SAMPLE_RATE)
    t = np.arange(n, dtype=np.float64) / SAMPLE_RATE
    rng = np.random.default_rng(37)

    hit_sec = 1.15
    hit_idx = int(hit_sec * SAMPLE_RATE)

    # Reverse whoosh riser before hit
    riser_t = t[:hit_idx]
    riser_env = (riser_t / hit_sec) ** 2.6
    noise_riser = one_pole_lowpass(rng.normal(0.0, 0.55, hit_idx), 700.0) * riser_env
    sub_riser = np.sin(2.0 * np.pi * (42.0 + 45.0 * (riser_t / hit_sec)) * riser_t) * riser_env * 0.4

    # Sub-bass cinema boom at hit
    tail_len = n - hit_idx
    bt = np.arange(tail_len, dtype=np.float64) / SAMPLE_RATE
    f_drop = 34.0 + 52.0 * np.exp(-bt / 0.09)
    b_phase = 2.0 * np.pi * np.cumsum(f_drop) / SAMPLE_RATE
    sub_boom = np.sin(b_phase) * np.exp(-bt / 0.48) * (1.0 - np.exp(-bt / 0.004))
    punch_transient = one_pole_lowpass(rng.normal(0.0, 0.7, tail_len), 320.0) * np.exp(-bt / 0.05)

    sig = np.zeros(n, dtype=np.float64)
    sig[:hit_idx] = noise_riser + sub_riser
    sig[hit_idx:] = sub_boom * 0.95 + punch_transient * 0.5

    sig = sig / max(np.max(np.abs(sig)), 1e-6) * 0.90
    write_wav_stereo(AUDIO_OUT_DIR / "sfx_twist_boom.wav", sig, sig)


def build_stamp_slam() -> None:
    dur = 0.6
    n = int(dur * SAMPLE_RATE)
    t = np.arange(n, dtype=np.float64) / SAMPLE_RATE
    rng = np.random.default_rng(53)

    f_thud = 40.0 + 95.0 * np.exp(-t / 0.028)
    phase = 2.0 * np.pi * np.cumsum(f_thud) / SAMPLE_RATE
    thud = np.sin(phase) * np.exp(-t / 0.11) * (1.0 - np.exp(-t / 0.002))
    slap = one_pole_lowpass(rng.normal(0.0, 0.85, n), 1800.0) * np.exp(-t / 0.015)

    sig = thud * 0.88 + slap * 0.55
    sig = sig / max(np.max(np.abs(sig)), 1e-6) * 0.88
    write_wav_stereo(AUDIO_OUT_DIR / "sfx_stamp_slam.wav", sig, sig)


def main() -> None:
    AUDIO_OUT_DIR.mkdir(parents=True, exist_ok=True)
    timeline = json.loads(TIMELINE_PATH.read_text(encoding="utf-8"))

    build_bgm(timeline)
    build_fluorescent_buzz()
    build_cash_clink()
    build_camera_click()
    build_door_creak()
    build_twist_boom()
    build_stamp_slam()
    print("Generated all BGM and SFX WAVs in", AUDIO_OUT_DIR)


if __name__ == "__main__":
    main()
