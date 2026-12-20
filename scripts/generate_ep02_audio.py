import asyncio
import json
import re
import subprocess
import tempfile
import wave
from pathlib import Path

import edge_tts
import numpy as np

VOICE = "id-ID-ArdiNeural"
RATE = "+5%"
PITCH = "-3Hz"
FPS = 30
SAMPLE_RATE = 48000

ROOT_DIR = Path(__file__).resolve().parent.parent
AUDIO_OUT_DIR = ROOT_DIR / "public" / "audio"
DATA_OUT_DIR = ROOT_DIR / "src" / "data"

SCENES = [
    {
        "id": "hook",
        "text": "Jangan pernah terima uang seratus ribu selicik ini... kalau pembelinya datang jam tiga pagi.",
        "gapAfterMs": 260,
        "endHoldMs": 0,
        "crimsonWords": {"jangan", "seratus", "ribu", "tiga", "pagi"},
        "goldWords": {"uang", "selicik", "pembelinya"},
    },
    {
        "id": "tuyul_cutaway",
        "text": "Kata orang pasar, kalau laci dikasih uang penglaris... bakal muncul tuyul yang nguras modal tiap malam.",
        "gapAfterMs": 320,
        "endHoldMs": 0,
        "crimsonWords": {"penglaris", "tuyul", "nguras"},
        "goldWords": {"laci", "modal", "malam"},
    },
    {
        "id": "escalation",
        "text": "Raka cuma ketawa denger mitos itu. Sampai pembeli berjaket hitam beli rokok pakai uang seratus ribu baru... tiga malam berturut-turut.",
        "gapAfterMs": 340,
        "endHoldMs": 0,
        "crimsonWords": {"jaket", "hitam", "seratus", "ribu", "tiga"},
        "goldWords": {"raka", "mitos", "malam", "berturutturut"},
    },
    {
        "id": "uv_reveal",
        "text": "Pas Raka cek pagi harinya... uang itu bukan berubah jadi daun. Warnanya luntur. Kertasnya licin. Nomor serinya... sama persis semua.",
        "gapAfterMs": 380,
        "endHoldMs": 0,
        "crimsonWords": {"daun", "luntur", "nomor", "serinya", "sama", "persis"},
        "goldWords": {"raka", "kertasnya", "licin"},
    },
    {
        "id": "dark_finance",
        "text": "Bukan tuyul yang nguras laci Raka. Tapi sindikat uang palsu yang incar kasir ngantuk jam tiga pagi. Modal cetak lima ribu... ditukar kembalian asli tujuh puluh lima ribu!",
        "gapAfterMs": 400,
        "endHoldMs": 0,
        "crimsonWords": {"sindikat", "uang", "palsu", "lima", "ribu", "tujuh", "puluh"},
        "goldWords": {"tuyul", "modal", "kembalian", "asli"},
    },
    {
        "id": "punchline",
        "text": "Tuyul cuma butuh sesajen. Penipu zaman sekarang... cuma butuh lo ngantuk lima detik.",
        "gapAfterMs": 0,
        "endHoldMs": 1150,
        "crimsonWords": {"tuyul", "penipu", "ngantuk", "lima", "detik"},
        "goldWords": {"sesajen", "sekarang"},
    },
]


def run_cmd(cmd: list[str]) -> str:
    res = subprocess.run(cmd, capture_output=True, text=True, check=True)
    return res.stdout.strip()


def probe_duration_ms(wav_path: Path) -> float:
    out = run_cmd([
        "ffprobe",
        "-v",
        "error",
        "-show_entries",
        "format=duration",
        "-of",
        "default=noprint_wrappers=1:nokey=1",
        str(wav_path),
    ])
    return float(out) * 1000.0


async def synthesize_beat(text: str, mp3_path: Path) -> list[dict]:
    comm = edge_tts.Communicate(
        text,
        voice=VOICE,
        rate=RATE,
        pitch=PITCH,
        boundary="WordBoundary",
    )
    events: list[dict] = []
    with open(mp3_path, "wb") as f:
        async for chunk in comm.stream():
            ctype = chunk.get("type")
            if ctype == "audio":
                f.write(chunk["data"])
            elif ctype == "WordBoundary":
                events.append({
                    "text": chunk["text"],
                    "startMs": chunk["offset"] / 10_000.0,
                    "endMs": (chunk["offset"] + chunk["duration"]) / 10_000.0,
                })
    return events


