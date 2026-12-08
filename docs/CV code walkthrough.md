# AI Interview – CV Module: Code Walkthrough

## 1. The 60-second mental model

> A webcam frame goes in. A small set of independent analyzers (face, gaze, expression, posture) turn it into one `FrameObservation`. Observations are logged with the current interview context (which question, which phase). At the end, the log is aggregated into a `CVReport` of metrics, 0–100 heuristic scores, strengths and suggestions.

Three layers, each with one job:

| Layer | Question it answers | Main files |
|---|---|---|
| **Capture** | Where do frames come from and how fast? | `video/source.py` |
| **Analysis** | What is in *this one* frame? | `analyzers/*`, `pipeline.py` |
| **Session + Report** | What happened over *the whole interview*? | `session.py`, `report.py` |

Everything else (`schemas.py`, `config.py`) is shared data definitions and thresholds.

---

## 4. Tech stack and why

| Tool | Used for | Why |
|---|---|---|
| **MediaPipe Tasks** (Face Landmarker, Pose Landmarker lite) | 478 face landmarks incl. iris, a 4×4 head transformation matrix, 33 body landmarks | One library gives face + head pose + iris + body, runs on CPU in real time |
| **ONNX Runtime** + HSEmotion EfficientNet-B0 | 8-class facial expression | Loads the `.onnx` directly: no PyTorch/TensorFlow in the environment |
| **OpenCV** | Webcam capture, colour conversion, crop/resize, overlay drawing, debug video writer | Standard |
| **NumPy** | All geometry (gaze, posture, head pose) | Keeps maths pure and unit-testable |
| **pytest** | Tests | 49 unit + 5 integration |
| **uv / pip** | Environment (`uv.lock`, pinned `requirements.txt`) | Reproducible; Python 3.11 (`.python-version`) |

---

## 5. Repository layout

```
AI-Interview/
├── .gitignore                    # ignores models, samples, *.jsonl, report.json, .venv
├── docs/README(cv).md            # platform-level overview
└── cv_module/
    ├── pyproject.toml            # package "interview-cv"; CLI entry point interview-cv
    ├── requirements.txt, uv.lock # pinned dependencies
    ├── README.md, docs/CV_DESIGN.md   # usage + architecture + decisions
    ├── models/                   # 3 model files (downloaded, not committed)
    ├── samples/                  # one sample photo (downloaded, not committed)
    ├── report.json, observations.jsonl   # output of YOUR 60 s webcam run (git-ignored)
    ├── src/interview_cv/
    │   ├── config.py             # every threshold + model paths
    │   ├── schemas.py            # dataclasses: observations, events, log, report
    │   ├── video/source.py       # webcam, sampler, in-memory source, debug writer
    │   ├── analyzers/
    │   │   ├── base.py           # FrameContext, MonotonicTimestamps
    │   │   ├── face.py           # FaceAnalyzer, head pose from matrix
    │   │   ├── gaze.py           # pure-numpy gaze geometry
    │   │   ├── expression.py     # crop → ONNX → softmax
    │   │   └── posture.py        # PostureAnalyzer, derive_posture, baseline
    │   ├── pipeline.py           # one frame → one FrameObservation
    │   ├── session.py            # CVSession: thread, events, log, report
    │   ├── report.py             # log → CVReport
    │   ├── cli.py, __main__.py   # interview-cv run | report | download-models
    │   ├── visualize.py          # debug overlay
    │   └── samples.py            # synthetic frames for tests
    └── tests/                    # 8 test files + conftest
```

---

## 6. End-to-end flow

### 6.1 Data flow

```
 Webcam
   │  cv2.VideoCapture.read()
   ▼
 WebcamVideoSource ──► CVSession._capture_loop        (background daemon thread)
                         │  1. stamp with SESSION clock (seconds since start())
                         │  2. FrameSampler: ~25 fps camera → 5 fps analysis
                         │  3. snapshot (phase, question_id)
                         ▼
                 InterviewCVPipeline.analyze(frame)
                   ├─ FaceAnalyzer ─► landmarks + head pose
                   │     ├─► estimate_gaze()        (head angle + iris offset)
                   │     └─► ExpressionClassifier   (crop → ONNX → label)
                   └─ PostureAnalyzer ─► pose landmarks → derive_posture()
                         ▼
                 FrameObservation  (+ phase, question_id)
                         ▼
                 ObservationLog  ──save_jsonl──►  observations.jsonl
                         ▼
                 build_report()  ──►  CVReport  ──►  report.json
```

