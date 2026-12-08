"""Coordinate question playback, webcam analysis and live microphone answers."""

from __future__ import annotations

import logging
import threading
import time
import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Callable, Optional

from interview_cv.config import PipelineConfig
from interview_cv.schemas import (
    EVENT_ANSWER_ENDED,
    EVENT_ANSWER_STARTED,
    EVENT_INTERVIEW_ENDED,
    EVENT_INTERVIEW_STARTED,
    EVENT_QUESTION_STARTED,
    CVReport,
    InterviewEvent,
)
from interview_cv.session import CVSession
from interview_voice.live_capture import LiveAudioCapture
from interview_voice.models import VoiceModelRuntime

from .questions import MOCK_QUESTIONS
from .preview import LivePreview
from .report import AnswerResult, build_combined_report, save_combined_report
from .tts import QuestionSpeaker

log = logging.getLogger(__name__)


def _speech_state_changed(is_speech: bool) -> None:
    state = "speech detected" if is_speech else "silence detected"
    print(f"\n[microphone] {state}", flush=True)


def run_live_interview(
    *,
    camera: int = 0,
    mic_device: Optional[str | int] = None,
    model_size: str = "small",
    question_count: int = len(MOCK_QUESTIONS),
    output_path: Optional[str | Path] = None,
    cv_session_factory=CVSession,
    voice_runtime_factory=VoiceModelRuntime,
    speaker_factory=QuestionSpeaker,
    capture_factory=LiveAudioCapture,
    preview_factory=LivePreview,
) -> Path:
    if not 1 <= question_count <= len(MOCK_QUESTIONS):
        raise ValueError(f"question_count must be between 1 and {len(MOCK_QUESTIONS)}")

    session_id = str(uuid.uuid4())
    started_at = datetime.now(timezone.utc).isoformat()
    output = Path(output_path) if output_path else Path.cwd() / f"interview-report-{session_id}.json"
    if output.exists():
        raise FileExistsError(f"Refusing to overwrite existing report: {output}")

    voice_runtime = voice_runtime_factory(model_size=model_size)
    speaker = speaker_factory()
    preview = preview_factory()
    cv_session = cv_session_factory(
        session_id,
        config=PipelineConfig(),
        camera=camera,
        on_frame=preview.on_frame,
    )
    answers: list[AnswerResult] = []
    cv_report: Optional[CVReport] = None
    active_capture: Optional[LiveAudioCapture] = None

    try:
        cv_session.start()
        cv_session.handle_event(InterviewEvent(EVENT_INTERVIEW_STARTED, session_id, time.time()))
        print("Webcam analysis is running. Audio is captured locally and held in memory.", flush=True)

        for question_index, question in enumerate(MOCK_QUESTIONS[:question_count], start=1):
            if cv_session.capture_ended:
                error = cv_session.last_error
                if error is not None:
                    raise RuntimeError(f"Webcam capture failed: {error}") from error
                raise RuntimeError("Webcam capture ended before the interview finished.")

            cv_session.handle_event(
                InterviewEvent(
                    EVENT_QUESTION_STARTED,
                    session_id,
                    time.time(),
                    question_id=question.question_id,
                    payload={"text": question.text},
                )
            )
            print(f"\nQuestion {question.question_id}: {question.text}", flush=True)
            speaker.speak(
                question.text,
                on_wait=lambda: preview.show(
                    question.text,
                    question_index,
                    question_count,
                    "Question is being spoken - please listen",
                ),
            )

            cv_session.handle_event(
                InterviewEvent(EVENT_ANSWER_STARTED, session_id, time.time(), question.question_id)
            )
            active_capture = capture_factory(
                voice_runtime,
                device=mic_device,
                on_speech_state=_speech_state_changed,
            )
            active_capture.start()
            stop_after_answer = False
            try:
                try:
                    stop_after_answer = preview.wait_for_enter(
                        question.text,
                        question_index,
                        question_count,
                    )
                except KeyboardInterrupt:
                    stop_after_answer = True
                    print("\nStopping after the current answer.", flush=True)
            finally:
                waveform = active_capture.stop()
                audio_warnings = list(active_capture.warnings)
                active_capture = None

            cv_session.handle_event(
                InterviewEvent(EVENT_ANSWER_ENDED, session_id, time.time(), question.question_id)
            )
            voice_report = _analyze_while_preview(
                lambda: voice_runtime.analyze_waveform(
                    waveform,
                    session_id=session_id,
                    question_id=question.question_id,
                ),
                preview,
                question.text,
                question_index,
                question_count,
            )
            answers.append(
                AnswerResult(
                    question_id=question.question_id,
                    question=question.text,
                    voice=voice_report,
                    audio_warnings=audio_warnings,
                )
            )
            if stop_after_answer:
                break

    finally:
        if active_capture is not None:
            try:
                active_capture.stop()
            except Exception as exc:
                log.warning("microphone cleanup failed: %s", exc)
        try:
            if cv_session.log is not None:
                cv_session.handle_event(InterviewEvent(EVENT_INTERVIEW_ENDED, session_id, time.time()))
                cv_report = cv_session.build_report()
        finally:
            try:
                cv_session.close()
            finally:
                preview.close()

    if cv_report is None:
        raise RuntimeError("The CV session did not produce a report.")

    finished_at = datetime.now(timezone.utc).isoformat()
    report = build_combined_report(session_id, started_at, finished_at, cv_report, answers)
    saved_path = save_combined_report(report, output)
    _print_summary(report, saved_path)
    return saved_path


def _print_summary(report: dict[str, Any], path: Path) -> None:
    print(f"\nCombined interview report saved to: {path}")
    for question in report["questions"]:
        voice = question["voice"]
        cv = question["cv"] or {}
        fillers = ", ".join(f"{word}: {count}" for word, count in voice["filler_counts"].items()) or "none"
        print(f"\n{question['question_id']}: {question['question']}")
        print(f"  Transcript: {voice['transcript'] or '(no speech recognized)'}")
        print(
            f"  Voice: {voice['speaking_rate_wpm'] or 'n/a'} WPM, "
            f"{voice['pause_count']} pause(s), fillers: {fillers}"
        )
        print(
            f"  CV: face visible {cv.get('face_presence_rate')}, "
            f"camera focus {cv.get('camera_focus_rate')}"
        )
    print(f"\nCV session scores: {report['cv_report']['scores']}")


def _analyze_while_preview(
    action: Callable[[], Any],
    preview: LivePreview,
    question: str,
    index: int,
    total: int,
) -> Any:
    done = threading.Event()
    result: list[Any] = []
    errors: list[Exception] = []

    def analyze() -> None:
        try:
            result.append(action())
        except Exception as exc:
            errors.append(exc)
        finally:
            done.set()

    worker = threading.Thread(target=analyze, name="voice-transcription")
    worker.start()
    try:
        while not done.wait(0.02):
            preview.show(question, index, total, "Analyzing answer - please wait")
    finally:
        worker.join()
    if errors:
        raise errors[0]
    return result[0]
