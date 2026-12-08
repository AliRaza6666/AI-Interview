"""CLI for running a combined live mock interview."""

from __future__ import annotations

import argparse
from pathlib import Path
from typing import Optional

from .questions import MOCK_QUESTIONS
from .runner import run_live_interview


def _device(value: str) -> str | int:
    try:
        return int(value)
    except ValueError:
        return value


def main() -> None:
    parser = argparse.ArgumentParser(description="Run the combined live CV and voice mock interview.")
    parser.add_argument("--camera", type=int, default=0, help="Webcam device index (default: 0)")
    parser.add_argument("--mic-device", type=_device, help="Microphone device index or name")
    parser.add_argument("--model-size", default="small", help="Faster-Whisper model size (default: small)")
    parser.add_argument(
        "--questions",
        type=int,
        choices=range(1, len(MOCK_QUESTIONS) + 1),
        default=len(MOCK_QUESTIONS),
        help="Number of built-in mock questions (default: all)",
    )
    parser.add_argument("--output", type=Path, help="Combined JSON report path")
    args = parser.parse_args()

    run_live_interview(
        camera=args.camera,
        mic_device=args.mic_device,
        model_size=args.model_size,
        question_count=args.questions,
        output_path=args.output,
    )
