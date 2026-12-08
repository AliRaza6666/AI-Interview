"""Frame processing pipeline: runs the analyzers on one frame at a time.

Capture (webcam) and session bookkeeping live elsewhere (``video`` and ``session``);
this module only turns a BGR frame plus a timestamp into a ``FrameObservation``.
"""

from __future__ import annotations

import logging
from dataclasses import dataclass
from typing import Optional

import numpy as np

from .analyzers.base import ExpressionBackend, FaceBackend, FrameContext, PostureBackend
from .analyzers.face import FaceResult
from .analyzers.gaze import estimate_gaze
from .config import PipelineConfig
from .models import LANDMARKS_MEDIAPIPE_FACE_478, TASK_EXPRESSION, TASK_FACE, TASK_POSE, create_backend
from .schemas import FaceObservation, FrameObservation

log = logging.getLogger(__name__)


@dataclass
class FrameAnalysis:
    """Observation plus the raw landmark arrays, for visualization. Not serialized."""

    observation: FrameObservation
    face_landmarks: Optional[np.ndarray] = None
    pose_landmarks: Optional[np.ndarray] = None


def library_versions() -> dict[str, str]:
    versions: dict[str, str] = {}
    for name in ("mediapipe", "onnxruntime", "cv2", "numpy"):
        try:
            mod = __import__(name)
            versions[name] = str(getattr(mod, "__version__", "?"))
        except Exception:  # pragma: no cover
            pass
    return versions


class InterviewCVPipeline:
    """Processes frames and produces :class:`FrameObservation` records.

    Each analyzer is isolated: an exception inside one is logged, recorded in
    ``FrameObservation.errors`` and leaves that field ``None`` for the frame.

    Which model runs each task comes from ``config.models`` (names from the catalog in
    ``models.py``); this class only uses the backend protocols in ``analyzers/base.py``.
    """

    def __init__(self, config: Optional[PipelineConfig] = None):
        self.config = config or PipelineConfig()
        cfg = self.config
        self.face: Optional[FaceBackend] = None
        self.expression: Optional[ExpressionBackend] = None
        self.posture: Optional[PostureBackend] = None
        self._model_names: dict[str, str] = {}
        self._gaze_supported = False
        try:
            if TASK_FACE in cfg.required_tasks():
                spec = cfg.models.spec(TASK_FACE)
                self.face = create_backend(spec, cfg.models.model_dir, cfg.face)
                self._model_names[TASK_FACE] = spec.name
                self._gaze_supported = spec.options.get("landmarks") == LANDMARKS_MEDIAPIPE_FACE_478
                if cfg.enable_gaze and not self._gaze_supported:
                    log.warning("face model '%s' has no iris landmarks; gaze estimation is disabled", spec.name)
            if cfg.enable_expression:
                spec = cfg.models.spec(TASK_EXPRESSION)
                self.expression = create_backend(spec, cfg.models.model_dir, cfg.expression)
                self._model_names[TASK_EXPRESSION] = spec.name
            if cfg.enable_posture:
                spec = cfg.models.spec(TASK_POSE)
                self.posture = create_backend(spec, cfg.models.model_dir, cfg.posture)
                self._model_names[TASK_POSE] = spec.name
        except Exception:
            self.close()  # release whatever was already loaded
            raise

    # ------------------------------------------------------------------ per frame
    def analyze(self, image_bgr: np.ndarray, timestamp_s: float, frame_index: int = 0) -> FrameAnalysis:
        ctx = FrameContext(image_bgr, timestamp_s, frame_index)
        obs = FrameObservation(timestamp_s=round(ctx.timestamp_s, 4), frame_index=frame_index)
        face_result: Optional[FaceResult] = None

        if self.face is not None:
            try:
                face_result = self.face.process(ctx)
                obs.face = face_result.observation
            except Exception as exc:  # noqa: BLE001 - keep the pipeline alive
                log.warning("face analyzer failed at %.2fs: %s", ctx.timestamp_s, exc)
                obs.errors.append(f"face: {exc}")
                obs.face = FaceObservation(present=False)

        face_present = bool(face_result and face_result.observation.present)

        if self.config.enable_gaze and self._gaze_supported and face_result is not None:
            if face_present and face_result.landmarks is not None:
                try:
                    aspect = ctx.width / float(ctx.height) if ctx.height else 1.0
                    obs.gaze = estimate_gaze(face_result.landmarks, face_result.observation.head_pose, self.config.gaze, aspect)
                except Exception as exc:  # noqa: BLE001
                    log.warning("gaze estimation failed at %.2fs: %s", ctx.timestamp_s, exc)
                    obs.errors.append(f"gaze: {exc}")
            # No face -> gaze stays None (unknown), reported as "no face" rather than "away".

        if self.expression is not None and face_present and face_result and face_result.observation.bbox:
            try:
                obs.expression = self.expression.classify(ctx.rgb, face_result.observation.bbox)
            except Exception as exc:  # noqa: BLE001
                log.warning("expression classifier failed at %.2fs: %s", ctx.timestamp_s, exc)
                obs.errors.append(f"expression: {exc}")

        pose_landmarks = None
        if self.posture is not None:
            try:
                obs.posture = self.posture.process(ctx)
                pose_landmarks = self.posture.last_landmarks
            except Exception as exc:  # noqa: BLE001
                log.warning("posture analyzer failed at %.2fs: %s", ctx.timestamp_s, exc)
                obs.errors.append(f"posture: {exc}")

        return FrameAnalysis(
            observation=obs,
            face_landmarks=face_result.landmarks if face_result else None,
            pose_landmarks=pose_landmarks,
        )

    def finalize(self) -> None:
        """Call once at the end of a session: finalizes the posture baseline for short sessions."""
        if self.posture is not None:
            self.posture.finalize()

    def model_names(self) -> dict[str, str]:
        """Catalog names of the loaded models, by task (stored in the session log)."""
        return dict(self._model_names)

    def close(self) -> None:
        for a in (self.face, self.expression, self.posture):
            if a is not None:
                try:
                    a.close()
                except Exception:  # pragma: no cover
                    pass

    def __enter__(self) -> "InterviewCVPipeline":
        return self

    def __exit__(self, *exc) -> None:
        self.close()
