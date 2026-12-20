"""Restore active episode narration WAV from lossless FLAC and rebuild BGM/SFX deterministically."""

from __future__ import annotations

import argparse
import re
import subprocess
import sys
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent
AUDIO_OUT_DIR = ROOT_DIR / "public" / "audio"
ACTIVE_DIR = AUDIO_OUT_DIR / "active"


def find_referenced_audio(ep_num: str) -> list[str]:
    tsx_path = ROOT_DIR / "src" / f"DarkFinanceEp{ep_num}.tsx"
    if not tsx_path.exists():
        raise FileNotFoundError(f"Missing composition file: {tsx_path}")
    text = tsx_path.read_text(encoding="utf-8")
    return sorted(set(re.findall(r'staticFile\("(audio/[^"]+)"\)', text)))


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--episode", required=True, help="Episode id like ep49 or ep50")
    args = parser.parse_args()

    m = re.fullmatch(r"ep(\d+)", args.episode.strip().lower())
    if not m:
        raise ValueError(f"Invalid --episode value: {args.episode!r}")
    ep_num = m.group(1)
    prefix = f"ep{ep_num}"

    flac_path = ACTIVE_DIR / f"{prefix}_narration.flac"
    wav_path = AUDIO_OUT_DIR / f"{prefix}_narration.wav"

    AUDIO_OUT_DIR.mkdir(parents=True, exist_ok=True)
    if not flac_path.exists():
        raise FileNotFoundError(
            f"Missing active lossless narration archive: {flac_path}"
        )

    if not wav_path.exists():
        subprocess.run(
            [
                "ffmpeg",
                "-y",
                "-i",
                str(flac_path),
                "-ar",
                "48000",
                "-ac",
                "2",
                "-c:a",
                "pcm_s16le",
                str(wav_path),
            ],
            check=True,
        )
        print(f"[AUDIO_PREP] Restored {wav_path.name} from {flac_path.name}")
    else:
        print(f"[AUDIO_PREP] Using existing {wav_path.name}")

    gen_script = ROOT_DIR / "scripts" / f"generate_{prefix}_audio.py"
    if not gen_script.exists():
        raise FileNotFoundError(f"Missing audio generator script: {gen_script}")

    subprocess.run([sys.executable, str(gen_script), "--bgm-only"], check=True)

    missing: list[str] = []
    refs = find_referenced_audio(ep_num)
    for rel in refs:
        full = ROOT_DIR / "public" / rel
        if not full.exists():
            missing.append(rel)

    if missing:
        raise FileNotFoundError(
            f"Missing audio files referenced by DarkFinanceEp{ep_num}.tsx: {missing}"
        )

    print(f"[AUDIO_PREP_OK] episode={prefix} verified_files={len(refs)}")


if __name__ == "__main__":
    main()