Host app events (`question_started`, `answer_started`, …) enter through `CVSession.handle_event()` and only change the **tag** applied to frames. The analyzers never see events.

### 6.2 What happens when you run `interview-cv run --camera 0 --max-seconds 60 --show`

1. `cli.cmd_run` builds a `PipelineConfig` from flags and checks all 3 model files exist.
2. A random `session_id` is generated; `open_webcam(0)` creates a `WebcamVideoSource` (not opened yet).
3. `CVSession.start()`:
   records `t0` (epoch + monotonic) → builds the pipeline (**loads all models**) → opens the camera → creates the `ObservationLog` with metadata → starts the capture thread.
4. Capture thread loop, for every camera frame: read → timestamp → sample or discard → analyze → append to log → call `on_frame` (draws overlay, `imshow`).
5. Main thread just sleeps in a 0.1 s loop until: `q`/Esc, Ctrl+C, 60 s elapsed, or capture ends.
6. `session.close()` → stop thread, release camera, finalize posture baseline, set `frames_total`.
7. Log saved to JSONL, `build_report()` aggregates, report saved as JSON and printed as text.

`interview-cv report --log observations.jsonl` re-runs only step 7 from a saved log, which is why the log stores raw per-frame values rather than just the final numbers.

---

## 7. Data model (`schemas.py`)

Everything is a plain `@dataclass` that round-trips through `to_dict` / `from_dict`, so it can later be returned by a web API unchanged. **A missing detection is stored explicitly** (`present=False`, or `None`), never by dropping the frame, so rates can be computed.

```python
@dataclass
class FrameObservation:
    timestamp_s: float            # seconds since the CV session started
    frame_index: int
    face: Optional[FaceObservation]          # present, bbox, head_pose(yaw,pitch,roll)
    expression: Optional[ExpressionObservation]  # label, group, 8 probabilities
    gaze: Optional[GazeObservation]          # state camera|away|unknown, direction, angles
    posture: Optional[PostureObservation]    # tilt, offset, ratios, flags[]
    errors: list[str]
    question_id: Optional[str] = None        # interview context at capture time
    phase: str = "idle"                      # idle | question | answer
```

Conventions that matter everywhere (verified by the authors by flipping images):

| Quantity | Positive means |
|---|---|
| `yaw_deg` | face turned toward **image right** |
| `pitch_deg` | **chin down** |
| `roll_deg` | top of head toward image right |
| gaze `direction` | in **image** coordinates ("left" = left side of the picture) |

Other pieces:

- **`ObservationLog`** = `meta` (`SessionMeta`) + `events` + `frames`. Saved as JSON, or JSONL: line 1 is `{"meta": …}`, then `{"event": …}` lines, then one line per frame.
- **`InterviewEvent`** has `validate()`: the type must be one of 5 known types and `question_started`/`answer_started`/`answer_ended` require a `question_id`.
- **Report types:** `FaceMetrics`, `GazeMetrics`, `ExpressionMetrics`, `PostureMetrics`, `Suggestion(category, title, message, evidence)`, `QuestionSummary`, and the top-level `CVReport`.
- Old logs without `question_id`/`phase` still load (defaults), which is covered by a test.

---

## 8. File-by-file walkthrough

### 8.1 `config.py`: all the knobs

Nothing in analyzers hard-codes a threshold; they receive a config dataclass. `PipelineConfig` is the root and nests `ModelPaths`, `FaceConfig`, `GazeConfig`, `ExpressionConfig`, `PostureConfig`, `ReportConfig`.

- **Model location:** `$INTERVIEW_CV_MODEL_DIR` if set, else `<cv_module>/models`. `ModelPaths.missing()` lists absent files (the CLI uses it to fail early).
- **`MODEL_SOURCES`:** download URLs for the 3 model files.
- **`EXPRESSION_GROUPS`:** collapses 8 classes into 3 broad groups: Neutral → `neutral`, Happiness → `positive`, everything else → `other`. Fine-grained negative labels are considered unreliable on webcam footage.

