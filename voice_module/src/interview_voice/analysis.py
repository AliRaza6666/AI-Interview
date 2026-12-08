"""Turn a transcript, word timings and VAD spans into cautious voice feedback."""

from __future__ import annotations

import re
from collections import Counter
from math import isfinite
from pathlib import Path
from typing import Any, Iterable, Optional, Sequence

from .schemas import VoiceReport, WordTiming

SAMPLE_RATE = 16_000
MIN_PAUSE_SECONDS = 0.5
_TOKEN_RE = re.compile(r"[a-z]+(?:'[a-z]+)?", re.IGNORECASE)
_FILLERS: tuple[tuple[str, ...], ...] = (
    ("you", "know"),
    ("i", "mean"),
    ("um",),
    ("uh",),
    ("erm",),
    ("er",),
    ("ah",),
)


def _tokens(text: str) -> list[str]:
    return [match.group(0).lower() for match in _TOKEN_RE.finditer(text)]


def _count_fillers(tokens: Sequence[str]) -> dict[str, int]:
    counts: Counter[str] = Counter()
    i = 0
    while i < len(tokens):
        matched = next((filler for filler in _FILLERS if tuple(tokens[i : i + len(filler)]) == filler), None)
        if matched is None:
            i += 1
            continue
        counts[" ".join(matched)] += 1
        i += len(matched)
    return dict(sorted(counts.items()))


def _repetitions(tokens: Sequence[str]) -> list[str]:
    repeated: list[str] = []
    i = 0
    while i < len(tokens):
        match_size = 0
        for size in range(1, min(4, (len(tokens) - i) // 2) + 1):
            if tokens[i : i + size] == tokens[i + size : i + 2 * size]:
                match_size = size
        if match_size:
            repeated.append(" ".join(tokens[i : i + match_size]))
            i += 2 * match_size
        else:
            i += 1
    return repeated


def _merged_spans(
    speech_spans: Iterable[tuple[float, float]], duration_s: float
) -> list[tuple[float, float]]:
    spans = sorted(
        (max(0.0, float(start)), min(duration_s, float(end)))
        for start, end in speech_spans
        if end > start and start < duration_s and end > 0
    )
    merged: list[tuple[float, float]] = []
    for start, end in spans:
        if merged and start <= merged[-1][1]:
            merged[-1] = (merged[-1][0], max(merged[-1][1], end))
        else:
            merged.append((start, end))
    return merged


def _mean_speech_level(waveform: Any, spans: Sequence[tuple[float, float]]) -> Optional[float]:
    if waveform is None or not spans:
        return None
    try:
        import numpy as np
    except ImportError as exc:
        raise RuntimeError("Install the 'models' extra to analyze audio levels.") from exc

    samples = waveform.detach().cpu().numpy() if hasattr(waveform, "detach") else np.asarray(waveform)
    samples = np.asarray(samples, dtype=np.float64).reshape(-1)
    active = [
        samples[int(start * SAMPLE_RATE) : int(end * SAMPLE_RATE)]
        for start, end in spans
        if int(end * SAMPLE_RATE) > int(start * SAMPLE_RATE)
    ]
    if not active:
        return None
    values = np.concatenate(active)
    rms = float(np.sqrt(np.mean(np.square(values))))
    if rms <= 0:
        return None
    return round(20.0 * float(np.log10(rms)), 2)


def build_voice_report(
    transcript: str,
    word_timings: Sequence[WordTiming],
    speech_spans: Iterable[tuple[float, float]],
    duration_s: float,
    *,
    session_id: Optional[str] = None,
    question_id: Optional[str] = None,
    waveform: Any = None,
    min_pause_seconds: float = MIN_PAUSE_SECONDS,
) -> VoiceReport:
    """Build metrics from model outputs; accepts injected values for deterministic tests."""
    if not isfinite(duration_s) or duration_s < 0:
        raise ValueError("duration_s must be finite and not negative")
    if not isfinite(min_pause_seconds) or min_pause_seconds < 0:
        raise ValueError("min_pause_seconds must be finite and not negative")

    duration = float(duration_s)
    spans = _merged_spans(speech_spans, duration)
    speech_time = sum(end - start for start, end in spans)
    gaps = [
        (spans[i][1], spans[i + 1][0])
        for i in range(len(spans) - 1)
        if spans[i + 1][0] > spans[i][1]
    ]
    pauses = [end - start for start, end in gaps if end - start >= min_pause_seconds]
    tokens = _tokens(transcript)
    fillers = _count_fillers(tokens)
    repeated_phrases = _repetitions(tokens)
    false_starts = len(re.findall(r"\b[\w']+-\s", transcript))
    confidence_values = [w.probability for w in word_timings if w.probability is not None]
    confidence = (
        round(sum(confidence_values) / len(confidence_values), 4) if confidence_values else None
    )
    wpm = round(len(tokens) / speech_time * 60.0, 1) if speech_time > 0 else None

    suggestions: list[str] = []
    if pauses:
        suggestions.append(
            f"There were {len(pauses)} pause(s) of at least {min_pause_seconds:.1f}s; "
            "review the recording to check whether they help or interrupt your answer."
        )
    filler_total = sum(fillers.values())
    if filler_total:
        suggestions.append(f"Review filler words ({filler_total} detected) and replace only those that distract.")
    if repeated_phrases:
        suggestions.append(
            f"Review {len(repeated_phrases)} repeated word or phrase instance(s) and try a brief pause before restarting."
        )
    if wpm is not None and wpm > 180:
        suggestions.append("Your estimated speaking rate is fast; try slowing down slightly.")
    elif wpm is not None and wpm < 100:
        suggestions.append("Your estimated speaking rate is slow; consider a steadier pace.")
    if not suggestions:
        suggestions.append("No strong pause or disfluency pattern was detected; review the transcript for recognition errors.")

    return VoiceReport(
        session_id=session_id,
        question_id=question_id,
        transcript=transcript,
        duration_s=round(duration, 3),
        speech_time_s=round(speech_time, 3),
        silence_time_s=round(max(0.0, duration - speech_time), 3),
        pause_count=len(pauses),
        longest_pause_s=round(max(pauses, default=0.0), 3),
        speaking_rate_wpm=wpm,
        filler_counts=fillers,
        repeated_phrases=repeated_phrases,
        repetition_count=len(repeated_phrases),
        false_start_count=false_starts,
        mean_speech_level_dbfs=_mean_speech_level(waveform, spans),
        transcription_confidence=confidence,
        suggestions=suggestions,
        limitations=[
            "Automatic transcription may omit or alter fillers, repetitions and false starts; verify the transcript.",
            "False starts count only partial words explicitly marked with a hyphen in the transcript.",
            "Transcription confidence and signal level are not pronunciation or intelligibility scores.",
            "No grammar, coherence or relevance assessment is performed in this local-only version.",
        ],
    )


def analyze_answer(
    audio_path: str | Path,
    *,
    session_id: Optional[str] = None,
    question_id: Optional[str] = None,
    model_size: str = "small",
    device: str = "auto",
    compute_type: str = "default",
) -> VoiceReport:
    """Transcribe and analyze a single answer recording using local models."""
    from .models import analyze_audio_file

    return analyze_audio_file(
        audio_path,
        session_id=session_id,
        question_id=question_id,
        model_size=model_size,
        device=device,
        compute_type=compute_type,
    )
