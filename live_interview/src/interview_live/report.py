"""Join per-answer voice feedback with the CV report for one interview session."""

from __future__ import annotations

import json
from dataclasses import dataclass
from pathlib import Path
from typing import Any, Sequence

from interview_cv.schemas import CVReport
from interview_voice.schemas import VoiceReport


@dataclass(frozen=True)
class AnswerResult:
    question_id: str
    question: str
    voice: VoiceReport
    audio_warnings: list[str]


def build_combined_report(
    session_id: str,
    started_at: str,
    finished_at: str,
    cv_report: CVReport,
    answers: Sequence[AnswerResult],
) -> dict[str, Any]:
    cv_data = cv_report.to_dict()
    cv_questions = {item["question_id"]: item for item in cv_data.get("questions", [])}
    question_results = [
        {
            "question_id": answer.question_id,
            "question": answer.question,
            "cv": cv_questions.get(answer.question_id),
            "voice": answer.voice.to_dict(),
            "audio_warnings": list(answer.audio_warnings),
        }
        for answer in answers
    ]
    return {
        "session": {
            "session_id": session_id,
            "started_at": started_at,
            "finished_at": finished_at,
            "question_count": len(question_results),
        },
        "questions": question_results,
        "cv_report": cv_data,
        "voice_reports": [item["voice"] for item in question_results],
    }


def save_combined_report(report: dict[str, Any], path: str | Path) -> Path:
    output = Path(path)
    if output.exists():
        raise FileExistsError(f"Refusing to overwrite existing report: {output}")
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(json.dumps(report, indent=2), encoding="utf-8")
    return output