Key thresholds (all documented as "set from two still images, tune on real sessions"):

| Area | Setting | Default |
|---|---|---|
| Gaze | head+eye yaw limit | 20° |
| Gaze | pitch limit up / down | 15° / 20° |
| Gaze | iris centre (x, y), gain | 0.5, 0.45, 60° per unit |
| Gaze | blink eye-aspect-ratio | < 0.12 |
| Posture | visibility, shoulder tilt, head offset | 0.5, 8°, 0.15 × shoulder width |
| Posture | head drop / distance change vs baseline | 15% / 25% |
| Posture | baseline window | first 5 s |
| Report | min episode length, re-centre cap | 2 s, 15° |
| Report | warn: face presence / camera focus | < 90% / < 60% |
| Report | long look-away, posture flag rate | ≥ 5 s, > 30% |

### 8.2 `video/source.py`: capture, separated from processing

| Class | Role |
|---|---|
| `Frame` | `index`, `timestamp_s`, BGR `image` |
| `VideoSource` (ABC) | `open / read / close / fps / width / height`, context manager, iterable |
| `WebcamVideoSource` | Wraps `cv2.VideoCapture`. DirectShow backend on Windows, default elsewhere; retries with the default backend if the first fails |
| `FrameSequenceSource` | Replays in-memory frames (optionally paced to wall-clock). Used by tests and by hosts that own capture |
| `FrameSampler` | Decides which frames to analyze |
| `open_webcam("0"/"webcam:1")` | Parses a camera spec; **rejects file paths** (webcam-only by design) |
| `VideoWriter` | Optional debug recording of the annotated feed |

The one non-trivial piece is `FrameSampler.should_sample`, a slot scheduler:

```python
if self.interval <= 0 or timestamp_s + 1e-9 >= self._next_ts:
    if timestamp_s >= self._next_ts + self.interval:
        self._next_ts = timestamp_s + self.interval   # missed slots: realign
    else:
        self._next_ts += self.interval                # normal: advance one slot
    return True
return False
```

It keeps a steady ~5 fps even if a frame arrives late, and realigns instead of "catching up" with a burst after a stall.

### 8.3 `analyzers/base.py`

- **`FrameContext`** wraps one frame and converts lazily and once: `.bgr` (original), `.rgb` (contiguous copy), `.mp_image` (MediaPipe `Image`, shared by face and pose), `.timestamp_ms`. MediaPipe is imported lazily so pure-numpy tests do not load it.
- **`MonotonicTimestamps`** exists because MediaPipe's VIDEO mode requires strictly increasing timestamps per detector; if a timestamp repeats it returns `last + 1`.

### 8.4 `analyzers/face.py`: presence, landmarks, head pose

`FaceAnalyzer` creates a MediaPipe `FaceLandmarker` in **VIDEO mode** (`num_faces=1`, transformation matrices on, blendshapes off). `process()` returns a `FaceResult` carrying the serializable `FaceObservation` **and** raw landmarks `(478, 3)` that gaze and expression consume but that are never written to the log.

Head pose is derived from MediaPipe's 4×4 transformation matrix:

```python
r = matrix[:3, :3]
sy = math.hypot(r[0, 0], r[1, 0])
x = atan2(r[2, 1], r[2, 2])      # → pitch
y = atan2(-r[2, 0], sy)          # → yaw
z = atan2(r[1, 0], r[0, 0])      # → roll (sign flipped to match convention)
```

It handles gimbal lock (`sy < 1e-6`). The bounding box is just min/max of the landmarks, normalized 0–1.

### 8.5 `analyzers/gaze.py`: "approximate gaze", pure geometry (not eye tracking)

Idea: *effective angle = head angle + eye angle.* If the head is turned but the eyes compensate, the person still counts as looking at the camera.

1. **Iris position inside the eye** (`_eye_ratios`): for each eye, using the two corners and the two lids (MediaPipe indices 33/133/159/145 and 362/263/386/374; iris centres 468 and 473):
   `rx = (iris_x − left_corner_x) / eye_width` (0 = image-left corner, 1 = image-right corner), and `ry` likewise vertically. The x axis is multiplied by the image aspect ratio so x/y are comparable. The two eyes are averaged.
