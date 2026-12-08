"""Temporary built-in questions until the question-bank sprint."""

from dataclasses import dataclass


@dataclass(frozen=True)
class MockQuestion:
    question_id: str
    text: str


MOCK_QUESTIONS = (
    MockQuestion("q1", "Tell me about yourself and the experience most relevant to this role."),
    MockQuestion(
        "q2",
        "Describe a challenging problem you solved. What steps did you take, and what was the result?",
    ),
    MockQuestion("q3", "Why are you interested in this role, and what strengths would you bring?"),
)
