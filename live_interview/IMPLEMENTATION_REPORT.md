# Implementation report

## Combined live interview

The live runner uses the built-in interview questions, local text-to-speech,
webcam/CV analysis, and in-memory microphone capture with Silero VAD. Faster-Whisper
transcribes each answer; the runner writes one combined JSON report associating CV
and voice results by question.

Speechace is not enabled. Audio is not uploaded or saved as a recording. The current
voice metrics do not claim to score pronunciation clarity, grammar, coherence, or
answer relevance.

## Files added

- `live_interview/src/interview_live/preview.py` — main-thread webcam preview with CV
  overlays and Enter/Esc/Q controls.
- `live_interview/tests/test_preview.py` — preview frame/key handling test.
- `live_interview/tests/test_tts.py` — verifies playback is requested for each
  question and the preview callback continues during playback.
- `README.md` — repository-root setup and use guide for the combined runner.

## Files updated

- `live_interview/src/interview_live/runner.py` — integrates preview rendering while
  questions play and answers are analyzed; advances on Enter and finalizes an answer
  cleanly on Ctrl+C.
- `live_interview/src/interview_live/tts.py` — initializes and stops a TTS engine for
  each question so subsequent prompts are played independently.
- `live_interview/tests/test_runner.py` — verifies multiple questions, preview use,
  and the combined report.
- `docs/README.md` and `docs/README(cv).md` — document the live preview and answer
  controls.

## Validation

- 59 tests passed and 5 integration tests were deselected using the non-integration
  test selection.
- CV integration tests requiring MediaPipe could not be run in this environment
  because MediaPipe is not installed.
- Camera, microphone, local TTS hardware, and full model inference still need
  validation on the target machine.
