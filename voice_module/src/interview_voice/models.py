"""Reusable local Faster-Whisper and Silero VAD runtime."""

from __future__ import annotations

from pathlib import Path
from typing import Any, Optional

from .analysis import SAMPLE_RATE, build_voice_report
from .schemas import VoiceReport, WordTiming


class VoiceModelRuntime:
    """Load the speech models once and analyze in-memory microphone audio."""

    def __init__(
        self,
        model_size: str = "small",
        device: str = "auto",
        compute_type: str = "default",
    ):
        try:
            import numpy as np
            import torch
            from faster_whisper import WhisperModel
            from silero_vad import VADIterator, get_speech_timestamps, load_silero_vad
        except ImportError as exc:
            raise RuntimeError(
                "Voice models are not installed. Run the combined app with "
                "`uv run --project live_interview interview-live`."
            ) from exc

        self._np = np
        self._torch = torch
        self._vad_iterator_type = VADIterator
        self._get_speech_timestamps = get_speech_timestamps
        self.vad_model = load_silero_vad()
        self.whisper_model = WhisperModel(
            model_size,
            device=device,
            compute_type=compute_type,
        )

    def new_vad_iterator(self) -> Any:
        return self._vad_iterator_type(
            self.vad_model,
            sampling_rate=SAMPLE_RATE,
            min_silence_duration_ms=500,
        )

    def to_vad_tensor(self, samples: Any) -> Any:
        return self._torch.from_numpy(samples)

    def analyze_waveform(
        self,
        waveform: Any,
        *,
        session_id: Optional[str] = None,
        question_id: Optional[str] = None,
    ) -> VoiceReport:
        samples = (
            waveform.detach().cpu().numpy()
            if hasattr(waveform, "detach")
            else self._np.asarray(waveform)
        )
        samples = self._np.asarray(samples, dtype=self._np.float32).reshape(-1)
        duration_s = samples.size / SAMPLE_RATE
        if samples.size == 0:
            return build_voice_report(
                "",
                [],
                [],
                0.0,
                session_id=session_id,
                question_id=question_id,
            )

        audio_tensor = self._torch.from_numpy(samples)
        speech_chunks = self._get_speech_timestamps(
            audio_tensor,
            self.vad_model,
            sampling_rate=SAMPLE_RATE,
            min_silence_duration_ms=300,
        )
        speech_spans = [
            (chunk["start"] / SAMPLE_RATE, chunk["end"] / SAMPLE_RATE)
            for chunk in speech_chunks
        ]

        segments, _ = self.whisper_model.transcribe(
            samples,
            word_timestamps=True,
            vad_filter=True,
            vad_parameters={"min_silence_duration_ms": 500},
            condition_on_previous_text=False,
        )
        transcript_parts: list[str] = []
        timings: list[WordTiming] = []
        for segment in segments:
            transcript_parts.append(segment.text)
            for word in segment.words or ():
                timings.append(
                    WordTiming(
                        text=word.word,
                        start_s=float(word.start),
                        end_s=float(word.end),
                        probability=float(word.probability) if word.probability is not None else None,
                    )
                )

        return build_voice_report(
            " ".join(part.strip() for part in transcript_parts).strip(),
            timings,
            speech_spans,
            duration_s,
            session_id=session_id,
            question_id=question_id,
            waveform=samples,
        )


def analyze_audio_file(
    audio_path: str | Path,
    *,
    session_id: Optional[str],
    question_id: Optional[str],
    model_size: str,
    device: str,
    compute_type: str,
) -> VoiceReport:
    path = Path(audio_path)
    if not path.is_file():
        raise FileNotFoundError(f"Audio recording not found: {path}")

    try:
        from faster_whisper.audio import decode_audio
    except ImportError as exc:
        raise RuntimeError(
            "Voice models are not installed. Run `uv sync --extra models` in voice_module."
        ) from exc

    waveform = decode_audio(str(path), sampling_rate=SAMPLE_RATE)
    return VoiceModelRuntime(model_size, device, compute_type).analyze_waveform(
        waveform,
        session_id=session_id,
        question_id=question_id,
    )
