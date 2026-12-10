"""interview_cv: live-webcam computer-vision analysis for AI mock interviews.

Public entry points:

* :class:`interview_cv.session.CVSession` - owns the webcam, processes frames, accepts
  interview lifecycle events and builds the final report.
* :class:`interview_cv.schemas.InterviewEvent` - the proposed event contract shared with
  the other interview modules.
* :func:`interview_cv.report.build_report` - turns an observation log into a feedback report.
* :class:`interview_cv.config.ModelSelection` - picks the model for each task by name;
  :func:`interview_cv.models.register_model` adds a model to the catalog.
"""

from .config import ModelSelection, PipelineConfig
from .models import ModelSpec, register_model
from .schemas import CVReport, FrameObservation, InterviewEvent, ObservationLog
from .session import CVSession

__all__ = [
    "PipelineConfig",
    "ModelSelection",
    "ModelSpec",
    "register_model",
    "FrameObservation",
    "ObservationLog",
    "CVReport",
    "InterviewEvent",
    "CVSession",
]
__version__ = "0.2.0"
