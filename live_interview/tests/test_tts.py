import sys
import time
from types import SimpleNamespace

from interview_live.tts import QuestionSpeaker


def test_question_speaker_creates_and_completes_tts_for_each_question(monkeypatch):
    spoken = []
    initialized = []

    class Engine:
        def say(self, text):
            self.text = text

        def runAndWait(self):
            time.sleep(0.05)
            spoken.append(self.text)

        def stop(self):
            pass

    def initialize():
        initialized.append(True)
        return Engine()

    monkeypatch.setitem(sys.modules, "pyttsx3", SimpleNamespace(init=initialize))
    speaker = QuestionSpeaker()
    preview_updates = []
    speaker.speak("First question", on_wait=lambda: preview_updates.append(True))
    speaker.speak("Second question", on_wait=lambda: preview_updates.append(True))

    assert spoken == ["First question", "Second question"]
    assert len(initialized) == 2
    assert preview_updates
