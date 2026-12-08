# Voice analysis implementation

The voice-evaluation step is a local-only Python package used by a combined live
interview runner. The runner speaks temporary mock questions, captures answers from
the microphone in memory, analyzes the webcam concurrently, then writes a combined
report joined by `session_id` and `question_id`.

## Single command

```powershell
uv run --project E:\FYP\AI-Interview\live_interview interview-live
```

The first run installs dependencies and downloads the selected Faster-Whisper model.
The runner uses three built-in mock questions; press Enter when each spoken answer is
finished. The combined report is written to `interview-report-<session-id>.json`.

## Added files

- `voice_module/pyproject.toml` — package metadata, optional model dependencies and CLI entry point.
- `voice_module/src/interview_voice/__init__.py` — public package API.
- `voice_module/src/interview_voice/schemas.py` — serializable word-timing and voice-report records.
- `voice_module/src/interview_voice/analysis.py` — pause, silence, rate, filler, repetition, false-start and signal-level metrics.
- `voice_module/src/interview_voice/models.py` — lazy Faster-Whisper and Silero VAD integration.
- `voice_module/src/interview_voice/live_capture.py` — in-memory microphone capture and streaming VAD state detection.
- `voice_module/src/interview_voice/cli.py` — command-line analysis of an answer recording.
- `voice_module/tests/conftest.py` — test import setup.
- `voice_module/tests/test_analysis.py` — focused metric, edge-case and serialization tests.
- `live_interview/pyproject.toml` — combined local dependencies and `interview-live` command.
- `live_interview/uv.lock` — resolved combined application dependencies.
- `live_interview/src/interview_live/` — built-in prompts, local TTS, CV/audio orchestration and combined report generation.
- `live_interview/tests/` — orchestration, VAD capture and report tests.

## Updated files

- `docs/README(cv).md` — describes both CV and voice modules and their integration boundary.
- `cv_module/docs/CV_DESIGN.md` — clarifies that audio analysis is now a separate module.
- `voice_module/README.md` — documents live capture and the combined runner.

## Scope and limitations

Audio stays on the local machine; Speechace is deferred. Whisper transcription may omit
disfluencies, so its transcript should be checked. Transcription confidence and signal
level are not pronunciation/intelligibility measures. False starts require hyphen-marked
partial words in the transcript. The current report does not score grammar, coherence
or relevance. Questions are temporary built-ins; a future question bank can replace
them without changing the microphone/CV orchestration.
