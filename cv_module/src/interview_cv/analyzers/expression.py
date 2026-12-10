"""Facial expression classification with any image-classifier ONNX model.

The ``onnx-image-classifier`` backend runs any ONNX model that takes one RGB NCHW
crop and outputs one logit per label. Labels, the label -> broad group mapping,
input size and normalisation come from the model's ``ModelSpec.options``, so the
HSEmotion variants (and a future custom model) differ only in their catalog entry.

Preprocessing for HSEmotion (ImageNet mean/std on an RGB crop) is re-implemented here,
identical to the ``hsemotion-onnx`` package, so the module does not depend on that
package or its unused ``onnx`` dependency.

Expression classification is independent from landmark detection: it only needs
an RGB frame and a face bounding box.
"""

from __future__ import annotations

from pathlib import Path
from typing import Mapping, Optional, Sequence

import cv2
import numpy as np

from ..config import ExpressionConfig
from ..models import (
    EXPRESSION_GROUP_NAMES,
    EXPRESSION_GROUPS,
    HSEMOTION_LABELS,
    IMAGENET_MEAN,
    IMAGENET_STD,
    TASK_EXPRESSION,
    ModelSpec,
    register_backend,
)
from ..schemas import BBox, ExpressionObservation

_MEAN = np.array(IMAGENET_MEAN, dtype=np.float32)
_STD = np.array(IMAGENET_STD, dtype=np.float32)


def softmax(logits: np.ndarray) -> np.ndarray:
    z = np.asarray(logits, dtype=np.float64)
    z = z - z.max()
    e = np.exp(z)
    return e / e.sum()


def crop_face(rgb: np.ndarray, bbox: BBox, margin: float = 0.2, top_extension: float = 0.0) -> Optional[np.ndarray]:
    """Crop the face region with a relative margin, clamped to the image. Returns None if empty.

    ``top_extension`` grows the box upward by that fraction of its height. The landmark
    box stops at the eyebrows, whereas the detector boxes HSEmotion was trained on include
    the forehead; extending upward brings the crop closer to the training distribution.
    """
    h, w = rgb.shape[:2]
    if top_extension:
        bbox = BBox(bbox.x, bbox.y - top_extension * bbox.h, bbox.w, bbox.h * (1.0 + top_extension))
    cx = bbox.x + bbox.w / 2.0
    cy = bbox.y + bbox.h / 2.0
    # Use a square crop based on the larger side so the face is not stretched by resizing.
    side = max(bbox.w * w, bbox.h * h) * (1.0 + margin)
    x0 = int(round(cx * w - side / 2.0))
    y0 = int(round(cy * h - side / 2.0))
    x1 = int(round(cx * w + side / 2.0))
    y1 = int(round(cy * h + side / 2.0))
    x0, y0 = max(0, x0), max(0, y0)
    x1, y1 = min(w, x1), min(h, y1)
    if x1 - x0 < 2 or y1 - y0 < 2:
        return None
    return rgb[y0:y1, x0:x1]


def preprocess(face_rgb: np.ndarray, size: int = 224, mean: Sequence[float] = IMAGENET_MEAN, std: Sequence[float] = IMAGENET_STD) -> np.ndarray:
    """RGB uint8 crop -> float32 NCHW tensor normalised with per-channel ``mean`` / ``std``."""
    x = cv2.resize(face_rgb, (size, size), interpolation=cv2.INTER_AREA).astype(np.float32) / 255.0
    x = (x - np.asarray(mean, dtype=np.float32)) / np.asarray(std, dtype=np.float32)
    return np.ascontiguousarray(x.transpose(2, 0, 1)[np.newaxis, ...], dtype=np.float32)


def validate_groups(labels: Sequence[str], groups: Mapping[str, str]) -> None:
    """Every label must map to one of the broad groups the report understands."""
    missing = [lab for lab in labels if lab not in groups]
    if missing:
        raise ValueError(f"expression labels without a group: {missing}")
    unknown = sorted({groups[lab] for lab in labels} - EXPRESSION_GROUP_NAMES)
    if unknown:
        raise ValueError(f"unknown expression groups {unknown}; expected {sorted(EXPRESSION_GROUP_NAMES)}")


class ExpressionClassifier:
    """ONNX image classifier over a face crop. Defaults match HSEmotion EfficientNet-B0 (8 classes)."""

    def __init__(
        self,
        model_path: str | Path,
        config: Optional[ExpressionConfig] = None,
        *,
        labels: Sequence[str] = HSEMOTION_LABELS,
        groups: Mapping[str, str] = EXPRESSION_GROUPS,
        input_size: int = 224,
        mean: Sequence[float] = IMAGENET_MEAN,
        std: Sequence[float] = IMAGENET_STD,
    ):
        import onnxruntime as ort

        self.config = config or ExpressionConfig()
        self.labels = tuple(labels)
        self.groups = dict(groups)
        self.input_size = int(input_size)
        self.mean = tuple(mean)
        self.std = tuple(std)
        validate_groups(self.labels, self.groups)
        model_path = Path(model_path)
        if not model_path.is_file():
            raise FileNotFoundError(f"Expression ONNX model not found: {model_path}")
        self._session = ort.InferenceSession(str(model_path), providers=list(self.config.providers))
        self._input_name = self._session.get_inputs()[0].name
        n_out = self._session.get_outputs()[0].shape[-1]
        if isinstance(n_out, int) and n_out != len(self.labels):
            raise ValueError(f"Model outputs {n_out} classes but {len(self.labels)} labels are configured")

    def classify_crop(self, face_rgb: np.ndarray) -> ExpressionObservation:
        x = preprocess(face_rgb, self.input_size, self.mean, self.std)
        logits = self._session.run(None, {self._input_name: x})[0][0]
        probs = softmax(logits)
        idx = int(np.argmax(probs))
        label = self.labels[idx]
        return ExpressionObservation(
            label=label,
            group=self.groups.get(label, "other"),
            probabilities={lab: round(float(p), 4) for lab, p in zip(self.labels, probs)},
        )

    def classify(self, rgb: np.ndarray, bbox: BBox) -> Optional[ExpressionObservation]:
        crop = crop_face(rgb, bbox, self.config.crop_margin, self.config.forehead_extension)
        if crop is None:
            return None
        return self.classify_crop(crop)

    def close(self) -> None:  # symmetry with the other analyzers
        self._session = None


@register_backend(TASK_EXPRESSION, "onnx-image-classifier")
def _create_onnx_classifier(spec: ModelSpec, model_path: Path, config: Optional[ExpressionConfig]) -> ExpressionClassifier:
    opts = spec.options
    return ExpressionClassifier(
        model_path,
        config,
        labels=opts["labels"],
        groups=opts.get("groups", EXPRESSION_GROUPS),
        input_size=opts.get("input_size", 224),
        mean=opts.get("mean", IMAGENET_MEAN),
        std=opts.get("std", IMAGENET_STD),
    )
