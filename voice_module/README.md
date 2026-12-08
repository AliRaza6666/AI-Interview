# interview_voice – local voice feedback for AI mock interviews

Analyzes microphone audio in real time while the CV module processes the webcam.
Faster-Whisper transcribes each answer after recording, and Silero VAD reports live
speech/silence transitions as well as pause, silence, speaking-rate and audio-level
metrics in the final report.

| What is measured | Source |
|---|---|
| Transcript and approximate recognition confidence | Faster-Whisper |
| Filler words, repeated words/phrases and marked false starts | Transcript heuristics |
| Speaking time, interior pauses, total silence, speaking rate | Silero VAD + transcript |
| Mean active-speech loudness | Audio waveform |

These are practice signals, not a hiring decision. Recognition confidence and audio
level are not pronunciation or intelligibility scores. Pronunciation, grammar,
coherence and relevance are not scored in this local-only step. Speechace is deferred;
no audio is sent to a third-party service.

False starts are counted only when a partial word is explicitly hyphen-marked in the
transcript; automatically recognized repetitions may still be missed or misclassified.

## Setup

Python 3.10–3.12:

```powershell
cd voice_module
uv sync --extra models --extra dev
```

The first analysis downloads the selected Faster-Whisper model if it is not cached.
Choose a smaller model such as `base` for a faster first run or `small` for a
quality/speed balance. Silero VAD and Faster-Whisper require their supported PyTorch
and CTranslate2 runtimes; install the models extra in the environment used by the
host application.

## Run voice analysis on an existing recording

```powershell
interview-voice answer.wav --session-id interview-123 --question-id q1 --output voice-report.json
```

Supported input formats are those decodable by Faster-Whisper. The analyzer reads
the file locally. Integrate with the host by calling `analyze_answer()` once for
each answer recording and passing the same session/question identifiers used by the
CV module:

```python
from interview_voice import analyze_answer

report = analyze_answer(
    "answer.wav",
    session_id="interview-123",
    question_id="q1",
    model_size="small",
)
report.save_json("voice-report.json")
```

The local report is standalone and can be joined with the CV report by
`session_id` and `question_id`.

## Combined live interview

The [live_interview](../live_interview/) runner speaks three temporary built-in mock
questions, captures each answer from the microphone until Enter is pressed, and
analyzes the webcam throughout. Audio is captured in memory and is not saved or
uploaded. See the combined runner documentation for its one-command launch.

## Layout

```text
src/interview_voice/
  analysis.py   transcript and VAD metric aggregation
  models.py     lazy Faster-Whisper and Silero VAD adapters
  schemas.py    serializable report and word records
  cli.py        command-line entry point
```
