# CV ↔ audio contract (proposed, for both teams to review)

How the audio module (questions, TTS, microphone, speech-to-text) and the CV module
coordinate during one interview. Status: **proposed, not yet agreed**. The CV side is
implemented (`InterviewEvent` in `cv_module/src/interview_cv/schemas.py`).

## 1. Shared identifiers and time base

* `session_id` (string): generated once per interview by the host application and
  passed to every module. The CV module rejects events carrying a different id.
* Time base: **UTC epoch seconds as a float** (`time.time()`) on every event. Each
  module keeps its own clock, so one shared wall-clock base lets audio and CV
  observations be aligned offline without shared process state. The CV log stores
  `started_at_epoch` plus session-relative `timestamp_s` per observation.
* `question_id` (string): assigned by whoever generates questions; opaque to CV.

## 2. Lifecycle events

```json
{ "type": "question_started", "session_id": "a3f9…", "timestamp": 1762250000.125,
  "question_id": "q1", "payload": {} }
```

| type | question_id | CV effect |
|---|---|---|
| `interview_started` | – | phase → `idle` |
| `question_started` | required | phase → `question` (question is being presented) |
| `answer_started` | required | phase → `answer` |
| `answer_ended` | required | phase → `idle` |
| `interview_ended` | – | phase → `idle`, camera released, log finalized |

`payload` is optional free-form data (e.g. question text) that CV ignores. The CV
session accepts dataclasses or plain dicts. If no events are ever sent, the session
still works and the report is session-wide only.

**How events are applied today.** The CV session tags each frame with the phase and
question id that are current *at the moment the frame is captured*. The event's own
`timestamp` is stored in the log and used for the per-question answer window, but it is
**not** used to re-label frames retroactively.

**Decision needed from the audio team.** If `answer_ended` (or `answer_started`) is
detected asynchronously, e.g. by voice-activity detection that only fires after a
silence timeout, the event arrives later than the moment it describes and frames in
that gap get tagged with the wrong segment. Two options:

1. The audio team sends events promptly and sets `timestamp` to the *occurrence* time
   (not the send time); CV keeps tagging at arrival. Simplest; good enough if the delay
   is well under one second.
2. CV adds a re-tagging pass at report time that re-labels frames from the event
   timestamps (`started_at_epoch` makes this a pure offline calculation). Robust to any
   delivery latency; requires the occurrence-time semantics above.

Either way, the contract must state that `timestamp` is when the thing happened.

## 3. What CV produces

* `FrameObservation` carries `question_id` (optional) and `phase`
  (`idle` | `question` | `answer`).
* `SessionMeta` carries `session_id` and `started_at_epoch`.
* `ObservationLog` stores `events`, so a report can be rebuilt offline from the log.
* `CVReport.questions`: one `QuestionSummary` per question over its answer frames
  (duration, frames, face presence, camera focus, posture flag rates).

## 4. Optional extensions (not implemented)

* `question_ended` event if "question being read aloud" and "waiting for the user"
  need to be distinguished.
* CV → host status events (e.g. `face_lost`) for live UI prompts.
* An HTTP/websocket wrapper once the host application exists.
