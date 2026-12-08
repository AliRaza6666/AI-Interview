# CV module – assessment, recommendations and design decisions

First written 2026-11-04 for the AI Career Preparation Platform team; revised the same
day for the **webcam-only** architecture and the planned audio-team integration.
Sections 1–2 are the assessment and architecture (the contract is in
[cv-audio-contract.md](cv-audio-contract.md)); section 4
records what was built and where it deviates from the original feature list, so each
deviation can be accepted or reverted.

## 1. Scope and constraints

* The CV module uses the **live webcam only**. All prerecorded-video / file-upload code
  was removed (see 4.1). Reports are produced from live sessions (or from a saved
  observation log of a live session, never from a video file).
* Another team owns audio (TTS, microphone capture, speech-to-text, speech analysis)
  and question generation. This module implements none of that and does not import
  their code; the only coupling is the event contract in [cv-audio-contract.md](cv-audio-contract.md).
* Development machine: Windows 11, no working webcam, Python 3.11 managed by `uv`.
  Verification therefore used in-memory synthetic frames; the webcam path is
  implemented but **untested on hardware**.
* Library compatibility on Python 3.11 / Windows verified: MediaPipe 1.2.2 (Tasks API),
  ONNX Runtime 1.31, OpenCV 5.0, NumPy 2.4.

## 2. Architecture

```
host interview app ──events──▶ CVSession ──frames──▶ InterviewCVPipeline ──▶ FrameObservation
        ▲                        │  ▲                    (face, expression,            │
        │                        │  └── WebcamVideoSource     gaze, posture)            ▼
        └────── CVReport ◀────── build_report ◀──────────────────── ObservationLog
```

* **`WebcamVideoSource`** (`video/source.py`): open / read / close around
  `cv2.VideoCapture`; monotonic timestamps since the first frame. `FrameSampler`
  throttles to the analysis rate (default 5 fps). `FrameSequenceSource` replays
  in-memory frames for tests. Capture is fully separate from processing.
* **`InterviewCVPipeline`** (`pipeline.py`): one BGR frame + timestamp in, one
  `FrameObservation` out. Analyzers are independent and individually switchable; a
  failing analyzer leaves its field `None` and records the error for that frame.
* **`CVSession`** (`session.py`): the session manager. Owns the camera, the pipeline,
  the `ObservationLog`, the session id and the current interview context
  (`phase`, `question_id`). `start()` opens the camera and runs a daemon capture
  thread; `handle_event()` updates the context; `stop()` releases the camera and
  finalizes; `build_report()` aggregates. Construct with `camera=None` for a
  host-driven mode where the host calls `process_frame()` itself.
* **`build_report`** (`report.py`): session-wide metrics, heuristic scores,
  strengths, suggestions with evidence, and per-question summaries over answer
  segments.

Where it runs: in-process in the Python host application (or in a worker it spawns).
No web framework is imported, so wrapping it in an HTTP/websocket service later is a
packaging decision, not a code change.

## 3. Cross-module contract

Moved to [cv-audio-contract.md](cv-audio-contract.md).

## 4. Implementation notes and deviations

### 4.1 Removed for webcam-only operation

`FileVideoSource`, `open_source` (file branch), the `analyze --source <file>` and
`make-sample` CLI commands, file-writing sample generators, `pipeline.run(source)`,
and the file-based tests. Kept: `VideoWriter`, used only for an optional debug
recording of the annotated live feed (`interview-cv run --record`); say the word and
it goes too.

### 4.2 Preserved features and earlier decisions

* **HSEmotion** weights are loaded directly with ONNX Runtime rather than through the
  `hsemotion-onnx` package (unused `onnx` dependency, hard-coded cache dir, no face
  cropping). Preprocessing is identical.
* **Face crop** for expression: square box extended 25 % upward (forehead) with a 30 %
  margin, matching HSEmotion's detector-style training crops. Chosen from two still
  images; validate on real sessions. On the sample photo the tight crop pushed
  "Contempt" to 0.90, which is why only three broad groups (neutral / positive /
  other) feed the suggestions and there is deliberately **no expression score**.
* **Gaze**: head yaw/pitch from MediaPipe's facial transformation matrix plus the iris
  offset inside the eye opening (`effective angle = head + eye`). The report
  optionally re-centres on the session's median effective angles, capped at ±15°, to
  cancel camera-placement bias. Sign conventions verified by flipping/rotating
  images: yaw > 0 = turned toward image right, pitch > 0 = chin down, roll > 0 = top
  of head toward image right. Directions are in **image** coordinates.
* **Posture**: shoulder tilt, head lateral offset and head height relative to
  shoulder width, compared against a baseline from the first 5 s; no spine angle.
  Baseline is finalized at `stop()` for short sessions.
* **Synthetic frames cannot fake head turns** (MediaPipe fits a 3-D face model), so
  the test generator only supports a "face absent" segment; look-away logic is unit
  tested with synthetic landmarks and must be validated on real footage.
* Frames with no face carry `gaze=None` and `expression=None` (not "away"); posture
  is still evaluated and reports `upper_body_visible=False`.
* `posture_stability` score = `1 − max(flag rate)` (flags overlap).

### 4.3 Swappable models (added 2026-12-08, on request)

* Models are selected by catalog name (`ModelSelection` / `--face-model`, `--pose-model`,
  `--expression-model`); `models.py` holds the catalog and backend registry.
* The pipeline depends only on the protocols in `analyzers/base.py`.
* `ModelPaths` was replaced by `ModelSelection`; `ExpressionConfig.labels` / `input_size`
  moved into each model's spec. `HSEMOTION_LABELS` / `EXPRESSION_GROUPS` moved to `models.py`.
* Log `meta.models` keys are now task names (`face`, `pose`, `expression`) with catalog names.
* Report: `ExpressionMetrics.label_groups` (additive) so the report does not assume
  HSEmotion's label set.
* Gaze runs only when the face model declares MediaPipe's 478-point layout (iris).
* Catalog extras (pose full/heavy, HSEmotion b0-afew, b2-8, b2-7): download URLs
  verified, **not yet run end-to-end**.
* `registry.py` has no CV dependencies, so the future speech/voice module can reuse it.

* Facial expression is **off by default** for the first release (decided 2026-12-08):
  `PipelineConfig.enable_expression=False`; CLI `--expression` turns it on (replaces
  `--no-expression`). The code and model stay; reports simply have no expression data.

* Posture checks limited for the first release (decided 2026-12-08): only `head_lowered`,
  `moved_closer` and `moved_away` raise flags (`DEFAULT_POSTURE_FLAGS` in `config.py`).
  Shoulder tilt and head offset are still measured but not flagged or reported; add them
  back via `PostureConfig.enabled_flags` and `ReportConfig.posture_flags`.

* Heuristic scores are **kept** in the first-release report (decided 2026-12-08):
  face presence, camera focus, posture stability (0–100, from frame percentages) and
  their plain average as `overall`.

### 4.4 Risks

* Model downloads (~25 MB) are fetched by `interview-cv download-models`; pin or
  vendor them before production.
* HSEmotion weights are trained on AffectNet (research-only licence).
* MediaPipe pins `opencv-contrib-python` and `protobuf`; keep TensorFlow/PyTorch out
  of this environment.
* All thresholds in `config.py` were set from two still images and need tuning on real
  webcam sessions on the test device.
* The report only describes visible behaviour and carries a disclaimer; do not add
  "confidence" / "nervousness" style metrics later.
