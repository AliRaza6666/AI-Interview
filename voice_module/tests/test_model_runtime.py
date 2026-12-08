import sys
from types import SimpleNamespace

import numpy as np

from interview_voice.models import VoiceModelRuntime


def test_runtime_analyzes_numpy_audio_without_reading_or_writing_files(monkeypatch):
    observed = {}

    class FakeWhisper:
        def __init__(self, model_size, device, compute_type):
            observed["model_size"] = model_size

        def transcribe(self, audio, **kwargs):
            observed["audio"] = audio
            observed["transcribe_options"] = kwargs
            word = SimpleNamespace(word=" Hello", start=0.0, end=0.1, probability=0.9)
            return iter([SimpleNamespace(text=" Hello", words=[word])]), object()

    fake_torch = SimpleNamespace(from_numpy=lambda samples: samples)
    fake_faster_whisper = SimpleNamespace(WhisperModel=FakeWhisper)
    fake_silero = SimpleNamespace(
        VADIterator=object,
        get_speech_timestamps=lambda audio, model, **kwargs: [{"start": 0, "end": 1600}],
        load_silero_vad=lambda: object(),
    )
    monkeypatch.setitem(sys.modules, "torch", fake_torch)
    monkeypatch.setitem(sys.modules, "faster_whisper", fake_faster_whisper)
    monkeypatch.setitem(sys.modules, "silero_vad", fake_silero)

    runtime = VoiceModelRuntime(model_size="tiny")
    report = runtime.analyze_waveform(
        np.ones(1600, dtype=np.float32),
        session_id="s1",
        question_id="q1",
    )

    assert observed["model_size"] == "tiny"
    assert isinstance(observed["audio"], np.ndarray)
    assert observed["transcribe_options"]["vad_filter"] is True
    assert report.session_id == "s1"
    assert report.question_id == "q1"
    assert report.transcript == "Hello"
    assert report.speech_time_s == 0.1