2. **Eye angle:** `eye_yaw = (iris_x − 0.5) × 60°`, `eye_pitch = (iris_y − 0.45) × 60°`. If both eyes are nearly closed (aspect < 0.12) the vertical signal is ignored so blinks do not look like "looking down".
3. **Effective angle** = head + eye.
4. **`classify_angles`** decides the state:

```python
horizontal_excess = abs(eff_yaw) - cfg.yaw_threshold_deg
vertical_excess   = eff_pitch - down_limit if eff_pitch >= 0 else -eff_pitch - up_limit
if horizontal_excess <= 0 and vertical_excess <= 0:  return "camera", "center"
if horizontal_excess >= vertical_excess:             return "away", "right"/"left"
else:                                                return "away", "down"/"up"
```

**Worked examples**

| Head yaw | Iris x | Eye yaw | Effective | Result |
|---|---|---|---|---|
| 10° | 0.62 | +7.2° | 17.2° | camera (under 20°) |
| 25° | 0.40 | −6.0° | 19.0° | camera (eyes compensate the head turn) |
| 5° | 0.80 | +18.0° | 23.0° | away / right (head and eyes both pointing right) |

If there is no head pose and no iris data the state is `unknown`. `classify_angles` is also reused by the report (§7.10) for re-centering.

### 8.6 `analyzers/expression.py`: HSEmotion on ONNX

The ONNX file is loaded directly; preprocessing is re-implemented to match the `hsemotion-onnx` package without its extra dependencies.

```
face bbox (from landmarks)
  → extend upward 25% (to include forehead, like HSEmotion's training crops)
  → square crop, side = larger dimension × 1.3, clamped to the image
  → resize 224×224 (INTER_AREA) → /255 → ImageNet mean/std → NCHW float32
  → ONNX run → logits (8) → softmax → argmax → label + group + probabilities
```

At load time it checks that the model's output size equals the number of configured labels. The landmark box stops at the eyebrows while the detector boxes the model was trained on include the forehead, hence the upward extension.

### 8.7 `analyzers/posture.py`: shoulders and head from a front camera

A front-facing webcam cannot measure spine angle, so only observable geometry is computed from three landmarks (nose, left/right shoulder):

| Quantity | Formula |
|---|---|
| `shoulder_tilt_deg` | angle of shoulder line vs horizontal (right-lower = positive) |
| `head_offset_ratio` | (nose.x − shoulder-midpoint.x) / shoulder width |
| `head_height_ratio` | (shoulder-midpoint.y − nose.y) / shoulder width |
| `shoulder_width_norm` | shoulder width / image width (proxy for distance to camera) |

**Flags**

- Absolute: `shoulders_tilted` (> 8°), `head_off_center` (> 0.15).
- **Relative to a baseline**, available only once `baseline.ready`: `head_lowered` (height ratio < 85% of baseline), `moved_closer` (width > 125%), `moved_away` (width < 75%).

**`PostureBaseline`** collects `head_height_ratio` and `shoulder_width_norm` for the first 5 s of *visible* posture (needs ≥ 3 samples) and freezes their **median**. `derive_posture` is a pure function (landmarks + visibility in, observation out), so it is tested without MediaPipe. If the nose or either shoulder has visibility < 0.5, the result is `upper_body_visible=False` with no numbers.

### 8.8 `pipeline.py`: one frame → one observation

`InterviewCVPipeline.analyze(image, ts, idx)` builds a `FrameContext` and runs the analyzers in dependency order:

```
face ──► gaze        (needs landmarks + head pose; skipped if no face)
     └─► expression  (needs bbox + RGB; skipped if no face)
posture              (independent)
```

Design points:

- **Error isolation:** each analyzer sits in its own `try/except`; a failure logs a warning, appends `"face: …"` etc. to `obs.errors`, and leaves that field `None`. The session keeps running.
- **No face ≠ looking away:** with no face, `gaze` and `expression` stay `None` (reported as missing), while posture is still evaluated.
- **Switchable analyzers:** `enable_face/expression/gaze/posture`. The face model is created if any of face, gaze or expression is enabled.
- Returns `FrameAnalysis` = observation + raw landmark arrays (for drawing only).
- `finalize()` forces the posture baseline for sessions shorter than the baseline window.

### 7.9 `session.py`: the heart of the integration

