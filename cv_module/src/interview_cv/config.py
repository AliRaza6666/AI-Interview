"""Configuration dataclasses for the CV pipeline.

All thresholds live here so they can be tuned on real recordings without touching
analyzer code. Defaults were chosen from a small number of still images and are
expected to need adjustment once real webcam sessions are available.

Models are chosen **by name** in :class:`ModelSelection`; the names, files and
per-model details live in ``models.py`` (``interview-cv list-models`` prints them).
"""

from __future__ import annotations

import os
from dataclasses import dataclass, field
from pathlib import Path
from typing import Iterable

from .models import DEFAULT_MODELS, TASK_EXPRESSION, TASK_FACE, TASK_POSE, TASKS, ModelSpec, get_model

# <repo>/cv_module/models is the default model directory (gitignored).
_DEFAULT_MODEL_DIR = Path(__file__).resolve().parents[2] / "models"


def default_model_dir() -> Path:
    """Model directory: ``$INTERVIEW_CV_MODEL_DIR`` if set, else ``<repo>/cv_module/models``."""
    env = os.environ.get("INTERVIEW_CV_MODEL_DIR")
    return Path(env) if env else _DEFAULT_MODEL_DIR


@dataclass
class ModelSelection:
    """Which model runs each task, by catalog name. Change a name here to swap a model.

    Example: ``ModelSelection(pose="mediapipe-pose-full", expression="hsemotion-enet-b2-8")``.
    """

    model_dir: Path = field(default_factory=default_model_dir)
    face: str = DEFAULT_MODELS[TASK_FACE]
    pose: str = DEFAULT_MODELS[TASK_POSE]
    expression: str = DEFAULT_MODELS[TASK_EXPRESSION]

    def name(self, task: str) -> str:
        if task not in TASKS:
            raise ValueError(f"unknown task '{task}' (expected one of {TASKS})")
        return str(getattr(self, task))

    def spec(self, task: str) -> ModelSpec:
        return get_model(self.name(task), task)

    def path(self, task: str) -> Path:
        return self.spec(task).path(self.model_dir)

    def missing(self, tasks: Iterable[str] = TASKS) -> list[Path]:
        return [p for p in (self.path(t) for t in tasks) if not p.is_file()]


@dataclass
class FaceConfig:
    min_detection_confidence: float = 0.5
    min_presence_confidence: float = 0.5
    min_tracking_confidence: float = 0.5
    # Keep per-frame landmark arrays in memory (needed for visualization; not written to the log).
    output_blendshapes: bool = False


@dataclass
class GazeConfig:
    """Approximate "camera-facing vs looking away" classification.

    Head angles come from MediaPipe's facial transformation matrix. Iris offsets
    (0 = inner/left edge, 1 = outer/right edge of the eye opening) are converted to
    an approximate angle with ``iris_gain_deg`` and added to the head angle so that
    a head turn compensated by the eyes still counts as camera-facing.
    """

    yaw_threshold_deg: float = 20.0
    pitch_up_threshold_deg: float = 15.0
    pitch_down_threshold_deg: float = 20.0
    iris_x_center: float = 0.5
    iris_y_center: float = 0.45
    iris_gain_deg: float = 60.0
    # Eye aspect ratio (opening / width) below which the eye is treated as closed and
    # the vertical iris signal is ignored.
    blink_aspect_ratio: float = 0.12


@dataclass
class ExpressionConfig:
    # Relative margin added around the landmark bounding box before cropping, and upward
    # extension (fraction of box height) so the crop includes the forehead like HSEmotion's
    # training crops. Chosen from two still images; validate on real recordings.
    # Labels, input size and normalisation belong to the model and come from its ModelSpec.
    crop_margin: float = 0.3
    forehead_extension: float = 0.25
    providers: tuple[str, ...] = ("CPUExecutionProvider",)


# Posture checks used for the first release. "shoulders_tilted" and "head_off_center" are
# still measured but not flagged (they misfire easily on webcams); add them back here to re-enable.
ALL_POSTURE_FLAGS: tuple[str, ...] = ("shoulders_tilted", "head_off_center", "head_lowered", "moved_closer", "moved_away")
DEFAULT_POSTURE_FLAGS: tuple[str, ...] = ("head_lowered", "moved_closer", "moved_away")


@dataclass
class PostureConfig:
    # Which flags derive_posture may raise (subset of ALL_POSTURE_FLAGS).
    enabled_flags: tuple[str, ...] = DEFAULT_POSTURE_FLAGS
    visibility_threshold: float = 0.5
    shoulder_tilt_threshold_deg: float = 8.0
    # Head offset from shoulder midpoint, as a fraction of shoulder width.
    head_offset_threshold: float = 0.15
    # Relative drop of head height (nose above shoulder line / shoulder width) vs. baseline.
    head_drop_threshold: float = 0.15
    # Relative change of apparent shoulder width vs. baseline (closer / further from camera).
    distance_change_threshold: float = 0.25
    # Seconds of visible posture used to build the per-session baseline.
    baseline_seconds: float = 5.0
    min_detection_confidence: float = 0.5
    min_presence_confidence: float = 0.5
    min_tracking_confidence: float = 0.5


@dataclass
class ReportConfig:
    # Minimum duration (s) for a contiguous run of a state to count as an "episode".
    min_episode_seconds: float = 2.0
    # Posture flags reported (keep in step with PostureConfig.enabled_flags).
    posture_flags: tuple[str, ...] = DEFAULT_POSTURE_FLAGS
    # Re-classify gaze relative to the session's median head direction, to cancel a
    # constant bias from camera placement (laptop camera below eye level, etc.).
    # The correction is capped so a session spent mostly looking away is not "normalised".
    recenter_gaze: bool = True
    max_recenter_deg: float = 15.0
    gaze: GazeConfig = field(default_factory=GazeConfig)
    face_presence_warn_below: float = 0.9
    camera_focus_warn_below: float = 0.6
    camera_focus_strength_above: float = 0.8
    long_look_away_seconds: float = 5.0
    posture_flag_warn_above: float = 0.3
    upper_body_visible_warn_below: float = 0.7
    positive_expression_low_below: float = 0.05
    other_expression_high_above: float = 0.4


@dataclass
class PipelineConfig:
    sample_fps: float = 5.0
    enable_face: bool = True
    # Off for the first release: expression classification is the least reliable signal on
    # webcam footage. Enable with --expression (CLI) or enable_expression=True.
    enable_expression: bool = False
    enable_gaze: bool = True
    enable_posture: bool = True
    # Stop after this many seconds of source time (None = whole video / until webcam stop).
    max_seconds: float | None = None
    models: ModelSelection = field(default_factory=ModelSelection)
    face: FaceConfig = field(default_factory=FaceConfig)
    gaze: GazeConfig = field(default_factory=GazeConfig)
    expression: ExpressionConfig = field(default_factory=ExpressionConfig)
    posture: PostureConfig = field(default_factory=PostureConfig)
    report: ReportConfig = field(default_factory=ReportConfig)

    def required_tasks(self) -> list[str]:
        """Model tasks needed by the enabled analyzers (gaze and expression need the face model)."""
        tasks: list[str] = []
        if self.enable_face or self.enable_gaze or self.enable_expression:
            tasks.append(TASK_FACE)
        if self.enable_posture:
            tasks.append(TASK_POSE)
        if self.enable_expression:
            tasks.append(TASK_EXPRESSION)
        return tasks
