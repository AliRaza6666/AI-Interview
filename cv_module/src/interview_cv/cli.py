"""Command line interface (live webcam only).

    interview-cv run --camera 0 --max-seconds 60 --report report.json --log observations.jsonl
    interview-cv run --camera 0 --show                 # preview window; q / Esc stops the session
    interview-cv run --pose-model mediapipe-pose-full --expression-model hsemotion-enet-b2-8
    interview-cv list-models                           # every model name, by task
    interview-cv download-models [--dir PATH] [--model NAME ...] [--all] [--samples]
    interview-cv report --log observations.jsonl [--report report.json]

The ``run`` command is a manual test harness for the session manager. In the real
application the host creates a ``CVSession`` and forwards interview events to it.
"""

from __future__ import annotations

import argparse
import logging
import sys
import urllib.request
import uuid
from pathlib import Path
from typing import Optional

from .config import PipelineConfig, default_model_dir
from .models import DEFAULT_MODELS, MODEL_CATALOG, TASK_EXPRESSION, TASK_FACE, TASK_POSE, TASKS, ModelSpec, get_model, models_for


def _download(url: str, dest: Path) -> None:
    dest.parent.mkdir(parents=True, exist_ok=True)
    tmp = dest.with_suffix(dest.suffix + ".part")
    print(f"Downloading {url}\n  -> {dest}")
    with urllib.request.urlopen(url, timeout=120) as resp, tmp.open("wb") as fh:  # noqa: S310 - fixed https URLs
        while True:
            chunk = resp.read(1 << 16)
            if not chunk:
                break
            fh.write(chunk)
    tmp.replace(dest)


def _models_to_download(args: argparse.Namespace) -> list[ModelSpec]:
    if args.all:
        return [spec for _, spec in MODEL_CATALOG.items()]
    names = args.model or list(DEFAULT_MODELS.values())
    return [get_model(name) for name in names]


def cmd_download_models(args: argparse.Namespace) -> int:
    model_dir = Path(args.dir) if args.dir else default_model_dir()
    try:
        specs = _models_to_download(args)
    except KeyError as exc:
        print(exc.args[0], file=sys.stderr)
        return 2
    for spec in specs:
        dest = spec.path(model_dir)
        if dest.is_file() and not args.force:
            print(f"exists: {dest}")
            continue
        if not spec.url:
            print(f"model '{spec.name}' has no download URL; place {spec.file} in {model_dir} yourself", file=sys.stderr)
            continue
        _download(spec.url, dest)
    if args.samples:
        from .samples import SAMPLE_IMAGE_SOURCES

        sample_dir = Path(args.sample_dir) if args.sample_dir else model_dir.parent / "samples"
        for name, url in SAMPLE_IMAGE_SOURCES.items():
            dest = sample_dir / name
            if dest.is_file() and not args.force:
                print(f"exists: {dest}")
                continue
            _download(url, dest)
    print("done")
    return 0


def cmd_list_models(args: argparse.Namespace) -> int:
    model_dir = Path(args.dir) if args.dir else default_model_dir()
    print(f"model directory: {model_dir}")
    for task in TASKS:
        print(f"\n{task}:")
        for spec in models_for(task):
            default = " (default)" if DEFAULT_MODELS.get(task) == spec.name else ""
            status = "downloaded" if spec.path(model_dir).is_file() else "not downloaded"
            print(f"  {spec.name}{default}  [{status}]")
            print(f"      {spec.description}  - {spec.license}")
    print("\nSelect with --face-model / --pose-model / --expression-model, or ModelSelection in code.")
    return 0


def _build_config(args: argparse.Namespace) -> PipelineConfig:
    cfg = PipelineConfig()
    if args.model_dir:
        cfg.models.model_dir = Path(args.model_dir)
    if args.face_model:
        cfg.models.face = args.face_model
    if args.pose_model:
        cfg.models.pose = args.pose_model
    if args.expression_model:
        cfg.models.expression = args.expression_model
    cfg.sample_fps = args.sample_fps
    cfg.max_seconds = args.max_seconds
    cfg.enable_expression = bool(args.expression)
    cfg.enable_posture = not args.no_posture
    cfg.enable_gaze = not args.no_gaze
    return cfg


