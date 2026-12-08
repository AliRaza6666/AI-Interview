"""Microphone capture with live Silero VAD state notifications."""

from __future__ import annotations

import logging
import queue
import threading
from typing import Callable, Optional

import numpy as np

from .analysis import SAMPLE_RATE
from .models import VoiceModelRuntime

VAD_FRAME_SAMPLES = 512
log = logging.getLogger(__name__)


class LiveAudioCapture:
    """Capture mono 16 kHz microphone audio in memory while running streaming VAD."""

    def __init__(
        self,
        runtime: VoiceModelRuntime,
        *,
        device: Optional[str | int] = None,
        on_speech_state: Optional[Callable[[bool], None]] = None,
    ):
        self.runtime = runtime
        self.device = device
        self.on_speech_state = on_speech_state
        self.warnings: list[str] = []
        self._chunks: list[np.ndarray] = []
        self._queue: queue.Queue[Optional[np.ndarray]] = queue.Queue()
        self._stream = None
        self._worker: Optional[threading.Thread] = None
        self._worker_error: Optional[BaseException] = None
        self._worker_ready = threading.Event()
        self._lock = threading.Lock()
        self._started = False

    def start(self) -> None:
        if self._started:
            raise RuntimeError("Audio capture is already running")
        try:
            import sounddevice as sd
        except ImportError as exc:
            raise RuntimeError("Microphone capture requires sounddevice; install the combined app.") from exc

        self._started = True
        self._worker = threading.Thread(target=self._process_vad, name="live-silero-vad", daemon=True)
        self._worker.start()
        try:
            self._worker_ready.wait()
            if self._worker_error is not None:
                raise RuntimeError(f"Could not initialize live Silero VAD: {self._worker_error}") from self._worker_error
            self._stream = sd.InputStream(
                device=self.device,
                samplerate=SAMPLE_RATE,
                channels=1,
                dtype="float32",
                blocksize=VAD_FRAME_SAMPLES,
                callback=self._on_audio,
            )
            self._stream.start()
        except Exception:
            stream, self._stream = self._stream, None
            if stream is not None:
                try:
                    stream.stop()
                except Exception as stop_error:
                    log.warning("stopping the microphone after startup failed: %s", stop_error)
                try:
                    stream.close()
                except Exception as close_error:
                    log.warning("closing the microphone after startup failed: %s", close_error)
            self._queue.put(None)
            self._worker.join()
            self._started = False
            raise

    def _on_audio(self, indata, frames, time_info, status) -> None:
        if status:
            with self._lock:
                self.warnings.append(str(status))
        samples = np.asarray(indata[:, 0], dtype=np.float32).copy()
        self._chunks.append(samples)
        self._queue.put(samples)

    def _process_vad(self) -> None:
        try:
            iterator = self.runtime.new_vad_iterator()
        except Exception as exc:
            self._worker_error = exc
            iterator = None
        finally:
            self._worker_ready.set()
        pending = np.empty(0, dtype=np.float32)
        while True:
            chunk = self._queue.get()
            if chunk is None:
                break
            if self._worker_error is not None:
                continue
            pending = np.concatenate((pending, chunk))
            while pending.size >= VAD_FRAME_SAMPLES:
                frame = pending[:VAD_FRAME_SAMPLES]
                pending = pending[VAD_FRAME_SAMPLES:]
                try:
                    assert iterator is not None
                    event = iterator(self.runtime.to_vad_tensor(frame), return_seconds=False)
                    if event and self.on_speech_state is not None:
                        self.on_speech_state("start" in event)
                except Exception as exc:
                    self._worker_error = exc
                    break

    def stop(self) -> np.ndarray:
        if not self._started:
            return np.empty(0, dtype=np.float32)

        self._started = False
        stream, self._stream = self._stream, None
        stop_error: Optional[Exception] = None
        if stream is not None:
            try:
                stream.stop()
            except Exception as exc:
                stop_error = exc
            try:
                stream.close()
            except Exception as exc:
                if stop_error is None:
                    stop_error = exc

        self._queue.put(None)
        if self._worker is not None:
            self._worker.join()
            self._worker = None

        if self._worker_error is not None:
            raise RuntimeError(f"Live Silero VAD failed: {self._worker_error}") from self._worker_error
        if stop_error is not None:
            raise RuntimeError(f"Could not stop microphone capture: {stop_error}") from stop_error
        return np.concatenate(self._chunks) if self._chunks else np.empty(0, dtype=np.float32)