`CVSession` owns the camera, pipeline, log, session id and current interview context. Two modes:

- **Self-capturing** (`camera=0` or a `VideoSource`): `start()` spawns a daemon thread.
- **Host-driven** (`camera=None`): the host calls `process_frame()` itself. Tests and a host that already owns the camera use this.

**`start()`** order: set `t0` → load pipeline → open camera → build log metadata → start thread. On any failure it **rolls back all state** (so `is_running` is False and `start()` can be retried) and closes the camera.

**`_capture_loop()`**, the core of live operation:

```python
while not self._stop_event.is_set():
    frame = self.source.read()
    if frame is None: break
    timestamp_s = self.elapsed_s                 # SESSION clock, not the camera's
    if max_seconds and timestamp_s > max_seconds: break
    if not self._sampler.should_sample(timestamp_s): continue   # discard frame
    analysis = self.process_frame(frame.image, timestamp_s, frame.index)
    if self.on_frame: self.on_frame(frame, analysis)
finally:
    self.source.close(); capture_ended = True    # always release the camera
```

Because skipped frames are still *read* and discarded, the camera's internal buffer is drained and analysis never works on stale frames.

**`process_frame()`** snapshots `(phase, question_id)` under the lock **before** the ~100 ms analysis, then analyzes, stamps the observation with the snapshot and appends it. This means an event that arrives mid-analysis cannot relabel a frame captured in the previous segment (the regression test `test_phase_is_snapshotted_before_analysis` covers this).

**`handle_event()`** validates, rejects a wrong `session_id`, appends the event to the log, then switches state:

| Event | New `phase` | `question_id` |
|---|---|---|
| `interview_started` | idle | None |
| `question_started` | question | event's |
| `answer_started` | answer | event's |
| `answer_ended` | idle | None |
| `interview_ended` | idle | None, **and calls `stop()`** |

**`stop()`** is idempotent: set stop flag → join thread (5 s timeout) → close camera → `pipeline.finalize()` → set `frames_total`. **`close()`** also closes the pipeline only if the session created it (an injected pipeline is left alone).

**Concurrency model:** one `RLock` protects phase/question/log; heavy analysis runs *outside* the lock. Three issues were fixed and have regression tests (comments "Fix 1/2/3" in the code): session-clock timestamps, phase snapshot before analysis, and camera release after a capture exception.

### 8.10 `report.py` (largest file): log → `CVReport`

`build_report(log, cfg)` is a pure function over an `ObservationLog`, so it also works offline from a saved file.

1. **`episodes()`**: groups consecutive sampled frames with the same state into runs. Each run's end is extended by one sample interval so a single frame has non-zero duration. Only runs ≥ 2 s count as "episodes" for the counts; `longest_*` uses all runs.
2. **Metrics**
   - `face_metrics`: presence rate, longest absence, absence episodes.
   - `gaze_metrics`: camera/away/unknown rates, away direction rates, away episodes, longest away, mean |head yaw/pitch|, plus the re-centering offsets used.
   - `expression_metrics`: per-label and per-group rates, dominant label/group.
   - `posture_metrics`: upper-body-visible rate, per-flag rate (over visible frames only), per-flag episodes, mean |tilt| and |offset|.
3. **Gaze re-centering** (`recentered_gaze_states`, on by default): compute the session's **median** effective yaw/pitch, clip it to ±15°, subtract it from every frame, then re-run `classify_angles`. This cancels a constant bias from camera placement (a laptop camera below eye level makes everyone look "down").
4. **Scores** (`compute_scores`), all 0–100 and heuristic:
   - `face_presence` = presence rate × 100
   - `camera_focus` = camera rate × 100 (after re-centering)
   - `posture_stability` = (1 − **max** flag rate) × 100 (flags overlap, so the worst flag is used)
   - `overall` = mean of whichever exist
   - **There is deliberately no expression score.**
5. **Suggestions** (`build_suggestions`): rule-based, each with an evidence string. Examples: face presence < 90% → "Stay in frame"; camera rate < 60% → "Look toward the camera more often"; longest look-away ≥ 5 s → "Avoid long stretches of looking away"; positive expression < 5% → "Consider a brief smile"; "other" expressions ≥ 40% → "Review your resting expression on the recording"; posture flags > 30% → specific posture tips. Matching "strengths" are produced when metrics are good.
6. **`question_summaries()`**: one `QuestionSummary` per question over its **answer frames** (`phase == "answer"` and `question_id` set). Duration is taken from the event timestamps (`event.timestamp − started_at_epoch`), falling back to first/last frame. Gaze uses the session-wide re-centered pass, so per-question numbers are consistent with the overall report.
7. **`format_report_text`** produces the CLI text. A `DISCLAIMER` string is attached to every report.

