# AI Career Preparation Platform

An AI mock-interview project that combines live webcam feedback with local voice
analysis. The current live runner uses a small built-in question set; it can be
connected to the planned question bank in a later sprint.

## What is implemented

- **Live computer vision:** MediaPipe face/posture tracking and gaze, plus the
  HSEmotion expression classifier. CV feedback includes face visibility, camera
  focus, expression categories and posture observations.
- **Live voice capture:** the microphone is captured in memory while Silero VAD
  detects speech/silence transitions.
- **Voice feedback:** Faster-Whisper transcribes each answer after recording.
  The report includes pauses, speaking time/rate, recognized filler words and
  repetitions, hyphen-marked false starts, and approximate active-speech level.
- **Local question playback:** three temporary mock questions are read aloud using
  the computer's installed text-to-speech voice.
- **Combined report:** one JSON file contains the full CV report and CV/voice
  feedback associated with each question.

Speechace is not enabled. Audio is not uploaded or saved as a recording. This version
does not score pronunciation/intelligibility, grammar, coherence or answer relevance;
transcription confidence is not a pronunciation score.

## Windows setup

Use Windows 10/11, Python 3.10–3.12 (3.12 recommended), a webcam, a microphone, and
speakers or headphones. An internet connection is required the first time to install
packages and download the Faster-Whisper model.

### 1. Install uv

If `uv` is not already installed, install it from PowerShell with:

```powershell
winget install --id astral-sh.uv -e
```

Restart PowerShell after installation.

### 2. Open the project directory

```powershell
cd E:\FYP\AI-Interview
```

If you do not already have Python 3.12, let uv install its managed copy:

```powershell
uv python install 3.12
```

### 3. Ensure the CV model files are present

The following files must be in `cv_module\models\`:

- `face_landmarker.task`
- `pose_landmarker_lite.task`
- `enet_b0_8_best_vgaf.onnx`

If they are missing, download them using the combined project's environment:

```powershell
uv run --project .\live_interview interview-cv download-models
```

The model files are large and are not tracked in the repository. This command installs
the project's Python packages if needed, then downloads the CV models. The Faster-
Whisper model is downloaded automatically the first time you run the interview.

### 4. Run the combined live interview

From the project directory, run:

```powershell
uv run --project .\live_interview interview-live
```

This is the single command to start both CV and voice analysis. `uv` uses
`live_interview\uv.lock` and creates the environment under `live_interview\.venv`.
The default session asks all three built-in questions.

## During the interview

1. The webcam analysis starts. A live preview displays the camera feed with CV
   overlays while the first mock question is spoken aloud.
2. After playback finishes, speak your answer into the microphone. The console reports
   live speech/silence detection.
3. Press **Enter** in the preview window or console when you finish speaking. Do not
   type your answer.
4. The answer is transcribed and analyzed locally; the next question is then played.
5. After the last answer, the combined report is written to
   `interview-report-<session-id>.json` in the directory where you ran the command.

Press **Esc** or **Q** in the preview to stop after the current answer. Pressing
Ctrl+C while answering also stops after the current answer and produces a report for
the completed answers so far.

The report includes session-wide CV metrics/scores and per-question CV summaries,
transcripts, pause/silence metrics, speaking rate, fillers, repetitions, suggestions,
and any microphone capture warnings.

## Optional runner settings

The same `interview-live` command accepts:

| Option | Default | Purpose |
|---|---:|---|
| `--camera INDEX` | `0` | Select a webcam device index |
| `--mic-device INDEX_OR_NAME` | system default | Select a microphone device |
| `--questions {1,2,3}` | `3` | Ask only the first 1, 2, or 3 mock questions |
| `--model-size SIZE` | `small` | Select a Faster-Whisper model size, such as `base` or `small` |
| `--output PATH` | unique JSON filename | Choose the combined report path; existing files are not overwritten |

For example, append the relevant options to the run command if the default camera or
microphone is not the one you want.

## Project layout

```text
cv_module/       live webcam analysis package and CV model assets
voice_module/    local voice analysis, Faster-Whisper and Silero VAD
live_interview/  combined live runner, mock questions, local TTS and dependency lock
docs/            project overview and design notes
frontend/        public-facing website
```

More detail:

- [CV module setup and design](cv_module/README.md)
- [Voice analysis details](voice_module/README.md)
- [CV architecture and event contract](cv_module/docs/CV_DESIGN.md)
