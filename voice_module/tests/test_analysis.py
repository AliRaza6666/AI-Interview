import json

import pytest

from interview_voice import WordTiming, build_voice_report


def test_report_counts_fillers_repetitions_pauses_and_speaking_rate():
    report = build_voice_report(
        "Um, I I think, you know, we we improved the process.",
        [
            WordTiming("Um", 0.0, 0.2, 0.9),
            WordTiming("think", 0.8, 1.0, 0.8),
        ],
        [(0.0, 1.0), (2.0, 3.0), (3.1, 4.0)],
        5.0,
        session_id="s1",
        question_id="q1",
    )

    assert report.session_id == "s1"
    assert report.question_id == "q1"
    assert report.filler_counts == {"um": 1, "you know": 1}
    assert report.repeated_phrases == ["i", "we"]
    assert report.pause_count == 1
    assert report.longest_pause_s == pytest.approx(1.0)
    assert report.speech_time_s == pytest.approx(2.9)
    assert report.silence_time_s == pytest.approx(2.1)
    assert report.speaking_rate_wpm == pytest.approx(227.6)
    assert report.transcription_confidence == pytest.approx(0.85)
    json.loads(report.to_json())


def test_merges_overlapping_vad_spans_and_ignores_short_gaps():
    report = build_voice_report(
        "A short answer.",
        [],
        [(0.0, 1.0), (0.9, 1.5), (1.7, 2.0)],
        2.5,
    )

    assert report.speech_time_s == pytest.approx(1.8)
    assert report.pause_count == 0
    assert report.silence_time_s == pytest.approx(0.7)


def test_zero_speech_duration_has_no_rate_or_pause():
    report = build_voice_report("Um.", [], [], 2.0)

    assert report.speaking_rate_wpm is None
    assert report.speech_time_s == 0.0
    assert report.pause_count == 0
    assert report.filler_counts == {"um": 1}


def test_false_starts_require_hyphen_marked_partial_words():
    report = build_voice_report("I was- I mean, I finished.", [], [(0.0, 2.0)], 2.0)

    assert report.false_start_count == 1
    assert "False starts count only partial words explicitly marked with a hyphen in the transcript." in report.limitations


def test_invalid_duration_or_pause_threshold_is_rejected():
    with pytest.raises(ValueError, match="duration_s"):
        build_voice_report("", [], [], -1.0)
    with pytest.raises(ValueError, match="min_pause_seconds"):
        build_voice_report("", [], [], 1.0, min_pause_seconds=-0.1)
