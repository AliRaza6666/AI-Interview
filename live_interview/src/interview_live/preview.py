"""Main-thread OpenCV preview for the live CV interview session."""

from __future__ import annotations

import sys
import threading
from typing import Optional

import cv2
import numpy as np

from interview_cv.pipeline import FrameAnalysis
from interview_cv.video import Frame
from interview_cv.visualize import draw_overlay


class LivePreview:
    WINDOW_NAME = "AI Mock Interview - Live CV"

    def __init__(self):
        self._lock = threading.Lock()
        self._latest: Optional[tuple[np.ndarray, FrameAnalysis]] = None
        self._window_open = False

    def on_frame(self, frame: Frame, analysis: FrameAnalysis) -> None:
        with self._lock:
            self._latest = (frame.image.copy(), analysis)

    def show(self, question: str, index: int, total: int, status: str) -> int:
        if not self._window_open:
            cv2.namedWindow(self.WINDOW_NAME, cv2.WINDOW_NORMAL)
            cv2.resizeWindow(self.WINDOW_NAME, 960, 720)
            self._window_open = True

        with self._lock:
            latest = self._latest
        if latest is None:
            image = np.zeros((480, 640, 3), dtype=np.uint8)
            cv2.putText(image, "Waiting for webcam frames...", (24, 50), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (255, 255, 255), 2)
        else:
            image = draw_overlay(latest[0], latest[1], landmarks=False)

        height, width = image.shape[:2]
        question_lines = self._wrap(question, max(30, width // 10))
        lines = [
            f"Question {index}/{total}",
            *question_lines,
            status,
            "Enter: finish answer   Esc/Q: finish interview",
        ]
        line_height = 22
        panel_height = min(height, 14 + line_height * len(lines))
        top = height - panel_height
        cv2.rectangle(image, (0, top), (width, height), (20, 20, 20), -1)
        y = top + 22
        for line in lines:
            cv2.putText(image, line, (12, y), cv2.FONT_HERSHEY_SIMPLEX, 0.55, (245, 245, 245), 1, cv2.LINE_AA)
            y += line_height

        cv2.imshow(self.WINDOW_NAME, image)
        return cv2.waitKey(20) & 0xFF

    def wait_for_enter(self, question: str, index: int, total: int) -> bool:
        while True:
            key = self.show(question, index, total, "Recording answer - speak now")
            if key in (10, 13):
                return False
            if key in (27, ord("q"), ord("Q")):
                return True
            if sys.platform == "win32":
                import msvcrt

                if msvcrt.kbhit():
                    console_key = msvcrt.getwch()
                    if console_key in ("\r", "\n"):
                        return False
                    if console_key in ("\x1b", "q", "Q"):
                        return True

    def close(self) -> None:
        if self._window_open:
            cv2.destroyWindow(self.WINDOW_NAME)
            cv2.waitKey(1)
            self._window_open = False

    @staticmethod
    def _wrap(text: str, max_characters: int) -> list[str]:
        words = text.split()
        lines: list[str] = []
        current = ""
        for word in words:
            candidate = f"{current} {word}".strip()
            if current and len(candidate) > max_characters:
                lines.append(current)
                current = word
            else:
                current = candidate
        if current:
            lines.append(current)
        return lines[:2]
