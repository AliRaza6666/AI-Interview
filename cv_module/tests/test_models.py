"""Model catalog, backend registry and swapping models by name.

The swap test registers fake backends, so it needs no model files, MediaPipe or webcam.
"""

from __future__ import annotations

from pathlib import Path
from typing import Optional

import numpy as np
import pytest

from interview_cv import analyzers  # noqa: F401 - registers the built-in backends
from interview_cv.analyzers.base import ExpressionBackend, FaceBackend, PostureBackend
from interview_cv.analyzers.expression import validate_groups
from interview_cv.analyzers.face import FaceResult
from interview_cv.cli import _build_config, build_parser, main
from interview_cv.config import ModelSelection, PipelineConfig
from interview_cv.models import (
    BACKENDS,
    DEFAULT_MODELS,
    MODEL_CATALOG,
    TASK_EXPRESSION,
    TASK_FACE,
    TASK_POSE,
    TASKS,
    ModelSpec,
    get_model,
    models_for,
    register_backend,
    register_model,
)
from interview_cv.pipeline import InterviewCVPipeline
from interview_cv.registry import Registry
from interview_cv.schemas import BBox, ExpressionObservation, FaceObservation, PostureObservation


# ---------------------------------------------------------------------------- registry
def test_registry_register_get_and_errors():
    reg: Registry[int] = Registry("thing")
    reg.register("a", 1)

    @reg.register("b")
    def b():  # decorator form returns the object unchanged
        return 2

    assert reg.get("a") == 1 and reg.get("b") is b and reg.names() == ["a", "b"] and "a" in reg
    reg.register("a", 1)  # same object again is fine
    with pytest.raises(ValueError, match="already registered"):
        reg.register("a", 3)
    reg.register("a", 3, replace=True)
    assert reg.get("a") == 3
    with pytest.raises(KeyError, match="unknown thing 'zzz'. Available: a, b"):
        reg.get("zzz")


# ---------------------------------------------------------------------------- catalog
def test_defaults_exist_for_every_task():
    assert set(DEFAULT_MODELS) == set(TASKS)
    for task, name in DEFAULT_MODELS.items():
        assert get_model(name, task).task == task


@pytest.mark.parametrize("name", MODEL_CATALOG.names())
def test_every_catalog_model_is_runnable_in_principle(name):
    spec = MODEL_CATALOG.get(name)
    assert spec.backend in BACKENDS[spec.task], f"{name}: backend '{spec.backend}' is not registered"
    assert spec.file and spec.url and spec.url.endswith(spec.file)
    if spec.task == TASK_EXPRESSION:
        validate_groups(spec.options["labels"], spec.options["groups"])
        assert spec.options["input_size"] in (224, 260)


def test_model_spec_validation():
    with pytest.raises(ValueError, match="unknown task"):
        ModelSpec(name="x", task="voice", backend="b", file="f")
    with pytest.raises(ValueError, match="is a pose model, not a face model"):
        get_model("mediapipe-pose-full", TASK_FACE)
    spec = ModelSpec(name="x", task=TASK_FACE, backend="b", file="f", options={"k": 1})
    with pytest.raises(TypeError):
        spec.options["k"] = 2  # options are read-only so specs cannot drift at runtime


def test_model_selection_by_name(tmp_path: Path):
    sel = ModelSelection(model_dir=tmp_path, pose="mediapipe-pose-heavy")
    assert sel.spec(TASK_POSE).file == "pose_landmarker_heavy.task"
    assert sel.path(TASK_POSE) == tmp_path / "pose_landmarker_heavy.task"
    assert set(sel.missing()) == {sel.path(t) for t in TASKS}
    sel.path(TASK_POSE).write_bytes(b"x")
    assert sel.missing([TASK_POSE]) == []
    with pytest.raises(KeyError, match="unknown model 'nope'"):
        ModelSelection(model_dir=tmp_path, face="nope").spec(TASK_FACE)


def test_required_tasks_follow_enabled_analyzers():
    assert PipelineConfig().required_tasks() == [TASK_FACE, TASK_POSE]  # expression off by default
    assert PipelineConfig(enable_expression=True).required_tasks() == [TASK_FACE, TASK_POSE, TASK_EXPRESSION]
    cfg = PipelineConfig(enable_face=False, enable_gaze=False, enable_expression=False)
    assert cfg.required_tasks() == [TASK_POSE]


# ---------------------------------------------------------------------------- swapping
class FakeFace:
    def __init__(self, path: Path):
        self.path = path
        self.closed = False

    def process(self, ctx) -> FaceResult:
        return FaceResult(observation=FaceObservation(present=True, bbox=BBox(0.25, 0.25, 0.5, 0.5)))

    def close(self) -> None:
        self.closed = True


class FakeExpression:
    def __init__(self, labels):
        self.labels = labels

    def classify(self, rgb, bbox) -> Optional[ExpressionObservation]:
        return ExpressionObservation(self.labels[0], "neutral", {self.labels[0]: 1.0})

    def close(self) -> None:
        pass


