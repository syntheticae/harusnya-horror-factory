import asyncio
import json
import re
import subprocess
import tempfile
import wave
from pathlib import Path

import numpy as np

VOICE = "id-ID-ArdiNeural"
RATE = "+5%"
PITCH = "-3Hz"
FPS = 30
SAMPLE_RATE = 48000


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


async def synthesize_beat(
    text: str,
    mp3_path: Path,
    voice: str = VOICE,
    rate: str = RATE,
    pitch: str = PITCH,
) -> list[dict]:
    import edge_tts

    last_err: Exception | None = None
    for attempt in range(1, 6):
        try:
            comm = edge_tts.Communicate(
                text,
                voice=voice,
                rate=rate,
                pitch=pitch,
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
        except Exception as err:
            last_err = err
            if attempt < 5:
                await asyncio.sleep([1.5, 3.0, 5.0, 8.0][attempt - 1])
    assert last_err is not None
    raise last_err


def sanitize_text_for_tts(text: str) -> str:
    """Strip prosody-breaking punctuation (non-decimal commas, semicolons, dashes) before TTS synthesis."""
    cleaned = re.sub(r"(?<!\d),(?!\d)", " ", text)
    cleaned = re.sub(r"[;—–]+", " ", cleaned)
    cleaned = re.sub(r"\s{2,}", " ", cleaned)
    return cleaned.strip()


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
                "clean": re.sub(r"[^a-z0-9]", "", tok.lower()),
                "startMs": ev["startMs"],
                "endMs": ev["endMs"],
            })
            continue

        hyphen_join = idx > 0 and text[idx - 1] == "-" and cursor == idx
        end_idx = idx + len(tok)

        punct = ""
        while end_idx < len(text) and text[end_idx] in ".,?!:;\"')—–":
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


async def generate_narration_and_timeline(
    prefix: str,
    scenes: list[dict],
    audio_out_dir: Path,
    data_out_dir: Path,
) -> dict:
    audio_out_dir.mkdir(parents=True, exist_ok=True)
    data_out_dir.mkdir(parents=True, exist_ok=True)

    with tempfile.TemporaryDirectory() as tmpdir:
        tmp = Path(tmpdir)
        segment_wavs: list[Path] = []
        timeline_scenes: list[dict] = []
        all_captions: list[dict] = []
        cumulative_ms = 0.0

        for i, scene in enumerate(scenes):
            voice = scene.get("voice", VOICE)
            rate = scene.get("rate", RATE)
            pitch = scene.get("pitch", PITCH)
            speaker = scene.get("speaker", "narrator")

            raw_mp3 = tmp / f"{prefix}_{i}_{scene['id']}.mp3"
            raw_wav = tmp / f"{prefix}_{i}_raw.wav"
            trim_wav = tmp / f"{prefix}_{i}_{scene['id']}.wav"

            tts_text = scene.get("ttsText") or sanitize_text_for_tts(scene["text"])
            if i > 0:
                await asyncio.sleep(0.5)
            events = await synthesize_beat(
                tts_text,
                raw_mp3,
                voice=voice,
                rate=rate,
                pitch=pitch,
            )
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
            pad_ms = scene["gapAfterMs"] if i < len(scenes) - 1 else scene["endHoldMs"]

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
                    "speaker": speaker,
                    "startMs": round(max(scene_start_ms, word_start), 1),
                    "endMs": round(min(scene_end_ms, max(word_start + 60.0, word_end)), 1),
                    "highlight": highlight,
                })

            timeline_scenes.append({
                "id": scene["id"],
                "speaker": speaker,
                "voice": voice,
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
        raw_master = tmp / f"{prefix}_narration_raw.wav"
        run_cmd([
            "ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", str(concat_list),
            "-c:a", "pcm_s16le",
            str(raw_master),
        ])

        narration_out = audio_out_dir / f"{prefix}_narration.wav"
        run_cmd([
            "ffmpeg", "-y", "-i", str(raw_master),
            "-af",
            "highpass=f=80,equalizer=f=240:t=q:w=1.2:g=1.5,equalizer=f=3200:t=q:w=1.4:g=2.5,"
            "acompressor=threshold=-18dB:ratio=3:attack=5:release=60:makeup=2,"
            "alimiter=limit=-1.5dB",
            "-ar", str(SAMPLE_RATE), "-ac", "2", "-c:a", "pcm_s16le",
            str(narration_out),
        ])

        active_dir = audio_out_dir / "active"
        active_dir.mkdir(parents=True, exist_ok=True)
        flac_out = active_dir / f"{prefix}_narration.flac"
        run_cmd([
            "ffmpeg", "-y", "-i", str(narration_out),
            "-c:a", "flac", "-compression_level", "8",
            str(flac_out),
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

        (data_out_dir / f"{prefix}_timeline.json").write_text(
            json.dumps(timeline_payload, indent=2), encoding="utf-8"
        )
        (data_out_dir / f"{prefix}_captions.json").write_text(
            json.dumps(all_captions, indent=2), encoding="utf-8"
        )

        return timeline_payload


def validate_min_shot_frames(
    boundaries: list[tuple[str, int]],
    total_frames: int,
    min_frames: int = 45,
) -> None:
    """Raise ValueError if any shot segment duration is below min_frames."""
    if not boundaries:
        raise ValueError("boundaries must not be empty")
    ordered = sorted(boundaries, key=lambda item: item[1])
    for idx, (label, start_frame) in enumerate(ordered):
        end_frame = ordered[idx + 1][1] if idx + 1 < len(ordered) else total_frames
        dur = end_frame - start_frame
        if dur < min_frames:
            raise ValueError(
                f"Shot '{label}' duration {dur}f is below {min_frames}f minimum "
                f"[{start_frame}..{end_frame}]"
            )
