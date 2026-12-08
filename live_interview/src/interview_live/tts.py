"""Local text-to-speech for the temporary mock questions."""

from __future__ import annotations

import logging
import threading
from typing import Callable, Optional

log = logging.getLogger(__name__)


class QuestionSpeaker:
    def __init__(self):
        try:
            import pyttsx3
        except ImportError as exc:
            raise RuntimeError("Question playback requires pyttsx3; run the combined app with uv.") from exc
        self._pyttsx3 = pyttsx3

    def speak(self, text: str, on_wait: Optional[Callable[[], None]] = None) -> None:
        done = threading.Event()
        errors: list[Exception] = []

        def play() -> None:
            engine = None
            try:
                engine = self._pyttsx3.init()
                engine.say(text)
                engine.runAndWait()
            except Exception as exc:
                errors.append(exc)
            finally:
                if engine is not None:
                    try:
                        engine.stop()
                    except Exception as exc:
                        log.warning("stopping the question TTS engine failed: %s", exc)
                done.set()

        worker = threading.Thread(target=play, name="question-tts")
        worker.start()
        wait_error: Optional[Exception] = None
        while not done.wait(0.02):
            if on_wait is not None:
                try:
                    on_wait()
                except Exception as exc:
                    wait_error = exc
                    break
        worker.join()
        if wait_error is not None:
            raise wait_error
        if errors:
            raise RuntimeError(f"Could not speak mock question: {errors[0]}") from errors[0]