class FakePosture:
    def __init__(self):
        self.last_landmarks = None
        self.finalized = False

    def process(self, ctx) -> PostureObservation:
        return PostureObservation(upper_body_visible=True, flags=[])

    def finalize(self) -> None:
        self.finalized = True

    def close(self) -> None:
        pass


@pytest.fixture(scope="module")
def fake_models():
    register_backend(TASK_FACE, "test-fake-face", replace=True)(lambda spec, path, cfg: FakeFace(path))
    register_backend(TASK_EXPRESSION, "test-fake-expression", replace=True)(
        lambda spec, path, cfg: FakeExpression(spec.options["labels"])
    )
    register_backend(TASK_POSE, "test-fake-pose", replace=True)(lambda spec, path, cfg: FakePosture())
    specs = [
        ModelSpec("test-face", TASK_FACE, "test-fake-face", "face.bin"),  # no iris landmarks -> no gaze
        ModelSpec("test-expression", TASK_EXPRESSION, "test-fake-expression", "expr.bin", options={"labels": ("Calm",)}),
        ModelSpec("test-pose", TASK_POSE, "test-fake-pose", "pose.bin"),
    ]
    for spec in specs:
        register_model(spec, replace=True)
    yield specs
    for spec in specs:
        MODEL_CATALOG.unregister(spec.name)
        BACKENDS[spec.task].unregister(spec.backend)


def test_pipeline_swaps_every_model_by_name_only(fake_models, tmp_path: Path):
    cfg = PipelineConfig(
        models=ModelSelection(model_dir=tmp_path, face="test-face", pose="test-pose", expression="test-expression"),
        enable_expression=True,
    )
    with InterviewCVPipeline(cfg) as pipeline:
        assert isinstance(pipeline.face, FaceBackend) and pipeline.face.path == tmp_path / "face.bin"
        assert isinstance(pipeline.expression, ExpressionBackend)
        assert isinstance(pipeline.posture, PostureBackend)
        obs = pipeline.analyze(np.zeros((48, 64, 3), dtype=np.uint8), 0.0).observation
        pipeline.finalize()
        assert pipeline.posture.finalized
        assert pipeline.model_names() == {TASK_FACE: "test-face", TASK_EXPRESSION: "test-expression", TASK_POSE: "test-pose"}
    assert pipeline.face.closed
    assert obs.errors == []
    assert obs.face.present and obs.expression.label == "Calm" and obs.posture.upper_body_visible
    assert obs.gaze is None  # the fake face model declares no iris landmarks


# ---------------------------------------------------------------------------- CLI
def test_cli_model_flags_select_models():
    args = build_parser().parse_args(["run", "--pose-model", "mediapipe-pose-full", "--expression-model", "hsemotion-enet-b2-7"])
    cfg = _build_config(args)
    assert cfg.models.pose == "mediapipe-pose-full" and cfg.models.expression == "hsemotion-enet-b2-7"
    assert cfg.models.face == DEFAULT_MODELS[TASK_FACE]
    with pytest.raises(SystemExit):
        build_parser().parse_args(["run", "--pose-model", "mediapipe-face-landmarker"])  # wrong task


def test_cli_list_models(capsys, tmp_path: Path):
    assert main(["list-models", "--dir", str(tmp_path)]) == 0
    out = capsys.readouterr().out
    for task in TASKS:
        for spec in models_for(task):
            assert spec.name in out
    assert "(default)" in out and "not downloaded" in out


# ---------------------------------------------------------------------------- real models
def _downloaded(task: str) -> list[str]:
    sel = ModelSelection()
    return [s.name for s in models_for(task) if s.path(sel.model_dir).is_file()] or ["<none downloaded>"]


@pytest.mark.integration
@pytest.mark.parametrize("name", _downloaded(TASK_EXPRESSION))
def test_each_downloaded_expression_model_runs(name, sample_image):
    if name.startswith("<"):
        pytest.skip("no expression model downloaded")
    cfg = PipelineConfig(models=ModelSelection(expression=name), enable_posture=False, enable_expression=True)
    with InterviewCVPipeline(cfg) as pipeline:
        obs = pipeline.analyze(sample_image, 0.0).observation
    assert obs.errors == [] and obs.expression is not None
    assert obs.expression.label in get_model(name).options["labels"]


@pytest.mark.integration
@pytest.mark.parametrize("name", _downloaded(TASK_POSE))
def test_each_downloaded_pose_model_runs(name, sample_image):
    if name.startswith("<"):
        pytest.skip("no pose model downloaded")
    cfg = PipelineConfig(models=ModelSelection(pose=name), enable_face=False, enable_gaze=False, enable_expression=False)
    with InterviewCVPipeline(cfg) as pipeline:
        obs = pipeline.analyze(sample_image, 0.0).observation
    assert obs.errors == [] and obs.posture is not None and obs.posture.upper_body_visible
