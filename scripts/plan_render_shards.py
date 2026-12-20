"""Compute contiguous render shards (6-8) and 6 diagnostic still frames from episode timeline JSON."""

from __future__ import annotations

import argparse
import json
import re
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent


def compute_shards(total_frames: int, shard_count: int) -> list[dict]:
    if total_frames < 1:
        raise ValueError(f"total_frames must be >= 1, got {total_frames}")
    if shard_count < 6 or shard_count > 8:
        raise ValueError(f"shard_count must be between 6 and 8, got {shard_count}")

    base = total_frames // shard_count
    rem = total_frames % shard_count
    shards: list[dict] = []
    cursor = 0
    for idx in range(shard_count):
        count = base + (1 if idx < rem else 0)
        start = cursor
        end = start + count - 1
        shards.append(
            {
                "index": idx,
                "startFrame": start,
                "endFrame": end,
                "frameCount": count,
            }
        )
        cursor = end + 1

    # Strict coverage invariant: zero gaps, zero overlaps.
    assert cursor == total_frames, f"Coverage mismatch: {cursor} != {total_frames}"
    assert shards[0]["startFrame"] == 0
    assert shards[-1]["endFrame"] == total_frames - 1
    for i in range(1, len(shards)):
        assert shards[i]["startFrame"] == shards[i - 1]["endFrame"] + 1
    return shards


def compute_stills(timeline: dict, count: int = 6) -> list[dict]:
    total_frames = int(timeline["totalFrames"])
    scenes = timeline.get("scenes") or []
    stills: list[dict] = []
    if len(scenes) >= count:
        for i in range(count):
            sc = scenes[i]
            start = int(sc["startFrame"])
            dur = int(sc.get("durationFrames", int(sc["endFrame"]) - start))
            mid = max(0, min(total_frames - 1, start + round(dur * 0.52)))
            stills.append({"id": f"s{i + 1}", "frame": mid, "sceneId": sc.get("id", f"s{i + 1}")})
    else:
        for i in range(count):
            frac = (i + 0.5) / count
            frame = max(0, min(total_frames - 1, round(frac * (total_frames - 1))))
            stills.append({"id": f"s{i + 1}", "frame": frame, "sceneId": f"s{i + 1}"})
    return stills


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--episode", required=True)
    parser.add_argument("--composition", required=True)
    parser.add_argument("--konten", required=True, type=int)
    parser.add_argument("--shards", type=int, default=8)
    parser.add_argument("--mode", choices=["full", "stills"], default="full")
    parser.add_argument("--smoke-test", action="store_true")
    parser.add_argument("--timeline", default="")
    args = parser.parse_args()

    ep = args.episode.strip().lower()
    if not re.fullmatch(r"ep\d+", ep):
        raise ValueError(f"Unsafe episode id: {ep!r}")
    if not re.fullmatch(r"[A-Za-z0-9_-]+", args.composition):
        raise ValueError(f"Unsafe composition id: {args.composition!r}")
    if args.konten < 1:
        raise ValueError(f"konten must be >= 1, got {args.konten}")

    timeline_path = Path(args.timeline) if args.timeline else (ROOT_DIR / "src" / "data" / f"{ep}_timeline.json")
    timeline = json.loads(timeline_path.read_text(encoding="utf-8"))

    fps = int(timeline["fps"])
    total_frames = int(timeline["totalFrames"])
    total_sec = float(timeline["totalDurationSec"])
    if fps != 30:
        raise ValueError(f"Expected fps=30, got {fps}")
    if total_frames < 900:
        raise ValueError(f"Episode too short: {total_frames} frames (< 900)")
    if total_sec > 59.0:
        raise ValueError(f"Episode too long: {total_sec}s (> 59.0s)")

    ep_num = ep[2:]
    output_filename = f"SmokeTest_Ep{ep_num}.mp4" if args.smoke_test else f"Konten-{args.konten}.mp4"
    shards = compute_shards(total_frames, args.shards) if args.mode == "full" else []
    stills = compute_stills(timeline, 6)

    print(
        json.dumps(
            {
                "episode": ep,
                "compositionId": args.composition,
                "kontenNumber": args.konten,
                "smokeTest": bool(args.smoke_test),
                "outputFilename": output_filename,
                "fps": fps,
                "totalFrames": total_frames,
                "totalDurationSec": total_sec,
                "shards": shards,
                "stills": stills,
            },
            indent=2,
        )
    )


if __name__ == "__main__":
    main()
