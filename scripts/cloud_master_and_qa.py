"""Cloud FFmpeg mastering & ffmpeg-skill compliance gate for HarusnyaHorror shards."""

from __future__ import annotations

import argparse
import json
import os
import re
import subprocess
import sys
from pathlib import Path


def run_cmd(cmd: list[str], capture: bool = True) -> subprocess.CompletedProcess:
    proc = subprocess.run(cmd, capture_output=capture, text=True, check=False)
    if proc.returncode != 0:
        stderr = (proc.stderr or "")[-3000:]
        stdout = (proc.stdout or "")[-1500:]
        raise RuntimeError(
            f"Command failed ({proc.returncode}): {' '.join(cmd)}\nSTDOUT:\n{stdout}\nSTDERR:\n{stderr}"
        )
    return proc


def probe_video_info(path: Path) -> dict:
    proc = run_cmd(
        [
            "ffprobe",
            "-v",
            "error",
            "-select_streams",
            "v:0",
            "-count_packets",
            "-show_entries",
            "stream=nb_read_packets,width,height,codec_name,pix_fmt,color_space,r_frame_rate:format=duration",
            "-of",
            "json",
            str(path),
        ]
    )
    info = json.loads(proc.stdout)
    stream = (info.get("streams") or [{}])[0]
    fmt = info.get("format") or {}
    return {
        "frames": int(stream.get("nb_read_packets") or 0),
        "width": int(stream.get("width") or 0),
        "height": int(stream.get("height") or 0),
        "codec": stream.get("codec_name"),
        "pixFmt": stream.get("pix_fmt"),
        "colorSpace": stream.get("color_space"),
        "fpsRaw": stream.get("r_frame_rate"),
        "durationSec": float(fmt.get("duration") or 0.0),
    }