def align_punctuation(text: str, events: list[dict]) -> list[dict]:
    cursor = 0
    aligned: list[dict] = []
    lower_text = text.lower()

    for ev in events:
        tok = ev["text"]
        idx = lower_text.find(tok.lower(), cursor)
        if idx == -1:
            aligned.append({
                "display": tok,
                "clean": tok.lower(),
                "startMs": ev["startMs"],
                "endMs": ev["endMs"],
            })
            continue

        hyphen_join = idx > 0 and text[idx - 1] == "-" and cursor == idx
        end_idx = idx + len(tok)

        punct = ""
        while end_idx < len(text) and text[end_idx] in ".,?!:;\"')":
            punct += text[end_idx]
            end_idx += 1

        raw_slice = text[idx:idx + len(tok)] + punct
        cursor = end_idx
        while cursor < len(text) and text[cursor] == " ":
            cursor += 1

        if hyphen_join and aligned:
            prev = aligned[-1]
            prev["display"] = f"{prev['display']}-{raw_slice}"
            prev["clean"] = re.sub(r"[^a-z0-9]", "", prev["display"].lower())
            prev["endMs"] = max(prev["endMs"], ev["endMs"])
        else:
            aligned.append({
                "display": raw_slice,
                "clean": re.sub(r"[^a-z0-9]", "", tok.lower()),
                "startMs": ev["startMs"],
                "endMs": ev["endMs"],
            })

    return aligned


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


def add_music_box_note(
    buf_l: np.ndarray,
    buf_r: np.ndarray,
    start_sec: float,
    freq_hz: float,
    dur_sec: float,
    amp: float,
    pan: float = 0.0,
    detune_hz: float = 1.8,
) -> None:
    start_idx = int(start_sec * SAMPLE_RATE)
    n = int(dur_sec * SAMPLE_RATE)
    if start_idx >= len(buf_l) or n <= 0:
        return
    end_idx = min(len(buf_l), start_idx + n)
    actual_n = end_idx - start_idx
    t = np.arange(actual_n, dtype=np.float64) / SAMPLE_RATE

    # Unsettling eerie music-box wobble
    f_wobble = freq_hz + detune_hz * np.sin(2.0 * np.pi * 2.4 * t)
    phase = 2.0 * np.pi * np.cumsum(f_wobble) / SAMPLE_RATE
    env = (1.0 - np.exp(-t / 0.005)) * np.exp(-t / (dur_sec * 0.30))
    tone = (
        0.65 * np.sin(phase)
        + 0.25 * np.sin(phase * 2.01) * np.exp(-t / 0.25)
        + 0.12 * np.sin(phase * 3.98) * np.exp(-t / 0.10)
    ) * env * amp

    gain_l = np.sqrt(0.5 * (1.0 - pan))
    gain_r = np.sqrt(0.5 * (1.0 + pan))
    buf_l[start_idx:end_idx] += tone * gain_l
    buf_r[start_idx:end_idx] += tone * gain_r

    echo_delay = int(0.32 * SAMPLE_RATE)
    e_start = start_idx + echo_delay
    if e_start < len(buf_l):
        e_end = min(len(buf_l), e_start + actual_n)
        e_len = e_end - e_start
        buf_l[e_start:e_end] += tone[:e_len] * gain_r * 0.28
        buf_r[e_start:e_end] += tone[:e_len] * gain_l * 0.28