### 8.11 `cli.py`, `__main__.py`

`interview-cv` (entry point in `pyproject.toml`) or `python -m interview_cv`:

| Command | Does |
|---|---|
| `run` | Live session: `--camera --session-id --max-seconds --sample-fps --show --record --report --log --no-expression/--no-posture/--no-gaze --model-dir` |
| `report --log X` | Rebuild a report from a saved `.json`/`.jsonl` |
| `download-models [--samples] [--force]` | Fetch the 3 model files (and the sample image) via `urllib`, writing to `*.part` then renaming so a partial download never looks complete |

The CLI is a **manual test harness**; the real host builds a `CVSession` itself and forwards events (usage example in `cv_module/README.md`).

### 8.12 Smaller files

- **`visualize.py`**: `draw_overlay()` returns an annotated copy: face box, landmarks, head pose, gaze state (colour-coded), expression, posture flags, errors. Debug/demo only.
- **`samples.py`**: `animate_image()` pans/zooms/rotates a still photo into synthetic frames (optionally with a blank "face absent" segment); `blank_frames()` makes face-less frames. A 2-D image cannot fake real head turns, so it only exercises "present/absent" paths.
- **`__init__.py`** exports `CVSession`, `InterviewEvent`, `PipelineConfig`, `FrameObservation`, `ObservationLog`, `CVReport`: the whole public surface a host needs.

---

## 9. Event contract with the audio / host team

```json
{ "type": "answer_started", "session_id": "a3f9…", "timestamp": 1762250000.125,
  "question_id": "q1", "payload": {} }
```

- `session_id`: generated once by the host; CV **rejects** events with a different id.
- `timestamp`: UTC epoch seconds (`time.time()`), the shared time base across modules.
- `question_id`: opaque string assigned by whoever generates questions.

**Important current behaviour:** frames are tagged with whatever phase is current *when the frame is captured*. The event's own `timestamp` is stored and used for the answer-window duration, but is **not** used to relabel frames retroactively. If the audio team detects `answer_ended` late (e.g. after a voice-activity silence timeout), frames in that gap get the wrong tag. `CV_DESIGN.md §3.2` lists the two options (send events promptly, or add an offline re-tagging pass at report time); this is still undecided.

---

## 10. Tests

54 tests: **49 unit** (always run, no webcam, no models) + **5 integration** (marked `integration`, auto-skipped if models/sample image are absent).

| File | Covers |
|---|---|
| `test_gaze.py` | head-pose rotations on each axis, camera/away classification, eyes compensating head turns, blink handling, threshold edges |
| `test_posture.py` | missing/low-visibility landmarks, tilt/offset flags, baseline-relative flags, baseline with few samples |
| `test_report.py` | episode grouping, empty log, rates, suggestions/strengths, re-centering and its cap |
| `test_schemas.py` | JSON/JSONL round-trips, event validation, backward-compatible loading |
| `test_video_source.py` | source lifecycle, sampler rate/skip/realign, `open_webcam` parsing |
| `test_expression.py` | softmax, preprocessing, crop clamping, groups cover all labels (+1 integration) |
| `test_session.py` | event tagging, validation, self-capture + camera release, session-clock stamping, snapshot-before-analysis, start-failure rollback, crash release, `interview_ended` stop, callback. Uses a `FakePipeline`, no models |
| `test_pipeline_integration.py` | 4 end-to-end tests on synthetic frames from the sample photo |

I ran the unit suite in a clean environment: **49 passed**. The 5 integration tests need the model files and were not run.

---

## 11. What your real 60-second webcam run shows

`report.json` + `observations.jsonl` are output of an actual run (`webcam:0`, 640×480, MediaPipe 1.2.2, ONNX Runtime 1.31.1, OpenCV 5.0.0, NumPy 2.4.6).