def extract_row_value(report: dict, key_name: str) -> str | None:
    for row in report.get("checks") or []:
        if str(row.get("check", "")).lower() == key_name.lower():
            return str(row.get("value"))
    return None


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--shards-dir", required=True)
    parser.add_argument("--audio", required=True)
    parser.add_argument("--timeline", required=True)
    parser.add_argument("--out-mp4", required=True)
    parser.add_argument("--proof-dir", required=True)
    parser.add_argument("--ffmpeg-skill-dir", required=True)
    args = parser.parse_args()

    shards_dir = Path(args.shards_dir).resolve()
    audio_path = Path(args.audio).resolve()
    timeline_path = Path(args.timeline).resolve()
    out_mp4 = Path(args.out_mp4).resolve()
    proof_dir = Path(args.proof_dir).resolve()
    ff_scripts = Path(args.ffmpeg_skill_dir).resolve() / "scripts"

    if not audio_path.exists():
        raise FileNotFoundError(f"Missing full audio WAV: {audio_path}")
    if not (ff_scripts / "color.py").exists():
        raise FileNotFoundError(f"Missing ffmpeg-skill scripts in: {ff_scripts}")

    timeline = json.loads(timeline_path.read_text(encoding="utf-8"))
    expected_frames = int(timeline["totalFrames"])

    shard_files = sorted(
        shards_dir.glob("shard_*.mp4"),
        key=lambda p: int(re.search(r"shard_(\d+)\.mp4$", p.name).group(1)),
    )
    if not shard_files:
        raise FileNotFoundError(f"No shard_*.mp4 found in {shards_dir}")

    total_shard_frames = 0
    for sf in shard_files:
        info = probe_video_info(sf)
        print(f"[MASTER] shard={sf.name} frames={info['frames']} {info['width']}x{info['height']} {info['codec']}")
        total_shard_frames += info["frames"]

    if total_shard_frames != expected_frames:
        raise RuntimeError(
            f"Frame count mismatch: shards total {total_shard_frames} != timeline {expected_frames}"
        )

    out_mp4.parent.mkdir(parents=True, exist_ok=True)
    proof_dir.mkdir(parents=True, exist_ok=True)
    work_dir = out_mp4.parent / "_master_tmp"
    work_dir.mkdir(parents=True, exist_ok=True)

    concat_list = work_dir / "shards.txt"
    concat_list.write_text(
        "\n".join(f"file '{p.as_posix()}'" for p in shard_files),
        encoding="utf-8",
    )

    # Use .mov with uncompressed PCM to avoid double lossy AAC encoding; fall back to .mp4+AAC if color.py rejects .mov.
    raw_mux = work_dir / f"{out_mp4.stem}_raw.mov"
    legal_mp4 = work_dir / f"{out_mp4.stem}_legal.mp4"

    run_cmd(
        [
            "ffmpeg",
            "-hide_banner",
            "-loglevel",
            "error",
            "-y",
            "-f",
            "concat",
            "-safe",
            "0",
            "-i",
            str(concat_list),
            "-i",
            str(audio_path),
            "-map",
            "0:v:0",
            "-map",
            "1:a:0",
            "-c:v",
            "copy",
            "-c:a",
            "pcm_s16le",
            "-ar",
            "48000",
            "-ac",
            "2",
            "-shortest",
            str(raw_mux),
        ]
    )

    print("[MASTER] Running ffmpeg-skill color.py --correct --legalize bt709 --fast ...")
    try:
        run_cmd(
            [
                sys.executable,
                str(ff_scripts / "color.py"),
                str(raw_mux),
                "--correct",
                "--legalize",
                "bt709",
                "--fast",
                "-o",
                str(legal_mp4),
                "--overwrite",
                "--json",
            ]
        )
    except RuntimeError as exc:
        print(f"[MASTER] .mov PCM color.py warning, retrying with .mp4 AAC 320k: {exc}")
        raw_mp4 = work_dir / f"{out_mp4.stem}_raw.mp4"
        run_cmd(
            [
                "ffmpeg",
                "-hide_banner",
                "-loglevel",
                "error",
                "-y",
                "-f",
                "concat",
                "-safe",
                "0",
                "-i",
                str(concat_list),
                "-i",
                str(audio_path),
                "-map",
                "0:v:0",
                "-map",
                "1:a:0",
                "-c:v",
                "copy",
                "-c:a",
                "aac",
                "-b:a",
                "320k",
                "-ar",
                "48000",
                "-ac",
                "2",
                "-shortest",
                str(raw_mp4),
            ]
        )
        run_cmd(
            [
                sys.executable,
                str(ff_scripts / "color.py"),
                str(raw_mp4),
                "--correct",
                "--legalize",
                "bt709",
                "--fast",
                "-o",
                str(legal_mp4),
                "--overwrite",
                "--json",
            ]
        )

    print("[MASTER] Running ffmpeg-skill export.py --preset reels --normalize ...")
    run_cmd(
        [
            sys.executable,
            str(ff_scripts / "export.py"),
            str(legal_mp4),
            "-o",
            str(out_mp4),
            "--preset",
            "reels",
            "--normalize",
            "--overwrite",
            "--json",
        ]
    )

    st = out_mp4.stat()
    identity = f"{st.st_size}:{st.st_mtime_ns}"
    final_info = probe_video_info(out_mp4)

    print("[MASTER] Running dual check.py (reels --content & shorts) ...")
    reels_raw = run_cmd(
        [
            sys.executable,
            str(ff_scripts / "check.py"),
            str(out_mp4),
            "--platform",
            "reels",
            "--content",
            "--expect-identity",
            identity,
            "--json",
        ]
    ).stdout
    shorts_raw = run_cmd(
        [
            sys.executable,
            str(ff_scripts / "check.py"),
            str(out_mp4),
            "--platform",
            "shorts",
            "--expect-identity",
            identity,
            "--json",
        ]
    ).stdout

    reels_report = json.loads(reels_raw)
    shorts_report = json.loads(shorts_raw)

    reels_failed = int(reels_report.get("failed") or 0)
    shorts_failed = int(shorts_report.get("failed") or 0)

    def count_bad_content_row(report: dict, row_name: str) -> bool:
        for row in report.get("checks") or []:
            if str(row.get("check", "")).lower() == row_name:
                status = str(row.get("status", "")).upper()
                val = str(row.get("value", "")).lower()
                if status == "FAIL":
                    return True
                if status == "WARN" and not re.match(r"^(0|none)\b", val):
                    return True
        return False

    has_flashes = count_bad_content_row(reels_report, "flashes")
    has_dropouts = count_bad_content_row(reels_report, "dropouts")

    qa_sheet = proof_dir / f"{out_mp4.stem}_qa_sheet.png"
    print("[MASTER] Generating look.py 4x3 safe-zone contact sheet + 3 closing transition frames ...")
    run_cmd(
        [
            sys.executable,
            str(ff_scripts / "look.py"),
            str(out_mp4),
            "--tiles",
            "4x3",
            "--safe",
            "reels",
            "-o",
            str(qa_sheet),
            "--overwrite",
            "--json",
        ]
    )

    dur = max(2.0, final_info["durationSec"])
    closing_files: list[str] = []
    for label, offset in [("end_minus_6s", 6.0), ("end_minus_3s", 3.0), ("end_minus_1_2s", 1.2)]:
        at_sec = max(0.0, min(dur - 0.1, dur - offset))
        frame_png = proof_dir / f"{out_mp4.stem}_{label}.png"
        run_cmd(
            [
                sys.executable,
                str(ff_scripts / "look.py"),
                str(out_mp4),
                "--at",
                f"{at_sec:.2f}",
                "-o",
                str(frame_png),
                "--overwrite",
                "--json",
            ]
        )
        closing_files.append(frame_png.name)

    report = {
        "ok": reels_failed == 0 and shorts_failed == 0 and not has_flashes and not has_dropouts,
        "outputFile": out_mp4.name,
        "sizeBytes": st.st_size,
        "identity": identity,
        "video": final_info,
        "expectedFrames": expected_frames,
        "concatShardFrames": total_shard_frames,
        "lufs": extract_row_value(reels_report, "loudness"),
        "truePeak": extract_row_value(reels_report, "true peak"),
        "reels": {
            "failed": reels_failed,
            "warnings": int(reels_report.get("warnings") or 0),
            "checks": reels_report.get("checks") or [],
        },
        "shorts": {
            "failed": shorts_failed,
            "warnings": int(shorts_report.get("warnings") or 0),
            "checks": shorts_report.get("checks") or [],
        },
        "flashesDetected": has_flashes,
        "dropoutsDetected": has_dropouts,
        "proofFiles": [qa_sheet.name, *closing_files],
    }

    report_path = proof_dir / f"{out_mp4.stem}_qa_report.json"
    report_path.write_text(json.dumps(report, indent=2), encoding="utf-8")

    # Clean intermediate temp files so runner disk stays clean
    for p in work_dir.glob("*"):
        try:
            p.unlink()
        except OSError:
            pass
    try:
        work_dir.rmdir()
    except OSError:
        pass

    print(json.dumps({k: v for k, v in report.items() if k not in ("reels", "shorts")}, indent=2))
    print(
        f"[MASTER_SUMMARY] reels_failed={reels_failed} shorts_failed={shorts_failed} "
        f"flashes={has_flashes} dropouts={has_dropouts} lufs={report['lufs']} tp={report['truePeak']}"
    )

    if not report["ok"]:
        sys.exit(2)


if __name__ == "__main__":
    main()
