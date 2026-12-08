# AI Mock Interview

This project combines live webcam feedback with local voice analysis for a mock
interview. The combined runner asks three built-in questions, reads each aloud,
records an answer, and saves one report containing CV and voice results.

## Requirements

- Windows 10 or 11
- Python 3.10–3.12 (3.12 recommended)
- Webcam, microphone, and speakers or headphones
- Internet access for the first dependency and speech-model downloads

## Setup

1. Install [uv](https://docs.astral.sh/uv/), if needed:

   ```powershell
   winget install --id astral-sh.uv -e
   ```

   Restart PowerShell after installation.

2. Open the project directory:

   ```powershell
   cd E:\FYP\AI-Interview
   ```

   If Python 3.12 is not installed, uv can install its managed copy:

   ```powershell
   uv python install 3.12
   ```

3. Ensure these CV models exist in `cv_module\models\`:

   - `face_landmarker.task`
   - `pose_landmarker_lite.task`
   - `enet_b0_8_best_vgaf.onnx`

   Download them if needed:

   ```powershell
   uv run --project .\live_interview interview-cv download-models
   ```

4. Start the combined interview with one command:

   ```powershell
   uv run --project .\live_interview interview-live
   ```

`uv` installs the locked dependencies. Faster-Whisper downloads its model the first
time the runner starts.

## During the interview

1. A window shows the live webcam feed with CV overlays. Each question is spoken
   aloud using local text-to-speech.
2. Answer after the question finishes. The console reports live speech/silence
   detection.
3. Press **Enter** in the preview window or console to finish the answer and continue.
   The answer is then transcribed and analyzed locally.
4. Press **Esc** or **Q** in the preview to end after the current answer. **Ctrl+C**
   while answering also stops after the current answer.

The combined JSON report is saved as
`interview-report-<session-id>.json` in the directory where the command was run.
It contains session-wide CV metrics, per-question CV summaries, transcripts,
pause/speaking-rate/filler/repetition metrics, and capture warnings.

Audio stays local and is not saved as a recording or sent to Speechace. This version
does not score pronunciation clarity, grammar, answer coherence, or relevance.

## Optional settings

Append these options to the `interview-live` command:

| Option | Default | Purpose |
|---|---:|---|
| `--camera INDEX` | `0` | Select a webcam device |
| `--mic-device INDEX_OR_NAME` | system default | Select a microphone |
| `--questions {1,2,3}` | `3` | Ask only the first 1, 2, or 3 questions |
| `--model-size SIZE` | `small` | Select the Faster-Whisper model size |
| `--output PATH` | unique JSON filename | Choose the report path; existing files are not overwritten |

More details: [project setup guide](docs/README.md), [CV module](cv_module/README.md),
and [voice module](voice_module/README.md).