def build_ep02_audio_assets(timeline: dict) -> None:
    dur_sec = float(timeline["totalDurationSec"])
    n = int(np.ceil(dur_sec * SAMPLE_RATE))
    t = np.arange(n, dtype=np.float64) / SAMPLE_RATE
    scenes = {s["id"]: s for s in timeline["scenes"]}

    tuyul_s = scenes["tuyul_cutaway"]["startSec"]
    esc_s = scenes["escalation"]["startSec"]
    uv_s = scenes["uv_reveal"]["startSec"]
    fin_s = scenes["dark_finance"]["startSec"]
    punch_s = scenes["punchline"]["startSec"]

    # 1. BGM: Dark Sub Drone + Horror Music-Box in Tuyul Cutaway + Tense Thriller Pulse
    lfo1 = 0.5 + 0.5 * np.sin(2.0 * np.pi * 0.14 * t)
    lfo2 = 0.5 + 0.5 * np.sin(2.0 * np.pi * 0.23 * t + 0.9)

    drone_mono = (
        0.34 * np.sin(2.0 * np.pi * 36.71 * t)
        + 0.20 * np.sin(2.0 * np.pi * 73.42 * t)
        + 0.12 * np.sin(2.0 * np.pi * 55.00 * t)
    )
    pad_l = drone_mono + 0.11 * lfo1 * np.sin(2.0 * np.pi * 110.0 * t)
    pad_r = drone_mono + 0.11 * lfo1 * np.sin(2.0 * np.pi * 110.45 * t + 0.4)

    # Dissonant minor-2nd eerie shimmer during Tuyul & UV Reveal
    horror_mask = np.where((t >= tuyul_s - 0.3) & (t <= esc_s + 0.8), 1.0, 0.35)
    tension_mask = np.clip((t - (uv_s - 1.0)) / 2.5, 0.0, 1.0)
    shimmer = 0.08 * horror_mask * np.sin(2.0 * np.pi * 155.56 * t) + 0.09 * tension_mask * np.sin(2.0 * np.pi * 138.59 * t)
    pad_l += shimmer * lfo2
    pad_r += shimmer * (1.0 - lfo2)

    # Muted urgent heartbeat pulse (104 BPM = 0.577s)
    beat_period = 60.0 / 104.0
    pulse = np.zeros(n, dtype=np.float64)
    bt = 0.45
    while bt < dur_sec - 1.2:
        idx = int(bt * SAMPLE_RATE)
        plen = min(int(0.22 * SAMPLE_RATE), n - idx)
        if plen > 0:
            pt = np.arange(plen, dtype=np.float64) / SAMPLE_RATE
            f_inst = 70.0 * np.exp(-pt / 0.045) + 35.0
            phase = 2.0 * np.pi * np.cumsum(f_inst) / SAMPLE_RATE
            thump = np.sin(phase) * np.exp(-pt / 0.065) * (1.0 - np.exp(-pt / 0.004))
            scale = 0.15 if bt < tuyul_s else (0.20 if bt < uv_s else (0.29 if bt < punch_s else 0.18))
            pulse[idx:idx + plen] += thump * scale
        bt += beat_period

    left = pad_l + pulse
    right = pad_r + pulse

    # Chilling detuned music-box notes during Tuyul Cutaway + sparse thriller bells later
    mb_notes = [
        (tuyul_s + 0.15, 587.33, 1.8, 0.20, -0.35),  # D5
        (tuyul_s + 0.85, 622.25, 1.8, 0.19, 0.35),   # Eb5
        (tuyul_s + 1.55, 554.37, 2.0, 0.20, -0.25),  # C#5
        (tuyul_s + 2.35, 440.00, 2.2, 0.18, 0.30),   # A4
        (tuyul_s + 3.25, 587.33, 1.9, 0.17, -0.30),  # D5
        (tuyul_s + 4.10, 622.25, 2.0, 0.17, 0.25),   # Eb5
        (esc_s + 1.2, 293.66, 2.0, 0.14, -0.2),
        (esc_s + 3.4, 311.13, 2.0, 0.15, 0.25),
        (uv_s + 0.6, 277.18, 2.2, 0.16, -0.28),
        (uv_s + 2.8, 293.66, 2.2, 0.17, 0.28),
        (uv_s + 5.2, 311.13, 2.4, 0.18, -0.22),
        (fin_s + 1.2, 220.00, 2.4, 0.16, 0.20),
        (fin_s + 4.0, 293.66, 2.2, 0.15, -0.22),
        (punch_s + 0.25, 587.33, 2.5, 0.16, 0.0),
    ]
    for st, fr, dr, am, pn in mb_notes:
        add_music_box_note(left, right, st, fr, dr, am, pn)

    # Cold eerie wind wash in Tuyul cutaway & hook
    rng = np.random.default_rng(77)
    wind = one_pole_lowpass(rng.normal(0.0, 0.035, n), 480.0)
    wind_env = np.where((t < esc_s) | ((t > uv_s) & (t < fin_s)), 1.0, 0.25)
    left += wind * wind_env
    right += np.roll(wind, 240) * wind_env

    # Master BGM dynamic envelope with silent tension gap right before punchline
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
    write_wav_stereo(AUDIO_OUT_DIR / "ep02_bgm.wav", left * norm, right * norm)

    # 2. SFX: Hook Horror Sting (1.1s — glassy stab + deep sub drop right at 0.14s)
    dur_h = 1.1
    nh = int(dur_h * SAMPLE_RATE)
    th = np.arange(nh, dtype=np.float64) / SAMPLE_RATE
    hit_t = 0.12
    hit_i = int(hit_t * SAMPLE_RATE)
    sig_h = np.zeros(nh, dtype=np.float64)
    # Short sharp reverse swell into 0.12s
    sig_h[:hit_i] = one_pole_lowpass(rng.normal(0.0, 0.4, hit_i), 1600.0) * ((th[:hit_i] / hit_t) ** 2.0)
    bt_h = th[hit_i:] - hit_t
    f_drop = 38.0 + 75.0 * np.exp(-bt_h / 0.06)
    sub_h = np.sin(2.0 * np.pi * np.cumsum(f_drop) / SAMPLE_RATE) * np.exp(-bt_h / 0.38)
    # Dissonant icy horror cluster (D5 + Eb5 + G#5)
    cluster = (
        0.35 * np.sin(2.0 * np.pi * 587.33 * bt_h)
        + 0.35 * np.sin(2.0 * np.pi * 622.25 * bt_h)
        + 0.30 * np.sin(2.0 * np.pi * 830.61 * bt_h)
    ) * np.exp(-bt_h / 0.28)
    sig_h[hit_i:] += sub_h * 0.85 + cluster * 0.55
    sig_h = sig_h / max(np.max(np.abs(sig_h)), 1e-6) * 0.86
    write_wav_stereo(AUDIO_OUT_DIR / "ep02_sfx_hook_sting.wav", sig_h, np.roll(sig_h, 14))

    # 3. SFX: Tuyul Horror Whisper & Wind Swell (2.2s)
    dur_w = 2.2
    nw = int(dur_w * SAMPLE_RATE)
    tw = np.arange(nw, dtype=np.float64) / SAMPLE_RATE
    breath = one_pole_lowpass(rng.normal(0.0, 0.7, nw), 1100.0) - one_pole_lowpass(rng.normal(0.0, 0.65, nw), 320.0)
    mod = 0.5 + 0.5 * np.sin(2.0 * np.pi * 3.1 * tw)
    env_w = np.sin(np.pi * tw / dur_w) ** 1.3
    eerie_chord = (
        0.25 * np.sin(2.0 * np.pi * 587.33 * tw)
        + 0.25 * np.sin(2.0 * np.pi * 622.25 * tw)
    ) * np.exp(-np.abs(tw - 0.9) / 0.45)
    sig_w = (breath * mod * 0.65 + eerie_chord) * env_w
    sig_w = sig_w / max(np.max(np.abs(sig_w)), 1e-6) * 0.75
    write_wav_stereo(AUDIO_OUT_DIR / "ep02_sfx_tuyul_whisper.wav", sig_w, np.roll(sig_w, 320))

    # 4. SFX: Banknote Slide + Register Chime (0.65s)
    dur_b = 0.65
    nb = int(dur_b * SAMPLE_RATE)
    tb = np.arange(nb, dtype=np.float64) / SAMPLE_RATE
    slide = smooth_moving_avg(rng.normal(0.0, 0.5, nb), 6) * np.exp(-((tb - 0.14) ** 2) / (2 * 0.045 ** 2))
    c_i = int(0.24 * SAMPLE_RATE)
    ct = tb[c_i:] - 0.24
    chime = (
        0.55 * np.sin(2.0 * np.pi * 1864.6 * ct)
        + 0.35 * np.sin(2.0 * np.pi * 2793.8 * ct)
    ) * np.exp(-ct / 0.14)
    sig_b = slide * 0.7
    sig_b[c_i:] += chime * 0.5
    sig_b = sig_b / max(np.max(np.abs(sig_b)), 1e-6) * 0.78
    write_wav_stereo(AUDIO_OUT_DIR / "ep02_sfx_bill_slide.wav", sig_b, sig_b)

    # 5. SFX: UV Lamp Switch + Scanner Sweep Hum (1.8s)
    dur_u = 1.8
    nu = int(dur_u * SAMPLE_RATE)
    tu = np.arange(nu, dtype=np.float64) / SAMPLE_RATE
    click = np.zeros(nu, dtype=np.float64)
    cl_n = int(0.03 * SAMPLE_RATE)
    click[:cl_n] = rng.normal(0.0, 0.65, cl_n) * np.exp(-tu[:cl_n] / 0.005)
    f_sweep = 240.0 + 480.0 * np.sin(np.pi * tu / dur_u)
    uv_sweep = 0.30 * np.sin(2.0 * np.pi * np.cumsum(f_sweep) / SAMPLE_RATE)
    uv_hum = 0.25 * np.sin(2.0 * np.pi * 120.0 * tu) + 0.15 * np.sin(2.0 * np.pi * 240.0 * tu)
    u_env = np.minimum(1.0, tu / 0.06) * np.minimum(1.0, (dur_u - tu) / 0.15)
    sig_u = click + (uv_sweep + uv_hum) * u_env
    sig_u = sig_u / max(np.max(np.abs(sig_u)), 1e-6) * 0.78
    write_wav_stereo(AUDIO_OUT_DIR / "ep02_sfx_uv_hum.wav", sig_u, np.roll(sig_u, 22))

    # 6. SFX: Serial Match Alert Boom (1.9s, hit at 0.95s)
    dur_a = 1.9
    na = int(dur_a * SAMPLE_RATE)
    ta = np.arange(na, dtype=np.float64) / SAMPLE_RATE
    ah = int(0.95 * SAMPLE_RATE)
    riser_t = ta[:ah]
    riser = (
        one_pole_lowpass(rng.normal(0.0, 0.45, ah), 850.0)
        + 0.35 * np.sin(2.0 * np.pi * (160.0 + 260.0 * (riser_t / 0.95)) * riser_t)
    ) * ((riser_t / 0.95) ** 2.2)
    bt_a = ta[ah:] - 0.95
    boom = np.sin(2.0 * np.pi * np.cumsum(36.0 + 58.0 * np.exp(-bt_a / 0.08)) / SAMPLE_RATE) * np.exp(-bt_a / 0.45)
    transient = one_pole_lowpass(rng.normal(0.0, 0.75, na - ah), 380.0) * np.exp(-bt_a / 0.045)
    sig_a = np.zeros(na, dtype=np.float64)
    sig_a[:ah] = riser
    sig_a[ah:] = boom * 0.95 + transient * 0.55
    sig_a = sig_a / max(np.max(np.abs(sig_a)), 1e-6) * 0.90
    write_wav_stereo(AUDIO_OUT_DIR / "ep02_sfx_alert_boom.wav", sig_a, sig_a)


