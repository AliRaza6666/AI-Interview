"""Serializable records for voice-analysis input and feedback."""

from __future__ import annotations

import json
from dataclasses import asdict, dataclass, field
from pathlib import Path
from typing import Optional


@dataclass(frozen=True)
class WordTiming:
    text: str
    start_s: float
    end_s: float
    probability: Optional[float] = None


@dataclass
class VoiceReport:
    session_id: Optional[str]
    question_id: Optional[str]
    transcript: str
    duration_s: float
    speech_time_s: float
    silence_time_s: float
    pause_count: int
    longest_pause_s: float
    speaking_rate_wpm: Optional[float]
    filler_counts: dict[str, int] = field(default_factory=dict)
    repeated_phrases: list[str] = field(default_factory=list)
    repetition_count: int = 0
    false_start_count: int = 0
    mean_speech_level_dbfs: Optional[float] = None
    transcription_confidence: Optional[float] = None
    suggestions: list[str] = field(default_factory=list)
    limitations: list[str] = field(default_factory=list)

    def to_dict(self) -> dict[str, object]:
        return asdict(self)

    def to_json(self, indent: int = 2) -> str:
        return json.dumps(self.to_dict(), indent=indent)

    def save_json(self, path: str | Path) -> None:
        Path(path).write_text(self.to_json(), encoding="utf-8")
