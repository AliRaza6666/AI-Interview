"""Command-line entry point for analyzing one answer recording."""

from __future__ import annotations

import argparse
import sys
from pathlib import Path

from .analysis import analyze_answer


def main() -> None:
    parser = argparse.ArgumentParser(description="Analyze one interview answer recording locally.")
    parser.add_argument("audio", type=Path, help="Audio file supported by Faster-Whisper")
    parser.add_argument("--session-id")
    parser.add_argument("--question-id")
    parser.add_argument("--model-size", default="small")
    parser.add_argument("--device", default="auto")
    parser.add_argument("--compute-type", default="default")
    parser.add_argument("--output", type=Path, help="Write JSON report to this path (default: stdout)")
    args = parser.parse_args()

    try:
        report = analyze_answer(
            args.audio,
            session_id=args.session_id,
            question_id=args.question_id,
            model_size=args.model_size,
            device=args.device,
            compute_type=args.compute_type,
        )
        if args.output:
            report.save_json(args.output)
        else:
            print(report.to_json())
    except (FileNotFoundError, RuntimeError, ValueError) as exc:
        print(f"interview-voice: {exc}", file=sys.stderr)
        raise SystemExit(2) from exc


if __name__ == "__main__":
    main()