async def main() -> None:
    AUDIO_OUT_DIR.mkdir(parents=True, exist_ok=True)
    DATA_OUT_DIR.mkdir(parents=True, exist_ok=True)

    with tempfile.TemporaryDirectory() as tmpdir:
        tmp = Path(tmpdir)
        segment_wavs: list[Path] = []
        timeline_scenes: list[dict] = []
        all_captions: list[dict] = []
        cumulative_ms = 0.0

        for i, scene in enumerate(SCENES):
            raw_mp3 = tmp / f"ep02_{i}_{scene['id']}.mp3"
            raw_wav = tmp / f"ep02_{i}_raw.wav"
            trim_wav = tmp / f"ep02_{i}_{scene['id']}.wav"

            events = await synthesize_beat(scene["text"], raw_mp3)
            if not events:
                raise RuntimeError(f"No WordBoundary events returned for scene {scene['id']}")
            aligned = align_punctuation(scene["text"], events)

            run_cmd([
                "ffmpeg", "-y", "-i", str(raw_mp3),
                "-ar", str(SAMPLE_RATE), "-ac", "2", "-c:a", "pcm_s16le",
                str(raw_wav),
            ])
            raw_dur_ms = probe_duration_ms(raw_wav)

            first_word_start_ms = aligned[0]["startMs"]
            last_word_end_ms = aligned[-1]["endMs"]

            lead_trim_ms = max(0.0, first_word_start_ms - 55.0)
            tail_speech_end_ms = min(raw_dur_ms, last_word_end_ms + 135.0)
            speech_dur_ms = max(100.0, tail_speech_end_ms - lead_trim_ms)
            pad_ms = scene["gapAfterMs"] if i < len(SCENES) - 1 else scene["endHoldMs"]

            fade_out_start_s = max(0.0, (speech_dur_ms - 18.0) / 1000.0)
            af_chain = (
                f"atrim=start={lead_trim_ms / 1000.0:.4f}:end={tail_speech_end_ms / 1000.0:.4f},"
                f"asetpts=PTS-STARTPTS,"
                f"afade=t=in:st=0:d=0.012,"
                f"afade=t=out:st={fade_out_start_s:.4f}:d=0.015,"
                f"apad=pad_dur={pad_ms / 1000.0:.4f}"
            )
            run_cmd([
                "ffmpeg", "-y", "-i", str(raw_wav),
                "-af", af_chain,
                "-ar", str(SAMPLE_RATE), "-ac", "2", "-c:a", "pcm_s16le",
                str(trim_wav),
            ])

            seg_dur_ms = probe_duration_ms(trim_wav)
            segment_wavs.append(trim_wav)

            scene_start_ms = cumulative_ms
            scene_end_ms = cumulative_ms + seg_dur_ms

            for w in aligned:
                word_start = scene_start_ms + (w["startMs"] - lead_trim_ms)
                word_end = scene_start_ms + (w["endMs"] - lead_trim_ms)
                clean = w["clean"]
                highlight = "default"
                if clean in scene["crimsonWords"]:
                    highlight = "crimson"
                elif clean in scene["goldWords"]:
                    highlight = "gold"

                all_captions.append({
                    "text": w["display"],
                    "clean": clean,
                    "sceneId": scene["id"],
                    "startMs": round(max(scene_start_ms, word_start), 1),
                    "endMs": round(min(scene_end_ms, max(word_start + 60.0, word_end)), 1),
                    "highlight": highlight,
                })

            timeline_scenes.append({
                "id": scene["id"],
                "startMs": round(scene_start_ms, 1),
                "endMs": round(scene_end_ms, 1),
                "startSec": round(scene_start_ms / 1000.0, 3),
                "endSec": round(scene_end_ms / 1000.0, 3),
                "startFrame": round((scene_start_ms / 1000.0) * FPS),
                "endFrame": round((scene_end_ms / 1000.0) * FPS),
            })

            cumulative_ms = scene_end_ms

        concat_list = tmp / "concat.txt"
        concat_list.write_text(
            "\n".join(f"file '{p.as_posix()}'" for p in segment_wavs),
            encoding="utf-8",
        )
        raw_master = tmp / "ep02_narration_raw.wav"
        run_cmd([
            "ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", str(concat_list),
            "-c:a", "pcm_s16le",
            str(raw_master),
        ])

        narration_out = AUDIO_OUT_DIR / "ep02_narration.wav"
        run_cmd([
            "ffmpeg", "-y", "-i", str(raw_master),
            "-af",
            "highpass=f=80,equalizer=f=240:t=q:w=1.2:g=1.5,equalizer=f=3200:t=q:w=1.4:g=2.5,"
            "acompressor=threshold=-18dB:ratio=3:attack=5:release=60:makeup=2,"
            "alimiter=limit=-1.5dB",
            "-ar", str(SAMPLE_RATE), "-ac", "2", "-c:a", "pcm_s16le",
            str(narration_out),
        ])

        final_dur_ms = probe_duration_ms(narration_out)
        total_frames = round((final_dur_ms / 1000.0) * FPS)

        for idx, sc in enumerate(timeline_scenes):
            sc["startFrame"] = 0 if idx == 0 else timeline_scenes[idx - 1]["endFrame"]
            if idx == len(timeline_scenes) - 1:
                sc["endFrame"] = total_frames
            sc["durationFrames"] = sc["endFrame"] - sc["startFrame"]

        timeline_payload = {
            "fps": FPS,
            "totalDurationMs": round(final_dur_ms, 1),
            "totalDurationSec": round(final_dur_ms / 1000.0, 3),
            "totalFrames": total_frames,
            "voice": VOICE,
            "rate": RATE,
            "pitch": PITCH,
            "scenes": timeline_scenes,
        }

        (DATA_OUT_DIR / "ep02_timeline.json").write_text(
            json.dumps(timeline_payload, indent=2), encoding="utf-8"
        )
        (DATA_OUT_DIR / "ep02_captions.json").write_text(
            json.dumps(all_captions, indent=2), encoding="utf-8"
        )

        build_ep02_audio_assets(timeline_payload)

        print(json.dumps({
            "narrationWav": str(narration_out),
            "totalDurationSec": timeline_payload["totalDurationSec"],
            "totalFrames": total_frames,
            "captionCount": len(all_captions),
            "scenes": timeline_scenes,
        }, indent=2))


if __name__ == "__main__":
    asyncio.run(main())
