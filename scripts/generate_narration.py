import asyncio
import json
import os
import re
import subprocess
import tempfile
from pathlib import Path

import edge_tts

VOICE = "id-ID-ArdiNeural"
RATE = "+4%"
PITCH = "-3Hz"
FPS = 30
SAMPLE_RATE = 48000

ROOT_DIR = Path(__file__).resolve().parent.parent
AUDIO_OUT_DIR = ROOT_DIR / "public" / "audio"
DATA_OUT_DIR = ROOT_DIR / "src" / "data"

SCENES = [
    {
        "id": "hook",
        "text": "Tiap jam dua pagi, uang di laci kasir ini selalu kurang lima puluh ribu.",
        "gapAfterMs": 320,
        "endHoldMs": 0,
        "crimsonWords": {"lima", "puluh", "ribu"},
        "goldWords": {"dua", "pagi", "laci", "kurang"},
    },
    {
        "id": "escalation",
        "text": "Tiga puluh hari berturut-turut, satu setengah juta lenyap tanpa jejak. Padahal, pintu selalu terkunci rapat dari dalam.",
        "gapAfterMs": 380,
        "endHoldMs": 0,
        "crimsonWords": {"satu", "setengah", "juta", "lenyap"},
        "goldWords": {"tiga", "puluh", "pintu", "terkunci"},
    },
    {
        "id": "trap",
        "text": "Semua orang nuduh tuyul. Tapi Bima curiga. Malam itu, dia sembunyikan kamera kecil di balik toples.",
        "gapAfterMs": 420,
        "endHoldMs": 0,
        "crimsonWords": {"tuyul", "curiga", "kamera"},
        "goldWords": {"bima", "toples"},
    },
    {
        "id": "reveal",
        "text": "Jam dua lewat empat belas, pintu terbuka pelan pakai kunci cadangan. Bukan tuyul yang muncul di layar... melainkan bosnya sendiri.",
        "gapAfterMs": 420,
        "endHoldMs": 0,
        "crimsonWords": {"bukan", "tuyul", "bosnya", "sendiri"},
        "goldWords": {"empat", "belas", "kunci"},
    },
    {
        "id": "twist",
        "text": "Kenapa bos mencuri uang tokonya sendiri? Karena di kontrak kerja, semua selisih laci dipotong dari gaji Bima. Satu setengah juta... gaji Bima resmi nol rupiah.",
        "gapAfterMs": 480,
        "endHoldMs": 0,
        "crimsonWords": {"dipotong", "gaji", "nol", "rupiah"},
        "goldWords": {"kontrak", "satu", "setengah", "juta"},
    },
    {
        "id": "punchline",
        "text": "Setan paling seram nggak pernah kelihatan di kamera. Dia duduk di meja bos.",
        "gapAfterMs": 0,
        "endHoldMs": 1250,
        "crimsonWords": {"setan", "seram", "meja", "bos"},
        "goldWords": {"kamera"},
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
    """Attach source punctuation and merge hyphenated splits cleanly."""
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
                "hyphenJoinPrev": False,
            })
            continue

        # Check if previous character right before token is a hyphen (part of compound word)
        hyphen_join = idx > 0 and text[idx - 1] == "-" and cursor == idx
        end_idx = idx + len(tok)

        # Grab trailing punctuation (.,?!...) immediately following the token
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
            prev["endMs"] = max(prev["endMs"], ev["endMs"])
        else:
            aligned.append({
                "display": raw_slice,
                "clean": re.sub(r"[^a-z0-9]", "", tok.lower()),
                "startMs": ev["startMs"],
                "endMs": ev["endMs"],
                "hyphenJoinPrev": False,
            })

    return aligned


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
            raw_mp3 = tmp / f"beat_{i}_{scene['id']}.mp3"
            trim_wav = tmp / f"beat_{i}_{scene['id']}.wav"

            events = await synthesize_beat(scene["text"], raw_mp3)
            if not events:
                raise RuntimeError(f"No WordBoundary events returned for scene {scene['id']}")

            aligned = align_punctuation(scene["text"], events)

            # Convert MP3 to 48kHz stereo WAV first to probe true audio length
            raw_wav = tmp / f"beat_{i}_raw.wav"
            run_cmd([
                "ffmpeg", "-y", "-i", str(raw_mp3),
                "-ar", str(SAMPLE_RATE), "-ac", "2", "-c:a", "pcm_s16le",
                str(raw_wav),
            ])
            raw_dur_ms = probe_duration_ms(raw_wav)

            first_word_start_ms = aligned[0]["startMs"]
            last_word_end_ms = aligned[-1]["endMs"]

            # Keep subtle 60ms breath before first word, trim excess tail silence after last word,
            # then append exact desired pause (or dramatic end hold).
            lead_trim_ms = max(0.0, first_word_start_ms - 60.0)
            tail_speech_end_ms = min(raw_dur_ms, last_word_end_ms + 140.0)
            speech_dur_ms = max(100.0, tail_speech_end_ms - lead_trim_ms)
            pad_ms = scene["gapAfterMs"] if i < len(SCENES) - 1 else scene["endHoldMs"]

            # Trim and pad cleanly with a 15ms edge fade so cuts never click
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
                "endMs": round(round(scene_end_ms, 1), 1),
                "startSec": round(scene_start_ms / 1000.0, 3),
                "endSec": round(scene_end_ms / 1000.0, 3),
                "startFrame": round((scene_start_ms / 1000.0) * FPS),
                "endFrame": round((scene_end_ms / 1000.0) * FPS),
            })

            cumulative_ms = scene_end_ms

        # Concatenate all segments cleanly
        concat_list = tmp / "concat.txt"
        concat_list.write_text(
            "\n".join(f"file '{p.as_posix()}'" for p in segment_wavs),
            encoding="utf-8",
        )
        raw_master = tmp / "narration_raw.wav"
        run_cmd([
            "ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", str(concat_list),
            "-c:a", "pcm_s16le",
            str(raw_master),
        ])

        # Apply clean broadcast vocal presence & consistent dynamics
        narration_out = AUDIO_OUT_DIR / "narration.wav"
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

        # Snap scene boundaries to frame grid seamlessly without gaps or overlaps
        for idx, sc in enumerate(timeline_scenes):
            if idx == 0:
                sc["startFrame"] = 0
            else:
                sc["startFrame"] = timeline_scenes[idx - 1]["endFrame"]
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

        (DATA_OUT_DIR / "timeline.json").write_text(
            json.dumps(timeline_payload, indent=2), encoding="utf-8"
        )
        (DATA_OUT_DIR / "captions.json").write_text(
            json.dumps(all_captions, indent=2), encoding="utf-8"
        )

        print(json.dumps({
            "narrationWav": str(narration_out),
            "totalDurationSec": timeline_payload["totalDurationSec"],
            "totalFrames": total_frames,
            "captionCount": len(all_captions),
            "scenes": timeline_scenes,
        }, indent=2))


if __name__ == "__main__":
    asyncio.run(main())
