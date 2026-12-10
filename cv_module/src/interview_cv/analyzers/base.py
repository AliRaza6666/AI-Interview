"""Shared per-frame context and the interfaces every model backend implements.

The pipeline only talks to these protocols, never to a concrete model class, so any
backend registered in ``models.py`` can be swapped in by name. To add a new model
family, write a class with the methods below and register a factory for it with
``@register_backend(task, "backend-name")`` (see ``face.py`` for an example).
"""

from __future__ import annotations

from typing import TYPE_CHECKING, Any, Optional, Protocol, runtime_checkable

import cv2
import numpy as np

if TYPE_CHECKING:  # avoid import cycles at runtime
    from ..schemas import BBox, ExpressionObservation, PostureObservation
    from .face import FaceResult


@runtime_checkable
class FaceBackend(Protocol):
    """Face presence, bounding box and head pose for one frame.

    ``FaceResult.landmarks`` must use the layout the model spec declares in
    ``options["landmarks"]``; gaze only runs on ``mediapipe-face-478`` (iris points).
    A backend without such landmarks returns ``landmarks=None`` and gaze is skipped.
    """

    def process(self, ctx: "FrameContext") -> "FaceResult": ...

    def close(self) -> None: ...


@runtime_checkable
class ExpressionBackend(Protocol):
    """Expression for the face in ``bbox`` (normalized). ``group`` must be neutral / positive / other."""

    def classify(self, rgb: np.ndarray, bbox: "BBox") -> Optional["ExpressionObservation"]: ...

    def close(self) -> None: ...


@runtime_checkable
class PostureBackend(Protocol):
    """Upper-body posture for one frame.

    ``last_landmarks`` holds the most recent landmarks for the debug overlay (or None).
    Backends outputting MediaPipe's 33-point layout can reuse ``posture.derive_posture``
    and ``posture.PostureBaseline`` instead of re-implementing the geometry.
    """

    last_landmarks: Optional[np.ndarray]

    def process(self, ctx: "FrameContext") -> "PostureObservation": ...

    def finalize(self) -> None:
        """Called once at session end (e.g. to finalize a baseline for short sessions)."""
        ...

    def close(self) -> None: ...


class FrameContext:
    """Holds one frame in the formats the analyzers need, converting lazily and once.

    * ``bgr``: original OpenCV frame.
    * ``rgb``: contiguous RGB copy (HSEmotion, MediaPipe).
    * ``mp_image``: MediaPipe ``Image`` wrapper, shared by the face and pose landmarkers.
    * ``timestamp_ms``: integer milliseconds for MediaPipe VIDEO mode.
    """

    def __init__(self, bgr: np.ndarray, timestamp_s: float, frame_index: int = 0):
        self.bgr = bgr
        self.timestamp_s = float(timestamp_s)
        self.timestamp_ms = int(round(self.timestamp_s * 1000.0))
        self.frame_index = frame_index
        self.height, self.width = bgr.shape[:2]
        self._rgb: Optional[np.ndarray] = None
        self._mp_image: Optional[Any] = None

    @property
    def rgb(self) -> np.ndarray:
        if self._rgb is None:
            self._rgb = np.ascontiguousarray(cv2.cvtColor(self.bgr, cv2.COLOR_BGR2RGB))
        return self._rgb

    @property
    def mp_image(self) -> Any:
        if self._mp_image is None:
            import mediapipe as mp  # imported lazily so pure-numpy tests do not need MediaPipe loaded

            self._mp_image = mp.Image(image_format=mp.ImageFormat.SRGB, data=self.rgb)
        return self._mp_image


class MonotonicTimestamps:
    """MediaPipe VIDEO mode requires strictly increasing timestamps per detector instance."""

    def __init__(self) -> None:
        self._last: Optional[int] = None

    def next(self, timestamp_ms: int) -> int:
        if self._last is not None and timestamp_ms <= self._last:
            timestamp_ms = self._last + 1
        self._last = timestamp_ms
        return timestamp_ms