| Metric | Value |
|---|---|
| Frames read / analysed | 1291 / 259 (5.0 fps sampling, median interval 0.203 s) |
| Effective camera rate | ≈ 25 fps (the camera reported FPS as 0, so `source_fps` is stored as 0.0) |
| Face presence | 96.5%, longest gap 1.26 s → no suggestion |
| Camera-facing | 96.4% (away 3.6%, all "right") |
| Re-centre offsets | yaw +2.4°, pitch −1.4°: tiny, so camera placement is near-neutral |
| Expression labels | Neutral 62%, Anger 18%, Happiness 14%, Surprise 4% |
| Posture | visible 97.7%; no flag above ~5% |
| Scores | face 96.5, camera 96.4, posture 94.9, **overall 95.9** |
| Suggestions | none; 3 strengths |
| Events / questions | 0 / none (no events were sent, so the report is session-wide only) |

Also visible in the data:

- The first frame is at **t = 8.25 s** (see finding 1 below).
- The 9 face-absent frames are 6 at the very start (8.25–9.3 s, most likely camera warm-up/auto-exposure) and 3 around 12 s.
- Posture first became visible at 9.5 s; the baseline was ready at 14.7 s.
- `iris_y` median is 0.4485, essentially the configured centre 0.45, so that default holds for this subject.

---

## 12. Things to know / gaps found while reading

Ordered roughly by how much they matter.

| # | Finding | Where | Impact | Suggested fix |
|---|---|---|---|---|
| 1 | **Session clock starts before models load and camera opens.** In your run the first frame is at 8.25 s. | `CVSession.start()` sets `_t0_epoch/_t0_mono` before `self.pipeline` and `source.open()` | `duration_s` includes ~8 s of nothing; a `--max-seconds 60` run gave ~52 s of data; timestamps stay internally consistent | Set `t0` after `source.open()` (or at the first frame) |
| 2 | **Docs say the webcam path is untested on hardware, but you have a successful 60 s run.** | `README.md`, `docs/README(cv).md`, `CV_DESIGN.md §1`, docstring of `WebcamVideoSource` | Misleading to reviewers | Update those statements |
| 3 | **Two separate `GazeConfig` objects**: `PipelineConfig.gaze` (per-frame) and `ReportConfig.gaze` (report re-centering). | `config.py` | Tuning one silently leaves the other unchanged → inconsistent classification between live and report | Share one instance |
| 4 | **Re-centering raises camera focus by construction.** Someone who looks steadily at a fixed off-camera point (e.g. a second monitor) within ±15° still scores as camera-facing. | `report.recentered_gaze_states` | Score can be flattering | Report the un-recentered rate next to it |
| 5 | **Stale references:** `samples/README.md` still mentions `interview-cv analyze --source` (command removed); `__version__` is `0.2.0` but `pyproject.toml` says `0.1.0`. | docs / `__init__.py` | Confusing | Align |
| 6 | **`cmd_run` robustness:** a failing `start()` (camera busy/unplugged) escapes as a traceback; it polls the private `session._thread`; `cv2.imshow/waitKey` run in the capture thread. | `cli.py` | Fine on Windows; unreliable on macOS/Linux GUI backends; drawing time delays capture | Catch startup errors; use a public `capture_ended`; show frames from the main thread |
| 7 | **Event tagging at arrival, not by event time** (known, undecided). | `session.process_frame` | Per-question summaries are only as accurate as event delivery latency | Decide with the audio team (§8) |
| 8 | **Posture baseline = first 5 s of visible posture.** Slouching at the start becomes "normal"; relative flags don't exist before the baseline is ready; for sessions shorter than the window the baseline is finalized only at `stop()`, so logged frames never carry relative flags. | `posture.py`, `pipeline.finalize` | Under-reporting early in the session | Optional calibration prompt ("sit upright for 5 s") |
| 9 | **Thresholds were tuned from two still images.** Your run is the first real data (one subject). | `config.py` | Needs more sessions/subjects | Collect more runs before trusting the numbers |
| 10 | **Expression noise.** If you were mostly neutral, "Anger" at 18% is the kind of classifier noise that justified having no expression score. A hard-coded `0.15` (positive-expression "strength") also sits in `build_suggestions` instead of `ReportConfig`. | `report.py` | Minor | Move the constant into config |

---