def cmd_run(args: argparse.Namespace) -> int:
    import time

    from .report import format_report_text
    from .session import CVSession
    from .video import VideoWriter, open_webcam

    cfg = _build_config(args)
    tasks = cfg.required_tasks()
    missing = cfg.models.missing(tasks)
    if missing:
        names = " ".join(f"--model {cfg.models.name(t)}" for t in tasks if cfg.models.path(t) in missing)
        print("Missing model files:\n  " + "\n  ".join(str(m) for m in missing), file=sys.stderr)
        print(f"Run: interview-cv download-models {names}", file=sys.stderr)
        return 2

    session_id = args.session_id or uuid.uuid4().hex
    show = bool(args.show)
    record = args.record
    writer: Optional[VideoWriter] = None
    stop_requested = False
    debug = bool(args.debug_overlay)
    if debug:
        from .visualize import draw_overlay

    def on_frame(frame, analysis) -> None:
        nonlocal writer, stop_requested
        # The candidate sees the plain camera image; analysis drawings are developer-only.
        img = draw_overlay(frame.image, analysis, landmarks=args.show_landmarks) if debug else frame.image
        if record:
            if writer is None:
                writer = VideoWriter(record, cfg.sample_fps or 5.0, (frame.width, frame.height))
            writer.write(img)
        if show:
            import cv2

            cv2.imshow("interview-cv", img)
            if cv2.waitKey(1) & 0xFF in (27, ord("q")):
                stop_requested = True

    try:
        source = open_webcam(args.camera, max_seconds=args.max_seconds)
    except ValueError as exc:
        print(str(exc), file=sys.stderr)
        return 2

    print(f"session {session_id}: starting camera {args.camera} (Ctrl+C to stop)")
    session = CVSession(session_id, cfg, camera=source, on_frame=on_frame if (show or record) else None)
    try:
        session.start()
        while session.is_running and not stop_requested:
            if session._thread is not None and not session._thread.is_alive():
                break  # camera ended (max_seconds reached or device failure)
            time.sleep(0.1)
    except KeyboardInterrupt:
        pass
    finally:
        session.close()
        if writer is not None:
            writer.close()
            print(f"annotated recording: {record}")
        if show:
            import cv2

            cv2.destroyAllWindows()

    if session.last_error is not None:
        print(f"capture error: {session.last_error}", file=sys.stderr)
    assert session.log is not None
    if args.log:
        if str(args.log).endswith(".jsonl"):
            session.log.save_jsonl(args.log)
        else:
            session.log.save_json(args.log)
        print(f"observation log: {args.log}")

    report = session.build_report()
    if args.report:
        report.save_json(args.report)
        print(f"report: {args.report}")
    print()
    print(format_report_text(report))
    return 0 if session.last_error is None else 1


def cmd_report(args: argparse.Namespace) -> int:
    from .report import build_report, format_report_text
    from .schemas import ObservationLog

    log_path = Path(args.log)
    observations = ObservationLog.load_jsonl(log_path) if log_path.suffix == ".jsonl" else ObservationLog.load_json(log_path)
    report = build_report(observations)
    if args.report:
        report.save_json(args.report)
        print(f"report: {args.report}")
    print(format_report_text(report))
    return 0


def build_parser() -> argparse.ArgumentParser:
    p = argparse.ArgumentParser(prog="interview-cv", description="Live-webcam computer-vision analysis for mock interviews.")
    p.add_argument("-v", "--verbose", action="store_true")
    sub = p.add_subparsers(dest="command", required=True)

    r = sub.add_parser("run", help="run a CV session on the live webcam")
    r.add_argument("--camera", default="0", help="webcam index (default 0)")
    r.add_argument("--session-id", help="shared interview session id (default: random)")
    r.add_argument("--report", help="write the CV report JSON here")
    r.add_argument("--log", help="write the observation log here (.json or .jsonl)")
    r.add_argument("--record", help="write the live feed to this .mp4 (clean unless --debug-overlay)")
    r.add_argument("--show", action="store_true", help="display the camera feed in a window (clean, no drawings)")
    r.add_argument("--debug-overlay", action="store_true", help="developer only: draw face box and analysis text")
    r.add_argument("--show-landmarks", action="store_true", help="developer only: with --debug-overlay, also draw landmark points/lines")
    r.add_argument("--sample-fps", type=float, default=5.0, help="analysis rate (default 5)")
    r.add_argument("--max-seconds", type=float, default=None, help="stop automatically after this many seconds")
    r.add_argument("--model-dir", help="directory with the model files (default: cv_module/models)")
    for task, flag in ((TASK_FACE, "--face-model"), (TASK_POSE, "--pose-model"), (TASK_EXPRESSION, "--expression-model")):
        names = [s.name for s in models_for(task)]
        r.add_argument(flag, choices=names, metavar="NAME", help=f"{task} model (default {DEFAULT_MODELS[task]}); one of: {', '.join(names)}")
    r.add_argument("--expression", action="store_true", help="enable facial expression analysis (off by default)")
    r.add_argument("--no-posture", action="store_true")
    r.add_argument("--no-gaze", action="store_true")
    r.set_defaults(func=cmd_run)

    lm = sub.add_parser("list-models", help="list the models that can be selected by name")
    lm.add_argument("--dir", help="model directory to check (default: cv_module/models)")
    lm.set_defaults(func=cmd_list_models)

    d = sub.add_parser("download-models", help="download model files (default: the default model for each task)")
    d.add_argument("--dir", help="target directory (default: cv_module/models)")
    d.add_argument("--model", action="append", metavar="NAME", help="model name to download (repeatable; see list-models)")
    d.add_argument("--all", action="store_true", help="download every model in the catalog")
    d.add_argument("--samples", action="store_true", help="also download the sample test image used by the tests")
    d.add_argument("--sample-dir", help="target directory for samples (default: cv_module/samples)")
    d.add_argument("--force", action="store_true")
    d.set_defaults(func=cmd_download_models)

    rp = sub.add_parser("report", help="rebuild a report from a saved observation log")
    rp.add_argument("--log", required=True)
    rp.add_argument("--report", help="write the report JSON here")
    rp.set_defaults(func=cmd_report)
    return p


def main(argv: Optional[list[str]] = None) -> int:
    args = build_parser().parse_args(argv)
    logging.basicConfig(level=logging.DEBUG if args.verbose else logging.WARNING, format="%(levelname)s %(name)s: %(message)s")
    return int(args.func(args))


if __name__ == "__main__":  # pragma: no cover
    sys.exit(main())
