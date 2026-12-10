"""Model catalog and backend registry: the only place that knows concrete models.

Two layers keep "which model" separate from "which code runs it":

* **Model catalog** (``MODEL_CATALOG``): one :class:`ModelSpec` per model, looked up by a
  short name such as ``"mediapipe-pose-full"``. A spec says which *task* it serves
  (face / pose / expression), which *backend* runs it, which file it needs, where to
  download it, and model-specific options (labels, input size, ...).
* **Backends** (``BACKENDS``): the code that runs a family of models, registered by the
  analyzer modules with :func:`register_backend`. One backend serves many models; e.g.
  every HSEmotion ONNX file runs on the ``onnx-image-classifier`` backend.

Switching models is therefore a configuration change (``ModelSelection`` in
``config.py`` or ``--pose-model`` etc. on the CLI). Adding a model that an existing
backend can run is one :class:`ModelSpec` entry; adding a new model family is one new
backend class plus its spec. The pipeline, session and report never change.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from pathlib import Path
from types import MappingProxyType
from typing import Any, Callable, Mapping, Optional

from .registry import Registry

# ---------------------------------------------------------------------------- tasks
TASK_FACE = "face"
TASK_POSE = "pose"
TASK_EXPRESSION = "expression"
TASKS: tuple[str, ...] = (TASK_FACE, TASK_POSE, TASK_EXPRESSION)

# Landmark layouts. Gaze and posture geometry index specific landmarks, so a backend
# declares the layout it outputs; gaze is skipped for face models without iris landmarks.
LANDMARKS_MEDIAPIPE_FACE_478 = "mediapipe-face-478"
LANDMARKS_MEDIAPIPE_POSE_33 = "mediapipe-pose-33"

# Broad groups the report understands. Every expression model maps its labels onto these.
EXPRESSION_GROUP_NAMES: frozenset[str] = frozenset({"neutral", "positive", "other"})

HSEMOTION_LABELS: tuple[str, ...] = (
    "Anger",
    "Contempt",
    "Disgust",
    "Fear",
    "Happiness",
    "Neutral",
    "Sadness",
    "Surprise",
)
HSEMOTION_LABELS_7: tuple[str, ...] = tuple(lab for lab in HSEMOTION_LABELS if lab != "Contempt")

# Broad, cautious grouping used for suggestions. Fine-grained negative classes are
# unreliable on webcam footage, so they are only ever reported as "other".
EXPRESSION_GROUPS: Mapping[str, str] = MappingProxyType(
    {
        "Neutral": "neutral",
        "Happiness": "positive",
        "Surprise": "other",
        "Anger": "other",
        "Contempt": "other",
        "Disgust": "other",
        "Fear": "other",
        "Sadness": "other",
    }
)

IMAGENET_MEAN: tuple[float, float, float] = (0.485, 0.456, 0.406)
IMAGENET_STD: tuple[float, float, float] = (0.229, 0.224, 0.225)


# ---------------------------------------------------------------------------- specs
@dataclass(frozen=True)
class ModelSpec:
    """Everything the module needs to know about one model.

    ``file`` is resolved against the model directory; an absolute path is used as is,
    which is handy for a locally trained model. ``url`` may be ``None`` for such models.
    """

    name: str
    task: str
    backend: str
    file: str
    url: Optional[str] = None
    description: str = ""
    license: str = ""
    options: Mapping[str, Any] = field(default_factory=dict)

    def __post_init__(self) -> None:
        if self.task not in TASKS:
            raise ValueError(f"model '{self.name}': unknown task '{self.task}' (expected one of {TASKS})")
        object.__setattr__(self, "options", MappingProxyType(dict(self.options)))

    def path(self, model_dir: str | Path) -> Path:
        return Path(model_dir) / self.file


MODEL_CATALOG: Registry[ModelSpec] = Registry("model")


def register_model(spec: ModelSpec, *, replace: bool = False) -> ModelSpec:
    """Add a model to the catalog (e.g. a custom ONNX file) so it can be selected by name."""
    return MODEL_CATALOG.register(spec.name, spec, replace=replace)


def get_model(name: str, task: Optional[str] = None) -> ModelSpec:
    spec = MODEL_CATALOG.get(name)
    if task is not None and spec.task != task:
        raise ValueError(f"model '{name}' is a {spec.task} model, not a {task} model")
    return spec


def models_for(task: str) -> list[ModelSpec]:
    return [spec for _, spec in MODEL_CATALOG.items() if spec.task == task]


# ---------------------------------------------------------------------------- backends
# A backend factory takes (spec, resolved model path, task config) and returns an object
# implementing the task's protocol in ``analyzers/base.py``.
BackendFactory = Callable[[ModelSpec, Path, Any], Any]

BACKENDS: dict[str, Registry[BackendFactory]] = {task: Registry(f"{task} backend") for task in TASKS}


def register_backend(task: str, name: str, *, replace: bool = False) -> Callable[[BackendFactory], BackendFactory]:
    """Decorator used by analyzer modules: ``@register_backend("face", "mediapipe-face-landmarker")``."""
    if task not in BACKENDS:
        raise ValueError(f"unknown task '{task}' (expected one of {TASKS})")
    return BACKENDS[task].register(name, replace=replace)


def create_backend(spec: ModelSpec, model_dir: str | Path, config: Any = None) -> Any:
    """Instantiate the backend that runs ``spec``."""
    from . import analyzers  # noqa: F401 - importing the package registers the built-in backends

    factory = BACKENDS[spec.task].get(spec.backend)
    return factory(spec, spec.path(model_dir), config)


# ---------------------------------------------------------------------------- built-in catalog
_MP = "https://storage.googleapis.com/mediapipe-models"
_HSE = "https://github.com/HSE-asavchenko/face-emotion-recognition/raw/main/models/affectnet_emotions/onnx"
_HSE_LICENSE = "code Apache-2.0; weights trained on AffectNet (research-only licence)"


def _hsemotion(name: str, file: str, labels: tuple[str, ...], input_size: int, description: str) -> ModelSpec:
    return ModelSpec(
        name=name,
        task=TASK_EXPRESSION,
        backend="onnx-image-classifier",
        file=file,
        url=f"{_HSE}/{file}",
        description=description,
        license=_HSE_LICENSE,
        options={
            "labels": labels,
            "groups": dict(EXPRESSION_GROUPS),
            "input_size": input_size,
            "mean": IMAGENET_MEAN,
            "std": IMAGENET_STD,
        },
    )


def _mediapipe_pose(variant: str, description: str) -> ModelSpec:
    file = f"pose_landmarker_{variant}.task"
    return ModelSpec(
        name=f"mediapipe-pose-{variant}",
        task=TASK_POSE,
        backend="mediapipe-pose-landmarker",
        file=file,
        url=f"{_MP}/pose_landmarker/pose_landmarker_{variant}/float16/1/{file}",
        description=description,
        license="Apache-2.0",
        options={"landmarks": LANDMARKS_MEDIAPIPE_POSE_33},
    )


for _spec in (
    ModelSpec(
        name="mediapipe-face-landmarker",
        task=TASK_FACE,
        backend="mediapipe-face-landmarker",
        file="face_landmarker.task",
        url=f"{_MP}/face_landmarker/face_landmarker/float16/1/face_landmarker.task",
        description="MediaPipe Face Landmarker: 478 landmarks incl. iris, head transform",
        license="Apache-2.0",
        options={"landmarks": LANDMARKS_MEDIAPIPE_FACE_478},
    ),
    _mediapipe_pose("lite", "MediaPipe Pose Landmarker lite (fastest, ~6 MB)"),
    _mediapipe_pose("full", "MediaPipe Pose Landmarker full (more accurate, ~9 MB)"),
    _mediapipe_pose("heavy", "MediaPipe Pose Landmarker heavy (most accurate, slowest, ~31 MB)"),
    _hsemotion("hsemotion-enet-b0-8-vgaf", "enet_b0_8_best_vgaf.onnx", HSEMOTION_LABELS, 224, "HSEmotion EfficientNet-B0, 8 classes (VGAF-tuned)"),
    _hsemotion("hsemotion-enet-b0-8-afew", "enet_b0_8_best_afew.onnx", HSEMOTION_LABELS, 224, "HSEmotion EfficientNet-B0, 8 classes (AFEW-tuned)"),
    _hsemotion("hsemotion-enet-b2-8", "enet_b2_8.onnx", HSEMOTION_LABELS, 260, "HSEmotion EfficientNet-B2, 8 classes (slower, larger)"),
    _hsemotion("hsemotion-enet-b2-7", "enet_b2_7.onnx", HSEMOTION_LABELS_7, 260, "HSEmotion EfficientNet-B2, 7 classes (no Contempt)"),
):
    register_model(_spec)

# Models used when nothing else is configured.
DEFAULT_MODELS: Mapping[str, str] = MappingProxyType(
    {
        TASK_FACE: "mediapipe-face-landmarker",
        TASK_POSE: "mediapipe-pose-lite",
        TASK_EXPRESSION: "hsemotion-enet-b0-8-vgaf",
    }
)
