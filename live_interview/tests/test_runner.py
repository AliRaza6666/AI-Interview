import json
from types import SimpleNamespace

import numpy as np

from interview_cv.schemas import EVENT_INTERVIEW_ENDED
from interview_live.questions import MOCK_QUESTIONS
from interview_live.runner import run_live_interview


def test_runner_speaks_each_mock_question_and_saves_combined_report(tmp_path):
    timeline = []
    preview_question_indices = []

    class FakeCVSession:
        def __init__(self, session_id, config, camera, on_frame):
            self.session_id = session_id
            self.log = None
            self.capture_ended = False
            self.last_error = None
            self.events = []
            self.on_frame = on_frame

        def start(self):
            self.log = True
            timeline.append("camera-start")

        def handle_event(self, event):
            self.events.append(event)
            if event.type == EVENT_INTERVIEW_ENDED:
                timeline.append("camera-stop")

        def build_report(self):
            return SimpleNamespace(
                to_dict=lambda: {
                    "scores": {"overall": 80.0},
                    "questions": [
                        {
                            "question_id": question.question_id,
                            "face_presence_rate": 1.0,
                            "camera_focus_rate": 0.8,
                        }
                        for question in MOCK_QUESTIONS[:2]
                    ],
                }
            )

        def close(self):
            pass

    class FakeVoiceRuntime:
        def __init__(self, model_size):
            assert model_size == "small"

        def analyze_waveform(self, waveform, *, session_id, question_id):
            assert waveform.size == 1600
            return SimpleNamespace(
                to_dict=lambda: {
                    "session_id": session_id,
                    "question_id": question_id,
                    "transcript": "A test answer",
                    "speaking_rate_wpm": 120.0,
                    "pause_count": 0,
                    "filler_counts": {},
                }
            )

    class FakeSpeaker:
        def speak(self, text, on_wait):
            timeline.append("question-spoken")
            on_wait()

    class FakePreview:
        def on_frame(self, frame, analysis):
            pass

        def show(self, question, index, total, status):
            timeline.append("video-preview")
            preview_question_indices.append(index)
            return -1

        def wait_for_enter(self, question, index, total):
            timeline.append("answer-finished")
            return False

        def close(self):
            timeline.append("preview-closed")

    class FakeCapture:
        def __init__(self, runtime, device, on_speech_state):
            self.warnings = []

        def start(self):
            timeline.append("microphone-start")

        def stop(self):
            timeline.append("microphone-stop")
            return np.ones(1600, dtype=np.float32)

    output = tmp_path / "combined.json"
    saved = run_live_interview(
        question_count=2,
        output_path=output,
        cv_session_factory=FakeCVSession,
        voice_runtime_factory=FakeVoiceRuntime,
        speaker_factory=FakeSpeaker,
        capture_factory=FakeCapture,
        preview_factory=FakePreview,
    )

    report = json.loads(saved.read_text(encoding="utf-8"))
    assert saved == output
    assert report["session"]["question_count"] == 2
    assert len(report["voice_reports"]) == 2
    assert [item["question_id"] for item in report["questions"]] == ["q1", "q2"]
    assert report["questions"][0]["voice"]["transcript"] == "A test answer"
    assert report["questions"][0]["cv"]["camera_focus_rate"] == 0.8
    assert timeline.index("question-spoken") < timeline.index("microphone-start")
    assert timeline.index("microphone-stop") < timeline.index("camera-stop")
    assert timeline.count("question-spoken") == 2
    assert timeline.count("video-preview") == 2
    assert preview_question_indices == [1, 2]
    assert timeline[-1] == "preview-closed"
