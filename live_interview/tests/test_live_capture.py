import sys
from types import SimpleNamespace

import numpy as np

from interview_voice.live_capture import LiveAudioCapture


def test_live_capture_buffers_audio_and_emits_streaming_vad_events(monkeypatch):
    states = []

    class Iterator:
        def __init__(self):
            self.calls = 0

        def __call__(self, tensor, return_seconds):
            self.calls += 1
            return {"start": 0} if self.calls == 1 else {"end": 512}

    class Runtime:
        def new_vad_iterator(self):
            return Iterator()

        def to_vad_tensor(self, frame):
            return frame

    class InputStream:
        def __init__(self, **kwargs):
            self.callback = kwargs["callback"]

        def start(self):
            self.callback(np.ones((512, 1), dtype=np.float32), 512, None, "test warning")
            self.callback(np.zeros((512, 1), dtype=np.float32), 512, None, None)

        def stop(self):
            pass

        def close(self):
            pass

    monkeypatch.setitem(sys.modules, "sounddevice", SimpleNamespace(InputStream=InputStream))
    capture = LiveAudioCapture(Runtime(), on_speech_state=states.append)

    capture.start()
    waveform = capture.stop()

    assert waveform.shape == (1024,)
    assert np.all(waveform[:512] == 1.0)
    assert states == [True, False]
    assert capture.warnings == ["test warning"]
